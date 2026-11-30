// ING201A yan panel (30 Kas 2026): Ctrl + tık (ya da «⇆ Yanda aç») → sayfanın yanında bağlam paneli.
//  Parça kipi: vize sayfasındaki <template id="yan-adim-N"> → sekmeler: Sınavda · Kesin bil · Ezber · Ders örneği · Bitmiş örnek · Makale · Projende · Karşılaştır
//  Sayfa kipi: başka bir ING201A sayfası (kalıplar, W8 defteri, defterler, makaleler, proje…) panelin içinde, sade görünümde (?yan=1).
//  Adres: #yan=adim-3/makale · #yan=s:kaliplar/  → geri getirme, «İşaretlerim» çapası, paylaşılan bağ.
(function () {
  'use strict';
  var d = document, kok = d.documentElement;
  if (window.DersYan || /[?&]yan=1(&|$)/.test(location.search)) return;
  var pan = null, govde, baslik, tam, geriB, simdi = null, yigin = [];

  function kur() {
    if (pan) return;
    pan = d.createElement('aside'); pan.id = 'ders-yan'; pan.className = 'ders-yan'; pan.hidden = true; pan.setAttribute('aria-label', 'Yan panel');
    pan.innerHTML = '<div class="dy-tut" aria-hidden="true" title="Sürükle: genişlik"></div>'
      + '<div class="dy-bas"><button type="button" class="dy-geri" aria-label="Geri" hidden>‹</button><b class="dy-baslik"></b>'
      + '<span class="dy-sag"><a class="dy-tam" href="#">Tam sayfa</a><button type="button" class="dy-kapat" aria-label="Yan paneli kapat">✕</button></span></div>'
      + '<div class="dy-govde"></div>';
    d.body.appendChild(pan);
    govde = pan.querySelector('.dy-govde'); baslik = pan.querySelector('.dy-baslik'); tam = pan.querySelector('.dy-tam'); geriB = pan.querySelector('.dy-geri');
    pan.querySelector('.dy-kapat').addEventListener('click', kapat);
    geriB.addEventListener('click', function () {
      var f = govde.querySelector('.dy-cer');
      if (simdi && simdi.tur === 's' && f && simdi.yuk > 1) { try { simdi.yuk -= 2; f.contentWindow.history.back(); return; } catch (e) { /* olmadı: panel geçmişi */ } }
      var o = yigin.pop(); if (!o) return; if (o.tur === 'p') parca(o.n, o.s, true); else sayfa(o.h, o.ad, true);
    });
    try { var w = parseInt(localStorage.getItem('ar:yan-w'), 10); if (w > 300) kok.style.setProperty('--dy-w', w + 'px'); } catch (e) { /* depolama kapalı */ }
    var tut = pan.querySelector('.dy-tut');
    tut.addEventListener('pointerdown', function (ev) {
      ev.preventDefault(); try { tut.setPointerCapture(ev.pointerId); } catch (e) { /* yok */ }
      kok.classList.add('dy-surukle');
      var hr = function (e2) { kok.style.setProperty('--dy-w', Math.max(320, Math.min(innerWidth - 380, innerWidth - e2.clientX)) + 'px'); };
      var bit = function () {
        kok.classList.remove('dy-surukle'); tut.removeEventListener('pointermove', hr); tut.removeEventListener('pointerup', bit); tut.removeEventListener('pointercancel', bit);
        try { localStorage.setItem('ar:yan-w', String(parseInt(kok.style.getPropertyValue('--dy-w'), 10) || '')); } catch (e) { /* depolama kapalı */ }
      };
      tut.addEventListener('pointermove', hr); tut.addEventListener('pointerup', bit); tut.addEventListener('pointercancel', bit);
    });
    govde.addEventListener('click', govdeTik);
    govde.addEventListener('change', function (ev) { if (ev.target.closest('.dy-kars')) kars(); });
    d.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && pan && !pan.hidden && !d.querySelector('.ab-pencere')) kapat(); });
  }
  function itele() { if (simdi) yigin.push(simdi); if (yigin.length > 20) yigin.shift(); }
  function ac(b, u) { kur(); baslik.textContent = b; tam.hidden = !u; if (u) tam.href = u; pan.hidden = false; kok.classList.add('dy-acik'); geriB.hidden = !yigin.length; }
  function kapat() {
    if (!pan) return; pan.hidden = true; kok.classList.remove('dy-acik'); govde.innerHTML = ''; simdi = null; yigin = [];
    if (/^#yan=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  }
  function haber(el) { try { d.dispatchEvent(new CustomEvent('ab:icerik', { detail: { kok: el } })); } catch (e) { /* eski tarayıcı */ } }
  function adresYaz(h) { var y = '#yan=' + h; if (location.hash !== y) history.replaceState(null, '', location.pathname + location.search + y); }

  // ---------- parça kipi ----------
  function parca(n, s, geri) {
    var t = d.getElementById('yan-adim-' + n); if (!t) return false;
    if (!geri) itele();
    ac(t.getAttribute('data-baslik') || ('Parça ' + n), '');
    govde.innerHTML = ''; govde.appendChild(t.content.cloneNode(true)); govde.scrollTop = 0;
    simdi = { tur: 'p', n: n, s: 'sinav' }; sekme(s || 'sinav'); return true;
  }
  function sekme(s) {
    var k = govde.querySelector('.dy-parca'); if (!k) return;
    if (!k.querySelector('[data-t="' + s + '"]')) s = 'sinav';
    [].forEach.call(k.querySelectorAll('[data-t]'), function (x) { x.hidden = x.getAttribute('data-t') !== s; });
    [].forEach.call(k.querySelectorAll('.dy-sek button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-s') === s ? 'true' : 'false'); });
    simdi.s = s; adresYaz('adim-' + simdi.n + '/' + s);
    var sb = k.querySelector('[data-t="' + s + '"]');
    if (s === 'kars') { var yer = sb.querySelector('.dy-kars-yer'), kt = d.getElementById('yan-kars'); if (yer && kt && !yer.firstChild) yer.appendChild(kt.content.cloneNode(true)); kars(); }
    haber(sb);
  }
  function kars() {
    var k = govde.querySelector('.dy-kars'); if (!k || !simdi) return;
    var sec = [].filter.call(k.querySelectorAll('.dy-ks input'), function (i) { return i.checked; }).map(function (i) { return i.value; });
    var hep = !!k.querySelector('.dy-kp input[value="hepsi"]:checked');
    [].forEach.call(k.querySelectorAll('[data-k]'), function (x) { x.hidden = sec.indexOf(x.getAttribute('data-k')) < 0; });
    [].forEach.call(k.querySelectorAll('tr[data-n]'), function (tr) { tr.hidden = !hep && tr.getAttribute('data-n') !== String(simdi.n); });
    var bos = k.querySelector('.dy-bos'); if (bos) bos.hidden = sec.length > 0;
  }
  function govdeTik(ev) {
    var b = ev.target.closest('button, a'); if (!b || !govde.contains(b)) return;
    if (b.matches('.dy-sek button')) { sekme(b.getAttribute('data-s')); return; }
    if (b.hasAttribute('data-git')) { parca(+b.getAttribute('data-git'), simdi && simdi.s, true); return; }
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
    if (b.matches('a[data-yan-url]') && !(ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); sayfa(b.href, b.getAttribute('data-yan-ad') || b.textContent.trim()); return; }
    // aynı sayfadaki çapa: telefonda panel kapanır, sayfa o yere gider
    if (b.matches('a[href^="#"]') && matchMedia('(max-width: 1040px)').matches) kapat();
  }

  // ---------- sayfa kipi ----------
  function yanli(h) { var u = new URL(h, location.href); u.searchParams.set('yan', '1'); return u.href; }
  function sayfa(h, ad, geri) {
    var u = new URL(h, location.href); if (!geri) itele();
    ac(ad || 'ING201A', u.href);
    govde.innerHTML = ''; var f = d.createElement('iframe'); f.className = 'dy-cer'; f.title = ad || 'ING201A sayfası'; f.src = yanli(u.href); govde.appendChild(f);
    simdi = { tur: 's', h: u.href, ad: ad, yuk: 0 };
    adresYaz('s:' + u.pathname.replace(/^.*\/arastirma\//, '') + (u.hash || ''));
    f.addEventListener('load', function () {
      try {
        var w = f.contentWindow, t = (w.document.title || '').split(' · ')[0]; if (t) baslik.textContent = t;
        var g = new URL(w.location.href); g.searchParams.delete('yan'); tam.href = g.href; simdi.h = g.href; simdi.ad = t || ad;
        simdi.yuk = Math.max(1, (simdi.yuk || 0) + 1); geriB.hidden = !(yigin.length || simdi.yuk > 1);
      } catch (e) { /* başka köken */ }
    });
  }
  function icBag(a) {
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (e) { return false; }
    if (u.origin !== location.origin || !/\/arastirma\//.test(u.pathname) || a.hasAttribute('data-mk') || a.hasAttribute('download')) return false;
    return !(u.pathname === location.pathname && u.search === location.search); // aynı sayfadaki çapa değil
  }
  function anahtar() { try { return localStorage.getItem('ar:yan-kip') === '1'; } catch (e) { return false; } }

  // ---------- tetikler (yakalama evresi: site geneli Ctrl+tık penceresinden önce) ----------
  addEventListener('click', function (ev) {
    if (ev.button !== 0 || ev.defaultPrevented) return;
    var t = ev.target; if (!t || !t.closest || (pan && pan.contains(t))) return;
    var ctrl = ev.ctrlKey || ev.metaKey, x = t.closest('.yan-ac');
    if (x) {
      ev.preventDefault(); ev.stopImmediatePropagation();
      if (x.hasAttribute('data-yan')) { var p = x.getAttribute('data-yan').split('/'); parca(+p[0], p[1]); }
      else if (x.hasAttribute('data-yan-url')) sayfa(x.getAttribute('data-yan-url'), x.getAttribute('data-yan-ad'));
      return;
    }
    var a = t.closest('a[href]');
    if (a && icBag(a) && (ctrl || (anahtar() && a.closest('.ders-serit, .ders-hub')))) { ev.preventDefault(); ev.stopImmediatePropagation(); sayfa(a.href, a.textContent.trim()); return; }
    if (!ctrl) return;
    var y = t.closest('[data-yan]');
    if (y) { var q = y.getAttribute('data-yan').split('/'); if (parca(+q[0], q[1])) { ev.preventDefault(); ev.stopImmediatePropagation(); } }
  }, true);
  [].forEach.call(d.querySelectorAll('.ds-yan'), function (b) {
    var s = function () { b.setAttribute('aria-pressed', anahtar() ? 'true' : 'false'); }; s();
    b.addEventListener('click', function () { try { localStorage.setItem('ar:yan-kip', anahtar() ? '0' : '1'); } catch (e) { /* depolama kapalı */ } s(); });
  });
  function adres() {
    var m = /^#yan=(.+)$/.exec(location.hash); if (!m) return;
    var v = decodeURIComponent(m[1]), p = /^adim-([1-8])(?:\/([a-z]+))?$/.exec(v);
    if (p) { parca(+p[1], p[2]); return; }
    if (v.indexOf('s:') === 0) sayfa(location.pathname.replace(/\/arastirma\/.*$/, '/arastirma/') + v.slice(2), '');
  }
  addEventListener('hashchange', adres); adres();
  window.DersYan = { parca: parca, sayfa: sayfa, kapat: kapat };
})();
