/* ortak/robot.js — AbRobot: 🤖 işareti (27 Ara 2026). «Anlamadım» ya da «arayüz değişsin»: iki kutu + önem + sayfadan çekilen görüntüler.
   isaret.js ilk gerekince yükler. İşaret (🤖) AbIsaret'te durur; ayrıntısı burada: «ab:robot» = { v: 1, k: { <kim>: girdi } } (bütün cihazlara eşitlenir).
   Gönderim: AbIsaret'ten bağımsız, uçtan uca şifreli (anahtar = site parolasından türeyen cihaz anahtarı «ak-defter-anahtar») → Worker /robot kuyruğu.
   Bilgisayardaki yoklayıcı (otomasyon/robot_yokla.py) alır; yanıt durumu /robot/durum'dan buraya döner → işaretin üstünde «yanıt hazır».
   Tam boy görüntüler yalnız IndexedDB «ab-robot»ta bekler, gidince silinir; girdide küçük önizleme kalır.
   Akış: blok(lar) seçilir (sayfada çerçevelenir) → yazılır → «Bunlar gidecek» özeti → Gönder. Kapatmak göndermez: dolu ise taslak kalır, boşsa iz kalmaz.
   Girdi: onay ≥ guncel ise gönderilebilir (yalnız «Gönder» düğmesi yazar) · bl = seçilen kısımlar [{ k, ad, m, s }] · not(girdiler, çapa) = öteki işaretlerin notu.
   Arayüz: AbRobot.yeni({ el, x, y, baslik, alinti }) · ac(kim) · liste() · simdi() (gönder + durum) · ozet(kim) (İfadelerim satırı) */
(function () {
  'use strict';
  const W = window, d = document;
  if (W.AbRobot) return;
  const SRC = (d.currentScript && d.currentScript.src) || '';
  const KOK = (() => { try { return new URL('..', SRC || location.href).href; } catch (e) { return location.origin + '/'; } })();
  const UC = 'https://atmosfer-not.yolhava-fb1907.workers.dev/robot', DEPO = 'ab:robot', Z = 2147483200;
  const IS = () => W.AbIsaret || null;
  const SAYFA = IS() ? IS().sayfa() : location.pathname;
  const ONEM = [null, { ad: 'Az', r: '#38bdf8' }, { ad: 'Orta', r: '#f59e0b' }, { ad: 'Çok önemli', r: '#e11d48' }];
  const TUR = {
    anla: { ad: 'Anlamadım', b1: 'Neyi, neden anlamadın?', i1: 'Ör. termal rüzgâr neden kalınlık çizgisine paralel, onu göremedim', b2: 'Nasıl anlatılsın, ne üretilsin?', i2: 'Ör. yavaş yavaş, 3B, iki durumu yan yana', c: ['3B göster', 'daha küçük adımlar', 'gerçek örnek', 'formülü parçala', 'karşılaştır', 'sesli anlat', 'soru sor'] },
    arayuz: { ad: 'Arayüz değişsin', b1: 'Neresi, ne değişsin?', i1: 'Ör. bu kutu çok yer kaplıyor', b2: 'Nasıl görünsün, nasıl çalışsın?', i2: 'Ör. kapalı gelsin, dokununca açılsın', c: ['daha sade', 'daha büyük', 'kapalı gelsin', 'yeri değişsin', 'renk ayrılsın', 'kısayol olsun'] },
  };
  const KTUR = { paragraf: 'Paragraf', baslik: 'Başlık', madde: 'Madde', kutu: 'Bölüm', formul: 'Formül', sekil: 'Şekil', tablo: 'Tablo' };
  const DURUM = { taslak: 'Taslak · gönderilmedi', bekliyor: 'Bağlantı gelince gidecek', gitti: 'Gönderildi', alindi: 'Alındı, sırada', isleniyor: 'Hazırlanıyor', hazir: 'Yanıt hazır' };
  const kirp = (s, n) => { s = String(s == null ? '' : s).replace(/[ \t]+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const el = (t, c, y) => { const e = d.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; };
  const dug = (c, y, fn, ad) => { const b = el('button', c, y); b.type = 'button'; if (ad) { b.title = ad; b.setAttribute('aria-label', ad); } b.addEventListener('click', fn); return b; };
  const onaltilik = (u) => Array.from(u, (x) => x.toString(16).padStart(2, '0')).join('');
  const yeniId = () => onaltilik(crypto.getRandomValues(new Uint8Array(16)));

  /* ---------- depo ---------- */
  function hepsi() { try { const x = JSON.parse(localStorage.getItem(DEPO) || 'null'); if (x && x.k && typeof x.k === 'object') return x; } catch (e) { /* bozuk */ } return { v: 1, k: {} }; }
  const al = (kim) => { const r = hepsi().k[kim]; return r && !r.sil ? r : null; };
  function yaz(r, sessiz) { // r.guncel: yalnız kullanıcının değişikliğinde ilerler (sessiz: durum / gönderim bilgisi)
    const V = hepsi(); if (!sessiz) r.guncel = Date.now(); V.k[r.kim] = r;
    try { localStorage.setItem(DEPO, JSON.stringify(V)); return true; } catch (e) { bildir('Yer kalmadı: istek saklanamadı'); return false; }
  }
  const FDB = (() => {
    let p = null;
    const ac = () => p || (p = new Promise((ok, no) => { try { const r = indexedDB.open('ab-robot', 1); r.onupgradeneeded = () => r.result.createObjectStore('g'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }));
    const is = (m, f) => ac().then((db) => new Promise((ok, no) => { const tx = db.transaction('g', m), q = f(tx.objectStore('g')); tx.oncomplete = () => ok(q && q.result); tx.onerror = () => no(tx.error); }));
    return { al: (k) => is('readonly', (s) => s.get(k)), koy: (k, v) => is('readwrite', (s) => s.put(v, k)), sil: (k) => is('readwrite', (s) => s.delete(k)) };
  })();

  /* ---------- şifreleme + gönderim ---------- */
  const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const b64c = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const sha = (s) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then((b) => new Uint8Array(b));
  let ANH = null;
  function anahtar() {
    let k = null; try { const x = JSON.parse(localStorage.getItem('ak-defter-anahtar') || 'null'); k = x && x.k; } catch (e) { /* yok */ }
    if (!k || !W.crypto || !crypto.subtle) return Promise.resolve(null);
    if (ANH && ANH.k === k) return Promise.resolve(ANH);
    return Promise.all([sha('ab-robot-imza|' + k), sha('ab-robot-sifre|' + k)]).then(([a, b]) => crypto.subtle.importKey('raw', b, 'AES-GCM', false, ['encrypt', 'decrypt']).then((key) => (ANH = { k, jeton: onaltilik(a), key })));
  }
  const ag = (yol, o) => anahtar().then((A) => { if (!A) throw new Error('anahtar'); o = o || {}; return fetch(UC + yol, Object.assign({ cache: 'no-store' }, o, { headers: Object.assign({ 'x-robot': A.jeton }, o.govde ? { 'content-type': 'application/json' } : {}), body: o.govde })).then((r) => { if (!r.ok) throw new Error('ag' + r.status); return r.json(); }); });
  const kilitle = (o) => anahtar().then((A) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return crypto.subtle.encrypt({ name: 'AES-GCM', iv }, A.key, new TextEncoder().encode(JSON.stringify(o))).then((s) => ({ v: 1, iv: b64(iv), veri: b64(new Uint8Array(s)) })); });
  const cozum = (x) => anahtar().then((A) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64c(x.iv) }, A.key, b64c(x.veri))).then((b) => JSON.parse(new TextDecoder().decode(b)));

  let calisan = null;
  function gonderHepsi() {
    if (calisan) return calisan;
    calisan = (async () => {
      const L = Object.values(hepsi().k).filter((r) => r && r.id && (r.guncel || 0) > (r.gon || 0) && (r.sil ? r.gon : (r.onay || 0) >= r.guncel));   // yalnız «Gönder» denmiş hâl gider
      if (!L.length) return 0;
      if (!(await anahtar())) return -1;
      let n = 0;
      for (const r of L) {
        const g = []; if (!r.sil) for (const x of r.g || []) { const u = await FDB.al(x.id).catch(() => null); g.push({ id: x.id, uri: u || x.k, tam: !!u }); }
        const y = Object.assign({}, r, { g }); delete y.gon; delete y.d; delete y.y; delete y.bag;
        const s = await kilitle(y); s.id = r.id; s.g = r.guncel;
        await ag('', { method: 'POST', govde: JSON.stringify(s) });
        const son = hepsi().k[r.kim]; if (son) { son.gon = r.guncel; if (son.d === 'bekliyor' || son.d === 'taslak') son.d = 'gitti'; yaz(son, true); }
        n++;
      }
      return n;
    })();
    calisan.then((n) => { calisan = null; if (n > 0) { rozetPlan(); tazele(); } }, () => { calisan = null; });
    return calisan;
  }
  function tazele() { if (!P || P.kip !== 'gor') return; const y = al(P.r.kim); if (y && y.d !== P.r.d) { Object.assign(P.r, y); if (y.d === 'hazir') P.kip = 'yanit'; ciz(); } }   // açık «Gönderdiğin» penceresi durumu izler
  let sonDurum = 0;
  function durumCek(zorla) {
    const acikVar = Object.values(hepsi().k).some((r) => r && !r.sil && r.gon && r.d !== 'bitti' && r.d !== 'hazir');
    if (!acikVar || d.hidden || (!zorla && Date.now() - sonDurum < 90000)) return Promise.resolve();
    sonDurum = Date.now();
    return ag('/durum').then((x) => (x && x.iv ? cozum(x) : null)).then((D) => {
      if (!D) return; let yeni = 0;
      Object.values(hepsi().k).forEach((r) => {
        const s = r && !r.sil && D[r.id]; if (!s || !r.gon || r.d === 'bitti' || r.d === 'taslak' || (s.g || 0) < (r.gon || 0) || (r.d === s.d && (r.y || '') === (s.y || ''))) return;
        if (s.d === 'hazir' || (s.y && !r.y)) yeni++;
        r.d = s.d; if (s.y) r.y = s.y; if (s.bag) r.bag = s.bag; yaz(r, true);
      });
      rozetPlan(); tazele();
      if (yeni) bildir('🤖 ' + yeni + ' yanıt hazır', 'Göster', () => { const r = Object.values(hepsi().k).filter((x) => x && !x.sil && x.d !== 'bitti' && x.y).sort((a, b) => (b.d === 'hazir') - (a.d === 'hazir'))[0]; if (r) yerine(r); });
    }).catch(() => { /* çevrimdışı */ });
  }
  const simdi = () => gonderHepsi().catch(() => 0).then((n) => durumCek(true).then(() => n));

  /* ---------- görünüm ---------- */
  function stil() {
    if (d.getElementById('abr-stil')) return;
    const s = el('style'); s.id = 'abr-stil';
    const EM = 'system-ui,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    s.textContent = `
.abr,.abr-cek,.abr-bil{position:fixed;z-index:${Z};box-sizing:border-box;color:#1d1d1f;font:400 16px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;text-align:left}
.abr *{box-sizing:border-box}
.abr{display:flex;flex-direction:column;gap:10px;width:min(400px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow:auto;overscroll-behavior:contain;padding:14px;border-radius:20px;background:#fff;box-shadow:0 14px 44px rgba(15,23,42,.24),0 0 0 .5px rgba(15,23,42,.14);--r:#f59e0b;border-top:4px solid var(--r)}
.abr button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent;font:500 15px/1.2 inherit;font-family:inherit}
.abr button:focus-visible{outline:2px solid #0a84ff;outline-offset:1px}
.abr-bas{display:flex;align-items:center;gap:9px}.abr-bas>i{font:400 24px/1 ${EM}}
.abr-bas b{display:block;font-weight:650;font-size:16px;line-height:1.25}.abr-bas small{display:block;font-size:13px;color:#6e6e73;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.abr-bas div{flex:1;min-width:0}.abr .abr-x{width:36px;height:36px;display:grid;place-items:center;border-radius:18px;color:#6e6e73;font-size:18px;flex:none}.abr .abr-x:hover{background:#f2f2f7}
.abr-sec{display:flex;gap:4px;padding:3px;border-radius:12px;background:#f2f2f7}
.abr-sec button{flex:1;text-align:center;padding:9px 4px;border-radius:10px;font-size:14.5px;color:#3a3a3c;min-width:0}
.abr-sec button[aria-pressed=true]{background:#fff;color:#1d1d1f;box-shadow:0 1px 3px rgba(15,23,42,.18);font-weight:600}
.abr-sec.abr-on button[aria-pressed=true]{background:var(--o);color:#fff}
.abr label{display:block;font-weight:600;font-size:14.5px;margin:0 0 4px}
.abr textarea{display:block;width:100%;min-height:62px;max-height:34dvh;resize:vertical;border:1px solid #d1d1d6;border-radius:12px;padding:9px 11px;font:400 16px/1.4 inherit;font-family:inherit;color:#1d1d1f;background:#fff;margin:0}
.abr textarea:focus{outline:2px solid var(--r);outline-offset:-1px;border-color:transparent}
.abr textarea::placeholder{color:#a1a1a6}
.abr-c{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.abr-c button{padding:6px 11px;border-radius:999px;background:#f2f2f7;font-size:14px;color:#3a3a3c}.abr-c button[aria-pressed=true]{background:#1d1d1f;color:#fff}
.abr-g{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.abr .abr-foto{display:inline-flex;align-items:center;gap:7px;height:44px;padding:0 14px;border-radius:12px;background:#f2f2f7;font-size:15px}.abr .abr-foto i{font:400 19px/1 ${EM}}.abr .abr-foto:hover{background:#e5e5ea}
.abr-g figure{position:relative;margin:0;height:44px;border-radius:9px;overflow:hidden;box-shadow:0 0 0 .5px rgba(15,23,42,.3)}.abr-g figure img{display:block;height:44px;width:auto;max-width:110px;object-fit:cover}
.abr-g figure button{position:absolute;right:0;top:0;width:22px;height:22px;display:grid;place-items:center;background:rgba(0,0,0,.6);color:#fff;font-size:12px;border-radius:0 0 0 8px}
.abr-alt{display:flex;align-items:center;gap:8px}.abr-alt small{flex:1;min-width:0;font-size:13px;color:#6e6e73;line-height:1.3}
.abr .abr-gon{padding:12px 22px;border-radius:12px;background:#0a84ff;color:#fff;font-weight:600;font-size:16px}.abr .abr-gon:hover{background:#0071e3}
.abr .abr-sil{padding:12px 8px;color:#8e8e93;font-size:14px}.abr .abr-sil.abr-e{color:#d70015;font-weight:600}
.abr-yan{border-radius:14px;background:#eafaf0;padding:11px 13px;display:grid;gap:9px;white-space:pre-wrap}.abr-yan p{margin:0;white-space:pre-line;overflow-wrap:anywhere}
.abr-yan div{display:flex;flex-wrap:wrap;gap:6px}.abr-yan button{padding:9px 14px;border-radius:10px;background:#fff;box-shadow:0 0 0 .5px rgba(15,23,42,.2)}.abr-yan .abr-git{background:#1f9d55;color:#fff;font-weight:600}
.abr-bl{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.abr-bl>small{flex:1 0 100%;font-size:14px;font-weight:600;color:#1d1d1f}.abr-bl>em{font-style:normal;font-size:13px;color:#6e6e73}
.abr-b{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:0 0 0 5px;border-radius:10px;background:#efeefc;color:#2f2d86;font-size:14px;line-height:1.25}.abr-b>i{flex:none;display:grid;place-items:center;min-width:20px;height:20px;border-radius:10px;background:#5856d6;color:#fff;font:700 12px/1 system-ui}
.abr-b>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.abr .abr-b button{width:32px;height:32px;display:grid;place-items:center;font-size:13px;color:#6e6e73;flex:none}
.abr button{touch-action:manipulation}.abr .abr-ekle{height:36px;padding:0 13px;border-radius:10px;background:#efeefc;color:#3f3dae;font-size:14px;font-weight:600}.abr .abr-ekle:hover{background:#e3e1fa}.abr[data-dar]>:not(.abr-bas):not(.abr-bl){display:none}.abr[data-dar] .abr-ekle{background:#5856d6;color:#fff}
.abr-oz2{display:grid;gap:10px;padding:12px 14px;border-radius:14px;background:#f6f6f9}.abr-oz2 small{display:block;font-size:13px;color:#6e6e73;margin-bottom:2px}.abr-oz2 p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.abr-oz2 ol{margin:0;padding:0;list-style:none;display:grid;gap:5px}
.abr-oz2 li{display:flex;gap:8px;font-size:15px;line-height:1.35}.abr-oz2 li>i{flex:none;display:grid;place-items:center;width:20px;height:20px;border-radius:10px;background:#5856d6;color:#fff;font:700 12px/1 system-ui}.abr-oz2 li>span{min-width:0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.abr-oz2 .abr-resim{display:flex;flex-wrap:wrap;gap:8px}.abr-oz2 .abr-resim img{display:block;height:92px;width:auto;max-width:100%;border-radius:8px;box-shadow:0 0 0 .5px rgba(15,23,42,.3)}
.abr .abr-iki{padding:12px 16px;border-radius:12px;background:#f2f2f7;color:#1d1d1f;font-size:16px}.abr .abr-iki:hover{background:#e5e5ea}
.abr-uy{margin:0;padding:9px 12px;border-radius:10px;background:#fff4e0;color:#7a4a00;font-size:15px}
.abr-cer{position:fixed;z-index:${Z - 450};pointer-events:none;box-sizing:border-box;border-radius:14px;background:rgba(120,120,128,.15);box-shadow:0 0 14px 7px rgba(120,120,128,.16);animation:abrBelir .24s ease-out}@keyframes abrBelir{from{opacity:.25}}@media (prefers-reduced-motion:reduce){.abr-cer{animation:none}}.abr-cer>i{position:absolute;left:-9px;top:-9px;min-width:20px;height:20px;border-radius:10px;background:#5856d6;color:#fff;font:700 12px/20px system-ui;text-align:center;font-style:normal}
.abr-cer.abr-aday{background:rgba(120,120,128,.08);box-shadow:0 0 13px 5px rgba(120,120,128,.09);animation-duration:.14s}
:root[data-theme=dark] .abr-cer,:root.dark .abr-cer,:root[data-tema=koyu] .abr-cer{background:rgba(235,235,245,.13);box-shadow:0 0 14px 7px rgba(235,235,245,.12)}
:root[data-theme=dark] .abr-cer.abr-aday,:root.dark .abr-cer.abr-aday,:root[data-tema=koyu] .abr-cer.abr-aday{background:rgba(235,235,245,.07);box-shadow:0 0 13px 5px rgba(235,235,245,.07)}
.abr-ism{display:flex;flex-wrap:wrap;gap:4px}.abr .abr-ism button{width:42px;height:42px;display:grid;place-items:center;border-radius:12px;font:400 21px/1 ${EM}}.abr .abr-ism button:hover{background:#f2f2f7}.abr .abr-ism button[aria-pressed=true]{background:color-mix(in srgb,var(--o,#0a84ff) 18%,transparent);box-shadow:inset 0 0 0 2px var(--o,#0a84ff)}
.abr-yan small{color:#4b5563;font-size:13.5px}
.abr-roz{position:fixed;z-index:${Z - 400};box-sizing:border-box;width:30px;height:30px;border-radius:15px;border:2.5px solid var(--r,#f59e0b);background:#fff;display:grid;place-items:center;font:400 15px/1 ${EM};cursor:pointer;padding:0;margin:0;box-shadow:0 2px 8px rgba(15,23,42,.22);-webkit-tap-highlight-color:transparent}
.abr-roz::before{content:'';position:absolute;inset:-9px;border-radius:50%}
.abr-roz[data-d=hazir]::after{content:'✓';position:absolute;right:-6px;top:-6px;width:16px;height:16px;border-radius:8px;background:#1f9d55;color:#fff;font:700 11px/16px system-ui;text-align:center}
.abr-roz[data-d=taslak]{border-style:dashed}.abr-roz[data-d=taslak]::after{content:'✎';position:absolute;right:-6px;top:-6px;width:16px;height:16px;border-radius:8px;background:#1d1d1f;color:#fff;font:700 10px/16px system-ui;text-align:center}
.abr-roz[data-d=isleniyor]::after{content:'';position:absolute;right:-4px;top:-4px;width:11px;height:11px;border-radius:6px;background:#0a84ff;box-shadow:0 0 0 2px #fff}
.abr-cek{inset:0;cursor:crosshair;touch-action:none;background:rgba(15,23,42,.18);user-select:none;-webkit-user-select:none}
.abr-cek:has(>div:not([hidden])){background:none}.abr-cek>div{position:absolute;box-sizing:border-box;border:1.5px solid rgba(255,255,255,.92);border-radius:14px;box-shadow:0 0 0 1px rgba(60,60,67,.28),0 0 22px rgba(255,255,255,.6),0 0 0 200vmax rgba(15,23,42,.2);pointer-events:none}
.abr-cek>p{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);transform:translateX(-50%);margin:0;padding:8px 8px 8px 16px;border-radius:999px;background:#1d1d1f;color:#fff;font-size:15px;display:flex;align-items:center;gap:8px;white-space:nowrap;max-width:calc(100vw - 16px)}
.abr-cek button{all:unset;cursor:pointer;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.18);color:#fff;font:500 14px/1 system-ui}
.abr-bil{left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 20px);transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:10px 12px 10px 18px;border-radius:999px;background:#1d1d1f;color:#fff;font-size:15px;max-width:calc(100vw - 24px)}
.abr-bil button{all:unset;cursor:pointer;padding:7px 13px;border-radius:999px;background:#0a84ff;color:#fff;font:600 14px/1 system-ui;white-space:nowrap}
.abif .abr-oz{margin:0 0 8px 18px;font-size:15px;display:grid;gap:6px}.abif .abr-oz p{margin:0;white-space:pre-wrap}.abif .abr-oz small{display:block}.abif .abr-oz img{height:88px;width:auto;max-width:100%;border-radius:8px;box-shadow:0 0 0 .5px rgba(15,23,42,.3);margin:0 6px 0 0}
@media (max-width:560px){.abr{left:8px!important;right:8px!important;top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 8px)!important;width:auto;max-height:calc(var(--abr-vh,100dvh) - 16px)}.abr textarea{min-height:54px}}
@media print{.abr,.abr-roz,.abr-bil{display:none!important}}`;
    (d.head || d.documentElement).appendChild(s);
  }
  let bilZ = 0;
  function bildir(y, ad, fn) {
    stil(); d.querySelectorAll('.abr-bil').forEach((x) => x.remove()); clearTimeout(bilZ);
    const b = el('div', 'abr-bil abi-ui'); b.setAttribute('role', 'status'); b.setAttribute('data-abkisim', 'yok'); b.appendChild(el('span', '', y));
    if (ad) b.appendChild(dug('', ad, () => { b.remove(); fn(); }));
    const cb = d.querySelector('.ci-alt'), cq = cb && cb.getBoundingClientRect(); if (cq && cq.height && cq.top > innerHeight / 2) b.style.bottom = Math.round(innerHeight - cq.top + 12) + 'px';   // oynatma düğmelerini örtmesin
    (d.body || d.documentElement).appendChild(b); bilZ = setTimeout(() => b.remove(), ad ? 9000 : 3200);
  }

  /* ---------- işaretin sayfadaki yeri ---------- */
  function ogeBul(r) {
    if (r.sayfa !== SAYFA || (r.rota && location.hash.indexOf('#/') === 0 && r.rota !== location.hash && String(r.hedef).indexOf('i:') !== 0)) return null;
    if (r.oge && r.oge.isConnected) return r.oge;
    const h = String(r.hedef || ''); if (!h) return null;
    if (h.indexOf('i:') === 0 && W.CIK_ADIM) { const A = W.CIK_ADIM(); return A && A.hedef === h ? A.el : null; }   // izle adımı: rozet adım başlığında
    for (const e of d.querySelectorAll('[data-abks-e],[data-abks-d]')) { const k = e.__abksKim; if (k && h.slice(-k.length) === k) return e; }
    return null;
  }
  const YER = new Map(); let rozZ = 0, rozBekci = 0, SURU = '';
  /* rozetin yeri: düğme ve yazı örtmeyen ilk boş köşe; sürüklenirse bırakılan yer (kısma göre, bu cihazda) kalır */
  const YK = 'ab.robot.yer', YON = new Map(), DENE = 'a,button,input,select,textarea,summary,label,[role=button],[role=slider],[role=tab],[role=link],.ci-ust,.ci-alt,#ci-centik';
  const yerOku = () => { try { const x = JSON.parse(localStorage.getItem(YK) || '{}'); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } };
  function yerKoy(kim, dx, dy) { const Y = yerOku(); Y[kim] = [Math.round(dx), Math.round(dy)]; const L = Object.keys(Y); if (L.length > 200) delete Y[L[0]]; try { localStorage.setItem(YK, JSON.stringify(Y)); } catch (e) { /* yok */ } }
  function puan(x, y) { // 30 × 30 karenin altında: düğme 9, yazı 1, ekran dışı 20
    let p = 0; if (x < 2 || y < 2 || x + 32 > innerWidth || y + 32 > innerHeight) return 20;
    for (const [a, b] of [[3, 3], [27, 3], [15, 15], [3, 27], [27, 27]]) {
      const e = d.elementsFromPoint(x + a, y + b).find((q) => !q.closest('.abr-roz')); const D1 = e && e.closest(DENE); if (D1) { p += D1.offsetWidth > 220 ? 2 : 9; continue; }
      const c = d.caretRangeFromPoint && d.caretRangeFromPoint(x + a, y + b), n = c && c.startContainer; if (!n || n.nodeType !== 3 || !n.length) continue;
      const g = d.createRange(), i = Math.min(c.startOffset, n.length - 1); g.setStart(n, i); g.setEnd(n, i + 1); const q = g.getBoundingClientRect(); if (x + a >= q.left - 4 && x + a <= q.right + 4 && y + b >= q.top && y + b <= q.bottom) p += 1;
    }
    return p;
  }
  function yonSec(kim, q) { // [dx, dy]: kısmın sağ üst köşesine göre
    const iz = Math.round(q.width) + '|' + Math.round(q.height) + '|' + innerWidth, o = YON.get(kim); if (o && o.iz === iz && Date.now() - o.z < 8000) return o.y;
    if (q.top < 0 || q.top > innerHeight - 40) return (o && o.y) || [-34, 4];
    let iyi = null; for (const y of [[-34, 4], [-34, q.height - 32], [-34, -17], [-78, 4], [-122, 4], [-166, 4], [-210, 4], [-q.width - 32, 2], [-34, q.height + 3]]) { const p = puan(q.right + y[0], q.top + y[1]); if (!iyi || p < iyi.p) iyi = { p, y }; if (!p) break; }
    YON.set(kim, { iz, y: iyi.y, z: Date.now() }); return iyi.y;
  }
  function tasi(b, kim) {
    b.style.touchAction = 'none';
    b.addEventListener('pointerdown', (e) => {
      if (e.button) return; const x0 = e.clientX, y0 = e.clientY, L = parseFloat(b.style.left) || 0, T = parseFloat(b.style.top) || 0; let s = false;
      try { b.setPointerCapture(e.pointerId); } catch (h) { /* yok */ }
      const git = (v) => { const dx = v.clientX - x0, dy = v.clientY - y0; if (!s && Math.hypot(dx, dy) < 6) return; if (!s) { s = true; SURU = kim; b.style.cursor = 'grabbing'; b.style.transform = 'scale(1.18)'; } b.style.left = Math.max(2, Math.min(innerWidth - 34, L + dx)) + 'px'; b.style.top = Math.max(2, Math.min(innerHeight - 34, T + dy)) + 'px'; };
      const bit = () => { b.removeEventListener('pointermove', git); b.removeEventListener('pointerup', bit); b.removeEventListener('pointercancel', bit); if (!s) return; b.style.cursor = b.style.transform = ''; b.__tas = Date.now(); const q = b.__q; if (q) yerKoy(kim, parseFloat(b.style.left) - q.right, parseFloat(b.style.top) - q.top); SURU = ''; rozetPlan(); };
      b.addEventListener('pointermove', git); b.addEventListener('pointerup', bit); b.addEventListener('pointercancel', bit);
    });
  }
  function rozetPlan() { if (!rozZ) rozZ = requestAnimationFrame(() => { rozZ = 0; rozetler(); }); }
  function rozetler() {
    const L = Object.values(hepsi().k).filter((r) => r && !r.sil && r.d !== 'bitti' && r.sayfa === SAYFA), var_ = new Set(), sayac = {}, EL = yerOku();
    L.forEach((r) => {
      const e = ogeBul(r); let q = e && e.getBoundingClientRect(), adim = false;
      if (!e && r.rota && r.rota === location.hash) { const u = d.getElementById('ci-ust'); if (u) { const a = u.getBoundingClientRect(); q = { right: innerWidth - 4, top: Math.max(0, a.bottom), width: 60, height: 60, bottom: a.bottom + 60, left: innerWidth - 64 }; adim = true; } }
      if (!q || q.width < 8 || q.height < 8 || q.bottom < 34 || q.top > innerHeight - 6 || q.right < 20 || q.left > innerWidth) return;
      let b = YER.get(r.kim);
      if (!b) { stil(); b = dug('abr-roz abi-ui', '🤖', (ev) => { ev.preventDefault(); ev.stopPropagation(); if (Date.now() - (b.__tas || 0) < 350) return; ac(r.kim); }, 'Claude’a bıraktığın istek'); tasi(b, r.kim); b.setAttribute('data-abkisim', 'yok'); b.setAttribute('data-abmenu', 'yok'); (d.body || d.documentElement).appendChild(b); YER.set(r.kim, b); }
      b.__q = { right: q.right, top: q.top }; if (SURU === r.kim) { var_.add(r.kim); return; }
      const el = EL[r.kim], yn = el || (adim ? [-34, 4] : yonSec(r.kim, q)), s = r.sd || 2, x = Math.max(4, Math.min(innerWidth - 34, q.right + yn[0])), y0 = Math.max(4, Math.min(el ? innerHeight - 34 : Math.max(q.bottom - 32, q.top + yn[1]), q.top + yn[1])), an = Math.round(x / 20) + ':' + Math.round(y0 / 20) + (adim ? 'a' : ''); sayac[an] = (sayac[an] || 0) + 1;
      b.style.setProperty('--r', ONEM[s].r); b.dataset.d = r.d || ''; b.title = '🤖 ' + (DURUM[r.d] || '') + (r.neden ? ': ' + kirp(r.neden, 90) : '') + ' · sürükle: yerini değiştir';
      b.style.left = Math.round(x) + 'px'; b.style.top = Math.round(y0 + (sayac[an] - 1) * 34) + 'px'; b.hidden = false; var_.add(r.kim);
    });
    YER.forEach((b, k) => { if (!var_.has(k)) { b.remove(); YER.delete(k); } });
    if (L.length && !rozBekci) { rozBekci = setInterval(() => { if (!d.hidden) rozetPlan(); }, 700); addEventListener('scroll', rozetPlan, { capture: true, passive: true }); addEventListener('resize', rozetPlan); }
  }

  /* ---------- bağlam: isteğin tam yeri (elle anlatmak gerekmesin) ---------- */
  function metinAl(e) {
    if (!e) return '';
    try { const k = e.cloneNode(true); k.querySelectorAll('script,style,.abr-roz,.abks').forEach((x) => x.remove()); k.querySelectorAll('annotation').forEach((a) => { const m = a.closest('math,.katex,mjx-container') || a.parentNode; m.replaceWith(d.createTextNode(' $' + a.textContent + '$ ')); }); return kirp((k.textContent || '').replace(/\s*\n\s*/g, '\n'), 5000); } catch (x) { return kirp(e.innerText || '', 5000); }
  }
  function baglam(e) {
    const o = { url: location.href.slice(0, 400), sb: kirp(d.title, 90), ekran: innerWidth + '×' + innerHeight + (matchMedia('(pointer:coarse)').matches ? ' dokunmatik' : ' fare'), blok: metinAl(e) };
    try { if (e) { const y = []; for (let x = e; x && x !== d.body && y.length < 5; x = x.parentElement) y.push(x.tagName.toLowerCase() + (x.id ? '#' + x.id : '') + (typeof x.className === 'string' && x.className ? '.' + x.className.trim().split(/\s+/).slice(0, 2).join('.') : '')); o.yol = y.join(' < '); } } catch (x) { /* yok */ }
    try { const M = W.AbMedya && W.AbMedya.durum && W.AbMedya.durum(); if (M && M.acik && M.podcast) o.ses = { podcast: M.podcast, ad: M.ad, parca: M.parcaAd, sn: Math.round(M.t) }; } catch (x) { /* yok */ }
    try { const b = d.querySelector('.ci-panel h2, .ci-metin h2, #ci-panel h2, main h2, main h1'); if (b) o.adim = kirp(b.textContent, 140); } catch (x) { /* yok */ }
    return o;
  }

  /* ---------- form: seç → yaz → önizle → gönder ---------- */
  let P = null; // { r, el, kip: yaz | oniz | gor | yanit | not, els: Map(kısım anahtarı → öğe), capa, anh }
  const dolu = (r) => !!((r.neden || '').trim() || (r.nasil || '').trim() || (r.g || []).length);
  const gitmis = (r) => !!r.gon && (r.onay || 0) >= (r.guncel || 0);
  const nerede = (r) => [r.adim || r.baslik, r.sb].filter(Boolean).filter((x, i, A) => A.indexOf(x) === i).join(' · ');
  const durumAd = (r) => (r.gon && !gitmis(r) ? 'Değiştirdin · yeni hâli gönderilmedi' : DURUM[r.d] || '');
  function birak(p) { d.removeEventListener('keydown', p.tus, true); W.removeEventListener('click', p.tik, true); W.removeEventListener('pointerdown', p.bas, true); d.removeEventListener('paste', p.yap, true); if (p.vv) visualViewport.removeEventListener('resize', p.vv); clearInterval(p.saat); p.el.remove(); P = null; cerceve(); }
  function mezar(kim) { const V = hepsi(); if (V.k[kim]) { V.k[kim] = { kim, sil: 1, guncel: Date.now() }; try { localStorage.setItem(DEPO, JSON.stringify(V)); } catch (e) { /* yok */ } } }
  function kapat() { // kapatmak GÖNDERMEZ: boşsa iz kalmaz, doluysa taslak olarak o noktada durur
    if (!P) return; const p = P, r = p.r;
    if (p.kip === 'not') { p.kaydet(); birak(p); return; }
    if (p.kip === 'yaz' || p.kip === 'oniz') {
      if (!dolu(r) && !r.gon) { birak(p); if (r.kim) { isaretKaldir(r.kim); mezar(r.kim); } rozetPlan(); return; }
      if (!gitmis(r)) { yerles(p); if (!r.gon) r.d = 'taslak'; yaz(r, true); birak(p); rozetPlan(); bildir('🤖 Taslak saklandı · gönderilmedi', 'Aç', () => ac(r.kim)); return; }
    }
    birak(p); rozetPlan();
  }
  function yolla() { // yalnız önizlemedeki «Gönder»
    const p = P, r = p.r; yerles(p); r.d = 'bekliyor'; yaz(r); r.onay = r.guncel; yaz(r, true); birak(p); rozetPlan();
    const oz = [r.bl.length ? r.bl.length + ' kısım' : '', (r.g || []).length ? r.g.length + ' görüntü' : ''].filter(Boolean).join(', ');
    gonderHepsi().then((n) => bildir(n > 0 ? '🤖 Gönderildi' + (oz ? ' · ' + oz : '') : '🤖 Parola girilince gidecek', 'Gör', () => ac(r.kim)), () => bildir('🤖 Bağlantı gelince gidecek', 'Gör', () => ac(r.kim)));
  }

  /* seçilen kısımlar */
  function secici(e) { // yeniden açınca aynı öğeyi bulmak için kısa yol
    const o = []; for (let x = e; x && x !== d.body && x.parentElement && o.length < 10; x = x.parentElement) { if (x.id && /^[a-z]/i.test(x.id)) { o.unshift('#' + CSS.escape(x.id)); break; } o.unshift(x.tagName.toLowerCase() + ':nth-child(' + (Array.prototype.indexOf.call(x.parentElement.children, x) + 1) + ')'); } return o.join('>');
  }
  function blokAl(t) { // dokunulan yerdeki kısım
    if (!t || t.nodeType !== 1) return null; let K = null; try { K = W.AbKisim && W.AbKisim.bak(t); } catch (e) { K = null; }
    let e = K && K.el; if (!e) e = t.closest('figure,svg,canvas,table,details,li,p,h1,h2,h3,h4'); if (!e || e === d.body || e === d.documentElement) return null;
    const q = e.getBoundingClientRect(); if (q.width < 6 || q.height < 6) return null;
    const sekil = (K && K.tur === 'sekil') || /^(svg|canvas|figure|img)$/i.test(e.tagName), m = kirp(metinAl(e), 3000);
    return { el: e, b: { k: (K && K.kim) || secici(e), ad: sekil ? 'Şekil' : KTUR[K && K.tur] || 'Kısım', m, s: secici(e), sekil: sekil ? 1 : 0 } };
  }
  function adimBlok() {
    const A = W.CIK_ADIM && W.CIK_ADIM(), e = d.getElementById('ci-panel') || (A && A.el); if (!e) return null;
    if (!A) { const h = e.querySelector('.ci-pbas,h2') || e, no = ((e.querySelector('.ci-pno') || {}).textContent || '').match(/\d+/); return { el: h, b: { k: 'adim:' + location.hash, ad: 'Adım ' + (no ? no[0] + ' ' : '') + '(tümü)', m: kirp(metinAl(e), 3000), s: '#ci-panel .ci-pbas' } }; }
    return { el: e, b: { k: A.hedef, ad: A.adim ? 'Adım ' + A.adim + ' (tümü)' : 'Giriş (tümü)', m: kirp(metinAl(e), 3000), s: '#ci-panel', adim: 1 } };
  }
  function blokKoy(x) { const p = P; if (!p || !x) return; const L = p.r.bl, i = L.findIndex((b) => b.k === x.b.k); if (i >= 0) L.splice(i, 1); else if (L.length < 12) { L.push(x.b); p.els.set(x.b.k, x.el); } degis(); if (p.blCiz) p.blCiz(); cerceve(); }
  const CER = new Map(); let ADAY = null;
  function cerceve() { // seçilenler numaralı çerçeveyle, farenin altındaki aday kesik çizgiyle görünür
    const ist = new Map(); if (P && (P.kip === 'yaz' || P.kip === 'oniz' || P.kip === 'gor')) { P.r.bl.forEach((b, i) => { let e = P.els.get(b.k); if ((!e || !e.isConnected) && b.s) { try { e = d.querySelector(b.s); } catch (x) { e = null; } if (e) P.els.set(b.k, e); } if (e && e.isConnected && (!P.r.rota || P.r.rota === location.hash)) ist.set(b.k, [e, String(i + 1)]); }); if (ADAY && ADAY.isConnected && P.kip === 'yaz') ist.set('*', [ADAY, '']); }
    CER.forEach((x, k) => { if (!ist.has(k)) { x.remove(); CER.delete(k); } });
    ist.forEach(([e, no], k) => {
      let x = CER.get(k); if (!x) { x = el('div', 'abr-cer abi-ui' + (no ? '' : ' abr-aday')); x.appendChild(el('i')); (d.body || d.documentElement).appendChild(x); CER.set(k, x); }
      const q = e.getBoundingClientRect(), l = Math.max(2, q.left - 4), u = Math.max(2, q.top - 4), w = Math.min(innerWidth - 2, q.right + 4) - l, h = Math.min(innerHeight - 2, q.bottom + 4) - u;
      Object.assign(x.style, { left: l + 'px', top: u + 'px', width: Math.max(0, w) + 'px', height: Math.max(0, h) + 'px', display: w > 4 && h > 4 ? '' : 'none' }); x.firstChild.textContent = no; x.firstChild.style.display = no ? '' : 'none';
    });
  }
  function robotVar(e) { let k = null; try { k = W.AbKisim.bak(e); } catch (x) { k = null; } return !!k && IS().bul({}).some((x) => x.isaret === 'robot' && x.sayfa === SAYFA && String(x.hedef).slice(-k.kim.length) === k.kim && (!x.rota || !location.hash || x.rota === location.hash)); }
  function yerles(p) { // işaret ilk seçilen kısma konur; kısım değiştiyse taşınır
    const r = p.r, I = IS(), ilk = r.bl[0] || null; if (r.vg || !I || (r.kim && r.yer === (ilk ? ilk.k : ''))) return;
    let G = null; const e = ilk && p.els.get(ilk.k), dinle = (ev) => { const g = ev.detail && ev.detail.girdi, x = Array.isArray(g) ? g[0] : g; if (x && x.isaret === 'robot') G = x; };
    if (r.kim) { isaretKaldir(r.kim); mezar(r.kim); r.kim = ''; }
    KENDI++; d.addEventListener('abisaret:degisti', dinle);
    try {
      if (ilk && ilk.adim) G = I.koy({ tur: 'tik', hedef: ilk.k, isaret: 'robot', baslik: r.baslik, rota: r.rota });
      else if (e && e.isConnected && W.AbKisim && (!r.rota || r.rota === location.hash) && !robotVar(e)) W.AbKisim.uygula(e, 'isaret', 'robot');
      if (!G) G = I.koy({ tur: 'not', hedef: 'robot:' + r.id + ':' + (r.rota || '') + ':' + (ilk ? ilk.k : 'sayfa'), isaret: 'robot', baslik: r.baslik || d.title, rota: r.rota });
    } catch (x) { /* yok */ } finally { d.removeEventListener('abisaret:degisti', dinle); KENDI--; }
    if (G) { r.kim = G.kim; r.itur = G.tur; r.hedef = G.hedef; r.sayfa = G.sayfa || SAYFA; r.yer = ilk ? ilk.k : ''; if (G.ic) r.ic = G.ic; } else { r.kim = 'x:' + r.id; r.yer = ilk ? ilk.k : ''; }
  }
  let degZ = 0;
  function degis() { if (!P) return; const r = P.r; r.guncel = Date.now(); r.blok = r.bl.map((b, i) => (r.bl.length > 1 ? '[' + (i + 1) + ' · ' + b.ad + '] ' : '') + b.m).join('\n\n').slice(0, 9000); clearTimeout(degZ); if (r.kim) degZ = setTimeout(() => { if (al(r.kim) || r.gon) yaz(r, true); }, 300); }

  function isaretKaldir(kim) {
    KENDI++; try { if (kim.indexOf('vg:') === 0) { const V = W.__abVurgu; if (V && V.isaretVer) V.isaretVer(kim.slice(3), null, 'robot'); } else if (IS()) IS().kaldir(kim); } catch (e) { /* yok */ } finally { KENDI--; }
  }
  const SIL = new Map(); let silZ = 0;
  function sil(kim) { // 9 sn «Geri al»; sonra sunucudan da silinir
    const r = al(kim); if (!r) return; const es = JSON.parse(JSON.stringify(r)), z = setTimeout(() => { SIL.delete(kim); (es.g || []).forEach((x) => FDB.sil(x.id).catch(() => {})); }, 15000);
    SIL.set(kim, { es, z }); r.sil = 1; r.neden = r.nasil = r.blok = r.ic = ''; r.g = []; r.bl = []; yaz(r); isaretKaldir(kim); rozetPlan();
    clearTimeout(silZ); silZ = setTimeout(() => gonderHepsi().catch(() => {}), 9000); if (dolu(es)) bildir('🤖 İstek silindi', 'Geri al', () => geriAl(kim));
  }
  function geriAl(kim) {
    const x = SIL.get(kim), I = IS(); if (!x) return; clearTimeout(x.z); SIL.delete(kim); const V = hepsi(), r = x.es; V.k[kim] = r; try { localStorage.setItem(DEPO, JSON.stringify(V)); } catch (e) { return; }
    if (I && kim.indexOf('vg:') !== 0 && kim.indexOf('x:') !== 0) { KENDI++; try { I.koy({ kim, tur: r.itur, sayfa: r.sayfa, hedef: r.hedef, isaret: 'robot', baslik: r.baslik, rota: r.rota || undefined }); } catch (e) { /* yok */ } finally { KENDI--; } } else if (kim.indexOf('vg:') === 0) { KENDI++; try { const Q = W.__abVurgu; if (Q && Q.isaretVer) Q.isaretVer(kim.slice(3), 'robot'); } catch (e) { /* yok */ } finally { KENDI--; } }
    rozetPlan();
  }
  function bitti(kim) { // «Anladım»: istek kapanır, blok ✅ olur
    const r = al(kim); if (!r) return; r.d = 'bitti'; yaz(r, true);
    isaretKaldir(kim); const I = IS(); if (I && kim.indexOf('vg:') !== 0) { KENDI++; try { if (r.hedef) I.koy({ tur: r.itur || 'tik', sayfa: r.sayfa, hedef: r.hedef, isaret: 'anladi', baslik: r.baslik, rota: r.rota }); } catch (e) { /* yok */ } finally { KENDI--; } }
    rozetPlan();
  }
  function git(r) { if (r.bag) location.href = /^https?:/.test(r.bag) ? r.bag : new URL(r.bag, KOK).href; else yerine(r); }
  function yerine(r) {   // işaretin bırakıldığı noktaya git, paneli orada aç
    const I = IS(); if (r.sayfa === SAYFA && ogeBul(r)) { ogeBul(r).scrollIntoView({ block: 'center' }); ac(r.kim); } else if (r.sayfa === SAYFA && r.rota === location.hash) ac(r.kim);
    else if (I && I.git) I.git({ kim: r.kim, tur: r.itur || 'tik', sayfa: r.sayfa, hedef: r.hedef, rota: r.rota, isaret: 'robot' });
  }
  /* eski sürüm girdileri: boş gidenler taslağa döner, dolular «gönderildi» sayılır */
  (function goc() { const V = hepsi(); let n = 0; Object.values(V.k).forEach((r) => { if (!r || r.sil || r.onay != null) return; n++; if (r.gon && dolu(r)) r.onay = r.guncel; else { r.onay = 0; r.gon = 0; r.d = 'taslak'; r.y = r.bag = ''; } }); if (n) { try { localStorage.setItem(DEPO, JSON.stringify(V)); } catch (e) { /* yok */ } } })();
  function ac(kim, capa) { // var olan istek: yanıt geldiyse yanıt, gittiyse gönderilen, yoksa taslak
    const r = al(kim); if (!r) return; if (!Array.isArray(r.bl)) r.bl = r.blok ? [{ k: r.yer || r.hedef || kim, ad: kirp(String(r.baslik || 'Kısım').split(' · ')[0], 30), m: r.blok }] : []; if (r.yer == null) r.yer = r.bl[0] ? r.bl[0].k : '';
    const e = ogeBul(r), els = []; if (e && r.bl[0]) els.push([r.bl[0].k, r.bl[0].adim ? d.getElementById('ci-panel') || e : e]);
    formAc(r, { els, capa, e, kip: r.d === 'hazir' || (r.d === 'isleniyor' && r.y) ? 'yanit' : gitmis(r) ? 'gor' : 'yaz' });
  }
  function formAc(r, o) {
    if (P) kapat(); stil(); const k = el('div', 'abr abi-ui'); k.setAttribute('role', 'dialog'); k.setAttribute('aria-label', 'Claude’a bırak'); k.setAttribute('data-abkisim', 'yok'); k.setAttribute('data-abmenu', 'yok');
    P = { r, el: k, kip: o.kip || 'yaz', els: new Map(o.els || []), capa: o.capa || null, e: o.e || null, anh: true }; ADAY = null;
    (d.body || d.documentElement).appendChild(k); tut(); ciz();
    anahtar().then((A) => { if (P && P.el === k && !A) { P.anh = false; ciz(); } });
  }
  function kipe(v) { if (!P) return; P.kip = v; ADAY = null; ciz(); }
  function basKur(simge, ad, alt) { const b = el('div', 'abr-bas'), x = el('div'); b.appendChild(el('i', '', simge)); x.appendChild(el('b', '', ad)); if (alt) x.appendChild(el('small', '', alt)); b.append(x, dug('abr-x', '✕', () => kapat(), P.kip === 'yaz' || P.kip === 'oniz' ? 'Kapat · hiçbir şey gönderilmez' : 'Kapat')); return b; }
  function ciz() {
    const p = P, r = p.r, k = p.el; k.textContent = ''; k.dataset.kip = p.kip; k.style.setProperty('--r', ONEM[r.sd || 2].r); p.blCiz = p.n1 = p.ileri = p.onem = p.dosyalar = null; p.dar = false; delete k.dataset.dar; if (p.kip !== 'oniz') p.gor0 = 0;
    ({ yaz: yazKip, oniz: ozetKip, gor: ozetKip, yanit: yanitKip, not: notKip })[p.kip](k, r, p); cerceve(); yerAl();
  }
  function onemKur(r, sonra) { const on = el('div', 'abr-sec abr-on'); const c = () => { on.textContent = ''; [1, 2, 3].forEach((s) => { const b = dug('', ONEM[s].ad, () => { r.sd = s; degis(); c(); if (sonra) sonra(); }, 'Önem: ' + ONEM[s].ad + ' (Alt + ↑ ↓)'); b.style.setProperty('--o', ONEM[s].r); b.setAttribute('aria-pressed', (r.sd || 2) === s); on.appendChild(b); }); P.el.style.setProperty('--r', ONEM[r.sd || 2].r); }; P.onem = (y) => { r.sd = Math.max(1, Math.min(3, (r.sd || 2) + y)); degis(); c(); if (sonra) sonra(); }; c(); return on; }
  function resimKur(r, sonra) { // 📷 / 🖼 satırı
    const p = P, gk = el('div', 'abr-g'), dosya = el('input'); dosya.type = 'file'; dosya.accept = 'image/*'; dosya.multiple = true; dosya.hidden = true;
    const c = () => {
      gk.textContent = ''; const f = dug('abr-foto', '', () => p.cek(), 'Sayfada görünen yerin görüntüsünü ekle'); f.append(el('i', '', '📷'), el('span', '', 'Görüntü çek')); gk.appendChild(f);
      const g = dug('abr-foto', '', () => dosya.click(), 'Dosyadan ya da kameradan resim ekle'); g.appendChild(el('i', '', '🖼')); gk.append(g, dosya);
      (r.g || []).forEach((x) => { const fg = el('figure'), im = el('img'); im.src = x.k; im.alt = 'Eklenen görüntü'; fg.append(im, dug('', '✕', () => { r.g = r.g.filter((q) => q.id !== x.id); FDB.sil(x.id).catch(() => {}); degis(); c(); if (sonra) sonra(); }, 'Görüntüyü çıkar')); gk.appendChild(fg); });
    };
    const ekle = (uri) => resimEkle(r, uri).then(() => { degis(); c(); if (sonra) sonra(); }, () => bildir('Görüntü eklenemedi'));
    const dosyalar = (L) => Array.from(L || []).filter((f) => /^image\//.test(f.type)).reduce((q, f) => q.then(() => new Promise((ok) => { const o = new FileReader(); o.onload = () => ekle(o.result).then(ok, ok); o.onerror = ok; o.readAsDataURL(f); })), Promise.resolve());
    dosya.addEventListener('change', () => { dosyalar(dosya.files); dosya.value = ''; }); p.dosyalar = dosyalar;
    p.cek = () => { p.el.style.display = 'none'; const kp = p.kip; p.kip = 'cek'; cerceve(); bolgeSec().then((uri) => (uri ? ekle(uri) : null), () => bildir('Görüntü çekilemedi')).then(() => { if (P === p) { p.kip = kp; p.el.style.display = ''; cerceve(); yerAl(); } }); };
    c(); return gk;
  }
  const resimEkle = (r, uri, ek) => kucult(uri, 1700, 0.86).then((b) => kucult(b, 260, 0.6).then((m) => { const id = yeniId(); return FDB.koy(id, b).catch(() => {}).then(() => { r.g = (r.g || []).concat([Object.assign({ id, k: m }, ek)]).slice(-6); }); }));
  function yazKip(k, r, p) {
    k.appendChild(basKur('🤖', 'Claude’a bırak', nerede(r)));
    const bl = el('div', 'abr-bl'); k.appendChild(bl);
    p.blCiz = () => {
      const n = r.bl.length; bl.textContent = ''; bl.appendChild(el('small', '', n > 1 ? 'Seçtiğin ' + n + ' kısım' : n ? 'Seçtiğin kısım' : 'Kısım seçili değil · istek bütün sayfa için'));
      r.bl.forEach((b, i) => { const c = el('span', 'abr-b'); c.append(el('i', '', String(i + 1)), el('span', '', b.ad + (b.m ? ' · ' + kirp(b.m.replace(/\s+/g, ' '), 40) : ''))); if (!r.vg) c.appendChild(dug('', '✕', () => { r.bl.splice(i, 1); degis(); p.blCiz(); cerceve(); }, 'Bu kısmı çıkar')); bl.appendChild(c); });
      if (!r.vg) {   // «+ Kısım ekle»: form ince şeride küçülür, sayfa görünür kalır
        const kucuk = innerWidth <= 560; bl.appendChild(dug('abr-ekle', p.dar ? 'Tamam' : '+ Kısım ekle', () => { p.dar = !p.dar; if (p.dar) { k.dataset.dar = '1'; if (d.activeElement && k.contains(d.activeElement)) d.activeElement.blur(); } else delete k.dataset.dar; p.blCiz(); yerAl(); cerceve(); }, p.dar ? 'Forma dön' : 'Formu küçült; sayfada dokunarak kısım ekle ya da çıkar'));
        if (p.dar || !kucuk) bl.appendChild(el('em', '', 'Sayfada dokun: ekle / çıkar'));
      }
    };
    p.blCiz();
    const tur = el('div', 'abr-sec'), l1 = el('label'), l2 = el('label'), n1 = el('textarea'), n2 = el('textarea'), cip = el('div', 'abr-c'), k1 = el('div'), k2 = el('div');
    n1.id = 'abr-1'; n2.id = 'abr-2'; l1.htmlFor = 'abr-1'; l2.htmlFor = 'abr-2'; n1.rows = n2.rows = 2; n1.value = r.neden || ''; n2.value = r.nasil || ''; p.n1 = n1;
    const c = () => {
      const T = TUR[r.tur] || TUR.anla; tur.textContent = ''; Object.keys(TUR).forEach((t) => { const b = dug('', TUR[t].ad, () => { r.tur = t; degis(); c(); }); b.setAttribute('aria-pressed', r.tur === t); tur.appendChild(b); });
      l1.textContent = T.b1; l2.textContent = T.b2; n1.placeholder = T.i1; n2.placeholder = T.i2; cip.textContent = '';
      T.c.forEach((x) => { const v = n2.value.toLocaleLowerCase('tr').indexOf(x.toLocaleLowerCase('tr')) >= 0, b = dug('', x, () => { if (v) n2.value = n2.value.replace(new RegExp('(,\\s*)?' + x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '').replace(/^,\s*/, ''); else n2.value = (n2.value.trim() ? n2.value.trim().replace(/,$/, '') + ', ' : '') + x; r.nasil = n2.value; degis(); c(); }); b.setAttribute('aria-pressed', v); cip.appendChild(b); });
    };
    n1.addEventListener('input', () => { r.neden = kirp(n1.value, 3000); degis(); uy.hidden = true; }); n2.addEventListener('input', () => { r.nasil = kirp(n2.value, 3000); degis(); c(); uy.hidden = true; });
    const uy = el('p', 'abr-uy', 'Henüz bir şey yazmadın. Bir cümle yaz ya da görüntü ekle.'); uy.hidden = true;
    k1.append(l1, n1); k2.append(l2, n2, cip); c(); k.append(tur, onemKur(r), k1, k2, resimKur(r, () => { uy.hidden = true; }), uy);
    const alt = el('div', 'abr-alt'), dr = el('small', '', !p.anh ? 'Site parolası bu cihazda girilmemiş; girince gider.' : r.gon ? durumAd(r) : '');
    p.ileri = () => { if (!dolu(r)) { uy.hidden = false; n1.focus(); return; } kipe('oniz'); sekilCek(); };
    alt.append(dr); if (r.kim && al(r.kim)) alt.appendChild(silDug(r)); alt.appendChild(dug('abr-gon', 'Önizle ›', () => p.ileri(), 'Gitmeden önce ne gideceğini gör (Ctrl + Enter)')); k.appendChild(alt);
    if (!matchMedia('(pointer:coarse)').matches) setTimeout(() => { if (P === p && p.n1 === n1) n1.focus({ preventScroll: true }); }, 40);
  }
  const silDug = (r) => { const sl = dug('abr-sil', 'Sil', () => { if (!sl.classList.contains('abr-e')) { sl.classList.add('abr-e'); sl.textContent = 'Silinsin mi?'; setTimeout(() => { sl.classList.remove('abr-e'); sl.textContent = 'Sil'; }, 3500); return; } const kim = r.kim; birak(P); sil(kim); rozetPlan(); }); return sl; };
  function sekilCek() { // seçilen şekillerin o anki görüntüsü kendiliğinden eklenir (✕ ile çıkarılır)
    const p = P, r = p.r, L = r.bl.filter((b) => b.sekil && !b.cek && p.els.get(b.k) && p.els.get(b.k).isConnected).slice(0, 2); if (!L.length || (r.g || []).length > 3) return;
    p.cekiyor = true; ciz();
    L.reduce((q, b) => q.then(() => { b.cek = 1; const e = p.els.get(b.k), s = e.getBoundingClientRect(), l = Math.max(0, s.left), u = Math.max(0, s.top); const kutu = { left: l, top: u, width: Math.min(innerWidth, s.right) - l, height: Math.min(innerHeight, s.bottom) - u }; if (kutu.width < 30 || kutu.height < 30) return null; return beyaz().then((B) => { const gz = Array.from(d.querySelectorAll('.abr,.abr-cer,.abr-roz')); gz.forEach((x) => { x.style.visibility = 'hidden'; }); return B._yakala(kutu).then((v) => { gz.forEach((x) => { x.style.visibility = ''; }); return v; }, (h) => { gz.forEach((x) => { x.style.visibility = ''; }); throw h; }); }).then((uri) => resimEkle(r, uri, { oto: 1 })).then(degis, () => {}); }), Promise.resolve()).then(() => { p.cekiyor = false; if (P === p && p.kip === 'oniz') ciz(); });
  }
  function ozetKip(k, r, p) { // «Bunlar gidecek» / «Gönderdiğin»
    const T = TUR[r.tur] || TUR.anla, G = p.kip === 'gor', o = el('div', 'abr-oz2'), sat = (ad, y) => { const s = el('div'); s.append(el('small', '', ad), typeof y === 'string' ? el('p', '', y) : y); o.appendChild(s); };
    k.appendChild(basKur('🤖', G ? 'Gönderdiğin istek' : 'Bunlar gidecek', nerede(r)));
    if (r.bl.length) { const L = el('ol'); r.bl.forEach((b, i) => { const l = el('li'), s = el('span'); s.append(el('b', '', b.ad), d.createTextNode(b.m ? ' · ' + kirp(b.m.replace(/\s+/g, ' '), 170) : '')); l.append(el('i', '', String(i + 1)), s); L.appendChild(l); }); sat(r.bl.length > 1 ? 'Seçtiğin ' + r.bl.length + ' kısım' : 'Seçtiğin kısım', L); } else sat('Yer', 'Bu sayfanın geneli');
    sat(T.ad + ' · ' + ONEM[r.sd || 2].ad, r.neden || 'Yazı yok'); if (r.nasil) sat('Nasıl olsun', r.nasil);
    if ((r.g || []).length || p.cekiyor) { const f = el('div', 'abr-resim'); (r.g || []).forEach((x) => { const im = el('img'); im.src = x.k; im.alt = 'Eklenen görüntü'; f.appendChild(im); }); if (p.cekiyor) f.appendChild(el('p', '', 'Şeklin görüntüsü ekleniyor…')); sat('Görüntü', f); }
    k.appendChild(o); const alt = el('div', 'abr-alt');
    if (G) { alt.append(el('small', '', DURUM[r.d] || ''), silDug(r), dug('abr-iki', 'Düzelt', () => kipe('yaz'))); }
    else { const g = dug('abr-gon', 'Gönder', () => yolla(), 'Gönder (Ctrl + Enter)'); const kap = (v) => { g.disabled = v; g.style.opacity = v ? '.5' : ''; }; if (!p.gor0) p.gor0 = Date.now(); const kal = 550 - (Date.now() - p.gor0); kap(p.cekiyor || kal > 0); if (kal > 0 && !p.cekiyor) setTimeout(() => { if (P === p && p.kip === 'oniz') kap(false); }, kal);   // çift tıkla özet görülmeden gitmesin
      p.ileri = () => { if (!g.disabled) yolla(); }; alt.append(dug('abr-iki', '‹ Düzelt', () => kipe('yaz')), el('small', '', p.anh ? 'Henüz gitmedi' : 'Parola girilince gidecek'), g); }
    k.appendChild(alt);
  }
  function yanitKip(k, r) {
    k.appendChild(basKur('🤖', r.d === 'hazir' ? 'Yanıt hazır' : 'İlk açıklama', nerede(r)));
    const q = el('div', 'abr-yan'); q.appendChild(el('p', '', r.y || 'Yanıt hazır.')); if (r.d !== 'hazir') q.appendChild(el('small', '', 'Görsel ve sesli anlatımı hazırlanıyor.')); const dv = el('div');
    if (r.bag) dv.appendChild(dug('abr-git', 'Göster ›', () => { birak(P); git(r); }));
    dv.appendChild(dug('', '✅ Anladım', () => { birak(P); bitti(r.kim); })); dv.appendChild(dug('', 'İsteğim', () => kipe('gor'), 'Gönderdiğini göster')); dv.appendChild(dug('', 'Hâlâ anlamadım', () => { r.tekrar = (r.tekrar || 0) + 1; r.y = ''; r.d = 'taslak'; degis(); kipe('yaz'); }));
    q.appendChild(dv); k.appendChild(q);
  }
  /* öteki işaretlerde (👀 📖 ✅ ❓ …) basılı tut: şiddet, not, görüntü, başka işaretler → AbIsaret girdisinin içinde durur */
  function not(G, capa) {
    const I = IS(); G = (Array.isArray(G) ? G : [G]).filter((x) => x && x.kim); if (!I || !I.ek || !G.length) return; const g = G[0], r = { kim: g.kim, neden: g.yazi || '', sd: g.sd || 2, g: (g.g || []).slice(), bl: [], baslik: g.baslik || '', sb: g.sb || '', isaret: g.isaret, G };
    formAc(r, { kip: 'not', capa }); P.kaydet = () => { clearTimeout(degZ); KENDI++; try { G.forEach((x) => I.ek(x.kim, { yazi: r.neden, sd: r.sd, g: r.g })); } finally { KENDI--; } };
  }
  function notKip(k, r, p) {
    const I = IS(), t = I.al(r.isaret) || {}, ism = el('div', 'abr-ism'), n1 = el('textarea'); k.appendChild(basKur(t.emoji || '•', t.ad || 'İşaret', r.baslik)); k.style.setProperty('--r', t.renk || '#0a84ff');
    const c = () => { ism.textContent = ''; I.liste().forEach((x) => { const v = r.G.every((g) => I.bul({ tur: g.tur, hedef: g.hedef, sayfa: g.sayfa }).some((o) => o.isaret === x.id)), b = dug('', x.emoji, () => { if (x.id === r.isaret) return; if (x.id === 'robot') { const h = r.G[0]; kapat(); I.koy({ tur: h.tur, hedef: h.hedef, sayfa: h.sayfa, isaret: 'robot', baslik: h.baslik, rota: h.rota }); return; } KENDI++; try { r.G.forEach((g) => { const o = I.bul({ tur: g.tur, hedef: g.hedef, sayfa: g.sayfa }).find((q) => q.isaret === x.id); if (v) { if (o) I.kaldir(o.kim); } else if (!o) I.koy({ tur: g.tur, hedef: g.hedef, sayfa: g.sayfa, isaret: x.id, baslik: g.baslik, rota: g.rota }); }); } finally { KENDI--; } c(); }, x.ad); b.style.setProperty('--o', x.renk); b.setAttribute('aria-pressed', v || x.id === r.isaret); ism.appendChild(b); }); };
    c(); n1.rows = 3; n1.value = r.neden; n1.placeholder = 'Kısa not (istersen)'; n1.setAttribute('aria-label', 'Not'); n1.addEventListener('input', () => { r.neden = kirp(n1.value, 2000); }); p.n1 = n1; p.ileri = () => kapat();
    const kd = el('div'); kd.appendChild(n1); k.append(ism, onemKur(r), kd, resimKur(r)); k.style.setProperty('--r', t.renk || '#0a84ff');
    const alt = el('div', 'abr-alt'); alt.append(el('small', '', r.G.length > 1 ? r.G.length + ' kısım' : ''), dug('abr-sil', 'İşareti kaldır', () => { const L = r.G.map((g) => g.kim); birak(P); I.kaldir(L); }), dug('abr-gon', 'Tamam', () => kapat(), 'Kaydet (Ctrl + Enter)')); k.appendChild(alt);
    if (!matchMedia('(pointer:coarse)').matches) setTimeout(() => { if (P === p) n1.focus({ preventScroll: true }); }, 40);
  }
  function yerAl() { // seçilen ilk kısmın yanında açılır, sonra yerinde durur
    const p = P; if (!p) return; const k = p.el; if (innerWidth <= 560) { k.style.left = k.style.top = ''; return; }
    const w = k.offsetWidth, h = k.offsetHeight;
    if (!p.cp || p.cpw !== innerWidth) { const e = p.els.values().next().value || p.e, q = e && e.isConnected && e.getBoundingClientRect(), c = p.capa; p.cpw = innerWidth; p.cp = q && q.width ? { left: q.left, right: q.right, top: q.top } : c && typeof c.x === 'number' ? { left: c.x, right: c.x, top: c.y } : c && c.getBoundingClientRect ? c.getBoundingClientRect() : { left: innerWidth, right: innerWidth, top: 80 }; }
    const c = p.cp; let x = c.right + 14; if (x + w > innerWidth - 8) x = c.left - w - 14; if (x < 8) x = innerWidth - w - 12;
    k.style.left = Math.round(x) + 'px'; k.style.top = Math.round(Math.max(8, Math.min(innerHeight - h - 8, c.top - 8))) + 'px';
  }
  const UZAK = '.abr,.abr-cek,.abr-bil,.abr-roz,.abis-sec,.ci-alt,.ci-ust,#ci-centik,.ci-sinir,.ci-dz,.ci-karo,.ab-kume,[data-abr-gec]';
  function tut() { // form açıkken: sayfada dokunma = kısım ekle / çıkar; sürükleme ve kaydırma sayfanın kendisine kalır
    const p = P, k = p.el; let b = null; const uzak = (t) => !t || t.nodeType !== 1 || !!t.closest(UZAK);
    p.bas = (ev) => { b = uzak(ev.target) ? null : { x: ev.clientX, y: ev.clientY }; if (b && p.kip !== 'yaz' && p.kip !== 'oniz') { kapat(); b = null; } };
    p.tik = (ev) => { if (P !== p || uzak(ev.target) || (p.kip !== 'yaz' && p.kip !== 'oniz')) return; if (!ev.isTrusted) return; ev.preventDefault(); ev.stopImmediatePropagation(); if (p.kip !== 'yaz' || p.r.vg || !b || Math.hypot(ev.clientX - b.x, ev.clientY - b.y) > 8) return; blokKoy(blokAl(ev.target)); };
    W.addEventListener('pointerdown', p.bas, true); W.addEventListener('click', p.tik, true);
    p.tus = (ev) => {
      if (d.querySelector('.abr-cek')) return;
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); if (p.kip === 'oniz') kipe('yaz'); else kapat(); return; }
      if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey) && p.ileri) { ev.preventDefault(); ev.stopImmediatePropagation(); p.ileri(); return; }
      if ((ev.key === 'ArrowUp' || ev.key === 'ArrowDown') && p.onem && (p.kip === 'yaz' || p.kip === 'not') && (ev.altKey || !k.contains(d.activeElement) || d.activeElement.tagName !== 'TEXTAREA')) { ev.preventDefault(); ev.stopImmediatePropagation(); p.onem(ev.key === 'ArrowUp' ? 1 : -1); return; }
      if (k.contains(ev.target)) ev.stopPropagation(); // sayfa kısayolları formda çalışmasın
    };
    d.addEventListener('keydown', p.tus, true);
    p.yap = (ev) => { const F = ev.clipboardData && ev.clipboardData.files; if (F && F.length && p.dosyalar && (p.kip === 'yaz' || p.kip === 'not')) { ev.preventDefault(); p.dosyalar(F); } }; d.addEventListener('paste', p.yap, true);
    p.saat = setInterval(cerceve, 260); new ResizeObserver(() => { if (P === p && k.offsetHeight) yerAl(); }).observe(k);
    if (W.visualViewport) { p.vv = () => { k.style.setProperty('--abr-vh', visualViewport.height + 'px'); if (innerWidth <= 560) k.style.setProperty('margin-bottom', Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px'); }; visualViewport.addEventListener('resize', p.vv); p.vv(); }
  }
  let adZ = 0; d.addEventListener('pointermove', (ev) => { if (!P || P.kip !== 'yaz' || ev.pointerType !== 'mouse' || P.r.vg || adZ) return; const t = ev.target; adZ = requestAnimationFrame(() => { adZ = 0; if (!P || P.kip !== 'yaz') return; const x = t && t.nodeType === 1 && !t.closest(UZAK) ? blokAl(t) : null; const e = x && !P.r.bl.some((b) => b.k === x.b.k) ? x.el : null; if (e !== ADAY) { ADAY = e; cerceve(); } }); }, { capture: true, passive: true });
  addEventListener('scroll', () => { if (P) cerceve(); }, { capture: true, passive: true });
  addEventListener('pagehide', () => { if (P) kapat(); });

  /* ---------- sayfadan görüntü: sürükle = çerçeve, dokun = o kısım ---------- */
  function kucult(uri, en, kal) {
    return new Promise((ok, no) => { const im = new Image(); im.onload = () => { const s = Math.min(1, en / Math.max(im.width, im.height)), c = d.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); try { ok(c.toDataURL('image/jpeg', kal)); } catch (e) { no(e); } }; im.onerror = no; im.src = uri; });
  }
  let BYZ = null;
  const beyaz = () => (W.AbBeyaz ? Promise.resolve(W.AbBeyaz) : (BYZ = BYZ || new Promise((ok, no) => { const s = el('script'); s.src = KOK + 'ortak/beyaz.js?v=r1'; s.async = true; s.onload = () => (W.AbBeyaz ? ok(W.AbBeyaz) : no(new Error('yok'))); s.onerror = () => { BYZ = null; no(new Error('ag')); }; d.head.appendChild(s); })));
  function bolgeSec() {
    beyaz().catch(() => {});
    return new Promise((ok, no) => {
      const o = el('div', 'abr-cek abi-ui'), ku = el('div'), p = el('p'); ku.hidden = true; o.setAttribute('data-abkisim', 'yok'); o.setAttribute('data-abmenu', 'yok');
      p.append(el('span', '', 'Sürükle ya da bir kısma dokun'), dug('', 'Tüm ekran', (e) => { e.stopPropagation(); al2({ left: 0, top: 0, width: innerWidth, height: innerHeight }); }), dug('', 'Vazgeç', (e) => { e.stopPropagation(); bit(null); })); o.append(ku, p); (d.body || d.documentElement).appendChild(o);
      let b = null, r = null, bitmis = false;
      const bit = (v, h) => { if (bitmis) return; bitmis = true; o.remove(); d.removeEventListener('keydown', tus, true); if (h) no(h); else ok(v); };
      const tus = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); bit(null); } };
      const ciz = (q) => { ku.hidden = !q; if (q) Object.assign(ku.style, { left: q.left + 'px', top: q.top + 'px', width: q.width + 'px', height: q.height + 'px' }); };
      const kisim = (x, y) => { o.style.pointerEvents = 'none'; const t = d.elementFromPoint(x, y); o.style.pointerEvents = ''; let e = null; try { const k = W.AbKisim && W.AbKisim.bak(t); e = k && k.el; } catch (z) { e = null; } e = e || (t && t.closest && t.closest('figure,svg,canvas,table,section,article,li,p,div')); const q = e && e !== d.body && e !== d.documentElement ? e.getBoundingClientRect() : { left: 0, top: 0, right: innerWidth, bottom: innerHeight }; const l = Math.max(0, q.left - 4), u = Math.max(0, q.top - 4); return { left: l, top: u, width: Math.min(innerWidth, q.right + 4) - l, height: Math.min(innerHeight, q.bottom + 4) - u }; };
      const al2 = (q) => { if (q.width < 6 || q.height < 6) { bit(null); return; } o.style.display = 'none'; YER.forEach((x) => { x.hidden = true; }); beyaz().then((B) => B._yakala(q)).then((u) => bit(u), (h) => bit(null, h)).then(rozetPlan, rozetPlan); };
      o.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; e.preventDefault(); b = { x: e.clientX, y: e.clientY }; r = null; try { o.setPointerCapture(e.pointerId); } catch (z) { /* yok */ } });
      o.addEventListener('pointermove', (e) => { if (!b) { if (e.pointerType === 'mouse' && !e.target.closest('button')) ciz(kisim(e.clientX, e.clientY)); return; } if (Math.hypot(e.clientX - b.x, e.clientY - b.y) < 8 && !r) return; r = { left: Math.min(b.x, e.clientX), top: Math.min(b.y, e.clientY), width: Math.abs(e.clientX - b.x), height: Math.abs(e.clientY - b.y) }; ciz(r); });
      o.addEventListener('pointerup', (e) => { if (!b) return; const q = r || kisim(b.x, b.y); b = null; al2(q); });
      o.addEventListener('pointercancel', () => { b = null; r = null; ciz(null); });
      d.addEventListener('keydown', tus, true);
    });
  }

  /* ---------- işaret konunca / kalkınca ---------- */
  let KENDI = 0, FARE = null;
  const bosIstek = (e) => Object.assign({ id: yeniId(), kim: '', z: Date.now(), guncel: Date.now(), sd: 2, tur: 'anla', neden: '', nasil: '', d: 'taslak', itur: 'not', sayfa: SAYFA, hedef: '', rota: location.hash.indexOf('#/') === 0 ? location.hash : '', baslik: '', alinti: '', ic: '', g: [], bl: [], yer: null }, baglam(e));
  function kur(g, L, capa) { // işaret seçicisinden konan 🤖 (g: AbIsaret girdisi, L: seçili kısımlar)
    if (!al(g.kim) && SIL.has(g.kim)) { geriAl(g.kim); return al(g.kim); }   // «geri al» ile dönen işaret
    if (al(g.kim)) { ac(g.kim, capa); return al(g.kim); }
    L = L.filter(Boolean); const r = Object.assign(bosIstek(L[0] && L[0].el), { kim: g.kim, itur: g.tur, sayfa: g.sayfa, hedef: g.hedef, baslik: g.baslik || '', alinti: g.alinti || '', ic: g.ic || '' }); if (g.rota) r.rota = g.rota;
    r.bl = L.map((x) => x.b); r.yer = r.bl[0] ? r.bl[0].k : ''; formAc(r, { els: L.map((x) => [x.b.k, x.el]), capa, e: L[0] && L[0].el }); degis(); return r;
  }
  const tekBlok = (g) => (String(g.hedef).indexOf('i:') === 0 && adimBlok()) || blokAl(ogeBul({ sayfa: g.sayfa, rota: g.rota, hedef: g.hedef }));
  const tekKur = (g) => kur(g, [tekBlok(g)]);   // bu dosya yüklenmeden önce konmuş 🤖 (isaret.js yükleyicisi)
  let TOP = null;
  d.addEventListener('abisaret:degisti', (ev) => {
    const D = ev.detail || {}, L = (Array.isArray(D.girdi) ? D.girdi : [D.girdi]).filter((g) => g && g.isaret === 'robot'); if (!L.length || KENDI) return;
    if (D.eylem === 'kaldir') { L.forEach((g) => { if (al(g.kim)) sil(g.kim); }); if (P && L.some((g) => g.kim === P.r.kim)) birak(P); rozetPlan(); return; }
    if (D.eylem !== 'koy') return;
    if (!TOP) { let S = []; try { S = (W.AbKisim && W.AbKisim.secili && W.AbKisim.secili()) || []; } catch (x) { S = []; } TOP = { G: [], S, z: 0 }; }
    TOP.G.push.apply(TOP.G, L); clearTimeout(TOP.z); TOP.z = setTimeout(() => { // birden çok kısım seçiliyken: tek istek, tek işaret
      const X = TOP; TOP = null; const B = (X.S.length ? X.S : X.G.map((g) => ogeBul({ sayfa: g.sayfa, rota: g.rota, hedef: g.hedef }))).filter(Boolean).map(blokAl).filter(Boolean), g = X.G[0];
      const i = B.findIndex((x) => String(g.hedef).slice(-x.b.k.length) === x.b.k); if (i > 0) B.unshift(B.splice(i, 1)[0]);
      if (!B.length && String(g.hedef).indexOf('i:') === 0) B.push(adimBlok());
      X.G.slice(1).forEach((q) => isaretKaldir(q.kim)); kur(g, B);
    }, 100);
  });
  /* seçili yazıya (vurgu / not) konan 🤖: işaret ortak/vurgu.js deposunda, ayrıntısı burada «vg:<id>» */
  const VG = () => { const V = W.__abVurgu; try { return V && V.liste ? V.liste() : []; } catch (e) { return []; } };
  let vgZ = 0;
  function vurguBak() {
    const K = hepsi().k, L = VG(), yeniler = L.filter((o) => o && o.s === SAYFA && Array.isArray(o.e) && o.e.indexOf('robot') >= 0 && !(K['vg:' + o.id] && !K['vg:' + o.id].sil));
    Object.keys(K).forEach((k) => { if (k.indexOf('vg:') === 0 && !K[k].sil && K[k].sayfa === SAYFA && K[k].d !== 'bitti') { const o = L.find((x) => x.id === k.slice(3)); if (L.length && (!o || (o.e || []).indexOf('robot') < 0)) sil(k); } });
    if (!yeniler.length || P) return; const o = yeniler[0], q = o.q || [], m = kirp(q[1] || o.m || '', 400);
    let e = null; try { const g = getSelection(); e = g && g.anchorNode ? (g.anchorNode.nodeType === 1 ? g.anchorNode : g.anchorNode.parentElement) : null; } catch (x) { e = null; }
    const r = kur({ kim: 'vg:' + o.id, tur: 'vurgu', sayfa: o.s, hedef: o.id, baslik: kirp(m, 80), alinti: [kirp(q[0] || '', 200), m, kirp(q[2] || '', 200)].join(' ‹› ') }, [], FARE); if (r && P && P.r === r) { r.vg = 1; r.bl = [{ k: 'vg:' + o.id, ad: 'Seçili yazı', m }]; r.yer = r.bl[0].k; Object.assign(r, { yol: baglam(e).yol }); degis(); ciz(); }
  }
  d.addEventListener('abvurgu', () => { clearTimeout(vgZ); vgZ = setTimeout(vurguBak, 120); });
  /* işaretlenen ŞEKLİN görüntüsü: Notlarım › İfadelerim'de şekil şekil olarak dursun (yazı bloklarının kopyası zaten var) */
  const RESB = new Set();
  function sekilResmi(g) {
    if (!g || g.tur !== 'tik' || g.isaret === 'robot' || (g.g || []).length || RESB.has(g.kim) || String(g.hedef).indexOf('ks:') !== 0) return; RESB.add(g.kim);
    const son = () => { const I = IS(); return I && I.ek ? I.bul({ tur: g.tur, hedef: g.hedef, sayfa: g.sayfa }).find((o) => o.kim === g.kim) : null; };
    setTimeout(() => (W.requestIdleCallback || setTimeout)(() => {
      RESB.delete(g.kim); const o = son(), e = o && !(o.g || []).length && ogeBul(o), B = e && blokAl(e); if (!B || !B.b.sekil || P) return;
      const q = e.getBoundingClientRect(), l = Math.max(0, q.left), u = Math.max(0, q.top), k = { left: l, top: u, width: Math.min(innerWidth, q.right) - l, height: Math.min(innerHeight, q.bottom) - u }; if (k.width < 60 || k.height < 40) return;
      beyaz().then((Z2) => Z2._yakala(k)).then((x) => kucult(x, 1400, 0.84)).then((b) => kucult(b, 300, 0.62).then((m) => { const id = yeniId(); return FDB.koy(id, b).catch(() => {}).then(() => { const s = son(); if (s && !(s.g || []).length) IS().ek(s.kim, { g: [{ id, k: m }] }); }); })).catch(() => {});
    }, { timeout: 2500 }), 1100);
  }
  d.addEventListener('abisaret:degisti', (ev) => { const D = ev.detail || {}; if (D.eylem === 'koy' && !KENDI) (Array.isArray(D.girdi) ? D.girdi : [D.girdi]).forEach(sekilResmi); });
  /* bir kısma, noktaya ya da o anki adıma doğrudan bırak */
  function yeni(o) {
    o = o || {}; if (!IS()) return; if (P) { if (o.el) blokKoy(blokAl(o.el)); return; }   // form açıkken Shift + R: altındaki kısmı da ekle
    const x = o.hedef === 'adim' ? adimBlok() : o.el ? blokAl(o.el) || adimBlok() : adimBlok(), var_ = x && Object.values(hepsi().k).find((r) => r && !r.sil && r.d !== 'bitti' && r.sayfa === SAYFA && (r.yer === x.b.k || r.hedef === x.b.k) && (!r.rota || r.rota === location.hash));
    if (var_) { ac(var_.kim); return; }
    const r = bosIstek(x && x.el), A = W.CIK_ADIM && W.CIK_ADIM(); r.baslik = o.baslik || (A && A.baslik) || kirp(d.title, 80); r.alinti = o.alinti || ''; if (x) r.bl = [x.b];
    formAc(r, { els: x ? [[x.b.k, x.el]] : [], capa: typeof o.x === 'number' && !(x && x.b.adim) ? { x: o.x, y: o.y } : null, e: x && x.el }); degis();
  }
  /* İfadelerim satırına ek: yazılanlar, görüntüler, durum */
  function ozet(kim) {
    const r = al(kim); if (!r) return null; stil(); const k = el('div', 'abr-oz');
    k.appendChild(el('small', '', (TUR[r.tur] || TUR.anla).ad + ' · ' + ONEM[r.sd || 2].ad + ' · ' + (DURUM[r.d] || 'Kapandı')));
    if (r.neden) k.appendChild(el('p', '', r.neden)); if (r.nasil) k.appendChild(el('p', '', '→ ' + r.nasil)); if (r.y) k.appendChild(el('p', '', '🤖 ' + r.y));
    if (r.g && r.g.length) { const f = el('div'); r.g.forEach((x) => { const im = el('img'); im.src = x.k; im.alt = 'Eklenen görüntü'; f.appendChild(im); }); k.appendChild(f); }
    return k;
  }

  /* ---------- tek dokunuş: izle adımlarının üst çubuğunda 🤖 · Shift + R = farenin altındaki kısım ---------- */
  addEventListener('pointermove', (e) => { FARE = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null; }, { capture: true, passive: true });
  d.addEventListener('keydown', (e) => {
    if ((P && P.kip !== 'yaz') || !e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || (e.key !== 'R' && e.key !== 'r') || e.defaultPrevented) return;
    const t = e.target; if (t && t.nodeType === 1 && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault(); e.stopImmediatePropagation(); const h = FARE && d.elementFromPoint(FARE.x, FARE.y); yeni(FARE ? { el: h, x: FARE.x, y: FARE.y } : {});
  }, true);
  function ustDugme() {
    const u = d.getElementById('ci-daha-b'); if (!u || d.getElementById('abr-ust') || W.CIK_ADIM) return;   // yeni motorda 🤖 adım başlığının yanında
    const b = dug(u.className, '🤖', (e) => { e.stopPropagation(); yeni({ hedef: 'adim', baslik: (baglam(null).adim || d.title) }); }, 'Bu adımı anlamadım: Claude’a bırak (Shift + R: farenin altındaki kısım)'); b.id = 'abr-ust'; b.style.fontSize = '19px'; b.setAttribute('data-abkisim', 'yok');
    u.parentNode.insertBefore(b, u);
  }

  stil(); ustDugme(); setTimeout(ustDugme, 1500); setTimeout(ustDugme, 5000); rozetPlan();
  addEventListener('hashchange', () => { if (P) kapat(); setTimeout(rozetPlan, 60); setTimeout(rozetPlan, 500); });
  addEventListener('storage', (e) => { if (e.key === DEPO) rozetPlan(); });
  addEventListener('online', () => simdi()); d.addEventListener('visibilitychange', () => { if (!d.hidden) durumCek(); });
  setInterval(() => { durumCek(); }, 120000); setTimeout(simdi, 1200);
  W.AbRobot = { surum: 3, yeni, ac, al, ozet, simdi, kapat, not, resim: (id) => (id ? FDB.al(id) : Promise.resolve(null)), liste: () => Object.values(hepsi().k).filter((r) => r && !r.sil), _anahtar: anahtar, _kur: tekKur };
  try { d.dispatchEvent(new CustomEvent('abrobot:hazir')); } catch (e) { /* yok */ }
})();
