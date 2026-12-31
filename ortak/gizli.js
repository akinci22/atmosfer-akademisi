// Atmosfer Akademisi · gizli kısımlar (ortak/gizli.js, 23.12.2026 — ANA KURAL).
// 1) Parolayla açılan her kısım, bu cihazda parola HİÇ girilmediyse görünmez: kilitli sayfaya giden bağ, onu taşıyan
//    satır/kutu, «kilitli» düğmesi, parola kutusu. Ziyaretçi için o kısım hiç yokmuş gibidir.
// 2) Parola bir kez girilir: anahtar kalıcı saklanır (10 yıl), süresi dolmuş eski anahtar da yenilenir; bir daha sorulmaz,
//    gizli kısımlar o cihazda kendiliğinden görünür.
// Sayfanın <head>'inde EŞZAMANLI yüklenir (tools/ortak_enjekte.mjs koyar): gövde ayrıştırılırken eklenen bağları boyanmadan
// işaretler. İlk giriş: herhangi bir sayfada adresin sonuna #kilit → parola formu (soru-cozum/ortak/kilit-ortak.js); ya da
// kilitli sayfanın adresini doğrudan açmak.
// Kaynak: ereader-studio/tools/sc_sinav/_motor/gizli.js → gizli_kur.py kilitli yolların özetini (FNV-1a) doldurup kopyalar.
(() => {
  'use strict';
  if (window.akGizli) return;
  const d = document, html = d.documentElement, ANAHTAR = 'ak-defter-anahtar', OMUR = 3650 * 864e5;
  const KOK = new URL('../', d.currentScript ? d.currentScript.src : location.href).href;
  let acik = false;
  try {
    const x = JSON.parse(localStorage.getItem(ANAHTAR) || 'null');
    if (x && x.k) {
      acik = true;
      if (!(x.t > Date.now() + 3000 * 864e5)) localStorage.setItem(ANAHTAR, JSON.stringify({ k: x.k, t: Date.now() + OMUR }));
    }
  } catch (e) { /* depolama kapalı: gizli kalır */ }
  html.classList.add(acik ? 'ak-acik' : 'ak-kapali');

  // Kilit arayüzü (ders kitaplığı sınav katmanı, brifing gerçek slaytları, «hatırla» kutuları) + işaretlenen her şey
  const SEC = '[data-gizli],.sn-kutu:not(.sn-acik),.sn-dug,.pu-kilitli,.so-kilit-sat,.so-yer-kil,.o1-kilit,.kilit-hatirla,.akk-h';
  const st = d.createElement('style');
  st.id = 'ak-gizli-stil';
  st.textContent = `html:not(.ak-acik) :is(${SEC}){display:none!important}`;
  (d.head || html).appendChild(st);

  // Kilitli yolların özeti (adlar düz yazılmaz); gizli_kur.py her yayında yeniler
  const H = new Set([0x02dda70e,0x0f0c04b8,0x159b18ea,0x1ec028ee,0x2247db21,0x22afe5de,0x304b3079,0x34088235,0x39d1dad8,0x4a6469b8,0x4c643515,0x53c64649,0x61957e99,0x659145ce,0x6c6b49c4,0x767feb8e,0x782c12f6,0x7f10a14a,0x9495b548,0x95592d99,0x9a44b7d9,0xa174a9ab,0xa76c214d,0xa9ce2ba6,0xac90d172,0xacbfc102,0xad4981dc,0xae2cb828,0xb26ccd81,0xb6e244d9,0xb768754e,0xbc3dbf49,0xc22ae015,0xc4b41856,0xd0192468,0xe1c227e9,0xe2d4b781,0xf0cb1118,0xf1669ac7,0xf7057d1a,0xf9a2ecb5,0xfc0e4c98,0xfce89462]);
  const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h; };
  const bel = new Map();
  function kilitli(url) {
    let u;
    try { u = new URL(url, location.href).href; } catch (e) { return false; }
    if (!u.startsWith(KOK)) return false;
    let r = u.slice(KOK.length).split(/[?#]/)[0];
    try { r = decodeURI(r); } catch (e) { /* olduğu gibi */ }
    r = r.replace(/index\.html?$/i, '');
    const p = r.split('/');
    let yol = '';
    for (let i = 0; i < p.length; i++) {
      if (!p[i]) continue;
      if (i === p.length - 1 && /\.[a-z0-9]{2,5}$/i.test(p[i])) break;   // dosya: klasörü yeter
      yol += p[i] + '/';
      if (H.has(fnv(yol))) return true;
    }
    return false;
  }
  const kilitliMi = (url) => { let v = bel.get(url); if (v === undefined) { v = kilitli(url); bel.set(url, v); } return v; };

  // Bir öğe yalnız gizli bağ(lar)dan oluşuyorsa (yazısı, düğmesi, başka bağı yoksa) onu da gizle
  const SINIR = /^(HTML|BODY|MAIN|ARTICLE|SECTION|HEADER|FOOTER|ASIDE|DIALOG|FORM|TABLE|TBODY|THEAD|TR|TD|TH|UL|OL)$/;
  const ETKIN = 'a,button,input,select,textarea,video,audio,canvas,iframe,img';
  function bos(el) {
    for (const c of el.childNodes) {
      if (c.nodeType === 3) { if (c.textContent.trim()) return false; continue; }
      if (c.nodeType !== 1) continue;
      if (c.hasAttribute('data-gizli') || c.tagName === 'BR' || c.tagName === 'SCRIPT' || c.tagName === 'STYLE') continue;
      if (!c.textContent.trim() && !c.matches(ETKIN) && !c.querySelector(ETKIN)) continue;   // süs (simge, boş span)
      return false;
    }
    return true;
  }
  function kapsayan(el) {
    for (let i = 0; i < 4 && el && el.nodeType === 1 && !SINIR.test(el.tagName) && el.id !== 'root'; i++, el = el.parentElement) {
      if (el.hasAttribute('data-gizli') || !bos(el)) return;
      el.setAttribute('data-gizli', 'k');
    }
    // liste: bütün maddeleri gizliyse listeyi de gizle
    if (el && (el.tagName === 'UL' || el.tagName === 'OL') && !el.hasAttribute('data-gizli') && bos(el)) el.setAttribute('data-gizli', 'k');
  }
  function bag(a) {
    if (a.hasAttribute('data-gizli')) return;
    const h = a.getAttribute('href');
    if (!h || h[0] === '#' || /^(mailto|tel|javascript|data|blob):/i.test(h)) return;
    if (!kilitliMi(a.href)) return;
    a.setAttribute('data-gizli', '');
    kapsayan(a.parentElement);
  }
  function tara(kok) {
    if (kok.nodeType !== 1) return;
    if (kok.tagName === 'A') bag(kok);
    else if (kok.querySelectorAll) kok.querySelectorAll('a[href]').forEach(bag);
  }
  function yeniden(el) {   // gizlenen kapsayıcıya sonradan içerik geldiyse aç
    const k = el.closest && el.closest('[data-gizli="k"]');
    if (k && !bos(k)) k.removeAttribute('data-gizli');
  }
  if (!acik) {
    const g = new MutationObserver((degisim) => {
      for (const m of degisim) {
        if (m.type === 'attributes') { if (m.target.tagName === 'A') { m.target.removeAttribute('data-gizli'); bag(m.target); } continue; }
        m.addedNodes.forEach(tara);
        if (m.target.nodeType === 1) yeniden(m.target);
      }
    });
    g.observe(html, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    if (d.body) tara(d.body);
  }

  // İlk giriş: #kilit → parola formu; doğru parola → kalıcı anahtar → sayfa yeniden yüklenir, gizli kısımlar görünür
  function gir() {
    const ac = () => window.akKilit.jsonAl(KOK + 'ortak/gizli.json.kilit', { iste: true, ad: 'Parola', geri: KOK, geriAd: 'Ana sayfa' })
      .then((v) => { if (v) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* yok */ } location.reload(); } });
    if (window.akKilit) return ac();
    const s = d.createElement('script');
    s.src = KOK + 'soru-cozum/ortak/kilit-ortak.js';
    s.onload = ac;
    d.head.appendChild(s);
  }
  const hashBak = () => { if (location.hash === '#kilit' && !acik) gir(); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hashBak); else hashBak();
  addEventListener('hashchange', hashBak);

  // Podcast ve adım tuşları (ortak/kisa-tus.js): her sayfada; atamalar Ayarlar'dan değişir
  if (!window.AbKisayol) { const t = d.createElement('script'); t.src = KOK + 'ortak/kisa-tus.js'; t.async = true; (d.head || html).appendChild(t); }

  // İçkin medya: anahtarlı cihazda ders sayfalarının içinde ilgili podcast parçası, infografik, slayt (ortak/medya-yerinde.js)
  if (acik && window.top === window && !/\/soru-cozum\/dinle\//.test(location.pathname)) {
    const m = d.createElement('script');
    m.src = KOK + 'ortak/medya-yerinde.js';
    m.async = true;
    (d.head || html).appendChild(m);
  }

  window.akGizli = { acik, kilitli: kilitliMi, gir };
})();
