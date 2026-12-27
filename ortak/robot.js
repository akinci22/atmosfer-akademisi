/* ortak/robot.js — AbRobot: 🤖 işareti (27 Ara 2026). «Anlamadım» ya da «arayüz değişsin»: iki kutu + önem + sayfadan çekilen görüntüler.
   isaret.js ilk gerekince yükler. İşaret (🤖) AbIsaret'te durur; ayrıntısı burada: «ab:robot» = { v: 1, k: { <kim>: girdi } } (bütün cihazlara eşitlenir).
   Gönderim: AbIsaret'ten bağımsız, uçtan uca şifreli (anahtar = site parolasından türeyen cihaz anahtarı «ak-defter-anahtar») → Worker /robot kuyruğu.
   Bilgisayardaki yoklayıcı (otomasyon/robot_yokla.py) alır; yanıt durumu /robot/durum'dan buraya döner → işaretin üstünde «yanıt hazır».
   Tam boy görüntüler yalnız IndexedDB «ab-robot»ta bekler, gidince silinir; girdide küçük önizleme kalır.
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
  const DURUM = { bekliyor: 'Gönderilecek', gitti: 'Gönderildi', alindi: 'Alındı, sırada', isleniyor: 'Hazırlanıyor', hazir: 'Yanıt hazır' };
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
      const L = Object.values(hepsi().k).filter((r) => r && r.id && (r.guncel || 0) > (r.gon || 0) && (!r.sil || r.gon) && r.kim !== (P && P.kim));
      if (!L.length) return 0;
      if (!(await anahtar())) return -1;
      let n = 0;
      for (const r of L) {
        const g = []; if (!r.sil) for (const x of r.g || []) { const u = await FDB.al(x.id).catch(() => null); g.push({ id: x.id, uri: u || x.k, tam: !!u }); }
        const y = Object.assign({}, r, { g }); delete y.gon; delete y.d; delete y.y; delete y.bag;
        const s = await kilitle(y); s.id = r.id; s.g = r.guncel;
        await ag('', { method: 'POST', govde: JSON.stringify(s) });
        const son = hepsi().k[r.kim]; if (son) { son.gon = r.guncel; if (son.d === 'bekliyor') son.d = 'gitti'; yaz(son, true); }
        n++;
      }
      return n;
    })();
    calisan.then((n) => { calisan = null; if (n > 0) { rozetPlan(); if (P) altYaz(); } }, () => { calisan = null; });
    return calisan;
  }
  let sonDurum = 0;
  function durumCek(zorla) {
    const acikVar = Object.values(hepsi().k).some((r) => r && !r.sil && r.d !== 'bitti' && r.d !== 'hazir');
    if (!acikVar || d.hidden || (!zorla && Date.now() - sonDurum < 90000)) return Promise.resolve();
    sonDurum = Date.now();
    return ag('/durum').then((x) => (x && x.iv ? cozum(x) : null)).then((D) => {
      if (!D) return; let yeni = 0;
      Object.values(hepsi().k).forEach((r) => {
        const s = r && !r.sil && D[r.id]; if (!s || r.d === 'bitti' || (s.g || 0) < (r.guncel || 0) || (r.d === s.d && (r.y || '') === (s.y || ''))) return;
        if (s.d === 'hazir' || (s.y && !r.y)) yeni++;
        r.d = s.d; if (s.y) r.y = s.y; if (s.bag) r.bag = s.bag; yaz(r, true);
      });
      rozetPlan(); if (P) altYaz();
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
.abr-yan{border-radius:14px;background:#eafaf0;padding:11px 13px;display:grid;gap:9px;white-space:pre-wrap}.abr-yan p{margin:0}
.abr-yan div{display:flex;flex-wrap:wrap;gap:6px}.abr-yan button{padding:9px 14px;border-radius:10px;background:#fff;box-shadow:0 0 0 .5px rgba(15,23,42,.2)}.abr-yan .abr-git{background:#1f9d55;color:#fff;font-weight:600}
.abr.abr-yalin>:not(.abr-bas):not(.abr-yan){display:none}
.abr-yan small{color:#4b5563;font-size:13.5px}
.abr-roz{position:fixed;z-index:${Z - 400};box-sizing:border-box;width:30px;height:30px;border-radius:15px;border:2.5px solid var(--r,#f59e0b);background:#fff;display:grid;place-items:center;font:400 15px/1 ${EM};cursor:pointer;padding:0;margin:0;box-shadow:0 2px 8px rgba(15,23,42,.22);-webkit-tap-highlight-color:transparent}
.abr-roz::before{content:'';position:absolute;inset:-9px;border-radius:50%}
.abr-roz[data-d=hazir]::after{content:'✓';position:absolute;right:-6px;top:-6px;width:16px;height:16px;border-radius:8px;background:#1f9d55;color:#fff;font:700 11px/16px system-ui;text-align:center}
.abr-roz[data-d=isleniyor]::after{content:'';position:absolute;right:-4px;top:-4px;width:11px;height:11px;border-radius:6px;background:#0a84ff;box-shadow:0 0 0 2px #fff}
.abr-cek{inset:0;cursor:crosshair;touch-action:none;background:rgba(15,23,42,.18);user-select:none;-webkit-user-select:none}
.abr-cek>div{position:absolute;border:2px solid #0a84ff;background:rgba(10,132,255,.12);border-radius:4px;pointer-events:none}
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
    (d.body || d.documentElement).appendChild(b); bilZ = setTimeout(() => b.remove(), ad ? 9000 : 3200);
  }

  /* ---------- işaretin sayfadaki yeri ---------- */
  function ogeBul(r) {
    if (r.sayfa !== SAYFA || (r.rota && location.hash.indexOf('#/') === 0 && r.rota !== location.hash)) return null;
    if (r.oge && r.oge.isConnected) return r.oge;
    const h = String(r.hedef || ''); if (!h) return null;
    for (const e of d.querySelectorAll('[data-abks-e],[data-abks-d]')) { const k = e.__abksKim; if (k && h.slice(-k.length) === k) return e; }
    return null;
  }
  const YER = new Map(); let rozZ = 0, rozBekci = 0;
  function rozetPlan() { if (!rozZ) rozZ = requestAnimationFrame(() => { rozZ = 0; rozetler(); }); }
  function rozetler() {
    const L = Object.values(hepsi().k).filter((r) => r && !r.sil && r.d !== 'bitti' && r.sayfa === SAYFA), var_ = new Set(), sayac = {};
    L.forEach((r) => {
      const e = ogeBul(r); let q = e && e.getBoundingClientRect(), adim = false;
      if (!e && r.rota && r.rota === location.hash) { const u = d.getElementById('ci-ust'); if (u) { const a = u.getBoundingClientRect(); q = { right: innerWidth - 4, top: Math.max(0, a.bottom), width: 60, height: 60, bottom: a.bottom + 60, left: innerWidth - 64 }; adim = true; } }
      if (!q || q.width < 8 || q.height < 8 || q.bottom < 34 || q.top > innerHeight - 6 || q.right < 20 || q.left > innerWidth) return;
      let b = YER.get(r.kim);
      if (!b) { stil(); b = dug('abr-roz abi-ui', '🤖', (ev) => { ev.preventDefault(); ev.stopPropagation(); ac(r.kim); }, 'Claude’a bıraktığın istek'); b.setAttribute('data-abkisim', 'yok'); b.setAttribute('data-abmenu', 'yok'); (d.body || d.documentElement).appendChild(b); YER.set(r.kim, b); }
      const s = r.sd || 2, x = Math.max(4, Math.min(innerWidth - 34, q.right - 34)), y0 = Math.max(4, Math.min(q.bottom - 32, q.top + 4)), an = Math.round(x / 20) + ':' + Math.round(y0 / 20) + (adim ? 'a' : ''); sayac[an] = (sayac[an] || 0) + 1;
      b.style.setProperty('--r', ONEM[s].r); b.dataset.d = r.d || ''; b.title = '🤖 ' + (DURUM[r.d] || '') + (r.neden ? ': ' + kirp(r.neden, 90) : '');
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

  /* ---------- form ---------- */
  let P = null; // { kim, r, e, el, yeni }
  function altYaz() { if (!P || !P.alt) return; const r = al(P.kim) || P.r; P.alt.textContent = !P.anh ? 'Bu cihazda site parolası girilmemiş; girince kendiliğinden gider.' : r.gon && r.gon >= r.guncel ? (DURUM[r.d] || '') : ''; }
  function kapat(gonder) {
    if (!P) return; const p = P; P = null;
    d.removeEventListener('keydown', p.tus, true); d.removeEventListener('pointerdown', p.dis, true); d.removeEventListener('paste', p.yap, true); if (p.vv) visualViewport.removeEventListener('resize', p.vv);
    p.el.remove(); rozetPlan();
    if (gonder !== false) gonderHepsi().then((n) => { if (n > 0) bildir('🤖 Gönderildi'); else if (n < 0) bildir('🤖 Kaydedildi; parola girilince gider'); }, () => bildir('🤖 Kaydedildi; bağlantı gelince gider'));
  }
  function isaretKaldir(kim) {
    KENDI++; try { if (kim.indexOf('vg:') === 0) { const V = W.__abVurgu; if (V && V.isaretVer) V.isaretVer(kim.slice(3), null, 'robot'); } else if (IS()) IS().kaldir(kim); } catch (e) { /* yok */ } finally { KENDI--; }
  }
  function sil(kim) {
    const r = al(kim); if (!r) return; (r.g || []).forEach((x) => FDB.sil(x.id).catch(() => {}));
    r.sil = 1; r.neden = r.nasil = r.blok = r.ic = ''; r.g = []; yaz(r);
    isaretKaldir(kim);
    gonderHepsi().catch(() => {});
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
  function ac(kim, capa) {
    const r = al(kim); if (!r) return; if (P) kapat();
    stil(); const e = ogeBul(r), k = el('div', 'abr abi-ui'); k.setAttribute('role', 'dialog'); k.setAttribute('aria-label', 'Claude’a bırak'); k.setAttribute('data-abkisim', 'yok'); k.setAttribute('data-abmenu', 'yok');
    P = { kim, r, e, el: k, anh: true };
    const yazR = () => { yaz(r); altYaz(); };
    const bas = el('div', 'abr-bas'); bas.appendChild(el('i', '', '🤖')); const bd = el('div'); bd.appendChild(el('b', '', 'Claude’a bırak')); bd.appendChild(el('small', '', [r.baslik, r.adim && r.adim !== r.baslik ? r.adim : '', r.sb].filter(Boolean).join(' · '))); bas.appendChild(bd); bas.appendChild(dug('abr-x', '✕', () => kapat(), 'Kapat (kaydedilir ve gider)')); k.appendChild(bas);
    const yanit = r.d === 'hazir' || (r.d === 'isleniyor' && r.y);
    if (yanit) {
      k.classList.add('abr-yalin'); const y = el('div', 'abr-yan'); y.appendChild(el('p', '', r.y || 'Yanıt hazır.')); if (r.d !== 'hazir') y.appendChild(el('small', '', 'İlk açıklama. Görsel ve sesli anlatımı hazırlanıyor.')); const dv = el('div');
      if (r.bag) dv.appendChild(dug('abr-git', 'Göster ›', () => { kapat(false); git(r); }));
      dv.appendChild(dug('', '✅ Anladım', () => { bitti(kim); kapat(false); })); dv.appendChild(dug('', 'İsteğim', () => { k.classList.toggle('abr-yalin'); yer(); }, 'Yazdığını göster')); dv.appendChild(dug('', 'Hâlâ anlamadım', () => { r.tekrar = (r.tekrar || 0) + 1; r.d = 'bekliyor'; r.y = ''; yazR(); y.remove(); k.classList.remove('abr-yalin'); yer(); n1.focus(); })); y.appendChild(dv); k.appendChild(y);
    }
    const tur = el('div', 'abr-sec'), on = el('div', 'abr-sec abr-on'), l1 = el('label'), l2 = el('label'), n1 = el('textarea'), n2 = el('textarea'), cip = el('div', 'abr-c'), k1 = el('div'), k2 = el('div');
    n1.id = 'abr-1'; n2.id = 'abr-2'; l1.htmlFor = 'abr-1'; l2.htmlFor = 'abr-2'; n1.rows = n2.rows = 2; n1.value = r.neden || ''; n2.value = r.nasil || '';
    const ciz = () => {
      const T = TUR[r.tur] || TUR.anla; k.style.setProperty('--r', ONEM[r.sd || 2].r);
      tur.textContent = ''; Object.keys(TUR).forEach((t) => { const b = dug('', TUR[t].ad, () => { r.tur = t; yazR(); ciz(); }); b.setAttribute('aria-pressed', r.tur === t); tur.appendChild(b); });
      on.textContent = ''; [1, 2, 3].forEach((s) => { const b = dug('', ONEM[s].ad, () => { r.sd = s; yazR(); ciz(); }, 'Önem: ' + ONEM[s].ad + ' (Alt + ↑ ↓)'); b.style.setProperty('--o', ONEM[s].r); b.setAttribute('aria-pressed', (r.sd || 2) === s); on.appendChild(b); });
      l1.textContent = T.b1; l2.textContent = T.b2; n1.placeholder = T.i1; n2.placeholder = T.i2;
      cip.textContent = ''; T.c.forEach((c) => { const v = n2.value.toLocaleLowerCase('tr').indexOf(c.toLocaleLowerCase('tr')) >= 0, b = dug('', c, () => { if (v) n2.value = n2.value.replace(new RegExp('(,\\s*)?' + c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '').replace(/^,\s*/, ''); else n2.value = (n2.value.trim() ? n2.value.trim().replace(/,$/, '') + ', ' : '') + c; r.nasil = n2.value; yazR(); ciz(); }); b.setAttribute('aria-pressed', v); cip.appendChild(b); });
    };
    let yz = 0; const girdi = () => { r.neden = kirp(n1.value, 3000); r.nasil = kirp(n2.value, 3000); clearTimeout(yz); yz = setTimeout(yazR, 250); };
    n1.addEventListener('input', girdi); n2.addEventListener('input', () => { girdi(); ciz(); });
    k1.append(l1, n1); k2.append(l2, n2, cip); k.append(tur, on, k1, k2);
    const gk = el('div', 'abr-g'), dosya = el('input'); dosya.type = 'file'; dosya.accept = 'image/*'; dosya.multiple = true; dosya.hidden = true;
    const gorsel = () => {
      gk.textContent = '';
      const f = dug('abr-foto', '', () => cek(), 'Sayfada görünen yerin görüntüsünü ekle'); f.append(el('i', '', '📷'), el('span', '', 'Görüntü çek')); gk.appendChild(f);
      const g = dug('abr-foto', '', () => dosya.click(), 'Dosyadan ya da kameradan resim ekle'); g.appendChild(el('i', '', '🖼')); gk.appendChild(g); gk.appendChild(dosya);
      (r.g || []).forEach((x) => { const fg = el('figure'), im = el('img'); im.src = x.k; im.alt = 'Eklenen görüntü'; fg.appendChild(im); fg.appendChild(dug('', '✕', () => { r.g = r.g.filter((y) => y.id !== x.id); FDB.sil(x.id).catch(() => {}); yazR(); gorsel(); }, 'Görüntüyü çıkar')); gk.appendChild(fg); });
    };
    const resimEkle = (uri) => kucult(uri, 1700, 0.86).then((b) => kucult(b, 260, 0.6).then((m) => { const id = yeniId(); return FDB.koy(id, b).catch(() => {}).then(() => { r.g = (r.g || []).concat([{ id, k: m }]).slice(-6); yazR(); gorsel(); }); })).catch(() => bildir('Görüntü eklenemedi'));
    const dosyalar = (L) => Array.from(L || []).filter((f) => /^image\//.test(f.type)).reduce((p, f) => p.then(() => new Promise((ok) => { const o = new FileReader(); o.onload = () => resimEkle(o.result).then(ok, ok); o.onerror = ok; o.readAsDataURL(f); })), Promise.resolve());
    dosya.addEventListener('change', () => { dosyalar(dosya.files); dosya.value = ''; });
    const cek = () => { k.style.display = 'none'; bolgeSec().then((uri) => (uri ? resimEkle(uri) : null), () => bildir('Görüntü çekilemedi')).then(() => { if (P && P.el === k) { k.style.display = ''; yer(); } }); };
    P.cek = cek; k.appendChild(gk); gorsel(); ciz();
    const alt = el('div', 'abr-alt'), sl = dug('abr-sil', 'Sil', () => { if (!sl.classList.contains('abr-e')) { sl.classList.add('abr-e'); sl.textContent = 'Silinsin mi?'; setTimeout(() => { sl.classList.remove('abr-e'); sl.textContent = 'Sil'; }, 3500); return; } sil(kim); kapat(false); });
    P.alt = el('small'); alt.append(P.alt, sl, dug('abr-gon', 'Gönder', () => { clearTimeout(yz); r.neden = kirp(n1.value, 3000); r.nasil = kirp(n2.value, 3000); yaz(r); kapat(); }, 'Gönder (Ctrl + Enter)')); k.appendChild(alt);
    (d.body || d.documentElement).appendChild(k);
    const yer = () => {
      if (innerWidth <= 560) { k.style.left = k.style.top = ''; return; }
      const c = capa && typeof capa.x === 'number' ? { left: capa.x, right: capa.x, top: capa.y, bottom: capa.y } : (e || k).getBoundingClientRect(), w = k.offsetWidth, h = k.offsetHeight;
      let x = c.right + 10; if (x + w > innerWidth - 8) x = c.left - w - 10; if (x < 8) x = innerWidth - w - 12; // yanına; sığmazsa sağ kenar
      if (!e && !capa) x = innerWidth - w - 16;
      k.style.left = Math.round(x) + 'px'; k.style.top = Math.round(Math.max(8, Math.min(innerHeight - h - 8, c.top))) + 'px';
    };
    P.yer = yer; yer(); new ResizeObserver(() => { if (P && P.el === k && k.offsetHeight) yer(); }).observe(k);
    if (W.visualViewport) { P.vv = () => { k.style.setProperty('--abr-vh', visualViewport.height + 'px'); if (innerWidth <= 560) k.style.setProperty('margin-bottom', Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px'); }; visualViewport.addEventListener('resize', P.vv); P.vv(); }
    P.tus = (ev) => {
      if (d.querySelector('.abr-cek')) return;
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); kapat(); return; }
      if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); ev.stopImmediatePropagation(); clearTimeout(yz); r.neden = kirp(n1.value, 3000); r.nasil = kirp(n2.value, 3000); yaz(r); kapat(); return; }
      if ((ev.key === 'ArrowUp' || ev.key === 'ArrowDown') && (ev.altKey || !k.contains(d.activeElement) || d.activeElement.tagName !== 'TEXTAREA')) { ev.preventDefault(); ev.stopImmediatePropagation(); r.sd = Math.max(1, Math.min(3, (r.sd || 2) + (ev.key === 'ArrowUp' ? 1 : -1))); yazR(); ciz(); return; }
      if (k.contains(ev.target)) ev.stopPropagation(); // sayfa kısayolları formda çalışmasın
    };
    d.addEventListener('keydown', P.tus, true);
    P.dis = (ev) => { if (d.querySelector('.abr-cek') || k.contains(ev.target) || (ev.target.closest && ev.target.closest('.abr-bil,.abr-roz'))) return; kapat(); };
    setTimeout(() => { if (P && P.el === k) d.addEventListener('pointerdown', P.dis, true); }, 0);
    P.yap = (ev) => { const F = ev.clipboardData && ev.clipboardData.files; if (F && F.length) { ev.preventDefault(); dosyalar(F); } }; d.addEventListener('paste', P.yap, true);
    if (r.d !== 'hazir' && !matchMedia('(pointer:coarse)').matches) setTimeout(() => n1.focus({ preventScroll: true }), 40);
    anahtar().then((A) => { if (P && P.el === k) { P.anh = !!A; altYaz(); } });
  }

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
  function kur(g, e, capa) { // g: AbIsaret girdisi
    const V = al(g.kim); if (V) { ac(g.kim, capa); return V; }
    const eski = hepsi().k[g.kim], r = Object.assign({ id: (eski && !eski.gon && eski.id) || yeniId(), kim: g.kim, z: Date.now(), sd: 2, tur: 'anla', neden: '', nasil: '', d: 'bekliyor', itur: g.tur, sayfa: g.sayfa, hedef: g.hedef, rota: g.rota || (location.hash.indexOf('#/') === 0 ? location.hash : ''), baslik: g.baslik || '', alinti: g.alinti || '', ic: g.ic || '', g: [] }, baglam(e));
    yaz(r); ac(g.kim, capa); rozetPlan(); return r;
  }
  d.addEventListener('abisaret:degisti', (ev) => {
    const D = ev.detail || {}, L = (Array.isArray(D.girdi) ? D.girdi : [D.girdi]).filter((g) => g && g.isaret === 'robot'); if (!L.length || KENDI) return;
    if (D.eylem === 'kaldir') { L.forEach((g) => { if (al(g.kim)) sil(g.kim); }); if (P && L.some((g) => g.kim === P.kim)) kapat(false); rozetPlan(); return; }
    const g = L[0]; let e = null; try { e = W.AbKisim && W.AbKisim.secili ? W.AbKisim.secili()[0] : null; } catch (x) { e = null; }
    if (e) kur(g, e); else setTimeout(() => kur(g, ogeBul({ sayfa: g.sayfa, rota: g.rota, hedef: g.hedef })), 90); // kısım izi yerleşsin
  });
  /* seçili yazıya (vurgu / not) konan 🤖: işaret ortak/vurgu.js deposunda, ayrıntısı burada «vg:<id>» */
  const VG = () => { const V = W.__abVurgu; try { return V && V.liste ? V.liste() : []; } catch (e) { return []; } };
  let vgZ = 0;
  function vurguBak() {
    const K = hepsi().k, L = VG(), yeniler = L.filter((o) => o && o.s === SAYFA && Array.isArray(o.e) && o.e.indexOf('robot') >= 0 && !(K['vg:' + o.id] && !K['vg:' + o.id].sil));
    Object.keys(K).forEach((k) => { if (k.indexOf('vg:') === 0 && !K[k].sil && K[k].sayfa === SAYFA && K[k].d !== 'bitti') { const o = L.find((x) => x.id === k.slice(3)); if (L.length && (!o || (o.e || []).indexOf('robot') < 0)) sil(k); } });
    if (!yeniler.length || P) return; const o = yeniler[0], q = o.q || [], m = kirp(q[1] || o.m || '', 400);
    let e = null; try { const g = getSelection(); e = g && g.anchorNode ? (g.anchorNode.nodeType === 1 ? g.anchorNode : g.anchorNode.parentElement) : null; } catch (x) { e = null; }
    const r = kur({ kim: 'vg:' + o.id, tur: 'vurgu', sayfa: o.s, hedef: o.id, baslik: kirp(m, 80), alinti: [kirp(q[0] || '', 200), m, kirp(q[2] || '', 200)].join(' ‹› ') }, e, FARE); if (r) r.vg = 1;
  }
  d.addEventListener('abvurgu', () => { clearTimeout(vgZ); vgZ = setTimeout(vurguBak, 120); });
  /* bir kısma, noktaya ya da o anki adıma doğrudan bırak */
  function yeni(o) {
    o = o || {}; const I = IS(); if (!I) return; let K = null;
    try { if (o.el && W.AbKisim) K = W.AbKisim.bak(o.el); } catch (e) { K = null; }
    if (K && K.el && W.AbKisim.uygula) {
      let G = null; const dinle = (ev) => { const g = ev.detail && ev.detail.girdi; const x = Array.isArray(g) ? g[0] : g; if (x && x.isaret === 'robot') G = x; };
      const var_ = Object.values(hepsi().k).find((r) => r && !r.sil && r.d !== 'bitti' && ogeBul(r) === K.el); if (var_) { ac(var_.kim); return; }
      d.addEventListener('abisaret:degisti', dinle); KENDI++; try { W.AbKisim.uygula(K.el, 'isaret', 'robot'); } catch (e) { /* aşağıda */ } finally { KENDI--; d.removeEventListener('abisaret:degisti', dinle); }
      if (G) { kur(G, K.el); return; }
    }
    KENDI++; let g = null; try { g = I.koy({ tur: 'not', hedef: 'robot:' + (location.hash || '') + ':' + (o.hedef || 'sayfa'), isaret: 'robot', baslik: o.baslik || d.title, alinti: o.alinti || '' }); } finally { KENDI--; }
    if (g) kur(g, o.el || null, typeof o.x === 'number' ? { x: o.x, y: o.y } : null);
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
    if (P || !e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || (e.key !== 'R' && e.key !== 'r') || e.defaultPrevented) return;
    const t = e.target; if (t && t.nodeType === 1 && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault(); e.stopImmediatePropagation(); const h = FARE && d.elementFromPoint(FARE.x, FARE.y); yeni(FARE ? { el: h, x: FARE.x, y: FARE.y } : {});
  }, true);
  function ustDugme() {
    const u = d.getElementById('ci-daha-b'); if (!u || d.getElementById('abr-ust')) return;
    const b = dug(u.className, '🤖', (e) => { e.stopPropagation(); yeni({ hedef: 'adim', baslik: (baglam(null).adim || d.title) }); }, 'Bu adımı anlamadım: Claude’a bırak (Shift + R: farenin altındaki kısım)'); b.id = 'abr-ust'; b.style.fontSize = '19px'; b.setAttribute('data-abkisim', 'yok');
    u.parentNode.insertBefore(b, u);
  }

  stil(); ustDugme(); setTimeout(ustDugme, 1500); setTimeout(ustDugme, 5000); rozetPlan();
  addEventListener('hashchange', () => { if (P) kapat(); setTimeout(rozetPlan, 60); setTimeout(rozetPlan, 500); });
  addEventListener('storage', (e) => { if (e.key === DEPO) rozetPlan(); });
  addEventListener('online', () => simdi()); d.addEventListener('visibilitychange', () => { if (!d.hidden) durumCek(); });
  setInterval(() => { durumCek(); }, 120000); setTimeout(simdi, 1200);
  W.AbRobot = { surum: 1, yeni, ac, al, ozet, simdi, kapat, liste: () => Object.values(hepsi().k).filter((r) => r && !r.sil), _anahtar: anahtar, _kur: kur };
  try { d.dispatchEvent(new CustomEvent('abrobot:hazir')); } catch (e) { /* yok */ }
})();
