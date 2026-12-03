/* 1 Aralık örneği: 30.11.2026 12 UTC verisi → 1 Aralık İstanbul (jet · meteogram · sondaj · iki SYNOP · sonuç).
   Her kavram beş açıdan: Türetim · Sahada · Sezgi · Bugün · Sınavda.
   Öneriler: tık → yan panel (sürüklenir, Esc kapatır) · Ctrl/⌘ + tık → yeni sekme. Öneri satırları ilgili eski adımlara da eklenir.
   app.js «ornek-1ara» bölümünde Ornek1Ara.kur(s) çağırır. Veriler: University of Wyoming (sondaj), Ogimet (SYNOP); çizimler bizim. */
(function () {
  'use strict';
  const h = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.innerHTML = x; return e; };
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (t, a, x) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (x != null) e.textContent = x; return e; };
  const vir = (x, n = 1) => (x < 0 ? '−' : '+') + Math.abs(x).toFixed(n).replace('.', ',');
  const virY = (x, n = 1) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(n).replace('.', ',');

  // ───── öneriler: [ad, adres, tür]
  const ON = {
    jetBurada: ['300 hPa jet + diverjans (9 Kasım örneği)', '#gfs-jet', 'Bu sayfa'],
    skewtBurada: ['Sondaj aracı (9 Kasım)', '#skewt', 'Bu sayfa'],
    synopBurada: ['SYNOP çözücü (9 Kasım)', '#synop', 'Bu sayfa'],
    mgBurada: ['Meteogram aracı (9 Kasım)', '#meteogram', 'Bu sayfa'],
    jet3b: ['Jet akımı (3B)', '../harita-okulu/#lab-jet3b', 'Lab'],
    seviye: ['Seviyeler: yüzeyden jete', '../harita-okulu/#ders-seviyeler', 'Ders'],
    termIspat: ['Termal rüzgâr', '../#/ispat/termal-ruzgar', 'İspat'],
    termSim: ['Termal rüzgâr (3B)', '../#/lab/sim/thermal-wind', 'Simülasyon'],
    div: ['Diverjans ve dikey hareket', '../#/lab/k/divergence', 'Kavram'],
    sureklilik: ['Süreklilik ve diverjans', '../#/ogren/continuity', 'Ders kartı'],
    jeost: ['Jeostrofik rüzgâr', '../#/ispat/jeostrofik-ruzgar', 'İspat'],
    skewtK: ['Skew-T log-P diyagramı', '../#/lab/k/skewt', 'Kavram'],
    kararlilik: ['Kararlılık ve Skew-T', '../#/lab/k/thermo', 'Kavram'],
    stab: ['Kararlılık, lapse, θ', '../#/ogren/stability', 'Ders kartı'],
    indeks: ['Kararsızlık indeksleri', '../harita-okulu/#lab-indeks', 'Lab'],
    kararDers: ['Adyabatik süreçler ve indeksler', '../harita-okulu/#ders-kararlilik', 'Ders'],
    lclIspat: ['Yükselen parsel ve LCL', '../#/ispat/lcl-yukselen-parsel', 'İspat'],
    capeIspat: ['CAPE: kaldırma integrali', '../#/ispat/cape-kaldirma', 'İspat'],
    capeSim: ['Yükselen parsel ve CAPE', '../#/lab/sim/parcel-lift', 'Simülasyon'],
    pw: ['Yağışa geçebilir su (çözümlü)', '../soru-cozum/mto316/#s8', 'Soru'],
    taban: ['Bulut tabanı tahmini (çözümlü)', '../soru-cozum/mto342e/#s14', 'Soru'],
    synopDers: ['Gözlem ve kod: SYNOP', '../harita-okulu/#ders-gozlem-kod', 'Ders'],
    kodcoz: ['SYNOP kod çözücü', '../harita-okulu/#lab-kodcoz', 'Lab'],
    synopSoru: ['SYNOP soru çözümleri', '../soru-cozum/mto302e/', 'Soru'],
    o1jet: ['1 Aralık: jet ve dört kadran', '#o1-jet', 'Örnek'],
    o1mg: ['1 Aralık: meteogram', '#o1-meteogram', 'Örnek'],
    o1skt: ['1 Aralık: sondaj ve indisler', '#o1-sondaj', 'Örnek'],
    o1syn: ['1 Aralık: iki SYNOP', '#o1-synop17064', 'Örnek'],
  };
  // ───── tanımlar (panelde açılır): [başlık, metin, ilgili öneriler]
  const TANIM = {
    lcl: ['LCL: yükselme yoğuşma seviyesi', 'Yükselen hava kuru adyabatik soğur (9,8 °C/km), çiy noktası yavaş düşer (≈ 1,8 °C/km). İkisinin buluştuğu yerde hava doyar: bulut tabanı. Kaba kural: <b>z<sub>LCL</sub> ≈ 125 m × (T − T<sub>d</sub>)</b>.', ['lclIspat', 'taban', 'o1skt']],
    kindeks: ['K indeksi', '<b>K = (T<sub>850</sub> − T<sub>500</sub>) + T<sub>d850</sub> − (T<sub>700</sub> − T<sub>d700</sub>)</b>. Birinci terim düşey sıcaklık azalması, ikincisi alt seviye nemi, üçüncüsü 700 hPa kuruluğu. &lt; 20 oraj yok · 20–25 tek tük · 26–30 seyrek · 31–35 dağınık · &gt; 35 yaygın.', ['indeks', 'kararDers', 'o1skt']],
    showalter: ['Showalter indeksi (SI)', '<b>SI = T<sub>500</sub> − T<sub>parsel</sub></b>: 850 hPa havası önce kuru, doyunca nemli adyabatla 500 hPa’ya çıkarılır. Pozitif: parsel çevresinden soğuk, kararlı. &gt; +3 kararlı · 0…+3 sağanak olası · −3…0 oraj olası · &lt; −6 şiddetli.', ['indeks', 'kararlilik', 'o1skt']],
    cape: ['CAPE', '<b>CAPE = g ∫<sub>LFC</sub><sup>EL</sup> (T<sub>v,p</sub> − T<sub>v,e</sub>) / T<sub>v,e</sub> dz</b> (J/kg): parselin çevresinden sıcak olduğu alanın büyüklüğü. Parsel hiçbir yerde çevresinden sıcak değilse CAPE = 0. En büyük yukarı hız w<sub>max</sub> ≈ √(2·CAPE).', ['capeIspat', 'capeSim']],
    pwat: ['Yağışa geçebilir su (PWAT)', '<b>PW = (1/g) ∫ q dp</b>: kolondaki bütün su buharı yoğuşup düşseydi birikecek su. 1 kg/m² = 1 mm. Yağış miktarı değil, potansiyeldir.', ['pw']],
    inversiyon: ['Çökme inversiyonu', 'Yüksek basınçta çöken hava adyabatik ısınır; nemli alt tabakanın üstünde sıcaklık yükseklikle artar, çiy noktası düşer. Bu «kapak» alttaki bulutu yana yayar (Sc/St), dikine büyütmez.', ['stab', 'o1skt']],
    jet: ['Jet akımı', 'Tropopoz yakınında, sıcak ve soğuk havanın sınırında yoğunlaşmış kuvvetli rüzgâr kuşağı (genelde &gt; 60 kt). Termal rüzgâr: <b>∂V<sub>g</sub>/∂ln p = −(R/f) k × ∇<sub>p</sub>T</b>; yatay sıcaklık farkı büyükse rüzgâr yükseklikle hızla artar.', ['jet3b', 'termIspat', 'o1jet']],
    diverjans: ['Üst seviye diverjansı', 'Süreklilik: <b>∂ω/∂p = −∇·V</b>. Üstte hava dağılırsa (∇·V &gt; 0) altından hava yükselir (ω &lt; 0), yerde basınç düşer. Düz jet çekirdeğinde giriş bölgesinin sağı ve çıkış bölgesinin solu diverjanslıdır (Kuzey Yarıküre).', ['div', 'sureklilik']],
    trof: ['Trof ekseni', 'Eş yükselti çizgilerinin en çok büküldüğü hat. Trofun önünde (doğusunda) pozitif vortisite adveksiyonu → yükselme; arkasında çökme.', ['jetBurada']],
    poyraz: ['Poyraz', 'İstanbul’da kuzeydoğulu rüzgâr. Yüksek basınç kuzeybatıda, alçak güneydoğuda kaldığında akım kuzeydoğudan eser. Karadeniz’den nem taşır: alçak bulut, çisenti ve hafif yağmur.', ['jeost', 'o1syn']],
    sc: ['Stratokümülüs (Sc) ve stratus (St)', 'Alçak, tabaka hâlinde bulutlar. Sc topak topak (taban ≈ 0,5–2 km), St düz gri perde (taban &lt; 0,5 km). Kararlı, nemli alt tabakanın ürünü; yağışları çisenti ya da hafif yağmur.', ['taban']],
    egilim: ['Basınç eğilimi (5appp)', 'a: son 3 saatteki eğrinin biçimi (0–3 artış · 4 sabit · 5–8 azalış tarafı), ppp: değişim (0,1 hPa). 55004: önce düşüş, sonra artış; net 0,4 hPa düşük.', ['synopDers', 'kodcoz']],
    meteogram: ['Meteogram', 'Tek bir nokta için model tahminlerinin zaman dizisi: bulut, sıcaklık, basınç, yağış, rüzgâr alt alta. Soldan sağa zaman akar; «ne zaman değişiyor?» sorusunu cevaplar.', ['mgBurada', 'o1mg']],
    kt: ['Knot ve km/sa', '1 kt = 1,852 km/sa ≈ 0,514 m/s. 21 kt ≈ 39 km/sa; 38 kt ≈ 70 km/sa; 30–45 km/sa ≈ 16–24 kt.', []],
  };
  // ───── kavramlar: [ad, türetim, sahada, sezgi, bugün, sınavda]
  const KAV = {
    termal: ['Jet neden orada? Termal rüzgâr',
      'Jeostrofik denge V<sub>g</sub> = (g/f) k × ∇<sub>p</sub>Z ile hidrostatik ∂Z/∂ln p = −RT/g birleşir: <b>∂V<sub>g</sub>/∂ln p = −(R/f) k × ∇<sub>p</sub>T</b>. Yatay sıcaklık gradyanı büyükse rüzgâr yükseklikle hızla artar; tropopoz yakınında en büyük değer: jet.',
      '300 hPa ≈ 9 km. Haritada renkler rüzgâr hızı (kt), siyah çizgiler jeopotansiyel (gpdam). Çekirdek sarı–turuncu: 110–130 kt.',
      'Sıcak hava kolonu uzun, soğuk kolon kısa: aynı basınç yüzeyi sıcak tarafta yüksekte durur. Yukarı çıktıkça bu eğim artar; hava eğimden aşağı akmak ister, Coriolis onu yana çevirir: kuvvetli batılı akım.',
      'En güçlü jet güneyde, Atlantik’ten Kuzey Afrika’ya (120–130 kt). İstanbul kuzeyinde, yani soğuk tarafta: altta soğuk, kararlı hava kütlesi ve kuzeydoğulu akım.',
      'Üç soru: Jet nerede? İstanbul hangi tarafında? Çekirdeğin giriş ve çıkışına göre konumu ne? Tek cümle: «Jet güneyde, İstanbul soğuk tarafta, üstten zorlama yok.»'],
    dortkadran: ['Dört kadran: diverjans nerede?',
      'Süreklilik ∂ω/∂p = −∇·V. Kolonun tepesinde ∇·V &gt; 0 ise altta ω &lt; 0 (yükselme). Yer basıncı eğilimi ∂p<sub>s</sub>/∂t = −∫ ∇·V dp: üstte dağılan kütle yerde basıncı düşürür. Çekirdeğe giren hava hızlanırken soğuk tarafa, çıkan hava yavaşlarken sıcak tarafa sapar (ageostrofik akım): giriş sağı ve çıkış solu diverjanslı.',
      'Haritada «+» diverjans, «−» konverjans (10⁻⁶ s⁻¹). Yükselme arıyorsan jet çıkışının soluna, girişinin sağına bak.',
      'Otoyolda hızlanan araçların arası açılır (diverjans), yavaşlayanlar yığılır (konverjans). Üstte aralar açılınca boşluğu alttan gelen hava doldurur.',
      'İstanbul jet çekirdeğinden uzak; üstünde zayıf akış var, örgütlü diverjans yok. Güçlü yükselme ve kuvvetli yağış beklenmez; yağış katmanlı buluttan, hafif.',
      'Kuzey Yarıküre, düz jet çekirdeği: sağ giriş + sol çıkış = diverjans = yükselme. Çizim sorusunda dört kadranı işaretle, istasyonun hangi kadranda olduğunu yaz.'],
    trofekseni: ['Trof ekseni ve önü',
      'Kuasi-jeostrofik omega denkleminin basit okuması: yükseklikle artan pozitif vortisite adveksiyonu (PVA) yükselme verir. Trofu geçen akım vortisiteyi doğuya taşır: eksenin doğusu PVA, batısı NVA.',
      'Eş yükselti çizgilerinin en çok büküldüğü hat, haritada «T». Ekseni kalemle çiz; önceki haritayla karşılaştırıp hareket yönünü bul.',
      'Trof, havanın en çok döndüğü kıvrım. Dönme doğuya taşındıkça önündeki hava yükselir.',
      'Trof ekseni Balkanlar’da. İstanbul eksenin doğusunda ama üst rüzgâr zayıf (sondaj 300 hPa: 27 kt): vortisite taşınımı da zayıf, yükselme sınırlı.',
      '«Trofun önü yükselme, arkası çökme» + «rüzgâr zayıfsa etki zayıf». İkinci yarıyı da söyle.'],
    egilim: ['Basınç eğilimi',
      'Yer basıncı kolonun ağırlığıdır: p<sub>s</sub> = g ∫ ρ dz. Eğilim: <b>∂p<sub>s</sub>/∂t = −g ∫ ∇·(ρV) dz</b>. Kolon net kütle kaybederse basınç düşer.',
      'Meteogramda basınç eğrisi; SYNOP’ta 5appp grubu (a biçim, ppp 3 saatlik değişim, 0,1 hPa).',
      'Basınç düşüyorsa üstteki hava hafifliyor: ya alçak yaklaşıyor ya daha sıcak hava geliyor.',
      'Kartal 1026,5 hPa, 3 saatte net 0,4 hPa düşük (55004). Meteogram: Çarşamba’ya doğru 1028’den 1022’ye. Yüksek basınç çekiliyor, poyraz zayıflıyor.',
      'a koduna bak: 0–3 yükseliş, 4 sabit, 5–8 düşüş tarafı. «Düşen basınç + artan sıcaklık = sistem değişiyor» cümlesini kur.'],
    adveksiyon: ['Sıcaklık adveksiyonu',
      '<b>∂T/∂t = −V·∇T</b> + düşey hareket ve ısıtma terimleri. Rüzgâr soğuktan sıcağa doğru esiyorsa −V·∇T &lt; 0: soğuma.',
      'Meteogramda sıcaklık eğrisiyle rüzgâr yönünü birlikte oku: yön değişimi ile sıcaklık değişimi aynı saatlere düşer.',
      'Rüzgâr geldiği yerin havasını getirir. Kuzeydoğudan esen rüzgâr Karadeniz’in ve kuzeyin soğuğunu taşır.',
      'Poyraz sürdükçe 6–7 °C; akım zayıflayıp dönünce 9–10 °C.',
      'Sıcaklık artışını tek başına söyleme; nedenini (rüzgâr yönü, basınç değişimi) ekle.'],
    yagis: ['Yağış şiddeti ve katmanlı yağış',
      'Yoğuşma oranı ≈ yükselme hızı × doymuş özgül nemin yükseklikle azalması: <b>C ≈ −w ∂q<sub>s</sub>/∂z</b>. Katmanlı bulutta w cm/s mertebesinde: saatte birkaç onda bir milimetre.',
      'Yağmur şiddeti: &lt; 2,5 mm/sa hafif · 2,5–7,6 orta · &gt; 7,6 kuvvetli. Meteogram sütunları saatlik.',
      'Gri, tabaka hâlinde bulut yavaş yavaş süzülür: çisenti, hafif yağmur. Kuvvetli sağanak için kule bulut (Cb) gerekir.',
      'Saatlik 0,1–1,7 mm: hafif, aralıklı. SYNOP: 6 saatte 0,5 mm (Kartal) ve 2 mm (Atatürk Hvl.); ww 60 aralıklı hafif yağmur.',
      'Yağış türünü bulut türüne bağla: katmanlı (Sc/St/Ns) → sürekli ya da aralıklı hafif; konvektif (Cu/Cb) → sağanak.'],
    inversiyon: ['Çökme inversiyonu ve nemli tabaka',
      'Çöken hava kuru adyabatik ısınır (9,8 °C/km). Yüksek basıncın altında bu ısınan tabaka nemli sınır tabakasının üstüne oturur: sıcaklık yükseklikle artar, nem keskin düşer.',
      'Sondajda 785 → 760 hPa: T −6,9 → −5,5 °C (artış), T<sub>d</sub> −15,9 → −29,5 °C (çöküş). Nemli tabaka 925–795 hPa (T − T<sub>d</sub> ≤ 5 °C).',
      'Bir kapak: altındaki bulut yana yayılır, yukarı büyüyemez. Tepesi düz bir Sc tabakası.',
      'Poyraz Karadeniz’den nem getiriyor, yüksek basınç üstten bastırıyor: ≈ 0,9–2,0 km arası Sc, kıyıda St; çisenti ve hafif yağmur. 700 hPa’da T − T<sub>d</sub> = 17 °C: çok kuru.',
      'Skew-T’de inversiyonu «sıcaklık eğrisinin sağa kırıldığı yer» diye göster; üstündeki nem çöküşünü ekle.'],
    lcl: ['LCL ve bulut tabanı',
      'Kuru yükselen parsel 9,8 °C/km soğur; karışma oranı korunduğu için çiy noktası ≈ 1,8 °C/km düşer. Aradaki fark ≈ 8 °C/km kapanır: <b>z<sub>LCL</sub> ≈ (T − T<sub>d</sub>) / 8 km ≈ 125 m × (T − T<sub>d</sub>)</b>.',
      'Skew-T’de T’den çıkan kuru adyabat ile T<sub>d</sub>’den çıkan eş karışma oranı çizgisinin kesiştiği yer. SYNOP’ta karşılığı h kodu ve 333 8-grupları.',
      'Havayı yukarı it: her 125 metrede T ile T<sub>d</sub> arası 1 °C kapanır. Fark bitince bulut başlar.',
      '1000 hPa’da T − T<sub>d</sub> = 5,0 °C → ≈ 625 m yukarı → 215 + 625 ≈ 840 m. Wyoming: 929 hPa / 821 m. Kartal SYNOP: h = 5 (600–1000 m), 333 85630 → 5/8 Sc 900 m. Üçü birbirini doğruluyor.',
      'Formülü yaz, sayıyı koy, SYNOP h koduyla karşılaştır. Birim metre; istasyon yüksekliğini ekle.'],
    kindeks: ['K indeksi',
      '<b>K = (T<sub>850</sub> − T<sub>500</sub>) + T<sub>d850</sub> − (T<sub>700</sub> − T<sub>d700</sub>)</b> = (−4,5 + 21,3) + (−6,9) − (−6,9 + 23,9) = 16,8 − 6,9 − 17,0 = <b>−7,1</b>.',
      'Üç seviye okunur: 850, 700, 500 hPa. Sondaj çiziminde «K indeksi» düğmesi bu beş noktayı yakar.',
      'K büyür: altta sıcak ve nemli, üstte soğuk, 700’de nemli. Bugün 850 soğuk, 700 çok kuru: K eksiye düştü.',
      'K = −7: oraj olasılığı yok; yağış konvektif değil, katmanlı.',
      'Eşikler: &lt; 20 yok · 20–25 tek tük · 26–30 seyrek · 31–35 dağınık · &gt; 35 yaygın oraj. Üç terimi ayrı ayrı yazarsan hesap hatası azalır.'],
    showalter: ['Showalter indeksi',
      '850 hPa parseli (T −4,5, T<sub>d</sub> −6,9 °C) kuru adyabatla doyuma, sonra nemli adyabatla 500 hPa’ya çıkar: ≈ −37 °C. <b>SI = T<sub>500</sub> − T<sub>p</sub> = −21,3 − (−37) ≈ +15,7</b>.',
      'Skew-T’de 850’den başlayan parsel yolunu 500’e kadar izle; çevre eğrisi parselin sağında kalıyorsa SI pozitif.',
      'Yukarı itilen parsel çevresinden ≈ 16 °C soğuk kalıyor: ağır, geri düşer.',
      '+15,7: çok kararlı. Oraj yok, sağanak bile beklenmez.',
      'İşaret: pozitif = kararlı. &gt; +3 kararlı · 0…+3 sağanak · −3…0 oraj · &lt; −6 şiddetli. LI ile farkı: LI yüzey (ya da karışık tabaka) parselini kullanır.'],
    cape: ['CAPE ve kararlılık',
      '<b>CAPE = g ∫<sub>LFC</sub><sup>EL</sup> (T<sub>v,p</sub> − T<sub>v,e</sub>) / T<sub>v,e</sub> dz</b>. Enerji hıza döner: w<sub>max</sub> ≈ √(2·CAPE).',
      'Skew-T’de parsel eğrisinin çevre eğrisinin sağında kaldığı (daha sıcak) alan.',
      'Parsel hiçbir yerde çevresinden sıcak değilse kaldırma kuvveti hep aşağı: CAPE sıfır.',
      'CAPE 0, MUCAPE 0. Bulut tabakasında parsel çevreyle neredeyse aynı (nemli-nötr), inversiyonda ve üstünde hep daha soğuk.',
      'CAPE = 0 ise «serbest konveksiyon seviyesi yok» de. w<sub>max</sub> örneği: 1000 J/kg → ≈ 45 m/s.'],
    pwat: ['Yağışa geçebilir su',
      '<b>PW = (1/g) ∫ q dp</b> (yerden üst seviyeye). 1 kg/m² su = 1 mm.',
      'Wyoming indis listesinde PWAT (mm). Yaz konveksiyonunda 30–40 mm, kış soğuk havasında 5–15 mm tipik.',
      'Kolondaki bütün nemi sıkıp yere döksen 11,5 mm su birikir.',
      '11,5 mm: az. 6 saatlik yağış Kartal 0,5 mm, Atatürk Hvl. 2 mm; düşük PW ile uyumlu.',
      'PW yağış miktarı değil, potansiyeldir; yağış için yükselme gerekir.'],
    synopbulut: ['SYNOP bulut grupları',
      '8 N<sub>h</sub> C<sub>L</sub> C<sub>M</sub> C<sub>H</sub>: N<sub>h</sub> alçak bulut miktarı (yoksa orta), C<sub>L</sub>/C<sub>M</sub>/C<sub>H</sub> cins kodları. Kısım 3’te her katman ayrı: 8 N<sub>s</sub> C h<sub>s</sub>h<sub>s</sub>; h<sub>s</sub>h<sub>s</sub> 00–50 → × 30 m, 56–80 → (kod − 50) × 300 m.',
      '17064: 85570 → 5/8, C<sub>L</sub> 5 (Sc), C<sub>M</sub> 7 (Ac/As katmanları); 333 85630 → 5/8 Sc 900 m, 86359 → 6/8 Ac 2700 m. 17060: 87500 → 7/8 Sc; 85713 → 5/8 St 390 m, 87625 → 7/8 Sc 750 m.',
      'Önce gökyüzünün genel resmi, sonra katman katman ölçülü liste: alttan üste.',
      'Atatürk Hvl.’de bulut daha alçak (St 390 m) ve daha kapalı (7/8): poyrazın taşıdığı nem. Kartal’da taban 900 m, LCL (821 m) ile uyumlu.',
      'Çevirme: 13 → 390 m, 25 → 750 m, 30 → 900 m, 59 → 2700 m. C kodu: 3 Ac · 6 Sc · 7 St · 9 Cb.'],
    hamle: ['Rüzgâr ve hamle',
      '907tt: ardından gelen grubun süresi, tt 6 dakikalık birim (60 → 6 saat). 911ff: bu sürede en kuvvetli hamle (iw = 4 → knot). Hamle, ortalama akımın üstüne binen türbülans çalkantısıdır.',
      '17060: 90760 91138 → son 6 saatte hamle 38 kt, ortalama 21 kt. 17064: 91109 → 9 kt.',
      'Hamle / ortalama ≈ 1,8: kuvvetli akımda çalkantı büyür.',
      'Poyraz Avrupa yakasında hamleli (38 kt ≈ 70 km/sa); Kartal’da yer rüzgârı neredeyse sakin.',
      'Birimleri çevir: kt × 1,852 = km/sa; kt × 0,514 = m/s. 907tt ile 911ff’i ayrı ayrı yaz.'],
    poyraz: ['Poyraz: rüzgârı basınç dağılımına bağla',
      'Jeostrofik rüzgâr izobarlara paraleldir, alçak basınç (Kuzey Yarıküre’de) akımın solunda kalır: <b>V<sub>g</sub> = (1/ρf) k × ∇p</b>. Yüksek kuzeybatıda, alçak güneydoğuda ise akım kuzeydoğudan eser; yerde sürtünme yönü biraz alçağa doğru çevirir.',
      'İstanbul’da 020–060° arası rüzgâr. Karadeniz üzerinden gelir: nem ve deniz etkisi taşır; kıyıda alçak bulut ve çisenti.',
      'Soğuk ve ağır hava kuzeydoğudan Boğaz’a doğru akar, Karadeniz’den nem alır; kıyıya varınca bulut tabanı alçalır.',
      'Atatürk Hvl. 030°, 21 kt, hamle 38 kt; sondajda 925–850 hPa 055–075°, ≈ 30 kt. Kartal yerde 290°, 2 kt: aynı akım yerel etkilerle (kıyı biçimi, tepeler, sürtünme) zayıflamış.',
      'Rüzgârı basınç dağılımına bağla («yüksek kuzeybatıda, alçak güneydoğuda → poyraz»). Hızı birimle ver: 21 kt ≈ 39 km/sa.'],
  };
  const ACI = ['Türetim', 'Sahada', 'Sezgi', 'Bugün', 'Sınavda'];

  // ───── SYNOP: kurallar + iki mesaj (30.11.2026 12 UTC, Ogimet)
  const KURAL = {
    MiMj: ['Mesaj türü', 'AAXX: kara istasyonu SYNOP mesajı.'],
    YYGGi: ['Gün, saat, rüzgâr birimi', 'YY gün, GG saat (UTC), i<sub>w</sub>: 4 → knot, ölçülmüş (3 → knot, tahmini; 1 → m/s, ölçülmüş).'],
    IIiii: ['İstasyon', 'II blok (17 = Türkiye), iii istasyon numarası.'],
    iRiXhVV: ['i<sub>R</sub> i<sub>X</sub> h VV', 'i<sub>R</sub> 1 → yağış grubu Kısım 1’de; i<sub>X</sub> 1 → insanlı istasyon, hava grubu var; h en alçak bulut tabanı (4: 300–600 m, 5: 600–1000 m); VV görüş (56–80 → VV − 50 km).'],
    Nddff: ['N dd ff', 'N toplam bulut (okta), dd yön (onlarca derece), ff hız (i<sub>w</sub>’ye göre knot).'],
    T: ['1 s<sub>n</sub> TTT', 'Sıcaklık: s<sub>n</sub> 0 → artı, 1 → eksi; TTT onda bir °C.'],
    Td: ['2 s<sub>n</sub> T<sub>d</sub>T<sub>d</sub>T<sub>d</sub>', 'Çiy noktası; aynı kural.'],
    P0: ['3 P<sub>0</sub>P<sub>0</sub>P<sub>0</sub>P<sub>0</sub>', 'İstasyon seviyesi basıncı, onda bir hPa (0243 → 1024,3).'],
    P: ['4 PPPP', 'Deniz seviyesine indirgenmiş basınç, onda bir hPa.'],
    a: ['5 a ppp', 'Son 3 saatlik eğilim: a biçim (0–3 artış · 4 sabit · 5–8 azalış tarafı), ppp onda bir hPa.'],
    R: ['6 RRR t<sub>R</sub>', 'Yağış: RRR mm (990–999 → 0,0–0,9 mm), t<sub>R</sub> süre (1 → son 6 saat).'],
    ww: ['7 ww W<sub>1</sub> W<sub>2</sub>', 'ww şimdiki hava (00–99), W<sub>1</sub> W<sub>2</sub> geçmiş hava (6 → yağmur, 2 → yarıdan çok bulut).'],
    N8: ['8 N<sub>h</sub> C<sub>L</sub> C<sub>M</sub> C<sub>H</sub>', 'N<sub>h</sub> alçak (yoksa orta) bulut miktarı; C<sub>L</sub> 5 → Sc, C<sub>M</sub> 7 → katmanlı Ac ya da Ac ile As, 0 → yok.'],
    k3: ['333', 'Kısım 3 başlığı: bölgesel ve ek gruplar.'],
    Ns: ['8 N<sub>s</sub> C h<sub>s</sub>h<sub>s</sub>', 'Her bulut katmanı: N<sub>s</sub> okta, C cins (3 Ac · 6 Sc · 7 St · 9 Cb), h<sub>s</sub>h<sub>s</sub> yükseklik (00–50 → × 30 m, 56–80 → (kod − 50) × 300 m).'],
    t907: ['907 tt', 'Ardından gelen grubun süresi: tt 6 dakikalık birim (60 → 6 saat).'],
    f911: ['911 ff', 'Bu sürede en kuvvetli hamle (knot).'],
  };
  const MSJ = {
    k: [['AAXX', 'MiMj', 'Kara istasyonu SYNOP’u'], ['30124', 'YYGGi', '30’u, 12 UTC, rüzgâr knot (ölçülmüş)'], ['17064', 'IIiii', 'İstanbul/Kartal'],
      ['11560', 'iRiXhVV', 'Yağış grubu var · insanlı · taban 600–1000 m · görüş 10 km'], ['62902', 'Nddff', '6/8 kapalı · 290° · 2 kt (neredeyse sakin)'],
      ['10075', 'T', 'T = +7,5 °C'], ['20026', 'Td', 'T<sub>d</sub> = +2,6 °C (T − T<sub>d</sub> = 4,9 °C)'], ['30243', 'P0', 'İstasyon basıncı 1024,3 hPa'], ['40265', 'P', 'Deniz seviyesi basıncı 1026,5 hPa'],
      ['55004', 'a', 'a = 5: önce düşüş, sonra artış; net 0,4 hPa düşük'], ['69951', 'R', 'Son 6 saatte 0,5 mm'], ['70262', 'ww', 'ww 02: gök genelde değişmedi, şu an yağış yok · W<sub>1</sub> 6 yağmur · W<sub>2</sub> 2 yarıdan çok bulut'],
      ['85570', 'N8', '5/8 alçak bulut · C<sub>L</sub> 5 Sc · C<sub>M</sub> 7 Ac/As · C<sub>H</sub> 0'], ['333', 'k3', 'Kısım 3'], ['85630', 'Ns', '5/8 Sc, 900 m'], ['86359', 'Ns', '6/8 Ac, 2700 m'],
      ['90760', 't907', 'Süre: son 6 saat'], ['91109', 'f911', 'En kuvvetli hamle 9 kt']],
    a: [['AAXX', 'MiMj', 'Kara istasyonu SYNOP’u'], ['30124', 'YYGGi', '30’u, 12 UTC, rüzgâr knot (ölçülmüş)'], ['17060', 'IIiii', 'İstanbul/Atatürk Havalimanı'],
      ['11460', 'iRiXhVV', 'Yağış grubu var · insanlı · taban 300–600 m · görüş 10 km'], ['70321', 'Nddff', '7/8 kapalı · 030° (kuzeydoğu: poyraz) · 21 kt'],
      ['10067', 'T', 'T = +6,7 °C'], ['20035', 'Td', 'T<sub>d</sub> = +3,5 °C (T − T<sub>d</sub> = 3,2 °C)'], ['30243', 'P0', 'İstasyon basıncı 1024,3 hPa'], ['40278', 'P', 'Deniz seviyesi basıncı 1027,8 hPa'],
      ['55005', 'a', 'a = 5: önce düşüş, sonra artış; net 0,5 hPa düşük'], ['60021', 'R', 'Son 6 saatte 2 mm'], ['76066', 'ww', 'ww 60: aralıklı hafif yağmur · W<sub>1</sub> W<sub>2</sub> 6 yağmur'],
      ['87500', 'N8', '7/8 alçak bulut · C<sub>L</sub> 5 Sc · C<sub>M</sub> 0 · C<sub>H</sub> 0'], ['333', 'k3', 'Kısım 3'], ['85713', 'Ns', '5/8 St, 390 m'], ['87625', 'Ns', '7/8 Sc, 750 m'],
      ['90760', 't907', 'Süre: son 6 saat'], ['91138', 'f911', 'En kuvvetli hamle 38 kt']],
  };

  // ───── sondaj 17064 İstanbul/Kartal, 30.11.2026 12 UTC (University of Wyoming): p hPa, z m, T, Td °C, yön °, hız m/s
  const SND = [[1024, 19, 7.6, 3.9, 285, 1.0], [1000, 215, 5.8, 0.8, 40, 7.2], [925, 858, -0.3, -3.3, 55, 15.4], [919, 909, -0.6, -3.6, 55, 14.9], [885, 1204, -2.6, -5.0, 65, 14.9], [883, 1221, -2.7, -5.1, 65, 15.0], [852, 1499, -4.4, -6.8, 70, 15.4], [850, 1517, -4.5, -6.9, 75, 15.4], [820, 1799, -5.6, -9.4, 75, 11.8], [812, 1876, -5.9, -10.0, 70, 10.3], [795, 2043, -6.5, -11.5, 66, 8.8], [789, 2102, -6.7, -14.1, 65, 8.2], [785, 2142, -6.9, -15.9, 64, 8.1], [781, 2182, -5.9, -16.9, 64, 8.0], [760, 2395, -5.5, -29.5, 60, 7.5], [720, 2820, -5.9, -24.9, 52, 6.5], [707, 2962, -6.5, -24.3, 50, 6.2], [700, 3040, -6.9, -23.9, 50, 6.2], [690, 3152, -7.7, -19.7, 53, 5.5], [667, 3415, -8.7, -18.7, 59, 3.9], [663, 3461, -8.8, -18.7, 60, 3.6], [646, 3662, -9.3, -18.7, 325, 4.1], [634, 3806, -9.7, -18.7, 313, 4.7], [603, 4191, -11.3, -24.0, 280, 6.2], [600, 4230, -11.5, -24.5, 282, 6.6], [595, 4293, -12.0, -23.9, 285, 7.2], [572, 4594, -14.1, -21.1, 284, 7.3], [565, 4687, -14.1, -21.1, 284, 7.4], [500, 5600, -21.3, -24.8, 280, 7.7], [472, 6019, -24.4, -28.3, 270, 8.8], [446, 6430, -27.5, -31.8, 265, 9.3], [425, 6781, -30.1, -34.8, 275, 9.3], [414, 6966, -31.6, -36.8, 280, 9.3], [400, 7210, -33.5, -39.5, 270, 9.8], [350, 8133, -41.5, -47.5, 261, 11.7], [300, 9160, -50.3, -56.3, 250, 13.9]];
  const es = (T) => 6.112 * Math.exp(17.67 * T / (T + 243.5));
  const wsat = (T, p) => 0.622 * es(T) / (p - es(T));
  const tdW = (w, p) => { const e = w * p / (0.622 + w), l = Math.log(e / 6.112); return 243.5 * l / (17.67 - l); };
  const kuru = (T0, p0, p) => (T0 + 273.15) * Math.pow(p / p0, 0.2857) - 273.15;
  function nemli(T, p, pSon, adim = -2) { // doymuş (psödo) adyabat, dT/dp açık adımla
    const yol = [[p, T]];
    while (p + adim >= pSon) { const Tk = T + 273.15, w = wsat(T, p); const g = ((287.04 * Tk + 2.501e6 * w) / p) / (1005.7 + 2.501e6 * 2.501e6 * w * 0.622 / (287.04 * Tk * Tk)); T += g * adim; p += adim; yol.push([p, T]); }
    return yol;
  }
  function parsel(p0, T0, Td0, pSon) { // kuru adyabatla doyuma (LCL), sonra nemli adyabat
    const w = wsat(Td0, p0); const yol = [[p0, T0]]; let p = p0, T = T0;
    while (p > pSon) { p -= 1; T = kuru(T0, p0, p); yol.push([p, T]); if (T <= tdW(w, p)) break; }
    return { lcl: [p, T], yol: yol.concat(nemli(T, p, pSon).slice(1)) };
  }
  const P0 = 1050, PT = 250, X0 = 46, X1 = 590, Y0 = 12, Y1 = 574, LN = Math.log(P0 / PT);
  const yP = (p) => Y1 - (Y1 - Y0) * Math.log(P0 / p) / LN;
  const xT = (T, p) => X0 + (T + 40) * 6 + (Y1 - yP(p)) * 0.75;
  const yol2 = (d) => d.map(([p, T], i) => (i ? 'L' : 'M') + xT(T, p).toFixed(1) + ',' + yP(p).toFixed(1)).join('');

  function skewt(fig, pan) {
    const s = sv('svg', { viewBox: '0 0 600 600', class: 'o1-svg o1-skt', role: 'img', 'aria-label': 'Skew-T log-P: 17064 İstanbul/Kartal, 30.11.2026 12 UTC' });
    const kp = sv('clipPath', { id: 'o1-kp' }); kp.appendChild(sv('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0 })); s.appendChild(kp);
    const ic = sv('g', { 'clip-path': 'url(#o1-kp)' }); s.appendChild(ic);
    for (let T = -110; T <= 40; T += 10) ic.appendChild(sv('line', { x1: xT(T, P0), y1: Y1, x2: xT(T, PT), y2: Y0, class: T === 0 ? 'iz0' : 'iz' }));
    for (let th = 250; th <= 340; th += 10) { const d = []; for (let p = P0; p >= PT; p -= 25) d.push([p, th * Math.pow(p / 1000, 0.2857) - 273.15]); ic.appendChild(sv('path', { d: yol2(d), class: 'ad' })); }
    for (const T0 of [0, 10, 20]) ic.appendChild(sv('path', { d: yol2(nemli(T0, 1000, PT, -10)), class: 'na' }));
    for (const p of [1000, 925, 850, 700, 500, 400, 300]) { s.appendChild(sv('line', { x1: X0, x2: X1, y1: yP(p), y2: yP(p), class: 'ib' })); s.appendChild(sv('text', { x: X0 - 5, y: yP(p) + 5, 'text-anchor': 'end', class: 'ax' }, p)); }
    for (let T = -30; T <= 30; T += 10) s.appendChild(sv('text', { x: xT(T, P0), y: Y1 + 19, 'text-anchor': 'middle', class: 'ax' }, T));
    s.appendChild(sv('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0, class: 'cer' }));
    const kat = sv('g', {}); s.appendChild(kat);
    const PR = parsel(1000, 5.8, 0.8, 300), SI = parsel(850, -4.5, -6.9, 500), tp = SI.yol[SI.yol.length - 1][1];
    const prY = sv('path', { d: yol2(PR.yol), class: 'pr' }); s.appendChild(prY);
    s.appendChild(sv('path', { d: yol2(SND.map((r) => [r[0], r[3]])), class: 'td' }));
    s.appendChild(sv('path', { d: yol2(SND.map((r) => [r[0], r[2]])), class: 't' }));
    s.appendChild(sv('text', { x: xT(-50.3, 300) + 8, y: yP(300) + 5, class: 'et-b tl' }, 'T'));
    s.appendChild(sv('text', { x: xT(-56.3, 300) - 8, y: yP(300) + 5, 'text-anchor': 'end', class: 'et-b tdl' }, 'Td'));
    const im = sv('line', { x1: X0, x2: X1, y1: -20, y2: -20, class: 'im' }); s.appendChild(im);
    fig.appendChild(s);
    fig.appendChild(h('p', 'o1-lej', '<b style="color:#c0281b">Kırmızı</b>: sıcaklık · <b style="color:#15803d">yeşil</b>: çiy noktası · gri kesikli: 1000 hPa’dan yükselen parsel · ince çizgiler: izoterm (eğik), kuru adyabat (kesikli), nemli adyabat (noktalı).'));
    const bant = (pa, pu, c) => kat.appendChild(sv('rect', { x: X0, width: X1 - X0, y: yP(pu), height: yP(pa) - yP(pu), class: c }));
    const yaz = (x, y, t, ank) => kat.appendChild(sv('text', { x, y, 'text-anchor': ank || 'start', class: 'et-b' }, t));
    const nokta = (p, i) => { const r = SND.find((x) => x[0] === p); const x = xT(r[i], p); kat.appendChild(sv('circle', { cx: x, cy: yP(p), r: 6, class: i === 2 ? 'n-t' : 'n-td' })); yaz(x + (i === 2 ? 10 : -10), yP(p) - 9, virY(r[i]), i === 2 ? 'start' : 'end'); };
    const MOD = {
      yer: ['Yer', () => { [2, 3].forEach((i) => { const r = SND[0], x = xT(r[i], r[0]); kat.appendChild(sv('circle', { cx: x, cy: yP(r[0]), r: 6, class: i === 2 ? 'n-t' : 'n-td' })); yaz(x + (i === 2 ? 10 : -10), yP(r[0]) - 9, virY(r[i]), i === 2 ? 'start' : 'end'); }); }, 'Yerde (1024 hPa) T 7,6 · T<sub>d</sub> 3,9 °C; SYNOP 7,5 / 2,6. Fark ≈ 5 °C → taban ≈ 125 × 4,9 ≈ 610 m.'],
      kuru: ['Kuru katman', () => { bant(760, 600, 'b-kuru'); yaz(X0 + 8, yP(690), 'kuru katman 760–600 hPa'); }, '760–600 hPa: T − T<sub>d</sub> 9–24 °C; 700 hPa’da 17 °C. Çöken hava inversiyonun üstünü kurutur.'],
      nem: ['Nemli tabaka', () => { bant(925, 795, 'b-nem'); yaz(X0 + 8, yP(860), 'nemli tabaka 925–795 hPa'); }, 'T − T<sub>d</sub> ≤ 5 °C: <b>925–795 hPa</b> (≈ 0,9–2,0 km). Bulut tabakası burada; tabanı ≈ 0,8–0,9 km.'],
      inv: ['İnversiyon', () => { bant(785, 760, 'b-inv'); yaz(X0 + 8, yP(772) + 5, 'inversiyon 785–760 hPa'); }, '785 → 760 hPa: T −6,9 → −5,5 °C (yükseklikle artıyor), T<sub>d</sub> −15,9 → −29,5 °C. <b>Çökme inversiyonu</b>: bulutun tavanı, üstü kuru.'],
      lcl: ['LCL', () => { prY.classList.add('on'); kat.appendChild(sv('line', { x1: X0, x2: X1, y1: yP(PR.lcl[0]), y2: yP(PR.lcl[0]), class: 'lcl' })); yaz(X1 - 8, yP(PR.lcl[0]) - 7, 'LCL ≈ ' + Math.round(PR.lcl[0]) + ' hPa', 'end'); }, `1000 hPa parseli: T − T<sub>d</sub> = 5,0 °C → kuru yükselir, ≈ <b>${Math.round(PR.lcl[0])} hPa</b>’da doyar. Wyoming (en alttaki 500 m’nin ortalama parseli): 929 hPa · 821 m. Kural: 125 m × 5,0 ≈ 625 m + 215 m ≈ 840 m.`],
      k: ['K indeksi', () => { [[850, 2], [850, 3], [700, 2], [700, 3], [500, 2]].forEach(([p, i]) => nokta(p, i)); }, 'K = (T<sub>850</sub> − T<sub>500</sub>) + T<sub>d850</sub> − (T<sub>700</sub> − T<sub>d700</sub>) = (−4,5 + 21,3) + (−6,9) − (−6,9 + 23,9) = 16,8 − 6,9 − 17,0 = <b>−7,1</b> → oraj yok.'],
      si: ['Showalter', () => { kat.appendChild(sv('path', { d: yol2(SI.yol), class: 'si' })); kat.appendChild(sv('line', { x1: xT(tp, 500), x2: xT(-21.3, 500), y1: yP(500), y2: yP(500), class: 'si-ok' })); yaz((xT(tp, 500) + xT(-21.3, 500)) / 2, yP(500) - 10, 'SI ≈ ' + vir(-21.3 - tp), 'middle'); }, `850 hPa parseli 500 hPa’ya çıkınca T<sub>p</sub> ≈ ${virY(tp)} °C. SI = T<sub>500</sub> − T<sub>p</sub> = −21,3 − (${virY(tp)}) ≈ <b>${vir(-21.3 - tp)}</b> (Wyoming: +15,7) → çok kararlı.`],
      cape: ['CAPE', () => { prY.classList.add('on'); }, 'Parsel (gri) bulut tabakasında çevreyle neredeyse aynı (nemli-nötr), inversiyonda ve üstünde hep daha soğuk: pozitif alan yok → <b>CAPE = 0</b>, MUCAPE = 0.'],
      pw: ['PWAT', () => { bant(1024, 300, 'b-pw'); }, 'PW = (1/g) ∫ q dp = <b>11,5 mm</b> (bütün kolon). Az: soğuk hava kütlesi; 6 saatlik yağış 0,5–2 mm ile uyumlu.'],
    };
    const dug = h('div', 'o1-skt-d'); dug.setAttribute('role', 'group'); dug.setAttribute('aria-label', 'Sondajda göster');
    const oku = h('p', 'o1-oku', 'Çizimin üstünde gezin ya da dokun: o seviyenin değerleri burada.'); const hesap = h('p', 'o1-hesap');
    const sec = (k) => { kat.textContent = ''; prY.classList.remove('on'); dug.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k))); MOD[k][1](); hesap.innerHTML = MOD[k][2]; };
    for (const k in MOD) { const b = h('button', null, MOD[k][0]); b.type = 'button'; b.dataset.k = k; b.onclick = () => sec(k); dug.appendChild(b); }
    const goster = (e) => {
      const m = s.getScreenCTM(); if (!m) return; const pt = s.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(m.inverse());
      if (q.y < Y0 || q.y > Y1) return; const p = P0 / Math.exp((Y1 - q.y) / (Y1 - Y0) * LN);
      let r = SND[0]; for (const x of SND) if (Math.abs(Math.log(x[0] / p)) < Math.abs(Math.log(r[0] / p))) r = x;
      im.setAttribute('y1', yP(r[0])); im.setAttribute('y2', yP(r[0]));
      oku.innerHTML = `<b>${r[0]} hPa</b> · ${r[1]} m · T ${virY(r[2])} · T<sub>d</sub> ${virY(r[3])} · T − T<sub>d</sub> ${virY(r[2] - r[3])} °C · rüzgâr ${String(r[4]).padStart(3, '0')}° ${Math.round(r[5] * 1.944)} kt`;
    };
    s.addEventListener('pointermove', goster); s.addEventListener('pointerdown', goster);
    pan.append(dug, hesap, oku);
    const temiz = () => { kat.textContent = ''; prY.classList.remove('on'); dug.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false')); hesap.innerHTML = 'Bir düğmeye bas ya da tık tık ilerle: çizim anlatımla birlikte değişir.'; };
    temiz();
    return { goster: (g) => (MOD[g] ? sec(g) : temiz()) };
  }
  // şemalarda vurgu: öğelere data-k ver, goster(g) yalnız o anahtarı tam gösterir
  function etiketle(s, kurallar) { s.querySelectorAll('*').forEach((e) => { for (const [sec, k] of kurallar) { if (typeof sec === 'string' ? e.matches(sec) : sec(e)) { const v = typeof k === 'function' ? k(e) : k; if (v) e.setAttribute('data-k', v); break; } } }); }
  const yazi = (re) => (e) => e.tagName === 'text' && re.test(e.textContent);
  const JET_K = [['.zc', 'bolge trof'], ['.eks', 'trof bolge'], ['.ok', 'bolge trof div'], ['.ist', 'soguk bolge trof div'], ['.jet, .jet-c, .jet-uc', 'jet soguk div'], ['.dv, .cv', 'div'],
    [yazi(/^Trof/), 'trof bolge'], [yazi(/^(İstanbul|zayıf)/), 'soguk bolge trof div'], [yazi(/^soğuk/), 'soguk jet'], [yazi(/^Jet/), 'jet soguk']];
  const MG_K = [['.bulut', 'bulut'], ['.egT', 't tp'], ['.egP', 'p tp'], ['.yag', 'yagis'], ['.kut', (e) => ({ 8: 'bulut', 84: 't tp', 160: 'p tp', 236: 'yagis ruzgar' })[e.getAttribute('y')]],
    [yazi(/^(Bulut|%60)/), 'bulut'], [yazi(/^(Sıcaklık|6–7)/), 't tp'], [yazi(/^(Basınç|1028)/), 'p tp'], [yazi(/^(Yağış|0,1)/), 'yagis ruzgar']];
  function semaKont(s) { return { goster: (g) => { s.dataset.v = g; s.classList.toggle('dim', !!g && g !== 'tum' && g !== 'oz'); } }; }

  function jetSema() {
    const s = sv('svg', { viewBox: '0 0 640 330', class: 'o1-svg', role: 'img', 'aria-label': '300 hPa şeması: güneyde jet çekirdeği, Balkanlarda trof, İstanbul soğuk tarafta' });
    s.appendChild(sv('path', { d: 'M10,36 C160,34 240,40 290,92 C306,112 326,112 342,92 C392,40 500,34 630,36', class: 'zc' }));
    s.appendChild(sv('path', { d: 'M10,78 C140,74 220,84 268,150 C292,190 338,192 360,150 C404,86 500,74 630,78', class: 'zc' }));
    s.appendChild(sv('line', { x1: 314, y1: 22, x2: 314, y2: 200, class: 'eks' }));
    s.appendChild(sv('text', { x: 306, y: 214, 'text-anchor': 'end', class: 'et-b' }, 'Trof ekseni: Balkanlar'));
    [[350, 128], [424, 108]].forEach(([x, y]) => s.appendChild(sv('path', { d: `M${x},${y} l18,-6 m-7,-4 l7,4 l-4,6`, class: 'ok' })));
    s.appendChild(sv('circle', { cx: 384, cy: 150, r: 7, class: 'ist' }));
    s.appendChild(sv('text', { x: 396, y: 146, class: 'et-b' }, 'İstanbul'));
    s.appendChild(sv('text', { x: 396, y: 166, class: 'et' }, 'zayıf üst akış, diverjans yok'));
    s.appendChild(sv('path', { d: 'M20,268 C200,262 420,252 610,244', class: 'jet' }));
    s.appendChild(sv('path', { d: 'M150,266 C260,262 360,257 470,252', class: 'jet-c' }));
    s.appendChild(sv('path', { d: 'M598,232 L624,244 L598,256', class: 'jet-uc' }));
    s.appendChild(sv('text', { x: 24, y: 232, class: 'et' }, 'soğuk taraf ↑'));
    [[150, 304, '+'], [150, 242, '−'], [470, 228, '+'], [470, 292, '−']].forEach(([x, y, t]) => s.appendChild(sv('text', { x, y, 'text-anchor': 'middle', class: t === '+' ? 'dv' : 'cv' }, t)));
    s.appendChild(sv('text', { x: 24, y: 326, class: 'et-b' }, 'Jet çekirdeği 120–130 kt · Atlantik → Kuzey Afrika'));
    return s;
  }
  function mgSema() {
    const s = sv('svg', { viewBox: '0 0 640 320', class: 'o1-svg', role: 'img', 'aria-label': 'Meteogram okuma şeması: bulut, sıcaklık, basınç, yağış ve rüzgâr' });
    [['Bulut', 8, 74], ['Sıcaklık', 84, 150], ['Basınç', 160, 226], ['Yağış', 236, 296]].forEach(([ad, a, b]) => { s.appendChild(sv('rect', { x: 118, y: a, width: 514, height: b - a, rx: 8, class: 'kut' })); s.appendChild(sv('text', { x: 110, y: (a + b) / 2 + 6, 'text-anchor': 'end', class: 'et-b' }, ad)); });
    ['Pzt 30', 'Sal 1', 'Çrş 2'].forEach((g, i) => { const x = 118 + i * 171; s.appendChild(sv('line', { x1: x, x2: x, y1: 8, y2: 296, class: 'gun' })); s.appendChild(sv('text', { x: x + 6, y: 316, class: 'et' }, g)); });
    s.appendChild(sv('rect', { x: 126, y: 22, width: 498, height: 38, rx: 6, class: 'bulut' }));
    s.appendChild(sv('text', { x: 375, y: 47, 'text-anchor': 'middle', class: 'et-b' }, '%60–100: kapalı'));
    s.appendChild(sv('path', { d: 'M130,136 L420,132 L622,100', class: 'egT' })); s.appendChild(sv('text', { x: 130, y: 112, class: 'et' }, '6–7 °C → 9–10 °C ↑'));
    s.appendChild(sv('path', { d: 'M130,174 L420,184 L622,214', class: 'egP' })); s.appendChild(sv('text', { x: 130, y: 212, class: 'et' }, '1028 → 1022 hPa ↓'));
    const yk = [8, 14, 4, 20, 10, 6, 16, 9, 5]; [140, 190, 236, 300, 352, 410, 470, 530, 590].forEach((x, i) => s.appendChild(sv('rect', { x, y: 292 - yk[i], width: 14, height: yk[i], class: 'yag' })));
    s.appendChild(sv('text', { x: 130, y: 258, class: 'et' }, '0,1–1,7 mm/sa · rüzgâr 30–45 km/sa, kuzeyli'));
    return s;
  }
  function synopCoz(m) {
    const k = h('div', 'o1-syn'); const ac = h('div', 'o1-g-ac'); ac.setAttribute('aria-live', 'polite');
    let satir = null, son = '';
    m.forEach(([kod, tip, coz], i) => {
      const bol = i < 3 ? 'Kısım 0' : (kod === '333' || son === 'Kısım 3') ? 'Kısım 3' : 'Kısım 1';
      if (bol !== son) { satir = h('div', 'o1-syn-satir', `<span>${bol}</span>`); k.appendChild(satir); son = bol; }
      const b = h('button', 'o1-g', kod); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.onclick = () => { k.querySelectorAll('.o1-g').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); const r = KURAL[tip]; ac.innerHTML = `<p><b>${kod}</b> · ${r[0]}</p><p>Bugün: <b>${coz}</b></p><p class="o1-kural">Kural: ${r[1]}</p>`; };
      satir.appendChild(b);
    });
    const tum = h('button', 'o1-tum', 'Hepsini tablo olarak aç'); tum.type = 'button';
    tum.onclick = () => { k.querySelectorAll('.o1-g').forEach((x) => x.setAttribute('aria-pressed', 'false')); ac.innerHTML = `<div class="o1-tablo"><table><thead><tr><th>Grup</th><th>Anlamı</th><th>Bugün</th></tr></thead><tbody>${m.map(([kod, tip, coz]) => `<tr><td><code>${kod}</code></td><td>${KURAL[tip][0]}</td><td>${coz}</td></tr>`).join('')}</tbody></table></div>`; };
    k.append(ac, tum);
    k.goster = (kod) => { const b = [...k.querySelectorAll('.o1-g')].find((x) => x.textContent === kod); if (b) b.onclick(); else { k.querySelectorAll('.o1-g').forEach((x) => x.setAttribute('aria-pressed', 'false')); ac.innerHTML = '<p class="o1-kural">Gruba dokun ya da tık tık ilerle: o anda anlatılan grup burada açılır.</p>'; } };
    k.goster('');
    return k;
  }
  const KARS = '<h4 class="o1-k">Kartal ile yan yana</h4><div class="o1-tablo"><table><thead><tr><th></th><th>17064 Kartal</th><th>17060 Atatürk Hvl.</th></tr></thead><tbody>'
    + '<tr><td>Rüzgâr</td><td>290°, 2 kt</td><td>030°, 21 kt · hamle 38 kt</td></tr><tr><td>Kapalılık · taban</td><td>6/8 · 600–1000 m</td><td>7/8 · 300–600 m</td></tr>'
    + '<tr><td>Katmanlar (333)</td><td>5/8 Sc 900 m · 6/8 Ac 2700 m</td><td>5/8 St 390 m · 7/8 Sc 750 m</td></tr><tr><td>T / T<sub>d</sub></td><td>7,5 / 2,6 °C</td><td>6,7 / 3,5 °C</td></tr>'
    + '<tr><td>Basınç (deniz seviyesi)</td><td>1026,5 hPa</td><td>1027,8 hPa</td></tr><tr><td>Yağış (6 sa) · şimdiki hava</td><td>0,5 mm · 02, yağış yok</td><td>2 mm · 60, aralıklı hafif yağmur</td></tr></tbody></table></div>'
    + '<p class="o1-not"><b>Neden farklı?</b> Aynı kuzeydoğulu akım iki istasyona farklı ulaşıyor. Atatürk Hvl. akımın içinde: 21 kt, nemli, taban 390 m. Kartal’da sondaj 925–850 hPa’da 055–075°, ≈ 30 kt gösteriyor; yerde kıyı biçimi, tepeler ve sürtünme akımı kesiyor (2 kt). Nem farkı tabanı da değiştiriyor: 125 × 3,2 ≈ 400 m, 125 × 4,9 ≈ 610 m.</p>';

  const ADIM = [
    { id: 'jet', no: 1, kisaAd: 'Jet 300 hPa', tur: '300 hPa · analiz', gecerli: '30.11.2026 12 UTC', baslik: 'Üst seviye: jet güneyde, İstanbul soğuk tarafta', kisa: 'Önce yukarıdan bak: jet nerede, İstanbul hangi tarafında, diverjans var mı?', kaynak: 'Kaynak: GFS 300 hPa rüzgâr + diverjans (wetter3). Şema bizim; konumlar ölçekli değil.', gor: (f) => { const s = jetSema(); etiketle(s, JET_K); f.appendChild(s); return semaKont(s); },
      oku: ['En güçlü jet güneyde: Atlantik’ten Kuzey Afrika’ya, çekirdekte 120–130 kt.', 'İstanbul jetin kuzeyinde: soğuk taraf.', 'Bölgede üst rüzgâr zayıf; trof ekseni Balkanlar üzerinde.', 'Jet çıkışı ya da örgütlü diverjans yok → güçlü yükselme beklenmez.'],
      soyle: ['Üst seviyeden başlıyorum: 300 hPa’da jet akımı. Renkler rüzgâr hızı, siyah çizgiler jeopotansiyel.', 'En güçlü jet güneyde, Atlantik’ten Kuzey Afrika’ya uzanıyor; hız 120–130 knot.', 'İstanbul bu jetin kuzeyinde, yani soğuk tarafta kalıyor.', 'Bizim üzerimizde üst rüzgâr zayıf; trof ekseni Balkanlar’da.', 'Belirgin diverjans yok; bu yüzden güçlü yükselme ve kuvvetli yağış beklemiyoruz.'],
      ek: 'Sondaj da doğruluyor: Kartal 300 hPa’da 250°, 13,9 m/s ≈ 27 kt; jet çekirdeğinin dörtte biri bile değil.',
      kavram: ['termal', 'dortkadran', 'trofekseni'], oneri: ['jetBurada', 'jet3b', 'termIspat', 'termSim', 'div', 'seviye', 't:jet', 't:diverjans', 't:trof'] },
    { id: 'meteogram', no: 2, kisaAd: 'Meteogram', tur: 'Meteogram · tahmin', gecerli: '30.11.2026 00 UTC koşusu', baslik: 'Meteogram: önümüzdeki iki-üç gün Kartal’da', kisa: 'Tek noktada zaman dizisi: bulut, sıcaklık, basınç, yağış ve rüzgâr. Soru: ne zaman değişiyor?', kaynak: 'Kaynak: WRF modeli (resmî servis), Kartal. Şema: eğilimler, gerçek eğri değil.', gor: (f) => { const s = mgSema(); etiketle(s, MG_K); f.appendChild(s); return semaKont(s); },
      oku: ['Bulut %60–100: kapalı, yer yer açılma.', 'Basınç 1028 → 1022 hPa, Çarşamba’ya doğru düşüyor.', 'Sıcaklık 6–7 → 9–10 °C: sistem değişiyor.', 'Saatlik yağış 0,1–1,7 mm: hafif, aralıklı.', 'Rüzgâr 30–45 km/sa (≈ 16–24 kt), kuzeyli.'],
      soyle: ['Şimdi önümüzdeki iki-üç güne bakıyorum: Kartal meteogramı.', 'En üstte bulut: kapalılık yüzde 60 ile 100 arasında; hava çoğunlukla kapalı.', 'Basınç Çarşamba’ya doğru 1028’den 1022’ye düşüyor.', 'Aynı anda sıcaklık 9–10 dereceye çıkıyor; hava değişiyor, poyraz zayıflıyor.', 'Saatlik yağış en fazla 1,7 milimetre; hafif ve aralıklı. Rüzgâr 30–45 kilometre, kuzeyli.'],
      kavram: ['egilim', 'adveksiyon', 'yagis'], oneri: ['mgBurada', 't:meteogram', 't:egilim', 't:kt'] },
    { id: 'sondaj', no: 3, kisaAd: 'Sondaj', tur: 'Sondaj · gözlem', gecerli: '30.11.2026 12 UTC', baslik: 'Sondaj: alçak nemli tabaka, üstü kuru, çok kararlı', kisa: 'Kartal (17064) sondajı kendi çizimimizle. Bir düğmeye bas: o indisin dayandığı seviyeler yanar, hesap altta.', kaynak: 'Veri: University of Wyoming, 17064 İstanbul/Kartal. Çizim bizim.', gor: (f, p) => skewt(f, p),
      oku: ['Yerde T 7,6 °C, T<sub>d</sub> 3,9 °C (sondaj); SYNOP: 7,5 / 2,6 °C.', '925–795 hPa’da iki eğri yakın (T − T<sub>d</sub> ≤ 5 °C): nemli bulut tabakası, ≈ 0,9–2,0 km.', '785–760 hPa’da sıcaklık artıyor, çiy noktası çöküyor: inversiyon, bulutun tavanı.', '760–600 hPa kuru (T − T<sub>d</sub> 9–24 °C); 500–450 hPa orta nemli (≈ 3,5–4,5 °C).', 'LCL 929 hPa ≈ 821 m: bulut tabanı alçak.', 'CAPE 0 · K −7,1 · Showalter +15,7 · PWAT 11,5 mm → çok kararlı, oraj yok.'],
      soyle: ['Kartal’ın 30 Kasım 12 UTC sondajı. Sağdaki çizgi sıcaklık, soldaki çiy noktası.', 'Yerde sıcaklık 7,6, çiy noktası 3,9 derece.', '925 ile 795 hektopaskal arasında iki çizgi yakın; burası bulut tabakası.', '785 ile 760 arasında sıcaklık yükseklikle artıyor: inversiyon, bulutun tavanı. Üstü çok kuru.', 'Yoğuşma seviyesi 929 hektopaskal, yaklaşık 820 metre; bulut tabanı alçak.', 'CAPE sıfır, K indeksi eksi 7, Showalter artı 15,7; atmosfer çok kararlı. Oraj beklemiyoruz; yağış katmanlı buluttan, hafif.'],
      ek: 'Rüzgâr: yerde 285°, 2 kt; 925–850 hPa’da 055–075°, ≈ 30 kt. Poyraz Kartal’da yerde hissedilmese de 1 km’de esiyor.',
      kavram: ['inversiyon', 'lcl', 'kindeks', 'showalter', 'cape', 'pwat'], oneri: ['skewtBurada', 'skewtK', 'kararlilik', 'indeks', 'kararDers', 'lclIspat', 'capeIspat', 'capeSim', 'pw', 'taban', 't:lcl', 't:kindeks', 't:showalter', 't:cape', 't:pwat', 't:inversiyon'] },
    { id: 'synop17064', no: 4, kisaAd: 'SYNOP Kartal', tur: 'SYNOP · gözlem', gecerli: '30.11.2026 12 UTC', baslik: 'SYNOP 17064 Kartal: kapalı, sakin, yağış az', kisa: 'Gruba dokun: anlamı, bugünkü çözümü ve kuralı açılır.', kaynak: 'Kaynak: Ogimet, 17064 İstanbul/Kartal.', gor: (f) => { const k = synopCoz(MSJ.k); f.appendChild(k); return { goster: k.goster }; },
      oku: ['Taban 600–1000 m · görüş 10 km.', '6/8 kapalı · rüzgâr 290°, 2 kt: neredeyse sakin.', 'T 7,5 °C · T<sub>d</sub> 2,6 °C · deniz seviyesi basıncı 1026,5 hPa.', 'Son 6 saatte 0,5 mm; geçmiş hava yağmur, şu an yağış yok (ww 02).', 'Alçak bulut 5/8 Sc (900 m); üstte 6/8 Ac (2700 m); en kuvvetli hamle 9 kt.'],
      soyle: ['Şimdi yere iniyorum: Kartal’ın 30 Kasım 12 UTC SYNOP mesajı.', 'Ayın 30’u, saat 12 UTC, rüzgâr knot cinsinden; 17064 Kartal istasyonu.', 'Bulut tabanı 600–1000 metre, görüş 10 kilometre.', 'Gökyüzü 6/8 kapalı, rüzgâr batı-kuzeybatıdan 2 knot, neredeyse sakin.', 'Sıcaklık 7,5, çiy noktası 2,6; deniz seviyesi basıncı 1026,5: yüksek basınç etkisi.', 'Son 6 saatte 0,5 milimetre yağış; geçmiş havada yağmur var. Alçak bulut 5/8 stratokümülüs, 900 metrede; en kuvvetli hamle 9 knot.'],
      kavram: ['synopbulut', 'egilim'], oneri: ['synopBurada', 'kodcoz', 'synopDers', 'synopSoru', 't:egilim', 't:sc'] },
    { id: 'synop17060', no: 5, kisaAd: 'SYNOP Atatürk Hvl.', tur: 'SYNOP · gözlem', gecerli: '30.11.2026 12 UTC', baslik: 'SYNOP 17060 Atatürk Havalimanı: poyraz ve alçak bulut', kisa: 'Avrupa yakasındaki istasyon: aynı saat, bambaşka rüzgâr. Kartal ile yan yana koy.', kaynak: 'Kaynak: Ogimet, 17060 İstanbul/Atatürk Havalimanı.', gor: (f) => { const k = synopCoz(MSJ.a); f.appendChild(k); return { goster: k.goster }; },
      oku: ['Taban 300–600 m · görüş 10 km.', '7/8 kapalı · rüzgâr 030° (poyraz), 21 kt; hamle 38 kt.', 'T 6,7 °C · T<sub>d</sub> 3,5 °C · deniz seviyesi basıncı 1027,8 hPa.', 'Son 6 saatte 2 mm · ww 60: aralıklı hafif yağmur.', 'Katmanlar: 5/8 St 390 m, 7/8 Sc 750 m.'],
      soyle: ['Avrupa yakasında Atatürk Havalimanı’na bakalım.', 'Bulut tabanı 300–600 metre, görüş 10 kilometre.', '7/8 kapalı, kuzeydoğudan 21 knot; bu poyraz.', 'Sıcaklık 6,7, çiy noktası 3,5, basınç 1027,8.', 'Son 6 saatte 2 milimetre; şu an aralıklı hafif yağmur.', '390 metrede stratus, 750 metrede stratokümülüs; en kuvvetli hamle 38 knot.'],
      sonra: KARS, kavram: ['poyraz', 'hamle'], oneri: ['synopBurada', 'kodcoz', 'jeost', 't:poyraz', 't:sc', 't:kt'] },
  ];
  const ZINCIR = [
    ['o1-jet', '300 hPa', 'Jet güneyde, İstanbul soğuk tarafta; üst rüzgâr zayıf, diverjans yok → üstten zorlama yok.'],
    ['o1-synop17060', 'Yer', 'Yüksek basınç (1026–1028 hPa) + kuzeydoğulu akım: Atatürk Hvl. 030°, 21 kt, hamle 38 kt.'],
    ['o1-sondaj', 'Sondaj', '925–795 hPa nemli tabaka, 785–760 hPa inversiyon, üstü kuru → Sc/St, taban 0,4–0,9 km.'],
    ['o1-sondaj', 'İndisler', 'CAPE 0, K −7, SI +15,7 → oraj yok; PW 11,5 mm → az su.'],
    ['o1-synop17064', 'Gözlem', '6 saatte 0,5–2 mm, aralıklı hafif yağmur.'],
    ['o1-meteogram', 'Meteogram', 'Çarşamba’ya doğru basınç 1028 → 1022, sıcaklık 9–10 °C → poyraz zayıflıyor.'],
  ];
  const SORU = [
    ['850 hPa: T −4,5, T<sub>d</sub> −6,9 · 700 hPa: T −6,9, T<sub>d</sub> −23,9 · 500 hPa: T −21,3 °C. K indeksi kaç?', '(−4,5 + 21,3) + (−6,9) − (−6,9 + 23,9) = 16,8 − 6,9 − 17,0 = −7,1 → oraj yok.'],
    ['70321 grubunu çöz.', '7/8 kapalı, rüzgâr 030° (kuzeydoğu, poyraz), 21 kt ≈ 39 km/sa.'],
    ['Showalter +15,7 ne demek?', '850 hPa parseli 500 hPa’ya çıkınca çevresinden ≈ 16 °C soğuk: çok kararlı, oraj ve sağanak beklenmez.'],
    ['Yerde T 7,5 °C, T<sub>d</sub> 2,6 °C. Bulut tabanını kaba kuralla tahmin et; SYNOP’taki h = 5 ile karşılaştır.', '125 × 4,9 ≈ 610 m. h = 5 → 600–1000 m: uyumlu (sondaj LCL 821 m, 333 grubu Sc 900 m).'],
    ['333 87625 ne söyler?', '7/8 Sc (C = 6), taban 25 × 30 = 750 m.'],
    ['İstanbul jetin hangi tarafında ve bu neden önemli?', 'Kuzeyinde, soğuk tarafta; üstünde zayıf akış ve diverjans yok → üst seviyeden güçlü zorlama yok, yağış hafif ve katmanlı.'],
  ];
  // eski adımlara öneri satırı
  const ESKI = { synop: ['kodcoz', 'synopDers', 'synopSoru', 'o1syn'], skewt: ['skewtK', 'indeks', 'capeSim', 'lclIspat', 'o1skt'], meteogram: ['o1mg', 't:meteogram', 't:egilim'], 'gfs-jet': ['jet3b', 'div', 'termIspat', 'o1jet'], h300: ['jet3b', 'termSim', 'seviye', 'o1jet'] };

  // ───── küçük bağlantılar: kavram, soru, sayfa → tık yeni sekmede açılır
  const SORULAR = [], SORU_NO = new Map();
  (window.PROVA_1ARA || []).forEach((P) => P.tik.forEach((t) => { if (t.q && !SORU_NO.has(t.q)) { SORU_NO.set(t.q, SORULAR.length); SORULAR.push(t.q); } }));
  SORU.forEach((q) => { SORU_NO.set(q, SORULAR.length); SORULAR.push(q); });
  const bag = (ad, href, tur) => { const a = h('a', 'o1-on', ad); a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.dataset.tur = tur; return a; };
  function bagSatiri(keys, kv) {
    const d = h('div', 'o1-ilgili'); d.appendChild(h('span', 'o1-on-bas', 'İlgili'));
    (kv || []).forEach((k) => d.appendChild(bag(KAV[k][0], '?odak=kv-' + k, 'Kavram')));
    keys.forEach((k) => { const o = ON[k]; if (o) d.appendChild(bag(o[0], o[1], o[2])); });
    return d;
  }
  // ───── odak görünümü (yeni sekmede tek kavram ya da tek soru): ?odak=kv-lcl · ?odak=soru-3
  function odakIcerik(od) {
    const i = od.indexOf('-'), tur = od.slice(0, i), an = od.slice(i + 1);
    const ic = h('div', 'o1-odak-ic');
    if (tur === 'kv' && KAV[an]) { ic.appendChild(h('p', 'o1-odak-et', 'Kavram · 1 Aralık örneği')); ic.appendChild(kavram(an)); }
    else if (tur === 'tn' && TANIM[an]) { ic.innerHTML = `<p class="o1-odak-et">Tanım · 1 Aralık örneği</p><h2>${TANIM[an][0]}</h2><p class="o1-odak-cevap">${TANIM[an][1]}</p>`; if (TANIM[an][2].length) ic.appendChild(bagSatiri(TANIM[an][2].filter((x) => ON[x]))); }
    else if (tur === 'kr' && KR[an]) { ic.innerHTML = `<p class="o1-odak-et">Karşılaştır · 1 Aralık örneği</p><h2>${KR[an][0]}</h2>${KR[an][1]}`; }
    else if (tur === 'sk' && SEKIL[an]) { ic.appendChild(h('p', 'o1-odak-et', 'Şekille · 1 Aralık örneği')); const d2 = sekilAnlat(...SEKIL[an]); d2.open = true; ic.appendChild(d2); }
    else if (tur === 'hs' && (window.PROVA_1ARA || [])[+an - 1] && window.PROVA_1ARA[+an - 1].sorular) {
      const S = window.PROVA_1ARA[+an - 1]; ic.appendChild(h('p', 'o1-odak-et', `Olası sorular · Slayt ${S.no} · ${S.ad}`)); ic.appendChild(dilSecici());
      const l = h('div', 'o1-hs'); const ciz = () => { l.innerHTML = S.sorular.map((q, j) => { const [a, c] = dilMetni(q); return `<details class="o1-kd" open><summary>${j + 1}. ${a}</summary><p>${c}</p></details>`; }).join(''); }; ciz(); DIL_DINLE.push(ciz); ic.appendChild(l);
    }
    else if (tur === 'soru' && SORULAR[+an]) {
      const [q, c] = SORULAR[+an]; ic.innerHTML = `<p class="o1-odak-et">Soru · 1 Aralık örneği</p><h2>${q}</h2>`;
      const b = h('button', 'o1-pv-ileri', 'Cevabı göster'); b.type = 'button'; const cv = h('p', 'o1-odak-cevap', c); cv.hidden = true;
      b.onclick = () => { cv.hidden = false; b.hidden = true; }; ic.append(b, cv);
    } else return null;
    return ic;
  }
  function odakAc(od) {
    const ic = odakIcerik(od); if (!ic) return;
    const kap = h('div', 'o1-odak'); kap.setAttribute('role', 'dialog'); kap.setAttribute('aria-label', 'Odak görünümü');
    const ust = h('div', 'o1-odak-ust', '<b>Sinoptik Brifing Atölyesi</b>'); const don = h('a', 'o1-on', 'Bütün sayfa'); don.href = location.pathname + '#ornek-1ara'; don.dataset.tur = '↩'; ust.appendChild(don);
    kap.append(ust, ic); document.body.appendChild(kap); document.documentElement.classList.add('o1-odakta');
  }

  // ───── şekille anlatım: adım adım açılan çizim (az yazı)
  function sekilAnlat(baslik, metin, ciz) {
    const d = h('details', 'o1-sekil'); d.appendChild(h('summary', null, `Şekille: ${baslik} <span>${metin.length} adım</span>`));
    const s = ciz(); const yaz = h('p', 'o1-sk-yaz'); yaz.setAttribute('aria-live', 'polite');
    const ust = h('div', 'o1-sk-ust'); const geri = h('button', 'o1-pv-geri', '‹'); geri.type = 'button'; geri.setAttribute('aria-label', 'Önceki adım');
    const say = h('span', 'o1-pv-say'); const ileri = h('button', 'o1-pv-ileri', 'İleri ›'); ileri.type = 'button'; ust.append(geri, say, ileri);
    let k = 0;
    const git = (x) => {
      k = Math.max(0, Math.min(metin.length - 1, x));
      s.querySelectorAll('[data-a]').forEach((e) => { const a = +e.dataset.a; e.style.opacity = a <= k + 1 ? 1 : 0; e.classList.toggle('yeni', a === k + 1); });
      yaz.innerHTML = metin[k]; say.textContent = `${k + 1}/${metin.length}`; geri.disabled = k === 0; ileri.disabled = k === metin.length - 1;
    };
    geri.onclick = () => git(k - 1); ileri.onclick = () => git(k + 1);
    d.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); git(k + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); git(k - 1); } });
    d.append(ust, s, yaz); git(0); return d;
  }
  function cizJet() {
    const s = sv('svg', { viewBox: '0 0 600 320', class: 'o1-svg o1-sk', role: 'img', 'aria-label': 'Termal rüzgâr: jet neden sıcak ve soğuk havanın sınırında' });
    const A = (n, el) => { el.setAttribute('data-a', n); s.appendChild(el); return el; };
    s.appendChild(sv('line', { x1: 30, x2: 570, y1: 280, y2: 280, class: 'sk-yer' }));
    A(1, sv('rect', { x: 50, y: 40, width: 220, height: 240, class: 'sk-sicak' })); A(1, sv('rect', { x: 330, y: 110, width: 220, height: 170, class: 'sk-soguk' }));
    A(1, sv('text', { x: 160, y: 304, 'text-anchor': 'middle', class: 'et-b' }, 'Sıcak hava · güney')); A(1, sv('text', { x: 440, y: 304, 'text-anchor': 'middle', class: 'et-b' }, 'Soğuk hava · kuzey'));
    [[262, 270, '850'], [190, 216, '700'], [128, 170, '500'], [64, 122, '300']].forEach(([a, b, p]) => { A(2, sv('path', { d: `M50,${a} C260,${a} 340,${b} 550,${b}`, class: 'sk-izobar' })); A(2, sv('text', { x: 556, y: b + 5, class: 'et' }, p)); });
    A(3, sv('path', { d: 'M50,64 C260,64 340,122 550,122', class: 'sk-izobar sk-kalin' }));
    A(3, sv('path', { d: 'M240,96 l90,0 m-10,-7 l10,7 l-10,7', class: 'sk-ok' })); A(3, sv('text', { x: 236, y: 101, 'text-anchor': 'end', class: 'et' }, 'basınç kuvveti →'));
    [[300, 252, 5], [300, 206, 8], [300, 152, 12]].forEach(([x, y, r]) => { A(4, sv('circle', { cx: x, cy: y, r, class: 'sk-ruz' })); A(4, sv('circle', { cx: x, cy: y, r: Math.max(1.8, r * 0.28), class: 'sk-ruz-n' })); });
    A(4, sv('text', { x: 322, y: 211, class: 'et' }, '⊙ batıdan esen rüzgâr (bize doğru)'));
    A(5, sv('circle', { cx: 300, cy: 92, r: 20, class: 'sk-jet' })); A(5, sv('circle', { cx: 300, cy: 92, r: 6, class: 'sk-ruz-n' }));
    A(5, sv('text', { x: 300, y: 30, 'text-anchor': 'middle', class: 'et-b' }, 'JET: sınırın üstü, tropopoz altı'));
    A(5, sv('circle', { cx: 470, cy: 252, r: 7, class: 'ist' })); A(5, sv('text', { x: 482, y: 257, class: 'et-b' }, 'İstanbul'));
    return s;
  }
  function cizTrof() {
    const s = sv('svg', { viewBox: '0 0 600 320', class: 'o1-svg o1-sk', role: 'img', 'aria-label': 'Trof ekseni, ilerleme yönü ve eğimi' });
    const A = (n, el) => { el.setAttribute('data-a', n); s.appendChild(el); return el; };
    ['M20,60 C150,60 220,70 260,120 C285,150 315,150 340,120 C380,70 450,60 580,60', 'M20,105 C150,105 210,120 250,175 C280,215 320,215 350,175 C390,120 450,105 580,105', 'M20,150 C150,150 205,170 245,230 C275,275 325,275 355,230 C395,170 450,150 580,150'].forEach((d) => A(1, sv('path', { d, class: 'zc' })));
    A(1, sv('text', { x: 24, y: 44, class: 'et' }, '300 hPa eş yükselti çizgileri'));
    A(2, sv('path', { d: 'M300,112 L300,262', class: 'eks' })); A(2, sv('text', { x: 300, y: 290, 'text-anchor': 'middle', class: 'et-b' }, 'Trof ekseni (T)'));
    [[80, 60], [470, 60], [80, 105], [470, 105]].forEach(([x, y]) => A(3, sv('path', { d: `M${x},${y} l34,0 m-9,-6 l9,6 l-9,6`, class: 'ok' })));
    A(3, sv('path', { d: 'M312,246 l58,0 m-10,-7 l10,7 l-10,7', class: 'sk-ok' })); A(3, sv('text', { x: 378, y: 252, class: 'et' }, 'trof doğuya ilerler'));
    A(4, sv('rect', { x: 340, y: 74, width: 110, height: 150, rx: 14, class: 'sk-yuksel' })); A(4, sv('text', { x: 395, y: 92, 'text-anchor': 'middle', class: 'et-b' }, 'önü: yükselme'));
    A(4, sv('rect', { x: 150, y: 74, width: 110, height: 150, rx: 14, class: 'sk-cok' })); A(4, sv('text', { x: 205, y: 92, 'text-anchor': 'middle', class: 'et-b' }, 'arkası: çökme'));
    A(5, sv('path', { d: 'M118,262 L78,312', class: 'eks' })); A(5, sv('text', { x: 126, y: 296, class: 'et' }, 'KD–GB: daha zayıf'));
    A(5, sv('path', { d: 'M482,262 L522,312', class: 'eks' })); A(5, sv('text', { x: 474, y: 296, 'text-anchor': 'end', class: 'et' }, 'KB–GD: güçlenen'));
    A(6, sv('circle', { cx: 362, cy: 168, r: 7, class: 'ist' })); A(6, sv('text', { x: 374, y: 156, class: 'et-b' }, 'İstanbul'));
    return s;
  }
  function cizPoyraz() {
    const s = sv('svg', { viewBox: '0 0 600 320', class: 'o1-svg o1-sk', role: 'img', 'aria-label': 'Poyraz: yüksek kuzeybatıda, alçak güneydoğuda' });
    const A = (n, el) => { el.setAttribute('data-a', n); s.appendChild(el); return el; };
    A(1, sv('text', { x: 120, y: 92, 'text-anchor': 'middle', class: 'sk-Y' }, 'Y')); A(1, sv('text', { x: 500, y: 272, 'text-anchor': 'middle', class: 'sk-A' }, 'A'));
    A(1, sv('text', { x: 120, y: 116, 'text-anchor': 'middle', class: 'et' }, 'yüksek · kuzeybatı')); A(1, sv('text', { x: 500, y: 296, 'text-anchor': 'middle', class: 'et' }, 'alçak · güneydoğu'));
    [[286, 26, 182, 242], [362, 62, 258, 278], [438, 98, 334, 314]].forEach(([a, b, c, d]) => A(2, sv('path', { d: `M${a},${b} L${c},${d}`, class: 'sk-izobar' })));
    [[346, 92, 322, 142], [270, 76, 246, 126]].forEach(([a, b, c, d]) => A(3, sv('path', { d: `M${a},${b} L${c},${d} m3,-13 l-3,13 l-11,-8`, class: 'sk-ok' })));
    A(3, sv('text', { x: 370, y: 40, class: 'et' }, 'rüzgâr izobara paralel, alçak solda'));
    A(4, sv('path', { d: 'M300,190 L306,246 m-8,-10 l8,10 l6,-12', class: 'sk-ok sk-surt' })); A(4, sv('text', { x: 316, y: 232, class: 'et' }, 'yerde: alçağa döner'));
    A(5, sv('circle', { cx: 262, cy: 214, r: 7, class: 'ist' })); A(5, sv('text', { x: 250, y: 210, 'text-anchor': 'end', class: 'et-b' }, 'İstanbul: 030°, 21 kt'));
    return s;
  }
  const SEKIL = {
    jet: ['Jet neden orada?', ['<b>1</b> Güneyde sıcak hava kolonu uzun, kuzeyde soğuk kolon kısa.', '<b>2</b> Aynı basınç yüzeyi sıcak tarafta daha yüksekte: yüzeyler kuzeye eğik.', '<b>3</b> Eğim yukarıda en büyük: basınç kuvveti en güçlü üstte, kuzeye doğru.', '<b>4</b> Coriolis akımı sağa çevirir: batıdan esen rüzgâr, yükseklikle hızlanır (termal rüzgâr).', '<b>5</b> En hızlı yer sıcak–soğuk sınırının üstü: jet. Bugün sınır güneyde; İstanbul soğuk tarafta.'], cizJet],
    trof: ['Trof, yönü ve önü', ['<b>1</b> 300 hPa çizgileri dalga yapar; güneye kıvrılan kısım trof.', '<b>2</b> Trof ekseni: çizgilerin en çok kıvrıldığı noktaları birleştir.', '<b>3</b> Akım batıdan doğuya; trof da çoğunlukla doğuya ilerler.', '<b>4</b> Trofun önünde (doğusu) yükselme ve bulut, arkasında çökme ve açılma.', '<b>5</b> Eksenin yönü gücünü söyler: KD–GB eğik trof daha zayıf, KB–GD eğik trof güçlenen.', '<b>6</b> Bugün eksen Balkanlar’da; İstanbul önünde ama akım zayıf → yükselme zayıf.'], cizTrof],
    poyraz: ['Poyraz nereden geliyor?', ['<b>1</b> Kuzeybatıda yüksek (Y), güneydoğuda alçak (A) basınç.', '<b>2</b> İzobarlar aralarında güneybatı–kuzeydoğu uzanır.', '<b>3</b> Rüzgâr izobara paralel eser, alçak solda kalır: kuzeydoğudan.', '<b>4</b> Yerde sürtünme rüzgârı biraz alçağa doğru çevirir.', '<b>5</b> İstanbul: poyraz 030°, 21 kt; Karadeniz’den nem ve alçak bulut.'], cizPoyraz],
  };
  const SEKIL_ADIM = { jet: ['jet', 'trof'], synop17060: ['poyraz'] };

  // ───── sunum sırasıyla tık tık: şekil + anlatım birlikte ilerler
  const PV = [];
  function ilerlemeYaz(i, k, n) { const b = document.querySelectorAll('.o1-il b')[i]; if (b) b.style.width = (n > 1 ? (k / (n - 1)) * 100 : 0) + '%'; }
  function sonraki(i) {
    const hedef = document.getElementById(i < ADIM.length - 1 ? 'o1-' + ADIM[i + 1].id : 'o1-sonuc'); if (!hedef) return;
    hedef.scrollIntoView({ behavior: 'smooth', block: 'start' }); if (PV[i + 1]) PV[i + 1].git(0, true);
  }
  function prova(P, i) {
    const d = h('div', 'o1-prova');
    const ust = h('div', 'o1-pv-ust'); const geri = h('button', 'o1-pv-geri', '‹'); geri.type = 'button'; geri.setAttribute('aria-label', 'Önceki tık');
    const say = h('span', 'o1-pv-say'); const ileri = h('button', 'o1-pv-ileri', 'İleri ›'); ileri.type = 'button'; ust.append(geri, say, ileri);
    const nk = h('div', 'o1-pv-nk'); P.tik.forEach((t, k) => { const b = h('button'); b.type = 'button'; b.title = `Tık ${k}: ${t.e}`; b.setAttribute('aria-label', `Tık ${k}`); b.onclick = () => git(k); nk.appendChild(b); });
    const g = h('div', 'o1-pv-govde'); g.setAttribute('aria-live', 'polite'); const sq = h('div', 'o1-pv-soru'); d.append(ust, nk, g, sq);
    const oy = h('button', 'o1-pv-oy', '▶'); oy.type = 'button'; oy.title = 'Buradan gerçek süreyle prova'; oy.setAttribute('aria-label', 'Buradan gerçek süreyle prova'); oy.onclick = () => oynat(i, k); ust.insertBefore(oy, ileri);
    const soruCiz = () => {
      const acikti = !!(sq.firstChild && sq.firstChild.open); sq.textContent = ''; if (!P.sorular || !P.sorular.length) return;
      const l = h('details', 'o1-soru-l'); l.open = acikti; l.appendChild(h('summary', null, `${DIL === 'en' ? 'Likely questions' : 'Olası sorular'} (${P.sorular.length})`));
      P.sorular.forEach((q, j) => { const [a, c] = dilMetni(q); l.appendChild(h('details', 'o1-kd', `<summary>${j + 1}. ${a}</summary><p>${c}</p>`)); });
      const y = h('div', 'o1-ilgili'); y.appendChild(bag(DIL === 'en' ? 'Open all in a window' : 'Hepsi pencerede', '?odak=hs-' + P.no, '↗')); l.appendChild(y); sq.appendChild(l);
    };
    soruCiz();
    let k = 0, kont = { goster() {} };
    function git(x, odak) {
      k = Math.max(0, Math.min(P.tik.length - 1, x)); const t = P.tik[k], son = k === P.tik.length - 1;
      say.textContent = `Slayt ${P.no}/5 · tık ${k}/${P.tik.length - 1}${t.t0 != null ? ' · ' + sure(t.t0) : ''}`;
      nk.querySelectorAll('button').forEach((b, j) => { b.classList.toggle('on', j === k); b.classList.toggle('gecti', j < k); });
      geri.disabled = k === 0; ileri.textContent = son ? (i < ADIM.length - 1 ? 'Sonraki slayt ›' : 'Sonuç ›') : 'İleri ›';
      const ana = DIL === 'en' ? (t.en || t.s) : DIL === 'karma' ? (t.karma || t.s) : t.s;
      const diger = [['TR', t.s], ['EN', t.en], ['TR + EN', t.karma]].filter(([, x]) => x && x !== ana);
      g.innerHTML = `<p class="o1-pv-e"><span>Slaytta</span>${t.e}</p><p class="o1-pv-b"><span>Bak</span>${t.b}</p><p class="o1-pv-s" lang="${DIL === 'en' ? 'en' : 'tr'}">${ana}</p>` + (diger.length ? `<details class="o1-pv-dil"><summary>${DIL === 'en' ? 'Other languages' : 'Öbür diller'}</summary>${diger.map(([ad, x]) => `<p><span>${ad}</span>${x}</p>`).join('')}</details>` : '') + (t.v.length ? `<p class="o1-pv-v">${t.v.map((v) => `<b>${v}</b>`).join('')}</p>` : '');
      const aci = DIL === 'en' ? (t.acik_en || t.n) : (t.acik || t.n);
      if (aci) g.appendChild(h('details', 'o1-pv-n', `<summary>${DIL === 'en' ? 'Why? · explanation' : 'Neden? · açıklama'}</summary><p>${aci}</p>`));
      const alt = h('div', 'o1-ilgili');
      if (t.q) alt.appendChild(bag('Soru', '?odak=soru-' + SORU_NO.get(t.q), '?'));
      t.l.forEach((key) => { const o = ON[key]; if (o) alt.appendChild(bag(o[0], o[1], o[2])); });
      (EKBAG[P.no + '-' + k] || []).forEach((x) => { const e2 = ekBag(x); if (e2) alt.appendChild(e2); });
      if (alt.children.length) g.appendChild(alt);
      if (son) {
        g.appendChild(h('p', 'o1-pv-oz', `<b>ÖZ</b> ${P.oz}`));
        const sr = h('div', 'o1-ilgili'); P.sor.forEach((q, j) => { if (!SORU_NO.has(q)) { SORU_NO.set(q, SORULAR.length); SORULAR.push(q); } sr.appendChild(bag('Sorulursa ' + (j + 1), '?odak=soru-' + SORU_NO.get(q), '?')); });
        g.appendChild(sr); g.appendChild(h('p', 'o1-pv-gecis', `<span>Geçiş</span>${P.gecis}`));
      }
      kont.goster(t.g); ilerlemeYaz(i, k, P.tik.length); penYenile(i, k);
      try { localStorage.setItem('o1:pv:' + P.no, String(k)); } catch (e) { /* özel pencere */ }
      if (odak) ileri.focus({ preventScroll: true });
    }
    geri.onclick = () => git(k - 1);
    ileri.onclick = () => (k < P.tik.length - 1 ? git(k + 1) : sonraki(i));
    d.addEventListener('keydown', (e) => { if (e.target.closest('a')) return; if (e.key === 'ArrowRight') { e.preventDefault(); ileri.click(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); geri.click(); } });
    PV[i] = { git, soruCiz, simdi: () => k };
    let bas = 0; try { bas = +localStorage.getItem('o1:pv:' + P.no) || 0; } catch (e) { /* yok */ }
    return { d, ust, nk, kont: (x) => { kont = x; }, bas: () => git(bas), k: () => k };
  }

  // ───── karşılaştırmalar (odakta açılır: ?odak=kr-…)
  function tablo(bas, sat) { return `<div class="o1-tablo"><table><thead><tr>${bas.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${sat.map((r) => `<tr>${r.map((x, i) => (i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`; }
  const KR = {
    istasyon: ['Kartal ile Atatürk Hvl.', KARS.replace(/^<h4[^>]*>[^<]*<\/h4>/, '')],
    indeks: ['K, Showalter ve CAPE', tablo(['', 'K indeksi', 'Showalter (SI)', 'CAPE'], [['Neyi ölçer?', 'alt nem + düşey sıcaklık azalması − 700 hPa kuruluğu', '850 hPa parselinin 500 hPa’daki sıcaklık farkı', 'parselin kazandığı toplam enerji'], ['Formül', '(T<sub>850</sub> − T<sub>500</sub>) + T<sub>d850</sub> − (T<sub>700</sub> − T<sub>d700</sub>)', 'T<sub>500</sub> − T<sub>parsel</sub>', 'g ∫ (T<sub>v,p</sub> − T<sub>v,e</sub>) / T<sub>v,e</sub> dz'], ['Eşik', '&lt; 20 yok · &gt; 30 yaygın oraj', '&gt; +3 kararlı · &lt; −3 oraj', '&gt; 1000 J/kg orta · &gt; 2500 güçlü'], ['Bugün', '−7,1', '+15,7', '0'], ['Söyle', 'oraj yok', 'çok kararlı', 'serbest konveksiyon yok']]) + '<p class="o1-not">Üçü aynı şeyi söylüyor: kararlı. Hiçbiri oraj demiyorsa «yağış konvektif değil, katmanlı» de.</p>'],
    lcl: ['Bulut tabanı: üç yol', tablo(['Yol', 'Nasıl', 'Sonuç'], [['Kaba kural', '125 m × (T − T<sub>d</sub>); yerde 7,5 / 2,6 °C', '≈ 610 m'], ['Sondaj (Wyoming)', 'en alttaki 500 m’nin ortalama parseli', '929 hPa · 821 m'], ['Gözlem (SYNOP)', 'h = 5 · 333 85630', '600–1000 m · Sc 900 m']]) + '<p class="o1-not">Fark parsel seçiminden ve kuralın yaklaşıklığından. Üçü de «taban alçak, ≈ 0,6–0,9 km» diyor.</p>'],
    scst: ['Stratokümülüs ve stratus', tablo(['', 'Sc', 'St'], [['Taban', '≈ 0,5–2 km', '&lt; 0,5 km'], ['Görünüş', 'topak topak, aralarda açıklık', 'düz gri perde'], ['Yağış', 'hafif yağmur, çisenti', 'çisenti'], ['Kod', 'C = 6 · C<sub>L</sub> 5', 'C = 7'], ['Bugün', 'Kartal 5/8 900 m · Atatürk 7/8 750 m', 'Atatürk 5/8 390 m']])],
    egim: ['Trof ekseninin yönü', tablo(['', 'KD–GB eğik (pozitif)', 'KB–GD eğik (negatif)'], [['Görünüş', 'eksen kuzeydoğudan güneybatıya', 'eksen kuzeybatıdan güneydoğuya'], ['Güç', 'daha zayıf, hızlı ilerler', 'güçlenen, derinleşen'], ['Hava', 'yağış daha zayıf, dağınık', 'önünde kuvvetli yükselme ve yağış'], ['Sınavda', '«pozitif eğik: zayıflıyor»', '«negatif eğik: güçleniyor»']])],
  };
  // tık başına ek küçük bağlar: tanım (tn), karşılaştırma (kr), şekil (sk) → yeni sekmede odak
  const EKBAG = { '1-0': ['tn:jet'], '1-5': ['sk:jet', 'tn:jet'], '1-7': ['sk:trof', 'tn:trof', 'kr:egim'], '1-9': ['tn:diverjans'],
    '2-1': ['tn:meteogram'], '2-8': ['tn:egilim'], '2-13': ['tn:kt'],
    '3-6': ['tn:inversiyon'], '3-7': ['tn:lcl', 'kr:lcl'], '3-10': ['tn:inversiyon'], '3-13': ['kr:indeks', 'tn:kindeks', 'tn:showalter', 'tn:cape'], '3-14': ['kr:scst', 'tn:pwat'],
    '4-2': ['kr:lcl'], '4-6': ['tn:egilim'], '4-9': ['tn:sc', 'kr:scst'], '4-10': ['kr:scst'], '4-12': ['kr:istasyon'],
    '5-3': ['sk:poyraz', 'tn:poyraz', 'tn:kt'], '5-4': ['kr:istasyon'], '5-10': ['kr:scst'], '5-11': ['tn:kt', 'kr:istasyon'], '5-12': ['kr:istasyon'] };
  function ekBag(x) {
    const [t, k] = x.split(':');
    if (t === 'tn' && TANIM[k]) return bag(TANIM[k][0], '?odak=tn-' + k, 'Tanım');
    if (t === 'kr' && KR[k]) return bag(KR[k][0], '?odak=kr-' + k, 'Karşılaştır');
    if (t === 'sk' && SEKIL[k]) return bag(SEKIL[k][0], '?odak=sk-' + k, 'Şekil');
    return null;
  }

  // ───── gerçek slaytlar: parolalı paket (Araştırma defterleriyle aynı parola ve bu cihazdaki anahtar)
  const KILIT = { tuz: 'R/45QgKU0DXAa0mUW6z0CQ==', tur: 250000, ad: 'ak-defter-anahtar', dosya: 'sunum-1ara.kilit' };
  let GERCEK = null;
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const b64e = (u) => { const a = new Uint8Array(u); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
  async function turet(p) {
    const ham = await crypto.subtle.importKey('raw', new TextEncoder().encode(p.normalize('NFC').trim().toLocaleLowerCase('tr')), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(KILIT.tuz), iterations: KILIT.tur, hash: 'SHA-256' }, ham, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
  }
  async function saklanan() { try { const x = JSON.parse(localStorage.getItem(KILIT.ad) || 'null'); if (!x || x.t < Date.now()) return null; return await crypto.subtle.importKey('raw', b64(x.k), 'AES-GCM', true, ['decrypt']); } catch (e) { return null; } }
  async function paketAc(k) {
    const r = await fetch(KILIT.dosya, { cache: 'no-cache' }); if (!r.ok) throw new Error('paket yok');
    const bayt = new Uint8Array(await r.arrayBuffer());
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bayt.slice(0, 12) }, k, bayt.slice(12))));
  }
  const gercekYay = () => document.querySelectorAll('.o1-adim[data-sl]').forEach((a) => a.dispatchEvent(new CustomEvent('o1:gercek')));
  function kilitKutusu() {
    const d = h('div', 'o1-kilit');
    if (!window.crypto || !crypto.subtle) return d;
    const ciz = () => {
      if (GERCEK) {
        d.innerHTML = '<span class="o1-kl-ok">Gerçek slaytlar açık: her tıkta sunumdaki kare</span>';
        const b = h('button', 'o1-tum', 'Kilitle'); b.type = 'button';
        b.onclick = () => { try { localStorage.removeItem(KILIT.ad); } catch (e) { /* yok */ } GERCEK = null; gercekYay(); ciz(); }; d.appendChild(b); return;
      }
      d.innerHTML = '<form class="o1-kl-form"><label>Gerçek slaytlar (parolalı) <input type="password" autocomplete="current-password" required></label><label class="o1-kl-h"><input type="checkbox"> Bu cihazda hatırla</label><button type="submit" class="o1-pv-ileri">Aç</button><span class="o1-kl-hata" hidden>Parola yanlış.</span></form>';
      const f = d.querySelector('form');
      f.onsubmit = async (e) => {
        e.preventDefault(); const btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'Açılıyor…';
        try {
          const k = await turet(f.querySelector('input[type=password]').value); const v = await paketAc(k);
          const uzun = f.querySelector('input[type=checkbox]').checked; const ham = await crypto.subtle.exportKey('raw', k);
          try { localStorage.setItem(KILIT.ad, JSON.stringify({ k: b64e(ham), t: Date.now() + (uzun ? 30 * 864e5 : 12 * 36e5) })); } catch (x) { /* özel pencere */ }
          GERCEK = v.slaytlar.map((s) => s.kareler); gercekYay(); ciz();
        } catch (x) { f.querySelector('.o1-kl-hata').hidden = false; btn.disabled = false; btn.textContent = 'Aç'; }
      };
    };
    ciz();
    saklanan().then((k) => k && paketAc(k).then((v) => { GERCEK = v.slaytlar.map((s) => s.kareler); gercekYay(); ciz(); }).catch(() => {}));
    return d;
  }

  // ───── dil (TR · EN · TR + EN terim), süre ve gerçek süreyle prova
  let DIL = 'tr'; try { DIL = localStorage.getItem('o1:dil') || 'tr'; } catch (e) { /* yok */ }
  const DIL_DINLE = [];
  const sure = (t) => { const s = Math.max(0, Math.round(t)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const TOPLAM_SN = (window.PROVA_1ARA || []).reduce((t, s) => t + (s.sn || 0), 0);
  const dilMetni = (q) => (DIL === 'en' ? [q.en, q.en_c] : DIL === 'karma' ? [q.karma, q.karma_c] : [q.tr, q.tr_c]);
  function dilAyarla(d) {
    DIL = d; try { localStorage.setItem('o1:dil', d); } catch (e) { /* yok */ }
    document.querySelectorAll('.o1-dil button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dil === d)));
    PV.forEach((p) => { if (p) { p.git(p.simdi()); p.soruCiz(); } }); DIL_DINLE.forEach((f) => f());
  }
  function dilSecici() {
    const d = h('div', 'o1-dil'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Dil');
    [['tr', 'TR'], ['en', 'EN'], ['karma', 'TR + EN']].forEach(([k, ad]) => { const b = h('button', null, ad); b.type = 'button'; b.dataset.dil = k; b.setAttribute('aria-pressed', String(DIL === k)); b.onclick = () => dilAyarla(k); d.appendChild(b); });
    return d;
  }
  let OY = null;
  function oyBar() {
    let b = document.querySelector('.o1-oyna');
    if (!b) { b = h('div', 'o1-oyna', '<span class="o1-oy-y"></span><button type="button" class="o1-oy-d">Durdur</button>'); document.body.appendChild(b); b.querySelector('.o1-oy-d').onclick = () => durdur(); }
    const P = window.PROVA_1ARA[OY.i], t = P.tik[OY.k]; b.hidden = false;
    b.querySelector('.o1-oy-y').textContent = `Prova · Slayt ${P.no}/5 · tık ${OY.k}/${P.tik.length - 1} · ${sure(t.t0 || 0)} / ${sure(TOPLAM_SN)}`;
  }
  function durdur() { if (OY && OY.tm) clearTimeout(OY.tm); OY = null; const b = document.querySelector('.o1-oyna'); if (b) b.hidden = true; }
  function oyAdim(ilk) {
    const P = window.PROVA_1ARA[OY.i]; if (!P || !PV[OY.i]) { durdur(); return; }
    PV[OY.i].git(OY.k); if (ilk || OY.k === 0) { const a = document.getElementById('o1-' + ADIM[OY.i].id); if (a) a.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    oyBar();
    OY.tm = setTimeout(() => { if (!OY) return; if (OY.k < P.tik.length - 1) OY.k++; else if (OY.i < ADIM.length - 1) { OY.i++; OY.k = 0; } else { durdur(); return; } oyAdim(false); }, Math.max(1.5, P.tik[OY.k].d || 4) * 1000);
  }
  function oynat(i, k) { durdur(); OY = { i, k, tm: null }; oyAdim(true); }

  // ───── açılır pencere: kavram, tanım, karşılaştırma, şekil, soru, ispat, lab… sayfanın içinde açılır
  // (Ctrl/⌘ + tık: yeni sekme). Her pencerede o anda söylenecek cümle ve o slaydın olası soruları + cevapları durur.
  const PENLER = []; let SON = { i: 0, k: 0 };
  const cumle = (t) => (DIL === 'en' ? (t.en || t.s) : DIL === 'karma' ? (t.karma || t.s) : t.s);
  function penYenile(i, k) { SON = { i, k }; PENLER.forEach((p) => { if (p.i === i) p.yenile(k); }); }
  function pencereAc(a) {
    const href = a.getAttribute('href') || ''; const ad = a.textContent.trim();
    const sl = a.closest('.o1-adim[data-sl]'); const i = sl ? +sl.dataset.sl : SON.i; const P = (window.PROVA_1ARA || [])[i];
    const tel = matchMedia('(max-width: 700px)').matches;
    if (tel) PENLER.slice().forEach((p) => p.kapat()); else if (PENLER.length >= 4) PENLER[0].kapat();
    const w = h('section', 'o1-pen'); w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', ad);
    const ust = h('div', 'o1-pen-ust'); ust.appendChild(h('b', null, ad));
    const sek = h('a', 'o1-pen-sek', 'Yeni sekme ↗'); sek.href = href; sek.target = '_blank'; sek.rel = 'noopener';
    const x = h('button', 'o1-pen-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Pencereyi kapat'); ust.append(sek, x);
    const soyle = h('div', 'o1-pen-soyle'); const govde = h('div', 'o1-pen-govde'); const sor = h('details', 'o1-pen-soru'); sor.open = true;
    if (href.startsWith('?odak=')) { const el = odakIcerik(href.slice(6)); if (el) govde.appendChild(el); }
    else { const f = h('iframe'); f.src = new URL(href, location.href).href; f.title = ad; govde.appendChild(f); w.classList.add('o1-pen-cerceve'); }
    w.append(ust, soyle, govde, sor);
    const pnc = { i, w, yenile: null, kapat: null };
    pnc.yenile = (k) => {
      const kk = k == null ? (PV[i] ? PV[i].simdi() : 0) : k; const t = P && P.tik[kk];
      soyle.hidden = !t; if (t) soyle.innerHTML = `<span>${DIL === 'en' ? 'Say' : 'Söyle'} · Slayt ${P.no}/5 · tık ${kk}/${P.tik.length - 1}${t.t0 != null ? ' · ' + sure(t.t0) : ''}</span><p>${cumle(t)}</p>`;
      sor.hidden = !(P && P.sorular && P.sorular.length);
      if (!sor.hidden) sor.innerHTML = `<summary>${DIL === 'en' ? 'Likely questions' : 'Olası sorular'} · Slayt ${P.no} (${P.sorular.length})</summary>` + P.sorular.map((q, j) => { const [s1, c1] = dilMetni(q); return `<p class="o1-qa"><b>${j + 1}. ${s1}</b>${c1}</p>`; }).join('');
    };
    pnc.kapat = () => { w.remove(); const n = PENLER.indexOf(pnc); if (n >= 0) PENLER.splice(n, 1); };
    x.onclick = pnc.kapat;
    pnc.yenile(); DIL_DINLE.push(() => { if (w.isConnected) pnc.yenile(); });
    const n = PENLER.length; if (!tel) { w.style.top = `calc(var(--ust-h, 56px) + ${12 + n * 26}px)`; w.style.right = `${16 + n * 26}px`; }
    PENLER.push(pnc); document.body.appendChild(w);
    w.addEventListener('pointerdown', () => { w.style.zIndex = String(96 + PENLER.length); }, true);
    ust.addEventListener('pointerdown', (e) => { // başlıktan sürükle
      if (e.target.closest('a, button') || tel) return;
      const r = w.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; ust.setPointerCapture(e.pointerId);
      const tas = (m) => Object.assign(w.style, { left: Math.max(0, Math.min(innerWidth - 120, m.clientX - dx)) + 'px', top: Math.max(0, Math.min(innerHeight - 60, m.clientY - dy)) + 'px', right: 'auto' });
      const bit = () => { ust.removeEventListener('pointermove', tas); ust.removeEventListener('pointerup', bit); };
      ust.addEventListener('pointermove', tas); ust.addEventListener('pointerup', bit);
    });
    x.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a.o1-on'); if (!a || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (a.dataset.tur === '↩' || a.closest('.o1-odak-ust')) return;
    const href = a.getAttribute('href') || ''; e.preventDefault(); e.stopPropagation();
    if (href.startsWith('#')) { if (document.getElementById(href.slice(1))) location.hash = href; return; }
    pencereAc(a);
  }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && PENLER.length) PENLER[PENLER.length - 1].kapat(); });

  // ───── bölüm
  function baslik(id, etiket, ad, kisa) {
    return `<header class="adim-bas"><p class="adim-etiket"><span class="rol-nokta"></span>${etiket}</p><h3>${ad}<a class="capa" href="#${id}" aria-label="Bu adımın bağlantısı" title="Bu adımın bağlantısı">#</a></h3>${kisa ? `<p class="adim-kisa">${kisa}</p>` : ''}</header>`;
  }
  function kavram(k) {
    const v = KAV[k]; const d = h('div', 'o1-kv'); d.appendChild(h('h5', null, v[0]));
    const sek = h('div', 'o1-sek'); sek.setAttribute('role', 'group'); sek.setAttribute('aria-label', 'Açı seç'); const ic = h('p', 'o1-kv-ic');
    const sec = (i) => { sek.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); ic.innerHTML = i < 5 ? v[i + 1] : ACI.map((x, j) => `<b>${x}:</b> ${v[j + 1]}`).join('<br>'); };
    ACI.concat('Hepsi').forEach((ad, i) => { const b = h('button', null, ad); b.type = 'button'; b.onclick = () => sec(i); sek.appendChild(b); });
    d.append(sek, ic); sec(0); return d;
  }
  function adim(o, P, i) {
    const a = h('article', 'adim o1-adim'); a.id = 'o1-' + o.id; a.style.setProperty('--rol', 'var(--acc)');
    a.innerHTML = baslik(a.id, `Slayt ${o.no}/5 · ${o.tur}${P ? ' · ≈ ' + P.sn + ' sn' : ''}`, o.baslik, '');
    const sah = h('div', 'o1-sahne'), fig = h('figure', 'o1-gorsel'), pan = h('div', 'o1-panel');
    const pv = P ? prova(P, i) : null; if (pv) pan.appendChild(pv.d);
    const kont = o.gor(fig, pan) || { goster() {} };
    fig.appendChild(h('figcaption', null, o.kaynak));
    if (pv) { // telefonda ‹ İleri › yapışkan çizimin üstünde: şekil ve düğme hep aynı ekranda
      const mq = matchMedia('(max-width: 900px)');
      const yerlestir = () => { if (mq.matches) { fig.prepend(pv.nk); fig.prepend(pv.ust); } else { pv.d.prepend(pv.nk); pv.d.prepend(pv.ust); } };
      yerlestir(); if (mq.addEventListener) mq.addEventListener('change', yerlestir);
    }
    sah.append(fig, pan); a.appendChild(sah);
    (SEKIL_ADIM[o.id] || []).forEach((k) => a.appendChild(sekilAnlat(...SEKIL[k])));
    if (o.sonra) a.appendChild(h('details', 'o1-sonra', '<summary>Kartal ile yan yana</summary>' + o.sonra.replace(/^<h4[^>]*>[^<]*<\/h4>/, '')));
    a.appendChild(bagSatiri(o.oneri.filter((k) => !k.startsWith('t:')), o.kavram));
    a.dataset.sl = i;
    const gimg = h('img', 'o1-gercek'); gimg.alt = 'Sunumdaki slayt karesi'; gimg.hidden = true;
    const gsw = h('button', 'o1-tum o1-gsw', 'Çizime geç'); gsw.type = 'button'; gsw.hidden = true; let cizimde = false;
    const gYenile = () => { const var1 = !!(GERCEK && GERCEK[i]); gimg.hidden = !var1 || cizimde; gsw.hidden = !var1; fig.classList.toggle('gercekte', var1 && !cizimde); gsw.textContent = cizimde ? 'Sunumdaki slayta geç' : 'Çizime geç'; if (var1 && pv) gimg.src = GERCEK[i][pv.k()] || ''; };
    gsw.onclick = () => { cizimde = !cizimde; gYenile(); }; a.addEventListener('o1:gercek', gYenile);
    const ilk = [...fig.children].find((x) => !x.classList.contains('o1-pv-ust') && !x.classList.contains('o1-pv-nk')); fig.insertBefore(gsw, ilk); fig.insertBefore(gimg, gsw);
    if (pv) { pv.kont({ goster: (g) => { kont.goster(g); gYenile(); } }); pv.bas(); }
    return a;
  }
  // ───── İçindekiler: bütünü daralır, bölüm alt listeleri açılır-kapanır (tercih bu tarayıcıda saklanır)
  function tocDuzenle() {
    const t = document.getElementById('toc'); if (!t || t.dataset.o1) return; t.dataset.o1 = '1';
    const a10 = t.querySelector('a.toc-bolum[href="#ornek-1ara"]');
    if (a10) { const ul = h('ul', 'toc-adimlar'); ADIM.map((o) => ['o1-' + o.id, `${o.no} · ${o.kisaAd}`]).concat([['o1-sonuc', 'Sonuç'], ['o1-dene', 'Kendini dene'], ['o1-sss', 'Sık sorular']]).forEach(([id, ad]) => { const li = h('li'); const x = h('a', 'toc-adim', ad); x.href = '#' + id; li.appendChild(x); ul.appendChild(li); }); a10.parentElement.appendChild(ul); }
    let acik = {}; try { acik = JSON.parse(localStorage.getItem('o1:toc') || '{}'); } catch (e) { acik = {}; }
    const yaz = () => { try { localStorage.setItem('o1:toc', JSON.stringify(acik)); } catch (e) { /* yok */ } };
    t.querySelectorAll('.toc-liste > li').forEach((li) => {
      const ul = li.querySelector(':scope > .toc-adimlar'), ab = li.querySelector(':scope > a.toc-bolum'); if (!ul || !ab) return;
      const id = ab.getAttribute('href').slice(1); const b = h('button', 'toc-ac'); b.type = 'button';
      const ayarla = (v) => { li.classList.toggle('toc-kapali', !v); b.setAttribute('aria-expanded', String(v)); b.setAttribute('aria-label', (v ? 'Kapat: ' : 'Aç: ') + ab.textContent.trim()); };
      b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); const v = li.classList.contains('toc-kapali'); ayarla(v); acik[id] = v; yaz(); });
      ab.appendChild(b); ayarla(acik[id] === true);
    });
    new MutationObserver(() => { const x = t.querySelector('a.aktif'); const li = x && x.closest('.toc-liste > li'); if (li && li.classList.contains('toc-kapali')) { const id = li.querySelector('a.toc-bolum').getAttribute('href').slice(1); if (acik[id] !== false) { li.classList.remove('toc-kapali'); const b = li.querySelector('.toc-ac'); if (b) b.setAttribute('aria-expanded', 'true'); } } }).observe(t, { subtree: true, attributes: true, attributeFilter: ['class'] });
    const bas = t.querySelector('.toc-baslik');
    if (bas) {
      bas.innerHTML = '<span>İçindekiler</span>'; const kb = h('button', 'toc-kucult'); kb.type = 'button';
      const uygula = (dar) => { document.body.classList.toggle('toc-dar', dar); kb.textContent = dar ? '›' : '‹'; kb.setAttribute('aria-label', dar ? 'İçindekileri aç' : 'İçindekileri daralt'); kb.setAttribute('aria-expanded', String(!dar)); };
      kb.addEventListener('click', (e) => { e.stopPropagation(); const dar = !document.body.classList.contains('toc-dar'); uygula(dar); try { localStorage.setItem('o1:tocdar', dar ? '1' : ''); } catch (x) { /* yok */ } });
      bas.appendChild(kb); let dar = false; try { dar = localStorage.getItem('o1:tocdar') === '1'; } catch (x) { /* yok */ } uygula(dar);
    }
  }
  function kur(s) {
    const P = window.PROVA_1ARA || [];
    const gir = h('div', 'o1-giris', '<p><b>30 Kasım 12 UTC → 1 Aralık İstanbul.</b> Sunum sırasıyla çalış: <b>İleri</b>’ye bas, şekil ve anlatım birlikte ilerler. Kavram, soru, ispat ve bağlantılar küçük; tıklayınca sayfanın içinde açılır pencerede, o anda söyleyeceğin cümle ve olası sorularla birlikte açılır.</p>');
    const il = h('nav', 'o1-ilerle'); il.setAttribute('aria-label', 'Sunum ilerlemesi');
    ADIM.forEach((o) => { const a = h('a', 'o1-il', `<span>${o.no} · ${o.kisaAd}</span><i><b></b></i>`); a.href = '#o1-' + o.id; il.appendChild(a); });
    [['o1-sonuc', 'Sonuç'], ['o1-dene', 'Kendini dene'], ['o1-sss', 'Sık sorular']].forEach(([id, ad]) => { const a = h('a', 'cip', ad); a.href = '#' + id; il.appendChild(a); });
    gir.appendChild(il);
    const ar = h('div', 'o1-araclar'); ar.appendChild(dilSecici()); const pb = h('button', 'o1-pv-ileri', `▶ Prova: baştan gerçek süreyle (${sure(TOPLAM_SN)})`); pb.type = 'button'; pb.onclick = () => oynat(0, 0); ar.appendChild(pb); const ta = h('a', 'o1-pv-ileri o1-tikla', 'Tıkla-Anlat ↗'); ta.href = 'tikla-anlat/'; ta.dataset.ik = 'sunum'; ta.title = 'Slayt slayt, tık tık: ne söylenecek'; ar.appendChild(ta); gir.appendChild(ar);
    gir.appendChild(kilitKutusu()); s.appendChild(gir);
    ADIM.forEach((o, i) => s.appendChild(adim(o, P[i], i)));
    const so = h('article', 'adim o1-adim'); so.id = 'o1-sonuc'; so.style.setProperty('--rol', 'var(--acc)');
    so.innerHTML = baslik(so.id, 'Sonuç · 1 Aralık İstanbul', 'Zinciri kur: yukarıdan yere', '')
      + `<ol class="o1-zincir">${ZINCIR.map(([id, b, m]) => `<li><a href="#${id}"><b>${b}</b></a> ${m}</li>`).join('')}</ol>`
      + '<div class="o1-tahmin"><p><b>Tahmin:</b> kapalı, aralıklı hafif yağmur ve çisenti, serin (6–10 °C); poyraz, Avrupa yakasında hamleli. Oraj yok. Çarşamba basınç düşüyor, hava ısınıyor.</p></div>'
      + '<details class="o1-pv-n"><summary>Sınavda üç cümle</summary><p><b>Ne var?</b> Yüksek basınç altında poyraz, alçak Sc/St ve hafif yağmur.<br><b>Neden?</b> İstanbul jetin soğuk tarafında; çökme inversiyonu nemi 2 km’nin altında tutuyor, atmosfer çok kararlı.<br><b>Ne olacak?</b> Hafif yağış sürer; Çarşamba basınç düşer, sıcaklık 9–10 °C’ye çıkar, poyraz zayıflar.</p></details>';
    s.appendChild(so);
    const de = h('article', 'adim o1-adim'); de.id = 'o1-dene'; de.style.setProperty('--rol', 'var(--acc)');
    de.innerHTML = baslik(de.id, 'Kendini dene · 1 Aralık', 'Kendini dene', 'Önce kendin cevapla, sonra aç.') + SORU.map(([q, c], i) => `<details class="o1-kd"><summary>${i + 1}. ${q}</summary><p>${c}</p></details>`).join('');
    s.appendChild(de);
    const SS = window.SSS_1ARA || [];
    if (SS.length) {
      const ka = (t) => String(t || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
      const sq = h('article', 'adim o1-adim'); sq.id = 'o1-sss'; sq.style.setProperty('--rol', 'var(--acc)');
      const GR = [['jet', 'Jet · 300 hPa'], ['meteogram', 'Meteogram'], ['skewt', 'Sondaj (Skew-T)'], ['synop', 'SYNOP'], ['genel', 'Genel brifing kuralları']];
      sq.innerHTML = baslik(sq.id, 'Sık gelen sorular · 1 Aralık', 'Sık gelen sorular', 'Önceki brifinglerde en çok gelen sorular. Soruya tıkla: kısa cevap ve bugünkü veriyle cevap açılır.')
        + GR.map(([k, ad]) => { const G = SS.filter((x) => x.konu === k); return G.length ? `<h3 class="o1-sss-b">${ad}</h3>` + G.map((x) => `<details class="o1-kd"><summary>${ka(x.soru)}</summary><p>${ka(x.cevap)}</p>${x.bugun ? `<p><b>Bugün:</b> ${ka(x.bugun)}</p>` : ''}</details>`).join('') : ''; }).join('');
      s.appendChild(sq);
    }
    for (const id in ESKI) { const a = document.getElementById(id); if (a) a.appendChild(bagSatiri(ESKI[id].filter((k) => !k.startsWith('t:') && !k.startsWith('o1:')))); }
    setTimeout(tocDuzenle, 0);
    const od = new URLSearchParams(location.search).get('odak'); if (od) setTimeout(() => odakAc(od), 0);
  }
  window.Ornek1Ara = { kur };
})();
