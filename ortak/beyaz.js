/* ortak/beyaz.js — BEYAZ YÜZEN SAYFA. IST-009 (7 Ara 2026) · v2 IST-012 (8 Ara 2026): Samsung Notes benzeri defter.
   · Açılış: kalem şeridindeki «beyaz sayfa» (AbKalem.beyaz) · sağ alttaki ✂ düğmesi (AbBeyaz.kirpYeni: kırp → yeni sayfada aç).
   · Soruyu kapatmadan yüzen pencere (ortak/pencere.js, anahtar 'ab-beyaz'); ilk açılışta sayfanın sağındaki boş alana yerleşir; ⤢ ile ekrana yayılır.
   · Birden çok sayfa: ‹ 1/3 › · ＋ Sayfa · sayfayı kaldır (geri alınabilir). Kâğıt: düz / çizgili / kareli / noktalı.
   · Büyüt / küçült: iki parmak sıkıştır · Ctrl+tekerlek · Ctrl + / − / 0 · alttaki − % + (% = genişliğe sığdır). Gezinme: el aracı, orta tuş,
     Boşluk+sürükle, kalem görülmüş cihazda tek parmak.
   · Kalem ucu basıncıyla incelip kalınlaşan çizgi (dolu kontur), fosfor «çarp» karışımıyla (altındaki yazı ve kırpılan görsel okunur),
     silgi, geri al / yinele (Ctrl+Z / Ctrl+Y), kalınlık (ince / orta / kalın), katmanlar ve son kullanılan araç kalem motoruyla (window.AbKalem) ortak.
   · ✂ Kırp: bölge seç → tutamaklarla ayarla / taşı → «Yeni sayfada aç» ya da «Bu sayfaya ekle». Yüksek çözünürlük (html2canvas-pro, ortak/vendor/ altından; ekran
     yoğunluğunun 1,5 katı, en az 2×); sayfadaki vurgular (CSS Highlight, html2canvas çizmez) görüntüye «çarp» karışımıyla basılır → vurgulu yazı okunur.
     Yeni sayfaya kırpılan bölge Notlarım'a da fotoğraflı not olur (bölgedeki yazının başı notun metni).
   · ◐ Temiz ekran · 📌 Notlarıma (sayfanın görüntüsü).
   · Saklama: localStorage ab:beyaz:<yol> = {v:2, a, z, s:[{i, o, g, w, h}]} (v1 {o, g, h} kendiliğinden taşınır; eşitlemeye girer);
     görseller IndexedDB 'ab-beyaz' (yalnız bu cihaz). */
(() => {
  'use strict';
  if (window.AbBeyaz) return;
  const d = document, H = d.documentElement, NS = 'http://www.w3.org/2000/svg';
  const ME = (d.currentScript && d.currentScript.src) || '';
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yaz = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const K = () => window.AbKalem || null;
  const ipucu = (m) => { const k = K(); if (k && k.ipucu) k.ipucu(m); };
  const r1 = (v) => Math.round(v * 10) / 10;
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const yol = () => location.pathname.replace(/index\.html?$/i, '') + (location.hash.startsWith('#/') ? location.hash : ''); // #/… rotası (PDF görüntüleyici: dosya başına ayrı)
  const ANAH = () => 'ab:beyaz:' + yol();
  const FOSFOR = '#facc15';
  const renkler = () => (K() && K().renkler ? K().renkler() : ['#111827', '#1d4ed8', '#dc2626']);
  const renkI = () => (K() && K().renk ? K().renk() : sinir(+(oku('ab:krenk') || 0) || 0, 0, 2));
  const katK = () => (K() && K().aktifKat ? K().aktifKat() : 'k1');
  const katG = (i) => !!(K() && K().katGizli && K().katGizli(i || 'k1'));
  const kalAyar = () => { const k = K(); return k && k.ayar ? k.ayar() : {}; };
  const KK = () => { const k = K(); return k && k.kalinlik ? k.kalinlik({ ay: kalAyar() }) / 2.6 : 1; }; // ince / orta / kalın çarpanı
  // görseller: IndexedDB (localStorage dolmasın)
  const GDB = (() => {
    let p = null;
    const ac = () => p || (p = new Promise((ok, no) => { try { const r = indexedDB.open('ab-beyaz', 1); r.onupgradeneeded = () => r.result.createObjectStore('g'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }));
    const is = (m, f) => ac().then((db) => new Promise((ok, no) => { const tx = db.transaction('g', m), q = f(tx.objectStore('g')); tx.oncomplete = () => ok(q && q.result); tx.onerror = () => no(tx.error); }));
    return { al: (k) => is('readonly', (s) => s.get(k)), koy: (k, v) => is('readwrite', (s) => s.put(v, k)) };
  })();

  // ---------- veri (v2: sayfalar) ----------
  const ZMIN = 0.25, ZMAX = 5, ZEMIN = [['bos', 'Düz'], ['cizgi', 'Çizgili'], ['kare', 'Kareli'], ['nokta', 'Noktalı']];
  let V = { v: 2, a: 0, z: 'bos', s: [] }, sonHam = null, sonAnah = ''; // sonHam: bu belgenin depodan son okuduğu / yazdığı ham dize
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
  const ZM = new Map(), ZSIG = new Set(); // sayfa → yakınlaştırma (bu açılış) · genişliğe sığdırılmış sayfalar (pencere boyu değişince yeniden sığar)
  const geri = [], ileri = [];
  let Z = 1, P = null, kok = null, kag = null, sayfa = null, ic = null, svg = null, gl = null, gk = null;
  const SAYFA_W = () => sinir(Math.round(((kag && kag.clientWidth) || 700) - 24), 600, 1100);
  const yeniSayfa = (w) => { const W0 = Math.round(w || SAYFA_W()); return { i: yeniId(), o: [], g: [], w: W0, h: Math.round(W0 * 1.414) }; };
  const SY = () => V.s[V.a];
  function yukle() {
    sonAnah = ANAH(); sonHam = oku(sonAnah);
    let v = null; try { v = JSON.parse(sonHam || 'null'); } catch (e) { v = null; }
    if (v && Array.isArray(v.s) && v.s.length) V = { v: 2, a: sinir(+v.a || 0, 0, v.s.length - 1), z: v.z || 'bos', s: v.s.map((s) => Object.assign({ i: yeniId(), o: [], g: [], w: 0, h: 1400 }, s)) };
    else if (v && Array.isArray(v.o)) V = { v: 2, a: 0, z: 'bos', s: [{ i: yeniId(), o: v.o, g: v.g || [], w: 0, h: v.h || 1400 }] }; // v1 → v2
    else V = { v: 2, a: 0, z: 'bos', s: [] };
  }
  // 19 Ara (eşitleme isteği 2): depo bu belge son okuduğundan beri dışarıda değiştiyse (çizgi sürerken eşitleme / başka belge) önce üç yollu birleşim; yoksa bellekteki eski defter oradakini ezer
  function disBirlestir() {
    if (ANAH() !== sonAnah) return;
    const dis = oku(sonAnah); if (dis === sonHam) return;
    const J = (s) => { try { const v = JSON.parse(s || 'null'); return v && Array.isArray(v.s) ? v : { v: 2, a: 0, z: 'bos', s: [] }; } catch (e) { return { v: 2, a: 0, z: 'bos', s: [] }; } };
    const ak = SY(); UCLU(J(sonHam), V, J(dis));
    for (const s of V.s) { if (!Array.isArray(s.o)) s.o = []; if (!Array.isArray(s.g)) s.g = []; }
    if (!V.s.length && acik()) V.s.push(yeniSayfa());
    const i = V.s.indexOf(ak); V.a = i >= 0 ? i : sinir(+V.a || 0, 0, Math.max(0, V.s.length - 1));
    sonHam = dis;
    if (acik()) setTimeout(() => { try { hepsiniCiz(); durumYaz(); } catch (e) { /* yok */ } }, 0);
  }
  function sakla() {
    disBirlestir();
    const bos = V.s.every((s) => !s.o.length && !s.g.length) && V.s.length <= 1 && V.z === 'bos';
    const v = { v: 2, a: V.a, z: V.z, s: V.s.map((s) => ({ i: s.i, o: s.o, g: s.g, w: s.w, h: s.h })) };
    const ham = bos ? null : JSON.stringify(v);
    if (yaz(ANAH(), ham)) { sonHam = ham; sonAnah = ANAH(); } else if (!bos) ipucu('Tarayıcı depolaması dolu: beyaz sayfa yalnız bu açılışta kalır.');
  }
  const adim = (a) => { geri.push(a); if (geri.length > 300) geri.shift(); ileri.length = 0; durumYaz(); };
  function kenar(s) {
    let mx = 0, my = 0;
    s.o.forEach((o) => { for (let j = 0; j < o.p.length; j += 2) { if (o.p[j] > mx) mx = o.p[j]; if (o.p[j + 1] > my) my = o.p[j + 1]; } });
    s.g.forEach((g) => { mx = Math.max(mx, g.x + g.w); my = Math.max(my, g.y + g.h); });
    return { mx, my };
  }

  // ---------- çizgi geometrisi ----------
  const qYol = (P0) => { let s = ''; for (let j = 2; j < P0.length - 2; j += 2) s += `Q${r1(P0[j])} ${r1(P0[j + 1])} ${r1((P0[j] + P0[j + 2]) / 2)} ${r1((P0[j + 1] + P0[j + 3]) / 2)}`; return s + `L${r1(P0[P0.length - 2])} ${r1(P0[P0.length - 1])}`; };
  function yolD(p) { return p.length < 4 ? `M${p[0]} ${p[1]}h0.01` : `M${p[0]} ${p[1]}` + qYol(p); }
  // basınçlı kalem: her noktada yarıçap (kalem motorunun basınç → kalınlık eğrisi), iki yanda kontur + yuvarlak uçlar → dolu yol
  function konturD(p, b, w) {
    const n = p.length >> 1, k0 = (w || 3) / 3, R = new Array(n);
    for (let i = 0; i < n; i++) R[i] = (k0 * sinir(1.4 + 3.2 * ((b[i] != null ? b[i] : 50) / 100), 1, 4.8)) / 2;
    const R2 = R.map((r, i) => (R[Math.max(0, i - 1)] + 2 * r + R[Math.min(n - 1, i + 1)]) / 4);
    if (n < 2 || (n === 2 && Math.hypot(p[2] - p[0], p[3] - p[1]) < 0.5)) { const r = R2[0] || 1; return `M${r1(p[0] - r)} ${r1(p[1])}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0Z`; }
    const A = [], B = []; let nx = 0, ny = 1;
    for (let i = 0; i < n; i++) {
      const i0 = Math.max(0, i - 2), i1 = Math.min(n - 1, i + 2), tx = p[2 * i1] - p[2 * i0], ty = p[2 * i1 + 1] - p[2 * i0 + 1], L = Math.hypot(tx, ty);
      if (L > 1e-6) { nx = -ty / L; ny = tx / L; }
      A.push(p[2 * i] + nx * R2[i], p[2 * i + 1] + ny * R2[i]); B.push(p[2 * i] - nx * R2[i], p[2 * i + 1] - ny * R2[i]);
    }
    const Bt = []; for (let j = B.length - 2; j >= 0; j -= 2) Bt.push(B[j], B[j + 1]);
    const rE = r1(R2[n - 1]), rS = r1(R2[0]);
    return `M${r1(A[0])} ${r1(A[1])}` + qYol(A) + `A${rE} ${rE} 0 0 0 ${r1(Bt[0])} ${r1(Bt[1])}` + qYol(Bt) + `A${rS} ${rS} 0 0 0 ${r1(A[0])} ${r1(A[1])}Z`;
  }

  // ---------- araç ----------
  let arac = 'kalem';
  const aracIlk = () => { const t = K() && K().tercih ? K().tercih() : oku('ab:kalem-son'); return t === 'fosfor' || t === 'silgi' ? t : 'kalem'; };
  let oncekiArac = ''; // kalem tuşuyla «bir daha bas = önceki araç» ve sonArac için
  // hareket: araç bir hareketten (kalem tuşu, parmak) geldi → o yolla seçilen silgi kalıcı «son araç» olmaz (sıradaki açılış silgiyle başlamasın)
  function aracSec(a, hareket) { if (a !== arac) oncekiArac = arac; arac = a; const k = K(); if (k && k.aracYaz && a !== 'el' && !(hareket && a === 'silgi')) k.aracYaz(a); durumYaz(); }

  // ---------- görünüm ----------
  const S16 = (d0) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d0}</svg>`;
  const IK = {
    kalem: S16('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    fosfor: S16('<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>'),
    silgi: S16('<path d="m7 21-4.3-4.3a1 1 0 0 1 0-1.4l9.6-9.6a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L13 21"/><path d="M22 21H7"/>'),
    el: S16('<path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.3l-3.6-3.6a2 2 0 0 1 2.8-2.8L7 15"/>'),
    geri: S16('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    ileri: S16('<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
    kirp: S16('<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9"/><path d="M14.5 14.5 20 20"/><path d="M8.1 8.1 12 12"/>'),
    not: S16('<path d="M12 17v5"/><path d="M9 10.8V5h6v5.8l2.4 3.2H6.6Z"/>'),
    sil: S16('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/>'),
    kat: S16('<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>'),
    buyut: S16('<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>'),
    kal: S16('<path d="M4 7h16" stroke-width="1"/><path d="M4 12h16" stroke-width="2.2"/><path d="M4 17.5h16" stroke-width="3.6"/>'),
  };
  function stil() {
    if (d.getElementById('abb-stil')) return;
    const s = d.createElement('style'); s.id = 'abb-stil';
    s.textContent = `
.abp[data-abp="ab-beyaz"]{z-index:2147482005!important}
.abp[data-abp="ab-beyaz"] .abp-ic{padding:0;overflow:hidden;display:flex;flex-direction:column}
.abb-arac,.abb-alt{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:4px 6px;background:var(--zemin,#fff)}
.abb-arac{border-bottom:1px solid var(--cizgi,#d6dbe1)}
.abb-alt{border-top:1px solid var(--cizgi,#d6dbe1);font:600 12.5px system-ui,sans-serif;color:var(--ikincil,#5b6472);padding:4px 22px 10px 20px}
@media (pointer:coarse){.abb-alt{padding:4px 30px 16px 28px}}
.abb-arac button,.abb-alt button{display:inline-grid;place-items:center;min-width:32px;height:32px;margin:0;padding:0 4px;border:1px solid transparent;border-radius:8px;background:none;color:var(--yazi,#16181d);font:600 13px system-ui,sans-serif;cursor:pointer;touch-action:manipulation}
.abb-arac button:hover,.abb-alt button:hover{border-color:rgba(15,23,42,.18)}
.abb-arac button[aria-pressed=true]{border-color:currentColor;background:rgba(17,24,39,.08)}
.abb-arac button:disabled,.abb-alt button:disabled{opacity:.35;cursor:default}
.abb-arac button:focus-visible,.abb-alt button:focus-visible{outline:3px solid #f59e0b;outline-offset:1px}
.abb-arac svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.abb-arac i{display:block;width:16px;height:16px;border-radius:50%;background:var(--r)}
.abb-arac button.abb-rk[aria-pressed=true] i{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--r)}
.abb-arac .abb-ay,.abb-alt .abb-ay{width:1px;height:22px;margin:0 3px;background:var(--cizgi,#d6dbe1)}
.abb-arac select,.abb-alt select{height:30px;max-width:118px;border:1px solid var(--cizgi,#d6dbe1);border-radius:8px;background:var(--zemin,#fff);color:inherit;font:13px system-ui,sans-serif}
.abb-alt .abb-sn{min-width:46px;text-align:center}
.abb-alt .abb-yz{min-width:52px}
.abb-alt .abb-bos{flex:1}
.abb-kag{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;background:#e9edf2;padding:12px;-webkit-user-select:none;user-select:none}
.abb-sayfa{position:relative;margin:0 auto;box-shadow:0 1px 3px rgba(15,23,42,.16),0 6px 18px rgba(15,23,42,.08)}
.abb-ic{position:absolute;left:0;top:0;transform-origin:0 0;background-color:#fff;overflow:hidden}
.abb-ic[data-z=cizgi]{background-image:linear-gradient(to bottom,transparent 35px,#d3dce8 35px,#d3dce8 36px);background-size:100% 36px}
.abb-ic[data-z=kare]{background-image:linear-gradient(to right,#e2e8f0 1px,transparent 1px),linear-gradient(to bottom,#e2e8f0 1px,transparent 1px);background-size:32px 32px}
.abb-ic[data-z=nokta]{background-image:radial-gradient(circle,#c2cbd7 1.3px,transparent 1.7px);background-size:28px 28px}
.abb-svg{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair;overflow:visible}
.abb-kag[data-a=el] .abb-svg,.abb-kag.abb-bosluk .abb-svg{cursor:grab}
.abb-kag.abb-gez .abb-svg{cursor:grabbing}
.abb-svg path:not(.abb-dolu){fill:none;stroke-linecap:round;stroke-linejoin:round}
.abb-svg path.abb-fos{mix-blend-mode:multiply}
.abb-gl{position:absolute;inset:0}
.abb-g{position:absolute;background:#fff;box-shadow:0 0 0 1px rgba(15,23,42,.1)}
.abb-g img{display:block;width:100%;height:100%;object-fit:fill;-webkit-user-drag:none;user-select:none;image-rendering:auto}
.abb-gk{position:absolute;inset:0;z-index:3;pointer-events:none}
.abb-gd{position:absolute;pointer-events:none}
.abb-gd-u,.abb-gd-b{position:absolute;right:0;display:flex;gap:3px;pointer-events:auto;opacity:.5;transition:opacity .15s}
.abb-gd-u{bottom:100%;padding-bottom:3px;transform:scale(var(--iz,1));transform-origin:100% 100%}
.abb-gd-b{top:100%;padding-top:3px;transform:scale(var(--iz,1));transform-origin:100% 0}
.abb-gd-u:hover,.abb-gd-b:hover,.abb-gd.abb-on .abb-gd-u,.abb-gd.abb-on .abb-gd-b{opacity:1}
@media (pointer:coarse){.abb-gd-u,.abb-gd-b{opacity:.8}}
.abb-gd button{width:28px;height:28px;padding:0;border:0;border-radius:7px;background:rgba(15,23,42,.74);color:#fff;font:15px/1 system-ui,sans-serif;cursor:pointer;touch-action:none}
.abb-gd button[data-g=tasi]{cursor:grab}.abb-gd button[data-g=boy]{cursor:nwse-resize}
.abb-kirpo{position:fixed;inset:0;z-index:2147483100;cursor:crosshair;background:rgba(15,23,42,.1);touch-action:none;-webkit-user-select:none;user-select:none}
.abb-kirpo.abb-r{background:transparent}
.abb-kirpo-ip,.abb-kirpo-e{position:fixed;display:flex;align-items:center;gap:6px;padding:6px 6px 6px 14px;border-radius:22px;background:#111827;color:#fff;font:600 13.5px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.28)}
.abb-kirpo-ip{left:50%;top:14px;transform:translateX(-50%);max-width:calc(100vw - 24px)}
.abb-kirpo-e{padding:5px;left:0;top:0}
.abb-kirpo-ip button,.abb-kirpo-e button{height:34px;padding:0 13px;border:0;border-radius:17px;background:rgba(255,255,255,.14);color:#fff;font:600 13.5px system-ui,sans-serif;cursor:pointer;white-space:nowrap}
.abb-kirpo-e button.abb-bir{background:#1d5fd6}
.abb-kirpo-ip button:hover,.abb-kirpo-e button:hover{filter:brightness(1.15)}
.abb-kirpo-s{position:fixed;border:2px solid #1d5fd6;box-shadow:0 0 0 9999px rgba(15,23,42,.32);pointer-events:none;cursor:move}
.abb-kirpo-s i{position:absolute;width:18px;height:18px;margin:-10px 0 0 -10px;border:2px solid #1d5fd6;border-radius:50%;background:#fff;pointer-events:auto;touch-action:none}
.abb-kirpo-s i::after{content:"";position:absolute;inset:-12px}
.abb-kirpo-s i[data-t=nw]{left:0;top:0;cursor:nwse-resize}.abb-kirpo-s i[data-t=n]{left:50%;top:0;cursor:ns-resize}.abb-kirpo-s i[data-t=ne]{left:100%;top:0;cursor:nesw-resize}
.abb-kirpo-s i[data-t=e]{left:100%;top:50%;cursor:ew-resize}.abb-kirpo-s i[data-t=se]{left:100%;top:100%;cursor:nwse-resize}.abb-kirpo-s i[data-t=s]{left:50%;top:100%;cursor:ns-resize}
.abb-kirpo-s i[data-t=sw]{left:0;top:100%;cursor:nesw-resize}.abb-kirpo-s i[data-t=w]{left:0;top:50%;cursor:ew-resize}
.abb-kirpo-s b{position:absolute;left:0;top:-26px;padding:2px 7px;border-radius:6px;background:#1d5fd6;color:#fff;font:600 11.5px system-ui,sans-serif;white-space:nowrap}
html[data-ab-temiz] [data-ab-tz]{transition:opacity .2s ease,scale .2s ease}
html[data-ab-temiz=saydam] [data-ab-tz]{opacity:.07!important}
html[data-ab-temiz=kucuk] [data-ab-tz]{opacity:.3!important;scale:.45;transform-origin:var(--ab-tz-o,left top)}
html[data-ab-temiz=gizle] [data-ab-tz]{visibility:hidden!important}
html[data-ab-temiz=saydam] [data-ab-tz]:hover,html[data-ab-temiz=kucuk] [data-ab-tz]:hover{opacity:1!important;scale:1}
@media (prefers-reduced-motion:reduce){html[data-ab-temiz] [data-ab-tz]{transition:none}}`;
    d.head.appendChild(s);
  }
  const KAL = [['ince', 'İnce'], ['orta', 'Orta'], ['kalin', 'Kalın']];
  function durumYaz() {
    if (!kok) return;
    kok.querySelectorAll('[data-b]').forEach((b) => { const k = b.dataset.b; if (k === 'kalem' || k === 'fosfor' || k === 'silgi' || k === 'el') b.setAttribute('aria-pressed', String(arac === k)); });
    kok.querySelectorAll('.abb-rk').forEach((b) => b.setAttribute('aria-pressed', String(arac === 'kalem' && +b.dataset.r === renkI())));
    const kn = kok.querySelector('.abb-kn'); if (kn && K() && K().katlar) { const L = K().katlar(); kn.textContent = String(Math.max(1, L.findIndex((x) => x.i === katK()) + 1)); }
    const tz = kok.querySelector('.abb-tz'); if (tz) tz.value = H.dataset.abTemiz || '';
    const zm = kok.querySelector('.abb-zm'); if (zm) zm.value = V.z;
    const ka = kok.querySelector('[data-b=kal]'); if (ka) { const k = (KAL.find((x) => x[0] === kalAyar().kalinlik) || KAL[1])[1]; ka.title = `Kalınlık: ${k} (dokun: değiştir)`; ka.setAttribute('aria-label', ka.title); }
    const g = kok.querySelector('[data-b=geri]'), i = kok.querySelector('[data-b=ileri]'); if (g) g.disabled = !geri.length; if (i) i.disabled = !ileri.length;
    const sn = kok.querySelector('.abb-sn'); if (sn) sn.textContent = `${V.a + 1} / ${V.s.length}`;
    const on = kok.querySelector('[data-b=once]'), so = kok.querySelector('[data-b=sonra]'); if (on) on.disabled = V.a <= 0; if (so) so.disabled = V.a >= V.s.length - 1;
    const yz = kok.querySelector('.abb-yz'); if (yz) yz.textContent = Math.round(Z * 100) + '%';
    if (kag) kag.dataset.a = arac;
  }
  function ciz(kap, p) {
    stil(); yukle(); arac = aracIlk(); oncekiArac = ''; geri.length = 0; ileri.length = 0; ZM.clear(); ZSIG.clear();
    kap.innerHTML = `<div class="abb-arac" data-ab-ic="" role="toolbar" aria-label="Beyaz sayfa araçları">
<button type="button" data-b="kalem" title="Kalem" aria-label="Kalem">${IK.kalem}</button>${renkler().map((r, i) => `<button type="button" class="abb-rk" data-b="renk" data-r="${i}" title="Renk ${i + 1}" aria-label="Renk ${i + 1}"><i style="--r:${r}"></i></button>`).join('')}
<button type="button" data-b="fosfor" title="Fosforlu kalem (altındaki yazı okunur)" aria-label="Fosforlu kalem">${IK.fosfor}</button><button type="button" data-b="silgi" title="Silgi (yazılan katmanda)" aria-label="Silgi">${IK.silgi}</button>
<button type="button" data-b="kal" title="Kalınlık" aria-label="Kalınlık">${IK.kal}</button><button type="button" data-b="el" title="El: sürükleyerek gez (Boşluk basılı tut da olur)" aria-label="El: gez">${IK.el}</button><span class="abb-ay"></span>
<button type="button" data-b="geri" title="Geri al (Ctrl+Z)" aria-label="Geri al">${IK.geri}</button><button type="button" data-b="ileri" title="Yinele (Ctrl+Y)" aria-label="Yinele">${IK.ileri}</button>
<button type="button" data-b="kat" title="Katmanlar (kalemle ortak)" aria-label="Katmanlar" style="position:relative">${IK.kat}<b class="abb-kn" style="position:absolute;right:3px;bottom:2px;font:700 9px system-ui">1</b></button><span class="abb-ay"></span>
<button type="button" data-b="kirp" title="Kırp: sitede bir bölge seç, buraya ya da yeni sayfaya gelsin" aria-label="Kırp">${IK.kirp}</button>
<select class="abb-tz" title="Temiz ekran: yalnız soru, beyaz sayfa ve kalem kalsın" aria-label="Temiz ekran"><option value="">◐ Temiz ekran: kapalı</option><option value="saydam">◐ Saydam</option><option value="kucuk">◐ Küçült</option><option value="gizle">◐ Gizle</option></select>
<button type="button" data-b="not" title="Notlarıma ekle (bu sayfanın görüntüsü, fotoğraflı not)" aria-label="Notlarıma ekle">${IK.not}</button><button type="button" data-b="temizle" title="Bu sayfada yazılan katmanı ve görselleri temizle (geri alınabilir)" aria-label="Temizle">${IK.sil}</button>
</div><div class="abb-kag"><div class="abb-sayfa"><div class="abb-ic"><div class="abb-gl"></div><svg class="abb-svg" xmlns="${NS}"></svg><div class="abb-gk"></div></div></div></div>
<div class="abb-alt" role="toolbar" aria-label="Sayfalar ve yakınlaştırma"><button type="button" data-b="once" title="Önceki sayfa" aria-label="Önceki sayfa">‹</button><span class="abb-sn" aria-live="polite">1 / 1</span><button type="button" data-b="sonra" title="Sonraki sayfa" aria-label="Sonraki sayfa">›</button>
<button type="button" data-b="yeni" title="Yeni boş sayfa" aria-label="Yeni boş sayfa">＋ Sayfa</button><button type="button" data-b="ssil" title="Bu sayfayı kaldır (geri alınabilir)" aria-label="Bu sayfayı kaldır">✕</button><span class="abb-ay"></span>
<select class="abb-zm" title="Kâğıt" aria-label="Kâğıt">${ZEMIN.map(([k, a]) => `<option value="${k}">${a}</option>`).join('')}</select><span class="abb-bos"></span>
<button type="button" data-b="zk" title="Uzaklaştır (Ctrl −)" aria-label="Uzaklaştır">−</button><button type="button" data-b="sig" class="abb-yz" title="Genişliğe sığdır (Ctrl 0)" aria-label="Genişliğe sığdır">100%</button><button type="button" data-b="zb" title="Yakınlaştır (Ctrl +)" aria-label="Yakınlaştır">+</button></div>`;
    kok = kap; kag = kap.querySelector('.abb-kag'); sayfa = kap.querySelector('.abb-sayfa'); ic = kap.querySelector('.abb-ic'); svg = kap.querySelector('.abb-svg'); gl = kap.querySelector('.abb-gl'); gk = kap.querySelector('.abb-gk');
    P = p || P;
    kap.addEventListener('click', aracTik);
    kap.querySelector('.abb-tz').addEventListener('change', (e) => { temiz(e.target.value || null); });
    kap.querySelector('.abb-zm').addEventListener('change', (e) => { V.z = e.target.value || 'bos'; ic.dataset.z = V.z; sakla(); });
    svg.addEventListener('pointerdown', bas); svg.addEventListener('pointermove', yur); svg.addEventListener('pointerup', bit); svg.addEventListener('pointercancel', bit);
    svg.addEventListener('contextmenu', (e) => e.preventDefault());
    gk.addEventListener('pointerdown', gBas); gk.addEventListener('pointermove', gYur); gk.addEventListener('pointerup', gBit); gk.addEventListener('pointercancel', gBit);
    gk.addEventListener('click', (e) => { const b = e.target.closest('button[data-g=sil]'); if (b) gSil(b.closest('.abb-gd').dataset.i); });
    kag.addEventListener('wheel', tekerlek, { passive: false });
    const icinde = () => !!(P && P.el && (P.el.contains(d.activeElement) || P.el.matches(':hover')));
    const tus = (e) => {
      if (!icinde() || (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) return;
      const c = e.ctrlKey || e.metaKey, k = e.key;
      if (c && /^z$/i.test(k)) { e.preventDefault(); if (e.shiftKey) yinele(); else geriAl(); }
      else if (c && /^y$/i.test(k)) { e.preventDefault(); yinele(); }
      else if (c && (k === '+' || k === '=')) { e.preventDefault(); zAyarla(Z * 1.25); }
      else if (c && (k === '-' || k === '_')) { e.preventDefault(); zAyarla(Z / 1.25); }
      else if (c && k === '0') { e.preventDefault(); sigdir(); }
      else if (k === ' ' && !c && !(e.target && e.target.closest && e.target.closest('button'))) { e.preventDefault(); kag.classList.add('abb-bosluk'); }
      else if (!c && (k === 'PageDown' || k === 'PageUp') && e.altKey) { e.preventDefault(); sayfaGit(V.a + (k === 'PageDown' ? 1 : -1)); }
    };
    const tusB = (e) => { if (e.key === ' ' && kag) kag.classList.remove('abb-bosluk'); };
    d.addEventListener('keydown', tus, true); d.addEventListener('keyup', tusB, true);
    const kat = () => { hepsiniCiz(); durumYaz(); }; const kal = () => { const k = K(); if (k && k.kip) { const t = k.kip(); if ((t === 'kalem' || t === 'fosfor' || t === 'silgi') && k.acik && k.acik()) arac = t; } durumYaz(); };
    const pen = (e) => { if (e.detail && e.detail.anahtar === 'ab-beyaz' && e.detail.tur === 'boy') setTimeout(durumYaz, 50); };
    d.addEventListener('abkat', kat); d.addEventListener('abkalem', kal); d.addEventListener('abpencere', pen);
    let ro = null; try { ro = new ResizeObserver(() => { const s = SY(); if (s && ZSIG.has(s.i)) { Z = sigdirZ(); zUygula(); durumYaz(); } }); ro.observe(kag); } catch (e) { ro = null; }
    hazirla(0); motorTak();
    return { dur() { motorSok(); if (S && S.el) S.el.remove(); S = null; PZ = null; PT.clear(); d.removeEventListener('keydown', tus, true); d.removeEventListener('keyup', tusB, true); d.removeEventListener('abkat', kat); d.removeEventListener('abkalem', kal); d.removeEventListener('abpencere', pen); if (ro) ro.disconnect(); temiz(null); kok = null; P = null; kag = sayfa = ic = svg = gl = gk = null; } };
  }
  // pencere yerleşince genişlik belli olur → sayfa genişliği + ilk yakınlaştırma
  function hazirla(n) {
    if (!kag) return;
    if (kag.clientWidth < 80 && n < 20) { requestAnimationFrame(() => hazirla(n + 1)); return; }
    if (!V.s.length) V.s.push(yeniSayfa());
    V.s.forEach((s) => { if (!s.w) s.w = Math.max(SAYFA_W(), Math.ceil(kenar(s).mx + 24)); });
    V.a = sinir(V.a, 0, V.s.length - 1);
    ilkZ(); hepsiniCiz(); durumYaz(); if (hazirBekle.length) hazirBekle.splice(0).forEach((f) => { try { f(); } catch (e) { /* yok */ } });
  }
  const hazirBekle = [];
  const sigdirZ = () => { const s = SY(); return s ? sinir((((kag && kag.clientWidth) || 600) - 24) / s.w, ZMIN, ZMAX) : 1; };
  function ilkZ() { const s = SY(); if (!s) return; if (ZM.has(s.i)) Z = ZM.get(s.i); else { Z = sigdirZ(); ZSIG.add(s.i); } }
  function zUygula() {
    const s = SY(); if (!s || !ic) return;
    ic.style.width = s.w + 'px'; ic.style.height = s.h + 'px'; ic.style.transform = `scale(${Z})`; ic.style.setProperty('--iz', String(r1(100 / Z) / 100)); ic.dataset.z = V.z;
    svg.setAttribute('viewBox', `0 0 ${s.w} ${s.h}`);
    sayfa.style.width = Math.round(s.w * Z) + 'px'; sayfa.style.height = Math.round(s.h * Z) + 'px';
    const yz = kok && kok.querySelector('.abb-yz'); if (yz) yz.textContent = Math.round(Z * 100) + '%';
  }
  function zAyarla(z2, cx, cy) { // ekran noktası (cx, cy) yerinde kalır; verilmezse görünen alanın ortası
    if (!ic) return; z2 = sinir(z2, ZMIN, ZMAX);
    const kr = kag.getBoundingClientRect(); if (cx == null) { cx = kr.left + kr.width / 2; cy = kr.top + Math.min(kr.height / 2, 200); }
    const r = ic.getBoundingClientRect(), lx = (cx - r.left) / Z, ly = (cy - r.top) / Z;
    Z = z2; const s = SY(); ZM.set(s.i, Z); ZSIG.delete(s.i); zUygula();
    const r2 = ic.getBoundingClientRect(); kag.scrollLeft += r2.left + lx * Z - cx; kag.scrollTop += r2.top + ly * Z - cy;
    durumYaz();
  }
  function sigdir() { const s = SY(); if (!s) return; const y0 = kag.scrollTop / (Z || 1); Z = sigdirZ(); ZM.delete(s.i); ZSIG.add(s.i); zUygula(); kag.scrollLeft = 0; kag.scrollTop = y0 * Z; durumYaz(); }
  function tekerlek(e) {
    if (!(e.ctrlKey || e.metaKey)) return; // düz tekerlek sayfayı gezer
    e.preventDefault(); zAyarla(Z * Math.exp(-sinir(e.deltaY, -120, 120) * 0.0025), e.clientX, e.clientY);
  }
  function aracTik(e) {
    const b = e.target.closest('button[data-b]'); if (!b || b.disabled) return;
    const a = b.dataset.b;
    if (a === 'kalem' || a === 'fosfor' || a === 'silgi' || a === 'el') aracSec(a);
    else if (a === 'renk') { const k = K(); if (k && k.renkSec) k.renkSec(+b.dataset.r); else yaz('ab:krenk', b.dataset.r); aracSec('kalem'); }
    else if (a === 'kal') { const k = K(), i = KAL.findIndex((x) => x[0] === kalAyar().kalinlik), y = KAL[(Math.max(0, i) + 1) % KAL.length]; if (k && k.ayarYaz) k.ayarYaz({ kalinlik: y[0] }); durumYaz(); ipucu(`Kalınlık: ${y[1]}`); }
    else if (a === 'geri') geriAl();
    else if (a === 'ileri') yinele();
    else if (a === 'kat') { const k = K(); if (k && k.katMenu) k.katMenu(b); }
    else if (a === 'kirp') kirpSec('ekle');
    else if (a === 'not') notlara();
    else if (a === 'temizle') temizle();
    else if (a === 'once') sayfaGit(V.a - 1);
    else if (a === 'sonra') sayfaGit(V.a + 1);
    else if (a === 'yeni') sayfaEkle(yeniSayfa());
    else if (a === 'ssil') sayfaKaldir();
    else if (a === 'zk') zAyarla(Z / 1.25);
    else if (a === 'zb') zAyarla(Z * 1.25);
    else if (a === 'sig') sigdir();
  }
  // ---------- sayfalar ----------
  function sayfaGit(i, ust) {
    if (!V.s.length) return; i = sinir(i, 0, V.s.length - 1);
    if (i !== V.a) { const s0 = SY(); if (s0 && kag) s0._y = kag.scrollTop / (Z || 1); }
    V.a = i; ilkZ(); hepsiniCiz(); if (kag) { kag.scrollLeft = 0; kag.scrollTop = ust ? 0 : (SY()._y || 0) * Z; } sakla(); durumYaz();
  }
  function sayfaEkle(s, gorselli) {
    const bos = SY() && !SY().o.length && !SY().g.length;
    if (gorselli && bos && V.s.length) { const at = V.a, eski = V.s[at]; V.s[at] = s; adim({ t: 'sdeg', s, e: eski, at }); }
    else { const at = Math.min(V.a + 1, V.s.length); V.s.splice(at, 0, s); V.a = at; adim({ t: 'sek', s, at }); }
    sayfaGit(V.s.indexOf(s), true);
    if (!gorselli) ipucu(`Yeni sayfa (${V.a + 1} / ${V.s.length}).`);
  }
  function sayfaKaldir() {
    const s = SY(); if (!s) return;
    if (V.s.length === 1 && !s.o.length && !s.g.length) { ipucu('Kaldırılacak sayfa yok.'); return; }
    const at = V.a; V.s.splice(at, 1); if (!V.s.length) V.s.push(yeniSayfa());
    adim({ t: 'ssil', s, at }); sayfaGit(Math.min(at, V.s.length - 1), true); ipucu('Sayfa kaldırıldı · geri al (Ctrl+Z) ile döner.');
  }
  // ---------- çizim ----------
  function yolEl(o) {
    const e = d.createElementNS(NS, 'path');
    if (o.b && !o.f) { e.setAttribute('d', konturD(o.p, o.b, o.w)); e.setAttribute('fill', o.r); e.setAttribute('class', 'abb-dolu'); }
    else { e.setAttribute('d', yolD(o.p)); e.setAttribute('stroke', o.r); e.setAttribute('stroke-width', o.w); if (o.f) { e.setAttribute('stroke-opacity', '0.45'); e.setAttribute('class', 'abb-fos'); } }
    e.dataset.i = o.i; if (katG(o.k)) e.style.display = 'none'; return e;
  }
  function gEl(g) {
    const e = d.createElement('div'); e.className = 'abb-g'; e.dataset.i = g.i; e.style.cssText = `left:${g.x}px;top:${g.y}px;width:${g.w}px;height:${g.h}px`;
    e.innerHTML = '<img alt="Kırpılmış görsel" draggable="false" decoding="async">';
    GDB.al(g.i).then((u) => { if (u) e.querySelector('img').src = u; }).catch(() => {});
    return e;
  }
  function gkEl(g) {
    const e = d.createElement('div'); e.className = 'abb-gd'; e.dataset.i = g.i; e.style.cssText = `left:${g.x}px;top:${g.y}px;width:${g.w}px;height:${g.h}px`;
    e.innerHTML = '<div class="abb-gd-u"><button type="button" data-g="tasi" title="Tut-sürükle: taşı" aria-label="Taşı">⠿</button><button type="button" data-g="sil" title="Kaldır (geri alınabilir)" aria-label="Kaldır">×</button></div><div class="abb-gd-b"><button type="button" data-g="boy" title="Tut-sürükle: büyüt / küçült" aria-label="Boyutlandır">◢</button></div>';
    return e;
  }
  function hepsiniCiz() {
    if (!svg) return; const s = SY(); if (!s) return;
    svg.textContent = ''; gl.textContent = ''; gk.textContent = '';
    s.g.forEach((g) => { gl.appendChild(gEl(g)); gk.appendChild(gkEl(g)); });
    s.o.forEach((o) => svg.appendChild(yolEl(o)));
    boyAyarla();
  }
  function boyAyarla() {
    const s = SY(); if (!s) return; const k = kenar(s);
    s.h = Math.max(s.h || 1400, Math.ceil(k.my + 600)); if (k.mx + 24 > s.w) s.w = Math.ceil(k.mx + 24);
    zUygula();
  }
  let S = null, PZ = null; const PT = new Map();
  const kalemVar = () => oku('ab:kalem-gordu') === '1';
  const parmakCizer = () => !!kalAyar().parmak || !kalemVar();
  function nokta(e) { const r = ic.getBoundingClientRect(); return { x: r1((e.clientX - r.left) / Z), y: r1((e.clientY - r.top) / Z) }; }
  const bp = (v) => Math.round(sinir(v, 0, 1) * 100);
  // kalem tuşuna havada basış (uç değmeden; basınç 0, ana düğme biti yok): çizgi değildir — hareketi çekirdek tanır
  const havaBasis = (e) => e.pointerType === 'pen' && !(e.pressure > 0) && !((e.buttons || 0) & 1) && (((e.buttons || 0) & 34) !== 0 || e.button === 2 || e.button === 5);
  const temasVar = (e) => ((e.buttons || 0) & 1) !== 0 || e.pressure > 0;
  function bas(e) {
    xIsle(e);
    const tip = e.pointerType || 'mouse';
    // bitişi gelmemiş «havada tuş» durumu (kalem tuş basılıyken uzaklaştı) yeni basışı engellemesin; avuç (parmak) kısa süre yine sayılmaz
    if (S && S.hava && (tip !== 'touch' || performance.now() - S.t > 2500)) S = null;
    if (tip === 'pen' && (havaBasis(e) || xYut(e.pointerId))) { // uç sonradan değerse çizgi o andan başlar (yur)
      e.preventDefault(); if (!S) { S = { id: e.pointerId, hava: true, tip, t: performance.now() }; try { svg.setPointerCapture(e.pointerId); } catch (x) { /* yok */ } }
      return;
    }
    basla(e, tip);
  }
  function basla(e, tip) {
    if (tip === 'touch') {
      if (S && S.tip === 'pen') return; // kalemle yazarken avuç
      PT.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (PT.size >= 2) { e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) { /* yok */ } sikBas(); return; }
    }
    if (S) return;
    try { svg.setPointerCapture(e.pointerId); } catch (x) { /* yok */ }
    const gez = arac === 'el' || kag.classList.contains('abb-bosluk') || (tip === 'mouse' && e.button === 1) || (tip === 'touch' && !parmakCizer());
    if (gez) { e.preventDefault(); S = { id: e.pointerId, kay: true, x: e.clientX, y: e.clientY, tip }; kag.classList.add('abb-gez'); return; }
    if (tip === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    const q = nokta(e), sil = arac === 'silgi' || (e.buttons & 32) !== 0 || (tip === 'pen' && (e.buttons & 2) !== 0);
    S = { id: e.pointerId, sil, p: [q.x, q.y], b: null, f: arac === 'fosfor', n: 0, tip, t0: performance.now(), raf: 0 };
    if (sil) { silAt(q.x, q.y); return; }
    S.bas = tip === 'pen' && !S.f && kalAyar().basinc !== false;
    if (S.bas) S.b = [bp(e.pressure || 0.5)];
    S.w = S.f ? 14 : S.bas ? r1(3 * KK()) : (K() && K().kalinlik ? K().kalinlik({ ay: kalAyar() }) : 2.6);
    S.r = S.f ? FOSFOR : renkler()[renkI()] || '#111827';
    S.el = yolEl({ r: S.r, w: S.w, p: S.p, b: S.b, f: S.f ? 1 : 0 }); svg.appendChild(S.el);
  }
  function yur(e) {
    xIsle(e);
    if (e.pointerType === 'touch' && PT.has(e.pointerId)) { PT.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (PZ) { sikYur(); return; } }
    if (!S || e.pointerId !== S.id) return;
    if (S.hava) { // havada basılan tuşla gelen basış: uç değdiyse çizgi buradan; tuş bırakılmış görünüyorsa (bitiş olayı kaçtı) durum kapanır
      S.t = performance.now();
      if (!e.buttons && !(e.pressure > 0)) S = null;
      else if (temasVar(e) && !xYut(e.pointerId)) { S = null; basla(e, 'pen'); }
      return;
    }
    if (S.kay) { kag.scrollTop -= e.clientY - S.y; kag.scrollLeft -= e.clientX - S.x; S.x = e.clientX; S.y = e.clientY; return; }
    const L = e.getCoalescedEvents ? e.getCoalescedEvents() : null, md = 0.5 / Z;
    for (const ev of (L && L.length ? L : [e])) {
      const q = nokta(ev);
      if (S.sil) { silAt(q.x, q.y); continue; }
      const n = S.p.length; if (Math.abs(q.x - S.p[n - 2]) < md && Math.abs(q.y - S.p[n - 1]) < md) continue;
      S.p.push(q.x, q.y); if (S.b) S.b.push(bp(ev.pressure || 0.5));
    }
    if (!S.sil && !S.raf) { const s = S; s.raf = requestAnimationFrame(() => { s.raf = 0; if (s.el) s.el.setAttribute('d', s.b ? konturD(s.p, s.b, s.w) : yolD(s.p)); }); }
    const q = nokta(e), sy = SY(); if (q.y > sy.h - 160) { sy.h += 600; zUygula(); }
  }
  function bit(e) {
    xIsle(e);
    if (e.pointerType === 'touch') { PT.delete(e.pointerId); if (PZ) { if (PT.size < 2) { PZ = null; const kal = [...PT.entries()][0]; S = kal ? { id: kal[0], kay: true, x: kal[1].x, y: kal[1].y, tip: 'touch' } : null; } return; } }
    if (!S || e.pointerId !== S.id) return;
    const s = S; S = null; kag.classList.remove('abb-gez'); if (s.raf) cancelAnimationFrame(s.raf);
    if (s.hava || s.kay) return;
    if (s.sil) { if (s.n) { sakla(); durumYaz(); } return; }
    if (e.type === 'pointercancel' && s.p.length < 8) { if (s.el) s.el.remove(); return; }
    // hareket çekirdekte tanındı (tuş + dokunuş, uç çift dokunuş …): bu dokunuşun kıpırdamayan izi bırakılmaz
    if (s.tip === 'pen' && xYut(s.id) && yayilim(s.p) < 12 / Z) { if (s.el) s.el.remove(); return; }
    if (s.p.length === 2) { s.p.push(s.p[0] + 0.1, s.p[1] + 0.1); if (s.b) s.b.push(s.b[0]); }
    let w = s.w; if (!s.f && !s.b && K() && K().kalinlik) w = K().kalinlik({ bn: 0, bs: 0, ay: kalAyar() });
    const o = { i: yeniId(), r: s.r, w, p: s.p.map(r1) };
    if (s.b) o.b = s.b; if (s.f) o.f = 1; if (katK() !== 'k1') o.k = katK();
    if (s.el) s.el.remove(); const sy = SY(); sy.o.push(o); svg.appendChild(yolEl(o)); adim({ t: 'ek', s: sy, o }); sakla(); boyAyarla();
    sonNokta = s.tip === 'pen' && yayilim(o.p) < 12 / Z ? { o, t: performance.now() } : null;
  }
  // iki parmak: sıkıştır = büyüt / küçült, sürükle = gez (parmakla başlamış çizgi iptal)
  function sikBas() {
    if (S && !S.kay && S.tip === 'touch') { if (S.el) S.el.remove(); if (S.raf) cancelAnimationFrame(S.raf); }
    if (S && !S.kay && S.tip !== 'touch') return;
    S = null; kag.classList.remove('abb-gez');
    const [a, b] = [...PT.values()], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, r = ic.getBoundingClientRect();
    PZ = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: Z, lx: (mx - r.left) / Z, ly: (my - r.top) / Z };
  }
  function sikYur() {
    const [a, b] = [...PT.values()]; if (!a || !b) return;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, s = SY();
    Z = sinir((PZ.z0 * Math.hypot(a.x - b.x, a.y - b.y)) / PZ.d0, ZMIN, ZMAX); ZM.set(s.i, Z); ZSIG.delete(s.i); zUygula();
    const r2 = ic.getBoundingClientRect(); kag.scrollLeft += r2.left + PZ.lx * Z - mx; kag.scrollTop += r2.top + PZ.ly * Z - my;
    const yz = kok && kok.querySelector('.abb-yz'); if (yz) yz.textContent = Math.round(Z * 100) + '%';
  }
  const uzak = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; const t = L ? sinir(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
  function silAt(x, y) {
    const ak = katK(), sy = SY();
    for (const o of sy.o.slice()) {
      if ((o.k || 'k1') !== ak || katG(o.k)) continue;
      const p = o.p, esik = Math.max(10 / Math.min(Z, 1.5), o.w / 2 + 5);
      for (let j = 0; j + 1 < p.length; j += 2) {
        const bx = j + 3 < p.length ? p[j + 2] : p[j], by = j + 3 < p.length ? p[j + 3] : p[j + 1];
        if (uzak(x, y, p[j], p[j + 1], bx, by) <= esik) { sy.o.splice(sy.o.indexOf(o), 1); const el = svg.querySelector(`path[data-i="${o.i}"]`); if (el) el.remove(); adim({ t: 'sil', s: sy, o }); if (S) S.n++; break; }
      }
    }
  }
  // geri al / yinele: her adım kendi sayfasını taşır; işlem o sayfaya geçer
  function isle(a, geriMi) {
    const s = a.s, ekle = (t) => (t === a.t) !== geriMi;
    if (a.t === 'ek' || a.t === 'sil') { if (ekle('ek')) s.o.push(a.o); else s.o = s.o.filter((o) => o !== a.o); }
    else if (a.t === 'gek' || a.t === 'gsil') { if (ekle('gek')) s.g.push(a.g); else s.g = s.g.filter((g) => g !== a.g); }
    else if (a.t === 'gtas') { const g = s.g.find((x) => x.i === a.i); if (g) { const t = { x: g.x, y: g.y, w: g.w, h: g.h }; Object.assign(g, { x: a.x, y: a.y, w: a.w, h: a.h }); Object.assign(a, t); } }
    else if (a.t === 'temiz') { if (geriMi) { s.o.push(...a.o); s.g.push(...a.g); } else { s.o = s.o.filter((o) => !a.o.includes(o)); s.g = s.g.filter((g) => !a.g.includes(g)); } }
    else if (a.t === 'sek' || a.t === 'ssil') { if (ekle('sek')) { V.s = V.s.filter((x) => x !== s); V.s.splice(Math.min(a.at, V.s.length), 0, s); } else { V.s = V.s.filter((x) => x !== s); if (!V.s.length) V.s.push(yeniSayfa()); } }
    else if (a.t === 'sdeg') { const [yeni, eski] = geriMi ? [a.e, a.s] : [a.s, a.e]; const i = V.s.indexOf(eski); if (i >= 0) V.s[i] = yeni; }
    const hedef = a.t === 'sdeg' ? (geriMi ? a.e : a.s) : s, i = V.s.indexOf(hedef);
    V.a = i >= 0 ? i : sinir(V.a, 0, V.s.length - 1);
    ilkZ(); sakla(); hepsiniCiz(); durumYaz();
  }
  function geriAl() { const a = geri.pop(); if (!a) { ipucu('Geri alınacak bir şey yok.'); return; } isle(a, true); ileri.push(a); durumYaz(); }
  function yinele() { const a = ileri.pop(); if (!a) { ipucu('Yinelenecek bir şey yok.'); return; } isle(a, false); geri.push(a); durumYaz(); }
  function temizle() {
    const ak = katK(), sy = SY(), O = sy.o.filter((o) => (o.k || 'k1') === ak), G = sy.g.slice();
    if (!O.length && !G.length) { ipucu('Bu sayfada temizlenecek bir şey yok.'); return; }
    sy.o = sy.o.filter((o) => !O.includes(o)); sy.g = []; adim({ t: 'temiz', s: sy, o: O, g: G }); sakla(); hepsiniCiz();
    ipucu('Temizlendi · geri al (Ctrl+Z) ile döner.');
  }

  // ---------- görsel taşı / boyutlandır / kaldır ----------
  let GT = null;
  function gBas(e) {
    const b = e.target.closest('button[data-g=tasi], button[data-g=boy]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); const kut = b.closest('.abb-gd'), g = SY().g.find((x) => x.i === kut.dataset.i); if (!g) return;
    const q = nokta(e); GT = { id: e.pointerId, g, kut, im: gl.querySelector(`.abb-g[data-i="${g.i}"]`), mod: b.dataset.g, dx: q.x - g.x, dy: q.y - g.y, o: g.h / (g.w || 1), x0: g.x, y0: g.y, w0: g.w, h0: g.h };
    kut.classList.add('abb-on'); try { b.setPointerCapture(e.pointerId); } catch (x) { /* yok */ }
  }
  function gYur(e) {
    if (!GT || e.pointerId !== GT.id) return; const q = nokta(e), g = GT.g;
    if (GT.mod === 'tasi') { g.x = Math.max(0, r1(q.x - GT.dx)); g.y = Math.max(0, r1(q.y - GT.dy)); }
    else { g.w = Math.max(40, r1(q.x - g.x)); g.h = r1(g.w * GT.o); }
    for (const el of [GT.kut, GT.im]) if (el) Object.assign(el.style, { left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px' });
  }
  function gBit(e) {
    if (!GT || e.pointerId !== GT.id) return; const t = GT; GT = null; t.kut.classList.remove('abb-on'); const g = t.g;
    if (g.x !== t.x0 || g.y !== t.y0 || g.w !== t.w0 || g.h !== t.h0) { adim({ t: 'gtas', s: SY(), i: g.i, x: t.x0, y: t.y0, w: t.w0, h: t.h0 }); sakla(); boyAyarla(); }
  }
  function gSil(i) { const sy = SY(), g = sy.g.find((x) => x.i === i); if (!g) return; sy.g = sy.g.filter((x) => x !== g); adim({ t: 'gsil', s: sy, g }); sakla(); hepsiniCiz(); }

  // ---------- kırp ----------
  let h2cP = null;
  // Kırpma kitaplığı depodan (ortak/vendor/) yüklenir: site kökünün güvenlik kuralı (script-src 'self') dış kökenden betiğe izin vermez.
  // html2canvas-pro 2.6.5 (MIT): yeni renk yazımlarını (color-mix, oklch …) da çözer.
  const H2C_YOL = 'vendor/html2canvas-pro.min.js?v=2.6.5';
  const h2cHata = (tur, ic) => { const e = new Error(tur); e.ab = tur; if (ic) e.ic = ic; return e; };
  const h2c = () => (typeof window.html2canvas === 'function' ? Promise.resolve(window.html2canvas) : h2cP || (h2cP = new Promise((ok, no) => {
    let adres = ''; try { const ben = ME || (d.querySelector('script[src*="beyaz.js"]') || {}).src || ''; adres = ben ? new URL(H2C_YOL, ben).href : ''; } catch (e) { adres = ''; }
    if (!adres) { h2cP = null; no(h2cHata('yuk')); return; }
    const s = d.createElement('script'); s.src = adres; s.async = true;
    s.onload = () => (typeof window.html2canvas === 'function' ? ok(window.html2canvas) : (h2cP = null, no(h2cHata('yuk')))); s.onerror = () => { h2cP = null; no(h2cHata('yuk')); }; d.head.appendChild(s);
  })));
  const kirpHataMetni = (e) => {
    try { window.AbBeyaz._sonHata = String((e && (e.ic || e)) || ''); console.warn('[kırp]', e && (e.ic || e)); } catch (x) { /* yok */ }
    if (e && e.ab === 'yuk') return 'Kırpma aracı yüklenemedi; bağlantını denetleyip yeniden dene.';
    if (e && e.ab === 'buyuk') return 'Bu bölge çok büyük; daha küçük bir yer seç.';
    return 'Bu bölge çizilemedi; biraz daha küçük ya da başka bir yer seçmeyi dene.';
  };
  const KUI = '.abb-kirpo, .abp[data-abp="ab-beyaz"], .abi-serit, .abi-dug, .abi-ip, .abi-yuzey, .abi-kapi, .abi-ui, .abv-ui, .abv-pin, .ab-balon, .ab-cip, .abm, .ab-menu';
  // hedef: 'yeni' (yeni sayfa + Notlarım) | 'ekle' (açık sayfaya ekle)
  // ilkArac: kırpma bitip çizim sayfası açılınca seçili gelecek araç (kirpYeni({ arac }))
  function kirpSec(hedef, ilkArac) {
    if (d.querySelector('.abb-kirpo')) return;
    h2c().catch(() => {}); stil();
    const pel = P && P.el && P.el.isConnected ? P.el : null; if (pel) pel.style.visibility = 'hidden';
    const ort = d.createElement('div'); ort.className = 'abb-kirpo abi-ui'; ort.setAttribute('role', 'dialog'); ort.setAttribute('aria-label', 'Ekran kırpma');
    ort.innerHTML = `<div class="abb-kirpo-ip"><span>Kırpılacak yeri sürükleyerek seç</span><button type="button" data-k="bos">Boş sayfa</button><button type="button" data-k="vaz">Vazgeç</button></div>
<div class="abb-kirpo-s" hidden>${['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map((k) => `<i data-t="${k}"></i>`).join('')}<b></b></div>
<div class="abb-kirpo-e" hidden><button type="button" data-k="yeni"${hedef === 'yeni' ? ' class="abb-bir"' : ''}>✂ Yeni sayfada aç</button>${pel ? `<button type="button" data-k="ekle"${hedef === 'ekle' ? ' class="abb-bir"' : ''}>＋ Bu sayfaya ekle</button>` : ''}<button type="button" data-k="vaz">Vazgeç</button></div>`;
    d.body.appendChild(ort);
    const sc = ort.querySelector('.abb-kirpo-s'), ey = ort.querySelector('.abb-kirpo-e'), ip = ort.querySelector('.abb-kirpo-ip');
    let R = null, M = null, sonDok = 0, mesgul = false;
    const vw = () => H.clientWidth || innerWidth, vh = () => innerHeight;
    const goster = () => {
      if (!R) { sc.hidden = true; ey.hidden = true; ort.classList.remove('abb-r'); return; }
      ort.classList.add('abb-r'); sc.hidden = false;
      Object.assign(sc.style, { left: R.l + 'px', top: R.t + 'px', width: R.r - R.l + 'px', height: R.b - R.t + 'px' });
      sc.querySelector('b').textContent = `${Math.round(R.r - R.l)} × ${Math.round(R.b - R.t)}`;
    };
    // yakınlaştırılmış sayfada (görsel görünüm ≠ yerleşim görünümü) şerit ve ipucu görünen alanda kalır; ölçek 1/s ile okunur boyda tutulur
    const gg = () => { const v = window.visualViewport; if (!v || !(v.width > 0)) return { l: 0, t: 0, w: vw(), h: vh(), s: 1 }; return { l: v.offsetLeft || 0, t: v.offsetTop || 0, w: v.width, h: v.height, s: v.scale || 1 }; };
    const ipYer = () => {
      const g = gg(); if (Math.abs(g.s - 1) < 0.02 && !g.l && !g.t) { ip.style.removeProperty('left'); ip.style.removeProperty('top'); ip.style.removeProperty('transform'); ip.style.removeProperty('max-width'); return; }
      ip.style.left = g.l + g.w / 2 + 'px'; ip.style.top = g.t + 12 / g.s + 'px'; ip.style.transformOrigin = '50% 0'; ip.style.transform = `translateX(-50%) scale(${1 / g.s})`; ip.style.maxWidth = Math.max(160, g.w * g.s - 16) + 'px';
    };
    const eylem = () => {
      if (!R || M) { ey.hidden = true; return; }
      ey.hidden = false; const g = gg(), k = 1 / g.s, bos = Math.abs(g.s - 1) < 0.02 && !g.l && !g.t;
      ey.style.transformOrigin = '0 0'; ey.style.transform = bos ? '' : `scale(${k})`;
      const w = ey.offsetWidth * (bos ? 1 : k), h = ey.offsetHeight * (bos ? 1 : k), m = 8 * (bos ? 1 : k);
      const ust = bos ? 0 : g.t, alt = bos ? vh() : g.t + g.h, sol = bos ? 0 : g.l, sag = bos ? vw() : g.l + g.w, a12 = 12 * (bos ? 1 : k);
      let y = R.b + a12; if (y + h > alt - m) y = R.t - h - a12; if (y < ust + m) y = Math.max(ust + m, Math.min(R.b - h - 10, alt - h - m));
      y = sinir(y, ust + m, Math.max(ust + m, alt - h - m));
      ey.style.left = sinir((R.l + R.r) / 2 - w / 2, sol + m, Math.max(sol + m, sag - w - m)) + 'px'; ey.style.top = y + 'px';
    };
    const vvGun = () => { if (mesgul) return; ipYer(); if (R && !M) eylem(); };
    const VV = window.visualViewport; if (VV && VV.addEventListener) { VV.addEventListener('resize', vvGun); VV.addEventListener('scroll', vvGun); } ipYer();
    const bitir = () => { ort.remove(); removeEventListener('keydown', tus, true); if (VV && VV.removeEventListener) { VV.removeEventListener('resize', vvGun); VV.removeEventListener('scroll', vvGun); } if (pel) pel.style.visibility = ''; };
    const yap = (k) => {
      if (mesgul) return;
      if (k === 'vaz') { bitir(); return; }
      if (k === 'bos') { bitir(); ac(() => { sayfaEkle(yeniSayfa()); aracDis(ilkArac); }); return; }
      if (!R) return;
      const r = { left: R.l, top: R.t, width: R.r - R.l, height: R.b - R.t };
      mesgul = true; sc.hidden = true; ey.hidden = true; ort.classList.add('abb-r'); ip.innerHTML = '<span>Kırpılıyor…</span>'; ip.style.pointerEvents = 'none';
      ort.style.pointerEvents = 'none'; const metin = metinTopla(r); ort.style.pointerEvents = ''; // yalnız görünen (üstte duran) yazı
      yakala(r).then((cv) => kirpBitti(k, r, cv, metin, () => { ort.remove(); }, bitir, ilkArac)).catch((e) => { bitir(); ipucu(kirpHataMetni(e)); });
    };
    const tus = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); bitir(); }
      else if (e.key === 'Enter' && R) { e.preventDefault(); e.stopPropagation(); yap(hedef === 'ekle' && pel ? 'ekle' : 'yeni'); }
    };
    addEventListener('keydown', tus, true); // pencere.js'in Esc'inden önce
    ort.addEventListener('click', (e) => { const b = e.target.closest('button[data-k]'); if (b) { e.preventDefault(); yap(b.dataset.k); } });
    ort.addEventListener('pointerdown', (e) => {
      if (mesgul || e.target.closest('button')) return;
      e.preventDefault(); const x = e.clientX, y = e.clientY, t = e.target.closest('i[data-t]');
      const ici = R && x > R.l && x < R.r && y > R.t && y < R.b;
      if (ici && performance.now() - sonDok < 350) { yap(hedef === 'ekle' && pel ? 'ekle' : 'yeni'); return; } // çift dokun = kırp
      sonDok = performance.now();
      M = t && R ? { k: t.dataset.t, x, y, R0: { ...R } } : ici ? { k: 'tasi', x, y, R0: { ...R } } : { k: 'yeni', x, y };
      if (M.k === 'yeni') R = null;
      ey.hidden = true; try { ort.setPointerCapture(e.pointerId); } catch (x2) { /* yok */ }
    });
    ort.addEventListener('pointermove', (e) => {
      if (!M) return; const x = sinir(e.clientX, 0, vw()), y = sinir(e.clientY, 0, vh()), dx = x - M.x, dy = y - M.y;
      if (M.k === 'yeni') { if (Math.abs(dx) + Math.abs(dy) < 4) return; R = { l: Math.min(M.x, x), t: Math.min(M.y, y), r: Math.max(M.x, x), b: Math.max(M.y, y) }; }
      else if (M.k === 'tasi') { const w = M.R0.r - M.R0.l, h = M.R0.b - M.R0.t, l = sinir(M.R0.l + dx, 0, vw() - w), t = sinir(M.R0.t + dy, 0, vh() - h); R = { l, t, r: l + w, b: t + h }; }
      else {
        const q = { ...M.R0 };
        if (M.k.includes('n')) q.t = Math.min(q.b - 16, q.t + dy); if (M.k.includes('s')) q.b = Math.max(q.t + 16, q.b + dy);
        if (M.k.includes('w')) q.l = Math.min(q.r - 16, q.l + dx); if (M.k.includes('e')) q.r = Math.max(q.l + 16, q.r + dx);
        R = q;
      }
      goster();
    });
    const birak = () => { if (!M) return; M = null; if (R && (R.r - R.l < 12 || R.b - R.t < 12)) R = null; goster(); eylem(); ip.querySelector('span').textContent = R ? 'Kenarlardan ayarla, içinden taşı · çift dokun ya da Enter: kırp' : 'Kırpılacak yeri sürükleyerek seç'; };
    ort.addEventListener('pointerup', birak); ort.addEventListener('pointercancel', birak);
    // tekerlek: alttaki gezilebilir alanı ötele (seçim ekranda kalır)
    ort.addEventListener('wheel', (e) => {
      e.preventDefault(); ort.style.pointerEvents = 'none'; let el = d.elementFromPoint(e.clientX, e.clientY); ort.style.pointerEvents = '';
      while (el && el !== d.body && el !== H) { const cs = getComputedStyle(el); if (/(auto|scroll)/.test(cs.overflowY + cs.overflowX) && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) break; el = el.parentElement; }
      (el && el !== d.body && el !== H ? el : d.scrollingElement || H).scrollBy(e.deltaX, e.deltaY);
    }, { passive: false });
  }
  // bölgedeki görünür yazının başı (Notlarım'da aranabilsin)
  function metinTopla(r) {
    const tw = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT); let n, s = '', k = 0;
    const kes = (q) => q.bottom > r.top && q.top < r.top + r.height && q.right > r.left && q.left < r.left + r.width;
    while ((n = tw.nextNode()) && s.length < 160 && k++ < 30000) {
      if (!n.nodeValue.trim()) continue; const el = n.parentElement;
      if (!el || el.closest(KUI + ', script, style, noscript, .katex-mathml, mjx-assistive-mml')) continue;
      if (!kes(el.getBoundingClientRect())) continue;
      const g = d.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect(); if (!kes(q)) continue;
      const cx = sinir((q.left + q.right) / 2, r.left + 1, r.left + r.width - 1), cy = sinir((q.top + q.bottom) / 2, r.top + 1, r.top + r.height - 1), ust = d.elementFromPoint(cx, cy);
      if (!ust || !(el.contains(ust) || ust.contains(el))) continue; // başka öğenin altında kalan yazı sayılmaz
      s += ' ' + n.nodeValue.trim();
    }
    return s.replace(/\s+/g, ' ').trim().slice(0, 140);
  }
  // vurgular (CSS Custom Highlight) html2canvas'a görünmez → aralıkların kutuları tuvale «çarp» karışımıyla basılır (yazı koyu kalır, okunur)
  const HRENK = { 'abv-0': [255, 212, 59, 0.46], 'abv-1': [105, 219, 124, 0.46], 'abv-2': [116, 192, 252, 0.46], 'abv-3': [247, 131, 172, 0.46], 'abv-4': [255, 169, 77, 0.46], 'abv-p': [255, 128, 0, 0.6] };
  const hRenk = (w, ad) => HRENK[ad] || null; // vurgu.js RENK ile aynı (::highlight için getComputedStyle her tarayıcıda yok)
  function metinKutulari(g, w) {
    const sc0 = g.startContainer, ec = g.endContainer;
    if (sc0 === ec && sc0.nodeType === 3) return [...g.getClientRects()];
    const L = [], kok = g.commonAncestorContainer, tw = w.document.createTreeWalker(kok.nodeType === 3 ? kok.parentNode : kok, NodeFilter.SHOW_TEXT); let n, k = 0;
    while ((n = tw.nextNode()) && k++ < 5000) {
      if (!g.intersectsNode(n)) continue;
      const p = w.document.createRange(); p.selectNodeContents(n);
      if (n === sc0) p.setStart(n, g.startOffset); if (n === ec) p.setEnd(n, g.endOffset);
      for (const q of p.getClientRects()) L.push(q);
    }
    return L;
  }
  function vurguBas(cx, w, r, sc, ox, oy, derin) {
    let HL = null; try { HL = w.CSS && w.CSS.highlights; } catch (e) { HL = null; }
    cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'multiply'; // html2canvas bağlamı ölçek + öteleme bırakır
    if (HL) {
      for (const [ad, h] of HL) {
        const c = hRenk(w, ad); if (!c) continue;
        const k = c[3]; cx.fillStyle = `rgb(${Math.round(255 - (255 - c[0]) * k)},${Math.round(255 - (255 - c[1]) * k)},${Math.round(255 - (255 - c[2]) * k)})`;
        for (const g of h) {
          if (!g.startContainer || !g.startContainer.isConnected) continue;
          for (const q of metinKutulari(g, w)) {
            const l = Math.max(q.left + ox, r.left), t = Math.max(q.top + oy, r.top), rr = Math.min(q.right + ox, r.left + r.width), b = Math.min(q.bottom + oy, r.top + r.height);
            if (rr > l && b > t) cx.fillRect((l - r.left) * sc, (t - r.top) * sc, (rr - l) * sc, (b - t) * sc);
          }
        }
      }
    }
    cx.restore();
    if (derin > 0) { // aynı kökenli çerçevelerin vurguları
      for (const f of w.document.querySelectorAll('iframe')) {
        let fw = null; try { fw = f.contentWindow; if (!fw || !fw.document) continue; } catch (e) { continue; }
        const q = f.getBoundingClientRect(); if (q.right + ox < r.left || q.left + ox > r.left + r.width || q.bottom + oy < r.top || q.top + oy > r.top + r.height) continue;
        vurguBas(cx, fw, r, sc, ox + q.left + f.clientLeft, oy + q.top + f.clientTop, derin - 1);
      }
    }
  }
  // ---- kırpma çizimi: ekranda görünenle aynı olsun (kopya belge üzerinde düzeltmeler; her biri başarısızsa kırpma yine de çizilir) ----
  const ATLAMA = /^(STYLE|LINK|META|SCRIPT|NOSCRIPT|TEMPLATE|OPTION|OPTGROUP|TITLE|BASE|HEAD|DEFS|SYMBOL|CLIPPATH|MASK|PATTERN|LINEARGRADIENT|RADIALGRADIENT|FILTER|MARKER|STOP)$/i;
  const SVGKAP = 'defs,symbol,clipPath,mask,pattern,linearGradient,radialGradient,filter,marker';
  let kapaliBilgi = new WeakMap(); // ebeveyn → {ozet: ilk <summary>, cv: content-visibility hidden mı}
  // K-A: kapalı <details> içeriği ile content-visibility:hidden ebeveynin çocukları çizilmez (ekranda görünmüyor)
  function gizliMi(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.matches && el.matches(KUI)) return true;
    const p = el.parentElement; if (!p || ATLAMA.test(el.tagName)) return false;
    let b = kapaliBilgi.get(p);
    if (!b) {
      b = { ozet: null, cv: false };
      try { if (p.tagName === 'DETAILS') b.ozet = Array.prototype.find.call(p.children, (c) => c.tagName === 'SUMMARY') || null; } catch (e) { /* yok */ }
      try { const v = p.ownerDocument.defaultView.getComputedStyle(p).contentVisibility; b.cv = v === 'hidden'; } catch (e) { /* yok */ }
      kapaliBilgi.set(p, b);
    }
    const kapali = p.tagName === 'DETAILS' && !p.open && el !== b.ozet;
    if (!kapali && !b.cv) return false;
    try { if (String(el.tagName).toLowerCase() === 'svg' && el.querySelector(SVGKAP)) return false; } catch (e) { /* yok */ } // başka yerden başvurulan tanımlar kalsın
    return true;
  }
  const ham = (s) => String(s || '').trim();
  // K-B: <summary> işaretini sayı yerine ok olarak çiz
  function ozetOku(kd, kw) {
    for (const sm of kd.querySelectorAll('summary')) {
      try {
        const cs = kw.getComputedStyle(sm); if (cs.display !== 'list-item' || !/^disclosure/.test(cs.listStyleType)) continue;
        let ic = 'normal'; try { ic = ham(kw.getComputedStyle(sm, '::marker').content) || 'normal'; } catch (e) { ic = 'normal'; }
        if (ic !== 'normal') continue; // site kendi işaretini çiziyor
        const ac = sm.parentElement && sm.parentElement.hasAttribute('open');
        sm.style.setProperty('list-style', 'none', 'important');
        sm.insertBefore(kd.createTextNode(ac ? '▾ ' : '▸ '), sm.firstChild);
      } catch (e) { /* bu özet olduğu gibi kalsın */ }
    }
  }
  // K-G: <input type=range> sayı yerine ray + dolu kısım + tutamak
  function surguOku(kd, kw) {
    for (const g of kd.querySelectorAll('input[type="range"]')) {
      try {
        const cs = kw.getComputedStyle(g), q = g.getBoundingClientRect(); if (!(q.width > 2 && q.height > 2)) continue;
        const mn = parseFloat(g.getAttribute('min')); const mx = parseFloat(g.getAttribute('max')); const lo = isFinite(mn) ? mn : 0, hi = isFinite(mx) ? mx : 100;
        const vv = parseFloat(g.value); const oran = hi > lo ? Math.max(0, Math.min(1, ((isFinite(vv) ? vv : (lo + hi) / 2) - lo) / (hi - lo))) : 0;
        let renk = cs.accentColor; if (!renk || renk === 'auto') renk = '#0075ff'; if (g.disabled) renk = '#9ca3af';
        const dik = q.height > q.width * 1.5, uz = dik ? q.height : q.width, kal = dik ? q.width : q.height, tut = Math.max(10, Math.min(18, kal - 2)), ray = Math.max(3, Math.min(6, tut / 3));
        const dv = kd.createElement('div'); dv.setAttribute('data-abk-surgu', '');
        for (const k of ['display', 'position', 'top', 'right', 'bottom', 'left', 'zIndex', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft', 'flexGrow', 'flexShrink', 'alignSelf', 'justifySelf', 'gridColumn', 'gridRow', 'transform', 'verticalAlign', 'opacity']) { try { dv.style[k] = cs[k]; } catch (e) { /* yok */ } }
        if (!dv.style.display || dv.style.display === 'inline') dv.style.display = 'inline-block';
        if (cs.position === 'static') dv.style.position = 'relative';
        Object.assign(dv.style, { boxSizing: 'border-box', width: q.width + 'px', height: q.height + 'px', flexBasis: 'auto', padding: '0', border: '0', background: 'none' });
        const ek = (st) => { const e = kd.createElement('div'); e.style.cssText = 'position:absolute;box-sizing:border-box;' + st; dv.appendChild(e); return e; };
        const yer = tut / 2 + (uz - tut) * oran;
        if (dik) { // dik sürgü: aşağıdan yukarı dolar
          ek(`left:${(kal - ray) / 2}px;top:0;width:${ray}px;height:${uz}px;border-radius:${ray}px;background:#d1d5db`);
          ek(`left:${(kal - ray) / 2}px;top:${uz - yer}px;width:${ray}px;height:${yer}px;border-radius:${ray}px;background:${renk}`);
          ek(`left:${(kal - tut) / 2}px;top:${uz - yer - tut / 2}px;width:${tut}px;height:${tut}px;border-radius:50%;background:${renk}`);
        } else {
          ek(`top:${(kal - ray) / 2}px;left:0;width:${uz}px;height:${ray}px;border-radius:${ray}px;background:#d1d5db`);
          ek(`top:${(kal - ray) / 2}px;left:0;width:${yer}px;height:${ray}px;border-radius:${ray}px;background:${renk}`);
          ek(`top:${(kal - tut) / 2}px;left:${yer - tut / 2}px;width:${tut}px;height:${tut}px;border-radius:50%;background:${renk}`);
        }
        g.parentNode.replaceChild(dv, g);
      } catch (e) { /* bu sürgü olduğu gibi kalsın */ }
    }
  }
  // CSS maskesi → arka plan tarifi (simge rengi = öğenin arka plan rengi); maske yoksa ya da büyükse null
  function maskeTarifi(cs) {
    const mi = ham(cs.maskImage || cs.webkitMaskImage); if (!mi || mi === 'none') return null;
    const w = parseFloat(cs.width), h = parseFloat(cs.height); if (!(w >= 1 && h >= 1) || w > 96 || h > 96) return null;
    const renk = cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? cs.backgroundColor : (cs.color || '#000');
    const tek = (v) => ham(v).replace(/\s*,.*$/, '');
    const o = { renk, arka: null, boyut: tek(cs.maskSize || cs.webkitMaskSize), konum: tek(cs.maskPosition || cs.webkitMaskPosition), yin: tek(cs.maskRepeat || cs.webkitMaskRepeat) };
    const um = /url\(\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([^)]*))\s*\)/i.exec(mi), kaynak = um ? (um[1] || um[2] || um[3] || '') : '';
    if (/^data:image\/svg\+xml/i.test(kaynak)) {
      let svg = ''; try { const k = kaynak.indexOf(','), bas = kaynak.slice(0, k), ve = kaynak.slice(k + 1); svg = /;base64/i.test(bas) ? atob(ve) : decodeURIComponent(ve); } catch (e) { svg = ''; }
      if (svg) {
        svg = svg.replace(/(fill|stroke)\s*=\s*(["'])\s*(black|#000000|#000|currentColor|rgb\(\s*0\s*,\s*0\s*,\s*0\s*\))\s*\2/gi, `$1=$2${renk}$2`).replace(/(fill|stroke)\s*:\s*(black|#000000|#000|currentColor)/gi, `$1:${renk}`);
        if (!/<svg[^>]*\sfill\s*=/i.test(svg)) svg = svg.replace(/<svg/i, `<svg fill="${renk}"`);
        if (!/<svg[^>]*\swidth\s*=/i.test(svg)) svg = svg.replace(/<svg/i, `<svg width="${Math.round(w * 100) / 100}" height="${Math.round(h * 100) / 100}"`); // ölçüsüz SVG kitaplıkta sıfır boyda çizilir
        o.arka = 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
      }
    } else if (kaynak) o.arka = 'url("' + kaynak.replace(/"/g, '%22') + '")';
    return o;
  }
  // sahte öğeler (::before / ::after) kopyada gerçek öğeye çevrilir, o sırada maske bilgisi kaybolur → asıl belgede önceden taranır, kopyada o sahte öğeye uygulanır
  function maskeOnTara(win, r) {
    const mt = new Map(), isa = []; let m = 0;
    const kes = (q) => q.right > r.left - 120 && q.left < r.left + r.width + 120 && q.bottom > r.top - 120 && q.top < r.top + r.height + 120;
    let n = 0;
    for (const el of win.document.body.querySelectorAll('*')) {
      if (n++ > 30000) break;
      try {
        if (el.matches && el.matches(KUI)) continue; const q = el.getBoundingClientRect(); if (!kes(q)) continue;
        for (const ps of ['::before', '::after']) {
          let pc = null; try { pc = win.getComputedStyle(el, ps); } catch (e) { pc = null; }
          if (!pc || pc.content === 'none' || pc.content === 'normal') continue;
          const po = maskeTarifi(pc); if (!po) continue;
          let id = el.getAttribute('data-abk-m'); if (!id) { id = String(++m); el.setAttribute('data-abk-m', id); isa.push(el); mt.set(id, {}); }
          mt.get(id)[ps] = po;
        }
      } catch (e) { /* bu öğe atlansın */ }
    }
    return { mt, isa };
  }
  function maskeUygula(kd, mt) {
    for (const e of kd.querySelectorAll('[data-abk-m]')) {
      try {
        const t = mt.get(e.getAttribute('data-abk-m')); e.removeAttribute('data-abk-m'); if (!t) continue;
        for (const ps of ['::before', '::after']) {
          const o = t[ps]; if (!o) continue;
          const c = e.querySelector(':scope > .___html2canvas___pseudoelement_' + (ps === '::before' ? 'before' : 'after')); if (!c) continue;
          const imp = (k, v) => c.style.setProperty(k, v, 'important');
          imp('-webkit-mask-image', 'none'); imp('mask-image', 'none');
          if (o.arka) { imp('background-image', o.arka); imp('background-color', 'transparent'); if (o.boyut) imp('background-size', o.boyut); if (o.konum) imp('background-position', o.konum); if (o.yin) imp('background-repeat', o.yin); }
        }
      } catch (x) { /* bu simge olduğu gibi kalsın */ }
    }
  }
  // kopya belge taraması (tek geçiş): (1) çok değerli `contain` (kitaplık tek değer bekler, aksi hâlde TÜM çizim «çizilemedi» olur) → tek anahtar sözcük;
  // (2) çizilen bölgenin dışında kalan backdrop-filter kapatılır (kitaplık boş tuvale çizmeye çalışıp çöküyor); (3) K-H: CSS mask ile yapılan simgeler
  // (küçük öğeler ve ::before / ::after) dolu kare çizilmesin → maske arka plan olarak çizilir
  function kopyaTara(kd, kw, r) {
    const kes = (q, pay) => q.right > r.left - pay && q.left < r.left + r.width + pay && q.bottom > r.top - pay && q.top < r.top + r.height + pay;
    let n = 0;
    for (const el of kd.body.querySelectorAll('*')) {
      if (n++ > 30000) break;
      try {
        const cs = kw.getComputedStyle(el), st = el.style, imp = (k, v) => st.setProperty(k, v, 'important');
        const ct = ham(cs.contain);
        if (ct && ct !== 'none' && /\s/.test(ct)) imp('contain', /\bpaint\b/.test(ct) ? 'paint' : /\blayout\b/.test(ct) ? 'layout' : /\bsize\b/.test(ct) ? 'size' : 'none');
        const q = el.getBoundingClientRect(), ic = kes(q, 0);
        const bf = ham(cs.backdropFilter || cs.webkitBackdropFilter);
        if (bf && bf !== 'none' && !(q.width > 0 && q.height > 0 && ic)) { imp('backdrop-filter', 'none'); imp('-webkit-backdrop-filter', 'none'); }
        if (!kes(q, 120)) continue;
        const o = maskeTarifi(cs); // öğenin kendisi
        if (o) { imp('-webkit-mask-image', 'none'); imp('mask-image', 'none'); if (o.arka) { imp('background-image', o.arka); imp('background-color', 'transparent'); if (o.boyut) imp('background-size', o.boyut); if (o.konum) imp('background-position', o.konum); if (o.yin) imp('background-repeat', o.yin); } }
      } catch (e) { /* bu öğe olduğu gibi kalsın */ }
    }
  }
  // ---- ortam: WebGL / 2B tuval ve video kareleri, aynı kökenli çerçeveler ----
  const KUTU_OZ = ['display', 'position', 'top', 'right', 'bottom', 'left', 'zIndex', 'float', 'margin', 'verticalAlign', 'flex', 'alignSelf', 'justifySelf', 'order', 'gridArea', 'transform', 'transformOrigin', 'opacity', 'borderRadius', 'borderWidth', 'borderStyle', 'borderColor', 'maxWidth', 'maxHeight', 'minWidth', 'minHeight', 'clipPath', 'mixBlendMode'];
  function kutuStil(el, win) { // öğenin yerleşim özellikleri → yerine konacak tuval için satır içi biçem
    let cs = null, q = null; try { cs = win.getComputedStyle(el); q = el.getBoundingClientRect(); } catch (e) { return ''; }
    const L = []; for (const k of KUTU_OZ) { try { const v = cs[k]; if (v) L.push(k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()) + ':' + v); } catch (e) { /* yok */ } }
    return L.join(';') + `;visibility:${cs.visibility || 'visible'}!important;box-sizing:border-box;width:${Math.round(q.width * 100) / 100}px;height:${Math.round(q.height * 100) / 100}px`;
  }
  const kare = () => new Promise((ok) => { let b = false; const f = () => { if (!b) { b = true; ok(); } }; try { requestAnimationFrame(f); } catch (e) { f(); } setTimeout(f, 160); }); // WebGL tuvali yalnız çizim karesinde okunabilir
  const bosMu = (c) => { try { const x = document.createElement('canvas'); x.width = 8; x.height = 8; const g = x.getContext('2d'); g.drawImage(c, 0, 0, 8, 8); const v = g.getImageData(0, 0, 8, 8).data; for (let i = 3; i < v.length; i += 4) if (v[i]) return false; return true; } catch (e) { return false; } };
  function ortamAl(win, r, derin, sc) {
    const dd = win.document, y = { tuval: [], video: [], cerceve: [] };
    const kes = (q) => q.width > 0 && q.height > 0 && q.right > r.left && q.left < r.left + r.width && q.bottom > r.top && q.top < r.top + r.height;
    const tuvaller = [], videolar = [], cercevler = [];
    try { for (const c of dd.querySelectorAll('canvas')) { if (c.width < 16 || c.height < 16 || c.matches(KUI) || c.closest(KUI)) continue; if (kes(c.getBoundingClientRect())) tuvaller.push(c); } } catch (e) { /* yok */ }
    try { for (const v of dd.querySelectorAll('video')) { if (v.closest(KUI)) continue; if (kes(v.getBoundingClientRect())) videolar.push(v); } } catch (e) { /* yok */ }
    if (derin > 0) { try { for (const f of dd.querySelectorAll('iframe')) { if (f.closest(KUI) || !kes(f.getBoundingClientRect())) continue; let fw = null; try { fw = f.contentWindow; if (!fw || !fw.document || !fw.document.body) continue; } catch (e) { continue; } cercevler.push([f, fw]); } } catch (e) { /* yok */ } }
    const al = () => {
      const kopya = (c) => { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); return k; };
      for (const c of tuvaller) { try { let k = kopya(c); y.tuval.push({ el: c, snap: k }); } catch (e) { y.tuval.push({ el: c, snap: null }); } }
      for (const v of videolar) {
        try {
          const q = v.getBoundingClientRect(), k = document.createElement('canvas'), z = Math.min(2, sc); k.width = Math.max(1, Math.round(q.width * z)); k.height = Math.max(1, Math.round(q.height * z));
          const g = k.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, k.width, k.height);
          const vw = v.videoWidth, vh = v.videoHeight; if (vw && vh && v.readyState >= 2) {
            const cs = win.getComputedStyle(v), of = cs.objectFit || 'fill'; let dw = k.width, dh = k.height;
            if (of === 'contain' || of === 'scale-down') { const f = Math.min(k.width / vw, k.height / vh); dw = vw * f; dh = vh * f; } else if (of === 'cover') { const f = Math.max(k.width / vw, k.height / vh); dw = vw * f; dh = vh * f; } else if (of === 'none') { dw = vw * z; dh = vh * z; }
            g.drawImage(v, (k.width - dw) / 2, (k.height - dh) / 2, dw, dh);
          }
          y.video.push({ el: v, snap: k, stil: kutuStil(v, win) });
        } catch (e) { y.video.push({ el: v, snap: null }); }
      }
    };
    // WebGL tuvali boşsa bir kare daha beklenir (sayfanın kendi çizim döngüsü o karede çizer)
    const dene = (kalan) => kare().then(() => { al(); if (kalan > 0 && y.tuval.some((t) => t.snap && bosMu(t.snap))) { y.tuval = []; y.video = []; return dene(kalan - 1); } });
    const onl = (tuvaller.length || videolar.length) ? dene(2) : Promise.resolve();
    return onl.then(() => cercevler.reduce((p, [f, fw]) => p.then(() => {
      let q = null; try { q = f.getBoundingClientRect(); } catch (e) { q = { width: 0, height: 0 }; }
      const w = Math.max(1, fw.innerWidth), h = Math.max(1, fw.innerHeight), z = Math.max(1, Math.min(sc, 3, 3600 / Math.max(w, h)));
      return cek(fw, { left: 0, top: 0, width: w, height: h }, z, derin - 1, false).then((cv) => { y.cerceve.push({ el: f, cv, stil: kutuStil(f, win) }); }, () => { y.cerceve.push({ el: f, cv: null, stil: kutuStil(f, win) }); });
    }), Promise.resolve())).then(() => y);
  }
  // bir pencerenin (üst belge ya da çerçeve) görünümünden bölge çizer → tuval (vurgular dahil değil)
  function cek(win, r, sc, derin, guvenli, y0) {
    const dd = win.document, HH = dd.documentElement, sx = win.scrollX, sy = win.scrollY, isa = [];
    return (y0 ? Promise.resolve(y0) : ortamAl(win, r, derin, sc)).then((y) => {
      // iç gezdirilen kaplar: kopyada aynı konuma getirilsin
      try { for (const e of dd.body.querySelectorAll('*')) { if (e.scrollTop || e.scrollLeft) { e.setAttribute('data-abk-g', Math.round(e.scrollLeft * 100) / 100 + ',' + Math.round(e.scrollTop * 100) / 100); isa.push(e); } } } catch (e) { /* yok */ }
      for (const [ad, L] of [['c', y.tuval], ['v', y.video], ['f', y.cerceve]]) L.forEach((t, i) => { try { t.el.setAttribute('data-abk-' + ad, String(i)); isa.push(t.el); } catch (e) { /* yok */ } });
      let mk = { mt: new Map(), isa: [] }; try { mk = maskeOnTara(win, r); } catch (e) { /* yok */ }
      const temizle = () => { for (const e of isa.concat(mk.isa)) { try { for (const a of ['data-abk-g', 'data-abk-m', 'data-abk-c', 'data-abk-v', 'data-abk-f']) e.removeAttribute(a); } catch (x) { /* yok */ } } };
      const yer = (kd, e, t, cv) => { // öğeyi aynı kutudaki tuvalle değiştir
        const c = kd.createElement('canvas'); if (cv) { c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); } else { c.width = 2; c.height = 2; }
        c.setAttribute('style', t.stil || ''); e.parentNode.replaceChild(c, e);
      };
      return h2c().then((h2) => h2(dd.body, {
        x: r.left + sx, y: r.top + sy, width: r.width, height: r.height, scrollX: sx, scrollY: sy, // belge koordinatı + gerçek gezdirme: fixed / sticky öğeler ekrandaki yerinde çizilir
        windowWidth: HH.clientWidth, windowHeight: win.innerHeight, scale: sc, useCORS: true, logging: false, backgroundColor: '#ffffff',
        ignoreElements: gizliMi,
        onclone: (kd) => {
          const kw = kd.defaultView;
          try { const st = kd.createElement('style'); st.textContent = '*,*::before,*::after{scroll-behavior:auto!important;animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important}'; /* animasyonlar kopyada baştan başlar: bitmiş hâlde çizilsin */ kd.head.appendChild(st); kw.scrollTo(sx, sy); } catch (e) { /* yok */ }
          try { for (const e of kd.querySelectorAll('[data-abk-g]')) { const v = String(e.getAttribute('data-abk-g')).split(','); e.scrollLeft = +v[0] || 0; e.scrollTop = +v[1] || 0; e.removeAttribute('data-abk-g'); } } catch (e) { /* yok */ }
          try { for (const e of kd.querySelectorAll('canvas[data-abk-c]')) { const t = y.tuval[+e.getAttribute('data-abk-c')]; e.removeAttribute('data-abk-c'); if (t && t.snap) { e.width = t.snap.width; e.height = t.snap.height; e.getContext('2d').drawImage(t.snap, 0, 0); } } } catch (e) { /* yok */ }
          try { for (const e of kd.querySelectorAll('video[data-abk-v]')) { const t = y.video[+e.getAttribute('data-abk-v')]; if (t && t.snap) yer(kd, e, t, t.snap); } } catch (e) { /* yok */ }
          try { for (const e of kd.querySelectorAll('iframe[data-abk-f]')) { const t = y.cerceve[+e.getAttribute('data-abk-f')]; if (t) yer(kd, e, t, t.cv); } } catch (e) { /* yok */ }
          try { ozetOku(kd, kw); } catch (e) { /* yok */ }
          try { surguOku(kd, kw); } catch (e) { /* yok */ }
          try { maskeUygula(kd, mk.mt); } catch (e) { /* yok */ }
          try { kopyaTara(kd, kw, r); } catch (e) { /* yok */ }
          if (guvenli) { try { const st = kd.createElement('style'); st.textContent = '*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}'; kd.head.appendChild(st); } catch (e) { /* yok */ } }
        },
      })).then((cv) => { temizle(); return cv; }, (e) => { temizle(); if (!guvenli && !(e && e.ab)) return cek(win, r, sc, derin, true, y); throw e; }); // ilk deneme çizilemediyse bulanıklıksız bir kez daha
    });
  }
  function yakala(r) {
    const dpr = devicePixelRatio || 1, en = Math.max(r.width, r.height);
    const sc = Math.max(1, Math.min(4, Math.max(2, dpr * 1.5), 4200 / en, Math.sqrt(16e6 / Math.max(1, r.width * r.height))));
    kapaliBilgi = new WeakMap();
    return cek(window, r, sc, 2, false).then((cv) => {
      if (!cv || !cv.width || !cv.height) throw h2cHata('buyuk');
      try { vurguBas(cv.getContext('2d'), window, r, cv.width / r.width, 0, 0, 2); } catch (e) { /* vurgu basılamadı: görüntü yine de var */ } return cv;
    }, (e) => { throw (e && e.ab ? e : h2cHata('ciz', e)); });
  }
  const tuvalUri = (cv, enCok, tur) => {
    let c2 = cv; const k = Math.min(1, enCok / Math.max(cv.width, cv.height));
    if (k < 1) { c2 = d.createElement('canvas'); c2.width = Math.round(cv.width * k); c2.height = Math.round(cv.height * k); const x = c2.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, c2.width, c2.height); }
    return tur === 'png' ? c2.toDataURL('image/png') : c2.toDataURL('image/jpeg', 0.92);
  };
  // KE (20 Ara 2026, Akın: «kırpma kullanıldığında mutlaka otomatik not bırakılmış gibi alınsın, alanına özgü kategorilensin, kolayca silinsin»):
  // her kırpma (buraya da, yeni sayfaya da) sessizce Notlarım'a fotoğraflı not olur; klasörü «✂ Kırpılanlar · <ders>», konusu bölgenin başlığı.
  function kirpNot(r, cv, metin) {
    const v = window.__abVurgu; if (!v || !v.not) return false;
    try {
      v.not(r.left + Math.min(14, r.width / 2), r.top + Math.min(14, r.height / 2), tuvalUri(cv, 1800, 'jpg'), { sessiz: true, katOn: '✂ Kırpılanlar', m: '✂ Kırpılan bölge' + (metin ? ` — «${metin}${metin.length >= 140 ? '…' : ''}»` : ''), ek: { kb: [r1(r.left + scrollX), r1(r.top + scrollY), r1(r.width), r1(r.height), r1(scrollX), r1(scrollY)] } });
      return true;
    } catch (e) { return false; }
  }
  function kirpBitti(k, r, cv, metin, kaldir, bitir, ilkArac) {
    const uri = cv.width * cv.height <= 6e6 ? tuvalUri(cv, 4200, 'png') : tuvalUri(cv, 4200, 'jpg');
    if (k === 'ekle') { kaldir(); const ok = kirpNot(r, cv, metin); bitir(); gorselEkle(uri, r.width, r.height, ok); aracDis(ilkArac); return; }
    // yeni sayfa: önce Notlarım (bölgenin üstündeki öğeye bağlı; beyaz pencere henüz gizliyken), sonra pencere
    kaldir();
    const notOk = kirpNot(r, cv, metin);
    bitir();
    ac(() => {
      aracDis(ilkArac);
      const w = Math.max(600, Math.round(r.width + 80)), s = yeniSayfa(w); s.h = Math.max(Math.round(w * 1.414), Math.ceil(r.height + 480));
      const g = { i: yeniId(), x: 40, y: 40, w: r1(r.width), h: r1(r.height) }; s.g.push(g);
      GDB.koy(g.i, uri).then(() => {
        sayfaEkle(s, true);
        const s2 = SY(); if (s2 === s) { Z = sinir((kag.clientWidth - 24) / (r.width + 80), ZMIN, 3); ZM.set(s.i, Z); ZSIG.delete(s.i); zUygula(); kag.scrollTop = 0; kag.scrollLeft = 0; durumYaz(); }
        ipucu(notOk ? 'Kırpılan bölge yeni sayfada · Notlarım’a da not olarak eklendi (klasör «✂ Kırpılanlar»).' : 'Kırpılan bölge yeni sayfada.');
      }).catch(() => ipucu('Görsel saklanamadı (tarayıcı depolaması).'));
    });
  }
  function gorselEkle(uri, w0, h0, notOk) {
    if (!sayfa) return; const sy = SY();
    const gen = Math.max(120, sy.w - 40), k = Math.min(1, gen / w0);
    const g = { i: yeniId(), x: 20, y: r1(Math.max(40, kag.scrollTop / Z + 40)), w: r1(w0 * k), h: r1(h0 * k) };
    GDB.koy(g.i, uri).then(() => { sy.g.push(g); adim({ t: 'gek', s: sy, g }); sakla(); if (SY() === sy) { gl.appendChild(gEl(g)); gk.appendChild(gkEl(g)); boyAyarla(); } ipucu(notOk ? 'Kırpılan bölge sayfada (⠿ taşı · ◢ büyüt) · Notlarım’a da not olarak eklendi.' : 'Kırpılan bölge sayfada (⠿ taşı · ◢ büyüt).'); }).catch(() => ipucu('Görsel saklanamadı.'));
  }

  // ---------- temiz ekran ----------
  const KORU = '.abp[data-abp="ab-beyaz"], .abi-serit, .abi-ip, .abb-kirpo, .abv-kirp, .abv-not, .abi-yuzey, .abi-kapi';
  function temiz(mod) {
    d.querySelectorAll('[data-ab-tz]').forEach((e) => { e.removeAttribute('data-ab-tz'); e.style.removeProperty('--ab-tz-o'); });
    if (!mod) { delete H.dataset.abTemiz; yaz('ab:temiz-son', null); durumYaz(); return; }
    stil(); H.dataset.abTemiz = mod; yaz('ab:temiz-son', mod);
    const ana = d.querySelector('main') || d.querySelector('[role=main]') || d.querySelector('#root');
    const W = H.clientWidth, Y = innerHeight, A = new Set();
    d.querySelectorAll('header, nav, footer, aside, [role=banner], [role=navigation], [role=complementary], [role=contentinfo], .abp').forEach((e) => A.add(e));
    const T = d.body.getElementsByTagName('*');
    for (let i = 0; i < T.length && i < 8000; i++) { const e = T[i]; const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') A.add(e); }
    A.forEach((e) => {
      if (e.closest(KORU) || e.querySelector(KORU) || (ana && (e.contains(ana) || e === ana))) return;
      if (e.parentElement && e.parentElement.closest('[data-ab-tz]')) return;
      const r = e.getBoundingClientRect(); if (!r.width && !r.height) return;
      e.setAttribute('data-ab-tz', '');
      if (mod === 'kucuk') e.style.setProperty('--ab-tz-o', `${r.left + r.width / 2 < W / 2 ? 'left' : 'right'} ${r.top + r.height / 2 < Y / 2 ? 'top' : 'bottom'}`);
    });
    d.querySelectorAll('[data-ab-tz] [data-ab-tz]').forEach((e) => e.removeAttribute('data-ab-tz'));
    durumYaz();
    ipucu(mod === 'gizle' ? 'Temiz ekran: gerekmeyenler gizli (beyaz sayfadaki ◐ ile geri aç).' : 'Temiz ekran: gerekmeyenler küçük / saydam; üstüne gelince belirir.');
  }

  // ---------- Notlarıma (bu sayfanın görüntüsü) ----------
  function notlara() {
    const v = window.__abVurgu; if (!v || !v.not) { ipucu('Notlar bu sayfada açık değil.'); return; }
    const sy = SY(), O = sy.o.filter((o) => !katG(o.k)); if (!O.length && !sy.g.length) { ipucu('Sayfa boş: önce yaz ya da kırp.'); return; }
    let mx = 0, my = 0;
    O.forEach((o) => { for (let j = 0; j < o.p.length; j += 2) { mx = Math.max(mx, o.p[j]); my = Math.max(my, o.p[j + 1]); } });
    sy.g.forEach((g) => { mx = Math.max(mx, g.x + g.w); my = Math.max(my, g.y + g.h); });
    const Wd = Math.ceil(mx + 20), Hd = Math.ceil(my + 20), k = Math.min(2, 2000 / Math.max(Wd, Hd));
    const cv = d.createElement('canvas'); cv.width = Math.max(1, Math.round(Wd * k)); cv.height = Math.max(1, Math.round(Hd * k));
    const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.scale(k, k); c.imageSmoothingQuality = 'high';
    sy.g.forEach((g) => { const im = gl.querySelector(`.abb-g[data-i="${g.i}"] img`); if (im && im.complete && im.naturalWidth) { try { c.drawImage(im, g.x, g.y, g.w, g.h); } catch (e) { /* yok */ } } });
    c.lineCap = 'round'; c.lineJoin = 'round';
    O.forEach((o) => {
      c.globalAlpha = o.f ? 0.45 : 1; c.globalCompositeOperation = o.f ? 'multiply' : 'source-over';
      try { if (o.b && !o.f) { c.fillStyle = o.r; c.fill(new Path2D(konturD(o.p, o.b, o.w))); } else { c.strokeStyle = o.r; c.lineWidth = o.w; c.stroke(new Path2D(yolD(o.p))); } } catch (e) { /* yok */ }
    });
    const uri = cv.toDataURL('image/jpeg', 0.88);
    const ana = d.querySelector('main') || d.body, r = ana.getBoundingClientRect();
    v.not(Math.max(24, r.left + 24), sinir(Math.max(r.top, 0) + 100, 60, innerHeight - 140), uri);
    ipucu('Beyaz sayfa Notlarım’a eklendi (fotoğraflı not; yazı da ekleyebilirsin).');
  }

  // ---------- kalem çekirdeği (AbKalemX): beyaz sayfa yüzey motoru ----------
  // Hareket (kalem tuşu, parmak) bu pencereye düştüyse çekirdek önce bu motora sorar: araç / geri al / yinele beyaz sayfada olur.
  // Motor pencere açılınca takılır, kapanınca (pencere.js kapat → dur) sökülür. Çekirdek yoksa beyaz sayfa eskisi gibi çalışır.
  const XK = () => { const x = window.AbKalemX; return x && typeof x.motorEkle === 'function' ? x : null; };
  const xIsle = (e) => { const x = XK(); if (x && x.tani && x.tani.isle) { try { x.tani.isle(e); } catch (er) { /* yok */ } } };
  const xYut = (pid) => { const x = XK(); try { return !!(x && x.tani && x.tani.yuttu && x.tani.yuttu(pid)); } catch (er) { return false; } };
  const yayilim = (p) => { let a = Infinity, b = -Infinity, c = Infinity, e = -Infinity; for (let j = 0; j + 1 < p.length; j += 2) { a = Math.min(a, p[j]); b = Math.max(b, p[j]); c = Math.min(c, p[j + 1]); e = Math.max(e, p[j + 1]); } return p.length < 2 ? 0 : Math.max(b - a, e - c); };
  let sonNokta = null; // son kıpırdamayan kalem noktası (uç çift dokunuşta çekirdek '_noktaSil' ile geri aldırır)
  const ARAC_VAR = ['kalem', 'fosfor', 'silgi', 'el'], ARAC_DON = ['kalem', 'fosfor', 'silgi'];
  const EYLEM_VAR = ['sonArac', 'aracDongu', 'geriAl', 'yinele', 'renkDongu', 'kalinDongu', '_iptal', '_noktaSil'];
  function pencereIcinde(x, y) {
    if (!acik() || !svg) return false;
    const el = P.el;
    if (P.gizli) return false; // kenara gizlenmiş pencere (pencere.js p.gizli)
    try { const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return false; } catch (e) { return false; }
    const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return false;
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }
  function kalinDon() {
    const k = K(); if (!k || !k.ayarYaz) return false;
    const i = KAL.findIndex((x) => x[0] === kalAyar().kalinlik), y = KAL[(Math.max(0, i) + 1) % KAL.length];
    k.ayarYaz({ kalinlik: y[0] }); durumYaz(); ipucu(`Kalınlık: ${y[1]}`); return true;
  }
  function renkDon(hrk) {
    const n = renkler().length || 3, i = (renkI() + 1) % n, k = K();
    if (k && k.renkSec) k.renkSec(i); else yaz('ab:krenk', String(i));
    aracSec('kalem', hrk); return true;
  }
  function cizgiBirak(pid) { // süren çizgi iz bırakmadan biter (tuş + basılı tut)
    const s = S; if (!s || s.kay || s.hava || s.sil || (pid != null && s.id !== pid)) return false;
    try { if (svg && svg.hasPointerCapture && svg.hasPointerCapture(s.id)) svg.releasePointerCapture(s.id); } catch (e) { /* yok */ }
    if (s.raf) cancelAnimationFrame(s.raf); if (s.el) s.el.remove(); S = null; return true;
  }
  function noktaSil() {
    const n = sonNokta, a = geri[geri.length - 1]; sonNokta = null;
    if (!n || !a || a.t !== 'ek' || a.o !== n.o || performance.now() - n.t > 1500) return false;
    geriAl(); return true;
  }
  function motorEylem(id, bag) {
    if (!acik() || typeof id !== 'string') return false;
    bag = bag || {}; const hrk = !!bag.hareket;
    if (id.indexOf('arac:') === 0) {
      const a = id.slice(5); if (ARAC_VAR.indexOf(a) < 0) return false; // bu sayfada olmayan araç: sıradaki motor denesin
      // hareketle gelen araç zaten seçiliyse önceki araca döner (tuşa bir daha bas = geri); statik kalemle aynı sözleşme
      if (hrk && a === arac) { const o = oncekiArac && oncekiArac !== a && ARAC_VAR.indexOf(oncekiArac) >= 0 ? oncekiArac : a !== 'kalem' ? 'kalem' : ''; if (o) aracSec(o, true); return true; }
      aracSec(a, hrk); return true;
    }
    if (id === 'sonArac') { if (!oncekiArac || oncekiArac === arac || ARAC_VAR.indexOf(oncekiArac) < 0) return false; aracSec(oncekiArac, hrk); return true; }
    if (id === 'aracDongu') {
      let L = []; try { const x = XK(), A = x && x.hepsi ? x.hepsi() : null; L = ((A && A['hizli.liste']) || []).filter((a) => ARAC_DON.indexOf(a) >= 0); } catch (e) { L = []; }
      if (L.length < 2) L = ARAC_DON;
      aracSec(L[(L.indexOf(arac) + 1) % L.length], hrk); return true;
    }
    if (id === 'geriAl') { geriAl(); return true; }
    if (id === 'yinele') { yinele(); return true; }
    if (id === 'renkDongu') return renkDon(hrk);
    if (id === 'kalinDongu') return kalinDon();
    if (id === '_iptal') return cizgiBirak(bag.pid);
    if (id === '_noktaSil') return noktaSil();
    return false;
  }
  function motorDestek(id) {
    if (typeof id !== 'string') return false;
    if (id.indexOf('arac:') === 0) return ARAC_VAR.indexOf(id.slice(5)) >= 0;
    if (id === 'kalinDongu') { const k = K(); return !!(k && k.ayarYaz); }
    return EYLEM_VAR.indexOf(id) >= 0;
  }
  let motorCik = null, motorDinle = false;
  function motorTak() {
    if (motorCik || !kok) return;
    const x = XK();
    if (!x) { // çekirdek henüz yüklenmedi: hazır olunca (bir kez dinlenir) pencere hâlâ açıksa takılır
      if (!motorDinle) { motorDinle = true; d.addEventListener('abkalemx', () => { if (kok && !motorCik && XK()) motorTak(); }); }
      return;
    }
    motorCik = () => {}; // motorEkle 'abkalemx' olayını eşzamanlı yayar: yukarıdaki dinleyici ikinci kez takmasın
    let c = null;
    try { c = x.motorEkle({ ad: 'beyaz', icinde: pencereIcinde, eylem: motorEylem, destek: motorDestek, arac: () => arac }); } catch (e) { c = null; }
    motorCik = typeof c === 'function' ? c : null;
  }
  function motorSok() { const c = motorCik; motorCik = null; if (c) { try { c(); } catch (e) { /* yok */ } } }
  // dışarıdan araç seçimi (AbBeyaz.arac, kirpYeni({ arac })): yalnız sayfa açıkken ve bu sayfada var olan araç
  function aracDis(a) { if (typeof a !== 'string' || !acik() || ARAC_VAR.indexOf(a) < 0) return false; aracSec(a); return true; }

  // ---------- pencere ----------
  function pencereIle(f) {
    if (window.AbPencere) { f(window.AbPencere); return; }
    const s = d.createElement('script'); s.src = new URL('pencere.js' + (/\?v=[\w.-]+/.exec(ME) || [''])[0], ME || location.href).href; s.async = true;
    s.onload = () => { if (window.AbPencere) f(window.AbPencere); }; d.head.appendChild(s);
  }
  function ilkYerYaz() { // ilk açılış: sorunun sağındaki görece boş alan (yoksa sağ %40)
    if (oku('abp:ab-beyaz')) return;
    const vw = H.clientWidth || innerWidth, vh = innerHeight; if (vw < 700) return;
    const ana = d.querySelector('main') || d.body; let sag = 0, n = 0;
    for (const e of ana.querySelectorAll('h1, h2, h3, p, li, figure, img, table, .sv-kart, pre')) { const r = e.getBoundingClientRect(); if (r.width > 40 && r.bottom > 0 && r.top < vh) { sag = Math.max(sag, r.right); if (++n > 80) break; } }
    let x, w;
    if (sag && vw - sag > 320) { x = Math.round(sag + 16); w = Math.round(vw - x - 18); } else { w = Math.round(Math.min(600, vw * 0.4)); x = vw - w - 18; }
    yaz('abp:ab-beyaz', JSON.stringify({ x, y: 64, w, h: Math.round(vh - 64 - 92) }));
  }
  const acik = () => !!(P && P.el && P.el.isConnected && kok);
  // 16 Ara (not düzeni): defter başka yerde değişti ya da silindi (Notlarım › Sayfalar, eşitleme, başka sekme) → bellekteki kopya tazelenir.
  // Tazelenmezse sıradaki saklama bellekteki eski defteri depoya geri yazar ve silinen kırp sayfası GERİ GELİR.
  addEventListener('storage', (e) => {
    if ((e.key !== null && e.key !== ANAH()) || S) return; // S: süren çizgi bitince sakla() zaten yazar
    yukle();
    if (!acik()) return;
    if (!V.s.length) V.s.push(yeniSayfa());
    geri.length = 0; ileri.length = 0;
    sayfaGit(Math.min(V.a, V.s.length - 1));
  });
  function ac(sonra) {
    if (acik()) { if (window.AbPencere && window.AbPencere.odakla) window.AbPencere.odakla('ab-beyaz'); if (sonra) sonra(); return; }
    if (sonra) hazirBekle.push(sonra);
    pencereIle((AP) => { stil(); ilkYerYaz(); P = AP.ac({ anahtar: 'ab-beyaz', baslik: 'Beyaz sayfa', sabit: true, ciz: (kap, p) => ciz(kap, p) }); });
  }
  window.AbBeyaz = {
    ac: () => ac(), acik, temiz, kirp: (h) => kirpSec(h === 'ekle' ? 'ekle' : 'yeni'), kirpYeni: (o) => kirpSec('yeni', o && typeof o.arac === 'string' ? o.arac : null),
    arac: (a) => (a === undefined ? arac : aracDis(a)), // bağımsız değişkensiz: o anki araç · adla: seçer (açık + destekli ise true)
    yeniSayfa: () => ac(() => sayfaEkle(yeniSayfa())),
    _veri: () => { const s = SY(); return JSON.parse(JSON.stringify(Object.assign({}, s || { o: [], g: [] }, { a: V.a, n: V.s.length, z: V.z }))); },
    _ciz: hepsiniCiz, _z: () => Z, _maske: (r) => { const o = maskeOnTara(window, r); const t = [...o.mt.entries()]; o.isa.forEach((e) => e.removeAttribute('data-abk-m')); return t; }, _yakala: (r) => yakala(r).then((cv) => tuvalUri(cv, 4200, 'png')), _zAyarla: (z, x, y) => zAyarla(z, x, y), _sayfaGit: (i) => sayfaGit(i, true),
  };
})();
