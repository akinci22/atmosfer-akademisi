/* Harita Okulu → «▶ Adım adım izle» girişleri.
   Laboratuvar kartı (div[data-lab]) sayfaya gelince ipucu satırının sonuna, laboratuvar dizininde başlığın altına
   «harita ↔ 3B adım adım» sayfasının ilgili konusuna bağ ekler. Uygulamanın kendi koduna dokunmaz.
   Yeni konu yayınlanınca KONU listesine eklenir; listede olmayan konuya bağ çıkmaz. */
(function () {
  'use strict';
  if (window.__hoIzleGiris) return;
  window.__hoIzleGiris = 1;
  var YOL = '../soru-cozum/mto302e/harita-izle/';
  var KONU = {
    u1soguk: 'Soğuk cephe', u2sicak: 'Sıcak cephe', u3oklus: 'Oklüzyon', u4siklon: 'Dalga siklonu',
    u5duragan: 'Durağan cephe', u6trof: 'Trof ve sırt', u7kalinlik: 'Seviyeler ve kalınlık', u8jet: 'Jet çekirdeği',
    u9termal: 'Termal rüzgâr', u10zincir: 'Analiz zinciri', u11indeks: 'Kararsızlık indeksleri'
  };
  var LAB = {
    cephe: ['u1soguk', 'u2sicak', 'u3oklus', 'u4siklon', 'u5duragan'],
    harita: ['u4siklon', 'u1soguk', 'u2sicak'],
    trof: ['u6trof'], trof3b: ['u6trof'],
    kalinlik3b: ['u7kalinlik'], seviyeler: ['u7kalinlik'],
    jet3b: ['u8jet'],
    adveksiyon: ['u9termal'], termal: ['u9termal'],
    zincir: ['u10zincir', 'u4siklon'], kodcoz: ['u10zincir'], kurucu: ['u10zincir'], ongoru: ['u10zincir', 'u4siklon'],
    indeks: ['u11indeks']
  };

  function stil() {
    if (document.getElementById('ho-izle-stil')) return;
    var s = document.createElement('style'); s.id = 'ho-izle-stil';
    s.textContent = '.ho-izle{display:inline-flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin-left:8px;font-size:.84rem;font-weight:600;vertical-align:baseline}' +
      '.ho-izle a{color:#0b62c4;text-decoration:none;white-space:nowrap;border-bottom:1px solid rgba(11,98,196,.35)}.ho-izle a:hover{border-bottom-color:#0b62c4}' +
      '.ho-izle>span{color:#b3261e;white-space:nowrap}.ho-izle.blok{display:flex;margin:6px 0 0}' +
      ':root[data-theme="dark"] .ho-izle a{color:#7db7ff;border-bottom-color:rgba(125,183,255,.4)}:root[data-theme="dark"] .ho-izle>span{color:#ff8a80}';
    document.head.appendChild(s);
  }
  function baglar(ids, on) {
    var d = document.createElement('span'); d.className = 'ho-izle';
    d.setAttribute('data-ab-yok', '1');
    var h = '<span>▶ ' + on + '</span>';
    ids.forEach(function (k) { h += '<a href="' + YOL + '#/' + k + '/1">' + KONU[k] + '</a>'; });
    d.innerHTML = h;
    return d;
  }
  function kart(el) {
    if (el.querySelector('.ho-izle')) return;
    var ids = (LAB[el.getAttribute('data-lab')] || []).filter(function (k) { return KONU[k]; });
    if (!ids.length) return;
    var d = baglar(ids, 'Adım adım izle:'), ipucu = el.querySelector('.lab-hint');
    if (ipucu) ipucu.appendChild(d);
    else { d.classList.add('blok'); el.insertBefore(d, el.firstChild); }
  }
  function dizin() {
    var bas = document.querySelector('.chap-head.ana-bas');
    if (!bas || bas.querySelector('.ho-izle')) return;
    var h1 = bas.querySelector('h1');
    if (!h1 || (h1.textContent || '').trim() !== 'Laboratuvar') return;
    var ids = Object.keys(KONU), d = baglar(ids, 'Harita ↔ 3B adım adım:');
    d.classList.add('blok');
    bas.appendChild(d);
  }
  var bekle = 0;
  function tara() {
    bekle = 0; stil();
    var L = document.querySelectorAll('[data-lab]'), i;
    for (i = 0; i < L.length; i++) kart(L[i]);
    dizin();
  }
  function iste() { if (!bekle) bekle = setTimeout(tara, 120); }
  function basla() {
    tara();
    if (window.MutationObserver) new MutationObserver(iste).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) basla(); else document.addEventListener('DOMContentLoaded', basla);
})();
