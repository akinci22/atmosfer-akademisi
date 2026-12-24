/* ortak/isaret.js — AbIsaret: sitenin TEK işaret sözlüğü (emoji + renk) ve işaret deposu. ara-balon.js her belgede hemen yükler.
   Sekiz işaret: durum (bir hedefte TEK: 👀 göz attım · 📖 baktım · ✅ anladım) + bayrak (bir hedefte çok: ❓ sor · 🔁 tekrar · ⭐ önemli · ⚠️ tuzak · 💡 fikir)
   + kullanıcının ekledikleri (k_…). Kısım, izle adımı, kart, vurgu, not, çizim, ses parçası aynı sözlüğü kullanır → tek süzgeçle hepsi bulunur.
   Arayüz: AbIsaret.liste / al / koy / kaldir / bul / hedefte / say / sec / isaretle / rozet / sayfa / ekle / cikar / panel / git
   Olaylar (document): abisaret:hazir · abisaret:degisti {girdi, eylem: 'koy' | 'kaldir'} · abisaret:yenilendi (başka sekme / eşitleme) · abisaret:dolu
   Depo «ab.isaret.v1» = { v: 1, k: { <kim>: girdi }, ozel: { <id>: tanım } }. Harita + «guncel» zamanı + «sil» izi: ortak eşitleme çekirdeği (esitle.js)
   iki cihazın haritasını öğe öğe birleştirir, yeni «guncel» kazanır, silinen geri gelmez. Girdide «t» / «ts» adlı alan TUTULMAZ (çekirdek onları zaman sanar);
   ses saniyesi depoda «sn», dış arayüzde «t».
   Durum işareti + tur 'tik' → eski «ab:tik» deposuna yazılır (d 1 göz attım · 2 baktım · 3 anladım); buradaki girdi yalnız başlık / rota taşıyan gölgedir. */
(function () {
  'use strict';
  const W = window, d = document;
  if (W.AbIsaret) return;
  const SRC = (d.currentScript && d.currentScript.src) || '';
  const KOK = (() => { try { return new URL('..', SRC || location.href).href; } catch (e) { return location.origin + '/'; } })();
  const SAYFA = (() => { let p = location.pathname; try { const k = new URL(KOK).pathname; if (p.indexOf(k) === 0) p = p.slice(k.length); } catch (e) { /* yok */ } return p.replace(/index\.html?$/, '').replace(/^\/+/, '') || '/'; })();
  const DEPO = 'ab.isaret.v1', TIK = 'ab:tik', GIT = 'ab.isaret.git';
  const Z = 2147483100;
  const TEMEL = [
    { id: 'goz', emoji: '👀', renk: '#8e8e93', ad: 'Göz attım', grup: 'durum' },
    { id: 'bakti', emoji: '📖', renk: '#0a84ff', ad: 'Baktım', grup: 'durum' },
    { id: 'anladi', emoji: '✅', renk: '#34c759', ad: 'Anladım', grup: 'durum' },
    { id: 'soru', emoji: '❓', renk: '#af52de', ad: 'Sor', grup: 'bayrak' },
    { id: 'tekrar', emoji: '🔁', renk: '#ff9f0a', ad: 'Tekrar', grup: 'bayrak' },
    { id: 'onemli', emoji: '⭐', renk: '#ffcc00', ad: 'Önemli', grup: 'bayrak' },
    { id: 'tuzak', emoji: '⚠️', renk: '#ff453a', ad: 'Tuzak', grup: 'bayrak' },
    { id: 'fikir', emoji: '💡', renk: '#30b0c7', ad: 'Fikir', grup: 'bayrak' },
  ];
  const D2I = ['', 'goz', 'bakti', 'anladi'], I2D = { goz: 1, bakti: 2, anladi: 3 };
  const TUR_AD = { tik: 'Kısım', vurgu: 'Vurgu', not: 'Not', cizim: 'Çizim', ses: 'Ses' };

  /* ---------- depo ---------- */
  let VERI = null, HAM = null, sonBak = 0, kendim = 0;
  const bos = () => ({ v: 1, k: {}, ozel: {} });
  const nesne = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
  function hamOku(a) { try { return localStorage.getItem(a); } catch (e) { return null; } }
  function veri(zorla) {
    const simdi = Date.now();
    if (VERI && !zorla && simdi - sonBak < 400) return VERI;
    sonBak = simdi;
    const ham = hamOku(DEPO);
    if (VERI && ham === HAM) return VERI;
    let x = null; try { x = JSON.parse(ham || 'null'); } catch (e) { x = null; }
    if (!nesne(x)) x = bos();
    if (!nesne(x.k)) x.k = {}; if (!nesne(x.ozel)) x.ozel = {};
    x.v = 1; VERI = x; HAM = ham;
    return VERI;
  }
  let esitZ = 0;
  function sakla() {
    // eski silme izleri (60 günden yaşlı) düşer; canlı girdiye dokunulmaz
    const sinir = Date.now() - 60 * 864e5, K = VERI.k;
    for (const a in K) { const r = K[a]; if (r && r.sil && (r.guncel || 0) < sinir) delete K[a]; }
    let s; try { s = JSON.stringify(VERI); } catch (e) { return false; }
    try { localStorage.setItem(DEPO, s); HAM = s; sonBak = Date.now(); } catch (e) { olay('abisaret:dolu', {}); return false; }
    clearTimeout(esitZ);
    esitZ = setTimeout(() => { try { if (W.AbEsitle && W.AbEsitle.acik && W.AbEsitle.acik()) W.AbEsitle.simdi(); } catch (e) { /* yok */ } }, 4000);
    return true;
  }
  function tikHepsi() { try { const x = JSON.parse(hamOku(TIK) || '{}'); return nesne(x) ? x : {}; } catch (e) { return {}; } }
  function tikAl(a) { const T = W.AbTik; if (T && T.al) return T.al(a); const x = tikHepsi()[a]; return x && x.d > 0 && x.d < 4 ? x.d : 0; }
  function tikYaz(a, dz) {
    kendim++;
    try {
      const T = W.AbTik;
      if (T && T.koy) T.koy(a, dz);
      else { const B = tikHepsi(); B[a] = { d: dz, t: Date.now() }; try { localStorage.setItem(TIK, JSON.stringify(B)); } catch (e) { /* dolu */ } }
    } finally { kendim--; }
  }
  const ozet = (s, tohum) => { let h = tohum || 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
  const kimUret = (tur, sayfa, hedef, yuva) => { const s = tur + '|' + sayfa + '|' + hedef + '|' + yuva; return 'i' + ozet(s) + ozet(s, 0x9747b28c); };
  const kirp = (s, n) => { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  function olay(ad, detail) { try { d.dispatchEvent(new CustomEvent(ad, { detail: detail || {} })); } catch (e) { /* yok */ } }

  /* ---------- sözlük ---------- */
  function liste() {
    const O = veri().ozel, ek = [];
    for (const id in O) { const t = O[id]; if (t && !t.sil && t.emoji) ek.push({ id, emoji: t.emoji, renk: t.renk || '#8e8e93', ad: t.ad || '', grup: 'bayrak', ozel: true }); }
    ek.sort((a, b) => (O[a.id].z || 0) - (O[b.id].z || 0));
    return TEMEL.map((x) => Object.assign({}, x)).concat(ek);
  }
  function al(id) { if (!id) return null; const L = liste(); for (let i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function ekle(t) {
    if (!t || !t.emoji) return null;
    const V = veri(true), simdi = Date.now(), id = 'k_' + ozet(String(t.emoji) + '|' + (t.ad || ''));
    V.ozel[id] = { id, emoji: String(t.emoji).slice(0, 8), renk: /^#[0-9a-f]{6}$/i.test(t.renk || '') ? t.renk : '#8e8e93', ad: kirp(t.ad || '', 24), z: (V.ozel[id] && V.ozel[id].z) || simdi, guncel: simdi, sil: 0 };
    sakla(); olay('abisaret:yenilendi', {}); return al(id);
  }
  function cikar(id) {
    const V = veri(true); if (!V.ozel[id]) return false;
    V.ozel[id] = Object.assign({}, V.ozel[id], { sil: 1, guncel: Date.now() }); sakla(); olay('abisaret:yenilendi', {}); return true;
  }

  /* ---------- girdiler ---------- */
  function disGirdi(r) {
    if (!r || r.sil) return null;
    let isaret = r.isaret;
    if (r.golge) { isaret = D2I[tikAl(r.hedef)] || ''; if (!isaret) return null; }
    if (!isaret) return null;
    const o = { kim: r.kim, tur: r.tur, sayfa: r.sayfa, hedef: r.hedef, isaret, z: r.z || r.guncel || 0 };
    if (typeof r.sn === 'number') o.t = r.sn;
    if (r.alinti) o.alinti = r.alinti; if (r.rota) o.rota = r.rota; if (r.baslik) o.baslik = r.baslik; if (r.sb) o.sb = r.sb;
    return o;
  }
  function ustveri(g) {
    const m = {};
    if (typeof g.t === 'number' && isFinite(g.t)) m.sn = Math.round(g.t * 10) / 10;
    if (g.alinti) m.alinti = kirp(g.alinti, 120);
    if (g.baslik) m.baslik = kirp(g.baslik, 80);
    const rota = g.rota != null ? g.rota : ((g.sayfa == null || g.sayfa === SAYFA) && location.hash.indexOf('#/') === 0 ? location.hash : '');
    if (rota) m.rota = String(rota).slice(0, 160);
    if (g.sayfa == null || g.sayfa === SAYFA) m.sb = kirp(d.title, 60);
    return m;
  }
  function koyTek(V, g, simdi) {
    if (!g || !g.tur || g.hedef == null || g.hedef === '') return null;
    const tan = al(g.isaret); if (!tan) return null;
    const sayfa = g.sayfa != null ? String(g.sayfa) : SAYFA, hedef = String(g.hedef), durum = tan.grup === 'durum';
    let kim, r;
    if (g.tur === 'tik' && durum) {
      kim = 't:' + hedef; tikYaz(hedef, I2D[g.isaret]);
      const e = V.k[kim] && !V.k[kim].sil ? V.k[kim] : null;
      r = Object.assign({}, e, { kim, tur: 'tik', sayfa, hedef, golge: 1, z: (e && e.z) || simdi, guncel: simdi, sil: 0 }, ustveri(g));
    } else {
      kim = g.kim || kimUret(g.tur, sayfa, hedef, durum ? 'durum' : g.isaret);
      const e = V.k[kim] && !V.k[kim].sil ? V.k[kim] : null;
      r = Object.assign({}, e, { kim, tur: String(g.tur), sayfa, hedef, isaret: g.isaret, z: (e && e.z) || (typeof g.z === 'number' ? g.z : simdi), guncel: simdi, sil: 0 }, ustveri(g));
    }
    V.k[kim] = r;
    return disGirdi(r);
  }
  function koy(g) {
    const V = veri(true), simdi = Date.now(), cok = Array.isArray(g), S = [];
    (cok ? g : [g]).forEach((x) => { const k = koyTek(V, x, simdi); if (k) S.push(k); });
    if (S.length) { sakla(); S.forEach((k) => olay('abisaret:degisti', { girdi: k, eylem: 'koy' })); }
    return cok ? S : (S[0] || null);
  }
  function kaldir(k) {
    const V = veri(true), simdi = Date.now(), S = [];
    (Array.isArray(k) ? k : [k]).forEach((kim) => {
      if (!kim) return; kim = String(kim);
      if (kim.indexOf('t:') === 0) {
        const hedef = kim.slice(2), dz = tikAl(hedef); if (!dz) return;
        const e = V.k[kim], dis = disGirdi(e) || tikGirdi(hedef, { d: dz, t: simdi });
        tikYaz(hedef, 0);
        if (e) V.k[kim] = Object.assign({}, e, { guncel: simdi });   // gölge kalır (başlık bilgisi); durum ab:tik içinde 0
        if (dis) S.push(dis);
        return;
      }
      const e = V.k[kim]; if (!e || e.sil) return;
      const dis = disGirdi(e);
      V.k[kim] = { kim, sil: 1, guncel: simdi };
      if (dis) S.push(dis);
    });
    if (S.length) { sakla(); S.forEach((x) => olay('abisaret:degisti', { girdi: x, eylem: 'kaldir' })); }
    return S.length;
  }
  function tikGirdi(anahtar, x) {
    if (!x || !(x.d > 0 && x.d < 4)) return null;
    const m = /^ks:([^|]*)\|/.exec(anahtar);
    return { kim: 't:' + anahtar, tur: 'tik', sayfa: m ? m[1] : '', hedef: anahtar, isaret: D2I[x.d], z: x.t || 0 };
  }
  const dizi = (v) => (v == null ? null : (Array.isArray(v) ? v : [v]));
  function bul(s) {
    s = s || {};
    const V = veri(), K = V.k, S = [], gorulen = {};
    const fi = dizi(s.isaret), ft = dizi(s.tur);
    const uyar = (o) => {
      if (fi && fi.indexOf(o.isaret) < 0) return false;
      if (ft && ft.indexOf(o.tur) < 0) return false;
      if (s.sayfa != null && o.sayfa !== s.sayfa) return false;
      if (s.hedef != null && o.hedef !== String(s.hedef)) return false;
      if (s.hedefOnEk != null && String(o.hedef).indexOf(s.hedefOnEk) !== 0) return false;
      if (s.grup) { const t = al(o.isaret); if (!t || t.grup !== s.grup) return false; }
      return true;
    };
    for (const a in K) { const o = disGirdi(K[a]); if (!o) continue; gorulen[o.kim] = 1; if (uyar(o)) S.push(o); }
    if (!ft || ft.indexOf('tik') >= 0) {   // yalnız eski tik deposunda duran durumlar (salt-okur eşleme)
      const T = tikHepsi();
      for (const a in T) { if (gorulen['t:' + a]) continue; const o = tikGirdi(a, T[a]); if (o && uyar(o)) S.push(o); }
    }
    S.sort((a, b) => (b.z || 0) - (a.z || 0));
    return S;
  }
  const hedefte = (tur, hedef, sayfa) => bul({ tur, hedef, sayfa: sayfa != null ? sayfa : undefined });
  function say(s) { const n = {}; bul(s).forEach((o) => { n[o.isaret] = (n[o.isaret] || 0) + 1; }); return n; }

  /* ---------- görünüş ---------- */
  function stil() {
    if (d.getElementById('abis-stil')) return;
    const s = d.createElement('style'); s.id = 'abis-stil';
    s.textContent = `
.abis-rozet{display:inline-block;font:400 14px/1 system-ui,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;vertical-align:middle;user-select:none;-webkit-user-select:none}
.abis-sec,.abis-panel{position:fixed;z-index:${Z};box-sizing:border-box;background:rgba(255,255,255,.9);color:#1d1d1f;-webkit-backdrop-filter:saturate(180%) blur(18px);backdrop-filter:saturate(180%) blur(18px);box-shadow:0 10px 30px rgba(15,23,42,.16),0 1px 4px rgba(15,23,42,.1),0 0 0 .5px rgba(15,23,42,.12);font:500 16px/1.25 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;-webkit-tap-highlight-color:transparent}
.abis-sec{border-radius:20px;padding:8px;display:grid;gap:4px;width:min(372px,calc(100vw - 16px));opacity:0;transform:scale(.94);transform-origin:var(--abis-o,50% 100%);transition:opacity .14s,transform .14s}
.abis-sec.abis-acik{opacity:1;transform:none}
.abis-sira{display:flex;gap:2px;justify-content:center}
.abis-sira+.abis-sira{border-top:.5px solid rgba(60,60,67,.16);padding-top:4px}
.abis-sec button,.abis-panel button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}
.abis-sec .abis-d{display:grid;justify-items:center;align-content:center;gap:5px;flex:1 1 0;min-width:0;max-width:116px;min-height:64px;padding:4px 2px;border-radius:14px;transition:background .12s,transform .12s}
.abis-sec .abis-d:hover{background:rgba(120,120,128,.14)}
.abis-sec .abis-d:active{transform:scale(.92)}
.abis-sec .abis-d:focus-visible{outline:2px solid #0a84ff;outline-offset:-2px}
.abis-sec .abis-d i{font:400 24px/1 system-ui,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}
.abis-sec .abis-d b{font-weight:500;font-size:16px;line-height:1.1;color:#6e6e73;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.abis-sec .abis-d[aria-pressed=true]{background:color-mix(in srgb,var(--abis-r,#0a84ff) 16%,transparent);box-shadow:inset 0 0 0 1.5px var(--abis-r,#0a84ff)}
.abis-sec .abis-d[aria-pressed=true] b{color:#1d1d1f}
.abis-alt{display:flex;justify-content:center}
.abis-alt button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;font-size:16px;color:#6e6e73;border-radius:12px}
.abis-alt button:hover{background:rgba(120,120,128,.14);color:#1d1d1f}
.abis-panel{right:12px;top:12px;bottom:12px;width:min(380px,calc(100vw - 24px));border-radius:22px;display:flex;flex-direction:column;overflow:hidden;opacity:0;transform:translateX(16px);transition:opacity .16s,transform .16s}
.abis-panel.abis-acik{opacity:1;transform:none}
.abis-pb{display:flex;align-items:center;gap:8px;padding:14px 14px 8px 18px}
.abis-pb h2{all:unset;flex:1;font-weight:600;font-size:17px}
.abis-pb button{width:36px;height:36px;border-radius:18px;display:grid;place-items:center;color:#6e6e73;font-size:17px}
.abis-pb button:hover{background:rgba(120,120,128,.14)}
.abis-suz{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 8px}
.abis-panel .abis-cip{display:inline-flex;align-items:center;gap:5px;min-height:34px;padding:0 11px;border-radius:17px;background:rgba(120,120,128,.1);font-size:13px;color:#3a3a3c}
.abis-panel .abis-cip i{font:400 16px/1 system-ui,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}
.abis-panel .abis-cip small{font-size:11px;color:#8e8e93}
.abis-panel .abis-cip[aria-pressed=true]{background:color-mix(in srgb,var(--abis-r,#0a84ff) 18%,transparent);box-shadow:inset 0 0 0 1.5px var(--abis-r,#0a84ff);color:#1d1d1f}
.abis-lis{flex:1;overflow:auto;padding:4px 8px 14px;overscroll-behavior:contain}
.abis-grup{font-size:12px;font-weight:600;color:#8e8e93;padding:12px 10px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.abis-panel .abis-sat{display:flex;align-items:flex-start;gap:10px;width:100%;padding:9px 10px;border-radius:12px;min-height:44px}
.abis-panel .abis-sat:hover{background:rgba(120,120,128,.12)}
.abis-panel .abis-sat i{flex:none;font:400 18px/1.25 system-ui,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}
.abis-panel .abis-sat span{flex:1;min-width:0;font-size:15px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.abis-panel .abis-sat small{flex:none;font-size:11px;color:#8e8e93;padding-top:3px}
.abis-yok{padding:28px 18px;font-size:14px;color:#8e8e93;text-align:center}
@media (max-width:350px){.abis-sec{padding:6px}.abis-sira{gap:0}.abis-sec .abis-d{padding:4px 0}.abis-sec .abis-d b{font-size:15px;letter-spacing:-.2px}}
@media (max-width:520px){.abis-panel{left:8px;right:8px;top:auto;bottom:8px;width:auto;max-height:72vh;transform:translateY(16px)}}
@media (prefers-reduced-motion:reduce){.abis-sec,.abis-panel,.abis-sec .abis-d{transition:none}}`;
    (d.head || d.documentElement).appendChild(s);
  }
  function rozet(id, sec) {
    stil();
    const t = al(id), e = d.createElement('span');
    e.className = 'abis-rozet'; e.setAttribute('data-isaret', id || '');
    if (t) { e.textContent = t.emoji; e.title = t.ad; e.setAttribute('aria-label', t.ad); e.style.setProperty('--abis-r', t.renk); }
    if (sec && sec.boy) e.style.fontSize = sec.boy + 'px';
    return e;
  }

  /* ---------- seçici ---------- */
  let KLAVYE = false;   // son girdi klavye miydi: yalnız o zaman ilk düğmeye odak verilir (dokunuşta odak halkası «seçili» gibi görünmesin)
  d.addEventListener('keydown', (e) => { if (e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Alt' && e.key !== 'Meta') KLAVYE = true; }, true);
  d.addEventListener('pointerdown', () => { KLAVYE = false; }, true);
  let ACIK = null;   // {el, bitir}
  function secKapat(deger) { if (ACIK) { const a = ACIK; ACIK = null; a.bitir(deger === undefined ? null : deger); } }
  function sec(capa, secili, secenek) {
    stil(); secKapat(null);
    secenek = secenek || {};
    const seciliK = {}; (dizi(secili) || []).forEach((x) => { if (x) seciliK[x] = 1; });
    const L = liste().filter((t) => !secenek.yalniz || t.grup === secenek.yalniz);
    const kutu = d.createElement('div');
    kutu.className = 'abis-sec abi-ui'; kutu.setAttribute('role', 'menu'); kutu.setAttribute('aria-label', secenek.baslik || 'İşaret');
    kutu.setAttribute('data-abkisim', 'yok'); kutu.setAttribute('data-abmenu', 'yok');
    const siralar = [L.filter((t) => t.grup === 'durum'), L.filter((t) => t.grup === 'bayrak' && !t.ozel)];
    const oz = L.filter((t) => t.ozel); for (let i = 0; i < oz.length; i += 5) siralar.push(oz.slice(i, i + 5));
    const dugmeler = [];
    siralar.forEach((S) => {
      if (!S.length) return;
      const sira = d.createElement('div'); sira.className = 'abis-sira';
      S.forEach((t) => {
        const b = d.createElement('button'); b.type = 'button'; b.className = 'abis-d'; b.setAttribute('role', 'menuitemcheckbox');
        b.setAttribute('aria-pressed', seciliK[t.id] ? 'true' : 'false'); b.setAttribute('aria-checked', seciliK[t.id] ? 'true' : 'false');
        b.setAttribute('data-isaret', t.id); b.title = seciliK[t.id] ? t.ad + ' · kaldır' : t.ad; b.style.setProperty('--abis-r', t.renk);
        const i = d.createElement('i'); i.textContent = t.emoji; const a = d.createElement('b'); a.textContent = t.ad;
        b.appendChild(i); b.appendChild(a); sira.appendChild(b); dugmeler.push(b);
      });
      kutu.appendChild(sira);
    });
    if (secenek.panel !== false) {
      const alt = d.createElement('div'); alt.className = 'abis-alt';
      const b = d.createElement('button'); b.type = 'button'; b.textContent = 'İşaretlerim'; b.setAttribute('data-panel', '1');
      alt.appendChild(b); kutu.appendChild(alt); dugmeler.push(b);
    }
    (d.body || d.documentElement).appendChild(kutu);
    // yer: çapanın üstü (yer yoksa altı), ekrandan taşmaz
    let r;
    if (capa && capa.getBoundingClientRect) r = capa.getBoundingClientRect();
    else if (capa && typeof capa.x === 'number') r = { left: capa.x, right: capa.x, top: capa.y, bottom: capa.y, width: 0, height: 0 };
    else r = { left: innerWidth / 2, right: innerWidth / 2, top: innerHeight / 2, bottom: innerHeight / 2, width: 0, height: 0 };
    const kw = kutu.offsetWidth, kh = kutu.offsetHeight, pay = 8;
    let x = (r.left + r.right) / 2 - kw / 2, y = r.top - kh - 10, alta = false;
    if (y < pay) { y = r.bottom + 10; alta = true; }
    if (y + kh > innerHeight - pay) y = Math.max(pay, innerHeight - pay - kh);
    x = Math.max(pay, Math.min(innerWidth - pay - kw, x));
    kutu.style.left = Math.round(x) + 'px'; kutu.style.top = Math.round(y) + 'px';
    kutu.style.setProperty('--abis-o', Math.round(((r.left + r.right) / 2 - x) / Math.max(1, kw) * 100) + '% ' + (alta ? '0%' : '100%'));
    requestAnimationFrame(() => kutu.classList.add('abis-acik'));
    const onceki = d.activeElement;
    return new Promise((coz) => {
      let bitti = false;
      const disari = (e) => { if (!kutu.contains(e.target)) { secKapat(null); } };
      const tus = (e) => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); secKapat(null); return; }
        const i = dugmeler.indexOf(d.activeElement);
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); dugmeler[(i + 1 + dugmeler.length) % dugmeler.length].focus(); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); dugmeler[(i - 1 + dugmeler.length) % dugmeler.length].focus(); }
      };
      const tik = (e) => {
        const b = e.target && e.target.closest && e.target.closest('button'); if (!b || !kutu.contains(b)) return;
        e.preventDefault(); e.stopPropagation();
        if (b.hasAttribute('data-panel')) { secKapat(null); panel(); return; }
        secKapat(b.getAttribute('data-isaret'));
      };
      const bitir = (deger) => {
        if (bitti) return; bitti = true;
        d.removeEventListener('pointerdown', disari, true); d.removeEventListener('keydown', tus, true); W.removeEventListener('blur', kapa); W.removeEventListener('resize', kapa);
        kutu.classList.remove('abis-acik'); setTimeout(() => kutu.remove(), 160);
        try { if (onceki && onceki.focus && d.contains(onceki) && deger === null) onceki.focus({ preventScroll: true }); } catch (e) { /* yok */ }
        coz(deger);
      };
      const kapa = () => secKapat(null);
      ACIK = { el: kutu, bitir };
      kutu.addEventListener('click', tik);
      setTimeout(() => { if (bitti) return; d.addEventListener('pointerdown', disari, true); d.addEventListener('keydown', tus, true); W.addEventListener('blur', kapa); W.addEventListener('resize', kapa); }, 0);
      if (secenek.odak !== false && KLAVYE) setTimeout(() => { try { const ilk = dugmeler.find((b) => b.getAttribute('aria-pressed') === 'true') || dugmeler[0]; if (ilk && !bitti) ilk.focus({ preventScroll: true }); } catch (e) { /* yok */ } }, 30);
    });
  }
  /* seç + koy / kaldır tek adım. g: bilgi nesnesi ya da dizi (çoklu seçim: tek seçici, hepsine uygulanır) */
  function isaretle(capa, g) {
    const G = (Array.isArray(g) ? g : [g]).filter((x) => x && x.tur && x.hedef != null).map((x) => Object.assign({}, x, { sayfa: x.sayfa != null ? x.sayfa : SAYFA }));
    if (!G.length) return Promise.resolve(null);
    const mevcut = G.map((x) => bul({ tur: x.tur, hedef: x.hedef, sayfa: x.sayfa }));
    const ortak = liste().map((t) => t.id).filter((id) => mevcut.every((M) => M.some((o) => o.isaret === id)));
    return sec(capa, ortak, G[0].secenek).then((id) => {
      if (id == null) return null;
      if (ortak.indexOf(id) >= 0) {
        const K = []; mevcut.forEach((M) => M.forEach((o) => { if (o.isaret === id) K.push(o); }));
        kaldir(K.map((o) => o.kim));
        return { eylem: 'kaldir', girdi: K[0] || null, girdiler: K };
      }
      const yeni = koy(G.filter((x, i) => !mevcut[i].some((o) => o.isaret === id)).map((x) => Object.assign({}, x, { isaret: id })));
      return { eylem: 'koy', girdi: yeni[0] || null, girdiler: yeni };
    });
  }

  /* ---------- İşaretlerim: birleşik süzgeçli liste ---------- */
  let PANEL = null;
  function git(o) {
    if (!o) return;
    try { sessionStorage.setItem(GIT, JSON.stringify({ kim: o.kim, tur: o.tur, hedef: o.hedef, z: Date.now() })); } catch (e) { /* yok */ }
    olay('abisaret:git', { girdi: o });
    const ayni = (o.sayfa === SAYFA);
    if (ayni) { if (o.rota && location.hash !== o.rota) location.hash = o.rota; return; }
    if (!o.sayfa) return;
    let u; try { u = new URL(o.sayfa === '/' ? '' : o.sayfa, KOK).href; } catch (e) { return; }
    location.href = u + (o.rota || '');
  }
  function panelKapat() { if (!PANEL) return; const p = PANEL; PANEL = null; d.removeEventListener('keydown', p.tus, true); d.removeEventListener('abisaret:degisti', p.ciz); d.removeEventListener('abisaret:yenilendi', p.ciz); p.el.classList.remove('abis-acik'); setTimeout(() => p.el.remove(), 180); }
  function panel(ilk) {
    stil(); if (PANEL) { panelKapat(); if (!ilk) return; }
    ilk = ilk || {};
    const S = { isaret: {}, tur: {}, sayfa: !!ilk.buSayfa };
    (dizi(ilk.isaret) || []).forEach((x) => { S.isaret[x] = 1; }); (dizi(ilk.tur) || []).forEach((x) => { S.tur[x] = 1; });
    const el = d.createElement('div'); el.className = 'abis-panel abi-ui'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'İşaretlerim');
    el.setAttribute('data-abkisim', 'yok'); el.setAttribute('data-abmenu', 'yok');
    const ciz = () => {
      const hepsi = bul(S.sayfa ? { sayfa: SAYFA } : {}), sayI = {}, sayT = {};
      hepsi.forEach((o) => { sayI[o.isaret] = (sayI[o.isaret] || 0) + 1; sayT[o.tur] = (sayT[o.tur] || 0) + 1; });
      const si = Object.keys(S.isaret), st = Object.keys(S.tur);
      const gor = hepsi.filter((o) => (!si.length || S.isaret[o.isaret]) && (!st.length || S.tur[o.tur]));
      const sonZ = {}; gor.forEach((o) => { sonZ[o.sayfa] = Math.max(sonZ[o.sayfa] || 0, o.z || 0); });
      gor.sort((x, y) => ((x.sayfa === SAYFA ? 0 : 1) - (y.sayfa === SAYFA ? 0 : 1)) || (sonZ[y.sayfa] - sonZ[x.sayfa]) || (x.sayfa < y.sayfa ? -1 : x.sayfa > y.sayfa ? 1 : 0) || ((y.z || 0) - (x.z || 0)));
      el.textContent = '';
      const bas = d.createElement('div'); bas.className = 'abis-pb';
      const h = d.createElement('h2'); h.textContent = 'İşaretlerim'; bas.appendChild(h);
      const kp = d.createElement('button'); kp.type = 'button'; kp.setAttribute('aria-label', 'Kapat'); kp.textContent = '✕'; kp.onclick = panelKapat; bas.appendChild(kp);
      el.appendChild(bas);
      const cip = (ic, yazi, n, basili, renk, fn) => {
        const b = d.createElement('button'); b.type = 'button'; b.className = 'abis-cip'; b.setAttribute('aria-pressed', basili ? 'true' : 'false'); if (renk) b.style.setProperty('--abis-r', renk);
        if (ic) { const i = d.createElement('i'); i.textContent = ic; b.appendChild(i); }
        if (yazi) b.appendChild(d.createTextNode(yazi));
        if (n != null) { const s = d.createElement('small'); s.textContent = String(n); b.appendChild(s); }
        b.onclick = fn; return b;
      };
      const s1 = d.createElement('div'); s1.className = 'abis-suz';
      liste().forEach((t) => { if (!sayI[t.id] && !S.isaret[t.id]) return; s1.appendChild(cip(t.emoji, '', sayI[t.id] || 0, !!S.isaret[t.id], t.renk, () => { if (S.isaret[t.id]) delete S.isaret[t.id]; else S.isaret[t.id] = 1; ciz(); })); });
      if (s1.childNodes.length) el.appendChild(s1);
      const s2 = d.createElement('div'); s2.className = 'abis-suz';
      s2.appendChild(cip('', 'Bu sayfa', null, S.sayfa, null, () => { S.sayfa = !S.sayfa; ciz(); }));
      Object.keys(TUR_AD).forEach((t) => { if (!sayT[t] && !S.tur[t]) return; s2.appendChild(cip('', TUR_AD[t], sayT[t] || 0, !!S.tur[t], null, () => { if (S.tur[t]) delete S.tur[t]; else S.tur[t] = 1; ciz(); })); });
      el.appendChild(s2);
      const lis = d.createElement('div'); lis.className = 'abis-lis';
      if (!gor.length) { const y = d.createElement('div'); y.className = 'abis-yok'; y.textContent = hepsi.length ? 'Bu süzgeçte işaret yok' : 'Henüz işaret yok · bir kısma dokunup işaret koy'; lis.appendChild(y); }
      let sonS = null;
      gor.slice(0, 400).forEach((o) => {
        if (!S.sayfa && o.sayfa !== sonS) { sonS = o.sayfa; const g = d.createElement('div'); g.className = 'abis-grup'; g.textContent = o.sayfa === SAYFA ? 'Bu sayfa' : (o.sb || o.sayfa || 'Başka sayfa'); lis.appendChild(g); }
        const t = al(o.isaret), b = d.createElement('button'); b.type = 'button'; b.className = 'abis-sat';
        const i = d.createElement('i'); i.textContent = t ? t.emoji : '•'; b.appendChild(i);
        const sp = d.createElement('span'); sp.textContent = o.baslik || o.alinti || TUR_AD[o.tur] || 'İşaret'; b.appendChild(sp);
        const sm = d.createElement('small'); sm.textContent = TUR_AD[o.tur] || ''; b.appendChild(sm);
        b.onclick = () => { panelKapat(); git(o); };
        lis.appendChild(b);
      });
      el.appendChild(lis);
    };
    const tus = (e) => { if (e.key === 'Escape' && !ACIK) { e.preventDefault(); e.stopPropagation(); panelKapat(); } };
    ciz();
    (d.body || d.documentElement).appendChild(el);
    requestAnimationFrame(() => el.classList.add('abis-acik'));
    PANEL = { el, tus, ciz };
    d.addEventListener('keydown', tus, true); d.addEventListener('abisaret:degisti', ciz); d.addEventListener('abisaret:yenilendi', ciz);
    return el;
  }

  /* ---------- dış değişiklik: başka sekme, eşitleme, eski tik düğmesi ---------- */
  W.addEventListener('storage', (e) => { if (e.key === DEPO || e.key === TIK || e.key === null) { VERI = null; HAM = null; olay('abisaret:yenilendi', {}); } });
  d.addEventListener('visibilitychange', () => { if (d.visibilityState === 'visible') { const h = hamOku(DEPO); if (h !== HAM) { VERI = null; HAM = null; olay('abisaret:yenilendi', {}); } } });
  let tikBagli = false;
  function tikBagla() {
    const T = W.AbTik; if (tikBagli || !T || !T.dinle) return;
    tikBagli = true;
    T.dinle((anahtar, dz) => {
      if (kendim || anahtar == null) { if (anahtar == null) olay('abisaret:yenilendi', {}); return; }
      const o = dz > 0 && dz < 4 ? (disGirdi(veri().k['t:' + anahtar]) || tikGirdi(anahtar, { d: dz, t: Date.now() })) : tikGirdi(anahtar, { d: 1, t: Date.now() });
      if (o) olay('abisaret:degisti', { girdi: o, eylem: dz > 0 && dz < 4 ? 'koy' : 'kaldir' });
    });
  }
  tikBagla(); W.addEventListener('load', tikBagla); setTimeout(tikBagla, 2500);

  W.AbIsaret = {
    surum: 1, liste, al, koy, kaldir, bul, hedefte, say, sec, isaretle, rozet, ekle, cikar, panel, git,
    sayfa: () => SAYFA,
    kapat: () => { secKapat(null); panelKapat(); },
  };
  olay('abisaret:hazir', { surum: 1 });
})();
