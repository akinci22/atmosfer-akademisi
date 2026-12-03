/* alt-ortak/cubuk.js — alt siteler için ortak çubuk yardımcısı (ESZ2 · İZ B3, 3 Ara 2026; ETKILESIM-TASARIM §7, ANA-KURALLAR 19 · 23 · 24 · 27).
   1) «⋯» açılır listesi (kardeş siteler, tema, arama, PDF, içindekiler… tek yerde):
        <div class="ab-dah"><button type="button" class="ab-s ab-dah-dug" aria-haspopup="menu" aria-expanded="false">⋯ simge + <span class="ab-et">Öbür seçenekler</span></button>
          <div class="ab-dah-ic" role="menu" hidden> …a / button satırları… <div class="ab-dah-alt"><button>Öbür siteler</button><div hidden>…</div></div></div></div>
      Liste açılınca <body>'ye taşınır (çubuğun taşma / backdrop-filter kırpması olmaz), düğmenin altına hizalanır; dışarı tık / Esc kapatır,
      ↑ ↓ Home End gezinir, satıra basınca kapanır. Kapalıyken display:none (hiçbir düğmeyi örtmez). JS ile kurmak: AbAltCubuk.dah(ogeler, {ad}).
      Öğe: { ad, sim?, href?, yeni?: bool, el?: var olan öğe (taşınır; olay bağları korunur), tik?(), alt?: [öğe] }
   2) Simge doldurma (KURAL 27 «hiçbir sekme yalnız yazı olamaz»): [data-ik="ad"] öğesine başa svg.ab-ik eklenir; data-ik="oto" ya da listelenen
      seçicilerle eşleşen öğede simge yazıdan anahtar sözcükle seçilir (eşleşmezse baş harfli küçük rozet: svg.ab-ik.ik-harf).
      Ekleme sırası önemsiz: window.__abAltOto = ['.sekme-b', …] (önce) ya da AbAltCubuk.oto('.sekme-b') (sonra). Sonradan eklenen öğeler
      MutationObserver + tek rAF taramasıyla dolar.
   3) .ab-s .ab-et gizleme kuralı (ortak/menu.js ile birebir) erken gelir: yazı imleç gelmeden görünmez; ortak/menu.js yüklenince AbEtiket gösterir.
   4) «⋯ › İçindekiler» satırı (ad «İçindekiler» ya da o.ic): AbAltCubuk.icindekiler(geri) → ortak sade çizgileri (gerçekten açılabiliyorsa)
      → sitenin yedeği geri() (false dönerse yok) → sayfanın h2 / h3 başlık listesi. Açacak bir şey yoksa satır listede görünmez.
   API: window.AbAltCubuk = { sim(ad, sinif) → svg dizgisi, sec(yazi) → simge adı, dah(ogeler, secenek) → öğe, oto(secici), tara(kok), kapat(),
        icindekiler(geri) → bool, icVar() → bool }.
   Yükleme: her yükleyici `alt-ortak/cubuk.js?v=<CUBUK_V>` (şu an b3d) kullanır; bu dosya değişince bütün yükleyicilerdeki ek birlikte artırılır
   (Pages önbelleği). Saf JS, bağımlılıksız, 'use strict'; depolama kullanmaz. */
(function () {
  'use strict';
  if (window.AbAltCubuk) return;
  const d = document;
  const SIM = {
    ev: '<path d="M4 11.2 12 4.5l8 6.7"/><path d="M6.2 9.8v9.7h11.6V9.8"/>',
    dah: '<circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/>',
    ara: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    ay: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/>',
    gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    siteler: '<rect x="4" y="4" width="6.6" height="6.6" rx="1.4"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.4"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.4"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.4"/>',
    liste: '<path d="M8.5 6.5h11M8.5 12h11M8.5 17.5h11"/><path d="M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>',
    pdf: '<path d="M7 3.5h7l4.5 4.5v12.5H7z"/><path d="M14 3.5V8h4.5"/><path d="M9.5 13h5M9.5 16.5h5"/>',
    belge: '<path d="M6.5 3.5h11v17h-11z"/><path d="M9.5 8h5M9.5 11.5h5M9.5 15h3"/>',
    dis: '<path d="M13.5 4.5h6v6"/><path d="M19.5 4.5 11 13"/><path d="M17.5 13.5v6h-13v-13h6"/>',
    tam: '<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15"/>',
    geri: '<path d="M10 6 4 12l6 6"/><path d="M4.5 12h15"/>',
    ileri: '<path d="m14 6 6 6-6 6"/><path d="M19.5 12h-15"/>',
    kitap: '<path d="M4.5 5.5c2.8-1 5.3-.8 7.5.8v13c-2.2-1.6-4.7-1.8-7.5-.8z"/><path d="M19.5 5.5c-2.8-1-5.3-.8-7.5.8v13c2.2-1.6 4.7-1.8 7.5-.8z"/>',
    harita: '<path d="M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
    kalem: '<path d="M4.5 19.5l1-4.2L15.8 5a1.9 1.9 0 0 1 2.7 0l.5.5a1.9 1.9 0 0 1 0 2.7L8.7 18.5z"/><path d="M13.8 7l3.2 3.2"/>',
    hedef: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.2"/>',
    kontrol: '<path d="M10 6.5h10M10 12h10M10 17.5h10"/><path d="m3.8 6.5 1.2 1.2 2.2-2.4M3.8 12l1.2 1.2 2.2-2.4M3.8 17.5l1.2 1.2 2.2-2.4"/>',
    soru: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.6 2.2c-.8.5-1.2 1-1.2 2"/><path d="M12 17h.01"/>',
    konusma: '<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5v-3.5a2 2 0 0 1-2-2z"/>',
    pusula: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    ampul: '<path d="M9 17.5h6M10 20.5h4"/><path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.7.5 1.2 1.3 1.2 2.1v.4h4v-.4c0-.8.5-1.6 1.2-2.1A5.5 5.5 0 0 0 12 3.5z"/>',
    goz: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    dil: '<path d="M4 7h9M8.5 4.5V7M6 7c.5 3 2.6 5.3 5.5 6.5M11.5 7c-.6 3-2.9 5.5-6 6.6"/><path d="m13 19.5 3.5-8 3.5 8M14.3 16.8h4.4"/>',
    ses: '<path d="M4.5 9.5h3.5l4.5-4v13l-4.5-4H4.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    cozum: '<circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.2 2.5 2.5 5-5.2"/>',
    tik: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    uydu: '<rect x="9.3" y="9.3" width="5.4" height="5.4" rx="1" transform="rotate(45 12 12)"/><path d="m3.5 8 4.5-4.5 2.6 2.6L6.1 10.6zM20.5 16l-4.5 4.5-2.6-2.6 4.5-4.5z"/>',
    radar: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12 18 6"/>',
    grafik: '<path d="M4 19.5h16M4 4.5v15"/><path d="m6.5 15 4-4.5 3 2.5 5-6"/>',
    istasyon: '<circle cx="9" cy="15" r="3"/><path d="M11.1 12.9 18.5 5.5M18.5 5.5l1.8 3M16 8l1.8 3"/>',
    ruzgar: '<path d="M3.5 9h11a2.8 2.8 0 1 0-2.8-2.8"/><path d="M3.5 13.5h14a2.8 2.8 0 1 1-2.8 2.8"/>',
    bulut: '<path d="M7.5 15.5a4 4 0 0 1-.4-8 5 5 0 0 1 9.6 1.3 3.4 3.4 0 0 1 .3 6.7z"/><path d="M9 18.5l-.8 1.8M13 18.5l-.8 1.8M17 18.5l-.8 1.8"/>',
    girdap: '<path d="M12 12a2 2 0 1 1 2-2c0 3-3 5-6 4.5A6.5 6.5 0 1 1 18.5 10"/>',
    basinc: '<path d="M3.5 9c3-3 6-3 9 0s6 3 9 0M3.5 15c3-3 6-3 9 0s6 3 9 0"/>',
    katman: '<path d="m12 4 8.5 4.5L12 13 3.5 8.5z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5"/><path d="m3.5 16.5 8.5 4.5 8.5-4.5"/>',
    yer: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    veri: '<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
    tablo: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10"/>',
    oynat: '<circle cx="12" cy="12" r="8.5"/><path d="m10 8.5 5.5 3.5-5.5 3.5z" fill="currentColor"/>',
    disli: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6"/>',
    ayar: '<path d="M4.5 7h9M17.5 7h2M4.5 17h3M11.5 17h8"/><circle cx="15.5" cy="7" r="2"/><circle cx="9.5" cy="17" r="2"/>',
    dag: '<path d="m3 19 6-10 4 6 2.5-3.5L21 19z"/>',
    damla: '<path d="M12 3.5s-6 6.6-6 10.5a6 6 0 0 0 12 0c0-3.9-6-10.5-6-10.5z"/>',
    olcer: '<path d="M4.5 16.5a7.5 7.5 0 1 1 15 0"/><path d="m12 16.5 3.5-5"/>',
    bayrak: '<path d="M5.5 20.5v-16"/><path d="M5.5 4.5h11l-2 3.5 2 3.5h-11"/>',
    anahtar: '<path d="M15 4.5a4.5 4.5 0 0 0-4.3 5.8L4.5 16.5v3h3l6.2-6.2A4.5 4.5 0 0 0 19.5 9l-2.7 2.7-2.5-.8-.8-2.5z"/>',
    uyari: '<path d="M12 4 21 19.5H3z"/><path d="M12 10v4.5M12 17h.01"/>',
    palet: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.3 0 1.8-.9 1.4-1.9-.5-1.2.3-2.4 1.6-2.4h1.7a3.8 3.8 0 0 0 3.8-3.8A8.6 8.6 0 0 0 12 3.5z"/><circle cx="7.8" cy="11" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="7.8" r="1"/>',
    yazici: '<path d="M6.5 8.5v-5h11v5"/><rect x="3.5" y="8.5" width="17" height="8" rx="1.6"/><path d="M6.5 14h11v6.5h-11z"/>',
    cerceve: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><rect x="12" y="11" width="6" height="6" rx="1"/>',
    sekiller: '<rect x="3.5" y="13" width="7.5" height="7.5" rx="1.4"/><circle cx="16.5" cy="16.7" r="3.8"/><path d="M12 3.5l4 7H8z"/>',
    indir: '<path d="M12 4.5v11M7.5 11l4.5 4.5 4.5-4.5"/><path d="M4.5 19.5h15"/>',
    boyut: '<path d="M14.5 4.5h5v5M9.5 19.5h-5v-5M19.5 4.5l-6 6M4.5 19.5l6-6"/>',
    kep: '<path d="m12 5 9.5 4.5L12 14 2.5 9.5z"/><path d="M6.5 11.5v4.3c0 1.3 2.5 2.7 5.5 2.7s5.5-1.4 5.5-2.7v-4.3"/>',
    dunya: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.5 3.5 5.3 3.5 8.5s-1.1 6-3.5 8.5c-2.4-2.5-3.5-5.3-3.5-8.5s1.1-6 3.5-8.5z"/>',
    deney: '<path d="M9.5 3.5h5M10.5 3.5v5.2L5.6 17.6a1.8 1.8 0 0 0 1.6 2.7h9.6a1.8 1.8 0 0 0 1.6-2.7L13.5 8.7V3.5"/><path d="M8 14.5h8"/>',
    sunum: '<rect x="3.5" y="4.5" width="17" height="11" rx="1.6"/><path d="M12 15.5v4M8.5 20.5h7"/>',
    saat: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 2M9.5 3.5h5"/>',
    defter: '<rect x="5.5" y="3.5" width="13" height="17" rx="1.8"/><path d="M9 3.5v17M11.5 8h4.5M11.5 11.5h4.5"/>',
    etiket: '<path d="M3.5 12.2V4.5h7.7l9.3 9.3-7.7 7.7z"/><circle cx="7.8" cy="8.8" r="1.3"/>',
    yapboz: '<path d="M4.5 8.5h3.6a2.1 2.1 0 1 1 3.8 0h3.6v3.6a2.1 2.1 0 1 1 0 3.8v3.6h-11z"/>',
    takvim: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    mikrofon: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
    proje: '<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    hesap: '<rect x="5" y="3.5" width="14" height="17" rx="2.2"/><path d="M8.5 7.5h7"/><path d="M8.7 12h.01M12 12h.01M15.3 12h.01M8.7 16h.01M12 16h.01M15.3 16h.01"/>',
    formul: '<path d="M14.5 4.5c-2.2-.4-3.4.8-3.7 3L9.6 17c-.3 2.2-1.6 3.2-3.6 2.6M7.5 10.5h7"/><path d="m15.5 13.5 4 5M19.5 13.5l-4 5"/>',
    ag: '<circle cx="6" cy="6.5" r="2.2"/><circle cx="18" cy="7.5" r="2.2"/><circle cx="11" cy="17.5" r="2.2"/><path d="M8.2 6.7l7.6.6M6.9 8.5l3.2 7M16.8 9.4l-4.5 6.3"/>',
    adim: '<path d="M4.5 18.5h4.5V14h4.5V9.5H18V5"/>',
    zincir: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    tumu: '<path d="m7 10 5 5 5-5"/><path d="M5 5h14"/>',
    kucult: '<path d="m15 6-6 6 6 6"/>',
    yildiz: '<path d="M12 3.2l2.7 5.5 6 .9-4.4 4.2 1.1 6L12 17l-5.4 2.8 1.1-6-4.4-4.2 6-.9z"/>',
    video: '<rect x="3.5" y="5" width="17" height="14" rx="2.4"/><path d="m10.3 9.2 4.8 2.8-4.8 2.8z" fill="currentColor"/>',
    izgara: '<path d="M3.5 8.5h17M3.5 15.5h17M8.5 3.5v17M15.5 3.5v17"/>',
    sicaklik: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>',
    kod: '<path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.2 5.5l-2.4 13"/>',
    kilit: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    kisiler: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.5 14.4a4.6 4.6 0 0 1 5.5 4.6"/>',
    cephe: '<path d="M3.5 16.5c3.5-5.5 13.5-5.5 17 0"/><path d="m7.2 12.7 1-3 2 2.2M13.8 11.9l2-2.2 1 3"/>',
    model: '<path d="m12 3.5 8 4.5v8L12 20.5 4 16V8z"/><path d="m4 8 8 4.5L20 8M12 12.5v8"/>',
    kaynak: '<path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h9"/><circle cx="18" cy="17.5" r="1.6"/>',
  };
  // yazı → simge (ilk eşleşen kazanır; özelden genele)
  const ANAHTAR = [
    [/atmosfer akademisi|^\W*akademi\b|ana sayfa|anasayfa/, 'ev'],
    [/araştırma/, 'deney'], [/içindekiler|başlıklar/, 'liste'], [/tam ekran/, 'tam'], [/koyu|tema/, 'ay'], [/^açık$|açık tema/, 'gunes'], [/hepsini aç|tümünü aç|hepsini kapat/, 'tumu'],
    [/^\W*ara\b|arama/, 'ara'], [/öbür site|kardeş/, 'siteler'],
    [/bulut ve yağış|yağış fiziği|bulut fiziği/, 'bulut'], [/hidrometeoroloji|hidroloji/, 'damla'], [/kimya/, 'deney'], [/akışkan|cfd\b/, 'girdap'], [/hava analizi|öngörü|sinoptik/, 'harita'],
    [/coğrafi bilgi|cbs\b|qgis/, 'katman'], [/ekonomi|economics/, 'grafik'],
    [/sınav atölye|atölye/, 'hedef'], [/vize hazırlı|hazırlık|vize/, 'kontrol'], [/elle harita|çizim|elle çiz/, 'kalem'],
    [/\([a-hı]\)\s*çözüm|çözümü|çözüm\b/, 'cozum'], [/soru çözüm|soru bankası/, 'soru'],
    [/söyle|konuş|anlat/, 'konusma'], [/sesli|seslendir|sesle/, 'ses'], [/neden/, 'ampul'], [/nereden|nerede|kaynak/, 'pusula'],
    [/gördük|göster|izle/, 'goz'], [/nasıl okunur|okuma|okunur|\boku\b/, 'kitap'], [/nasıl çalışır|mekanizma|ilke/, 'disli'],
    [/kendini dene|kendini sına|deneme|sına|quiz|test/, 'hedef'], [/soru gelirse|sık sorul|sorular|\bsoru|sss/, 'soru'],
    [/ingilizce|english|\ben\b|\btr\b|çeviri|dil\b/, 'dil'], [/pdf/, 'pdf'],
    [/uydu/, 'uydu'], [/radar/, 'radar'], [/sondaj|skew|meteogram|grafik|eğri|seri\b/, 'grafik'], [/synop|istasyon|rasat|gözlem/, 'istasyon'],
    [/rüzgâr|rüzgar|jet/, 'ruzgar'], [/yağış tahmini|bulut|yağış\b|yağmur/, 'bulut'], [/vortisite|girdap|adveksiyon/, 'girdap'],
    [/cephe/, 'cephe'], [/sıcaklık|kalınlık|termal/, 'sicaklik'],
    [/yer analizi|yer basıncı|basınç|izobar|hpa|seviye/, 'basinc'], [/yer kartı|konum|yer\b/, 'yer'],
    [/csv|tablo|liste\b/, 'tablo'], [/veri/, 'veri'],
    [/benzetim|çalıştır|başlat|oynat|prova|simülasyon|animasyon/, 'oynat'], [/uygulama/, 'siteler'],
    [/havza/, 'dag'], [/akış|debi|taşkın/, 'damla'], [/ölçer|ölçüm/, 'olcer'], [/parametre|ayar/, 'ayar'], [/kontrol|denetle/, 'tik'],
    [/kapanış|bitir|bitmiş|sonuç/, 'bayrak'], [/keşif|keşfet/, 'pusula'], [/kendin kur|proje kur|\bkur\b|kurulum/, 'anahtar'],
    [/hata|tuzak|dikkat/, 'uyari'], [/stil|renk|sembol/, 'palet'], [/baskı|düzen|sayfa düzeni/, 'yazici'], [/iç harita/, 'cerceve'],
    [/öğeler|şekil/, 'sekiller'], [/dışa aktar|indir|aktar/, 'indir'], [/boyut/, 'boyut'], [/sınıf|katman/, 'katman'],
    [/gerçek harita/, 'dunya'], [/laboratuvar|\blab\b|deney/, 'deney'], [/sunum|slayt|brifing/, 'sunum'], [/sınav prova|süre|zaman/, 'saat'],
    [/istanbul|iniş|şehir/, 'yer'], [/aralık|kasım|ekim|örneği/, 'takvim'], [/altın kural|kural/, 'yildiz'], [/\bsaat/, 'saat'],
    [/tabaka|düşey yapı|seviyeler|katlar/, 'katman'], [/kısım|bölüm \w\b/, 'adim'],
    [/harita/, 'harita'], [/ders\b|dersler|ders /, 'kep'],
    [/defter/, 'defter'], [/terim|sözlük|kavram/, 'etiket'], [/kalıp/, 'yapboz'], [/makale/, 'belge'], [/podcast/, 'mikrofon'],
    [/proje/, 'proje'], [/\bw\d|hafta|takvim|gün/, 'takvim'],
    [/formül|denklem|türetim|indis|pde|laplace|thomas|runge|euler|integrasyon|değişken|türev/, 'formul'],
    [/hesap|sayısal|matlab|sayı/, 'hesap'], [/openfoam|kod|program|uhem/, 'kod'], [/model|wrf|dns|les|rans/, 'model'],
    [/video/, 'video'], [/adım|aşama/, 'adim'], [/özet|tek sayfa|not/, 'belge'], [/iş bölümü|ekip|grup/, 'kisiler'],
    [/çalıştım|tamam/, 'tik'], [/kaynakça|referans/, 'kaynak'], [/kesişim|ilişki|zincir|bağ/, 'zincir'], [/kilit/, 'kilit'], [/gizlilik/, 'kilit'],
  ];
  const kucuk = (s) => String(s || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
  function sec(yazi) { const t = kucuk(yazi); if (!t) return ''; for (const [re, ad] of ANAHTAR) if (re.test(t)) return ad; return ''; }
  const kac = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function sim(ad, sinif) { return `<svg class="ab-ik${sinif ? ' ' + sinif : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${SIM[ad] || SIM.liste}</svg>`; }
  // eşleşmeyen yazı: baş harfli küçük rozet (harf CSS ::before ile — textContent'e karışmaz)
  function harf(yazi) { const t = String(yazi || ''); const m = /[A-Za-zÇĞİÖŞÜçğıöşü]/.exec(t) || /[0-9]/.exec(t); const h = (m ? m[0] : '•').toLocaleUpperCase('tr'); return `<span class="ab-ik ik-harf" data-h="${kac(h)}" aria-hidden="true"></span>`; }

  // ---------------------------------------------------------------- stil
  const CSS = `
:where(.ab-s){position:relative}
.ab-s .ab-et{position:absolute!important;left:0;top:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.ab-s[aria-selected=true] .ab-et,.ab-s.ab-acik .ab-et{position:static!important;width:auto;height:auto;clip-path:none}
.ab-ik-on.ab-s:not(.ab-ik-simge):is(.secik,.aktif,.etkin,.sec,[aria-pressed=true],[aria-current]:not([aria-current=false])) .ab-et{position:static!important;width:auto!important;height:auto!important;clip-path:none!important;overflow:visible!important}
.ab-ik-on.ab-s:not(.ab-ik-simge):is(.secik,.aktif,.etkin,.sec,[aria-pressed=true],[aria-selected=true],[aria-current]:not([aria-current=false]))>.ab-ik:first-child{margin-inline-end:.42em}
.ab-ik{width:1.15em;height:1.15em;flex:none;display:inline-block;vertical-align:-.2em;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.ab-ik-on>.ab-ik:first-child{margin-inline-end:.42em}
.ab-s>.ab-ik:first-child,.ab-s.ab-ik-on>.ab-ik:first-child{margin-inline-end:0}
.ab-ik.ik-harf{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;border:1.5px solid currentColor;border-radius:6px;font:700 .62em/1 system-ui,-apple-system,"Segoe UI",sans-serif;vertical-align:-.2em}
.ab-ik.ik-harf::before{content:attr(data-h)}
.ab-dah{position:relative;display:inline-flex;flex:none}
.ab-dah-dug{display:inline-flex;align-items:center;justify-content:center;min-width:40px;min-height:40px;padding:0 8px;border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;cursor:pointer}
.ab-dah-dug .ab-ik{width:22px;height:22px}
.ab-dah-dug:hover,.ab-dah-dug[aria-expanded=true]{background:color-mix(in srgb,currentColor 11%,transparent)}
.ab-dah-dug:focus-visible{outline:2px solid var(--ab-dah-vurgu,#1d5fd6);outline-offset:2px}
.ab-dah-ic{--ab-dah-zemin:#ffffff;--ab-dah-yazi:#111827;--ab-dah-soluk:#4b5563;--ab-dah-cizgi:#dfe4eb;--ab-dah-ust:rgba(29,95,214,.09);--ab-dah-vurgu:#1d5fd6;
  position:fixed;z-index:2147482000;min-width:230px;max-width:min(330px,calc(100vw - 16px));max-height:calc(100vh - 80px);overflow:auto;overscroll-behavior:contain;
  box-sizing:border-box;padding:6px;border-radius:14px;background:var(--ab-dah-zemin);color:var(--ab-dah-yazi);border:1px solid var(--ab-dah-cizgi);
  box-shadow:0 14px 34px rgba(15,23,42,.18);font:500 15px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,"Inter",sans-serif;text-align:left}
.ab-dah-ic[hidden]{display:none!important}
html[data-theme=dark] .ab-dah-ic,html.dark .ab-dah-ic,html.koyu .ab-dah-ic,body.koyu .ab-dah-ic,html[data-tema=koyu] .ab-dah-ic,body.dark .ab-dah-ic{--ab-dah-zemin:#1b1f27;--ab-dah-yazi:#e8ebf1;--ab-dah-soluk:#b6bdc9;--ab-dah-cizgi:#353b47;--ab-dah-ust:rgba(130,170,255,.16);--ab-dah-vurgu:#8fb4ff;color-scheme:dark}
.ab-dah-ic :is(a,button){display:flex!important;align-items:center;justify-content:flex-start!important;gap:10px;width:100%;min-height:42px;margin:0;padding:8px 10px!important;box-sizing:border-box;border:0!important;border-radius:9px!important;
  background:none!important;box-shadow:none!important;color:inherit!important;font:inherit!important;text-align:left;text-decoration:none!important;cursor:pointer;white-space:normal;opacity:1!important;transform:none!important;position:static!important;
  width:100%!important;height:auto!important;max-width:none!important}
.ab-dah-ic :is(a,button):hover,.ab-dah-ic :is(a,button):focus-visible{background:var(--ab-dah-ust)!important;outline:none}
.ab-dah-ic :is(a,button) .ab-et{position:static!important;width:auto!important;height:auto!important;clip-path:none!important;overflow:visible!important}
.ab-dah-ic :is(a,button)>svg:first-child,.ab-dah-ic .ab-ik{width:20px!important;height:20px!important;flex:none;margin:0!important}
.ab-dah-ic :is(a,button)>span:not(.ab-et):not(.ab-dah-yan){display:inline;flex:1 1 auto}
.ab-dah-ic :is(a,button)>.ab-et{flex:1 1 auto}
.ab-dah-ic kbd{margin-left:auto;font:12px ui-monospace,monospace;color:var(--ab-dah-soluk);border:1px solid var(--ab-dah-cizgi);border-radius:5px;padding:0 5px}
.ab-dah-ic .ab-dah-yan{margin-left:auto;color:var(--ab-dah-soluk);font-size:13px}
.ab-dah-ic hr{border:0;border-top:1px solid var(--ab-dah-cizgi);margin:5px 4px}
.ab-dah-ic [hidden]{display:none!important}
.ab-dah-ic .ab-ic-alt{padding-left:26px!important;font-size:.93em!important;color:var(--ab-dah-soluk)!important}
.ab-dah-alt>div{padding-left:14px}
.ab-dah-alt>div[hidden]{display:none!important}
.ab-dah-alt>button .ab-dah-ok{margin-left:auto!important;width:16px!important;height:16px!important;transition:transform .15s}
.ab-dah-alt>button[aria-expanded=true] .ab-dah-ok{transform:rotate(90deg)}
@media (prefers-reduced-motion:reduce){.ab-dah-alt>button .ab-dah-ok{transition:none}}
`;
  function stilKoy() { if (d.getElementById('ab-alt-cubuk-stil')) return; const s = d.createElement('style'); s.id = 'ab-alt-cubuk-stil'; s.textContent = CSS; (d.head || d.documentElement).appendChild(s); }
  stilKoy();

  // ---------------------------------------------------------------- simge doldurma
  // kip: 'yanina' (simge + görünür yazı) · 'sekme' (simge; yazı .ab-et içinde, yalnız seçili / etkin öğede görünür) · 'simge' (hep yalnız simge)
  const SECICI = []; // { s, kip, ad }
  const GORSEL = 'svg, img, canvas, picture, video, .ab-ik';
  const SAYI = /^[\s\d/·.,:%+()–-]*$/;
  const SAYAC = '.say, .sayi, .sayac, .rozet, .ab-say, .toc-say, .kat-n, kbd';
  // simge, sayaç rozeti, yalnız sayı: etiket yazısına girmez
  const disari = (n) => n.nodeType === 1 && (n.matches(GORSEL) || n.matches(SAYAC) || SAYI.test(n.textContent || ''));
  function etiketle(el) {
    if (el.querySelector(':scope>.ab-et')) return;
    const et = d.createElement('span'); et.className = 'ab-et';
    for (const n of [...el.childNodes]) {
      if (disari(n)) continue;
      if (n.nodeType === 3 && !n.textContent.trim()) continue;
      et.appendChild(n);
    }
    if (et.textContent.trim()) el.insertBefore(et, el.firstChild);
  }
  // öğenin adı: yalnız etiket yazısı (sayaç rozeti «3», simge, sondaki ok dışarıda) → aria-label, ipucu ve simge seçimi bundan
  function etiketYazi(el) {
    const et = el.querySelector(':scope>.ab-et');
    const t = et ? et.textContent : [...el.childNodes].filter((n) => n.nodeType === 3 || (n.nodeType === 1 && !disari(n))).map((n) => n.textContent).join(' ');
    return String(t || '').replace(/\s+/g, ' ').trim().replace(/\s*[→›↗»]\s*$/, '').replace(/^[←‹«]\s*/, '');
  }
  const SERIT = new Set(); // bu taramada simgesi konan simge / sekme kipli öğelerin ebeveynleri
  function doldur(el, kip, zorla) {
    if (!el || el.nodeType !== 1) return;
    kip = kip || el.getAttribute('data-ik-kip') || 'yanina';
    const gorsel = el.querySelector(GORSEL);
    // görseli zaten var (ya da biz koyduk): yanina kipinde dokunma; simge / sekme kipinde yazısı .ab-et'e sarılmadıysa yalnız sar (kendi simgesi kalır)
    if (gorsel && (kip === 'yanina' || el.querySelector(':scope>.ab-et') || el.classList.contains('ab-s') || el.classList.contains('ab-ik-yaz'))) return;
    const ad0 = zorla || el.getAttribute('data-ik');
    const yazi = etiketYazi(el) || (el.textContent || '').replace(/\s+/g, ' ').trim();
    const ad = ad0 && ad0 !== 'oto' ? ad0 : (sec(yazi) || sec(el.getAttribute('aria-label') || el.title || ''));
    if (kip !== 'yanina') {
      etiketle(el); el.classList.add('ab-s');
      // ad, sarıldıktan SONRA etiketten kurulur (sayaç rozeti ada yapışmaz: «Gördüklerim3» değil «Gördüklerim»)
      const et = etiketYazi(el);
      if ((!el.getAttribute('aria-label') || el.dataset.ikAl === '1') && et) { el.setAttribute('aria-label', et); el.dataset.ikAl = '1'; }
      if (kip === 'simge') el.classList.add('ab-ik-simge');
      if (!gorsel && el.parentElement) SERIT.add(el.parentElement);
    }
    if (!gorsel) {
      const var_ = ad && SIM[ad];
      el.insertAdjacentHTML('afterbegin', var_ ? sim(ad) : harf(yazi || el.getAttribute('aria-label') || ''));
      el.dataset.ikAd = var_ ? ad : 'h:' + ((el.querySelector('.ik-harf') || {}).dataset || {}).h;
    }
    el.classList.add('ab-ik-on'); el.dataset.ikOk = '1';
  }
  // Aynı şeritte iki öğeye aynı simge düştüyse simge öğeleri ayırt etmiyor: o şeridin yazıları hep görünür kalır
  // (.ab-s kalkar → yazı simgenin yanında; .ab-ik-yaz işaret). Ayırt eden simge sitenin işi (data-ik); bu yalnız güvenlik ağı.
  function seritDenetle() {
    for (const p of SERIT) {
      const L = [...p.children].filter((c) => c.dataset && c.dataset.ikAd && (c.classList.contains('ab-s') || c.classList.contains('ab-ik-yaz')));
      const adlar = L.map((c) => c.dataset.ikAd);
      if (L.length > 1 && new Set(adlar).size < adlar.length) L.forEach((c) => { c.classList.remove('ab-s'); c.classList.add('ab-ik-yaz'); });
    }
    SERIT.clear();
  }
  function tara(kok) {
    const k = kok && kok.querySelectorAll ? kok : d;
    k.querySelectorAll('[data-ik]').forEach((el) => doldur(el));
    for (const o of SECICI) { try { k.querySelectorAll(o.s).forEach((el) => doldur(el, o.kip, o.ad)); } catch (e) { /* bozuk seçici */ } }
    if (SERIT.size) seritDenetle();
  }
  let planli = false;
  const planla = () => { if (planli) return; planli = true; (window.requestAnimationFrame || setTimeout)(() => { planli = false; tara(d); }); };
  // oto('.a, .b') · oto(['.sekme-b', 'sekme']) · oto(['.geri', 'simge', 'geri'])
  function oto(x) {
    if (!x) return;
    const [s, kip, ad] = Array.isArray(x) ? x : [x];
    String(s).split(',').map((y) => y.trim()).filter(Boolean).forEach((y) => { if (!SECICI.some((o) => o.s === y)) SECICI.push({ s: y, kip: kip || 'yanina', ad: ad || '' }); });
    planla();
  }
  (Array.isArray(window.__abAltOto) ? window.__abAltOto : []).forEach(oto);
  window.__abAltOto = { push: (...x) => { x.forEach(oto); return SECICI.length; } };
  try { new MutationObserver((ml) => { for (const m of ml) if (m.addedNodes.length || m.type === 'characterData') { planla(); return; } }).observe(d.documentElement, { childList: true, subtree: true }); } catch (e) { /* eski tarayıcı */ }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', () => tara(d), { once: true }); else tara(d);

  // ---------------------------------------------------------------- «⋯» listesi
  let ACIK = null; // { kap, dug, ic }
  let SON = null;  // en son açılan liste { kap, dug } (içindekiler yedeği onun altına açılır)
  const gorunur = (x) => !!(x.getClientRects().length) && !x.closest('[hidden]');
  const satirlar = (ic) => [...ic.querySelectorAll('a[href], button')].filter(gorunur);
  function yerles(dug, ic) {
    const r = dug.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    ic.style.maxHeight = Math.max(160, H - r.bottom - 14) + 'px';
    const w = Math.min(ic.offsetWidth || 260, W - 16);
    let x = r.right - w; if (x < 8) x = Math.min(Math.max(8, r.left), W - w - 8);
    ic.style.left = Math.round(x) + 'px'; ic.style.top = Math.round(r.bottom + 6) + 'px';
  }
  function kapat(odakGeri) {
    if (!ACIK) return; const { dug, ic, kap } = ACIK; ACIK = null;
    ic.hidden = true; dug.setAttribute('aria-expanded', 'false'); kap.classList.remove('ab-dah-acik');
    if (odakGeri) try { dug.focus({ preventScroll: true }); } catch (e) { /* yok */ }
  }
  function ac(kap, klavye) {
    const dug = kap.querySelector('.ab-dah-dug'); let ic = kap.__abIc || kap.querySelector('.ab-dah-ic'); if (!dug || !ic) return;
    if (ACIK && ACIK.kap === kap) { kapat(true); return; }
    kapat(false);
    if (!kap.__abIc) { kap.__abIc = ic; ic.__abKap = kap; if (!ic.id) ic.id = 'ab-dah-' + Math.random().toString(36).slice(2, 8); dug.setAttribute('aria-controls', ic.id); d.body.appendChild(ic); }
    icSatirDuzen(ic);
    ic.hidden = false; dug.setAttribute('aria-expanded', 'true'); kap.classList.add('ab-dah-acik');
    ACIK = { kap, dug, ic }; SON = { kap, dug }; yerles(dug, ic);
    try { kap.dispatchEvent(new CustomEvent('abdah-ac', { bubbles: true })); } catch (e) { /* yok */ }
    const L = satirlar(ic); if (klavye && L[0]) L[0].focus({ preventScroll: true });
  }
  d.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? e.target : null; if (!t) return;
    const dug = t.closest('.ab-dah-dug');
    // çift tık = tek tık: aynı tıklama dizisinin ikinci tıkı açık listeyi kapatmaz (ortak çift tık süzgeci olmayan sayfalarda da)
    if (dug) { const kap = dug.closest('.ab-dah'); if (kap) { e.preventDefault(); if (e.detail >= 2 && ACIK && ACIK.kap === kap) return; ac(kap, e.detail === 0); } return; }
    const altD = t.closest('.ab-dah-alt>button');
    if (altD) { const alt = altD.parentElement.querySelector(':scope>div'); const a = altD.getAttribute('aria-expanded') !== 'true'; altD.setAttribute('aria-expanded', String(a)); if (alt) alt.hidden = !a; if (ACIK) yerles(ACIK.dug, ACIK.ic); return; }
    if (!ACIK) return;
    // satıra basınca o liste kapanır (satır bu arada başka bir liste açtıysa — ör. içindekiler yedeği — ona dokunulmaz)
    if (ACIK.ic.contains(t)) { if (t.closest('a[href], button')) { const a = ACIK; setTimeout(() => { if (ACIK === a) kapat(false); }, 0); } return; }
    kapat(false);
  });
  d.addEventListener('keydown', (e) => {
    if (!ACIK) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(true); return; }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) { if (e.key === 'Tab' && !ACIK.ic.contains(d.activeElement)) kapat(false); return; }
    const L = satirlar(ACIK.ic); if (!L.length) return;
    const i = L.indexOf(d.activeElement); e.preventDefault();
    L[e.key === 'Home' ? 0 : e.key === 'End' ? L.length - 1 : (i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length].focus({ preventScroll: true });
  }, true);
  addEventListener('resize', () => { if (ACIK) kapat(false); });
  addEventListener('scroll', (e) => { if (ACIK && !(e.target instanceof Node && ACIK.ic.contains(e.target))) kapat(false); }, { capture: true, passive: true });

  // JS ile kurulum: ogeler → .ab-dah öğesi (yerine koymak sitenin işi)
  function satir(o) {
    if (o === '-' || (o && o.ayrac)) return d.createElement('hr');
    if (o.alt) {
      const k = d.createElement('div'); k.className = 'ab-dah-alt';
      const b = d.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.setAttribute('aria-expanded', 'false');
      b.innerHTML = `${sim(o.sim || 'siteler')}<span>${kac(o.ad)}</span><svg class="ab-ik ab-dah-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg>`;
      const ic = d.createElement('div'); ic.hidden = true; o.alt.forEach((x) => ic.appendChild(satir(x)));
      k.append(b, ic); return k;
    }
    if (o.el) { const el = o.el; el.setAttribute('role', 'menuitem'); el.classList.remove('ab-s'); if (o.sim && !el.querySelector('svg')) el.insertAdjacentHTML('afterbegin', sim(o.sim)); return el; }
    const el = d.createElement(o.href ? 'a' : 'button'); el.setAttribute('role', 'menuitem');
    if (o.href) { el.href = o.href; if (o.yeni) { el.target = '_blank'; el.rel = 'noopener'; } } else el.type = 'button';
    if (o.sinif) el.className = o.sinif;
    if (o.id) el.id = o.id;
    el.innerHTML = `${sim(o.sim || sec(o.ad) || 'liste')}<span>${kac(o.ad)}</span>${o.yeni ? '<span class="ab-dah-yan" aria-hidden="true">↗</span>' : ''}${o.tus ? `<kbd>${kac(o.tus)}</kbd>` : ''}`;
    if (o.tik) el.addEventListener('click', (e) => { o.tik(e); });
    // içindekiler satırı: açılacak bir içindekiler yoksa liste açılırken gizlenir (ölü satır olmaz); o.icYedek = sitenin kendi çekmecesi var
    if (!o.href && (o.ic || kucuk(o.ad) === 'içindekiler')) { el.setAttribute('data-ab-ic-satir', o.icYedek ? 'yedek' : '1'); }
    return el;
  }
  // liste açılmadan: içindekiler satırı yalnız açacak bir şey varsa görünür; baştaki / art arda gelen ayraç gizlenir
  function icSatirDuzen(ic) {
    const S = ic.querySelectorAll('[data-ab-ic-satir]');
    if (S.length) { const v = icVar(); S.forEach((x) => { x.hidden = !(v || x.getAttribute('data-ab-ic-satir') === 'yedek'); }); }
    let once = null;
    for (const c of ic.children) {
      if (c.tagName === 'HR') { c.hidden = !once || once.tagName === 'HR'; if (!c.hidden) once = c; continue; }
      if (!c.hidden) once = c;
    }
    if (once && once.tagName === 'HR') once.hidden = true;
  }
  function dah(ogeler, sc) {
    sc = sc || {};
    const kap = d.createElement('div'); kap.className = 'ab-dah' + (sc.sinif ? ' ' + sc.sinif : '');
    const ad = sc.ad || 'Öbür seçenekler';
    kap.innerHTML = `<button type="button" class="ab-s ab-dah-dug" aria-haspopup="menu" aria-expanded="false" aria-label="${kac(ad)}">${sim('dah')}<span class="ab-et">${kac(ad)}</span></button>`;
    const ic = d.createElement('div'); ic.className = 'ab-dah-ic'; ic.setAttribute('role', 'menu'); ic.setAttribute('aria-label', ad); ic.hidden = true;
    (ogeler || []).filter(Boolean).forEach((o) => ic.appendChild(satir(o)));
    kap.appendChild(ic);
    return kap;
  }
  // ---------------------------------------------------------------- İçindekiler satırı
  // Sıra: (1) ortak sağ kenar çizgileri (sade.js) gerçekten açılabiliyorsa (etkin, kapalı değil, en az bir çizgi) onlar;
  // (2) sitenin verdiği yedek (sol bölüm listesi çekmecesi; false dönerse yok sayılır); (3) ikisi de yoksa sayfanın h2 / h3
  // başlıklarından kısa liste («⋯» listesi biçiminde, aynı düğmenin altında). Açacak bir şey yoksa satır listede görünmez (icSatirDuzen).
  function sadeHazir() {
    const s = window.__abSade; if (!s || s.kapali || s.icEtkin === false || typeof s.ac !== 'function') return false;
    try { return s.durum ? s.durum().n > 0 : true; } catch (e) { return true; }
  }
  function sadeAc() { if (!sadeHazir()) return false; try { return window.__abSade.ac() !== false; } catch (e) { return false; } }
  function basliklar() {
    const L = [...d.querySelectorAll('h2, h3')].filter((h) => {
      if (!(h.textContent || '').trim() || h.closest('nav, aside, footer, dialog, [hidden], .ab-dah-ic, [class*="ab-ic"]')) return false;
      const hd = h.closest('header'); if (hd && !hd.closest('main, article, section')) return false;   // sayfa başlığı değil
      return h.getClientRects().length > 0 || !!h.closest('details');                                  // kapalı açılırdaki başlık da sayılır
    });
    return L.length > 40 ? L.filter((h) => h.tagName === 'H2') : L;
  }
  const icVar = () => sadeHazir() || basliklar().length >= 2;
  let YEDEK = null;
  function basGit(h) {
    for (let x = h.closest('details'); x; x = x.parentElement && x.parentElement.closest('details')) x.open = true;
    const az = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    try { h.scrollIntoView({ block: 'start', behavior: az ? 'auto' : 'smooth' }); } catch (e) { h.scrollIntoView(); }
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    try { h.focus({ preventScroll: true }); } catch (e) { /* yok */ }
  }
  function basPanel() {
    const L = basliklar(); const s = SON;
    if (L.length < 2 || !s || !s.dug || !s.dug.isConnected) return false;
    if (!YEDEK) {
      YEDEK = d.createElement('div'); YEDEK.className = 'ab-dah-ic ab-ic-yedek'; YEDEK.id = 'ab-ic-yedek';
      YEDEK.setAttribute('role', 'menu'); YEDEK.setAttribute('aria-label', 'İçindekiler'); YEDEK.hidden = true; d.body.appendChild(YEDEK);
    }
    YEDEK.textContent = '';
    L.forEach((h) => {
      const b = d.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); if (h.tagName === 'H3') b.className = 'ab-ic-alt';
      const sp = d.createElement('span'); sp.textContent = h.textContent.replace(/\s+/g, ' ').trim().slice(0, 90); b.appendChild(sp);
      b.addEventListener('click', () => basGit(h));
      YEDEK.appendChild(b);
    });
    kapat(false);
    YEDEK.hidden = false; s.dug.setAttribute('aria-expanded', 'true'); s.kap.classList.add('ab-dah-acik');
    ACIK = { kap: s.kap, dug: s.dug, ic: YEDEK }; yerles(s.dug, YEDEK);
    const f = YEDEK.querySelector('button'); if (f) try { f.focus({ preventScroll: true }); } catch (e) { /* yok */ }
    return true;
  }
  function icindekiler(geri) {
    if (sadeAc()) return true;
    if (typeof geri === 'function') { let r; try { r = geri(); } catch (e) { r = false; } if (r !== false) return true; }
    if (basliklar().length < 2) return false;
    setTimeout(basPanel, 0);   // satırın kendi listesi kapandıktan sonra (o satırın kapatma zamanlayıcısı bu listeye dokunmaz)
    return true;
  }

  window.AbAltCubuk = { sim, sec, dah, oto, tara, kapat: () => kapat(false), icindekiler, icVar, SIM };
  try { d.dispatchEvent(new CustomEvent('abaltcubuk-hazir')); } catch (e) { /* yok */ }
})();
