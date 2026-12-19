// Atmosfer Akademisi · uygulama içi «İzle» ve sınav çözümü → çıkarım izle köprüsü (19 Ara 2026).
// Uygulama derlemesine dokunmadan, karşılığı olan yerde «▶ Adım adım izle» düğmesi ekler; bağ çıkarım izle
// sayfasının tam ilgili konu + adımına aynı sekmede gider (geri tuşu uygulamadaki yere döner). Üç yer:
//  1) benzetim / kavram «İzle» çağrısı (.t9izle3-cagri, kapsayıcının data-sim değeri): geniş ekranda düğmenin
//     hemen altına, dar ekranda (yapışkan çağrı büyümesin) sahnenin üstüne;
//  2) ispat / öğren sayfası (rota): başlığın (h1) altına tek düğme;
//  3) konu oynatıcı 6. adım (.a6-oyn[data-konu][data-adim=6]): seçili sınav sorusunun hemen üstüne.
// Eşleşme yoksa hiçbir şey yapmaz; hata olursa sessizce çıkar. Gözlemci yalnız ilgili rotalarda açık.
// Tablo üreticisi: ereader-studio/tools/sc_sinav/_cik_tek/b2/tablo_uret.py + kur.py (elle düzenleme yerine yeniden üret).
(() => {
  'use strict';
  if (window.__izleKopru) return; window.__izleKopru = 1;
  let KOK;
  try { KOK = new URL('../', document.currentScript ? document.currentScript.src : location.href); } catch (e) { return; }
  // konu: id -> [ders yolu, ad, adım sayısı]; sim / rota / akis: -> [konu, adım, güven y|o]
  const T = {"konu":{"b10sis":["mto342e","Sis türleri + karışma sisi",17],"b13junge":["mto342e","Junge dağılımı · n = C·R⁻⁴·ΔR",13],"b14kolon":["mto342e","Kolon suyu → gizli ısı → ısınma",16],"b1ornek":["mto342e","Kuru kaldırma + ısıtma (EXAMPLE)",19],"b2kuvvet":["mto342e","Kaldırma kuvveti: T_v + yağış yükü",15],"b3kelvin":["mto342e","Kelvin eğrilik etkisi",17],"b4kohler":["mto342e","Köhler: R*, S*, aktivasyon",17],"b5ccn":["mto342e","Aktive CCN · N = C·S^k",19],"b6tohum":["mto342e","Bulut tohumlama: koşul ve tasarım",18],"b7bulut":["mto342e","Kaldırma, bulut adı, bulut tabanı",18],"b8kararlilik":["mto342e","Kararlılık, LFC, CAPE",18],"b9bergeron":["mto342e","Soğuk bulut · Bergeron süreci",18],"s11jet":["mto302e","İzotak, jet ekseni, J çekirdeği",18],"s12termal":["mto302e","Termal rüzgâr · dönüş ↔ adveksiyon",18],"s16bosharita":["mto302e","Boş harita · izobar + L + cephe",16],"s17odevyer":["mto302e","Ödev: yer haritası analizi",17],"s18odev850":["mto302e","Ödev · 850 hPa adveksiyon",17],"s19odevust":["mto302e","Ödev: 700 / 500 oluk-sırt + 300 jet",19],"s22sondaj":["mto302e","Sondaj: LCL · LFC · CAPE · TT · K",16],"s2model":["mto302e","İstasyon modeli iki yönlü",17],"s4izobar":["mto302e","Yer haritası · izobar çizimi",16],"s6adveksiyon":["mto302e","Adveksiyon: W / C / 0 ve hesap",18],"s7trof":["mto302e","Trof, sırt, V–U trof ve col",18],"s9yerruzgar":["mto302e","Yerde rüzgâr · L, H, CONV, DIV",16]},"sim":{"k-advection":["s6adveksiyon",5,"y"],"advection-1d":["s6adveksiyon",1,"o"],"k-divergence":["s9yerruzgar",8,"y"],"k-thermalwind":["s12termal",4,"y"],"thermal-wind":["s12termal",10,"y"],"kohler":["b4kohler",7,"y"],"k-kohler":["b4kohler",7,"y"],"parcel-lift":["b8kararlilik",10,"y"],"k-thermo-lapse":["b8kararlilik",3,"y"],"k-thermo-kaldirma":["b2kuvvet",1,"o"],"k-skewt":["s22sondaj",3,"y"],"k-condensation":["b1ornek",1,"o"]},"rota":{"ispat/kelvin-egrilik":["b3kelvin",3,"y"],"ispat/kohler-egrisi":["b4kohler",7,"y"],"ispat/bergeron-sureci":["b9bergeron",6,"y"],"ispat/lcl-yukselen-parsel":["b1ornek",8,"y"],"ispat/cape-kaldirma":["b8kararlilik",12,"y"],"ispat/clausius-clapeyron":["b9bergeron",4,"y"],"ispat/adveksiyon-sicaklik":["s6adveksiyon",13,"y"],"ispat/termal-ruzgar-yon-donusu":["s12termal",5,"y"],"ispat/termal-ruzgar":["s12termal",1,"o"],"ispat/jeostrofik-ruzgar":["s9yerruzgar",1,"o"],"ogren/stability":["b8kararlilik",1,"o"],"ogren/cape":["b8kararlilik",12,"y"],"ogren/thermalwind":["s12termal",1,"o"],"ogren/advection":["s6adveksiyon",1,"o"]},"akis":{"mto-302/genel-akis":[["s17odevyer",1,"y"]],"mto-302/istasyon-okuma":[["s2model",13,"y"]],"mto-302/seviye-parametreleri":[["s4izobar",1,"o"],["s4izobar",1,"o"]],"mto-302/ara-degerleme":[["s16bosharita",6,"y"],["s16bosharita",1,"o"]],"mto-302/izobar-merkez":[["s9yerruzgar",5,"y"],["s16bosharita",5,"y"]],"mto-302/izoterm-renk":[["s19odevust",1,"o"]],"mto-302/adveksiyon-850":[["s18odev850",1,"y"],["s6adveksiyon",5,"y"]],"mto-302/oluk-sirt":[["s7trof",3,"y"]],"mto-302/jet-300":[["s2model",14,"y"],["s11jet",2,"y"]],"mto-302/dikey-tutarlilik":[["s19odevust",1,"o"]],"mto-302/kontrol-listesi":[["s4izobar",8,"y"],null],"mto-229/birinci-yasa-theta-basinc":[["b1ornek",1,"o"],null,["b1ornek",1,"o"],["b8kararlilik",1,"o"],["b1ornek",3,"y"],null,null,["b2kuvvet",7,"y"],null],"mto-229/theta-e-cape-entropi":[["b8kararlilik",12,"y"],null,null,["b1ornek",13,"y"],["b1ornek",13,"y"],["b8kararlilik",1,"o"],null,["b8kararlilik",1,"o"],null,null],"mto-229/karisma-orani-bagil-nem-lcl":[["b1ornek",1,"o"],["b1ornek",1,"o"],["b1ornek",1,"o"],null,["b2kuvvet",1,"o"],null],"mto-229/kolon-suyu-yogusma-butce":[["b14kolon",1,"y"],["b14kolon",1,"y"],["b14kolon",15,"y"],null],"mto-229/clausius-clapeyron-bergeron":[["b1ornek",1,"o"],["b9bergeron",8,"y"],null,["b1ornek",5,"y"],["b9bergeron",4,"y"],["b9bergeron",4,"y"],["b9bergeron",9,"y"],null,["b10sis",4,"y"]],"mto-229/lwc-damla-spektrumu-siniflama":[["b5ccn",1,"o"],null,["b7bulut",1,"o"],null,null,["b5ccn",10,"y"],["b5ccn",10,"y"],null],"mto-229/kumulus-adyabatik-lwc-kalorimetri":[["b9bergeron",1,"o"],["b8kararlilik",1,"o"],null,null,null,null,null],"mto-229/homojen-cekirdeklenme-kelvin":[["b3kelvin",1,"y"],["b3kelvin",9,"y"],["b9bergeron",1,"o"],["b3kelvin",1,"o"],null,null,null,["b3kelvin",1,"o"]],"mto-229/kararlilik-sis-ozel-bulutlar":[["b8kararlilik",5,"y"],["b8kararlilik",3,"y"],["b7bulut",11,"y"],["b10sis",1,"o"],["b10sis",1,"o"],["b10sis",1,"o"]],"mto-229/raoult-kohler-kritik-yaricap":[["b4kohler",6,"y"],["b4kohler",7,"y"],["b4kohler",7,"y"],["b4kohler",13,"y"],["b4kohler",1,"o"],["b4kohler",7,"y"]],"mto-229/junge-ccn-bulut-tohumlama":[["b13junge",1,"y"],["b13junge",1,"y"],["b6tohum",8,"y"],["b13junge",1,"y"]]}};
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const adres = (h) => new URL('soru-cozum/' + T.konu[h[0]][0] + '/cikarim-izle/#/' + h[0] + '/' + h[1], KOK).href;
  const CSS = `.ck-izle{display:block;box-sizing:border-box;min-width:0;text-decoration:none;color:#1b1f24;background:#fff5f4;border:2px solid #b42318;border-radius:10px;padding:8px 12px;margin:8px 0 0;text-align:left;font-family:'IBM Plex Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-style:normal;letter-spacing:normal}
.ck-izle,.ck-izle *{text-decoration:none!important}
.ck-izle b{display:block;font-weight:700;font-size:17px;line-height:1.3;font-family:inherit;color:#b42318}
.ck-izle span{display:block;font-size:14px;line-height:1.35;font-weight:400;color:#5a6370;overflow-wrap:anywhere}
.ck-izle:hover{background:#ffe9e6}.ck-izle:focus-visible{outline:2px solid #b42318;outline-offset:2px}
.ck-izle.ck-dar{margin:0 0 10px}.ck-izle.ck-dar:has(+ .sk-scene){margin:0 12px 10px}.ck-izle.ck-sayfa{margin:10px 0 14px;max-width:640px}.ck-izle.ck-akis{margin:0}
@media (max-width:999px){.ck-izle.ck-genis{display:none!important}}
@media (min-width:1000px){.ck-izle.ck-dar{display:none!important}}
.t9izle2-ust>.t9izle3-cagri .ck-izle,.t9izle2-yuva>.t9izle3-cagri .ck-izle,.tam-acik>.t9izle3-cagri .ck-izle{display:none!important}`;
  const anahtar = (h) => h[0] + '/' + h[1];
  function dugme(h, tur) {
    const a = document.createElement('a');
    a.className = 'ck-izle ' + tur;
    yaz(a, h);
    return a;
  }
  function yaz(a, h) {
    const k = T.konu[h[0]];
    a.href = adres(h);
    a.dataset.ck = anahtar(h);
    a.setAttribute('aria-label', 'Adım adım izle: ' + k[1] + ', ' + h[1] + '. adım');
    a.innerHTML = '<b>▶ Adım adım izle →</b><span>Çıkarım izle · ' + esc(k[1]) + ' · ' + h[1] + '. adım / ' + k[2] + '</span>';
  }
  function stil() {
    if (document.getElementById('ck-izle-stil')) return;
    const s = document.createElement('style'); s.id = 'ck-izle-stil'; s.textContent = CSS; document.head.appendChild(s);
  }
  const rota = () => { try { return decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'); } catch (e) { return []; } };

  function tara() {
    const r = rota();
    const sayfaRota = r[0] === 'ispat' || r[0] === 'ogren';
    // eskiyen düğmeler (aynı kapsayıcıda başka sayfaya geçildiyse): güncelle ya da gizle
    const tut = (d, h) => { if (!h) { if (!d.hidden) d.hidden = true; return; } if (d.dataset.ck !== anahtar(h)) yaz(d, h); if (d.hidden) d.hidden = false; };
    for (const d of document.querySelectorAll('.ck-izle.ck-dar')) {
      const n = d.nextElementSibling;
      tut(d, !sayfaRota && n && n.hasAttribute('data-sim') ? T.sim[n.getAttribute('data-sim')] : null);
    }
    for (const d of document.querySelectorAll('.ck-izle.ck-sayfa')) tut(d, sayfaRota ? T.rota[r[0] + '/' + r[1]] : null);
    // 2) ispat / öğren: h1 altına tek düğme (sayfadaki gömülü benzetimlere ayrıca eklenmez)
    if (sayfaRota) {
      const h = T.rota[r[0] + '/' + r[1]];
      const h1 = h && document.querySelector('main h1, #root h1');
      if (h1 && !(h1.nextElementSibling && h1.nextElementSibling.classList.contains('ck-izle'))) { stil(); h1.insertAdjacentElement('afterend', dugme(h, 'ck-sayfa')); }
      return;
    }
    // 1) benzetim / kavram «İzle» çağrısı
    for (const c of document.querySelectorAll('.t9izle3-cagri')) {
      const kap = c.closest('[data-sim]');
      const h = kap && T.sim[kap.getAttribute('data-sim')];
      if (!h) continue;
      stil();
      if (!c.querySelector(':scope > .ck-izle')) c.appendChild(dugme(h, 'ck-genis'));
      const on = kap.previousElementSibling;
      if (kap.parentElement && !(on && on.classList.contains('ck-dar'))) kap.parentElement.insertBefore(dugme(h, 'ck-dar'), kap);
    }
    // 3) konu oynatıcı, 6. adım: seçili sınav sorusu
    if (r[0] !== 'ders' || r[2] !== 'k') return;
    const o = document.querySelector('.a6-oyn[data-konu]');
    const L = o && o.getAttribute('data-adim') === '6' && T.akis[r[1] + '/' + o.getAttribute('data-konu')];
    const des = L && o.querySelector('.a6-adim[data-adim="6"] .a6-deste');
    if (!des || !des.parentElement) return;
    const ic = des.parentElement;
    const cip = Array.from(ic.querySelectorAll('.a6-s6-sec > button'));
    let i = cip.findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    if (i < 0) i = 0;
    const h = L[i];
    let d = ic.querySelector(':scope > .ck-izle');
    if (!h) { if (d && !d.hidden) d.hidden = true; return; }
    stil();
    if (!d) { ic.insertBefore(dugme(h, 'ck-akis'), des); return; }
    if (d.dataset.ck !== anahtar(h)) yaz(d, h);
    if (d.hidden) d.hidden = false;
    if (d.nextElementSibling !== des) ic.insertBefore(d, des);
  }
  const guvenli = () => { try { tara(); } catch (e) { /* uygulamayı asla bozma */ } };
  let bekle = 0;
  let mo = null;
  try { mo = new MutationObserver(() => { if (!bekle) bekle = setTimeout(() => { bekle = 0; guvenli(); }, 150); }); } catch (e) { mo = null; }
  const ilgili = () => /^#\/(lab|ispat|ogren|ders\/[\w-]+\/k)\//.test(location.hash);
  let acik = false;
  function bagla() {
    try {
      if (ilgili()) {
        if (mo && !acik && document.body) { mo.observe(document.body, { childList: true, subtree: true }); acik = true; }
        guvenli(); setTimeout(guvenli, 400); setTimeout(guvenli, 1500);
      } else if (mo && acik) { mo.disconnect(); acik = false; }
    } catch (e) { /* sessiz */ }
  }
  addEventListener('hashchange', bagla);
  bagla();
})();
