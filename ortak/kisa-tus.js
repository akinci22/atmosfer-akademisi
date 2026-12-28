// Atmosfer Akademisi: podcast ve adım tuşları (ortak/kisa-tus.js; ortak/gizli.js yükler). Bütün atamalar Ayarlar › «Podcast ve adım tuşları»ndan değişir.
// Atama biçimi: '3' (bas) · '1+2' (1 basılıyken 2) · '4~' (basılı tut) · '' (kapalı). Depo «ab:kisayol» = { <iş>: atama } (yalnız değişenler).
// Podcast işlerini oynatıcı (medya-yerinde.js) kur() ile verir; adım işleri burada (window.CIK_API olan her sayfa).
(function () {
  'use strict';
  var W = window, d = document;
  if (W.AbKisayol) return;
  var DEPO = 'ab:kisayol', UZUN = 550;
  var ISLER = [
    ['p.oynat', '1', 'Podcast', 'Oynat / durdur'], ['p.yavas', '2', 'Podcast', 'Yavaşlat'], ['p.hizli', '3', 'Podcast', 'Hızlandır'],
    ['p.geri', '1+2', 'Podcast', '10 saniye geri'], ['p.ileri', '1+3', 'Podcast', '10 saniye ileri'], ['p.emoji', '1+r', 'Podcast', 'Bu saniyeye emoji'],
    ['a.buyut', '4', 'Adım adım', 'Sıradaki kısmı büyük göster'], ['a.bastan', '4~', 'Adım adım', 'Adımı baştan oynat'],
    ['a.geri', '4+2', 'Adım adım', 'Bir adım geri'], ['a.ileri', '4+3', 'Adım adım', 'Bir adım ileri'], ['a.emoji', '4+r', 'Adım adım', 'Büyük görünen kısma emoji']
  ];
  var IS = {}, X = null, HAM = 0, bas = null, dinle = null, gorulen = typeof WeakSet === 'function' ? new WeakSet() : null;
  function el(t, c, m) { var e = d.createElement(t); if (c) e.className = c; if (m != null) e.textContent = m; return e; }

  // ── atamalar
  function depo() {
    var h = null; try { h = localStorage.getItem(DEPO); } catch (e) { /* yok */ }
    if (X && h === HAM) return X;
    HAM = h; try { X = JSON.parse(h || '{}'); } catch (e) { X = null; }
    if (!X || typeof X !== 'object' || Array.isArray(X)) X = {};
    return X;
  }
  function vars(id) { for (var i = 0; i < ISLER.length; i++) if (ISLER[i][0] === id) return ISLER[i][1]; return ''; }
  function al(id) { var v = depo()[id]; return typeof v === 'string' ? v : vars(id); }
  function koy(id, v) {
    var o = depo(); if (v == null || v === vars(id)) delete o[id]; else o[id] = v;
    try { HAM = JSON.stringify(o); localStorage.setItem(DEPO, HAM); } catch (e) { /* yok */ }
    ayarCiz();
  }
  function tusAd(k) { return k === ' ' ? 'Boşluk' : k.length === 1 ? k.toLocaleUpperCase('tr') : k; }
  function yazi(v) { if (!v) return 'Kapalı'; if (v.length > 1 && v.slice(-1) === '~') return tusAd(v.slice(0, -1)) + ' basılı tut'; var p = parca(v); return p[1] ? tusAd(p[0]) + ' basılı + ' + tusAd(p[1]) : tusAd(p[0]); }
  function parca(v) { var i = v.indexOf('+', 1); return i > 0 ? [v.slice(0, i), v.slice(i + 1)] : [v]; }

  // ── tuşlar
  function tusu(e) {   // rakamlar Shift'e bakmaz (uzak klavye bağlantısı Shift basabiliyor)
    var m = /^(?:Digit|Numpad)(\d)$/.exec(e.code || ''); if (m && (e.shiftKey || !/^\d$/.test(e.key))) return m[1];
    return e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key || '';
  }
  function yaziAlani(t) { return !!(t && t.nodeType === 1 && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)); }
  function kalemde() { try { var A = W.AbKalem; return !!(A && (typeof A.acik === 'function' ? A.acik() : A.acik)); } catch (e) { return false; } }
  function uygun(id, e) { var o = IS[id]; try { return !!(o && (!o.uygun || o.uygun(e))); } catch (x) { return false; } }
  function bul(v, e) { for (var i = 0; i < ISLER.length; i++) { var id = ISLER[i][0]; if (al(id) === v && uygun(id, e)) return id; } return null; }
  function basi(k, e) { return ISLER.some(function (x) { var v = al(x[0]); return v.length > 1 && (v === k + '~' || (parca(v)[1] && parca(v)[0] === k)) && uygun(x[0], e); }); }
  function yap(id, e) { try { IS[id].yap(e); } catch (x) { /* iş hatası tuşları durdurmaz */ } }
  function birak() { if (!bas) return; clearTimeout(bas.z); var b = bas; bas = null; for (var i in IS) if (IS[i].bitti) { try { IS[i].bitti(); } catch (e) { /* yok */ } } return b; }
  function isle(e) {   // → true: tuş bizim (olay durduruldu)
    if (gorulen) { if (gorulen.has(e)) return e.defaultPrevented; gorulen.add(e); }
    if (dinle) { dinle(e); return true; }
    if (e.defaultPrevented || e.isComposing || e.isTrusted === false) return false;
    if (e.ctrlKey || e.altKey || e.metaKey) { birak(); return false; }
    var yol = e.composedPath ? e.composedPath() : [e.target], a = d.activeElement, k = tusu(e), id;
    if (yaziAlani(yol[0]) || yaziAlani(a) || (a && a.closest && a.closest('.abp,.ab-pencere,.abm')) || kalemde()) { birak(); return false; }
    function yut() { e.preventDefault(); e.stopImmediatePropagation(); return true; }
    if (bas) {
      if (k === bas.k) return yut();
      id = bul(bas.k + '+' + k, e);
      if (id) { bas.kul = true; clearTimeout(bas.z); if (!e.repeat) yap(id, e); return yut(); }
    }
    if (k === 'Escape' && B.acik) { kapatBuyuk(); return yut(); }
    if (!bas && basi(k, e)) {
      if (e.repeat) return yut();
      var b = bas = { k: k, kul: false, e: e };
      if (bul(k + '~', e)) b.z = setTimeout(function () { if (bas !== b || b.kul) return; b.kul = true; var u = bul(k + '~', e); if (u) yap(u, e); }, UZUN);
      return yut();
    }
    id = bul(k, e); if (!id) return false;
    if (!e.repeat) yap(id, e);
    return yut();
  }
  W.addEventListener('keydown', isle, true);
  W.addEventListener('keyup', function (e) {
    if (!bas || tusu(e) !== bas.k) return;
    var b = birak(); if (b.kul) return;
    var id = bul(b.k, b.e); if (id) yap(id, b.e);
  }, true);
  W.addEventListener('blur', birak);

  // ── adım işleri
  var GOM = /[?&]gom(ulu)?=1/.test(location.search);
  function izle() { return !!W.CIK_API && !GOM && !!d.getElementById('ci-panel'); }
  function adimda() { return izle(); }
  function panelEl() { return d.getElementById('ci-panel'); }
  function bastan() {
    var t = d.getElementById('ci-tek'), A = W.CIK_API, M = W.AbMedya; if (t) t.click();
    try {   // bu konunun podcasti çalıyorsa ses de adımın başına döner
      var du = M && M.durum && M.durum(); if (!du || !du.acik) return;
      var s = A.ses && A.ses(), L = (A.anlar && A.anlar()) || [], n = A.adim(), x = L.filter(function (q) { return q.p === du.podcast; })[0];
      if (x) M.git(x.t);
      else if (s && s.podcast === du.podcast && s.adim && s.adim.length) { var v = s.adim.filter(function (q) { return Array.isArray(q) && +q[q.length - 1] === n; })[0]; if (v) M.git(+v[0]); }
    } catch (e) { /* ses yok */ }
  }

  // ── büyük görünüm: panelde yalnız bir kısım, panele sığan en büyük yazıyla; son kısımdan sonra panel eski hâline döner
  var B = { acik: false, i: 0, L: [], sus: [], ek: null, say: null };
  function stil() {
    if (d.getElementById('abkt-stil')) return;
    var s = el('style'); s.id = 'abkt-stil';
    s.textContent = '#ci-panel.abkt-b>*:not(.abkt-on):not(.ci-ph){display:none!important}#ci-panel.abkt-b>.abkt-on{margin-block:auto!important;width:auto;max-width:none}' +
      '#ci-panel.abkt-b{display:flex;flex-direction:column;overflow-y:auto}#ci-panel.abkt-b>.ci-ph{flex:none}#ci-panel.abkt-b>.abkt-on{flex:none}' +
      '.abkt-hud{position:fixed;left:50%;top:22px;transform:translateX(-50%);z-index:2147483000;padding:8px 16px;border-radius:14px;background:#1c2028;color:#fff;font:600 19px/1.3 "IBM Plex Sans",system-ui,sans-serif;pointer-events:none}' +
      '.abkt-ay{list-style:none;margin:0;padding:0}.abkt-ay .t9a-dugme{min-width:120px;justify-content:center}.abkt-ay .bek{outline:3px solid #1d5fd6;outline-offset:2px}.abkt-uy{color:#b3261e;font-weight:600}';
    (d.head || d.documentElement).appendChild(s);
  }
  function kisimlar() {
    var P = panelEl(), L = [];
    [].forEach.call(P.children, function (x) {
      if (x === B.ek || x.matches('.ci-ph,nav,.ci-kom,button,script,style,.ci-kit,.ci-kr,.ci-anlar')) return;
      var r = x.getBoundingClientRect(); if (r.width > 20 && r.height > 8 && (x.textContent || '').trim()) L.push(x);
    });
    // tahtadaki bu adımın formülü: panelde formül kutusu yoksa öz cümleden sonra sıraya girer
    var F = [].filter.call(d.querySelectorAll('#ci-tahta-ic .ci-simdi'), function (f) { var m = f.querySelector('.katex-html'); return m && (m.textContent || '').trim() && f.getBoundingClientRect().height > 8; });
    if (F.length) {
      var e = B.ek = el('div', 'abkt-f'); F.forEach(function (f) { var k = f.cloneNode(true); k.classList.remove('ci-yaz'); e.appendChild(k); });
      e.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
      var q = 0; L.forEach(function (x, i) { if (x.matches('.ci-pbas,.ci-asoru,.ci-lead')) q = i + 1; });
      P.insertBefore(e, L[q] || null); L.splice(q, 0, e); e.hidden = true;
    }
    return L;
  }
  function sigar(x, P) {
    if (x.getBoundingClientRect().bottom > P.getBoundingClientRect().bottom - 8 || P.scrollHeight > P.clientHeight + 2) return false;
    if (x.scrollWidth > x.clientWidth + 2) return false;
    return ![].some.call(x.querySelectorAll('.katex-display,.ci-mtex,.ci-tex,.katex'), function (n) { var g = n.getBoundingClientRect(); return n.scrollWidth > n.clientWidth + 2 && n.clientWidth > 0 || g.right > P.getBoundingClientRect().right - 6; });
  }
  function geriAl(x) { if (!x) return; x.classList.remove('abkt-on'); x.style.zoom = ''; if (x === B.ek) x.hidden = true; if (x.__abktAc) { x.__abktAc = 0; x.open = false; } }
  function goster() {
    var P = panelEl(), x = B.L[B.i]; if (!P || !x) return kapatBuyuk();
    stil(); P.classList.add('abkt-b'); x.classList.add('abkt-on'); x.hidden = false;
    if (x.tagName === 'DETAILS' && !x.open) { B.sus.push(x); x.__abktAc = 1; x.open = true; }
    P.scrollTop = 0;
    for (var z = 2.6; z > 1.001; z -= 0.1) { x.style.zoom = z.toFixed(2); if (sigar(x, P)) return; }
    x.style.zoom = '';
  }
  function kapatBuyuk() {
    B.L.forEach(geriAl); var P = panelEl(); if (P) P.classList.remove('abkt-b');
    if (B.ek) { B.ek.remove(); B.ek = null; }
    B.acik = false; B.L = []; B.i = 0; var S = B.sus; B.sus = []; setTimeout(function () { S.forEach(function (x) { x.__abktSus = 0; }); }, 300);
  }
  // büyütürken açılan kutu «açık kalsın» tercihi olarak yazılmaz
  W.addEventListener('toggle', function (e) { var t = e.target; if (t && (t.__abktAc || t.__abktSus || B.sus.indexOf(t) >= 0)) { t.__abktSus = 1; e.stopImmediatePropagation(); } }, true);
  function buyut() {
    if (!B.acik) { B.L = kisimlar(); if (!B.L.length) return; B.acik = true; B.i = 0; goster(); return; }
    geriAl(B.L[B.i]); B.i++;
    if (B.i >= B.L.length) kapatBuyuk(); else goster();
  }
  var yenZ = 0;
  d.addEventListener('ci:adim', function () {   // adım değişti: büyük görünüm yeni adımın ilk kısmıyla sürer
    if (!B.acik) return; B.L = []; B.ek = null; B.sus = []; B.acik = false; var P = panelEl(); if (P) P.classList.remove('abkt-b');
    clearTimeout(yenZ); yenZ = setTimeout(function () { if (!B.acik && izle()) buyut(); }, 60);
  });
  W.addEventListener('resize', function () { if (B.acik) goster(); });

  // ── emoji: «x» ile aynı dizi ve aynı işaretler; hedef büyük görünen kısım (büyük görünüm kapalıysa adımın kendisi)
  var DIZI = ['goz', 'bakti', 'anladi', 'soru', 'tekrar', 'onemli', 'tuzak', 'fikir'], hudZ = 0;
  function hud(m) { stil(); var h = d.querySelector('.abkt-hud'); if (!h) { h = el('div', 'abkt-hud'); h.setAttribute('role', 'status'); h.setAttribute('data-abkisim', 'yok'); d.body.appendChild(h); } h.textContent = m; clearTimeout(hudZ); hudZ = setTimeout(function () { h.remove(); }, 1900); }
  function hedef() {
    var K = W.AbKisim, x = B.acik ? B.L[B.i] : d.querySelector('#ci-panel .ci-pbas'), b = null; if (!x) return null;
    if (x === B.ek) x = d.querySelector('#ci-panel .ci-pbas') || x;   // tahtadaki formülün işareti adımın başlığında durur
    try { b = K && K.isaretBilgi && K.isaretBilgi(x); } catch (e) { b = null; }
    if (b && b.g) return b.g;
    var c = W.CIK_ADIM && W.CIK_ADIM(); return c ? { tur: 'tik', hedef: c.hedef, baslik: c.baslik, rota: c.rota } : null;
  }
  function emoji() {
    var A = W.AbIsaret, g = hedef(); if (!A || !A.bul || !A.koy || !g) return;
    var V = A.bul({ tur: g.tur, hedef: g.hedef, sayfa: g.sayfa }).filter(function (o) { return DIZI.indexOf(o.isaret) >= 0; }).sort(function (p, q) { return (q.z || 0) - (p.z || 0); })[0];
    var yeni = DIZI[(V ? DIZI.indexOf(V.isaret) : -1) + 1];
    if (V) A.kaldir(V.kim);
    if (yeni) { var k = A.koy(Object.assign({}, g, { isaret: yeni })); if (V && k && A.ek && (V.yazi || V.g)) A.ek(k.kim, { yazi: V.yazi || '', g: V.g || [] }); }
    var t = yeni && A.al(yeni); hud(t ? t.emoji + ' ' + t.ad : 'Emoji kalktı');
  }
  function kur(id, o) { IS[id] = o; }
  kur('a.buyut', { uygun: adimda, yap: buyut }); kur('a.bastan', { uygun: adimda, yap: bastan });
  kur('a.geri', { uygun: adimda, yap: function () { W.CIK_API.geri(); } }); kur('a.ileri', { uygun: adimda, yap: function () { W.CIK_API.ileri(); } });
  kur('a.emoji', { uygun: adimda, yap: emoji });

  // ── Ayarlar: uygulamanın ayar sayfasının sonuna bir bölüm (#/ayarlar)
  var AY = null, UYARI = '';
  function cakisan(id, v) { return v ? ISLER.filter(function (x) { return x[0] !== id && al(x[0]) === v; })[0] : null; }
  function yakala(id) {   // tek tuş · iki tuş (ilki basılıyken) · uzun basış
    if (dinle) { dinle = null; }
    var ilk = null, z = 0;
    function son(v) {
      clearTimeout(z); W.removeEventListener('keyup', kalk, true); setTimeout(function () { dinle = null; ayarCiz(); }, 0);
      if (v == null) return;
      var c = cakisan(id, v); UYARI = c ? yazi(v) + ' zaten «' + c[3] + '» tuşu. Önce onu değiştir.' : ''; if (!c) koy(id, v);
    }
    function kalk(e) { if (ilk && tusu(e) === ilk) { e.preventDefault(); e.stopImmediatePropagation(); son(ilk); } }
    dinle = function (e) {
      e.preventDefault(); e.stopImmediatePropagation(); var k = tusu(e);
      if (e.repeat || /^(Shift|Control|Alt|AltGraph|Meta|CapsLock|Dead|Unidentified|Process|)$/.test(k)) return;
      if (k === 'Escape') { son(null); return; }
      if (!ilk) { ilk = k; z = setTimeout(function () { son(ilk + '~'); }, 900); } else if (k !== ilk) son(ilk + '+' + k);
    };
    dinle.id = id; W.addEventListener('keyup', kalk, true); UYARI = ''; ayarCiz();
  }
  function ayarCiz() {
    if (!AY || !AY.isConnected) return;
    var g = AY.querySelector('.t9a-kat-govde'); g.textContent = '';
    var on = el('p', '', 'Tuşa dokun, sonra yeni tuşa bas. İki tuş için ilkini basılı tutup ikinciye bas; uzun basış için tuşu bir saniye tut. Esc vazgeçer.'); on.style.margin = '10px 0'; g.appendChild(on);
    if (UYARI) { var u = el('p', 'abkt-uy', UYARI); u.setAttribute('role', 'alert'); g.appendChild(u); }
    var ul = el('ul', 'abkt-ay'); g.appendChild(ul);
    ISLER.forEach(function (x) {
      var li = el('li', 't9a-satir'), ad = el('div', 't9a-ad'), de = el('div', 't9a-deger'), bek = dinle && dinle.id === x[0];
      ad.appendChild(el('b', '', x[3])); ad.appendChild(el('small', '', x[2]));
      var t = el('button', 't9a-dugme' + (bek ? ' bek' : ''), bek ? 'Tuşa bas…' : yazi(al(x[0]))); t.type = 'button'; t.setAttribute('data-kisayol', x[0]); t.setAttribute('aria-label', x[3] + ': ' + yazi(al(x[0])) + '. Değiştir');
      t.onclick = function () { t.blur(); yakala(x[0]); }; de.appendChild(t);
      if (al(x[0])) { var k = el('button', 't9a-dugme', 'Kapat'); k.style.minWidth = '0'; k.type = 'button'; k.setAttribute('aria-label', x[3] + ' tuşunu kapat'); k.onclick = function () { UYARI = ''; koy(x[0], ''); }; de.appendChild(k); }
      de.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap'; li.appendChild(ad); li.appendChild(de); ul.appendChild(li);
    });
    var s = el('button', 't9a-dugme', 'Hepsini varsayılana döndür'); s.type = 'button'; s.style.margin = '12px 0'; s.onclick = function () { UYARI = ''; ISLER.forEach(function (x) { delete depo()[x[0]]; }); koy(ISLER[0][0], null); }; g.appendChild(s);
  }
  function ayarKur() {
    if (!/^#\/ayarlar/.test(location.hash)) { if (dinle) dinle = null; return; }
    var K = d.querySelector('.t9a'); if (!K || (AY && AY.isConnected)) return;
    stil(); var ornek = K.querySelector(':scope > .t9a-kat .t9a-ok');
    AY = el('div', 't9a-kat'); AY.id = 'abkt-ayar';
    var b = el('button', 't9a-kat-bas'), ad = el('span', 't9a-kat-ad'), gv = el('div', 't9a-kat-govde'); b.type = 'button';
    b.innerHTML = '<svg class="t9a-hs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M6.5 14h11"/></svg>';
    ad.appendChild(el('b', '', 'Podcast ve adım tuşları')); ad.appendChild(el('small', '', '1 · 2 · 3 · 4 · R tuşlarının işleri')); b.appendChild(ad); if (ornek) b.appendChild(ornek.cloneNode(true));
    b.setAttribute('aria-expanded', 'true'); b.onclick = function () { gv.hidden = !gv.hidden; b.setAttribute('aria-expanded', String(!gv.hidden)); };
    AY.appendChild(b); AY.appendChild(gv); K.appendChild(AY); ayarCiz();
  }
  if (/\/(akademi\/)?(index\.html)?$/.test(location.pathname)) {
    var gz = 0; new MutationObserver(function () { if (gz) return; gz = setTimeout(function () { gz = 0; ayarKur(); }, 120); }).observe(d.documentElement, { childList: true, subtree: true });
    W.addEventListener('hashchange', ayarKur); ayarKur();
  }

  W.AbKisayol = { isle: isle, kur: kur, al: al, koy: koy, yazi: yazi, isler: function () { return ISLER.map(function (x) { return x.slice(); }); }, buyuk: function () { return B.acik ? { i: B.i, n: B.L.length, el: B.L[B.i] } : null; } };
  try { d.dispatchEvent(new CustomEvent('abkisayol:hazir')); } catch (e) { /* yok */ }
})();
