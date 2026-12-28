// Görüş sayfası · adımlar (tek veri kaynağı). oncelik:1 → «öncelikli soru»
window.ADIMLAR = [
  {
    id: 'soru', ad: 'Projenin sorusu', kisa: '60 mm taşkın yaptı, 75 mm yapmadı',
    gorsel: 'ikiolay',
    yaptim: [
      'Havza: Alibeyköy, Pirinççi köprüsüne kadar 111,5 km².',
      '<b>5–6 Şubat 2016:</b> yaklaşık 60 mm yağış, tepe debi 42 m³/s.',
      '<b>28–29 Kasım 2016:</b> 75 mm yağış, tepe debi yalnız 11 m³/s.',
      'HEC-HMS modelini Şubat’ta kalibre ettim, Kasım’da sınadım. Farkın nedenini aradım.',
    ],
    soru: 'Soruyu bu iki olay üzerinden kurmam uygun mu?',
    onerim: 'İkisinin de saatlik yağışı ve ölçülmüş debisi yayımlandığı için bu olayları seçtim.',
  },
  {
    id: 'havza', ad: 'Havza ve arazi örtüsü', kisa: '2021 haritasını 2016’ya çevirdim',
    gorsel: 'havza',
    yaptim: [
      'Sınırı 30 m yükseklik verisinden çıkardım: 111,5 km². Dikici (2016) 111,8 km² veriyor.',
      'İki alt havza var. Üst kısım köy, mera ve inşaat alanı; alt kısmın %75’i orman.',
      'Arazi haritası 2021’e ait. İstanbul Havalimanı 2018’de açıldı, 2016’da orası şantiyeydi.',
      'Bu yüzden o alanı (üst havzanın %15’i) yapılaşmış yerine <b>çıplak toprak</b> saydım.',
    ],
    soru: 'Havalimanı alanını elle değiştirmem kabul edilebilir mi, yoksa 2016’ya yakın başka bir arazi haritası mı kullanmalıyım?',
    onerim: 'Değişikliği raporda gerekçesiyle yazdım ve böyle bırakmayı düşünüyorum.',
  },
  {
    id: 'veri', ad: 'Yağış ve debi nereden geldi', kisa: 'Değerleri tezlerdeki grafiklerden okudum',
    gorsel: 'okuma',
    yaptim: [
      'Saatlik değerler tablo olarak yayımlanmamış, yalnız grafik var.',
      'PDF içindeki çizimin nokta koordinatlarını okuyup sayıya çevirdim.',
      'Şubat debisini iki kaynakta karşılaştırdım: aynı saatlerde fark en çok 0,1 m³/s.',
      'Grafiklerde tarih yok, yalnız saat numarası var. Saati Sarıyer istasyonunun 6 saatlik yağışıyla eşleştirdim.',
    ],
    kaynak: [
      { ozet: 'Şubat debisi iki ayrı yayında aynı: Bakırcı (2022) ve Gülbaz vd. (2017)', gor: ['b45', 'g4'], alt: 'Bakırcı (2022), Şekil 4.5, s. 75 · Gülbaz vd. (2017), Şekil 4, s. 6116' },
      { ozet: 'Aynı olayın 47 m³/s’lik bir sürümü de var: Dikici (2016)', gor: ['d312'], alt: 'Dikici (2016), Şekil 3.12, s. 81. Üç kaynak 42–43 m³/s’de birleştiği için bunu kullanmadım, raporda belirsizlik olarak gösterdim.' },
      { ozet: 'Saat eşleştirmesi: havza ölçümü ile Sarıyer’in 6 saatlik yağışları', gor: ['saat'], alt: 'Kendi şeklim (raporda Şekil 2). Benzerlik Şubat’ta r = 0,995, Kasım’da r = 0,984.' },
    ],
    soru: 'Ham tablo bulamadığım için değerleri grafikten okudum. Bunu sınırlılık olarak yazmam yeterli mi?',
    onerim: 'Yöntemi ve hata payını raporda açıkça yazdım. Şubat değerlerini ayrıca resmî kayıtla karşılaştırdım (sonraki adım).',
  },
  {
    id: 'dsi', ad: 'Resmî kayıtla karşılaştırma', kisa: 'Şubat tutuyor, Kasım tutmuyor', oncelik: 1,
    gorsel: 'dsi',
    yaptim: [
      'Aynı istasyonun (D02A047) DSİ yıllığında günlük ortalama ve anlık tepe değer var, saatlik değer yok.',
      '<b>Şubat:</b> DSİ 43,5, benim okuduğum 42,1 m³/s. Fark %3.',
      '<b>Kasım:</b> DSİ 6,2, tezdeki grafik 11,2 m³/s. Neredeyse iki kat.',
      'Toplam akış da DSİ’de daha düşük: Şubat’ta %20, Kasım’da %34.',
    ],
    kaynak: [
      { ozet: 'Tezdeki debi, o dönemde istasyonda yapılan ölçümlere dayanıyor (su yüksekliği + anahtar eğri)', alinti: '“…akım gözlem istasyonunda, son 6 aydır özellikle meteorolojiyi de takip ederek sürekli akım ölçümleri alındı.”', gor: ['d315'], alt: 'Dikici (2016), s. 106 ve Şekil 3.15, s. 82' },
    ],
    takildim: 'Farkın nedenini bulamadım. Anahtar eğri farkı olabilir, ama elimde bunu gösterecek veri yok.',
    soru: 'Kasım’da hangi değeri esas almalıyım: saatlik serideki 11,2 m³/s’yi mi, DSİ’nin 6,2 m³/s’sini mi?',
    onerim: 'Saatlik değer yalnız tezde olduğu için onu kullanıp DSİ farkını belirsizlik olarak yazdım.',
  },
  {
    id: 'model', ad: 'İki deney', kisa: 'Aynı havza, aynı yağış, farklı yöntemler',
    gorsel: 'model',
    yaptim: [
      'İki deneyde de aynı havza, aynı yağış ve 10 dakikalık zaman adımı var.',
      'Kayıp için ikisinde de SCS eğri numarası (CN) kullandım.',
      'Birim hidrograf, akarsu ötelemesi ve başlangıç kaybı (Ia) deneyler arasında farklı.',
    ],
    takildim: 'Deney 2’de üç şeyi birden değiştirdim. Sonuçtaki farkın hangisinden geldiğini tam ayıramıyorum.',
    soru: 'İki deney arasında yalnız bir yöntemi değiştirdiğim ek bir koşu gerekir mi, yoksa bu düzen ödev için yeterli mi?',
    onerim: 'İki deneyin farkı, yağış ve toprak neminin etkisinden küçük çıktı. Bu yüzden böyle bırakmayı düşünüyorum.',
  },
  {
    id: 'kalibrasyon', ad: 'Şubat: kalibrasyon', kisa: 'NSE 0,99 ve 0,96, ama Tc 1,5–1,8 kat uzadı',
    gorsel: 'kalibrasyon',
    yaptim: [
      'Yalnız harita değerleriyle hacim doğru çıktı ama tepe 2–3 saat erken geldi.',
      '214 HEC-HMS koşusuyla kalibre ettim. Tepe saati ölçümle aynı oldu.',
      'NSE: Deney 1’de 0,66 → <b>0,99</b>, Deney 2’de 0,90 → <b>0,96</b>.',
      'CN neredeyse hiç değişmedi. Toplanma süresi (Tc) Kirpich değerinin 1,8 ve 1,5 katına çıktı.',
    ],
    kaynak: [
      { ozet: 'Aynı olayda Bakırcı’nın HEC-HMS kalibrasyonu: NSE 0,97', gor: ['b45'], alt: 'Bakırcı (2022), Şekil 4.5, s. 75; NSE değeri s. 74’te.' },
    ],
    soru: 'Tc’nin Kirpich’e göre 1,8 kat uzun çıkması sizce makul mü?',
    onerim: 'Kirpich küçük ve dik havzalar için türetilmiş. Alibeyköy büyük, yatık (eğim 0,003) ve ormanlık. Raporda uzamayı böyle açıkladım.',
  },
  {
    id: 'gecirimsiz', ad: 'Geçirimsiz alan', kisa: 'Bakırcı %23, ben %2,5 kullandım',
    gorsel: 'gecirimsiz',
    yaptim: [
      'Bakırcı (2022): CN 70,2 ve geçirimsiz alan %23,2.',
      'Benim modelim: CN 76,1 ve <b>dereye bağlı</b> geçirimsiz alan %2,5. Kalan yapılaşmış alan CN’nin içinde.',
      'Toplam CN’ye çevirince ikisi de 76,6 oluyor. Yani Şubat olayı ikisini ayıramıyor.',
      'Kasım ayırıyor: %23 geçirimsiz alan tek başına en az 17 mm akış verirdi, ölçülen toplam 8,8 mm.',
    ],
    kaynak: [
      { ozet: 'Bakırcı’nın kalibrasyon sonrası değerleri: 2016 için CN 70,15 ve %23,16', gor: ['b410'], alt: 'Bakırcı (2022), Tablo 4.10, s. 75' },
    ],
    soru: 'Bağlı geçirimsiz alanı Sutherland (1995) bağıntısıyla (EIA = 0,1 · TIA¹·⁵) hesaplamam uygun mu?',
    onerim: 'Kasım ölçümü küçük değeri desteklediği için böyle bırakmayı düşünüyorum.',
  },
  {
    id: 'toprak', ad: 'Kasım: toprak nemi düzeltmesi', kisa: 'S’yi 2,4 kat artırınca hata azalıyor, bitmiyor', oncelik: 1,
    gorsel: 'kasim',
    yaptim: [
      'Şubat katsayılarıyla Kasım tepesi 49 ve 44 m³/s çıkıyor. Ölçülen 11,2.',
      'ERA5-Land’e göre üst 1 metredeki boş hacim Şubat’ta 102 mm, Kasım’da 243 mm. Oran <b>2,37</b>.',
      'CN yöntemindeki S’yi (toprağın tutabileceği su) bu oranla büyüttüm.',
      'Tepe 20 ve 21 m³/s’ye indi. Tepe hatasının %69–76’sı gitti ama NSE hâlâ 0,03 ve −0,71.',
    ],
    takildim: 'Ölçümü tutturmak için S’nin 2,4 değil, 3–4 kat büyümesi gerekiyor. Kalan farkı açıklayamıyorum.',
    soru: 'S’yi toprak neminin oranıyla böyle ölçeklemek uygun mu?',
    onerim: 'Sonucu “toprak nemi farkın çoğunu açıklıyor, tamamını değil” diye yazdım. Dayanağım Brocca vd. (2009): toprak ıslandıkça S doğrusal azalıyor.',
  },
  {
    id: 'derinlik', ad: 'Hangi toprak derinliği?', kisa: 'Oran, seçtiğim derinliğe göre değişiyor',
    gorsel: 'derinlik',
    yaptim: [
      'Boş hacim oranını üç derinlik için hesapladım: 28 cm’de 1,75, 1 metrede 2,37, 289 cm’de 1,39.',
      '1 metreyi seçtim, çünkü kök bölgesine yakın.',
      'Şubat’ta bu katmandaki boş hacim (102 mm) kalibre edilen S ile aynı büyüklükte.',
      'Olaydan önceki 5 günlük yağış iki olayda da azdı, farkı açıklamıyor.',
    ],
    takildim: 'Üç oranın en büyüğü 1 metrede çıkıyor. Sonuca göre seçmişim gibi görünmesinden çekiniyorum.',
    soru: '1 metre seçimini bu iki gerekçeyle savunabilir miyim, yoksa üç derinliğin sonucunu da mı vermeliyim?',
    onerim: 'Raporda üç oranı da yazdım, modeli yalnız 1 metre için koşturdum.',
  },
  {
    id: 'ikitepe', ad: 'Modelde iki tepe, ölçümde tek', kisa: 'Kasım yağışının ikinci kısmı ölçümde görünmüyor', oncelik: 1,
    gorsel: 'ikitepe',
    yaptim: [
      'Kasım yağışı iki parça hâlinde düştü. Model her parçaya bir tepe veriyor.',
      'Ölçülen saatlik debide tek tepe var. İkinci parça (yaklaşık 22 mm) neredeyse hiç görünmüyor.',
      'DSİ’nin günlük debisi 30 Kasım’da daha yüksek: 2,7’ye karşı 1,3 m³/s. Farkın bir kısmı ölçüm serisinden gelebilir.',
    ],
    kaynak: [
      { ozet: 'Dikici aynı olayı MIKE 11 NAM ile tek tepeli buldu ve doğrulandığını yazdı', alinti: '“…bulunan hidrograf büyük oranda örtüştü ve doğrulama sağlanmış oldu.”', gor: ['d416'], alt: 'Dikici (2016), Şekil 4.16, s. 111. NAM, toprak nemini zaman içinde izleyen bir model.' },
    ],
    takildim: 'CN yöntemi yağışı baştan topluyor ve arada toprağı kurutmuyor. İkinci tepenin bundan mı, yoksa ölçümden mi geldiğini ayıramadım.',
    soru: 'Kasım için toprak nemini izleyen bir kayıp yöntemi (Deficit and Constant ya da SMA) denemeli miyim, yoksa bunu sınırlılık olarak mı bırakayım?',
    onerim: 'Bu teslim için sınırlılık olarak bıraktım. Önerirseniz sunuma kadar deneyebilirim.',
  },
  {
    id: 'era5', ad: 'ERA5 yağışı ile sonuç', kisa: 'Yağış yarıya iniyor, tepe debi 40’tan 8’e', oncelik: 1,
    gorsel: 'era5',
    yaptim: [
      'Ana koşularda ölçülen yağışı, karşılaştırma koşularında ERA5 yağışını kullandım.',
      'Şubat’ta ERA5 32 mm veriyor, ölçülen 60 mm.',
      'Tepe debi Deney 1’de 40’tan 8’e, Deney 2’de 38’den 11 m³/s’ye düşüyor.',
      'Kasım’da toplamlar yakın (71 ve 75 mm), ama ERA5 yağışı daha uzun süreye yayıyor.',
    ],
    soru: 'Ana koşularda ölçülen yağışı, karşılaştırmada ERA5’i kullanmam ödevin istediği düzene uyuyor mu?',
    onerim: 'Kalibrasyonu ölçülen yağışla yaptım, ERA5’i ayrı bir deney olarak raporladım.',
  },
  {
    id: 'son', ad: 'Bütün sorular ve genel görüş', kisa: 'Soruların listesi, cevaplar ve son notlar',
    gorsel: 'liste',
    yaptim: [
      'Listeden istediğiniz soruya dönebilirsiniz.',
      'Kod, şekil ve rapor metninde yapay zekâ aracından yardım aldım. Bunu raporun sonunda bir cümleyle belirttim.',
    ],
    soru: 'Teslimden önce mutlaka düzeltmemi istediğiniz bir yer var mı? Yapay zekâ notunu başka türlü yazmamı ister misiniz?',
  },
];
