// ING201A yüzen pencereler (30 Kas 2026, 2. sürüm — Akın: «her yeni Ctrl + sol tık yeni yüzen sekme; yüzen sekmenin içinde Ctrl + sol tık yine yeni yüzen sekme»).
//  Her Ctrl + tık (telefonda «⇆ Pencerede aç») → YENİ bir yüzen pencere (ortak/pencere.js · AbPencere); pencerenin içinde Ctrl + tık → yine yeni pencere.
//  Parça penceresi: vize sayfasındaki <template id="yan-adim-N"> (8 sekme). Kavram: <template id="yan-kv-…">. Makale: <template id="vz-mk-…">.
//  Şablon bu sayfada yoksa vize sayfası iframe'de tek parça kipinde açılır (?yan=1&parca=N&sek=… · &kv=… · &mk=…).
//  Sayfa penceresi: başka ING201A sayfası iframe'de, sade görünüm (?yan=1). iframe içindeki Ctrl + tık üst sayfaya iletilir: pencere üstte açılır.
//  Adres: #yan=adim-3/makale · #yan=s:kaliplar/ → sayfa açılınca o pencere açılır («İşaretlerim» çapası). Pencere içeriği çizilince 'ab:icerik' olayı.
(function () {
  'use strict';
  var d = document, kok = d.documentElement;
  if (window.DersYan) return;
  var YAN = /[?&]yan=1(&|$)/.test(location.search);
  var UST = true; try { UST = window.top === window; } catch (e) { UST = false; }
  var KOK = location.pathname.replace(/\/arastirma\/.*$/, '/'), ARK = KOK + 'arastirma/', SAY = 0;

  // ---------- AbPencere ----------
  var bekleyen = null;
  function apYukle(cb) {
    if (window.AbPencere) { cb(window.AbPencere); return; }
    if (bekleyen) { bekleyen.push(cb); return; }
    bekleyen = [cb];
    var s = d.createElement('script'); s.src = KOK + 'ortak/pencere.js'; s.async = true;
    s.onload = s.onerror = function () { var L = bekleyen; bekleyen = null; L.forEach(function (f) { f(window.AbPencere || null); }); };
    d.head.appendChild(s);
  }
  function haber(el) { try { d.dispatchEvent(new CustomEvent('ab:icerik', { detail: { kok: el } })); } catch (e) { /* eski tarayıcı */ } }
  function adresYaz(h) { if (!UST || YAN) return; var y = '#yan=' + h; if (location.hash !== y) history.replaceState(null, '', location.pathname + location.search + y); }
  function yanli(h) { var u = new URL(h, location.href); u.searchParams.set('yan', '1'); return u.href; }
  function tekUrl(o) {
    var u = new URL(ARK + 'vize/', location.href); u.searchParams.set('yan', '1');
    if (o.tur === 'p') { u.searchParams.set('parca', o.n); u.searchParams.set('sek', o.s || 'sinav'); }
    else if (o.tur === 'kv') u.searchParams.set('kv', o.id); else if (o.tur === 'mk') u.searchParams.set('mk', o.id);
    return u.href;
  }
  function boy(tur) {
    var w = innerWidth, h = innerHeight;
    if (tur === 's') return { w: Math.min(980, w * 0.6), h: h * 0.8 };
    if (tur === 'kv') return { w: Math.min(480, w - 16), h: Math.min(460, h * 0.7) };
    if (tur === 'mk') return { w: Math.min(480, w - 16), h: Math.min(640, h - 120) };
    return { w: Math.min(640, w * 0.46), h: Math.min(780, h - 110) };
  }

  // o: {tur:'p', n, s} · {tur:'s', url, ad} · {tur:'kv', id} · {tur:'mk', id} · {tur:'klon', el}
  function ac(o) {
    if (!UST || YAN) { // iframe içinden: üst sayfaya ilet
      try {
        var T = window.top;
        if (T.DersYan && T.DersYan.ac) { if (o.tur !== 'klon') { T.DersYan.ac(o); return true; } }
        else if (T.AbPencere && o.tur !== 'klon') { var b0 = boy(o.tur); T.AbPencere.ac({ anahtar: 'dyu' + Date.now().toString(36), baslik: o.ad || 'ING201A', url: o.tur === 's' ? yanli(o.url) : tekUrl(o), w: b0.w, h: b0.h }); return true; }
      } catch (e) { /* başka köken: burada aç */ }
      if (o.tur === 'klon') return false;
    }
    apYukle(function (AP) {
      if (!AP) { if (o.url) location.href = o.url; return; }
      var anahtar = 'dy' + (++SAY), b = boy(o.tur), t, p;
      if (o.tur === 's') {
        p = AP.ac({ anahtar: anahtar, baslik: o.ad || 'ING201A', url: yanli(o.url), w: b.w, h: b.h });
        var f = p && p.el && p.el.querySelector('iframe');
        if (f) f.addEventListener('load', function () { try { var tt = (f.contentDocument.title || '').split(' · ')[0], ad = p.el.querySelector('.abp-ad'); if (tt && ad) ad.textContent = tt; } catch (e) { /* */ } });
        adresYaz('s:' + new URL(o.url, location.href).pathname.replace(/^.*\/arastirma\//, ''));
        return;
      }
      if (o.tur === 'p') {
        t = d.getElementById('yan-adim-' + o.n);
        if (t) AP.ac({ anahtar: anahtar, baslik: t.getAttribute('data-baslik') || ('Parça ' + o.n), w: b.w, h: b.h, ciz: function (kap) { parcaCiz(kap, o.n, o.s); return { dur: function () {} }; } });
        else AP.ac({ anahtar: anahtar, baslik: 'Parça ' + o.n + ' / 8', url: tekUrl(o), w: b.w, h: b.h });
        return;
      }
      if (o.tur === 'kv') {
        t = d.getElementById('yan-kv-' + o.id);
        if (t) { var en = t.content.querySelector('.dy-kv-en'); AP.ac({ anahtar: anahtar, baslik: 'Kavram: ' + (en ? en.textContent.split(' · ')[0] : o.id), w: b.w, h: b.h, ciz: function (kap) { kvCiz(kap, o.id); return { dur: function () {} }; } }); }
        else AP.ac({ anahtar: anahtar, baslik: 'Kavram', url: tekUrl(o), w: b.w, h: b.h });
        return;
      }
      if (o.tur === 'mk') {
        t = d.getElementById('vz-mk-' + o.id);
        if (t) AP.ac({ anahtar: anahtar, baslik: t.getAttribute('data-baslik') || 'Makale', w: b.w, h: b.h, ciz: function (kap) { mkCiz(kap, o.id); return { dur: function () {} }; } });
        else if (o.url) AP.ac({ anahtar: anahtar, baslik: 'Makale', url: yanli(o.url), w: boy('s').w, h: boy('s').h });
        return;
      }
      if (o.tur === 'klon' && o.el) {
        var r = o.el.getBoundingClientRect(), ad0 = (o.el.textContent || '').replace(/\s+/g, ' ').trim();
        AP.ac({ anahtar: anahtar, baslik: ad0.length > 48 ? ad0.slice(0, 47) + '…' : (ad0 || 'Bölüm'), w: Math.min(innerWidth - 16, Math.max(340, r.width + 60)), h: Math.min(innerHeight * 0.8, Math.max(220, r.height + 110)),
          ciz: function (kap) { kap.appendChild(o.el.cloneNode(true)); kap.classList.add('dy-pn', 'dy-klon'); kap.setAttribute('data-yan', 'klon'); haber(kap); return { dur: function () {} }; } });
      }
    });
    return true;
  }

  // ---------- pencere içerikleri ----------
  function bagla(kap) {
    if (kap.__dyBagli) return; kap.__dyBagli = true;
    kap.addEventListener('click', function (ev) { icTik(kap, ev); });
    kap.addEventListener('change', function (ev) { if (ev.target.closest('.dy-kars')) kars(kap); });
  }
  function parcaCiz(kap, n, s) {
    var t = d.getElementById('yan-adim-' + n); if (!t) { kap.textContent = 'Bu parça bulunamadı.'; return; }
    kap.innerHTML = ''; kap.appendChild(t.content.cloneNode(true)); kap.classList.add('dy-pn'); kap.setAttribute('data-yan', String(n)); kap.scrollTop = 0;
    kap.__dy = { n: n, s: 'sinav', id: ++SAY };
    bagla(kap); sekme(kap, s || 'sinav');
    var pn = kap.closest('.abp'), ad = pn && pn.querySelector('.abp-ad'); if (ad) ad.textContent = t.getAttribute('data-baslik') || ad.textContent;
  }
  function sekme(kap, s) {
    var k = kap.querySelector('.dy-parca'); if (!k) return;
    if (!k.querySelector('[data-t="' + s + '"]')) s = 'sinav';
    [].forEach.call(k.querySelectorAll('[data-t]'), function (x) { x.hidden = x.getAttribute('data-t') !== s; });
    [].forEach.call(k.querySelectorAll('.dy-sek button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-s') === s ? 'true' : 'false'); });
    kap.__dy.s = s;
    var sb = k.querySelector('[data-t="' + s + '"]');
    if (s === 'kars') {
      var yer = sb.querySelector('.dy-kars-yer'), kt = d.getElementById('yan-kars');
      if (yer && kt && !yer.firstChild) { yer.appendChild(kt.content.cloneNode(true)); [].forEach.call(yer.querySelectorAll('input[type="radio"]'), function (r) { r.name = 'dy-kp-' + kap.__dy.id; }); }
      kars(kap);
    }
    haber(sb); adresYaz('adim-' + kap.__dy.n + '/' + s);
  }
  function kars(kap) {
    var k = kap.querySelector('.dy-kars'); if (!k || !kap.__dy) return;
    var sec = [].filter.call(k.querySelectorAll('.dy-ks input'), function (i) { return i.checked; }).map(function (i) { return i.value; });
    var hep = !!k.querySelector('.dy-kp input[value="hepsi"]:checked');
    [].forEach.call(k.querySelectorAll('[data-k]'), function (x) { x.hidden = sec.indexOf(x.getAttribute('data-k')) < 0; });
    [].forEach.call(k.querySelectorAll('tr[data-n]'), function (tr) { tr.hidden = !hep && tr.getAttribute('data-n') !== String(kap.__dy.n); });
    var bos = k.querySelector('.dy-bos'); if (bos) bos.hidden = sec.length > 0;
  }
  function kvCiz(kap, id) {
    var t = d.getElementById('yan-kv-' + id); if (!t) { kap.textContent = 'Kavram bulunamadı.'; return; }
    kap.innerHTML = ''; kap.appendChild(t.content.cloneNode(true)); kap.classList.add('dy-pn', 'dy-kvp'); kap.setAttribute('data-yan', 'kv'); bagla(kap); haber(kap);
  }
  function mkCiz(kap, id) {
    var t = d.getElementById('vz-mk-' + id); if (!t) { kap.textContent = 'Makale bulunamadı.'; return; }
    kap.innerHTML = t.innerHTML; kap.classList.add('vz-mkp', 'dy-pn'); kap.setAttribute('data-dil', 'iki'); kap.setAttribute('data-yan', 'mk');
    [].forEach.call(kap.querySelectorAll('.vz-dil button'), function (x) {
      x.addEventListener('click', function () { kap.setAttribute('data-dil', x.getAttribute('data-v')); [].forEach.call(kap.querySelectorAll('.vz-dil button'), function (y) { y.setAttribute('aria-pressed', y === x ? 'true' : 'false'); }); });
    });
    bagla(kap); haber(kap);
  }
  function icTik(kap, ev) {
    if (ev.ctrlKey || ev.metaKey || ev.defaultPrevented) return; // Ctrl + tık: yakalama evresindeki işleyici yeni pencere açar
    var b = ev.target.closest('button, a'); if (!b || !kap.contains(b)) return;
    if (b.matches('.dy-sek button')) { sekme(kap, b.getAttribute('data-s')); return; }
    if (b.hasAttribute('data-git') && kap.__dy) { parcaCiz(kap, +b.getAttribute('data-git'), kap.__dy.s); return; }
    if (b.hasAttribute('data-kv')) {
      var t = d.getElementById('yan-kv-' + b.getAttribute('data-kv')), bol = b.closest('[data-t]'), yer = bol && bol.querySelector('.dy-kv-ayr');
      if (t && yer) {
        yer.innerHTML = ''; yer.appendChild(t.content.cloneNode(true)); yer.hidden = false;
        [].forEach.call(bol.querySelectorAll('[data-kv]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        yer.scrollIntoView({ block: 'nearest' }); haber(yer);
      }
      return;
    }
    if (b.matches('.dy-sina')) { var a = b.closest('[data-t]').classList.toggle('dy-gizli'); b.setAttribute('aria-pressed', a ? 'true' : 'false'); return; }
    if (b.matches('a[data-yan-url]')) { ev.preventDefault(); ac({ tur: 's', url: b.href, ad: b.getAttribute('data-yan-ad') || b.textContent.trim() }); return; }
    // tek parça kipinde (iframe) sayfa içi çapa: vize sayfası yeni pencerede o yerde
    if (b.matches('a[href^="#"]') && (YAN || !UST)) { ev.preventDefault(); ac({ tur: 's', url: ARK + 'vize/' + b.getAttribute('href'), ad: 'Vize' }); }
  }

  // ---------- tetikler (yakalama evresi: site geneli Ctrl + tık penceresinden önce) ----------
  function icBag(a) {
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (e) { return false; }
    if (u.origin !== location.origin || !/\/arastirma\//.test(u.pathname) || a.hasAttribute('data-mk') || a.hasAttribute('download')) return false;
    return !(u.pathname === location.pathname && u.search === location.search); // aynı sayfadaki çapa değil
  }
  function anahtar() { try { return localStorage.getItem('ar:yan-kip') === '1'; } catch (e) { return false; } }
  function dur(ev) { ev.preventDefault(); ev.stopImmediatePropagation(); }
  addEventListener('click', function (ev) {
    if (ev.button !== 0 || ev.defaultPrevented) return;
    var t = ev.target; if (!t || !t.closest || t.closest('.abp-bas, .abp-dug, .abp-t')) return;
    var ctrl = ev.ctrlKey || ev.metaKey, x;
    if ((x = t.closest('.yan-ac'))) {
      dur(ev); var p = (x.getAttribute('data-yan') || '').split('/');
      if (p[0]) ac({ tur: 'p', n: +p[0], s: p[1] }); else if (x.hasAttribute('data-yan-url')) ac({ tur: 's', url: x.getAttribute('data-yan-url'), ad: x.getAttribute('data-yan-ad') });
      return;
    }
    var mk = t.closest('[data-mk]');
    if (mk && (ctrl || YAN || !UST || !d.getElementById('vz-mk-' + mk.getAttribute('data-mk')))) { dur(ev); ac({ tur: 'mk', id: mk.getAttribute('data-mk'), url: mk.href }); return; }
    var a = t.closest('a[href]');
    if (a && icBag(a) && (ctrl || (anahtar() && a.closest('.ders-serit, .ders-hub')))) { dur(ev); ac({ tur: 's', url: a.href, ad: a.textContent.trim() }); return; }
    if (!ctrl) return;
    var kap = t.closest('.dy-pn');
    if (kap) { // yüzen pencerenin (ya da tek parça kipinin) içi
      var kv = t.closest('[data-kv]'); if (kv) { dur(ev); ac({ tur: 'kv', id: kv.getAttribute('data-kv') }); return; }
      if (kap.__dy) {
        var g = t.closest('[data-git]'); if (g) { dur(ev); ac({ tur: 'p', n: +g.getAttribute('data-git'), s: kap.__dy.s }); return; }
        var sk = t.closest('.dy-sek button'); if (sk) { dur(ev); ac({ tur: 'p', n: kap.__dy.n, s: sk.getAttribute('data-s') }); return; }
        var bl = t.closest('[data-t]'); dur(ev); ac({ tur: 'p', n: kap.__dy.n, s: bl ? bl.getAttribute('data-t') : kap.__dy.s }); return;
      }
      var blok = t.closest('p, li, tr, .dy-mk, .vz-mk-k, section, div');
      if (blok && blok !== kap && ac({ tur: 'klon', el: blok }) !== false) dur(ev);
      return;
    }
    var y = t.closest('[data-yan]');
    if (y) { var q = y.getAttribute('data-yan').split('/'); if (+q[0]) { dur(ev); ac({ tur: 'p', n: +q[0], s: q[1] }); } }
    // öbürü: site geneli Ctrl + tık (ortak/ctrltik.js) — blok penceresi
  }, true);
  [].forEach.call(d.querySelectorAll('.ds-yan'), function (b) {
    var s = function () { b.setAttribute('aria-pressed', anahtar() ? 'true' : 'false'); }; s();
    b.addEventListener('click', function () { try { localStorage.setItem('ar:yan-kip', anahtar() ? '0' : '1'); } catch (e) { /* depolama kapalı */ } s(); });
  });

  // ---------- tek parça kipi (iframe: ?yan=1&parca=N / &kv= / &mk=) ----------
  if (YAN) {
    var q0 = new URLSearchParams(location.search), tek = null;
    if (q0.get('parca')) tek = { tur: 'p', n: +q0.get('parca'), s: q0.get('sek') || 'sinav' };
    else if (q0.get('kv')) tek = { tur: 'kv', id: q0.get('kv') }; else if (q0.get('mk')) tek = { tur: 'mk', id: q0.get('mk') };
    if (tek) {
      kok.classList.add('dy-tek-kip');
      var kap0 = d.createElement('div'); kap0.className = 'dy-tek'; (d.querySelector('main') || d.body).insertBefore(kap0, (d.querySelector('main') || d.body).firstChild);
      if (tek.tur === 'p') parcaCiz(kap0, tek.n, tek.s); else if (tek.tur === 'kv') kvCiz(kap0, tek.id); else mkCiz(kap0, tek.id);
    }
  }
  // ---------- adres ----------
  function adres() {
    if (!UST || YAN) return;
    var m = /^#yan=(.+)$/.exec(location.hash); if (!m) return;
    var v = decodeURIComponent(m[1]), p = /^adim-([1-8])(?:\/([a-z]+))?$/.exec(v);
    if (p) { ac({ tur: 'p', n: +p[1], s: p[2] }); return; }
    if (v.indexOf('s:') === 0) ac({ tur: 's', url: ARK + v.slice(2), ad: '' });
  }
  addEventListener('hashchange', adres); adres();
  window.DersYan = { ac: ac };
})();
