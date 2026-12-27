/* ortak/isaret.js — AbIsaret: sitenin TEK işaret sözlüğü (emoji + renk) ve işaret deposu. ara-balon.js her belgede hemen yükler.
   Sekiz işaret: durum (bir hedefte TEK: 👀 göz attım · 📖 baktım · ✅ anladım) + bayrak (bir hedefte çok: ❓ sor · 🔁 tekrar · ⭐ önemli · ⚠️ tuzak · 💡 fikir)
   + kullanıcının ekledikleri (k_…). Kısım, izle adımı, kart, vurgu, not, çizim, ses parçası aynı sözlüğü kullanır → tek süzgeçle hepsi bulunur.
   Girdide ayrıca: sd = şiddet 1–3 (yoksa 2) · yazi = not · g = [{ id, k: küçük görüntü }] (AbIsaret.ek). Klavye: x = farenin altındaki kısımda sıradaki işaret,
   hemen ardından ↑ ↓ = şiddet, Enter = not. Seçicide basılı tut / sağ tık = işareti koy + not formu (ortak/robot.js).
   Arayüz: AbIsaret.liste / al / koy / kaldir / ek / bul / hedefte / say / sec / isaretle / hizli / rozet / sayfa / ekle / cikar / panel / git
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
  const DEPO = 'ab.isaret.v1', TIK = 'ab:tik', GIT = 'ab.isaret.git', IC_SINIR = 2400;
  const Z = 2147483100;
  const TEMEL = [
    { id: 'goz', emoji: '👀', renk: '#f59e0b', ad: 'Göz attım', grup: 'durum' },
    { id: 'bakti', emoji: '📖', renk: '#2563eb', ad: 'Baktım', grup: 'durum' },
    { id: 'anladi', emoji: '✅', renk: '#16a34a', ad: 'Anladım', grup: 'durum' },
    { id: 'soru', emoji: '❓', renk: '#9333ea', ad: 'Sor', grup: 'bayrak' },
    { id: 'tekrar', emoji: '🔁', renk: '#0891b2', ad: 'Tekrar', grup: 'bayrak' },
    { id: 'onemli', emoji: '⭐', renk: '#db2777', ad: 'Önemli', grup: 'bayrak' },
    { id: 'tuzak', emoji: '⚠️', renk: '#dc2626', ad: 'Tuzak', grup: 'bayrak' },
    { id: 'fikir', emoji: '💡', renk: '#92400e', ad: 'Fikir', grup: 'bayrak' },
    { id: 'robot', emoji: '🤖', renk: '#5856d6', ad: 'Claude’a bırak', uzun: 'Anlamadım · Claude’a bırak', grup: 'bayrak', genis: true },   // 27 Ara 2026: form + görüntü + gönderim ortak/robot.js; yalnız parola girilmiş cihazda görünür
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
  const ROBOT = () => !!hamOku('ak-defter-anahtar');
  function liste() {
    const O = veri().ozel, ek = [];
    for (const id in O) { const t = O[id]; if (t && !t.sil && t.emoji) ek.push({ id, emoji: t.emoji, renk: t.renk || '#8e8e93', ad: t.ad || '', grup: 'bayrak', ozel: true }); }
    ek.sort((a, b) => (O[a.id].z || 0) - (O[b.id].z || 0));
    return TEMEL.filter((x) => !x.genis || ROBOT()).map((x) => Object.assign({}, x)).concat(ek);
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
    if (r.alinti) o.alinti = r.alinti; if (r.rota) o.rota = r.rota; if (r.baslik) o.baslik = r.baslik; if (r.sb) o.sb = r.sb; if (r.ic) o.ic = r.ic;
    if (r.sd) o.sd = r.sd; if (r.yazi) o.yazi = r.yazi; if (r.g && r.g.length) o.g = r.g;
    return o;
  }
  function ustveri(g) {
    const m = {};
    if (typeof g.t === 'number' && isFinite(g.t)) m.sn = Math.round(g.t * 10) / 10;
    if (g.alinti) m.alinti = kirp(g.alinti, 120);
    if (g.sd) m.sd = Math.max(1, Math.min(3, g.sd | 0));
    if (g.baslik) m.baslik = kirp(g.baslik, 80);
    if (g.ic && String(g.ic).length <= IC_SINIR + 1200) m.ic = String(g.ic);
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
  /* işaretin eki: { yazi, sd: 1–3, g: [{ id, k }] } → girdi (olay eylemi 'ek') */
  function ek(kim, o) {
    kim = String(kim || ''); const V = veri(true), simdi = Date.now(); let e = V.k[kim]; if (!o) return null;
    if ((!e || e.sil) && kim.indexOf('t:') === 0 && tikAl(kim.slice(2))) { const t = tikGirdi(kim.slice(2), { d: tikAl(kim.slice(2)), t: simdi }) || {}; e = { kim, tur: 'tik', sayfa: t.sayfa || SAYFA, hedef: kim.slice(2), golge: 1, z: simdi, sil: 0 }; }
    if (!e || e.sil) return null;
    const r = Object.assign({}, e, { guncel: simdi });
    if (o.yazi != null) { const y = String(o.yazi).trim().slice(0, 2000); if (y) r.yazi = y; else delete r.yazi; }
    if (o.sd) r.sd = Math.max(1, Math.min(3, o.sd | 0));
    if (o.g) { if (o.g.length) r.g = o.g.slice(-6).map((x) => ({ id: String(x.id || ''), k: String(x.k || '').slice(0, 60000) })); else delete r.g; }
    V.k[kim] = r; const dis = disGirdi(r); sakla(); if (dis) olay('abisaret:degisti', { girdi: dis, eylem: 'ek' });
    return dis;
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
.abis-sec .abis-genis{display:flex;max-width:none;min-height:50px;justify-content:center;align-items:center;gap:10px;background:rgba(88,86,214,.1)}
.abis-sec .abis-genis b{color:#3f3dae;font-weight:600}
.abis-alt{display:flex;justify-content:space-between;align-items:center;gap:8px}
.abis-alt small{padding-left:12px;font-size:14px;line-height:1.3;color:#6e6e73}
.abis-hud{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);z-index:${Z + 2};transform:translateX(-50%);display:grid;justify-items:center;gap:8px;max-width:calc(100vw - 16px);box-sizing:border-box;padding:12px 14px 10px;border-radius:18px;background:rgba(255,255,255,.96);color:#1d1d1f;box-shadow:0 12px 34px rgba(15,23,42,.2),0 0 0 .5px rgba(15,23,42,.14);font:600 16px/1.25 "IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif;pointer-events:none;transition:opacity .18s}
.abis-hud.abis-git{opacity:0}
.abis-hud>div{display:flex;align-items:center;gap:4px}
.abis-hud .abis-h{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;font:400 21px/1 system-ui,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;opacity:.55}
.abis-hud .abis-h[data-a]{opacity:1;background:color-mix(in srgb,var(--abis-r) 18%,#fff);box-shadow:inset 0 0 0 2.5px var(--abis-r)}
.abis-hud .abis-c{display:flex;align-items:flex-end;gap:4px;height:20px;margin-left:8px}
.abis-hud .abis-c i{width:9px;border-radius:3px;background:#d9dce1}.abis-hud .abis-c i[data-a]{background:var(--abis-r)}
.abis-hud small{font-weight:400;font-size:14px;color:#5b6470;white-space:nowrap}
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
    const siralar = [L.filter((t) => t.grup === 'durum'), L.filter((t) => t.grup === 'bayrak' && !t.ozel && !t.genis), L.filter((t) => t.genis)];
    const oz = L.filter((t) => t.ozel); for (let i = 0; i < oz.length; i += 5) siralar.push(oz.slice(i, i + 5));
    const dugmeler = [];
    siralar.forEach((S) => {
      if (!S.length) return;
      const sira = d.createElement('div'); sira.className = 'abis-sira';
      S.forEach((t) => {
        const b = d.createElement('button'); b.type = 'button'; b.className = 'abis-d'; b.setAttribute('role', 'menuitemcheckbox');
        b.setAttribute('aria-pressed', seciliK[t.id] ? 'true' : 'false'); b.setAttribute('aria-checked', seciliK[t.id] ? 'true' : 'false');
        b.setAttribute('data-isaret', t.id); b.title = seciliK[t.id] ? t.ad + ' · kaldır' : t.ad; b.style.setProperty('--abis-r', t.renk);
        const i = d.createElement('i'); i.textContent = t.emoji; const a = d.createElement('b'); a.textContent = t.uzun || t.ad; if (t.genis) b.classList.add('abis-genis');
        b.appendChild(i); b.appendChild(a); sira.appendChild(b); dugmeler.push(b);
      });
      kutu.appendChild(sira);
    });
    if (secenek.panel !== false) {
      const alt = d.createElement('div'); alt.className = 'abis-alt';
      if (secenek.uzun) { const n = d.createElement('small'); n.textContent = 'Basılı tut: not, şiddet, görüntü'; alt.appendChild(n); } else alt.style.justifyContent = 'center';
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
      let basZ = 0, basB = null;
      const uzunBas = (b) => { basB = null; clearTimeout(basZ); if (!secenek.uzun || bitti) return; try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* yok */ } yutTik(); secKapat({ id: b.getAttribute('data-isaret'), uzun: true }); };
      kutu.addEventListener('pointerdown', (e) => { const b = e.target.closest && e.target.closest('button[data-isaret]'); clearTimeout(basZ); basB = null; if (b && !e.button) { basB = { b, x: e.clientX, y: e.clientY }; basZ = setTimeout(() => uzunBas(b), 420); } });
      kutu.addEventListener('pointermove', (e) => { if (basB && Math.hypot(e.clientX - basB.x, e.clientY - basB.y) > 12) { basB = null; clearTimeout(basZ); } });
      ['pointerup', 'pointercancel'].forEach((o) => kutu.addEventListener(o, () => { basB = null; clearTimeout(basZ); }));
      kutu.addEventListener('contextmenu', (e) => { e.preventDefault(); const b = e.target.closest && e.target.closest('button[data-isaret]'); if (b) uzunBas(b); });
      const bitir = (deger) => {
        if (bitti) return; bitti = true; clearTimeout(basZ);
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
  function yutTik() { // uzun basıştan sonra bırakınca gelen tıklama alttaki sayfaya düşmesin
    const f = (e) => { e.preventDefault(); e.stopImmediatePropagation(); }; W.addEventListener('click', f, true); setTimeout(() => W.removeEventListener('click', f, true), 600);
    const g = () => { setTimeout(() => W.removeEventListener('click', f, true), 60); W.removeEventListener('pointerup', g, true); }; W.addEventListener('pointerup', g, true);
  }
  const notAc = (L, capa) => { const R = W.AbRobot; if (R && R.not && L.length) { setTimeout(() => R.not(L, capa), 30); return true; } return false; };
  /* seç + koy / kaldır tek adım. g: bilgi nesnesi ya da dizi (çoklu seçim: tek seçici, hepsine uygulanır) */
  function isaretle(capa, g) {
    const G = (Array.isArray(g) ? g : [g]).filter((x) => x && x.tur && x.hedef != null).map((x) => Object.assign({}, x, { sayfa: x.sayfa != null ? x.sayfa : SAYFA }));
    if (!G.length) return Promise.resolve(null);
    const mevcut = G.map((x) => bul({ tur: x.tur, hedef: x.hedef, sayfa: x.sayfa }));
    const ortak = liste().map((t) => t.id).filter((id) => mevcut.every((M) => M.some((o) => o.isaret === id)));
    return sec(capa, ortak, Object.assign({ uzun: !!W.AbRobot }, G[0].secenek)).then((v) => {
      const uzun = !!(v && v.uzun), id = uzun ? v.id : v;
      if (id == null) return null;
      if (uzun && id !== 'robot') { // basılı tut: işaret konur (varsa kalır), notu açılır
        koy(G.filter((x, i) => !mevcut[i].some((o) => o.isaret === id)).map((x) => Object.assign({}, x, { isaret: id })));
        const L = G.map((x) => bul({ tur: x.tur, hedef: x.hedef, sayfa: x.sayfa }).filter((o) => o.isaret === id)[0]).filter(Boolean);
        notAc(L, capa); return { eylem: 'koy', girdi: L[0] || null, girdiler: L };
      }
      if (ortak.indexOf(id) >= 0) {
        const K = []; mevcut.forEach((M) => M.forEach((o) => { if (o.isaret === id) K.push(o); }));
        if (id === 'robot' && K.length === 1 && W.AbRobot && W.AbRobot.al(K[0].kim)) { W.AbRobot.ac(K[0].kim, capa); return null; }   // istek silinmez, açılır (silme formda)
        kaldir(K.map((o) => o.kim));
        return { eylem: 'kaldir', girdi: K[0] || null, girdiler: K };
      }
      const yeni = koy(G.filter((x, i) => !mevcut[i].some((o) => o.isaret === id)).map((x) => Object.assign({}, x, { isaret: id })));
      return { eylem: 'koy', girdi: yeni[0] || null, girdiler: yeni };
    });
  }

  /* ---------- hızlı işaret: x = sıradaki, ↑ ↓ = şiddet, Enter = not ---------- */
  const DIZI = ['goz', 'bakti', 'anladi', 'soru', 'tekrar', 'onemli', 'tuzak', 'fikir'];
  let FARE = null, HZ = null; // HZ: { el[], G[], id, sd, z, k: gösterge }
  d.addEventListener('pointermove', (e) => { FARE = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null; }, { capture: true, passive: true });
  const hizAcik = () => !!HZ && Date.now() - HZ.z < 3200 && HZ.el.every((x) => x.isConnected);
  const hizGirdi = (id) => HZ.G.map((g) => bul({ tur: g.tur, hedef: g.hedef, sayfa: g.sayfa }).filter((o) => o.isaret === id)[0]).filter(Boolean);
  function hizCiz() {
    stil(); let k = HZ.k; if (!k) { k = HZ.k = d.createElement('div'); k.className = 'abis-hud abi-ui'; k.setAttribute('role', 'status'); k.setAttribute('data-abkisim', 'yok'); (d.body || d.documentElement).appendChild(k); }
    const t = al(HZ.id), e = (a, c, y) => { const x = d.createElement(a); if (c) x.className = c; if (y != null) x.textContent = y; return x; };
    k.textContent = ''; k.classList.remove('abis-git'); k.style.setProperty('--abis-r', t ? t.renk : '#6b7280');
    const s = e('div'); DIZI.forEach((id) => { const q = al(id), b = e('span', 'abis-h', q.emoji); if (id === HZ.id) b.setAttribute('data-a', ''); s.appendChild(b); });
    if (t) { const c = e('span', 'abis-c'); [8, 14, 20].forEach((h, i) => { const x = e('i'); x.style.height = h + 'px'; if (i < HZ.sd) x.setAttribute('data-a', ''); c.appendChild(x); }); s.appendChild(c); }
    k.append(e('span', '', (t ? t.ad : 'İşaret yok') + (HZ.G.length > 1 ? ' · ' + HZ.G.length + ' kısım' : '')), s, e('small', '', t ? 'x sıradaki · ↑ ↓ şiddet' + (W.AbRobot && W.AbRobot.not ? ' · Enter not' : '') : 'x sıradaki'));
    clearTimeout(HZ.s); const b = HZ; HZ.s = setTimeout(() => { k.classList.add('abis-git'); setTimeout(() => { if (b.k === k) { k.remove(); b.k = null; } }, 200); }, 3200);
  }
  function hizKur() {
    const K = W.AbKisim; if (!K || !K.isaretBilgi) return null;
    let L = []; try { L = (K.secili && K.secili()) || []; } catch (e) { L = []; }
    if (!L.length) { const e = FARE && d.elementFromPoint(FARE.x, FARE.y); if (e) L = [e]; }
    const B = L.map((e) => { try { return K.isaretBilgi(e); } catch (x) { return null; } }).filter(Boolean); if (!B.length) return null;
    const V = bul({ tur: B[0].g.tur, hedef: B[0].g.hedef, sayfa: B[0].g.sayfa }).filter((o) => DIZI.indexOf(o.isaret) >= 0).sort((a, b) => b.z - a.z)[0];
    return { el: B.map((b) => b.el), G: B.map((b) => b.g), id: V ? V.isaret : '', sd: (V && V.sd) || 2, z: 0, k: null };
  }
  function hizli(yon) {
    const durdu = hizAcik() && HZ.f && FARE && Math.hypot(FARE.x - HZ.f.x, FARE.y - HZ.f.y) < 14;   // fare kıpırdamadıysa aynı kısım (üst çubuk gizlenip sayfa kaysa da)
    if (!durdu) { const y = hizKur(); if (!y) return false; if (!(hizAcik() && y.G[0].hedef === HZ.G[0].hedef && y.G.length === HZ.G.length)) { if (HZ && HZ.k) HZ.k.remove(); HZ = y; } else HZ.G = y.G; }
    HZ.f = FARE && { x: FARE.x, y: FARE.y };
    const n = DIZI.length + 1, i = HZ.id ? DIZI.indexOf(HZ.id) : -1, s = ((i + 1 + (yon || 1)) % n + n) % n - 1, yeni = s < 0 ? '' : DIZI[s];
    const eski = HZ.id ? hizGirdi(HZ.id) : [], tasi = eski[0] || {}, durum = (a) => { const t = al(a); return !!t && t.grup === 'durum'; };
    if (eski.length && !(durum(HZ.id) && durum(yeni))) kaldir(eski.map((o) => o.kim));
    HZ.id = yeni; HZ.z = Date.now();
    if (yeni) { const K = koy(HZ.G.map((g) => Object.assign({}, g, { isaret: yeni, sd: HZ.sd }))); if (tasi.yazi || tasi.g) K.forEach((o) => ek(o.kim, { yazi: tasi.yazi || '', g: tasi.g || [] })); }
    hizCiz(); return true;
  }
  function hizSiddet(y) { if (!HZ.id) return; HZ.sd = Math.max(1, Math.min(3, HZ.sd + y)); HZ.z = Date.now(); hizGirdi(HZ.id).forEach((o) => ek(o.kim, { sd: HZ.sd })); hizCiz(); }
  W.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || ACIK) return;
    const t = e.target; if (t && t.nodeType === 1 && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    const dur = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (e.key === 'x' || e.key === 'X') { if (e.repeat) return; if (d.querySelector('.abr') || String((W.getSelection && W.getSelection()) || '')) return; if (hizli(e.shiftKey ? -1 : 1)) dur(); return; }
    if (!hizAcik()) return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { dur(); hizSiddet(e.key === 'ArrowUp' ? 1 : -1); }
    else if (e.key === 'Enter' && HZ.id) { const L = hizGirdi(HZ.id); if (notAc(L, HZ.el[0])) { dur(); HZ.z = 0; if (HZ.k) { HZ.k.remove(); HZ.k = null; } } }
    else if (e.key === 'Escape') { dur(); HZ.z = 0; if (HZ.k) { HZ.k.remove(); HZ.k = null; } }
  }, true);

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
  function panelKapat() { if (!PANEL) return; const p = PANEL; PANEL = null; d.removeEventListener('keydown', p.tus, true); p.dur(); p.el.classList.remove('abis-acik'); setTimeout(() => p.el.remove(), 180); }
  function panel(ilk) {
    stil(); if (PANEL) { panelKapat(); if (!ilk) return; }
    ilk = ilk || {};
    const el = d.createElement('div'); el.className = 'abis-panel abi-ui'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'İfadelerim');
    el.setAttribute('data-abkisim', 'yok'); el.setAttribute('data-abmenu', 'yok');
    const bas = d.createElement('div'); bas.className = 'abis-pb';
    const h = d.createElement('h2'); h.textContent = 'İfadelerim'; bas.appendChild(h);
    const kp = d.createElement('button'); kp.type = 'button'; kp.setAttribute('aria-label', 'Kapat'); kp.textContent = '✕'; kp.onclick = panelKapat; bas.appendChild(kp);
    const lis = d.createElement('div'); lis.className = 'abis-lis';
    el.appendChild(bas); el.appendChild(lis);
    (d.body || d.documentElement).appendChild(el);
    const H = gorunum(lis, { bu: !!ilk.buSayfa, isaret: ilk.isaret });
    const tus = (e) => { if (e.key === 'Escape' && !ACIK) { e.preventDefault(); e.stopPropagation(); panelKapat(); } };
    requestAnimationFrame(() => el.classList.add('abis-acik'));
    PANEL = { el, tus, dur: H.sil };
    d.addEventListener('keydown', tus, true);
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

  /* ============ İFADELERİM (27 Ara): işaretlenen her şey — seçilen blok olarak, açılır-kapanır, kategorili, sırayla gezilir ============ */
  const GEZ = 'ab.isaret.gez', GOR = 'ab:isaret-gor';
  const MAT = /^(math|semantics|mrow|mi|mo|mn|ms|msup|msub|msubsup|mfrac|msqrt|mroot|mover|munder|munderover|mtable|mtr|mtd|mtext|mspace|mstyle|mpadded|mphantom|menclose)$/;
  const MATO = ['display', 'mathvariant', 'stretchy', 'fence', 'separator', 'lspace', 'rspace', 'linethickness', 'columnalign', 'accent', 'accentunder', 'width', 'height', 'depth', 'scriptlevel', 'displaystyle', 'minsize', 'maxsize', 'notation', 'rowspacing', 'columnspacing'];
  const ATLA = 'script,style,button,input,select,textarea,canvas,video,audio,iframe,noscript,template,.abks,.abks-cip,.abks-liste,.abks-tut,.abi-ui,.ab-menu,.katex-html,.ci-ko';
  const ICI = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', SUB: 'sub', SUP: 'sup', CODE: 'code' };
  const kac = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function matYaz(el) {
    const ad = el.localName; if (!MAT.test(ad)) return '';
    let o = '<' + ad;
    MATO.forEach((a) => { if (el.hasAttribute(a)) o += ' ' + a + '="' + kac(el.getAttribute(a)) + '"'; });
    o += '>';
    el.childNodes.forEach((c) => { o += c.nodeType === 3 ? kac(c.data) : c.nodeType === 1 ? matYaz(c) : ''; });
    return o + '</' + ad + '>';
  }
  /* işaretlenen bloğun sade, küçük kopyası (yazı + formül + liste); depoda «ic» alanı */
  function anlik(el) {
    if (!el || el.nodeType !== 1) return '';
    const S = []; let cur = { t: 'p', h: '' };
    const bitir = (t) => { const h = cur.h.replace(/\s+/g, ' ').trim(); if (h.replace(/<[^>]*>/g, '').trim()) S.push({ t: cur.t, h }); cur = { t: t || 'p', h: '' }; };
    const cocuk = (n) => { n.childNodes.forEach(yur); };
    function yur(n) {
      if (n.nodeType === 3) { cur.h += kac(n.data); return; }
      if (n.nodeType !== 1 || (n !== el && n.matches(ATLA))) return;
      const ad = n.localName, cl = n.classList;
      if (cl.contains('katex-display')) { bitir(); cocuk(n); bitir(); return; }
      if (cl.contains('katex')) { const m = n.querySelector('math'); cur.h += m ? matYaz(m) : kac(n.textContent); return; }
      if (ad === 'math') { cur.h += matYaz(n); return; }
      if (ad === 'mjx-container') { const m = n.querySelector('math'); cur.h += m ? matYaz(m) : kac(n.getAttribute('aria-label') || ''); return; }
      if (ad === 'svg' || ad === 'img') {
        if (n !== el && n.getBoundingClientRect().width < 90) return;
        const a = n.getAttribute('aria-label') || n.getAttribute('alt') || '';
        bitir(); cur.h = '<i>▭ Şekil' + (a ? ': ' + kac(kirp(a, 140)) : '') + '</i>'; bitir(); return;
      }
      if (ad === 'br') { bitir(cur.t); return; }
      if (ad === 'td' || ad === 'th') { if (cur.h.trim()) cur.h += ' · '; cocuk(n); return; }
      const li = ad === 'li', bas = /^(h[1-6]|summary|figcaption|caption|dt)$/.test(ad);
      if (li || bas || /^(p|div|section|article|blockquote|pre|tr|dd|ul|ol|table|figure|details|header|footer|aside)$/.test(ad)) {
        if (!(cur.t === 'li' && !cur.h.trim())) bitir(li ? 'li' : bas ? 'h' : 'p');
        cocuk(n); bitir(); return;
      }
      const s = ICI[n.tagName];
      if (s) { cur.h += '<' + s + '>'; cocuk(n); cur.h += '</' + s + '>'; return; }
      cocuk(n);
    }
    yur(el); bitir();
    let o = '', lst = false, uz = 0;
    for (let i = 0; i < S.length; i++) {
      const s = S[i], p = s.t === 'li' ? '<li>' + s.h + '</li>' : s.t === 'h' ? '<p><b>' + s.h + '</b></p>' : '<p>' + s.h + '</p>';
      if (uz + p.length > IC_SINIR) {
        if (lst) { o += '</ul>'; lst = false; }
        o += uz ? '<p>…</p>' : '<p>' + kac(kirp(el.textContent, 900)) + '</p>';
        break;
      }
      if (s.t === 'li' && !lst) { o += '<ul>'; lst = true; } else if (s.t !== 'li' && lst) { o += '</ul>'; lst = false; }
      o += p; uz += p.length;
    }
    return lst ? o + '</ul>' : o;
  }
  function guvenli(html) {   // depodan gelen kopya yalnız izinli öğelerle çizilir
    const t = d.createElement('template'); t.innerHTML = String(html || '');
    const kokf = d.createDocumentFragment(), MML = 'http://www.w3.org/1998/Math/MathML';
    const kopya = (kaynak, hedef) => {
      kaynak.childNodes.forEach((c) => {
        if (c.nodeType === 3) { hedef.appendChild(d.createTextNode(c.data)); return; }
        if (c.nodeType !== 1) return;
        const ad = c.localName, mat = c.namespaceURI === MML;
        if (mat ? !MAT.test(ad) : !/^(p|ul|li|b|i|sub|sup|code)$/.test(ad)) return;
        const y = mat ? d.createElementNS(MML, ad) : d.createElement(ad);
        if (mat) MATO.forEach((a) => { if (c.hasAttribute(a)) y.setAttribute(a, c.getAttribute(a)); });
        kopya(c, y); hedef.appendChild(y);
      });
    };
    kopya(t.content, kokf); return kokf;
  }
  /* görüntüsü olmayan eski işaretler sayfa açıkken kısmın kendisinden tamamlanır (kimlik ve sıra değişmez) */
  function tamamla(L) {
    const V = veri(true), simdi = Date.now(); let n = 0;
    (L || []).forEach((g) => {
      if (!g || !g.hedef || !g.ic) return;
      const sayfa = g.sayfa != null ? g.sayfa : SAYFA, hedef = String(g.hedef);
      let K = Object.keys(V.k).filter((k) => { const r = V.k[k]; return r && !r.sil && r.tur === 'tik' && r.hedef === hedef; });
      if (!K.length && tikAl(hedef)) { const k = 't:' + hedef; V.k[k] = { kim: k, tur: 'tik', sayfa, hedef, golge: 1, z: (tikHepsi()[hedef] || {}).t || simdi, guncel: simdi, sil: 0 }; K = [k]; }
      K.forEach((k) => {
        const r = V.k[k]; if (r.ic) return;
        const m = ustveri(Object.assign({}, g, { sayfa })), y = Object.assign({}, r, { guncel: simdi });
        Object.keys(m).forEach((a) => { if (!y[a]) y[a] = m[a]; });
        V.k[k] = y; n++;
      });
    });
    if (n) { sakla(); olay('abisaret:yenilendi', {}); }
    return n;
  }

  const SIRA = ['robot', 'soru', 'tekrar', 'onemli', 'tuzak', 'fikir', '', 'anladi', 'bakti', 'goz'];
  const sira = (id) => { const i = SIRA.indexOf(id); return i < 0 ? 5 : i; };   // kullanıcının ekledikleri «fikir»den sonra
  function vurguListe() {   // emojisi olan vurgu ve notlar (ortak/vurgu.js deposu)
    let L = []; try { const V = W.__abVurgu; L = V && V.liste ? V.liste() : (JSON.parse(hamOku('ab:vg') || '{}').o || []); } catch (e) { L = []; }
    return L.filter((o) => o && Array.isArray(o.e) && o.e.some((k) => al(k)));
  }
  function ogeler() {
    const M = new Map();
    const oge = (a, v) => { let x = M.get(a); if (!x) M.set(a, x = { a, im: [], kim: [], z: 0 }); for (const k in v) if (v[k] && !x[k]) x[k] = v[k]; return x; };
    bul({}).forEach((o) => {
      const x = oge(o.tur === 'vurgu' ? 'v|' + o.hedef : o.sayfa + '|' + o.tur + '|' + o.hedef, { tur: o.tur, sayfa: o.sayfa, hedef: o.hedef, rota: o.rota, baslik: o.baslik, alinti: o.alinti, ic: o.ic, sb: o.sb });
      if (o.yazi) x.yazi = x.yazi && x.yazi !== o.yazi ? x.yazi + '\n' + o.yazi : o.yazi; if (o.g) { x.g = x.g || []; o.g.forEach((q) => { if (!x.g.some((y) => y.id === q.id)) x.g.push(q); }); } x.sd = Math.max(x.sd || 0, o.sd || 2);
      if (x.im.indexOf(o.isaret) < 0) x.im.push(o.isaret); x.kim.push(o.kim); x.z = Math.max(x.z, o.z || 0);
    });
    vurguListe().forEach((o) => {
      const q = o.q || [], metin = (o.t === 'n' ? o.m : q[1]) || o.m || (o.t === 'f' ? 'Formül' : o.t === 's' ? 'Şekil' : 'Vurgu');
      const ic = q[1] ? '<p>…' + kac(String(q[0] || '').slice(-90)) + '<b>' + kac(kirp(q[1], 600)) + '</b>' + kac(String(q[2] || '').slice(0, 90)) + '…</p>' : '';
      const x = oge('v|' + o.id, { tur: o.t === 'n' ? 'not' : 'vurgu', sayfa: o.s, hedef: o.id, baslik: kirp(metin, 80), alinti: kirp(metin, 400), ic, sb: o.sb || o.p, ders: o.d });
      o.e.forEach((k) => { if (al(k) && x.im.indexOf(k) < 0) x.im.push(k); });
      x.vg = o.id; x.u = o.u || o.s; x.z = Math.max(x.z, o.zd || o.z || 0);
    });
    const L = Array.from(M.values()); L.forEach((x) => x.im.sort((a, b) => sira(a) - sira(b)));
    return L.sort((a, b) => b.z - a.z);
  }
  const ifadeSay = () => ogeler().length;
  function duz(n) {   // MathML → okunur tek satır (liste başlığı için): kesir a/b, üs a^b
    if (n.nodeType === 3) return n.data.trim();
    const c = Array.from(n.children).map(duz), p = (t) => (/[+−=\-]/.test(t) && t.length > 1 ? '(' + t + ')' : t);
    if (n.localName === 'mfrac') return p(c[0]) + '/' + p(c[1]);
    if (n.localName === 'msup') return c[0] + '^' + p(c[1]);
    if (n.localName === 'msub') return c[0] + '_' + c[1];
    if (n.localName === 'msubsup') return c[0] + '_' + c[1] + '^' + p(c[2]);
    if (n.localName === 'msqrt') return '√(' + c.join('') + ')';
    return c.length ? c.join('') : n.textContent.trim();
  }
  function baslikOf(x) {
    if (x.baslik === 'Formül' && x.ic) { const m = guvenli(x.ic).querySelector('math'); if (m) return 'Formül · ' + kirp(duz(m), 44); }
    const t = x.baslik || x.alinti || (x.ic ? x.ic.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() : '') || TUR_AD[x.tur] || 'İşaret';
    return t.replace(/^(Paragraf|Madde|Bölüm|Başlık) · /, '');
  }
  const GENEL = /^(atmosfer akademisi|akademi|soru atölyesi|soru çözümü?|çıkarım izle|CFD|MTO\s?\d{3}.*)…?$/i;
  const sayfaAdi = (x) => kirp(String(x.sb || '').split(/\s*[·|—–]\s*/).filter((p) => p && !GENEL.test(p.trim())).slice(0, 2).join(' · '), 48);
  const KLASOR = { '': 'Akademi', akademi: 'Akademi', arastirma: 'Araştırma', 'harita-okulu': 'Harita Okulu', 'hec-hms': 'HEC-HMS', cbs: 'CBS', 'ders-notu': 'Ders notları', 'ders-kitapligi': 'Ders Kitaplığı', 'soru-cozum': 'Soru çözüm', 'sinoptik-brifing': 'Sinoptik brifing', 'bulut-fizigi-rehberi': 'Bulut fiziği', 'hidrometeoroloji-quiz': 'Hidrometeoroloji', 'cfd-temelleri': 'CFD temelleri', 'hava-analizi-proje-rehberi': 'Hava analizi projesi', cark: 'Çark' };
  function dersAdi(x) {
    const s = [x.ders, x.sb, x.rota, x.sayfa].filter(Boolean).join(' ');
    const m = /MTO\s*-?\s*(\d{3}[EH]?)/i.exec(s) || /(?:^|[\/\-_ .=#])(\d{3}e)(?=$|[\/\-_ .?#&])/i.exec(s);
    if (m) { const k = m[1].toUpperCase(); return 'MTO ' + (k === '316' || k === '316E' ? '351E' : k); }
    const f = String(x.sayfa || '').split('/')[0]; return KLASOR[f] || f || 'Akademi';
  }

  function gitOge(x) {
    if (x.vg) {
      const V = W.__abVurgu; if (V && V.git && V.liste().some((o) => o.id === x.vg)) { V.git(x.vg); return; }
      try { sessionStorage.setItem('ab:vg-git', x.vg); location.href = new URL(x.u || x.sayfa, KOK).href; } catch (e) { /* yok */ }
      return;
    }
    git({ kim: x.kim[0], tur: x.tur, sayfa: x.sayfa, hedef: x.hedef, rota: x.rota });
  }
  /* sırayla gez: listedeki bloklar arasında ‹ › (sayfalar arası sürer) */
  const gezAl = () => { try { const G = JSON.parse(sessionStorage.getItem(GEZ) || 'null'); return G && G.L && G.L.length ? G : null; } catch (e) { return null; } };
  const gezYaz = (G) => { try { if (G) sessionStorage.setItem(GEZ, JSON.stringify(G)); else sessionStorage.removeItem(GEZ); return true; } catch (e) { return false; } };
  function gezKonum(P) {   // altta duran düğme çubuğunun üstüne otur (içerik denetimlerini örtme)
    if (!P.isConnected) return;
    const H = W.innerHeight; let alt = 12;
    [0.12, 0.5, 0.88].forEach((o) => {
      let e = d.elementsFromPoint(W.innerWidth * o, H - 22).find((n) => !P.contains(n)), bar = null;
      while (e && e !== d.body && e !== d.documentElement) { const r = e.getBoundingClientRect(); if (r.height > H * 0.22) break; if (r.bottom > H - 30) bar = e; e = e.parentElement; }
      if (bar && (bar.matches('button, a') || bar.querySelector('button, a'))) alt = Math.max(alt, H - bar.getBoundingClientRect().top + 8);
    });
    P.style.bottom = 'calc(env(safe-area-inset-bottom, 0px) + ' + Math.round(alt) + 'px)';
  }
  function gezCiz() {
    let P = d.getElementById('abif-gez'); const G = gezAl();
    if (!G || (W.top === W && d.querySelector('iframe.ab-kabuk'))) { if (P) P.remove(); return; }
    stil(); gorStil();
    if (!P) { P = d.createElement('div'); P.id = 'abif-gez'; P.className = 'abi-ui'; P.setAttribute('data-abkisim', 'yok'); P.setAttribute('data-abmenu', 'yok'); (d.body || d.documentElement).appendChild(P); }
    P.textContent = '';
    const dg = (y, ad, fn) => { const b = d.createElement('button'); b.type = 'button'; b.textContent = y; b.setAttribute('aria-label', ad); b.onclick = fn; P.appendChild(b); };
    const yur = (n) => { const H = gezAl(); if (!H) { gezCiz(); return; } H.i = (H.i + n + H.L.length) % H.L.length; gezYaz(H); gezCiz(); gitOge(H.L[H.i]); };
    dg('‹', 'Önceki işaretli blok', () => yur(-1));
    const s = d.createElement('span'); s.textContent = G.ad + ' · ' + (G.i + 1) + '/' + G.L.length; P.appendChild(s);
    dg('›', 'Sonraki işaretli blok', () => yur(1));
    dg('✕', 'Gezinmeyi kapat', () => { gezYaz(null); gezCiz(); });
    gezKonum(P); setTimeout(() => gezKonum(P), 900);
  }
  function gezBaslat(L, i, ad) {
    const kisa = L.slice(0, 200).map((x) => ({ tur: x.tur, sayfa: x.sayfa, hedef: x.hedef, rota: x.rota, vg: x.vg, u: x.u, kim: x.kim.slice(0, 1) }));
    const n = Math.max(0, i); if (!gezYaz({ L: kisa, i: n, ad })) return;
    gezCiz(); gitOge(kisa[n]);
  }

  let GMOD = null; const GACIK = new Set();   // GACIK: uygulamada kullanıcının açıp kapadığı üst kutu · GKAP: kapattığı gruplar ve öğeler (hepsi açık gelir, kapatılan kapalı kalır)
  const KAPALI = 'ab.isaret.kapali', GKAP = new Set((() => { try { const x = JSON.parse(localStorage.getItem(KAPALI) || '[]'); return Array.isArray(x) ? x : []; } catch (e) { return []; } })());
  const kapYaz = () => { try { localStorage.setItem(KAPALI, JSON.stringify(Array.from(GKAP).slice(-300))); } catch (e) { /* yok */ } };
  const GDAHA = new Map();   // grup → kaç öğe gösteriliyor
  function gorStil() {
    if (d.getElementById('abif-stil')) return;
    const s = d.createElement('style'); s.id = 'abif-stil';
    s.textContent = `
.abif{margin:0 0 14px;font:400 16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1d1d1f;text-align:left}
.abif button{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1d1d1f;cursor:pointer;border:0;background:#f2f2f7;border-radius:999px;padding:7px 13px;margin:0;width:auto;min-height:0;box-shadow:none}
.abif.abif summary{font-size:16px;font-weight:400;padding:0;cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;min-height:42px;margin:0}
.abif summary::-webkit-details-marker{display:none}
.abif.abif details>summary::before{transform:none;content:'›';color:#8e8e93;width:10px;height:auto;flex:none;transition:transform .15s;border:0;background:none;margin:0;padding:0;position:static;font:400 17px/1 system-ui,sans-serif}
.abif.abif summary::after{content:none}
.abif summary::marker{content:''}
.abif details{margin:0;padding:0;border:0;background:none;box-shadow:none}
.abif.abif details[open]>summary::before{transform:rotate(90deg)}
.abif small{color:#8e8e93;font-size:13px;font-weight:400}
.abif i{font-style:normal}
.abif .abif-dis{background:#fff;border-radius:16px;box-shadow:0 1px 3px rgba(15,23,42,.08),0 0 0 .5px rgba(15,23,42,.12);padding:4px 14px}
.abif-mini{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;margin-left:auto}
.abif .abif-mini button,.abif .abif-cip{display:inline-flex;align-items:center;gap:5px;padding:5px 10px}
.abif-ust,.abif-suz{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.abif button[aria-pressed=true]{background:#1d1d1f;color:#fff}
.abif .abif-cip[aria-pressed=true]{background:var(--r,#1d1d1f);color:#fff}
.abif .abif-cip[aria-pressed=true] small{color:#fff}
.abif .abif-g{border-top:.5px solid rgba(60,60,67,.18);padding:3px 0}
.abif-g>summary b{font-weight:650;white-space:nowrap}
.abif-ozet{color:#8e8e93;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}
.abif h4{margin:14px 0 4px 18px;font:600 12.5px/1.4 system-ui,sans-serif;letter-spacing:.02em;color:#8e8e93;text-transform:none}
.abif .abif-o{margin-left:18px}
.abif-em{flex:none;display:inline-flex;gap:2px;font-size:15px}
.abif-ad{min-width:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.abif-o[open]>summary .abif-ad{white-space:normal}
.abif-blok{margin:4px 0 8px 18px;padding:10px 14px;background:#fbfbfd;border-left:3px solid var(--r,#0a84ff);border-radius:10px;font-size:17px;line-height:1.65;overflow-x:auto;overflow-wrap:anywhere}
.abif-blok p{margin:0 0 8px}.abif-blok p:last-child,.abif-blok ul:last-child{margin-bottom:0}.abif-blok ul{margin:0 0 8px;padding-left:20px}
.abif-blok math[display=block]{display:block;margin:6px 0}
.abif-eylem{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px 18px}
.abif .abif-eylem .abif-ana{background:#0a84ff;color:#fff}
.abif-yok,.abif-soluk{color:#8e8e93;margin:8px 0}
.abif .abif-not{margin:0 0 8px;padding:8px 12px;border-radius:10px;background:#fff8e6;font-size:16.5px;line-height:1.5;white-space:pre-wrap}
.abif .abif-res{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}.abif .abif-res img{display:block;max-width:100%;max-height:300px;width:auto;height:auto;border-radius:10px;box-shadow:0 0 0 .5px rgba(15,23,42,.25)}
.abif-sd{flex:none;display:inline-flex;gap:2px;align-items:flex-end;height:14px}.abif-sd i{width:5px;border-radius:2px;background:var(--r,#8e8e93)}
.abif .abif-ara{box-sizing:border-box;flex:1 1 180px;min-width:0;height:38px;margin:0;padding:0 14px;border:0;border-radius:999px;background:#f2f2f7;color:#1d1d1f;font:400 16px/1.3 system-ui,sans-serif}
.abif .abif-daha{margin:6px 0 10px 18px}
.abv-p-ifade{padding:4px 2px 12px}
#abif-gez{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 12px);z-index:${Z};display:flex;align-items:center;gap:2px;padding:4px;border-radius:999px;background:rgba(255,255,255,.95);box-shadow:0 6px 20px rgba(15,23,42,.18),0 0 0 .5px rgba(15,23,42,.18);font:500 14px/1 system-ui,sans-serif;color:#1d1d1f;white-space:nowrap}
#abif-gez button{border:0;background:transparent;width:42px;height:38px;border-radius:999px;font-size:20px;cursor:pointer;color:#1d1d1f;margin:0;padding:0}
#abif-gez button:hover{background:#f2f2f7}
#abif-gez span{padding:0 4px;max-width:46vw;overflow:hidden;text-overflow:ellipsis}
`;
    (d.head || d.documentElement).appendChild(s);
  }
  /* İfadelerim görünümü: kap içine kurulur → { ara(q), sil() } · ayar { katla, basa, bu, ara, isaret } */
  function gorunum(kap, ayar) {
    stil(); gorStil(); ayar = ayar || {};
    if (!GMOD) { try { GMOD = localStorage.getItem(GOR) || 'isaret'; } catch (e) { GMOD = 'isaret'; } }
    const S = { suz: {}, bu: !!ayar.bu, ara: ayar.ara || '' };
    (dizi(ayar.isaret) || []).forEach((k) => { S.suz[k] = 1; });
    const kok = d.createElement('div'); kok.className = 'abif'; kok.setAttribute('data-abkisim', 'yok'); kok.setAttribute('data-abmenu', 'yok');
    if (ayar.basa) kap.insertBefore(kok, kap.firstChild); else kap.appendChild(kok);
    const el = (t, c, y) => { const e = d.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; if (t === 'details') e.setAttribute('data-h7-acik', ''); return e; };   // h7: uygulama yeni açık <details>'i kapatmasın, durumu biz tutuyoruz
    const dugme = (c, y, fn) => { const b = el('button', c, y); b.type = 'button'; b.onclick = fn; return b; };
    let zm = 0, bagli = false;
    const tazele = () => { clearTimeout(zm); zm = setTimeout(() => ciz(), 90); };
    const OLAY = ['abisaret:degisti', 'abisaret:yenilendi', 'abvurgu'];
    const dur = () => { clearTimeout(zm); OLAY.forEach((o) => d.removeEventListener(o, tazele)); };

    const degistir = (capa, x) => {
      if (x.vg) {
        const V = W.__abVurgu; if (!V || !V.isaretVer) return;
        sec(capa, x.im).then((id) => { if (id == null) return; const var_ = x.im.indexOf(id) >= 0; V.isaretVer(x.vg, var_ ? null : id, var_ ? id : undefined); tazele(); });
      } else isaretle(capa, { tur: x.tur, hedef: x.hedef, sayfa: x.sayfa, baslik: x.baslik, rota: x.rota }).then(tazele);
    };
    const kaldirOge = (x) => { if (x.vg) { const V = W.__abVurgu; if (V && V.isaretVer) V.isaretVer(x.vg, null); } else kaldir(x.kim); tazele(); };

    const satir = (x, g, sirayla) => {
      const O = el('details', 'abif-o'), s = el('summary'), em = el('span', 'abif-em'), anahtar = 'o:' + g.k + '|' + x.a; O.dataset.k = anahtar;
      x.im.forEach((k) => { const t = al(k); if (t) em.appendChild(el('i', '', t.emoji)); });
      s.appendChild(em); s.appendChild(el('span', 'abif-ad', baslikOf(x)));
      if (x.sd && x.sd !== 2) { const c = el('span', 'abif-sd'), t = al(x.im[0]); c.title = x.sd === 3 ? 'Çok' : 'Az'; if (t) c.style.setProperty('--r', t.renk); for (let i = 1; i <= x.sd; i++) { const q = el('i'); q.style.height = 4 + i * 3 + 'px'; c.appendChild(q); } s.appendChild(c); }
      O.appendChild(s);
      const doldur = () => {
        if (O.dataset.dolu) return; O.dataset.dolu = '1';
        const k = el('div', 'abif-blok'), t0 = al(x.im[0]); if (t0) k.style.setProperty('--r', t0.renk);
        if (x.yazi) k.appendChild(el('p', 'abif-not', x.yazi));
        if (x.g && x.g.length) { const f = el('div', 'abif-res'); x.g.forEach((q) => { const im = el('img'); im.src = q.k; im.alt = 'İşaretlenen kısmın görüntüsü'; f.appendChild(im); if (W.AbRobot && W.AbRobot.resim) W.AbRobot.resim(q.id).then((u) => { if (u) im.src = u; }, () => {}); }); k.appendChild(f); }
        if (x.ic && !(x.g && x.g.length && /^<p><i>▭ Şekil/.test(x.ic))) k.appendChild(guvenli(x.ic)); else if (x.g && x.g.length) { /* görüntü yeter */ } else if (x.alinti) k.appendChild(el('p', '', x.alinti)); else k.appendChild(el('p', 'abif-soluk', 'Blok, «Yerine git» ile sayfasına bir kez gidince burada görünür.'));
        O.appendChild(k);
        if (x.im.indexOf('robot') >= 0 && W.AbRobot) { const rb = x.vg ? { kim: 'vg:' + x.vg } : bul({ hedef: x.hedef, sayfa: x.sayfa }).filter((o) => o.isaret === 'robot')[0], oz = rb && W.AbRobot.ozet(rb.kim); if (oz) O.appendChild(oz); }   // yazdıkların + görüntüler + durum
        const a = el('div', 'abif-eylem');
        if (x.sayfa || x.vg) a.appendChild(dugme('abif-ana', 'Yerine git ›', () => { panelKapat(); gitOge(x); }));
        if (sirayla.length > 1) a.appendChild(dugme('', 'Sırayla gez ‹ ›', () => { panelKapat(); gezBaslat(sirayla, sirayla.indexOf(x), (g.ik ? g.ik + ' ' : '') + g.ad); }));
        a.appendChild(dugme('', 'İfade…', (e) => degistir(e.currentTarget, x)));
        if (!x.vg && W.AbRobot && W.AbRobot.not && x.im[0] !== 'robot') a.appendChild(dugme('', x.yazi ? 'Notu düzelt' : 'Not ekle', (e) => { const L = bul({ tur: x.tur, hedef: x.hedef, sayfa: x.sayfa }).filter((o) => o.isaret === x.im[0]); W.AbRobot.not(L, e.currentTarget); }));
        a.appendChild(dugme('', 'Kaldır', () => kaldirOge(x)));
        O.appendChild(a);
      };
      O.addEventListener('toggle', () => { if (O.open) { if (GKAP.delete(anahtar)) kapYaz(); doldur(); } else if (!GKAP.has(anahtar)) { GKAP.add(anahtar); kapYaz(); } });
      if (!GKAP.has(anahtar)) { O.open = true; doldur(); }
      return O;
    };

    function ciz() {
      if (kok.isConnected) bagli = true; else if (bagli) { dur(); return; }
      const hepsi = ogeler(), ak = S.ara.trim().toLocaleLowerCase('tr'), say_ = {};
      hepsi.forEach((x) => x.im.forEach((k) => { say_[k] = (say_[k] || 0) + 1; }));
      const sz = Object.keys(S.suz).filter((k) => say_[k]);
      const dersler = new Map(); hepsi.forEach((x) => { const a = dersAdi(x); dersler.set(a, (dersler.get(a) || 0) + 1); }); if (S.ders && !dersler.has(S.ders)) S.ders = '';
      const gor = hepsi.filter((x) => (!S.ders || dersAdi(x) === S.ders) && (!sz.length || x.im.some((k) => S.suz[k])) && (!S.bu || x.sayfa === SAYFA)
        && (!ak || (baslikOf(x) + ' ' + (x.sb || '') + ' ' + dersAdi(x) + ' ' + x.im.map((k) => (al(k) || {}).ad || '').join(' ') + ' ' + (x.yazi || '') + ' ' + (x.ic || x.alinti || '').replace(/<[^>]*>/g, ' ')).toLocaleLowerCase('tr').indexOf(ak) >= 0));
      (S.ac || []).forEach((k) => { GKAP.delete(k); if (k === '*') GACIK.add(k); }); S.ac = null;
      const imlec = kok.contains(d.activeElement) && d.activeElement.classList.contains('abif-ara') ? d.activeElement.selectionStart : -1;
      kok.textContent = '';
      let govde = kok;
      if (ayar.katla) {   // kapalı gelir; kapalıyken simge + sayı özeti (simgeye dokun: o ifade açılır)
        const D = el('details', 'abif-dis'), s = el('summary'), mini = el('span', 'abif-mini'); D.dataset.k = '*';
        s.appendChild(el('b', '', 'İfadelerim')); s.appendChild(el('small', '', String(hepsi.length)));
        liste().filter((t) => say_[t.id]).sort((a, b) => sira(a.id) - sira(b.id)).forEach((t) => {
          const b = dugme('', '', (e) => { e.preventDefault(); e.stopPropagation(); S.suz = {}; S.suz[t.id] = 1; GMOD = 'isaret'; S.ac = ['*', 'g:' + t.id]; ciz(); });
          b.title = t.ad; b.setAttribute('aria-label', t.ad); b.appendChild(el('i', '', t.emoji)); b.appendChild(el('small', '', String(say_[t.id]))); mini.appendChild(b);
        });
        s.appendChild(mini); D.appendChild(s); D.open = !GKAP.has('*') || !!ak;
        D.addEventListener('toggle', () => { if (D.open) { if (GKAP.delete('*')) kapYaz(); } else if (!GKAP.has('*')) { GKAP.add('*'); kapYaz(); } });
        kok.appendChild(D); govde = D;
      }
      if (!hepsi.length) { govde.appendChild(el('p', 'abif-yok', 'Henüz ifade yok · bir kısma dokunup «İşaretle» ile simge bırak')); return; }
      const ust = el('div', 'abif-ust');
      [['isaret', 'İfadeye göre'], ['ders', 'Derse göre']].forEach(([m, ad]) => {
        const b = dugme('', ad, () => { GMOD = m; try { localStorage.setItem(GOR, m); } catch (e) { /* yok */ } ciz(); });
        b.setAttribute('aria-pressed', GMOD === m ? 'true' : 'false'); ust.appendChild(b);
      });
      if (hepsi.some((x) => x.sayfa === SAYFA)) { const b = dugme('', 'Bu sayfa', () => { S.bu = !S.bu; ciz(); }); b.setAttribute('aria-pressed', S.bu ? 'true' : 'false'); ust.appendChild(b); }
      if (!ayar.araDis) { const q = el('input', 'abif-ara'); q.type = 'search'; q.placeholder = 'Ara: konu, ders, not, işaret adı'; q.setAttribute('aria-label', 'İfadelerde ara'); q.value = S.ara; q.addEventListener('input', () => { S.ara = q.value; tazele(); }); ust.appendChild(q); if (imlec >= 0) setTimeout(() => { q.focus({ preventScroll: true }); try { q.setSelectionRange(imlec, imlec); } catch (e) { /* yok */ } }, 0); }
      const tum = dugme('', GKAP.size > (GKAP.has('*') ? 1 : 0) ? 'Hepsini aç' : 'Hepsini kapat', () => { const kapa = !(GKAP.size > (GKAP.has('*') ? 1 : 0)), y = GKAP.has('*'); GKAP.clear(); if (y) GKAP.add('*'); if (kapa) kok.querySelectorAll('.abif-g[data-k],.abif-o[data-k]').forEach((x) => { if (x.classList.contains('abif-o')) GKAP.add(x.dataset.k); }); kapYaz(); ciz(); }); ust.appendChild(tum);
      govde.appendChild(ust);
      const cips = el('div', 'abif-suz');
      liste().filter((t) => say_[t.id]).sort((a, b) => sira(a.id) - sira(b.id)).forEach((t) => {
        const b = dugme('abif-cip', '', () => { if (S.suz[t.id]) delete S.suz[t.id]; else { S.suz[t.id] = 1; S.ac = ['g:' + t.id]; } ciz(); });
        b.title = t.ad; b.setAttribute('aria-label', t.ad); b.setAttribute('aria-pressed', S.suz[t.id] ? 'true' : 'false'); b.style.setProperty('--r', t.renk);
        b.appendChild(el('i', '', t.emoji)); b.appendChild(el('small', '', String(say_[t.id]))); cips.appendChild(b);
      });
      govde.appendChild(cips);
      if (dersler.size > 1) { const dc = el('div', 'abif-suz'); Array.from(dersler.keys()).sort((a, b) => a.localeCompare(b, 'tr')).forEach((a) => { const b = dugme('abif-cip', '', () => { S.ders = S.ders === a ? '' : a; ciz(); }); b.append(el('span', '', a), el('small', '', String(dersler.get(a)))); b.setAttribute('aria-pressed', S.ders === a ? 'true' : 'false'); dc.appendChild(b); }); govde.appendChild(dc); }
      if (!gor.length) { govde.appendChild(el('p', 'abif-yok', 'Bu süzgeçte ifade yok')); return; }
      const G = new Map();
      const grupla = (k, ad, ik, x) => { let g = G.get(k); if (!g) G.set(k, g = { k, ad, ik, L: [] }); g.L.push(x); };
      if (GMOD === 'ders') gor.forEach((x) => grupla('d:' + dersAdi(x), dersAdi(x), '', x));
      else gor.forEach((x) => x.im.forEach((k) => { const t = al(k); if (t && (!sz.length || S.suz[k])) grupla('g:' + k, t.ad, t.emoji, x); }));
      Array.from(G.values()).sort(GMOD === 'ders' ? (a, b) => a.ad.localeCompare(b.ad, 'tr') : (a, b) => sira(a.k.slice(2)) - sira(b.k.slice(2))).forEach((g) => {
        const D = el('details', 'abif-g'), s = el('summary'); D.dataset.k = g.k;
        if (g.ik) s.appendChild(el('i', '', g.ik));
        s.appendChild(el('b', '', g.ad)); s.appendChild(el('small', '', String(g.L.length)));
        s.appendChild(el('span', 'abif-ozet', g.L.slice(0, 3).map((x) => kirp(baslikOf(x), 34)).join(' · ')));
        D.appendChild(s);
        const doldur = () => {
          if (D.dataset.dolu) return; D.dataset.dolu = '1';
          const alt = new Map();
          g.L.forEach((x) => { const ad = sayfaAdi(x), a = GMOD === 'ders' ? (ad || 'Sayfa') : dersAdi(x) + (ad ? ' · ' + ad : ''); if (!alt.has(a)) alt.set(a, []); alt.get(a).push(x); });
          const sirayla = [].concat.apply([], Array.from(alt.values()));
          const sinir = GDAHA.get(g.k) || 8; let n = 0;
          alt.forEach((L, a) => { if (n >= sinir) return; D.appendChild(el('h4', '', a)); L.forEach((x) => { if (n++ < sinir) D.appendChild(satir(x, g, sirayla)); }); });
          if (sirayla.length > sinir) D.appendChild(dugme('abif-daha', (sirayla.length - sinir) + ' tane daha', () => { GDAHA.set(g.k, sinir + 24); ciz(); }));
        };
        D.addEventListener('toggle', () => { if (D.open) { if (GKAP.delete(g.k)) kapYaz(); doldur(); } else if (!GKAP.has(g.k)) { GKAP.add(g.k); kapYaz(); } });
        if (!GKAP.has(g.k)) { D.open = true; doldur(); }
        govde.appendChild(D);
      });
    }
    OLAY.forEach((o) => d.addEventListener(o, tazele));
    ciz();
    return { ara: (q) => { S.ara = String(q || ''); ciz(); }, sil: () => { dur(); kok.remove(); } };
  }
  /* uygulamadaki Benim › Notlarım ekranına kendiliğinden yerleşir */
  if (SAYFA === '/' || SAYFA.indexOf('akademi') === 0) {
    let bek = 0;
    const tak = () => {
      bek = 0;
      const k = d.querySelector('[data-isaret-liste]'); if (!k || k.querySelector(':scope > .abif')) return;
      const a = k.querySelector('input[type=search]'), H = gorunum(k, { katla: true, basa: true, araDis: !!a });
      if (a) { a.addEventListener('input', () => H.ara(a.value)); if (a.value) H.ara(a.value); }
    };
    new MutationObserver(() => { if (!bek) bek = setTimeout(tak, 150); }).observe(d.documentElement, { childList: true, subtree: true });
    setTimeout(tak, 600);
  }
  setTimeout(gezCiz, 300); W.addEventListener('load', () => { gezCiz(); setTimeout(gezCiz, 1500); });

  W.AbIsaret = {
    surum: 2, liste, al, koy, kaldir, ek, hizli, bul, hedefte, say, sec, isaretle, rozet, ekle, cikar, panel, git, anlik, tamamla, gorunum, ifadeSay,
    sayfa: () => SAYFA,
    kapat: () => { secKapat(null); panelKapat(); },
  };
  /* 🤖: ortak/robot.js parola girilmiş cihazda boşta yüklenir; daha önce işaret konursa hemen yüklenip o işarete açılır */
  if (ROBOT() && !W.AbRobot) {
    let istendi = false; const bek = [];
    const yukle = () => { if (istendi) return; istendi = true; const s = d.createElement('script'); s.src = KOK + 'ortak/robot.js?v=r3'; s.async = true; s.onload = () => { d.removeEventListener('abisaret:degisti', once); const g = bek.pop(); if (g && W.AbRobot) W.AbRobot._kur(g, null); }; s.onerror = () => { istendi = false; }; (d.head || d.documentElement).appendChild(s); };
    const once = (e) => { const D = e.detail || {}, g = Array.isArray(D.girdi) ? D.girdi[0] : D.girdi; if (g && g.isaret === 'robot' && D.eylem !== 'kaldir') { bek.push(g); yukle(); } };
    d.addEventListener('abisaret:degisti', once);
    (W.requestIdleCallback || ((f) => setTimeout(f, 900)))(yukle, { timeout: 3500 });
  }
  olay('abisaret:hazir', { surum: 1 });
})();
