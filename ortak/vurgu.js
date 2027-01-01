/* ortak/vurgu.js — ETK7-B VURGULAYICI + NOT (30 Kas 2026): bütün sitede saklanan vurgular ve bağlamını bilen notlar.
   ara-balon.js boşta tembel yükler (her belgede: gömülü kitaplık ve ayrı pencere iframe'leri dahil).
   VURGU · masada sağ tuşu ~0,4 sn basılı tut + sürükle → vurgulayıcı çizgisi; bırakınca altındakine oturur: metin → sözcük sınırına
     oturan metin aralığı · formül (KaTeX / MathJax / SVG) → bütün formül · şekil / tuval / svg / görsel → şekle bağlı dikdörtgen.
     Tek sağ tık (ya da basılı tutup sürüklemeden bırakmak) eskisi gibi menü (Akademi'de sitenin menüsü, başka yerde tarayıcının).
     Telefonda: araç düğmesi (ortak/kalem.js şeridi) → «Vurgula» kipi: parmakla çiz ya da dokun. Vurguya dokun → renk · not · sil.
   NOT · orta tuş (tekerlek) tıkı → tıklanan yere küçük not kutusu; otomatik gezinme başlamaz, bağlarda tarayıcının yeni sekmesi kalır.
     Telefonda şeritte «Not» kipi: dokun. Not bağlamını bilir: sayfa, bölüm başlığı / kimliği, öğe türü, yakındaki metin (±40), zaman.
   İŞARETLERİM · ayrı pencere (ortak/pencere.js): Vurgular · Notlar; derse → site bölümüne → sayfa / bölüme göre; her satır yerine götürür.
   Bağlama: sayfa (site köküne göre yol + rota: Akademi #/…, Ders Kitaplığı ana akış ya da çekmece) + en yakın kimlikli ata + alıntı
     seçici (önek / tam / sonek; boşluk farkına dayanıklı). Metin vurgusu CSS Highlight API (sayfanın DOM'una dokunmaz); formül / şekil
     kutusu ve not iğnesi konumlu atanın içinde (yoksa sabit katmanda, gezen kutunun kenarında kırpılır).
   Depo (localStorage, try/catch): ab:vg {v:1, o:[…]} · ab:vgrenk (son renk) · ab:vurgusag ('0' = sağ tık basılı tut kapalı) ·
   ab:vurgusol ('0' = SOL tık basılı tut kapalı; 8 Ara IST-011, varsayılan açık) · ab:nottik ('0' = tekerlek tıkı kapalı). Dış kanca: window.__abVurgu. Hareket: prefers-reduced-motion ve html[data-hareket=az].
   Sitenin bağlam menüsü (ortak/menu.js) için (8a): __abVurgu.secimden(aralık?) seçimi sözcüğe oturtup vurgular · ezber(öğe, metin?) «Ezber»
   kategorisine not ekler (ab:vg-kat kategori listesi; Notlarım'da kendi başlığı altında) · notEkle(x, y) tıklanan yere not. */
(function () {
  'use strict';
  if (window.__abVurgu) return;
  const d = document, H = d.documentElement;
  let UST = true; try { UST = window.self === window.top; } catch (e) { UST = false; }
  // Tam ekran kabuğu (ortak/kabuk.js) açıkken üst belgenin gövdesi görünmez (body altı visibility:hidden), sayfa «abkabuk» adlı çerçevededir ve üst
  // belgenin adresi çerçevedeki sayfayı gösterir. O çerçevede İşaretlerim / yüzen pencere / «yerine git» üste DEVREDİLMEZ: devredilirse pencere
  // görünmeyen belgede açılır, «yerine git» de üst belgeyi «zaten o adreste» sanıp çerçeveyi yerinden oynatmaz. Öteki çerçeveler (yüzen pencere) devreder.
  let KABUKTA = false; try { KABUKTA = !UST && window.name === 'abkabuk' && window.parent === window.top; } catch (e) { KABUKTA = false; }
  const DEVRET = !UST && !KABUKTA, ANA = UST || KABUKTA; // ANA: sayfanın asıl belgesi (üst belge ya da kabuk çerçevesi): kalem şeridine kipler burada bağlanır
  // devredilecek belge: kabuk açıkken asıl sayfa üst belge değil «abkabuk» çerçevesidir → kabuğun içinde açılan yüzen pencere oraya devreder
  const ustV = () => { const T = window.top; let k = null; try { if (T.document.documentElement.classList.contains('ab-kabuk-acik')) k = T.frames.abkabuk; } catch (e) { k = null; } return (k && k !== window && k.__abVurgu) || T.__abVurgu; };
  const BETIK = d.currentScript;
  const KOK = new URL('..', BETIK && BETIK.src ? BETIK.src : location.href).href;
  const SV = (() => { try { return new URL(BETIK.src).searchParams.get('v') || '8a'; } catch (e) { return '8a'; } })(); // pencere.js bu dosyanın sürümüyle
  const NOT_ACIK = true;
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yaz = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const okuS = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const yazS = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* yok */ } };
  const acikMi = (k) => oku('ab:' + k) !== '0';
  const azHareket = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || H.dataset.hareket === 'az';
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const yeniKimlik = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tek = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const yaziAlani = (el) => !!(el && el.closest && el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
  const UI = '.abv-ui, .abv-p, .abi-ui, .abi-yuzey, .abi-sayfa, .abi-kat, .ab-balon, .ab-pencere, .ab-menu, .ab-cip, .ab-kulak, .ab-ipucu, .abp-bas, .abp-t, .t9kalem-yas, .t9kalem-uc, .t9kalem-hap, .t9kalem-serit, .t9kalem-secbar, .t9kalem-tamyer, .t9kalem-girdi, .t9kalem-kart, .t9klavye-menu, .t9klavye-perde, .abm, .abe'; // t9kalem-hap … -kart: uygulamadaki kalemin yüzen arayüzü (kalem ucu değince açılan hap, şerit, seçim çubuğu, kart): yazının üstüne gelir, vurgulanacak yer aranırken geçilir
  const CARK = '.abc-baloncuk, [data-ab-cark]'; // çark baloncuğu (başka modül kurar; ad kesinleşince yalnız burası değişir): kendi arayüzümüz gibi yok sayılır
  const ORTU = '.abi-kapi, .abi-yuzey, .t9kalem-yas, .t9kalem-uc, .t9kalem-kapi, .t9kalem-ortu, .t9kalem-sayfa, .t9kalem-svg'; // kalemin saydam katmanları: altındaki yazı aranırken geçilir
  const kendi = (n) => { const e = n && (n.nodeType === 1 ? n : n.parentElement); return !!(e && e.closest && e.closest('.abv-ui')); };
  // kalem «açık» = kipli oturum ya da süren çizgi; kalem-yalnız oturum (html.abi-oto / kalem-oto / t9kalem-oto: parmak ve fare serbest) açık sayılmaz
  const cizimAcik = () => {
    const c = H.classList;
    if (c.contains('abi-ciziyor') || c.contains('kalem-ciziyor') || c.contains('t9kalem-ciziyor')) return true;
    if (c.contains('abi-kalemde') || c.contains('kalem-acik') || c.contains('t9kalem-tahta')) return true;
    if (c.contains('t9kalem-acik')) return !c.contains('t9kalem-oto');
    return !!d.querySelector('.abi-yuzey, .t9kalem-ortu');
  };
  const kalemAcik = () => H.classList.contains('abi-kement') || cizimAcik(); // kement kipi (ortak/kement.js): basılı tut vurgusu, seçim şeridi, tekerlek notu susar
  const dokunmatik = () => !!(window.matchMedia && matchMedia('(hover: none), (pointer: coarse)').matches);

  // ---------- renkler ----------
  const RENK = [['#ffd43b', 'Sarı', '255,212,59'], ['#69db7c', 'Yeşil', '105,219,124'], ['#74c0fc', 'Mavi', '116,192,252'], ['#f783ac', 'Pembe', '247,131,172'], ['#ffa94d', 'Turuncu', '255,169,77']];
  // 7 Ara 2026 (Akın): vurguya ANLAM etiketi — soru işareti · geri bak · formül · tanım · soru tipi. Nesnede o.e = ['soru', …] (sıra ETK sırası).
  // Metin vurgusunun sonunda simge rozeti; kutulu (formül/şekil) vurguda tutamağın içinde; İşaretlerim satırında ve aramada («formül», «geri bak»…).
  const ETK = [['bakti', '✓', 'Baktım: okudum, tamam'], ['coz', '✔', 'Çözdüm: çözümüm burada, kolay bulayım'],['geri', '↺', 'Sonra bak: yeniden oku'], ['soru', '?', 'Soru işareti: anlamadım, sorulacak'], ['formul', 'ƒ', 'Formül'], ['tanim', '≡', 'Tanım'], ['tip', '◎', 'Soru tipi: sınavda bu kalıpta soru çıkar'], ['bilgi', 'i', 'Bilgi: açıklama, bağlam, neden önemli']];
  const ETK_M = new Map(ETK.map((x) => [x[0], x]));
  const ETK_KISA = { bakti: 'Baktım', coz: 'Çözdüm', geri: 'Sonra', soru: 'Soru', formul: 'Formül', tanim: 'Tanım', tip: 'Tip', bilgi: 'Bilgi' }; // N1-12: simgenin altında kısa ad (dokunmatikte title görünmez)
  const bagTemiz = (s, n) => { // N1-9: bağlam satırı yalnız gösterimde temizlenir (çapa değişmez): arayüz yazıları atılır, bitişik TR+EN ayrılır, sözcük sınırında kesilir
    let t = tek(String(s || '').replace(/📖?\s*Kaynak:\s*\S+(\s*·\s*sayfa(\s*\d+)?)?/g, ' ').replace(/S?ınav notu|📖/g, ' ').replace(/([a-zçğıöşüâîû.!?;:,)»])([A-ZÇĞİÖŞÜ«])/g, '$1 $2'));
    if (t.length >= 30) t = t.replace(/^[a-zçğıöşü][^\s…]{0,13}\s+/, '… ').replace(/\s+[^\s….!?»]{1,3}$/, ' …'); // iki uçtaki yarım sözcükler
    if (n && t.length > n) t = t.slice(0, n).replace(/\s+\S*$/, '') + ' …';
    return t;
  };
  const etkL = (o) => (Array.isArray(o && o.e) ? o.e.filter((k) => ETK_M.has(k)) : []);
  const yildiz = (o) => Math.max(0, Math.min(3, (o && +o.y) || 0));
  const etkSem = (o) => etkL(o).map((k) => ETK_M.get(k)[1]).join('') + '★'.repeat(yildiz(o));
  const etkAd = (o) => [...etkL(o).map((k) => ETK_M.get(k)[2].split(':')[0]), ...(yildiz(o) ? [`önem ${yildiz(o)} yıldız`] : [])].join(', ');
  let renk = sinir(+(oku('ab:vgrenk') || 0) || 0, 0, RENK.length - 1);

  // ---------- sayfa kimliği ----------
  const KOKYOL = new URL(KOK).pathname;
  function yolAl() { let p = location.pathname; p = p.startsWith(KOKYOL) ? p.slice(KOKYOL.length) : p.replace(/^\/+/, ''); return p.replace(/index\.html?$/i, ''); }
  const dkMi = () => !!d.getElementById('cekmece') && /(^|\/)ders-kitapligi\/$/.test(yolAl());
  function hashCoz() { let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch (e) { /* bozuk */ } return h; }
  function rotaAl(el) {
    const h = hashCoz();
    if (dkMi()) { // Ders Kitaplığı: ana akış ya da çekmece görünümü (hangi sorunun üstünde açıldığından bağımsız)
      const i = h.indexOf('/k/'), ana = i < 0 ? h : h.slice(0, i), kid = ana.split('/')[0];
      if (el && el.closest && el.closest('#cekmece')) return i < 0 ? '#' + ana : '#' + kid + '/k/' + h.slice(i + 3);
      return '#' + ana;
    }
    if (h.startsWith('/')) return '#' + h; // uygulama rotası (#/…)
    return ''; // düz çapa (#bolum): aynı sayfa
  }
  const sayfaAl = (el) => yolAl() + rotaAl(el);
  const adresAl = () => yolAl() + location.hash;

  // ---------- bağlam: ders · site bölümü · başlık ----------
  const BOLUM = { '': 'Akademi', akademi: 'Akademi', 'ders-kitapligi': 'Ders Kitaplığı', 'harita-okulu': 'Harita Okulu', 'sinoptik-brifing': 'Brifing Atölyesi', 'hec-hms': 'HEC-HMS Okulu', 'soru-cozum': 'Sınav atölyesi', 'ders-notu': 'Ders notları', cbs: 'CBS rehberi', 'cfd-temelleri': 'CFD temelleri', 'bulut-fizigi-rehberi': 'Bulut fiziği rehberi', 'hava-analizi-proje-rehberi': 'Hava analizi rehberi', 'hidrometeoroloji-quiz': 'Hidrometeoroloji soruları', arastirma: 'Araştırma' };
  // ESZ4 F9: hidrometeorolojinin görünür kodu tek: MTO 351E (kitap / çapa adı mto316 ve React ders adı mto-351 değişmez; eski kod yalnız arama eşi)
  const YOLDERS = { 'harita-okulu': 'MTO 302E', 'sinoptik-brifing': 'MTO 302E', 'hava-analizi-proje-rehberi': 'MTO 302E', 'hec-hms': 'MTO 351E', 'hidrometeoroloji-quiz': 'MTO 351E', 'cfd-temelleri': 'MTO 303E', 'bulut-fizigi-rehberi': 'MTO 342E', cbs: 'MTO 388' };
  const AKDERS = { 'mto-351': 'MTO 351E', 'mto-316': 'MTO 351E', 'mto-302': 'MTO 302E', 'mto-344': 'MTO 302E', 'mto-229': 'MTO 342E', 'mto-342': 'MTO 342E', 'mto-303': 'MTO 303E', 'mto-323': 'MTO 323', 'mto-388': 'MTO 388', 'eko-201': 'EKO 201E' };
  const KOD_GOR = (k) => (/^MTO\s?316$/i.test(k || '') ? 'MTO 351E' : k); // eski işaretlerdeki etiket de yeni koda
  const KOD_ES = { 'MTO 351E': 'MTO 316 mto316 316 351 351e hidrometeoroloji hydrometeorology su meteorolojisi' };
  const KITAP = /(mto(?:302e|303e|316|323|342e))/i;
  function bolumAl() { const s = yolAl().split('/')[0]; return BOLUM[s] || tek(d.title.split(/\s[·|–-]\s/)[0]) || 'Site'; }
  function dersAl() {
    const m = d.querySelector('meta[name="ara-kitap"]'), h = hashCoz();
    const r = KITAP.exec((m && m.content) || '') || KITAP.exec(yolAl() + ' ' + h);
    if (r) return KOD_GOR(r[1].toUpperCase().replace(/^MTO/, 'MTO '));
    const s = /^\/ders\/([a-z]+-\d+[a-z]?)/i.exec(h); if (s) return AKDERS[s[1].toLowerCase()] || s[1].toUpperCase().replace('-', ' ');
    const y = YOLDERS[yolAl().split('/')[0]]; if (y) return y;
    const a = /\b(ING|MTO|MAT|FIZ|DNK|KIM)\s?(\d{3}[A-Z]?)\b/.exec(d.title); if (a) return a[1] + ' ' + a[2];
    return '';
  }
  let BASLIK_FN = null, ICERIK_B = null; // N1-E1: sayfa kendi «konu · adım» başlığını verir (__abVurgu.baslikVer(fn) ya da ab:icerik olayının detail.baslik alanı)
  addEventListener('ab:icerik', (e) => { const b = e && e.detail && e.detail.baslik; if (b) ICERIK_B = { b: tek(String(b)).slice(0, 120), h: location.hash }; });
  const GENEL_AD = /^(atmosfer akademisi|akademi|site|konu|sayfa)$/i;
  const sayfaBaslik = () => {
    try { const v = BASLIK_FN && BASLIK_FN(); if (v && tek(String(v))) return tek(String(v)).slice(0, 120); } catch (e) { /* sayfanın işlevi bozuksa eski yol */ }
    if (ICERIK_B && ICERIK_B.h === location.hash) return ICERIK_B.b;
    const t = tek(d.title.replace(/\s*[·|–-]\s*Atmosfer Akademisi\s*$/i, ''));
    if ((!t || GENEL_AD.test(t)) && /^#\//.test(location.hash)) { const h = d.querySelector('main h1, [role="main"] h1, h1'); const x = h && !h.closest(UI) && tek(h.innerText || h.textContent); if (x) return x.slice(0, 90); } // N1-2: React rotası başlığı değiştirmiyor → sayfanın ana başlığı
    return t || bolumAl();
  };
  function baslikAl(el) { // [bölüm başlığı, bölüm kimliği]
    if (!el) return ['', ''];
    if (el.closest && el.closest('#cekmece')) {
      const b = d.getElementById('ck-baslik'), s = d.querySelector('#ck-sekme [aria-selected="true"], #ck-sekme .on, #ck-sekme [aria-pressed="true"]');
      const ad = b ? tek((b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.textContent : b.textContent) || '') : '';
      return [[ad, s ? tek(s.textContent) : ''].filter(Boolean).join(' · ').slice(0, 90), hashCoz().split('/k/')[1] || ''];
    }
    const yk = el.closest && el.closest('[data-ab-yer]');
    const tw = d.createTreeWalker(yk || d.body, NodeFilter.SHOW_ELEMENT);
    let n = el.nodeType === 1 ? el : el.parentElement; tw.currentNode = n;
    for (let i = 0; n && i < 4000; i++, n = tw.previousNode()) {
      if (/^H[1-4]$/.test(n.tagName) && !n.closest(UI)) { const t = tek(n.innerText || n.textContent); if (t) { const k = n.id || (n.closest('[id]') || {}).id || ''; return [t.slice(0, 90), k]; } }
    }
    if (yk) { const v = yk.getAttribute('data-ab-yer'); return [tek(yk.getAttribute('aria-label') || v.replace(/^yan=/, '').replace(/[/-]/g, ' ')).slice(0, 90), v]; }
    return [sayfaBaslik(), ''];
  }

  // ---------- metin dizini (kök altındaki metin düğümleri, belge sırası) ----------
  const ATLA = 'script, style, noscript, template, textarea, select, ' + UI;
  function dizin(kok) {
    const P = [], S = []; let n0 = 0;
    const tw = d.createTreeWalker(kok, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeType === 1 ? (n.matches(ATLA) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP) : NodeFilter.FILTER_ACCEPT) });
    while (tw.nextNode()) { const t = tw.currentNode; P.push(t); S.push(n0); n0 += t.data.length; }
    return { P, S, s: P.map((t) => t.data).join('') };
  }
  function konum(D, node, off) { // DOM noktası → metin konumu
    if (node.nodeType === 3) { const i = D.P.indexOf(node); if (i >= 0) return D.S[i] + Math.min(off, node.data.length); }
    const r = d.createRange(); try { r.setStart(node, off); r.collapse(true); } catch (e) { return -1; }
    let lo = 0, hi = D.P.length;
    while (lo < hi) { const m = (lo + hi) >> 1; let c = 1; try { c = r.comparePoint(D.P[m], 0); } catch (e) { c = 1; } if (c < 0) lo = m + 1; else hi = m; }
    return lo < D.P.length ? D.S[lo] : D.s.length;
  }
  function nokta(D, g, sonMu) { // metin konumu → [düğüm, ofset]; sonMu: sınırdaysa önceki düğümün sonu
    if (!D.P.length) return null;
    let lo = 0, hi = D.P.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (D.S[m] < g || (!sonMu && D.S[m] === g)) lo = m; else hi = m - 1; }
    const t = D.P[lo]; return [t, sinir(g - D.S[lo], 0, t.data.length)];
  }
  function puan(S, a, b, on, son) {
    let p = 0;
    for (let k = 1; k <= on.length && a - k >= 0 && S[a - k] === on[on.length - k]; k++) p++;
    for (let k = 0; k < son.length && b + k < S.length && S[b + k] === son[k]; k++) p++;
    return p;
  }
  function sikistir(s) { let o = ''; const M = []; let bos = false; for (let i = 0; i < s.length; i++) { const c = s[i], b = c === ' ' || c === '\n' || c === '\t' || c === '\r' || c === ' '; if (b && bos) continue; bos = b; o += b ? ' ' : c; M.push(i); } return [o, M]; }
  function alintiBul(D, q) {
    const on = q[0] || '', tam = q[1] || '', son = q[2] || '';
    if (!tam) return null;
    // IST-012: kısa alıntı (tek sözcük, boşluk) başka yerde de geçer → bağlam en az 6 harf tutmalı (sınav atölyesinde öbür soruya taşınmasın)
    const esik = tek(tam).length < 12 ? Math.min(6, on.length + son.length) : 0;
    let en = null, ep = -1, i = D.s.indexOf(tam), n = 0;
    while (i >= 0 && n++ < 300) { const p = puan(D.s, i, i + tam.length, on, son); if (p > ep) { ep = p; en = [i, i + tam.length]; } i = D.s.indexOf(tam, i + 1); }
    if (en && ep >= esik) return en;
    en = null;
    const [N, M] = sikistir(D.s), t2 = sikistir(tam)[0].trim(); if (!t2) return null;
    const o2 = sikistir(on)[0], s2 = sikistir(son)[0];
    let j = N.indexOf(t2); n = 0; ep = -1;
    while (j >= 0 && n++ < 300) { const p = puan(N, j, j + t2.length, o2, s2); if (p > ep) { ep = p; en = [M[j], M[j + t2.length - 1] + 1]; } j = N.indexOf(t2, j + 1); }
    return en && ep >= esik ? en : null;
  }

  // ---------- öğe türleri ----------
  const FORMUL = '.katex-display, .katex, mjx-container, .MathJax, [data-tex], math';
  function formulKok(el) {
    if (!el || !el.closest) return null;
    let f = el.closest(FORMUL); if (!f) return null;
    for (let p = f.parentElement && f.parentElement.closest(FORMUL); p; p = p.parentElement && p.parentElement.closest(FORMUL)) f = p;
    return f;
  }
  const SEKIL = 'canvas, svg, img, video, picture';
  const ikonMu = (e) => !!e.closest('button, a[href], [role=button], summary, label, .abp-bas') || (e.tagName.toLowerCase() === 'svg' && (+e.getAttribute('width') || 99) <= 32 && (+e.getAttribute('height') || 99) <= 32);
  function sekilAday(e) { // aday: ikon / formül değil, en dıştaki svg
    if (!e || ikonMu(e) || formulKok(e)) return false;
    if (e.tagName.toLowerCase() === 'svg' && e.parentElement && e.parentElement.closest('svg')) return false;
    return true;
  }
  const buyuk = (e) => { const r = e.getBoundingClientRect(); return r.width >= 48 && r.height >= 40; };
  function sekilKok(el) {
    if (!el || !el.closest) return null;
    let s = el.closest(SEKIL);
    if (s && s.tagName.toLowerCase() === 'svg') for (let p = s.parentElement && s.parentElement.closest('svg'); p; p = p.parentElement && p.parentElement.closest('svg')) s = p;
    if (!s && el.matches('figure, .sekil-kap, .kat-sekil, [data-lab]')) s = [...el.querySelectorAll(SEKIL)].find((x) => sekilAday(x) && buyuk(x)) || null; // kabın boşluğu (yazısı değil)
    if (!s || !sekilAday(s) || !buyuk(s)) return null;
    return s;
  }
  function simMi(s) { if (!s || s.tagName.toLowerCase() !== 'canvas') return false; for (let p = s.parentElement, i = 0; p && i < 4; p = p.parentElement, i++) if (p.querySelector('input[type=range], [role=slider]')) return true; return false; }
  const adaylar = (kok, tur) => (tur === 'f' ? [...kok.querySelectorAll(FORMUL)].filter((e) => formulKok(e) === e) : [...kok.querySelectorAll(SEKIL)].filter(sekilAday));
  function formulIz(f) { const a = f.querySelector('annotation[encoding="application/x-tex"]'); const t = (a && a.textContent) || (f.getAttribute('data-tex') != null ? '#' + f.getAttribute('data-tex') : '') || f.textContent; return tek(t).slice(0, 140); }
  function sekilIz(s) { return s.tagName.toLowerCase() + '|' + String(s.id || s.getAttribute('aria-label') || s.getAttribute('data-lab') || s.getAttribute('src') || '').slice(0, 90); }
  const IDYOK = /^(?:[:\d]|r\d+$|radix-|react-|headlessui|mui-|ember|abv|abi|ab-|abp)/i;
  const iyiId = (n) => !!n.id && n.id.length < 64 && !IDYOK.test(n.id) && !/[0-9a-f]{10,}/i.test(n.id);
  function kimlikliAta(el) { for (let n = el; n && n !== d.body && n !== H; n = n.parentElement) if (iyiId(n) || n.hasAttribute('data-ab-yer')) return n; return d.body; }
  const kokId = (kok) => (kok === d.body || !iyiId(kok) ? '' : kok.id); // [data-ab-yer] kökünün yeri ayrıca (ay) saklanır
  const yerAl = (el) => { const y = el && el.closest && el.closest('[data-ab-yer]'); return y ? y.getAttribute('data-ab-yer') : ''; };
  const yerBul = (v) => { try { return d.querySelector(`[data-ab-yer="${CSS.escape(v)}"]`); } catch (e) { return null; } };
  function alanAl(s) { // sayfa anahtarına göre arama alanı (Ders Kitaplığı: ana akış ya da çekmece)
    if (!dkMi()) return d.body;
    return (s.includes('/k/') ? d.getElementById('cekmece') : d.getElementById('ana')) || d.body;
  }
  const altindaki = (x, y) => { for (const n of d.elementsFromPoint(x, y)) { if (n === H || n === d.body) continue; if (n.closest(UI) || n.closest(ORTU)) continue; return n; } return null; };
  function caret(x, y) {
    let n = null, o = 0;
    // kalemin saydam katmanı üstteyse (kalem ucu basılı tut) imleç onun içine düşer → o an katmanı isabetten çıkar
    // aynısı yazının üstüne gelen arayüz için (kalemin yüzen hapı / şeridi, kendi kartımız): imleç onun içine düşerse aralığın ucu belgenin
    // sonundaki o öğeye bağlanır, alıntı sayfanın kalanını yutar → noktadaki yığında, gerçek içeriğe kadar olan arayüz katmanları da geçilir
    const G = [], gec = (k) => { if (!k.style || k.style.pointerEvents === 'none') return; G.push([k, k.style.pointerEvents]); k.style.pointerEvents = 'none'; };
    try {
      const L = d.elementsFromPoint(x, y), u = L[0];
      if (u && u.closest && u.closest(ORTU)) d.querySelectorAll(ORTU).forEach(gec);
      for (const k of L) { if (k === H || k === d.body || !(k.closest(UI) || k.closest(ORTU))) break; gec(k); }
    } catch (e) { /* yok */ }
    try {
      if (d.caretPositionFromPoint) { const c = d.caretPositionFromPoint(x, y); if (c) { n = c.offsetNode; o = c.offset; } }
      else if (d.caretRangeFromPoint) { const r = d.caretRangeFromPoint(x, y); if (r) { n = r.startContainer; o = r.startOffset; } }
    } catch (e) { n = null; }
    G.forEach(([k, v]) => { k.style.pointerEvents = v; });
    if (!n) return null;
    const el = n.nodeType === 1 ? n : n.parentElement;
    if (!el || el.closest(UI) || yaziAlani(el) || el === d.body || el === H) return n.nodeType === 3 ? [n, o] : null;
    return [n, o];
  }
  const HARF = /[\p{L}\p{N}_]/u;
  function sozcukSinir(r) {
    let sn = r.startContainer, so = r.startOffset, en = r.endContainer, eo = r.endOffset;
    if (sn.nodeType === 3) { const t = sn.data; while (so > 0 && HARF.test(t[so - 1])) so--; while (so < t.length && /\s/.test(t[so]) && !(sn === en && so >= eo)) so++; }
    if (en.nodeType === 3) { const t = en.data; while (eo < t.length && HARF.test(t[eo])) eo++; while (eo > 0 && /\s/.test(t[eo - 1]) && !(sn === en && eo <= so)) eo--; }
    try { r.setStart(sn, so); r.setEnd(en, eo); } catch (e) { /* sınır dışı */ }
  }
  const yolUzun = (P) => { let L = 0; for (let i = 2; i < P.length; i += 2) L += Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]); return L; };

  // ---------- çizgiyi oturt: metin / formül / şekil ----------
  function oturt(P) {
    const n = P.length / 2, orn = [], adim = Math.max(1, Math.floor(n / 14));
    for (let i = 0; i < n; i += adim) orn.push([P[2 * i], P[2 * i + 1]]);
    orn.push([P[P.length - 2], P[P.length - 1]]);
    const say = new Map(); let mt = 0, ilk = null, son = null;
    for (const [x, y] of orn) {
      const el = altindaki(x, y); if (!el) continue;
      const f = formulKok(el); if (f) { say.set(f, (say.get(f) || 0) + 1); continue; }
      const s = sekilKok(el); if (s) { say.set(s, (say.get(s) || 0) + 1); continue; }
      mt++; if (!ilk) ilk = [x, y]; son = [x, y];
    }
    let enc = null, ens = 0; for (const [k, v] of say) if (v > ens) { ens = v; enc = k; }
    if (enc && ens >= mt) return enc.matches(FORMUL) ? formulOge(enc) : sekilOge(enc, P);
    if (ilk) return metinOge(ilk, son);
    return null;
  }
  function metinOge(a, b) {
    let c1 = caret(a[0], a[1]), c2 = caret(b[0], b[1]);
    if (!c1 && !c2) return null; if (!c1) c1 = c2; if (!c2) c2 = c1;
    const r = d.createRange();
    try { r.setStart(c1[0], c1[1]); r.collapse(true); if (r.comparePoint(c2[0], c2[1]) < 0) { r.setStart(c2[0], c2[1]); r.setEnd(c1[0], c1[1]); } else r.setEnd(c2[0], c2[1]); } catch (x) { return null; }
    return araliktanOge(r);
  }
  function araliktanOge(r) { // metin aralığı (çizgiden ya da seçimden) → sözcüğe oturan vurgu öğesi
    sozcukSinir(r);
    if (r.collapsed || !tek(r.toString())) return null;
    const ca = r.commonAncestorContainer, cae = ca.nodeType === 1 ? ca : ca.parentElement;
    if (!cae || cae.closest(UI)) return null;
    const kok = kimlikliAta(cae), D = dizin(kok);
    let s = konum(D, r.startContainer, r.startOffset), e = konum(D, r.endContainer, r.endOffset);
    if (s < 0 || e <= s) return null;
    if (e - s > 4000) e = s + 4000;
    return { t: 'm', a: kokId(kok), q: [D.s.slice(Math.max(0, s - 32), s), D.s.slice(s, e), D.s.slice(e, e + 32)], _el: cae };
  }
  function formulOge(f) {
    const kok = kimlikliAta(f.parentElement || f), L = adaylar(kok, 'f');
    return { t: 'f', a: kokId(kok), i: Math.max(0, L.indexOf(f)), x: formulIz(f), _el: f };
  }
  function sekilOge(s, P) {
    const R = s.getBoundingClientRect();
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (let i = 0; i < P.length; i += 2) { x1 = Math.min(x1, P[i]); x2 = Math.max(x2, P[i]); y1 = Math.min(y1, P[i + 1]); y2 = Math.max(y2, P[i + 1]); }
    if (yolUzun(P) < 6) { x1 = R.left; y1 = R.top; x2 = R.right; y2 = R.bottom; } // dokunuş: bütün şekil
    else { x1 -= 10; y1 -= 10; x2 += 10; y2 += 10; if (x2 - x1 < 32) { const m = (x1 + x2) / 2; x1 = m - 16; x2 = m + 16; } if (y2 - y1 < 28) { const m = (y1 + y2) / 2; y1 = m - 14; y2 = m + 14; } }
    x1 = sinir(x1, R.left, R.right); x2 = sinir(x2, R.left, R.right); y1 = sinir(y1, R.top, R.bottom); y2 = sinir(y2, R.top, R.bottom);
    const kok = kimlikliAta(s.parentElement || s), L = adaylar(kok, 's'), k3 = (v) => Math.round(v * 1000) / 1000;
    return { t: 's', a: kokId(kok), i: Math.max(0, L.indexOf(s)), x: sekilIz(s), r: [k3((x1 - R.left) / R.width), k3((y1 - R.top) / R.height), k3((x2 - x1) / R.width), k3((y2 - y1) / R.height)], sim: simMi(s) ? 1 : undefined, _el: s };
  }

  // ---------- depo ----------
  let DEPO = { v: 1, o: [] };
  // Silinen işaretin izi: DEPO.x = [{ id, ts, sil: 1 | 0 }]. İşaret `o` dizisinden gerçekten çıkar (eski okuyucular değişmez); eşitleme hiçbir şeyi
  // silmeden birleştirdiği için onu `o`'ya geri ekleyebilir → okurken izi «silindi» olan kimlik yine düşer. Geri alınca sil: 0 + yeni zaman.
  // İz yalnız eşitleme kullanılan cihazda yazılır (ab:esitle-durum = eşitleme en az bir kez çalışmış) ya da depo zaten iz taşıyorsa;
  // eşitleme kullanmayanda depo biçimi eskisiyle aynı kalır.
  const IZ_SINIR = 3000;
  const esitlemeVar = () => oku('ab:esitle-durum') != null;
  function izYaz(id, silindi) {
    if (!esitlemeVar() && !(Array.isArray(DEPO.x) && DEPO.x.length)) return;
    const E = Array.isArray(DEPO.x) ? DEPO.x : []; let son = 0, L = [];
    for (const q of E) { if (!q) continue; if (q.id === id) son = Math.max(son, +q.ts || 0); else L.push(q); }
    L.push({ id, ts: Math.max(Date.now(), son + 1), sil: silindi ? 1 : 0 }); // öbür cihazın saati ileride olsa da buradaki son işlem en yeni iz olur
    if (L.length > IZ_SINIR) L = L.sort((a, b) => (+a.ts || 0) - (+b.ts || 0)).slice(L.length - IZ_SINIR); // sınır aşılırsa en eski izler gider
    DEPO.x = L;
  }
  function izSuz() {
    if (!Array.isArray(DEPO.x) || !DEPO.x.length) return;
    const M = new Map(); for (const q of DEPO.x) { if (!q || q.id == null) continue; const e = M.get(q.id); if (!e || (+q.ts || 0) >= (+e.ts || 0)) M.set(q.id, q); }
    DEPO.o = DEPO.o.filter((o) => { const q = o && M.get(o.id); return !(q && q.sil); });
  }
  let BILINEN = null; // 16 Ara: yeni işaret gizli katmana düşmesin (yeni vurgu / not → o katman bu sayfada açılır)
  function depoOku() { try { const v = JSON.parse(oku('ab:vg') || 'null'); DEPO = v && Array.isArray(v.o) ? v : { v: 1, o: [] }; } catch (e) { DEPO = { v: 1, o: [] }; } izSuz(); DEPO.o.forEach((o) => { if (o && o.d) o.d = KOD_GOR(o.d); }); BILINEN = new Set(DEPO.o.map((o) => o && o.id)); }
  function sakla() {
    let j = JSON.stringify(DEPO);
    if (j.length > 1500000 && Array.isArray(DEPO.x) && DEPO.x.length > 300) { DEPO.x = DEPO.x.slice().sort((a, b) => (+a.ts || 0) - (+b.ts || 0)).slice(-300); j = JSON.stringify(DEPO); } // yer daralınca canlı işaretten önce eski izler gider
    let dusen = 0; // yer bitince en eski işaret sessizce yok olmaz: çöp kutusuna taşınır (geri getirilebilir) + ipucu
    while (j.length > 1500000 && DEPO.o.length > 1) { const o = DEPO.o.shift(); dusen++; try { copa({ tur: 'vg', o, ad: copAdVg(o) }); } catch (e) { /* çöp de yazılamadı */ } j = JSON.stringify(DEPO); }
    const dolu = DEPO.o.length || (Array.isArray(DEPO.x) && DEPO.x.length); // silinenlerin izi de saklanır (eşitlemede dirilmesin)
    if (!yaz('ab:vg', dolu ? j : null) && DEPO.o.length) ipucu('Tarayıcı depolaması dolu ya da kapalı: işaret yalnız bu açılışta kalır.');
    else if (dusen) ipucu('İşaret deposu doldu: en eski ' + dusen + ' işaret çöp kutusuna taşındı.');
    d.dispatchEvent(new CustomEvent('abvurgu', { detail: { n: DEPO.o.length } }));
    if (BILINEN && ANA && DEPO.o.some((o) => !BILINEN.has(o.id)) && (H.classList.contains('abv-gz-v') || H.classList.contains('abv-gz-n'))) setTimeout(() => { try { gorVer('v', 1); gorVer('n', 1); } catch (e) { /* yok */ } }, 0);
    BILINEN = new Set(DEPO.o.map((o) => o.id));
    if (PANEL) PANEL.yaz();
  }
  function baglamEkle(o, el) {
    const [b, bi] = baslikAl(el), ay = yerAl(el);
    Object.assign(o, { s: sayfaAl(el), u: ay ? yolAl() + '#' + ay : adresAl(), d: dersAl(), sb: bolumAl(), b, bi, p: sayfaBaslik(), z: Date.now() });
    if (ay) o.ay = ay;
    return o;
  }
  const bul = (id) => DEPO.o.find((x) => x.id === id) || null;

  // ---------- canlı bağlar ----------
  const CANLI = new Map(); // id → { o, r: Range, el, kutu, kap, sabit, dene, son }
  function anahtarlar() { const K = new Set([sayfaAl(null)]); const ck = d.getElementById('cekmece'); if (dkMi() && ck) K.add(sayfaAl(ck)); return K; }
  function gecerli(c) {
    const o = c.o;
    if (o.t === 'm' || (o.t === 'n' && o.k === 'm')) { if (!c.r || !c.r.startContainer.isConnected || !c.r.endContainer.isConnected || c.r.collapsed) return false; return o.t === 'n' || tek(c.r.toString()) === tek(o.q[1]); }
    return !!(c.el && c.el.isConnected);
  }
  function capala(c) {
    const o = c.o; c.r = null; c.el = null;
    const yer = o.ay ? yerBul(o.ay) : null;
    if (o.ay && !yer) return;
    const alan = yer || alanAl(o.s), a = o.a && (yer ? (yer.id === o.a ? yer : yer.querySelector('#' + CSS.escape(o.a))) : d.getElementById(o.a)), kok = a && alan.contains(a) ? a : alan;
    if (o.t === 'm' || (o.t === 'n' && o.k === 'm')) {
      let D = dizin(kok), b = alintiBul(D, o.q);
      if (!b && kok !== alan) { D = dizin(alan); b = alintiBul(D, o.q); }
      if (!b) return;
      const p1 = nokta(D, b[0], false), p2 = nokta(D, b[1], true); if (!p1 || !p2) return;
      const r = d.createRange(); try { r.setStart(p1[0], p1[1]); r.setEnd(p2[0], p2[1]); } catch (e) { return; }
      c.r = r; return;
    }
    if (o.t === 'n' && o.k === 'x') { c.el = kok; return; }
    const tur = o.t === 'f' || o.k === 'f' ? 'f' : 's';
    const sec = (L) => {
      if (!L.length) return null;
      if (o.x) { const iz = tur === 'f' ? formulIz : sekilIz; const E = L.map((e, i) => [e, i]).filter(([e]) => iz(e) === o.x); if (E.length) { E.sort((p, q) => Math.abs(p[1] - o.i) - Math.abs(q[1] - o.i)); return E[0][0]; } if (tur === 'f' && !/^#/.test(o.x)) return null; }
      return L[o.i] || null;
    };
    c.el = sec(adaylar(kok, tur)) || (kok !== alan ? sec(adaylar(alan, tur)) : null);
  }
  function birak(c) { if (c.kutu) c.kutu.remove(); if (c.pin) c.pin.remove(); if (c.rz) c.rz.remove(); c.kutu = c.pin = c.rz = null; }
  let gitZ = 0;
  function bagla(tam) {
    const K = anahtarlar(), t = performance.now();
    for (const [id, c] of CANLI) if (!K.has(c.o.s) || !DEPO.o.includes(c.o)) { birak(c); CANLI.delete(id); }
    for (const o of DEPO.o) {
      if (!K.has(o.s) || (o.t === 'n' && !NOT_ACIK)) continue;
      let c = CANLI.get(o.id); if (!c) { c = { o, dene: 0, son: -1e9 }; CANLI.set(o.id, c); }
      if (gecerli(c)) continue;
      if (!tam && t - c.son < Math.min(12000, 300 * Math.pow(2, c.dene))) continue;
      c.son = t; c.dene++;
      try { capala(c); } catch (e) { c.r = null; c.el = null; }
      if (gecerli(c)) c.dene = 0;
    }
    boya(); kutular(); gozcu(); gitBak();
    // bağlanamayanlar: sayfa sonradan çizilebilir (veri tembel yüklenir) → artan aralıkla yeniden dene (≈ 2,5 dk sonra bırak)
    let en = Infinity;
    for (const c of CANLI.values()) if (!gecerli(c) && c.dene < 9) en = Math.min(en, c.son + Math.min(12000, 300 * Math.pow(2, c.dene)) - performance.now());
    clearTimeout(tekrarZ); tekrarZ = en < Infinity ? setTimeout(() => { tekrarZ = 0; bagla(false); }, Math.max(60, en + 20)) : 0;
  }
  let tekrarZ = 0;

  // ---------- çizim: metin (CSS Highlight) · kutu / iğne (konumlu ata ya da sabit katman) ----------
  const HL = !!(window.CSS && CSS.highlights && typeof Highlight !== 'undefined');
  let parla = null;
  // 7 Ara (Akın: «formüller, terimler, görseller highlight edilirken seçilmiyor»): metin vurgusunun aralığına giren
  // formül / terim / görsel öğeleri bütün olarak renklenir (CSS Highlight yalnız metni boyar; görselin metni yok)
  const IC_SEC = '.katex, mjx-container, img, picture, canvas, svg, figure, .terim, [data-terim], [data-t], abbr, dfn';
  let ICLER = [];
  function iceBoya() {
    ICLER.forEach((el) => { el.classList.remove('abv-ic'); el.style.removeProperty('--abv-icz'); }); ICLER = [];
    for (const c of CANLI.values()) {
      if (!c.r || c.o.t !== 'm') continue;
      const ca = c.r.commonAncestorContainer, ke = ca && (ca.nodeType === 1 ? ca : ca.parentElement); if (!ke) continue;
      const z = `rgba(${RENK[sinir(c.o.c || 0, 0, RENK.length - 1)][2]},.42)`;
      const adaylar = ke.matches && ke.matches(IC_SEC) ? [ke] : [];
      ke.querySelectorAll(IC_SEC).forEach((el) => adaylar.push(el));
      for (const el of adaylar) {
        if (el.closest(UI) || (el.parentElement && el.parentElement.closest('.abv-ic'))) continue;
        let ok = false; try { ok = c.r.intersectsNode(el); } catch (e) { ok = false; }
        if (!ok) continue;
        el.classList.add('abv-ic'); el.style.setProperty('--abv-icz', z); ICLER.push(el);
      }
    }
  }
  function boya() {
    try { iceBoya(); } catch (e) { /* boyamayı durdurmasın */ }
    if (!HL) return;
    const G = RENK.map(() => []), gz = H.classList.contains('abv-gz-v'); // görünüm katmanı: vurgular gizli (silinmez)
    if (!gz) for (const c of CANLI.values()) if (c.r && c.o.t === 'm') G[sinir(c.o.c || 0, 0, RENK.length - 1)].push(c.r);
    G.forEach((L, i) => { try { if (L.length) CSS.highlights.set('abv-' + i, new Highlight(...L)); else CSS.highlights.delete('abv-' + i); } catch (e) { /* eski tarayıcı */ } });
    try { if (parla) CSS.highlights.set('abv-p', new Highlight(parla)); else CSS.highlights.delete('abv-p'); } catch (e) { /* yok */ }
  }
  function kapBul(el) { // kutunun konacağı yer: ilk konumlu ata (gezen kutudan önce) ya da sabit katman
    for (let n = el.parentElement; n; n = n.parentElement) {
      if (n === d.body || n === H) return { kap: d.body, sabit: false };
      const s = getComputedStyle(n);
      if (s.position !== 'static') return { kap: n, sabit: false };
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible') return { kap: null, sabit: true, gez: n };
    }
    return { kap: d.body, sabit: false };
  }
  function hedefKutu(c) { // vurgulanan bölgenin ekran kutusu
    const el = c.el; if (!el || !el.getClientRects().length) return null;
    const R = el.getBoundingClientRect();
    if (c.o.t === 'f') {
      const sv = el.matches('svg') ? el : (!el.querySelector('.katex-html') && el.querySelector('svg'));
      if (sv) { const q = sv.getBoundingClientRect(); return { l: q.left - 4, t: q.top - 3, w: q.width + 8, h: q.height + 6 }; }
      const h = el.querySelector('.katex-html') || el, rg = d.createRange(); rg.selectNodeContents(h);
      const L = [...rg.getClientRects()].filter((q) => q.width > 0.5 && q.height > 0.5);
      if (!L.length) return { l: R.left - 4, t: R.top - 3, w: R.width + 8, h: R.height + 6 };
      const l = Math.min(...L.map((q) => q.left)), t = Math.min(...L.map((q) => q.top)), r = Math.max(...L.map((q) => q.right)), b = Math.max(...L.map((q) => q.bottom));
      return { l: l - 5, t: t - 4, w: r - l + 10, h: b - t + 8 };
    }
    const f = c.o.r || [0, 0, 1, 1];
    return { l: R.left + f[0] * R.width, t: R.top + f[1] * R.height, w: f[2] * R.width, h: f[3] * R.height };
  }
  function iceYerles(c, dv, kutu, w, h) { // dv: yerleştirilecek öğe; kutu {l,t} ekran
    const k = c.kap;
    if (k === d.body && getComputedStyle(k).position === 'static') { dv.style.transform = `translate(${Math.round(kutu.l + scrollX)}px,${Math.round(kutu.t + scrollY)}px)`; }
    else { const q = k.getBoundingClientRect(), z = k.offsetWidth ? q.width / k.offsetWidth || 1 : 1; dv.style.transform = `translate(${Math.round((kutu.l - q.left) / z - k.clientLeft + k.scrollLeft)}px,${Math.round((kutu.t - q.top) / z - k.clientTop + k.scrollTop)}px)`; if (w != null) { w /= z; h /= z; } }
    if (w != null) { dv.style.width = Math.max(4, Math.round(w)) + 'px'; dv.style.height = Math.max(4, Math.round(h)) + 'px'; }
  }
  function sabitYerles(c, dv, kutu, w, h) { // sabit katman: gezen kutunun ve ekranın kenarında kırpılır, örtülüyse gizlenir
    let l = kutu.l, t = kutu.t, r = kutu.l + (w || 0), b = kutu.t + (h || 0);
    let L0 = 0, T0 = 0, R0 = innerWidth, B0 = innerHeight;
    for (let n = c.el.parentElement; n && n !== d.body && n !== H; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible') { const q = n.getBoundingClientRect(); L0 = Math.max(L0, q.left); T0 = Math.max(T0, q.top); R0 = Math.min(R0, q.right); B0 = Math.min(B0, q.bottom); }
      if (s.position === 'fixed') break;
    }
    if (w != null) { l = Math.max(l, L0); t = Math.max(t, T0); r = Math.min(r, R0); b = Math.min(b, B0); if (r - l < 3 || b - t < 3) return false; }
    else if (l < L0 - 2 || l > R0 + 2 || t < T0 - 2 || t > B0 + 2) return false;
    const cx = w != null ? (l + r) / 2 : l, cy = w != null ? (t + b) / 2 : t;
    const ust = altindaki(sinir(cx, 1, innerWidth - 2), sinir(cy, 1, innerHeight - 2));
    if (ust && ust !== c.el && !c.el.contains(ust) && !ust.contains(c.el)) return false; // başka bir kabuğun altında
    dv.style.transform = `translate(${Math.round(l)}px,${Math.round(t)}px)`;
    if (w != null) { dv.style.width = Math.round(r - l) + 'px'; dv.style.height = Math.round(b - t) + 'px'; }
    return true;
  }
  function kutuKur(c) {
    const dv = d.createElement('div'); dv.className = 'abv-kutu abv-ui'; dv.setAttribute('aria-hidden', 'true');
    dv.innerHTML = '<button type="button" class="abv-tut" tabindex="-1" aria-label="Vurgu seçenekleri"></button>';
    dv.querySelector('.abv-tut').addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); const q = dv.getBoundingClientRect(); kartAc(c.o.id, q.right, q.top, false); });
    return dv;
  }
  // metin vurgusunun son satırının sonunda sabit konumlu simge rozeti (gezinmede rAF ile izler; tıkla → vurgu kartı)
  let rzRaf = 0;
  function etkRozet(c) {
    const sm = etkSem(c.o);
    if (!sm || !c.r || !gecerli(c)) { if (c.rz) { c.rz.remove(); c.rz = null; } return false; }
    if (!c.rz || !c.rz.isConnected) {
      const b = d.createElement('button'); b.type = 'button'; b.className = 'abv-rz abv-ui'; b.tabIndex = -1;
      b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); const q = b.getBoundingClientRect(); kartAc(c.o.id, q.left + q.width / 2, q.top, false); });
      d.body.appendChild(b); c.rz = b;
    }
    if (c.rz.textContent !== sm) { c.rz.textContent = sm; c.rz.title = etkAd(c.o); c.rz.setAttribute('aria-label', 'Etiket: ' + etkAd(c.o)); }
    c.rz.style.setProperty('--abv-c', RENK[sinir(c.o.c || 0, 0, 4)][0]);
    rozetYer(c); return true;
  }
  function rozetYer(c) {
    let L = null; try { L = c.r.getClientRects(); } catch (e) { L = null; }
    const q = L && L.length ? L[L.length - 1] : null;
    if (!q || q.bottom < 0 || q.top > innerHeight || q.right < 0 || q.left > innerWidth) { c.rz.hidden = true; return; }
    c.rz.hidden = false; c.rz.style.transform = `translate(${Math.round(Math.min(q.right + 2, innerWidth - 30))}px,${Math.round(q.top - 9)}px)`;
  }
  addEventListener('scroll', () => { if (rzRaf) return; rzRaf = requestAnimationFrame(() => { rzRaf = 0; for (const c of CANLI.values()) if (c.rz && c.r) rozetYer(c); }); }, { capture: true, passive: true });
  addEventListener('resize', () => { for (const c of CANLI.values()) if (c.rz && c.r) rozetYer(c); }, { passive: true });
  function kutular() {
    let var_ = false;
    for (const c of CANLI.values()) {
      const kutulu = c.o.t === 'f' || c.o.t === 's';
      const pinli = c.o.t === 'n' && NOT_ACIK;
      if (c.o.t === 'm') { if (etkRozet(c)) var_ = true; continue; }
      if (!kutulu && !pinli) continue;
      const bagli = gecerli(c) && (c.el || c.r || c.o.k === 'x');
      if (!bagli) { birak(c); continue; }
      var_ = true;
      if (kutulu) {
        const kb = c.el && kapBul(c.el);
        if (!c.kutu || !c.kutu.isConnected || c.kap !== kb.kap || c.sabit !== kb.sabit) { birak(c); c.kutu = kutuKur(c); c.kap = kb.kap; c.sabit = kb.sabit; c.kutu.classList.toggle('abv-sabit', kb.sabit); (kb.sabit ? d.body : kb.kap).appendChild(c.kutu); }
        { const tb = c.kutu.querySelector('.abv-tut'), sm = etkSem(c.o); if (tb && tb.textContent !== sm) { tb.textContent = sm; tb.classList.toggle('abv-tut-e', !!sm); tb.title = sm ? etkAd(c.o) : ''; } }
        c.kutu.style.setProperty('--abv-c', RENK[sinir(c.o.c || 0, 0, 4)][0]); c.kutu.style.setProperty('--abv-z', `rgba(${RENK[sinir(c.o.c || 0, 0, 4)][2]},.26)`);
        const K = hedefKutu(c);
        if (!K) { c.kutu.hidden = true; continue; }
        if (c.sabit) { c.kutu.style.zIndex = String(kabukZ(c.el)); c.kutu.hidden = !sabitYerles(c, c.kutu, K, K.w, K.h); } else { c.kutu.hidden = false; iceYerles(c, c.kutu, K, K.w, K.h); }
      } else if (NOT) NOT.pinYerles(c);
    }
    zamanlayici(var_);
  }
  let araZ = 0, gezRaf = 0;
  function zamanlayici(on) {
    if (on && !araZ) araZ = setInterval(() => { if (!d.hidden) kutular(); }, 900);
    else if (!on && araZ) { clearInterval(araZ); araZ = 0; }
  }
  // sabit katmandakiler: içinde durdukları sabit kabuğun (ayrı pencere, çekmece) bir üstünde; pencere sürüklenirken her karede izle
  function kabukZ(el) { for (let n = el && el.parentElement; n && n !== d.body && n !== H; n = n.parentElement) { const st = getComputedStyle(n); if (st.position === 'fixed' || st.position === 'sticky') { const z = parseInt(st.zIndex, 10); return Number.isFinite(z) ? z + 1 : 2147481890; } } return 2147481890; }
  let surRaf = 0, surBas = false;
  const surIzle = () => { surRaf = 0; if (!surBas) return; kutular(); surRaf = requestAnimationFrame(surIzle); };
  addEventListener('pointerdown', (e) => { if (!araZ || !(e.target instanceof Element) || !e.target.closest('.abp-bas, .abp-t, .ck-tutamak, .ck-ust')) return; let var_ = false; for (const c of CANLI.values()) if (c.sabit || c.pinSabit) { var_ = true; break; } if (!var_) return; surBas = true; if (!surRaf) surRaf = requestAnimationFrame(surIzle); }, { capture: true, passive: true });
  const surBit = () => { if (!surBas) return; surBas = false; setTimeout(kutular, 30); };
  addEventListener('pointerup', surBit, true); addEventListener('pointercancel', surBit, true);
  addEventListener('scroll', () => { if (!araZ || gezRaf) return; gezRaf = requestAnimationFrame(() => { gezRaf = 0; for (const c of CANLI.values()) if (c.sabit || (c.pin && c.pinSabit)) { kutular(); break; } }); }, { capture: true, passive: true });
  addEventListener('resize', () => { if (CANLI.size) kutular(); }, { passive: true });

  // sayfa değişimlerini izleyen gözcü (yalnız bu sayfada işaret varken)
  let MO = null, moZ = 0, moSon = 0;
  function gozcu() {
    const gerek = CANLI.size > 0 || !!okuS('ab:vg-git');
    if (gerek && !MO) { MO = new MutationObserver(moTik); MO.observe(d.body, { childList: true, subtree: true, characterData: true }); }
    else if (!gerek && MO) { MO.disconnect(); MO = null; }
  }
  function moTik(L) {
    if (L.every((m) => kendi(m.target) || (m.type === 'childList' && [...m.addedNodes, ...m.removedNodes].every(kendi)))) return;
    if (moZ) return;
    moZ = setTimeout(() => { moZ = 0; moSon = performance.now(); bagla(false); }, Math.max(80, 600 - (performance.now() - moSon)));
  }

  // ---------- yerine götür ----------
  function gorunur(c) {
    const el = c.r ? (c.r.startContainer.nodeType === 1 ? c.r.startContainer : c.r.startContainer.parentElement) : c.el;
    return el;
  }
  // kırpma notu (beyaz.js ✂): kb = [sol, üst, genişlik, yükseklik (belge koordinatı), scrollX, scrollY] → oraya gezdir, bölgede kısa çerçeve
  const kbVar = (o) => !!(o && Array.isArray(o.kb) && o.kb.length >= 6 && o.kb.every((v) => Number.isFinite(+v)));
  function kbGit(o) {
    const [l, t, w, h, sx, sy] = o.kb.map(Number);
    try { scrollTo({ left: sx, top: sy, behavior: azHareket() ? 'auto' : 'smooth' }); } catch (e) { scrollTo(sx, sy); }
    stil(); azYaz();
    const z = d.createElement('div'); z.className = 'abv-ui abv-akh abv-parla abv-kbc'; z.setAttribute('aria-hidden', 'true');
    z.style.cssText = `left:${Math.round(l)}px;top:${Math.round(t)}px;width:${Math.max(8, Math.round(w))}px;height:${Math.max(8, Math.round(h))}px`;
    d.body.appendChild(z); setTimeout(() => z.remove(), 1600);
    return true;
  }
  // kapalı <details> içindeki işaret: kutu kapalıyken içerik çizilmez, oraya gidilemez → işaretin içinde kaldığı kapalı kutular açılır
  // (özet satırındaki işaret kutu kapalıyken de görünür: o kutuya dokunulmaz)
  function detayAc(el) {
    for (let n = el, alt = el; n && n !== d.body && n !== H; alt = n, n = n.parentElement) {
      if (n.tagName !== 'DETAILS' || n.open) continue;
      if (alt && alt.tagName === 'SUMMARY' && alt.parentElement === n) continue;
      n.open = true;
    }
  }
  // «yerine git»ten sonra yer durulana dek bakılır: geç yüklenen görsel ya da sonradan açılan kutu sayfayı uzatırsa işaret görünümden kaçar →
  // yeniden ortalanır ve bir kez daha parlar. Bu arada kullanıcı kendisi gezerse (teker, dokunuş, tuş) karışılmaz.
  let yerC = null, yerZ = [];
  const yerBirak = () => { yerZ.forEach(clearTimeout); yerZ = []; yerC = null; };
  function yerTut(c, sec, isilda) {
    yerBirak(); yerC = c;
    const bak = () => {
      if (yerC !== c || !gecerli(c)) return;
      kutular();
      let q = null; try { q = c.r ? c.r.getBoundingClientRect() : null; if (!q || !(q.width || q.height)) { const g = sec(); q = g ? g.getBoundingClientRect() : null; } } catch (e) { q = null; }
      if (!q || !(q.width || q.height)) return;
      const ih = innerHeight || H.clientHeight || 0;
      if (q.bottom > ih * 0.1 && q.top < ih * 0.9) return;
      const el = sec(); if (!el) return;
      try { el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' }); } catch (e) { el.scrollIntoView(); }
      isilda();
    };
    for (const t of [750, 1400, 2300, 3600]) yerZ.push(setTimeout(bak, t));
    yerZ.push(setTimeout(() => { if (yerC === c) yerBirak(); }, 3700));
  }
  for (const ad of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(ad, () => { if (yerC) yerBirak(); }, { capture: true, passive: true });
  function parlat(c) {
    if (kbVar(c.o)) return kbGit(c.o);
    try { detayAc(gorunur(c)); } catch (e) { /* yok */ }
    kutular();
    const b = azHareket() ? 'auto' : 'smooth';
    const sec = () => (c.pin && !c.pinSabit && c.pin.isConnected && !c.pin.hidden ? c.pin : c.kutu && !c.sabit && c.kutu.isConnected && !c.kutu.hidden ? c.kutu : gorunur(c));
    const el = sec();
    if (!el) return false;
    try { el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: b }); } catch (e) { el.scrollIntoView(); }
    const yazi = () => { if (c.r && c.o.t === 'm') { parla = c.r; boya(); setTimeout(() => { if (parla === c.r) { parla = null; boya(); } }, 1600); } };
    const kutu = () => { kutular(); const k = c.kutu || c.pin; if (k) { k.classList.remove('abv-parla'); void k.offsetWidth; k.classList.add('abv-parla'); setTimeout(() => k.classList.remove('abv-parla'), 1700); } };
    yazi();
    setTimeout(kutu, azHareket() ? 30 : 380);
    yerTut(c, sec, () => { yazi(); kutu(); });
    return true;
  }
  // E7 (3 Ara): İşaretlerim'den yüzen pencerede açılan sayfa (iframe adı «abvg:<id>») işareti bulunca parlatır (not ise kutusunu açar)
  let PN_GIT = null, pnZ = 0; try { if (!UST && /^abvg:/.test(window.name || '')) PN_GIT = window.name.slice(5); } catch (e) { PN_GIT = null; }
  function gitBak() {
    if (PN_GIT) {
      const c = CANLI.get(PN_GIT);
      if (c && gecerli(c)) { const pid = PN_GIT; PN_GIT = null; clearTimeout(pnZ); setTimeout(() => { parlat(c); if (c.o.t === 'n' && NOT) NOT.ac(pid); }, 250); }
      else if (!pnZ) pnZ = setTimeout(() => { if (PN_GIT) { PN_GIT = null; ipucu('Bu işaret sayfada bulunamadı (içerik değişmiş olabilir).'); gozcu(); } }, 9000);
    }
    const id = okuS('ab:vg-git'); if (!id) return;
    const c = CANLI.get(id);
    if (c && gecerli(c)) { yazS('ab:vg-git', null); clearTimeout(gitZ); setTimeout(() => { parlat(c); if (c.o.t === 'n' && NOT) NOT.ac(c.o.id); }, 250); return; }
    if (!gitZ) gitZ = setTimeout(() => { gitZ = 0; if (okuS('ab:vg-git') === id) { yazS('ab:vg-git', null); ipucu('Bu işaret sayfada bulunamadı (içerik değişmiş olabilir).'); gozcu(); } }, 9000);
  }
  function git(id) {
    const o = bul(id); if (!o) return;
    if (DEVRET) { try { ustV().git(id); return; } catch (e) { /* üst yok */ } }
    const c = CANLI.get(id);
    if (kbVar(o) && anahtarlar().has(o.s)) { kbGit(o); return; }
    if (c && gecerli(c) && anahtarlar().has(o.s)) { parlat(c); if (o.t === 'n' && NOT) NOT.ac(id); return; }
    yazS('ab:vg-git', id);
    const hedef = new URL(o.u || o.s, KOK);
    if (hedef.pathname === location.pathname && hedef.search === location.search) { if (location.hash !== hedef.hash) location.hash = hedef.hash; else bagla(true); }
    else location.href = hedef.href;
    // yan pencere (data-ab-yer) adres değişince açılmadıysa: aynı adresle yeniden yükle (sayfa açılışta o pencereyi açar)
    if (o.ay && hedef.pathname === location.pathname) setTimeout(() => { if (!yerBul(o.ay) && okuS('ab:vg-git') === id) location.reload(); }, 900);
  }

  // ---------- stil ----------
  const IK = {
    vurgu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h8"/><path d="m15 4 5 5-8.5 8.5H6.5v-5Z"/><path d="m12.5 6.5 5 5"/></svg>',
    not: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v11l-5 5H5Z"/><path d="M14 20v-5h5"/><path d="M8.5 9h7M8.5 12.5h4"/></svg>',
    klasor: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z"/></svg>',
    kirp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v13a2 2 0 0 0 2 2h13"/><path d="M3 6h13a2 2 0 0 1 2 2v13"/></svg>',
    liste: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10a1 1 0 0 1 1 1V21l-6-4-6 4V4.5a1 1 0 0 1 1-1Z"/></svg>',
    sil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    git: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
    kalem: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    pn: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="13" height="11" rx="1.5"/><path d="M8 19.5h11.5a1 1 0 0 0 1-1V9"/><path d="M3.5 9h13"/></svg>',
    renk: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.7 1.8-1.6 0-1.2-1-1.5-1-2.6 0-1 .8-1.6 1.9-1.6h2.1a3.7 3.7 0 0 0 3.7-3.7C20.5 6.8 16.7 3.5 12 3.5z"/><circle cx="7.6" cy="11" r="1"/><circle cx="10.5" cy="7.4" r="1"/><circle cx="15" cy="7.6" r="1"/></svg>',
  };
  const CSS_ = `
${RENK.map((r, i) => `::highlight(abv-${i}){background-color:rgba(${r[2]},.46)}`).join('\n')}
::highlight(abv-p){background-color:rgba(255,128,0,.6)}
html.abv-solde,html.abv-solde *{-webkit-user-select:none!important;user-select:none!important}
.abv-yuzey{position:fixed;inset:0;z-index:2147482012;cursor:crosshair;touch-action:none;-webkit-user-select:none;user-select:none;background:transparent}
.abv-yuzey svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.abv-yuzey path{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:18;stroke-opacity:.45}
.abv-halka{position:fixed;left:0;top:0;z-index:2147482013;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;pointer-events:none;border:3px solid rgba(29,95,214,.18);opacity:0;transform:scale(.6)}
.abv-halka.abv-dol{animation:abvDol .22s cubic-bezier(.3,.7,.3,1) forwards}
@keyframes abvDol{to{opacity:1;transform:scale(1);border-color:rgba(29,95,214,.55)}}
.abv-et{position:fixed;left:0;top:0;z-index:2147482013;display:flex;align-items:center;gap:6px;padding:3px 9px 3px 6px;border-radius:999px;background:rgba(17,24,39,.88);color:#fff;font:600 12px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;pointer-events:none;white-space:nowrap;transition:opacity .25s}
.abv-et i{width:10px;height:10px;border-radius:50%;background:var(--r)}
.abv-kutu{position:absolute;left:0;top:0;z-index:3;pointer-events:none;border-radius:7px;background:var(--abv-z);box-shadow:inset 0 0 0 2px var(--abv-c);mix-blend-mode:multiply}
.abv-kutu.abv-sabit{position:fixed;z-index:2147481890}
.abv-kutu[hidden]{display:none!important}
.abv-tut{position:absolute;right:-6px;top:-6px;width:15px;height:15px;margin:0;padding:0;border:2px solid #fff;border-radius:50%;background:var(--abv-c);box-shadow:0 1px 4px rgba(0,0,0,.3);pointer-events:auto;cursor:pointer;opacity:.9}
.abv-tut:hover{opacity:1;transform:scale(1.15)}
@media (pointer:coarse){.abv-tut{width:24px;height:24px;right:-11px;top:-11px}}
.abv-parla{animation:abvParla 1.6s ease-out 1}
@keyframes abvParla{0%{outline:3px solid rgba(255,128,0,.95);outline-offset:0}70%{outline:3px solid rgba(255,128,0,0);outline-offset:10px}100%{outline:0 solid transparent}}
.abv-kart{position:fixed;left:0;top:0;z-index:2147482009;display:flex;align-items:center;gap:2px;padding:4px;border-radius:13px;background:rgba(250,251,253,.97);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 12px 34px -8px rgba(15,23,42,.36),0 0 0 .5px rgba(15,23,42,.2);color:#111827;font:13px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;transition:opacity .15s}
.abv-kart[hidden]{display:none}
.abv-ss{position:fixed;left:0;top:0;z-index:2147482010;display:flex;align-items:center;gap:2px;padding:4px;border-radius:999px;background:rgba(250,251,253,.98);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 12px 34px -8px rgba(15,23,42,.4),0 0 0 .5px rgba(15,23,42,.22);color:#111827;font:600 15px/1 system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-user-select:none;user-select:none;touch-action:manipulation}
.abv-ss[hidden]{display:none}
.abv-ss button{display:inline-flex;align-items:center;gap:7px;height:44px;margin:0;padding:0 15px;border:0;border-radius:999px;background:none;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.abv-ss button[hidden]{display:none}
.abv-ss button:active,.abv-ss button:focus-visible{background:rgba(29,95,214,.12);outline:none}
.abv-ss i{display:block;width:18px;height:18px;border-radius:50%;background:var(--r)}
.abv-ss svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.abv-kart button{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:4px;height:32px;min-width:32px;margin:0;padding:0 7px;border:0;border-radius:9px;background:none;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.abv-kart button:hover,.abv-kart button:focus-visible{background:rgba(29,95,214,.1);outline:none}
.abv-kart .abv-r{padding:0;min-width:28px}
.abv-kart{flex-wrap:wrap;max-width:min(94vw,560px)}
.abv-kart .abv-e{padding:0 2px;min-width:34px;height:38px;flex-direction:column;gap:2px;font:700 15px/1 system-ui,sans-serif}.abv-e .abv-ek,.abv-not-et .abv-ek{display:block;font:500 9.5px/1 system-ui,sans-serif;font-style:normal;opacity:.8}
.abv-kart .abv-e[aria-pressed=true]{background:#1d5fd6;color:#fff}
.abv-kart .abv-yz{position:relative;touch-action:none;cursor:ns-resize;color:#d97706}.abv-kart .abv-yz sup{position:absolute;top:1px;right:2px;font:700 10px/1 system-ui,sans-serif}.abv-kart .abv-yz[aria-pressed=true]{background:#d97706;color:#fff}
.abv-rz{position:fixed;left:0;top:0;z-index:2147481990;min-width:20px;height:20px;padding:0 4px;margin:0;border:1.5px solid #fff;border-radius:10px;background:var(--abv-c,#ffd43b);color:#111;font:700 12px/17px system-ui,sans-serif;letter-spacing:1px;box-shadow:0 1px 4px rgba(0,0,0,.3);cursor:pointer;pointer-events:auto}
.abv-tut.abv-tut-e{width:auto;min-width:20px;height:20px;padding:0 4px;border-radius:10px;color:#111;font:700 12px/16px system-ui,sans-serif;right:-10px;top:-10px}
.abv-p-e{font-style:normal;font-weight:700;color:#1d5fd6;margin-right:.4em;letter-spacing:1px}
.abv-ic{box-shadow:0 0 0 3px var(--abv-icz)!important;background-color:var(--abv-icz)!important;border-radius:4px}
img.abv-ic,canvas.abv-ic,picture.abv-ic,svg.abv-ic,figure.abv-ic{outline:3px solid var(--abv-icz);outline-offset:2px}
.abv-p-alt{margin:2px 0 4px 26px;border-left:2px solid rgba(29,95,214,.35);padding-left:8px}
.abv-p li:has(>.abv-p-alt){flex-wrap:wrap}.abv-p li:has(>.abv-p-alt)>.abv-p-git{flex:1 1 0}.abv-p li>.abv-p-alt{flex:0 0 auto;width:calc(100% - 36px);box-sizing:border-box}
.abv-p-alt>summary{cursor:pointer;font-size:12px;opacity:.8;padding:3px 0}
.abv-p-f{display:block;max-width:100%;overflow-x:auto;overflow-y:hidden;padding:4px 0 2px;font-size:1.05em;-webkit-overflow-scrolling:touch}
.abv-fotodg{position:fixed;left:0;top:0;z-index:2147482011;padding:9px 14px;border:0;border-radius:20px;background:#1d5fd6;color:#fff;font:600 14px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer}
.abv-kirp{position:fixed;inset:0;z-index:2147482012;background:rgba(0,0,0,.84);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;color:#fff;font:14px system-ui,sans-serif}
.abv-kirp-k{position:relative;touch-action:none;cursor:crosshair}
.abv-kirp-k img{display:block;max-width:92vw;max-height:72vh;-webkit-user-select:none;user-select:none;-webkit-user-drag:none}
.abv-kirp-s{position:absolute;border:2px solid #fff;box-shadow:0 0 0 9999px rgba(0,0,0,.5);pointer-events:none}
.abv-kirp p{margin:0;opacity:.85}
.abv-kirp-d{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.abv-kirp-d button{padding:9px 14px;border:0;border-radius:18px;font:600 14px system-ui,sans-serif;cursor:pointer;background:#fff;color:#111}
.abv-kirp-d button[data-k=tamam]{background:#1d5fd6;color:#fff}
.abv-not-foto{display:block;width:calc(100% - 20px);max-height:200px;object-fit:contain;margin:2px 10px 4px;border-radius:8px;background:#0001}
.abv-p-suz{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 0 8px}
.abv-p-katla>summary{cursor:pointer;padding:8px 2px;font:600 13px system-ui,sans-serif;list-style:none}.abv-p-katla>summary::-webkit-details-marker{display:none}
@media (max-width:599px){.abv-p-ust{position:static}}
.abv-p-et{display:flex;flex-wrap:wrap;gap:4px}
.abv-p-et button{display:inline-flex;align-items:center;gap:3px;min-width:34px;height:30px;padding:0 7px;border:1px solid rgba(0,0,0,.18);border-radius:15px;background:transparent;color:inherit;font:700 14px/1 system-ui,sans-serif;cursor:pointer}
.abv-p-et button small{font-weight:400;font-size:11px;opacity:.7}
.abv-p-et button[aria-pressed=true]{background:#1d5fd6;border-color:#1d5fd6;color:#fff}
.abv-p-suz select{max-width:100%;min-width:0;flex:1 1 140px;height:30px;font:13px system-ui,sans-serif;border:1px solid rgba(0,0,0,.18);border-radius:8px;background:transparent;color:inherit}
.abv-not-et{display:flex;flex-wrap:wrap;gap:4px;padding:2px 10px 4px}
.abv-not-et button{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-width:40px;height:34px;padding:0 6px;border:1px solid rgba(0,0,0,.15);border-radius:13px;background:transparent;color:inherit;font:700 13px/1 system-ui,sans-serif;cursor:pointer}
.abv-not-et button[aria-pressed=true]{background:#1d5fd6;border-color:#1d5fd6;color:#fff}
.abv-kart .abv-r i{display:block;width:16px;height:16px;border-radius:50%;background:var(--r);box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}
.abv-kart .abv-r[aria-checked=true] i{box-shadow:0 0 0 2px #fff,0 0 0 4px #1d5fd6}
.abv-kart svg,.abv-p svg,.abv-not svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.abv-kart .abv-ay{width:1px;height:20px;margin:0 3px;background:rgba(15,23,42,.14)}
@media (pointer:coarse){.abv-kart button{height:42px;min-width:40px}.abv-kart .abv-r{min-width:36px}.abv-kart .abv-r i{width:20px;height:20px}}
.abv-ip{position:fixed;z-index:2147482008;left:50%;bottom:calc(68px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:calc(100vw - 24px);padding:8px 12px;border-radius:12px;background:rgba(17,24,39,.92);color:#fff;font:14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)}
.abv-ip[hidden]{display:none}
.abv-ip.abv-kipg{bottom:auto;top:calc(10px + env(safe-area-inset-top,0px));padding:5px 6px 5px 12px;font-size:13px}
.abv-ip button{margin:0;padding:4px 10px;border:1px solid rgba(255,255,255,.5);border-radius:8px;background:none;color:#fff;font:inherit;cursor:pointer}
.abv-p{font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--yazi,#16181d)}
.abv-p-sek button{display:inline-flex;align-items:center;gap:5px}
.abv-p-git b svg{width:15px;height:15px;vertical-align:-2px;margin-right:5px}
.abv-akh{position:absolute;z-index:2147481890;pointer-events:none;border-radius:10px;box-shadow:0 0 0 3px rgba(255,128,0,.85),0 0 18px rgba(255,128,0,.45)}
.abv-p-ust{position:sticky;top:-10px;z-index:1;display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:-10px -12px 8px;padding:8px 12px;background:var(--zemin,#fff);border-bottom:1px solid var(--cizgi,#e3e7ec)}
.abv-p-sek{display:inline-flex;padding:2px;border-radius:10px;background:rgba(15,23,42,.06)}
.abv-p-sek button{margin:0;padding:5px 11px;border:0;border-radius:8px;background:none;color:inherit;font:inherit;font-weight:600;cursor:pointer}
.abv-p-sek button[aria-selected=true]{background:var(--zemin,#fff);box-shadow:0 1px 3px rgba(15,23,42,.18)}
.abv-p-sek small{font-weight:500;opacity:.6;margin-left:3px}
.abv-p-ara{flex:1;min-width:120px;height:32px;padding:0 10px;border:1px solid var(--cizgi,#d3dbe6);border-radius:9px;background:transparent;color:inherit;font:inherit}
.abv-p-bu{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;color:var(--ikincil,#5b6472);cursor:pointer}
.abv-p details{margin:0 0 6px}
.abv-p summary{display:flex;align-items:center;gap:6px;padding:5px 2px;font-weight:700;font-size:14.5px;cursor:pointer;list-style:none}
.abv-p summary::-webkit-details-marker{display:none}
.abv-p summary::before{content:"";width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);opacity:.55;transition:transform .15s}
.abv-p details[open]>summary::before{transform:rotate(45deg)}
.abv-p summary small{font-weight:500;opacity:.55}
.abv-p h4{margin:8px 0 3px 2px;font-size:12px;font-weight:700;letter-spacing:.02em;color:var(--ikincil,#5b6472)}
.abv-p ul{list-style:none;margin:0;padding:0}
.abv-p li{display:flex;align-items:flex-start;gap:4px;margin:0 0 3px;border-radius:10px}
.abv-p-tut{flex:none;align-self:stretch;display:grid;place-items:center;width:16px;margin-right:-4px;color:var(--ikincil,#5b6472);opacity:.45;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;font-size:15px}
.abv-p li:hover>.abv-p-tut{opacity:.9}
@media (pointer:coarse){.abv-p-tut{width:24px;opacity:.7}}
.abv-p-surukle,.abv-p-surukle *{cursor:grabbing!important;-webkit-user-select:none;user-select:none}
.abv-p-tasinan{opacity:.4}
.abv-p-hedef{outline:2px dashed #1d5fd6;outline-offset:-2px;background:rgba(29,95,214,.1)!important}
.abv-p-cik{display:none;position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483001;width:min(340px,86vw);padding:12px 10px;border:2px dashed #1d5fd6;border-radius:12px;background:var(--zemin,#fff);color:var(--yazi,#16181d);font:600 13px system-ui,sans-serif;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.18)} /* sürüklerken ekranın altında belirir: liste kaymaz */
.abv-p-surukle .abv-p-cik{display:block}
.abv-p-hay{position:fixed;left:0;top:0;z-index:2147483000;max-width:280px;padding:6px 10px;border-radius:10px;background:#1d5fd6;color:#fff;font:600 13px system-ui,sans-serif;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.25);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.abv-p li:hover{background:rgba(29,95,214,.06)}
.abv-p-git{flex:1;min-width:0;display:flex;gap:8px;align-items:flex-start;margin:0;padding:7px 6px;border:0;border-radius:10px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.abv-p-git:focus-visible{outline:2px solid #1d5fd6}
.abv-p-git b{display:block;font-weight:500;line-height:1.38;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;word-break:break-word}
.abv-p-git small{display:block;margin-top:2px;font-size:13.5px;color:var(--ikincil,#5b6472)}
.abv-p-git .abv-cz{flex:none;width:6px;align-self:stretch;min-height:22px;border-radius:3px;background:var(--r)}
.abv-p li>button:not(.abv-p-git){flex:none;width:32px;height:32px;margin-top:4px;padding:0;border:0;border-radius:8px;background:none;color:var(--ikincil,#5b6472);cursor:pointer;display:grid;place-items:center}
.abv-p li>button:not(.abv-p-git):hover{background:rgba(15,23,42,.08);color:var(--yazi,#16181d)}
.abv-p .abv-rn i{display:block;width:15px;height:15px;border-radius:50%;background:var(--r);box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}
.abv-p-bos{margin:18px 4px;color:var(--ikincil,#5b6472);line-height:1.5}
.abv-p-bos b{color:var(--yazi,#16181d)}
@media (pointer:coarse){.abv-p li>button:not(.abv-p-git){width:42px;height:42px}.abv-p-git{padding:9px 6px}}
.abv-p-sek{flex-wrap:wrap}
.abv-p-es{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:8px 0 0;padding:8px 2px 0;border-top:1px solid var(--cizgi,#d3dbe6);font-size:13px;color:var(--ikincil,#5b6472)}
.abv-p-es[hidden]{display:none}
.abv-p-es button{margin:0;padding:4px 10px;min-height:32px;border:1px solid var(--cizgi,#d3dbe6);border-radius:999px;background:transparent;color:inherit;font:inherit;cursor:pointer}
.abv-p-gor{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 8px;font-size:13px;color:var(--ikincil,#5b6472)}
.abv-p-gor>span{font-weight:700}
.abv-p-gor button{margin:0;padding:4px 10px;border:1px solid var(--cizgi,#d3dbe6);border-radius:999px;background:transparent;color:inherit;font:inherit;cursor:pointer}
.abv-p-gor button[aria-pressed=true]{border-color:#1d5fd6;background:rgba(29,95,214,.1);color:var(--yazi,#16181d)}
.abv-p-gor label{display:inline-flex;align-items:center;gap:5px;cursor:pointer}
.abv-p-foto{display:block;max-width:100%;max-height:120px;margin:4px 0 2px;border-radius:7px;object-fit:contain;background:#0000000d}
.abv-p li>.abv-p-km{flex:0 0 100%;display:flex;flex-wrap:wrap;gap:5px;margin:2px 0 8px 22px;padding:8px;border-radius:10px;background:rgba(15,23,42,.05)}
.abv-p-km button{margin:0;padding:4px 10px;border:1px solid var(--cizgi,#d3dbe6);border-radius:999px;background:var(--zemin,#fff);color:inherit;font:13px/1.3 system-ui,sans-serif;cursor:pointer}
.abv-p-km button[aria-pressed=true]{border-color:#1d5fd6;color:#1d5fd6;font-weight:700}
.abv-p-kmy{display:inline-flex;gap:4px;flex:1 1 200px}
.abv-p-kmy input{flex:1;min-width:0;height:30px;padding:0 8px;border:1px solid var(--cizgi,#d3dbe6);border-radius:8px;background:transparent;color:inherit;font:inherit}
.abv-p li:has(>.abv-p-km){flex-wrap:wrap}.abv-p li:has(>.abv-p-km)>.abv-p-git{flex:1 1 0}
.abv-p li>button.abv-p-yazili,.abv-p-yazili{width:auto!important;padding:0 10px!important;font:600 13px system-ui,sans-serif}
.abv-p-yazili{height:32px;margin:4px 0 0;border:1px solid var(--cizgi,#d3dbe6);border-radius:8px;background:none;color:inherit;cursor:pointer}
.abv-p-tehlike{border-color:#dc2626!important;color:#dc2626!important}
.abv-p-not{margin:0 2px 8px;font-size:13px;color:var(--ikincil,#5b6472)}
.abv-p-dugler{margin:10px 0 4px}
.abv-p-copa{cursor:default}
html.abv-gz-c .abi-sayfa,html.abv-gz-c .abi-kat,html.abv-gz-c .t9kalem-sayfa{visibility:hidden!important}
html.abv-gz-v .abv-kutu,html.abv-gz-v .abv-rz{display:none!important}
html.abv-gz-v .abv-ic{box-shadow:none!important;background-color:transparent!important;outline:none!important}
html.abv-gz-n .abv-pin{display:none!important}
.abv-gcip{position:fixed;left:calc(12px + env(safe-area-inset-left,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147481990;margin:0;padding:7px 13px;border:1px solid rgba(15,23,42,.16);border-radius:999px;background:rgba(255,255,255,.95);color:#16181d;font:600 13px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.14);cursor:pointer}
.abv-gcip[hidden]{display:none}
@media print{.abv-gcip{display:none!important}}
:root[data-theme=dark] .abv-kart,:root.dark .abv-kart,:root[data-tema=koyu] .abv-kart{background:rgba(30,36,48,.96);color:#e8edf4}
:root[data-theme=dark] .abv-kutu,:root.dark .abv-kutu,:root[data-tema=koyu] .abv-kutu{mix-blend-mode:screen}
html.abv-az .abv-kart,html.abv-az .abv-et{transition:none}
html.abv-az .abv-parla{animation:none;outline:3px solid rgba(255,128,0,.9)}
html.abv-az .abv-halka.abv-dol{animation:none;opacity:1;transform:none}
@media print{.abv-kutu,.abv-kart,.abv-ip,.abv-yuzey,.abv-halka,.abv-et,.abv-pin,.abv-not{display:none!important}}`;
  let stilVar = false;
  function stil() { if (stilVar) return; stilVar = true; const s = d.createElement('style'); s.id = 'abv-stil'; s.textContent = CSS_ + (NOT ? NOT.css : ''); (d.head || H).appendChild(s); }
  const azYaz = () => H.classList.toggle('abv-az', azHareket());

  // ---------- ipucu ----------
  let ipEl = null, ipZ = 0;
  function ipucu(metin, dugAd, dugIs) {
    const K = ANA && window.AbKalem;
    if (K && K.ipucu && !dugAd) { try { K.ipucu(metin); return; } catch (e) { /* kendi */ } }
    stil();
    if (!ipEl) { ipEl = d.createElement('div'); ipEl.className = 'abv-ip abv-ui'; ipEl.setAttribute('role', 'status'); d.body.appendChild(ipEl); }
    ipEl.textContent = metin; ipEl.hidden = false;
    if (dugAd) for (const [a, f] of Array.isArray(dugAd) ? dugAd : [[dugAd, dugIs]]) { const b = d.createElement('button'); b.type = 'button'; b.textContent = a; b.addEventListener('click', () => { ipEl.hidden = true; f(); }); ipEl.appendChild(b); }
    clearTimeout(ipZ); ipZ = setTimeout(() => { if (ipEl) ipEl.hidden = true; }, dugAd ? 6500 : 2800);
  }

  // ---------- K5 / K6 (kement işi): boş yere dokunuş vurgu üretmez · şeride / araç düğmesine basıştan sonraki 600 ms vurgu yok ----------
  // sonBas: sayfaya değen son basış (belge koordinatı; x2, y2, tu: bırakış) · arayuzT: kendi arayüzümüze (şerit, araç düğmesi, çark, kart) son basış / bırakış anı
  let sonBas = { x: -1e9, y: -1e9, x2: -1e9, y2: -1e9, t: -1e9, tu: -2e9 }, arayuzT = -1e9;
  const arayuzMu = (t) => !!(t instanceof Element && (t.closest(UI) || t.closest(CARK)) && !t.closest(ORTU) && !t.closest('.abkm-yuzey'));
  addEventListener('pointerdown', (e) => { const n = performance.now(); if (arayuzMu(e.target)) arayuzT = n; else sonBas = { x: e.clientX + scrollX, y: e.clientY + scrollY, x2: e.clientX + scrollX, y2: e.clientY + scrollY, t: n, tu: -2e9 }; }, { capture: true, passive: true });
  addEventListener('pointerup', (e) => { const n = performance.now(); if (arayuzMu(e.target)) arayuzT = n; else { sonBas.x2 = e.clientX + scrollX; sonBas.y2 = e.clientY + scrollY; sonBas.tu = n; } }, { capture: true, passive: true });
  const arayuzYakin = () => performance.now() - arayuzT < 600 || (sonBas.t >= arayuzT && sonBas.t - arayuzT < 600);
  function tamIsabet(x, y, pay) { // noktada gerçekten yazı / formül / şeklin KENDİSİ var mı (kap boşluğu, satır sonu, sayfa kenarı sayılmaz)
    const el = altindaki(x, y); if (!el) return false;
    if (formulKok(el)) return true;
    if (el.closest(SEKIL)) return !!sekilKok(el);
    const c = caret(x, y); if (!c || c[0].nodeType !== 3) return false;
    const r = d.createRange(); try { r.setStart(c[0], c[1]); r.collapse(true); } catch (e) { return false; }
    sozcukSinir(r); if (r.collapsed) return false;
    let L = []; try { L = [...r.getClientRects()]; } catch (e) { L = []; }
    return L.some((q) => q.width > 0.5 && x >= q.left - pay && x <= q.right + pay && y >= q.top - pay / 2 && y <= q.bottom + pay / 2);
  }
  function kipUygun(r) { // «seçerek vurgula»: seçim gerçek bir sürüklemeden mi geldi, ya da son basışın dibinde mi
    if (arayuzYakin()) return false;
    const B = sonBas, n = performance.now();
    if (B.tu >= B.t && n - B.tu < 1500 && Math.hypot(B.x2 - B.x, B.y2 - B.y) > 8) return true; // sürükleyerek seçim: eskisi gibi
    let s = null; try { s = getSelection(); } catch (e) { s = null; }
    if (s) for (const u of [s.anchorNode, s.focusNode]) if (u === d.body || u === H || u === d) return false; // ucu gövdenin kendisi: boş yer / tümünü seç
    let L = []; try { L = [...r.getClientRects()]; } catch (e) { L = []; }
    const x = B.x - scrollX, y = B.y - scrollY;
    return L.some((q) => q.width > 0.5 && x >= q.left - 16 && x <= q.right + 16 && y >= q.top - 16 && y <= q.bottom + 16);
  }
  function kipCiz(P, tur) { // şerit «Vurgula» kipi: çizgi ya da dokunuş; dokunuş yalnız yazının / formülün / şeklin kendisinde iş görür (en yakın sözcüğe atlamaz)
    if (arayuzYakin()) return null;
    if (P.length < 4) P = [P[0], P[1], P[0] + 0.1, P[1] + 0.1];
    if (yolUzun(P) < 10 && !tamIsabet(P[0], P[1], tur === 'touch' ? 10 : 5)) return null;
    return olustur(P);
  }

  // ---------- vurgu oluştur / değiştir / sil ----------
  function olustur(P) {
    let o = null; try { o = oturt(P); } catch (e) { o = null; }
    if (!o) { ipucu('Burada vurgulanacak metin, formül ya da şekil bulunamadı.'); return null; }
    return ogeSakla(o, P[P.length - 2], P[P.length - 1]);
  }
  let SONV = null;
  function ogeSakla(o, x, y, kartsiz) {
    const el = o._el; delete o._el;
    o.id = yeniKimlik(); o.c = renk; SONV = o.id;
    baglamEkle(o, el);
    DEPO.o.push(o); sakla(); bagla(true);
    const c = CANLI.get(o.id);
    if (c && !gecerli(c)) ipucu('Vurgu saklandı; bu görünümde yeniden bulunamadı.');
    if (!kartsiz) kartAc(o.id, x, y, true);
    return o;
  }
  function secimden(r0, kartsiz) { // seçili metni (ya da verilen aralığı) sözcük sınırına oturtup vurgula
    let r = null;
    try { if (r0 && r0.cloneRange) r = r0.cloneRange(); else { const s = getSelection(); if (s && s.rangeCount && !s.isCollapsed) r = s.getRangeAt(0).cloneRange(); } } catch (e) { r = null; }
    if (!r || r.collapsed) { ipucu('Önce vurgulanacak metni seç.'); return null; }
    let L = null; try { L = r.getClientRects(); } catch (e) { L = null; }
    const q = L && L.length ? L[L.length - 1] : null;
    let o = null; try { o = araliktanOge(r); } catch (e) { o = null; }
    if (!o) { ipucu('Burada vurgulanacak metin bulunamadı.'); return null; }
    try { const s = getSelection(); if (s) s.removeAllRanges(); } catch (e) { /* yok */ }
    return ogeSakla(o, q ? q.right - 4 : innerWidth / 2, q ? q.top : innerHeight / 2, kartsiz);
  }
  // kategori listesi (Notlarım'da üst başlık): ab:vg-kat = ["Ezber", …]
  // NOT5 (N1): React Notlarım aynı anahtarı {k:[{id, ad, ust}], e:{öğe: kategori}} biçiminde yazar → o biçim bozulmaz, kategori eklenir
  function katEkle(ad) {
    let L = null; try { L = JSON.parse(oku('ab:vg-kat') || '[]'); } catch (e) { L = []; }
    if (L && !Array.isArray(L) && Array.isArray(L.k)) {
      if (!L.k.some((k) => k && k.ad === ad)) { L.k.push({ id: 'kat:' + ad, ad }); yaz('ab:vg-kat', JSON.stringify(L)); }
      return;
    }
    if (!Array.isArray(L)) L = [];
    if (!L.includes(ad)) { L.push(ad); yaz('ab:vg-kat', JSON.stringify(L)); }
  }
  function katlar() {
    let L = null; try { L = JSON.parse(oku('ab:vg-kat') || '[]'); } catch (e) { L = []; }
    if (Array.isArray(L)) return L.filter((x) => typeof x === 'string');
    return L && Array.isArray(L.k) ? L.k.map((k) => k && k.ad).filter(Boolean) : [];
  }
  function ezber(el, metin) { // bloğu «Ezber» kategorisine not olarak ekle (yerine bağlı; Notlarım → Ezber)
    if (!el || el.nodeType !== 1 || !el.isConnected) { ipucu('Ezber listesine eklenecek blok bulunamadı.'); return null; }
    const m = tek(metin || el.innerText || el.textContent).slice(0, 800);
    if (!m) { ipucu('Bu blokta ezberlenecek yazı yok.'); return null; }
    const var0 = DEPO.o.find((x) => x.t === 'n' && x.kat === 'Ezber' && x.m === m && x.s === sayfaAl(el));
    if (var0) { ipucu('Bu blok zaten ezber listende.', 'Notlarım', () => panelAc('n')); return var0; }
    const R = el.getBoundingClientRect(), x = R.left + 6, y = R.top + 6;
    const kok = kimlikliAta(el), A = kok === d.body ? alanAl(sayfaAl(el)) : kok, AR = A.getBoundingClientRect();
    const o = { t: 'n', id: yeniKimlik(), c: 0, m, kat: 'Ezber', k: 'x', kn: 'x', a: kokId(kok), r: [k3((x - AR.left) / Math.max(1, AR.width)), k3((y - AR.top) / Math.max(1, AR.height))], y: tek(el.textContent).slice(0, 120) };
    baglamEkle(o, el);
    DEPO.o.push(o); katEkle('Ezber'); stil(); azYaz(); sakla(); bagla(true);
    ipucu('Ezber listene eklendi.', 'Notlarım', () => panelAc('n'));
    return o;
  }
  // 7 Ara: alt grup — vurgu, aynı sayfada hemen ÜSTÜNDE duran vurgunun altına bağlanır (o.ust); yeniden basınca çözülür.
  // Notlarım'da üst vurgunun satırında «N alt işaret» açılır-kapanır (varsayılan kapalı).
  function basNokta(c) { if (c.r) return [c.r.startContainer, c.r.startOffset]; if (c.el && c.el.parentNode) return [c.el.parentNode, [...c.el.parentNode.childNodes].indexOf(c.el)]; return null; }
  function soyMu(aday, id) { for (let o = bul(aday), i = 0; o && i < 50; o = o.ust ? bul(o.ust) : null, i++) if (o.id === id) return true; return false; }
  function ustBagla(id) {
    const o = bul(id), c = CANLI.get(id); if (!o) return;
    if (o.ust) { o.ust = ''; sakla(); ipucu('Alt grup çözüldü.'); return; } // '' (silme değil): eşitlemede eski değer geri gelmesin
    const ben = c && basNokta(c); if (!ben) { ipucu('Bu vurgu sayfada bulunamadı.'); return; }
    let en = null, enN = null;
    for (const x of CANLI.values()) {
      if (x.o.id === id || x.o.s !== o.s || x.o.t === 'n' || soyMu(x.o.id, id)) continue;
      const n = basNokta(x); if (!n) continue;
      const r = d.createRange(); let once = false;
      try { r.setStart(n[0], n[1]); once = r.comparePoint(ben[0], ben[1]) > 0; } catch (e) { once = false; }
      if (!once) continue;
      if (!en) { en = x; enN = n; continue; }
      try { const r2 = d.createRange(); r2.setStart(enN[0], enN[1]); if (r2.comparePoint(n[0], n[1]) > 0) { en = x; enN = n; } } catch (e) { /* yok */ }
    }
    if (!en) { ipucu('Üstünde bağlanacak bir vurgu yok: önce üstteki kısmı vurgula.'); return; }
    o.ust = en.o.id; sakla(); ipucu('Üstteki vurgunun alt grubu oldu; Notlarım içinde onun altında kapalı durur.');
  }
  function yildizVer(id, n) { const o = bul(id); if (!o) return; n = Math.max(0, Math.min(3, n)); if (n) o.y = n; else delete o.y; sakla(); kutular(); }
  function etkVer(id, k) {
    const o = bul(id); if (!o || !ETK_M.has(k)) return;
    const e = new Set(etkL(o)); if (e.has(k)) e.delete(k); else e.add(k);
    const yeni = ETK.map((x) => x[0]).filter((x) => e.has(x)).concat(Array.isArray(o.e) ? o.e.filter((x) => typeof x === 'string' && !ETK_M.has(x)) : []); if (yeni.length) o.e = yeni; else delete o.e; // sözlük işaretleri (isaretVer) yerinde kalır
    sakla(); kutular();
  }
  function renkVer(id, i) { const o = bul(id); if (!o) return; o.c = sinir(i, 0, RENK.length - 1); renk = o.c; yaz('ab:vgrenk', String(renk)); kipRenk(); renkDuyur(); sakla(); bagla(false); boya(); kutular(); }
  // son renk başka yüzlere de duyurulur (uygulama şeridindeki renk noktası, Ayarlar); dinleyiciler depoya yazmaz, yalnız yeniden boyar
  function renkDuyur() { try { d.dispatchEvent(new CustomEvent('abayar', { detail: { k: 'vgrenk', v: renk } })); } catch (e) { /* yok */ } }
  let SON_SIL = null;
  function sil(id, sessiz) { // 16 Ara: silinen ÇÖP KUTUSUNA gider (30 gün geri getirilir); notun fotoğrafı ancak çöpten kalıcı silinince gider
    const i = DEPO.o.findIndex((x) => x.id === id); if (i < 0) return;
    const [o] = DEPO.o.splice(i, 1); izYaz(id, true);
    const B = o.t === 'n' ? [] : DEPO.o.filter((n) => n.t === 'n' && n.v === id).map((n) => { const j = DEPO.o.indexOf(n); DEPO.o.splice(j, 1); izYaz(n.id, true); const c2 = CANLI.get(n.id); if (c2) { birak(c2); CANLI.delete(n.id); } return { o: n, i: j, cop: copa({ tur: 'vg', o: n, ad: copAdVg(n) }) }; }); // N1-4: bağlı not vurguyla birlikte
    SON_SIL = { o, i, cop: copa({ tur: 'vg', o, ad: copAdVg(o) }), B };
    const c = CANLI.get(id); if (c) { birak(c); CANLI.delete(id); }
    sakla(); boya(); kutular(); kartKapat();
    if (!sessiz) ipucu(o.t === 'n' ? 'Not çöp kutusuna taşındı.' : B.length ? 'Vurgu ve notu çöp kutusuna taşındı.' : 'Vurgu çöp kutusuna taşındı.', 'Geri al', () => { if (!SON_SIL) return; const S = SON_SIL; SON_SIL = null; copCikar(S.cop); if (!bul(S.o.id)) { DEPO.o.splice(Math.min(S.i, DEPO.o.length), 0, S.o); izYaz(S.o.id, false); } (S.B || []).forEach((x) => { copCikar(x.cop); if (!bul(x.o.id)) { DEPO.o.splice(Math.min(x.i, DEPO.o.length), 0, x.o); izYaz(x.o.id, false); } }); sakla(); bagla(true); });
  }
  // ---------- çarkın seçim aracı (cark-secim.js): isabet · dikdörtgen · işaretle (sil) / geri al · kategori ----------
  function isaretKutular(c) { // işaretin ekrandaki dikdörtgenleri: yazı satır satır · formül / şekil vurgulanan bölge · not iğnesi
    if (!gecerli(c)) return [];
    let L = [];
    try {
      if (c.o.t === 'n') L = c.pin && c.pin.isConnected && !c.pin.hidden ? [c.pin.getBoundingClientRect()] : [];
      else if (c.r) L = [...c.r.getClientRects()];
      else { const k = hedefKutu(c); if (k) L = [{ left: k.l, top: k.t, right: k.l + k.w, bottom: k.t + k.h, width: k.w, height: k.h }]; }
    } catch (e) { L = []; }
    return L.filter((q) => q.width > 0.5 && q.height > 0.5);
  }
  const birlesik = (L) => { let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity; for (const q of L) { l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom); } return { left: l, top: t, right: r, bottom: b }; };
  function isabet(x, y, pay) { // → [{ id, t, kutu }] · K7: pay verilmezse 6 px (dokunmada 10); tam isabet önce, sonra en küçük kutu (iç içe işaretlerde içteki), eşitse en yeni
    const out = [], p0 = pay >= 0 ? +pay : sonTur === 'mouse' ? 6 : 10;
    for (const c of CANLI.values()) {
      const L = isaretKutular(c), p = c.o.t === 'n' ? Math.max(8, p0) : p0; let u = Infinity;
      for (const q of L) u = Math.min(u, Math.max(q.left - x, x - q.right, q.top - y, y - q.bottom, 0));
      if (u <= p) { const k = birlesik(L); out.push({ id: c.o.id, t: c.o.t, kutu: k, _u: u, _a: (k.right - k.left) * (k.bottom - k.top), _z: +c.o.z || 0 }); }
    }
    out.sort((a, b) => (a._u > 0) - (b._u > 0) || a._a - b._a || a._u - b._u || b._z - a._z); // eşitlikte en yeni
    return out.map((q) => ({ id: q.id, t: q.t, kutu: q.kutu }));
  }
  function kutuIcinde(r) {
    const out = []; if (!r) return out;
    for (const c of CANLI.values()) {
      const L = isaretKutular(c);
      if (L.some((q) => !(q.right < r.left || q.left > r.right || q.bottom < r.top || q.top > r.bottom))) out.push({ id: c.o.id, t: c.o.t, kutu: birlesik(L) });
    }
    return out;
  }
  const ISARET = new Map(); // kimlik → { o, i }: geri almak için, yalnız bu açılışta
  function isaretle(id) { // ipucu göstermeden sil; isaretKaldir(id) geri getirir (çoklu seçimde çark kendi «Geri al» şeridini gösterir)
    const i = DEPO.o.findIndex((x) => x && x.id === id); if (i < 0) return false;
    const eski = ISARET.get(id); if (eski) clearTimeout(eski.z);
    const [o] = DEPO.o.splice(i, 1); izYaz(id, true);
    const s = { o, i, z: 0, cop: copa({ tur: 'vg', o, ad: copAdVg(o) }) }; ISARET.set(id, s); // 16 Ara: çöp kutusuna (fotoğraf orada kalır)
    const c = CANLI.get(id); if (c) { birak(c); CANLI.delete(id); }
    sakla(); boya(); kutular(); kartKapat();
    s.z = setTimeout(() => { if (ISARET.get(id) === s) ISARET.delete(id); }, 9000); // hızlı geri alma süresi; sonra çöp kutusundan geri gelir
    return true;
  }
  function isaretKaldir(id) {
    const s = ISARET.get(id); if (!s) return false; ISARET.delete(id); clearTimeout(s.z);
    copCikar(s.cop);
    if (bul(id)) return false;
    DEPO.o.splice(Math.min(s.i, DEPO.o.length), 0, s.o); izYaz(id, false);
    sakla(); bagla(true); return true;
  }
  // ortak işaret sözlüğü köprüsü (AbIsaret, ortak/isaret.js): öğenin `e` dizisine işaret kimliği. Saklama biçimi aynı (e = ['soru', 'tuzak', …]);
  // kartın kendi etiketleri (formül, tanım…) yerinde kalır, renk (c) değişmez. isaretVer(id | id[], isaretId) ekler (durum grubundaysa öbür durum
  // işareti çıkar) · isaretVer(id | id[], null) sözlük işaretlerini kaldırır (üçüncü değer verilirse yalnız o kimliği) → { geri() }
  const ISR = ['goz', 'bakti', 'anladi', 'soru', 'tekrar', 'onemli', 'tuzak', 'fikir'];
  const isrTanim = (k) => { try { const A = window.AbIsaret; return A && typeof A.al === 'function' ? A.al(k) : null; } catch (e) { return null; } };
  const isrMi = (k) => ISR.includes(k) || /^k_/.test(k) || !!isrTanim(k);
  const isrDurum = (k) => { const t = isrTanim(k); return t ? t.grup === 'durum' : ISR.indexOf(k) >= 0 && ISR.indexOf(k) < 3; };
  function isaretVer(ids, isaretId, yalniz) {
    const L = (Array.isArray(ids) ? ids : [ids]).map(bul).filter(Boolean), eski = L.map((o) => [o.id, Array.isArray(o.e) ? o.e.slice() : o.e]);
    const k = isaretId == null || isaretId === '' ? null : String(isaretId).slice(0, 40);
    let degisti = false;
    for (const o of L) {
      const e0 = Array.isArray(o.e) ? o.e.filter((x) => typeof x === 'string') : typeof o.e === 'string' && o.e ? [o.e] : [];
      let e1 = k ? e0.filter((x) => x !== k && !(isrDurum(k) && isrDurum(x))).concat(k) : e0.filter((x) => (yalniz ? x !== yalniz : !isrMi(x)));
      e1 = ETK.map((x) => x[0]).filter((x) => e1.includes(x)).concat(e1.filter((x) => !ETK_M.has(x))); // sıra: kart etiketleri (ETK sırası), sonra öbürleri
      if (JSON.stringify(e1) === JSON.stringify(o.e === undefined ? [] : o.e)) continue;
      if (e1.length) o.e = e1; else delete o.e; degisti = true;
    }
    if (degisti) { sakla(); kutular(); }
    return { geri() { let g = false; for (const [id, e] of eski) { const o = bul(id); if (!o) continue; if (e === undefined) delete o.e; else o.e = Array.isArray(e) ? e.slice() : e; g = true; } if (g) { sakla(); kutular(); } return g; } };
  }
  function katVer(id, ad) { // işaretin Notlarım kategorisi; uygulamanın açık eşlemesi (ab:vg-kat → e) başka kategori gösteriyorsa o da güncellenir
    const o = bul(id); ad = tek(ad).slice(0, 60); if (!o || !ad) return false;
    o.kat = ad; katEkle(ad);
    try {
      const L = JSON.parse(oku('ab:vg-kat') || 'null');
      if (L && !Array.isArray(L) && Array.isArray(L.k) && L.e && typeof L.e === 'object' && L.e[id]) { const k = L.k.find((q) => q && q.ad === ad); if (k && L.e[id] !== k.id) { L.e[id] = k.id; yaz('ab:vg-kat', JSON.stringify(L)); } }
    } catch (e) { /* biçim farklı */ }
    sakla(); return true;
  }

  // ---------- vurgu kartı: renk · not · sil · İşaretlerim ----------
  let kart = null, kartId = null, kartZ = 0;
  function kartAc(id, x, y, yeni) {
    const o = bul(id); if (!o) return;
    stil(); azYaz();
    if (!kart) {
      kart = d.createElement('div'); kart.className = 'abv-kart abv-ui'; kart.setAttribute('role', 'toolbar'); kart.setAttribute('aria-label', 'Vurgu seçenekleri'); kart.hidden = true;
      // yıldız: yukarı sürükle → önem artar (en çok 3), aşağı sürükle → azalır (0)
      kart.addEventListener('pointerdown', (e) => {
        const b = e.target.closest('button[data-a="yz"]'); if (!b || !kartId) return;
        const id = kartId, y0 = e.clientY, n0 = yildiz(bul(id)); let son = n0; yzSur = false;
        const tasi = (q) => { const n = Math.max(0, Math.min(3, n0 + Math.round((y0 - q.clientY) / 14))); if (Math.abs(q.clientY - y0) > 6) yzSur = true; if (n !== son) { son = n; yildizVer(id, n); const u = kart.querySelector('button[data-a="yz"] sup'); if (u) u.textContent = n ? String(n) : ''; const bb = kart.querySelector('button[data-a="yz"]'); if (bb) bb.setAttribute('aria-pressed', String(n > 0)); clearTimeout(kartZ); } };
        const bit = () => { removeEventListener('pointermove', tasi, true); removeEventListener('pointerup', bit, true); removeEventListener('pointercancel', bit, true); if (yzSur) setTimeout(() => { yzSur = false; }, 250); };
        addEventListener('pointermove', tasi, true); addEventListener('pointerup', bit, true); addEventListener('pointercancel', bit, true);
      });
      kart.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b || !kartId) return;
        const a = b.dataset.a;
        if (a === 'r') { renkVer(kartId, +b.dataset.i); kartYaz(); return; }
        if (a === 'e') { etkVer(kartId, b.dataset.k); kartYaz(); clearTimeout(kartZ); return; }
        if (a === 'ust') { ustBagla(kartId); kartYaz(); clearTimeout(kartZ); return; }
        if (a === 'yz') { if (yzSur) { yzSur = false; return; } yildizVer(kartId, (yildiz(bul(kartId)) + 1) % 4); kartYaz(); clearTimeout(kartZ); return; }
        if (a === 'sil') { sil(kartId); return; }
        if (a === 'not') { const c = CANLI.get(kartId), q = kart.getBoundingClientRect(); kartKapat(); if (NOT) NOT.vurgudan(c, q.left, q.bottom); return; }
        if (a === 'liste') { kartKapat(); panelAc(o.t === 'n' ? 'n' : 'v'); }
      });
      kart.addEventListener('pointerenter', () => clearTimeout(kartZ));
      d.addEventListener('pointerdown', (e) => { if (kart && !kart.hidden && !kart.contains(e.target)) kartKapat(); }, true);
      addEventListener('keydown', (e) => { if (e.key === 'Escape' && kart && !kart.hidden) { kartKapat(); e.stopPropagation(); } }, true);
      addEventListener('scroll', (e) => { if (kart && !kart.hidden && !kart.contains(e.target) && performance.now() - kartT > 400) kartKapat(); }, { capture: true, passive: true }); // K7: açılışın hemen ardındaki kıpırtı kartı kapatmaz
      d.body.appendChild(kart);
    }
    kartId = id; kartYaz();
    kart.hidden = false;
    const w = kart.offsetWidth, h = kart.offsetHeight, W = H.clientWidth || innerWidth;
    let yy = y - h - 14; if (yy < 8) yy = y + 18; yy = sinir(yy, 8, innerHeight - h - 8);
    kart.style.transform = `translate(${Math.round(sinir(x - w / 2, 8, W - w - 8))}px,${Math.round(yy)}px)`;
    kartT = performance.now();
    clearTimeout(kartZ); if (yeni) kartZ = setTimeout(kartKapat, sonTur === 'mouse' ? 5200 : 12000); // K7: dokunmada / kalemde üstüne gelip durduracak imleç yok → erken kapanmasın
  }
  let yzSur = false, kartT = -1e9;
  function kartYaz() {
    const o = bul(kartId); if (!o || !kart) return;
    kart.innerHTML = RENK.map((r, i) => `<button type="button" class="abv-r" data-a="r" data-i="${i}" role="radio" aria-checked="${(o.c || 0) === i}" aria-label="${r[1]}" title="${r[1]}"><i style="--r:${r[0]}"></i></button>`).join('')
      + '<span class="abv-ay" aria-hidden="true"></span>'
      + ETK.map(([k, sm, ad]) => `<button type="button" class="abv-e" data-a="e" data-k="${k}" aria-pressed="${etkL(o).includes(k)}" title="${ad}" aria-label="${ad}"><b>${sm}</b><i class="abv-ek">${ETK_KISA[k] || ''}</i></button>`).join('')
      + `<button type="button" class="abv-e" data-a="ust" aria-pressed="${!!o.ust}" title="${o.ust ? 'Alt grubu çöz' : 'Alt grup yap: üstündeki vurgunun altına bağla'}" aria-label="${o.ust ? 'Alt grubu çöz' : 'Alt grup yap'}"><b>⤷</b></button>`
      + `<button type="button" class="abv-e abv-yz" data-a="yz" aria-pressed="${yildiz(o) > 0}" title="Önem: yukarı sürükle artır, aşağı sürükle azalt (tık: sıradaki)" aria-label="Önem: ${yildiz(o)} yıldız"><b>★</b><sup>${yildiz(o) || ''}</sup></button>`
      + '<span class="abv-ay" aria-hidden="true"></span>'
      + (NOT_ACIK ? (DEPO.o.some((n) => n.t === 'n' && n.v === o.id) ? `<button type="button" data-a="not" title="Bu vurgunun notunu aç">${IK.not}<span>Notu aç</span></button>` : `<button type="button" data-a="not" title="Bu vurguya not ekle">${IK.not}<span>Not</span></button>`) : '')
      + `<button type="button" data-a="sil" title="Vurguyu sil">${IK.sil}<span>Sil</span></button>`
      + `<button type="button" data-a="liste" title="İşaretlerim: bütün vurgular ve notlar">${IK.liste}<span>İşaretlerim</span></button>`;
  }
  function kartKapat() { clearTimeout(kartZ); if (kart) kart.hidden = true; kartId = null; }
  // metin vurgusuna tık / dokunuş → kart
  d.addEventListener('click', (e) => {
    if (e.button !== 0 || !CANLI.size || e.defaultPrevented) return;
    const t = e.target; if (!(t instanceof Element) || t.closest(UI) || t.closest('a[href], button, input, textarea, select, label, summary, [role=button], [role=tab], [role=slider]')) return;
    const s = window.getSelection && getSelection(); if (s && !s.isCollapsed && tek(s.toString())) return;
    // K7: isabet() yolu — pay 6 px (dokunmada 10), yalnız yazı değil formül / şekil / not da; iç içe ise en küçük kutu. Gizlenen katmandaki işaret seçilmez.
    const dok = (e.pointerType || sonTur) !== 'mouse', gv = H.classList.contains(GZ.v), gn = H.classList.contains(GZ.n);
    const q = isabet(e.clientX, e.clientY, dok ? 10 : 6).find((x) => (x.t === 'n' ? !gn : !gv) && (x.t === 'm' || x.t === 'n' || !t.closest(SOL_ENGEL))); // tuval, video: kendi etkileşimi kalır (tutamak açar)
    if (!q) return;
    e.preventDefault(); // bu tık vurguyu seçti: aynı tıkla kısım hapı (kisim.js) açılıp kartın üstüne binmesin
    if (q.t === 'n') { notYukle((N) => N.ac(q.id)); return; }
    kartAc(q.id, e.clientX, Math.max(q.kutu.top, e.clientY - 12), false);
  });

  // ---------- sağ tık basılı tut → vurgulayıcı ----------
  // 8 Ara IST-011: SOL tık basılı tut da vurgulayıcı (varsayılan AÇIK; ab:vurgusol '0' = kapalı) — fare ve dokunmatik yüzey, tablette PC kipi dahil.
  // Kısa tık, çift tık, hemen sürükleyerek metin seçme eskisi gibi; ~0,4 sn kıpırdamadan basılı tutunca vurgulayıcıya döner.
  // Kendi işi olan yerde başlamaz: bağ, düğme, form, özet, tuval, svg şekil (formül hariç), video, iframe, sürüklenebilir öğe,
  // imleci el / taşı / artı / boyut olan öğe; basışı sayfanın kendisi yuttuysa (preventDefault: harita, benzetim, sıralama).
  const SOL_ENGEL = 'a[href], area[href], button, input, textarea, select, option, label, summary, video, audio, iframe, embed, object, canvas, [draggable="true"], [contenteditable], [role=button], [role=tab], [role=slider], [role=link], [role=menuitem], [role=option], [role=switch], [role=checkbox], [role=radio], [role=scrollbar], [role=separator], [role=gridcell]';
  const SOL_IMLEC = /^(auto|default|text|vertical-text|help)$/;
  function solUygun(t) {
    if (t.closest(SOL_ENGEL)) return false;
    const g = t.closest('svg'); if (g && !g.closest('mjx-container, .MathJax, .katex, .math')) return false;
    let c = ''; try { c = getComputedStyle(t).cursor || ''; } catch (e) { c = ''; }
    return !c || SOL_IMLEC.test(c);
  }
  let solYut = 0;
  const secimYok = () => { try { const s = getSelection(); if (s && !s.isCollapsed) s.removeAllRanges(); } catch (e) { /* yok */ } };
  let TUT = null, yutMenu = 0, yz = null, yzYol = null, halka = null, et = null;
  function yuzeyAc() {
    stil(); azYaz();
    if (!yz) {
      yz = d.createElement('div'); yz.className = 'abv-yuzey abv-ui'; yz.setAttribute('aria-hidden', 'true');
      yz.innerHTML = '<svg><path/></svg>'; yzYol = yz.querySelector('path');
      yz.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    yzYol.setAttribute('stroke', RENK[renk][0]); yzYol.setAttribute('d', '');
    d.body.appendChild(yz); return yz;
  }
  function yuzeyKapat() { if (yz && yz.isConnected) yz.remove(); halkaKapat(); if (et) { clearTimeout(et._z); et.remove(); } }
  function halkaAc(x, y) { stil(); azYaz(); if (!halka) { halka = d.createElement('div'); halka.className = 'abv-halka abv-ui'; } halka.style.transform = `translate(${x}px,${y}px)`; halka.classList.remove('abv-dol'); d.body.appendChild(halka); void halka.offsetWidth; halka.classList.add('abv-dol'); }
  function halkaKapat() { if (halka && halka.isConnected) halka.remove(); }
  function etGoster(x, y) {
    if (!et) { et = d.createElement('div'); et.className = 'abv-et abv-ui'; et.setAttribute('aria-hidden', 'true'); }
    et.innerHTML = `<i style="--r:${RENK[renk][0]}"></i>Vurgula · bırakınca oturur`; et.style.opacity = '1';
    et.style.transform = `translate(${Math.round(sinir(x + 16, 4, innerWidth - 220))}px,${Math.round(sinir(y + 18, 4, innerHeight - 30))}px)`;
    d.body.appendChild(et); clearTimeout(et._z); et._z = setTimeout(() => { et.style.opacity = '0'; setTimeout(() => { if (et.style.opacity === '0') et.remove(); }, 260); }, 1100);
  }
  const yolD = (P) => { let s = `M${P[0]} ${P[1]}`; for (let i = 2; i < P.length; i += 2) s += `L${P[i]} ${P[i + 1]}`; return P.length < 4 ? s + 'h0.1' : s; };
  function tutBitir() { if (TUT) { clearTimeout(TUT.zm); clearTimeout(TUT.hz); } TUT = null; halkaKapat(); H.classList.remove('abv-solde'); }
  // 9 Ara IST-013: tablette KALEM UCU da sol tık sayılır — kıpırdamadan ~0,45 sn bastırınca vurgulayıcı; hemen sürükleyince eskisi gibi mürekkep.
  // Kalem doğrudan yazar (oto) dokunuşta çizgiye başlamış olur: basılı tut etkinleşince o çizgi iptal edilir (mürekkep kalmaz), vurgu başlar.
  // Kalem kipli açıksa (araç çubuğundan / N) kalem çizer, vurgu karışmaz. Yan tuş (sağ tık) ve silgi ucu sayılmaz.
  const KALEM_ORTU = '.abi-kapi, .abi-yuzey, .t9kalem-yas, .t9kalem-uc, .t9kalem-kapi, .abv-ui';
  const kalemKipli = () => {
    const c = H.classList;
    if (c.contains('abi-kalemde') || c.contains('kalem-acik') || c.contains('t9kalem-tahta')) return true;
    if (c.contains('t9kalem-acik') && !c.contains('t9kalem-oto')) return true;
    return !!d.querySelector('.abi-yuzey, .t9kalem-ortu');
  };
  function ucAlti(x, y) { // kalemin saydam kapısının altındaki gerçek öğe
    let L = []; try { L = d.elementsFromPoint(x, y); } catch (e) { L = []; }
    for (const n of L) { if (n === H || n === d.body) return n; if (n.closest && n.closest(KALEM_ORTU)) continue; return n; }
    return null;
  }
  function kalemCizgiBirak(id) { // kalemin bu dokunuşla başlattığı çizgiyi iz bırakmadan bitir (statik sayfa motoru ya da Akademi uygulaması)
    try { const K = window.AbKalem; if (K && K._birak) K._birak(id); } catch (e) { /* yok */ }
    try {
      const O = window.__t9kalemOto; const s = O && O.durum ? O.durum() : null;
      if (s && s.ciziyor) d.dispatchEvent(new PointerEvent('pointercancel', { pointerId: id, pointerType: 'pen', isPrimary: true, bubbles: true }));
    } catch (e) { /* yok */ }
  }
  addEventListener('pointerdown', (e) => {
    const sol = e.button === 0;
    const pen = e.pointerType === 'pen' && sol && !(e.buttons & 2) && !(e.buttons & 32);
    if ((e.pointerType !== 'mouse' && !pen) || (e.button !== 2 && !sol)) { if (TUT && !TUT.aktif) tutBitir(); return; }
    if (TUT) tutBitir();
    if (!acikMi(sol ? 'vurgusol' : 'vurgusag') || (pen ? kalemKipli() || !ucTutAcik() : kalemAcik())) return;
    if (sol && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) return; // Ctrl+tık, Shift ile seçim genişletme eskisi gibi
    let t = e.target;
    if (pen && t instanceof Element && t.closest(KALEM_ORTU)) t = ucAlti(e.clientX, e.clientY);
    if (!(t instanceof Element) || yaziAlani(t) || t.closest(UI) || t.closest(CARK)) return;
    if (sol && !solUygun(t)) return;
    if (pen && (H.classList.contains('abc-cizkip') || H.classList.contains('abc-seckip'))) return; // çarkın kırp-çiz / seçim kipi: kalem sürüklemesi kırpar ya da seçer, basılı tut vurgusu başlamaz
    { const C = window.AbCark; if (C && C.solHedef && C.solHedef(e, t, { sol, pen })) return; } // çark bu basışı aldı (boşta / işarette); yazı üstünde varsayılan ayarda vurgu aynen sürer
    TUT = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, aktif: false, P: [], sol, pen, m: sol ? 1 : 2, b: e.button };
    TUT.hz = setTimeout(() => { if (TUT && !TUT.aktif) halkaAc(TUT.x, TUT.y); }, sol ? 200 : 170);
    TUT.zm = setTimeout(sagEtkin, pen ? 450 : 400);
  }, true);
  // basışı sayfanın kendi işleyicisi yuttuysa (sürüklenen harita, benzetim, sıralama): sol basılı tut o hareketi bozmaz
  // (kalem ucunda basışı kalem motoru yutar — o sayılmaz; harita / benzetim gibi yerlere kalem dokunuşu zaten solUygun'dan geçmez)
  const solEngel = (e) => { const T = TUT; if (T && T.sol && !T.pen && !T.aktif && e.defaultPrevented && e.button === 0) tutBitir(); };
  addEventListener('pointerdown', solEngel); addEventListener('mousedown', solEngel);
  addEventListener('click', (e) => { if (solYut && performance.now() - solYut < 450) { e.preventDefault(); e.stopImmediatePropagation(); solYut = 0; } }, true);
  addEventListener('dragstart', (e) => { if (TUT && TUT.aktif) e.preventDefault(); }, true);
  addEventListener('selectstart', (e) => { if (TUT && TUT.aktif && TUT.sol) e.preventDefault(); }, true);
  function sagEtkin() {
    const T = TUT; if (!T || T.aktif) return;
    if (T.sol && (T.pen ? kalemKipli() : kalemAcik())) { tutBitir(); return; }
    if (T.pen) kalemCizgiBirak(T.id);
    T.aktif = true; halkaKapat();
    if (T.sol) { stil(); H.classList.add('abv-solde'); secimYok(); }
    yuzeyAc(); try { yz.setPointerCapture(T.id); } catch (x) { /* yok */ }
    T.P = [T.x, T.y]; yzYol.setAttribute('d', yolD(T.P));
    etGoster(T.x, T.y);
  }
  addEventListener('pointermove', (e) => {
    const T = TUT; if (!T || e.pointerId !== T.id) return;
    if (!T.aktif) { if (Math.hypot(e.clientX - T.x0, e.clientY - T.y0) > 8) tutBitir(); else { T.x = e.clientX; T.y = e.clientY; } return; }
    e.stopPropagation();
    if ((e.buttons & T.m) === 0) { sagSon(); return; }
    if (T.sol) secimYok();
    const L = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    for (const c of (L && L.length ? L : [e])) { const n = T.P.length; if (Math.abs(c.clientX - T.P[n - 2]) + Math.abs(c.clientY - T.P[n - 1]) < 1) continue; T.P.push(Math.round(c.clientX * 10) / 10, Math.round(c.clientY * 10) / 10); }
    if (!T.raf) T.raf = requestAnimationFrame(() => { T.raf = 0; if (TUT === T) yzYol.setAttribute('d', yolD(T.P)); });
  }, true);
  addEventListener('pointerup', (e) => {
    const T = TUT; if (!T || e.pointerId !== T.id) return;
    if (!T.aktif) { tutBitir(); return; }
    if (e.button === T.b || (e.buttons & T.m) === 0) { e.stopPropagation(); if (T.sol) e.preventDefault(); sagSon(); }
  }, true);
  // kalem ucunda: sayfayı çekme / uzun basış seçimi / bağlam menüsü vurguyu bölmesin (yapay pointercancel = kalem motoruna giden iptal, bize değil)
  addEventListener('touchmove', (e) => { if (TUT && TUT.pen && TUT.aktif && e.cancelable) e.preventDefault(); }, { capture: true, passive: false });
  addEventListener('selectstart', (e) => { if (TUT && TUT.pen) e.preventDefault(); }, true);
  addEventListener('pointercancel', (e) => { if (!e.isTrusted) return; if (TUT && e.pointerId === TUT.id) { const T = TUT, a = T.aktif; tutBitir(); yuzeyKapat(); if (a) { if (T.sol) solYut = performance.now(); else yutMenu = performance.now(); } } }, true);
  function sagSon() {
    const T = TUT; TUT = null; if (!T) return;
    clearTimeout(T.zm); clearTimeout(T.hz); yuzeyKapat(); H.classList.remove('abv-solde');
    if (T.sol) { solYut = performance.now(); secimYok(); } // bırakışın tıkı alttaki öğeye gitmez
    if (T.iptal) { if (!T.sol) yutMenu = performance.now(); return; }
    if (yolUzun(T.P) < 12) return; // sürüklemeden bırakıldı: sağda menü (Windows'ta bırakışta gelir) eskisi gibi, solda hiçbir şey
    if (!T.sol) yutMenu = performance.now();
    olustur(T.P);
  }
  addEventListener('contextmenu', (e) => {
    if (yutMenu && performance.now() - yutMenu < 1500) { e.preventDefault(); e.stopImmediatePropagation(); yutMenu = 0; return; }
    if (TUT && (TUT.aktif || TUT.pen)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (TUT && !TUT.aktif) tutBitir(); // menü basışta geliyor (macOS / Linux): basılı tut yok, menü çalışsın
  }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && TUT && TUT.aktif) { e.preventDefault(); e.stopImmediatePropagation(); TUT.iptal = true; yuzeyKapat(); } }, true);
  addEventListener('blur', () => { if (TUT) { const T = TUT, a = T.aktif; tutBitir(); yuzeyKapat(); if (a && !T.sol) yutMenu = performance.now(); } });

  // ---------- IST-012: dokunmatik / kalem ucuyla seçince şerit: Vurgula · Not · Ara ----------
  // Tablette basılı tutup seçilen metin (Android tutamaçlarıyla genişletilen dahil) tek dokunuşla vurgulanır, nota bağlanır ya da aranır.
  // Fareyle masada eskisi gibi (sağ / sol basılı tut, sağ tık menüsü, «Ara:» çipi). Kapat: ab:secimserit = '0'.
  let sonTur = 'mouse', SS = null, ssZ = 0;
  addEventListener('pointerdown', (e) => { if (!SS || !SS.contains(e.target)) sonTur = e.pointerType || 'mouse'; }, { capture: true, passive: true });
  const ssAcik = () => acikMi('secimserit') && (sonTur === 'touch' || sonTur === 'pen' || (dokunmatik() && sonTur !== 'mouse'));
  function ssGizle() { clearTimeout(ssZ); if (SS) SS.hidden = true; }
  function ssKur() {
    if (SS && SS.isConnected) return SS;
    stil();
    SS = d.createElement('div'); SS.className = 'abv-ss abv-ui'; SS.setAttribute('role', 'toolbar'); SS.setAttribute('aria-label', 'Seçili metin'); SS.hidden = true;
    SS.innerHTML = `<button type="button" data-s="vurgu" title="Seçili metni vurgula"><i></i><span>Vurgula</span></button><button type="button" data-s="not" title="Seçimin yanına not bırak">${IK.not}<span>Not</span></button><button type="button" data-s="ara" title="Sitede ara"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg><span>Ara</span></button>${window.__abCevir ? `<button type="button" data-s="cevir" title="Çevir: Türkçe ↔ İngilizce" aria-label="Çevir"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg></button>` : ''}`;
    const tut = (e) => e.preventDefault(); // dokunuş seçimi kaldırmasın
    SS.addEventListener('pointerdown', tut); SS.addEventListener('mousedown', tut); SS.addEventListener('touchstart', tut, { passive: false });
    // touchstart engellenince «click» doğmaz → iş pointerup'ta; klavye (Enter) için click yedek (çift işlem yok)
    let ssSon = 0;
    SS.addEventListener('pointerup', (e) => { const b = e.target.closest('button[data-s]'); if (!b) return; e.preventDefault(); ssSon = performance.now(); ssIsle(b); });
    SS.addEventListener('click', (e) => { const b = e.target.closest('button[data-s]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (performance.now() - ssSon < 700) return; ssIsle(b); });
    const ssIsle = (b) => {
      const k = b.dataset.s, sel = getSelection(); let r = null; try { r = sel && sel.rangeCount && !sel.isCollapsed ? sel.getRangeAt(0).cloneRange() : null; } catch (x) { r = null; }
      if ((!r || r.collapsed) && SS.r && SS.r.startContainer.isConnected) r = SS.r; // dokunuş seçimi kaldırdıysa şerit açılırken saklanan aralık
      SS.r = null; ssGizle(); if (!r || r.collapsed) return;
      if (k === 'vurgu') secimden(r);
      else if (k === 'not') { const L = r.getClientRects(), q = L.length ? L[L.length - 1] : r.getBoundingClientRect(); try { sel.removeAllRanges(); } catch (x) { /* yok */ } notYukle((N) => N.yeni(Math.max(4, q.right - 3), q.top + q.height / 2)); }
      else if (k === 'ara') { const t = tek(r.toString()).slice(0, 80); try { sel.removeAllRanges(); } catch (x) { /* yok */ } if (window.AraBalon) window.AraBalon.ac({ q: t, odak: false }); }
      else if (k === 'cevir') { const q = r.getBoundingClientRect(); try { sel.removeAllRanges(); } catch (x) { /* yok */ } window.__abCevir(r, q); }
    };
    d.body.appendChild(SS); return SS;
  }
  function ssBak(zorla) { // zorla: kalemle / kipte büyük seçim ya da 'serit' kararı (dokunma bayrağına bakılmaz)
    if (!zorla && (!ssAcik() || kalemAcik())) { ssGizle(); return; }
    let s = null; try { s = getSelection(); } catch (e) { s = null; }
    if (!s || s.isCollapsed || !s.rangeCount) { ssGizle(); return; }
    const t = tek(s.toString()); if (t.length < 2) { ssGizle(); return; }
    const n = s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement);
    if (!n || yaziAlani(n) || n.closest(UI) || n.closest(CARK) || n.closest('.ab-pencere, .ab-cip, .ab-balon, .ab-menu, .abm')) { ssGizle(); return; }
    let r = null; try { r = s.getRangeAt(0).getBoundingClientRect(); } catch (e) { r = null; }
    if (!r || (!r.width && !r.height)) { ssGizle(); return; }
    const el = ssKur(); try { el.r = s.getRangeAt(0).cloneRange(); } catch (e) { el.r = null; }
    el.querySelector('i').style.setProperty('--r', RENK[renk][0]);
    el.querySelector('[data-s=ara]').hidden = t.length > 80;
    el.hidden = false;
    const w = el.offsetWidth, h = el.offsetHeight, vw = H.clientWidth || innerWidth, vh = innerHeight;
    const x = sinir(r.left + r.width / 2 - w / 2, 8, vw - w - 8);
    let y = r.bottom + 16; // Android'in kendi menüsü seçimin üstünde durur → şerit altta
    if (y + h > vh - 76) y = Math.max(8, r.top - h - 60);
    el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
  }
  // ---------- SEÇEREK VURGULA: kalemle / S Pen tuşuyla seçilen yazı → hemen vurgu (ayar) · seçerek vurgula kipi ----------
  // S Pen tuşu basılıyken tarayıcı dokunuşu yutar, yazıyı kendisi seçer; çekirdek seçim durulunca 'abkalemx-tussecim' yollar.
  const KX = () => window.AbKalemX || null;
  const ayar = (k, v0) => { try { const X = KX(), v = X && X.al ? X.al(k) : undefined; return v === undefined || v === null ? v0 : v; } catch (e) { return v0; } };
  const ucTutAcik = () => { const r = ayar('rol', 'akilli'); if (r === 'ciz' || r === 'fare') return false; return ayar('uc.tut', 'vurgu') === 'vurgu'; }; // 'menu' / 'kement': şimdilik kapalı
  let penAsagi = false, penT = -1e9, basili = 0, basT = 0; // çekirdek yoksa yedek: son kalem olayı; basılı işaretçi (sürükleyerek seçim sürüyor)
  addEventListener('pointerdown', (e) => { basili++; basT = performance.now(); if (e.pointerType === 'pen') { penAsagi = true; penT = performance.now(); } }, { capture: true, passive: true });
  const isBit = (e) => { basili = Math.max(0, basili - 1); if (e.pointerType === 'pen') { penAsagi = false; penT = performance.now(); } };
  addEventListener('pointerup', isBit, { capture: true, passive: true }); addEventListener('pointercancel', isBit, { capture: true, passive: true });
  const taniX = () => { const X = KX(); return X && X.tani ? X.tani : null; };
  function kalemle() {
    const T = taniX();
    try { if (T && T.kalemAsagi && T.kalemAsagi()) return true; if (T && T.kalemSon) { const t = T.kalemSon(); if (t > 0 && performance.now() - t < 1200) return true; } } catch (e) { /* yok */ }
    return penAsagi || performance.now() - penT < 1200 || (!T && sonTur === 'pen');
  }
  const kalemAsagida = () => { try { const T = taniX(); if (T && T.kalemAsagi && T.kalemAsagi()) return true; } catch (e) { /* yok */ } return penAsagi; };
  const tusSuruyor = () => { try { const T = taniX(); return !!(T && typeof T.tusSecim === 'function' && T.tusSecim()); } catch (e) { return false; } };
  const seritAcik = () => { const v = ayar('vurgu.serit', null); return v == null ? acikMi('secimserit') : !!v; };
  function kalemKarar() { // kalemle gelen seçim: 'hemen' | 'serit' | 'yok'
    const r = ayar('rol', 'akilli');
    if (r === 'ciz') return 'yok';
    if (r === 'fare') return seritAcik() ? 'serit' : 'yok';
    const k = ayar('vurgu.kalemSec', 'hemen'); return k === 'serit' || k === 'yok' ? k : 'hemen';
  }
  function secimDurumu() { // vurgulanabilir seçim → { r, t, buyuk } ya da null (girdi alanı, kendi arayüzümüz, çark, boş seçim)
    let s = null; try { s = getSelection(); } catch (e) { return null; }
    if (!s || s.isCollapsed || !s.rangeCount) return null;
    const t = tek(s.toString()); if (t.length < 2) return null;
    for (const x of [s.anchorNode, s.focusNode]) { const e = x && (x.nodeType === 1 ? x : x.parentElement); if (!e || yaziAlani(e) || e.closest(UI) || e.closest(CARK) || e.closest('.ab-pencere, .ab-cip, .ab-balon, .ab-menu, .abm')) return null; }
    let r = null; try { r = s.getRangeAt(0).cloneRange(); } catch (e) { return null; }
    let satir = 0; try { satir = new Set([...r.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top))).size; } catch (e) { satir = 0; }
    return { r, t, buyuk: t.length > 800 || satir > 12 }; // üst sınır: yanlış isabetle dev vurgu doğmasın → şerit
  }
  const RENK_AD = { sari: 0, yesil: 1, mavi: 2, pembe: 3, turuncu: 4 };
  function hemenVurgula(r, kalemden) {
    ssGizle();
    const r0 = renk, k = kalemden ? ayar('vurgu.kalemRenk', 'son') : 'son';
    if (RENK_AD[k] != null) renk = RENK_AD[k];
    let o = null; try { o = secimden(r, true); } finally { renk = r0; }
    if (!o) return null;
    let q = null; try { const L = r.getClientRects(); q = L.length ? L[L.length - 1] : null; } catch (e) { q = null; }
    const id = o.id;
    ipucu('Vurgulandı.', [['Geri al', () => sil(id, true)], ['Not', () => { const c = CANLI.get(id); notYukle((N) => N.vurgudan(c, q ? q.right : innerWidth / 2, q ? q.top : innerHeight / 2)); }], ...(window.__abCevir ? [['Çevir', () => window.__abCevir(r)]] : [])]);
    return o;
  }
  let olaySon = -1e9, olayMetin = '';
  d.addEventListener('abkalemx-tussecim', (e) => {
    const D = secimDurumu(); if (!D) return;
    const k = KIP ? 'hemen' : kalemKarar(); if (k === 'yok') return; // üstlenmiyoruz: tarayıcının menüsü kalır
    e.preventDefault(); clearTimeout(ssZ); olaySon = performance.now(); olayMetin = D.t;
    if (k === 'hemen' && !D.buyuk) hemenVurgula(D.r, true); else ssBak(true);
  });
  function secimGec() {
    if (basili > 0 && performance.now() - basT > 8000) basili = 0; // kaçan bırakış: takılı kalmasın
    if (tusSuruyor() || kalemAsagida() || basili > 0) { clearTimeout(ssZ); ssZ = setTimeout(secimGec, 300); return; } // seçim sürüyor: durulmasını bekle
    const D = secimDurumu();
    if (!D) { ssGizle(); return; }
    if (performance.now() - olaySon < 600 && D.t === olayMetin) return; // olayla işlendi
    if (KIP) {
      if (!kipUygun(D.r)) { ssGizle(); if (performance.now() - sonBas.t < 2500) secimYok(); return; } // K5 / K6: boş yere dokunuş, arayüze basış → vurgu yok, seçim sessizce bırakılır
      if (D.buyuk) ssBak(true); else hemenVurgula(D.r, kalemle()); return;
    }
    if (kalemle()) {
      if (kalemAcik()) { ssGizle(); return; }
      const k = kalemKarar();
      if (k === 'yok') { ssGizle(); return; }
      if (k === 'hemen' && !D.buyuk) { hemenVurgula(D.r, true); return; }
      ssBak(true); return;
    }
    ssBak();
  }
  d.addEventListener('selectionchange', () => { clearTimeout(ssZ); ssZ = setTimeout(secimGec, 450); });
  // kip: her yazı seçimi doğrudan vurgu (çark / şerit / klavye çağırır); sayfa yenilenince kapalı
  let KIP = false, kipEl = null;
  function kipGoster() {
    stil();
    if (!kipEl) {
      kipEl = d.createElement('div'); kipEl.className = 'abv-ip abv-ui abv-kipg'; kipEl.setAttribute('role', 'status');
      kipEl.innerHTML = '<span>Seçerek vurgula açık</span><button type="button">Kapat</button>';
      kipEl.querySelector('button').addEventListener('click', () => secKip(false));
    }
    kipEl.hidden = false; if (!kipEl.isConnected) d.body.appendChild(kipEl);
  }
  function secKip(ac) {
    if (ac === undefined) return KIP;
    ac = !!ac; if (ac === KIP) return KIP;
    KIP = ac; H.classList.toggle('abv-seckip', KIP);
    if (KIP) { ssGizle(); kipGoster(); } else if (kipEl) kipEl.hidden = true;
    try { d.dispatchEvent(new CustomEvent('abvurgukip', { detail: { acik: KIP } })); } catch (e) { /* yok */ }
    return KIP;
  }
  // Esc zinciri (ortak sözleşme window.__abEsc, pencere.js / terim.js): üstteki katman açıksa onun işi; sonra şerit, sonra kip
  const escK = () => (window.__abEsc = window.__abEsc || { S: ['balon', 'terim', 'kart', 'vurgu', 'pencere', 'yan'], A: {} });
  escK().A.vurgu = () => !!((SS && !SS.hidden) || KIP);
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented || e.repeat) return;
    const E = escK(); for (const k of E.S) { if (k === 'vurgu') break; try { if (E.A[k] && E.A[k]()) return; } catch (x) { /* yok */ } }
    if (SS && !SS.hidden) { e.preventDefault(); ssGizle(); return; }
    if (KIP) { e.preventDefault(); secKip(false); }
  });
  addEventListener('scroll', () => { if (SS && !SS.hidden) { SS.hidden = true; clearTimeout(ssZ); ssZ = setTimeout(ssBak, 350); } }, { capture: true, passive: true });

  // ---------- tekerlek tıkı → not ----------
  let ORTA = null;
  addEventListener('mousedown', (e) => {
    if (e.button !== 1 || !NOT_ACIK || !acikMi('nottik') || kalemAcik()) return;
    const t = e.target; if (!(t instanceof Element)) return;
    if (t.closest('a[href], area[href], input, textarea, select, [contenteditable=""], [contenteditable="true"], iframe') || t.closest(UI)) return; // bağ: yeni sekme · yazı alanı: tarayıcının işi
    e.preventDefault(); // otomatik gezinme başlamasın
    ORTA = { x: e.clientX, y: e.clientY };
    // 7 Ara: tekerleği ~0,55 sn basılı tut → fotoğraflı not (telefonda kamera, masada dosya seçici)
    clearTimeout(fotoZ); const px = e.clientX, py = e.clientY;
    fotoZ = setTimeout(() => { if (ORTA) { ORTA = null; try { fotoAl(px, py); } catch (x) { /* başka özelliği bozmasın */ } } }, 700);
  }, true);
  let fotoZ = 0;
  addEventListener('mouseup', () => clearTimeout(fotoZ), true);
  addEventListener('mousemove', (e) => { if (ORTA && Math.hypot(e.clientX - ORTA.x, e.clientY - ORTA.y) > 8) clearTimeout(fotoZ); }, { capture: true, passive: true });
  // 7 Ara (2): fotoğraflar localStorage'ı doldurmasın → IndexedDB 'ab-foto' (yalnız bu cihaz; eşitlemeye girmez). Eski ab:foto:* anahtarları taşınır.
  const FDB = (() => {
    let p = null;
    const ac = () => p || (p = new Promise((ok, no) => { try { const r = indexedDB.open('ab-foto', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }));
    const is = (m, f) => ac().then((db) => new Promise((ok, no) => { const tx = db.transaction('f', m), q = f(tx.objectStore('f')); tx.oncomplete = () => ok(q && q.result); tx.onerror = () => no(tx.error); }));
    return { al: (k) => is('readonly', (st) => st.get(k)), koy: (k, v) => is('readwrite', (st) => st.put(v, k)), sil: (k) => is('readwrite', (st) => st.delete(k)) };
  })();
  try { Object.keys(localStorage).filter((k) => k.indexOf('ab:foto:') === 0).forEach((k) => { const v = localStorage.getItem(k); FDB.koy(k.slice(8), v).then(() => { try { localStorage.removeItem(k); } catch (e) { /* yok */ } }).catch(() => {}); }); } catch (e) { /* depo kapalı */ }
  function fotoKucult(dosya, bitti) { // önce KIRP ekranı (sürükle → dikdörtgen), sonra en çok 1280 px JPEG %70
    const u = URL.createObjectURL(dosya), im = new Image();
    im.onload = () => kirpAc(u, (R) => {
      const sx = R ? R.x * im.width : 0, sy = R ? R.y * im.height : 0, sw = R ? R.w * im.width : im.width, sh = R ? R.h * im.height : im.height;
      const k = Math.min(1, 1280 / Math.max(sw, sh)), cv = d.createElement('canvas'); cv.width = Math.max(1, Math.round(sw * k)); cv.height = Math.max(1, Math.round(sh * k));
      cv.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); bitti(cv.toDataURL('image/jpeg', 0.7));
    }, () => URL.revokeObjectURL(u));
    im.onerror = () => { URL.revokeObjectURL(u); ipucu('Fotoğraf okunamadı.'); };
    im.src = u;
  }
  function kirpAc(uri, bitti, vazgec) {
    stil();
    const ort = d.createElement('div'); ort.className = 'abv-ui abv-kirp'; ort.setAttribute('role', 'dialog'); ort.setAttribute('aria-label', 'Fotoğrafı kırp');
    ort.innerHTML = '<div class="abv-kirp-k"><img alt="Kırpılacak fotoğraf" draggable="false"><div class="abv-kirp-s" hidden></div></div><p>Kırpmak için fotoğrafın üstünde sürükle.</p><div class="abv-kirp-d"><button type="button" data-k="tamam">Kırp ve not al</button><button type="button" data-k="tum">Tamamını kullan</button><button type="button" data-k="vaz">Vazgeç</button></div>';
    d.body.appendChild(ort);
    const im = ort.querySelector('img'), sc = ort.querySelector('.abv-kirp-s'), kap = im.parentElement; im.src = uri;
    let R = null, b0 = null;
    kap.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); b0 = { x: e.clientX, y: e.clientY, q: im.getBoundingClientRect() }; try { kap.setPointerCapture(e.pointerId); } catch (x) { /* yok */ } });
    kap.addEventListener('pointermove', (e) => {
      if (!b0) return; const q = b0.q, kq = kap.getBoundingClientRect();
      const x1 = Math.max(q.left, Math.min(b0.x, e.clientX)), x2 = Math.min(q.right, Math.max(b0.x, e.clientX)), y1 = Math.max(q.top, Math.min(b0.y, e.clientY)), y2 = Math.min(q.bottom, Math.max(b0.y, e.clientY));
      R = { x: (x1 - q.left) / q.width, y: (y1 - q.top) / q.height, w: (x2 - x1) / q.width, h: (y2 - y1) / q.height };
      Object.assign(sc.style, { left: (x1 - kq.left) + 'px', top: (y1 - kq.top) + 'px', width: (x2 - x1) + 'px', height: (y2 - y1) + 'px' }); sc.hidden = false;
    });
    kap.addEventListener('pointerup', () => { b0 = null; });
    const bit = (k) => { ort.remove(); d.removeEventListener('keydown', esc, true); if (k === 'vaz') { if (vazgec) vazgec(); return; } bitti(k === 'tamam' && R && R.w > 0.02 && R.h > 0.02 ? R : null); };
    const esc = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); bit('vaz'); } };
    d.addEventListener('keydown', esc, true);
    ort.addEventListener('click', (e) => { const b = e.target.closest('button[data-k]'); if (b) bit(b.dataset.k); });
  }
  function fotoAl(x, y) { // orta tuş «etkinleştirme» sayılmaz → küçük «Fotoğraf» düğmesi çıkar; tıklaması dosya seçiciyi/kamerayı açar
    stil();
    const dg = d.createElement('button'); dg.type = 'button'; dg.className = 'abv-ui abv-fotodg'; dg.textContent = '📷 Fotoğraflı not';
    dg.style.transform = `translate(${Math.round(Math.min(x, innerWidth - 170))}px,${Math.round(Math.min(y, innerHeight - 50))}px)`;
    d.body.appendChild(dg);
    const kapat = () => { clearTimeout(z); dg.remove(); };
    const z = setTimeout(kapat, 7000);
    dg.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation(); kapat();
      const inp = d.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'environment'); inp.style.display = 'none'; d.body.appendChild(inp);
      inp.addEventListener('change', () => { const f = inp.files && inp.files[0]; inp.remove(); if (f) fotoKucult(f, (uri) => notYukle((N) => N.yeni(x, y, uri))); });
      inp.addEventListener('cancel', () => inp.remove());
      inp.click();
    });
    dg.focus({ preventScroll: true });
  }
  addEventListener('auxclick', (e) => {
    if (e.button !== 1 || !ORTA) return;
    const o = ORTA; ORTA = null;
    if (Math.hypot(e.clientX - o.x, e.clientY - o.y) > 8) return;
    e.preventDefault(); e.stopPropagation();
    notYukle((N) => N.yeni(o.x, o.y));
  }, true);

  // ---------- NOT katmanı: kutu (bağlam + yazı) · iğne (yerinde) ----------
  let NOT = null;
  function notYukle(sonra) { if (!NOT_ACIK || !NOT) return; stil(); azYaz(); if (sonra) sonra(NOT); }
  const k3 = (v) => Math.round(v * 1000) / 1000;
  function notKatmani() {
    const css = `
.abv-pin{position:absolute;left:0;top:0;z-index:4;width:24px;height:24px;margin:0;padding:0;border:0;border-radius:7px 7px 7px 2px;background:#ffd43b;color:#5c4400;box-shadow:0 2px 7px rgba(0,0,0,.3);display:grid;place-items:center;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent}
.abv-pin.abv-sabit{position:fixed;z-index:2147481891}
.abv-pin[hidden]{display:none!important}
.abv-pin svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;pointer-events:none}
.abv-pin:hover,.abv-pin:focus-visible{outline:2px solid #1d5fd6;outline-offset:1px}
@media (pointer:coarse){.abv-pin{width:30px;height:30px}}
.abv-not{position:fixed;left:0;top:0;z-index:2147482007;display:flex;flex-direction:column;width:min(330px,calc(100vw - 16px));max-height:min(440px,calc(100vh - 16px));border-radius:13px;background:#fff8c5;color:#2b2200;box-shadow:0 16px 44px -10px rgba(0,0,0,.38),0 0 0 .5px rgba(0,0,0,.18);font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;overflow:hidden}
.abv-not[hidden]{display:none}
.abv-not-bas{display:flex;align-items:flex-start;gap:6px;padding:8px 4px 4px 12px;cursor:move;touch-action:none;-webkit-user-select:none;user-select:none}
.abv-not-bas span{flex:1;min-width:0;font-size:12px;line-height:1.35;color:#6b5a1e}
.abv-not-bas b{display:block;color:#3d3000;font-size:12.5px;font-weight:700}
.abv-not-bas i{display:block;font-style:normal;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.abv-not textarea{flex:1;min-height:110px;margin:0;padding:6px 12px 8px;border:0;background:transparent;color:inherit;font:inherit;font-size:15px;resize:none;outline:none}
.abv-not-alt{display:flex;align-items:center;gap:2px;padding:2px 6px 6px 12px;font-size:12px;color:#6b5a1e}
.abv-not-alt span{flex:1}
.abv-not button{display:inline-flex;align-items:center;gap:4px;height:30px;margin:0;padding:0 8px;border:0;border-radius:8px;background:none;color:inherit;font:inherit;cursor:pointer;flex:none}
.abv-not button:hover,.abv-not button:focus-visible{background:rgba(92,68,0,.12);outline:none}
@media (pointer:coarse){.abv-not button{height:40px}}
:root[data-theme=dark] .abv-not,:root.dark .abv-not,:root[data-tema=koyu] .abv-not{background:#3a3415;color:#fff3bf}
:root[data-theme=dark] .abv-not-bas span,:root[data-theme=dark] .abv-not-alt,:root.dark .abv-not-bas span{color:#e9d98a}
:root[data-theme=dark] .abv-not-bas b,:root.dark .abv-not-bas b{color:#fff3bf}`;
    function yakinMetin(el) { // öğenin önündeki ve arkasındaki ±40 harf (öğenin kendi yazısı hariç)
      try {
        const kap = (el.closest('figure, li, p, section, article') || el.parentElement || d.body), kok = kap.parentElement || kap, D = dizin(kok);
        const r = d.createRange(); r.setStartBefore(el); const a = konum(D, r.startContainer, r.startOffset); r.setStartAfter(el); const b = konum(D, r.startContainer, r.startOffset);
        if (a < 0) return '';
        return tek(D.s.slice(Math.max(0, a - 40), a)) + ' … ' + tek(D.s.slice(Math.max(a, b), Math.max(a, b) + 40));
      } catch (e) { return ''; }
    }
    function yeni(x, y, foto, o2) { // o2: { m: hazır yazı, sessiz: kutuyu açmadan sakla } (IST-012 kırp → Notlarım)
      const el = (o2 && o2.el) || altindaki(x, y); if (!el) { ipucu('Buraya not bırakılamıyor.'); return null; }
      const o = { t: 'n', id: yeniKimlik(), c: 0, m: (o2 && o2.m) || '' };
      const V = o2 && o2.vurgu && o2.vurgu.t === 'm' && Array.isArray(o2.vurgu.q) ? o2.vurgu : null; // N1-4: vurgudan açılan not o vurguya bağlı (aynı alıntı + kimlik)
      const f = !V && formulKok(el), s = !V && !f && sekilKok(el);
      if (V) {
        Object.assign(o, { k: 'm', kn: 'm', a: V.a, q: V.q.slice(), v: V.id, r: [1, 0], y: V.y || tek(V.q.join('')) });
      } else if (f || s) {
        const g = f || s, kok = kimlikliAta(g.parentElement || g), L = adaylar(kok, f ? 'f' : 's'), R = g.getBoundingClientRect();
        Object.assign(o, { k: f ? 'f' : 's', kn: f ? 'f' : (simMi(g) ? 'sim' : 's'), a: kokId(kok), i: Math.max(0, L.indexOf(g)), x: f ? formulIz(g) : sekilIz(g), r: [k3((x - R.left) / (R.width || 1)), k3((y - R.top) / (R.height || 1))], y: yakinMetin(g) });
      } else {
        const p = caret(x, y);
        if (p && p[0].nodeType === 3 && p[0].parentElement && !p[0].parentElement.closest(UI)) {
          const r = d.createRange(); r.setStart(p[0], p[1]); r.collapse(true); sozcukSinir(r);
          const kok = kimlikliAta(p[0].parentElement), D = dizin(kok);
          let s0 = konum(D, r.startContainer, r.startOffset), e0 = konum(D, r.endContainer, r.endOffset);
          if (e0 <= s0) e0 = Math.min(D.s.length, s0 + 1);
          if (s0 < 0) return null;
          if (!HARF.test(D.s.slice(s0, e0))) { // IST-012: boşluğa / noktalamaya düşen not en yakın sözcüğe oturur (tek boşluk her soruda geçer)
            let a = -1; const il = D.s.slice(s0, s0 + 40).search(/[\p{L}\p{N}]/u);
            let ge = -1; for (let k = s0 - 1; k >= Math.max(0, s0 - 40); k--) if (HARF.test(D.s[k])) { ge = k; break; }
            if (il >= 0 && (ge < 0 || il <= s0 - ge)) a = s0 + il; else a = ge;
            if (a >= 0) { s0 = a; e0 = a + 1; while (s0 > 0 && HARF.test(D.s[s0 - 1])) s0--; while (e0 < D.s.length && HARF.test(D.s[e0])) e0++; }
          }
          const wr = (r.collapsed ? p[0].parentElement : r).getBoundingClientRect();
          Object.assign(o, { k: 'm', kn: 'm', a: kokId(kok), q: [D.s.slice(Math.max(0, s0 - 32), s0), D.s.slice(s0, e0), D.s.slice(e0, e0 + 32)], r: [k3((x - wr.left) / Math.max(1, wr.width)), k3((y - wr.top) / Math.max(1, wr.height))], y: tek(D.s.slice(Math.max(0, s0 - 40), e0 + 40)) });
        } else {
          const kok = kimlikliAta(el), A = kok === d.body ? alanAl(sayfaAl(el)) : kok, R = A.getBoundingClientRect();
          Object.assign(o, { k: 'x', kn: 'x', a: kokId(kok), r: [k3((x - R.left) / Math.max(1, R.width)), k3((y - R.top) / Math.max(1, R.height))], y: yakinMetin(el) });
        }
      }
      baglamEkle(o, el); if (V && V.ay) o.ay = V.ay;
      if (o2 && o2.katOn) { o.kat = tek(o2.katOn + (o.d ? ' · ' + KOD_GOR(o.d) : '')).slice(0, 60); try { katEkle(o.kat); } catch (e) { /* yok */ } } // KE: kırp notu kendi klasöründe (ders adıyla)
      if (o2 && o2.ek && typeof o2.ek === 'object') for (const k of Object.keys(o2.ek)) if (!(k in o)) o[k] = o2.ek[k]; // ek alanlar (ör. kırpma bölgesi kb); var olanların üstüne yazılmaz
      if (foto) { o.f = 1; FDB.koy(o.id, foto).then(() => { if (kId === o.id) fotoGoster(o); }).catch(() => ipucu('Fotoğraf saklanamadı.')); }
      DEPO.o.push(o); sakla(); bagla(true);
      if (!(o2 && o2.sessiz)) ac(o.id, { yeni: true, x, y });
      return o;
    }
    function nokta2(c) { // iğnenin işaret ettiği ekran noktası
      const o = c.o, f = o.r || [0, 0];
      if (c.r) { const L = c.r.getClientRects(); const q = L.length ? (o.v ? L[L.length - 1] : L[0]) : c.r.getBoundingClientRect(); if (!q || (!q.width && !q.height)) return null; return { l: q.left + sinir(f[0], 0, 1) * Math.max(1, q.width), t: q.top + 2 }; } // sözcüğün üstü: yazıyı örtmez
      if (!c.el || !c.el.getClientRects().length) return null;
      const R = c.el.getBoundingClientRect(); return { l: R.left + f[0] * R.width, t: R.top + f[1] * R.height };
    }
    function pinYerles(c) {
      const capa = c.r ? (c.r.startContainer.nodeType === 1 ? c.r.startContainer : c.r.startContainer.parentElement) : c.el;
      if (!capa) { birak(c); return; }
      const kb = kapBul(capa);
      if (!c.pin || !c.pin.isConnected || c.kap !== kb.kap || c.pinSabit !== kb.sabit) {
        if (c.pin) c.pin.remove();
        const b = d.createElement('button'); b.type = 'button'; b.className = 'abv-pin abv-ui'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9h10M7 13h7"/></svg>';
        b.dataset.id = c.o.id; // seçim aracı iğneyi kimliğiyle eşler
        b.setAttribute('aria-label', 'Not: ' + (tek(c.o.m) || 'boş').slice(0, 80)); b.title = tek(c.o.m).slice(0, 160) || 'Not';
        b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); ac(c.o.id); });
        b.addEventListener('pointerdown', (e) => e.stopPropagation());
        c.pin = b; c.kap = kb.kap; c.pinSabit = kb.sabit; b.classList.toggle('abv-sabit', kb.sabit);
        (kb.sabit ? d.body : kb.kap).appendChild(b);
              }
      c.pin.title = tek(c.o.m).slice(0, 160) || 'Not'; c.pin.setAttribute('aria-label', 'Not: ' + (tek(c.o.m) || 'boş').slice(0, 80));
      const p = nokta2(c); if (!p) { c.pin.hidden = true; return; }
      const sz = c.pin.offsetWidth || 24, q = { l: p.l - 3, t: p.t - sz + 3 };
      if (kb.sabit) { c.pin.style.zIndex = String(kabukZ(capa) + 1); const ok = sabitYerles({ el: capa }, c.pin, q, null, null); c.pin.hidden = !ok; }
      else { c.pin.hidden = false; iceYerles(c, c.pin, q, null, null); }
    }
    // not kutusu
    let kutu = null, kId = null, yZ = 0, yeniId = null;
    function notKutuKur() {
      kutu = d.createElement('section'); kutu.className = 'abv-not abv-ui'; kutu.hidden = true; kutu.setAttribute('role', 'dialog'); kutu.setAttribute('aria-label', 'Not');
      kutu.innerHTML = `<div class="abv-not-bas"><span></span><button type="button" data-a="kapat" aria-label="Kapat (Esc)" title="Kapat (Esc)">${IK.x}</button></div><textarea placeholder="Notunu yaz… (kendiliğinden saklanır)" aria-label="Not"></textarea><img class="abv-not-foto" alt="Not fotoğrafı" hidden><div class="abv-not-et" role="group" aria-label="Notun etiketi"></div><div class="abv-not-alt"><span></span><button type="button" data-a="altla" title="En son yaptığın vurguyu bu notun altına koy">⤷ Son vurguyu bu nota bağla</button><button type="button" data-a="sil" title="Notu sil">${IK.sil}Sil</button><button type="button" data-a="liste" title="Notlarım: bütün notlar, bağlamıyla">${IK.liste}Notlarım</button></div>`;
      const ta = kutu.querySelector('textarea');
      // her harfte metin depoya hemen yazılır (hafif: yalnız localStorage); panel / olay güncellemesi 280 ms sonra
      ta.addEventListener('input', () => { yazNot(true); clearTimeout(yZ); yZ = setTimeout(yazNot, 280); });
      // bekleyen yazma sayfadan çıkarken (yenile / geri / başka adres / sekme arka plana) hemen saklanır → not kaybolmaz
      const bosalt = () => { if (kutu && !kutu.hidden && kId) { clearTimeout(yZ); yazNot(); } };
      addEventListener('pagehide', bosalt); addEventListener('beforeunload', bosalt);
      addEventListener('hashchange', bosalt); addEventListener('popstate', bosalt);
      d.addEventListener('visibilitychange', () => { if (d.visibilityState === 'hidden') bosalt(); });
      ta.addEventListener('blur', bosalt);
      kutu.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-a]'); if (!b) return;
        if (b.dataset.a === 'kapat') kapat();
        else if (b.dataset.a === 'e') { etkVer(kId, b.dataset.k); notEtk(); }
        else if (b.dataset.a === 'altla') { const v = SONV && bul(SONV); if (!v || v.t === 'n') ipucu('Önce bir vurgu yap, sonra bu düğmeye bas.'); else { v.ust = kId; sakla(); ipucu('Vurgu bu notun altına bağlandı; Notlarım içinde açılır-kapanır.'); } }
        else if (b.dataset.a === 'sil') { const id = kId; kutu.hidden = true; kId = null; sil(id); }
        else if (b.dataset.a === 'liste') { kapat(); panelAc('n'); }
      });
      kutu.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(); } });
      d.addEventListener('pointerdown', (e) => { if (kutu && !kutu.hidden && !kutu.contains(e.target) && !(e.target.closest && e.target.closest('.abv-pin'))) kapat(); }, true);
      // başlıktan taşı
      const bas = kutu.querySelector('.abv-not-bas'); let s = null;
      bas.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('button')) return; const q = kutu.getBoundingClientRect(); s = { x: e.clientX - q.left, y: e.clientY - q.top, id: e.pointerId }; try { bas.setPointerCapture(e.pointerId); } catch (x) { /* yok */ } e.preventDefault(); });
      bas.addEventListener('pointermove', (e) => { if (!s || e.pointerId !== s.id) return; yerle(e.clientX - s.x, e.clientY - s.y); });
      const bit = () => { s = null; }; bas.addEventListener('pointerup', bit); bas.addEventListener('pointercancel', bit);
      d.body.appendChild(kutu);
    }
    function yerle(x, y) { const w = kutu.offsetWidth, h = kutu.offsetHeight, W = H.clientWidth || innerWidth; kutu.style.transform = `translate(${Math.round(sinir(x, 8, W - w - 8))}px,${Math.round(sinir(y, 8, innerHeight - h - 8))}px)`; }
    let kirli = false;
    function yazNot(hafif) {
      const o = bul(kId); if (!o || !kutu) return;
      const v = kutu.querySelector('textarea').value;
      if (v !== o.m) { o.m = v; o.zd = Date.now(); kirli = true; }
      if (!kirli) return;
      if (hafif === true) { if (DEPO.o.length) yaz('ab:vg', JSON.stringify(DEPO)); return; }
      kirli = false; sakla(); const c = CANLI.get(o.id); if (c && c.pin) c.pin.title = tek(v).slice(0, 160) || 'Not';
    }
    function fotoGoster(o) {
      const im = kutu && kutu.querySelector('.abv-not-foto'); if (!im) return;
      im.hidden = true; im.removeAttribute('src'); if (!o.f) return;
      FDB.al(o.id).then((u) => { if (u && kId === o.id) { im.src = u; im.hidden = false; } }).catch(() => {});
    }
    function notEtk() { const o = kId && bul(kId), r = kutu && kutu.querySelector('.abv-not-et'); if (!o || !r) return; r.innerHTML = ETK.map(([k, sm, ad]) => `<button type="button" data-a="e" data-k="${k}" aria-pressed="${etkL(o).includes(k)}" title="${ad}" aria-label="${ad}">${sm}<i class="abv-ek">${ETK_KISA[k] || ''}</i></button>`).join(''); }
    function ac(id, o2 = {}) {
      const o = bul(id); if (!o) return;
      stil(); if (!kutu) notKutuKur();
      if (kId && kId !== id) kapat();
      kId = id; if (o2.yeni) yeniId = id;
      const bas = kutu.querySelector('.abv-not-bas span');
      bas.innerHTML = `<b></b><i></i>`;
      bas.querySelector('b').textContent = [o.d, o.sb, o.b && o.b !== o.sb ? o.b : ''].filter(Boolean).join(' › ') + ' · ' + (TURAD[o.kn || o.k] || 'sayfada');
      bas.querySelector('i').textContent = o.y ? '«' + tek(o.y).slice(0, 90) + '»' : '';
      kutu.querySelector('.abv-not-alt span').textContent = tarih(o.z) + (o.zd && tarih(o.zd) !== tarih(o.z) ? ' · düzenlendi ' + tarih(o.zd) : '');
      const ta = kutu.querySelector('textarea'); ta.value = o.m || '';
      notEtk();
      fotoGoster(o);
      kutu.hidden = false;
      let x = o2.x, y = o2.y;
      if (x == null) { const c = CANLI.get(id); const q = c && c.pin && !c.pin.hidden ? c.pin.getBoundingClientRect() : null; if (q) { x = q.right + 8; y = q.top; } else { x = innerWidth / 2 - 160; y = innerHeight / 3; } }
      else { x += 14; y += 10; }
      const w = kutu.offsetWidth, h = kutu.offsetHeight;
      if (x + w > (H.clientWidth || innerWidth) - 8) x = Math.max(8, x - w - 28);
      if (y + h > innerHeight - 8) y = Math.max(8, y - h - 20);
      yerle(x, y);
      try { ta.focus({ preventScroll: true }); const n = ta.value.length; ta.setSelectionRange(n, n); } catch (e) { /* yok */ }
    }
    function kapat() {
      if (!kutu || kutu.hidden) return;
      clearTimeout(yZ); yazNot();
      const id = kId; kutu.hidden = true; kId = null;
      const o = bul(id);
      if (o && !tek(o.m) && !o.f) { sil(id, true); if (yeniId !== id) ipucu('Boş not silindi.'); } // fotoğraflı not yazısız da kalır
      yeniId = null;
    }
    function vurgudan(c, x, y) { // vurgu kartındaki «Not»: vurguya bağlı not (varsa açılır, yoksa vurgunun sonuna yeni)
      const vn = c && c.o && DEPO.o.find((n) => n.t === 'n' && n.v === c.o.id); if (vn) { ac(vn.id); return; }
      if (c && c.r && c.o && c.o.t === 'm') { const L = c.r.getClientRects(), q = L[L.length - 1]; if (q) { const sc = c.r.startContainer; yeni(q.right - 2, q.top + q.height / 2, null, { vurgu: c.o, el: sc.nodeType === 1 ? sc : sc.parentElement }); return; } }
      if (c && c.r) { const L = c.r.getClientRects(), q = L[L.length - 1]; if (q) { yeni(q.right - 2, q.top + q.height / 2); return; } }
      if (c && c.kutu && !c.kutu.hidden) { const q = c.kutu.getBoundingClientRect(); yeni(q.left + q.width / 2, q.top + q.height / 2); return; }
      yeni(x, y);
    }
    const esOnce = () => { if (kutu && !kutu.hidden && kId) { clearTimeout(yZ); yazNot(); } };
    addEventListener('ab-esitle-once', esOnce); // eşitleme birleştirmeden önce bekleyen yazı depoya
    try { // tam ekran kabuğunun çerçevesindeysek eşitlemeyi kök belge yapar: onun olayını da duy
      const U = [...new Set([window.parent, window.top])].filter((w) => w && w !== window);
      U.forEach((w) => w.addEventListener('ab-esitle-once', esOnce));
      if (U.length) addEventListener('pagehide', () => U.forEach((w) => { try { w.removeEventListener('ab-esitle-once', esOnce); } catch (e) { /* yok */ } }));
    } catch (e) { /* başka köken */ }
    return { css, yeni, ac, kapat, pinYerles, vurgudan, acik: () => !!(kutu && !kutu.hidden) };
  }
  if (NOT_ACIK) NOT = notKatmani();

  // ---------- İşaretlerim penceresi ----------
  let PANEL = null, pnSoz = null;
  const pnYukle = () => (window.AbPencere ? Promise.resolve(window.AbPencere) : (pnSoz = pnSoz || new Promise((coz) => { const s = d.createElement('script'); s.src = `${KOK}ortak/pencere.js?v=${SV}`; s.async = true; s.onload = () => coz(window.AbPencere || null); s.onerror = () => { pnSoz = null; coz(null); }; (d.head || H).appendChild(s); })));
  const GUN = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  function tarih(z) {
    if (!z) return ''; const t = new Date(z), b = new Date(); const g = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const f = Math.round((g(b) - g(t)) / 864e5);
    return f === 0 ? 'bugün' : f === 1 ? 'dün' : `${t.getDate()} ${GUN[t.getMonth()]}${t.getFullYear() !== b.getFullYear() ? ' ' + t.getFullYear() : ''}`;
  }
  const TURAD = { m: 'metinde', f: 'formülün yanında', s: 'şeklin üstünde', sim: 'simülasyonda', x: 'sayfada' };
  function formulCiz(o) { // Notlarım satırında formülün kendisi (KaTeX sayfada yüklüyse); dar ekranda kendi kutusunda yatay kayar
    if (o.t !== 'f' || !o.x || /^#/.test(o.x) || !window.katex) return '';
    try { return `<span class="abv-p-f">${window.katex.renderToString(o.x, { throwOnError: false, displayMode: false })}</span>`; } catch (e) { return ''; }
  }
  function ozet(o) {
    if (o.t === 'n' && o.f) return '📷 ' + (tek(o.m).slice(0, 200) || 'Fotoğraflı not');
    if (o.t === 'm') return tek(o.q && o.q[1]).slice(0, 220);
    if (o.t === 'f') return 'Formül' + (o.x && !/^#/.test(o.x) ? ': ' + o.x.slice(0, 80) : '');
    if (o.t === 's') return (o.sim ? 'Simülasyon' : 'Şekil') + ' · ' + (o.b || o.p || '');
    if (o.t === 'c') return o.n + ' kalem çizimi';
    return tek(o.m) || '(boş not)';
  }
  function baglamSatir(o) { // N1-2: konu adı (sayfa başlığı / Akademi rotası) › adım; genel adlar ('Atmosfer Akademisi', 'Konu') gösterilmez
    let a = o.p && !GENEL_AD.test(tek(o.p)) && tek(o.p) !== tek(o.b) ? tek(o.p) : '';
    if (!a && o.s && o.s.indexOf('#/') === 0) { const r = rotaAd(o.s.slice(1))[1]; if (r && !/·\s*(Ana sayfa|Konu)$/.test(r)) a = r; }
    if (a && o.d) { const dd = KOD_GOR(o.d); if (dd && a.indexOf(dd) === 0) a = a.slice(dd.length).replace(/^\s*[·|–:-]\s*/, ''); } // ders kodu grup başlığında zaten var
    if (!a || GENEL_AD.test(a)) a = o.sb;
    if (a && a.length > 56) a = a.slice(0, 55) + '…';
    return [a, o.b && tek(o.b) !== a ? o.b : ''].filter(Boolean).join(' › ');
  }
  const kucuk = (s) => tek(s).toLocaleLowerCase('tr');

  // ---------- NOT5 (N1, 4 Ara 2026): Notlarım TEK yerde — sitenin her yerindeki notlar ve çizimler ----------
  // ab:vg (bu dosya) + ak-not:<rota> (Akademi kalemi: metin notları 'm', çizimler 'k' / 'o' / 's') + abk:<yol> (ortak/kalem.js çizimleri).
  // Öbür depolar yalnız OKUNUR (silme / düzenleme kendi yerinde); satır tık → yerine gider ve parlatır, Ctrl / ⌘ + tık → yüzen pencere.
  const KAPI_AD = { ogren: 'Öğren', dene: 'Dene', basvur: 'Başvur', uygula: 'Uygula', benim: 'Benim' };
  let SAYFA_AD = null; // ortak/ara-sayfa.json: adres → ad (bir kez, panel açılınca)
  function sayfaAdYukle(sonra) {
    if (SAYFA_AD) { sonra(); return; }
    SAYFA_AD = new Map();
    try {
      fetch(KOK + 'ortak/ara-sayfa.json?v=' + SV, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((j) => {
        if (j && Array.isArray(j.s)) for (const x of j.s) if (x && x.u && x.a) SAYFA_AD.set(String(x.u).replace(/^\.?\//, ''), { a: x.a, d: x.d || '' });
        sonra();
      }).catch(() => sonra());
    } catch (e) { sonra(); }
  }
  const insan = (t) => tek(String(t || '').replace(/[-_]+/g, ' ')).replace(/^./, (c) => c.toLocaleUpperCase('tr'));
  function rotaAd(r) { // Akademi rotası → [ders, okunur ad] (ham yol gösterilmez)
    const P = String(r || '').replace(/^\/+/, '').split('/');
    const x = SAYFA_AD && SAYFA_AD.get('#/' + P.join('/'));
    if (x) return [x.d || '', x.a];
    if (P[0] === 'ders' && P[1]) {
      const dd = AKDERS[P[1].toLowerCase()] || P[1].toUpperCase().replace('-', ' ');
      const h = /^h(\d+)$/.exec(P[2] || '');
      return [dd, h ? `${dd} · Hafta ${h[1]}` : dd];
    }
    if (P[0] === 'kapi' && KAPI_AD[P[1]]) return ['', 'Akademi · ' + KAPI_AD[P[1]]];
    const y = SAYFA_AD && SAYFA_AD.get('#/' + P[0]);
    return ['', y ? y.a : 'Akademi · ' + insan(P[P.length - 1] || 'Ana sayfa')];
  }
  function yolAd(yol, h) { // alt site yolu → [ders, okunur ad]
    if (/^ortak\/pdf\/?$/.test(yol) && h) { // IST-010: sitenin PDF görüntüleyicisi → dosya adı + ders kodu
      let f = String(h).split('/').pop(); try { f = decodeURIComponent(f); } catch (e) { /* bozuk */ }
      f = f.replace(/\.pdf$/i, '').replace(/_/g, ' ').replace(/^MTO\s?316(?!\d)/i, 'MTO 351E');
      const m = /^(MTO|ING|EKO)\s?(\d{3}E?)/i.exec(f);
      return [m ? KOD_GOR(m[1].toUpperCase() + ' ' + m[2].toUpperCase()) : '', 'PDF · ' + f];
    }
    const x = SAYFA_AD && (SAYFA_AD.get(yol) || SAYFA_AD.get(yol.replace(/\/$/, '')));
    const s0 = yol.split('/')[0], dd = YOLDERS[s0] || '';
    if (x) return [KOD_GOR(x.d || dd), x.a];
    const b = BOLUM[s0] || insan(s0) || 'Site';
    return [dd, h ? b + ' · ' + insan(String(h).split('/').pop()) : b];
  }
  const cizIsr = (q) => !!(q && q.e && (!Array.isArray(q.e) || q.e.length)); // K8: çizgi işaret taşıyor mu (işaretsiz çizim listeye girmez; depoda durur)
  const cizIsrL = (L) => [...new Set(L.flatMap((q) => [].concat(q.e || [])).filter((x) => typeof x === 'string'))];
  function disDepo() {
    const notlar = [], cizim = [], sayfa = [];
    let n = 0; try { n = localStorage.length; } catch (e) { n = 0; }
    for (let i = 0; i < n; i++) {
      let k = null; try { k = localStorage.key(i); } catch (e) { k = null; }
      if (!k) continue;
      if (k.startsWith('ak-not:')) {
        let v = null; try { v = JSON.parse(oku(k) || 'null'); } catch (e) { v = null; }
        const O = v && Array.isArray(v.o) ? v.o : []; if (!O.length) continue;
        const r = k.slice(7), [dd, ad] = rotaAd(r);
        let ciz = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; const cizE = [];
        O.forEach((o, j) => {
          if (!o) return;
          if (o.t === 'm' && tek(o.m)) { notlar.push({ dis: 'ak', t: 'n', id: akImza(r, o), k, r, x: +o.x || 0, y: +o.y || 0, m: String(o.m), p: ad, d: dd, s: '#/' + r, kn: 'x', c: 0, z: +o.zt || 0 }); return; } // kimlik içerikten: önceki satır silinince kaymasın (klasör eşlemesi)
          if (!cizIsr(o)) return; // K8
          ciz++; cizE.push(o);
          const A = o.t === 'k' ? o.p : o.a; if (!Array.isArray(A)) return;
          for (let q = 0; q + 1 < A.length; q += 2) { x0 = Math.min(x0, A[q]); x1 = Math.max(x1, A[q]); y0 = Math.min(y0, A[q + 1]); y1 = Math.max(y1, A[q + 1]); }
        });
        if (ciz) cizim.push({ dis: 'ak', t: 'c', id: 'akc:' + r, k, r, n: ciz, ei: cizIsrL(cizE), x: isFinite(x0) ? x0 : 0, y: isFinite(y0) ? y0 : 0, w: isFinite(x1) ? x1 - x0 : 0, h: isFinite(y1) ? y1 - y0 : 0, p: ad, d: dd, s: '#/' + r, c: 2 });
      } else if (k.startsWith('abk:') && k !== 'abk:gizli') {
        let v = null; try { v = JSON.parse(oku(k) || 'null'); } catch (e) { v = null; }
        let O = v && Array.isArray(v.o) ? v.o : [];
        if (O.length && Array.isArray(v.x) && v.x.length) { // izi «silindi» olan çizgi (eşitleme depoya geri eklemiş olabilir) sayılmaz
          const M = new Map(); for (const q of v.x) { if (!q || q.i == null) continue; const e = M.get(q.i); if (!e || (+q.t || 0) >= (+e.t || 0)) M.set(q.i, q); }
          O = O.filter((o) => { const q = o && M.get(o.i); return !(q && q.x); });
        }
        O = O.filter(cizIsr); // K8
        if (!O.length) continue;
        let yol = k.slice(4); yol = yol.startsWith(KOKYOL) ? yol.slice(KOKYOL.length) : yol.replace(/^\/+/, '');
        const G = new Map();
        for (const o of O) { if (!o) continue; const h = o.h || ''; if (!G.has(h)) G.set(h, []); G.get(h).push(o); }
        for (const [h, L] of G) {
          const [dd, ad] = yolAd(yol, h);
          cizim.push({ dis: 'abk', t: 'c', id: 'abk:' + yol + '|' + h, k, yol, h, ei: cizIsrL(L), ilk: L[0].i, n: new Set(L.map((o) => o.g || o.i)).size, p: ad, d: dd, s: yol + (h ? '#' + h : ''), c: 2 });
        }
      } else if (k.startsWith('ab:beyaz:')) { // 16 Ara: kırpılmış bölge / yeni sayfa defterleri (ortak/beyaz.js; sayfa başına bir defter)
        const v = jOku(k, null), S = v && Array.isArray(v.s) ? v.s : []; if (!S.length) continue;
        const tam = k.slice(9), hi = tam.indexOf('#'), yolT = hi < 0 ? tam : tam.slice(0, hi), hs = hi < 0 ? '' : tam.slice(hi);
        let yol = yolT.startsWith(KOKYOL) ? yolT.slice(KOKYOL.length) : yolT.replace(/^\/+/, '');
        const [dd, ad] = hs.startsWith('#/') ? rotaAd(hs.slice(2)) : yolAd(yol, '');
        const gor = S.filter((p) => p && (+p.g || p.g === true || p.f)).length;
        sayfa.push({ dis: 'bz', t: 'b', id: 'bz:' + tam, k, n: S.length, gor, p: ad, d: dd, s: yol + hs, href: location.origin + tam, c: 3, z: +(v && v.zt) || 0 });
      }
    }
    return { notlar, cizim, sayfa };
  }
  // ---------- NOT DÜZENİ (16 Ara 2026): çöp kutusu · her işarete klasör · dış işaretleri silme · kırp sayfaları · görünüm katmanları ----------
  // Silinen hiçbir şey hemen yok olmaz: ab:cop = {v, o:[{id, z (silinme), tur: vg | ak | abk | bz, ad, …veri}]}, 30 gün sonra kendiliğinden gider.
  // Dış işaretin (uygulama yazısı / çizimi, sayfa çizimi, kırp defteri) klasörü: ab:not-kat = {v, e:{satır kimliği: klasör}}; vurgu / not: o.kat.
  // Eşitleme bu anahtarları üç yollu birleştirir (ortak/esitle.js, React ucYol.ts): silinen başka cihazdan geri gelmez.
  const COP = 'ab:cop', COP_GUN = 30, NKAT = 'ab:not-kat', GOR = 'ab:gorunum';
  const jOku = (k, v0) => { try { const v = JSON.parse(oku(k) || 'null'); return v == null ? v0 : v; } catch (e) { return v0; } };
  // aynı belgedeki dinleyiciler (uygulama kalemi, ortak/kalem.js, beyaz.js) bellekteki kopyayı tazelesin; tazelemezse silinen geri yazılır
  const duyur = (k) => { try { window.dispatchEvent(new StorageEvent('storage', { key: k, newValue: oku(k), storageArea: localStorage, url: location.href })); } catch (e) { /* yok */ } };
  const ozetS = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
  const akImza = (r, o) => 'ak:' + r + ':' + ozetS(JSON.stringify(o));
  const copAdVg = (o) => (o.t === 'n' ? (o.f ? 'Fotoğraflı not: ' : 'Not: ') : 'Vurgu: ') + tek(ozet(o)).slice(0, 80);
  function copOku() { const v = jOku(COP, null); return v && Array.isArray(v.o) ? v : { v: 1, o: [] }; }
  function copSon(x) { if (x && x.tur === 'vg' && x.o && x.o.f && !bul(x.o.id)) { try { FDB.sil(x.o.id).catch(() => {}); } catch (e) { /* yok */ } } } // kalıcı silinen notun fotoğrafı
  function copYaz(C) {
    const sinirZ = Date.now() - COP_GUN * 864e5, kalan = [];
    for (const x of C.o) { if (!x) continue; if ((+x.z || 0) > sinirZ && kalan.length < 400) kalan.push(x); else copSon(x); }
    C.o = kalan; yaz(COP, kalan.length ? JSON.stringify(C) : null);
    if (PANEL) PANEL.yaz();
  }
  function copa(x) { const C = copOku(); x.id = yeniKimlik(); x.z = Date.now(); C.o.unshift(x); copYaz(C); return x.id; }
  function copCikar(id) { if (!id) return null; const C = copOku(), i = C.o.findIndex((x) => x && x.id === id); if (i < 0) return null; const [x] = C.o.splice(i, 1); copYaz(C); return x; }
  function copGeri(id) {
    const x = copCikar(id); if (!x) return false;
    if (x.tur === 'vg') { if (x.o && !bul(x.o.id)) { DEPO.o.push(x.o); izYaz(x.o.id, false); stil(); azYaz(); sakla(); bagla(true); } return true; }
    if (x.tur === 'ak' || x.tur === 'abk') {
      const v = jOku(x.k, null), V = v && Array.isArray(v.o) ? v : { v: x.tur === 'ak' ? 2 : 1, o: [] };
      const var0 = new Set(V.o.map((q) => JSON.stringify(q)));
      (x.L || []).forEach((q) => { if (!var0.has(JSON.stringify(q))) V.o.push(q); });
      if (x.tur === 'abk' && Array.isArray(V.x) && V.x.length) { const t = Date.now(); (x.L || []).forEach((q) => { if (q && q.i != null) V.x.push({ i: q.i, t, x: 0 }); }); }
      yaz(x.k, JSON.stringify(V)); duyur(x.k);
    } else if (x.tur === 'bz') {
      const a = jOku(x.k, null); let b = null; try { b = JSON.parse(x.v); } catch (e) { b = null; }
      if (!a) yaz(x.k, x.v);
      else if (Array.isArray(a.s) && b && Array.isArray(b.s)) { const ids = new Set(a.s.map((p) => p && p.i)); b.s.forEach((p) => { if (p && !ids.has(p.i)) a.s.push(p); }); yaz(x.k, JSON.stringify(a)); }
      duyur(x.k);
    }
    DIS = disDepo(); if (PANEL) PANEL.yaz(); gorUygula();
    return true;
  }
  function copKalici(id) { const x = copCikar(id); if (x) copSon(x); return !!x; }
  function copBosalt() { const C = copOku(); C.o.forEach(copSon); yaz(COP, null); if (PANEL) PANEL.yaz(); }
  // dış işareti sil (çöp kutusuna): uygulama yazısı / uygulama çizimleri / sayfa çizim grubu / kırp defteri
  function disSil(id) {
    const o = disBul(id); if (!o || !o.k) return false;
    let cop = null;
    if (o.dis === 'bz') {
      const v = oku(o.k); if (v == null) return false;
      cop = copa({ tur: 'bz', k: o.k, v, ad: o.n + ' kırpılmış / yeni sayfa · ' + (o.p || '') });
      yaz(o.k, null); duyur(o.k);
      try { const B = window.AbBeyaz; if (B && B.acik && B.acik() && B.kapat) B.kapat(); } catch (e) { /* yok */ }
    } else {
      const v = jOku(o.k, null); if (!v || !Array.isArray(v.o)) return false;
      let L = [];
      if (o.dis === 'ak') {
        if (o.t === 'n') { const j = v.o.findIndex((q) => q && q.t === 'm' && akImza(o.r, q) === o.id); if (j < 0) return false; L = v.o.splice(j, 1); }
        else { L = v.o.filter((q) => q && q.t !== 'm' && cizIsr(q)); v.o = v.o.filter((q) => q && (q.t === 'm' || !cizIsr(q))); } // K8: satır yalnız işaretli çizimleri gösterir → yalnız onlar çöpe gider
      } else {
        const h = o.h || '';
        L = v.o.filter((q) => q && (q.h || '') === h && cizIsr(q)); v.o = v.o.filter((q) => !(q && (q.h || '') === h && cizIsr(q))); // K8: işaretsiz (gizli katmandaki) çizgiye dokunulmaz
        if (L.length && (esitlemeVar() || (Array.isArray(v.x) && v.x.length))) { const t = Date.now(); v.x = (Array.isArray(v.x) ? v.x : []).concat(L.filter((q) => q.i != null).map((q) => ({ i: q.i, t, x: 1 }))); }
      }
      if (!L.length) return false;
      cop = copa({ tur: o.dis, k: o.k, L, ad: (o.t === 'n' ? '«' + tek(o.m).slice(0, 60) + '»' : L.length + ' kalem çizgisi') + ' · ' + (o.p || '') });
      yaz(o.k, v.o.length || (Array.isArray(v.x) && v.x.length) ? JSON.stringify(v) : null); duyur(o.k);
    }
    DIS = disDepo(); if (PANEL) PANEL.yaz(); gorUygula();
    ipucu('Çöp kutusuna taşındı.', 'Geri al', () => copGeri(cop));
    return true;
  }
  // ---------- eşitleme durum satırı (Notlarım paneli altı; esitle.js ec2: AbEsitle.acik / durum / simdi, olay ab-esitle) ----------
  let ES_SUR = false;
  const esOnce = (z) => { const s = Math.max(0, Math.round((Date.now() - (+z || 0)) / 1000)); return s < 45 ? 'az önce' : s < 3600 ? Math.round(s / 60) + ' dk önce' : s < 86400 ? Math.round(s / 3600) + ' sa önce' : Math.round(s / 86400) + ' gün önce'; };
  function esSatir() {
    const E = window.AbEsitle; if (!E || typeof E.acik !== 'function') return '';
    let a = false, d = null; try { a = !!E.acik(); d = typeof E.durum === 'function' ? E.durum() : null; } catch (_) { return ''; }
    if (!a) return '<span>Bu cihazda eşitleme kapalı · uygulamada Ayarlar › Otomatik eşitleme</span>';
    if (ES_SUR) return '<span>Eşitleniyor…</span>';
    const dug = (ad) => `<button type="button" data-a="esitle">${ad}</button>`;
    if (!d) return '<span>Henüz eşitlenmedi</span>' + dug('Şimdi eşitle');
    return d.ok ? `<span>Eşitlendi · ${esOnce(d.z)}</span>` + dug('Şimdi eşitle') : `<span>Eşitlenemedi${d.n ? ' · ' + esc(String(d.n).slice(0, 80)) : ''}</span>` + dug('Yeniden dene');
  }
  function esTazele() { const el = document.querySelector('.abv-p-es'); if (!el) return; const h = esSatir(); el.innerHTML = h; el.hidden = !h; }
  function esSimdi() {
    const E = window.AbEsitle; if (!E || typeof E.simdi !== 'function' || ES_SUR) return;
    ES_SUR = true; esTazele();
    let s; try { s = Promise.resolve(E.simdi()); } catch (_) { s = Promise.resolve(); }
    s.catch(() => {}).then(() => { ES_SUR = false; esTazele(); });
  }
  addEventListener('ab-esitle', esTazele);
  function nkOku() { const v = jOku(NKAT, null); return v && v.e && typeof v.e === 'object' && !Array.isArray(v.e) ? v : { v: 1, e: {} }; }
  function klasorVer(id, ad) { // ad '' = otomatik (ders / bölüm)
    ad = tek(ad).slice(0, 60);
    const o = bul(id);
    if (o) { if (ad) katVer(id, ad); else { o.kat = ''; sakla(); } return true; }
    const N = nkOku(); if (ad) { N.e[id] = ad; katEkle(ad); } else delete N.e[id];
    yaz(NKAT, JSON.stringify(N)); if (PANEL) PANEL.yaz(); return true;
  }
  // kırp defterini aç: o sayfaya git, defter orada açılır (oturum isteği ab:beyaz-ac)
  const bzYol = () => location.pathname.replace(/index\.html?$/i, '') + (location.hash.startsWith('#/') ? location.hash : '');
  function bzAc(k) {
    let n = 0;
    const dene = () => { const K = window.AbKalem; if ('ab:beyaz:' + bzYol() === k && K && typeof K.beyaz === 'function') { try { K.beyaz(); } catch (e) { /* yok */ } return; } if (++n < 48) setTimeout(dene, 250); };
    dene();
  }
  // GÖRÜNÜM KATMANLARI: bu sayfada vurgular / notlar / çizimler ayrı ayrı gizlenir (silinmez). «Sayfalar temiz açılsın» = her sayfa gizli açılır,
  // köşede «N işaret gizli · Göster» çipi durur. Seçim sekme oturumunda sayfa başına (ab:gor:<adres>), kural kalıcı (ab:gorunum).
  const GZ = { v: 'abv-gz-v', n: 'abv-gz-n', c: 'abv-gz-c' };
  const gorAyar = () => { const a = jOku(GOR, null); return a && typeof a === 'object' ? a : { temiz: 0 }; };
  const gorAnahtar = () => 'ab:gor:' + adresAl();
  function gorDurum() {
    let s = null; try { s = JSON.parse(okuS(gorAnahtar()) || 'null'); } catch (e) { s = null; }
    if (s && typeof s === 'object') return { v: s.v ? 1 : 0, n: s.n ? 1 : 0, c: s.c ? 1 : 0 };
    const t = gorAyar().temiz ? 0 : 1; return { v: t, n: t, c: t };
  }
  function sayfaCizimSay() {
    let n = 0;
    const r = location.hash.startsWith('#/') ? location.hash.slice(2) : '';
    if (r) { for (const rr of [r, (() => { try { return decodeURIComponent(r); } catch (e) { return r; } })()]) { const v = jOku('ak-not:' + rr, null); if (v && Array.isArray(v.o)) { n += v.o.length; break; } } }
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('abk:' + location.pathname)) { const v = jOku(k, null); if (v && Array.isArray(v.o)) n += v.o.length; } } } catch (e) { /* yok */ }
    return n;
  }
  let GCIP = null;
  function gorUygula() {
    if (!ANA) return;
    const s = gorDurum();
    Object.keys(GZ).forEach((k) => H.classList.toggle(GZ[k], !s[k]));
    try { boya(); } catch (e) { /* yok */ }
    const gizli = !s.v || !s.n || !s.c;
    let n = 0; if (gizli) { if (!s.v) for (const c of CANLI.values()) if (c.o.t !== 'n') n++; if (!s.n) for (const c of CANLI.values()) if (c.o.t === 'n') n++; if (!s.c) n += sayfaCizimSay(); }
    if (!n) { if (GCIP) GCIP.hidden = true; return; }
    stil();
    if (!GCIP || !GCIP.isConnected) {
      GCIP = d.createElement('button'); GCIP.type = 'button'; GCIP.className = 'abv-gcip abv-ui';
      GCIP.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); yazS(gorAnahtar(), JSON.stringify({ v: 1, n: 1, c: 1 })); gorUygula(); if (PANEL) PANEL.yaz(); });
      d.body.appendChild(GCIP);
    }
    GCIP.textContent = '◐ ' + n + ' işaret gizli · Göster'; GCIP.title = 'Bu sayfadaki işaretler gizli (silinmedi). Dokun: bu sayfada göster. Notlarım › Görünüm’den ayarlanır.';
    GCIP.hidden = false;
  }
  function gorVer(k, acik) { const s = gorDurum(); s[k] = acik ? 1 : 0; yazS(gorAnahtar(), JSON.stringify(s)); gorUygula(); if (PANEL) PANEL.yaz(); }
  function temizVer(on) { const a = gorAyar(); a.temiz = on ? 1 : 0; yaz(GOR, JSON.stringify(a)); yazS(gorAnahtar(), null); gorUygula(); if (PANEL) PANEL.yaz(); }
  let DIS = { notlar: [], cizim: [], sayfa: [] };
  const disAra = (id) => DIS.notlar.find((o) => o.id === id) || DIS.cizim.find((o) => o.id === id) || (DIS.sayfa || []).find((o) => o.id === id) || null;
  const disBul = (id) => disAra(id) || ((DIS = disDepo()), disAra(id)); // üst belgeye devredilen satır: orada liste henüz okunmamış olabilir
  function disHedef(o) { if (o.dis === 'bz') return new URL(o.href); return new URL(o.dis === 'ak' ? '#/' + o.r : o.yol + (o.h ? '#' + o.h : ''), KOK); }
  function disIsaret(o) { // hedef sayfada parlatılacak yer (oturum deposu; aynı sekmedeki iframe de görür)
    if (o.dis === 'bz') { yazS('ab:beyaz-ac', o.k); return; }
    if (o.dis === 'ak') yazS('ab:vg-git2', JSON.stringify({ r: o.r, x: o.x, y: o.y, w: o.w || 0, h: o.h || 0, not: o.t === 'n' }));
    else yazS('abk:git', o.ilk || '');
  }
  function disGit(id) {
    const o = disBul(id); if (!o) return;
    if (DEVRET) { try { ustV().disGit(id); return; } catch (e) { /* üst yok */ } }
    const hedef = disHedef(o);
    disIsaret(o);
    if (hedef.pathname === location.pathname && hedef.search === location.search) {
      if (o.dis === 'bz' && location.hash === hedef.hash) { yazS('ab:beyaz-ac', null); bzAc(o.k); return; }
      if (location.hash !== hedef.hash) { location.hash = hedef.hash; if (o.dis === 'bz') { yazS('ab:beyaz-ac', null); setTimeout(() => bzAc(o.k), 80); } }
      else if (o.dis === 'ak') akParlat();
      else { try { window.AbKalem && window.AbKalem.goster && window.AbKalem.goster(o.ilk); } catch (e) { /* yok */ } }
    } else location.href = hedef.href;
  }
  function disPencere(id) {
    const o = disBul(id); if (!o) return false;
    if (DEVRET) { try { return ustV().disPencere(id); } catch (e) { /* üst yok */ } }
    disIsaret(o);
    let ad = o.p || 'İşaret'; if (ad.length > 60) ad = ad.slice(0, 59) + '…';
    pnYukle().then((AP) => {
      if (!AP) { ipucu('Pencere açılamadı.'); return; }
      AP.ac({ anahtar: `abv:pn#${++PNS}`, baslik: ad, url: disHedef(o).href, cerceveAd: 'abvd:' + o.id, w: Math.min(900, Math.round(innerWidth * 0.58)), h: Math.round(innerHeight * 0.8), yer: 'sag' });
    });
    return true;
  }
  // Akademi sayfasında (kök, #/rota) kalem notu / çizimi: sayfa çizilince yerine götür + kısa halka
  let akZ = 0;
  function akParlat(deneme) {
    let j = null; try { j = JSON.parse(okuS('ab:vg-git2') || 'null'); } catch (e) { j = null; }
    if (!j) return;
    const h = hashCoz() || '/';
    if (h !== '/' + j.r) return;
    const main = d.querySelector('.ak-main');
    if (!main) { if ((deneme || 0) < 30) { clearTimeout(akZ); akZ = setTimeout(() => akParlat((deneme || 0) + 1), 200); } return; }
    yazS('ab:vg-git2', null);
    const R = main.getBoundingClientRect(), px = R.left + scrollX + j.x, py = j.y; // Akademi kalemi: x içerik kabının soluna, y belgenin üstüne göre
    const w = Math.max(28, j.w || (j.not ? 160 : 28)), hh = Math.max(28, j.h || (j.not ? 30 : 28)), ust = j.not ? py - 22 : py;
    // sayfa yeni çizildiyse yönlendirici başa dönebilir → hedefe bir kez daha (kısa süre sonra) gidilir
    // («instant»: kökte scroll-behavior: smooth olabilir; yönlendiricinin anlık başa dönüşü yumuşak ötelemeyi keser)
    const hy = Math.max(0, ust - innerHeight / 3), git = () => { try { scrollTo({ top: hy, behavior: 'instant' }); } catch (e) { scrollTo(0, hy); } };
    const bak = () => { const en = Math.max(0, d.documentElement.scrollHeight - innerHeight); if (Math.abs(scrollY - Math.min(hy, en)) > 40) git(); };
    git(); setTimeout(bak, 350); setTimeout(bak, 800);
    stil();
    const z = d.createElement('div'); z.className = 'abv-ui abv-akh abv-parla'; z.setAttribute('aria-hidden', 'true');
    z.style.cssText = `left:${Math.round(px - 8)}px;top:${Math.round(ust - 8)}px;width:${Math.round(w + 16)}px;height:${Math.round(hh + 16)}px`;
    d.body.appendChild(z);
    setTimeout(() => z.remove(), 1900);
  }
  if (UST || !/^abv/.test(window.name || '') || /^abvd:/.test(window.name || '')) {
    addEventListener('hashchange', () => { if (okuS('ab:vg-git2')) setTimeout(akParlat, 120); });
    const ilkAk = () => { if (okuS('ab:vg-git2')) setTimeout(akParlat, 300); };
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ilkAk, { once: true }); else ilkAk();
  }
  let KATLA = false; // telefonda «Süz ve göster» katlaması açık mı (yeniden çizimde korunur)
  addEventListener('toggle', (e) => { const t = e.target; if (t && t.classList && t.classList.contains('abv-p-katla')) KATLA = t.open; }, true);
  function panelAc(sek) {
    if (DEVRET) { try { ustV().panel(sek); return; } catch (e) { /* üst yok */ } }
    stil();
    pnYukle().then((AP) => {
      if (!AP) { ipucu('İşaretlerim penceresi açılamadı.'); return; }
      if (PANEL && PANEL.var()) { if (sek) PANEL.sekme(sek); AP.odakla('abv:liste'); return; }
      // N1-1 (19 Ara): telefonda panel neredeyse tam boy (eskiden 341 px kalıyor, liste denetimlerin altında görünmüyordu)
      const dar = innerWidth < 600;
      AP.ac({ anahtar: 'abv:liste', sabit: true, telTam: true, baslik: 'İşaretlerim', w: dar ? innerWidth - 8 : 440, h: dar ? Math.round(innerHeight * 0.86) : Math.min(620, Math.round(innerHeight * 0.78)), yer: 'sol', ciz: (kap) => panelCiz(kap, sek || 'v') });
    });
  }
  // E7 (3 Ara): işaretin kaynağı yüzen pencerede (ortak/pencere.js — Ctrl + tık'ın açtığı pencereyle aynı tür); iframe adı «abvg:<id>»
  // (oradaki vurgu.js işareti bulup parlatır). İşaretlerim paneli açık kalır; yeni pencere panelin öbür yanında açılır.
  const MAC = /Mac|iPhone|iPad|iPod/.test(navigator.platform || '');
  // her istek YENİ pencere (aynı işarete ikinci tık da) — ctrltik.js Ctrl + tık kuralıyla aynı (30 Kas); sınır pencere.js ENCOK, İşaretlerim «sabit»
  let PNS = 0;
  function pencereAc(id) {
    const o = bul(id); if (!o) return false;
    if (DEVRET) { try { return ustV().pencere(id); } catch (e) { /* üst yok */ } }
    let hedef = ''; try { hedef = new URL(o.u || o.s, KOK).href; } catch (e) { return false; }
    let ad = baglamSatir(o) || o.p || ozet(o) || 'İşaret'; if (ad.length > 60) ad = ad.slice(0, 59) + '…';
    pnYukle().then((AP) => {
      if (!AP) { ipucu('Pencere açılamadı.'); return; }
      AP.ac({ anahtar: `abv:pn#${++PNS}`, baslik: ad, url: hedef, cerceveAd: 'abvg:' + id, w: Math.min(900, Math.round(innerWidth * 0.58)), h: Math.round(innerHeight * 0.8), yer: 'sag' });
    });
    return true;
  }
  // sitenin menüsünde (sağ tık / basılı tut) İşaretlerim satırı: Yerine git · Yüzen pencerede aç · Rengi değiştir
  const menuBagla = () => {
    const M = window.AbMenu, ek = M && (M.ekle || M['kay' + 'det']); if (!ek) return false; if (M.__abv) return true;
    M.__abv = true;
    ek.call(M, 'abv-satir', (h) => {
      const li = h && h.el && h.el.closest ? h.el.closest('.abv-p li[data-id]') : null; if (!li) return null;
      const id = li.dataset.id;
      if (li.dataset.dis) {
        const x = disBul(id); if (!x) return null;
        let ad2 = x.t === 'c' ? x.n + ' kalem çizimi · ' + x.p : tek(x.m); if (ad2.length > 64) ad2 = ad2.slice(0, 63) + '…';
        return { bas: { tur: x.t === 'c' ? 'Çizim' : 'Not', ad: ad2, simge: x.t === 'c' ? IK.kalem : IK.not }, bolumler: [[
          { id: 'abv-git', ad: 'Yerine git', simge: IK.git, calistir: () => disGit(id) },
          { id: 'abv-pn', ad: 'Yüzen pencerede aç', simge: IK.pn, tus: (MAC ? '⌘' : 'Ctrl') + ' + tık', calistir: () => disPencere(id) },
        ]] };
      }
      const o = bul(id); if (!o) return null;
      let ad = ozet(o); if (ad.length > 64) ad = ad.slice(0, 63) + '…';
      return { bas: { tur: o.t === 'n' ? 'Not' : 'Vurgu', ad, simge: o.t === 'n' ? IK.not : IK.vurgu }, bolumler: [[
        { id: 'abv-git', ad: 'Yerine git', simge: IK.git, calistir: () => git(id) },
        { id: 'abv-pn', ad: 'Yüzen pencerede aç', simge: IK.pn, tus: (MAC ? '⌘' : 'Ctrl') + ' + tık', calistir: () => pencereAc(id) },
        { id: 'abv-renk', ad: 'Rengi değiştir', simge: IK.renk, calistir: () => renkVer(id, ((o.c || 0) + 1) % RENK.length) },
      ]] };
    }, { oncelik: 95 });
    return true;
  };
  if (!menuBagla()) d.addEventListener('abmenu-hazir', menuBagla, { once: true });
  function panelCiz(kap, sek0) {
    let sek = sek0, q = '', bu = false, dr = '', kn = '', IFG = null; const ef = new Set(), ACIK = new Set(); // ef: etiket süzgeci (biri bile varsa geçer) · dr: ders/kategori · kn: konu başlığı
    kap.classList.add('abv-p'); kap.setAttribute('data-abmenu', 'yok'); // KE: satırlarda sitenin basılı tut menüsü yerine Notlarım menüsü (ortak/not-menu.js)
    const yazF = () => {
      DIS = disDepo();
      const V = DEPO.o.filter((o) => o.t !== 'n'), N = DEPO.o.filter((o) => o.t === 'n').concat(DIS.notlar), C = DIS.cizim, S = DIS.sayfa, CP = copOku().o, NK = nkOku().e;
      const K = anahtarlar();
      let L = (sek === 'n' ? N : sek === 'c' ? C : sek === 's' ? S : sek === 'x' ? [] : sek === 't' ? V.concat(N) : V).slice();
      if (bu) L = L.filter((o) => K.has(o.s));
      const dersOf = (o) => (o.dis ? NK[o.id] : o.kat) || KOD_GOR(o.d) || 'Genel', konuOf = (o) => (o.dis ? o.p || 'Sayfa' : baglamSatir(o) || o.p || 'Sayfa');
      if (q) { const k = kucuk(q); L = L.filter((o) => kucuk([ozet(o), o.b, o.sb, o.d, KOD_ES[o.d] || '', o.p, o.y, o.m, dersOf(o), etkSem(o), etkAd(o), etkL(o).includes('geri') ? 'geri bak sonra bak' : '', etkL(o).includes('coz') ? 'çözdüm çözdüklerim' : ''].join(' ')).includes(k)); }
      const L0 = L, esay = {}; L0.forEach((o) => etkL(o).forEach((k) => { esay[k] = (esay[k] || 0) + 1; }));
      const DR = [...new Set(L0.map(dersOf))].sort((a, b) => a.localeCompare(b, 'tr'));
      // N1-8: derse göre kendiliğinden oluşan klasör «Ders: MTO 302E» diye görünür (yalnız gösterim; depo ve süzgeç değeri ders kodu)
      const OTO = new Set(L0.filter((o) => !(o.dis ? NK[o.id] : o.kat) && KOD_GOR(o.d)).map((o) => KOD_GOR(o.d))), lab = (x) => (OTO.has(x) ? 'Ders: ' + x : x);
      if (dr && !DR.includes(dr)) dr = '';
      const KN = [...new Set(L0.filter((o) => !dr || dersOf(o) === dr).map(konuOf))].sort((a, b) => a.localeCompare(b, 'tr'));
      if (kn && !KN.includes(kn)) kn = '';
      if (ef.size) L = L.filter((o) => etkL(o).some((k) => ef.has(k)));
      if (dr) L = L.filter((o) => dersOf(o) === dr);
      if (kn) L = L.filter((o) => konuOf(o) === kn);
      const etkGoster = sek === 'v' || sek === 'n' || sek === 't';
      const suz = sek === 'x' ? '' : `<div class="abv-p-suz">${etkGoster ? `<span class="abv-p-et" role="group" aria-label="Etikete göre süz">${ETK.filter(([k]) => esay[k] || ef.has(k)).map(([k, sm, ad]) => `<button type="button" data-ef="${k}" aria-pressed="${ef.has(k)}" title="${esc(ad)}" aria-label="${esc(ad.split(':')[0])} (${esay[k] || 0})">${sm} ${ETK_KISA[k] || ''}<small>${esay[k] || 0}</small></button>`).join('')}</span>` : ''}`
        + `<select class="abv-p-dr" aria-label="Klasöre / derse göre süz"><option value="">Tüm klasörler</option>${DR.map((x) => `<option value="${esc(x)}"${x === dr ? ' selected' : ''}>${esc(lab(x))}</option>`).join('')}</select>`
        + `<select class="abv-p-kn" aria-label="Konu başlığına göre süz"><option value="">Tüm konu başlıkları</option>${KN.map((x) => `<option${x === kn ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></div>`;
      L.sort((a, b) => (b.z || 0) - (a.z || 0));
      const varL = new Set(L.map((o) => o.id)), COC = new Map();
      L = L.filter((o) => { if (o.ust && varL.has(o.ust) && o.ust !== o.id) { if (!COC.has(o.ust)) COC.set(o.ust, []); COC.get(o.ust).push(o); return false; } return true; });
      DEPO.o.forEach((o) => { if (o.ust && varL.has(o.ust) && !varL.has(o.id) && o.ust !== o.id) { if (!COC.has(o.ust)) COC.set(o.ust, []); COC.get(o.ust).push(o); } }); // öbür sekmeden (not ↔ vurgu) alt öğeler
      COC.forEach((X) => X.sort((a, b) => (a.z || 0) - (b.z || 0)));
      const G = new Map();
      for (const o of L) { const g = dersOf(o); if (!G.has(g)) G.set(g, new Map()); const A = G.get(g), a = o.dis ? o.p || 'Sayfa' : baglamSatir(o) || o.p || 'Sayfa'; if (!A.has(a)) A.set(a, []); A.get(a).push(o); }
      // 16 Ara: her satırda Klasör + Sil (dış işaretler dahil); silinen çöp kutusuna gider
      const ktD = `<button type="button" data-a="kat" title="Klasöre koy" aria-label="Klasöre koy">${IK.klasor}</button>`;
      const silD = `<button type="button" data-a="sil" title="Sil (çöp kutusuna; ${COP_GUN} gün geri getirilir)" aria-label="Sil">${IK.sil}</button>`;
      const gitBas = `title="Yerine git · ${MAC ? '⌘' : 'Ctrl'} + tık, ${MAC ? '⌘' : 'Ctrl'} + Enter ya da orta tık: yüzen pencerede"`;
      const isrEm = (o) => (o.ei || []).map((k) => { const t = isrTanim(k); return t && t.emoji ? t.emoji : ''; }).join('');
      const disBas = (o) => (o.t === 'c' ? IK.kalem + esc((isrEm(o) ? isrEm(o) + ' ' : '') + o.n + ' işaretli çizim') : o.t === 'b' ? IK.kirp + esc(o.n + ' sayfa · kırpılmış / yeni sayfa') : esc(tek(o.m).slice(0, 220)));
      const disAlt = (o) => [o.t === 'n' ? 'kalem yazısı' : '', o.t === 'b' ? 'dokun: o sayfada defter açılır' : '', NK[o.id] ? '📁 ' + NK[o.id] : '', tarih(o.z)].filter(Boolean).join(' · ');
      const disSatir = (o) => `<li data-id="${esc(o.id)}" data-dis="${esc(o.dis)}"><button type="button" class="abv-p-git" ${gitBas}><span class="abv-cz" style="--r:${o.t === 'c' ? '#64748b' : o.t === 'b' ? '#7c3aed' : RENK[0][0]}"></span><span><b>${disBas(o)}</b>${((k) => (k ? `<small>${esc(k)}</small>` : ''))(disAlt(o))}</span></button>${ktD}${silD}</li>`;
      const satir = (o) => o.dis ? disSatir(o) : `<li data-id="${esc(o.id)}"><span class="abv-p-tut" title="Tut ve sürükle: başka bir satırın üstüne bırak → onun alt grubu olur · en üstteki şeride bırak → alt gruptan çıkar" aria-hidden="true">⠿</span><button type="button" class="abv-p-git" ${gitBas}><span class="abv-cz" style="--r:${RENK[sinir(o.c || 0, 0, 4)][0]}"></span><span><b>${etkSem(o) ? `<em class="abv-p-e" title="${esc(etkAd(o))}">${esc(etkSem(o))}</em>` : ''}${esc(ozet(o))}</b>${o.f ? `<img class="abv-p-foto" data-foto="${esc(o.id)}" alt="Notun fotoğrafı">` : ''}${formulCiz(o)}<small>${esc([o.t === 'n' ? TURAD[o.kn || o.k] || '' : '', o.t === 'n' && o.y ? '«' + bagTemiz(o.y, 70) + '»' : '', o.kat ? '📁 ' + o.kat : '', tarih(o.zd || o.z)].filter(Boolean).join(' · '))}</small></span></button>`
        + `<button type="button" class="abv-rn" data-a="renk" title="Rengi değiştir" aria-label="Rengi değiştir"><i style="--r:${RENK[sinir(o.c || 0, 0, 4)][0]}"></i></button>${ktD}${silD}${COC.has(o.id) ? `<details class="abv-p-alt"${ACIK.has(o.id) ? ' open' : ''}><summary>${COC.get(o.id).length} alt işaret</summary><ul>${COC.get(o.id).map(satir).join('')}</ul></details>` : ''}</li>`;
      // çöp kutusu satırları
      const copTur = { vg: 'Vurgu / not', ak: 'Uygulama yazısı / çizimi', abk: 'Sayfa çizimi', bz: 'Kırpılmış / yeni sayfa' };
      const copSatir = (x) => { const kalan = Math.max(0, Math.ceil(COP_GUN - (Date.now() - (+x.z || 0)) / 864e5)); return `<li data-cop="${esc(x.id)}"><span class="abv-p-git abv-p-copa"><span class="abv-cz" style="--r:#94a3b8"></span><span><b>${esc(x.ad || copTur[x.tur] || 'İşaret')}</b><small>${esc([copTur[x.tur] || '', 'silindi ' + tarih(x.z), kalan + ' gün sonra kendiliğinden gider'].filter(Boolean).join(' · '))}</small></span></span><button type="button" class="abv-p-yazili" data-a="geri" title="Yerine geri getir">Geri getir</button><button type="button" data-a="kalici" title="Kalıcı sil (geri dönmez)" aria-label="Kalıcı sil">${IK.x}</button></li>`; };
      const copQ = q ? CP.filter((x) => kucuk(x.ad || '').includes(kucuk(q))) : CP;
      const bosMetin = sek === 'c' ? '<b>Henüz kalem çizimi yok.</b><br>Kalemle (ya da araç düğmesindeki kalemle) sayfaya çiz; çizimler sayfa sayfa burada listelenir.'
        : sek === 's' ? '<b>Henüz kırpılmış sayfa yok.</b><br>✂ Kırp ile sayfanın bir bölümünü seç → «Yeni sayfada aç». O defter burada listelenir: açarsın, klasöre koyarsın ya da silersin.'
        : sek === 'n' ? '<b>Henüz not yok.</b><br>Masada tekerleğe (orta tuşa) tıkla: tıkladığın yere not kutusu açılır. Telefonda araç düğmesi → «Not».'
        : '<b>Henüz vurgu yok.</b><br>Masada sağ tuşu basılı tut (~0,4 sn) ve sürükle; bırakınca metne, formüle ya da şekle oturur. Telefonda araç düğmesi → «Vurgula».';
      const govde = sek === 'i' ? '<div class="abv-p-ifade"></div>' : sek === 'x'
        ? (copQ.length ? `<p class="abv-p-not">Silinenler ${COP_GUN} gün burada durur; «Geri getir» yerine koyar.</p><ul>${copQ.map(copSatir).join('')}</ul><div class="abv-p-dugler"><button type="button" class="abv-p-yazili${kap.dataset.bos === '1' ? ' abv-p-tehlike' : ''}" data-a="bosalt">${kap.dataset.bos === '1' ? 'Emin misin? Hepsi kalıcı silinir' : 'Çöpü boşalt'}</button></div>`
          : `<p class="abv-p-bos"><b>Çöp kutusu boş.</b><br>Sildiğin vurgu, not, çizim ve kırpılmış sayfalar ${COP_GUN} gün burada durur; istersen geri getirirsin.</p>`)
        : L.length ? [...G].map(([g, A]) => `<details open><summary>${esc(lab(g))} <small>${[...A.values()].reduce((s, x) => s + x.length, 0)}</small></summary>${[...A].map(([a, X]) => `<h4>${esc(a)}</h4><ul>${X.map(satir).join('')}</ul>`).join('')}</details>`).join('')
          : `<p class="abv-p-bos">${q || bu || ef.size || dr || kn ? 'Bu süzgeçle eşleşen yok.' : bosMetin}</p>`;
      // GÖRÜNÜM: bu sayfada hangi katman görünsün (silmeden gizle) + «Sayfalar temiz açılsın»
      const gd = gorDurum(), ga = gorAyar();
      const gor = `<div class="abv-p-gor" role="group" aria-label="Bu sayfada göster"><span>Bu sayfada göster</span>${[['v', 'Vurgular'], ['n', 'Notlar'], ['c', 'Çizimler']].map(([k, a]) => `<button type="button" data-gor="${k}" aria-pressed="${!!gd[k]}" title="${gd[k] ? 'Görünüyor · dokun: gizle (silinmez)' : 'Gizli · dokun: göster'}">${gd[k] ? '◉' : '○'} ${a}</button>`).join('')}<label title="Açtığın her sayfa işaretleri gizli açılır; köşedeki «Göster» çipiyle açarsın. İşaretlerin hepsi burada durur."><input type="checkbox" data-temiz${ga.temiz ? ' checked' : ''}> Sayfalar temiz açılsın</label></div>`;
      const sekB = (s, ik, ad, n, ek) => `<button type="button" role="tab" data-s="${s}" aria-selected="${s === 'v' ? !['n', 'c', 't', 's', 'x', 'i'].includes(sek) : sek === s}"${ek || ''}>${ik}${ad}<small>${n}</small></button>`;
      kap.innerHTML = `<div class="abv-p-ust"><div class="abv-p-sek" role="tablist">${sekB('v', IK.vurgu, 'Vurgular', V.length)}${NOT_ACIK ? sekB('n', IK.not, 'Notlar', N.length) + sekB('t', '', 'Tümü', V.length + N.length, ' title="Vurgular ve notlar bir arada: birini öbürünün altına sürükleyebilirsin"') : ''}${sekB('i', '', 'İfadeler', window.AbIsaret && window.AbIsaret.ifadeSay ? window.AbIsaret.ifadeSay() : 0, ' title="Simge bıraktığın bloklar"')}${sekB('c', IK.kalem, 'Çizimler', C.length)}${sekB('s', IK.kirp, 'Sayfalar', S.length, ' title="Kırpılmış bölgeler ve yeni sayfalar (defterler)"')}${sekB('x', IK.sil, 'Çöp', CP.length, ' title="Silinenler 30 gün burada"')}</div><input class="abv-p-ara" type="search" placeholder="Süz" aria-label="İşaretlerde süz" value="${esc(q)}">${sek === 'x' ? '' : `<label class="abv-p-bu"><input type="checkbox"${bu ? ' checked' : ''}> Yalnız bu sayfa</label>`}</div>${sek === 'i' ? '' : innerWidth < 600 ? `<details class="abv-p-katla"${KATLA || q || bu || ef.size || dr || kn ? ' open' : ''}><summary>Süz ve göster ▾</summary>${gor}${suz}</details>` : gor + suz}<div class="abv-p-gov">${etkGoster && L.length ? '<div class="abv-p-cik">⇱ Buraya bırak: alt gruptan çıkar</div>' : ''}${govde}</div><div class="abv-p-es" role="status" aria-live="polite"${esSatir() ? '' : ' hidden'}>${esSatir()}</div>`;
      if (IFG) { IFG.sil(); IFG = null; }
      if (sek === 'i') { const y = kap.querySelector('.abv-p-ifade'); if (y && window.AbIsaret && window.AbIsaret.gorunum) IFG = window.AbIsaret.gorunum(y, { ara: q, bu }); }
      kap.querySelectorAll('img[data-foto]').forEach((im) => { FDB.al(im.dataset.foto).then((v) => { if (v && im.isConnected) im.src = typeof v === 'string' ? v : URL.createObjectURL(v); else im.remove(); }).catch(() => im.remove()); });
      const kmId = kap.dataset.kmSec || '';
      if (kmId) {
        const li = [...kap.querySelectorAll('li[data-id]')].find((x) => x.dataset.id === kmId);
        if (!li) kap.dataset.kmSec = '';
        else {
          const o = bul(kmId), cur = o ? o.kat || '' : NK[kmId] || '';
          const A = [...new Set([...katlar(), ...DR.filter((x) => x !== 'Genel')])].sort((a, b) => a.localeCompare(b, 'tr'));
          li.insertAdjacentHTML('beforeend', `<div class="abv-p-km" role="group" aria-label="Klasör seç">${A.map((x) => `<button type="button" data-km="${esc(x)}" aria-pressed="${x === cur}">📁 ${esc(x)}</button>`).join('')}<button type="button" data-km="" aria-pressed="${!cur}">↺ Otomatik (derse göre)</button><span class="abv-p-kmy"><input type="text" maxlength="60" placeholder="Yeni klasör adı" aria-label="Yeni klasör adı"><button type="button" data-kmy="1">Ekle</button></span></div>`);
        }
      }
    };
    // 7 Ara (3): TUT-SÜRÜKLE-BIRAK ile alt grup — vurgu da not da (karışık): ⠿ tutamağını başka satırın üstüne bırak → onun altına;
    // üstteki «alt gruptan çıkar» şeridine bırak → üst düzeye. Fare, kalem, parmak (pointer olayları; tutamakta touch-action:none).
    kap.addEventListener('toggle', (e) => { const t = e.target; if (!t.classList || !t.classList.contains('abv-p-alt')) return; const li = t.closest('li[data-id]'); if (li) { if (t.open) ACIK.add(li.dataset.id); else ACIK.delete(li.dataset.id); } }, true);
    let SUR = null;
    const surBitir = () => { if (!SUR) return; if (SUR.hay) SUR.hay.remove(); kap.classList.remove('abv-p-surukle'); kap.querySelectorAll('.abv-p-hedef, .abv-p-tasinan').forEach((x) => x.classList.remove('abv-p-hedef', 'abv-p-tasinan')); SUR = null; };
    const gezinKap = () => { for (let x = kap; x && x !== d.documentElement; x = x.parentElement) { const c = getComputedStyle(x); if (x.scrollHeight > x.clientHeight + 2 && /auto|scroll/.test(c.overflowY)) return x; } return null; };
    kap.addEventListener('pointerdown', (e) => {
      const h = e.target.closest('.abv-p-tut'); if (!h || e.button > 0) return;
      const li = h.closest('li[data-id]'); if (!li || !bul(li.dataset.id)) return;
      e.preventDefault(); e.stopPropagation();
      SUR = { id: li.dataset.id, li, x: e.clientX, y: e.clientY, akt: false, hedef: null, cik: false, sc: gezinKap() };
      try { h.setPointerCapture(e.pointerId); } catch (x) { /* yok */ }
    });
    kap.addEventListener('pointermove', (e) => {
      if (!SUR) return;
      if (!SUR.akt) {
        if (Math.hypot(e.clientX - SUR.x, e.clientY - SUR.y) < 6) return;
        SUR.akt = true; kap.classList.add('abv-p-surukle'); SUR.li.classList.add('abv-p-tasinan');
        const hy = d.createElement('div'); hy.className = 'abv-ui abv-p-hay'; const b = SUR.li.querySelector('.abv-p-git b'); hy.textContent = '⤷ ' + (b ? b.textContent : '').slice(0, 70); d.body.appendChild(hy); SUR.hay = hy;
      }
      SUR.hay.style.transform = `translate(${Math.round(e.clientX + 14)}px,${Math.round(e.clientY + 10)}px)`;
      const el = d.elementFromPoint(e.clientX, e.clientY);
      let li = el && el.closest && el.closest('li[data-id]'); const cik = !!(el && el.closest && el.closest('.abv-p-cik'));
      if (li && (li.dataset.dis || li.dataset.id === SUR.id || soyMu(li.dataset.id, SUR.id) || !kap.contains(li))) li = null;
      const hid = li ? li.dataset.id : null;
      if (hid !== SUR.hedef || cik !== SUR.cik) { kap.querySelectorAll('.abv-p-hedef').forEach((x) => x.classList.remove('abv-p-hedef')); if (li) li.classList.add('abv-p-hedef'); const c = kap.querySelector('.abv-p-cik'); if (c && cik) c.classList.add('abv-p-hedef'); SUR.hedef = hid; SUR.cik = cik; }
      const sc = SUR.sc; if (sc) { const r = sc.getBoundingClientRect(); if (e.clientY < r.top + 44) sc.scrollTop -= 14; else if (e.clientY > r.bottom - 44) sc.scrollTop += 14; }
    });
    kap.addEventListener('pointerup', () => {
      if (!SUR) return; const S = SUR;
      if (S.akt) {
        const o = bul(S.id);
        if (o && S.hedef && !soyMu(S.hedef, S.id)) { o.ust = S.hedef; ACIK.add(S.hedef); sakla(); ipucu('Alt gruba eklendi.'); }
        else if (o && S.cik && o.ust) { o.ust = ''; sakla(); ipucu('Alt gruptan çıkarıldı.'); }
      }
      surBitir(); if (S.akt) yazF();
    });
    kap.addEventListener('pointercancel', surBitir);
    kap.addEventListener('click', (e) => {
      const s = e.target.closest('[data-s]'); if (s) { sek = s.dataset.s; kap.dataset.kmSec = ''; kap.dataset.bos = ''; yazF(); return; }
      // 16 Ara (not düzeni): görünüm · çöp kutusu · klasör menüsü
      const gb = e.target.closest('[data-gor]'); if (gb) { gorVer(gb.dataset.gor, gb.getAttribute('aria-pressed') !== 'true'); return; }
      const cpL = e.target.closest('li[data-cop]');
      if (cpL) { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'geri') { if (copGeri(cpL.dataset.cop)) ipucu('Yerine geri geldi.'); } else if (b.dataset.a === 'kalici') copKalici(cpL.dataset.cop); return; }
      if (e.target.closest('[data-a="esitle"]')) { esSimdi(); return; }
      const bo = e.target.closest('[data-a="bosalt"]');
      if (bo) { if (kap.dataset.bos === '1') { kap.dataset.bos = ''; copBosalt(); ipucu('Çöp kutusu boşaltıldı.'); } else { kap.dataset.bos = '1'; yazF(); setTimeout(() => { if (kap.dataset.bos === '1') { kap.dataset.bos = ''; if (kap.isConnected) yazF(); } }, 4000); } return; }
      const km = e.target.closest('[data-km]');
      if (km) { const id = kap.dataset.kmSec; kap.dataset.kmSec = ''; klasorVer(id, km.dataset.km); yazF(); ipucu(km.dataset.km ? '«' + km.dataset.km + '» klasörüne kondu.' : 'Klasör: otomatik (derse göre).'); return; }
      const kmy = e.target.closest('[data-kmy]');
      if (kmy) { const inp = kmy.parentElement.querySelector('input'), ad = tek(inp && inp.value); if (!ad) { if (inp) inp.focus(); return; } const id = kap.dataset.kmSec; kap.dataset.kmSec = ''; klasorVer(id, ad); yazF(); ipucu('«' + ad + '» klasörüne kondu.'); return; }
      const ec = e.target.closest('[data-ef]'); if (ec) { const k = ec.dataset.ef; if (ef.has(k)) ef.delete(k); else ef.add(k); yazF(); return; }
      const li = e.target.closest('li[data-id]'); if (!li) return;
      const id = li.dataset.id, a = e.target.closest('button');
      if (!a) return;
      if (a.dataset.a === 'kat') { kap.dataset.kmSec = kap.dataset.kmSec === id ? '' : id; yazF(); const g = kap.querySelector('.abv-p-km input'); if (g && !dokunmatik()) g.focus(); return; }
      if (a.dataset.a === 'sil') { if (li.dataset.dis) disSil(id); else sil(id); return; }
      if (a.dataset.a === 'renk') { const o = bul(id); if (o) renkVer(id, ((o.c || 0) + 1) % RENK.length); return; }
      if (a.classList.contains('abv-p-git')) {
        if (li.dataset.dis) { if (e.ctrlKey || e.metaKey) { e.preventDefault(); disPencere(id); } else disGit(id); return; }
        if (e.ctrlKey || e.metaKey) { e.preventDefault(); pencereAc(id); } else git(id);
      }
    });
    // E7: orta tık (tekerlek) → yüzen pencere; otomatik gezinme başlamasın
    kap.addEventListener('mousedown', (e) => { if (e.button === 1 && e.target.closest('.abv-p-git')) e.preventDefault(); });
    kap.addEventListener('auxclick', (e) => { if (e.button !== 1) return; const b = e.target.closest('.abv-p-git'), li = b && b.closest('li[data-id]'); if (!li) return; e.preventDefault(); e.stopPropagation(); if (li.dataset.dis) disPencere(li.dataset.id); else pencereAc(li.dataset.id); });
    // klavye: satırda Ctrl / ⌘ + Enter → yüzen pencere (tarayıcı bu tuşta düğmeye «click» üretmez); düz Enter eskisi gibi yerine gider
    kap.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey) || e.altKey || e.isComposing) return;
      const b = e.target.closest && e.target.closest('.abv-p-git'), li = b && b.closest('li[data-id]'); if (!li) return;
      e.preventDefault(); e.stopPropagation(); if (li.dataset.dis) disPencere(li.dataset.id); else pencereAc(li.dataset.id);
    });
    kap.addEventListener('input', (e) => { if (e.target.classList.contains('abv-p-ara')) { q = e.target.value; const p = e.target.selectionStart; yazF(); const g = kap.querySelector('.abv-p-ara'); if (g) { g.focus(); try { g.setSelectionRange(p, p); } catch (x) { /* yok */ } } } });
    kap.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.closest && e.target.closest('.abv-p-kmy')) { e.preventDefault(); const b = e.target.closest('.abv-p-kmy').querySelector('[data-kmy]'); if (b) b.click(); } });
    kap.addEventListener('change', (e) => { if (e.target.matches && e.target.matches('[data-temiz]')) { temizVer(e.target.checked); return; } if (e.target.closest('.abv-p-bu')) { bu = e.target.checked; yazF(); } else if (e.target.classList.contains('abv-p-dr')) { dr = e.target.value; kn = ''; yazF(); } else if (e.target.classList.contains('abv-p-kn')) { kn = e.target.value; yazF(); } });
    const dis = (e) => { if (!e.key || e.key === 'ab:vg') { depoOku(); yazF(); } else if (e.key.startsWith('ak-not:') || e.key.startsWith('abk:') || e.key.startsWith('ab:beyaz:') || e.key === COP || e.key === NKAT || e.key === GOR) yazF(); };
    addEventListener('storage', dis);
    PANEL = { yaz: yazF, sekme: (s) => { sek = s; yazF(); }, var: () => kap.isConnected };
    yazF(); sayfaAdYukle(() => { if (kap.isConnected) yazF(); });
    return { dur() { removeEventListener('storage', dis); PANEL = null; } };
  }

  // ---------- ortak kalem şeridine (ortak/kalem.js) kipler + menü + ayarlar ----------
  let VKIP = null;
  function kipRenk() { if (VKIP) VKIP.renk = RENK[renk][0]; }
  function kalemBagla() {
    const K = ANA && window.AbKalem; if (!K || K.__abv) return !!K;
    K.__abv = true;
    try {
      VKIP = { id: 'vurgu', ad: 'Vurgula: çiz ya da dokun (metne, formüle, şekle oturur)', ik: IK.vurgu, sira: 10, renk: RENK[renk][0], kalin: 18, isle: { bit: (e, s) => { if (s && s.p && s.p.length >= 2) kipCiz(s.p, s.tip || (e && e.pointerType) || ''); } } };
      K.kipEkle(VKIP);
      if (NOT_ACIK) K.kipEkle({ id: 'not', ad: 'Not bırak: notun gideceği yere dokun', ik: IK.not, sira: 11, iz: false, isle: { bit: (e, s) => { const n = s.p.length; notYukle((N) => N.yeni(s.p[n - 2], s.p[n - 1])); } } });
      K.menuEkle({ id: 'abv-liste', ad: 'İşaretlerim (vurgular)', ik: IK.liste, sec: () => panelAc('v') });
      if (NOT_ACIK) K.menuEkle({ id: 'abv-notlar', ad: 'Notlarım', ik: IK.not, sec: () => panelAc('n') });
      if (K.ayarEkle) {
        K.ayarEkle(['vurgusol', 'Sol tıka basılı tut: vurgula', 'Farenin sol tuşunu ~0,4 sn kıpırdatmadan basılı tutup sürükle; bırakınca metne, formüle ya da şekle oturur. Kısa tık, çift tık ve hemen sürükleyerek seçme eskisi gibi.']);
        K.ayarEkle(['secimserit', 'Dokunarak seçince şerit: Vurgula · Not · Ara · Çevir', 'Tablette ya da kalem ucuyla metin seçince seçimin altında tek dokunuşluk şerit çıkar.']);
        K.ayarEkle(['vurgusag', 'Sağ tıka basılı tut: vurgula', 'Masada sağ tuşu ~0,4 sn basılı tutup sürükle; bırakınca metne, formüle ya da şekle oturur. Tek sağ tık eskisi gibi menü.']);
        if (NOT_ACIK) K.ayarEkle(['nottik', 'Tekerlek tıkı: not bırak', 'Orta tuşla tıklanan yere bağlamını bilen not kutusu açılır (bağlarda tarayıcının yeni sekmesi kalır).']);
      }
    } catch (e) { /* kalem sürümü farklı */ }
    return true;
  }
  if (ANA) { let n = 0; const dene = () => { if (kalemBagla()) return; n++; setTimeout(dene, n < 40 ? 500 : 4000); }; dene(); }

  // ---------- başlangıç ----------
  depoOku();
  window.__abVurgu = {
    ipucu: (m, ad, fn) => ipucu(m, ad, fn),
    surum: '1', olustur, oturt, sil, renkVer, git, panel: panelAc, pencere: pencereAc, yeniden: () => bagla(true),
    liste: () => DEPO.o.map((o) => ({ ...o })), sayfa: () => [...anahtarlar()],
    canli: () => [...CANLI.values()].map((c) => ({ id: c.o.id, t: c.o.t, bagli: gecerli(c), kutu: !!(c.kutu && !c.kutu.hidden), pin: !!(c.pin && !c.pin.hidden), sabit: !!c.sabit })),
    not: (x, y, foto, o2) => notYukle((N) => N.yeni(x, y, foto, o2)), _depo: () => DEPO, baslikVer: (fn) => { BASLIK_FN = typeof fn === 'function' ? fn : null; }, vurguNotu: (id) => notYukle((N) => N.vurgudan(CANLI.get(id), innerWidth / 2, innerHeight / 2)),
    disGit, disPencere, hepsi: () => { DIS = disDepo(); return { vurgu: DEPO.o.filter((o) => o.t !== 'n').length, not: DEPO.o.filter((o) => o.t === 'n').length + DIS.notlar.length, cizim: DIS.cizim.length, dis: DIS }; },
    secimden, ezber, notEkle: (x, y) => notYukle((N) => N.yeni(x, y)), kategoriler: katlar, secimSeridi: () => ssAcik(),
    cop: { liste: () => copOku().o.map((x) => ({ id: x.id, tur: x.tur, ad: x.ad, z: x.z })), geri: copGeri, kalici: copKalici, bosalt: copBosalt }, disSil, klasorVer,
    gorunum: { durum: gorDurum, ver: gorVer, temiz: temizVer, uygula: () => gorUygula() },
    secKip, // seçerek vurgula kipi: secKip(true / false) aç / kapat, secKip() durum
    secimiVurgula: () => { const D = secimDurumu(); return D ? hemenVurgula(D.r, false) : null; }, // var olan seçimi «Vurgulandı · Geri al» yoluyla
    solUygun, SEKIL, carkKanca: 1, // çark: sol basılı tutta hedef sınıflaması tek yerden (carkKanca: pointerdown'da AbCark.solHedef soruluyor)
    // çarkın seçim aracı: isabet(x, y) / kutuIcinde({left, top, right, bottom}) → [{ id, t, kutu }] · isaretle(id) ipucusuz siler, isaretKaldir(id) geri getirir ·
    // katVer(id, ad) Notlarım kategorisi · UI: bu katmanın kendi arayüz seçicileri (çark bunların üstünde açılmaz)
    isabet, kutuIcinde, isaretle, isaretKaldir, katVer, UI,
    isaretVer, // ortak işaret sözlüğü (AbIsaret) köprüsü: isaretVer(id | id[], isaretId | null) → { geri() }; öğenin e dizisine yazar
    // sınama / tanı: işaretin ekrandaki kutuları (metin aralığı satırları ya da öğe kutusu)
    _kutu: (id) => { const c = CANLI.get(id); if (!c || !gecerli(c)) return []; let L = []; try { L = c.r ? [...c.r.getClientRects()] : c.el ? [c.el.getBoundingClientRect()] : []; } catch (e) { L = []; } return L.filter((q) => q.width > 0.5 || q.height > 0.5).map((q) => [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)]); },
  };
  // gerçekten uygulanan çekirdek ayarları (panel bunları etkin gösterir); çekirdek sonra yüklenirse ilk ayar olayında
  let xBagli = false;
  const xBagla = () => { if (xBagli) return; const X = KX(); if (!X || !X.bagla) return; xBagli = true; try { X.bagla(['vurgu.kalemSec', 'vurgu.kalemRenk', 'uc.tut'], 'vurgu'); } catch (e) { /* eski çekirdek */ } };
  xBagla(); if (!xBagli) d.addEventListener('abkalemx', xBagla);
  const yenidenBagla = () => { depoOku(); for (const c of CANLI.values()) { const o = bul(c.o.id); if (o) c.o = o; } bagla(true); };
  addEventListener('hashchange', () => { for (const c of CANLI.values()) c.dene = 0; setTimeout(() => bagla(true), 60); });
  addEventListener('popstate', () => setTimeout(() => bagla(true), 60));
  d.addEventListener('ab:icerik', () => { for (const c of CANLI.values()) c.dene = 0; if (!CANLI.size && DEPO.o.length) { stil(); azYaz(); } setTimeout(() => bagla(true), 30); });
  // yazı vurgusu rengi başka yerden seçildi (uygulama şeridi, Ayarlar, başka sekme): bellek de izler → sıradaki vurgu (tuşla seçerek vurgulama dahil) o renkle çıkar
  const renkAl = (v) => { const i = sinir(+v || 0, 0, RENK.length - 1); if (i !== renk) { renk = i; kipRenk(); } };
  d.addEventListener('abayar', (e) => { const x = e.detail; if (x && x.k === 'vgrenk') renkAl(x.v); });
  addEventListener('storage', (e) => { if (e.key === 'ab:vg') yenidenBagla(); else if (e.key === 'ab:vgrenk') renkAl(e.newValue); });
  addEventListener('ab-esitle-geldi', () => { try { yenidenBagla(); } catch (e) { /* yok */ } }); // eşitleme bu belgede depoyu güncelledi (storage olayı aynı belgede doğmaz)
  d.addEventListener('visibilitychange', () => { if (!d.hidden && CANLI.size) bagla(false); });
  const ilk = () => { stil(); azYaz(); bagla(true); };
  // 16 Ara (not düzeni): görünüm katmanları + kırp defteri isteği (Notlarım › Sayfalar → başka sayfaya gidildi)
  if (ANA) {
    const gorIlk = () => { try { gorUygula(); } catch (e) { /* yok */ } const bz = okuS('ab:beyaz-ac'); if (bz) { yazS('ab:beyaz-ac', null); bzAc(bz); } };
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', () => setTimeout(gorIlk, 400), { once: true }); else setTimeout(gorIlk, 400);
    addEventListener('hashchange', () => setTimeout(gorUygula, 300));
    addEventListener('popstate', () => setTimeout(gorUygula, 300));
    addEventListener('storage', (e) => { if (!e.key || e.key === GOR || e.key.startsWith('ak-not:') || e.key.startsWith('abk:')) setTimeout(gorUygula, 50); });
    // kalemle yazmaya başlayınca gizli çizim katmanı açılır (yoksa yazdığını görmezsin)
    try { new MutationObserver(() => { if (H.classList.contains(GZ.c) && cizimAcik()) gorVer('c', true); }).observe(H, { attributes: true, attributeFilter: ['class'] }); } catch (e) { /* yok */ }
  }
  if (DEPO.o.length || okuS('ab:vg-git')) { if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ilk, { once: true }); else ilk(); }
})();
