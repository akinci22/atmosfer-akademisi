// Atmosfer Akademisi · ders sayfasına «VİZE» kısmı (16 Ara 2026). Uygulama derlemesine dokunmadan, ders
// sayfasında (#/ders/<id>) başlığın altına büyük kırmızı VİZE kutusu ekler. Kalıcı gözlemci YOK (Süz/kaydırma
// yükü olmasın): yalnız rota değişince ~8 sn boyunca kısa aralıkla yerinde mi diye bakar.
(() => {
  'use strict';
  if (window.__vizeDugme) return; window.__vizeDugme = 1;
  const KOK = new URL('../', document.currentScript ? document.currentScript.src : location.href);
  const VIZE = {
    'mto-303': {
      baslik: 'VİZE · 16 Aralık',
      alt: 'CFD vizesi için hazırlanan her şey burada.',
      bag: [
        ['soru-cozum/mto303e/cikarim-izle/', '▶ Çıkarım izle', 'Laplace (eliptik) ve ısı denklemi (parabolik) türetimi tahtada çiziliyormuş gibi adım adım: ne, neden, nereden + üç bakış'],
        ['soru-cozum/mto303e/kar-cfd/', '❄ Kar yağışı ve CFD', 'Deniz etkili kar, KKD rüzgâr ve fetch, 850 hPa–deniz farkı, model hatası; CFD sorusu ve kısa cevap'],
        ['soru-cozum/mto303e/turetim/', '◆ 6 konu odası', 'Taylor · FTCS · sınıflandırma · Laplace + GS · ısı · RK4 — son 1 saat / sınav yürüyüşü / öğrenci dili / tam türetim'],
        ['soru-cozum/mto303e/vize-defter/', '📓 reMarkable defteriyle eş', 'Tabletteki türetim defterinin aynısı, bölüm başına defter sayfa no'],
        ['soru-cozum/mto303e/vize/', '🎯 Çekirdek + deneme sınavı', 'Vize çekirdeği, deneme 1 soruları ve çözümleri'],
      ],
    },
    'mto-323': {
      baslik: '2. VİZE · 17 Aralık',
      alt: 'Atmosfer Kimyası 2. vizesi için hazırlanan her şey burada.',
      bag: [
        ['soru-cozum/mto323/hazirlik/', '✎ 2. vize hazırlığı · 102 soru', '15 konu, çıkma olasılığı, hızlı tur, adım adım çözüm: Chapman, klor katalizi ve ozon deliği, Henry yasası ve asit yağışı, aerosol, sera etkisi, Pinatubo'],
        ['soru-cozum/mto323/vize/', '🎯 Vizeye özel bölüm', 'Vize çekirdeği ve deneme soruları'],
      ],
    },
    'mto-302': {
      baslik: 'VİZE · 22 Aralık',
      alt: 'Sinoptik vize + kısa sınav 2 için hazırlanan her şey burada (cevaplar İngilizce).',
      bag: [
        ['soru-cozum/mto302e/cikarim-izle/', '▶ Çıkarım izle · 16 soru tipi', 'SYNOP çözme, istasyon modeli, hodograf, izobar, cephe, boş harita (izobar + L + cephe), adveksiyon, trof, kalınlık, yer rüzgârı, okluzyon, jet, termal rüzgâr, kararlılık, meteogram: adım adım, canlı benzetimle'],
        ['soru-cozum/mto302e/calis/', '✎ Sınav atölyesi', 'Soru bankası, hızlı tur, adım adım çözüm'],
        ['soru-cozum/mto302e/sc2/', '◆ Soru çözümü 2', 'Çözümlü soru seti'],
        ['soru-cozum/mto302e/harita/', '🗺 Elle harita çizimi', 'İzobar, cephe, trof çizimi alıştırması'],
      ],
    },
    'mto-229': {
      baslik: '2. VİZE · 22 Aralık',
      alt: 'Bulut ve Yağış Fiziği 2. vizesi için hazırlanan her şey burada (formül sayfası verilir, hesap makinesi gerekir).',
      bag: [
        ['soru-cozum/mto342e/cikarim-izle/', '▶ Çıkarım izle · 12 soru tipi', 'Kuru kaldırma örneği, kaldırma kuvveti, Kelvin, Köhler, CCN, tohumlama, bulut türleri, kararlılık + LFC/CAPE, Bergeron, sis, higroskopiklik, föhn: adım adım, canlı benzetimle'],
        ['soru-cozum/mto342e/hazirlik/', '✎ 2. vize hazırlığı', 'Konu konu sorular ve çözümler'],
        ['soru-cozum/mto342e/calis/', '🎯 Sınav atölyesi', 'Soru bankası ve hızlı tur'],
      ],
    },
  };
  const CSS = `.vz-kutu{margin:14px 0 16px;border:2px solid #b42318;border-radius:14px;padding:12px 14px;background:#fff5f4}
.vz-kutu h2{margin:0;font-size:24px;line-height:1.2;color:#b42318;letter-spacing:.02em}
.vz-kutu p{margin:2px 0 10px;color:#5a6370;font-size:15px}
.vz-kutu a{display:block;text-decoration:none;color:#1b1f24;background:#fff;border:1px solid #f0c7c3;border-radius:10px;padding:9px 12px;margin-top:8px}
.vz-kutu a b{display:block;font-size:17px;color:#b42318} .vz-kutu a span{font-size:14px;color:#5a6370}
.vz-kutu a:hover{border-color:#b42318}`;
  function ekle() {
    const m = location.hash.match(/^#\/ders\/([\w-]+)\/?$/);
    const v = m && VIZE[m[1]];
    if (!v) return true;
    const bas = document.querySelector('header.y8-ders-bas, header.a6-bas');
    if (!bas) return false;
    if (bas.querySelector('.vz-kutu')) return true;
    if (!document.getElementById('vz-stil')) { const s = document.createElement('style'); s.id = 'vz-stil'; s.textContent = CSS; document.head.appendChild(s); }
    const k = document.createElement('section'); k.className = 'vz-kutu'; k.setAttribute('aria-label', v.baslik);
    k.innerHTML = `<h2>🎯 ${v.baslik}</h2><p>${v.alt}</p>` + v.bag.map(([y, a, t]) => `<a href="${new URL(y, KOK).href}"><b>${a} →</b><span>${t}</span></a>`).join('');
    bas.appendChild(k);
    return true;
  }
  let say = null;
  function izle() {
    clearInterval(say); let n = 0;
    say = setInterval(() => { ekle(); if (++n > 27) clearInterval(say); }, 300);
  }
  addEventListener('hashchange', izle);
  izle();
})();
