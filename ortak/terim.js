/* ortak/terim.js — AbTerim (ETKILESIM-TASARIM §3, iz A2, 3 Ara 2026): her formülde her terim etkileşimli.
   Terime bas → kart: ① ad (TR) ② İngilizce ③ birim hemen; ④ gerçek olay ⑤ benzer kavramdan farkı ⑥ «Soruda böyle geçer» (TR + EN kalıp)
   aynı terime (ya da karttaki sıradaki çipe) her basışta sırayla açılır, açılan açık kalır. Alt satır: İlgili (sorular · kavramlar · formüller) · Pencerede aç.
   Masada kart terimin yanında (terimi örtmez), telefonda alttan sayfa; Esc / dışarı dokunuş kapatır. İmleç 250 ms bekleyince mini ipucu «ad · EN · birim».
   Terim bulma: a) işaretli ([data-terim], formül içinde t-<id> sınıfı, sar() çıktısı .abt) · b) AbTerim.sar(tex, terimler) ile çizimden önce sarılan KaTeX ·
   c) işaretsiz KaTeX / MathJax (SVG + CHTML): tanımlayıcı atomlar (harf + alt / üst simge + aksan, Δx öbeği) → ders sözlüğünün sembol dizini;
   çözülemeyen atom «Bu terimin kartı hazırlanıyor» + «Sitede ara» ve localStorage ab:terim-eksik listesine girer · d) resim formül: [data-ab-terimler] şeridi.
   Veri: ortak/terim/<ders>.json (tembel; üretici _ATMOSFER-AKADEMI/tools/terim_uret.mjs). MutationObserver sonradan eklenen formülleri boşta bağlar.
   API: tara · bul · ac · kapat · ilgili · ara · sar · ekle (sayfa içi veri) · cozucu · ders · ad · liste · karsilastir · eksik · veri · sade · katexSecenek.
   Saf JS, bağımlılıksız; kalıcı görünür öğe eklemez (kart ve ipucu yalnız istek üzerine). */
(function () {
  'use strict';
  if (window.AbTerim) return;
  const W = window, d = document, H = d.documentElement;
  const betik = (d.currentScript && d.currentScript.src) || ([...d.scripts].map((s) => s.src).find((s) => /ortak\/terim\.js/.test(s)) || '');
  const ORTAK = betik ? betik.replace(/terim\.js[^/]*$/, '') : new URL('ortak/', location.href).href;
  const KOK = ORTAK.replace(/ortak\/$/, '');
  const SURUM = (/[?&]v=([^&#]+)/.exec(betik) || [])[1] || '1';
  const Z_KART = 2147482500, Z_IP = 2147482600;

  // ---------------------------------------------------------------- sembol anahtarı (terim_uret.mjs ile BİREBİR aynı)
  const ALT_H = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '₊': '+', '₋': '-', '₌': '=', '₍': '(', '₎': ')', 'ₐ': 'a', 'ₑ': 'e', 'ₒ': 'o', 'ₓ': 'x', 'ₕ': 'h', 'ₖ': 'k', 'ₗ': 'l', 'ₘ': 'm', 'ₙ': 'n', 'ₚ': 'p', 'ₛ': 's', 'ₜ': 't', 'ᵢ': 'i', 'ᵣ': 'r', 'ᵤ': 'u', 'ᵥ': 'v', 'ⱼ': 'j' };
  const UST_H = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-', 'ⁿ': 'n', 'ⁱ': 'i' };
  const YUNAN = { 'Δ': 'Delta', 'δ': 'delta', 'σ': 'sigma', 'Σ': 'Sigma', 'ε': 'epsilon', 'ϵ': 'epsilon', 'Λ': 'Lambda', 'λ': 'lambda', 'φ': 'phi', 'ϕ': 'phi', 'Φ': 'Phi', 'ρ': 'rho', 'θ': 'theta', 'Θ': 'Theta', 'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'Γ': 'Gamma', 'μ': 'mu', 'π': 'pi', 'Π': 'Pi', 'τ': 'tau', 'ω': 'omega', 'Ω': 'Omega', 'ψ': 'psi', 'Ψ': 'Psi', 'η': 'eta', 'ν': 'nu', 'κ': 'kappa', 'χ': 'chi', 'ζ': 'zeta', 'ξ': 'xi', 'ϑ': 'theta', 'ϱ': 'rho', 'ς': 'sigma', 'ℓ': 'ell', '∇': 'nabla', '∂': 'partial' };
  function sade(s) {
    let t = String(s == null ? '' : s).normalize('NFD');
    let o = '';
    const ch = [...t];
    for (let i = 0; i < ch.length; i++) {
      const c = ch[i], cp = c.codePointAt(0);
      if (c === '̄' || c === '̅' || c === '¯' || c === 'ˉ') { const m = /(\\[A-Za-z]+|[^\s{}])$/.exec(o); if (m) o = o.slice(0, m.index) + '\\bar{' + m[1] + '}'; continue; }
      if (c === '̇') { const m = /(\\[A-Za-z]+|[^\s{}])$/.exec(o); if (m) o = o.slice(0, m.index) + '\\dot{' + m[1] + '}'; continue; }
      if (c === '̂') { const m = /(\\[A-Za-z]+|[^\s{}])$/.exec(o); if (m) o = o.slice(0, m.index) + '\\hat{' + m[1] + '}'; continue; }
      if (ALT_H[c]) { let a = ''; while (i < ch.length && ALT_H[ch[i]]) { a += ALT_H[ch[i]]; i++; } i--; o += '_{' + a + '}'; continue; }
      if (UST_H[c]) { let a = ''; while (i < ch.length && UST_H[ch[i]]) { a += UST_H[ch[i]]; i++; } i--; o += '^{' + a + '}'; continue; }
      if (cp >= 0x1d400 && cp <= 0x1d7ff) { const n = c.normalize('NFKC'); o += YUNAN[n] ? '\\' + YUNAN[n] + ' ' : n; continue; }
      if (YUNAN[c]) { o += '\\' + YUNAN[c] + ' '; continue; }
      if (c === '·' || c === '⋅' || c === '×') { o += '\\cdot '; continue; }
      if (c === '−' || c === '–') { o += '-'; continue; }
      o += c;
    }
    o = o.normalize('NFC')
      .replace(/\\(?:left|right|displaystyle|textstyle|limits)\b/g, '')
      .replace(/\\(?:mathrm|text|mathit|operatorname|textrm|mathsf|textit|boldsymbol|mathbf|bm)\s*\{([^{}]*)\}/g, '$1')
      .replace(/\\overline\s*\{/g, '\\bar{').replace(/\\(?:widebar)\s*\{/g, '\\bar{')
      .replace(/\\(varepsilon|epsilon)\b/g, '\\epsilon ').replace(/\\varphi\b/g, '\\phi ').replace(/\\vartheta\b/g, '\\theta ').replace(/\\varrho\b/g, '\\rho ')
      .replace(/\\[dt]frac\b/g, '\\frac')
      .replace(/\\[,;:!> ]/g, '').replace(/~/g, '')
      .replace(/\\bar\s*([A-Za-z0-9])/g, '\\bar{$1}').replace(/\\(dot|hat|tilde|vec)\s*([A-Za-z0-9])/g, '\\$1{$2}')
      .replace(/\s+/g, '');
    o = o.replace(/([_^])\{([A-Za-z0-9])\}/g, '$1$2').replace(/([_^])\{(\\[A-Za-z]+)\}/g, '$1$2');
    while (/^\{([^{}]*)\}$/.test(o)) o = o.slice(1, -1);
    return o;
  }
  function anahtarlar(s) {
    const K = new Set();
    const pp = String(s == null ? '' : s).split(/,\s+|\s+ve\s+|;\s*|\s+\/\s+|\s+ya da\s+|\s+or\s+/).map((x) => x.trim()).filter(Boolean);
    for (const p of pp) {
      if (p.length > 24 || /^[\d.,\s]+$/.test(p) && p.length > 8) continue;
      const k = sade(p); if (k) K.add(k);
      let m = /^(.+?)\(([^()]{1,6})\)$/.exec(p); if (m) { const b = sade(m[1]); if (b) K.add(b); }
      m = /^([^/]{1,6})\/([^/]{1,6})$/.exec(p); if (m) K.add(sade(`\\frac{${m[1]}}{${m[2]}}`));
      m = /^±(.+)$/.exec(p); if (m) K.add(sade(m[1]));
      // düz yazılmış alt simge: «Qp», «Qin», «Ia» → formülde Q_{p}, Q_{in}, I_{a} (birim / boyutsuz sayı / işlev adları hariç)
      m = /^([A-Z])([a-z]{1,3}|\d{1,2})$/.exec(p); if (m && !DUZ_ALT_DEGIL.test(p)) K.add(sade(`${m[1]}_{${m[2]}}`));
    }
    return [...K].filter((k) => k && k.length <= 40);
  }
  const DUZ_ALT_DEGIL = /^(Pa|Hz|Wb|Wh|Ah|Re|Fr|Pr|Nu|Ri|Ro|Sc|Sh|Le|Gr|Ra|Bo|Ek|St|Pe|Kn|We|Da|Ec|Ja|Bi|Fo|Gz|Max|Min|Exp|Log|Ln|Sin|Cos|Tan|Lim|Det|Var|Cov)$/;
  // üs tabanı e (e^{−t/k}, e^{−1}) buhar basıncı değil Euler sayısıdır: atom anahtarı \exp (ders verisinde sabit/e)
  const EULER = '\\exp';
  // sınıf adına güvenli anahtar (sar() → \htmlClass{abt abk-…})
  const anahtarKodla = (k) => [...String(k)].map((c) => (/[A-Za-z0-9]/.test(c) ? c : '_' + c.codePointAt(0).toString(36) + '_')).join('');
  const anahtarCoz = (k) => String(k).replace(/_([0-9a-z]+)_/g, (_, n) => String.fromCodePoint(parseInt(n, 36)));

  // ---------------------------------------------------------------- yardımcılar
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const oku = (a) => { try { return JSON.parse(localStorage.getItem(a) || 'null'); } catch (e) { return null; } };
  const yaz = (a, v) => { try { localStorage.setItem(a, JSON.stringify(v)); } catch (e) { /* depolama kapalı */ } };
  const azHareket = () => { try { if (localStorage.getItem('ab:hareket') === 'az') return true; } catch (e) { /* yok */ } return !!(W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
  const bosta = W.requestIdleCallback ? (f) => W.requestIdleCallback(f, { timeout: 900 }) : (f) => setTimeout(() => f({ timeRemaining: () => 8 }), 60);
  const sayfaKipi = () => { const w = H.clientWidth || innerWidth; return w <= 640 || (!!(W.matchMedia && matchMedia('(pointer: coarse)').matches) && w < 900); };
  function koyuMu() {
    const t = H.dataset.theme || H.dataset.tema || '';
    if (/^(dark|koyu)$/i.test(t) || H.classList.contains('dark') || H.classList.contains('koyu')) return true;
    if (/^(light|acik)$/i.test(t)) return false;
    try {
      for (const el of [d.body, H]) {
        if (!el) continue;
        const m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(el).backgroundColor || ''); if (!m) continue;
        const p = m[1].split(/[\s,/]+/).map(Number); if (p.length > 3 && p[3] < 0.5) continue;
        return 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2] < 110;
      }
    } catch (e) { /* yok */ }
    return false;
  }
  // asıl pencere: tam ekran kabuğunda (ortak/kabuk.js) kabuk çerçevesi («abkabuk») sayfanın asıl belgesidir → kendisi; onun içindeki çerçeveler ona, öbürleri üst belgeye sorar
  const ustW = () => { try { const T = W.top; if (T && T !== W && T.document) { if (W.name === 'abkabuk' && W.parent === T) return W; if (T.document.documentElement.classList.contains('ab-kabuk-acik')) { const k = T.frames.abkabuk; if (k && k !== W && k.document) return k; } return T; } } catch (e) { /* başka köken */ } return W; };
  const ustAl = (ad) => { try { const w = ustW(); if (w[ad]) return w[ad]; } catch (e) { /* başka köken */ } return W[ad] || null; };
  const IK = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${p}</svg>`;
  const SIMGE = {
    x: IK('<path d="M6 6l12 12M18 6L6 18"/>'),
    pn: IK('<rect x="3.5" y="7.5" width="13" height="13" rx="2.2"/><path d="M10 3.5h10.5V14"/>'),
    ilg: IK('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'),
    ara: IK('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.6-4.6"/>'),
    ok: IK('<path d="M9 6l6 6-6 6"/>'),
  };

  // ---------------------------------------------------------------- ders
  const DERS_ES = { 'mto-351': 'mto316', 'mto-323': 'mto323', 'mto-302': 'mto302e', 'mto-303': 'mto303e', 'mto-229': 'mto342e', 'mto-388': 'mto388', 'mto229e': 'mto342e', 'mto229': 'mto342e', 'mto302': 'mto302e', 'mto303': 'mto303e', 'mto342': 'mto342e', 'mto351': 'mto316' };
  const YOL_ES = [[/\/hec-hms\//, 'mto316'], [/\/sinoptik-brifing\//, 'mto302e'], [/\/harita-okulu\//, 'mto302e'], [/\/cfd-temelleri\//, 'mto303e'], [/\/cbs\//, 'mto388']];
  const dersNorm = (x) => {
    x = String(x == null ? '' : x).toLowerCase().replace(/\s+/g, '').trim(); if (!x) return '';
    if (DERS_ES[x]) return DERS_ES[x];
    const m = /^mto-?(\d{3})(e?)$/.exec(x); if (m) { const k = `mto${m[1]}${m[2]}`; return DERS_ES[k] || DERS_ES[`mto-${m[1]}`] || k; }
    return x;
  };
  let dersFn = null;
  function dersBul(el) {
    try { const e = el && el.closest ? el.closest('[data-ab-ders]') : null; if (e) return dersNorm(e.getAttribute('data-ab-ders')); } catch (e) { /* yok */ }
    if (dersFn) { try { const r = dersFn(el); if (r) return dersNorm(r); } catch (e) { /* yok */ } }
    const meta = (d.head || d).querySelector('meta[name="ab-ders"]'); /* v5.5d */ if (meta && meta.content) return dersNorm(meta.content);
    const yol = location.pathname, hs = decodeURIComponent(location.hash || '');
    if (/\/ders-kitapligi\//.test(yol)) { const m = /^#([a-z0-9]+)/i.exec(hs); if (m) return dersNorm(m[1]); }
    let m = /\/soru-cozum\/([a-z0-9]+)\//i.exec(yol); if (m && m[1] !== 'ortak') return dersNorm(m[1]);
    m = /#\/ders\/([^/?#]+)/.exec(hs); if (m) return dersNorm(m[1]);
    for (const [r, k] of YOL_ES) if (r.test(yol)) return k;
    if (ustW() !== W) { try { const T = ustW().AbTerim; if (T && T.dersNe) return T.dersNe(); } catch (e) { /* yok */ } }
    return '';
  }

  // ---------------------------------------------------------------- veri
  const VERI = {}, YUK = {}, SAYFA = {};
  const BOS = () => ({ v: 1, ders: '', terim: {}, sembol: {}, kv: {}, kavram: {}, soru: {} });
  function sayfaKat(V, P) {
    if (!P) return V;
    for (const [id, t] of Object.entries(P.terim || {})) {
      V.terim[id] = Object.assign({}, V.terim[id] || {}, t);
      for (const s of t.s || []) for (const a of anahtarlar(s)) { const L = V.sembol[a] = V.sembol[a] || []; if (!L.includes(id)) L.unshift(id); }
    }
    for (const [a, L] of Object.entries(P.sembol || {})) V.sembol[sade(a)] = [...new Set([...(L || []), ...(V.sembol[sade(a)] || [])])];
    return V;
  }
  function veriAl(ders) {
    ders = dersNorm(ders);
    if (!ders) return Promise.resolve(sayfaKat(BOS(), SAYFA['']));
    if (VERI[ders]) return Promise.resolve(VERI[ders]);
    if (YUK[ders]) return YUK[ders];
    const yukle = W.fetch ? fetch(`${ORTAK}terim/${encodeURIComponent(ders)}.json?v=${SURUM}`).then((r) => (r.ok ? r.json() : null)).catch(() => null) : Promise.resolve(null);
    YUK[ders] = yukle.then((v) => {
      const V = v && v.terim ? v : BOS();
      V.ders = ders; V.sembol = V.sembol || {}; V.kv = V.kv || {}; V.kavram = V.kavram || {}; V.soru = V.soru || {};
      VERI[ders] = birimKat(sayfaKat(V, SAYFA[ders]));
      return VERI[ders];
    });
    return YUK[ders];
  }
  function ekle(ders, veri) {
    ders = dersNorm(ders);
    let P = veri;
    if (Array.isArray(veri)) { P = { terim: {} }; veri.forEach((t, i) => { if (!t || !t.s) return; const id = t.id || `p/${sade(t.s) || i}`; P.terim[id] = Object.assign({ s: [String(t.s)] }, t, { s: Array.isArray(t.s) ? t.s : [String(t.s)] }); }); }
    P = P || { terim: {} };
    const E = SAYFA[ders] = SAYFA[ders] || { terim: {}, sembol: {} };
    Object.assign(E.terim, P.terim || {}); Object.assign(E.sembol, P.sembol || {});
    if (VERI[ders]) sayfaKat(VERI[ders], P);
    return true;
  }

  // ---------------------------------------------------------------- formül kökleri ve terim öğeleri
  const KOK_SEC = '.katex, mjx-container, svg.mj';
  const BAGLI = new WeakSet();
  const KUME = new WeakMap();
  const FONKS = /^(exp|ln|log|lg|sin|cos|tan|cot|sec|csc|sinh|cosh|tanh|arcsin|arccos|arctan|max|min|lim|sup|inf|det|arg|sgn|mod|div|grad|curl|erf|Re|Im|var|cov|const|d|dx|dt)$/;
  const HARF = /[A-Za-zͰ-Ͽᴀ-ᶿℓ]/;
  function kokUst(t) {
    if (!t || !t.closest) return null;
    const c = t.closest('mjx-container'); if (c) return c;
    return t.closest('.katex, svg.mj');
  }
  const siniflar = (el) => { const L = []; try { for (const c of el.classList || []) if (/^t-[^\s]+$/.test(c)) L.push(c); } catch (e) { /* yok */ } return L; };
  const isaretliMi = (el) => !!el && el.nodeType === 1 && (el.hasAttribute('data-terim') || siniflar(el).length > 0 || (el.classList && (el.classList.contains('abt') || el.classList.contains('tkhl'))));
  function isaretlileri(root) {
    const L = [];
    for (const e of root.querySelectorAll('[data-terim], [class]')) if (isaretliMi(e) && !e.closest('.katex-mathml')) L.push(e);
    return L;
  }
  function motorTuru(root) {
    if (root.classList && root.classList.contains('katex')) return 'katex';
    if (root.querySelector && root.querySelector('g[data-mml-node]')) return 'mjsvg';
    if (root.tagName && root.tagName.toLowerCase() === 'svg' && root.querySelector('g[data-mml-node]')) return 'mjsvg';
    if (root.querySelector && root.querySelector('mjx-math')) return 'mjchtml';
    return '';
  }
  const basitScript = (t, alt) => {
    t = String(t || '').normalize('NFKC').replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/∗/g, '*');
    if (!t) return true;
    if (alt) return /^[A-Za-z0-9Ͱ-Ͽ,′']{1,5}([+-]\d{1,2})?$/.test(t) || /^[A-Za-zÇĞİÖŞÜçğıöşü]{2,16}\d?$/.test(t);
    return /^(-?\d{1,2}|[A-Za-zͰ-Ͽ]{1,5}|\*|′|''?|-?\d\/\d)$/.test(t); // üst simgede kısa sözcük etiket (T^{yeni}, T^{GS}) → tabanın parçası
  };
  const aksanMi = (a) => /^[¯ˉ‾̄̅\-−_^ˆ̂˙̇.~˜̃→⃗]$/.test(String(a || '').trim());
  function aksan(ac, tab) {
    ac = String(ac || '').trim();
    if (/[¯ˉ‾̄̅_\-−]/.test(ac)) return `\\bar{${tab}}`;
    if (/[\^ˆ̂]/.test(ac)) return `\\hat{${tab}}`;
    if (/[˙̇.]/.test(ac)) return `\\dot{${tab}}`;
    if (/[~˜̃]/.test(ac)) return `\\tilde{${tab}}`;
    if (/[→⃗]/.test(ac)) return `\\vec{${tab}}`;
    return tab;
  }
  // --- KaTeX
  const kMetin = (e) => {
    if (!e) return '';
    let t = e.textContent || '';
    if (e.querySelector && e.querySelector('.rlap')) { const k = e.cloneNode(true); for (const x of k.querySelectorAll('.rlap')) x.remove(); t = k.textContent || ''; } // mhchem'in görünmez «X» harfi
    return t.replace(/[\u200b\u2061-\u2063]/g, '').trim();
  };
  function kScriptler(ms) {
    const v = ms.querySelector(':scope > .vlist-t > .vlist-r > .vlist'); if (!v) return [];
    return [...v.children].filter((c) => c.tagName === 'SPAN' && kMetin(c)).map((c) => {
      const ps = c.querySelector('.pstrut'), h = ps ? parseFloat(ps.style.height) || 2.7 : 2.7, top = parseFloat(c.style.top) || 0;
      const alt = -top - h < 0; let metin = kMetin(c); if (/[\u00a8\u02d8\u00b8\u02d9]/.test(metin)) metin = metin.normalize('NFKC').replace(/\s+/g, '').normalize('NFC');
      return { el: c, alt, metin, basit: basitScript(metin, alt) };
    });
  }
  function kScriptIci(e, html) {
    let ms = e.closest('.msupsub');
    while (ms && html.contains(ms)) {
      const S = kScriptler(ms), oge = S.find((s) => s.el.contains(e));
      if (oge) return oge.basit;
      ms = ms.parentElement ? ms.parentElement.closest('.msupsub') : null;
    }
    return false;
  }
  function kKok(e, html) {
    let R = e;
    const ac = e.closest('.accent, .overline');
    if (ac && html.contains(ac) && !e.closest('.accent-body')) R = ac;
    for (let i = 0; i < 4; i++) {
      const P = R.parentElement; if (!P || !html.contains(P) || P === html || !P.classList.contains('mord')) break;
      const kids = [...P.children], ms = kids.find((c) => c.classList.contains('msupsub'));
      if (ms && kids[0] === R) { if (kScriptler(ms).every((s) => s.basit)) { R = P; continue; } break; }
      if (!ms && kids.length === 1) { R = P; continue; }
      break;
    }
    return R;
  }
  function kKey(R) {
    const kids = [...R.children];
    const ms = kids.find((c) => c.classList && c.classList.contains('msupsub'));
    if (ms && kids[0] !== ms) { let k = kKey(kids[0]); for (const s of kScriptler(ms)) k += (s.alt ? '_{' : '^{') + s.metin + '}'; return k; }
    if (R.classList.contains('accent')) {
      const body = R.querySelector('.accent-body');
      const tab = [...R.querySelectorAll('.mord, .mop')].filter((x) => !x.closest('.accent-body') && !x.querySelector('.mord')).map(kMetin).join('');
      return aksan(body ? kMetin(body) : '', tab);
    }
    if (R.classList.contains('overline')) return `\\bar{${R.querySelector('.overline-line') ? [...R.querySelectorAll('.mord')].filter((x) => !x.querySelector('.mord')).map((x) => kMetin(x)).join('') : kMetin(R)}}`;
    if (kids.length === 1 && kids[0].classList && kids[0].classList.contains('mord')) return kKey(kids[0]);
    return kMetin(R);
  }
  // KaTeX ardışık italik harfleri tek span'da birleştirir («ρC», «mn», «/Δ»): her harf ayrı değişken → harf harf böl
  const HARF_TEK = /^[A-Za-zͰ-Ͽ]$/;
  function kBol(html) {
    for (const e of [...html.querySelectorAll('.mord')]) {
      if (e.children.length || e.closest('.text, .mathrm, .mathbf, .mathsf, .mathtt, .accent-body') || e.closest('.katex-mathml')) continue;
      const t = kMetin(e), ch = [...t];
      if (ch.length < 2 || ch.length > 8 || !HARF.test(t)) continue;
      const italik = e.classList.contains('mathnormal') || e.classList.contains('mathit');
      if (!italik && !/[^A-Za-zͰ-Ͽ0-9]/.test(t)) continue; // dik yazılmış sözcük (Re, max) bölünmez
      e.textContent = '';
      for (const c of ch) { const x = d.createElement('span'); x.className = HARF_TEK.test(c) ? 'mord abt-h' : 'abt-hx'; x.textContent = c; e.appendChild(x); }
    }
  }
  // --- kimyasal tür: \ce{H2SO4} ve \mathrm{H_2SO_4} parça parça çizilir (H · 2 · SO · 4) → tek terim. Dik yazılmış büyük harfli kardeş parçalar + alt / üst simgeler
  // bir formül dilbilgisine uyarsa öbek olur; anahtar H_{2}SO_{4} · SO_{4}^{2-} · O(^{1}D) · (NH_{4})_{2}SO_{4} · h\nu. Kökün noktası (OH•) anahtara girmez.
  const KEL = '(?:He|Ne|Na|Mg|Al|Si|Cl|Ar|Ca|Ti|Mn|Fe|Cu|Zn|Br|Kr|Ag|Sn|Xe|Ba|Hg|Pb|Rn|H|C|N|O|F|P|S|K|I|V|R′|R\'|R|X|M)';
  const KALT = '(?:_\\{(?:\\d{1,2}|[nxym]|\\d?n(?:[+-]\\d)?)\\})';
  const KFORM = new RegExp('^(?:' + KEL + KALT + '?|\\((?:' + KEL + KALT + '?)+\\)' + KALT + '?)+(?:\\(\\^\\{[123]\\}[SPDF]\\)|\\((?:II|III|IV|V|VI)\\))?(?:\\^\\{\\d?[+-]\\})?$');
  const KTEK = new RegExp('^' + KEL + '+$');
  const dikMi = (e) => { while (e && e.children.length === 1 && e.children[0].tagName === 'SPAN') e = e.children[0]; return !!e && !e.children.length && !!e.closest('.mathrm, .text') && /^[A-Z][A-Za-z′']*$/.test(kMetin(e)); };
  function kParca(c) {
    const cl = c.classList; if (!cl || c.tagName !== 'SPAN') return null;
    if (cl.contains('mopen') || cl.contains('mclose')) {
      const t = kMetin(c); if (t === '(' || t === ')') return { t: 'p', k: t };
      const us = [...c.children].find((x) => x.classList && x.classList.contains('msupsub')), m = us && kMetin(c.children[0]) === '(' ? kScriptler(us) : [];
      return m.length === 1 && /^[123]$/.test(m[0].metin) ? { t: 'p', k: `(^{${m[0].metin}}` } : null; // \mathrm{O(^1D)}
    }
    if (!cl.contains('mord')) return null;
    const ms = [...c.children].find((x) => x.classList && x.classList.contains('msupsub'));
    if (ms) {
      const tb = c.children[0], bos = tb !== ms && (tb.classList.contains('rlap') || !!tb.querySelector('.rlap'));
      if (!bos && !dikMi(tb)) return null;
      let k = bos ? '' : kMetin(tb), nk = 0; // nk: kök noktası ya da üssü işareti görüldü (alt simge olmasa da öbek)
      for (const s of kScriptler(ms)) { const m = s.metin.replace(/[−–]/g, '-').replace(/\s+/g, ''); if (/^[∙•·⋅.]$/.test(m) && !s.alt) { nk = 1; continue; } if (/^[′']$/.test(m)) { k += '′'; nk = 1; continue; } k += (s.alt ? '_{' : '^{') + m + '}'; }
      return { t: bos ? 's' : 'u', k, nk };
    }
    if (!kMetin(c)) return { t: 'b', k: '' };
    return dikMi(c) ? { t: 'u', k: kMetin(c) } : null;
  }
  function kKimya(html) {
    const G = [];
    for (const P of [html, ...html.querySelectorAll('.base, .mord')]) {
      const K = [...P.children]; if (K.length < 2) continue;
      if (K.length === 2 && kMetin(K[0]) === 'h' && kMetin(K[1]) === 'ν' && K[0].closest('.mathrm')) { G.push({ el: [K[0], K[1]], key: 'h\\nu' }); continue; } // \ce{h\nu}
      let i = 0;
      while (i < K.length) {
        const r = []; let j = i;
        for (; j < K.length; j++) { const q = kParca(K[j]); if (!q || (q.t === 'b' && !r.length)) break; r.push(Object.assign({ el: K[j] }, q)); }
        // en uzun geçerli parça (baştaki / sondaki ayraç formüle ait olmayabilir)
        let bul = null;
        for (let n = r.length; n >= 1 && !bul; n--) for (let a = 0; a + n <= r.length && !bul; a++) {
          const D = r.slice(a, a + n); if (D[0].t === 'b' || D[0].t === 's' || D[n - 1].t === 'b') continue;
          const key = D.map((x) => x.k).join('').replace(/\((?:[_^]\{[123]?\})+([SPDF])\)$/, (t, h) => `(^{${(/[123]/.exec(t) || [''])[0]}}${h})`); // ¹D gösterimi iki parça çizilir
          if (n === 1 && D[0].t !== 'u') continue;
          if (D.some((x) => x.t === 's' || x.nk || /_\{|\^\{/.test(x.k) || x.t === 'p') && KFORM.test(key) && !(key[0] === '(' && key[key.length - 1] === ')')) bul = { a, D, key };
        }
        if (bul) { G.push({ el: bul.D.filter((x) => x.t !== 'b').map((x) => x.el), key: bul.key }); i += bul.a + bul.D.length; } else i = Math.max(j, i + 1);
      }
    }
    return G;
  }
  const BIRIMLER = {
    K: ['kelvin (K)', 'kelvin', 'Mutlak sıcaklık birimi: K = °C + 273,15. 1 K’lik fark 1 °C’lik farka eşittir.'],
    J: ['joule (J)', 'joule', 'Enerji birimi: 1 J = 1 N·m.'], kJ: ['kilojoule (kJ)', 'kilojoule', '1000 joule.'], MJ: ['megajoule (MJ)', 'megajoule', '1 milyon joule.'],
    W: ['watt (W)', 'watt', 'Güç birimi: saniyede 1 joule. W/m², 1 m²’ye her saniye düşen enerjidir.'], kW: ['kilowatt (kW)', 'kilowatt', '1000 watt.'], MW: ['megawatt (MW)', 'megawatt', '1 milyon watt.'],
    kWh: ['kilowatt saat (kWh)', 'kilowatt-hour', 'Enerji birimi: 1000 watt’lık bir aletin 1 saatte harcadığı enerji = 3,6 MJ.'],
    N: ['newton (N)', 'newton', 'Kuvvet birimi: 1 N = 1 kg·m/s². 1 kg’lık bir cismin ağırlığı ≈ 9,8 N.'], kN: ['kilonewton (kN)', 'kilonewton', '1000 newton.'],
    Pa: ['pascal (Pa)', 'pascal', 'Basınç birimi: 1 m²’ye 1 newton. 100 Pa = 1 hPa.'], hPa: ['hektopascal (hPa)', 'hectopascal', '100 pascal; 1 hPa = 1 mb. Deniz seviyesinde ortalama 1013 hPa.'],
    kPa: ['kilopascal (kPa)', 'kilopascal', '1000 pascal = 10 hPa.'], MPa: ['megapascal (MPa)', 'megapascal', '1 milyon pascal.'],
    M: ['molar (M)', 'molar', 'Derişim birimi: 1 litre çözeltideki mol sayısı (mol/L).'], L: ['litre (L)', 'litre', 'Hacim birimi: 1 L = 1 dm³ = 10⁻³ m³.'], Hz: ['hertz (Hz)', 'hertz', 'Saniyedeki tekrar sayısı: 1 Hz = 1/s.'],
    'µ': ['mikro (µ)', 'micro', 'Milyonda bir: 10⁻⁶. 1 µm = 10⁻⁶ m, 1 µg = 10⁻⁶ g.'],
  };
  const birimKat = (V) => { for (const k of Object.keys(BIRIMLER)) if (!V.terim['birim/' + k]) { const b = BIRIMLER[k]; V.terim['birim/' + k] = { s: [k], tr: b[0], en: b[1], tanim: { tr: b[2] }, bir: 1 }; } return V; };
  function kKomsu(R, html, yon) { // R'nin solundaki / sağındaki ilk görünür parça
    for (let n = R, i = 0; i < 5 && n && n !== html; i++) {
      for (let p = yon < 0 ? n.previousElementSibling : n.nextElementSibling; p; p = yon < 0 ? p.previousElementSibling : p.nextElementSibling) if (!p.classList.contains('strut') && !p.classList.contains('mspace') && kMetin(p)) return p;
      n = n.parentElement; if (!n || !n.classList || !(n.classList.contains('mord') || n.classList.contains('text'))) return null;
    }
    return null;
  }
  const kDik = (e, html) => { const x = e.closest('.text, .mathrm, .textrm'); return !!x && html.contains(x); };
  // '' = birim değil · 'x' = harf sayma · 'K' … = birim kartının anahtarı
  function kBirim(y, e, t, html, kimVar) { // y: harfin kendisi (yazı biçimi), e: alt / üst simgesiyle kökü (komşular)
    if (t === 'μ' || t === 'µ') { const s = kKomsu(e, html, 1); return s && kDik(s.querySelector('.mord') || s, html) && /^(?:[mgsLMWJPV](?![a-z])|mol|atm|bar|Pa)/.test(kMetin(s)) ? 'µ' : ''; }
    if (!kDik(y, html)) { if (t !== 'C') return ''; const o = kKomsu(e, html, -1); return o && /[∘°]$/.test(kMetin(o)) ? 'x' : ''; }
    if (t.includes('/')) return 'x';
    const o = kKomsu(e, html, -1), m = o ? kMetin(o) : '';
    if (/[∘°]$/.test(m) && /^[A-Z]$/.test(t)) return 'x'; // °C, 41°N, 30°K
    if (!Object.prototype.hasOwnProperty.call(BIRIMLER, t)) return '';
    if (kimVar && t.length === 1 && t !== 'M' && /^\d$/.test(m)) return ''; // \ce{2N}
    if (t === 'L' && /^\d$/.test(m)) { const q = kKomsu(o, html, -1); if (!q || !/[,.]$/.test(kMetin(q))) return ''; } // «2 L» = iki alçak merkez olabilir
    if (/\d$/.test(m) && !/^[A-Za-zͰ-Ͽ]/.test(m)) return t;
    if (o && kDik(o.querySelector('.mord') || o, html) && /^(?:[a-zµμ]{1,3}|[kMGh]?(?:W|J|Pa|N|K|L))(?:[-−]?\d)?$/.test(m)) return t;
    const s = kKomsu(e, html, 1), sm = s ? kMetin(s) : '';
    return !kimVar && t !== 'M' && t !== 'L' && t !== 'N' && /^[([]$/.test(m) && /^[)\]]/.test(sm) ? t : '';
  }
  function kAtomlar(root) {
    const html = root.querySelector('.katex-html') || root;
    kBol(html);
    const out = [], gor = new Set(), kim = kKimya(html);
    for (const e of html.querySelectorAll('.mord, .mop')) {
      if (e.closest('.rlap')) continue;
      const kg = kim.length ? kim.find((g) => g.el.some((x) => x.contains(e))) : null;
      if (kg) { if (!kg.ok && !kScriptIci(kg.el[0], html)) { kg.ok = 1; out.push({ el: kg.el, key: kg.key, kim: 1 }); } continue; }
      if (e.querySelector('.mord, .mop')) continue;
      const t = kMetin(e);
      if (!t || t.length > 6 || !HARF.test(t) || /^\d/.test(t)) continue;
      const tx = e.closest('.text');
      if (tx && html.contains(tx) && !/^[A-Z][A-Za-z0-9]{0,3}$/.test(kMetin(tx))) continue;
      if (e.classList.contains('mop') && FONKS.test(t)) continue;
      if (e.closest('.accent-body')) continue;
      if (kScriptIci(e, html)) continue;
      if (/^[a-z]+$/.test(t) && e.closest('.mathrm, .textrm, .mathsf')) continue; // dik küçük harf = birim (\mathrm{m}, yıl)
      const R = kKok(e, html);
      if (gor.has(R)) continue; gor.add(R);
      const br = kBirim(e, R, t, html, kim.length); if (br === 'x') continue;
      if (br) { out.push({ el: [R], key: kKey(R), bir: br }); continue; }
      const kk = t === 'e' && kUsVar(R) ? EULER : kKey(R);
      out.push({ el: [R], key: kk, kim: (kim.length || kk.length > 1) && KTEK.test(kk) && dikMi(e) ? 1 : 0 }); // tepkime içindeki tek harf (M, X, R, H) ve çok harfli tür: tür tablosuna bakılır
    }
    return out;
  }
  // atomun üst simgesi var mı (birleşmiş: R içinde msupsub; birleşmemiş: R ilk çocuk, kardeşi msupsub)
  function kUsVar(R) {
    const P = R.parentElement;
    const ms = [...R.children].find((c) => c.classList && c.classList.contains('msupsub')) || (P && P.firstElementChild === R ? [...P.children].find((c) => c.classList && c.classList.contains('msupsub')) : null);
    return !!ms && kScriptler(ms).some((s) => !s.alt);
  }
  // --- MathJax SVG (Ders Kitaplığı: svg.mj, g[data-mml-node], use[data-c])
  const MJ_SCR = new Set(['msub', 'msup', 'msubsup', 'mover', 'munder', 'munderover']);
  const MJ_SAR = new Set(['TeXAtom', 'mrow', 'mstyle', 'mpadded', 'semantics', 'inferredMrow', 'mphantom']);
  const mjTur = (g) => (g && g.getAttribute ? g.getAttribute('data-mml-node') : null);
  const mjCocuk = (g) => [...g.children].filter((c) => c.hasAttribute && c.hasAttribute('data-mml-node'));
  function mjKar(u) { const cp = parseInt(u.getAttribute('data-c'), 16); if (!cp) return ''; let c = String.fromCodePoint(cp); if (cp >= 0x1d400 && cp <= 0x1d7ff) c = c.normalize('NFKC'); return c; }
  const mjMetin = (g) => { let s = ''; for (const n of g.querySelectorAll('[data-c], text')) s += n.tagName.toLowerCase() === 'text' ? n.textContent : mjKar(n); if (g.hasAttribute('data-c') && !s) s = mjKar(g); return s.trim(); };
  const mjAlt = (tur, i) => tur === 'msub' || tur === 'munder' || ((tur === 'msubsup' || tur === 'munderover') && i === 0);
  function mjBasit(P, c, i) { const t = mjTur(P), m = mjMetin(c); if ((t === 'mover' || t === 'munderover' && i === 1) && aksanMi(m)) return true; return basitScript(m, mjAlt(t, i)); }
  function mjScriptIci(m, root) {
    let c = m, A = m.parentElement;
    while (A && A !== root && root.contains(A)) {
      if (MJ_SCR.has(mjTur(A))) { const K = mjCocuk(A); const i = K.indexOf(c); if (i > 0) return mjBasit(A, c, i - 1); }
      if (mjTur(c) || c === m) { /* devam */ }
      c = A; A = A.parentElement;
    }
    return false;
  }
  function mjKok(m, root) {
    let R = m;
    for (let i = 0; i < 6; i++) {
      const P = R.parentElement; if (!P || P === root || !root.contains(P)) break;
      const t = mjTur(P);
      if (t && MJ_SAR.has(t) && mjCocuk(P).length === 1) { R = P; continue; }
      if (t && MJ_SCR.has(t) && mjCocuk(P)[0] === R) { if (mjCocuk(P).slice(1).every((c, j) => mjBasit(P, c, j))) { R = P; continue; } }
      break;
    }
    return R;
  }
  function mjKey(R) {
    const t = mjTur(R);
    if (t && MJ_SAR.has(t) && mjCocuk(R).length === 1) return mjKey(mjCocuk(R)[0]);
    if (t && MJ_SCR.has(t)) {
      const [b, ...s] = mjCocuk(R); let k = b ? mjKey(b) : '';
      s.forEach((c, i) => { const m = mjMetin(c); if ((t === 'mover' || t === 'munderover') && aksanMi(m)) k = aksan(m, k); else k += (mjAlt(t, i) ? '_{' : '^{') + m + '}'; });
      return k;
    }
    return mjMetin(R);
  }
  function mjAtomlar(root) {
    const out = [], gor = new Set();
    for (const m of root.querySelectorAll('g[data-mml-node="mi"], g[data-mml-node="mtext"]')) {
      const t = mjMetin(m);
      if (!t || t.length > 6 || !HARF.test(t)) continue;
      if (mjTur(m) === 'mtext' && !/^[A-Z][A-Za-z0-9]{0,3}$/.test(t)) continue;
      if (FONKS.test(t)) continue;
      if (mjTur(m) === 'mi' && /^[a-z]+$/.test(t) && [...m.querySelectorAll('[data-c]')].every((u) => parseInt(u.getAttribute('data-c'), 16) < 0x80)) continue; // dik küçük harf = birim (\mathrm{m}, yıl); italik değişken 1D4xx kodludur
      if (mjScriptIci(m, root)) continue;
      const R = mjKok(m, root);
      if (gor.has(R)) continue; gor.add(R);
      out.push({ el: [R], key: t === 'e' && mjUsTaban(R) ? EULER : mjKey(R) });
    }
    return out;
  }
  // R bir üssün tabanı mı: R kendisi msup / msubsup (basit üsle birleşmiş) ya da (tek çocuklu sarmalayıcılardan sonra) msup'ın ilk çocuğu
  function mjUsTaban(R) {
    if (/^(msup|msubsup)$/.test(mjTur(R) || '')) return true;
    let x = R, P = R.parentElement;
    while (P && MJ_SAR.has(mjTur(P)) && mjCocuk(P).length === 1) { x = P; P = P.parentElement; }
    return !!P && /^(msup|msubsup)$/.test(mjTur(P) || '') && mjCocuk(P)[0] === x;
  }
  // --- MathJax CHTML (mjx-mi, mjx-c.mjx-c1D443)
  const chMetin = (e) => { let s = ''; for (const c of e.querySelectorAll('mjx-c')) { const m = /mjx-c([0-9A-F]+)/i.exec(c.className || ''); if (m) { let x = String.fromCodePoint(parseInt(m[1], 16)); const cp = x.codePointAt(0); if (cp >= 0x1d400 && cp <= 0x1d7ff) x = x.normalize('NFKC'); s += x; } else s += c.textContent || ''; } return s.trim(); };
  function chAtomlar(root) {
    const out = [], gor = new Set();
    for (const m of root.querySelectorAll('mjx-mi, mjx-mtext')) {
      const t = chMetin(m); if (!t || t.length > 6 || !HARF.test(t) || FONKS.test(t)) continue;
      const sc = m.closest('mjx-script'); if (sc && root.contains(sc) && basitScript(chMetin(sc), !!sc.closest('mjx-msub'))) continue;
      if (m.tagName === 'MJX-MI' && /^[a-z]+$/.test(t) && [...m.querySelectorAll('mjx-c')].every((c) => { const x = /mjx-c([0-9A-F]+)/i.exec(c.className || ''); return x && parseInt(x[1], 16) < 0x80; })) continue; // dik küçük harf = birim
      let R = m; const P = m.parentElement;
      if (t === 'e' && P && /^MJX-M(SUP|SUBSUP)$/.test(P.tagName) && P.firstElementChild === m) { if (!gor.has(m)) { gor.add(m); out.push({ el: [m], key: EULER }); } continue; }
      if (P && /^MJX-M(SUB|SUP|SUBSUP|OVER)$/.test(P.tagName) && P.firstElementChild === m) { const s = P.querySelector(':scope > mjx-script, :scope > mjx-over'); if (!s || basitScript(chMetin(s), P.tagName === 'MJX-MSUB') || aksanMi(chMetin(s))) R = P; }
      if (gor.has(R)) continue; gor.add(R);
      let key = t;
      if (R !== m) { const s = R.querySelector(':scope > mjx-script, :scope > mjx-over'); const st = s ? chMetin(s) : ''; key = R.tagName === 'MJX-MOVER' ? aksan(st, t) : t + (R.tagName === 'MJX-MSUP' ? '^{' : '_{') + st + '}'; }
      out.push({ el: [R], key });
    }
    return out;
  }
  // Δx öbeği: Δ / δ kendi başına terim değil, ardındaki atomla birleşir
  function deltaGrupla(L) {
    const O = [];
    for (let i = 0; i < L.length; i++) {
      const a = L[i], k = sade(a.key);
      if (k === '\\Delta' || k === '\\delta') {
        const b = L[i + 1], R = a.el[a.el.length - 1];
        if (b && (R.nextElementSibling === b.el[0] || (R.parentElement && R.parentElement.nextElementSibling === b.el[0]))) { O.push({ el: [...a.el, ...b.el], key: a.key + b.key, g: 1 }); i++; }
        continue;
      }
      O.push(a);
    }
    return O;
  }
  let grupSay = 0;
  function bagla(root) {
    if (!root || BAGLI.has(root)) return 0;
    BAGLI.add(root);
    if (root.closest && root.closest('.abt-sem, .abt-ip, .katex-mathml')) return 0;
    const tur = motorTuru(root);
    let n = 0;
    const isr = isaretlileri(root);
    if (isr.length) { for (const e of isr) { e.setAttribute('data-abt', 'i'); n++; } }
    else if (tur) {
      let A = tur === 'katex' ? kAtomlar(root) : tur === 'mjsvg' ? mjAtomlar(root) : chAtomlar(root);
      A = deltaGrupla(A);
      for (const a of A) {
        const g = a.el.length > 1 ? String(++grupSay) : null;
        for (const e of a.el) { e.setAttribute('data-abt', 'a'); e.setAttribute('data-abk', a.key); if (g) e.setAttribute('data-abg', g); if (a.kim) e.setAttribute('data-abc', '1'); if (a.bir) e.setAttribute('data-abu', a.bir); }
        n++;
      }
    }
    if (n) {
      root.setAttribute('data-abt-f', tur || 'x');
      isabetKur(root);
      if (n >= 2 && root.tabIndex < 0 && !root.closest('a, button, summary, label, [role=button]')) { root.setAttribute('tabindex', '0'); if (!root.getAttribute('aria-label') && !root.getAttribute('aria-labelledby')) root.setAttribute('aria-label', 'Formül — terim kartı için ok tuşları ve Enter'); root.setAttribute('data-abt-sekme', '1'); }
      const ders = dersBul(root); if (ders) bosta(() => veriAl(ders));
    }
    return n;
  }
  // SVG terimlerinde glif arası boşluk (kesir çizgisi, harf arası) tıklamayı svg köküne düşürür → her terim g'sine saydam isabet dikdörtgeni
  const SVGNS = 'http://www.w3.org/2000/svg';
  function isabetKur(root) {
    if (!root || root.__abtHit || !root.querySelectorAll) return;
    const L = [...root.querySelectorAll('[data-abt]')].filter((e) => e.namespaceURI === SVGNS && e.tagName.toLowerCase() === 'g');
    if (!L.length) { root.__abtHit = 1; return; }
    let tamam = 1;
    for (const e of L) {
      if (e.querySelector(':scope > rect.abt-hit')) continue;
      let bb = null; try { bb = e.getBBox(); } catch (x) { bb = null; }
      if (!bb || !(bb.width > 0) || !(bb.height > 0)) { tamam = 0; continue; }
      const pay = Math.max(bb.width, bb.height) * 0.04;
      const r = d.createElementNS(SVGNS, 'rect');
      r.setAttribute('class', 'abt-hit'); r.setAttribute('aria-hidden', 'true');
      r.setAttribute('x', bb.x - pay); r.setAttribute('y', bb.y - pay); r.setAttribute('width', bb.width + 2 * pay); r.setAttribute('height', bb.height + 2 * pay);
      e.insertBefore(r, e.firstChild);
    }
    if (tamam) root.__abtHit = 1;
  }
  // d) resim formül: <img data-ab-terimler="P, Q̄, A"> → altına terim çipleri şeridi
  function resimSerit(img) {
    if (BAGLI.has(img)) return 0; BAGLI.add(img);
    const L = String(img.getAttribute('data-ab-terimler') || '').split(/\s*,\s*/).filter(Boolean); if (!L.length) return 0;
    const s = d.createElement('span'); s.className = 'abt-serit'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Formüldeki terimler');
    s.innerHTML = L.map((x) => `<button type="button" class="abt-cipt" data-abt="a" data-abk="${esc(x)}">${esc(x)}</button>`).join('');
    img.insertAdjacentElement('afterend', s);
    return L.length;
  }
  function tara(kok) {
    kok = kok || d.body; if (!kok) return 0;
    let n = 0;
    const R = [];
    if (kok.matches && kok.matches(KOK_SEC)) R.push(kok);
    if (kok.querySelectorAll) R.push(...kok.querySelectorAll(KOK_SEC));
    for (const r of R) { if (r.matches('svg.mj') && r.closest('mjx-container')) continue; if (r.matches('.katex') && r.parentElement && r.parentElement.closest('.katex')) continue; n += bagla(r); }
    if (kok.querySelectorAll) for (const im of kok.querySelectorAll('img[data-ab-terimler]')) n += resimSerit(im);
    return n;
  }
  // gözcü: sonradan eklenen formüller boşta, parça parça bağlanır
  const KUYRUK = new Set(); let kuyrukZ = false;
  function kuyrukIsle(dl) {
    kuyrukZ = false;
    const bas = performance.now();
    for (const k of KUYRUK) { KUYRUK.delete(k); if (k.isConnected) tara(k); if ((dl && dl.timeRemaining && dl.timeRemaining() < 2) || performance.now() - bas > 12) break; }
    if (KUYRUK.size && !kuyrukZ) { kuyrukZ = true; bosta(kuyrukIsle); }
  }
  function gozcu() {
    if (!W.MutationObserver || !d.body) return;
    new MutationObserver((M) => {
      for (const m of M) for (const n of m.addedNodes) {
        if (n.nodeType !== 1 || (n.classList && (n.classList.contains('abt-kart') || n.classList.contains('abt-ip') || n.classList.contains('abt-hit') || n.classList.contains('abt-serit')))) continue;
        if ((n.matches && n.matches(KOK_SEC)) || (n.querySelector && n.querySelector(`${KOK_SEC}, img[data-ab-terimler]`))) KUYRUK.add(n);
      }
      if (KUYRUK.size && !kuyrukZ) { kuyrukZ = true; bosta(kuyrukIsle); }
    }).observe(d.body, { childList: true, subtree: true });
  }

  // ---------------------------------------------------------------- terim öğesi → bilgi → kimlik
  const COZUCU = [];
  function terimEl(t) {
    if (!t || !t.closest) return null;
    let e = t.closest('[data-abt]'); if (e) return e;
    const r = kokUst(t);
    if (r && !BAGLI.has(r)) { bagla(r); e = t.closest('[data-abt]'); if (e) return e; }
    for (let n = t, i = 0; n && i < 8 && n.nodeType === 1; n = n.parentElement, i++) { if (isaretliMi(n)) return n; if (r && n === r) break; }
    return null;
  }
  function grupEl(el) {
    const g = el.getAttribute && el.getAttribute('data-abg'); if (!g) return [el];
    const r = kokUst(el) || d; return [...r.querySelectorAll(`[data-abg="${CSS.escape(g)}"]`)];
  }
  function metinKey(el) {
    if (mjTur(el)) return mjKey(el);
    if (el.classList && (el.classList.contains('mord') || el.classList.contains('enclosing'))) { const k = [...el.children]; return k.length === 1 ? kKey(k[0]) : kMetin(el); }
    return (el.textContent || '').trim();
  }
  function bilgiAl(el) {
    const root = kokUst(el);
    const b = { ders: '', root };
    for (const fn of COZUCU) { try { const r = fn(el); if (r && typeof r === 'object') { Object.assign(b, r); break; } } catch (e) { /* çözücü hatası */ } }
    if (!b.ders) b.ders = dersBul(el);
    b.ders = dersNorm(b.ders);
    if (!b.id && el.getAttribute) { const dt = el.getAttribute('data-terim'); if (dt) b.id = dt; }
    const tok = siniflar(el); if (tok.length && !b.sinif) b.sinif = tok[0];
    const kc = [...(el.classList || [])].find((c) => c.startsWith('abk-')); if (kc && !b.key) b.key = anahtarCoz(kc.slice(4));
    if (el.classList && el.classList.contains('tkhl')) b.tkhl = 1;
    if (!b.key && el.getAttribute) b.key = el.getAttribute('data-abk') || '';
    if (!b.key && (b.tkhl || tok.length)) { try { b.key = metinKey(el); } catch (e) { b.key = ''; } }
    if (!b.soru || !b.kavramH) { const g = baglamBul(el); if (!b.soru && g.soru) b.soru = g.soru; if (g.kavram) b.kavramH = g.kavram; }
    return b;
  }
  // soru / kavram bağlamı (işaretsiz formülde sembolün anlamını daraltır): öğe özniteliği (data-ab-soru / data-ab-kavram) ya da Ders Kitaplığı adresi (#kitap/S12/k/kavram)
  function baglamBul(el) {
    const O = {};
    try {
      const s = el && el.closest ? el.closest('[data-ab-soru]') : null; if (s) O.soru = s.getAttribute('data-ab-soru');
      const k = el && el.closest ? el.closest('[data-ab-kavram]') : null; if (k) O.kavram = k.getAttribute('data-ab-kavram');
    } catch (e) { /* yok */ }
    if (/\/ders-kitapligi\//.test(location.pathname)) {
      const h = decodeURIComponent(location.hash || '');
      if (!O.soru) { const m = /^#[a-z0-9]+\/(S\d+)(?=\/|$)/i.exec(h); if (m) O.soru = m[1]; }
      if (!O.kavram) { const m = /\/k\/([^/?#]+)/.exec(h); if (m) O.kavram = m[1]; }
    }
    return O;
  }
  // bağlamdaki kavramlar: çözücünün verdiği kavram(lar) + sorunun kavramları (veri: sk) + adresteki kavram
  function baglamListe(b, V) {
    const L = [...(Array.isArray(b.kavram) ? b.kavram : b.kavram ? [b.kavram] : []), ...((V.sk && b.soru && V.sk[b.soru]) || []), ...(b.kavramH ? [b.kavramH] : [])];
    return [...new Set(L)];
  }
  function kume(root, tur) {
    if (!root) return new Set();
    let o = KUME.get(root); if (!o) KUME.set(root, (o = {}));
    if (o[tur]) return o[tur];
    const S = new Set();
    if (tur === 's') { for (const e of root.querySelectorAll('[data-abt="i"]')) for (const c of siniflar(e)) S.add(c); }
    else for (const e of root.querySelectorAll('[data-abk], [class*="abk-"]')) {
      let k = e.getAttribute('data-abk');
      if (!k) { const c = [...e.classList].find((x) => x.startsWith('abk-')); if (c) k = anahtarCoz(c.slice(4)); }
      if (k) S.add(sade(k));
    }
    o[tur] = S; return S;
  }
  function kavramSec(verilen, root, V, tur, x) {
    const kv = V.kv || {};
    const L = (Array.isArray(verilen) ? verilen : verilen ? [verilen] : []).filter((k) => kv[k] && kv[k][tur] && kv[k][tur][x]);
    const aday = L.length ? L : Object.keys(kv).filter((k) => kv[k][tur] && kv[k][tur][x]);
    if (aday.length <= 1) return aday[0] || null;
    const S = kume(root, tur);
    let en = null, p = -1, boy = 1e9;
    for (const k of aday) { const m = kv[k][tur]; let n = 0; for (const y of S) if (m[y]) n++; const b = Object.keys(m).length; if (n > p || (n === p && b < boy)) { p = n; en = k; boy = b; } }
    return en;
  }
  // tıklanan atomun komşularıyla çok harfli sembol (ET, NSE, PMP)
  function komsuAday(el) {
    const O = [];
    if (!el || el.getAttribute('data-abt') !== 'a') return O;
    const tek = (e) => e && e.getAttribute && e.getAttribute('data-abt') === 'a' && !e.getAttribute('data-abg') && /^[A-Za-z]$/.test(sade(e.getAttribute('data-abk')));
    if (!tek(el)) return O;
    const sag = [], sol = [];
    for (let n = el.nextElementSibling, i = 0; i < 3 && tek(n); n = n.nextElementSibling, i++) sag.push(n);
    for (let n = el.previousElementSibling, i = 0; i < 3 && tek(n); n = n.previousElementSibling, i++) sol.push(n);
    const k = (e) => sade(e.getAttribute('data-abk'));
    for (let a = Math.min(2, sol.length); a >= 0; a--) for (let b = Math.min(3, sag.length); b >= 0; b--) {
      if (a + b === 0) continue;
      const E = [...sol.slice(0, a).reverse(), el, ...sag.slice(0, b)];
      if (E.length > 4) continue;
      O.push({ key: E.map(k).join(''), el: E });
    }
    return O.sort((x, y) => y.key.length - x.key.length);
  }
  function cozumle(b, el, V) {
    V = V || BOS();
    const T = V.terim || {}, out = { ders: b.ders, key: b.key ? sade(b.key) : '', ham: b.key || '', alt: [], grup: el ? grupEl(el) : [] };
    if (b.id && T[b.id]) { out.id = b.id; out.kavram = Array.isArray(b.kavram) ? b.kavram[0] : b.kavram; return out; }
    if (b.id && /^t-/.test(b.id) && !b.sinif) b.sinif = b.id;
    // çözücü sınıf adını öneksiz verdiyse ({id:'P'} ← t-P)
    if (b.id && !b.sinif && !/^t-/.test(b.id) && Object.values(V.kv || {}).some((o) => o.s && o.s[`t-${b.id}`])) b.sinif = `t-${b.id}`;
    if (b.sinif) {
      const X = b.sinif;
      if (T[X.slice(2)]) out.id = X.slice(2);
      else {
        const k = kavramSec(b.kavram, b.root, V, 's', X);
        if (k) { out.id = V.kv[k].s[X]; out.kavram = k; }
      }
      if (out.id) { for (const o of Object.values(V.kv || {})) { const y = o.s && o.s[X]; if (y && y !== out.id && !out.alt.includes(y) && out.alt.length < 4) out.alt.push(y); } return out; }
    }
    const bir = el && el.getAttribute && el.getAttribute('data-abu'); if (bir && T['birim/' + bir]) { out.id = 'birim/' + bir; return out; }
    if (V.tur && out.key && el && el.getAttribute && el.getAttribute('data-abc')) { const id = V.tur[out.key]; if (id && T[id]) { out.id = id; return out; } }
    const adaylar = [];
    for (const a of komsuAday(el)) adaylar.push(a);
    if (out.key) {
      adaylar.push({ key: out.key });
      const tk = out.key.replace(/_\{([A-Z][A-Za-z0-9]*\d[A-Za-z0-9]*)\}$/, (_, x) => '_' + x.replace(/(\d+)/g, '_$1')); if (tk !== out.key) adaylar.push({ key: tk });
      const tab = out.key.replace(/\^\{[^{}]*\}$|\^.$/, ''); if (tab !== out.key) adaylar.push({ key: tab });
      const t2 = tab.replace(/_\{[^{}]*\}$|_.$/, ''); if (t2 !== tab && t2.length) adaylar.push({ key: t2, yaklasik: 1 });
    }
    const bag = baglamListe(b, V);
    for (const a of adaylar) {
      const k = kavramSec(bag.length ? bag : null, b.root, V, 'm', a.key);
      let id = k ? V.kv[k].m[a.key] : null;
      const L = V.sembol[a.key] || [];
      // sembol dizininden seçerken bağlamdaki kavrama bağlı anlam önce (yoksa dizinin ilki: ders kitabı terimi, Akademi anlatımı en sonda)
      if (!id && L.length) id = (bag.length && L.find((x) => T[x] && (T[x].k || []).some((y) => bag.includes(y)))) || L[0];
      if (!id) continue;
      out.id = id; out.kavram = k || undefined; out.key = a.key; if (a.el) out.grup = a.el; if (a.yaklasik) out.yaklasik = 1;
      out.alt = k && V.kv[k].tek && bag.includes(k) ? [] : L.filter((x) => x !== id).slice(0, 4);
      return out;
    }
    return out;
  }
  // senkron kimlik (AbMenu): veri yüklüyse çözülür, değilse geçici kimlik (t-X / sembol:…)
  function bul(el) {
    const e = terimEl(el); if (!e) return null;
    const b = bilgiAl(e), V = VERI[b.ders];
    if (V) { const c = cozumle(b, e, V); return { id: c.id || `sembol:${c.key}`, ders: b.ders, el: e }; }
    if (b.ders) veriAl(b.ders);
    return { id: b.id || b.sinif || `sembol:${sade(b.key)}`, ders: b.ders, el: e };
  }
  // kimlik biçimleri (hepsi aynı terime çözülür): «kavram/terim» (veri anahtarı) · «t-<veri anahtarı>» (AbTerim.sar sınıfı) · «t-X» (formül sınıfı → kavram eşlemesi)
  // · «X» (öneksiz sınıf adı / sembol) · «sembol:<anahtar>» (veri yüklenmeden verilen geçici kimlik)
  function geciciCoz(id, ders) {
    const V = VERI[dersNorm(ders)]; if (!V || id == null || id === '') return null;
    id = String(id);
    if (V.terim[id]) return id;
    const kv = V.kv || {};
    if (/^t-/.test(id)) {
      if (V.terim[id.slice(2)]) return id.slice(2);
      for (const o of Object.values(kv)) if (o.s && o.s[id]) return o.s[id];
      return null;
    }
    if (/^sembol:/.test(id)) { const L = V.sembol[sade(id.slice(7))]; return L && L[0] ? L[0] : null; }
    const m = /^([^/]+)\/(.+)$/.exec(id);
    if (m && kv[m[1]]) { const o = kv[m[1]], y = (o.s && o.s[`t-${m[2]}`]) || (o.m && o.m[sade(m[2])]); if (y && V.terim[y]) return y; }
    for (const o of Object.values(kv)) if (o.s && o.s[`t-${id}`]) return o.s[`t-${id}`];
    const L = V.sembol[sade(id)]; return L && L[0] ? L[0] : null;
  }
  // ad: veri henüz yüklenmediyse yükleme başlar ('' döner; menü bir sonraki açılışta adı gösterir — formül bağlanınca veri zaten boşta yüklenir)
  function ad(id, ders) { const dn = dersNorm(ders) || dersBul(null), V = VERI[dn]; if (!V) { if (dn) veriAl(dn); return ''; } const k = geciciCoz(id, dn); return k && V.terim[k] ? V.terim[k].tr || '' : ''; }
  function liste(kap) {
    if (!kap) return [];
    tara(kap);
    const O = [], gor = new Set();
    const L = kap.matches && kap.matches('[data-abt]') ? [kap] : [...kap.querySelectorAll('[data-abt]')];
    for (const e of L) {
      const g = e.getAttribute('data-abg'); if (g) { if (gor.has('g' + g)) continue; gor.add('g' + g); }
      const r = bul(e); if (!r) continue;
      const k = r.ders + '|' + r.id; if (gor.has(k)) continue; gor.add(k);
      const V = VERI[r.ders], kk = V ? geciciCoz(r.id, r.ders) : null, t = kk && V.terim[kk];
      const sem = (g && e.getAttribute('data-abc') ? grupEl(e).map(kMetin).join('') : (e.textContent || '').trim()) || (e.getAttribute('data-abk') || '');
      O.push({ id: r.id, ders: r.ders, el: e, ad: t ? `${sem && sem.length <= 14 ? sem + ' · ' : ''}${t.tr}` : `${sem || r.id}` });
    }
    return O;
  }

  // ---------------------------------------------------------------- ilgili
  function urlCoz(u) {
    let h = u;
    try { h = new URL(u, /^(#|\.|\/|[a-z]+:)/i.test(u) ? location.href : KOK).href; } catch (e) { return u; }
    try { const a = new URL(h), b = new URL(location.href); const yol = (p) => p.replace(/index\.html$/, ''); if (a.origin === b.origin && yol(a.pathname) === yol(b.pathname) && a.hash) return b.pathname + b.search + a.hash; } catch (e) { /* olduğu gibi */ }
    return h;
  }
  function ilgiliV(id, V) {
    const t = V.terim[id], R = { soru: [], kavram: [], formul: [], sayfa: [] };
    if (!t) return R;
    const dk = V.dk || '';
    for (const s of (t.b && t.b.s) || []) R.soru.push({ ad: `${s} · ${V.soru[s] || ''}`.replace(/ · $/, ''), url: dk ? `${dk}/${s}` : '' });
    for (const k of t.k || []) { const K = V.kavram[k]; if (!K) continue; R.kavram.push({ ad: K.ad, url: dk ? `${dk}/k/${k}` : '' }); if (K.f) R.formul.push({ ad: `${K.ad} · formül`, url: dk ? `${dk}/k/${k}/formul` : '' }); }
    if (t.fark && t.fark.ile && V.terim[t.fark.ile]) { const f = t.fark.ile; R.sayfa.push({ ad: `Karşılaştır: ${V.terim[f].tr}`, git: () => ac(f, { ders: V.ders }) }); }
    for (const a of ['soru', 'kavram', 'formul']) R[a] = R[a].filter((x) => x.url).map((x) => Object.assign(x, { url: urlCoz(x.url) }));
    return R;
  }
  function ilgili(id, ders) {
    ders = dersNorm(ders) || dersBul(null);
    return veriAl(ders).then((V) => { const k = geciciCoz(id, ders) || id; return ilgiliV(k, V); });
  }

  // ---------------------------------------------------------------- stil
  function stil() {
    if (d.getElementById('abt-stil')) return;
    const s = d.createElement('style'); s.id = 'abt-stil';
    s.textContent = `
[data-abt]{cursor:pointer}
svg [data-abt]{pointer-events:bounding-box}
[data-abt-f] .vlist,[data-abt-f] .pstrut{pointer-events:none}
[data-abt-f] [data-abt],[data-abt-f] [data-abt] *{pointer-events:auto}
.katex [data-abt]:hover,mjx-container [data-abt]:hover,.katex [data-abt].abt-on,mjx-container [data-abt].abt-on{background:rgba(29,95,214,.14);border-radius:3px;box-shadow:0 0 0 2px rgba(29,95,214,.14)}
svg [data-abt]:hover,svg [data-abt].abt-on{color:#1d5fd6;fill:#1d5fd6}
[data-abt].abt-odak{outline:2px solid #1d5fd6;outline-offset:2px;border-radius:3px}
[data-abt-sekme]:focus:not(:focus-visible){outline:none}
[data-abt-sekme]:focus-visible{outline:2px solid #1d5fd6;outline-offset:3px;border-radius:4px}
.abt-hit{fill:transparent!important;stroke:none!important;pointer-events:all}
.abt-serit{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}
.abt-cipt{font:600 14px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;min-height:32px;padding:4px 10px;border-radius:999px;border:1px solid #c9d2dd;background:transparent;color:inherit;cursor:pointer}
.abt-kart{position:fixed;left:0;top:0;z-index:${Z_KART};box-sizing:border-box;width:min(384px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;overscroll-behavior:contain;margin:0;padding:12px 14px 10px;border:1px solid #d6dbe1;border-radius:14px;background:#fff;color:#16181d;box-shadow:0 18px 48px rgba(10,20,40,.22),0 2px 8px rgba(10,20,40,.08);font:400 15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:0;text-align:left;text-transform:none;-webkit-text-size-adjust:100%}
.abt-kart[hidden],.abt-kart [hidden]{display:none!important}
.abt-kart *{box-sizing:border-box}
.abt-kart svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.abt-ust{display:flex;align-items:flex-start;gap:10px}
.abt-sem{flex:none;min-width:34px;padding:2px 8px;border-radius:8px;background:#eef3fb;color:#123a7a;font:600 19px/1.35 "Cambria Math","STIX Two Math","Times New Roman",serif;text-align:center}
.abt-sem .katex{font-size:1em}
.abt-adlar{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.abt-tr{font-size:17px;font-weight:700;line-height:1.3;overflow-wrap:anywhere}
.abt-en{color:#4b5563;font-style:italic;overflow-wrap:anywhere}
.abt-x{flex:none;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;margin:-6px -8px 0 0;padding:0;border:0;border-radius:10px;background:transparent;color:#4b5563;cursor:pointer}
.abt-x:hover,.abt-x:focus-visible{background:rgba(29,95,214,.12);color:#16181d}
.abt-birim{margin:8px 0 0;color:#16181d}
.abt-et{display:inline-block;min-width:44px;margin-right:6px;color:#4b5563;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.03em}
.abt-tanim{margin:4px 0 0;color:#374151;font-size:14px}.abt-kart:not(.abt-gomulu) .abt-tanim{font-size:15.5px;line-height:1.45;margin-top:6px}
.abt-cipler{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 2px}
.abt-cip{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:5px 11px;border:1px solid #d6dbe1;border-radius:999px;background:transparent;color:#4b5563;font:600 14px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer}
.abt-cip b{font-weight:700}
.abt-cip.abt-sira{border-color:#1d5fd6;color:#1d5fd6;background:rgba(29,95,214,.07)}
.abt-cip[aria-expanded=true]{border-color:transparent;background:#eef3fb;color:#123a7a}
.abt-cip:focus-visible,.abt-alt button:focus-visible,.abt-git:focus-visible,.abt-ilg-l a:focus-visible{outline:2px solid #1d5fd6;outline-offset:2px}
.abt-bolum{margin:10px 0 0;padding:10px 0 0;border-top:1px solid #e5e9ef}
.abt-bolum[hidden]{display:none}
.abt-bolum h4{margin:0 0 4px;font-size:13px;font-weight:700;color:#4b5563;text-transform:uppercase;letter-spacing:.03em}
.abt-bolum p{margin:0 0 4px}
.abt-enm{color:#4b5563;font-style:italic}
.abt-yok{color:#6b7280}
.abt-kalip{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.abt-kalip ul{margin:2px 0 0;padding:0 0 0 16px}
.abt-kalip li{margin:0 0 3px}
.abt-dil{display:inline-block;padding:0 6px;border-radius:5px;background:#eef3fb;color:#123a7a;font-size:12px;font-weight:700}
.abt-git{display:inline-flex;align-items:center;gap:2px;min-height:32px;margin:4px 0 0;padding:4px 8px;border:0;border-radius:8px;background:transparent;color:#1d5fd6;font:600 14px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer}
.abt-git:hover{background:rgba(29,95,214,.08)}
.abt-baska{margin:8px 0 0;font-size:14px;color:#4b5563}
.abt-alt{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 0;padding:8px 0 0;border-top:1px solid #e5e9ef}
.abt-alt button{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:6px 10px;border:0;border-radius:10px;background:transparent;color:#1d5fd6;font:600 14px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer}
.abt-alt button:hover{background:rgba(29,95,214,.08)}
.abt-ilg-l{margin:6px 0 0}
.abt-ilg-l[hidden]{display:none}
.abt-ilg-g{margin:0 0 8px}
.abt-ilg-g b{display:block;margin:0 0 2px;font-size:13px;color:#4b5563;text-transform:uppercase;letter-spacing:.03em}
.abt-ilg-l a,.abt-ilg-l button.abt-ilg-o{display:block;width:100%;min-height:32px;padding:6px 8px;border:0;border-radius:8px;background:transparent;color:#1d5fd6;font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left;text-decoration:none;cursor:pointer}
.abt-ilg-l a:hover,.abt-ilg-l button.abt-ilg-o:hover{background:rgba(29,95,214,.08)}
.abt-hz{margin:8px 0 0;color:#4b5563}
.abt-tut{display:none}
.abt-kart.abt-sayfa{left:0!important;right:0;top:auto!important;bottom:0;width:auto;max-height:min(62vh,560px);border-radius:16px 16px 0 0;border-bottom:0;padding:6px 16px calc(12px + env(safe-area-inset-bottom,0px))}
.abt-kart.abt-sayfa .abt-tut{display:block;width:44px;height:5px;margin:0 auto 8px;border-radius:3px;background:#c9d2dd;touch-action:none}
.abt-kart.abt-sayfa .abt-kalip{grid-template-columns:1fr}
.abt-kart.abt-sayfa.abt-yukari{top:0!important;bottom:auto;border-radius:0 0 16px 16px;border-top:0;border-bottom:1px solid #d6dbe1;padding:calc(10px + env(safe-area-inset-top,0px)) 16px 10px}
.abt-kart.abt-sayfa.abt-yukari .abt-tut{display:none}
.abt-kart.abt-koyu.abt-yukari{border-bottom-color:#30363d}
.abt-kart.abt-gomulu{position:static;z-index:auto;width:auto;max-height:none;border:0;border-radius:0;box-shadow:none;background:transparent;color:inherit;padding:10px 12px}
.abt-kart.abt-koyu{background:#161b22;color:#e6edf3;border-color:#30363d;box-shadow:0 12px 36px rgba(0,0,0,.55)}
.abt-koyu .abt-sem,.abt-koyu .abt-dil,.abt-koyu .abt-cip[aria-expanded=true]{background:#1f2a3a;color:#a5d0ff}
.abt-koyu :is(.abt-en,.abt-et,.abt-enm,.abt-bolum h4,.abt-baska,.abt-ilg-g b,.abt-hz,.abt-cip,.abt-x){color:#a9b4c0}
.abt-koyu .abt-yok{color:#8b96a3}
.abt-koyu .abt-tanim,.abt-koyu .abt-birim{color:#d5dde6}
.abt-koyu .abt-cip{border-color:#30363d}
.abt-koyu .abt-cip.abt-sira{border-color:#79b8ff;color:#79b8ff;background:rgba(121,184,255,.1)}
.abt-koyu :is(.abt-alt button,.abt-git,.abt-ilg-l a,.abt-ilg-l button.abt-ilg-o){color:#79b8ff}
.abt-koyu :is(.abt-bolum,.abt-alt){border-color:#30363d}
.abt-koyu .abt-x:hover{color:#e6edf3}
.abt-koyu.abt-sayfa .abt-tut{background:#3b4450}
.abt-ip{position:fixed;left:0;top:0;z-index:${Z_IP};box-sizing:border-box;max-width:min(320px,calc(100vw - 12px));margin:0;padding:5px 9px;border-radius:8px;background:#111827;color:#fff;font:500 13px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.25)}
.abt-ip[hidden]{display:none!important}
.abt-ip.abt-koyu{background:#e6edf3;color:#0d1117}
html.abt-az .abt-kart{transition:none}
@media (prefers-reduced-motion: no-preference){html:not(.abt-az) .abt-kart.abt-sayfa{animation:abt-yuk .16s ease-out}}
@keyframes abt-yuk{from{transform:translateY(24px);opacity:.6}to{transform:none;opacity:1}}
`;
    (d.head || H).appendChild(s);
  }

  // ---------------------------------------------------------------- kart
  let KART = null, ACIK = null, istek = 0;
  const BOLUM = [{ ad: 'Gerçek olay', no: '④' }, { ad: 'Farkı', no: '⑤' }, { ad: 'Soruda böyle geçer', no: '⑥' }];
  // TeX → okunur Unicode (kart başlığı, arama, eksik listesi): \Delta z → Δz, \bar{X} → X̄; tut ise alt / üst simge (_{…} ^{…}) korunur
  const YUNAN_TERS = {}; for (const [u, a] of Object.entries(YUNAN)) { const cp = u.codePointAt(0); if (!YUNAN_TERS[a] && !(cp >= 0x1d400 && cp <= 0x1d7ff)) YUNAN_TERS[a] = u; }
  const YUNAN_AD = Object.keys(YUNAN_TERS).sort((a, b) => b.length - a.length);
  const BICIM = /^(mathrm|text|mathit|operatorname|textrm|mathsf|textit|boldsymbol|mathbf|bm|left|right|displaystyle|textstyle|limits|mathcal|mathbb)$/;
  function texUni(s, tut) {
    let t = String(s == null ? '' : s);
    if (t === EULER) return 'e';
    t = t.replace(/\\(?:bar|overline|widebar)\s*\{([^{}]*)\}/g, '$1̄').replace(/\\bar\s*([A-Za-z0-9])/g, '$1̄')
      .replace(/\\hat\s*\{([^{}]*)\}/g, '$1̂').replace(/\\dot\s*\{([^{}]*)\}/g, '$1̇').replace(/\\tilde\s*\{([^{}]*)\}/g, '$1̃').replace(/\\vec\s*\{([^{}]*)\}/g, '$1⃗');
    t = t.replace(/\\([A-Za-z]+)\s?/g, (m, a) => {
      if (YUNAN_TERS[a]) return YUNAN_TERS[a];
      if (a === 'cdot' || a === 'times') return '·';
      if (a === 'exp') return 'e';
      if (BICIM.test(a)) return '';
      const g = YUNAN_AD.find((x) => a.startsWith(x)); // sade() anahtarı «\Deltaz» = \Delta + z
      return g ? YUNAN_TERS[g] + a.slice(g.length) : a;
    }).replace(/\\[,;:!> ]/g, ' ');
    if (!tut) t = t.replace(/[_^]\{([^{}]*)\}/g, '$1').replace(/_/g, '').replace(/[{}]/g, '');
    return t.replace(/\s+/g, ' ').normalize('NFC').trim();
  }
  function sembolHtml(s) {
    s = String(s || ''); if (s === EULER) s = 'e';
    // throwOnError: tanımsız komut (\Deltaz) KaTeX'te kırmızı ham TeX olarak çizilir → hata verdir, okunur düz yazıya düş
    if (/\\|[_^]\{/.test(s) && W.katex) { try { return W.katex.renderToString(s, { throwOnError: true, strict: 'ignore' }); } catch (e) { /* düz yaz */ } }
    return esc(texUni(s, true)).replace(/_\{([^{}]*)\}|_(\w)/g, (_, a, b) => `<sub>${a || b}</sub>`).replace(/\^\{([^{}]*)\}|\^(\w)/g, (_, a, b) => `<sup>${a || b}</sup>`);
  }
  function bolumHtml(i, t, V, tam) {
    if (i === 0) {
      const o = t.ornek;
      if (!o || !o.tr) return ''; /* v5.3: boş bölüm gösterilmez */
      const bas = o.kitap ? 'Kitaptan örnek' : o.kavram ? `Gerçek olay · ${esc(o.olay || 'konudan')}` : `Gerçek olay${o.olay ? ' · ' + esc(o.olay) : ''}`;
      return `<h4>${bas}</h4><p>${esc(o.tr)}</p>${o.en ? `<p class="abt-enm" lang="en">${esc(o.en)}</p>` : ''}${o.ktr && tam ? `<p class="abt-yok">Kitaptan: ${esc(o.ktr)}</p>` : ''}`;
    }
    if (i === 1) {
      const f = t.fark;
      if (!f || !f.tr) return '';
      const hedef = f.ile && V.terim[f.ile];
      const ad = f.ad || (hedef ? hedef.tr : '');
      return `<h4>${ad ? `${esc(ad)} ile farkı` : 'Benzer kavramdan farkı'}</h4><p>${esc(f.tr)}</p>${f.en ? `<p class="abt-enm" lang="en">${esc(f.en)}</p>` : ''}${hedef ? `<button type="button" class="abt-git" data-id="${esc(f.ile)}">${esc(hedef.tr)} kartı${SIMGE.ok}</button>` : ''}`;
    }
    const k = t.kalip || {}, tr = k.tr || [], en = k.en || [];
    if (!tr.length && !en.length) return '';
    const li = (L) => (L.length ? `<ul>${L.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="abt-yok">—</p>');
    return `<h4>Soruda böyle geçer</h4><div class="abt-kalip"><div><span class="abt-dil">TR</span>${li(tr)}</div><div lang="en"><span class="abt-dil">EN</span>${li(en)}</div></div>`;
  }
  function kartIc(c, V, tam) {
    const t = c.id ? V.terim[c.id] : null;
    const kapat = tam ? '' : `<button type="button" class="abt-x" aria-label="Kapat">${SIMGE.x}</button>`;
    if (!t) {
      // görünen sembol: atomun ham metni (Δz), sade() anahtarı (\Deltaz) değil
      const sem = c.ara ? c.key : (c.ham || c.key || '?');
      return `<div class="abt-tut" aria-hidden="true"></div><div class="abt-ust"><span class="abt-sem">${sembolHtml(sem)}</span><div class="abt-adlar"><b class="abt-tr">${c.ara ? esc(c.ara) : 'Formül terimi'}</b></div>${kapat}</div>
<p class="abt-hz">${c.ara ? 'Bu ifade terim sözlüğünde bulunamadı.' : 'Bu sembol için ayrı kart yok; sitede arayabilirsin.'}</p>
<div class="abt-alt"><button type="button" class="abt-ara">${SIMGE.ara}Sitede ara: ‹${esc(c.ara || texUni(sem))}›</button></div>`;
    }
    const sem = (t.s || [])[0] || c.key || '';
    const acilan = tam ? 3 : (ACIK ? ACIK.acilan : 0);
    const BV = BOLUM.map((B, i) => !!bolumHtml(i, t, V, tam));
    const cip = BOLUM.map((B, i) => `<button type="button" class="abt-cip${!tam && i === acilan ? ' abt-sira' : ''}" data-b="${i}"${BV[i] ? '' : ' hidden'} aria-expanded="${i < acilan}" aria-controls="abt-b${i}"><b>${B.no}</b>${B.ad}</button>`).join('');
    const bol = BOLUM.map((B, i) => `<section class="abt-bolum" id="${tam ? '' : 'abt-b' + i}" data-b="${i}"${i < acilan && BV[i] ? '' : ' hidden'}>${bolumHtml(i, t, V, tam)}</section>`).join('');
    const alt = (c.alt || []).filter((x) => V.terim[x]).slice(0, 3);
    const baska = alt.length ? `<p class="abt-baska">Bu sembolün başka anlamı: ${alt.map((x) => `<button type="button" class="abt-git" data-id="${esc(x)}">${esc(V.terim[x].tr)}</button>`).join(' ')}</p>` : '';
    const tanim = tam && t.tanim && (t.tanim.tr || t.tanim.en) ? `<p class="abt-tanim">${esc(t.tanim.tr || '')}${t.tanim.en ? ` <span class="abt-enm" lang="en">${esc(t.tanim.en)}</span>` : ''}</p>` : '';
    const kisa = !tam && t.tanim && t.tanim.tr && t.tanim.tr.length <= 240 ? `<p class="abt-tanim">${esc(t.tanim.tr)}</p>` : '';
    const brm = t.birim && !/^[-–—]$/.test(t.birim) ? `<p class="abt-birim"><span class="abt-et">Birim</span>${esc(t.birim)}</p>` : '';
    const tipik = tam && t.tipik ? `<p class="abt-birim"><span class="abt-et">Tipik</span>${esc(t.tipik)}</p>` : '';
    return `<div class="abt-tut" aria-hidden="true"></div><div class="abt-ust"><span class="abt-sem">${sembolHtml(sem)}</span><div class="abt-adlar"><b class="abt-tr">${esc(t.tr || '')}</b>${t.en ? `<span class="abt-en" lang="en">${esc(t.en)}</span>` : ''}</div>${kapat}</div>
${brm}${kisa}${tanim}${tipik}${c.yaklasik ? '<p class="abt-baska">Yakın eşleşme (alt simgesiz sembol).</p>' : ''}
${tam ? '' : `<div class="abt-cipler" role="group" aria-label="Kart bölümleri">${cip}</div>`}${bol}${baska}
<div class="abt-alt">${tam ? '' : `<button type="button" class="abt-ilg" aria-expanded="false">${SIMGE.ilg}İlgili</button><button type="button" class="abt-pn">${SIMGE.pn}Pencerede aç</button>`}</div><div class="abt-ilg-l"${tam ? '' : ' hidden'}></div>`;
  }
  function ilgiliCiz(kap, id, ders) {
    if (!kap) return;
    kap.innerHTML = '<p class="abt-yok">Yükleniyor…</p>';
    ilgili(id, ders).then((R) => {
      const g = (ad, L) => (L && L.length ? `<div class="abt-ilg-g"><b>${ad}</b>${L.slice(0, 10).map((x, i) => (x.url ? `<a href="${esc(x.url)}">${esc(x.ad)}</a>` : `<button type="button" class="abt-ilg-o" data-ilg="${ad}:${i}">${esc(x.ad)}</button>`)).join('')}</div>` : '');
      const h = g('Sorular', R.soru) + g('Kavramlar', R.kavram) + g('Formüller', R.formul) + g('Karşılaştır', R.sayfa);
      kap.innerHTML = h || '<p class="abt-yok">Bağlı soru ya da kavram bulunmuyor.</p>';
      kap.__abtR = R;
    });
  }
  function ilerle(hedef) {
    if (!ACIK || !ACIK.c.id) return;
    const n = hedef == null ? Math.min(3, ACIK.acilan + 1) : Math.max(ACIK.acilan, Math.min(3, hedef));
    if (n === ACIK.acilan) { bolumGoster(KART.querySelector(`.abt-bolum[data-b="${Math.max(0, n - 1)}"]`)); return; }
    ACIK.acilan = n;
    KART.querySelectorAll('.abt-cip').forEach((b, i) => { b.setAttribute('aria-expanded', String(i < n)); b.classList.toggle('abt-sira', i === n); });
    KART.querySelectorAll('.abt-bolum').forEach((s, i) => { s.hidden = i >= n; });
    yerlestir();
    bolumGoster(KART.querySelector(`.abt-bolum[data-b="${n - 1}"]`));
  }
  // yeni açılan bölümü yalnız kartın İÇİNDE görünür yap (scrollIntoView sayfayı / çekmeceyi de oynatır, terim imlecin altından kaçar)
  function bolumGoster(s) {
    if (!s || !KART) return;
    const kr = KART.getBoundingClientRect(), sr = s.getBoundingClientRect();
    let dy = 0;
    if (sr.bottom > kr.bottom - 4) dy = Math.min(sr.bottom - kr.bottom + 10, sr.top - kr.top - 8);
    else if (sr.top < kr.top) dy = sr.top - kr.top - 8;
    if (!dy) return;
    try { KART.scrollBy({ top: dy, behavior: azHareket() ? 'auto' : 'smooth' }); } catch (e) { KART.scrollTop += dy; }
  }
  function kartKur() {
    stil();
    if (KART && KART.isConnected) return KART;
    KART = d.createElement('div');
    KART.className = 'abt-kart'; KART.hidden = true;
    KART.setAttribute('role', 'dialog'); KART.setAttribute('aria-modal', 'false');
    KART.setAttribute('data-abmenu', 'yok');
    KART.addEventListener('click', kartTik);
    KART.addEventListener('pointerdown', sayfaSurukle);
    (d.body || H).appendChild(KART);
    return KART;
  }
  function kartTik(e) {
    const b = e.target.closest('button, a'); if (!b || !ACIK) return;
    if (b.classList.contains('abt-x')) { kapat(true); return; }
    if (b.classList.contains('abt-cip')) { ilerle(+b.dataset.b + 1); return; }
    if (b.classList.contains('abt-git') && b.dataset.id) { const V = VERI[ACIK.ders]; const id = b.dataset.id; const el = ACIK.el; kapat(); goster({ id, ders: V ? V.ders : ACIK.ders, alt: [], grup: [] }, null, { x: ACIK && ACIK.x, y: ACIK && ACIK.y, rect: el && el.isConnected ? el.getBoundingClientRect() : null }); return; }
    if (b.classList.contains('abt-ilg')) { const L = KART.querySelector('.abt-ilg-l'); const ac = L.hidden; L.hidden = !ac; b.setAttribute('aria-expanded', String(ac)); if (ac) ilgiliCiz(L, ACIK.c.id, ACIK.ders); yerlestir(); return; }
    if (b.classList.contains('abt-ilg-o')) { const L = KART.querySelector('.abt-ilg-l'); const [g, i] = (b.dataset.ilg || '').split(':'); const R = L && L.__abtR; const ad = { Sorular: 'soru', Kavramlar: 'kavram', 'Formüller': 'formul', 'Karşılaştır': 'sayfa' }[g]; const x = R && R[ad] && R[ad][+i]; kapat(); if (x && x.git) x.git(); return; }
    if (b.classList.contains('abt-pn')) { pencereAc(); return; }
    if (b.classList.contains('abt-ara')) { const q = ACIK.c.ara || texUni(ACIK.c.ham || ACIK.c.key || ''); kapat(); const A = ustAl('AraBalon'); if (A && A.ara) A.ara(q); return; }
    if (b.tagName === 'A') kapat();
  }
  // telefonda alttan sayfayı tutamaktan aşağı çekince kapanır
  function sayfaSurukle(e) {
    if (!KART.classList.contains('abt-sayfa') || !e.target.classList.contains('abt-tut')) return;
    const y0 = e.clientY;
    const hareket = (m) => { const dy = Math.max(0, m.clientY - y0); KART.style.transform = dy ? `translateY(${dy}px)` : ''; };
    const bit = (m) => { d.removeEventListener('pointermove', hareket); d.removeEventListener('pointerup', bit); d.removeEventListener('pointercancel', bit); const dy = m.clientY - y0; KART.style.transform = ''; if (dy > 60) kapat(true); };
    d.addEventListener('pointermove', hareket); d.addEventListener('pointerup', bit); d.addEventListener('pointercancel', bit);
  }
  function vurguTemizle() { for (const e of d.querySelectorAll('.abt-on')) e.classList.remove('abt-on'); }
  function goster(c, el, o) {
    o = o || {};
    const V = VERI[c.ders] || BOS();
    kartKur();
    vurguTemizle();
    const bosluk = ACIK && ACIK.bosluk; // başka terime geçerken geçici alt boşluk yeni kartla sürer, kapanınca geri alınır
    ACIK = { bosluk, id: c.id || null, ders: c.ders, el: el || null, c, acilan: Math.max(0, Math.min(3, o.acilan || 0)), x: o.x, y: o.y, rect: (el && el.isConnected ? kacinAlan(el, el.getBoundingClientRect()) : null) || o.rect || null, onceki: o.klavye ? d.activeElement : null };
    for (const e of c.grup && c.grup.length ? c.grup : el ? [el] : []) e.classList && e.classList.add('abt-on');
    const t = c.id ? V.terim[c.id] : null;
    KART.classList.toggle('abt-koyu', koyuMu());
    KART.classList.toggle('abt-sayfa', sayfaKipi());
    H.classList.toggle('abt-az', azHareket());
    KART.setAttribute('aria-label', t ? `Terim kartı: ${t.tr}` : 'Terim kartı');
    KART.innerHTML = kartIc(c, V, false);
    KART.hidden = false;
    KART.scrollTop = 0;
    ACIK.cls = ayirtSinif(el);
    yerlestir(true);
    // IST-012: sayfa tıkta formülü yeniden çizdiyse ya da üstüne satır eklediyse (sınav atölyesi atlası) terim kayar → kart yeni yerine göre
    clearInterval(IZ); { const a0 = ACIK; let son = null; IZ = setInterval(() => {
      if (ACIK !== a0 || !KART || KART.hidden) { clearInterval(IZ); return; }
      if (KART.classList.contains('abt-sayfa')) return;
      const e = a0.el && a0.el.isConnected ? a0.el : null, q = e ? e.getBoundingClientRect() : null, t = q ? Math.round(q.top) : null;
      if ((son !== null && t !== null && Math.abs(t - son) > 2) || (!e && a0.cls && a0.cls.length)) yerlestir();
      son = t;
    }, 150); }
    if (!c.id && !c.ara && c.key) eksikYaz(c.ders, c.key, texUni(c.ham || c.key));
    if (o.klavye) { const f = KART.querySelector('.abt-cip, .abt-ara, .abt-x'); if (f) f.focus({ preventScroll: true }); }
    ipKapat();
    try { d.dispatchEvent(new CustomEvent('abterim-ac', { detail: { id: c.id, ders: c.ders } })); } catch (e) { /* yok */ }
  }
  // IST-012: formüldeki terimin kutusu glifin altını / üssünü kapsamaz → kart terimin (ve formülün) üstüne biniyordu, parlayan terim okunmuyordu.
  // Kartın kaçınacağı alan = terim ∪ bulunduğu formül satırı (KaTeX / MathJax), en az 6 px pay.
  function kacinAlan(el, r0) {
    let r = r0 ? { left: r0.left, right: r0.right, top: r0.top, bottom: r0.bottom, width: r0.width, height: r0.height } : null;
    if (!el || !el.isConnected || !r) return r;
    const f = el.closest && el.closest('.katex-display, .katex, mjx-container, .MathJax');
    if (f) { const q = f.getBoundingClientRect(); if (q.height && q.height < innerHeight * 0.5) { r.top = Math.min(r.top, q.top); r.bottom = Math.max(r.bottom, q.bottom); } }
    r.top -= 6; r.bottom += 6; r.width = r.right - r.left; r.height = r.bottom - r.top;
    return r;
  }
  let IZ = 0;
  // öğeyi ya da en yakın atasını ayırt eden sınıflar (KaTeX'in genel iç sınıfları — mord, base, vlist… — ayırt etmez)
  const KTX_GENEL = /^(m[a-z]+|base|strut|vlist.*|pstrut|sizing|reset-size\d+|size\d+|katex.*|enclosing|text[a-z]*|frac-line|nulldelimiter|delim.*|accent.*|overlay|sqrt|hide-tail|svg-align|op-symbol|large-op|small-op|abt-.*|.*-on|aktif|secili)$/;
  function ayirtSinif(el) {
    for (let e = el, i = 0; e && e.nodeType === 1 && i < 6; e = e.parentElement, i++) {
      const L = [...e.classList].filter((k) => !KTX_GENEL.test(k));
      if (L.length) return L;
      if (e.classList.contains('katex')) break;
    }
    return [];
  }
  function yeniBul(A) { // tıklanan terim yeniden çizildiyse (eski öğe koptu) aynı sınıflı, eski yere en yakın öğe
    if (!A.cls || !A.cls.length) return null;
    let L = []; try { L = [...d.querySelectorAll(A.cls.map((k) => '.' + CSS.escape(k)).join(''))]; } catch (e) { return null; }
    const r = A.rect; let en = null, dm = Infinity;
    for (const e of L) { const q = e.getBoundingClientRect(); if (!q.width) continue; const dd = r ? Math.hypot(q.left - r.left, q.top - r.top) : 0; if (dd < dm) { dm = dd; en = e; } }
    return en;
  }
  function yerlestir(ilk) {
    if (!KART || KART.hidden || !ACIK) return;
    if (ACIK.el && !ACIK.el.isConnected) { const y = yeniBul(ACIK); if (y) { ACIK.el = y; y.classList.add('abt-on'); } }
    const vw = H.clientWidth || innerWidth, vh = W.visualViewport ? visualViewport.height : innerHeight;
    if (KART.classList.contains('abt-sayfa')) {
      KART.style.left = ''; KART.style.top = '';
      if (ilk) { KART.classList.remove('abt-yukari'); KART.style.maxHeight = ''; }
      if (ilk && ACIK.el && ACIK.el.isConnected) {
        // sayfa ④⑤⑥ açıldıkça en çok min(62vh, 560px) olur: terim o yüksekliğin de üstünde kalmalı
        const r = kacinAlan(ACIK.el, ACIK.el.getBoundingClientRect()), hMax = Math.min(vh * 0.62, 560);
        const alt = vh - hMax - 12;
        if (r.bottom > alt || r.top < 8) {
          const dy = r.bottom > alt ? r.bottom - alt + 8 : r.top - 72;
          const kap = oteleKap(ACIK.el);
          if (kap) otele(kap, dy);
          else if (r.top > vh * 0.35) { KART.classList.add('abt-yukari'); KART.style.maxHeight = `${Math.max(160, Math.floor(r.top - 10))}px`; } // yapışkan / sabit formül: sayfa üstten açılır
          else KART.style.maxHeight = `${Math.max(160, Math.floor(vh - r.bottom - 10))}px`;
        }
      }
      return;
    }
    KART.style.maxHeight = ''; // önceki sınır kalkmadan ölçülürse büyüyen kart sığıyor sanılır, sonra terimin üstüne taşar
    const w = KART.offsetWidth, h = Math.min(KART.offsetHeight, vh - 24), P = 8, Y = 12;
    let r = ACIK.el && ACIK.el.isConnected ? kacinAlan(ACIK.el, ACIK.el.getBoundingClientRect()) : ACIK.rect;
    if (!r || (!r.width && !r.height)) r = { left: ACIK.x != null ? ACIK.x : vw / 2 - w / 2, right: ACIK.x != null ? ACIK.x : vw / 2 + w / 2, top: ACIK.y != null ? ACIK.y : vh / 3, bottom: ACIK.y != null ? ACIK.y : vh / 3 };
    const altBos = vh - r.bottom - P - Y, ustBos = r.top - P - Y;
    let top, mh = null;
    if (h <= altBos) top = r.bottom + P;
    else if (h <= ustBos) top = r.top - P - h;
    else if (altBos >= ustBos) { top = r.bottom + P; mh = altBos; }
    else { mh = ustBos; top = r.top - P - mh; }
    let left = Math.max(Y, Math.min(r.left, vw - w - Y));
    if (mh != null && mh < 180) { // dikeyde yer yok: terimin yanına
      const sag = vw - r.right - P - Y, sol = r.left - P - Y;
      if (sag >= w) { left = r.right + P; top = Math.max(Y, Math.min(r.top, vh - h - Y)); mh = vh - 2 * Y; }
      else if (sol >= w) { left = r.left - P - w; top = Math.max(Y, Math.min(r.top, vh - h - Y)); mh = vh - 2 * Y; }
      else mh = Math.max(mh, 140);
    }
    KART.style.maxHeight = mh != null ? `${Math.max(120, Math.floor(mh))}px` : '';
    KART.style.left = `${Math.round(left)}px`; KART.style.top = `${Math.round(top)}px`;
  }
  // terimi ötelemeye yarayan kap: yapışkan / sabit bir ata varsa öteleme terimi oynatmaz (null); yoksa ilk dikey sürgülü kap ya da belge
  function oteleKap(el) {
    for (let p = el.parentElement; p && p !== d.body && p !== H; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.position === 'sticky' || s.position === 'fixed') return null;
      if (/(auto|scroll)/.test(s.overflowY) && (p.scrollHeight > p.clientHeight + 4 || p.clientHeight >= 150)) return p;
    }
    return d.scrollingElement || H;
  }
  // terimi alttan sayfanın üstüne çıkar: kap ötelenir; dipte yer yoksa geçici alt boşluk eklenir (kapanınca geri alınır)
  function otele(hedef, dy) {
    if (!dy || !hedef) return;
    const kok = hedef === d.scrollingElement || hedef === H || hedef === d.body;
    if (dy > 0) {
      const kalan = hedef.scrollHeight - hedef.clientHeight - hedef.scrollTop;
      if (kalan < dy && ACIK) {
        const pe = kok ? d.body : hedef;
        if (!ACIK.bosluk) ACIK.bosluk = { el: pe, eski: pe.style.paddingBottom };
        const simdi = parseFloat(getComputedStyle(pe).paddingBottom) || 0;
        pe.style.paddingBottom = `${Math.ceil(simdi + dy - kalan + 16)}px`;
      }
    }
    try { hedef.scrollBy({ top: dy, behavior: azHareket() ? 'auto' : 'smooth' }); } catch (e) { hedef.scrollTop += dy; }
  }
  function kapat(odakGeri) {
    clearInterval(IZ);
    if (!KART || KART.hidden) { ACIK = null; return; }
    const A = ACIK;
    KART.hidden = true; KART.innerHTML = ''; KART.style.maxHeight = ''; KART.style.transform = ''; KART.classList.remove('abt-yukari');
    if (A && A.bosluk) { try { A.bosluk.el.style.paddingBottom = A.bosluk.eski; } catch (e) { /* yok */ } }
    vurguTemizle();
    ACIK = null;
    if (odakGeri && A && A.onceki && A.onceki.focus) { try { A.onceki.focus({ preventScroll: true }); } catch (e) { /* yok */ } }
  }
  function eksikYaz(ders, sembol, ham) {
    const L = oku('ab:terim-eksik') || [];
    const y = location.pathname + location.hash;
    if (L.some((x) => x.d === ders && x.s === sembol && x.y === y)) return;
    L.push({ d: ders || '', s: sembol, h: ham || sembol, y, t: Date.now() });
    yaz('ab:terim-eksik', L.slice(-300));
  }
  let pnSoz = null;
  const pnYukle = () => (W.AbPencere ? Promise.resolve(W.AbPencere) : (pnSoz = pnSoz || new Promise((coz) => { const s = d.createElement('script'); s.src = `${ORTAK}pencere.js?v=${SURUM}`; s.async = true; s.onload = () => coz(W.AbPencere || null); s.onerror = () => { pnSoz = null; coz(null); }; d.head.appendChild(s); })));
  function pencereAc() {
    const A = ACIK; if (!A) return;
    const V = VERI[A.ders] || BOS(), t = A.c.id ? V.terim[A.c.id] : null;
    kapat();
    pnYukle().then((P) => {
      if (!P) return;
      P.ac({
        anahtar: `abt:${A.ders}:${A.c.id || A.c.key}`, baslik: `Terim · ${t ? t.tr : texUni(A.c.ham || A.c.key, true)}`, w: 420, h: 560,
        ciz: (kap) => {
          kap.innerHTML = `<div class="abt-kart abt-gomulu${koyuMu() ? ' abt-koyu' : ''}">${kartIc(A.c, V, true)}</div>`;
          const L = kap.querySelector('.abt-ilg-l'); if (L && A.c.id) ilgiliCiz(L, A.c.id, A.ders);
          kap.addEventListener('click', (e) => { const b = e.target.closest('.abt-git, .abt-ilg-o'); if (!b) return; if (b.dataset.id) ac(b.dataset.id, { ders: A.ders }); else { const [g, i] = (b.dataset.ilg || '').split(':'); const R = L && L.__abtR; const ad = { Sorular: 'soru', Kavramlar: 'kavram', 'Formüller': 'formul', 'Karşılaştır': 'sayfa' }[g]; const x = R && R[ad] && R[ad][+i]; if (x && x.git) x.git(); } });
          return null;
        },
      });
    });
  }

  // ---------------------------------------------------------------- aç / karşılaştır / ara
  function ac(hedef, o) {
    o = o || {};
    if (hedef == null) return Promise.resolve(null);
    let el = null, b;
    if (typeof hedef === 'string') b = { id: hedef, ders: dersNorm(o.ders) || dersBul(null), root: null };
    else {
      el = terimEl(hedef) || (hedef.nodeType === 1 ? hedef : null); if (!el) return Promise.resolve(null);
      b = bilgiAl(el); if (o.ders) b.ders = dersNorm(o.ders);
    }
    if (ACIK && !KART.hidden && ((el && (ACIK.el === el || (ACIK.c.grup || []).includes(el))) || (!el && ACIK.id && ACIK.id === b.id))) {
      if (o.bolum === 'fark') ilerle(2); else ilerle();
      return Promise.resolve(ACIK.id);
    }
    const n = ++istek;
    return veriAl(b.ders).then((V) => {
      if (n !== istek) return null;
      let c;
      if (!el) { const id = geciciCoz(b.id, b.ders) || b.id; c = { id: V.terim[id] ? id : null, ders: V.ders || b.ders, key: V.terim[id] ? '' : String(b.id).replace(/^sembol:/, ''), alt: [], grup: [] }; }
      else c = cozumle(b, el, V);
      c.ders = c.ders || V.ders;
      goster(c, el, Object.assign({}, o, { acilan: o.bolum === 'fark' ? 2 : 0 }));
      return c.id || null;
    });
  }
  function karsilastir(id, o) { o = o || {}; return ac(o.el || id, Object.assign({}, o, { bolum: 'fark' })); }
  const nrm = (s) => String(s || '').toLocaleLowerCase('tr').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  function ara(metin, o) {
    o = o || {};
    const ders = dersNorm(o.ders) || dersBul(null), q = String(metin || '').trim();
    return veriAl(ders).then((V) => {
      const qn = nrm(q), qs = sade(q);
      let en = null, p = 0;
      for (const [id, t] of Object.entries(V.terim)) {
        let s = 0;
        if ((V.sembol[qs] || [])[0] === id) s = 95;
        for (const a of [t.tr, t.en]) { const an = nrm(a); if (!an) continue; if (an === qn) s = Math.max(s, 100); else if (an.startsWith(qn) || qn.startsWith(an)) s = Math.max(s, 60); else if (qn.length > 3 && an.includes(qn)) s = Math.max(s, 35); }
        if (t.f) s += s ? 3 : 0;
        if (s > p) { p = s; en = id; }
      }
      kartKur();
      const c = en ? { id: en, ders: V.ders || ders, alt: [], grup: [] } : { id: null, ders, key: q, ara: q, alt: [], grup: [] };
      goster(c, null, { x: o.x, y: o.y });
      return en;
    });
  }

  // ---------------------------------------------------------------- sar (KaTeX çiziminden önce)
  const UNI_YUNAN = { 'Δ': '\\Delta', 'δ': '\\delta', 'σ': '\\sigma', 'Σ': '\\Sigma', 'ε': '\\varepsilon', 'Λ': '\\Lambda', 'λ': '\\lambda', 'φ': '\\phi', 'Φ': '\\Phi', 'ρ': '\\rho', 'θ': '\\theta', 'α': '\\alpha', 'β': '\\beta', 'γ': '\\gamma', 'μ': '\\mu', 'π': '\\pi', 'τ': '\\tau', 'ω': '\\omega', 'Ω': '\\Omega', 'ψ': '\\psi', 'η': '\\eta', 'ν': '\\nu', 'κ': '\\kappa', 'χ': '\\chi', 'ζ': '\\zeta', 'ξ': '\\xi' };
  function uniTex(p) {
    let o = '';
    const ch = [...String(p).normalize('NFD')];
    for (let i = 0; i < ch.length; i++) {
      const c = ch[i];
      if (c === '̄' || c === '̅') { const m = /(\\[A-Za-z]+|.)$/.exec(o); if (m) o = o.slice(0, m.index) + '\\bar{' + m[1] + '}'; continue; }
      if (ALT_H[c]) { let s = ''; while (i < ch.length && ALT_H[ch[i]]) { s += ALT_H[ch[i]]; i++; } i--; o += '_{' + s + '}'; continue; }
      if (UST_H[c]) { let s = ''; while (i < ch.length && UST_H[ch[i]]) { s += UST_H[ch[i]]; i++; } i--; o += '^{' + s + '}'; continue; }
      if (UNI_YUNAN[c]) { o += UNI_YUNAN[c]; if (i + 1 < ch.length && /[A-Za-z]/.test(ch[i + 1])) o += ' '; continue; }
      o += c;
    }
    return o.normalize('NFC');
  }
  function varyant(s) {
    const pp = String(s).split(/,\s+|\s+ve\s+|;\s*/).map((x) => x.trim()).filter(Boolean); if (pp.length > 1) pp.push(String(s).trim());
    const v = new Set();
    for (const p of pp) {
      const L = [p]; const u = uniTex(p);
      L.push(u, u.replace(/\\varepsilon/g, '\\epsilon'), u.replace(/\\phi/g, '\\varphi'));
      let m = /^([A-Za-z])\(([^()]+)\)$/.exec(p); if (m) L.push(`${m[1]}_{${m[2]}}`);
      m = /^([A-Za-z]{1,3})\/([A-Za-z]{1,3})$/.exec(p); if (m) L.push(`\\frac{${m[1]}}{${m[2]}}`, `\\dfrac{${m[1]}}{${m[2]}}`);
      if (/^[A-Za-z]{2,4}$/.test(p)) L.push(`${p[0]}_{${p.slice(1)}}`);
      for (const a of L) { v.add(a); v.add(a.replace(/_\{([A-Za-z0-9])\}/g, '_$1')); v.add(a.replace(/_([A-Za-z0-9])(?![A-Za-z0-9{])/g, '_{$1}')); v.add(a.replace(/\^\{([A-Za-z0-9])\}/g, '^$1')); v.add(a.replace(/\\bar\{([A-Za-z])\}/g, '\\bar $1')); v.add(a.replace(/\\bar\{([A-Za-z])\}/g, '\\overline{$1}')); }
    }
    return [...v].filter(Boolean);
  }
  const ATLA = /^\\(text|mathrm|textrm|operatorname|mbox|textit|textbf|label|tag)\s*\{/;
  function grupSonu(t, j) { let k = t.indexOf('{', j), der = 0; for (; k < t.length; k++) { if (t[k] === '\\') { k++; continue; } if (t[k] === '{') der++; else if (t[k] === '}') { der--; if (!der) return k + 1; } } return t.length; }
  function sar(tex, terimler) {
    const t = String(tex == null ? '' : tex);
    const aday = [];
    (terimler || []).forEach((x, i) => {
      if (!x) return; const s = typeof x === 'string' ? x : x.s; if (!s) return;
      const sinif = ['abt', `abk-${anahtarKodla(sade(Array.isArray(s) ? s[0] : s))}`];
      if (x.id) sinif.push(`t-${String(x.id).replace(/[^A-Za-z0-9_\-./:~]/g, '_')}`);
      for (const ss of Array.isArray(s) ? s : [s]) for (const v of varyant(String(ss))) aday.push({ v, sinif: sinif.join(' ') });
    });
    aday.sort((a, b) => b.v.length - a.v.length);
    const harf = (c) => /[A-Za-z]/.test(c || '');
    let out = '', j = 0;
    while (j < t.length) {
      let es = null;
      for (const a of aday) {
        if (!t.startsWith(a.v, j)) continue;
        const once = t[j - 1], once2 = t[j - 2], sonra = t[j + a.v.length];
        if (harf(a.v[0]) && (harf(once) || once === '\\')) continue;
        if (once === '_' || once === '^' || (once === '{' && (once2 === '_' || once2 === '^'))) continue;
        if (harf(a.v[a.v.length - 1]) && harf(sonra)) continue;
        if (sonra === '_' || sonra === "'") continue;
        es = a; break;
      }
      if (es) { out += `\\htmlClass{${es.sinif}}{${es.v}}`; j += es.v.length; continue; }
      if (t[j] === '\\') {
        if (ATLA.test(t.slice(j))) { const k = grupSonu(t, j); out += t.slice(j, k); j = k; continue; }
        // \begin{ad} / \end{ad} adı ve array / tabular sütun tanımı ({c}, {l|r}) olduğu gibi: içindeki harf terim değil (sarılırsa KaTeX ayrıştıramaz)
        const be = /^\\(begin|end)\s*\{[^{}]*\}/.exec(t.slice(j));
        if (be) {
          let k = j + be[0].length;
          if (be[1] === 'begin' && /^\\begin\s*\{(array|darray|subarray|tabular|alignat\*?|alignedat)\}/.test(be[0]) && /^\s*\{/.test(t.slice(k))) k = grupSonu(t, k);
          out += t.slice(j, k); j = k; continue;
        }
        const m = /^\\([A-Za-z]+|.)/.exec(t.slice(j)); out += m[0]; j += m[0].length; continue;
      }
      out += t[j]; j++;
    }
    return out;
  }
  const katexSecenek = { trust: (c) => c.command === '\\htmlClass' || c.command === '\\htmlData', strict: false };

  // ---------------------------------------------------------------- olaylar
  let sonTur = 'mouse', ipHedef = null, ipZ = null, ipEl = null;
  function yakin(root, x, y, r) {
    let en = null, dmin = r * r;
    for (const e of root.querySelectorAll('[data-abt]')) { const q = e.getBoundingClientRect(); const dx = x < q.left ? q.left - x : x > q.right ? x - q.right : 0, dy = y < q.top ? q.top - y : y > q.bottom ? y - q.bottom : 0; const dd = dx * dx + dy * dy; if (dd <= dmin) { dmin = dd; en = e; } }
    return en;
  }
  function tik(e) {
    if ((e.button && e.button !== 0) || e.defaultPrevented) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return; // Ctrl / Cmd + tık = ortak «pencerede büyüt»; Shift = seçim — terim kartı açılmaz
    if (KART && KART.contains(e.target)) return;
    let el = e.target && e.target.closest ? terimEl(e.target) : null;
    if (!el) { const r = kokUst(e.target); if (r) { bagla(r); isabetKur(r); el = yakin(r, e.clientX, e.clientY, sonTur === 'touch' || sonTur === 'pen' ? 16 : 3); } }
    if (!el) return;
    const kok = kokUst(el) || el;
    if (kok.closest && kok.closest('a[href], button, summary, label, [role=button], [contenteditable=""], [contenteditable=true]')) return;
    try { const s = W.getSelection(); if (s && !s.isCollapsed && String(s).trim()) return; } catch (x) { /* yok */ }
    ac(el, { x: e.clientX, y: e.clientY });
  }
  function ipKapat() { clearTimeout(ipZ); ipZ = null; ipHedef = null; if (ipEl) ipEl.hidden = true; }
  function ipGoster(t) {
    if (!t.isConnected || (ACIK && ACIK.el === t)) return;
    const b = bilgiAl(t);
    veriAl(b.ders).then((V) => {
      if (ipHedef !== t) return;
      const c = cozumle(b, t, V), x = c.id ? V.terim[c.id] : null;
      const yazi = x ? [x.tr, x.en, x.birim].filter(Boolean).join(' · ') : `${texUni(c.ham || c.key, true) || '?'}`;
      stil();
      if (!ipEl || !ipEl.isConnected) { ipEl = d.createElement('div'); ipEl.className = 'abt-ip'; ipEl.setAttribute('role', 'tooltip'); (d.body || H).appendChild(ipEl); }
      ipEl.textContent = yazi; ipEl.hidden = false; ipEl.classList.toggle('abt-koyu', koyuMu());
      const r = t.getBoundingClientRect(), w = ipEl.offsetWidth, h = ipEl.offsetHeight, vw = H.clientWidth || innerWidth;
      let top = r.top - h - 8; if (top < 6) top = r.bottom + 8;
      ipEl.style.left = `${Math.round(Math.max(6, Math.min(r.left + r.width / 2 - w / 2, vw - w - 6)))}px`; ipEl.style.top = `${Math.round(top)}px`;
    });
  }
  // v5.7 — Esc zinciri (ortak sözleşme window.__abEsc): Esc her basışta yalnız en üstteki katmanı kapatır
  function escK() { return (window.__abEsc = window.__abEsc || { S: ['balon', 'terim', 'kart', 'vurgu', 'pencere', 'yan'], A: {} }); }
  function escUst(ad) { const E = escK(); for (const k of E.S) { if (k === ad) return false; try { if (E.A[k] && E.A[k]()) return true; } catch (x) { /* yok */ } } return false; }
  escK().A.terim = () => !!(ACIK && KART && !KART.hidden);
  function klavye(e) {
    if (e.key === 'Escape' && ACIK && KART && !KART.hidden) {
      const M = W.AbMenu; if (M && M.acik) return;
      if (e.repeat || e.defaultPrevented || escUst('terim')) return;
      e.preventDefault(); e.stopPropagation(); kapat(true); return;
    }
    // kart içinde oklar düğmeler arasında gezer (sayfanın kendi ok kısayolları — ör. sonraki soru — tetiklenmez)
    if (KART && !KART.hidden && KART.contains(e.target) && /^Arrow(Right|Left|Down|Up)$/.test(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const B = [...KART.querySelectorAll('button, a[href]')].filter((x) => x.getClientRects().length && !x.closest('[hidden]'));
      const i = B.indexOf(d.activeElement); if (i < 0) return;
      const n = B[(i + (/Right|Down/.test(e.key) ? 1 : -1) + B.length) % B.length];
      e.preventDefault(); e.stopPropagation();
      try { n.focus({ preventScroll: true }); } catch (x) { n.focus(); }
      const kr = KART.getBoundingClientRect(), nr = n.getBoundingClientRect();
      if (nr.bottom > kr.bottom - 4 || nr.top < kr.top) KART.scrollTop += nr.top - kr.top - 12;
      return;
    }
    const r = e.target && e.target.hasAttribute && e.target.hasAttribute('data-abt-f') ? e.target : null;
    if (!r || e.altKey || e.ctrlKey || e.metaKey) return;
    const L = []; const gor = new Set();
    for (const x of r.querySelectorAll('[data-abt]')) { const g = x.getAttribute('data-abg'); if (g) { if (gor.has(g)) continue; gor.add(g); } L.push(x); }
    if (!L.length) return;
    let i = r.__abtI == null ? -1 : r.__abtI;
    if (/^Arrow(Right|Down)$/.test(e.key)) i = (i + 1) % L.length;
    else if (/^Arrow(Left|Up)$/.test(e.key)) i = (i - 1 + L.length) % L.length;
    else if (e.key === 'Enter' || e.key === ' ') { if (i < 0) i = 0; e.preventDefault(); e.stopPropagation(); ac(L[i], { klavye: true }); return; }
    else return;
    // yakalama evresinde durdur: belgedeki sayfa kısayolları (Ders Kitaplığı: ← → = önceki / sonraki soru) formül odaktayken çalışmasın
    e.preventDefault(); e.stopPropagation();
    r.__abtI = i;
    for (const x of r.querySelectorAll('.abt-odak')) x.classList.remove('abt-odak');
    for (const x of grupEl(L[i])) x.classList.add('abt-odak');
  }
  function kur() {
    stil();
    d.addEventListener('pointerdown', (e) => {
      sonTur = e.pointerType || 'mouse';
      ipKapat();
      if (ACIK && KART && !KART.hidden && !KART.contains(e.target)) {
        const m = e.target.closest && e.target.closest('.abm, .abp');
        const t = terimEl(e.target);
        if (!m && !(t && (t === ACIK.el || (ACIK.c.grup || []).includes(t)))) { if (!t) kapat(); }
      }
    }, true);
    d.addEventListener('click', tik, false);
    d.addEventListener('keydown', klavye, true);
    d.addEventListener('pointerover', (e) => {
      if (e.pointerType === 'touch') return;
      const r = kokUst(e.target); if (r) { if (!BAGLI.has(r)) bagla(r); if (!r.__abtHit) isabetKur(r); }
      const t = e.target.closest ? e.target.closest('[data-abt]') : null;
      if (!t) { if (ipHedef) ipKapat(); return; }
      if (t === ipHedef) return;
      ipKapat(); ipHedef = t; ipZ = setTimeout(() => ipGoster(t), 250);
    }, true);
    d.addEventListener('pointerout', (e) => { if (!ipHedef) return; const r = e.relatedTarget; if (r && ipHedef.contains && ipHedef.contains(r)) return; ipKapat(); }, true);
    let rz = 0;
    const yeniden = () => { if (rz) return; rz = requestAnimationFrame(() => { rz = 0; if (!ACIK || !KART || KART.hidden) return; if (ACIK.el && ACIK.el.isConnected && !KART.classList.contains('abt-sayfa')) { const r = ACIK.el.getBoundingClientRect(), vh = innerHeight; if (r.bottom < 0 || r.top > vh) { kapat(); return; } } KART.classList.toggle('abt-sayfa', sayfaKipi()); yerlestir(); }); };
    W.addEventListener('scroll', () => { ipKapat(); yeniden(); }, true);
    W.addEventListener('resize', yeniden);
    gozcu();
    bosta(() => tara(d.body));
  }

  // ---------------------------------------------------------------- dışa açılan
  const API = {
    surum: '1',
    tara, bul, ac, kapat: () => kapat(true), ilgili, ara, sar, ekle, ad, liste, karsilastir, sade, anahtarlar, katexSecenek,
    cozucu: (fn) => { if (typeof fn === 'function') COZUCU.unshift(fn); return API; },
    ders: (fn) => { if (typeof fn === 'function') dersFn = fn; else if (typeof fn === 'string') { const x = fn; dersFn = () => x; } return API; },
    dersNe: () => dersBul(null),
    veri: (ders) => veriAl(ders || dersBul(null)),
    eksik: () => oku('ab:terim-eksik') || [],
    get acik() { return !!(ACIK && KART && !KART.hidden); },
    get acikTerim() { return ACIK ? { id: ACIK.id, ders: ACIK.ders, acilan: ACIK.acilan, el: ACIK.el } : null; },
  };
  API['kay' + 'det'] = ekle; // sözleşmedeki eski ad (eş anlamlısı: ekle)
  W.AbTerim = API;
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', kur, { once: true }); else kur();
  try { d.dispatchEvent(new CustomEvent('abterim-hazir')); } catch (e) { /* yok */ }
})();
