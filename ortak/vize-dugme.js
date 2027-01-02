// Atmosfer Akademisi · ders sayfasına «VİZE» kısmı (16 Ara 2026). Uygulama derlemesine dokunmadan, ders
// sayfasında (#/ders/<id>) başlığın altına büyük kırmızı VİZE kutusu ekler. Kalıcı gözlemci YOK (Süz/kaydırma
// yükü olmasın): yalnız rota değişince ~8 sn boyunca kısa aralıkla yerinde mi diye bakar.
// 19 Ara (B1): 302 / 229 kutuları CFD kutusunun sırasıyla eşitlendi (▶ çıkarım izle → ödev / proje adım adım → soru çözümleri →
// sınav atölyesi → deneme); 351 kutusu eklendi (çıkarım izle sayfası henüz yok, yer tutucu konmadı). Masada iki sütun.
// 19 Ara (ENT): 302 «Harita ödevi» kartı çıkarım izle ödev konusuna (#/s17odevyer/1); eski harita/odev sayfası ikincil kart.
(() => {
  'use strict';
  if (window.__vizeDugme) return; window.__vizeDugme = 1;
  try { const x = JSON.parse(localStorage.getItem('ak-defter-anahtar') || 'null'); if (!x || !x.k) return; } catch (e) { return; } // ANA KURAL 23.12: parola girilmemiş cihazda VİZE kutusu hiç yok
  const KOK = new URL('../', document.currentScript ? document.currentScript.src : location.href);
  const VIZE = {
    'mto-303': {
      baslik: 'Buraya kadarki konular · toparlama',
      alt: 'CFD’de şimdiye kadarki konuların hepsi tek yerde.',
      bag: [
        ['soru-cozum/mto303e/kartlar/', '🃏 Bölüm kartları · büyük yazı', '16 bölüm, telefonda kart kart. Noktalı çizgili kelimeye dokun → tanım, formül, geçtiği kartlar; yukarı it ve tut → o adımın animasyonu; aşağı it ve tut → buraya kadar ne yaptık; yazı boyutu A+ … A+++'],
        ['soru-cozum/mto303e/cikarim-izle/', '▶ Soru tipleri adım adım · animasyonlu', '16 soru tipi: toplam türev, Euler, RK4, sonlu fark, PDE tipi, Laplace, sınır koşulu, Thomas, ısı, adveksiyon şemaları, von Neumann, dalga, türbülans, OpenFOAM, kod okuma; benzetimi kendin oynat'],
        ['soru-cozum/mto303e/kar-cfd/', '❄ Kar yağışı ve CFD', 'Deniz etkili kar, KKD rüzgâr ve fetch, 850 hPa–deniz farkı, model hatası; CFD sorusu ve kısa cevap'],
        ['soru-cozum/mto303e/turetim/', '◆ 6 konu odası', 'Taylor · FTCS · sınıflandırma · Laplace + GS · ısı · RK4 — son 1 saat / sınav yürüyüşü / öğrenci dili / tam türetim'],
        ['soru-cozum/mto303e/vize-defter/', '📓 reMarkable defteriyle eş', 'Tabletteki türetim defterinin aynısı, bölüm başına defter sayfa no'],
        ['soru-cozum/mto303e/vize/', '🎯 Çekirdek + deneme sınavı', 'Vize çekirdeği, deneme 1 soruları ve çözümleri'],
      ],
    },
    'mto-323': {
      baslik: 'Buraya kadarki konular · toparlama',
      alt: 'Atmosfer Kimyası’nda şimdiye kadarki konuların hepsi tek yerde.',
      bag: [
        ['soru-cozum/mto323/bugun/', '📍 Bugün ne çalışacağım?', 'Sırayla konular; her birinin anlatımı, podcasti, kartı, sorusu ve çözümü yan yana', '2027-01-03'],
        ['soru-cozum/mto323/cikarim-izle/', '▶ Adım adım izle · 23 konu', 'Sekiz slayt setinin hepsi: hava bileşimi, yoğunluk, ölçek yüksekliği, katmanlar, Chapman, ozon deliği, döngüler, karbon ayak izi; ışınım, aerosol, emisyon, organikler, smog ve asit yağışı. Hareketli tepkimeler, «kâğıda ne yazılır» ve «önce sen dene» kutuları'],
        ['soru-cozum/mto323/kartlar/', '🃏 Soru kartları · parmakla geç', 'Konu konu soru ve kısa cevap; aşağı it → o adımın animasyonu, kulaklık → o adımı anlatan ses'],
        ['soru-cozum/mto323/hazirlik/', '✎ Toparlama soruları · 102 soru', '15 konu, çıkma olasılığı, hızlı tur, adım adım çözüm: Chapman, klor katalizi ve ozon deliği, Henry yasası ve asit yağışı, aerosol, sera etkisi, Pinatubo'],
        ['soru-cozum/mto323/vize/', '🎯 Çekirdek ve deneme', 'Konuların çekirdeği ve deneme soruları'],
      ],
    },
    'mto-302': {
      baslik: 'Buraya kadarki konular · toparlama',
      alt: 'Sinoptikte şimdiye kadarki konuların hepsi tek yerde (kısa sınav 2 dahil; cevaplar İngilizce).',
      bag: [
        ['soru-cozum/mto302e/cikarim-izle/', '▶ Çıkarım izle · soru tipleri', 'SYNOP çözme, istasyon modeli, hodograf, izobar, cephe, boş harita (izobar + L + cephe), adveksiyon, trof, blokaj (Omega, Rex), kalınlık, yer rüzgârı, okluzyon, jet, termal rüzgâr, kararlılık, sondaj ve indisler (LCL, LFC, TT, K), meteogram, harita ödevi: tahtada çiziliyormuş gibi adım adım, canlı benzetimle'],
        ['soru-cozum/mto302e/kartlar/', '🃏 Soru kartları · parmakla geç', 'Telefonda kart kart: her kart bir soru ve kısa öz cevap. Yukarı it → öğrenci dili, akademik, sahadan, English; aşağı it → adım adım izle kartın içinde. Hazır desteler + kendi desten, üç renkli tik'],
        ['soru-cozum/mto302e/kartlar/#d=kv-hizli', '🧭 Ana kavramlar · hızlı tur', 'Basınçtan fırtınaya 10 kavram: her birinden en önemli 3 soru. Kart aşağı itilince sesli 3B adım açılır; sınavda böyle sorulur satırı İngilizce soru ve cevabı verir'],
        ['soru-cozum/mto302e/cikarim-izle/#/s17odevyer/1', '🗺 Harita ödevi · adım adım izle', 'Yer haritasından başlar; 850 hPa ve 700 / 500 / 300 hPa ayrı konular: her adımda haritanın neresine bakılacağı, tahtada çiziliyormuş gibi'],
        ['soru-cozum/mto302e/harita-izle/', '🌐 Harita ↔ 3B adım adım', 'Harita, üç boyut ve kesit aynı sahnede: cepheler, oklüzyon, siklon, trof, kalınlık, jet, termal rüzgâr, analiz zinciri, indeksler (11 konu)'],
        ['hava-analizi-proje-rehberi/', '🧭 Proje rehberi adım adım', 'Brifing sunumu, proje raporu ve sunumu adım adım'],
        ['soru-cozum/mto302e/sc2/', '◆ Soru çözümü 2 · 23 soru', 'İstasyon modelinden cephe ve okluzyona çözümlü set; her sorunun yanında ▶ adım adım izle'],
        ['soru-cozum/mto302e/', '📘 Soru çözüm kitabı', 'İzobar, trof, çekirdek, adveksiyon, barotropik / baroklinik: adım adım çözüm + ▶ adım adım izle'],
        ['soru-cozum/mto302e/calis/', '✎ Sınav atölyesi', 'Soru bankası, hızlı tur, adım adım çözüm'],
        ['soru-cozum/mto302e/kesif/', '🔎 Sorularla keşif', 'Konuyu sorular üzerinden tek akışta gez'],
        ['soru-cozum/mto302e/harita/', '✏ Elle harita çizimi', 'İzobar, cephe, trof çizimi alıştırması'],
        ['soru-cozum/mto302e/harita/odev/', '🗺 Harita ödevi sayfası', '5 gerçek harita (yer, 850, 700, 500, 300 hPa) tek sayfada; her haritada ▶ adım adım izle'],
        ['soru-cozum/mto302e/calis/#deneme', '🎯 Deneme sınavı', 'Süreli deneme, sonunda çözümlerle inceleme'],
      ],
    },
    'mto-229': {
      baslik: 'Buraya kadarki konular · toparlama',
      alt: 'Bulut ve Yağış Fiziği’nde şimdiye kadarki konuların hepsi tek yerde (formül sayfası verilir, hesap makinesi gerekir).',
      bag: [
        ['soru-cozum/mto342e/cikarim-izle/', '▶ Çıkarım izle · soru tipleri', 'Kuru kaldırma örneği, kaldırma kuvveti, Kelvin, Köhler, CCN, Junge dağılımı, tohumlama, bulut türleri, kararlılık + LFC/CAPE, Bergeron, sis, higroskopiklik, kolon suyu (yağışa geçebilir su, gizli ısı, ısınma), föhn: tahtada çiziliyormuş gibi adım adım, canlı benzetimle'],
        ['soru-cozum/mto342e/kartlar/', '🃏 Soru kartları · parmakla geç', 'Telefonda kart kart: her kart bir soru ve kısa öz cevap. Yukarı it → öğrenci dili, akademik, sahadan, English; aşağı it → adım adım izle kartın içinde. Hazır desteler + kendi desten, üç renkli tik'],
        ['bulut-fizigi-rehberi/', '🧭 Proje rehberi adım adım', 'Gökyüzü fotoğrafından Skew-T’ye: dönem projesi adım adım'],
        ['soru-cozum/mto342e/proje-izle/', '☁ Bulut projesi · adım adım izle', '30 günlük bulut takviminden beş günün sondajına: okta, METAR, e_s, eğim formülü, Euler / RK4, θ, LCL, CAPE; yanında kendi yazdığımız kod satır satır'],
        ['soru-cozum/mto342e/', '📘 Soru çözüm kitabı · 46 soru', 'Konu konu adım adım çözüm; çözümün yanında ▶ adım adım izle'],
        ['soru-cozum/mto342e/hazirlik/', '✎ Toparlama soruları', 'Konu konu sorular ve çözümler; çözümün yanında ▶ adım adım izle'],
        ['soru-cozum/mto342e/calis/', '🎯 Sınav atölyesi', 'Soru bankası ve hızlı tur'],
        ['soru-cozum/mto342e/calis/#deneme', '⏱ Deneme sınavı', 'Süreli deneme, sonunda çözümlerle inceleme'],
      ],
    },
    'mto-351': {
      baslik: 'Buraya kadarki konular · toparlama',
      alt: 'Hidrometeoroloji için hazırlanan her şey burada.',
      bag: [
        ['soru-cozum/mto316/anlati/', '📖 Büyük resimden projeye · anlatı', 'Genelden özele: her kavramda ne yapılıyor, amacı, formülü, gerçek hayatta nerede kullanılıyor, projende ne işe yarıyor; CFD, bulut fiziği, dinamik, sayısal yöntemler ve NWP bağlantısıyla'],
        ['soru-cozum/mto316/kartlar/', '🃏 Bölüm kartları · büyük yazı', '19 bölüm, telefonda kart kart. Noktalı çizgili kelimeye dokun → tanım, formül, öteki derslerdeki karşılığı; yukarı it ve tut → o adımın animasyonu; aşağı it ve tut → buraya kadar ne yaptık'],
        ['soru-cozum/mto316/cikarim-izle/', '▶ Soru tipleri adım adım · animasyonlu', '19 konu: su bütçesi, Z–R, Thiessen, IDF, PMP, risk, SCS-CN, birim hidrograf, Clark, Muskingum, D8, NSE ve proje akışı; benzetimi kendin oynat'],
        ['hec-hms/', '▶ HEC-HMS Okulu', 'Programa benzeyen etkileşimli benzetim ve üç uygulamalı anlatım: adım adım'],
        ['hidrometeoroloji-quiz/', '◆ HEC-HMS modelleri ve quiz hazırlığı', 'Ne · neden · ekranda ne; olası sorular ve tek sayfa formül kartı'],
        ['soru-cozum/mto316/', '📘 Soru çözüm kitabı · 45 soru', 'Su bütçesi, yağış ve ölçüm ağı, radar: adım adım çözüm'],
        ['soru-cozum/mto316/hazirlik/', '✎ Toparlama soruları', 'Konu konu sorular ve çözümler'],
        ['soru-cozum/mto316/calis/', '🎯 Sınav atölyesi', 'Soru bankası, hızlı tur, adım adım çözüm'],
        ['soru-cozum/mto316/kesif/', '🔎 Sorularla keşif', 'Konuyu sorular üzerinden tek akışta gez'],
        ['soru-cozum/mto316/calis/#deneme', '⏱ Deneme sınavı', 'Süreli deneme, sonunda çözümlerle inceleme'],
      ],
    },
    'mto-388': {
      baslik: 'Buraya kadarki konular · toparlama',
      alt: 'Coğrafi Bilgi Sistemleri için hazırlanan her şey burada.',
      bag: [
        ['soru-cozum/mto388/cikarim-izle/', '▶ QGIS adım adım · gerçek ekranlarla', '12 konu, 140 küçük adım: pencereyi tanımaktan harita teslimine; sekiz uygulamanın hepsi, «hangi iş hangi araçla» tabloları ve saat tutulan bir prova'],
        ['cbs/', '🗺 CBS rehberi', 'İlk iki uygulama ayrıntılı: harita hazırlama ve stil'],
        ['soru-cozum/mto388/', '📘 Soru çözümleri', '19 soru: ölçek, koordinat sistemi, vektör, raster, alansal yağış'],
        ['soru-cozum/mto388/kartlar/', '🃏 Bölüm kartları · büyük yazı', '13 bölüm, telefonda kart kart'],
        ['soru-cozum/mto388/calis/', '🎯 Sınav atölyesi', 'Soru bankası ve hızlı tur'],
      ],
    },
  };
  VIZE['mto-342'] = VIZE['mto-229']; VIZE['mto-316'] = VIZE['mto-351'];   // 19 Ara (B1): eş ders kimlikleri
  const CSS = `.vz-kutu{margin:14px 0 16px;border:2px solid #b42318;border-radius:14px;padding:12px 14px;background:#fff5f4}
.vz-kutu h2{margin:0;font-size:24px;line-height:1.2;color:#b42318;letter-spacing:.02em}
.vz-kutu p{margin:2px 0 10px;color:#5a6370;font-size:15px}
.vz-kutu a{display:block;text-decoration:none;color:#1b1f24;background:#fff;border:1px solid #f0c7c3;border-radius:10px;padding:9px 12px;margin-top:8px}
.vz-kutu a b{display:block;font-size:17px;color:#b42318} .vz-kutu a span{font-size:14px;color:#5a6370}
.vz-kutu a:hover{border-color:#b42318}
@media (min-width:900px){.vz-kutu .vz-izgara{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}.vz-kutu .vz-izgara a:first-child{grid-column:1/-1}}
.vz-kutu .vz-izgara a:first-child{border-color:#b42318;box-shadow:0 0 0 1px #b42318 inset}
@media (max-width:560px){.vz-kutu a span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}}
.vz-serit{margin:12px 0 4px;border:1.5px solid #f0c7c3;border-radius:14px;padding:10px 12px 12px;background:#fff8f7}
.vz-serit h2{margin:0 0 8px;font-size:17px;line-height:1.25;color:#b42318;font-weight:600}
.vz-yonga{display:flex;flex-wrap:wrap;gap:8px}
.vz-yonga a{flex:1 1 104px;min-height:48px;display:flex;flex-direction:column;justify-content:center;text-decoration:none;color:#1b1f24;background:#fff;border:1px solid #f0c7c3;border-radius:10px;padding:7px 10px}
.vz-yonga a b{font-size:15.5px;line-height:1.2;font-weight:600}
.vz-yonga a span{font-size:13px;color:#5a6370}
.vz-yonga a:first-child{border-color:#b42318;box-shadow:0 0 0 1px #b42318 inset}
.vz-yonga a:first-child span{color:#b42318;font-weight:600}
.vz-yonga a:hover{border-color:#b42318}
.vz-bugun{display:flex;flex-direction:column;justify-content:center;min-height:56px;margin-bottom:12px;padding:8px 14px;border-radius:12px;background:#b42318;color:#fff;text-decoration:none}
.vz-bugun b{font-size:18px;font-weight:600;line-height:1.3}.vz-bugun span{font-size:15px}`;
  // AKD mobil (1 Oca 2027): ana sayfada sınav kartlarına tek dokunuş; sınav sırasıyla, kalan günle. Kart bağı ders kutusunda da en üstte.
  const SINAV = [
    ['2027-01-02', 'CBS', 'soru-cozum/mto388/kartlar/'],
    ['2027-01-03', 'Atmosfer Kimyası', 'soru-cozum/mto323/kartlar/'],
    ['2027-01-08', 'Sinoptik', 'soru-cozum/mto302e/kartlar/'],
    ['2027-01-09', 'Hidrometeoroloji', 'soru-cozum/mto316/kartlar/'],
    ['2027-01-13', 'Bulut Fiziği', 'soru-cozum/mto342e/kartlar/'],
    ['2027-01-14', 'CFD', 'soru-cozum/mto303e/kartlar/'],
  ];
  // 2 Oca 2027: o günün çalışma sayfası (son gün geçince kendiliğinden kalkar)
  const BUGUN = [['2027-01-03', 'Atmosfer Kimyası', 'soru-cozum/mto323/bugun/']];
  const kartMi = (x) => x[3] ? 2 : (/\/kartlar\/$/.test(x[0]) ? 1 : 0);
  function stil() { if (document.getElementById('vz-stil')) return; const s = document.createElement('style'); s.id = 'vz-stil'; s.textContent = CSS; document.head.appendChild(s); }
  function gun(t) { const p = t.split('-').map(Number), b = new Date(); return Math.round((Date.UTC(p[0], p[1] - 1, p[2]) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5); }
  function serit() {
    const y = location.href.split('#')[0].split('?')[0];
    if (!((y === KOK.href || y === KOK.href + 'index.html') && /^(#\/?)?$/.test(location.hash))) return;
    const ana = document.querySelector('.kb-ana'); if (!ana) return;
    let k = document.getElementById('vz-serit');
    if (!k) {
      const L = SINAV.map(([t, ad, yol]) => [gun(t), ad, yol]).filter((x) => x[0] >= 0);
      if (!L.length) return;
      stil();
      k = document.createElement('section'); k.id = 'vz-serit'; k.className = 'vz-serit'; k.setAttribute('aria-label', 'Sınav kartları');
      const B = BUGUN.filter((x) => gun(x[0]) >= 0);
      k.innerHTML = B.map(([, ad, yol]) => `<a class="vz-bugun" href="${new URL(yol, KOK).href}"><b>📍 Bugün ne çalışacağım?</b><span>${ad} · sırayla, hepsi tek yerde</span></a>`).join('') + '<h2>🃏 Sınav kartları · en olası önce</h2><div class="vz-yonga">' + L.map(([n, ad, yol]) => `<a href="${new URL(yol, KOK).href}#d=h-olasi"><b>${ad}</b><span>${n === 0 ? 'bugün' : n === 1 ? 'yarın' : n + ' gün'}</span></a>`).join('') + '</div>';
    }
    const bas = ana.querySelector('.kb-ana-bas');
    if (bas && bas.parentNode === ana) { if (bas.nextElementSibling !== k) bas.after(k); } else if (ana.firstElementChild !== k) ana.prepend(k);
  }
  function ekle() {
    const m = location.hash.match(/^#\/ders\/([\w-]+)\/?$/);
    const v = m && VIZE[m[1]];
    if (!v) return true;
    const bas = document.querySelector('header.y8-ders-bas, header.a6-bas');
    if (!bas) return false;
    if (bas.querySelector('.vz-kutu')) return true;
    stil();
    const k = document.createElement('section'); k.className = 'vz-kutu'; k.setAttribute('aria-label', v.baslik);
    k.innerHTML = `<h2>🎯 ${v.baslik}</h2><p>${v.alt}</p>` + '<div class="vz-izgara">' + v.bag.filter((x) => !x[3] || gun(x[3]) >= 0).sort((a, b) => kartMi(b) - kartMi(a)).map(([y, a, t]) => `<a href="${new URL(y, KOK).href}"><b>${a} →</b><span>${t}</span></a>`).join('') + '</div>';
    bas.appendChild(k);
    return true;
  }
  let say = null;
  function izle() {
    clearInterval(say); let n = 0;
    say = setInterval(() => { ekle(); serit(); if (++n > 27) clearInterval(say); }, 300);
  }
  addEventListener('hashchange', izle);
  izle();
})();
