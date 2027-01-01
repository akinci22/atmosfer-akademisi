/* ÇEVİRİ (1 Oca 2027) — seçilen sözcük / söz öbeği / cümle: Türkçe → İngilizce, İngilizce → Türkçe.
   Açan: window.__abCevir(metin, kutu) (ara-balon.js tanımlar, bu dosyayı ilk istekte yükler). Girişler: dokunma şeridi + vurgu iletisi (vurgu.js),
   fare çipi (ara-balon.js), sağ tık (menu.js), seçim aracı (kement-eylem.js).
   Sıra: site sözlüğü (ortak/ceviri-sozluk.json) → cihaz önbelleği (abcv-onbellek, eşitlenmez) → kendi Worker'ımız /ceviri.
   Kart, seçimin olduğu belgede açılır; dışarı dokunuş / Esc / kaydırma kapatır. */
(function () {
  'use strict';
  const W = window, d = document; if (W.AbCeviri) return;
  const BU = d.currentScript && d.currentScript.src, KOK = new URL('..', BU || location.href).href;
  // «ab:» ile başlamaz: eşitleme (esitle.js) yalnız ab: anahtarlarını taşır, önbellek cihazda kalır
  const ADRES = 'https://atmosfer-not.yolhava-fb1907.workers.dev/ceviri', AZAMI = 1500, ONB = 'abcv-onbellek', ONB_N = 300;
  const AD = { tr: 'Türkçe', en: 'İngilizce' };
  const tek = (s) => String(s || '').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
  // arama anahtarı: küçük harf (Türkçe ı / i ayrımı korunur), tire ve kesme işareti sadeleşir
  const an = (s, dil) => (dil === 'tr' ? tek(s).toLocaleLowerCase('tr') : tek(s).toLowerCase()).replace(/[’`]/g, "'").replace(/[‐-–-]/g, ' ').replace(/^[\s"'“”«»().,;:!?]+|[\s"'“”«»().,;:!?]+$/g, '').replace(/\s+/g, ' ').replace(/û/g, 'u').replace(/î/g, 'i').replace(/â/g, 'a');

  // ---------- sözlük ----------
  let SOZ = null;
  function sozluk() {
    if (SOZ) return SOZ;
    SOZ = fetch(KOK + 'ortak/ceviri-sozluk.json?v=1').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => {
      const M = { tr: new Map(), en: new Map() }, koy = (m, k, a, b) => { if (!k) return; const L = m.get(k); if (!L) m.set(k, { a, L: [b] }); else if (!L.L.some((x) => x.toLowerCase() === b.toLowerCase())) L.L.push(b); };
      for (const [t, e] of j.t) { koy(M.tr, an(t, 'tr'), t, e); koy(M.en, an(e, 'en'), e, t); }
      return M;
    }).catch(() => { SOZ = null; return { tr: new Map(), en: new Map() }; });
    return SOZ;
  }
  const EK = ['larının', 'lerinin', 'larını', 'lerini', 'larına', 'lerine', 'larında', 'lerinde', 'lardan', 'lerden', 'larda', 'lerde', 'ların', 'lerin', 'lara', 'lere', 'ları', 'leri', 'sının', 'sinin', 'sunun', 'sünün', 'sında', 'sinde', 'sunda', 'sünde', 'sını', 'sini', 'sunu', 'sünü', 'sına', 'sine', 'ının', 'inin', 'unun', 'ünün', 'ında', 'inde', 'unda', 'ünde', 'nın', 'nin', 'nun', 'nün', 'dan', 'den', 'tan', 'ten', 'lar', 'ler', 'ını', 'ini', 'unu', 'ünü', 'ına', 'ine', 'una', 'üne', 'ın', 'in', 'un', 'ün', 'da', 'de', 'ta', 'te', 'yı', 'yi', 'yu', 'yü', 'ya', 'ye', 'sı', 'si', 'su', 'sü', 'yla', 'yle', 'la', 'le', 'ı', 'i', 'u', 'ü', 'a', 'e'];
  function bul(M, t, dil) {
    const k = an(t, dil), m = M[dil]; let h = m.get(k); if (h || k.length < 5) return h || null;
    if (dil === 'en') { for (const [a, b] of [['ies', 'y'], ['es', ''], ['s', '']]) if (k.endsWith(a)) { h = m.get(k.slice(0, -a.length) + b); if (h) return h; } return null; }
    const YUM = { 'ğ': 'k', 'b': 'p', 'd': 't', 'c': 'ç' };
    for (const e of EK) {
      if (!k.endsWith(e) || k.length - e.length < 3) continue;
      const g = k.slice(0, -e.length), s = g.slice(-1); h = m.get(g) || m.get(g + 'sı') || m.get(g + 'si') || (YUM[s] && m.get(g.slice(0, -1) + YUM[s])); if (h) return h;
    }
    return null;
  }
  // cümlenin içinde geçen sözlük terimleri (uzun öbek önce) → modele ipucu; site terimleri korunur
  function ipuclari(M, t, dil) {
    const w = an(t, dil).split(/[\s,;:.()]+/).filter(Boolean), G = [], dolu = new Set();
    for (let n = Math.min(5, w.length); n >= 1 && G.length < 12; n--) for (let i = 0; i + n <= w.length && G.length < 12; i++) {
      let bos = true; for (let j = i; j < i + n; j++) if (dolu.has(j)) bos = false; if (!bos) continue;
      const s = w.slice(i, i + n).join(' '); if (s.length < 4) continue;
      const h = bul(M, s, dil); if (!h) continue;
      G.push([h.a, h.L[0]]); for (let j = i; j < i + n; j++) dolu.add(j);
    }
    return G;
  }

  // ---------- dil ----------
  const TR_S = new Set('ve bir bu şu o ile için da de ki ne var yok daha çok en az gibi olarak olan olur ise göre kadar sonra önce her iki üç değil ama veya ya hem bile mi mu nasıl neden hangi eğer ancak yani yalnız ayrıca arasında üzerinde içinde altında'.split(' '));
  const EN_S = new Set('the a an of and or to in on at is are was were be been by for with from that this these those which as it its if then than when where not no can will would should has have had into over under between during each more most less'.split(' '));
  function dilBul(t) { // 'tr' | 'en' | null (karar yok)
    if (/[çğışöüÇĞİŞÖÜ]/.test(t.replace(/\b(Köhler|Ångström|Schrödinger|Röntgen|Möller)\b/gi, ''))) return 'tr';
    const w = t.toLowerCase().match(/\p{L}+/gu) || []; let a = 0, b = 0;
    for (const x of w) { const T = TR_S.has(x), E = EN_S.has(x); if (T && !E) a++; else if (E && !T) b++; if (/[wqx]/.test(x)) b += 0.6; else if (/(?:lar|ler|dir|tir|mak|mek|yor|dan|den|nin|nun)$/.test(x) && x.length > 4) a += 0.6; else if (/(?:tion|ing|ity|ness|ous|ment|ally|ed|th|ck|ee|oo)$/.test(x) && x.length > 3) b += 0.6; }
    return a > b ? 'tr' : b > a ? 'en' : null;
  }

  // ---------- önbellek ----------
  const obOku = () => { try { const x = JSON.parse(localStorage.getItem(ONB) || '[]'); return Array.isArray(x) ? x : []; } catch (e) { return []; } };
  const obAl = (k) => { const x = obOku().find((y) => y[0] === k); return x ? { c: x[1], h: x[2] } : null; };
  const obKoy = (k, v) => { if (k.length > 300) return; try { const L = obOku().filter((y) => y[0] !== k); L.unshift([k, v.c, v.h]); localStorage.setItem(ONB, JSON.stringify(L.slice(0, ONB_N))); } catch (e) { /* özel pencere / dolu */ } };

  async function cevir(ham, hedef) { // → { c, h: hedef dil, k: kaynak söz, ek: [öteki karşılıklar], soz } ya da { hata }
    const t = tek(ham); if (!t || !/\p{L}/u.test(t)) return { hata: 'Çevrilecek yazı yok.' };
    if (t.length > AZAMI) return { hata: 'Seçim uzun. En çok ' + AZAMI + ' harflik bölüm seç.' };
    const M = await sozluk(); let dil = hedef ? (hedef === 'en' ? 'tr' : 'en') : dilBul(t);
    if (t.split(' ').length <= 6) for (const x of dil ? [dil] : ['en', 'tr']) { const h = bul(M, t, x); if (h) return { c: h.L[0], ek: h.L.slice(1, 3), h: x === 'en' ? 'tr' : 'en', k: h.a, soz: true }; }
    const h = dil ? (dil === 'tr' ? 'en' : 'tr') : 'oto', ok = h + '|' + t, v = obAl(ok); if (v) return Object.assign({ k: t }, v);
    const iptal = new AbortController(), z = setTimeout(() => iptal.abort(), 20000);
    try {
      const r = await fetch(ADRES, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ t, h, g: dil ? ipuclari(M, t, dil) : [] }), signal: iptal.signal });
      if (r.status === 429) return { hata: 'Çok hızlı istendi. Bir dakika sonra yeniden dene.', yine: true };
      const j = await r.json(); if (!r.ok || !j.c) throw new Error(j.hata || r.status);
      const s = { c: j.c, h: j.h || (dilBul(j.c) === 'tr' ? 'tr' : 'en') }; obKoy(ok, s); return Object.assign({ k: t }, s);
    } catch (e) { return { hata: navigator.onLine === false ? 'İnternet yok; sözlükte de bulunamadı.' : 'Çeviri alınamadı.', yine: true }; } finally { clearTimeout(z); }
  }

  // ---------- kart ----------
  const S = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const IK = { degis: S('<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>'), kopya: S('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'), tamam: S('<path d="m5 12.5 4.5 4.5L19 7.5"/>'), x: S('<path d="M6 6l12 12M18 6 6 18"/>') };
  const CSS = `
.abcv{position:fixed;left:0;top:0;z-index:2147483450;box-sizing:border-box;width:max-content;min-width:min(260px,calc(100vw - 16px));max-width:min(420px,calc(100vw - 16px));max-height:min(60vh,420px);overflow:auto;overscroll-behavior:contain;padding:12px 8px 14px 16px;border-radius:16px;background:#fff;color:#111827;box-shadow:0 14px 40px -8px rgba(15,23,42,.36),0 0 0 .5px rgba(15,23,42,.2);font:400 15px/1.5 "IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left;letter-spacing:normal}
.abcv[hidden]{display:none}
.abcv-u{display:flex;align-items:center;gap:2px;min-height:36px}
.abcv-y{flex:1;font-size:13px;color:#5b6675;white-space:nowrap}
.abcv button{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;margin:0;padding:0;border:0;border-radius:10px;background:none;color:#475569;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.abcv button:hover{background:rgba(29,95,214,.1)}.abcv button:focus-visible{outline:2px solid #1d5fd6;outline-offset:-2px}
.abcv svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.abcv-k{margin:2px 8px 0 0;font-size:14px;color:#5b6675;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.abcv-c{margin:2px 8px 0 0;font-size:20px;line-height:1.35;font-weight:600;color:#111827;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}
.abcv-c.abcv-uzun{font-size:16px;line-height:1.55;font-weight:400}.abcv-c.abcv-bek{color:#5b6675;font-size:15px;font-weight:400}
.abcv-e{margin:4px 8px 0 0;font-size:14px;color:#5b6675}
.abcv button.abcv-yine{width:auto;padding:0 14px;margin-top:8px;color:#1d5fd6;font-weight:600;background:rgba(29,95,214,.08)}
@media (pointer:coarse){.abcv button{width:44px;height:44px}}
:root[data-theme=dark] .abcv{background:#161d28;color:#e8edf4}:root[data-theme=dark] .abcv-c{color:#e8edf4}:root[data-theme=dark] .abcv-y,:root[data-theme=dark] .abcv-k,:root[data-theme=dark] .abcv-e,:root[data-theme=dark] .abcv-bek,:root[data-theme=dark] .abcv button{color:#a9b6c8}
@media print{.abcv{display:none!important}}`;
  let K = null, sira = 0, SON = null, kay = 0;
  const $ = (s) => K.querySelector(s);
  function kur() {
    if (K && K.isConnected) return;
    if (!d.getElementById('abcv-stil')) { const s = d.createElement('style'); s.id = 'abcv-stil'; s.textContent = CSS; d.head.appendChild(s); }
    K = d.createElement('div'); K.className = 'abcv abv-ui abi-ui'; K.setAttribute('role', 'dialog'); K.setAttribute('aria-label', 'Çeviri'); K.hidden = true;
    K.innerHTML = `<div class="abcv-u"><span class="abcv-y"></span><button type="button" data-c="degis" title="Yönü değiştir" aria-label="Çeviri yönünü değiştir">${IK.degis}</button><button type="button" data-c="kopya" title="Kopyala" aria-label="Çeviriyi kopyala">${IK.kopya}</button><button type="button" data-c="x" title="Kapat (Esc)" aria-label="Kapat">${IK.x}</button></div><div class="abcv-k"></div><div class="abcv-c" aria-live="polite"></div><div class="abcv-e" hidden></div>`;
    K.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-c]'); if (!b) return; e.stopPropagation(); const k = b.dataset.c;
      if (k === 'x') kapat(); else if (k === 'yine') ac(SON.t, SON.r, SON.hedef); else if (k === 'degis') ac(SON.t, SON.r, SON.h === 'en' ? 'tr' : 'en');
      else if (k === 'kopya') kopyala($('.abcv-c').textContent, b);
    });
    for (const o of ['pointerdown', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'dblclick', 'contextmenu']) K.addEventListener(o, (e) => e.stopPropagation()); // sayfanın dokunuş / kısım menüsü karta karışmasın
    d.body.appendChild(K);
  }
  function kopyala(t, b) {
    const bit = () => { b.innerHTML = IK.tamam; setTimeout(() => { b.innerHTML = IK.kopya; }, 1400); };
    const yedek = () => { const a = d.createElement('textarea'); a.value = t; a.className = 'abi-ui'; a.style.cssText = 'position:fixed;left:-9999px;top:0'; d.body.appendChild(a); a.select(); try { if (d.execCommand('copy')) bit(); } catch (e) { /* yok */ } a.remove(); };
    try { navigator.clipboard.writeText(t).then(bit, yedek); } catch (e) { yedek(); }
  }
  function yerles(r) {
    const vw = d.documentElement.clientWidth || innerWidth, vh = innerHeight, w = K.offsetWidth, h = K.offsetHeight;
    const q = r && isFinite(r.left) ? r : { left: vw / 2, right: vw / 2, top: vh / 3, bottom: vh / 3 };
    const x = Math.max(8, Math.min(vw - w - 8, (q.left + q.right) / 2 - w / 2));
    let y = q.bottom + 12; if (y + h > vh - 12) y = q.top - h - 12; if (y < 8) y = Math.max(8, vh - h - 12);
    K.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
  }
  async function ac(ham, r, hedef) {
    const t = tek(ham); if (!t) return null; kur(); const n = ++sira; SON = { t, r, hedef, h: hedef || (dilBul(t) === 'tr' ? 'en' : 'tr') };
    const C = $('.abcv-c'), E = $('.abcv-e'), y0 = $('[data-c=yine]'); if (y0) y0.remove();
    $('.abcv-y').textContent = 'Çeviri'; $('.abcv-k').textContent = t; C.textContent = 'Çevriliyor…'; C.className = 'abcv-c abcv-bek'; E.hidden = true;
    $('[data-c=kopya]').hidden = true; K.hidden = false; kay = scrollY; yerles(r);
    const s = await cevir(t, hedef); if (n !== sira || K.hidden) return s;
    if (s.hata) { C.textContent = s.hata; if (s.yine) { const b = d.createElement('button'); b.type = 'button'; b.dataset.c = 'yine'; b.className = 'abcv-yine'; b.textContent = 'Yeniden dene'; K.appendChild(b); } yerles(r); return s; }
    SON.h = s.h; $('.abcv-y').textContent = AD[s.h === 'en' ? 'tr' : 'en'] + ' → ' + AD[s.h]; $('.abcv-k').textContent = s.k;
    C.textContent = s.c; C.lang = s.h; C.className = 'abcv-c' + (s.c.length > 60 ? ' abcv-uzun' : '');
    if (s.ek && s.ek.length) { E.textContent = 'Ayrıca: ' + s.ek.join(', '); E.hidden = false; }
    $('[data-c=kopya]').hidden = false; yerles(r); return s;
  }
  const acikMi = () => !!(K && K.isConnected && !K.hidden);
  function kapat() { sira++; if (K) K.hidden = true; }
  addEventListener('pointerdown', (e) => { if (acikMi() && !K.contains(e.target instanceof Node ? e.target : null)) kapat(); }, { capture: true, passive: true });
  addEventListener('scroll', (e) => { if (acikMi() && !K.contains(e.target instanceof Node ? e.target : null) && (e.target !== d || Math.abs(scrollY - kay) > 24)) kapat(); }, { capture: true, passive: true });
  addEventListener('blur', () => setTimeout(() => { const a = d.activeElement; if (acikMi() && a && a.tagName === 'IFRAME') kapat(); }, 0)); // iç pencereye tıklandı
  // Esc: önce bu kart (ortak sözleşme window.__abEsc)
  const Z = (W.__abEsc = W.__abEsc || { S: ['balon', 'terim', 'kart', 'vurgu', 'pencere', 'yan'], A: {} }); if (Z.S.indexOf('ceviri') < 0) Z.S.unshift('ceviri'); Z.A.ceviri = acikMi;
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && acikMi()) { e.preventDefault(); e.stopImmediatePropagation(); kapat(); } }, true);

  // aralığın okunur metni: KaTeX iki kez yazılmasın (görünen + erişilebilir kopya) → tek kopya
  function metin(r) {
    try { const f = r.cloneContents(); if (!f.querySelector('.katex-html, .katex-mathml')) return tek(r.toString()); f.querySelectorAll('.katex').forEach((k) => { const a = k.querySelector('annotation'); k.replaceWith(d.createTextNode(a ? ' ' + a.textContent + ' ' : (k.querySelector('.katex-html') || k).textContent)); }); f.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return tek(f.textContent); } catch (e) { return tek(r && r.toString()); }
  }
  W.AbCeviri = { ac, goster: (x, r) => { let t = x; if (x && typeof x === 'object' && x.cloneContents) { if (!r) { try { r = x.getBoundingClientRect(); } catch (e) { r = null; } } t = metin(x); } return ac(t, r); }, kapat, cevir, metin, dilBul, get acik() { return acikMi(); } };
})();
