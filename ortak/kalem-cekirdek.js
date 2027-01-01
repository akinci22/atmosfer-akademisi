/* Atmosfer Akademisi · kalem çekirdeği (window.AbKalemX)
   Üç kalem motorunun (kalem.js, Akademi uygulaması, beyaz sayfa) ORTAK ayar, karar ve hareket katmanı.
   Her belgede (iframe dahil) bir kez yüklenir. Ayarlar: ab:kalem-x (cihaza özel) + eski anahtarlara köprü.
   Motorlar buradan OKUR; hiçbir motor kendi başına rol / tuş / hareket kararı vermez. */
(function (W) {
  'use strict';
  if (!W || W.AbKalemX) return;
  const D = W.document, AN = 'ab:kalem-x', ESKI = 'ab:kalem-ayar', SURUM = 1;
  const BETIK = (D.currentScript && D.currentScript.src) || '';
  const BV = (/[?&]v=([\w.-]+)/.exec(BETIK) || [])[1] || String(SURUM); // bu betiğin sürüm eki: yanındaki betikler (ayar paneli) aynı ekle yüklenir
  const now = () => (W.performance && W.performance.now ? W.performance.now() : Date.now());
  const LS = (() => { try { return W.localStorage; } catch (_) { return null; } })();
  const oku = k => { try { return LS ? LS.getItem(k) : null; } catch (_) { return null; } };
  const koy = (k, v) => { try { if (!LS) return false; if (v == null) LS.removeItem(k); else LS.setItem(k, v); return true; } catch (_) { return false; } };
  const jp = s => { try { return s ? JSON.parse(s) : null; } catch (_) { return null; } };
  const nesne = o => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
  const esit = (a, b) => (Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]) : a === b);
  const sik = (v, a, b) => (v < a ? a : v > b ? b : v);
  const olay = (ad, detail) => { try { D.dispatchEvent(new W.CustomEvent(ad, { detail })); } catch (_) {} };

  // ───────────────────────── eylemler (tuş / uç / parmak hareketlerine atanır)
  const EYLEM = [
    ['yok', 'Hiçbir şey'], ['geriAl', 'Geri al'], ['yinele', 'Yinele'],
    ['arac:kalem', 'Kalem'], ['arac:fosfor', 'Fosforlu kalem'], ['arac:vurgu', 'Vurgu (yazı)'], ['arac:silgi', 'Silgi'],
    ['arac:not', 'Not'], ['arac:kement', 'Kement (seç, taşı)'], ['arac:lazer', 'Lazer işaretçi'], ['arac:sekil', 'Şekil'],
    ['sonArac', 'Önceki araca dön'], ['aracDongu', 'Sıradaki hızlı araç'], ['renkDongu', 'Sıradaki renk'],
    ['kalinDongu', 'Sıradaki kalınlık'], ['ucDongu', 'Sıradaki kalem ucu'], ['serit', 'Araç şeridini aç / kapat'],
    ['menu', 'Hızlı menü (ucun altında)'], ['beyaz', 'Yeni sayfa aç'], ['kirp', 'Ekranı kırp'],
    ['katmanYeni', 'Yeni katman'], ['katmanSonraki', 'Sıradaki katman'], ['gizle', 'Çizimleri gizle / göster'],
    ['temizle', 'Bu görünümü temizle'], ['notlarim', 'Notlarım'], ['senaryoDongu', 'Sıradaki senaryo'],
    ['temizEkran', 'Temiz ekran'], ['tamEkran', 'Tam ekran'], ['geri', 'Önceki sayfa'], ['ileri', 'Sonraki sayfa'],
    ['ust', 'Sayfa başı'], ['ara', 'Arama'], ['ayar', 'Kalem ayarları'], ['kapat', 'Kalemi kapat'],
  ];

  // ───────────────────────── kalem uçları: b basınç etkisi · h hız etkisi · e eğim etkisi · en / cok oran · s opaklık
  const UC = {
    tukenmez: { ad: 'Tükenmez', b: 0.25, h: 0, e: 0, en: 0.8, cok: 1.25, s: 1 },
    dolma: { ad: 'Dolma kalem', b: 0.9, h: -0.35, e: 0, en: 0.35, cok: 1.9, s: 1, sivri: 1 },
    kursun: { ad: 'Kurşun kalem', b: 0.5, h: 0, e: 0.8, en: 0.6, cok: 2.4, s: 0.85 },
    kaligrafi: { ad: 'Kaligrafi', b: 0.3, h: 0, e: 0, en: 0.25, cok: 1.6, s: 1, aci: true },
    keceli: { ad: 'Keçeli', b: 0.15, h: 0, e: 0, en: 0.9, cok: 1.15, s: 1 },
    firca: { ad: 'Fırça', b: 1, h: -0.5, e: 0.3, en: 0.2, cok: 2.6, s: 0.95, sivri: 1 },
  };

  // ───────────────────────── ayar şeması: [anahtar, grup, tip, varsayılan, ad, açıklama, ek]
  // tip: ac (aç / kapa) · sec · eylem · sayi · liste · renk.  ek.eski / ek.esle: ab:kalem-ayar köprüsü · ek.bayrak: ab:<ad> ('0' = kapalı)
  const TUT = [['silgi', 'Silgi'], ['fosfor', 'Fosforlu kalem'], ['vurgu', 'Yazı vurgusu'], ['kement', 'Kement'], ['lazer', 'Lazer'], ['kalem2', 'İkinci kalem (ikinci renk)'], ['gez', 'Sayfayı gezdir'], ['yok', 'Hiçbir şey (olağan araç)']];
  const ARACLAR = [['kalem', 'Kalem'], ['fosfor', 'Fosforlu kalem'], ['vurgu', 'Vurgu'], ['not', 'Not'], ['silgi', 'Silgi'], ['kement', 'Kement'], ['lazer', 'Lazer'], ['sekil', 'Şekil']];
  const ms = (en, cok, adim) => ({ en, cok, adim, birim: 'ms' }), px = (en, cok, adim) => ({ en, cok, adim, birim: 'px' }), yz = (en, cok, adim) => ({ en, cok, adim, birim: '%' });
  const GRUP = [
    ['senaryo', 'Senaryo', 'Kalemi yaptığın işe göre tek dokunuşla değiştir'],
    ['rol', 'Kalem ne yapar', 'Sitede gezerken kalemin görevi'],
    ['tus', 'Kalem tuşu', 'Tuş + hareket = eylem'],
    ['uc', 'Kalem ucu hareketleri', ''],
    ['parmak', 'Parmak hareketleri', ''],
    ['cizgi', 'Çizgi: uç, basınç, eğim, hız', ''],
    ['denge', 'Dengeleme ve gecikme', ''],
    ['arac', 'Silgi, şekil, kement, lazer', ''],
    ['imlec', 'Havada imleç', ''],
    ['serit', 'Araç şeridi', ''],
    ['el', 'El ve tek el kullanımı', 'Telefonda başparmağa, tablette avuca göre yerleşim'],
    ['avuc', 'Avuç içi', ''],
    ['vurgu', 'Vurgu ve not', ''],
    ['katman', 'Katmanlar ve gezinme', ''],
    ['beyaz', 'Yeni sayfa', ''],
    ['samsung', 'Samsung S Pen', ''],
  ];
  const SEMA = [
    ['rol', 'rol', 'sec', 'akilli', 'Kalemin görevi', 'Sitede gezerken kalem ne yapsın', { s: [['akilli', 'Akıllı: içerikte çizer, düğmeye dokunur'], ['ciz', 'Yalnız çizim: kalem hiçbir şeye tıklamaz'], ['cizvurgu', 'Yalnız vurgu + çizim: kalem tıklamaz, araç kolay değişir'], ['fare', 'Parmak gibi: kendiliğinden çizmez']] }],
    ['rol.arayuz', 'rol', 'ac', true, 'Kalem kendi araç şeridine dokunabilsin', '«Yalnız çizim» açıkken renk ve araç değiştirmek için'],
    ['rol.yazi', 'rol', 'ac', false, 'Kalem yazı alanlarına dokunabilsin', 'Arama kutusu, not kutusu'],
    ['rol.metin', 'rol', 'sec', 'akilli', 'Kalem yazının üstündeyken', '«Vurgu + çizim» görevinde', { s: [['akilli', 'Yatay çekersen vurgu, yoksa çizim'], ['vurgu', 'Hep vurgu'], ['ciz', 'Hep çizim']] }],
    ['rol.gosterge', 'rol', 'ac', true, 'Görevi küçük bir işaretle göster', ''],
    ['oto', 'rol', 'ac', true, 'Kalem değince doğrudan yaz', 'Kapalıysa önce araç şeridini açarsın', { eski: 'oto' }],
    ['arac.ilk', 'rol', 'sec', 'son', 'Kalem açılınca hangi araç', '', { destek: 'arac:', eski: 'varsayilan', esle: { son: 'son', kalem: 'kalem', fosfor: 'fosfor', vurgu: 'vurgu', silgi: 'silgi' }, s: [['son', 'Son kullanılan'], ['kalem', 'Kalem'], ['fosfor', 'Fosforlu kalem'], ['vurgu', 'Vurgu'], ['silgi', 'Silgi'], ['lazer', 'Lazer']] }],

    ['tus.basili', 'tus', 'sec', 'silgi', 'Tuş basılıyken çizersen', 'Tuşu bırakınca önceki araca döner', { s: TUT, destek: 'tut:', eski: 'tus', esle: { silgi: 'silgi', fosfor: 'fosfor', vurgu: 'sec', yok: 'yok' }, esleEk: { gerial: 'yok' } }],
    ['tus.dokun', 'tus', 'eylem', 'yok', 'Tuş basılı + tek dokunuş', '', { eski: 'tus', esle: {}, esleEk: { gerial: 'geriAl' } }],
    ['tus.cift', 'tus', 'eylem', 'yok', 'Tuş basılı + çift dokunuş', 'Bazı cihazlar bunu kendi kısayoluna ayırır; S Pen bölümüne bak'],
    ['tus.tut', 'tus', 'eylem', 'yok', 'Tuş basılı + basılı tut', ''],
    ['tus.hava', 'tus', 'eylem', 'arac:silgi', 'Havada tuşa tek bas', 'Kalem ekrana değmeden. Araç seçiliyse bir daha basınca önceki araca döner'],
    ['tus.havaCift', 'tus', 'eylem', 'yok', 'Havada tuşa çift bas', ''],
    ['tus.yazKilit', 'tus', 'sayi', 500, 'Yazarken araç değişmesin', 'Kalem ekrandan kalktıktan sonra bu süre içinde havada tuşa basış ve uçla çift dokunuş yok sayılır: yazarken tuşa değince araç değişmez', ms(0, 1500, 50)],
    ['tus.silgiUcu', 'tus', 'sec', 'silgi', 'Silgi ucu (kalemin arkası)', 'Destekleyen kalemlerde', { s: TUT, destek: 'tut:' }],
    ['tus.kod', 'tus', 'sec', 'oto', 'Tuş sinyali', '«Tuşu öğret» bunu kendisi ayarlar', { s: [['oto', 'Otomatik'], ['2', 'Yan tuş'], ['32', 'Silgi sinyali']] }],

    ['uc.cift', 'uc', 'eylem', 'yok', 'Kalem ucuyla çift dokunuş', 'Açarsan art arda iki nokta koyamazsın'],
    ['uc.tut', 'uc', 'sec', 'vurgu', 'Kalem ucunu basılı tut', '', { s: [['vurgu', 'Altındaki yazıyı vurgula'], ['menu', 'Hızlı menü'], ['kement', 'Kement'], ['yok', 'Hiçbir şey']] }],
    ['uc.tutMs', 'uc', 'sayi', 450, 'Basılı tutma süresi', '', ms(250, 1200, 50)],
    ['uc.dokunMs', 'uc', 'sayi', 300, 'Dokunuş sayılan en uzun süre', '', ms(150, 600, 25)],
    ['uc.ciftMs', 'uc', 'sayi', 350, 'Çift dokunuş aralığı', '', ms(200, 700, 25)],
    ['uc.esik', 'uc', 'sayi', 10, 'Dokunuşta el titremesi payı', '', px(4, 30, 1)],
    ['uc.cizBekle', 'uc', 'ac', false, 'Çizip bekleyince şekle çevir', 'Düz çizgi, daire, dikdörtgen, üçgen, ok'],
    ['uc.karala', 'uc', 'ac', false, 'Karalayarak sil', 'Bir çizimin üstünü hızlıca karala'],

    ['parmak.ciz', 'parmak', 'ac', false, 'Kalem görülen cihazda parmak da çizsin', '', { eski: 'parmak' }],
    ['parmak.ikinciSilgi', 'parmak', 'ac', true, 'İkinci parmak basılıyken kalem siler', '', { eski: 'ikinciParmak' }],
    ['parmak.iki', 'parmak', 'eylem', 'yok', 'İki parmakla dokunuş', 'Kalem açıkken'],
    ['parmak.ikiCift', 'parmak', 'eylem', 'geriAl', 'İki parmakla çift dokunuş', '', { eski: 'ciftDokun', esle: { geriAl: 'gerial', yok: 'yok' } }],
    ['parmak.uc', 'parmak', 'eylem', 'yinele', 'Üç parmakla dokunuş', ''],
    ['parmak.herZaman', 'parmak', 'ac', false, 'Parmak hareketleri kalem kapalıyken de çalışsın', ''],
    ['kement.parmak', 'parmak', 'ac', false, 'Parmakla da kement', 'Kapalıyken kement yalnız kalemle (ve fareyle) seçer; parmak sayfayı gezdirir'],

    ['uc.tip', 'cizgi', 'sec', 'tukenmez', 'Kalem ucu', '', { s: Object.keys(UC).map(k => [k, UC[k].ad]) }],
    ['uc.aci', 'cizgi', 'sayi', 45, 'Kaligrafi ucu açısı', '', { en: 0, cok: 170, adim: 5, birim: '°' }],
    ['cizgi.kalinlik', 'cizgi', 'sec', 'orta', 'Çizgi kalınlığı', '', { eski: 'kalinlik', esle: { ince: 'ince', orta: 'orta', kalin: 'kalin' }, s: [['ince', 'İnce'], ['orta', 'Orta'], ['kalin', 'Kalın'], ['ozel', 'Özel']] }],
    ['cizgi.px', 'cizgi', 'sayi', 3, 'Özel kalınlık', '', px(0.5, 14, 0.5)],
    ['cizgi.fosforPx', 'cizgi', 'sayi', 16, 'Fosforlu kalem kalınlığı', '', px(6, 40, 1)],
    ['cizgi.fosforDuz', 'cizgi', 'ac', false, 'Fosforlu kalem düz çizsin', 'Satırı izler'],
    ['cizgi.renkler', 'cizgi', 'renk', ['#111111', '#1d4ed8', '#dc2626'], 'Kalem renkleri', 'En çok 8'],
    ['cizgi.degisken', 'cizgi', 'ac', true, 'Çizgi içinde değişen kalınlık', 'Kapalıysa her çizgi tek kalınlıkta'],
    ['basinc.acik', 'cizgi', 'ac', true, 'Basınca duyarlı kalınlık', '', { eski: 'basinc' }],
    ['basinc.egri', 'cizgi', 'sec', 'dogrusal', 'Basınç eğrisi', '', { s: [['yumusak', 'Yumuşak: hafif bastırınca kalınlaşır'], ['dogrusal', 'Doğrusal'], ['sert', 'Sert: çok bastırınca kalınlaşır'], ['ozel', 'Özel']] }],
    ['basinc.gama', 'cizgi', 'sayi', 100, 'Özel eğri', '', yz(30, 300, 5)],
    ['basinc.taban', 'cizgi', 'sayi', 0, 'En hafif basınç', 'Altı «hiç bastırmıyor» sayılır', yz(0, 60, 1)],
    ['basinc.tavan', 'cizgi', 'sayi', 100, 'En güçlü basınç', 'Üstü «tam bastırıyor» sayılır', yz(40, 100, 1)],
    ['basinc.guc', 'cizgi', 'sayi', 100, 'Basınç etkisi', '', yz(0, 200, 5)],
    ['egim.acik', 'cizgi', 'ac', true, 'Eğime duyarlı uç', 'Kurşun kalem ve fırçada; kalem destekliyorsa'],
    ['egim.guc', 'cizgi', 'sayi', 100, 'Eğim etkisi', '', yz(0, 200, 5)],
    ['hiz.acik', 'cizgi', 'ac', true, 'Hıza duyarlı kalınlık', 'Dolma kalem ve fırçada'],
    ['hiz.guc', 'cizgi', 'sayi', 100, 'Hız etkisi', '', yz(0, 200, 5)],

    ['denge.kip', 'denge', 'sec', 'yok', 'Çizgi dengeleme', '', { s: [['yok', 'Kapalı (ham)'], ['ortalama', 'Yumuşat'], ['euro', 'Akıllı: yavaşken titremeyi alır'], ['ip', 'İp: ucu ipin ucunda çek']] }],
    ['denge.guc', 'denge', 'sayi', 30, 'Dengeleme gücü', '', yz(0, 100, 5)],
    ['denge.ongoru', 'denge', 'ac', true, 'Uç tahmini', 'Çizgi kalemin ucuna daha yakın görünür'],
    ['denge.ham', 'denge', 'ac', true, 'Ham kalem verisi', 'Daha sık nokta, daha pürüzsüz çizgi'],
    ['denge.sade', 'denge', 'sayi', 0, 'Çizgiyi sadeleştir', 'Daha az nokta, daha az yer', yz(0, 100, 5)],

    ['silgi.kip', 'arac', 'sec', 'cizgi', 'Silgi', '', { s: [['cizgi', 'Çizgiyi bütün siler'], ['parca', 'Dokunduğu yeri siler'], ['akilli', 'Yavaşken parça, hızlıyken bütün']] }],
    ['silgi.boy', 'arac', 'sayi', 16, 'Silgi boyu', '', px(6, 60, 2)],
    ['silgi.otoDon', 'arac', 'ac', false, 'Sildikten sonra kaleme dön', ''],
    ['silgi.yalnizKat', 'arac', 'ac', true, 'Silgi yalnız yazılan katmanda', ''],
    ['sekil.ms', 'arac', 'sayi', 600, 'Şekle çevirmek için bekleme', '', ms(300, 1500, 50)],
    ['sekil.izgara', 'arac', 'ac', false, 'Şekilleri ızgaraya oturt', 'Yeni sayfada'],
    ['kement.kip', 'arac', 'sec', 'serbest', 'Kement', '', { s: [['serbest', 'Serbest çevir'], ['kutu', 'Dikdörtgen']] }],
    ['kement.dokunSec', 'arac', 'ac', true, 'Kementle dokununca tek çizimi seç', ''],
    ['lazer.kip', 'arac', 'sec', 'iz', 'Lazer', '', { s: [['iz', 'İz bırakır, söner'], ['nokta', 'Yalnız nokta']] }],
    ['lazer.ms', 'arac', 'sayi', 1500, 'Lazer izinin sönme süresi', '', ms(300, 6000, 100)],
    ['lazer.renk', 'arac', 'sec', 'kirmizi', 'Lazer rengi', '', { s: [['kirmizi', 'Kırmızı'], ['yesil', 'Yeşil'], ['mavi', 'Mavi']] }],
    ['hizli.liste', 'arac', 'liste', ['kalem', 'vurgu'], 'Hızlı araçlar', '«Sıradaki hızlı araç» bunlar arasında döner', { s: ARACLAR, destek: 'arac:' }],

    ['imlec.goster', 'imlec', 'ac', true, 'Kalem havadayken ucu göster', 'Değmeden önce nereye yazacağını görürsün'],
    ['imlec.bicim', 'imlec', 'sec', 'nokta', 'İmleç', '', { s: [['nokta', 'Nokta (çizgi kalınlığında)'], ['halka', 'Halka'], ['arti', 'Artı']] }],
    ['imlec.tusOnizle', 'imlec', 'ac', true, 'Tuş basılıyken silgi alanını göster', ''],

    ['serit.yer', 'serit', 'sec', 'alt', 'Araç şeridinin yeri', '', { eski: 'yer', esle: { alt: 'alt', sabit: 'sabit', serbest: 'serbest' }, s: [['alt', 'Altta ortada'], ['sabit', 'Altta sabit: araçlar hep görünür'], ['serbest', 'Serbest: taşıdığın yerde kalır'], ['yan', 'Yanda dikey (el tarafına göre)'], ['ust', 'Üstte']] }],
    ['serit.renk', 'serit', 'ac', true, 'Renkler şeritte görünsün', '', { eski: 'renkSerit' }],
    ['serit.mini', 'serit', 'ac', true, 'Kullanılmayınca şerit küçülsün', '', { eski: 'mini' }],
    ['serit.miniOlcek', 'serit', 'sec', 'kucuk', 'Küçükken boyutu', '', { eski: 'miniOlcek', esle: { cok: 'cok', kucuk: 'kucuk', orta: 'orta' }, s: [['cok', 'Çok küçük'], ['kucuk', 'Küçük'], ['orta', 'Orta']] }],
    ['serit.saydam', 'serit', 'sayi', 100, 'Şerit opaklığı', '', yz(40, 100, 5)],
    ['serit.gizle', 'serit', 'ac', false, 'Çizerken şeridi gizle', ''],

    ['el.taraf', 'el', 'sec', 'sag', 'Hangi elle kullanıyorsun', '', { s: [['sag', 'Sağ el'], ['sol', 'Sol el']] }],
    ['el.arayuz', 'el', 'sec', 'oto', 'Düğmeler hangi yanda', '', { s: [['oto', 'Otomatik: telefonda başparmak yanında, kalemde avucun karşısında'], ['ayni', 'Elimin olduğu yanda'], ['karsi', 'Karşı yanda']] }],
    ['el.tekEl', 'el', 'ac', false, 'Tek el modu', 'Düğmeler başparmağın yetiştiği alt bölgeye iner'],
    ['el.erisim', 'el', 'sayi', 55, 'Başparmak erişimi', 'Ekran yüksekliğinin alttan yüzde kaçı', yz(35, 80, 5)],
    ['el.dugme', 'el', 'sec', 'orta', 'Düğme boyu', '', { s: [['kucuk', 'Küçük'], ['orta', 'Orta'], ['buyuk', 'Büyük'], ['cok', 'Çok büyük']] }],
    ['el.aralik', 'el', 'sayi', 6, 'Düğme aralığı', '', px(2, 20, 1)],
    ['el.kenar', 'el', 'sayi', 12, 'Kenar boşluğu', 'Kavisli ekranda yanlış dokunuşu azaltır', px(0, 56, 2)],
    ['el.alt', 'el', 'sayi', 12, 'Alt boşluk', 'Gezinme çubuğunun üstünde kalır', px(0, 96, 4)],
    ['el.yuzen', 'el', 'sec', 'oto', 'Yüzen düğmelerin yeri', 'Arama balonu, kalem düğmesi', { s: [['oto', 'Otomatik'], ['alt', 'Altta, el yanında'], ['orta', 'Ortada, el yanında'], ['ust', 'Üstte, el yanında']] }],
    ['el.cekil', 'el', 'sec', 'oto', 'Gezinirken yüzen düğmeler', 'Aşağı inerken metni örtmesin diye kenara çekilir; yukarı çıkınca ya da kenardaki uca dokununca geri gelir', { s: [['oto', 'Telefonda kenara çekilsin'], ['hep', 'Her ekranda kenara çekilsin'], ['yok', 'Hep yerinde kalsın']] }],
    ['el.tutamak', 'el', 'ac', false, 'Kenar tutamağı', 'Kenardan içeri çekince araçlar başparmağın altına gelir'],
    ['el.menuAlt', 'el', 'ac', false, 'Menüler ve pencereler alttan açılsın', 'Tek elle üste uzanmadan'],
    ['el.geriDugme', 'el', 'ac', false, 'Alt köşede «geri» ve «yukarı» düğmeleri', ''],
    ['el.titresim', 'el', 'ac', true, 'Hareketlerde kısa titreşim', ''],

    ['avuc.red', 'avuc', 'ac', true, 'Avuç içini yok say', 'Kalem yakınken geniş dokunuşlar çizmez, gezdirmez'],
    ['avuc.boy', 'avuc', 'sayi', 48, 'Avuç sayılan dokunuş genişliği', '', px(24, 90, 2)],
    ['avuc.ms', 'avuc', 'sayi', 350, 'Kalem kalkınca parmağı yok sayma süresi', '', ms(0, 1500, 50)],
    ['avuc.gez', 'avuc', 'ac', true, 'Çizerken parmakla gezinmeye izin ver', ''],

    ['vurgu.sol', 'vurgu', 'ac', true, 'Sol tıka basılı tut: vurgula', '', { bayrak: 'vurgusol' }],
    ['vurgu.sag', 'vurgu', 'ac', true, 'Sağ tıka basılı tut: vurgula', '', { bayrak: 'vurgusag' }],
    ['vurgu.orta', 'vurgu', 'ac', true, 'Tekerlek tıkı: not bırak', '', { bayrak: 'nottik' }],
    ['vurgu.serit', 'vurgu', 'ac', true, 'Dokunarak seçince şerit: Vurgula · Not · Ara · Çevir', '', { bayrak: 'secimserit' }],
    ['vurgu.kalemRenk', 'vurgu', 'sec', 'son', 'Kalemle vurgu rengi', '', { s: [['son', 'Son kullanılan'], ['sari', 'Sarı'], ['yesil', 'Yeşil'], ['mavi', 'Mavi'], ['pembe', 'Pembe']] }],
    ['vurgu.kalemSec', 'vurgu', 'sec', 'hemen', 'Kalemle yazı seçince', 'S Pen tuşuna basılı tutup yazının üstünden geçince tarayıcı yazıyı seçer', { s: [['hemen', 'Hemen vurgula'], ['serit', 'Şerit çıksın: Vurgula · Not · Ara'], ['yok', 'Hiçbir şey yapma']] }],
    ['vurgu.sozcuk', 'vurgu', 'ac', true, 'Vurgu sözcük sınırına otursun', ''],
    ['vurgu.silgi', 'vurgu', 'ac', true, 'Silgiyle vurguya dokununca kaldır', ''],

    ['katman.panel', 'katman', 'ac', true, 'Katman paneli', 'Ad ver, sırala, kilitle, birleştir'],
    ['katman.senaryo', 'katman', 'ac', false, 'Her senaryo kendi katmanına yazsın', ''],
    ['katman.gezgin', 'katman', 'ac', true, 'Sayfa gezgini', 'Çizim ve not olan yerler arasında atla'],

    ['beyaz.sablon', 'beyaz', 'sec', 'bos', 'Kâğıt', '', { s: [['bos', 'Boş'], ['cizgili', 'Çizgili'], ['kareli', 'Kareli'], ['noktali', 'Noktalı'], ['cornell', 'Cornell'], ['milimetrik', 'Milimetrik']] }],
    ['beyaz.renk', 'beyaz', 'sec', 'beyaz', 'Kâğıt rengi', '', { s: [['beyaz', 'Beyaz'], ['krem', 'Krem'], ['sari', 'Sarı'], ['koyu', 'Koyu']] }],
    ['beyaz.aralik', 'beyaz', 'sayi', 28, 'Çizgi / kare aralığı', '', px(14, 56, 2)],
    ['beyaz.sonsuz', 'beyaz', 'ac', true, 'Sayfa aşağı doğru uzasın', ''],
    ['beyaz.yakin', 'beyaz', 'ac', true, 'İki parmakla yakınlaştır', ''],
    ['beyaz.buyutec', 'beyaz', 'ac', false, 'Büyüteçli yazma kutusu', 'Küçük ekranda büyük yaz, sayfaya küçük düşsün'],
    ['beyaz.araclar', 'beyaz', 'liste', ['kalem', 'fosfor', 'silgi', 'kement', 'sekil', 'metin', 'sablon', 'sayfalar', 'kirp', 'notlarim'], 'Yeni sayfadaki araçlar', 'Ekle, çıkar, sırala', { s: [['kalem', 'Kalem'], ['fosfor', 'Fosforlu kalem'], ['silgi', 'Silgi'], ['kement', 'Kement'], ['sekil', 'Şekil'], ['cetvel', 'Cetvel'], ['metin', 'Yazı kutusu'], ['yapiskan', 'Yapışkan not'], ['gorsel', 'Görsel ekle'], ['lazer', 'Lazer'], ['sablon', 'Kâğıt'], ['sayfalar', 'Sayfalar'], ['yakin', 'Yakınlaştır'], ['kirp', 'Kırp'], ['disa', 'Dışa aktar'], ['notlarim', 'Notlarıma ekle']] }],
    ['beyaz.otoNot', 'beyaz', 'ac', true, 'Her sayfa Notlarım’da görünsün', ''],
    ['beyaz.ad', 'beyaz', 'ac', true, 'Sayfaya açıldığı yerin adını ver', ''],

    ['samsung.profil', 'samsung', 'sec', 'oto', 'S Pen profili', '', { s: [['oto', 'Otomatik tanı'], ['spen', 'S Pen (Note / S Ultra / Tab)'], ['kapali', 'Kapalı']] }],
    ['samsung.secimEngel', 'samsung', 'ac', true, 'Tuşla çizerken sistemin yazı seçimini engelle', ''],
    ['samsung.uzunBas', 'samsung', 'ac', true, 'Kalemde sistemin uzun basma menüsünü engelle', ''],
    ['samsung.kenar', 'samsung', 'ac', true, 'Kavisli kenar ve kenar paneli payı', 'Şerit ve düğmeler kenardan uzak durur'],
    ['samsung.gezinme', 'samsung', 'ac', true, 'Alt gezinme hareketi payı', ''],
    ['samsung.dex', 'samsung', 'sec', 'oto', 'DeX / büyük ekran', '', { s: [['oto', 'Otomatik'], ['masa', 'Masaüstü gibi davran'], ['dokun', 'Dokunmatik gibi davran']] }],
    ['samsung.rehber', 'samsung', 'ac', true, 'S Pen ipuçlarını göster', 'Hangi sistem ayarı kapalıyken tuş siteye kalır'],
  ];
  const HARITA = {}; SEMA.forEach(s => { HARITA[s[0]] = s; });

  // ───────────────────────── hazır senaryolar (u: üstüne yazılan ayarlar)
  const SENARYO = {
    serbest: { ad: 'Serbest', ik: '✦', u: {} },
    okuma: { ad: 'Okuma', ik: '📖', u: { rol: 'cizvurgu', 'rol.metin': 'akilli', 'arac.ilk': 'vurgu', 'tus.basili': 'silgi', 'tus.dokun': 'aracDongu', 'hizli.liste': ['vurgu', 'kalem', 'not'] } },
    soru: { ad: 'Soru çözme', ik: '✎', u: { rol: 'ciz', 'arac.ilk': 'kalem', 'tus.basili': 'silgi', 'tus.dokun': 'geriAl', 'tus.cift': 'beyaz' } },
    not: { ad: 'Not alma', ik: '🗒', u: { rol: 'ciz', 'arac.ilk': 'kalem', 'tus.dokun': 'renkDongu', 'tus.tut': 'menu' } },
    sunum: { ad: 'Sunum', ik: '🔦', u: { rol: 'ciz', 'arac.ilk': 'lazer', 'tus.basili': 'kalem2', 'tus.dokun': 'temizle' } },
    gezinti: { ad: 'Gezinti', ik: '☝', u: { rol: 'fare' } },
  };

  // ───────────────────────── depo
  let dp = null, onb = null, onbT = 0;
  function depo() {
    if (dp) return dp;
    const j = jp(oku(AN));
    dp = j && typeof j === 'object' && j.v === SURUM ? j : { v: SURUM };
    dp.k = nesne(dp.k); dp.s = nesne(dp.s);
    if (typeof dp.etkin !== 'string' || (!SENARYO[dp.etkin] && !dp.s[dp.etkin])) dp.etkin = 'serbest';
    return dp;
  }
  function gecerli(t, v) {
    const tip = t[2], ek = t[6] || {};
    if (tip === 'ac') return typeof v === 'boolean' ? v : undefined;
    if (tip === 'sec') return typeof v === 'string' && ek.s.some(o => o[0] === v) ? v : undefined;
    if (tip === 'eylem') return typeof v === 'string' && (EYLEM.some(o => o[0] === v) || /^senaryo:[\w-]{1,40}$/.test(v)) ? v : undefined;
    if (tip === 'sayi') return typeof v === 'number' && isFinite(v) ? sik(v, ek.en, ek.cok) : undefined;
    if (tip === 'liste') return Array.isArray(v) ? v.filter((x, i) => typeof x === 'string' && ek.s.some(o => o[0] === x) && v.indexOf(x) === i) : undefined;
    if (tip === 'renk') { if (!Array.isArray(v)) return undefined; const l = v.filter(x => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x)).slice(0, 8); return l.length ? l : undefined; }
    return undefined;
  }
  function eskiOku(t, es) {
    const ek = t[6] || {};
    if (ek.bayrak) return oku('ab:' + ek.bayrak) !== '0';
    if (!ek.eski) return undefined;
    const h = es[ek.eski]; if (h === undefined) return undefined;
    if (ek.esleEk && Object.prototype.hasOwnProperty.call(ek.esleEk, h)) return ek.esleEk[h];
    if (ek.esle) { for (const y in ek.esle) if (ek.esle[y] === h) return y; return undefined; }
    return typeof h === typeof t[3] ? h : undefined;
  }
  function eskiYaz(t, v) {
    const ek = t[6] || {};
    if (ek.bayrak) { koy('ab:' + ek.bayrak, v ? null : '0'); onb = null; olay('abayar', { k: ek.bayrak, acik: !!v }); return true; }
    if (!ek.eski) return false;
    let h = v; if (ek.esle) { if (!Object.prototype.hasOwnProperty.call(ek.esle, v)) return false; h = ek.esle[v]; }
    const p = {}; p[ek.eski] = h; onb = null;
    if (W.AbKalem && W.AbKalem.ayarYaz) { try { W.AbKalem.ayarYaz(p); return true; } catch (_) {} }
    const es = nesne(jp(oku(ESKI))); es[ek.eski] = h; koy(ESKI, JSON.stringify(es)); olay('abayar', { k: 'kalem-ayar', ayar: es }); return true;
  }
  function senaryoU(id) { const d = depo(), k = d.s[id]; if (k && k.u) return k.u; return SENARYO[id] ? SENARYO[id].u : {}; }
  function senaryoDuz(id) { const d = depo(), y = SENARYO[id]; let k = d.s[id]; if (!k) k = d.s[id] = { ad: y ? y.ad : id, u: Object.assign({}, y ? y.u : {}) }; k.u = nesne(k.u); return k.u; }
  function hepsi() {
    const t = now(); if (onb && t - onbT < 3000) return onb;
    const d = depo(), su = senaryoU(d.etkin), es = nesne(jp(oku(ESKI))), o = {}, kay = {};
    for (const s of SEMA) {
      const k = s[0]; let v, n = 'varsayilan';
      if (su[k] !== undefined) { v = gecerli(s, su[k]); n = 'senaryo'; }
      if (v === undefined && d.k[k] !== undefined) { v = gecerli(s, d.k[k]); n = 'kullanici'; }
      if (v === undefined) { v = eskiOku(s, es); n = 'eski'; }
      if (v === undefined) { v = s[3]; n = 'varsayilan'; }
      o[k] = v; kay[k] = n;
    }
    if (o.rol === 'ciz' || o.rol === 'cizvurgu') o.oto = true; // çizim görevinde kalem her zaman doğrudan yazar
    o._kaynak = kay; onbT = t; return (onb = o);
  }
  const al = k => hepsi()[k];
  function sakla(neden, k, v) { koy(AN, JSON.stringify(dp)); onb = null; uygula(); olay('abkalemx', { k, v, neden }); }
  // sec.senaryo: değer o senaryoya yazılır · sec.acik: varsayılana eşit değer de kullanıcının açık seçimi olarak saklanır (kaynak 'kullanici' kalır;
  // «özel» değeri tam varsayılana getiren arayüzler için). Değer olduğu gibi saklanır: sayı yuvarlanmaz, renk yazımı değiştirilmez.
  function yaz(k, v, sec) {
    const s = HARITA[k]; if (!s) return false;
    const g = gecerli(s, v); if (g === undefined) return false;
    const d = depo(), sid = sec && sec.senaryo;
    if (sid) senaryoDuz(sid)[k] = g;
    else if (senaryoU(d.etkin)[k] !== undefined) senaryoDuz(d.etkin)[k] = g; // etkin senaryo bu ayarı eziyor: değişiklik senaryoya yazılır
    else if (eskiYaz(s, g)) delete d.k[k];
    else if (!(sec && sec.acik) && esit(g, s[3]) && eskiOku(s, nesne(jp(oku(ESKI)))) === undefined) delete d.k[k]; // varsayılana dönüş: yalnız eski ayar başka bir şey dayatmıyorsa silinir
    else d.k[k] = g;
    sakla('yaz', k, g); return true;
  }
  function sifirla(grup) {
    const d = depo();
    for (const s of SEMA) { if (grup && s[1] !== grup) continue; delete d.k[s[0]]; if (s[6] && (s[6].eski || s[6].bayrak)) eskiYaz(s, s[3]); }
    if (!grup) { d.s = {}; d.etkin = 'serbest'; }
    sakla('sifirla', grup || '*');
  }
  function senaryolar() {
    const d = depo(), l = [];
    for (const id in SENARYO) l.push({ id, ad: (d.s[id] && d.s[id].ad) || SENARYO[id].ad, ik: (d.s[id] && d.s[id].ik) || SENARYO[id].ik, yerlesik: true, degisik: !!d.s[id], u: senaryoU(id) });
    for (const id in d.s) if (!SENARYO[id] && d.s[id]) l.push({ id, ad: d.s[id].ad || id, ik: d.s[id].ik || '★', yerlesik: false, degisik: true, u: nesne(d.s[id].u) });
    return l;
  }
  function senaryoSec(id) {
    const d = depo(); if (!SENARYO[id] && !d.s[id]) return false;
    if (d.etkin !== id) { d.etkin = id; sakla('senaryo', 'senaryo', id); const s = senaryolar().find(x => x.id === id); soyle((s ? s.ik + ' ' + s.ad : id) + ' senaryosu'); }
    return true;
  }
  function senaryoYaz(id, o) { // yeni ya da var olan senaryo; o: { ad, ik, u }
    const d = depo(); o = o || {};
    if (!id) id = 's' + Date.now().toString(36);
    if (!/^[\w-]{1,40}$/.test(id)) return '';
    const u = {}, ham = nesne(o.u !== undefined ? o.u : senaryoU(id));
    for (const k in ham) { const s = HARITA[k], g = s && gecerli(s, ham[k]); if (g !== undefined) u[k] = g; }
    const es = d.s[id] || {};
    d.s[id] = { ad: String(o.ad || es.ad || (SENARYO[id] && SENARYO[id].ad) || 'Senaryo').slice(0, 40), ik: String(o.ik || es.ik || (SENARYO[id] && SENARYO[id].ik) || '★').slice(0, 4), u };
    sakla('senaryo-yaz', 'senaryo', id); return id;
  }
  function senaryoKaldir(id) { // hazır senaryo: ilk hâline döner · kullanıcı senaryosu: listeden çıkar
    const d = depo(); if (!d.s[id]) return false;
    delete d.s[id]; if (!SENARYO[id] && d.etkin === id) d.etkin = 'serbest';
    sakla('senaryo-kaldir', 'senaryo', id); return true;
  }
  function disa() { return JSON.stringify({ tur: 'ab-kalem-x', v: SURUM, x: depo(), eski: nesne(jp(oku(ESKI))) }); }
  function ice(metin) {
    const j = jp(metin); if (!j || j.tur !== 'ab-kalem-x' || !j.x || j.x.v !== SURUM) return false;
    dp = { v: SURUM, etkin: j.x.etkin, k: nesne(j.x.k), s: nesne(j.x.s) }; depo();
    if (j.eski && typeof j.eski === 'object') { koy(ESKI, JSON.stringify(j.eski)); olay('abayar', { k: 'kalem-ayar', ayar: j.eski }); }
    sakla('ice', '*'); return true;
  }

  // ───────────────────────── cihaz
  let penGoruldu = false;
  function cihaz() {
    const n = W.navigator || {}, ua = n.userAgent || '', mdl = oku('ab:kalem-cihaz') || '';
    const samsung = /SamsungBrowser|SAMSUNG|\bSM-[A-Z]\d/i.test(ua) || /^SM-/i.test(mdl);
    let dar = false; try { dar = !!(W.matchMedia && W.matchMedia('(max-width: 640px), (max-height: 480px) and (max-width: 960px)').matches); } catch (_) {}
    const pr = al('samsung.profil');
    return {
      model: mdl, samsung, spen: pr === 'spen' || (pr === 'oto' && samsung),
      tarayici: /SamsungBrowser/i.test(ua) ? 'samsung' : /Firefox/i.test(ua) ? 'firefox' : /Edg\//.test(ua) ? 'edge' : /Chrome/i.test(ua) ? 'chrome' : /Safari/i.test(ua) ? 'safari' : '',
      kalem: penGoruldu || oku('ab:kalem-gordu') === '1', dokun: (n.maxTouchPoints || 0) > 0, dar,
    };
  }
  function modelSor() { // Chrome kısaltılmış kimlikte modeli gizler; yüksek ayrıntılı ipucundan bir kez öğrenilir
    try {
      const u = W.navigator && W.navigator.userAgentData;
      if (!u || !u.getHighEntropyValues || oku('ab:kalem-cihaz') != null) return;
      u.getHighEntropyValues(['model']).then(o => { koy('ab:kalem-cihaz', String((o && o.model) || '').slice(0, 40)); onb = null; uygula(); }, () => {});
    } catch (_) {}
  }
  function gordu() { if (penGoruldu) return; penGoruldu = true; if (oku('ab:kalem-gordu') !== '1') koy('ab:kalem-gordu', '1'); uygula(); }

  // ───────────────────────── ortak kararlar (üç motor aynı sonucu verir)
  // tur: 0 denetim (düğme, bağ) · 1 çizilebilir içerik · 2 yumuşak hedef · 3 kalemin kendi arayüzü · 4 yazı alanı
  function hedefKarar(tur, A) {
    A = A || hepsi(); const r = A.rol, siki = r === 'ciz' || r === 'cizvurgu';
    if (tur === 3) return siki && !A['rol.arayuz'] ? 'ciz' : 'tik';
    if (r === 'fare') return 'tik';
    if (siki) return tur === 4 && A['rol.yazi'] ? 'tik' : 'ciz';
    return tur === 1 ? 'ciz' : tur === 2 ? 'yumusak' : 'tik';
  }
  const sikiMi = A => { const r = (A || hepsi()).rol; return r === 'ciz' || r === 'cizvurgu'; };
  // «vurgu + çizim» görevinde yazı üstünde hangi araç: 'vurgu' | 'ciz' | '' (henüz belli değil: biraz daha hareket bekle)
  function metinKarar(dx, dy, A) {
    A = A || hepsi(); if (A.rol !== 'cizvurgu') return 'ciz';
    const m = A['rol.metin']; if (m !== 'akilli') return m;
    const ax = Math.abs(dx), ay = Math.abs(dy); if (ax + ay < 8) return '';
    return ax > ay * 2.2 ? 'vurgu' : 'ciz';
  }
  function tusMaske() { const k = al('tus.kod'); return k === '2' ? 2 : k === '32' ? 32 : 34; }
  function tusVar(e, bas) { const m = tusMaske(); return ((e.buttons || 0) & m) !== 0 || (!!bas && (((m & 2) !== 0 && e.button === 2) || ((m & 32) !== 0 && e.button === 5))); }
  function silgiUcu(e, bas) { return al('tus.kod') === '2' && ((((e.buttons || 0) & 32) !== 0) || (!!bas && e.button === 5)); }
  function tusArac(e, bas, taban) { // tuş basılıyken geçici araç; yoksa taban
    const A = hepsi(); let a = '';
    if (silgiUcu(e, bas)) a = A['tus.silgiUcu'];
    else if (tusVar(e, bas) || (TN.pen && TN.pen.id === e.pointerId && TN.pen.tus && !TN.pen.hava)) a = A['tus.basili'];
    return a && a !== 'yok' ? a : taban;
  }
  function basinc(p, A) { // ham 0..1 → eğriden geçmiş 0..1; basınç bilgisi yoksa 0.5
    A = A || hepsi(); if (!(p > 0) || p === 0.5) return 0.5;
    const a = A['basinc.taban'] / 100, b = A['basinc.tavan'] / 100, q = sik((p - a) / Math.max(0.05, b - a), 0, 1);
    const g = { yumusak: 0.55, dogrusal: 1, sert: 1.7, ozel: A['basinc.gama'] / 100 }[A['basinc.egri']] || 1;
    return Math.pow(q, g);
  }
  const KALIN = { ince: 1.8, orta: 3, kalin: 5 };
  function tabanKalin(A) { A = A || hepsi(); const k = A['cizgi.kalinlik']; return k === 'ozel' ? A['cizgi.px'] : KALIN[k] || 3; }
  // o: { p ham basınç, v hız px/ms, egim dikeyden derece (0..90), yon çizgi yönü rad, uc? } → çizgi genişliği px
  function genislik(taban, o, A) {
    A = A || hepsi(); o = o || {}; const u = UC[o.uc || A['uc.tip']] || UC.tukenmez;
    let oran = 1;
    if (A['basinc.acik']) { const q = basinc(o.p, A); oran = 1 + (u.en + (u.cok - u.en) * q - 1) * (A['basinc.guc'] / 100); }
    if (A['hiz.acik'] && u.h && o.v > 0) oran *= 1 + u.h * (A['hiz.guc'] / 100) * sik(o.v / 2.5, 0, 1);
    if (A['egim.acik'] && u.e && o.egim > 0) oran *= 1 + u.e * (A['egim.guc'] / 100) * sik(o.egim / 60, 0, 1);
    if (u.aci && typeof o.yon === 'number') oran *= 0.3 + 0.7 * Math.abs(Math.sin(o.yon - (A['uc.aci'] * Math.PI) / 180));
    return Math.max(0.4, taban * Math.max(0.12, oran));
  }
  function egimDerece(e) { // PointerEvent → dikeyden eğim (derece); bilgi yoksa 0
    if (typeof e.altitudeAngle === 'number' && e.altitudeAngle > 0) return sik(90 - (e.altitudeAngle * 180) / Math.PI, 0, 90);
    const x = e.tiltX || 0, y = e.tiltY || 0; return x || y ? sik(Math.hypot(x, y), 0, 90) : 0;
  }
  function euro(minKes, beta) { // 1€ süzgeci (tek eksen)
    let xp, dxp = 0, tp;
    const alfa = (kes, dt) => 1 / (1 + 1 / (2 * Math.PI * kes) / dt);
    return (x, t) => {
      if (xp === undefined) { xp = x; tp = t; return x; }
      const dt = Math.max(0.001, (t - tp) / 1000); tp = t;
      dxp += alfa(1, dt) * ((x - xp) / dt - dxp);
      xp += alfa(minKes + beta * Math.abs(dxp), dt) * (x - xp); return xp;
    };
  }
  // dengeleyici: ekle(x, y, t) → [x, y] ya da null (nokta üretme) · bitir() → son gerçek nokta (çizgi uca yetişsin) ya da null
  function dengeleyici(A) {
    A = A || hepsi(); const kip = A['denge.kip'], g = A['denge.guc'] / 100;
    let ilk = true, hx = 0, hy = 0, sx = 0, sy = 0;
    if (kip === 'yok' || g <= 0) return { ekle: (x, y) => [x, y], bitir: () => null };
    if (kip === 'ip') {
      const r = 2 + g * 26;
      return { ekle(x, y) { hx = x; hy = y; if (ilk) { ilk = false; sx = x; sy = y; return [x, y]; } const dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy); if (d <= r) return null; const f = (d - r) / d; sx += dx * f; sy += dy * f; return [sx, sy]; }, bitir: () => (ilk ? null : [hx, hy]) };
    }
    if (kip === 'euro') {
      const fx = euro(3.6 - g * 3.2, 0.012 + (1 - g) * 0.03), fy = euro(3.6 - g * 3.2, 0.012 + (1 - g) * 0.03);
      return { ekle(x, y, t) { ilk = false; hx = x; hy = y; t = t == null ? now() : t; return [fx(x, t), fy(y, t)]; }, bitir: () => (ilk ? null : [hx, hy]) };
    }
    const a = 1 - g * 0.85;
    return { ekle(x, y) { hx = x; hy = y; if (ilk) { ilk = false; sx = x; sy = y; return [x, y]; } sx += (x - sx) * a; sy += (y - sy) * a; return [sx, sy]; }, bitir: () => (ilk ? null : [hx, hy]) };
  }
  // avuç / istenmeyen dokunuş: motorlar parmak dokunuşunu işlemeden önce sorar
  function avuc(e) {
    const A = hepsi(); if (!A['avuc.red'] || e.pointerType !== 'touch') return false;
    if (Math.max(e.width || 0, e.height || 0) > A['avuc.boy']) return true;
    return penSon.asagi || (penSon.t > 0 && now() - penSon.t < A['avuc.ms']);
  }

  // ───────────────────────── motorlar ve eylemler
  // motor: { ad, etkin: () => bool, eylem: (id, bag) => bool, ana?: bool, arac?: () => o anki araç, icinde?: (x, y) => bool }
  // icinde: yüzeye bağlı motor (beyaz sayfa penceresi): yalnız hareket kendi yüzeyine düştüyse, öbür motorlardan ÖNCE sorulur
  // Özel eylemler: _iptal (süren çizgiyi izsiz bitir), _noktaSil (son noktayı geri al)
  const MOTOR = [];
  let sonMotor = null; // son eylemi üstlenen motor (bildirim metni için)
  function motorEkle(m) { if (!m || typeof m.eylem !== 'function') return () => {}; MOTOR.unshift(m); olay('abkalemx', { k: '*', neden: 'motor' }); return () => { const i = MOTOR.indexOf(m); if (i >= 0) MOTOR.splice(i, 1); }; }
  // hangi ayar / eylem BU belgede gerçekten uygulanıyor: motorlar ve modüller bildirir; panel yalnız bunları etkin gösterir
  // ayar → onu uygulayanlar (çekirdek, motor adları): bir motor çekilince (uygulama bayrağı) yalnız kendi bildirdikleri düşer
  const BAGLI = new Map();
  ['uc.dokunMs', 'uc.ciftMs', 'uc.esik', 'uc.tutMs', 'tus.kod', 'tus.dokun', 'tus.cift', 'tus.tut', 'tus.hava', 'tus.havaCift', 'tus.yazKilit', 'uc.cift', 'parmak.iki', 'parmak.ikiCift', 'parmak.uc', 'parmak.herZaman', 'el.titresim', 'samsung.profil', 'rol.arayuz', 'rol.yazi'].forEach(k => BAGLI.set(k, new Set(['cekirdek'])));
  const OZ_EYLEM = ['yok', 'senaryoDongu', 'geri', 'ileri', 'ust', 'tamEkran', 'ayar'];
  function bagla(l, kim) { kim = kim || 'genel'; let d = false; (l || []).forEach(k => { if (!HARITA[k]) return; let s = BAGLI.get(k); if (!s) { BAGLI.set(k, (s = new Set())); d = true; } s.add(kim); }); if (d) olay('abkalemx', { k: '*', neden: 'bagla' }); }
  function bagCoz(l, kim) { kim = kim || 'genel'; let d = false; (l || []).forEach(k => { const s = BAGLI.get(k); if (s && s.delete(kim) && !s.size) { BAGLI.delete(k); d = true; } }); if (d) olay('abkalemx', { k: '*', neden: 'bagla' }); }
  const bagliMi = k => BAGLI.has(k);
  function destekli(id) { // eylem (ör. 'geriAl', 'arac:kement') ya da tuşla tutulan araç ('tut:silgi') bu belgede yapılabiliyor mu
    if (OZ_EYLEM.indexOf(id) >= 0 || /^senaryo:/.test(id)) return true;
    return MOTOR.some(m => { try { return typeof m.destek === 'function' ? !!m.destek(id) : Array.isArray(m.destek) && m.destek.indexOf(id) >= 0; } catch (_) { return false; } });
  }
  // cihaz yeteneği: kalem olaylarından kendiliğinden öğrenilir (hover, basinc, egim, havaTus, temasTus) + «Tuşu öğret» sonuçları
  let YT = null;
  const yetenek = () => nesne(jp(oku('ab:kalem-yetenek')));
  function yetenekYaz(o) { YT = Object.assign(yetenek(), nesne(o)); koy('ab:kalem-yetenek', JSON.stringify(YT)); olay('abkalemx', { k: '*', neden: 'yetenek' }); return YT; }
  function ogren(ad) { if (!YT) YT = yetenek(); if (YT[ad]) return; const o = {}; o[ad] = 1; yetenekYaz(o); }
  function penOgren(e, temas) {
    const p = e.pressure || 0, b = e.buttons || 0;
    if (temas) { if (p > 0 && p !== 0.5) ogren('basinc'); if (b & 34) { ogren('temasTus'); if (YT && YT.temasAkis === false) yetenekYaz({ temasAkis: true }); } }
    else { if (!(p > 0)) ogren('hover'); if ((b & 35) !== 0 && !(p > 0)) ogren('havaTus'); }
    if (e.tiltX || e.tiltY || (e.altitudeAngle > 0 && e.altitudeAngle < 1.5)) ogren('egim');
  }
  const mYuzey = m => typeof m.icinde === 'function';
  const mEtkin = m => { try { return !m.etkin || !!m.etkin(); } catch (_) { return false; } };
  const mIcinde = (m, bag) => { try { return !!bag && typeof bag.x === 'number' && typeof bag.y === 'number' && !!m.icinde(bag.x, bag.y); } catch (_) { return false; } };
  // sıra: hareketin düştüğü yüzeyin motoru → etkin genel motorlar → ana motor (hiçbiri yoksa en eski genel motor); ilk «evet» diyen eylemi üstlenir
  function motorSira(bag) {
    const L = [], G = MOTOR.filter(m => !mYuzey(m));
    MOTOR.forEach(m => { if (mYuzey(m) && mIcinde(m, bag)) L.push(m); });
    G.forEach(m => { if (mEtkin(m)) L.push(m); });
    G.forEach(m => { if (m.ana && L.indexOf(m) < 0) L.push(m); });
    if (!L.length && G.length) L.push(G[G.length - 1]);
    return L;
  }
  function motorEtkin(bag) { return MOTOR.find(m => (mYuzey(m) ? mIcinde(m, bag) : mEtkin(m))) || null; }
  function motorCagir(id, bag) {
    bag = bag || {};
    for (const m of motorSira(bag)) { let ok = false; try { ok = !!m.eylem(id, bag); } catch (_) {} if (ok) { sonMotor = m; return true; } }
    return false;
  }
  function soyle(metin) { try { if (W.AbKalem && W.AbKalem.ipucu) W.AbKalem.ipucu(metin); } catch (_) {} olay('abkalemx-soz', { metin }); }
  function titret() { try { if (al('el.titresim') && W.navigator && W.navigator.vibrate) W.navigator.vibrate(8); } catch (_) {} }
  function eylem(id, bag) {
    if (!id || id === 'yok') return false;
    bag = bag || {}; let ok = false;
    if (id === 'senaryoDongu') { const l = senaryolar(), i = l.findIndex(s => s.id === depo().etkin); ok = senaryoSec(l[(i + 1) % l.length].id); }
    else if (id.indexOf('senaryo:') === 0) ok = senaryoSec(id.slice(8));
    else if (id === 'geri') { try { W.history.back(); ok = true; } catch (_) {} }
    else if (id === 'ileri') { try { W.history.forward(); ok = true; } catch (_) {} }
    else {
      ok = motorCagir(id, bag);
      if (!ok && id === 'ayar') ok = panelAc();
      if (!ok && id === 'ust') { try { W.scrollTo({ top: 0, behavior: 'smooth' }); ok = true; } catch (_) {} }
      if (!ok && id === 'tamEkran') { try { if (D.fullscreenElement) D.exitFullscreen(); else D.documentElement.requestFullscreen(); ok = true; } catch (_) {} }
    }
    if (ok) titret();
    X._son = { id, ok, hareket: bag.hareket || '', t: now() };
    olay('abkalemx-eylem', { id, ok, hareket: bag.hareket || '' });
    return ok;
  }
  function yukle(dosya, hazir) { // çekirdeğin yanındaki betiği bir kez yükler
    try {
      const s = D.createElement('script'); s.src = BETIK ? new URL(dosya + '?v=' + BV, BETIK).href : dosya; s.async = true;
      if (hazir) s.onload = hazir; (D.head || D.documentElement).appendChild(s); return true;
    } catch (_) { return false; }
  }
  let panelYuk = false;
  function panelAc(grup) {
    if (X.panel && X.panel.ac) { X.panel.ac(grup); return true; }
    if (panelYuk) return true; panelYuk = true;
    return yukle('kalem-ayar.js', () => { if (X.panel && X.panel.ac) X.panel.ac(grup); });
  }

  // ───────────────────────── hareket tanıyıcı (pencere yakalama evresi: motorlardan ÖNCE görür)
  const penSon = { t: 0, x: 0, y: 0, asagi: false };
  // hava: değmeden basılı tuş { t, x, y, son, sx, sy, kul } · havaT: son havadaki kalem olayı · iz: son işaretçi basışından beri havada tuş görüldü · kesikT: tuş basılıyken olay akışının son kesildiği an
  // bek: bırakılan havadaki tuşun bekleyen eylemi · sec: tuş basılıyken tarayıcının yaptığı yazı seçimi { t, n, z } · secYok: bu ana dek seçim değişimi sayılmaz
  const TN = { pen: null, hava: null, tap: {}, par: new Map(), tur: null, yut: new Map(), tusT: 0, dur: false, havaT: 0, iz: false, kesikT: -1e9, bek: null, sec: null, secYok: 0, gecisT: -1e9, havaSonT: -1e9, yazT: -1e9, cizT: -1e9 };
  const IZ = new Set();
  function izYay(e) {
    if (!IZ.size) return;
    const o = { tip: e.type, pt: e.pointerType, b: e.button, bs: e.buttons, p: +(+e.pressure || 0).toFixed(3), tx: e.tiltX || 0, ty: e.tiltY || 0, tw: e.twist || 0, w: Math.round(e.width || 0), h: Math.round(e.height || 0), x: Math.round(e.clientX), y: Math.round(e.clientY), t: Math.round(now()), id: e.pointerId, eg: egimDerece(e), g: e.isTrusted !== false };
    IZ.forEach(f => { try { f(o); } catch (_) {} });
  }
  function izOzel(o) { if (!IZ.size) return; o.t = Math.round(now()); o.g = true; IZ.forEach(f => { try { f(o); } catch (_) {} }); } // işaretçi dışı izler: contextmenu, tuşla seçim
  // kalem tuşuyla ilgili kısa açıklamalar en çok birkaç kez gösterilir (sayaç bu cihazda durur)
  function ipucuSay(ad, en) { const o = nesne(jp(oku('ab:kalem-tus-ipucu'))), n = +o[ad] || 0; if (n >= en) return false; o[ad] = n + 1; koy('ab:kalem-tus-ipucu', JSON.stringify(o)); return true; }
  function tusSoz(id) { // havada tuşla araç değişti: adını söyle; ilk birkaç kez geri dönüş yolunu da
    let a = ''; try { a = sonMotor && typeof sonMotor.arac === 'function' ? String(sonMotor.arac() || '') : ''; } catch (_) {}
    const r = ARACLAR.find(x => x[0] === a), ad = r ? r[1] : '';
    if (!ad) return soyle('Kalem tuşu: araç değişti');
    soyle(id === 'arac:' + a && ipucuSay('t', 3) ? ad + ' · kalem tuşuna bir daha bas: önceki araç' : ad);
  }
  function yutulduOgren(soz) { // tuş basılıyken temas sayfaya gelmiyor (Chrome Android + S Pen): öğrenilir, panel ilgili ayarlara not düşer
    if (yetenek().temasAkis !== false) yetenekYaz({ temasAkis: false });
    if (soz && ipucuSay('y', 2)) soyle('Tuş basılıyken kalem ekrana değince çizim siteye ulaşmıyor: tarayıcı o hareketi yazı seçmeye ayırıyor. ' + (al('tus.hava') === 'arac:silgi' ? 'Silgi için tuşa havada bir kez bas.' : 'Tuşu havada bas-bırak yaparak kullan.'));
  }
  const ARAC_EYLEM = /^(arac:|sonArac$|aracDongu$)/;
  function cikar(ad, bag) {
    if (TN.dur) return false; const id = al(ad); if (!id || id === 'yok') return false;
    const ok = eylem(id, Object.assign({ hareket: ad }, bag));
    if (ok && (ad === 'tus.hava' || ad === 'tus.havaCift') && ARAC_EYLEM.test(id)) { TN.gecisT = now(); tusSoz(id); }
    return ok;
  }
  // tek / çift ayrımı: çifte bir eylem atanmışsa tek, aralık dolana dek bekler
  function tekCift(tek, cift, x, y, bag, r, sure) {
    const s = TN.tap[tek], t = now(), id = al(cift), cv = !!id && id !== 'yok'; sure = sure || al('uc.ciftMs');
    if (!cv) { TN.tap[tek] = null; cikar(tek, bag); return true; } // çifte eylem atanmamış: her basış kendi başına (art arda iki basış iki kez çalışır)
    if (s && t - s.t < sure && Math.hypot(x - s.x, y - s.y) < (r || 40)) { W.clearTimeout(s.z); TN.tap[tek] = null; return cikar(cift, bag); }
    const o = (TN.tap[tek] = { t, x, y, z: 0 });
    o.z = W.setTimeout(() => { if (TN.tap[tek] === o) { TN.tap[tek] = null; cikar(tek, bag); } }, sure + 20);
    return true;
  }
  function yutEkle(pid) { const t = now(); TN.yut.forEach((v, k) => { if (t - v > 3000) TN.yut.delete(k); }); TN.yut.set(pid, t); }
  // olayın gerçek anı: ana iş parçacığı takıldıysa birleştirilmiş olayların ilki (yanlış «akış kesildi» alarmı vermesin)
  const evT = e => { let t = +e.timeStamp || 0; try { const c = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null; if (c && c.length && c[0].timeStamp > 0 && (!t || c[0].timeStamp < t)) t = c[0].timeStamp; } catch (_) {} return t > 0 ? t : now(); };
  function havaIptal() { const k = TN.bek; if (k) { TN.bek = null; W.clearTimeout(k.z); } }
  function havaKullan() { havaIptal(); if (TN.hava) TN.hava.kul = true; } // bu basış başka işe gitti (tarayıcının tuşla seçimi, tuş + dokunuş): «havada tuş» sayılmaz
  function havaErtele(x, y) { // bırakılan tuşun eylemi kısa süre bekler: tarayıcının tuşla yaptığı seçim / menü hemen ardından gelirse vazgeçilir
    havaIptal();
    const k = (TN.bek = { z: 0, f() { if (TN.bek === k) TN.bek = null; W.clearTimeout(k.z); tekCift('tus.hava', 'tus.havaCift', x, y, { x, y }, 80); } });
    k.z = W.setTimeout(k.f, 70);
  }
  const yaziArasi = t => t - TN.yazT < (+al('tus.yazKilit') || 0); // yazının arasında: kalem ucu az önce ekrandan kalktı → tuşa değmek araç değiştirmez
  function havaBak(e) { // kalem değmeden: tuşa basıp bırakma + tarayıcının yuttuğu temasın izi
    // Chromium Android: S Pen yan tuşu havadayken `buttons: 1` (basınç 0) olarak görünür; tuş basılıyken temas sayfaya HİÇ gelmez (tarayıcı yazı seçer)
    const t = now(), et = evT(e), x = e.clientX, y = e.clientY, h = TN.hava;
    const b = tusVar(e, false) || silgiUcu(e, false) || (((e.buttons || 0) & 1) !== 0 && !(e.pressure > 0));
    TN.havaT = t;
    if (TN.sec) secBitir(); // havadaki olay yeniden geldi: kalem kalktı, tuşla seçim bitti
    if (h) {
      const dt = et - h.son;
      if (dt > 50) TN.kesikT = t;
      // tuş basılıyken olaylar kesildi ve kalem başka yerde belirdi: arada tarayıcı teması yuttu
      if (!h.kul && dt > 90 && dt < 6000 && Math.hypot(x - h.sx, y - h.sy) > 12 && !yetenek().temasTus) { h.kul = true; yutulduOgren(true); }
      h.son = et; h.sx = x; h.sy = y;
    }
    const yazdi = yaziArasi(t);
    if (b) { if (!h && yazdi) return; TN.tusT = t; TN.iz = true; if (!h) TN.hava = { t, x, y, son: et, sx: x, sy: y, kul: false }; }
    else if (h) { TN.hava = null; TN.havaSonT = t; if (!h.kul && t - h.t >= 35 && t - h.t < 600 && Math.hypot(x - h.x, y - h.y) < 60) havaErtele(h.x, h.y); }
  }
  function pBas(e) {
    // gerçek bir basış geldi: tarayıcının yuttuğu temas / tuşla seçim söz konusu değil. Tuşla seçim SÜRERKEN ekrana değen el (avuç) izlemeyi kapatmaz.
    if (!(e.pointerType === 'touch' && TN.sec)) { TN.iz = false; if (TN.sec) secKapat(); }
    if (e.pointerType === 'pen') {
      if (TN.bek) TN.bek.f(); // bekleyen «havada tuş» eylemi çizgi başlamadan uygulanır
      TN.yut.delete(e.pointerId); // yeni temas temiz başlar: önceki hareketin «yutuldu» işareti bu vuruşa taşınmaz
      gordu(); if (e.isTrusted !== false) { penSon.asagi = true; penSon.x = e.clientX; penSon.y = e.clientY; penSon.t = now(); }
      const tusOlay = tusVar(e, true) || silgiUcu(e, true), hava = tusOlay && !((e.buttons || 0) & 1) && !(e.pressure > 0);
      const tus = tusOlay || (!!TN.hava && now() - TN.tusT < 250); // temasta tuş bilgisi gelmeyen tarayıcı: tuş havada HÂLÂ basılı görülüyorsa basılı say (bırakıldıysa sayma: sıradaki çizgi silgi olmasın)
      if (tusOlay) TN.tusT = now();
      const p = (TN.pen = { id: e.pointerId, x: e.clientX, y: e.clientY, t: now(), tus, hava, yazdi: hava && yaziArasi(now()), oynadi: false, tuttu: false, z: 0, h: e.target });
      TN.hava = null; penOgren(e, !hava);
      if (hava && !TN.dur) yutEkle(p.id); // değmeden tuş: motorlar bu dokunuşu çizgi saymaz
      else if (tus && al('tus.tut') !== 'yok') p.z = W.setTimeout(() => {
        if (TN.pen !== p || p.oynadi || TN.dur) return;
        p.tuttu = true; yutEkle(p.id); motorCagir('_iptal', { pid: p.id, x: p.x, y: p.y }); cikar('tus.tut', { x: p.x, y: p.y, hedef: p.h });
      }, al('uc.tutMs'));
    } else if (e.pointerType === 'touch') {
      if (!TN.par.size) TN.tur = { t: now(), n: 0, bozuk: false, sx: 0, sy: 0, k: 0 };
      TN.par.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const tur = TN.tur;
      if (tur) { // geniş parmak izi avuç sayılmaz: iki boyutu da avuç eşiğini aşan dokunuş turu bozar
        tur.n = Math.max(tur.n, TN.par.size); tur.sx += e.clientX; tur.sy += e.clientY; tur.k++;
        if (Math.min(e.width || 0, e.height || 0) > al('avuc.boy')) tur.bozuk = true;
      }
    }
    izYay(e);
  }
  function pTasi(e) {
    if (e.pointerType === 'pen') {
      const p = TN.pen;
      if (p && p.id === e.pointerId) {
        // tuşa havada basıldı, uç sonradan değdi: buradan sonrası çizgidir (motor bu andan başlatır)
        if (p.hava && ((((e.buttons || 0) & 1) !== 0) || e.pressure > 0)) { p.hava = false; p.t = now(); p.x = e.clientX; p.y = e.clientY; TN.yut.delete(p.id); if (e.isTrusted !== false) penSon.asagi = true; }
        if (!p.hava) penOgren(e, true);
        if (!p.oynadi && Math.hypot(e.clientX - p.x, e.clientY - p.y) > al('uc.esik')) { p.oynadi = true; W.clearTimeout(p.z); }
      }
      else if (!p) { gordu(); penOgren(e, false); havaBak(e); }
    } else if (e.pointerType === 'touch') {
      const q = TN.par.get(e.pointerId); if (q && TN.tur && !TN.tur.bozuk && Math.hypot(e.clientX - q.x, e.clientY - q.y) > 16) TN.tur.bozuk = true;
    }
    izYay(e);
  }
  function pBit(e) {
    const iptal = e.type === 'pointercancel';
    if (e.pointerType === 'pen') {
      const p = TN.pen; if (e.isTrusted !== false) { penSon.asagi = false; penSon.t = now(); penSon.x = e.clientX; penSon.y = e.clientY; }
      if (p && p.id === e.pointerId) {
        TN.pen = null; W.clearTimeout(p.z);
        const sure = now() - p.t, A = hepsi(), tap = !iptal && !p.oynadi && !p.tuttu && sure < A['uc.dokunMs'];
        if (!p.hava) { TN.yazT = now(); if (!tap) TN.cizT = TN.yazT; }
        if (p.hava) { if (!iptal && sure < 600 && !p.yazdi) tekCift('tus.hava', 'tus.havaCift', p.x, p.y, { x: p.x, y: p.y }, 80); }
        else if (tap && p.tus) { if (!TN.dur && (A['tus.dokun'] !== 'yok' || A['tus.cift'] !== 'yok')) { yutEkle(p.id); tekCift('tus.dokun', 'tus.cift', p.x, p.y, { x: p.x, y: p.y, hedef: p.h }); } }
        else if (tap && A['uc.cift'] !== 'yok') {
          const s = TN.tap.uc, t = now();
          if (p.t - TN.cizT < (+A['tus.yazKilit'] || 0)) { TN.tap.uc = null; return izYay(e); } // yazının arasındaki nokta (i, ü, iki nokta): çift dokunuş sayılmaz
          if (s && t - s.t < A['uc.ciftMs'] && Math.hypot(p.x - s.x, p.y - s.y) < 24) { TN.tap.uc = null; if (TN.dur) return izYay(e); yutEkle(p.id); motorCagir('_noktaSil', { x: p.x, y: p.y }); cikar('uc.cift', { x: p.x, y: p.y, hedef: p.h }); }
          else TN.tap.uc = { t, x: p.x, y: p.y };
        }
      }
    } else if (e.pointerType === 'touch') {
      const tur = TN.tur; TN.par.delete(e.pointerId);
      if (tur) {
        if (iptal) tur.bozuk = true;
        if (!TN.par.size) {
          TN.tur = null;
          const kalemYakin = TN.pen || penSon.asagi || (penSon.t > 0 && now() - penSon.t < 250);
          const yer = tur.k ? { x: tur.sx / tur.k, y: tur.sy / tur.k } : { x: e.clientX, y: e.clientY }; // parmakların orta noktası: hangi yüzeye düştüyse o motor
          if (!tur.bozuk && !kalemYakin && now() - tur.t < 380 && (tur.n === 2 || tur.n === 3) && (al('parmak.herZaman') || motorEtkin(yer))) {
            if (tur.n === 3) cikar('parmak.uc', yer); else tekCift('parmak.iki', 'parmak.ikiCift', yer.x, yer.y, yer, 160, 600);
          }
        }
      }
    }
    izYay(e);
  }

  // ───────────────────────── kalem tuşu basılıyken tarayıcının kendi yaptığı: yazı seçimi ve menü
  // Chrome Android + S Pen: tuş basılıyken temas sayfaya gelmez. Dokunuş → sözcük seçilir + contextmenu; sürükleme → aralık seçilir (yalnız selectionchange).
  // Çekirdek bunu tanır, seçim durulunca document'e iptal edilebilir 'abkalemx-tussecim' { tur: 'dokun' | 'surukle', x, y } yollar; üstlenen (vurgu) preventDefault eder.
  const tusIzi = () => TN.iz && now() - TN.tusT < 1500;
  function secimAl() { try { const s = W.getSelection ? W.getSelection() : null; if (!s || s.isCollapsed || !s.rangeCount) return ''; return String(s.toString() || ''); } catch (_) { return ''; } }
  function secimSil() { try { const s = W.getSelection && W.getSelection(); if (s && s.removeAllRanges) s.removeAllRanges(); } catch (_) {} }
  function secKapat() { const s = TN.sec; if (s) { TN.sec = null; W.clearTimeout(s.z); } return s; }
  // araç geçişinin (havada tuş) hemen çevresinde gelen tuşla seçim kazadır: vurguya çevrilmez, seçim silinir
  const gecisYakin = tur => { const t = now(); return t - TN.gecisT < 1200 || !!TN.bek || !!TN.tap['tus.hava'] || (tur === 'dokun' && t - TN.havaSonT < 1200); };
  function secimYay(tur, x, y) {
    if (gecisYakin(tur)) { secimSil(); izOzel({ tip: 'secim', tur, ust: false, gecis: true }); return true; }
    let ust = false;
    try { const ev = new W.CustomEvent('abkalemx-tussecim', { cancelable: true, detail: { tur, x, y } }); D.dispatchEvent(ev); ust = !!ev.defaultPrevented; } catch (_) {}
    izOzel({ tip: 'secim', tur, ust });
    return ust;
  }
  function secBitir() {
    const s = secKapat(); if (!s || TN.dur) return;
    const m = secimAl().trim(); if (!m) return;
    yutulduOgren(false); TN.secYok = now() + 400;
    secimYay(s.n <= 2 && !/\s/.test(m) ? 'dokun' : 'surukle', null, null);
  }
  function secBak() { // selectionchange: tuş iziyle (havada basılı görüldü, ardından işaretçi basışı gelmedi) başlayan seçim dizisi izlenir
    const t = now(); if (TN.dur || t < TN.secYok) return;
    let s = TN.sec;
    if (!s) {
      if (!tusIzi() || t - TN.havaT < 25 || TN.pen || TN.par.size) return;
      s = TN.sec = { t, n: 0, z: 0 }; havaKullan(); izOzel({ tip: 'secim', tur: 'basla', ust: false });
    }
    s.t = t; s.n++; W.clearTimeout(s.z); s.z = W.setTimeout(secBitir, 1400);
  }
  function menuBak(e) { // contextmenu: tuş iziyle geldiyse tarayıcının tuşla yaptığı dokunuş (ya da havada basış menüsü)
    if (TN.dur || e.isTrusted === false || e.pointerType === 'touch') return;
    if (!TN.iz || !(TN.sec || now() - TN.tusT < 1500)) return;
    const t = now(), h = TN.hava, s = TN.sec, m = secimAl().trim(), A = hepsi(), x = +e.clientX || 0, y = +e.clientY || 0;
    const atanmis = A['tus.dokun'] !== 'yok' || A['tus.cift'] !== 'yok';
    izOzel({ tip: 'contextmenu', pt: e.pointerType || '', x: Math.round(x), y: Math.round(y), sec: m.length });
    if (!m && !s) {
      // seçim yok: boş yere tuş + dokunuş, ya da (bazı tarayıcılarda) havada basışın menüsü. Olay akışı kesildiyse temas olmuştur.
      const kesik = (h ? evT(e) - h.son > 50 : false) || t - TN.kesikT < 400;
      if (atanmis && kesik) { havaKullan(); e.preventDefault(); tekCift('tus.dokun', 'tus.cift', x, y, { x, y, hedef: e.target }); }
      else if (A['tus.hava'] !== 'yok' || A['tus.havaCift'] !== 'yok') e.preventDefault(); // tuş bizde: tarayıcının menüsü açılmasın
      return;
    }
    const cok = (s && s.n > 2) || /\s/.test(m);
    secKapat(); havaKullan(); yutulduOgren(false); TN.secYok = t + 400;
    if (!cok && atanmis) { e.preventDefault(); secimSil(); tekCift('tus.dokun', 'tus.cift', x, y, { x, y, hedef: e.target }); return; }
    if (secimYay(cok ? 'surukle' : 'dokun', x, y)) e.preventDefault();
  }

  // motorlar kendi işaretçi dinleyicilerinin BAŞINDA çağırabilir: çekirdek bu olayı henüz görmediyse önce o işler → dinleyici sırasından bağımsız (yuttu / tusBasili hep güncel)
  const ISLENDI = typeof WeakSet === 'function' ? new WeakSet() : null;
  function isle(e) {
    if (!e || typeof e !== 'object') return false;
    if (ISLENDI) { if (ISLENDI.has(e)) return false; try { ISLENDI.add(e); } catch (_) {} }
    const t = e.type;
    if (t === 'pointerdown') pBas(e); else if (t === 'pointermove') pTasi(e); else if (t === 'pointerup' || t === 'pointercancel') pBit(e); else return false;
    return true;
  }

  // ───────────────────────── rol koruması: «yalnız çizim» / «vurgu + çizim» görevinde kalem HİÇBİR şeye tıklamaz
  const ARAYUZ = ['[data-kalem-arayuz]', '.abi-serit', '.abi-hap', '.abi-dug', '.abi-menu', '.abi-ip', '.abx',
    '[data-ab-cark]', // çark (yön menüsü): araç girişi orada; sıkı görevde de kalem çarkı kullanabilsin
    // Akademi uygulamasının kendi kalem arayüzü (sıkı görevde kalem bunları kullanabilsin)
    '.t9kalem-hud', '.t9kalem-serit', '.t9kalem-hap', '.t9kalem-secbar', '.t9kalem-tamyer', '.t9kalem-girdi', '.t9kalem-kart', '.t9kalem-kapi'];
  const kendiMi = el => { try { return !!(el && el.closest && el.closest(ARAYUZ.join(','))); } catch (_) { return false; } };
  const yaziMi = el => { try { return !!(el && el.closest && el.closest('input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]):not([type=range]), textarea, [contenteditable=""], [contenteditable="true"]')); } catch (_) { return false; } };
  function kalemdenMi(e) {
    if (e.isTrusted === false) return false; // motorların kendi ürettiği tık
    if (e.pointerType) return e.pointerType === 'pen';
    if (penSon.asagi) return true;
    return penSon.t > 0 && now() - penSon.t < 700 && Math.hypot((e.clientX || 0) - penSon.x, (e.clientY || 0) - penSon.y) < 48;
  }
  function koru(e) {
    const A = hepsi(); if (A.rol !== 'ciz' && A.rol !== 'cizvurgu') return;
    if (e.type === 'selectstart' || e.type === 'dragstart') { if (e.isTrusted === false || !(penSon.asagi || (penSon.t > 0 && now() - penSon.t < 250))) return; }
    else if (!kalemdenMi(e)) return;
    const h = e.target;
    if (A['rol.arayuz'] && kendiMi(h)) return;
    if (A['rol.yazi'] && yaziMi(h)) return;
    e.preventDefault(); e.stopImmediatePropagation(); X._engel++;
  }
  function hedefTur(el) { return kendiMi(el) ? 3 : yaziMi(el) ? 4 : -1; } // motorların kendi sınıflamasına ek: 3 / 4 önceliklidir

  // ───────────────────────── el ve cihaz yerleşimi: html öznitelikleri + CSS değişkenleri
  const DUGME = { kucuk: 36, orta: 44, buyuk: 52, cok: 60 };
  let yanSon = null; // [taraf, arayüz ayarı, yan]
  function uygula() {
    const k = D.documentElement; if (!k || !k.setAttribute) return;
    const A = hepsi(), c = cihaz(), taraf = A['el.taraf'], ar = A['el.arayuz'];
    const ayni = ar === 'ayni' || (ar === 'oto' && (c.dar || !c.kalem));
    let yan = ayni ? taraf : taraf === 'sag' ? 'sol' : 'sag';
    // ayar paneli açıkken yalnız cihaz algısı değişti diye (ilk kalem dokunuşu) arayüz yan değiştirmesin; panel kapanınca X.yenile() düzeltir
    let pa = false; try { const P = W.AbKalemX && W.AbKalemX.panel; pa = !!(P && P.acik && P.acik()); } catch (_) {}
    if (pa && yanSon && yanSon[0] === taraf && yanSon[1] === ar && yanSon[2] !== yan) yan = yanSon[2]; else yanSon = [taraf, ar, yan];
    const koyOz = (ad, v) => { if (v) k.setAttribute(ad, v); else k.removeAttribute(ad); };
    koyOz('data-ab-el', taraf); koyOz('data-ab-yan', yan); koyOz('data-ab-rol', A.rol);
    koyOz('data-ab-tekel', A['el.tekEl'] ? '1' : ''); koyOz('data-ab-menualt', A['el.menuAlt'] ? '1' : '');
    koyOz('data-ab-yuzen', A['el.yuzen'] === 'oto' ? '' : A['el.yuzen']); koyOz('data-ab-cekil', A['el.cekil'] === 'oto' ? '' : A['el.cekil']); koyOz('data-ab-spen', c.spen ? '1' : '');
    try {
      const s = k.style, spen = c.spen;
      s.setProperty('--ab-dug', (DUGME[A['el.dugme']] || 44) + 'px'); s.setProperty('--ab-aralik', A['el.aralik'] + 'px');
      s.setProperty('--ab-kenar', A['el.kenar'] + (spen && A['samsung.kenar'] ? 8 : 0) + 'px');
      s.setProperty('--ab-alt', A['el.alt'] + (spen && A['samsung.gezinme'] ? 12 : 0) + 'px');
      s.setProperty('--ab-erisim', A['el.erisim'] + 'vh'); s.setProperty('--ab-serit-opak', String(A['serit.saydam'] / 100));
    } catch (_) {}
  }

  // ───────────────────────── araç şeridi düzeni (Akademi uygulamasıyla ORTAK anahtar; şema: SERIT-SEMA.md)
  // ab:kalem-serit = { v: 1, sira: [kimlik…], yer: { kimlik: 'serit' | 'diger' | 'gizli' } }. Varsayılan araç burada DURMAZ (arac.ilk).
  const S_AN = 'ab:kalem-serit', S_YER = ['serit', 'diger', 'gizli'];
  // [kimlik, varsayılan yer, ad, nerede: h = her yerde · u = yalnız Akademi uygulaması · s = yalnız sayfalar] — 16 Ara: hepsi h (her öğenin sayfa ve uygulama karşılığı var)
  const S_OGE = [
    ['kalem', 'serit', 'Kalem', 'h'], ['fosforlu', 'serit', 'Fosforlu', 'h'], ['vurgu', 'serit', 'Yazı vurgusu', 'h'], ['silgi', 'serit', 'Silgi', 'h'],
    ['sekil', 'serit', 'Şekil', 'h'], ['metin', 'serit', 'Yazı', 'h'], ['not', 'serit', 'Not', 'h'], ['sec', 'serit', 'Kement', 'h'],
    ['renk', 'serit', 'Renk', 'h'], ['boy', 'serit', 'Kalınlık', 'h'], ['geri', 'serit', 'Geri al', 'h'], ['yinele', 'serit', 'Yinele', 'h'],
    ['bolge', 'diger', 'Bölge seç', 'h'], ['gecirgen', 'diger', 'Sayfayı kullan', 'h'], ['tahta', 'diger', 'Beyaz tahta', 'h'], ['kara', 'diger', 'Kara tahta', 'h'],
    ['spot', 'diger', 'Spot ışığı', 'h'], ['gizle', 'diger', 'Çizimleri gizle', 'h'], ['temizle', 'diger', 'Sayfayı temizle', 'h'], ['beyaz', 'diger', 'Yeni sayfa', 'h'],
    ['kirp', 'diger', 'Kırp', 'h'], ['notlarim', 'diger', 'Notlarım', 'h'],
    ['lazer', 'diger', 'Lazer', 'h'], ['katman', 'diger', 'Katmanlar', 'h'], ['senaryo', 'diger', 'Senaryo', 'h'], ['uc', 'diger', 'Kalem ucu', 'h'],
  ];
  const S_ESLE = { fosforlu: 'fosfor', sec: 'kement', boy: 'kalinlik', geri: 'geriAl' }; // şerit kimliği → çekirdek araç / eylem adı (öbürleri aynı)
  const S_AD = {}; S_OGE.forEach(o => { S_AD[o[0]] = o; });
  let sOnb = null, sSon = null;
  function sVarsayilan() { const yer = {}; S_OGE.forEach(o => { yer[o[0]] = o[1]; }); return { v: 1, sira: S_OGE.map(o => o[0]), yer }; }
  function sOku() { // uygulamadaki okuyucuyla aynı kural: yinelenen atılır, eksik kimlik varsayılan yeriyle sona eklenir, geçersiz yer → varsayılan
    if (sOnb) return sOnb;
    const d = sVarsayilan(), h = jp(oku(S_AN)), fazla = { sira: [], yer: {} }; // fazla: bu sürümün tanımadığı kimlikler; yazarken KORUNUR
    if (h && typeof h === 'object') {
      const sira = [];
      if (Array.isArray(h.sira)) h.sira.forEach(x => { if (typeof x !== 'string') return; if (S_AD[x]) { if (sira.indexOf(x) < 0) sira.push(x); } else if (fazla.sira.indexOf(x) < 0) fazla.sira.push(x); });
      S_OGE.forEach(o => { if (sira.indexOf(o[0]) < 0) sira.push(o[0]); });
      d.sira = sira;
      const y = nesne(h.yer); for (const k in y) { if (S_YER.indexOf(y[k]) < 0) continue; if (S_AD[k]) d.yer[k] = y[k]; else fazla.yer[k] = y[k]; }
    }
    d.fazla = fazla; return (sOnb = d);
  }
  function sYaz(d) {
    const e = sOku(), sira = [], yer = {}, dy = nesne(d && d.yer);
    (d && Array.isArray(d.sira) ? d.sira : e.sira).forEach(x => { if (S_AD[x] && sira.indexOf(x) < 0) sira.push(x); });
    S_OGE.forEach(o => { if (sira.indexOf(o[0]) < 0) sira.push(o[0]); yer[o[0]] = S_YER.indexOf(dy[o[0]]) >= 0 ? dy[o[0]] : e.yer[o[0]]; });
    const tam = { v: 1, sira: sira.concat(e.fazla.sira), yer: Object.assign({}, e.fazla.yer, yer) };
    sOnb = koy(S_AN, JSON.stringify(tam)) ? null : { v: 1, sira, yer, fazla: e.fazla }; // depo yazılamıyorsa (kapalı depolama) yalnız bu açılış
    sSon = tam; try { D.dispatchEvent(new W.CustomEvent('abkalemserit', { detail: tam })); } catch (_) {}
    return true;
  }
  function sTasi(id, yon) { // öğeyi kendi yerindeki (şerit / kutu / gizli) komşusuyla yer değiştirir
    const d = sOku(); if (!S_AD[id]) return false;
    const G = d.sira.filter(x => d.yer[x] === d.yer[id]), i = G.indexOf(id), k = G[i + (yon < 0 ? -1 : 1)];
    if (i < 0 || !k) return false;
    const sira = d.sira.slice(), a = sira.indexOf(id), b = sira.indexOf(k); sira[a] = k; sira[b] = id;
    return sYaz({ sira, yer: d.yer });
  }
  function sYer(id, y) { // öğenin yerini değiştirir; yeni yerinde sona geçer
    const d = sOku(); if (!S_AD[id] || S_YER.indexOf(y) < 0 || d.yer[id] === y) return false;
    const sira = d.sira.filter(x => x !== id); let son = -1;
    sira.forEach((x, i) => { if (d.yer[x] === y) son = i; });
    sira.splice(son < 0 ? sira.length : son + 1, 0, id);
    const yer = Object.assign({}, d.yer); yer[id] = y;
    return sYaz({ sira, yer });
  }
  function sBurada(id) { // bu belgedeki motorlardan biri öğeyi şeridinde gösterebiliyor mu (motor.seritOge: [kimlik…]); bildiren yoksa bilinmiyor → evet
    let bildiren = false, v = false;
    MOTOR.forEach(m => { if (Array.isArray(m.seritOge)) { bildiren = true; if (m.seritOge.indexOf(id) >= 0) v = true; } });
    return bildiren ? v : !!S_AD[id];
  }
  const SERIT = {
    anahtar: S_AN, olay: 'abkalemserit', yerler: S_YER.slice(), esle: S_ESLE,
    ogeler: () => S_OGE.map(o => ({ id: o[0], yer: o[1], ad: o[2], nerede: o[3] })),
    al: () => { const d = sOku(); return { v: 1, sira: d.sira.slice(), yer: Object.assign({}, d.yer) }; },
    liste: y => { const d = sOku(); return d.sira.filter(x => d.yer[x] === y); },
    varsayilan: sVarsayilan, yaz: sYaz, tasi: sTasi, yer: sYer, sifirla: () => sYaz(sVarsayilan()), burada: sBurada,
  };

  // ───────────────────────── dışa açılan yüz
  const X = (W.AbKalemX = {
    surum: 1, _engel: 0, _son: null,
    al, hepsi, yaz, yazAcik: true, sifirla, kaynak: k => (hepsi()._kaynak || {})[k] || '', // yazAcik: yaz(k, v, { acik: true }) var
    sema: () => ({ gruplar: GRUP.map(g => ({ id: g[0], ad: g[1], ac: g[2] })), ayarlar: SEMA.map(s => Object.assign({ k: s[0], grup: s[1], tip: s[2], on: s[3], ad: s[4], ac: s[5] }, s[6] || {})), eylemler: EYLEM.slice(), uclar: UC }),
    senaryo: () => depo().etkin, senaryolar, senaryoSec, senaryoYaz, senaryoKaldir, disa, ice,
    cihaz, hedefKarar, hedefTur, sikiMi, metinKarar, tusVar, silgiUcu, tusArac, basinc, tabanKalin, genislik, egimDerece, dengeleyici, avuc,
    motorEkle, motorEtkin, eylem, panelAc, yukle, soyle, bagla, bagCoz, bagliMi, destekli, yetenek, yetenekYaz, betikSurum: BV,
    arayuzEkle: sec => { if (typeof sec === 'string' && sec && ARAYUZ.indexOf(sec) < 0) ARAYUZ.push(sec); },
    kendiMi, yaziMi, kalemdenMi,
    tani: { isle, durdur: b => { TN.dur = !!b; return TN.dur; }, durdu: () => TN.dur, yuttu: pid => { const t = TN.yut.get(pid); return t !== undefined && now() - t < 1500; }, kalemAsagi: () => penSon.asagi, kalemSon: () => penSon.t, tusSon: () => TN.tusT, tusBasili: pid => !!(TN.pen && TN.pen.id === pid && TN.pen.tus && !TN.pen.hava),
      // tuş basılıyken tarayıcının yaptığı seçim sürüyor ya da olayı yolda: seçimi izleyen modül (vurgu) 'abkalemx-tussecim' gelene dek bekler
      tusSecim: () => !TN.dur && (!!TN.sec || (tusIzi() && now() - TN.havaT > 24)) },
    izle: f => { IZ.add(f); return () => IZ.delete(f); },
    serit: SERIT, yenile: uygula,
    _sifirOnbellek: () => { dp = null; onb = null; },
  });

  // ───────────────────────── dinleyiciler
  const pasif = { capture: true, passive: true };
  try {
    W.addEventListener('pointerdown', isle, pasif); W.addEventListener('pointermove', isle, pasif);
    W.addEventListener('pointerup', isle, pasif); W.addEventListener('pointercancel', isle, pasif);
    W.addEventListener('contextmenu', menuBak, true); D.addEventListener('selectionchange', secBak);
    ['click', 'auxclick', 'dblclick', 'contextmenu', 'mousedown', 'mouseup', 'selectstart', 'dragstart'].forEach(t => W.addEventListener(t, koru, true));
    W.addEventListener('storage', e => { if (!e || e.key == null || e.key === AN || e.key === ESKI || /^ab:(vurgusol|vurgusag|nottik|secimserit|kalem-cihaz)$/.test(e.key)) { dp = null; onb = null; uygula(); olay('abkalemx', { k: '*', neden: 'dis' }); } });
    D.addEventListener('abayar', () => { onb = null; uygula(); olay('abkalemx', { k: '*', neden: 'eski' }); });
    D.addEventListener('abkalemserit', e => { if (!(e && e.detail && e.detail === sSon)) sOnb = null; sSon = null; olay('abkalemx', { k: 'serit', neden: 'serit' }); });
    W.addEventListener('storage', e => { if (e && (e.key == null || e.key === S_AN)) { sOnb = null; olay('abkalemx', { k: 'serit', neden: 'dis' }); } });
    if (W.matchMedia) { const m = W.matchMedia('(max-width: 640px)'); if (m && m.addEventListener) m.addEventListener('change', uygula); }
  } catch (_) {}
  modelSor(); uygula();
})(typeof window !== 'undefined' ? window : null);
