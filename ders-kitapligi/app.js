/* Ders Kitaplığı — kitaplık, PDF ile eş zamanlı soru görünümü, konu çekmecesi.
   Adres biçimi (hepsi paylaşılabilir, tarayıcının Geri tuşu çalışır):
     #                         kitaplık
     #mto342e                  kitabın son bakılan sorusu
     #mto342e/S3               soru
     #mto342e/bol/K1-THETA-TV  bölümün konu sayfaları
     #mto342e/S3/k/theta/ispat soru açıkken konu çekmecesi (kavram · parça)
     #mto342e/S3/k/_atlas      çekmecede kitabın atlası (· /k/_bol/<id> bölüm · /k/_sozluk[/<en>[~<en2>]] sözlük)
     DK323 (kimya / hesap verisi olan kitapta): /k/_tur[/<id>] · /k/_tepkime[/<id>] · /k/_dongu[/<id>] · /k/_hesap[/<araç>[/<hazır>]]
                               · kavram parçaları /k/<kavram>/kimya · /k/<kavram>/hesap[/<araç>]  */
(function () {
  const $ = (s, k = document) => k.querySelector(s);
  const GOMULU = (() => { try { return new URLSearchParams(location.search).has('gomulu'); } catch (e) { return false; } })(); // ETK4 BALON: gömülü kip
  if (GOMULU) document.documentElement.classList.add('dk-gomulu');
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const kac = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PARCA = [['tanim', 'Tanım'], ['diyagram', 'Diyagram'], ['formul', 'Formül · terimler'], ['ispat', 'Türetim'], ['anim', 'Animasyon'], ['kod', 'Kod']];
  const PAD = Object.fromEntries(PARCA);
  const PNK = GOMULU && /[?&]pn=1(&|$)/.test(location.search); // ETK6: ayrı pencere içindeki gömülü görünüm
  if (PNK) document.documentElement.classList.add('etk6-pn');
  if ((!GOMULU && document.getElementById('ck-dah')) || PNK) document.documentElement.classList.add('etk6-sade'); // eski index.html önbellekteyse sade kip açılmaz // ETK6 SADE: çekmece başlığı sade (site.css «ETK6 SADE» bloğu; gömülü kipte araç satırı yok → eski düzen)
  const sakla = (a, v) => { try { localStorage.setItem(a, v); } catch (e) { /* depolama kapalı */ } };
  const oku = (a) => { try { return localStorage.getItem(a); } catch (e) { return null; } };
  const ana = $('#ana');
  let animTutucu = null;
  /* tam ekran Esc / T / HUD «İçindekiler»: ortak içindekiler (sade.js) Esc'i ve dışarı basışı pencere yakalama aşamasında işler ve
     app.js'ten SONRA yüklenir → panelin (ve ortak menünün) o anki durumu, ondan önce çalışan bu erken olay bağlarında okunur.
     Esc yalnız açık olanı kapatır (tam ekran sürer); T / HUD düğmesi içindekileri aç / kapat yapar. */
  let escOnce = null, hudIcOnce = null;
  const icAcikMi = () => { try { const S = window.__abSade; return !!(S && S.icEtkin !== false && typeof S.durum === 'function' && S.durum().acik); } catch (e) { return false; } };
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { let m = false; try { m = !!(window.AbMenu && window.AbMenu.acik); } catch (x) { m = false; } escOnce = { e, ic: icAcikMi(), menu: m }; } }, true);
  addEventListener('pointerdown', (e) => { hudIcOnce = e.target && e.target.closest && e.target.closest('#hud [data-k=ic]') ? icAcikMi() : null; }, { capture: true, passive: true });

  /* ---------- tema ---------- */
  // ESZ KABUK: tema düğmesi çubukta durmaz; «⋯» listesinin satırıdır (#tema her çizimde yeniden kurulur → tık belge düzeyinde yakalanır)
  const temaKoyu = () => document.documentElement.dataset.theme === 'dark';
  const temaYaz = () => { const b = $('#tema'); if (b) { const k = temaKoyu(); b.innerHTML = `${sim(k ? 'gunes' : 'ay')}<span>${k ? 'Açık tema' : 'Koyu tema'}</span>`; b.setAttribute('aria-pressed', String(k)); } }; // KURAL 27: satır simgeli
  document.addEventListener('click', (e) => {
    if (!e.target.closest || !e.target.closest('#tema')) return;
    const koyu = !temaKoyu();
    if (koyu) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme;
    sakla('dk:tema', koyu ? 'koyu' : 'acik'); temaYaz();
  });

  /* ---------- veri yükleme ---------- */
  const bekleyen = {};
  function yukle(kid) {
    if (window.DK && window.DK[kid]) return Promise.resolve(window.DK[kid]);
    if (bekleyen[kid]) return bekleyen[kid];
    bekleyen[kid] = new Promise((ok, red) => {
      const s = document.createElement('script'); s.src = `veri/${kid}.js`;
      s.onload = () => (window.DK && window.DK[kid] ? ok(window.DK[kid]) : red(new Error('veri yok')));
      s.onerror = () => red(new Error('veri yüklenemedi'));
      document.head.append(s);
    });
    return bekleyen[kid];
  }
  /* telefonda şekil ekrana sığınca yazılar küçülür: «büyüt» şekli okunur genişliğe çıkarır, yana ötelenerek gezilir (tercih hatırlanır) */
  function buyutDugmesi() {
    const kap = $('#ck-sekil');
    if (!kap || !kap.querySelector('svg') || !matchMedia('(max-width:760px)').matches) return;
    let acik = false;
    try { acik = localStorage.getItem('dk:buyut') === '1'; } catch (e) { /* depolama kapalı */ }
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'kucuk buyut';
    const uygula = () => { kap.classList.toggle('buyuk', acik); b.textContent = acik ? '⤡ Ekrana sığdır' : '⤢ Şekli büyüt (yazılar okunur)'; b.setAttribute('aria-pressed', String(acik)); };
    b.addEventListener('click', () => { acik = !acik; try { localStorage.setItem('dk:buyut', acik ? '1' : '0'); } catch (e) { /* depolama kapalı */ } uygula(); });
    kap.after(b); uygula(); // ETK6 SADE: düğme şeklin ALTINDA (şekil panelin tepesinden başlar)
  }
  /* ---------- ETK6 AYRI PENCERE (28 Kas): diyagram / animasyon / formül bloğunda «ayrı pencerede aç» simgesi → ../ortak/pencere.js
     (AbPencere) içinde blok AYNI işleyişle yeniden çizilir (DOM taşınmaz), sürgü / seçim durumu aktarılır; kavram değişse de pencere kalır. ---------- */
  function terimSecKur(kok, P, K, k) {
    const sec = (j) => {
      const t = P.terimler[j];
      $$('.terim-list button', kok).forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.t === j)));
      $$('.formul-kap .on', kok).forEach((e) => e.classList.remove('on'));
      $$(`.formul-kap .${CSS.escape(t.id)}`, kok).forEach((e) => e.classList.add('on'));
      const kk = $('.terim-kart', kok); if (!kk) return; kk.hidden = false;
      const X = ftKartEk(K, k, t); // ESZ3 E5: İngilizce ad + «Soruda nasıl geçer»
      kk.innerHTML = `<b style="font-size:20px">${kac(t.sembol)}</b> — ${kac(t.ad)}${X.en}<dl><dt>Birim</dt><dd>${kac(t.birim)}</dd><dt>Anlamı</dt><dd>${t.anlam || ''}</dd>${t.tipik ? `<dt>Tipik değer</dt><dd>${kac(t.tipik)}</dd>` : ''}</dl>${X.so}`;
      kk.dataset.j = String(j);
    };
    $$('.terim-list button', kok).forEach((x) => x.addEventListener('click', () => sec(+x.dataset.t)));
    if ((P.terimler || []).length) sec(0);
    // terim sözlüğü sonradan gelirse açık kart yeniden yazılır (İngilizce ad için)
    if (K && terimVar(K) && !TV[K.id]) terimYukle(K).then(() => { const kk = $('.terim-kart', kok); if (kk && kk.isConnected && kk.dataset.j != null) sec(+kk.dataset.j); });
  }
  let pnSoz = null;
  const pnYukle = () => window.AbPencere ? Promise.resolve(window.AbPencere) : (pnSoz = pnSoz || new Promise((coz) => { const s = document.createElement('script'); s.src = '../ortak/pencere.js?v=1'; s.async = true; s.onload = () => coz(window.AbPencere || null); s.onerror = () => { pnSoz = null; coz(null); }; document.head.appendChild(s); }));
  const PN_IK = '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="7.5" width="13" height="13" rx="2.2"/><path d="M10 3.5h10.5V14"/></svg>';
  function pnSimge(kap, ac, ad = 'Ayrı pencerede aç') {
    if (!kap || $(':scope > .pn-ac', kap)) return;
    if (kap.matches('[data-tex]')) { // formül kutusu sonradan yeniden doldurulur (texDoldur) → simge kardeşte, ince sarmalayıcıda
      if (kap.parentElement && kap.parentElement.classList.contains('pn-sar')) kap = kap.parentElement;
      else { const sr = document.createElement('div'); sr.className = 'pn-sar'; kap.before(sr); sr.appendChild(kap); kap = sr; }
      if ($(':scope > .pn-ac', kap)) return;
    }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pn-ac'; b.innerHTML = PN_IK; b.setAttribute('aria-label', ad); b.title = ad;
    b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); ac(); });
    kap.classList.add('pn-kap'); kap.appendChild(b);
  }
  // sürgü / seçim / onay kutusu durumunu sırasıyla kaynaktan hedefe aktar (iki çizim aynı denetimleri aynı sırayla üretir)
  function durumAktar(kaynak, hedef) {
    if (!kaynak || !hedef) return;
    const A = $$('input, select', kaynak), B = $$('input, select', hedef);
    A.forEach((a, i) => { const b = B[i]; if (!b || b.type !== a.type || b.tagName !== a.tagName) return; if (a.type === 'checkbox' || a.type === 'radio') { if (b.checked === a.checked) return; b.checked = a.checked; } else { if (b.value === a.value) return; b.value = a.value; } b.dispatchEvent(new Event('input', { bubbles: true })); b.dispatchEvent(new Event('change', { bubbles: true })); });
    const sa = $$('[aria-pressed=true]', kaynak).map((x) => $$('[aria-pressed]', kaynak).indexOf(x)), sb = $$('[aria-pressed]', hedef);
    if (sa.length && sb.length && sa.some((i) => sb[i] && sb[i].getAttribute('aria-pressed') !== 'true')) sa.forEach((i) => { if (sb[i] && sb[i].getAttribute('aria-pressed') !== 'true') sb[i].click(); });
  }
  function karelerKur(kap, P, j0) {
    const n = P.kareler.length;
    const kare = (j) => { kap.innerHTML = `<div class="kare-gez"><button type="button" class="kucuk" data-y="-1" ${j === 0 ? 'disabled' : ''}>‹ Önceki</button><b>${j + 1} / ${n}</b><button type="button" class="dugme" data-y="1" ${j === n - 1 ? 'disabled' : ''}>Sonraki ›</button></div><div class="sekil-kap pn-sekil"></div>${P.kareler[j].html || ''}`; const kk = P.kareler[j]; if (window.Sekil[kk.sekil]) window.Sekil[kk.sekil]($('.pn-sekil', kap), kk.ayar || {}); $$('[data-y]', kap).forEach((b) => { b.onclick = () => kare(j + +b.dataset.y); }); };
    kare(Math.max(0, Math.min(n - 1, j0 || 0)));
  }
  const pnYer = () => { const r = ck.hidden ? null : ck.getBoundingClientRect(); return r && r.left > innerWidth * 0.35 ? 'sol' : 'sag'; }; // pencere yan paneli örtmesin
  function pnBlok(K, k, parca, kaynak, j) {
    const P = (k.parcalar || {})[parca]; if (!P) return;
    pnYukle().then((AP) => {
      if (!AP) return;
      AP.ac({
        anahtar: `dk:${K.id}/${k.id}/${parca}`, baslik: `${k.sembol} · ${k.ad} · ${PAD[parca] || parca}`, yer: pnYer(),
        ciz: (kap) => {
          kap.classList.add('pn-govde'); kap.dataset.abKavram = k.id; // terim çözücüsü: pencere içindeki formülün kavramı
          if (parca === 'formul') { kap.innerHTML = `<div class="formul-kap" data-tex="${P.tex}"></div><div class="terim-list">${(P.terimler || []).map((t, i) => `<button type="button" aria-pressed="false" data-t="${i}">${kac(t.sembol)}</button>`).join('')}</div><div class="terim-kart" hidden></div>`; texDoldur(kap, K); glifDuzelt(kap); terimSecKur(kap, P, K, k); const si = kaynak ? $$('.terim-list button', kaynak).findIndex((b) => b.getAttribute('aria-pressed') === 'true') : -1; if (si > 0 && $$('.terim-list button', kap)[si]) $$('.terim-list button', kap)[si].click(); return null; }
          if (parca === 'anim' && P.kareler) { karelerKur(kap, P, j); return null; }
          kap.innerHTML = '<div class="sekil-kap pn-sekil"></div>';
          const el = $('.pn-sekil', kap); let t = null;
          if (parca === 'anim' && P.modul && window.Anim[P.modul]) t = window.Anim[P.modul](el, P.ayar || {});
          else if (window.Sekil[P.sekil]) window.Sekil[P.sekil](el, P.ayar || {});
          durumAktar(kaynak, kap);
          return t && t.dur ? { dur: () => t.dur() } : null;
        },
      });
    });
  }
  // o anki çekmece görünümü (kavram parçası, terim kartı, mercek …) ayrı pencerede: diyagram / animasyon / formül → temiz blok, gerisi gömülü görünüm
  function pnGorunum(tam) {
    if (!ckDurum) return;
    const { K, kPart } = ckDurum, [bas, p = 'tanim'] = kPart.split('/'), k = !bas.startsWith('_') ? kavramBul(K, bas) : null;
    if (!tam && k && ['diyagram', 'anim', 'formul'].includes(p) && (k.parcalar || {})[p]) { const kay = p === 'formul' ? $('.formul-kap', ckIc)?.parentElement : $('#ck-sekil'); pnBlok(K, k, p, kay, 0); return; }
    const ad = (($('#ck-baslik') || {}).firstChild || {}).textContent || kPart;
    pnYukle().then((AP) => { if (AP) AP.ac({ anahtar: `dk:g:${K.id}/${kPart}`, baslik: String(ad).trim(), yer: pnYer(), url: `${location.pathname}?gomulu=1&pn=1#${K.id}/k/${kPart}` }); });
  }
  const texDoldur = (kok, K) => $$('[data-tex]', kok).forEach((e) => { const v = K.svg[+e.dataset.tex]; e.innerHTML = (typeof v === 'number' ? K.svg[v] : v) || ''; });
  // ETK3 MOBIL: geniş formül telefonda kutunun içinde yana gezilmesin — her MathJax SVG'sine doğal genişliği --w yazılır; CSS kutuya sığacak kadar
  // (en az %72, satır içinde %82) küçültür, daha genişi kutuda yana gezilir. Bütün eklemeler (sayfa, çekmece, kart, mercek, arama) tek gözcüyle.
  const mjGen = (kok) => { if (!kok || !kok.querySelectorAll) return; const L = kok.matches && kok.matches('svg.mj') ? [kok] : kok.querySelectorAll('svg.mj:not([data-w])'); for (const s of L) { const w = s.getAttribute('width'); if (w && /^[\d.]+ex$/.test(w) && !s.hasAttribute('data-w')) { s.style.setProperty('--w', w); s.setAttribute('data-w', ''); } } };
  new MutationObserver((M) => { for (const m of M) for (const n of m.addedNodes) if (n.nodeType === 1) mjGen(n); }).observe(document.body, { childList: true, subtree: true });
  const kavramBul = (K, id) => (K.kavramlar || []).find((k) => k.id === id);

  /* ---------- kitaplık ---------- */
  function kitaplik() {
    document.title = 'Ders Kitaplığı · Atmosfer Akademisi';
    ana.dataset.sayfa = '';
    cubukYaz(null, null);
    const kat = window.DK_KATALOG || [];
    ana.innerHTML = `<p class="kod" style="color:var(--acc);font-weight:700;letter-spacing:.06em;font-size:14px;margin:0">BU DÖNEMİN METEOROLOJİ DERSLERİ</p>
      <h1>Ders Kitaplığı</h1>
      <ul class="alt alt-madde"><li>reMarkable'daki soru-çözüm kitaplarının çevrimiçi eşi.</li><li>PDF'teki sayfa numarasını yaz: aynı soru açılır.</li><li>Her adımın altında: <b>tanım, diyagram, terimler, türetim, animasyon, kod</b>.</li><li>«← Soruya dön» seni hep geri getirir.</li></ul>
      <div class="kitaplar">${kat.map((k) => `<article class="kitap"><span class="kod"><span class="kitap-ik">${sim(KITAP_SIM[k.id] || 'raf')}</span>${kac(k.kod)} · ${kac(k.sinav)}</span><h2>${kac(k.ad)}</h2>
        <span class="sayi">${k.soru} soru · PDF ${k.pdf_sayfa} sayfa · ${k.kavram ? `${k.kavram} kavram` : 'kavram atlası hazırlanıyor'}</span>
        <div class="dugmeler"><a class="dugme" href="#${k.id}">${sim('akis')}Eş zamanlı takip</a>${k.pusula ? `<a class="dugme ikincil pu-dugme" href="#${k.id}/k/_pusula">${sim('pusula')}${kac(k.pusula)}</a>` : ''}<a class="dugme ikincil" href="${kac(k.pdf)}" target="_blank" rel="noopener">${sim('pdf')}PDF'i aç ↗</a>${k.id === 'mto302e' ? `<a class="dugme ikincil" href="../sinoptik-brifing/#soru-cozum">${sim('harita')}Katmanlı haritalar ↗</a>` : ''}</div></article>`).join('')}
        ${kat.some((k) => k.id === 'mto302e') ? '' : `<article class="kitap"><span class="kod">MTO302E · HARİTA ANALİZİ</span><h2>Sinoptik soru çözümleri</h2><span class="sayi">9 soru · adım adım katmanlı çözüm, kendi haritalarımızla</span>
        <div class="dugmeler"><a class="dugme" href="../sinoptik-brifing/#soru-cozum">${sim('harita')}Etkileşimli çözüm</a><a class="dugme ikincil" href="pdf/MTO302E_SORU-COZUM.pdf" target="_blank" rel="noopener">${sim('pdf')}PDF'i aç ↗</a></div></article>`}
      </div>
      <section class="nasil"><h2>Nasıl kullanılır?</h2><ol>
        <li><b>PDF ile yan yana:</b> kitabı reMarkable'da aç, burada aynı kitabın «Eş zamanlı takip»ine gir. Üstteki kutuya PDF sayfa numarasını (ör. <b>37</b>) ya da soru numarasını (<b>S12</b>) yaz.</li>
        <li><b>Önce kendin çöz:</b> çözüm kapalı gelir; «1. adımı aç» ile tek tek aç, takıldığın adımda dur.</li>
        <li><b>Takıldığın kavrama git:</b> adımın altındaki mavi şeritte «Tanım · Diyagram · Formül · Türetim · Animasyon · Kod» düğmeleri var. Sayfa değişmez: geniş ekranda yanda, telefonda alttan konu paneli açılır; panelin tutamağını sürükleyerek boyunu ayarlarsın, soru üstte görünür kalır.</li>
        <li><b>Ara:</b> sağdaki mavi büyüteç ya da <b>/</b> tuşu. Kavram, terim (Türkçe ya da İngilizce), formül, sembol (ΔS, CN), birim (mm/h, hPa) yaz; ekleri ve küçük yazım hatalarını da tanır, eşleşen yeri vurgular.</li>
        <li><b>İşaretler:</b> çözüm adımlarında ve açıklamalarda küçük simgeli etiketler puanın geldiği yeri gösterir: <b>Kesin bil</b> (yıldız), <b>Tuzak</b>, <b>Ezberle</b>, <b>Sınavda yaz</b>, <b>Denetle</b>, <b>Kısa yol</b>; sınav pusulası açıkken <b>Sık çıkar</b>. «Yalnız kesin bil» düğmesi adım oynatıcıda yalnız kesin adımları öne çıkarır; yan paneldeki «Kesin bil» sekmesi bölüm bölüm hızlı tekrar listesidir.</li><li><b>Kaybolma:</b> panelin üstünde nerede olduğun yazar; «← Soruya dön» seni soruya, ‹ › bir önceki/sonraki konuya götürür. Adres çubuğundaki bağlantı tam o noktayı gösterir.</li></ol></section>`;
  }

  /* ---------- kitap görünümü ---------- */
  function soruSirasi(K) { return Object.values(K.sorular).sort((a, b) => a.no - b.no); }
  /* ---------- ESZ KABUK (2 Ara 2026): tek ince yapışkan çubuk · sol sütun yok ----------
     Üst çubuk + takip çubuğu TEK çubuk (≤ 48 px, masa + telefon): [ev] [kitaplık] · [PDF sayfası / soru girişi] · [‹] [›] · [vize pusulası]
     [sınav pusulası] [atlas] · [⋯]. Çubukta yazı yok: her düğme .ab-s (simge), adı .ab-et + aria-label (imleç gelince / basılı tutunca
     ortak/menu.js AbEtiket gösterir; o yokken title). Kardeş siteler, tema, kitap akışı (başlıklar), tam ekran, PDF → «⋯» listesi
     (iç içe «Öbür siteler»). «Ara» yalnız sağdaki mavi balonda (/ ve Ctrl+K sürer). Sığmayan düğme «⋯» listesine TAŞINIR (ustSigdir; aynı öğe).
     İçindekiler: sol sütun yok → ortak sağ kenar çizgileri (ortak/sade.js __abSade.kaynak: kitap akışı · konu atlası · bölümler → sorular);
     o yokken «⋯» › İçindekiler kitap akışına gider. */
  const SIM = {
    daralt: '<path d="M6 15l6-6 6 6"/>', // TAM5 B4: «Bu kavram başka yerde» şeridini daralt
    ev: '<path d="M4 11.2 12 4.5l8 6.7"/><path d="M6.2 9.8v9.7h11.6V9.8"/>',
    raf: '<path d="M5.5 4.5v14M9.5 4.5v14M13.2 6.2l4.3 12.3"/><path d="M3.5 19.5h17"/>',
    once: '<path d="m14.5 6-6 6 6 6"/>', sonra: '<path d="m9.5 6 6 6-6 6"/>',
    pusula: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    hedef: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    kilit: '<path d="M19 10.2a7.6 7.6 0 1 0-6.6 7.9"/><path d="m13.2 7.8-1.6 3.8-3.8 1.6 1.6-3.8z"/><rect x="14.4" y="16.4" width="7.1" height="5.1" rx="1.2" fill="currentColor"/><path d="M16.1 16.4v-1.3a1.85 1.85 0 0 1 3.7 0v1.3"/>',
    atlas: '<rect x="4" y="4" width="6.6" height="6.6" rx="1.4"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.4"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.4"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.4"/>',
    dah: '<circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/>',
    kesin: '<path d="M12 3.2l2.7 5.5 6 .9-4.4 4.2 1.1 6L12 17l-5.4 2.8 1.1-6-4.4-4.2 6-.9z"/>',
    ag: '<circle cx="6" cy="6.5" r="2.2"/><circle cx="18" cy="7.5" r="2.2"/><circle cx="11" cy="17.5" r="2.2"/><path d="M8.2 6.7l7.6.6M6.9 8.5l3.2 7M16.8 9.4l-4.5 6.3"/>',
    tur: '<path d="M9.5 3.5h5M10.5 3.5v5.2L5.6 17.6a1.8 1.8 0 0 0 1.6 2.7h9.6a1.8 1.8 0 0 0 1.6-2.7L13.5 8.7V3.5"/><path d="M8 14.5h8"/>',
    tepkime: '<path d="M4 8.5h15M15.5 5 19 8.5 15.5 12"/><path d="M20 15.5H5M8.5 12 5 15.5 8.5 19"/>',
    dongu: '<path d="M19.5 12a7.5 7.5 0 0 1-13 5.1M4.5 12a7.5 7.5 0 0 1 13-5.1"/><path d="M17.8 3.5v3.6h-3.6M6.2 20.5v-3.6h3.6"/>',
    hesap: '<rect x="5" y="3.5" width="14" height="17" rx="2.2"/><path d="M8.5 7.5h7"/><path d="M8.7 12h.01M12 12h.01M15.3 12h.01M8.7 16h.01M12 16h.01M15.3 16h.01"/>',
    kars: '<rect x="3.5" y="5" width="7" height="14" rx="1.6"/><rect x="13.5" y="5" width="7" height="14" rx="1.6"/>',
    terim: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.2"/><path d="M7.5 10h6M7.5 14h9"/>',
    sozluk: '<path d="M5 4.5h11.5A2.5 2.5 0 0 1 19 7v12.5H7.5A2.5 2.5 0 0 1 5 17z"/><path d="M5 17a2.5 2.5 0 0 1 2.5-2.5H19"/><path d="M9 8.5h6"/>',
    tanim: '<path d="M5 7h14M5 12h14M5 17h9"/>',
    diyagram: '<rect x="3.5" y="13" width="7.5" height="7.5" rx="1.4"/><circle cx="16.5" cy="16.7" r="3.8"/><path d="M12 3.5l4 7H8z"/>',
    formul: '<path d="M14.5 4.5c-2.2-.4-3.4.8-3.7 3L9.6 17c-.3 2.2-1.6 3.2-3.6 2.6M7.5 10.5h7"/><path d="m15.5 13.5 4 5M19.5 13.5l-4 5"/>',
    ispat: '<circle cx="12" cy="6.5" r="1.7" fill="currentColor"/><circle cx="6.5" cy="16.5" r="1.7" fill="currentColor"/><circle cx="17.5" cy="16.5" r="1.7" fill="currentColor"/>',
    anim: '<rect x="3.5" y="5" width="17" height="14" rx="2.4"/><path d="m10.3 9.2 4.8 2.8-4.8 2.8z" fill="currentColor"/>',
    kod: '<path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.2 5.5l-2.4 13"/>',
    sorular: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.6 2.2c-.8.5-1.2 1-1.2 2"/><path d="M12 17h.01"/>',
    dil: '<path d="M4 7h9M8.5 4.5V7M6 7c.5 3 2.6 5.3 5.5 6.5M11.5 7c-.6 3-2.9 5.5-6 6.6"/><path d="m13 19.5 3.5-8 3.5 8M14.3 16.8h4.4"/>',
    // KURAL 27: «⋯» listesi satırları, raf kitap kartları, atlas / pusula / sınav girişleri, çekmece «⋯» listesi
    ic: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    akis: '<path d="M12 6.6c-2-1.6-4.8-2.1-8-1.6v13c3.2-.5 6 0 8 1.6 2-1.6 4.8-2.1 8-1.6V5c-3.2-.5-6 0-8 1.6z"/><path d="M12 6.6v13"/>',
    tam: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    pdf: '<path d="M14 3.5H6.6A1.6 1.6 0 0 0 5 5.1v13.8a1.6 1.6 0 0 0 1.6 1.6h10.8a1.6 1.6 0 0 0 1.6-1.6V8.5z"/><path d="M14 3.5v5h5M8.5 13h7M8.5 16.5h5"/>',
    ay: '<path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.4 6.4 0 0 0 10.1 10.1z"/>',
    gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
    dunya: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.5 5.2 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.2-3.5-8.5s1.2-6.1 3.5-8.5z"/>',
    su: '<path d="M12 3.5c3 3.9 5.6 7.1 5.6 10.1a5.6 5.6 0 0 1-11.2 0C6.4 10.6 9 7.4 12 3.5z"/><path d="M9.4 14.2a2.7 2.7 0 0 0 2.4 2.6"/>',
    harita: '<path d="M3.5 6.5 9 4.5l6 2 5.5-2v13L15 19.5l-6-2-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
    izgara: '<rect x="4" y="4" width="16" height="16" rx="1.6"/><path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/>',
    bulut: '<path d="M7.2 18.5h10.3a4 4 0 0 0 .5-7.96A6 6 0 0 0 6.6 9.7a4.4 4.4 0 0 0 .6 8.8z"/>',
    sabit: '<path d="M9 4.5h6M10 4.5v5.2L7 13.5h10l-3-3.8V4.5M12 13.5v6"/>',
    yol: '<circle cx="5.5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18.5" cy="12" r="1.8"/><path d="M7.3 12h2.9M13.8 12h2.9"/>',
    pencere: '<rect x="3.5" y="7.5" width="13" height="13" rx="2.2"/><path d="M10 3.5h10.5V14"/>',
    buyut: '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>',
  };
  // çekmece «⋯» listesi (ortak menü) tam svg ister
  const simTam = (ad) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${SIM[ad] || SIM.tanim}</svg>`;
  // raf: her kitabın kendi simgesi (kitap seçici); atlas / pusula / sınav girişleri: hedef görünümün simgesi
  const KITAP_SIM = { mto316: 'su', mto323: 'tur', mto302e: 'harita', mto303e: 'izgara', mto342e: 'bulut' };
  const GIRIS_SIM = { _ag: 'ag', _sozluk: 'sozluk', _terim: 'terim', _kars: 'kars', _kesin: 'kesin', _sinav: 'hedef', _pusula: 'pusula', _atlas: 'atlas', _tur: 'tur', _tepkime: 'tepkime', _dongu: 'dongu', _hesap: 'hesap' };
  const sim = (ad) => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${SIM[ad] || SIM.tanim}</svg>`;
  const anaYol = (K) => { let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch (e) { /* bozuk adres */ } return h.split('/k/')[0] || (K ? K.id : ''); };
  function cubukYaz(K, q) {
    const u = $('#ust'); if (!u) return;
    const ae = document.activeElement, odak = ae && u.contains(ae) ? ['tk-once', 'tk-sonra', 'tk-git', 'tk-dah-dug'].find((c) => ae.classList.contains(c)) : '';
    const sira = K ? soruSirasi(K) : [], i = q ? sira.indexOf(q) : -1, o = i > 0 ? sira[i - 1] : null, s = i >= 0 && i < sira.length - 1 ? sira[i + 1] : null;
    const yon = (x, sinif, simge, ad) => (x ? `<a class="ab-s us ${sinif}" href="#${K.id}/${x.id}" aria-label="${ad}: ${x.id} · ${kac(x.baslik)}" title="${ad}: ${x.id} · ${kac(x.baslik)}">${sim(simge)}<span class="ab-et">${ad}: ${x.id}</span></a>` : `<span class="us tk-bos" aria-hidden="true">${sim(simge)}</span>`);
    const nerede = K ? (q ? `Bu soru: PDF s. ${q.pdf_soru ?? '—'} · çözümü s. ${q.pdf_cozum ?? '—'}` : `${K.kod} · ${K.pdf_sayfa} sayfa`) : '';
    const takip = K ? `<label class="gizli" for="git">PDF sayfası ya da soru</label><input id="git" class="tk-git" inputmode="text" placeholder="${q ? kac(q.id) : '37 · S12'}" autocomplete="off" spellcheck="false" title="PDF sayfası ya da soru yaz (37 ya da S12), Enter · ${kac(nerede)}"><span class="bilgi" id="git-bilgi" role="status"></span>
      <span class="sag">${q ? yon(o, 'tk-once', 'once', 'Önceki soru') + yon(s, 'tk-sonra', 'sonra', 'Sonraki soru') : ''}${puVar(K) ? `<a class="ab-s us pu-dug" href="#${kac(anaYol(K))}/k/_pusula" data-ckac="_pusula" data-bagk="_pusula" aria-label="${kac(K.pusula.ad)} · ${kac(K.pusula.alt)}" title="${kac(K.pusula.ad)} · ${kac(K.pusula.alt)}">${sim('pusula')}<span class="ab-et">${kac(K.pusula.ad)}</span></a>` : ''}<span class="sn-yer"></span><button type="button" class="ab-s us atlas-dugme" data-ckac="_atlas" data-bagk="_atlas" aria-label="Atlas: kavram atlası ve sözlük" title="Atlas: kavram atlası ve sözlük">${sim('atlas')}<span class="ab-et">Atlas</span></button></span>` : '';
    const liste = `<span class="tk-tasan"></span>${K ? `<button type="button" class="kucuk tk-ic" role="menuitem">${sim('ic')}İçindekiler</button><a class="kucuk tk-akis" role="menuitem" href="#${K.id}/akis">${sim('akis')}Kitap akışı · başlıklar</a><a class="kucuk tk-konu" role="menuitem" href="#${K.id}/kavram">${sim('atlas')}Konu atlası</a><span class="sn-yer sn-yer2"></span><button type="button" class="kucuk tam-ac" role="menuitem">${sim('tam')}Tam ekran<kbd>F</kbd></button><a class="kucuk tk-pdf" role="menuitem" href="${kac(K.pdf)}" target="_blank" rel="noopener">${sim('pdf')}PDF ↗</a>${dkAyarHTML()}` : ''}<button type="button" class="kucuk tema" id="tema" data-tema-dug role="menuitem" aria-pressed="false">${sim('ay')}<span>Koyu tema</span></button><details class="tk-siteler"><summary class="kucuk" role="menuitem">${sim('dunya')}Öbür siteler</summary><a class="kucuk" role="menuitem" href="../">${sim('ev')}Atmosfer Akademisi</a><a class="kucuk" role="menuitem" href="../hec-hms/">${sim('su')}HEC-HMS Okulu</a><a class="kucuk" role="menuitem" href="../sinoptik-brifing/">${sim('harita')}Brifing Atölyesi</a></details>`;
    u.innerHTML = `<a class="ab-s us marka" href="../" aria-label="Atmosfer Akademisi" title="Atmosfer Akademisi">${sim('ev')}<span class="ab-et">Atmosfer Akademisi</span></a><a class="ab-s us baslik" href="#" aria-label="Ders Kitaplığı: kitap rafı" title="Ders Kitaplığı: kitap rafı"${K ? '' : ' aria-current="page"'}>${sim('raf')}<span class="ab-et">Ders Kitaplığı</span></a><div class="takip" id="takip">${takip}<span class="ust-bosluk"></span><span class="tk-dah"><button type="button" class="ab-s us tk-dah-dug" id="ust-dah" aria-haspopup="menu" aria-expanded="false" aria-controls="tk-dah-ic" aria-label="Öbür seçenekler" title="Öbür seçenekler">${sim('dah')}<span class="ab-et">Öbür seçenekler</span></button><span class="tk-dah-ic" id="tk-dah-ic" role="menu" aria-label="Öbür seçenekler">${liste}</span></span></div>`;
    u.classList.remove('mn-acik');
    temaYaz(); icSatirYaz(); ustSigdir();
    try { bagDugYaz(); } catch (e) { /* ilk çizimde bağlam modülü henüz kurulmamış olabilir */ }
    try { kyCip(); } catch (e) { /* ilk çizimde KY henüz kurulmamış olabilir */ }
    if (odak) { const y = $(`.${odak}`, u); if (y && y.focus) y.focus({ preventScroll: true }); }
  }
  function takipHTML(K, q) { cubukYaz(K, q); return ''; } // görünümler çağırır: çubuk üstte yeniden yazılır, akışa bir şey eklenmez
  // çekmece sekmesi: simge + ad (.ab-et: seçili değilken gizli; imleç gelince / basılı tutunca ortak etiket balonu, o yokken title)
  const SK_SIM = { sinav: 'hedef', kimya: 'tur' };
  const skHTML = (id, ad, sec, oz) => { const y = id.replace(/^p:/, ''); return `<button type="button" role="tab" class="sk ab-s" aria-selected="${!!sec}" data-sk="${kac(id)}" title="${kac(ad)}" ${oz}>${sim(SK_SIM[y] || y)}<span class="ab-et">${ad}</span></button>`; };
  // çekmece görünümünü tıklama anındaki ana sayfanın üstüne açar (çubuk yeniden çizilmeden rota değişmiş olabilir)
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const b = e.target.closest && e.target.closest('[data-ckac]'); if (!b || !simdiK || !document.body.classList.contains('kitapta')) return;
    e.preventDefault(); location.hash = `#${anaYol(simdiK)}/k/${b.dataset.ckac}`;
  });
  /* «⋯» listesi (telefonda da masada da aynı): tık / Enter açar, Esc ve dışarı tık kapatır, ↑ ↓ gezinir */
  const tkDahKapat = (kok = document) => { $$('.tk-dah.acik', kok).forEach((d) => { d.classList.remove('acik'); $('.tk-dah-dug', d)?.setAttribute('aria-expanded', 'false'); }); $('#ust')?.classList.remove('mn-acik'); };
  // klavye gezinmesi yalnız gerçekten görünen satırlarda: kapalı <details> («Öbür siteler») içindeki bağlar Chromium'da kutu döndürür ama odak almaz
  const tkDahGorunur = (x) => { if (!x.getClientRects().length || (x.checkVisibility && !x.checkVisibility())) return false; const d = x.matches('summary') ? x.parentElement && x.parentElement.parentElement : x; return !(d && d.closest('details:not([open])')); };
  const tkDahOgeler = (d) => $$('.tk-dah-ic button, .tk-dah-ic a, .tk-dah-ic summary', d).filter(tkDahGorunur);
  document.addEventListener('click', (e) => {
    const dug = e.target.closest('.tk-dah-dug');
    if (dug) { const d = dug.closest('.tk-dah'), ac = !d.classList.contains('acik'); tkDahKapat(); d.classList.toggle('acik', ac); dug.setAttribute('aria-expanded', String(ac)); $('#ust')?.classList.toggle('mn-acik', ac); if (ac) { icSatirYaz(); tkDahOgeler(d)[0]?.focus({ preventScroll: true }); } return; }
    if (e.target.closest('.tk-ic')) { tkDahKapat(); icAc(); return; }
    if (!e.target.closest('.tk-dah-ic') || e.target.closest('button, a')) tkDahKapat();
  });
  document.addEventListener('keydown', (e) => {
    const d = $('.tk-dah.acik'); if (!d) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); tkDahKapat(); $('.tk-dah-dug', d)?.focus({ preventScroll: true }); return; }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const L = tkDahOgeler(d), i = L.indexOf(document.activeElement); if (!L.length) return;
    e.preventDefault(); e.stopImmediatePropagation();
    L[e.key === 'Home' ? 0 : e.key === 'End' ? L.length - 1 : (i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length].focus({ preventScroll: true });
  }, true);
  /* çubuk sığmıyorsa (telefon, çekmece yanda): giriş kutusu daralır, yetmezse düğmeler sırayla «⋯» listesine TAŞINIR (aynı öğe: seçiciler
     ve olay bağları değişmez; listede adı görünür). Yer açılınca geri döner. */
  const TASAN = ['.ky-dug', '.atlas-dugme', '.marka', '.pu-dug', '.baslik']; // öneri simgesi ilk taşınır: dar ekranda Atlas / pusula çubukta kalır
  function ustSigdir() {
    const u = $('#ust'), kap = u && $('.tk-tasan', u); if (!kap || !u.getClientRects().length) return;
    $$('i[data-yer]', u).forEach((y) => { const el = $(`[data-tas="${y.dataset.yer}"]`, kap); if (el) { el.removeAttribute('data-tas'); el.removeAttribute('role'); y.replaceWith(el); } else y.remove(); });
    for (const sec of TASAN) {
      if (u.scrollWidth <= u.clientWidth + 1) break;
      const el = $(sec, u); if (!el || el.closest('.tk-dah-ic')) continue;
      const y = document.createElement('i'); y.hidden = true; y.dataset.yer = sec; el.before(y);
      el.dataset.tas = sec; el.setAttribute('role', 'menuitem'); kap.append(el);
    }
  }
  let ustRO = null;
  function takipIzle() { // çubuk artık üstte: ayrı takip payı yok (--takip-h = 0), yalnız sığdırma izlenir
    document.documentElement.style.setProperty('--takip-h', '0px');
    const u = $('#ust');
    if (u && !ustRO && typeof ResizeObserver !== 'undefined') { ustRO = new ResizeObserver(() => ustSigdir()); ustRO.observe(u); }
    ustSigdir();
  }
  /* içindekiler ağacı (ortak sağ kenar çizgileri): kitap akışı · konu atlası · bölümler → (iç içe) konu özeti + sorular; bulunulan yer «simdi» */
  function icAgac() {
    const K = document.body.classList.contains('kitapta') ? simdiK : null, sayfa = anaYol(K), P = sayfa.split('/');
    if (!K || P[0] !== K.id) { // raf: kitaplar + «Nasıl kullanılır?» (eski başlık taramasındaki bölüm)
      const nasil = $('.nasil', ana);
      return [...(window.DK_KATALOG || []).map((k) => ({ ad: `${k.kod} · ${k.ad}`, url: `#${k.id}`, uzun: true })), ...(nasil ? [{ ad: 'Nasıl kullanılır?', el: nasil, uzun: true }] : [])];
    }
    const simdi = P[1] === 'bol' ? `bol/${P[2]}` : P[1] === 'akis' ? 'akis' : P[1] === 'kavram' || P[1] === 'atlas' ? 'kavram' : P[1] || oku(`dk:son:${K.id}`) || '';
    const oge = (ad, hedef, ek) => Object.assign({ ad, url: hedef, git: () => anaGit(hedef) }, ek || {});
    return [oge('Kitap akışı', `#${K.id}/akis`, { uzun: true, simdi: simdi === 'akis' }), oge('Konu atlası', `#${K.id}/kavram`, { uzun: true, simdi: simdi === 'kavram' }),
      ...K.bolumler.map((b) => {
        const S = b.ogeler.filter((x) => x.tur === 'soru').map((x) => K.sorular[x.id]).filter(Boolean), konu = b.ogeler.some((x) => x.tur !== 'soru');
        if (!S.length && !konu) return null;
        const burada = simdi === `bol/${b.id}` || S.some((x) => x.id === simdi);
        return { ad: bolumAd(K, b), uzun: true, simdi: burada, alt: [...(konu ? [oge('Konu özeti ve formüller', `#${K.id}/bol/${b.id}`, { simdi: simdi === `bol/${b.id}` })] : []), ...S.map((x) => oge(`${x.id} · ${x.baslik}`, `#${K.id}/${x.id}`, { simdi: x.id === simdi }))] };
      }).filter(Boolean)];
  }
  const sadeAgac = () => { const S = window.__abSade; return !GOMULU && !!S && typeof S.kaynak === 'function' && S.icEtkin !== false; }; // ab:icindekiler = '0' → ortak çizgiler kapalı: «⋯» › İçindekiler kitap akışına gider
  let sadeBagli = false;
  function sadeBagla() { if (sadeBagli || !sadeAgac()) return; sadeBagli = true; try { window.__abSade.kaynak(icAgac); } catch (e) { sadeBagli = false; } icSatirYaz(); }
  function icYenile() { sadeBagla(); const S = window.__abSade; if (sadeBagli && S && typeof S.yenile === 'function') { try { S.yenile(); } catch (e) { /* ortak katman hazır değil */ } } }
  // «⋯» › İçindekiler: ortak ağaç varsa onu açar; yoksa kitap akışına gider (o zaman «Kitap akışı» satırı yinelenmesin diye gizlenir)
  function icSatirYaz() { const a = $('.tk-dah-ic .tk-akis'); if (a) a.hidden = !sadeBagli; }
  function icAc() {
    const S = window.__abSade;
    if (sadeBagli && S && S.icEtkin !== false && typeof S.ac === 'function') { try { S.ac(); return; } catch (e) { /* aşağıdaki yedek */ } }
    if (simdiK) anaGit(`#${simdiK.id}/akis`);
  }
  document.addEventListener('absade-hazir', () => { sadeBagla(); icYenile(); });
  // yapışkan bölgenin alt kenarı (ekran koordinatı): bu çizginin üstündeki her şey çubukların altında kalır
  const yapisAlt = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  // derin bağ hedefi: oynatıcıda başlık («Çözüm · PDF s. · n adım») + şimdiki adım aynı ekrana sığıyorsa başlıktan,
  // sığmıyorsa şimdiki adımdan başlar; ikisi de yapışkan çubuğun altında (scroll-padding-top)
  function hedefeOtele(hedef, bas) {
    sabitBirak();
    let el = hedef;
    if (bas) { const s = $('.oyn-a.simdi', hedef) || hedef; el = s.getBoundingClientRect().bottom - bas.getBoundingClientRect().top <= innerHeight - yapisAlt() - altPay() - 12 ? bas : s; }
    el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function bagHTML(K, idler, qid, mk) {
    const benzersiz = [...new Set(idler || [])].map((id) => kavramBul(K, id)).filter(Boolean);
    if (!benzersiz.length) return '';
    return `<div class="baglar">${benzersiz.map((k) => `<div class="bag"><b>${kac(k.sembol)} · ${kac(k.ad)}</b>${mk ? mkGrupHTML(K, `kavram:${k.id}`, true) : ''}${PARCA.filter(([p]) => k.parcalar && k.parcalar[p]).map(([p, ad]) => `<button type="button" data-git="#${K.id}/${qid}/k/${k.id}/${p}">${ad}</button>`).join('')}</div>`).join('')}</div>`;
  }
  function yolHTML(K, q) {
    const R = q.rehber;
    return `<section class="yol" id="yol" aria-labelledby="yol-h"><h2 id="yol-h">Yol haritası ${q.pdf_yol ? `<small class="yok">PDF s. ${q.pdf_yol}</small>` : ''}</h2>
      <p><b>Ne istiyor?</b> ${R.istiyor}</p><p><b>Soru tipi:</b> ${kac(R.tip)}</p>
      ${R.kalip.length ? `<p class="yol-alt">Soruda bu ifadeyi görünce:</p><ul class="kalip">${R.kalip.map((k) => `<li><span class="en-k" lang="en">${kac(k.en)}</span> → ${kac(k.tr)}${k.ipucu ? ` · ${isr('kisa', { kucuk: true })}<b>${kac(k.ipucu)}</b>` : ''}</li>`).join('')}</ul>` : ''}
      ${(R.eslesme || []).length ? `<details class="esles"><summary>Sorudan formüle: hangi ifadeden ne anladık?</summary><p class="yol-alt">Soru metnindeki altı çizili ifadelere dokun (bilgisayarda imleci üstüne getir): ne anlaşıldığı ve formülde nereye girdiği açılır.</p><div class="tablo-kap"><table class="esles-t"><thead><tr><th>Sorudaki ifade</th><th>Ne anladık?</th><th>Formülde</th></tr></thead><tbody>${R.eslesme.map((e) => `<tr><td><span class="es-k">${kac(e.ifade)}</span></td><td>${kac(e.anlam)}</td><td><b>${kac(e.sembol)}</b>${e.deger ? ` = ${kac(e.deger)}` : ''}</td></tr>`).join('')}</tbody></table></div></details>` : ''}
      <details><summary>Verilenler ne demek?</summary><ul>${R.veriler.map((v) => `<li><b>${kac(v.ne)}</b> → ${kac(v.anlam)}</li>`).join('')}</ul></details>
      ${R.formul.length ? `<details><summary>Hangi formül, neden?</summary>${R.formul.map((f) => `<p><b>${kac(f.ad)}</b> — ${f.neden}</p>${f.tex}${f.terimler.length ? `<ul class="terim">${f.terimler.map((t) => `<li><b>${kac(t[0])}</b>: ${kac(t[1])}</li>`).join('')}</ul>` : ''}${bagHTML(K, f.kavram ? [f.kavram] : [], q.id)}`).join('')}</details>` : ''}
      ${R.kural ? `<p><b>Kullanılacak bilgi:</b> ${R.kural}</p>` : ''}
      <p class="plan"><b>Plan:</b> ${R.adimlar.map((a, i) => adimBagHTML(K, q.id, `a${i + 1}`, `${i + 1} · ${kac(a.kisa)}`)).join(' → ')}</p>
      ${R.tuzak ? `<p class="tuzak isr-blok isr-tz">${isr('tuzak')}${R.tuzak}</p>` : ''}
      ${(R.oz || []).length ? `<div class="oz-cozum isr-y" id="oz"><h3>${isr('yaz')}Sınav kâğıdına yaz — en kısa çözüm</h3><ol>${R.oz.map((x) => `<li>${x}</li>`).join('')}</ol></div>` : ''}</section>`;
  }
  function rehberAdim(K, q, a, i) {
    return `<li data-i="${i}" id="a${i + 1}" hidden><p class="adim-bas"><b>${i + 1} · ${kac(a.kisa)}</b></p>
      <p><b>Ne yapıyoruz?</b> ${a.ne}</p>${a.nasil ? `<p class="nasil">${a.nasil}</p>` : ''}${a.sonuc ? `<p class="sonuc">→ <b>${a.sonuc}</b></p>` : ''}
      ${a.neden ? `<details class="neden"><summary>Neden böyle?</summary><p>${a.neden}</p></details>` : ''}${bagHTML(K, a.kavram ? [a.kavram] : [], q.id)}</li>`;
  }
  function esleIsaretle(kok, liste) {
    if (!kok) return;
    for (const e of liste) {
      const ifade = (e.ifade || '').trim(); if (!ifade) continue;
      const tip = `${e.anlam} → ${e.sembol}${e.deger ? ' = ' + e.deger : ''}`;
      const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest('svg,.katex,.en-ip,button') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
      let d; while ((d = w.nextNode())) {
        let i = d.nodeValue.indexOf(ifade); if (i < 0) i = d.nodeValue.toLocaleLowerCase('tr').indexOf(ifade.toLocaleLowerCase('tr')); if (i + ifade.length > d.nodeValue.length) i = -1;
        if (i < 0) continue;
        const orta = d.splitText(i); orta.splitText(ifade.length);
        const s = document.createElement('span'); s.className = 'en-ip es-ip'; s.tabIndex = 0; s.dataset.tr = tip; s.textContent = orta.nodeValue;
        orta.replaceWith(s); break;
      }
    }
  }
  let ipRx = null, ipKitap = '';
  function ipucuEkle(kok, K) {
    const sz = K.sozluk || [];
    if (!sz.length) return;
    if (ipKitap !== K.id) {
      ipKitap = K.id;
      const tr = new Map(sz.map((x) => [x.en.toLowerCase(), x.tr]));
      const kel = [...tr.keys()].sort((a, b) => b.length - a.length).map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      ipRx = { rx: new RegExp(`(?<![\\p{L}\\p{N}])(${kel.join('|')})(?![\\p{L}\\p{N}])`, 'giu'), tr };
    }
    const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest('svg,button,code,pre,.en-ip,summary,.dizin,.takip,a,.es,.kr,.dil-terim,.ip-kart,.sz-kart,.kendin,.hs,.dg,.tk-bas,.tk-denk,.soru-ek,.ag-lejant') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const dugumler = []; while (w.nextNode()) dugumler.push(w.currentNode);
    for (const d of dugumler) {
      const t = d.nodeValue; ipRx.rx.lastIndex = 0;
      if (!ipRx.rx.test(t)) continue;
      const span = document.createElement('span');
      span.innerHTML = kac(t).replace(ipRx.rx, (m) => `<span class="en-ip" tabindex="0" lang="en" data-en="${kac(m.toLowerCase())}" data-tr="${kac(ipRx.tr.get(m.toLowerCase()) || '')}">${m}</span>`);
      d.replaceWith(...span.childNodes);
    }
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.en-ip');
    $$('.en-ip.acik').forEach((x) => { if (x !== t) x.classList.remove('acik'); });
    if (ipAcik() && !ipKart.contains(e.target) && t !== ipHedef) ipKapat();
    if (!t) return;
    if (t.dataset.en && !t.classList.contains('es-ip') && simdiK) { if (ipHedef === t) ipKapat(); else ipAc(t, simdiK); return; }
    t.classList.toggle('acik');
  });
  document.addEventListener('keydown', (e) => {
    if ((e.key !== 'Enter' && e.key !== ' ') || !e.target.classList) return;
    const t = e.target;
    if (t.classList.contains('en-ip') && t.dataset.en && !t.classList.contains('es-ip') && simdiK) { e.preventDefault(); if (ipHedef === t) ipKapat(); else ipAc(t, simdiK); }
    else if (t.classList.contains('es') && t.closest('.cift')) { e.preventDefault(); esYak(t, true, !t.classList.contains('kilit')); }
  });
  const acikAdim = {};
  function soruGoster(K, q) {
    document.title = `${q.id} · ${q.baslik} · ${K.kod}`;
    sakla(`dk:son:${K.id}`, q.id);
    delete ana.dataset.cozkip;
    const R = q.rehber, n = R ? R.adimlar.length : (q.adimlar || []).length;
    ana.innerHTML = `<div class="kitap-yer"><div>
      ${takipHTML(K, q)}
      <article class="soru-kart" aria-labelledby="soru-h" data-ab-soru="${kac(q.id)}"><div class="soru-ust"><span class="no">${kac(K.kod)} · ${q.id}</span><span class="pdf-etiket">PDF s. ${q.pdf_soru ?? '—'}</span></div>
      <h1 id="soru-h">${kac(q.baslik)}</h1>
      <div class="mk-soru">${mkGrupHTML(K, `soru:${q.id}`, true)}</div>
      <div class="soru-govde">${q.soru || ''}</div>
      ${q.ipucu ? `<details class="ipucu"><summary>${isr('kisa')}<span>İpucu</span></summary>${q.ipucu}</details>` : ''}
      ${R ? yolHTML(K, q) : ''}
      <h2 class="coz-h" id="coz-h" style="margin-top:22px">Çözüm <small class="yok" style="font-size:15px;font-weight:500">PDF s. ${q.pdf_cozum ?? '—'} · <span class="coz-say" data-kitap="${n}">${n} adım</span></small></h2>
      ${cozKipHTML(K, q)}${kesinSay(K) ? isrLejantHTML(K, 'soru') : ''}${oynHTML(K, q)}
      ${q.giris ? `<div id="cozum-giris" hidden>${q.giris}</div>` : ''}
      <ol class="adimlar${R ? ' rehberli' : ''}" id="adimlar">${R ? R.adimlar.map((a, i) => rehberAdim(K, q, a, i)).join('') : (q.adimlar || []).map((a, i) => `<li data-i="${i}" hidden>${a.html}${bagHTML(K, a.kavram, q.id)}</li>`).join('')}</ol>
      <div class="cozum-bas"><button type="button" class="dugme" id="adim-ac">1. adımı aç</button><button type="button" class="dugme ikincil" id="hepsi">Hepsini aç</button><button type="button" class="kucuk" id="kapat" hidden>Çözümü kapat</button></div>
      ${syHTML(K, q)}
      <div id="cozum-son" hidden>${R ? `<details class="pdf-metin"><summary>PDF'teki çözüm metni (aynı sayılar)</summary>${q.giris || ''}${(q.adimlar || []).map((a) => a.html).join('')}</details>` : ''}${q.oz ? ozHTML(q.oz) : ''}
      ${q.kod ? `<details class="kod-kutu"><summary>Bu sonucu hesaplayan Python kodu</summary><pre class="kod">${kac(q.kod).split('\n').map((s, i) => `<span class="sat"><span class="no">${i + 1}</span>${s}</span>`).join('')}</pre></details>` : ''}
      ${(q.kavram || []).length ? `<h3>Bu sorudaki kavramlar</h3>${bagHTML(K, q.kavram, q.id, true)}` : `<p class="yok">Bu sorunun kavram bağları hazırlanıyor; kitabın bölüm özetine <a href="#${K.id}/bol/${q.bolum}">buradan</a> bakabilirsin.</p>`}</div>
      </article></div></div>`;
    ana.dataset.sayfa = `soru:${q.id}`;
    texDoldur(ana, K);
    glifDuzelt(ana); isrSusle(ana);
    dilSoruEkle(K, q);
    soruEkEkle(K, q);
    if (R && (R.eslesme || []).length) esleIsaretle($('.soru-govde', ana), R.eslesme);
    ipucuEkle(ana.querySelector('.soru-kart'), K);
    $$('table', ana).forEach((t) => { if (!t.parentElement.classList.contains('tablo-kap')) { const k = document.createElement('div'); k.className = 'tablo-kap'; t.before(k); k.append(t); } });
    const lis = $$('#adimlar > li'), btn = $('#adim-ac');
    const goster = (m, yeni) => {
      lis.forEach((li, i) => { const ac = i < m; if (ac && li.hidden && yeni) li.classList.add('yeni'); li.hidden = !ac; });
      btn.hidden = m >= n; btn.textContent = `${m + 1}. adımı aç`;
      $('#hepsi').hidden = m >= n; $('#kapat').hidden = m === 0; $('#cozum-son').hidden = m < n;
      if ($('#cozum-giris')) $('#cozum-giris').hidden = m === 0; // «önce kendin çöz»: giriş de ilk adımla açılır
      acikAdim[`${K.id}/${q.id}`] = m;
    };
    goster(acikAdim[`${K.id}/${q.id}`] || 0, false);
    btn.addEventListener('click', () => { const m = (acikAdim[`${K.id}/${q.id}`] || 0) + 1; goster(m, true); sbYeniGoster(m === 1 && $('#cozum-giris', ana) ? $('#cozum-giris', ana) : lis[m - 1]); });
    $('#hepsi').addEventListener('click', () => goster(n, true));
    $('#kapat').addEventListener('click', () => goster(0, false));
    oynKur(K, q, () => goster(acikAdim[`${K.id}/${q.id}`] || 0, false));
    takipBagla(K);
    katBlokKur(K);
    sinavSusle(K);
  }
  function bolumGoster(K, bid) {
    const b = K.bolumler.find((x) => x.id === bid);
    if (!b) return soruGoster(K, soruSirasi(K)[0]);
    document.title = `${bolumAd(K, b)} · ${K.kod}`;
    const kv = (K.kavramlar || []).filter((k) => k.bolum === bid);
    ana.innerHTML = `<div class="kitap-yer"><div>${takipHTML(K, null)}
      <h1>${kac(bolumAd(K, b))}</h1>${b === K.bolumler[0] && kesinSay(K) ? isrLejantHTML(K, 'bol') : ''}
      ${kv.length ? `<h3>Bu bölümün kavramları</h3>${bagHTML(K, kv.map((k) => k.id), 'bol-' + bid, true)}` : ''}
      ${b.ogeler.filter((o) => o.tur !== 'soru').map((o) => `<section class="konu-sayfa"><h3 class="mk-sat"><span>${kac(o.baslik)}</span>${o.tur === 'konu' || o.tur === 'formul' ? mkGrupHTML(K, `${o.tur}:${o.id}`, true) : ''}</h3>${o.html}${o.oz ? ozHTML(o.oz) : ''}</section>`).join('')}
      <h3>Bu bölümün soruları</h3><div class="ilgili">${b.ogeler.filter((o) => o.tur === 'soru').map((o) => `<a class="soru-bag" href="#${K.id}/${o.id}">${o.id} · ${kac(K.sorular[o.id]?.baslik)}</a>`).join('')}</div></div></div>`;
    ana.dataset.sayfa = `bol:${bid}`;
    texDoldur(ana, K);
    glifDuzelt(ana); isrSusle(ana);
    $$('.bag button[data-git]', ana).forEach((bt) => { bt.dataset.git = bt.dataset.git.replace(`/bol-${bid}/`, `/bol/${bid}/`); });
    takipBagla(K);
    sinavSusle(K);
  }
  function takipBagla(K) {
    takipIzle();
    const inp = $('#git');

    inp.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const v = inp.value.trim().toUpperCase().replace(/\s/g, '');
      let m = v.match(/^[SÇ](\d+)$/);
      if (m && K.sorular[`S${+m[1]}`]) { anaGit(`#${K.id}/S${+m[1]}`); return; }
      m = v.match(/^(\d+)$/);
      if (m) {
        const s = +m[1], sira = soruSirasi(K);
        const tam = sira.find((q) => q.pdf_soru === s || q.pdf_cozum === s);
        const once = [...sira].reverse().find((q) => (q.pdf_soru ?? 1e9) <= s);
        const hedef = tam || once;
        if (hedef) { anaGit(`#${K.id}/${hedef.id}`); return; }
        $('#git-bilgi').textContent = `s. ${s} kapak/özet sayfası; ilk soru s. ${sira[0]?.pdf_soru}`;
        return;
      }
      $('#git-bilgi').textContent = 'Sayfa numarası (37) ya da soru numarası (S12) yaz.';
    });
  }

  /* ---------- ETK3 SABIT (27 Kas): okunan yer yerinde kalır ----------
     Açılır-kapanır bir değişimden hemen önce çapa seçilir (sabitTut): dokunulan denetim (özet, «Katla», kip / oynatıcı / süzgeç
     düğmesi) ya da — yerinde açılan içerikte (Tümünü göster, Hepsi), alt panel açılıp kapanınca, boyu değişince, tembel içerik
     gelince — ekrandaki ilk blok. Değişimden sonra ~700 ms boyunca (her kare + ResizeObserver) çapanın ekran konumu korunur: sayfa
     ya da çekmece içi anında ötelenir, yumuşak gezinme yarışmaz. Belge kısalınca (sayfa sonunda blok kapanınca, panel küçülünce)
     sona geçici boşluk (#sb-ek) eklenir; kullanıcı gezindikçe kendiliğinden erir. Koruma süresince yerel overflow-anchor kapalı
     (html.sb-tut); kullanıcı dokunup gezinirse (wheel / touchmove / gezinme tuşu) koruma hemen biter. Yeni gösterilen adımın
     (oynatıcı, «n. adımı aç», türetim) başı ekranda değilse oraya bilinçli götürülür (260 ms). Yerel çapası olmayan tarayıcıda
     (Safari) tembel içerik için de son okunan blok korunur (dk:sbjs = 1 sınamada bu yolu zorlar). Ölçüm: tools/sabit_olc.cjs. */
  const SB = { el: null, y: 0, kab: window, bitis: 0, raf: 0, ro: null, yeni: null, anim: null, yedek: null, son: null, erit: 0, sonGez: 0, sonT: 0 };
  const sbEk = document.createElement('div'); sbEk.id = 'sb-ek'; sbEk.setAttribute('aria-hidden', 'true'); ana.after(sbEk);
  const sbEkH = () => parseFloat(sbEk.style.height) || 0;
  const sbEkYaz = (h) => { sbEk.style.height = h > 0.5 ? `${Math.ceil(h)}px` : ''; };
  const YEREL_CAPA = (() => { try { return oku('dk:sbjs') !== '1' && !!(window.CSS && CSS.supports && CSS.supports('overflow-anchor', 'auto')); } catch (e) { return false; } })();
  const SB_BLOK = 'h1,h2,h3,h4,p,li,figure,table,tr,summary,pre,blockquote,dt,dd,.cift,.tex-blok,.formul-kap,.oyn-a,.oyn-ust,.oyn-dug,.coz-kip,.cozum-bas,.isr-lejant,.bag,.ak-s,.ak-b'; // tablo satırı / TR-EN çifti: uzun tablonun ortasında okurken satır yerinde kalır
  // görünür alanın üst çizgisi: üst şerit + (yapışmışsa) takip çubuğunun alt kenarı; çekmece içinde kutunun üstü
  function sbUstB(kab) {
    if (kab !== window) return { y: kab.getBoundingClientRect().top, yap: false };
    const u = $('#ust'); // ESZ KABUK: takip çubuğu üst çubuğun içinde → yapışkan bölge tek çubuk
    return { y: u ? Math.max(0, u.getBoundingClientRect().bottom) : 0, yap: false };
  }
  const sbUst = (kab) => sbUstB(kab).y;
  const sbAlt = (kab) => (kab === window ? innerHeight - altPay() : kab.getBoundingClientRect().bottom);
  // kapalı <details> içi (content-visibility) de görünmez sayılır: checkVisibility
  const sbGorunur = (el) => !!el && el.isConnected && el.getClientRects().length > 0 && (!el.checkVisibility || el.checkVisibility());
  const sbYapiskan = (el, dur) => { for (let x = el; x && x !== dur && x !== document.body; x = x.parentElement) { const p = getComputedStyle(x).position; if (p === 'sticky' || p === 'fixed') return true; } return false; };
  // ekrandaki ilk blok: görünür alanda başlayan ilk blok (DOM sırası; genişlik değişince satırları yeniden dizilse de başı yerinde kalır);
  // yoksa yapışkan çubukların altına uzanan ilk blok. Yapışkan kutuların (takip çubuğu, masadaki dizin) içi sayılmaz.
  function sbIlkBlok(kab) {
    const kok = kab === window ? ana : kab, u = sbUst(kab), a = sbAlt(kab), dz = kab === window ? $('.dizin', ana) : null, dzY = !!dz && getComputedStyle(dz).position === 'sticky';
    let yedek = null;
    for (const el of kok.querySelectorAll(SB_BLOK)) {
      if (kab === window && (el.closest('.takip') || (dzY && dz.contains(el)))) continue;
      const r = el.getBoundingClientRect();
      if (!(r.height > 0 && r.bottom > u + 1) || (el.checkVisibility && !el.checkVisibility())) continue;
      if (r.top >= u - 0.5) return r.top < a - 24 || !yedek ? el : yedek;
      if (!yedek) yedek = el;
    }
    return yedek;
  }
  function sabitTut(capa, { kab = null, sure = 700, yeni = null, hedefY = null, yumusak = 0 } = {}) {
    const k = kab || (capa && ckIc.contains(capa) ? ckIc : window);
    if (capa && (!sbGorunur(capa) || sbYapiskan(capa, k === window ? null : k))) capa = null;
    const yedek = sbIlkBlok(k), el = capa || yedek;
    if (!el) return;
    const y = el.getBoundingClientRect().top, simdi = performance.now();
    Object.assign(SB, { el, kab: k, y, u0: sbUstB(k), sc: k === window ? scrollY : k.scrollTop, yeni, bitis: simdi + sure, basta: !capa && hedefY == null && (k === window ? scrollY < 1 : k.scrollTop < 1), yedek: yedek && yedek !== el ? { el: yedek, y: yedek.getBoundingClientRect().top } : null, anim: hedefY == null ? null : { t0: simdi, sure: Math.max(1, yumusak), y0: y, y1: hedefY } });
    document.documentElement.classList.add('sb-tut');
    if (!SB.ro && typeof ResizeObserver !== 'undefined') { SB.ro = new ResizeObserver(sbBoy); for (const x of [ana, ckIc]) SB.ro.observe(x, { box: 'border-box' }); }
    if (!SB.raf) SB.raf = requestAnimationFrame(sbKare);
  }
  function sabitBirak() { if (SB.raf) cancelAnimationFrame(SB.raf); Object.assign(SB, { raf: 0, el: null, yeni: null, anim: null, yedek: null }); document.documentElement.classList.remove('sb-tut'); }
  const sbYeniGoster = (el) => { if (SB.el && el) SB.yeni = el; };
  window.__dkSabit = { durum: () => ({ el: SB.el ? `${SB.el.tagName}.${SB.el.className}` : null, y: SB.y, kab: SB.kab === window ? 'window' : 'ck', ek: sbEkH(), yerel: YEREL_CAPA }), tut: (el, o) => sabitTut(el, o), birak: () => sabitBirak() }; // sınama kancası (tools/sabit_olc.cjs)
  // panel boyu / açılıp kapanma: koruma sürüyorsa uzat, yoksa ilk blokla başlat (ana akış görünmüyorsa da konum korunur)
  const sbPanel = (sure = 700) => { if (SB.el && SB.kab === window) SB.bitis = Math.max(SB.bitis, performance.now() + sure); else sabitTut(null, { kab: window, sure }); };
  function sbOtele(kab, d) {
    if (kab !== window) { kab.scrollTop += d; SB.sc = kab.scrollTop; return; }
    const max = document.documentElement.scrollHeight - innerHeight;
    if (d > 0 && scrollY + d > max + 0.5) sbEkYaz(sbEkH() + (scrollY + d - max) + 1); // belge kısaldı: sona geçici boşluk
    window.scrollTo({ top: scrollY + d, behavior: 'instant' });
    SB.sc = scrollY;
  }
  // korumanın dışında gezinildi mi (kullanıcı / kod)? İçerik kısalınca tarayıcının kenetlemesi (en sonda, yukarı) sayılmaz, düzeltilir.
  function sbDisGezinti() {
    const k = SB.kab, sc = k === window ? scrollY : k.scrollTop;
    if (SB.sc == null || Math.abs(sc - SB.sc) <= 1.5) return false;
    const max = k === window ? document.documentElement.scrollHeight - innerHeight : k.scrollHeight - k.clientHeight;
    if (sc < SB.sc && sc >= max - 1.5) { SB.sc = sc; return false; }
    return true;
  }
  function sbDuzelt() {
    let el = SB.el; if (!el) return;
    if (SB.kab !== window && sbDisGezinti()) { sabitBirak(); return; } // çekmece içinde (yerel çapa kapalı) dışarıdan gezinme korumayı bitirir; sayfada tarayıcının kendi çapası da düzeltilir
    if (!sbGorunur(el)) { // dokunulan öğe gizlendi / yeniden çizildi → baştaki ilk blok
      if (SB.yedek && sbGorunur(SB.yedek.el)) { SB.el = el = SB.yedek.el; SB.y = SB.yedek.y; SB.yedek = null; SB.anim = null; } else { sabitBirak(); return; } // (u0 başlangıçtaki kalır)
    }
    let hedef = SB.y;
    if (SB.anim) { const t = Math.min(1, (performance.now() - SB.anim.t0) / SB.anim.sure); hedef = SB.anim.y0 + (SB.anim.y1 - SB.anim.y0) * (1 - (1 - t) ** 3); if (t >= 1) { SB.y = SB.anim.y1; SB.anim = null; } }
    if (SB.kab === window && SB.u0 && SB.u0.yap && !SB.anim) { const un = sbUstB(window); if (un.yap) hedef += un.y - SB.u0.y; } // yapışık çubuk uzadı / kısaldı: blok çubuğun altında aynı aralıkta kalır
    const d = el.getBoundingClientRect().top - hedef;
    if (Math.abs(d) >= 0.5 && !(SB.basta && SB.kab === window && scrollY < 1)) sbOtele(SB.kab, d);
    const yn = SB.yeni; // yeni gösterilen adımın başı görünür alanda değilse oraya götür (bilinçli)
    if (yn && !SB.anim && sbGorunur(yn)) {
      const r = yn.getBoundingClientRect(), u = sbUst(SB.kab), a = sbAlt(SB.kab);
      SB.yeni = null;
      if (r.top < u + 4 || r.top > a - 56) Object.assign(SB, { el: yn, y: u + 8, u0: sbUstB(SB.kab), sc: SB.kab === window ? scrollY : SB.kab.scrollTop, yedek: null, anim: { t0: performance.now(), sure: 260, y0: r.top, y1: u + 8 }, bitis: Math.max(SB.bitis, performance.now() + 500) });
    }
  }
  function sbKare() {
    SB.raf = 0; if (!SB.el) return;
    sbDuzelt(); if (!SB.el) return;
    if (performance.now() < SB.bitis || SB.anim) SB.raf = requestAnimationFrame(sbKare);
    else { const k = SB.kab; sabitBirak(); if (!YEREL_CAPA && k === window) sbSonYaz(); }
  }
  // ResizeObserver: koruma sürerken boyut değişimi aynı karede düzeltilir; yerel çapası olmayan tarayıcıda boşta da son okunan blok korunur
  function sbBoy() {
    if (SB.el) { sbDuzelt(); return; }
    if (YEREL_CAPA || !SB.son || performance.now() - SB.sonGez < 250) return;
    const { el, y } = SB.son; if (!sbGorunur(el)) { SB.son = null; return; }
    const d = el.getBoundingClientRect().top - y; if (Math.abs(d) >= 0.5) sbOtele(window, d);
  }
  // yeniden çizimde (sınav kipinden çıkış) okunan yer: ilk bloğun imzası (kimlik ya da tür + metin) → çizimden sonra aynı blok aynı yere
  function sbImza() { const el = sbIlkBlok(window); return el ? { y: el.getBoundingClientRect().top, id: el.id || '', tag: el.tagName, m: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80), sY: scrollY } : { sY: scrollY }; }
  function sbImzaGit(im) {
    if (!im) return;
    let el = im.id ? document.getElementById(im.id) : null;
    if (!el && im.tag) for (const x of ana.querySelectorAll(im.tag)) if ((x.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80) === im.m && sbGorunur(x)) { el = x; break; }
    if (!el) { window.scrollTo({ top: im.sY, behavior: 'instant' }); return; }
    window.scrollTo({ top: Math.max(0, scrollY + el.getBoundingClientRect().top - im.y), behavior: 'instant' });
    sabitTut(el, { kab: window, sure: 500 });
  }
  function sbSonYaz() { if (SB.el) return; const el = sbIlkBlok(window); SB.son = el ? { el, y: el.getBoundingClientRect().top } : null; }
  // kullanıcı gezinirse koruma biter (panelde sürükleme / panel içi gezinme ana akışın korumasını bozmaz)
  const sbKes = (e) => { if (!SB.el) return; const panelde = !!(e.target && e.target.closest && e.target.closest('#cekmece')); if (SB.kab === window ? !panelde : panelde) sabitBirak(); };
  addEventListener('wheel', sbKes, { passive: true, capture: true });
  addEventListener('touchmove', sbKes, { passive: true, capture: true });
  addEventListener('keydown', (e) => { if (/^(PageUp|PageDown|ArrowUp|ArrowDown|Home|End| |j|k)$/.test(e.key) && !/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) sbKes(e); }, true);
  addEventListener('scroll', () => {
    if (!SB.el && sbEkH() && !SB.erit) SB.erit = requestAnimationFrame(() => { SB.erit = 0; if (SB.el) return; const kalan = document.documentElement.scrollHeight - (scrollY + innerHeight); if (kalan > 0.5) sbEkYaz(sbEkH() - kalan); });
    if (!YEREL_CAPA && !SB.el) { SB.sonGez = performance.now(); clearTimeout(SB.sonT); SB.sonT = setTimeout(sbSonYaz, 180); }
  }, { passive: true });
  // dokunulan denetim: değişimden önce (yakalama evresi) çapa; bağlar (gezinme) ve yapışkan kutular hariç
  document.addEventListener('click', (e) => {
    if (e.button) return;
    const t = e.target && e.target.closest && e.target.closest('summary, button, [role="button"], h2.kat-bas, .oyn-a');
    if (!t || t.closest('[data-git], [data-ck], [data-soru], [data-ana], a[href], .ck-ust, .kirinti, #ck-sekme, .ck-tutamak')) return;
    const kab = ana.contains(t) ? window : ckIc.contains(t) ? ckIc : null; if (!kab) return;
    if (t.matches('.dil-tumu, .oyn-hepsi, #hepsi, [data-ak="ac"]')) sabitTut(null, { kab }); // yerinde açılan içerik: okunan yer (ilk blok)
    else if (t.matches('#kapat')) sabitTut(t.closest('.cozum-bas'), { kab });
    else sabitTut(t, { kab });
  }, true);

  /* ---------- konu çekmecesi (DK316: kapanmadan gezinme) ----------
     Çekmece adresi ana sayfanın arkasına eklenir: #<ana sayfa>/k/<çekmece>
       <kavram>/<parça>           kavram (tanim · diyagram · formul · ispat · anim · kod · sorular · dil)
       _atlas                     kitabın kavram atlası: bölümler, kavramlar, sorular
       _bol/<bölüm-id>            bölüm görünümü
       _sozluk · _sozluk/<en> · _sozluk/<en>~<en2>   sözlük, terim, iki terim yan yana
     Geniş ekranda (≥ 1100 px) çekmece yana yerleşir; «Sabitle» açıkken soru değişince kapanmaz (/k/ eki korunur).
     Dar ekranda tam ekran açılır; çekmecedeki soru bağı ana sayfayı değiştirir, çekmece açık kalır. */
  const ck = $('#cekmece'), perde = $('#perde'), ckIc = $('#ck-ic');
  let ckDurum = null, ckAdim = 0, simdiK = null;
  const genisMq = matchMedia('(min-width:1100px)');
  const ckGenis = () => genisMq.matches;
  /* ETK2 DKM (26 Kas): bölünmüş görünüm her ekranda. Çekmece kipi (html[data-ckmod]):
     genis ≥ 1100 px yanda (sürüklenir) · yan = küçük tablet / yatay telefon, yan yana ≈ %50 (sürüklenir)
     · alt = dikey telefon: alttan açılan, tutamakla boyu değişen panel (%35 / %55 / %85 / tam); üstte ana akış ayrıca kayar. */
  const yanMq = matchMedia('(max-width:1099.98px) and (min-width:900px), (max-width:1099.98px) and (orientation:landscape) and (min-width:560px)');
  // ETK3 YUZEN: yüzen pencere açıksa kip «yuzen» (alt / yan / geniş kipin üstüne); dk:ckyuz = {acik, dikey, yatay}
  let ckYuz = (() => { try { return !!(JSON.parse(oku('dk:ckyuz') || 'null') || {}).acik; } catch (e) { return false; } })();
  const ckMod = () => (GOMULU ? 'genis' : ckYuz ? 'yuzen' : genisMq.matches ? 'genis' : yanMq.matches ? 'yan' : 'alt');
  const ckSabitSorar = () => ckMod() === 'genis' || ckMod() === 'yan'; // Sabitle düğmesi yalnız yanda; alt panel ve yüzen pencere hep açık kalır
  const ckYanda = () => ckMod() !== 'alt';
  const BOY = [0.35, 0.55, 0.85, 1];
  let ckBoy = (() => { const v = oku('dk:ckboy'); return v !== null && /^[0-3]$/.test(v) ? +v : 1; })();
  let ckBoyOnce = null, tikYut = false; // arama odağında geçici tam boy (sonra eski boy) · sürüklemenin ardından gelen tık yutulur
  const ckAnaGorunur = () => ckYanda() || ckBoy < 3; // ana akış çekmeceyle birlikte görünüyor mu?
  const altPay = () => (ckDurum && ckMod() === 'alt' ? BOY[ckBoy] * innerHeight : 0); // alttaki panelin örttüğü yükseklik
  let sabit = oku('dk:sabit') !== '0';
  const BOLUM_AD = {
    mto316: { '00-HARITA': 'Vize nasıl bir sınav?', '01-A-SU-BUTCESI': 'A · Su bütçesi', '02-B-YAGIS-OLCUM': 'B · Yağış ve ölçüm', '03-C-EKSTREM-PMP': 'C · Ekstremler ve PMP', '04-D-HAZNE-BUHARLASMA': 'D · Hazne ve buharlaşma', '05-E-AKIS-HECHMS': 'E · Akış ve HEC-HMS', '06-F-EK-HESAPLAR': 'F · Ek hesaplar', '07-Z-SON-30-DAKIKA': 'Z · Son 30 dakika' },
    mto323: { '00-harita': 'Kapsam', '01-birimler': '1 · Birimler', '02-sera-bulut': '2 · Sera etkisi ve bulutlar', '03-aerosol': '3 · Aerosol', '04-asit-pinatubo-enso': '4 · Asit yağmuru, Pinatubo, ENSO', '05-omur-kinetik': '5 · Ömür ve kinetik (ek)', '06-ozon': '6 · Ozon', '07-son': 'Son 30 dakika' },
    mto303e: { '00-GIRIS': 'Nasıl çalışılır', 'A-TEMELLER-ODE': 'A · Temeller ve ODE', 'B-FARK-PDE-ELIPTIK': 'B · Fark yaklaşımı ve eliptik PDE', 'C-ZAMAN-SEMALARI': 'C · Zaman şemaları', 'D-CFD-PRATIK': 'D · CFD pratiği', 'E-SON-30-DAKIKA': 'E · Son 30 dakika' },
  };
  const bolumAd = (K, b) => (BOLUM_AD[K.id] || {})[b.id] || b.ad;
  const bolumDolu = (K, b) => (K.kavramlar || []).some((k) => k.bolum === b.id) || b.ogeler.some((o) => o.tur === 'soru');
  const TRH = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  const norm = (s) => String(s ?? '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => TRH[c]).normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, '');
  // «S10'a dön», «S2'ye dön», «S6'ya dön»: sayının okunuşuna göre yönelme eki
  const yonelme = (id) => { const m = /(\d+)$/.exec(id || ''), n = m ? +m[1] : 0, b = n % 10, o = Math.floor(n / 10) % 10; return `${id}'${b ? ['', 'e', 'ye', 'e', 'e', 'e', 'ya', 'ye', 'e', 'a'][b] : ['e', 'a', 'ye', 'a', 'a', 'ye', 'a', 'e', 'e', 'a'][o]}`; };
  const dilK = (K, id) => (K && K.dil && K.dil.kavram && K.dil.kavram[id]) || null;
  const dilS = (K, id) => (K && K.dil && K.dil.soru && K.dil.soru[id]) || null;
  const szBul = (K, en) => (K.sozluk || []).find((x) => x.en.toLowerCase() === String(en || '').trim().toLowerCase());
  const parcaVar = (K, k, p) => p === 'sorular' || (p === 'sinav' ? !!snKv(K, k.id) : p === 'dil' ? !!dilK(K, k.id) : p === 'kimya' ? kimyaVar(K, k.id) : p === 'hesap' ? kavramHesap(K, k.id).length > 0 : !!(k.parcalar && k.parcalar[p]));
  // çekmece içi bağ: ana sayfa değişse de doğru yere gider (tıklamada o anki ana sayfaya eklenir)
  const ckBag = (kp, ic, sinif = '') => `<a href="#${kac(ckDurum ? ckDurum.onEk : '')}/k/${kac(kp)}" data-ck="${kac(kp)}"${sinif ? ` class="${sinif}"` : ''}>${ic}</a>`;

  /* --- TR ↔ EN gösterimi: cümle çifti, eşleşen ifadeler aynı renk; dokun ya da imleci getir → ikisi birlikte parlar --- */
  const ES_RENK = 6;
  function esIsle(metin, ifadeler, tr) {
    const t = String(metin ?? ''), kucuk = tr ? t.toLocaleLowerCase('tr') : t.toLowerCase(), aralik = [];
    for (const [s0, i] of ifadeler) {
      const s = String(s0 || '').trim(); if (!s) continue;
      let p = t.indexOf(s);
      if (p < 0) p = kucuk.indexOf(tr ? s.toLocaleLowerCase('tr') : s.toLowerCase());
      if (p < 0 || aralik.some(([a, b]) => p < b && p + s.length > a)) continue;
      aralik.push([p, p + s.length, i]);
    }
    aralik.sort((x, y) => x[0] - y[0]);
    let out = '', son = 0;
    for (const [a, b, i] of aralik) { out += `${kac(t.slice(son, a))}<span class="es es${i % ES_RENK}" data-es="${i}" tabindex="0">${kac(t.slice(a, b))}</span>`; son = b; }
    return out + kac(t.slice(son));
  }
  function ciftHTML(c, sinif = '') {
    const es = (c.es || []).filter((x) => Array.isArray(x) && x.length >= 2);
    return `<div class="cift${sinif ? ' ' + sinif : ''}"><p class="tr" lang="tr">${esIsle(c.tr, es.map((x, i) => [x[0], i]), true)}</p><p class="en" lang="en">${esIsle(c.en, es.map((x, i) => [x[1], i]), false)}</p></div>`;
  }
  const esYak = (el, on, kilit) => { const c = el.closest('.cift'); if (!c) return; $$(`.es[data-es="${el.dataset.es}"]`, c).forEach((x) => { if (kilit !== undefined) x.classList.toggle('kilit', kilit); x.classList.toggle('yan', on || x.classList.contains('kilit')); }); };
  const esHedef = (e) => e.target.closest && e.target.closest('.cift .es');
  document.addEventListener('mouseover', (e) => { const s = esHedef(e); if (s) esYak(s, true); });
  document.addEventListener('mouseout', (e) => { const s = esHedef(e); if (s) esYak(s, false); });
  document.addEventListener('focusin', (e) => { const s = esHedef(e); if (s) esYak(s, true); });
  document.addEventListener('focusout', (e) => { const s = esHedef(e); if (s) esYak(s, false); });
  document.addEventListener('click', (e) => { const s = esHedef(e); if (s) esYak(s, true, !s.classList.contains('kilit')); });

  /* --- karşılaştırma bloğu (Mihenk gibi): sütun başlığı → sütun öne çıkar + not; satır adı → satır parlar; Şunu bil; Kendini dene --- */
  const KR = [];
  function karsilastirHTML(kr) {
    const n = KR.push(kr) - 1, sut = kr.sutun || [], sat = kr.satir || [];
    return `<section class="kr" data-kr="${n}"><h3>${kac(kr.baslik || 'Karşılaştır')}</h3>
      <p class="kr-ipucu">Bir sütun başlığına dokun: o terim öne çıkar, notu açılır. Bir satır adına dokun: o özellik yan yana parlar.</p>
      <div class="tablo-kap"><table class="kr-t"><thead><tr><th scope="col"><span class="yok">Özellik</span></th>${sut.map((s, i) => `<th scope="col"><button type="button" class="kr-sut es${i % ES_RENK}" data-k="${i}" aria-pressed="false">${tIkinci(s.tr, s.en) ? `${tAdA(s.tr, s.en)}<small class="t-ikinci">${kac(s.tr)}</small>` : `<span lang="en">${kac(s.en)}</span><small>${kac(s.tr)}</small>`}</button></th>`).join('')}</tr></thead>
      <tbody>${sat.map((r, j) => `<tr data-r="${j}"><th scope="row"><button type="button" class="kr-sat" data-r="${j}" aria-pressed="false">${kac(r.ad)}</button></th>${sut.map((s, i) => `<td data-k="${i}">${kac((r.h || [])[i] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="kr-not" aria-live="polite" hidden></div>
      ${(kr.bil || []).length ? `<div class="kr-bil"><h4>Şunu bil</h4><ul>${kr.bil.map((b) => `<li>${kac(b)}</li>`).join('')}</ul></div>` : ''}
      ${(kr.dene || []).length ? `<div class="kr-dene" data-i="0"><h4>Kendini dene <small class="yok">· cümleye uyan terimi seç</small></h4><p class="kr-s" lang="en"></p><div class="kr-sec">${sut.map((s, i) => `<button type="button" class="kucuk" data-k="${i}" lang="en">${kac(s.en)}</button>`).join('')}</div><p class="kr-sonuc" aria-live="polite"></p><button type="button" class="kucuk kr-sonraki" hidden>Sonraki soru ›</button></div>` : ''}</section>`;
  }
  function deneYaz(kok) {
    const kr = KR[+kok.dataset.kr], d = $('.kr-dene', kok); if (!kr || !d) return;
    const i = (+d.dataset.i || 0) % kr.dene.length, q = kr.dene[i];
    $('.kr-s', d).textContent = `${i + 1}/${kr.dene.length} · ${q.s}`;
    const so = $('.kr-sonuc', d); so.textContent = ''; so.className = 'kr-sonuc';
    $$('.kr-sec button', d).forEach((x) => { x.disabled = false; x.classList.remove('dogru', 'yanlis'); });
    $('.kr-sonraki', d).hidden = true;
  }
  const krKur = (kok) => $$('.kr', kok).forEach(deneYaz);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.kr button'); if (!b) return;
    const kok = b.closest('.kr'), kr = KR[+kok.dataset.kr]; if (!kr) return;
    if (b.classList.contains('kr-sut')) {
      const k = +b.dataset.k, on = b.getAttribute('aria-pressed') !== 'true';
      $$('.kr-sut', kok).forEach((x) => x.setAttribute('aria-pressed', String(on && +x.dataset.k === k)));
      $$('td[data-k]', kok).forEach((td) => { td.classList.toggle('on', on && +td.dataset.k === k); td.classList.toggle('sonuk', on && +td.dataset.k !== k); });
      const s = kr.sutun[k], not = $('.kr-not', kok);
      not.hidden = !on; not.innerHTML = on ? `<b lang="en">${kac(s.en)}</b> · <i>${kac(s.tr)}</i>${s.not ? ` — ${kac(s.not)}` : ''}` : '';
    } else if (b.classList.contains('kr-sat')) {
      const r = +b.dataset.r, on = b.getAttribute('aria-pressed') !== 'true';
      $$('.kr-sat', kok).forEach((x) => x.setAttribute('aria-pressed', String(on && +x.dataset.r === r)));
      $$('tbody tr', kok).forEach((tr) => tr.classList.toggle('on', on && +tr.dataset.r === r));
    } else if (b.classList.contains('kr-sonraki')) {
      const d = $('.kr-dene', kok); d.dataset.i = (+d.dataset.i || 0) + 1; deneYaz(kok);
    } else if (b.closest('.kr-sec')) {
      const d = $('.kr-dene', kok), q = kr.dene[(+d.dataset.i || 0) % kr.dene.length], dogru = +b.dataset.k === +q.c;
      $$('.kr-sec button', d).forEach((x) => { x.disabled = true; if (+x.dataset.k === +q.c) x.classList.add('dogru'); });
      if (!dogru) b.classList.add('yanlis');
      const so = $('.kr-sonuc', d); so.className = `kr-sonuc ${dogru ? 'dogru' : 'yanlis'}`;
      so.textContent = `${dogru ? 'Doğru.' : `Yanlış — doğrusu: ${(kr.sutun[q.c] || {}).en || ''}.`} ${q.neden || ''}`;
      const sn = $('.kr-sonraki', d); sn.hidden = false; sn.textContent = kr.dene.length > 1 ? 'Sonraki soru ›' : 'Baştan';
    }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.kendin-ac, .dil-tumu'); if (!b) return;
    if (b.classList.contains('dil-tumu')) { const s = b.closest('.dil-blok'), ac = !s.classList.contains('tum'); s.classList.toggle('tum', ac); b.setAttribute('aria-expanded', String(ac)); b.textContent = ac ? 'Daha az göster' : `Tümünü göster (${$$('.cift', s).length})`; return; }
    const en = b.nextElementSibling, ac = en.hidden; en.hidden = !ac; b.setAttribute('aria-expanded', String(ac)); b.textContent = ac ? 'Cevabı gizle' : 'Cevabı göster';
  });

  function dilKavramHTML(K, k) {
    const D = dilK(K, k.id);
    if (!D) return '<p class="yok">Bu kavram için TR ↔ EN katmanı hazırlanıyor.</p>';
    const T = D.terim || [], szler = (K.sozluk || []).filter((s) => (s.kavram || []).includes(k.id));
    let h = '<p class="dil-ipucu">Türkçe satır küçük ve eğik, İngilizcesi hemen altında. Aynı renkli ifadeler birbirinin karşılığı: birine dokun ya da imleci getir, ikisi birlikte parlar.</p>';
    if (T.length) h += `<h3>Terimler</h3><div class="dil-kap"><table class="dil-terim"><thead><tr><th>TR</th><th>EN</th><th>Tür</th><th>Okunuş</th><th>Birlikte kullanılır</th></tr></thead><tbody>${T.map((t) => `<tr><td data-b="TR"><i>${kac(t.tr)}</i></td><td data-b="EN" lang="en"><b>${kac(t.en)}</b></td><td data-b="Tür">${kac(t.tur || '')}</td><td data-b="Okunuş">${t.oku ? `<span class="oku">${kac(t.oku)}</span>` : ''}${t.ipa ? ` <span class="ipa" lang="en">/${kac(t.ipa)}/</span>` : ''}</td><td data-b="Birlikte" lang="en">${(t.es || []).map(kac).join(' · ')}</td></tr>`).join('')}</tbody></table></div>`;
    for (const kr of D.karsilastir || []) h += karsilastirHTML(kr);
    if ((D.cumle || []).length) h += `<h3>Cümle cümle</h3>${D.cumle.map((c) => ciftHTML(c)).join('')}`;
    if ((D.sinav || []).length) h += `<h3>Sınav kâğıdına İngilizce şöyle yaz</h3>${D.sinav.map((c) => ciftHTML(c, 'sinav')).join('')}`;
    if ((D.kendin || []).length) h += `<h3>Kendin çevir</h3><p class="yok">Önce kendin düşün (ya da kâğıda yaz), sonra dokun.</p>${D.kendin.map((c) => `<div class="kendin"><p class="tr" lang="tr">${kac(c.tr)}</p><button type="button" class="kucuk kendin-ac" aria-expanded="false">Cevabı göster</button><p class="en" lang="en" hidden>${kac(c.en)}</p></div>`).join('')}`;
    if (szler.length) h += `<h3>Sözlükte</h3><div class="ilgili">${szler.map((s) => ckBag(`_sozluk/${s.en}`, `<span lang="en">${kac(s.en)}</span> · ${kac(s.tr)}`, 'soru-bag')).join('')}</div>`;
    return h;
  }
  // soru sayfası: soru metninin altında TR ↔ EN, yol haritasına kalıp eki, çözüm sonunda «Sınav kâğıdına İngilizce»
  function dilSoruEkle(K, q) {
    const D = dilS(K, q.id); if (!D) return;
    const c = D.cift || [], govde = $('.soru-govde', ana);
    let h = '';
    if (c.length) h += `<section class="dil-blok" id="dil-cift" aria-labelledby="dil-cift-h"><h2 id="dil-cift-h">TR ↔ EN <small>soru cümle cümle</small></h2><p class="dil-ipucu">Aynı renkli ifadeler birbirinin karşılığı: birine dokun ya da imleci getir.</p>${c.map((x, i) => ciftHTML(x, i >= 2 ? 'fazla' : '')).join('')}${c.length > 2 ? `<button type="button" class="kucuk dil-tumu" aria-expanded="false">Tümünü göster (${c.length})</button>` : ''}</section>`;
    for (const kr of D.karsilastir || []) h += karsilastirHTML(kr);
    if (h && govde) govde.insertAdjacentHTML('afterend', h);
    if ((D.kalip || []).length) {
      const li = D.kalip.map((k) => `<li class="kalip-dil"><span class="en-k" lang="en">${kac(k.en)}</span> → ${kac(k.tr)}${k.ipucu ? ` · ${isr('kisa', { kucuk: true })}<b>${kac(k.ipucu)}</b>` : ''}</li>`).join('');
      const ul = $('.yol ul.kalip', ana), yol = $('.yol', ana);
      if (ul) ul.insertAdjacentHTML('beforeend', li);
      else if (yol) $('h2', yol).insertAdjacentHTML('afterend', `<p class="yol-alt">Soruda bu ifadeyi görünce:</p><ul class="kalip">${li}</ul>`);
      else if (govde) govde.insertAdjacentHTML('afterend', `<section class="dil-blok"><p class="yol-alt">Soruda bu ifadeyi görünce:</p><ul class="kalip">${li}</ul></section>`);
    }
    if ((D.yaz || []).length) $('#cozum-son', ana)?.insertAdjacentHTML('afterbegin', `<section class="dil-blok dil-yaz" id="dil-yaz"><h3>Sınav kâğıdına İngilizce</h3><p class="dil-ipucu">Çözümün kilit satırları; sayılar kitaptakiyle aynı.</p>${D.yaz.map((x) => ciftHTML(x, 'sinav')).join('')}</section>`);
    krKur(ana);
  }

  /* --- zengin sözlük kartı: terime dokun → TR, tür, okunuş, fark, örnek, Karşılaştır, Kavrama git --- */
  const ipKart = document.createElement('div');
  ipKart.className = 'ip-kart'; ipKart.id = 'ip-kart'; ipKart.hidden = true; ipKart.setAttribute('role', 'dialog'); ipKart.setAttribute('aria-label', 'Terim');
  document.body.append(ipKart);
  let ipHedef = null;
  const ipAcik = () => !ipKart.hidden;
  function ipKapat() { ipKart.hidden = true; ipHedef = null; }
  function ipAc(el, K) {
    const s = szBul(K, el.dataset.en || el.textContent); if (!s) return false;
    const taban = location.hash.split('/k/')[0] || `#${K.id}`;
    const git = (kp, ad) => `<button type="button" data-git="${kac(`${taban}/k/${kp}`)}">${ad}</button>`;
    const kv = kvSira(K, s.kavram), tu = turEn(K, s.en);
    ipKart.innerHTML = `<div class="ip-bas"><b lang="en">${kac(s.en)}</b>${s.tur ? `<span class="tur">${kac(s.tur)}</span>` : ''}${s.oku ? `<span class="oku">${kac(s.oku)}</span>` : ''}${s.ipa ? `<span class="ipa" lang="en">/${kac(s.ipa)}/</span>` : ''}<button type="button" class="ip-x" aria-label="Kapat">×</button></div>
      <p class="ip-tr"><i>${kac(s.tr)}</i></p>${(s.es || []).length ? `<p><span class="yok">Birlikte:</span> <span lang="en">${s.es.map(kac).join(' · ')}</span></p>` : ''}
      ${s.fark ? `<p class="sz-fark"><b>Fark:</b> ${kac(s.fark)}</p>` : ''}${s.ornek ? ciftHTML(s.ornek) : ''}
      <div class="ip-dug">${(s.bak || []).map((b) => git(`_sozluk/${s.en}~${b}`, `Karşılaştır: <span lang="en">${kac(b)}</span>`)).join('')}${tu ? git(`_tur/${tu.id}`, `Türü aç: ${kac(tu.f)}`) : ''}${kv.map((k) => git(`${k.id}/tanim`, `Kavrama git: ${kac(k.sembol)} · ${kac(k.ad)}`)).join('')}${git(`_sozluk/${s.en}`, 'Sözlükte aç')}</div>`;
    ipKart.hidden = false; ipHedef = el;
    const r = el.getBoundingClientRect(), w = Math.min(380, innerWidth - 16);
    ipKart.style.width = `${w}px`; ipKart.style.left = `${Math.min(Math.max(8, r.left), innerWidth - w - 8)}px`; ipKart.style.top = '0px';
    const h = ipKart.offsetHeight; let y = r.bottom + 6;
    if (y + h > innerHeight - 8 && r.top - h - 6 > 8) y = r.top - h - 6;
    ipKart.style.top = `${Math.max(8, Math.min(y, innerHeight - h - 8))}px`;
    return true;
  }
  ipKart.addEventListener('click', (e) => { if (e.target.closest('.ip-x')) { const h = ipHedef; ipKapat(); h?.focus?.(); } else if (e.target.closest('[data-git]')) ipKapat(); });
  addEventListener('scroll', (e) => { if (ipAcik() && !ipKart.contains(e.target)) ipKapat(); }, true);
  addEventListener('resize', () => { if (ipAcik()) ipKapat(); }, { passive: true });

  /* --- çekmece görünümleri --- */
  function kirintiYaz(K, parcalar) {
    // ETK6 SADE: ilk iki halka (kitap › bölüm) görünür; sonrakiler (başlık ve sekmede zaten yazan) .etk6-kir-ek → kırıntıya dokununca açılır
    $('#kirinti').innerHTML = [[kac(K.kod), '_atlas'], ...parcalar].map(([ad, kp], i) => (i ? `<span class="ayrac${i >= 2 ? ' etk6-kir-ek' : ''}" aria-hidden="true">›</span> ` : '') + (kp ? ckBag(kp, ad, i >= 2 ? 'etk6-kir-ek' : '') : `<span${i >= 2 ? ' class="etk6-kir-ek"' : ''}>${ad}</span>`)).join(' ').replace('<a ', '<a data-bagk="_atlas" '); // ESZ4 F6: ilk halka = atlas (bağlamlı)
  }
  const siraHTML = (o, orta, s) => `${o ? ckBag(o[0], `‹ <span class="sira-ad">${o[1]}</span>`, 'sira-bag') : '<span class="sira-bos"></span>'}<span class="sira-orta yok">${orta}</span>${s ? ckBag(s[0], `<span class="sira-ad">${s[1]}</span> ›`, 'sira-bag sag') : '<span class="sira-bos"></span>'}`;
  const ustSekme = (K, sec) => [['_atlas', 'Atlas', 'atlas'], ...(snVar(K) ? [[snHedef(K), 'Sınav', 'sinav']] : []), ...(puVar(K) ? [['_pusula', 'Vize pusulası', 'pusula']] : []), ...(kesinSay(K) ? [['_kesin', 'Kesin bil', 'kesin']] : []), ...((K.kavramlar || []).length > 1 ? [['_ag', 'Ağ', 'ag']] : []), ...(turlar(K).length ? [['_tur', 'Türler', 'tur']] : []), ...(tepkimeler(K).length ? [['_tepkime', 'Tepkimeler', 'tepkime']] : []), ...(donguler(K).length ? [['_dongu', 'Çevrimler', 'dongu']] : []), ...(HS(K).length ? [['_hesap', 'Hesap', 'hesap']] : []), ...((K.kavramlar || []).length > 1 || czKars(K).length ? [['_kars', 'Karşılaştır', 'kars']] : []), ...(terimVar(K) ? [['_terim', `Terimler (${K.terim.n || (K.terim.terim || []).length})`, 'terim']] : []), ['_sozluk', `Sözlük (${(K.sozluk || []).length})`, 'sozluk']].map(([kp, ad, id]) => { const b = id === 'sinav' ? '_sinav' : kp; return skHTML(id, ad, sec === id, `data-ck="${kac(bagKp(K, b))}" data-bagk="${b}"`); }).join(''); // ESZ4 F6: bağlam
  function soruCip(K, sid, uzun) {
    const q = K.sorular[sid]; if (!q) return '';
    const simdi = ckDurum && ckDurum.qid === sid, s = simdi ? ' simdi' : '', ac = simdi ? ' aria-current="page"' : '';
    return uzun ? `<a class="soru-bag${s}" href="#${K.id}/${sid}" data-soru="${sid}"${ac}>${sid} · ${kac(q.baslik)} <span class="yok">s. ${q.pdf_soru ?? '—'}</span></a>`
      : `<a class="soru-cip${s}" href="#${K.id}/${sid}" data-soru="${sid}" title="${kac(q.baslik)} · PDF s. ${q.pdf_soru ?? '—'}" aria-label="${sid} · ${kac(q.baslik)}"${ac}>${sid}</a>`;
  }
  const kavramSatir = (K, k) => `<li class="kv-li">${ckBag(`${k.id}/tanim`, `<span class="sem">${kac(k.sembol)}</span>${tIkinci(k.ad, k.en) ? `${tAdA(k.ad, k.en, 'ad')}<span class="en t-ikinci">${kac(k.ad)}</span>` : `<span class="ad">${kac(k.ad)}</span>${k.en ? `<span class="en" lang="en">${kac(k.en)}</span>` : ''}`}${rozetHTML(K, k)}`, 'kv-sat')}${(K.kavramlar || []).length > 1 ? krEkleDug(K, k, true) : ''}</li>`;
  // TR↔EN rozeti (DK316) aynen; kimya / hesap verisi olan kitapta rozetler bir kapta toplanır
  const rozetHTML = (K, k) => {
    const d = dilK(K, k.id) ? '<span class="dil-rozet" title="TR ↔ EN katmanı var">TR↔EN</span>' : '';
    const km = kimyaVar(K, k.id) ? '<span class="dil-rozet kim-rozet" title="Kimya: türler, tepkimeler, çevrim">Kimya</span>' : '';
    const hs = kavramHesap(K, k.id).length ? '<span class="dil-rozet hs-rozet" title="Hesap aracı var">Hesapla</span>' : '';
    const sv = SV(K), sn = sv && (sv.kavram || {})[k.id] ? snNokta(sv.kavram[k.id].olasilik, true) : '';
    return km || hs || sn ? `<span class="rozetler">${sn}${d}${km}${hs}</span>` : d;
  };
  const bolumSorulari = (K, b) => b.ogeler.filter((o) => o.tur === 'soru').map((o) => o.id).filter((id) => K.sorular[id]);

  function atlasCk(K, ayni) {
    kirintiYaz(K, [['Kavram atlası', null]]);
    $('#ck-baslik').innerHTML = `${kac(K.kod)} · kavram atlası<small>${kac(K.ad)} · ${(K.kavramlar || []).length} kavram · ${Object.keys(K.sorular).length} soru</small>`;
    $('#ck-sira').innerHTML = ''; $('#ck-sekme').innerHTML = ustSekme(K, 'atlas');
    if (ayni) return;
    const sv = SV(K);
    ckIc.innerHTML = `<p class="ck-not">Bir bölüme, kavrama ya da soruya dokun; çekmece açık kalır. Kavram satırı: sembol · Türkçe ad · İngilizce ad.</p>${atlasGirisHTML(K)}${K.bolumler.filter((b) => bolumDolu(K, b)).map((b) => {
      const kv = (K.kavramlar || []).filter((k) => k.bolum === b.id), sq = bolumSorulari(K, b);
      return `<section class="at-bol"><h3>${ckBag(`_bol/${b.id}`, kac(bolumAd(K, b)))} <span class="say">${kv.length} kavram · ${sq.length} soru</span>${sv && (sv.bolum || {})[b.id] ? snNokta(sv.bolum[b.id].olasilik) : ''}</h3>${kv.length ? `<ul class="kv-liste">${kv.map((k) => kavramSatir(K, k)).join('')}</ul>` : ''}${sq.length ? `<div class="soru-cipler"><span class="yok">Sorular:</span> ${sq.map((s) => soruCip(K, s)).join('')}</div>` : ''}</section>`;
    }).join('')}`;
  }
  /* ---------- ETK4 ONARIM (27 Kas): Konu atlası tam sayfa · sınava özgü pusula · kavram ağı listesi ----------
     #<kitap>/kavram (takma ad #<kitap>/atlas): eskiden sessizce ilk soruya düşüyordu → konu (bölüm) → kavramlar → sorular; kavram
     yan çekmecede (telefonda alt panelde) açılır, sayfa yerinde kalır.
     Sınav özgüllüğü: çekmecedeki «Sınav» sekmesi bulunulan parçanın pusulasını açar (snHedef): kavram → _sinav/kavram/<id>,
     terim kartı / sözlük → bağlı üst kavram (terim işaretli: _sinav/kavram/<id>/<terim>), kendi notu olmayan kavram → bölümün notu
     (_sinav/bol/<bölüm>/<kavram>), konu / bölüm → _sinav/bol/<bölüm>, soru → _sinav/soru/<S>; «Bütün sınav pusulası →» bağı her zaman. */
  function snHedef(K, kPart) {
    if (kPart == null) kPart = ckDurum && ckDurum.K === K ? ckDurum.kPart : '';
    const V = SV(K);
    if (!V) return '_sinav';
    const [bas, ...kalan] = String(kPart || '').split('/');
    if (bas === '_sinav') return kPart || '_sinav';
    const kv = (kid, vz) => { const k = kavramBul(K, kid); if (!k) return null; if (snKv(K, kid)) return `_sinav/kavram/${kid}${vz ? '/' + vz : ''}`; return k.bolum && (V.bolum || {})[k.bolum] ? `_sinav/bol/${k.bolum}/${kid}` : null; };
    const terimden = (t) => { for (const x of ((t && t.bag) || {}).kavram || []) { const r = kv(x, t.id); if (r) return r; } return null; };
    if (bas === '_terim' && kalan[0]) return terimden(terimBul(K, kalan[0])) || '_sinav';
    if (bas === '_sozluk' && kalan[0]) {
      const en = enNorm(kalan.join('/').split('~')[0]);
      const tv = TV[K.id], t = tv ? [...tv.bul.values()].find((x) => enNorm(x.en) === en) : null;
      const k = (K.kavramlar || []).find((x) => enNorm(x.en) === en);
      return (t && terimden(t)) || (k && kv(k.id)) || '_sinav';
    }
    if (bas === '_bol' && kalan[0]) return (V.bolum || {})[kalan[0]] ? `_sinav/bol/${kalan[0]}` : '_sinav';
    if (bas === '_konu' && kalan[0]) { const x = ogeBul(K, kalan[0]); return x && (V.bolum || {})[x.b.id] ? `_sinav/bol/${x.b.id}` : '_sinav'; }
    if (bas === '_soru' && kalan[0]) return (V.soru || {})[kalan[0]] ? `_sinav/soru/${kalan[0]}` : '_sinav';
    if (bas === '_hesap' && kalan[0]) { const h = hesapBul(K, kalan[0]); return (h && (h.kavram || []).map((x) => kv(x)).find(Boolean)) || '_sinav'; }
    if (bas && !bas.startsWith('_')) return kv(bas) || '_sinav';
    return '_sinav';
  }
  // metindeki adları işaretle (yalnız düz metin; formül / SVG / düğme içi atlanır)
  function snVurgula(kok, adlar) {
    const A = [...new Set((adlar || []).map((x) => String(x || '').trim()).filter((x) => x.length >= 3))].sort((a, b) => b.length - a.length);
    if (!kok || !A.length) return 0;
    const kacRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rx = new RegExp(`(${A.map(kacRx).join('|')})`, 'iu');
    const L = [], yuru = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT);
    for (let n = yuru.nextNode(); n; n = yuru.nextNode()) { const p = n.parentElement; if (p && !p.closest('svg, mark, button, .tex-blok, .mk-f, .sn-ust-kv') && rx.test(n.data)) L.push(n); }
    let say = 0;
    for (const n of L) {
      const parca = n.data.split(new RegExp(`(${A.map(kacRx).join('|')})`, 'giu'));
      const f = document.createDocumentFragment();
      parca.forEach((s, i) => { if (!s) return; if (i % 2) { const m = document.createElement('mark'); m.className = 'sn-vurgu'; m.textContent = s; f.append(m); say++; } else f.append(s); });
      n.replaceWith(f);
    }
    return say;
  }
  // _sinav/kavram/<id>[/<terim>] · _sinav/bol/<bölüm>[/<kavram>] · _sinav/soru/<S> → true (çizildi) ya da false (bütün pusula)
  function snOzelCk(K, ne, ayni) {
    const V = SV(K); if (!V || !ne) return false;
    const [tur, id, vz] = String(ne).split('/');
    const tum = (ek = '') => `<p class="sn-tum">${ek}${ckBag('_sinav', 'Bütün sınav pusulası →', 'soru-bag')}</p>`;
    if (tur === 'kavram') {
      const k = kavramBul(K, id), X = k && snKv(K, id); if (!X) return false;
      const t = vz ? terimBul(K, vz) : null;
      kirintiYaz(K, [['Sınav pusulası', '_sinav'], [`${kac(k.sembol)} · ${kac(k.ad)}`, null]]);
      $('#ck-baslik').innerHTML = `Sınav · ${kac(k.ad)}<small>${t ? `${kac(t.tr)} · en yakın üst kavramın notu` : 'yalnız bu kavram'}</small>`;
      if (ayni) return true;
      const ust = t ? `<div class="sn-ust-kv"><p><b>${kac(t.tr)}</b>${t.en ? ` <span class="yok" lang="en">${kac(t.en)}</span>` : ''}${(t.tanim || [])[0] ? `: ${kac(t.tanim[0])}` : ''}</p><p class="yok">Bu terimin ayrı sınav notu yok. Aşağıdaki not en yakın üst kavramın (${kac(k.sembol)} · ${kac(k.ad)}); terim geçtiği yerde işaretli.</p><p>${ckBag(`_terim/${t.id}`, 'Terim kartına dön →', 'soru-bag')}</p></div>` : '';
      ckIc.innerHTML = `${ust}${sinavKavramHTML(K, k)}${tum(ckBag(`${k.id}/tanim`, 'Kavramın tanımı →', 'soru-bag') + ' ')}`;
      if (t) snVurgula(ckIc, [t.tr, t.kisa, ...(t.es || []).filter((x) => /[a-zçğıöşü]/i.test(x))]);
      return true;
    }
    if (tur === 'bol') {
      const b = K.bolumler.find((x) => x.id === id); if (!b || !(V.bolum || {})[b.id]) return false;
      const vk = vz ? kavramBul(K, vz) : null, kv = (K.kavramlar || []).filter((k) => k.bolum === b.id && snKv(K, k.id)), sq = bolumSorulari(K, b).filter((s) => (V.soru || {})[s]);
      kirintiYaz(K, [['Sınav pusulası', '_sinav'], [kac(bolumAd(K, b)), null]]);
      $('#ck-baslik').innerHTML = `Sınav · ${kac(bolumAd(K, b))}<small>${vk ? `${kac(vk.ad)} · bölümün notu` : 'yalnız bu bölüm'}</small>`;
      if (ayni) return true;
      let h = vk ? `<div class="sn-ust-kv"><p><b>${kac(vk.sembol)} · ${kac(vk.ad)}</b>: bu kavramın ayrı sınav notu yok. Aşağıdaki not en yakın üst başlığın (bölüm); kavram geçtiği yerde işaretli.</p></div>` : '';
      h += snSeritHTML(K, V, b, false) + (V.akis || []).filter((a) => a.yer === `bol:${b.id}`).map((a) => snAkisHTML(K, a, true)).join('');
      if (kv.length) h += `<h3>Bu bölümün kavramları</h3><ul class="sn-sira sn-dz">${kv.map((k) => `<li${vk && vk.id === k.id ? ' class="sn-vurgu-li"' : ''}>${ckBag(`_sinav/kavram/${k.id}`, `${snNokta(snKv(K, k.id).olasilik, true)} <b>${kac(k.sembol)}</b> ${kac(k.ad)}`, 'soru-bag')}</li>`).join('')}</ul>`;
      if (sq.length) h += `<h3>Bu bölümün soruları</h3><ul class="sn-sira sn-dz">${sq.map((s) => `<li>${ckBag(`_sinav/soru/${s}`, `${snNokta(V.soru[s].olasilik, true)} <b>${s}</b> ${kac(kisalt(K.sorular[s].baslik, 60))}`, 'soru-bag')}</li>`).join('')}</ul>`;
      ckIc.innerHTML = h + tum();
      if (vk) snVurgula(ckIc, [vk.ad]);
      return true;
    }
    if (tur === 'soru') {
      const q = K.sorular[id], S = q && (V.soru || {})[id]; if (!S) return false;
      const b = K.bolumler.find((x) => x.ogeler.some((o) => o.tur === 'soru' && o.id === q.id));
      kirintiYaz(K, [['Sınav pusulası', '_sinav'], ...(b && (V.bolum || {})[b.id] ? [[kac(bolumAd(K, b)), `_sinav/bol/${b.id}`]] : []), [q.id, null]]);
      $('#ck-baslik').innerHTML = `Sınav · ${q.id}<small>${kac(kisalt(q.baslik, 60))} · yalnız bu soru</small>`;
      if (ayni) return true;
      ckIc.innerHTML = snNotHTML(K, S) + (V.akis || []).filter((a) => a.yer === `soru:${q.id}`).map((a) => snAkisHTML(K, a, true)).join('') + mkKesinAdimlar(K, (x) => x.id === q.id, 8) + tum(soruCip(K, q.id, true) + ' ');
      return true;
    }
    return false;
  }
  // Konu atlası tam sayfa
  function atlasSayfa(K) {
    const L = K.kavramlar || [], B = K.bolumler.filter((b) => bolumDolu(K, b)), on = `#${K.id}/kavram/k/`;
    document.title = `Konu atlası · ${K.kod}`;
    const git = [['_ag', 'Kavram ağı', L.length > 1], ['_sozluk', `Sözlük (${(K.sozluk || []).length})`, (K.sozluk || []).length], ['_terim', 'Terimler', terimVar(K)], ['_kars', 'Karşılaştır', L.length > 1 || czKars(K).length], ['_kesin', 'Kesin bil', kesinSay(K)], ['_sinav', 'Sınav pusulası', snVar(K)], ['_atlas', 'Yan çekmecede atlas', true]].filter((x) => x[2]);
    const satir = (k) => `<li class="kv-li"><a class="kv-sat" href="${on}${kac(k.id)}/tanim"><span class="sem">${kac(k.sembol)}</span><span class="ad">${kac(k.ad)}</span>${k.en ? `<span class="en" lang="en">${kac(k.en)}</span>` : ''}${rozetHTML(K, k)}</a></li>`;
    ana.innerHTML = `<div class="kitap-yer"><div class="ka-sayfa">${takipHTML(K, null)}
      <h1>Konu atlası</h1><p class="ka-alt">${kac(K.kod)} · ${B.length} konu · ${L.length} kavram · ${Object.keys(K.sorular).length} soru</p>
      <ul class="ka-nasil"><li>Konu adına dokun: konu özeti ve formüller.</li><li>Kavrama dokun: yanda açılır (telefonda altta); bu sayfa yerinde kalır.</li></ul>
      <nav class="ka-git" aria-label="Atlas görünümleri">${git.map(([kp, ad]) => `<a class="ka-cip" href="${on}${kp}" data-bagk="${kp}">${sim(GIRIS_SIM[kp] || 'atlas')}${ad}</a>`).join('')}</nav>
      ${B.map((b) => { const kv = L.filter((k) => k.bolum === b.id), sq = bolumSorulari(K, b); return `<section class="at-bol ka-bol" data-bol="${kac(b.id)}"><h2><a href="#${K.id}/bol/${kac(b.id)}">${kac(bolumAd(K, b))}</a> <span class="say">${kv.length} kavram · ${sq.length} soru</span></h2>${kv.length ? `<ul class="kv-liste">${kv.map(satir).join('')}</ul>` : ''}${sq.length ? `<div class="soru-cipler"><span class="yok">Sorular:</span> ${sq.map((s) => soruCip(K, s)).join('')}</div>` : ''}</section>`; }).join('')}
    </div></div>`;
    ana.dataset.sayfa = 'kavram';
    glifDuzelt(ana); isrSusle(ana);
    takipBagla(K);
    sinavSusle(K);
  }
  // kavram ağı: liste görünümü (telefonda açık ve şeklin önünde; masada katlı, şeklin altında)
  function agListeHTML(K, L, E, bolIds, renk, kisa, dar, ic) {
    const komsu = L.map(() => []); E.forEach(([i, j]) => { komsu[i].push(j); komsu[j].push(i); });
    return `<details class="ag-liste"${dar ? ' open' : ''}><summary>Liste: kavram kavram bağlar</summary>${bolIds.map((bid) => {
      const b = K.bolumler.find((x) => x.id === bid), I = L.map((k, i) => (k.bolum === bid && (!ic || ic.has(i)) ? i : -1)).filter((i) => i >= 0);
      if (!I.length) return '';
      return `<section class="ag-l-bol"><h4><span class="ag-l-nokta" style="background:${renk(bid)}"></span>${kac(b ? bolumAd(K, b) : bid)}</h4><ul>${I.map((i) => `<li>${ckBag(`${L[i].id}/tanim`, `<b>${kac(L[i].sembol)}</b> ${kac(L[i].ad)}`, 'ag-l-ad')}${komsu[i].length ? `<span class="ag-l-bag">${komsu[i].map((j) => ckBag(`${L[j].id}/tanim`, kac(kisa(L[j].ad)), 'ag-l-cip')).join('')}</span>` : ''}</li>`).join('')}</ul></section>`;
    }).join('')}</details>`;
  }
  window.__dkOnarim = { snHedef: (K, kp) => snHedef(K || simdiK, kp), vurgula: snVurgula }; // sınama kancası
  function bolumCk(K, bid, ayni) {
    const b = K.bolumler.find((x) => x.id === bid);
    if (!b) return atlasCk(K, false);
    const kv = (K.kavramlar || []).filter((k) => k.bolum === b.id), sq = bolumSorulari(K, b);
    kirintiYaz(K, [[kac(bolumAd(K, b)), `_bol/${b.id}`]]);
    $('#ck-baslik').innerHTML = `${kac(bolumAd(K, b))}<small>${kv.length} kavram · ${sq.length} soru</small>`;
    const dolu = K.bolumler.filter((x) => bolumDolu(K, x)), i = dolu.indexOf(b), o = dolu[i - 1], s = dolu[i + 1];
    $('#ck-sira').innerHTML = siraHTML(o && [`_bol/${o.id}`, kac(bolumAd(K, o))], `${i + 1} / ${dolu.length} bölüm`, s && [`_bol/${s.id}`, kac(bolumAd(K, s))]);
    $('#ck-sekme').innerHTML = ustSekme(K, '');
    if (ayni) return;
    const idler = new Set(kv.map((k) => k.id)), sz = (K.sozluk || []).filter((t) => (t.kavram || []).some((id) => idler.has(id)));
    ckIc.innerHTML = `${kv.length || sq.length ? soBolumHTML(K, b, kv, sq) : ''}
      ${b.ogeler.some((x) => x.tur !== 'soru') ? `<p><a class="soru-bag" href="#${K.id}/bol/${b.id}" data-ana="bol/${b.id}">Bölümün konu özeti ve formülleri (ana sayfada) →</a></p>` : ''}
      ${sz.length ? `<h3>Bu bölümün terimleri · TR ↔ EN</h3><div class="ilgili">${sz.map((t) => ckBag(`_sozluk/${t.en}`, tIkinci(t.tr, t.en) ? `${tAdA(t.tr, t.en)} <span class="yok t-ikinci">${kac(t.tr)}</span>` : `<span lang="en">${kac(t.en)}</span> · ${kac(t.tr)}`, 'soru-bag')).join('')}</div>` : ''}
      ${b.ogeler.filter((x) => x.tur === 'terim').map((x) => `<section class="bol-terim"><h3>${kac(x.baslik)}</h3>${x.html}</section>`).join('')}`;
    texDoldur(ckIc, K);
    soKur(ckIc, K, null); // ESZ5 D1
  }
  function szKart(K, s, ad) {
    if (!s) return `<div class="sz-kart"><p class="yok"><span lang="en">${kac(ad)}</span> sözlükte yok.</p></div>`;
    const kv = kvSira(K, s.kavram), tu = turEn(K, s.en);
    return `<article class="sz-kart"><h3><span lang="en">${kac(s.en)}</span> ${s.tur ? `<span class="tur">${kac(s.tur)}</span>` : ''}</h3>
      ${s.oku || s.ipa ? `<p class="oku-sat">${s.oku ? `<span class="oku">${kac(s.oku)}</span>` : ''}${s.ipa ? ` <span class="ipa" lang="en">/${kac(s.ipa)}/</span>` : ''}</p>` : ''}
      <p class="sz-tr"><i>${kac(s.tr)}</i></p>
      ${(s.es || []).length ? `<p><span class="yok">Birlikte kullanılır:</span> <span lang="en">${s.es.map(kac).join(' · ')}</span></p>` : ''}
      ${s.fark ? `<p class="sz-fark"><b>Fark:</b> ${kac(s.fark)}</p>` : ''}${s.ornek ? ciftHTML(s.ornek) : ''}
      ${(s.bak || []).length ? `<p class="sz-dug"><span class="yok">Karşılaştır:</span> ${s.bak.map((x) => ckBag(`_sozluk/${s.en}~${x}`, `<span lang="en">${kac(s.en)} ↔ ${kac(x)}</span>`, 'soru-bag')).join(' ')}</p>` : ''}
      ${tu ? `<p class="sz-dug"><span class="yok">Tür:</span> ${ckBag(`_tur/${tu.id}`, `Türü aç: <b>${kac(tu.f)}</b> · ${kac(iki(tu.ad).tr)}`, 'soru-bag')}</p>` : ''}
      ${kv.length ? `<p class="sz-dug"><span class="yok">Kavram:</span> ${kv.map((k) => ckBag(`${k.id}/${dilK(K, k.id) ? 'dil' : 'tanim'}`, `${kac(k.sembol)} · ${kac(k.ad)}`, 'soru-bag')).join(' ')}</p>` : ''}
      ${szTerimHTML(K, s)}${s.kaynak ? `<p class="yok sz-kaynak">Kaynak: ${kac(s.kaynak)}</p>` : ''}
      ${!s.tur && !s.fark && !s.ornek ? '<p class="yok">Bu terimin okunuşu, farkı ve örneği hazırlanıyor.</p>' : ''}</article>`;
  }
  function sozlukCk(K, ne, ayni) {
    const sz = [...(K.sozluk || [])].sort((a, b) => a.en.localeCompare(b.en, 'en'));
    $('#ck-sekme').innerHTML = ustSekme(K, ne ? '' : 'sozluk');
    if (!ne) {
      kirintiYaz(K, [['Sözlük', null]]);
      $('#ck-baslik').innerHTML = `Sözlük · TR ↔ EN<small>${sz.length} terim · dokun: anlamı, okunuşu, karıştırılan terimle farkı</small>`;
      $('#ck-sira').innerHTML = '';
      if (ayni) return;
      ckIc.innerHTML = `<ul class="sz-liste">${sz.map((s) => `<li>${ckBag(`_sozluk/${s.en}`, `${tIkinci(s.tr, s.en) ? tAdA(s.tr, s.en, 'en') : `<span class="en" lang="en">${kac(s.en)}</span>`}${s.tur ? `<span class="tur">${kac(s.tur)}</span>` : ''}<span class="tr${tIkinci(s.tr, s.en) ? ' t-ikinci' : ''}">${kac(s.tr)}</span>`, 'sz-sat')}</li>`).join('')}</ul>`; // ESZ5 D4
      return;
    }
    const [a, b] = ne.split('~'), A = szBul(K, a), B = b ? szBul(K, b) : null;
    kirintiYaz(K, [['Sözlük', '_sozluk'], [b ? `${kac(a)} ↔ ${kac(b)}` : kac(a), null]]);
    $('#ck-baslik').innerHTML = b ? `<span lang="en">${kac(a)}</span> ↔ <span lang="en">${kac(b)}</span><small>iki terim yan yana</small>` : `<span lang="en">${kac(A ? A.en : a)}</span><small>${kac(A ? A.tr : 'sözlükte yok')}</small>`;
    const i = A && !b ? sz.indexOf(A) : -1, o = sz[i - 1], s = i >= 0 ? sz[i + 1] : null;
    $('#ck-sira').innerHTML = i >= 0 ? siraHTML(o && [`_sozluk/${o.en}`, kac(o.en)], `${i + 1} / ${sz.length}`, s && [`_sozluk/${s.en}`, kac(s.en)]) : '';
    if (ayni) return;
    ckIc.innerHTML = b ? `<div class="sz-yan">${szKart(K, A, a)}${szKart(K, B, b)}</div>` : szKart(K, A, a);
  }
  function kavramCk(K, kid, parca, ayni, ek) {
    const k = kavramBul(K, kid);
    if (!k) return atlasCk(K, false);
    if (!parcaVar(K, k, parca)) parca = 'tanim';
    const D = dilK(K, k.id), b = K.bolumler.find((x) => x.id === k.bolum);
    const parcaAd = parca === 'sorular' ? 'Sorular' : parca === 'sinav' ? 'Sınav' : parca === 'dil' ? 'TR ↔ EN' : parca === 'kimya' ? 'Kimya' : parca === 'hesap' ? 'Hesapla' : (PAD[parca] || 'Tanım');
    kirintiYaz(K, [...(b ? [[kac(bolumAd(K, b)), `_bol/${b.id}`]] : []), [`${kac(k.sembol)} ${kac(k.ad)}`, `${k.id}/tanim`], [parcaAd, `${k.id}/${parca}`]]);
    const X = snKv(K, k.id);
    $('#ck-baslik').innerHTML = tIkinci(k.ad, k.en) ? `${kac(k.sembol)} · ${tAdA(k.ad, k.en)}${X ? snNokta(X.olasilik, true) : ''}<small class="t-ikinci">${kac(k.ad)}</small><span class="ck-dar-sekme"> · ${kac(parcaAd)}</span>` : `${kac(k.sembol)} · ${kac(k.ad)}${X ? snNokta(X.olasilik, true) : ''}<small lang="en">${kac(k.en || '')}</small><span class="ck-dar-sekme"> · ${kac(parcaAd)}</span>`; // ESZ5 D4
    const L = K.kavramlar || [], i = L.indexOf(k), o = L[i - 1], s = L[i + 1], kp = (x) => `${x.id}/${parcaVar(K, x, parca) ? parca : 'tanim'}`;
    $('#ck-sira').innerHTML = siraHTML(o && [kp(o), `${kac(o.sembol)} ${kac(o.ad)}`], `<span class="sira-kv">kavram </span>${i + 1} / ${L.length}`, s && [kp(s), `${kac(s.sembol)} ${kac(s.ad)}`]);
    const parcalar = PARCA.filter(([p]) => k.parcalar && k.parcalar[p]), taban = `#${ckDurum.onEk}/k/${k.id}/`;
    const sekme = ([p, ad]) => skHTML('p:' + p, ad, p === parca, `data-git="${kac(taban + p)}"`), onc = (p) => { const j = ETK6_ONC.indexOf(p); return j < 0 ? 99 : j; };
    $('#ck-sekme').innerHTML = [...parcalar.slice(0, 1), ...(X ? [['sinav', 'Sınav']] : []), ...(D ? [['dil', 'TR ↔ EN']] : []), ...(kimyaVar(K, k.id) ? [['kimya', 'Kimya']] : []), ...(kavramHesap(K, k.id).length ? [['hesap', 'Hesapla']] : []), ...parcalar.slice(1), ['sorular', `Sorular (${k.sorular.length})`]].sort((a, b) => onc(a[0]) - onc(b[0])).map(sekme).join('');
    if (ayni) return;
    const ic = ckIc, P = k.parcalar[parca] || {};
    ckAdim = 1;
    if (parca === 'tanim') ic.innerHTML = soHTML(K, k, P.html || '') + (SV(K) ? (SV(K).akis || []).filter((a) => a.yer === `kavram:${k.id}`).map((a) => snAkisHTML(K, a, true)).join('') : ''); // ESZ5 D1: soru önce, tanım ① katmanında
    else if (parca === 'sinav') ic.innerHTML = sinavKavramHTML(K, k);
    else if (parca === 'dil') ic.innerHTML = dilKavramHTML(K, k);
    else if (parca === 'kimya') { ic.innerHTML = kimyaKavramHTML(K, k); const d = kavramKimya(K, k.id).dongu[0]; if (d) donguKur(ic, K, d); }
    else if (parca === 'hesap') {
      const L = kavramHesap(K, k.id), h = L.find((x) => x.id === ek) || L[0];
      ic.innerHTML = `${L.length > 1 ? `<div class="hs-secim" role="group" aria-label="Araç seç"><span class="yok">Araç:</span>${L.map((x) => ckBag(`${k.id}/hesap/${x.id}`, kac(iki(x.ad).tr), `kucuk${x === h ? ' simdi' : ''}`)).join('')}</div>` : ''}${h.tur === 'eklenti' ? eklentiHTML(K, h, true) : hesapHTML(K, h, true)}<p class="dil-cagri">${ckBag('_hesap', 'Bütün araçlar: Hesap laboratuvarı →', 'soru-bag')}</p>`;
      if (h.tur === 'eklenti') eklentiKur(ic, K, h); else hesapKur(ic, h, null);
    }
    else if (parca === 'diyagram') { ic.innerHTML = `<div class="sekil-kap" id="ck-sekil"></div>${P.html || ''}`; if (window.Sekil[P.sekil]) window.Sekil[P.sekil]($('#ck-sekil'), P.ayar || {}); buyutDugmesi(); pnSimge($('#ck-sekil'), () => pnBlok(K, k, 'diyagram', $('#ck-sekil'))); }
    else if (parca === 'formul') {
      ic.innerHTML = `<p class="isr-bas">${isr('kesin')}<span class="isr-neden">ana formül</span>${X && snN(X.olasilik) === 3 ? isr('ezber') : ''}</p><div class="formul-kap isr-k" data-tex="${P.tex}"></div><p class="yok" style="margin:10px 0 0">Bir terime bas: formülde yanar, anlamı aşağıda.</p><div class="terim-list">${(P.terimler || []).map((t, j) => `<button type="button" aria-pressed="false" data-t="${j}">${kac(t.sembol)}</button>`).join('')}</div><div class="terim-kart" id="terim-kart" hidden></div>${P.html || ''}`;
      texDoldur(ic, K);
      pnSimge($('.formul-kap', ic), () => pnBlok(K, k, 'formul', ic));
      terimSecKur(ic, P, K, k); // ETK6: ortak terim seçimi (ayrı pencerede de aynı)
    } else if (parca === 'ispat') {
      const n = (P.adimlar || []).length;
      ic.innerHTML = `${P.html || ''}<ol class="ispat">${P.adimlar.map((a, j) => `<li data-i="${j}" ${j >= ckAdim ? 'hidden' : ''}><div class="tex-blok" data-tex="${a.tex}"></div>${a.html || ''}</li>`).join('')}</ol><div class="kare-gez"><button type="button" class="dugme" id="isp-sonraki">Sonraki adım</button><button type="button" class="dugme ikincil" id="isp-hepsi">Hepsini göster</button><span class="yok" id="isp-say"></span></div>`;
      texDoldur(ic, K);
      const guncel = (yeniLi) => { $$('ol.ispat li', ic).forEach((li, j) => { const ac = j < ckAdim; if (ac && li.hidden && yeniLi) li.classList.add('yeni'); li.hidden = !ac; }); $('#isp-say').textContent = `${Math.min(ckAdim, n)} / ${n}`; $('#isp-sonraki').hidden = $('#isp-hepsi').hidden = ckAdim >= n; };
      $('#isp-sonraki').addEventListener('click', () => { ckAdim++; guncel(true); sbYeniGoster($$('ol.ispat li', ic)[ckAdim - 1]); });
      $('#isp-hepsi').addEventListener('click', () => { ckAdim = n; guncel(true); });
      guncel(false);
    } else if (parca === 'anim') {
      if (P.modul) { ic.innerHTML = `<div class="sekil-kap" id="ck-sekil"></div>${P.html || ''}`; if (window.Anim[P.modul]) animTutucu = window.Anim[P.modul]($('#ck-sekil'), P.ayar || {}); buyutDugmesi(); pnSimge($('#ck-sekil'), () => pnBlok(K, k, 'anim', $('#ck-sekil'))); }
      else if (P.kareler) {
        const n = P.kareler.length;
        const kare = (j) => { ic.innerHTML = `${P.html || ''}<div class="kare-gez"><button type="button" class="kucuk" id="kr-geri" ${j === 0 ? 'disabled' : ''}>‹ Önceki</button><b>${j + 1} / ${n}</b><button type="button" class="dugme" id="kr-ileri" ${j === n - 1 ? 'disabled' : ''}>Sonraki ›</button></div><div class="sekil-kap" id="ck-sekil"></div>${P.kareler[j].html || ''}`; const kk = P.kareler[j]; if (window.Sekil[kk.sekil]) window.Sekil[kk.sekil]($('#ck-sekil'), kk.ayar || {}); buyutDugmesi(); pnSimge($('#ck-sekil'), () => pnBlok(K, k, 'anim', null, j)); $('#kr-geri').onclick = () => kare(j - 1); $('#kr-ileri').onclick = () => kare(j + 1); };
        kare(0);
      }
    } else if (parca === 'kod') {
      const sat = P.kod.split('\n');
      ic.innerHTML = `${P.html || ''}<pre class="kod" style="border-radius:12px">${sat.map((x, j) => `<span class="sat" data-s="${j + 1}"><span class="no">${j + 1}</span>${kac(x)}</span>`).join('')}</pre><h3>Satır satır</h3><ol class="ispat" style="counter-reset:none">${(P.satirlar || []).map(([no, a]) => `<li data-s="${no}" style="cursor:pointer"><b>Satır ${no}:</b> ${kac(a)}</li>`).join('')}</ol>`;
      $$('ol.ispat li', ic).forEach((li) => { li.style.setProperty('--x', 1); li.addEventListener('click', () => { $$('pre.kod .sat', ic).forEach((x) => x.classList.toggle('on', x.dataset.s === li.dataset.s)); }); });
      $$('ol.ispat li', ic).forEach((li) => li.classList.add('kod-satir'));
    } else if (parca === 'sorular') {
      ic.innerHTML = `<p>Bu kavramın geçtiği sorular (PDF sayfasıyla). Dokun: ana sayfada o soru açılır.</p><div class="ilgili">${k.sorular.map((x) => soruCip(K, x, true)).join('')}</div>`;
    }
    if ((K.kavramlar || []).length > 1) { const kr = `<p class="kr-ekle-sat">${krEkleDug(K, k, false)}<span class="yok">bunu neyle karşılaştıralım?</span></p>`, so = $(':scope > .so-kap', ic); if (so) so.insertAdjacentHTML('afterend', kr); else ic.insertAdjacentHTML('afterbegin', kr); } // ESZ5 D1: soru kartı en üstte
    if ((k.dis || []).length) ic.insertAdjacentHTML('beforeend', `<h3>Akademi'de etkileşimli hâli</h3><div class="ilgili">${k.dis.map((d) => `<a class="soru-bag" href="${kac(d.url)}" target="_blank" rel="noopener">${kac(d.ad)} ↗</a>`).join('')}</div>`);
    const bag = (k.bag || []).map((id) => kavramBul(K, id)).filter(Boolean);
    if (bag.length) ic.insertAdjacentHTML('beforeend', `<h3>İlgili kavramlar</h3><div class="ilgili">${bag.map((x) => ckBag(`${x.id}/tanim`, `${kac(x.sembol)} · ${tIkinci(x.ad, x.en) ? tAdA(x.ad, x.en) : kac(x.ad)}`, 'soru-bag')).join('')}</div>`);
    if (D && parca !== 'dil') ic.insertAdjacentHTML('beforeend', `<p class="dil-cagri">${ckBag(`${k.id}/dil`, 'TR ↔ EN: bu kavramın İngilizcesi, karşılaştırma ve sınav kalıpları →', 'soru-bag')}</p>`);
    if (TV[K.id]) ic.insertAdjacentHTML('beforeend', kavramTerimHTML(K, k));
    $$('[data-tex]', ic).length && texDoldur(ic, K);
    if (parca === 'tanim') soKur(ic, K, k); // ESZ5 D1 + D2
  }

  /* ---------- DK323: hesap laboratuvarı + kimya gezgini ----------
     Veri (tools/ek_birlestir.mjs): K.hesap = {hesap: [araç]}, K.kimya = {aile, tur, tepkime, dongu}. Veri yoksa hiçbir şey görünmez.
     Çekmece: _hesap · _hesap/<araç>[/<hazır sırası | soru>] · _tur · _tur/<id> · _tepkime · _tepkime/<id> · _dongu · _dongu/<id>
     Kavram parçaları: <kavram>/kimya · <kavram>/hesap[/<araç>] */
  const HS = (K) => (K && K.hesap && Array.isArray(K.hesap.hesap) ? K.hesap.hesap : []);
  const KM = (K) => (K && K.kimya && typeof K.kimya === 'object' ? K.kimya : {});
  const turlar = (K) => KM(K).tur || [];
  const tepkimeler = (K) => KM(K).tepkime || [];
  const donguler = (K) => KM(K).dongu || [];
  const aileler = (K) => KM(K).aile || [];
  const turBul = (K, id) => turlar(K).find((t) => t.id === id);
  const tepkimeBul = (K, id) => tepkimeler(K).find((r) => r.id === id);
  const donguBul = (K, id) => donguler(K).find((d) => d.id === id);
  const hesapBul = (K, id) => HS(K).find((h) => h.id === id);
  const icer = (o, alan, id) => Array.isArray(o[alan]) && o[alan].includes(id);
  const kavramHesap = (K, kid) => HS(K).filter((h) => icer(h, 'kavram', kid));
  const soruHesap = (K, sid) => HS(K).filter((h) => icer(h, 'soru', sid) || (h.hazir || []).some((z) => z.soru === sid));
  const kavramKimya = (K, kid) => ({ tur: turlar(K).filter((t) => icer(t, 'kavram', kid)), tepkime: tepkimeler(K).filter((r) => icer(r, 'kavram', kid)), dongu: donguler(K).filter((d) => icer(d, 'kavram', kid)) });
  const kimyaVar = (K, kid) => { const x = kavramKimya(K, kid); return x.tur.length + x.tepkime.length + x.dongu.length > 0; };
  const iki = (o) => (o && typeof o === 'object' ? { tr: o.tr || '', en: o.en || '' } : { tr: String(o ?? ''), en: '' });
  const ikiSat = (o) => { const x = iki(o); return `<span class="iki-tr">${kac(x.tr)}</span>${x.en ? ` <span class="iki-en" lang="en">${kac(x.en)}</span>` : ''}`; };
  // kavram düğmeleri atlas sırasında (sözlük kartı, tür kartı, araçlar)
  const kvSira = (K, ids) => { const L = K.kavramlar || []; return [...new Set(ids || [])].map((id) => kavramBul(K, id)).filter(Boolean).sort((a, b) => L.indexOf(a) - L.indexOf(b)); };
  const enNorm = (s) => String(s || '').toLowerCase().replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const turEn = (K, en) => { const a = enNorm(en); return a ? turlar(K).find((t) => enNorm(iki(t.ad).en) === a) || null : null; };
  const TIP_AD = { fotoliz: ['fotoliz', 'photolysis'], 'iki-cisim': ['iki cisimli', 'bimolecular'], 'uc-cisim': ['üç cisimli (M)', 'termolecular (M)'], heterojen: ['heterojen', 'heterogeneous'], 'sulu-denge': ['sulu denge', 'aqueous equilibrium'], cozunme: ['çözünme', 'dissolution'], notrlesme: ['nötrleşme', 'neutralization'], net: ['net tepkime', 'net reaction'] };
  const tipAd = (t) => (TIP_AD[t] || [t || ''])[0];

  /* sembol ve sayı yazımı: k_B → k<sub>B</sub>; TR'de ondalık virgül; bilim biçimi a × 10ⁿ */
  const UST = { '-': '⁻', '+': '⁺', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const ALT_UST = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
  const ustYaz = (n) => String(n).replace(/[-+0-9]/g, (c) => UST[c]);
  const semHTML = (s) => kac(s).replace(/_\{([^}]*)\}|_([\p{L}\p{N}]+)/gu, (m, a, b) => `<sub>${a ?? b}</sub>`).replace(/\^\{([^}]*)\}|\^(-?[\p{L}\p{N}.]+)/gu, (m, a, b) => `<sup>${a ?? b}</sup>`);
  const ondalik = (v, b) => { const s = Math.abs(v).toFixed(Math.max(0, Math.min(10, b))); return (v < 0 && +s !== 0 ? '−' : '') + s.replace('.', ','); };
  // bicim: bilim → «basamak» anlamlı basamak (a × 10ⁿ) · ondalik → «basamak» ondalık · yuzde → f kesir verir, %·100 yazılır
  function sayiBicim(v, bicim, basamak) {
    if (typeof v !== 'number' || !isFinite(v)) return '—';
    const a = Math.abs(v);
    if (bicim === 'yuzde') return `%${ondalik(v * 100, basamak ?? 1)}`;
    if (bicim === 'bilim' || (bicim !== 'ondalik' && a !== 0 && (a >= 1e5 || a < 1e-3))) {
      if (a === 0) return '0';
      const b = Math.max(1, Math.min(8, basamak ?? 3));
      let us = Math.floor(Math.log10(a)), m = (a / 10 ** us).toFixed(b - 1);
      if (+m >= 10) { us++; m = (a / 10 ** us).toFixed(b - 1); }
      return `${v < 0 ? '−' : ''}${m.replace('.', ',')}${us ? ` × 10${ustYaz(us)}` : ''}`;
    }
    return ondalik(v, basamak ?? (a === 0 ? 0 : Math.min(6, Math.max(0, 2 - Math.floor(Math.log10(a))))));
  }
  // oran: üç anlamlı basamak (2,00 · 0,500 · 40,0)
  const oranYaz = (x) => { if (typeof x !== 'number' || !isFinite(x)) return '—'; const a = Math.abs(x); if (a === 0) return '0'; if (a >= 1e5 || a < 1e-3) return sayiBicim(x, 'bilim', 3); return ondalik(x, Math.max(0, 2 - Math.floor(Math.log10(a)))); };
  const kisaSayi = (v) => { if (typeof v !== 'number' || !isFinite(v)) return String(v ?? ''); const a = Math.abs(v); return a !== 0 && (a >= 1e5 || a < 1e-3) ? sayiBicim(v, 'bilim', 4).replace(/(,\d*?)0+( ×|$)/, '$1$2').replace(/,( ×|$)/, '$1') : String(+v.toPrecision(6)).replace('.', ',').replace('-', '−'); };
  const girdiYaz = (v) => { if (typeof v !== 'number' || !isFinite(v)) return ''; const a = Math.abs(v); if (a !== 0 && (a >= 1e5 || a < 1e-3)) { const [m, e] = v.toExponential(3).split('e'); return `${String(+m).replace('.', ',')}e${+e}`; } return String(+v.toPrecision(6)).replace('.', ','); };
  // «2,45e-12», «2.45E-12», «2,45 × 10⁻¹²», «2,45x10^-12» hepsi okunur
  function sayiOku(s) {
    const t = String(s ?? '').trim().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, (c) => ALT_UST[c]).replace(',', '.');
    const m = /^([+-]?(?:\d+\.?\d*|\.\d+))(?:[eE]([+-]?\d+)|[×x*·]10\^?([+-]?\d+))?$/.exec(t);
    return m ? +`${m[1]}e${m[2] ?? m[3] ?? 0}` : NaN;
  }

  /* --- hesap laboratuvarı: f = JS ifadesi (girdi, sabit, önceki çıktı kimlikleri + aşağıdaki adlar; Math.* de geçer) --- */
  const MATEMATIK = { exp: Math.exp, log: Math.log, ln: Math.log, log10: Math.log10, log2: Math.log2, sqrt: Math.sqrt, cbrt: Math.cbrt, pow: Math.pow, abs: Math.abs, min: Math.min, max: Math.max, round: Math.round, floor: Math.floor, ceil: Math.ceil, sin: Math.sin, cos: Math.cos, tan: Math.tan, PI: Math.PI, E: Math.E };
  const HFN = new WeakMap(), HDEG = {};
  const nesneli = (g) => (g.secenek || []).some((s) => s && s.deger && typeof s.deger === 'object');
  function hesapFn(h) {
    let F = HFN.get(h); if (F) return F;
    const ek = new Set();
    (h.girdi || []).forEach((g) => { if (nesneli(g)) g.secenek.forEach((s) => { if (s && s.deger && typeof s.deger === 'object') Object.keys(s.deger).forEach((a) => ek.add(a)); }); });
    const adlar = [...new Set([...Object.keys(MATEMATIK), ...(h.sabit || []).map((s) => s.id), ...(h.girdi || []).map((g) => g.id), ...ek, ...(h.cikti || []).map((o) => o.id)])];
    const fns = (h.cikti || []).map((o) => { try { return new Function(...adlar, `"use strict";return (${o.f});`); } catch (e) { return () => NaN; } });
    F = { adlar, fns }; HFN.set(h, F); return F;
  }
  function hesapCalis(h, v) {
    const { adlar, fns } = hesapFn(h), c = { ...MATEMATIK }, out = {};
    (h.sabit || []).forEach((s) => { c[s.id] = s.deger; });
    (h.girdi || []).forEach((g) => { const x = v[g.id]; if (nesneli(g)) { const s = g.secenek[x] || g.secenek[0]; if (s && s.deger && typeof s.deger === 'object') Object.assign(c, s.deger); } c[g.id] = x; });
    (h.cikti || []).forEach((o, i) => { let r; try { r = fns[i](...adlar.map((a) => c[a])); } catch (e) { r = NaN; } c[o.id] = out[o.id] = typeof r === 'number' ? r : NaN; });
    return out;
  }
  const girdiVars = (g) => (g.vars ?? (nesneli(g) ? 0 : ((g.secenek || [])[0] || {}).deger ?? g.min ?? 0));
  function hesapDurum(h) {
    if (!HDEG[h.id]) HDEG[h.id] = { v: Object.fromEntries((h.girdi || []).map((g) => [g.id, girdiVars(g)])), A: null, hz: -1, son: null };
    return HDEG[h.id];
  }
  function hazirUygula(h, d, i) {
    const z = (h.hazir || [])[i]; if (!z) return;
    (h.girdi || []).forEach((g) => { d.v[g.id] = (z.deger || {})[g.id] ?? girdiVars(g); });
    d.hz = i;
  }
  const hazirSira = (h, x) => { if (x == null || x === '') return null; if (/^\d+$/.test(x)) return +x < (h.hazir || []).length ? +x : null; const i = (h.hazir || []).findIndex((z) => z.soru === x); return i >= 0 ? i : null; };
  const esitMi = (a, b) => a === b || (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b)));
  const hazirEtkin = (h, d) => { const z = (h.hazir || [])[d.hz]; return !!z && (h.girdi || []).every((g) => esitMi(d.v[g.id], (z.deger || {})[g.id] ?? girdiVars(g))); };
  const girdiDeger = (g, v) => ((g.secenek || []).length ? kac(iki((nesneli(g) ? g.secenek[v] : g.secenek.find((s) => esitMi(s.deger, v)))?.ad).tr || String(v)) : `${kisaSayi(v)}${g.birim ? ' ' + kac(g.birim) : ''}`);
  // formül metni: girdi / sabit / çıktı sembolleri terim olarak işaretlenir (değişen girdi parlar)
  function formulHTML(h) {
    const S = [...(h.cikti || []).map((o) => [o.sembol || o.id, o.id, 'c']), ...(h.girdi || []).map((g) => [g.sembol || g.id, g.id, 'g']), ...(h.sabit || []).map((s) => [s.sembol || s.id, s.id, 's'])].filter((x) => x[0]).sort((a, b) => b[0].length - a[0].length);
    const t = String(h.formul || ''), sinir = (c) => !c || !/[\p{L}\p{N}_₀-₉ₐ-ₜ]/u.test(c);
    let out = '', duz = '';
    for (let i = 0; i < t.length;) {
      const m = S.find(([s]) => t.startsWith(s, i) && sinir(t[i - 1]) && sinir(t[i + s.length]));
      if (m) { out += semHTML(duz); duz = ''; out += `<span class="hf-t hf-${m[2]}" data-s="${kac(m[1])}">${semHTML(m[0])}</span>`; i += m[0].length; } else { duz += t[i]; i++; }
    }
    return out + semHTML(duz);
  }
  function girdiHTML(h, g) {
    const uid = `hs-${h.id}-${g.id}`, ad = iki(g.ad);
    const etiket = `<label for="${kac(uid)}"><span class="hs-sem">${semHTML(g.sembol || g.id)}</span> <span class="hs-gad">${kac(ad.tr)}</span>${ad.en ? ` <i class="hs-gen" lang="en">${kac(ad.en)}</i>` : ''}</label>`;
    if ((g.secenek || []).length) return `<div class="hs-g" data-g="${kac(g.id)}">${etiket}<div class="hs-g-sat"><select id="${kac(uid)}" class="hs-sec">${g.secenek.map((s, i) => { const x = iki(s.ad); return `<option value="${i}">${kac(x.tr)}${x.en ? ` · ${kac(x.en)}` : ''}</option>`; }).join('')}</select>${g.birim ? `<span class="hs-birim">${kac(g.birim)}</span>` : ''}</div></div>`;
    const lg = !!g.log && g.min > 0 && g.max > 0, a = lg ? Math.log10(g.min) : +g.min, b = lg ? Math.log10(g.max) : +g.max;
    const adim = lg ? (b - a) / 400 : (+g.adim > 0 ? +g.adim : (b - a) / 200);
    return `<div class="hs-g" data-g="${kac(g.id)}">${etiket}<div class="hs-g-sat"><input type="range" class="hs-sur" min="${a}" max="${b}" step="${adim}" aria-label="${kac(ad.tr)}: sürgü${lg ? ' (logaritmik ölçek)' : ''}"${lg ? ' data-log="1"' : ''}><input type="text" id="${kac(uid)}" class="hs-sayi" inputmode="decimal" autocomplete="off" spellcheck="false"><span class="hs-birim">${kac(g.birim || '')}</span></div><span class="hs-ara yok">${kisaSayi(+g.min)} – ${kisaSayi(+g.max)}${lg ? ' · log ölçek' : ''}</span></div>`;
  }
  function hesapHTML(K, h, baslik) {
    const ad = iki(h.ad), kv = kvSira(K, h.kavram);
    const sq = [...new Set([...(h.soru || []), ...(h.hazir || []).map((z) => z.soru).filter(Boolean)])].filter((s) => K.sorular[s]);
    return `<section class="hs" data-hs="${kac(h.id)}" aria-label="Hesap aracı: ${kac(ad.tr)}">
      ${baslik ? `<h3 class="hs-bas">${kac(ad.tr)}${ad.en ? ` <small lang="en">${kac(ad.en)}</small>` : ''}</h3>` : ''}
      <div class="hs-ust"><div class="hs-formul">${formulHTML(h)}</div>
        <div class="hs-cikti">${(h.cikti || []).map((o) => `<div class="hs-c" data-c="${kac(o.id)}"><span class="hs-cust"><span class="hs-csem">${semHTML(o.sembol || o.id)}</span> = <output class="hs-deger"></output> <span class="hs-birim">${kac(o.birim || '')}</span></span><span class="hs-cad">${kac(iki(o.ad).tr)}${iki(o.ad).en ? ` · <i lang="en">${kac(iki(o.ad).en)}</i>` : ''}</span><span class="hs-kitap" hidden></span><span class="hs-oran" hidden></span></div>`).join('')}</div></div>
      ${(h.hazir || []).length ? `<div class="hs-hazir" role="group" aria-label="Hazır değerler: kitaptaki sorular"><span class="yok">Hazır:</span>${h.hazir.map((z, i) => `<button type="button" class="kucuk" data-hz="${i}" aria-pressed="false">${kac(z.ad)}</button>`).join('')}</div>` : ''}
      <div class="hs-girdiler">${(h.girdi || []).map((g) => girdiHTML(h, g)).join('')}</div>
      <div class="hs-ab"><button type="button" class="kucuk hs-sabitle" aria-pressed="false">A'yı sabitle → B ile karşılaştır</button><button type="button" class="kucuk hs-basa">Başa al</button></div>
      <div class="hs-kars" aria-live="polite" hidden></div>
      ${(h.sabit || []).length ? `<p class="hs-sabitler"><span class="yok">Sabitler:</span> ${h.sabit.map((s) => `<span class="hs-sb">${semHTML(s.sembol || s.id)} = ${kisaSayi(s.deger)} ${kac(s.birim || '')} <i class="yok">(${kac(iki(s.ad).tr)})</i></span>`).join(' · ')}</p>` : ''}
      ${(h.yorum || []).length ? `<h4 class="hs-h4">Ne değişirse ne olur?</h4>${h.yorum.map((y) => ciftHTML(iki(y))).join('')}` : ''}
      ${kv.length || sq.length ? `<div class="ilgili">${kv.map((k) => ckBag(`${k.id}/tanim`, `${kac(k.sembol)} · ${kac(k.ad)}`, 'soru-bag')).join('')}${sq.map((s) => soruCip(K, s)).join('')}</div>` : ''}
    </section>`;
  }
  function hesapKur(kok, h, hz, ovr) {
    const sek = $$('.hs', kok).find((x) => x.dataset.hs === h.id); if (!sek) return;
    const d = hesapDurum(h), G = h.girdi || [];
    if (hz != null) { hazirUygula(h, d, hz); d.son = null; }
    // ETK Ö5 «Şöyle olsaydı?»: /_hesap/<araç>/<hazır|->/<girdi>=<değer>,… → A = sorunun değerleri, B = değişen değerler (B/A görünür)
    if (ovr) {
      if (hz == null) { G.forEach((g) => { d.v[g.id] = girdiVars(g); }); d.hz = -1; }
      const deg = {};
      String(ovr).split(',').forEach((p) => { const [g, v] = p.split('='), x = sayiOku(v); if (g && isFinite(x) && G.some((y) => y.id === g)) deg[g] = x; });
      if (Object.keys(deg).length) { d.A = { ...d.v }; Object.assign(d.v, deg); d.son = Object.keys(deg)[0]; }
    }
    const kutu = (gid) => $$('.hs-g', sek).find((x) => x.dataset.g === gid);
    let ilk = true;
    function girdiGoster(g, kaynak) {
      const k = kutu(g.id); if (!k) return;
      const v = d.v[g.id], sur = $('.hs-sur', k), say = $('.hs-sayi', k), sec = $('.hs-sec', k);
      if (sec) { sec.value = String(nesneli(g) ? v : Math.max(0, g.secenek.findIndex((s) => esitMi(s.deger, v)))); return; }
      if (sur && kaynak !== sur) sur.value = String(sur.dataset.log ? Math.log10(Math.max(v, 1e-300)) : v);
      if (say && kaynak !== say) { say.value = girdiYaz(v); say.removeAttribute('aria-invalid'); }
    }
    const yak = (gid) => $$('.hf-t', sek).forEach((x) => x.classList.toggle('on', !!gid && x.dataset.s === gid));
    function guncelle() {
      const c = hesapCalis(h, d.v), etkin = hazirEtkin(h, d), z = etkin ? h.hazir[d.hz] : null, Ac = d.A ? hesapCalis(h, d.A) : null;
      (h.cikti || []).forEach((o) => {
        const k = $$('.hs-c', sek).find((x) => x.dataset.c === o.id); if (!k) return;
        const yeni = sayiBicim(c[o.id], o.bicim, o.basamak), out = $('.hs-deger', k);
        if (out.textContent !== yeni) { out.textContent = yeni; if (!ilk) { k.classList.remove('yeni'); void k.offsetWidth; k.classList.add('yeni'); } }
        const kt = $('.hs-kitap', k), b = z && z.beklenen ? z.beklenen[o.id] : undefined;
        if (typeof b === 'number') { const ok = Math.abs(c[o.id] - b) <= 0.005 * Math.abs(b); kt.hidden = false; kt.className = `hs-kitap ${ok ? 'dogru' : 'yanlis'}`; kt.textContent = `kitapta: ${sayiBicim(b, o.bicim, o.basamak)} ${ok ? '✓' : '✗'}`; } else kt.hidden = true;
        const or = $('.hs-oran', k);
        if (Ac) { const a = Ac[o.id]; or.hidden = false; or.textContent = `B/A = ${a ? oranYaz(c[o.id] / a) : '—'}`; } else or.hidden = true;
      });
      $$('.hs-hazir button', sek).forEach((x) => x.setAttribute('aria-pressed', String(etkin && +x.dataset.hz === d.hz)));
      const kars = $('.hs-kars', sek), sb = $('.hs-sabitle', sek);
      sb.setAttribute('aria-pressed', String(!!d.A)); sb.textContent = d.A ? 'A’yı bırak' : 'A’yı sabitle → B ile karşılaştır';
      if (Ac) {
        const deg = G.filter((g) => !esitMi(d.A[g.id], d.v[g.id]));
        kars.hidden = false;
        kars.innerHTML = `<p class="hs-kars-b"><b>A</b> sabitlenen · <b>B</b> şimdiki değerler${deg.length ? ` · değişen: ${deg.map((g) => `${semHTML(g.sembol || g.id)} ${girdiDeger(g, d.A[g.id])} → ${girdiDeger(g, d.v[g.id])}`).join(', ')}` : ' · bir girdiyi değiştir, B/A oranı görünür'}</p><div class="tablo-kap"><table class="hs-kt"><thead><tr><th scope="col">Çıktı</th><th scope="col">A</th><th scope="col">B</th><th scope="col">B/A</th></tr></thead><tbody>${(h.cikti || []).map((o) => `<tr><th scope="row">${semHTML(o.sembol || o.id)}</th><td>${sayiBicim(Ac[o.id], o.bicim, o.basamak)}</td><td>${sayiBicim(c[o.id], o.bicim, o.basamak)}</td><td><b>${Ac[o.id] ? oranYaz(c[o.id] / Ac[o.id]) : '—'}</b></td></tr>`).join('')}</tbody></table></div>`;
      } else { kars.hidden = true; kars.innerHTML = ''; }
      ilk = false;
    }
    G.forEach((g) => {
      const k = kutu(g.id); if (!k) return;
      const sur = $('.hs-sur', k), say = $('.hs-sayi', k), sec = $('.hs-sec', k);
      const degisti = (kaynak) => { d.son = g.id; girdiGoster(g, kaynak); yak(g.id); guncelle(); };
      if (sur) sur.addEventListener('input', () => { const x = +sur.value; let v = sur.dataset.log ? 10 ** x : x; v = sur.dataset.log ? +v.toPrecision(3) : (+g.adim > 0 ? +(Math.round(v / g.adim) * g.adim).toPrecision(12) : +v.toPrecision(6)); d.v[g.id] = v; degisti(sur); });
      if (say) {
        say.addEventListener('input', () => { const v = sayiOku(say.value); if (!isFinite(v) || (sur && sur.dataset.log && v <= 0)) { say.setAttribute('aria-invalid', 'true'); return; } say.removeAttribute('aria-invalid'); d.v[g.id] = v; degisti(say); });
        say.addEventListener('change', () => girdiGoster(g, null));
        say.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); girdiGoster(g, null); } });
      }
      if (sec) sec.addEventListener('change', () => { const i = +sec.value; d.v[g.id] = nesneli(g) ? i : g.secenek[i].deger; degisti(sec); });
      [sur, say, sec].forEach((x) => x && x.addEventListener('focus', () => yak(g.id)));
    });
    const hzKap = $('.hs-hazir', sek);
    if (hzKap) hzKap.addEventListener('click', (e) => { const b = e.target.closest('[data-hz]'); if (!b) return; hazirUygula(h, d, +b.dataset.hz); d.son = null; G.forEach((g) => girdiGoster(g, null)); yak(null); guncelle(); });
    $('.hs-sabitle', sek).addEventListener('click', () => { d.A = d.A ? null : { ...d.v }; guncelle(); });
    $('.hs-basa', sek).addEventListener('click', () => { G.forEach((g) => { d.v[g.id] = girdiVars(g); }); d.hz = -1; d.son = null; G.forEach((g) => girdiGoster(g, null)); yak(null); guncelle(); });
    G.forEach((g) => girdiGoster(g, null)); yak(d.son); guncelle();
  }
  function hesapCk(K, ne, ayni) {
    const L = HS(K);
    if (!L.length) return atlasCk(K, ayni);
    $('#ck-sekme').innerHTML = ustSekme(K, ne ? '' : 'hesap');
    const [id, hz, ovr] = String(ne || '').split('/'), h = id ? hesapBul(K, id) : null;
    if (!h) {
      kirintiYaz(K, [['Hesap laboratuvarı', null]]);
      $('#ck-baslik').innerHTML = `Hesap laboratuvarı<small>${L.length} araç · sürgüyle oyna, kitaptaki değerle karşılaştır</small>`;
      $('#ck-sira').innerHTML = '';
      if (ayni) return;
      const bolOf = (x) => { const k = kvSira(K, x.kavram)[0]; return k ? k.bolum : ''; };
      const gruplar = [...K.bolumler.map((b) => [bolumAd(K, b), L.filter((x) => bolOf(x) === b.id)]), ['Genel araçlar', L.filter((x) => !bolOf(x))]].filter(([, l]) => l.length);
      ckIc.innerHTML = `<p class="ck-not">Bir araca dokun: girdiyi sürgüyle ya da kutuya yazarak değiştir, çıktı anında güncellenir. «Hazır» düğmeleri kitaptaki sorunun değerlerini getirir ve sonucu kitapla karşılaştırır.</p>${gruplar.map(([bas, l]) => `<section class="at-bol"><h3>${kac(bas)} <span class="say">${l.length} araç</span></h3><ul class="kv-liste">${l.map((x) => `<li>${ckBag(`_hesap/${x.id}`, `<span class="ad">${kac(iki(x.ad).tr)}</span><span class="en" lang="en">${kac(iki(x.ad).en)}</span><span class="hs-lf">${x.tur === 'eklenti' ? kac(iki(x.aciklama).tr || 'etkileşimli araç') : semHTML(x.formul || '')}</span>`, 'kv-sat')}</li>`).join('')}</ul></section>`).join('')}`;
      return;
    }
    kirintiYaz(K, [['Hesap laboratuvarı', '_hesap'], [kac(iki(h.ad).tr), null]]);
    $('#ck-baslik').innerHTML = `${kac(iki(h.ad).tr)}<small lang="en">${kac(iki(h.ad).en)}</small>`;
    const i = L.indexOf(h), o = L[i - 1], s = L[i + 1];
    $('#ck-sira').innerHTML = siraHTML(o && [`_hesap/${o.id}`, kac(iki(o.ad).tr)], `araç ${i + 1} / ${L.length}`, s && [`_hesap/${s.id}`, kac(iki(s.ad).tr)]);
    if (ayni) return;
    if (h.tur === 'eklenti') { ckIc.innerHTML = eklentiHTML(K, h, false); eklentiKur(ckIc, K, h); return; }
    ckIc.innerHTML = hesapHTML(K, h, false);
    hesapKur(ckIc, h, hazirSira(h, hz), ovr);
  }

  /* --- kimya gezgini: tür kartı, tepkime kartı, çevrim çizimi (SVG; düğüm = tür, ok = tepkime; adım adım) --- */
  function turEsle(K) { // formül ve «ara» yazımı → tür (önce f)
    if (turEsle.K === K) return turEsle.m;
    const m = new Map();
    turlar(K).forEach((t) => { if (t.f && !m.has(t.f)) m.set(t.f, t); });
    turlar(K).forEach((t) => (t.ara || []).forEach((a) => { if (a && !m.has(a)) m.set(a, t); }));
    turEsle.K = K; turEsle.m = m; return m;
  }
  // denklem: içindeki türler tür kartına bağlanır (katsayı ve faz eki korunur; hν, M düz yazı)
  function denkHTML(K, r) {
    const m = turEsle(K), ic = [...(r.sol || []), ...(r.sag || [])].map((id) => turBul(K, id)).filter(Boolean);
    return String(r.denk || '').split(/(\s*(?:→|⟶|⇌|⇄|↔|=)\s*)/).map((yan, j) => (j % 2 ? `<span class="dk-ok">${kac(yan.trim())}</span>` : yan.split(/(\s\+\s)/).map((p, i) => {
      if (i % 2) return ' + ';
      const x = /^(\s*\d+(?:[.,]\d+)?\s*)?(.*?)(\s*\((?:g|aq|s|l|k)\))?\s*$/u.exec(p) || [];
      const kat = x[1] || '', ad = (x[2] || '').trim(), faz = x[3] || '';
      const t = ic.find((u) => u.f === ad || (u.ara || []).includes(ad)) || m.get(ad);
      const govde = `${kac(kat)}${kac(ad)}${kac(faz)}`;
      return t ? ckBag(`_tur/${t.id}`, govde, 'dk-tur') : `<span class="dk-p">${govde}</span>`;
    }).join(''))).join(' ');
  }
  const turCip = (K, t, simdi) => ckBag(`_tur/${t.id}`, `<span class="f">${kac(t.f)}</span><span class="ad">${kac(iki(t.ad).tr)}</span>`, `tur-cip${simdi ? ' simdi' : ''}`);
  const tepkimeSatir = (K, r, rol) => `<li data-r="${kac(r.id)}">${ckBag(`_tepkime/${r.id}`, `<span class="tp-id">${kac(r.id)}</span><span class="tp-denk">${kac(r.denk)}</span><span class="tp-alt">${kac(iki(r.ad).tr)}${r.tip ? ` · ${kac(tipAd(r.tip))}` : ''}${rol ? ` · <b>${kac(rol)}</b>` : ''}${r.kitapta === false ? ' · <i>kitap dışı adım</i>' : ''}</span>`, 'tp-sat')}</li>`;
  const kavramCipleri = (K, ids, parca) => { const kv = kvSira(K, ids); return kv.length ? `<h3>Kavramlar</h3><div class="ilgili">${kv.map((k) => ckBag(`${k.id}/${parca && parcaVar(K, k, parca) ? parca : 'tanim'}`, `${kac(k.sembol)} · ${kac(k.ad)}`, 'soru-bag')).join('')}</div>` : ''; };
  const soruCipleri = (K, ids) => { const s = (ids || []).filter((x) => K.sorular[x]); return s.length ? `<h3>Sorular</h3><p class="ck-not">Dokun: ana sayfada o soru açılır, çekmece açık kalır.</p><div class="ilgili">${s.map((x) => soruCip(K, x, true)).join('')}</div>` : ''; };
  function turKartHTML(K, t) {
    const ad = iki(t.ad), sn = iki(t.sinif);
    const ail = (t.aile || []).map((a) => aileler(K).find((x) => x.id === a)).filter(Boolean);
    const icTp = tepkimeler(K).filter((r) => icer(r, 'sol', t.id) || icer(r, 'sag', t.id));
    const dg = donguler(K).filter((d) => (d.dugum || []).some((x) => x.tur === t.id));
    const sz = (K.sozluk || []).find((s) => turEn(K, s.en) === t);
    const tpCip = (ids) => (ids || []).map((id) => tepkimeBul(K, id)).filter(Boolean).map((r) => ckBag(`_tepkime/${r.id}`, `<b>${kac(r.id)}</b> ${kac(r.denk)}`, 'tp-cip')).join('');
    const yol = (liste, bas) => ((liste || []).length ? `<h3>${bas}</h3><ul class="tk-liste">${liste.map((u) => `<li>${ciftHTML(iki(u))}${(u.tepkime || []).length ? `<div class="tp-cipler">${tpCip(u.tepkime)}</div>` : ''}</li>`).join('')}</ul>` : '');
    const rolu = (r) => (icer(r, 'sol', t.id) && icer(r, 'sag', t.id) ? 'iki yanda' : icer(r, 'sol', t.id) ? 'harcanır' : 'oluşur');
    return `<article class="tk">
      <div class="tk-bas"><span class="tk-f">${kac(t.f)}</span><div class="tk-adlar"><p class="tk-ad"><b>${kac(ad.tr)}</b>${ad.en ? ` <span lang="en">${kac(ad.en)}</span>` : ''}</p>${t.oku || t.ipa ? `<p class="oku-sat">${t.oku ? `<span class="oku">${kac(t.oku)}</span>` : ''}${t.ipa ? ` <span class="ipa" lang="en">/${kac(t.ipa)}/</span>` : ''}</p>` : ''}${sn.tr ? `<p class="tk-sinif"><span class="tur">${kac(sn.tr)}</span>${sn.en ? ` <span class="tur" lang="en">${kac(sn.en)}</span>` : ''}</p>` : ''}</div></div>
      ${t.emin === false ? '<p class="tk-emin">Bu kartın bazı bilgileri denetimde.</p>' : ''}
      ${ail.map((a) => `<div class="tk-aile"><p><span class="yok">Aile:</span> <b>${kac(iki(a.ad).tr)}</b>${iki(a.ad).en ? ` <i lang="en">${kac(iki(a.ad).en)}</i>` : ''}</p><div class="tur-cipler">${(a.uye || []).map((id) => turBul(K, id)).filter(Boolean).map((u) => turCip(K, u, u === t)).join('')}</div>${a.not ? ciftHTML(iki(a.not)) : ''}</div>`).join('')}
      ${(t.omur || []).length ? `<h3>Ömür</h3><div class="tablo-kap"><table class="tk-omur"><thead><tr><th scope="col">Nerede</th><th scope="col">Ömür</th><th scope="col">Kaynak</th></tr></thead><tbody>${t.omur.map((o) => `<tr><td>${ikiSat(o.yer)}</td><td><b>${kac(iki(o.deger).tr)}</b>${iki(o.deger).en ? ` <span class="iki-en" lang="en">${kac(iki(o.deger).en)}</span>` : ''}</td><td class="yok">${kac(o.kaynak || '')}</td></tr>`).join('')}</tbody></table></div>` : ''}
      ${yol(t.uretim, 'Üretim · nereden gelir?')}${yol(t.yutak, 'Yutak · nereye gider?')}
      ${(t.bilgi || []).length ? `<h3>Bilgi</h3>${t.bilgi.map((b) => ciftHTML(iki(b))).join('')}` : ''}
      ${icTp.length ? `<h3>İçinde geçtiği tepkimeler <span class="say">${icTp.length}</span></h3><ul class="tp-liste">${icTp.map((r) => tepkimeSatir(K, r, rolu(r))).join('')}</ul>` : ''}
      ${dg.length ? `<h3>Çevrimler</h3><div class="ilgili">${dg.map((d) => ckBag(`_dongu/${d.id}`, `${kac(iki(d.ad).tr)} · çizim →`, 'soru-bag')).join('')}</div>` : ''}
      ${kavramCipleri(K, t.kavram, 'kimya')}${soruCipleri(K, t.soru)}
      ${(t.bak || []).length ? `<h3>Yan yana bak</h3><div class="tur-cipler">${t.bak.map((id) => turBul(K, id)).filter(Boolean).map((u) => turCip(K, u)).join('')}</div>` : ''}
      ${sz ? `<p>${ckBag(`_sozluk/${sz.en}`, `Sözlükte: <span lang="en">${kac(sz.en)}</span> · ${kac(sz.tr)}`, 'soru-bag')}</p>` : ''}
      ${t.kaynak ? `<p class="yok sz-kaynak">Kaynak: ${kac(t.kaynak)}</p>` : ''}</article>`;
  }
  function tepkimeKartHTML(K, r) {
    const ad = iki(r.ad), rol = iki(r.rol), T = TIP_AD[r.tip];
    const tl = (ids) => (ids || []).map((id) => turBul(K, id)).filter(Boolean).map((u) => turCip(K, u)).join('');
    const dg = (r.dongu || []).map((id) => donguBul(K, id)).filter(Boolean);
    const kEt = r.tip === 'fotoliz' ? 'Fotoliz hızı' : /denge|cozunme/.test(r.tip || '') ? 'Sabit' : 'Hız sabiti';
    return `<article class="tk tp-kart">
      <div class="tk-denk" aria-label="Denklem">${denkHTML(K, r)}</div>
      <p class="tk-ad"><b>${kac(ad.tr)}</b>${ad.en ? ` <span lang="en">${kac(ad.en)}</span>` : ''}</p>
      <p class="tk-sinif">${T ? `<span class="tur">${kac(T[0])}</span> <span class="tur" lang="en">${kac(T[1])}</span>` : r.tip ? `<span class="tur">${kac(r.tip)}</span>` : ''}${rol.tr ? ` <span class="tur">${kac(rol.tr)}</span>${rol.en ? ` <span class="tur" lang="en">${kac(rol.en)}</span>` : ''}` : ''}</p>
      <dl class="tp-dl">${r.k ? `<dt>${kEt}</dt><dd>${kac(r.k)}</dd>` : ''}<dt>Kitapta</dt><dd>${r.kitapta === false ? `yok: çevrimi kapatan standart adım${r.kaynak ? ` (kaynak: ${kac(r.kaynak)})` : ''}` : 'var'}</dd></dl>
      ${r.not ? ciftHTML(iki(r.not)) : ''}
      ${(r.sol || []).length ? `<h3>Harcanan türler</h3><div class="tur-cipler">${tl(r.sol)}</div>` : ''}
      ${(r.sag || []).length ? `<h3>Oluşan türler</h3><div class="tur-cipler">${tl(r.sag)}</div>` : ''}
      ${dg.length ? `<h3>Çevrimler</h3><div class="ilgili">${dg.map((d) => ckBag(`_dongu/${d.id}`, `${kac(iki(d.ad).tr)} · çizim →`, 'soru-bag')).join('')}</div>` : ''}
      ${kavramCipleri(K, r.kavram, 'kimya')}${soruCipleri(K, r.soru)}</article>`;
  }
  const f1 = (x) => (Math.round(x * 10) / 10).toString();
  const dgAdim = {};
  function donguSVG(K, d) {
    const W = 640, OL = 6.4, dug = d.dugum || [];
    const ymax = Math.max(40, ...dug.map((x) => +x.y || 0)), H = Math.round(ymax * OL + 112);
    const P = new Map();
    dug.forEach((x) => { const t = turBul(K, x.tur), f = t ? t.f : x.tur; P.set(x.tur, { x: Math.max(8, Math.min(92, +x.x || 0)) * OL, y: (+x.y || 0) * OL + 44, hw: Math.max(40, 14 + 9 * [...f].length), hh: 30, t, f, ust: (+x.y || 0) < 35 }); });
    const grup = new Map(), anah = (o) => [o.den, o.ya].sort().join('|');
    (d.ok || []).forEach((o, i) => { const a = anah(o); if (!grup.has(a)) grup.set(a, []); grup.get(a).push(i); });
    const sinir = (N, ux, uy) => Math.min(ux ? N.hw / Math.abs(ux) : 1e9, uy ? N.hh / Math.abs(uy) : 1e9);
    const uc = (N, hx, hy, pay) => { const vx = hx - N.x, vy = hy - N.y, l = Math.hypot(vx, vy) || 1, ux = vx / l, uy = vy / l, s = sinir(N, ux, uy) + pay; return [N.x + ux * s, N.y + uy * s]; };
    const oklar = (d.ok || []).map((o, i) => {
      const A = P.get(o.den), B = P.get(o.ya); if (!A || !B || A === B) return '';
      const g = grup.get(anah(o)), j = g.indexOf(i), n = g.length, kanon = [o.den, o.ya].sort()[0] === o.den ? 1 : -1;
      const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L;
      const kay = n === 1 ? 0 : (j - (n - 1) / 2) * 44 * kanon;
      const cx = (A.x + B.x) / 2 + px * kay * 2, cy = (A.y + B.y) / 2 + py * kay * 2;
      const [x1, y1] = uc(A, cx, cy, 4), [x2, y2] = uc(B, cx, cy, 5);
      const tx = x2 - cx, ty = y2 - cy, tl = Math.hypot(tx, ty) || 1, ax = tx / tl, ay = ty / tl, bx = x2 - ax * 15, by = y2 - ay * 15;
      const yol = kay ? `M${f1(x1)} ${f1(y1)} Q${f1(cx)} ${f1(cy)} ${f1(bx)} ${f1(by)}` : `M${f1(x1)} ${f1(y1)} L${f1(bx)} ${f1(by)}`;
      const lx = 0.25 * x1 + 0.5 * cx + 0.25 * x2, ly = 0.25 * y1 + 0.5 * cy + 0.25 * y2, et = String(o.tepkime || ''), ew = 22 + 12 * et.length, r = tepkimeBul(K, et);
      return `<g class="dg-ok" data-r="${kac(et)}" data-ck="_tepkime/${kac(et)}" role="link" tabindex="0" aria-label="${kac(`${et}: ${r ? r.denk : ''} (tepkime kartı)`)}"><path class="dg-vur" d="${yol}"/><path class="dg-yol" d="${yol}"/><polygon class="dg-uc" points="${f1(x2)},${f1(y2)} ${f1(bx - ay * 8)},${f1(by + ax * 8)} ${f1(bx + ay * 8)},${f1(by - ax * 8)}"/><g class="dg-et"><rect x="${f1(lx - ew / 2)}" y="${f1(ly - 17)}" width="${f1(ew)}" height="34" rx="17"/><text x="${f1(lx)}" y="${f1(ly)}">${kac(et)}</text></g></g>`;
    }).join('');
    const dugumler = [...P.entries()].map(([id, N]) => `<g class="dg-dugum" data-tur="${kac(id)}" data-ck="_tur/${kac(id)}" role="link" tabindex="0" aria-label="${kac(`${N.f}${N.t ? ' · ' + iki(N.t.ad).tr : ''} (tür kartı)`)}"><rect x="${f1(N.x - N.hw)}" y="${f1(N.y - N.hh)}" width="${f1(2 * N.hw)}" height="${f1(2 * N.hh)}" rx="${f1(N.hh)}"/><text class="dg-f" x="${f1(N.x)}" y="${f1(N.y)}">${kac(N.f)}</text>${N.t ? `<text class="dg-ad" x="${f1(N.x)}" y="${f1(N.ust ? N.y - N.hh - 18 : N.y + N.hh + 18)}">${kac(iki(N.t.ad).tr)}</text>` : ''}</g>`).join('');
    return `<svg class="dg-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="${kac(iki(d.ad).tr)}: çevrim çizimi">${oklar}${dugumler}</svg>`;
  }
  function donguHTML(K, d) {
    const sira = [...new Set([...(d.adim || []).flatMap((s) => s.tepkime || []), ...(d.ok || []).map((o) => o.tepkime)])].map((id) => tepkimeBul(K, id)).filter(Boolean);
    const n = (d.adim || []).length;
    return `<section class="dg" data-dg="${kac(d.id)}"><div class="dg-kap">${donguSVG(K, d)}</div>
      ${n ? `<div class="dg-kontrol" role="group" aria-label="Adım adım"><button type="button" class="kucuk dg-geri" aria-label="Önceki adım" title="Önceki adım (←)">◀</button><button type="button" class="dugme dg-oynat" aria-pressed="false">Oynat</button><button type="button" class="kucuk dg-ileri" aria-label="Sonraki adım" title="Sonraki adım (→)">▶</button><span class="dg-say yok" aria-live="polite"></span></div>` : ''}
      <div class="dg-aciklama"></div>
      ${sira.length ? `<h4 class="dg-h4">Bu çevrimin tepkimeleri</h4><ul class="tp-liste dg-tp">${sira.map((r) => tepkimeSatir(K, r)).join('')}</ul>` : ''}
      ${d.net ? `<div class="dg-net"><p class="dg-net-d"><span class="yok">Net:</span> <b>${kac(d.net.denk || '')}</b></p>${d.net.tr || d.net.en ? ciftHTML(iki(d.net)) : ''}</div>` : ''}</section>`;
  }
  function donguKur(kok, K, d) {
    const sek = $$('.dg', kok).find((x) => x.dataset.dg === d.id); if (!sek) return;
    const A = d.adim || [], geri = $('.dg-geri', sek), ileri = $('.dg-ileri', sek), oyn = $('.dg-oynat', sek);
    let i = Math.min(dgAdim[d.id] ?? -1, A.length - 1), zaman = 0;
    const turSet = (ids) => { const s = new Set(); ids.forEach((id) => { const r = tepkimeBul(K, id); if (r) [...(r.sol || []), ...(r.sag || [])].forEach((t) => s.add(t)); }); return s; };
    function ciz() {
      const R = i >= 0 ? new Set(A[i].tepkime || []) : null, T = R ? turSet([...R]) : null;
      $$('.dg-ok', sek).forEach((g) => { const on = !!R && R.has(g.dataset.r); g.classList.toggle('on', on); g.classList.toggle('sonuk', !!R && !on); });
      $$('.dg-dugum', sek).forEach((g) => { const on = !!T && T.has(g.dataset.tur); g.classList.toggle('on', on); g.classList.toggle('sonuk', !!T && !on); });
      $$('.dg-tp li', sek).forEach((li) => li.classList.toggle('on', !!R && R.has(li.dataset.r)));
      $('.dg-aciklama', sek).innerHTML = i < 0
        ? `<p class="dg-genel">${A.length ? `${A.length} adım: ◀ ▶ ile adım adım ilerle ya da «Oynat»a bas. ` : ''}Düğüme dokun: tür kartı; oka ya da etikete dokun: tepkime kartı.</p>`
        : `<p class="dg-adim-d"><span class="dg-no">${i + 1}</span>${(A[i].tepkime || []).map((id) => { const r = tepkimeBul(K, id); return `<b>${kac(id)}</b> ${kac(r ? r.denk : '')}`; }).join(' · ')}</p>${ciftHTML(iki(A[i]))}`;
      if (A.length) { $('.dg-say', sek).textContent = i < 0 ? 'Genel bakış' : `Adım ${i + 1} / ${A.length}`; geri.disabled = i < 0; ileri.disabled = i >= A.length - 1; }
      dgAdim[d.id] = i;
    }
    const dur = () => { if (zaman) clearInterval(zaman); zaman = 0; if (oyn) { oyn.textContent = 'Oynat'; oyn.setAttribute('aria-pressed', 'false'); } };
    if (A.length) {
      geri.addEventListener('click', () => { dur(); if (i > -1) { i--; ciz(); } });
      ileri.addEventListener('click', () => { dur(); if (i < A.length - 1) { i++; ciz(); } });
      oyn.addEventListener('click', () => {
        if (zaman) { dur(); return; }
        if (i >= A.length - 1) i = -1;
        oyn.textContent = 'Durdur'; oyn.setAttribute('aria-pressed', 'true');
        i++; ciz();
        zaman = setInterval(() => { if (!sek.isConnected || i >= A.length - 1) { dur(); return; } i++; ciz(); }, 2600);
      });
      sek.addEventListener('keydown', (e) => { if (e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') { e.preventDefault(); ileri.click(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); geri.click(); } });
    }
    animTutucu = { dur };
    ciz();
  }
  function kimyaKavramHTML(K, k) {
    const x = kavramKimya(K, k.id), d = x.dongu[0];
    let h = '';
    if (d) h += `<h3 class="dg-bas">${kac(iki(d.ad).tr)}${iki(d.ad).en ? ` <small lang="en">${kac(iki(d.ad).en)}</small>` : ''}</h3>${donguHTML(K, d)}${x.dongu.length > 1 ? `<p class="ilgili"><span class="yok">Öbür çevrimler:</span> ${x.dongu.slice(1).map((y) => ckBag(`_dongu/${y.id}`, kac(iki(y.ad).tr), 'soru-bag')).join('')}</p>` : ''}`;
    if (x.tur.length) h += `<h3>Bu kavramın türleri</h3><div class="tur-cipler">${x.tur.map((t) => turCip(K, t)).join('')}</div>`;
    if (x.tepkime.length) h += `<h3>Bu kavramın tepkimeleri</h3><ul class="tp-liste">${x.tepkime.map((r) => tepkimeSatir(K, r)).join('')}</ul>`;
    return `${h}<p class="dil-cagri">${ckBag('_tur', 'Bütün türler →', 'soru-bag')} ${ckBag('_tepkime', 'Bütün tepkimeler →', 'soru-bag')}</p>`;
  }
  function turCk(K, id, ayni) {
    const T = turlar(K);
    if (!T.length) return atlasCk(K, ayni);
    $('#ck-sekme').innerHTML = ustSekme(K, id ? '' : 'tur');
    const t = id ? turBul(K, id) : null;
    if (!t) {
      kirintiYaz(K, [['Türler', null]]);
      $('#ck-baslik').innerHTML = `Türler<small>${T.length} tür · aileye göre · formül · Türkçe · İngilizce</small>`;
      $('#ck-sira').innerHTML = '';
      if (ayni) return;
      const gruplar = aileler(K).map((a) => [a, T.filter((u) => icer(u, 'aile', a.id))]).filter(([, l]) => l.length);
      const aileli = new Set(gruplar.flatMap(([, l]) => l)), diger = T.filter((u) => !aileli.has(u));
      const bolum = (bas, not, l) => `<section class="at-bol"><h3>${bas} <span class="say">${l.length}</span></h3>${not}<ul class="kv-liste">${l.map((u) => `<li>${ckBag(`_tur/${u.id}`, `<span class="sem tur-f">${kac(u.f)}</span><span class="ad">${kac(iki(u.ad).tr)}</span><span class="en" lang="en">${kac(iki(u.ad).en)}</span>`, 'kv-sat')}</li>`).join('')}</ul></section>`;
      ckIc.innerHTML = `<p class="ck-not">Bir türe dokun: kartı açılır (ömür, üretim, yutak, tepkimeler, çevrimler). Çekmece açık kalır.</p>${gruplar.map(([a, l]) => bolum(`${kac(iki(a.ad).tr)}${iki(a.ad).en ? ` <i class="yok" lang="en">${kac(iki(a.ad).en)}</i>` : ''}`, a.not ? `<p class="tk-not">${kac(iki(a.not).tr)}</p>` : '', l)).join('')}${diger.length ? bolum(gruplar.length ? 'Öbür türler' : 'Türler', '', diger) : ''}`;
      return;
    }
    kirintiYaz(K, [['Türler', '_tur'], [kac(t.f), null]]);
    $('#ck-baslik').innerHTML = `${kac(t.f)} · ${kac(iki(t.ad).tr)}<small lang="en">${kac(iki(t.ad).en)}</small>`;
    const i = T.indexOf(t), o = T[i - 1], s = T[i + 1];
    $('#ck-sira').innerHTML = siraHTML(o && [`_tur/${o.id}`, kac(o.f)], `tür ${i + 1} / ${T.length}`, s && [`_tur/${s.id}`, kac(s.f)]);
    if (ayni) return;
    ckIc.innerHTML = turKartHTML(K, t);
  }
  const tpSuz = { tip: '', aile: '' };
  function tepkimeListeHTML(K) {
    const L = tepkimeler(K), turAile = (id) => (turBul(K, id) || {}).aile || [];
    const uy = L.filter((r) => (!tpSuz.tip || r.tip === tpSuz.tip) && (!tpSuz.aile || [...(r.sol || []), ...(r.sag || [])].some((id) => turAile(id).includes(tpSuz.aile))));
    return `<p class="tp-say yok" aria-live="polite">${uy.length} / ${L.length} tepkime</p><ul class="tp-liste">${uy.map((r) => tepkimeSatir(K, r)).join('') || '<li class="yok">Bu süzgeçle tepkime yok.</li>'}</ul>`;
  }
  function tepkimeCk(K, id, ayni) {
    const L = tepkimeler(K);
    if (!L.length) return atlasCk(K, ayni);
    $('#ck-sekme').innerHTML = ustSekme(K, id ? '' : 'tepkime');
    const r = id ? tepkimeBul(K, id) : null;
    if (!r) {
      kirintiYaz(K, [['Tepkimeler', null]]);
      $('#ck-baslik').innerHTML = `Tepkimeler<small>${L.length} tepkime · tipe ve aileye göre süz</small>`;
      $('#ck-sira').innerHTML = '';
      if (ayni) return;
      const tipler = Object.keys(TIP_AD).filter((t) => L.some((x) => x.tip === t)).concat([...new Set(L.map((x) => x.tip).filter((t) => t && !TIP_AD[t]))]);
      const ail = aileler(K).filter((a) => L.some((x) => [...(x.sol || []), ...(x.sag || [])].some((u) => icer(turBul(K, u) || {}, 'aile', a.id))));
      const grup = (alan, ad, liste) => `<div class="tp-suz" role="group" aria-label="${ad}"><span class="yok">${ad}:</span>${[['', 'Tümü'], ...liste].map(([v, a]) => `<button type="button" class="kucuk" data-tp="${alan}" data-v="${kac(v)}" aria-pressed="${tpSuz[alan] === v}">${kac(a)}</button>`).join('')}</div>`;
      ckIc.innerHTML = `${grup('tip', 'Tip', tipler.map((t) => [t, tipAd(t)]))}${ail.length ? grup('aile', 'Aile', ail.map((a) => [a.id, iki(a.ad).tr])) : ''}<div class="tp-sonuc">${tepkimeListeHTML(K)}</div>`;
      return;
    }
    kirintiYaz(K, [['Tepkimeler', '_tepkime'], [kac(r.id), null]]);
    $('#ck-baslik').innerHTML = `${kac(r.id)} · ${kac(iki(r.ad).tr)}<small lang="en">${kac(iki(r.ad).en)}</small>`;
    const i = L.indexOf(r), o = L[i - 1], s = L[i + 1];
    $('#ck-sira').innerHTML = siraHTML(o && [`_tepkime/${o.id}`, kac(o.id)], `tepkime ${i + 1} / ${L.length}`, s && [`_tepkime/${s.id}`, kac(s.id)]);
    if (ayni) return;
    ckIc.innerHTML = tepkimeKartHTML(K, r);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.tp-suz button[data-tp]'); if (!b || !ckDurum) return;
    const alan = b.dataset.tp; tpSuz[alan] = b.dataset.v === tpSuz[alan] ? '' : b.dataset.v;
    $$(`.tp-suz button[data-tp="${alan}"]`, ckIc).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.v === tpSuz[alan])));
    const s = $('.tp-sonuc', ckIc); if (s) s.innerHTML = tepkimeListeHTML(ckDurum.K);
  });
  function donguCk(K, id, ayni) {
    const L = donguler(K);
    if (!L.length) return atlasCk(K, ayni);
    $('#ck-sekme').innerHTML = ustSekme(K, id ? '' : 'dongu');
    const d = id ? donguBul(K, id) : null;
    if (!d) {
      kirintiYaz(K, [['Çevrimler', null]]);
      $('#ck-baslik').innerHTML = `Çevrimler<small>${L.length} çevrim · adım adım çizim</small>`;
      $('#ck-sira').innerHTML = '';
      if (ayni) return;
      ckIc.innerHTML = `<p class="ck-not">Bir çevrime dokun: çizimi açılır (düğüm = tür, ok = tepkime); «Oynat» ile adım adım izle.</p><ul class="kv-liste">${L.map((x) => `<li>${ckBag(`_dongu/${x.id}`, `<span class="ad">${kac(iki(x.ad).tr)}</span><span class="en" lang="en">${kac(iki(x.ad).en)}</span><span class="say">${(x.dugum || []).length} tür · ${new Set((x.ok || []).map((o) => o.tepkime)).size} tepkime · ${(x.adim || []).length} adım</span>`, 'kv-sat')}</li>`).join('')}</ul>`;
      return;
    }
    kirintiYaz(K, [['Çevrimler', '_dongu'], [kac(iki(d.ad).tr), null]]);
    $('#ck-baslik').innerHTML = `${kac(iki(d.ad).tr)}<small lang="en">${kac(iki(d.ad).en)}</small>`;
    const i = L.indexOf(d), o = L[i - 1], s = L[i + 1];
    $('#ck-sira').innerHTML = siraHTML(o && [`_dongu/${o.id}`, kac(iki(o.ad).tr)], `çevrim ${i + 1} / ${L.length}`, s && [`_dongu/${s.id}`, kac(iki(s.ad).tr)]);
    if (ayni) return;
    ckIc.innerHTML = `${donguHTML(K, d)}${kavramCipleri(K, d.kavram, 'kimya')}`;
    donguKur(ckIc, K, d);
  }
  // atlasın üstünde giriş kutuları (yalnız kimya / hesap verisi olan kitapta)
  function atlasGirisHTML(K) {
    const kutu = (kp, ad, n, alt, sinif = '') => ckBag(kp, `<b>${sim(kp === '_sinav' && (SN[K.id] || {}).d !== 'acik' ? 'kilit' : GIRIS_SIM[kp] || 'atlas')}${ad}</b><span class="say">${n}</span><span class="at-alt">${alt}</span>`, `at-kutu${sinif}`).replace('<a ', `<a data-bagk="${kp}" aria-label="${kac(`${ad} · ${n} · ${alt}`)}" `); // ad: pencere başlığı + ekran okuyucu (parçalar ayraçsız birleşmesin)
    const pu = puVar(K) ? kutu('_pusula', 'Vize pusulası', `${K.pusula.akis.length} akış`, 'el hesabı: verilenler → formül → adımlar → denetim', ' pu-kutu') : ''; // VIZE-316
    const sn = (snVar(K) ? kutu('_sinav', 'Sınav pusulası', SN[K.id].d === 'acik' ? 'açık' : 'kilitli', SN[K.id].d === 'acik' ? 'strateji · olasılık · son gün' : 'parolayla açılır', SN[K.id].d === 'acik' ? ' sn-kutu sn-acik' : ' sn-kutu') : '')
      + (czKars(K).length ? kutu('_kars', 'Karşılaştırmalar', czKars(K).length, 'karıştırılan kavramlar yan yana') : '') + (kesinSay(K) ? kutu('_kesin', 'Kesin bil', kesinSay(K).adim, 'kesin adımlar · hızlı tekrar', ' ks-kutu') : '');
    if (!turlar(K).length && !tepkimeler(K).length && !donguler(K).length && !HS(K).length) {
      if (sn || pu) return `<div class="at-giris">${pu}${sn}${(K.kavramlar || []).length > 1 ? kutu('_ag', 'Kavram ağı', K.kavramlar.length, 'kavramlar arası bağlar') : ''}${(K.sozluk || []).length ? kutu('_sozluk', 'Sözlük', K.sozluk.length, 'TR ↔ EN terimler') : ''}</div>`;
      return (K.kavramlar || []).length > 1 ? `<p class="ag-gir">${ckBag('_ag', 'Kavram ağı: bütün kavramlar ve aralarındaki bağlar tek çizimde →', 'soru-bag')}</p>` : '';
    }
    return `<div class="at-giris">${pu}${sn}${[turlar(K).length && kutu('_tur', 'Türler', turlar(K).length, 'formül · ad · ömür · tepkimeler'), tepkimeler(K).length && kutu('_tepkime', 'Tepkimeler', tepkimeler(K).length, 'tipe ve aileye göre'), donguler(K).length && kutu('_dongu', 'Çevrimler', donguler(K).length, 'adım adım çizim'), HS(K).length && kutu('_hesap', 'Hesap laboratuvarı', HS(K).length, 'sürgüyle hesapla, kitapla karşılaştır'), (K.kavramlar || []).length > 1 && kutu('_ag', 'Kavram ağı', K.kavramlar.length, 'kavramlar arası bağlar'), (K.sozluk || []).length && kutu('_sozluk', 'Sözlük', K.sozluk.length, 'TR ↔ EN terimler')].filter(Boolean).join('')}</div>`;
  }
  // soru sayfası: «Bu soruda: O₃ · NO» tür çipleri + «Hesapla» düğmeleri (çekmeceyi açar; ana sayfa yerinde kalır)
  function soruEkEkle(K, q) {
    const T = turlar(K).filter((t) => icer(t, 'soru', q.id)), H2 = soruHesap(K, q.id), govde = $('.soru-govde', ana);
    if ((!T.length && !H2.length) || !govde) return;
    const taban = `#${K.id}/${q.id}/k/`;
    govde.insertAdjacentHTML('afterend', `<div class="soru-ek">${T.length ? `<p class="soru-ek-sat"><span class="yok">Bu soruda:</span> ${T.map((t) => `<button type="button" class="tur-cip" data-git="${kac(taban + '_tur/' + t.id)}" title="${kac(iki(t.ad).tr)} · ${kac(iki(t.ad).en)}"><span class="f">${kac(t.f)}</span><span class="ad">${kac(iki(t.ad).tr)}</span></button>`).join('')}</p>` : ''}${H2.length ? `<p class="soru-ek-sat"><span class="yok">Hesapla:</span> ${H2.map((h) => { const n = (h.hazir || []).findIndex((z) => z.soru === q.id); return `<button type="button" class="kucuk hs-ac" data-git="${kac(taban + '_hesap/' + h.id + (n >= 0 ? '/' + n : ''))}">${kac(iki(h.ad).tr)}${n >= 0 ? ` · ${kac(q.id)} değerleri` : ''}</button>`; }).join('')}</p>` : ''}</div>`);
  }
  /* --- kavram ağı (_ag, beş kitap): düğüm = kavram (bölüm rengi), çizgi = «bag»; dokun → kavram; imleç / odak → komşular parlar --- */
  const AG = new Map(), AG_RENK = ['--es0', '--es1', '--es2', '--es3', '--es4', '--es5', '--tur', '--yesil', '--acc'];
  // ESZ4 F6: ego ağı — merkez (bağlamın kavramları, en çok 12) ortada ya da iç halkada, doğrudan komşuları dış halkada
  function agEgo(L, Y) {
    const { E, W, H, R } = Y, ix = new Map(L.map((k, i) => [k.id, i]));
    const M = [...BAGF.kv].map((id) => ix.get(id)).filter((i) => i != null).slice(0, 12), Ms = new Set(M);
    const N = [...new Set(E.filter(([a, b]) => Ms.has(a) || Ms.has(b)).flatMap(([a, b]) => [a, b]))].filter((i) => !Ms.has(i));
    if (M.length > 1) { const I = [...M, ...N], Is = new Set(I); return { P: Y.P, E: E.filter(([a, b]) => Is.has(a) && Is.has(b)), R, r1: 0, M, Ms, N, I, cok: true }; } // çok merkez (soru / bölüm): halka yerleşimi, yalnız ilgili düğümler
    const r1 = 0, P = [];
    M.forEach((i, j) => { const a = -Math.PI / 2 + (2 * Math.PI * j) / M.length; P[i] = { x: W / 2 + r1 * Math.cos(a), y: H / 2 + r1 * Math.sin(a), a }; });
    const R2 = Math.min(R, 170); // dış halka: yatay etiketlere yer
    N.forEach((i, j) => { const a = -Math.PI / 2 + (2 * Math.PI * j) / Math.max(1, N.length) + (M.length > 1 ? Math.PI / Math.max(2, N.length) : 0); P[i] = { x: W / 2 + R2 * Math.cos(a), y: H / 2 + R2 * Math.sin(a), a }; });
    return { P, E: E.filter(([a, b]) => P[a] && P[b]), R, r1, M, Ms, N, I: [...M, ...N] };
  }
  function agYerlesim(K) {
    if (AG.has(K.id)) return AG.get(K.id);
    // bölüm halkası: kavramlar atlas sırasıyla çember üstünde (bölümler arasında bir boşluk), etiketler dışa doğru
    const L = K.kavramlar || [], n = L.length, W = 660, H = 660, R = 196, bolIds = [...new Set(L.map((k) => k.bolum))];
    const ix = new Map(L.map((k, i) => [k.id, i])), yuva = n + bolIds.length;
    let b0 = null, kay = 0;
    const P = L.map((k, i) => { if (k.bolum !== b0) { if (b0 !== null) kay++; b0 = k.bolum; } const a = -Math.PI / 2 + (2 * Math.PI * (i + kay)) / yuva; return { x: W / 2 + R * Math.cos(a), y: H / 2 + R * Math.sin(a), a }; });
    const E = [], g = new Set();
    L.forEach((k, i) => (k.bag || []).forEach((x) => { const j = ix.get(x); if (j == null || j === i) return; const a = `${Math.min(i, j)}-${Math.max(i, j)}`; if (!g.has(a)) { g.add(a); E.push([Math.min(i, j), Math.max(i, j)]); } }));
    const y = { P, E, bolIds, W, H, R }; AG.set(K.id, y); return y;
  }
  // etiket: düğümün dışında, yarıçap doğrultusunda; sol yarıda ters çevrilip sağa yaslanır (okunur kalır)
  const agEtiket = (p, R, W, H, metin) => {
    const sol = Math.cos(p.a) < 0, d = (p.a * 180) / Math.PI + (sol ? 180 : 0), x = W / 2 + (R + 15) * Math.cos(p.a), y = H / 2 + (R + 15) * Math.sin(p.a);
    return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${sol ? 'end' : 'start'}" dominant-baseline="central" transform="rotate(${f1(d)} ${f1(x)} ${f1(y)})">${kac(metin)}</text>`;
  };
  function agCk(K, ayni) {
    const L = K.kavramlar || [];
    kirintiYaz(K, [['Kavram ağı', null]]);
    $('#ck-baslik').innerHTML = `Kavram ağı<small>${L.length} kavram · çizgi = ilgili kavram · renk = bölüm</small>`;
    $('#ck-sira').innerHTML = ''; $('#ck-sekme').innerHTML = ustSekme(K, 'ag');
    if (ayni) return;
    if (L.length < 2) { ckIc.innerHTML = '<p class="yok">Bu kitabın kavram atlası hazırlanıyor.</p>'; return; }
    const Y = agYerlesim(K), { bolIds, W, H } = Y, renk = (b) => `var(${AG_RENK[Math.max(0, bolIds.indexOf(b)) % AG_RENK.length]})`;
    const kisa = (x) => { const t = String(x || '').replace(/\s*\(.*?\)\s*/g, ' ').trim(); return t.length > 17 ? `${t.slice(0, 16).trim()}…` : t; };
    const ego = BAGF && BAGF.kv.size ? agEgo(L, Y) : null; // ESZ4 F6: bağlamdaki kavram(lar) merkezde
    const { P, E, R } = ego || Y, I = ego ? ego.I : L.map((_, i) => i);
    if (ego) $('#ck-baslik').innerHTML = `Kavram ağı · ${kac(bagAdi(BAGF, 40))}<small>${ego.M.length > 1 ? `${ego.M.length} kavram merkezde` : 'merkezde'} · ${ego.N.length} bağlı kavram · çizgi = ilgili kavram</small>`;
    const yolD = (i, j) => { if (ego && !ego.cok && (ego.Ms.has(i) || ego.Ms.has(j))) return `M${f1(P[i].x)} ${f1(P[i].y)} L${f1(P[j].x)} ${f1(P[j].y)}`; const mx = (P[i].x + P[j].x) / 2, my = (P[i].y + P[j].y) / 2, cx = W / 2 + (mx - W / 2) * 0.3, cy = H / 2 + (my - H / 2) * 0.3; return `M${f1(P[i].x)} ${f1(P[i].y)} Q${f1(cx)} ${f1(cy)} ${f1(P[j].x)} ${f1(P[j].y)}`; };
    // ego ağında etiketler yatay (az düğüm: okunur boy); tek merkezin adı altında
    const kisa2 = (x) => { const t = String(x || '').replace(/\s*\(.*?\)\s*/g, ' ').trim(); return t.length > 26 ? `${t.slice(0, 25).trim()}…` : t; };
    const yatay = (q, metin) => { const c = Math.cos(q.a), dik = Math.abs(c) < 0.25, dx = dik ? 0 : c > 0 ? 17 : -17, dy = dik ? (Math.sin(q.a) < 0 ? -20 : 21) : 0; return `<text x="${f1(q.x + dx)}" y="${f1(q.y + dy)}" text-anchor="${dik ? 'middle' : c > 0 ? 'start' : 'end'}" dominant-baseline="central">${kac(metin)}</text>`; };
    const etk = (i) => (!ego || ego.cok ? agEtiket(P[i], R, W, H, kisa(L[i].ad)) : ego.Ms.has(i) && ego.M.length === 1 ? `<text x="${f1(P[i].x)}" y="${f1(P[i].y + 30)}" text-anchor="middle" dominant-baseline="central">${kac(kisa2(L[i].ad))}</text>` : yatay(P[i], kisa2(L[i].ad)));
    ckIc.innerHTML = `<p class="ck-not">Bir kavrama dokun: açılır. İmleci getir ya da sekmeyle odakla: bağlı kavramlar parlar.</p><div class="sekil-kap ag-kap" id="ck-sekil"><svg class="ag-svg${ego && !ego.cok ? ' ag-ego' : ''}" viewBox="0 0 ${W} ${H}" role="group" aria-label="Kavram ağı">${E.map(([i, j]) => `<path class="ag-k" data-a="${i}" data-b="${j}" d="${yolD(i, j)}"/>`).join('')}${I.map((i) => { const k = L[i], m = !!ego && ego.Ms.has(i); return `<g class="ag-d${m ? ' ag-mrk' : ''}" data-i="${i}" data-ck="${kac(k.id)}/tanim" role="link" tabindex="0" aria-label="${kac(`${k.ad} (kavram${m ? ', merkez' : ''})`)}"><circle class="ag-vur" cx="${f1(P[i].x)}" cy="${f1(P[i].y)}" r="24"/><circle class="ag-n" cx="${f1(P[i].x)}" cy="${f1(P[i].y)}" r="${m ? 13 : 9}" style="fill:${renk(k.bolum)}"/>${etk(i)}</g>`; }).join('')}</svg></div><p class="ag-alt" aria-live="polite"></p><div class="ag-lejant">${bolIds.filter((b) => I.some((i) => L[i].bolum === b)).map((b) => { const bo = K.bolumler.find((x) => x.id === b); return `<span><i style="background:${renk(b)}"></i>${kac(bo ? bolumAd(K, bo) : b)}</span>`; }).join('')}</div>`;
    { const dar = ckMod() !== 'genis', fig = $('#ck-sekil', ckIc), h = agListeHTML(K, L, E, bolIds, renk, kisa, dar, ego ? new Set(I) : null); if (dar && fig) fig.insertAdjacentHTML('beforebegin', h); else ckIc.insertAdjacentHTML('beforeend', h); }
    buyutDugmesi();
    const svg = $('.ag-svg', ckIc), alt = $('.ag-alt', ckIc);
    const yak = (i) => {
      const s = i == null ? null : new Set([i, ...E.filter(([a, b]) => a === i || b === i).flatMap((x) => x)]);
      $$('.ag-d', svg).forEach((g) => { const j = +g.dataset.i; g.classList.toggle('on', !!s && s.has(j)); g.classList.toggle('sonuk', !!s && !s.has(j)); });
      $$('.ag-k', svg).forEach((l) => { const on = !!s && (+l.dataset.a === i || +l.dataset.b === i); l.classList.toggle('on', on); l.classList.toggle('sonuk', !!s && !on); });
      alt.textContent = i == null ? '' : `${L[i].sembol} · ${L[i].ad} — ${s.size - 1} bağlı kavram`;
    };
    svg.addEventListener('pointerover', (e) => { const g = e.target.closest('.ag-d'); if (g) yak(+g.dataset.i); });
    svg.addEventListener('pointerleave', () => yak(null));
    svg.addEventListener('focusin', (e) => { const g = e.target.closest('.ag-d'); if (g) yak(+g.dataset.i); });
    svg.addEventListener('focusout', () => yak(null));
  }
  // klavye: SVG içindeki bağ (düğüm / ok) Enter ya da boşlukla açılır
  document.addEventListener('keydown', (e) => {
    if ((e.key !== 'Enter' && e.key !== ' ') || !e.target.closest) return;
    const g = e.target.closest('svg [data-ck][role=link]'); if (!g || !ckDurum) return;
    e.preventDefault(); location.hash = `#${ckDurum.onEk}/k/${g.dataset.ck}`;
  });

  /* ---------- ETK Ö1 (26 Kas): sınav pusulası — parolalı katman ----------
     Veri: sinav/<kitap>.json.kilit (AES-GCM 256; anahtar PBKDF2-SHA256 — Sınav Atölyesi ve Defterler ile aynı tuz / tur / parola).
     Çözülen anahtar localStorage «ak-defter-anahtar»da ortak: atölyede açan burada yeniden parola yazmaz (biçim kilit-ortak.js ile aynı).
     Dosya yoksa görünüm hiç değişmez; kilitliyken yalnız «Sınav pusulası · kilitli» düğmesi (→ çekmecede parola kutusu).
     Açıkken: bölüm şeridi, soru rozeti + «Sınav notu», akış yönlendirmeleri (akis), İçindekiler'de rozet + «Yalnız yüksek olasılık»,
     çekmecede _sinav (strateji · sınav · çalışma sırası · son gün · olasılığa göre), kavramda «Sınav» sekmesi. Tercih: dk:sinav. */
  const SN_TUZ = 'R/45QgKU0DXAa0mUW6z0CQ==', SN_TUR = 250000, SN_DEPO = 'ak-defter-anahtar';
  const SN = {};
  let snK = null;
  const snB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const snB64e = (u) => btoa(String.fromCharCode.apply(null, Array.from(new Uint8Array(u))));
  async function snSakli() {
    if (snK) return snK;
    try { const x = JSON.parse(localStorage.getItem(SN_DEPO) || 'null'); if (!x || !x.k || x.t < Date.now()) return null; snK = await crypto.subtle.importKey('raw', snB64(x.k), 'AES-GCM', false, ['decrypt']); return snK; } catch (e) { return null; }
  }
  const snCoz = async (k, b) => JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12))));
  async function snTuret(p) {
    const ham = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(p).normalize('NFC').trim().toLocaleLowerCase('tr')), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: snB64(SN_TUZ), iterations: SN_TUR, hash: 'SHA-256' }, ham, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
  }
  const snSakla = (k, uzun) => crypto.subtle.exportKey('raw', k).then((ham) => sakla(SN_DEPO, JSON.stringify({ k: snB64e(ham), t: Date.now() + (uzun ? 30 * 864e5 : 12 * 36e5) }))).catch(() => {});
  // sinav/liste.json: pusulası yayımlanmış kitaplar (sinav_yayinla.sh yazar) → dosyası olmayan kitapta istek de 404 de yok
  let snListe = null;
  const snListeAl = () => snListe || (snListe = fetch('sinav/liste.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : [])).then((x) => (Array.isArray(x) ? x : [])).catch(() => []));
  async function sinavYukle(K) {
    const kid = K.id;
    if (!SN[kid]) {
      SN[kid] = { d: 'bekle' };
      let b = null;
      if (window.crypto && crypto.subtle && (await snListeAl()).includes(kid)) { try { const r = await fetch(`sinav/${kid}.json.kilit`, { cache: 'no-cache' }); if (r.ok) b = new Uint8Array(await r.arrayBuffer()); } catch (e) { /* ağ yok */ } }
      if (SN[kid].d !== 'bekle') return; // bu arada sınama verisi geldi
      SN[kid] = b && b.length > 28 ? { d: 'kilitli', b } : { d: 'yok' };
      if (SN[kid].d === 'yok') return;
      snYenile(kid);
    }
    if (SN[kid].d !== 'kilitli') return;
    const k = await snSakli(); if (!k) return;
    try { const v = await snCoz(k, SN[kid].b); SN[kid] = { d: 'acik', b: SN[kid].b, v }; snYenile(kid); } catch (e) { /* bu anahtar bu dosyayı açmıyor */ }
  }
  const SV = (K) => { const s = K && SN[K.id]; return s && s.d === 'acik' && s.v && oku('dk:sinav') !== '0' ? s.v : null; };
  const snVar = (K) => { const s = K && SN[K.id]; return !!s && (s.d === 'kilitli' || s.d === 'acik'); };
  const snKv = (K, id) => { const v = SV(K); return v && v.kavram ? v.kavram[id] || null : null; };
  function ckYenile() { if (!ckDurum) return; const { K, kPart, onEk } = ckDurum; ckDurum.kPart = ''; ckGoster(K, kPart, onEk); }
  function snYenile(kid) {
    araDizin = null;
    if (!simdiK || simdiK.id !== kid) return;
    if (!SB.el) sabitTut(null, { kab: window, sure: 500 });
    sinavSusle(simdiK);
    if (ckDurum && ckDurum.K === simdiK) ckYenile();
  }
  // sınama kancası: yerel önizlemede düz veri (tools/sinav_gez_test.cjs --duz); yayında yalnız tarayıcı belleğine yazar
  window.__dkSinav = { duz: (kid, v) => { SN[kid] = { d: 'acik', v, b: null }; snYenile(kid); }, durum: (kid) => (SN[kid] || {}).d || 'yok', kilitle: () => snKilitle() };

  /* ---------- ESZ3 E6 (3 Ara): parolalı katmanın görünür işareti + «Kilitle» ----------
     sinav/<kitap>.json.kilit çözülünce gelen her blok küçük kilit rozetiyle işaretlenir («Parolalı katman · bu tarayıcıda açık»); rozetteki
     «Kilitle» düğmesi localStorage ak-defter-anahtar'ı kaldırır, açık katmanları kilitli hâle döndürür, görünümü sayfa yenilemeden yeniden kurar.
     Yer: ana akışta .sn-serit / .sn-not / .sn-akis / .sn-yol / .ak-sn / .pu-kilit ve şablonların koyduğu [data-sn]; çekmecede bütünü katmandan
     gelen görünümde (_sinav…, kavram › Sınav) en üstte tek rozet; satır içi parçada ([data-sn=ic], .sn-rozet) yalnız kilit simgesi. */
  const SN_SEC = '.sn-serit, .sn-not, .sn-akis, .sn-yol, .ak-sn, .pu-kilit, .sn-rozet, .sn-acik, .sn-n, [data-sn]';
  const snKil = () => `<span class="sn-kil" role="img" aria-label="Parolalı katman · bu tarayıcıda açık" title="Parolalı katman · bu tarayıcıda açık">${KILIT_SVG}</span>`;
  const snRozet = (ek = '') => `<span class="sn-pr${ek}" role="note">${KILIT_SVG}<span class="sn-pr-ad">Parolalı katman · bu tarayıcıda açık</span><button type="button" class="sn-kilitle" aria-label="Kilitle: parolalı katmanı bu tarayıcıda kapat" title="Parolalı katmanı bu tarayıcıda kilitle (parola yeniden sorulur)">${KILIT_SVG}<span>Kilitle</span></button></span>`;
  // Kapalı <details> (ör. kısa pusula şeridi) gövdesi görünmez → rozet HER ZAMAN görünen özet satırında. Sayfa başında tek rozet varsa
  // (.sn-pr-sayfa: kitap akışı, onlarca kart) tekrarlayan bloklar yalnız kilit simgesi taşır. Olasılık noktası (.sn-n) satır içi işaret alır.
  function snIsaretle(kok) {
    if (!kok || !kok.querySelectorAll) return;
    const tek = !!(kok.closest && kok.closest('main') ? $('.sn-pr-sayfa', kok.closest('main')) : $('.sn-pr-sayfa', kok));
    for (const el of kok.querySelectorAll(SN_SEC)) {
      const ata = el.parentElement && el.parentElement.closest('[data-sn-is]');
      if (el.dataset.snIs || (ata && kok.contains(ata))) continue;
      if (el.classList.contains('sn-n') && !el.classList.contains('sn-rozet')) { // satır içi olasılık noktası: kilit simgesi yanında (yanında zaten varsa ikinci yok)
        if (ata) continue;
        el.dataset.snIs = '1';
        const p = el.parentElement;
        if (p && !p.querySelector(':scope > .sn-kil') && !el.closest('.sn-pr')) el.insertAdjacentHTML('afterend', snKil());
        continue;
      }
      el.dataset.snIs = '1';
      if (el.dataset.sn === 'ic' || el.classList.contains('sn-rozet')) { el.insertAdjacentHTML('beforeend', snKil()); continue; }
      if (el.classList.contains('sn-acik')) { ($('.say', el) || el).insertAdjacentHTML('beforeend', snKil()); continue; }
      if (el.tagName === 'DETAILS') { const s = el.querySelector(':scope > summary'); if (s) { const et = s.querySelector(':scope > .sn-et'), h = tek ? snKil() : snRozet(' sn-pr-oz'); if (et) et.insertAdjacentHTML('afterend', h); else s.insertAdjacentHTML('beforeend', h); } continue; }
      const ic = el.classList.contains('sn-akis') ? el.querySelector(':scope > div') : null, hedef = ic || el;
      if (!tek) { hedef.insertAdjacentHTML('afterbegin', snRozet()); continue; }
      // yalnız simge: ayrı satır açmasın → başlığın sonuna / ilk paragrafın başına
      const yer = /^(P|LI|H[1-6])$/.test(hedef.tagName) ? hedef : $('h1, h2, h3, h4, .sn-yol-ust > b, p', hedef);
      if (!yer) hedef.insertAdjacentHTML('afterbegin', snKil());
      else if (yer.tagName === 'B') yer.insertAdjacentHTML('afterend', snKil());
      else yer.insertAdjacentHTML(/^H/.test(yer.tagName) ? 'beforeend' : 'afterbegin', snKil());
    }
  }
  // çekmece: görünümün bütünü katmandan geliyorsa (strateji, kavram › Sınav, pusulanın kilitli bölümü) başta tek rozet
  function snCkIsaretle() {
    $$(':scope > .sn-pr-ck', ckIc).forEach((x) => x.remove()); delete ckIc.dataset.snIs;
    if (!ckDurum) return;
    const [b, p] = String(ckDurum.kPart || '').split('/'), K = ckDurum.K;
    if ((b === '_sinav' && SV(K)) || (p === 'sinav' && snKv(K, b))) { ckIc.insertAdjacentHTML('afterbegin', snRozet(' sn-pr-ck')); ckIc.dataset.snIs = '1'; }
    snIsaretle(ckIc);
    const bas = $('#ck-baslik'); if (bas) snIsaretle(bas); // başlıktaki olasılık noktası (kavram)
  }
  function snKilitle() {
    try { localStorage.removeItem(SN_DEPO); } catch (e) { /* özel pencere */ }
    snK = null;
    Object.keys(SN).forEach((kid) => { if (SN[kid].d === 'acik') SN[kid] = SN[kid].b ? { d: 'kilitli', b: SN[kid].b } : { d: 'yok' }; });
    araDizin = null;
    if (simdiK) snYenile(simdiK.id);
    if (!ckDurum) ckIc.innerHTML = ''; // kapalı çekmecede kalan eski görünüm (katman metni) de gitsin; açılınca yeniden kurulur
    const d = $('.sn-yer .sn-dug'); if (d) d.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.sn-kilitle'); if (!b) return; e.preventDefault(); e.stopPropagation(); snKilitle(); });

  const SN_AD = ['', 'Düşük', 'Orta', 'Yüksek'];
  const snN = (x) => Math.max(0, Math.min(3, Math.round(+x || 0)));
  const snNokta = (x, kisa, sinif = '') => { const n = snN(x); return n ? `<span class="sn-n sn-k${n}${sinif ? ' ' + sinif : ''}" title="Sınavda çıkma olasılığı: ${SN_AD[n].toLocaleLowerCase('tr')}"><i></i><i></i><i></i>${kisa ? `<span class="gizli">Sınav olasılığı: ${SN_AD[n].toLocaleLowerCase('tr')}</span>` : `<b>${SN_AD[n]}</b>`}</span>` : ''; };
  const snUl = (L) => ((L || []).length ? `<ul class="sn-liste">${L.map((x) => `<li>${kac(x)}</li>`).join('')}</ul>` : '');
  const kisalt = (s, n) => { const t = String(s || ''); return t.length > n ? `${t.slice(0, n - 1).trim()}…` : t; };
  const anaOnEk = (K) => { let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch (e) { /* bozuk adres */ } return h.split('/k/')[0] || K.id; };
  const IK = (d) => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const KILIT_SVG = IK('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
  const PUSULA_SVG = IK('<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>');
  const OK_SVG = IK('<path d="M5 12h14M13 6l6 6-6 6"/>');
  // «✍ Önce kendin yaz», «📈», «⚠», «💎 ÖZ» gibi glifler bazı sistemlerde emoji gibi çizilir → satır içi SVG simge (GLIF, Ö2 bölümünde)
  function glifDuzelt(kok) {
    if (!kok) return;
    const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT, { acceptNode: (n) => { GLIF_RX.lastIndex = 0; return GLIF_RX.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP; } });
    const L = []; while (w.nextNode()) L.push(w.currentNode);
    for (const d of L) {
      if (d.parentElement && d.parentElement.closest('svg,code,pre,textarea')) continue;
      const s = document.createElement('span');
      s.innerHTML = kac(d.nodeValue).replace(GLIF_RX, (m, g) => (g === '🇬🇧' ? '<span class="glif-en">EN</span> ' : `<svg class="glif" viewBox="0 0 24 24" aria-hidden="true">${GLIF[g]}</svg>`));
      d.replaceWith(...s.childNodes);
    }
  }
  // hedef çipi: soru:S10 · bol:<id> · kavram:<id> · sozluk:<en> (ck = çekmece içinde)
  function snCip(K, g, ck) {
    const t = String(g || ''), i = t.indexOf(':'), tur = t.slice(0, i), id = t.slice(i + 1);
    if (tur === 'soru') { const q = K.sorular[id]; if (!q) return ''; return `<a class="sn-cip" href="#${K.id}/${kac(id)}"${ck ? ` data-soru="${kac(id)}"` : ''}><b>${kac(id)}</b> ${kac(kisalt(q.baslik, 38))}</a>`; }
    if (tur === 'bol') { const b = K.bolumler.find((x) => x.id === id); if (!b) return ''; return `<a class="sn-cip" href="#${K.id}/bol/${kac(id)}"${ck ? ` data-ana="bol/${kac(id)}"` : ''}>${kac(bolumAd(K, b))}</a>`; }
    let kp = '', ad = '';
    if (tur === 'kavram') { const k = kavramBul(K, id); if (!k) return ''; kp = `${id}/${snKv(K, id) ? 'sinav' : 'tanim'}`; ad = `<b>${kac(k.sembol)}</b> ${kac(k.ad)}`; }
    else if (tur === 'sozluk') { const s = szBul(K, id); kp = `_sozluk/${s ? s.en : id}`; ad = `<span lang="en">${kac(s ? s.en : id)}</span>`; }
    else return '';
    return ck ? ckBag(kp, ad, 'sn-cip') : `<button type="button" class="sn-cip" data-git="${kac(`#${anaOnEk(K)}/k/${kp}`)}">${ad}</button>`;
  }
  const SN_AKIS = { yuksek: 'Sınavda çıkma olasılığı yüksek:', az: 'Bu kısım az çıkar; asıl bil:', bag: 'Bunu şununla birlikte çalış:' };
  const snAkisHTML = (K, a, ck) => `<div class="sn-x sn-akis" data-tur="${kac(SN_AKIS[a.tur] ? a.tur : 'yuksek')}">${OK_SVG}<div><p><b>${SN_AKIS[a.tur] || SN_AKIS.yuksek}</b> ${kac(a.metin || '')}</p>${(a.git || []).length ? `<div class="sn-cipler">${a.git.map((g) => snCip(K, g, ck)).join('')}</div>` : ''}</div></div>`;
  function snSeritHTML(K, V, b, kisa) {
    const B = (V.bolum || {})[b.id]; if (!B) return '';
    const n = snN(B.olasilik), azAsil = (B.az || []).length || (B.asil || []).length;
    const isl = typeof B.islev === 'string' ? B.islev.trim() : ''; // olasılık yerine işlev (ör. «Sınav öncesi son tekrar»)
    return `<details class="sn-x sn-serit" data-n="${n}"${isl ? ' data-islev=""' : ''}${kisa ? '' : ' open'}><summary>${isl ? `<span class="sn-islev">${kac(isl)}</span>` : snNokta(n)}${!isl && n === 3 ? isr('sik', { kucuk: true }) : ''}<span class="sn-et">${kisa ? `${kac(bolumAd(K, b))} · ` : ''}Sınav pusulası</span>${kisa && B.neden ? `<span class="sn-ozet">${kac(kisalt(B.neden, 90))}</span>` : ''}</summary>
      ${B.neden ? `<p class="sn-neden">${kac(B.neden)}</p>` : ''}${(B.odak || []).length ? `<p class="sn-alt">Odak:</p>${snUl(B.odak)}` : ''}
      ${azAsil ? `<div class="sn-az">${(B.az || []).length ? `<p><b>Az çıkar:</b> ${B.az.map(kac).join(' · ')}</p>` : ''}${(B.asil || []).length ? `<p class="sn-alt">${isr('kesin', { kucuk: true })}${(B.az || []).length ? 'Asıl bil:' : 'Az çıkar — asıl bil:'}</p>${snUl(B.asil)}` : ''}</div>` : ''}
      ${(B.yol || []).length ? `<div class="sn-cipler"><span class="yok">Çalışma yolu:</span> ${B.yol.map((g) => snCip(K, g)).join('')}</div>` : ''}</details>`;
  }
  function snNotHTML(K, S) {
    const n = snN(S.olasilik), ben = (S.benzer || []).filter((x) => K.sorular[x]), at = (S.atolye || []).filter(Boolean);
    return `<details class="sn-x sn-not" data-n="${n}" open><summary>${snNokta(n)}${n === 3 ? isr('sik') : ''}<span class="sn-et">Sınav notu</span></summary>
      ${S.neden ? `<p class="sn-neden">${kac(S.neden)}</p>` : ''}${S.ipucu ? `<p class="sn-ipucu">${isr('kisa')}<b>Sınavda ilk adım:</b> ${kac(S.ipucu)}</p>` : ''}
      ${(S.varyant || []).length ? `<p class="sn-alt">Sınavda şöyle de gelebilir:</p>${snUl(S.varyant)}` : ''}
      ${ben.length ? `<div class="sn-cipler"><span class="yok">Benzer:</span> ${ben.map((x) => snCip(K, 'soru:' + x)).join('')}</div>` : ''}
      ${at.length ? `<div class="sn-cipler"><span class="yok">Atölyede dene:</span> ${at.map((x, i) => `<a class="sn-cip" href="../soru-cozum/${kac(K.id)}/calis/#${kac(encodeURIComponent(x))}" target="_blank" rel="noopener">${at.length > 1 ? `Atölye ${i + 1}` : 'Sınav Atölyesi'} ↗</a>`).join('')}</div>` : ''}</details>`;
  }
  function sinavSusle(K, yeniden = true) {
    const [tur, id] = String(ana.dataset.sayfa || '').split(':');
    if (tur === 'akis' && yeniden) { akisGoster(K, '', true); return; } // akış sayfası olasılığa göre yeniden kurulur
    $$('.sn-x', ana).forEach((x) => x.remove());
    const yer = $('.sn-yer:not(.sn-yer2)'), s = SN[K.id], V = SV(K), ck = `#${anaOnEk(K)}/k/_sinav`; // ESZ KABUK: düğmeler üst çubukta (ana'nın dışında)
    document.documentElement.classList.toggle('sn-kip', snKip(K));
    if (yer) yer.innerHTML = !snVar(K) ? '' : s.d === 'kilitli' ? `<button type="button" class="ab-s us sn-dug" data-git="${kac(ck)}" aria-label="Sınav pusulası · kilitli" title="Sınav pusulası · parolayla açılır">${sim('kilit')}<span class="ab-et">Sınav pusulası · kilitli</span></button>`
      : `<button type="button" class="ab-s us sn-dug sn-ac" aria-pressed="${!!V}" aria-label="Sınav pusulası" title="Sınav pusulası · okuma akışındaki sınav işaretleri: aç / kapat">${sim('hedef')}<span class="ab-et">Sınav pusulası</span></button>`;
    // Sınava çalış + Strateji: «⋯» listesinde (masada da telefonda da)
    const yer2 = $('.sn-yer2');
    if (yer2) yer2.innerHTML = snVar(K) && s.d !== 'kilitli' && V ? `<button type="button" class="kucuk sn-dug sn-kipdug" role="menuitemcheckbox" aria-checked="${snKip(K)}" aria-pressed="${snKip(K)}" title="Sınav kipi: olasılığa göre katlanan akış + çalışma yolu">Sınava çalış</button><button type="button" class="kucuk sn-dug" role="menuitem" data-git="${kac(ck)}">Sınav stratejisi</button>` : '';
    ustSigdir();
    if (!V) return;
    if (snKip(K)) $('.kitap-yer > div', ana)?.insertAdjacentHTML('afterbegin', snYolHTML(K, V));
    if (tur === 'soru') snSoruSusle(K, V, K.sorular[id]);
    else if (tur === 'bol') snBolSusle(K, V, id);
    const not = $('.sn-not', ana), st = katbOku(K.id);
    if (not) { not.dataset.katSessiz = '1'; not.dataset.katb = 'sinav'; if (st.sinav === 0) not.open = false; delete not.dataset.katSessiz; }
    snIsaretle(ana); // ESZ3 E6
  }
  function dizinSusle(K, V, d) {
    $$('a[href]', d).forEach((a) => {
      const m = /^#[^/]+\/(S\d+)$/.exec(a.getAttribute('href') || ''), n = m && (V.soru || {})[m[1]] ? snN(V.soru[m[1]].olasilik) : 0;
      a.classList.remove('sn-d1', 'sn-d2', 'sn-d3');
      if (n) { a.classList.add(`sn-d${n}`); ($('.pdf', a) || a).insertAdjacentHTML('afterbegin', snNokta(n, true, 'sn-x')); }
    });
    $$('details.bl[data-bl]', d).forEach((x) => { const B = (V.bolum || {})[x.dataset.bl.split('/').slice(1).join('/')]; if (B && B.olasilik) $('summary', x).insertAdjacentHTML('beforeend', snNokta(B.olasilik, true, 'sn-x')); });
    const ic = $('.dizin-ic', d); if (!ic) return;
    const yal = oku(`dk:snsuz:${K.id}`) === '1';
    d.classList.toggle('sn-yalniz', yal);
    ic.insertAdjacentHTML('afterbegin', `<button type="button" class="kucuk sn-x sn-suz" aria-pressed="${yal}">${snNokta(3, true)} Yalnız yüksek olasılık${snKil()}</button>`);
  }
  function snSoruSusle(K, V, q) {
    if (!q) return;
    const S = (V.soru || {})[q.id], b = K.bolumler.find((x) => x.id === q.bolum), ilk = !!b && bolumSorulari(K, b)[0] === q.id;
    if (S && S.olasilik) $('.soru-ust', ana)?.insertAdjacentHTML('beforeend', snNokta(S.olasilik, false, 'sn-x sn-rozet') + (snN(S.olasilik) === 3 ? isr('sik', { sinif: 'sn-x' }) : ''));
    if (ilk && (V.bolum || {})[b.id]) $('.soru-kart', ana)?.insertAdjacentHTML('beforebegin', snSeritHTML(K, V, b, true));
    const ak = (V.akis || []).filter((a) => a.yer === `soru:${q.id}` || (ilk && a.yer === `bol:${q.bolum}`));
    const h = ak.map((a) => snAkisHTML(K, a)).join('') + (S ? snNotHTML(K, S) : '');
    const hedef = $('#yol', ana) || $('.coz-h', ana);
    if (h && hedef) hedef.insertAdjacentHTML('beforebegin', h);
  }
  function snBolSusle(K, V, bid) {
    const b = K.bolumler.find((x) => x.id === bid), h1 = $('.kitap-yer h1', ana); if (!b || !h1) return;
    h1.insertAdjacentHTML('afterend', snSeritHTML(K, V, b, false) + (V.akis || []).filter((a) => a.yer === `bol:${bid}`).map((a) => snAkisHTML(K, a)).join(''));
    $$('.ilgili a.soru-bag', ana).forEach((a) => { const m = /\/(S\d+)$/.exec(a.getAttribute('href') || ''), S = m && (V.soru || {})[m[1]]; if (S && S.olasilik) a.insertAdjacentHTML('beforeend', snNokta(S.olasilik, true, 'sn-x')); });
  }
  // kavram «Sınav» sekmesi
  function sinavKavramHTML(K, k) {
    const X = snKv(K, k.id); if (!X) return '<p class="yok">Bu kavramın sınav notu hazırlanıyor.</p>';
    let h = `<p class="sn-bas">${snNokta(X.olasilik)}${snN(X.olasilik) === 3 ? isr('sik') : ''}${X.neden ? `<span class="sn-neden">${kac(X.neden)}</span>` : ''}</p>${(SV(K).akis || []).filter((a) => a.yer === `kavram:${k.id}`).map((a) => snAkisHTML(K, a, true)).join('')}`;
    if ((X.anlat || []).length) h += `<h3>Anlatım</h3>${snUl(X.anlat)}`;
    for (const kr of X.karsilastir || []) h += karsilastirHTML(kr);
    const hz = (X.kars || []).map((id) => (((K.cozum || {}).kars) || []).find((x) => x.id === id)).filter(Boolean);
    if (hz.length) h += `<h3>Hazır karşılaştırmalar</h3><div class="ilgili">${hz.map((x) => ckBag(`_kars/=${x.id}`, kac(x.baslik), 'soru-bag')).join('')}</div>`;
    if ((X.gercek || []).length) h += `<section class="sn-gercek"><h3>Gerçek hayat köşesi</h3>${X.gercek.map((g) => `<div class="sn-g">${g.baslik ? `<b>${kac(g.baslik)}</b>` : ''}<p>${kac(g.metin || '')}</p></div>`).join('')}</section>`;
    if ((X.sorulus || []).length) h += `<h3>Sınavda nasıl sorulur?</h3>${snUl(X.sorulus)}`;
    if ((X.tuzak || []).length) h += `<h3 class="isr-h">${isr('tuzak')}</h3>${snUl(X.tuzak)}`;
    if ((X.bil || []).length) h += `<div class="sn-bil isr-k"><h3 class="isr-h">${isr('kesin')}<span>Asıl bil</span></h3>${snUl(X.bil)}</div>`;
    if ((X.cift || []).length) h += `<h3>TR ↔ EN <small class="yok">sınav kâğıdına</small></h3>${X.cift.map((c) => ciftHTML(c, 'sinav')).join('')}`;
    return h;
  }
  // çekmece: _sinav
  const snSec = { n: 3 };
  function snOlasHTML(K, V) {
    const n = snSec.n, esit = (o) => !!o && snN(o.olasilik) === n;
    const bl = K.bolumler.filter((b) => esit((V.bolum || {})[b.id])), kv = (K.kavramlar || []).filter((k) => esit((V.kavram || {})[k.id])), sq = soruSirasi(K).filter((q) => esit((V.soru || {})[q.id]));
    const sat = (bag, neden) => `<li>${bag}${neden ? `<span class="sn-sneden">${kac(kisalt(neden, 150))}</span>` : ''}</li>`;
    const grup = (bas, L, f) => (L.length ? `<h4>${bas} <span class="say">${L.length}</span></h4><ul class="sn-sira sn-dz">${L.map(f).join('')}</ul>` : '');
    return grup('Bölümler', bl, (b) => sat(snCip(K, 'bol:' + b.id, true), V.bolum[b.id].neden)) + grup('Kavramlar', kv, (k) => sat(snCip(K, 'kavram:' + k.id, true), V.kavram[k.id].neden)) + grup('Sorular', sq, (q) => sat(snCip(K, 'soru:' + q.id, true), V.soru[q.id].neden)) || '<p class="yok">Bu olasılıkta öğe yok.</p>';
  }
  function sinavCk(K, ne, ayni) {
    const s = SN[K.id] || { d: 'yok' };
    kirintiYaz(K, [['Sınav pusulası', null]]);
    $('#ck-sira').innerHTML = ''; $('#ck-sekme').innerHTML = ustSekme(K, 'sinav');
    if (s.d !== 'acik') {
      $('#ck-baslik').innerHTML = `Sınav pusulası<small>${s.d === 'kilitli' ? 'parolayla açılır · Sınav Atölyesi ile aynı parola' : s.d === 'bekle' ? 'yükleniyor…' : 'bu kitap için hazırlanıyor'}</small>`;
      if (ayni) return;
      ckIc.innerHTML = s.d === 'kilitli' ? `<form class="sn-form" autocomplete="on"><p class="ck-not">Bu kitabın sınav pusulası (olasılıklar, strateji, sınav notları) parolayla açılır. Sınav Atölyesi'nde ya da Defterler'de bu cihazda açtıysan yeniden yazman gerekmez.</p><label for="sn-p">Parola</label><input id="sn-p" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" required><label class="sn-hat"><input type="checkbox" id="sn-hat"> Bu cihazda hatırla (30 gün)</label><button type="submit" class="dugme">Aç</button><p class="sn-hata" role="alert" hidden>Parola yanlış.</p></form>`
        : `<p class="ck-not">${s.d === 'bekle' ? 'Yükleniyor…' : 'Bu kitabın sınav pusulası hazırlanıyor.'}</p>`;
      return;
    }
    const V = s.v, on = oku('dk:sinav') !== '0', S = V.sinav || {}, T = V.strateji || {};
    if (snOzelCk(K, ne, ayni)) return;
    $('#ck-baslik').innerHTML = `Sınav pusulası<small>${kac(S.ad || 'Sınav')} · ${kac(K.kod)}</small>`;
    if (ayni) return;
    let gun; try { gun = new Set(JSON.parse(oku(`dk:sngun:${K.id}`) || '[]')); } catch (e) { gun = new Set(); }
    const grup = (bas, L) => ((L || []).length ? `<h4>${bas}</h4>${snUl(L)}` : '');
    const SG = T.son_gun || [];
    ckIc.innerHTML = `<p class="sn-ust"><button type="button" class="kucuk sn-dug sn-ac" aria-pressed="${on}">${PUSULA_SVG}<span>Okuma akışında göster</span></button><span class="yok">${on ? 'Bölüm şeridi, soru rozeti ve sınav notları açık.' : 'Okuma akışındaki işaretler kapalı.'}</span></p>
      ${(T.ozet || []).length ? `<section class="sn-blok"><h3>Puan nereden gelir?</h3>${snUl(T.ozet)}</section>` : ''}${kesinSay(K) ? `<section class="sn-blok"><h3 class="isr-h">${isr('kesin')}<span>Hızlı tekrar</span></h3><p>${ckBag('_kesin', 'Kesin bil listesi: bölüm bölüm kesin adımlar ve asıl bil maddeleri →', 'soru-bag')}</p></section>` : ''}
      ${['bicim', 'kapsam', 'izin', 'not'].some((a) => (S[a] || []).length) ? `<section class="sn-blok"><h3>${kac(S.ad || 'Sınav')}</h3>${grup('Biçim', S.bicim)}${grup('Kapsam', S.kapsam)}${grup('İzin verilenler', S.izin)}${grup('Not', S.not)}</section>` : ''}
      ${(T.sira || []).length ? `<section class="sn-blok sn-yolu"><h3>Çalışma sırası <span class="say">${T.sira.length} adım</span></h3><ol class="sn-sira">${T.sira.map((x) => `<li>${snCip(K, x.git, true)}${x.neden ? `<span class="sn-sneden">${kac(x.neden)}</span>` : ''}</li>`).join('')}</ol></section>` : ''}
      ${SG.length ? `<section class="sn-blok"><h3>Son gün kontrol listesi <span class="say sn-gun-say">${[...gun].filter((i) => i < SG.length).length} / ${SG.length}</span></h3><ul class="sn-gun">${SG.map((x, i) => `<li><label><input type="checkbox" data-i="${i}"${gun.has(i) ? ' checked' : ''}><span>${kac(x)}</span></label></li>`).join('')}</ul></section>` : ''}
      <section class="sn-blok"><h3>Olasılığa göre</h3><div class="sn-sec" role="group" aria-label="Olasılık süzgeci">${[3, 2, 1].map((n) => `<button type="button" class="kucuk" data-n="${n}" aria-pressed="${snSec.n === n}">${snNokta(n, true)} ${SN_AD[n]}</button>`).join('')}</div><div class="sn-olas" aria-live="polite">${snOlasHTML(K, V)}</div></section>`;
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.sn-ac, .sn-suz, .sn-sec button[data-n]'); if (!t || !simdiK) return;
    if (t.classList.contains('sn-ac')) {
      const anada = !ckIc.contains(t);
      sakla('dk:sinav', SV(simdiK) ? '0' : '1'); sinavSusle(simdiK); if (ckDurum) ckYenile();
      if (anada) $('.sn-yer .sn-ac')?.focus({ preventScroll: true }); else $('.sn-ac', ckIc)?.focus({ preventScroll: true });
      return;
    }
    if (t.classList.contains('sn-suz')) { const d = t.closest('.dizin'); if (!d) return; const on = !d.classList.contains('sn-yalniz'); d.classList.toggle('sn-yalniz', on); t.setAttribute('aria-pressed', String(on)); sakla(`dk:snsuz:${simdiK.id}`, on ? '1' : '0'); return; }
    const s = SN[simdiK.id]; if (!s || s.d !== 'acik') return;
    snSec.n = +t.dataset.n;
    $$('.sn-sec button', ckIc).forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.n === snSec.n)));
    const o = $('.sn-olas', ckIc); if (o) o.innerHTML = snOlasHTML(simdiK, s.v);
  });
  document.addEventListener('change', (e) => {
    if (!e.target.closest || !e.target.closest('.sn-gun') || !simdiK) return;
    const L = $$('.sn-gun input[type=checkbox]', ckIc), on = L.map((x, i) => (x.checked ? i : -1)).filter((i) => i >= 0);
    sakla(`dk:sngun:${simdiK.id}`, JSON.stringify(on));
    const say = $('.sn-gun-say', ckIc); if (say) say.textContent = `${on.length} / ${L.length}`;
  });
  document.addEventListener('submit', async (e) => {
    const f = e.target.closest && e.target.closest('.sn-form'); if (!f) return;
    e.preventDefault();
    const K = ckDurum && ckDurum.K, s = K && SN[K.id]; if (!s || !s.b) return;
    const inp = $('#sn-p', f), hata = $('.sn-hata', f), dg = $('button[type=submit]', f);
    hata.hidden = true; dg.disabled = true; dg.textContent = 'Açılıyor…';
    try {
      const k = await snTuret(inp.value), v = await snCoz(k, s.b);
      snK = k; snSakla(k, $('#sn-hat', f).checked); sakla('dk:sinav', '1');
      SN[K.id] = { d: 'acik', b: s.b, v };
      Object.keys(SN).filter((x) => x !== K.id && SN[x].d === 'kilitli').forEach((x) => sinavYukle({ id: x }));
      snYenile(K.id);
    } catch (err) { hata.hidden = false; dg.disabled = false; dg.textContent = 'Aç'; inp.select(); }
  });

  /* ---------- ETK Ö5 (26 Kas): adım adım oynatıcı · «Şöyle olsaydı?» · ayrım · hazır karşılaştırma · eklenti kancası ----------
     Veri: cozum/<kitap>.json → K.cozum = {soru: {S: {adim, alternatif, ayrim}}, kars: [...]} (tools/ek_birlestir.mjs). Yoksa oynatıcı
     kitabın kendi adımlarını (rehber / adimlar) gösterir; «Şöyle olsaydı?» ve ayrım bölümü çıkmaz. Görünüm: Adım adım | Liste (dk:cozkip;
     tercih yoksa cozum verisi olan soruda Adım adım). Çekmece: _kars (liste) · _kars/=<id> (hazır karşılaştırma).
     Eklenti: hesap aracında "tur": "eklenti" → _hesap/<id> modülü (eklenti/<ad>.js) ve verisini tembel yükler; modül
     window.DK_EKLENTI['<ad>'] = {ac(kap, {veri, kitap, git})} tanımlar (ac {dur()} döndürürse çekmece değişince çağrılır). */
  const CZ = (K) => (K && K.cozum && typeof K.cozum === 'object' ? K.cozum : {});
  const czSoru = (K, sid) => ((CZ(K).soru || {})[sid]) || null;
  const czKars = (K) => (Array.isArray(CZ(K).kars) ? CZ(K).kars : []);
  const oynAdim = {};
  let cozZorla = '';
  function oynAdimlar(K, q) {
    const C = czSoru(K, q.id);
    if (C && (C.adim || []).length) return C.adim.map((a) => ({ ne: kac(a.ne || ''), en: a.en ? kac(a.en) : '', islem: kac(a.islem || ''), sonuc: kac(a.sonuc || ''), neden: kac(a.neden || ''), kontrol: kac(a.kontrol || ''), dikkat: kac(a.dikkat || ''), kesin: a.kesin === true, kn: kac(a.kesin_neden || ''), fx: a.kesin === true ? isrFormul(K, q, a) : '', kv: a.kavram ? [a.kavram] : [] }));
    const R = q.rehber;
    if (R && (R.adimlar || []).length) return R.adimlar.map((a) => ({ bas: kac(a.kisa || ''), ne: a.ne || '', islemH: a.nasil || '', sonuc: a.sonuc || '', neden: a.neden || '', kv: a.kavram ? [a.kavram] : [] }));
    return (q.adimlar || []).map((a) => ({ html: a.html || '', kv: a.kavram || [] }));
  }
  const czZengin = (K, q) => !!(czSoru(K, q.id) && (czSoru(K, q.id).adim || []).length);
  const cozKipHTML = (K, q) => (oynAdimlar(K, q).length ? `<div class="coz-kip" role="group" aria-label="Çözüm görünümü"><button type="button" data-kip="oyn" aria-pressed="false">${IK('<path d="M7 5v14l11-7z"/>')}<span>Adım adım</span></button><button type="button" data-kip="liste" aria-pressed="false">${IK('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>')}<span>Liste</span></button></div>` : '');
  function oynHTML(K, q) {
    const A = oynAdimlar(K, q), n = A.length; if (!n) return '';
    const ing = ingDers(K), ksv = A.some((a) => a.kesin);
    const li = (a, i) => `<li class="oyn-a${a.kesin ? ' isr-k' : ''}" data-i="${i}" hidden>${a.html ? a.html : `${a.kesin ? `<p class="isr-bas">${isr('kesin')}${a.kn ? `<span class="isr-neden">${a.kn}</span>` : ''}</p>` : ''}<p class="oyn-ne">${a.bas ? `<b>${a.bas}</b> · ` : ''}${a.ne}</p>${a.en ? `<p class="oyn-en">${ing ? isr('yaz', a.kesin ? {} : { kucuk: true }) : ''}<span lang="en">${a.en}</span></p>` : ''}${a.fx || ''}${a.islem ? `<div class="oyn-islem">${a.islem}</div>` : a.islemH ? `<div class="oyn-islem oyn-tex">${a.islemH}</div>` : ''}${a.sonuc ? `<p class="oyn-sonuc">${isr('sonuc')}<b>${a.sonuc}</b></p>` : ''}${a.neden ? `<details class="oyn-neden"><summary>Neden?</summary><p>${a.neden}</p></details>` : ''}${a.kontrol ? `<p class="oyn-kontrol">${isr('denetle')}${a.kontrol}</p>` : ''}${a.dikkat ? `<p class="oyn-dikkat">${isr('tuzak')}${a.dikkat}</p>` : ''}`}${bagHTML(K, a.kv, q.id)}</li>`;
    return `<section class="oyn${ksv ? ' ks-var' : ''}" id="oyn" aria-label="Adım adım çözüm"><div class="oyn-ust"><div class="oyn-cubuk" role="group" aria-label="Adıma git">${A.map((a, i) => `<button type="button" class="oyn-p${a.kesin ? ' ks' : ''}" data-i="${i}" aria-label="${i + 1}. adım${a.kesin ? ' · kesin bil' : ''}">${a.kesin ? KS_YILDIZ : ''}</button>`).join('')}</div><span class="oyn-say" aria-live="polite"></span>${ksv ? `<button type="button" class="kucuk ks-dug" aria-pressed="${ksYal()}" title="Kesin adımlar öne çıksın; öbür adımlar tek satıra iner">${isr('kesin', { kucuk: true })}<span>Yalnız kesin bil</span></button>` : ''}</div>
      <ol class="oyn-liste">${A.map(li).join('')}</ol>
      <div class="oyn-dug"><button type="button" class="kucuk oyn-geri">‹ Önceki</button><button type="button" class="dugme oyn-ileri">1. adımı göster</button><button type="button" class="kucuk oyn-hepsi">Hepsi</button><button type="button" class="kucuk oyn-basa">Baştan</button></div></section>`;
  }
  function oynKur(K, q, listeGoster) {
    const kok = $('#oyn', ana), kip = $('.coz-kip', ana); if (!kok || !kip) return;
    const L = $$('.oyn-a', kok), n = L.length, anah = `${K.id}/${q.id}`;
    // ISARET: «Yalnız kesin bil» açıkken bütün adımlar görünür (kesin olmayanlar tek satır), ileri / geri kesin adımlar arasında
    const KS = L.map((li, i) => (li.classList.contains('isr-k') ? i : -1)).filter((i) => i >= 0);
    const ksKip = () => KS.length > 0 && document.documentElement.classList.contains('ks-yal');
    const ksSonraki = (m) => KS.find((i) => i > m - 1), ksOnceki = (m) => [...KS].reverse().find((i) => i < m - 1);
    const goster = (m, otele) => {
      m = Math.max(0, Math.min(n, m)); oynAdim[anah] = m;
      const ks = ksKip();
      L.forEach((li, i) => { const ac = ks || i < m; if (ac && li.hidden && otele) li.classList.add('yeni'); li.hidden = !ac; li.classList.toggle('simdi', i === m - 1); });
      $$('.oyn-p', kok).forEach((b, i) => { b.classList.toggle('dolu', ks ? KS.includes(i) : i < m); b.setAttribute('aria-current', String(i === m - 1)); });
      $('.oyn-say', kok).textContent = ks ? (m && KS.includes(m - 1) ? `Kesin adım ${KS.indexOf(m - 1) + 1} / ${KS.length} · adım ${m} / ${n}` : `${KS.length} kesin adım · ${n} adımın içinde`) : m ? `Adım ${m} / ${n}` : `${n} adım · önce kendin dene`;
      const il = $('.oyn-ileri', kok);
      if (ks) { il.hidden = ksSonraki(m) == null; il.textContent = m ? 'Sonraki kesin adım ›' : 'İlk kesin adım ›'; $('.oyn-geri', kok).hidden = ksOnceki(m) == null; $('.oyn-hepsi', kok).hidden = true; }
      else { il.hidden = m >= n; il.textContent = m ? 'Sonraki adım ›' : '1. adımı göster'; $('.oyn-geri', kok).hidden = m === 0; $('.oyn-hepsi', kok).hidden = m >= n; }
      $('.oyn-basa', kok).hidden = m === 0;
      if (ana.dataset.cozkip === 'oyn') { const s = $('#cozum-son', ana); if (s) s.hidden = !ks && m < n; }
      if (otele && m) { if (!SB.el) sabitTut($('.oyn-ileri', kok)); sbYeniGoster(L[m - 1]); }
      if (window.__hudGoster) window.__hudGoster();
    };
    kok.__yenile = () => goster(oynAdim[anah] || 0, false);
    const kipYaz = (k, kullanici) => {
      ana.dataset.cozkip = k;
      $$('button', kip).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kip === k)));
      // başlıktaki adım sayısı görünen çözümünki: oynatıcıda açıklamalı adımlar, listede kitabın adımları
      const cs = $('.coz-say', ana); if (cs) { const nk = +cs.dataset.kitap || 0; cs.textContent = k === 'oyn' && nk && n !== nk ? `açıklamalı ${n} adım · kitapta ${nk}` : `${k === 'oyn' ? n : nk} adım`; }
      if (k === 'oyn') goster(oynAdim[anah] || 0, false); else listeGoster();
      if (kullanici) sakla('dk:cozkip', k);
    };
    kip.addEventListener('click', (e) => { const b = e.target.closest('button[data-kip]'); if (b) kipYaz(b.dataset.kip, true); });
    kok.addEventListener('click', (e) => {
      const sli = e.target.closest('.oyn-a'); // süzgeç kipinde tek satıra inmiş adım: başlığına dokun → açılır / kapanır
      if (sli && ksKip() && !sli.classList.contains('isr-k') && (!sli.classList.contains('ks-ac') || e.target.closest('.oyn-ne')) && !e.target.closest('button, a, summary, input, select, textarea')) { sli.classList.toggle('ks-ac'); return; }
      const b = e.target.closest('button'); if (!b || !kok.contains(b) || b.closest('.bag')) return;
      const m = oynAdim[anah] || 0;
      if (b.classList.contains('oyn-ileri')) { if (ksKip()) { const i = ksSonraki(m); if (i != null) goster(i + 1, true); } else goster(m + 1, true); }
      else if (b.classList.contains('oyn-geri')) { if (ksKip()) { const i = ksOnceki(m); if (i != null) goster(i + 1, true); } else goster(m - 1, false); }
      else if (b.classList.contains('oyn-hepsi')) goster(n, false);
      else if (b.classList.contains('oyn-basa')) goster(0, false);
      else if (b.classList.contains('oyn-p')) goster(+b.dataset.i + 1, true);
    });
    kok.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      e.preventDefault(); e.stopPropagation(); const m = oynAdim[anah] || 0, sag = e.key === 'ArrowRight';
      if (ksKip()) { const i = sag ? ksSonraki(m) : ksOnceki(m); if (i != null) goster(i + 1, true); } else goster(m + (sag ? 1 : -1), sag);
    });
    const t = oku('dk:cozkip');
    kipYaz(cozZorla || (t === 'oyn' || t === 'liste' ? t : czZengin(K, q) ? 'oyn' : 'liste'), false);
  }
  // «Şöyle olsaydı?» kartları + ayrım + ilgili hazır karşılaştırmalar (çözüm listesinin altında, katlı)
  function syHTML(K, q) {
    const C = czSoru(K, q.id) || {}, A = C.alternatif || [], Y = C.ayrim || [];
    const kr = czKars(K).filter((x) => (x.kavram || []).some((id) => (q.kavram || []).includes(id)));
    if (!A.length && !Y.length && !kr.length) return '';
    return `<section class="sy" aria-label="Şöyle olsaydı ve ayrım">
      ${A.length ? `<details class="sy-blok sy-alt"><summary><span class="sy-bas">Şöyle olsaydı?</span><span class="say">${A.length} kart · önce tahmin et, sonra aç</span></summary><div class="sy-kartlar">${A.map((x, i) => syKart(K, q, x, i)).join('')}</div></details>` : ''}
      ${Y.length ? `<details class="sy-blok sy-ay"><summary><span class="sy-bas">Ayrım</span><span class="say">${Y.length} soru · neden bu, öbürü değil?</span></summary>${Y.map((y) => `<details class="ay"><summary>${kac(y.soru)}</summary><p>${kac(y.cevap)}</p>${y.en ? `<p class="oyn-en" lang="en">${kac(y.en)}</p>` : ''}</details>`).join('')}</details>` : ''}
      ${kr.length ? `<div class="sn-cipler sy-kars"><span class="yok">Karşılaştır:</span> ${kr.map((x) => `<button type="button" class="sn-cip" data-git="${kac(`#${K.id}/${q.id}/k/_kars/=${x.id}`)}">${kac(x.baslik)}</button>`).join('')}</div>` : ''}</section>`;
  }
  const HESAP_SVG = IK('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h1M12 11h1M16 11h0M8 15h1M12 15h1M8 18h1M12 18h4"/>');
  function syKart(K, q, x, i) {
    const ne = String(x.ne || '').replace(/^\s*[ŞşSs]öyle olsaydı\s*[:?…]*\s*/u, '');
    const h = x.hesap && hesapBul(K, x.hesap.id);
    let hs = '';
    if (h && h.tur !== 'eklenti') {
      const hz = (h.hazir || []).findIndex((z) => z.soru === q.id), ovr = Object.entries(x.hesap.deger || {}).filter(([, v]) => isFinite(+v)).map(([g, v]) => `${g}=${+v}`).join(',');
      hs = `<button type="button" class="kucuk sy-hs" data-git="${kac(`#${K.id}/${q.id}/k/_hesap/${h.id}/${hz >= 0 ? hz : '-'}${ovr ? '/' + ovr : ''}`)}">${HESAP_SVG}<span>Hesapla: ${kac(iki(h.ad).tr)}</span></button>`;
    }
    return `<article class="sy-k"><p class="sy-ne"><span class="sy-no">${i + 1}</span>${kac(ne)}</p>${x.en ? `<p class="oyn-en" lang="en">${kac(x.en)}</p>` : ''}<button type="button" class="kucuk sy-ac" aria-expanded="false" data-et="Önce tahmin et · sonucu göster">Önce tahmin et · sonucu göster</button><div class="sy-cevap" hidden><p class="sy-sonuc"><span class="oyn-et">Yeni sonuç</span> <b>${kac(x.sonuc || '')}</b></p>${x.neden ? `<p><span class="oyn-et">Neden</span> ${kac(x.neden)}</p>` : ''}</div>${hs}</article>`;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.sy-ac'); if (!b) return;
    const c = b.nextElementSibling; if (!c) return;
    const ac = c.hidden; c.hidden = !ac; b.setAttribute('aria-expanded', String(ac)); b.textContent = ac ? 'Gizle' : (b.dataset.et || 'Göster');
  });
  // hazır karşılaştırma: tablo (telefonda satır yığını) · ne zaman hangisi · örnek durumlar · kendini dene
  const sutunAd = (s) => (typeof s === 'string' ? s : (s && (s.tr || s.en)) || '');
  // sut: sütun başlığı HTML'i, ad: düz sütun adı (telefonda hücre etiketi), satir: [{ad (HTML), h: [hücre HTML]}]
  const karsTabloHTML = (sut, ad, satir) => `<div class="kz-kap"><table class="kz-t"><thead><tr><th scope="col"><span class="gizli">Özellik</span></th>${sut.map((s, i) => `<th scope="col" class="kz-s es${i % ES_RENK}">${s}</th>`).join('')}</tr></thead><tbody>${satir.map((r) => `<tr><th scope="row">${r.ad}</th>${sut.map((s, i) => `<td data-b="${kac(ad[i])}">${(r.h || [])[i] ?? ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  function karsHazirHTML(K, x) {
    const S = (x.sutun || []).map(sutunAd), SB = (x.sutun || []).map((c) => (c && typeof c === 'object' && tIkinci(c.tr, c.en) ? `${tAdA(c.tr, c.en)}<small class="t-ikinci kz-tr">${kac(c.tr)}</small>` : kac(sutunAd(c)))); // ESZ5 D4
    let h = karsTabloHTML(SB, S, (x.satir || []).map((r) => ({ ad: kac(r.ad), h: S.map((_, i) => `${kac((r.h || [])[i] ?? '')}${(r.en || [])[i] ? `<span class="kz-en" lang="en">${kac(r.en[i])}</span>` : ''}`) })));
    if ((x.sec || []).length) h += `<h3>Ne zaman hangisi?</h3>${snUl(x.sec)}`;
    if ((x.ornek || []).length) h += `<h3>Örnek durumlar <small class="yok">· önce sen seç</small></h3><div class="sy-kartlar">${x.ornek.map((o, i) => `<article class="sy-k"><p class="sy-ne"><span class="sy-no">${i + 1}</span>${kac(o.durum || '')}</p><button type="button" class="kucuk sy-ac" aria-expanded="false" data-et="Hangisini seçerdin? · cevabı göster">Hangisini seçerdin? · cevabı göster</button><div class="sy-cevap" hidden><p class="sy-sonuc"><span class="oyn-et">Seçim</span> <b>${kac(o.secim || '')}</b></p>${o.neden ? `<p><span class="oyn-et">Neden</span> ${kac(o.neden)}</p>` : ''}</div></article>`).join('')}</div>`;
    if ((x.dene || []).length) h += `<div class="kz-dene" data-kz="${kac(x.id)}" data-i="0"><h3>Kendini dene</h3><div class="kz-soru"></div></div>`;
    const kv = kvSira(K, x.kavram);
    if (kv.length) h += `<h3>Kavramlar</h3><div class="ilgili">${kv.map((k) => ckBag(`${k.id}/tanim`, `${kac(k.sembol)} · ${kac(k.ad)}`, 'soru-bag')).join('')}</div>`;
    return h;
  }
  function kzDeneYaz(d) {
    const x = czKars(simdiK).find((y) => y.id === d.dataset.kz); if (!x || !(x.dene || []).length) return;
    const L = x.dene, i = (+d.dataset.i || 0) % L.length, q = L[i];
    $('.kz-soru', d).innerHTML = `<p class="kr-s">${i + 1}/${L.length} · ${kac(q.s)}</p><div class="kr-sec">${(q.secenek || []).map((s, j) => `<button type="button" class="kucuk" data-j="${j}">${kac(s)}</button>`).join('')}</div><p class="kr-sonuc" aria-live="polite"></p><button type="button" class="kucuk kz-sonraki" hidden>${L.length > 1 ? 'Sonraki soru ›' : 'Baştan'}</button>`;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.kz-dene button'); if (!b || !simdiK) return;
    const d = b.closest('.kz-dene'), x = czKars(simdiK).find((y) => y.id === d.dataset.kz); if (!x) return;
    if (b.classList.contains('kz-sonraki')) { d.dataset.i = (+d.dataset.i || 0) + 1; kzDeneYaz(d); return; }
    const q = x.dene[(+d.dataset.i || 0) % x.dene.length], ok = +b.dataset.j === +q.c;
    $$('.kr-sec button', d).forEach((y) => { y.disabled = true; if (+y.dataset.j === +q.c) y.classList.add('dogru'); });
    if (!ok) b.classList.add('yanlis');
    const so = $('.kr-sonuc', d); so.className = `kr-sonuc ${ok ? 'dogru' : 'yanlis'}`; so.textContent = `${ok ? 'Doğru.' : `Yanlış — doğrusu: ${(q.secenek || [])[q.c] || ''}.`} ${q.neden || ''}`;
    $('.kz-sonraki', d).hidden = false;
  });
  function karsCk(K, ne, ayni) {
    if (KS_YENI && String(ne || '').startsWith('+')) { // ETK7-B: «Bunu neyle karşılaştıralım?» · ESZ4 F7: A yuvası bu kavram
      if (!ayni) kyTohum(K, String(ne).slice(1).split('~')[0]);
      if (karsSecCk(K, String(ne).slice(1), ayni)) { kyYerlestir(!ayni, false); return; }
    }
    const L = czKars(K), x = String(ne || '').startsWith('=') ? L.find((y) => y.id === ne.slice(1)) : null;
    $('#ck-sekme').innerHTML = ustSekme(K, x ? '' : 'kars');
    if (x) {
      kirintiYaz(K, [['Karşılaştırmalar', '_kars'], [kac(kisalt(x.baslik, 40)), null]]);
      $('#ck-baslik').innerHTML = `${kac(x.baslik)}<small>${(x.sutun || []).length} seçenek yan yana</small>`;
      const i = L.indexOf(x), o = L[i - 1], s = L[i + 1];
      $('#ck-sira').innerHTML = siraHTML(o && [`_kars/=${o.id}`, kac(kisalt(o.baslik, 30))], `${i + 1} / ${L.length}`, s && [`_kars/=${s.id}`, kac(kisalt(s.baslik, 30))]);
      if (ayni) return;
      ckIc.innerHTML = karsHazirHTML(K, x);
      $$('.kz-dene', ckIc).forEach(kzDeneYaz);
      kyYerlestir(false, true); // ESZ4 F7
      return;
    }
    const ids = String(ne || '').split('~').filter((id) => kavramBul(K, id)).slice(0, SEPET_EN);
    if (ids.length) {
      const A = ids.map((id) => kavramBul(K, id));
      kirintiYaz(K, [['Karşılaştırmalar', '_kars'], [A.map((k) => kac(k.sembol)).join(' ↔ '), null]]);
      $('#ck-baslik').innerHTML = `${A.map((k) => kac(k.ad)).join(' ↔ ')}<small>${A.length} kavram yan yana</small>`;
      $('#ck-sira').innerHTML = '';
      if (ayni) return;
      ckIc.innerHTML = KS_YENI ? ksSonucHTML(K, ids) : karsOzelHTML(K, ids);
      $$('.kz-dene', ckIc).forEach(kzDeneYaz); texDoldur(ckIc, K);
      kyYerlestir(false, true); // ESZ4 F7
      return;
    }
    const sp = sepetOku(K.id).filter((id) => kavramBul(K, id));
    kirintiYaz(K, [['Karşılaştırmalar', null]]);
    $('#ck-baslik').innerHTML = `Karşılaştırmalar<small>${L.length ? `${L.length} hazır karşılaştırma · ` : ''}kavram seç, yan yana gör</small>`;
    $('#ck-sira').innerHTML = '';
    if (ayni) return;
    ckIc.innerHTML = KS_YENI ? `<p class="ck-not">Bir kavramın yanındaki «＋» düğmesine ya da kavram çekmecesinde «⋯ → Karşılaştır…» seçeneğine dokun: «Bunu neyle karşılaştıralım?» kartı açılır, 1–3 kavram seçip yan yana görürsün.</p>${L.length ? `<h3>Hazır karşılaştırmalar</h3><ul class="kv-liste">${L.map((y) => `<li>${ckBag(`_kars/=${y.id}`, `<span class="ad">${kac(y.baslik)}</span><span class="say">${(y.sutun || []).map((x) => kac(sutunAd(x))).join(' · ')}</span>`, 'kv-sat')}</li>`).join('')}</ul>` : ''}<h3>Kavramlar</h3><ul class="kv-liste">${(K.kavramlar || []).map((k) => kavramSatir(K, k)).join('')}</ul>` : `<p class="ck-not">Kavramları yan yana görmek için atlasta ya da kavram çekmecesinde «＋» düğmesine dokun (2–4 kavram); seçtiklerin aşağıdaki sepette toplanır.</p>${sp.length >= 2 ? `<p>${ckBag(`_kars/${sp.join('~')}`, `Seçtiklerini yan yana gör (${sp.length})`, 'dugme')}</p>` : ''}${L.length ? `<h3>Hazır karşılaştırmalar</h3><ul class="kv-liste">${L.map((y) => `<li>${ckBag(`_kars/=${y.id}`, `<span class="ad">${kac(y.baslik)}</span><span class="say">${(y.sutun || []).map((x) => kac(sutunAd(x))).join(' · ')}</span>`, 'kv-sat')}</li>`).join('')}</ul>` : ''}<h3>Kavramlar</h3><ul class="kv-liste">${(K.kavramlar || []).map((k) => kavramSatir(K, k)).join('')}</ul>`;
    kyYerlestir(true, false); // ESZ4 F7: iki yuva + yazarak öneri en üstte
  }
  // eklenti kancası (302E SYNOP çözücü gibi; modülü içerik ajanı yazar)
  const EKL = {}, EKV = {};
  function eklentiYukle(h) {
    const m = String(h.modul || ''), ad = (/^eklenti\/([\w-]+)\.js$/.exec(m) || [])[1];
    if (!ad) return Promise.reject(new Error('modül yolu geçersiz'));
    const mp = EKL[m] || (EKL[m] = new Promise((ok, red) => {
      if (window.DK_EKLENTI && window.DK_EKLENTI[ad]) { ok(); return; }
      const s = document.createElement('script'); s.src = m; s.onload = () => ok(); s.onerror = () => { delete EKL[m]; red(new Error('modül yüklenemedi')); }; document.head.append(s);
    }));
    const v = String(h.veri || '');
    const vp = !v ? Promise.resolve(null) : EKV[v] || (EKV[v] = fetch(v, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error('veri yüklenemedi'); return r.json(); }).catch((e) => { delete EKV[v]; throw e; }));
    return Promise.all([mp, vp]).then(([, veri]) => ({ ad, veri }));
  }
  function ekGit(K, hedef) {
    const t = String(hedef || '');
    if (t.startsWith('#')) { location.hash = t; return; }
    const i = t.indexOf(':'), tur = t.slice(0, i), id = t.slice(i + 1), on = ckDurum ? ckDurum.onEk : K.id;
    if (tur === 'soru') anaGit(`#${K.id}/${id}`, true);
    else if (tur === 'bol') anaGit(`#${K.id}/bol/${id}`, true);
    else if (tur === 'kavram') location.hash = `#${on}/k/${id}/tanim`;
    else if (tur === 'sozluk') location.hash = `#${on}/k/_sozluk/${id}`;
    else if (tur === 'hesap') location.hash = `#${on}/k/_hesap/${id}`;
  }
  function eklentiHTML(K, h, baslik) {
    const ad = iki(h.ad), kv = kvSira(K, h.kavram), sq = (h.soru || []).filter((s) => K.sorular[s]);
    return `<section class="hs ek" data-hs="${kac(h.id)}" aria-label="Etkileşimli araç: ${kac(ad.tr)}">${baslik ? `<h3 class="hs-bas">${kac(ad.tr)}${ad.en ? ` <small lang="en">${kac(ad.en)}</small>` : ''}</h3>` : ''}${h.aciklama ? ciftHTML(iki(h.aciklama)) : ''}<div class="ek-kap" aria-live="polite"><p class="yok">Yükleniyor…</p></div>${kv.length || sq.length ? `<div class="ilgili">${kv.map((k) => ckBag(`${k.id}/tanim`, `${kac(k.sembol)} · ${kac(k.ad)}`, 'soru-bag')).join('')}${sq.map((s) => soruCip(K, s)).join('')}</div>` : ''}</section>`;
  }
  function eklentiKur(kok, K, h) {
    const kap = $$('.hs.ek', kok).find((x) => x.dataset.hs === h.id)?.querySelector('.ek-kap'); if (!kap) return;
    eklentiYukle(h).then(({ ad, veri }) => {
      if (!kap.isConnected) return;
      const E = window.DK_EKLENTI && window.DK_EKLENTI[ad];
      if (!E || typeof E.ac !== 'function') throw new Error('eklenti tanımı yok');
      kap.innerHTML = '';
      const r = E.ac(kap, { veri, kitap: K.id, git: (hedef) => ekGit(K, hedef) });
      if (r && typeof r.dur === 'function') animTutucu = r;
    }).catch((e) => { if (kap.isConnected) kap.innerHTML = `<p class="yok">Bu araç şu an açılamadı (${kac(e.message)}).</p>`; });
  }

  /* ---------- ETK Ö2 (26 Kas): katla / aç ----------
     #<kitap>/akis[/<S>] «Kitap akışı · yalnız başlıklar»: bölümler katlanır; her soru katlı kart (başlık + tek satır öz + rozetler),
     açınca soru metni yerinde (tembel). Araç çubuğu: Tümünü aç · Tümünü kapat · Yalnız başlıklar (+ kilit açıksa Yalnız yüksek olasılık).
     Soru sayfasında Yol haritası, TR ↔ EN, şekil, Sınav notu, Şöyle olsaydı, Ayrım, kod, PDF metni katlanır; durum kitap başına saklanır.
     Durum: dk:kat:<kitap> = {bk: kapalı bölümler, s: açık kartlar} · dk:katb:<kitap> = {yol|dil|sekil|sinav|sy|ay|kod|pdf: 0|1}.
     Klavye: j / k sonraki / önceki soru (akışta kart odağı), o odaktaki ya da ekrandaki ilk bloğu aç / kapat. */
  const katOku = (kid) => { try { const x = JSON.parse(oku(`dk:kat:${kid}`) || 'null') || {}; return { bk: new Set(x.bk || []), s: new Set(x.s || []) }; } catch (e) { return { bk: new Set(), s: new Set() }; } };
  const katYaz = (kid, st) => sakla(`dk:kat:${kid}`, JSON.stringify({ bk: [...st.bk], s: [...st.s] }));
  const katbOku = (kid) => { try { return JSON.parse(oku(`dk:katb:${kid}`) || '{}') || {}; } catch (e) { return {}; } };
  const katbYaz = (kid, tip, v) => { const x = katbOku(kid); x[tip] = v; sakla(`dk:katb:${kid}`, JSON.stringify(x)); };
  const duzMetin = (h) => String(h || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<figure[\s\S]*?<\/figure>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([,.;:)\]])/g, '$1').replace(/([(\[]) /g, '$1').trim(); // etiket yerine konan boşluk noktalamadan önce kalmasın («çizgisi , alt» → «çizgisi, alt»)
  window.__dkMetin = { duz: duzMetin }; // sınama kancası (etk_test: düz metin noktalaması)
  const ozSat = (q) => kisalt(duzMetin(q.oz) || duzMetin(q.rehber && q.rehber.istiyor) || duzMetin(q.soru), 150);
  const asilSatir = (K, V, q) => { const B = (V.bolum || {})[q.bolum] || {}; return ((B.asil || [])[0]) || ((V.soru || {})[q.id] || {}).neden || ozSat(q); };
  // ETK-UI-2: sınav kipinde kitap akışının başında kavramların olasılık listesi (yüksek açık, orta katlı);
  // çipe dokununca kavram çekmecede açılır (sınav notu varsa Sınav sekmesi)
  function snKvListeHTML(K, V) {
    const L = (n) => (K.kavramlar || []).filter((k) => snN(((V.kavram || {})[k.id] || {}).olasilik) === n);
    const y = L(3), o = L(2); if (!y.length && !o.length) return '';
    const cipler = (A) => `<div class="sn-cipler">${A.map((k) => snCip(K, 'kavram:' + k.id)).join('')}</div>`;
    return `<section class="sn-kvl" data-sn aria-label="Kavramlar: sınav olasılığı"><h2 class="sn-kvl-bas">Kavramlar <span class="say">olasılığa göre · dokun: yan çekmecede açılır</span></h2>
      ${y.length ? `<div class="sn-kvl-g" data-n="3"><p class="sn-kvl-et">${snNokta(3)} <span class="say">${y.length} kavram</span></p>${cipler(y)}</div>` : ''}
      ${o.length ? `<details class="sn-kvl-g sn-kvl-orta" data-n="2"><summary>${snNokta(2)} <span class="say">${o.length} kavram</span></summary>${cipler(o)}</details>` : ''}</section>`;
  }
  function akisGoster(K, hedef, icten) {
    document.title = `Kitap akışı · ${K.kod}`;
    ana.dataset.sayfa = 'akis:'; delete ana.dataset.cozkip;
    const st = katOku(K.id), V = SV(K), kip = snKip(K), yal = !!V && oku(`dk:snsuz:${K.id}`) === '1';
    const bolN = (b) => (V && (V.bolum || {})[b.id] ? snN(V.bolum[b.id].olasilik) : 0), sN = (q) => (V && (V.soru || {})[q.id] ? snN(V.soru[q.id].olasilik) : 0);
    const kart = (q) => {
      const n = sN(q), acik = kip ? n === 3 : st.s.has(q.id) || q.id === hedef;
      if (kip && n === 1) return `<p class="ak-asil" data-n="1"><a href="#${K.id}/${q.id}"><b>${q.id}</b> ${kac(q.baslik)}</a> <span class="yok">· az çıkar — asıl bil:</span> ${kac(asilSatir(K, V, q))}</p>`;
      const ad = q.rehber ? q.rehber.adimlar.length : (q.adimlar || []).length;
      return `<details class="ak-s" id="ak-${q.id}" data-s="${q.id}" data-n="${n}"${acik ? ' open' : ''}><summary><span class="ak-no">${q.id}</span><span class="ak-ad">${kac(q.baslik)}</span><span class="ak-rz">${n ? snNokta(n, true) : ''}<span class="ak-say">${ad} adım · s. ${q.pdf_soru ?? '—'}</span></span><span class="ak-oz">${kac(ozSat(q))}</span></summary><div class="ak-ic"></div></details>`;
    };
    const bolumler = K.bolumler.filter((b) => bolumSorulari(K, b).length);
    ana.innerHTML = `<div class="kitap-yer"><div>${takipHTML(K, null)}
      <h1>Kitap akışı <small class="yok">· yalnız başlıklar</small></h1>
      ${kesinSay(K) ? isrLejantHTML(K, 'akis') : ''}<p class="ak-not yok">Bir soruya dokun: metni burada açılır. <kbd>j</kbd> <kbd>k</kbd> sonraki / önceki soru, <kbd>o</kbd> aç / kapat.</p>
      <div class="ak-arac" role="group" aria-label="Katla / aç"><button type="button" class="kucuk" data-ak="ac">Tümünü aç</button><button type="button" class="kucuk" data-ak="kapat">Tümünü kapat</button><button type="button" class="kucuk" data-ak="baslik">Yalnız başlıklar</button>${V ? `<button type="button" class="kucuk sn-yalak" data-ak="yal" aria-pressed="${yal}">${snNokta(3, true)} Yalnız yüksek olasılık${snKil()}</button>` : ''}</div>${V ? snRozet(' sn-pr-sayfa') : ''}
      ${kip && V ? snKvListeHTML(K, V) : ''}
      <div class="ak-liste${yal ? ' sn-yalniz' : ''}">${bolumler.map((b) => {
        const L = bolumSorulari(K, b).map((s) => K.sorular[s]), n = bolN(b);
        const acik = kip ? n !== 1 : !st.bk.has(b.id) || L.some((q) => q.id === hedef);
        return `<section class="ak-b" data-b="${kac(b.id)}" data-n="${n}"><details class="ak-bd"${acik ? ' open' : ''}><summary><span class="ak-bad">${kac(bolumAd(K, b))}</span><span class="say">${L.length} soru</span>${n ? snNokta(n) : ''}</summary>${V && kip && (V.bolum || {})[b.id] ? snSeritHTML(K, V, b, true).replace('class="sn-x sn-serit"', 'class="sn-serit"') : ''}${L.map(kart).join('')}<p class="ak-bag"><a href="#${K.id}/bol/${kac(b.id)}">Bölümün konu sayfası →</a></p></details></section>`;
      }).join('')}</div></div></div>`;
    $$('.ak-s[open]', ana).forEach((d) => akisKartAc(K, d));
    takipBagla(K);
    sinavSusle(K, false);
    if (hedef) { const d = $(`#ak-${CSS.escape(hedef)}`, ana); if (d) setTimeout(() => { d.scrollIntoView({ block: 'start', behavior: icten ? 'auto' : 'smooth' }); $('summary', d).focus({ preventScroll: true }); }, 60); }
  }
  function akisKartAc(K, d) {
    const ic = $('.ak-ic', d); if (!ic || ic.childElementCount) return;
    const q = K.sorular[d.dataset.s]; if (!q) return;
    const S = SV(K) && (SV(K).soru || {})[q.id];
    ic.innerHTML = `<div class="soru-govde">${q.soru || ''}</div>${S ? `<p class="ak-sn">${snNokta(S.olasilik)} ${kac(S.neden || '')}${S.ipucu ? ` · <b>İlk adım:</b> ${kac(S.ipucu)}` : ''}</p>` : ''}<p class="ak-dug"><a class="dugme" href="#${K.id}/${q.id}">Soruyu aç</a>${oynAdimlar(K, q).length ? `<a class="dugme ikincil" href="#${K.id}/${q.id}/o0">Adım adım çöz</a>` : ''}</p>`;
    texDoldur(ic, K); glifDuzelt(ic); snIsaretle(ic);
    $$('table', ic).forEach((t) => { if (!t.parentElement.classList.contains('tablo-kap')) { const k = document.createElement('div'); k.className = 'tablo-kap'; t.before(k); k.append(t); } });
  }
  document.addEventListener('toggle', (e) => {
    const d = e.target; if (!d.matches || !simdiK) return;
    const kid = simdiK.id;
    if (d.matches('.ak-s')) { if (d.open) akisKartAc(simdiK, d); if (!snKip(simdiK)) { const st = katOku(kid); if (d.open) st.s.add(d.dataset.s); else st.s.delete(d.dataset.s); katYaz(kid, st); } }
    else if (d.matches('.ak-bd')) { if (!snKip(simdiK)) { const st = katOku(kid), id = d.closest('.ak-b').dataset.b; if (d.open) st.bk.delete(id); else st.bk.add(id); katYaz(kid, st); } }
    else if (d.dataset && d.dataset.katb && !d.dataset.katSessiz) katbYaz(kid, d.dataset.katb, d.open ? 1 : 0);
  }, true);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.ak-arac button[data-ak]'); if (!b || !simdiK) return;
    const k = b.dataset.ak, L = $('.ak-liste', ana); if (!L) return;
    if (k === 'yal') { const on = !L.classList.contains('sn-yalniz'); L.classList.toggle('sn-yalniz', on); b.setAttribute('aria-pressed', String(on)); sakla(`dk:snsuz:${simdiK.id}`, on ? '1' : '0'); return; }
    $$('.ak-bd', L).forEach((x) => { x.open = k !== 'kapat'; });
    $$('.ak-s', L).forEach((x) => { x.open = k === 'ac'; });
  });
  // soru sayfası blokları: başlığa (ya da «Katla» düğmesine) dokun → katlanır; details blokları açık / kapalı durumu hatırlanır
  function katKapa(s, kapali) {
    s.classList.toggle('kapali', kapali);
    const b = $('.kat-dug', s); if (b) { b.setAttribute('aria-expanded', String(!kapali)); b.lastChild.textContent = kapali ? 'Aç' : 'Katla'; }
  }
  function katBlokKur(K) {
    const st = katbOku(K.id);
    [['yol', $('#yol', ana)], ['dil', $('#dil-cift', ana)]].forEach(([tip, s]) => {
      const h = s && $('h2', s); if (!h || $('.kat-dug', h)) return;
      s.dataset.katb = tip; h.classList.add('kat-bas');
      h.insertAdjacentHTML('beforeend', `<button type="button" class="kat-dug" aria-expanded="true"><span class="gizli">${kac(h.textContent.trim())}: </span>Katla</button>`);
      if (st[tip] === 0) katKapa(s, true);
    });
    $$('figure.pdf-sekil', ana).forEach((f) => {
      const c = $('figcaption', f) || f.appendChild(document.createElement('figcaption'));
      f.dataset.katb = 'sekil';
      c.insertAdjacentHTML('beforeend', ' <button type="button" class="kat-dug kat-sekil" aria-expanded="true">Şekli gizle</button>');
      if (st.sekil === 0) sekilKapa(f, true);
    });
    const ac = (sec, tip, vars) => $$(sec, ana).forEach((d) => { d.dataset.katSessiz = '1'; d.dataset.katb = tip; const v = st[tip]; d.open = v === undefined ? vars : v === 1; delete d.dataset.katSessiz; });
    ac('details.kod-kutu', 'kod', false); ac('details.pdf-metin', 'pdf', false); ac('details.sy-alt', 'sy', false); ac('details.sy-ay', 'ay', false);
  }
  function sekilKapa(f, kapali) { f.classList.toggle('kapali', kapali); const b = $('.kat-sekil', f); if (b) { b.setAttribute('aria-expanded', String(!kapali)); b.textContent = kapali ? 'Şekli göster' : 'Şekli gizle'; } }
  document.addEventListener('click', (e) => {
    if (!simdiK) return;
    const fb = e.target.closest('.kat-sekil');
    if (fb) { const f = fb.closest('figure'), k = !f.classList.contains('kapali'); $$('figure.pdf-sekil', ana).forEach((x) => sekilKapa(x, k)); katbYaz(simdiK.id, 'sekil', k ? 0 : 1); return; }
    const h = e.target.closest('[data-katb] > h2.kat-bas'); if (!h || e.target.closest('a')) return;
    const s = h.parentElement, k = !s.classList.contains('kapali');
    katKapa(s, k); katbYaz(simdiK.id, s.dataset.katb, k ? 0 : 1);
  });
  // «o»: odaktaki blok; yoksa ekranın üst yarısındaki ilk katlanır blok
  function katHedef() {
    const a = document.activeElement, d = a && a.closest && a.closest('details, [data-katb]');
    if (d && ana.contains(d)) return d;
    return $$('details.sn-serit, details.sn-not, [data-katb], .sy-blok', ana).find((x) => { const r = x.getBoundingClientRect(); return r.height && r.bottom > yapisAlt() && r.top < innerHeight * 0.6; }) || null;
  }
  function katCevir(d) {
    if (d.tagName === 'DETAILS') { d.open = !d.open; return; }
    if (d.matches('figure')) { $('.kat-sekil', d)?.click(); return; }
    const h = $('h2.kat-bas', d); if (h) h.click();
  }
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    const k = e.key; if (k !== 'j' && k !== 'k' && k !== 'o') return;
    if (ckDurum && (!ckAnaGorunur() || ck.contains(document.activeElement))) return;
    const tur = String(ana.dataset.sayfa || '').split(':')[0];
    if (tur === 'akis') {
      if (k === 'o') { const d = document.activeElement && document.activeElement.closest && document.activeElement.closest('details'); if (d) { e.preventDefault(); d.open = !d.open; } return; }
      const S = $$('.ak-s > summary, .ak-asil > a', ana).filter((x) => x.getClientRects().length);
      const i = S.indexOf(document.activeElement), j = i < 0 ? (k === 'j' ? 0 : S.length - 1) : i + (k === 'j' ? 1 : -1);
      if (S[j]) { e.preventDefault(); S[j].focus({ preventScroll: true }); S[j].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    } else if (tur === 'soru') {
      if (k === 'o') { const d = katHedef(); if (d) { e.preventDefault(); katCevir(d); } return; }
      const a = takipBag(k === 'j' ? 1 : -1); if (a) { e.preventDefault(); anaGit(a.getAttribute('href')); }
    }
  });
  // site genelinde emoji gibi çizilen glifler → satır içi SVG simge (kitap PDF'i değişmez)
  const GLIF = { '✍': '<path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>', '📈': '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>', '⚠': '<path d="M12 3 2 20h20Z"/><path d="M12 10v4M12 17h.01"/>', '💎': '<path d="M6 3h12l3 6-9 12L3 9Z"/><path d="M3 9h18"/>', '📌': '<path d="M9 3h6l-1 6 3 3H7l3-3Z"/><path d="M12 12v9"/>', '🎯': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>', '✔': '<path d="m5 12 5 5 9-10"/>', '📖': '<path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2Z"/><path d="M22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8Z"/>', '📋': '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/>', '🧩': '<path d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4z"/>', '🔵': '<circle cx="12" cy="12" r="6"/>', '☔': '<path d="M3 12a9 9 0 0 1 18 0Z"/><path d="M12 12v7a2 2 0 0 0 4 0"/>' };
  const GLIF_RX = /(🇬🇧|[✍📈⚠💎📌🎯✔📖📋🧩🔵☔])️?\s?/gu;

  /* ---------- ISARET (27 Kas): sınava odaklı görsel mini işaretler ----------
     Tek görsel dil: satır içi SVG simge + kısa etiket (emoji yok), .isr .isr-<tür>; blok vurgusu .isr-k (kalın sol şerit + hafif zemin).
     kesin «Kesin bil» (yıldız): cozum adımında "kesin": true, sınav «Asıl bil», kavramın ana formülü, kitabın «Sınavda yaz» satırı
     sik «Sık çıkar» (hedef): yalnız sınav pusulası açıkken, olasılık 3 (soru · bölüm · kavram)
     tuzak «Tuzak» (üçgen): adim.dikkat, sınav tuzak, rehber tuzak, kitabın «Sık hata» satırı
     ezber «Ezberle» (Σ): kesin adımın formülü (kesin_neden «ana formül: <ad>» → rehber formülü), olasılığı yüksek kavramın formülü
     yaz «Sınavda yaz» (kalem): kitap öz, İngilizce derslerde adımın en cümlesi, rehberin «Sınav kâğıdına yaz» kutusu
     denetle «Denetle» (onay): adim.kontrol · kisa «Kısa yol» (şimşek): ipucu, kalıp ipucu, sınavda ilk adım · sonuc «Ara sonuç» (nötr)
     Süzgeç «Yalnız kesin bil» (dk:kesin → html.ks-yal): oynatıcıda bütün adımlar açılır, kesin olmayanlar tek satıra iner (dokun: açılır),
     ileri / geri kesin adımlar arasında atlar. Çekmece _kesin: bölüm bölüm kesin adımlar (+ pusula açıksa kavramların «Asıl bil» maddeleri). */
  const ISR = {
    kesin: ['Kesin bil', '<path d="M12 3.2l2.7 5.5 6 .9-4.4 4.2 1.1 6L12 17l-5.4 2.8 1.1-6-4.4-4.2 6-.9z"/>'],
    sik: ['Sık çıkar', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>'],
    tuzak: ['Tuzak', '<path d="M12 3.5 2.5 20h19Z"/><path d="M12 10v4.5M12 17.2h.01"/>'],
    ezber: ['Ezberle', '<path d="M17.5 5h-11l6 7-6 7h11"/>'],
    yaz: ['Sınavda yaz', '<path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'],
    denetle: ['Denetle', '<path d="m5 12.5 4.5 4.5L19 7"/>'],
    kisa: ['Kısa yol', '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>'],
    sonuc: ['Ara sonuç', '<path d="M5 9.5h14M5 14.5h14"/>'],
  };
  const ISR_SIRA = ['kesin', 'sik', 'tuzak', 'ezber', 'yaz', 'denetle', 'kisa'];
  const ISR_ACIK = { kesin: 'puanın geldiği yer: kesin adım, asıl bilgi, ana formül', sik: 'sınavda çıkma olasılığı yüksek (sınav pusulası açıkken)', tuzak: 'sık yapılan hata', ezber: 'ezberlenecek formül', yaz: 'sınav kâğıdına yazılacak cümle', denetle: 'sonucu denetleme yolu', kisa: 'ipucu, kısa yol, ilk adım' };
  const KS_YILDIZ = `<svg class="ks-y" viewBox="0 0 24 24" aria-hidden="true">${ISR.kesin[1]}</svg>`;
  // o.kucuk: yalnız simge (role=img + aria-label) · o.ad: etiket metni · o.neden: başlık (title) · o.sinif: ek sınıf
  function isr(t, o = {}) {
    const [ad, d] = ISR[t], et = o.ad || ad, svg = `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, s = `isr isr-${t}${o.kucuk ? ' isr-kucuk' : ''}${o.sinif ? ' ' + o.sinif : ''}`;
    return o.kucuk ? `<span class="${s}" role="img" aria-label="${kac(et)}" title="${kac(o.neden || et)}">${svg}</span>` : `<span class="${s}"${o.neden ? ` title="${kac(o.neden)}"` : ''}>${svg}<span class="isr-ad">${kac(et)}</span></span>`;
  }
  const ingDers = (K) => /e$/i.test((K && K.id) || '');
  const ksYal = () => oku('dk:kesin') === '1';
  document.documentElement.classList.toggle('ks-yal', ksYal());
  const KS_SAY = new Map();
  function kesinSay(K) {
    if (!K) return null;
    if (KS_SAY.has(K.id)) return KS_SAY.get(K.id);
    let adim = 0, soru = 0;
    for (const s of Object.values(CZ(K).soru || {})) { const n = (s.adim || []).filter((a) => a && a.kesin === true).length; if (n) { adim += n; soru++; } }
    const r = adim ? { adim, soru } : null; KS_SAY.set(K.id, r); return r;
  }
  // kesin adımın «Ezberle» formülü: kesin_neden «ana formül: <ad>» → sorunun rehber formülü; yoksa sorunun kavramının ana formülü
  function isrFormul(K, q, a) {
    const m = /^(?:ana )?formül: (.+)$/.exec(a.kesin_neden || ''); if (!m || !q) return '';
    const ad = m[1].trim(), es = (x) => !!x && (x === ad || x.startsWith(ad));
    const f = ((q.rehber || {}).formul || []).find((x) => es(x.ad));
    if (f && f.tex) return `<div class="isr-ezf">${isr('ezber')}<div class="isr-f">${f.tex}</div></div>`;
    const k = (q.kavram || []).map((id) => kavramBul(K, id)).find((x) => x && es(x.ad) && ((x.parcalar || {}).formul || {}).tex != null);
    return k ? `<div class="isr-ezf" data-ab-kavram="${kac(k.id)}">${isr('ezber')}<div class="isr-f"><div class="tex-blok" data-tex="${k.parcalar.formul.tex}"></div></div></div>` : '';
  }
  // kitap öz kutusu → «Sınavda yaz» (öz «Sınavda yaz →» ile başlıyorsa kitabın kendi sınav satırıdır: Kesin bil de)
  function ozHTML(oz) {
    let h = String(oz || '').replace(/^<p>|<\/p>$/g, '');
    const m = /^\s*Sınavda yaz\s*(?:→|:)\s*/i.exec(h); if (m) h = h.slice(m[0].length);
    return `<div class="oz${m ? ' isr-blok isr-k' : ' isr-y'}">${m ? isr('kesin') : ''}${isr('yaz')}${h}</div>`;
  }
  // kitabın kendi metnindeki «Sınavda yaz:» satırı → Kesin bil + Sınavda yaz bloğu; «Sık hata:» → Tuzak (kitap PDF'i değişmez)
  function isrSusle(kok) {
    if (!kok) return;
    for (const s of $$('strong, b', kok)) {
      if (!s.isConnected || s.closest('.isr, .isr-blok, svg, button, summary, a, .sn-x, .ks-soru')) continue;
      const t = s.textContent.trim().replace(/:$/, '').toLocaleLowerCase('tr'), yaz = t === 'sınavda yaz', tz = t === 'sık hata';
      if (!yaz && !tz) continue;
      const p = s.parentElement; if (!p || (p.tagName !== 'P' && p.tagName !== 'LI')) continue;
      // etiket satırın başında mı (önünde yalnız boşluk ya da uyarı simgesi)
      let x = s.previousSibling, bas = true;
      while (x) { if (x.nodeType === 3 ? x.nodeValue.trim() : !(x.matches && x.matches('svg.glif'))) { bas = false; break; } x = x.previousSibling; }
      if (!bas) continue;
      while (s.previousSibling) s.previousSibling.remove();
      if (tz) { s.insertAdjacentHTML('beforebegin', isr('tuzak')); s.remove(); p.classList.add('isr-tz'); continue; }
      s.insertAdjacentHTML('beforebegin', isr('kesin') + isr('yaz')); s.remove();
      if (p.tagName === 'LI') { p.classList.add('isr-blok', 'isr-k', 'isr-yz'); continue; }
      // yalnız etiketten oluşan satırın altındaki liste / alıntı / paragraf aynı bloğa alınır
      const bos = !$$('.isr', p).reduce((m, c) => m.replace(c.textContent, ''), p.textContent).trim(), sonra = p.nextElementSibling;
      const d = document.createElement('div'); d.className = 'isr-blok isr-k isr-yz';
      p.before(d); d.append(p);
      if (bos && sonra && (/^(UL|OL|BLOCKQUOTE)$/.test(sonra.tagName) || (sonra.tagName === 'P' && !sonra.querySelector('strong, b')))) d.append(sonra);
      // düz paragrafta kalmış markdown listesi («\n- madde») maddelere ayrılır
      if (/\n-\s/.test(p.innerHTML)) { const parca = p.innerHTML.split(/\n-\s+/); p.innerHTML = parca[0]; p.insertAdjacentHTML('afterend', `<ul>${parca.slice(1).map((m) => `<li>${m.trim()}</li>`).join('')}</ul>`); }
    }
    abctxIsle(kok); trTara(kok); // ESZ KABUK: ortak menü blok adları + terim kartı taraması
  }
  // «İşaretler» açıklaması (açılır; durum dk:isrlej) + «Yalnız kesin bil» süzgeci + _kesin listesi
  function isrLejantHTML(K, yer) {
    const nk = kesinSay(K), acik = oku('dk:isrlej') === '1';
    return `<details class="isr-lejant" data-yer="${yer}"${acik ? ' open' : ''}><summary><span class="isr-lej-bas">İşaretler</span><span class="isr-lej-mini" aria-hidden="true">${ISR_SIRA.map((t) => isr(t, { kucuk: true })).join('')}</span></summary>
      <ul class="isr-lej-liste">${ISR_SIRA.map((t) => `<li>${isr(t)}<span>${ISR_ACIK[t]}</span></li>`).join('')}</ul>
      <p class="isr-lej-mk"><b>Mercekler</b> <span class="yok">· her parçada aynı konu başka gözle (simgeye dokun; basılı tut: adı)</span></p><ul class="mk-lej-liste mk-lej">${MK.map(([k, ad]) => `<li><span class="mk-lej-ik">${mkSvg(k)}</span><span>${ad}</span></li>`).join('')}</ul>
      ${nk ? `<p class="isr-lej-dug"><button type="button" class="kucuk ks-dug" aria-pressed="${ksYal()}">${isr('kesin', { kucuk: true })}<span>Yalnız kesin bil</span></button><button type="button" class="kucuk ks-git" data-git="${kac(`#${anaOnEk(K)}/k/_kesin`)}" data-bagk="_kesin" title="Kesin bil listesi">${isr('kesin', { kucuk: true })}<span>Kesin bil listesi</span><span class="ks-git-n"> · ${nk.adim} adım</span></button></p>` : ''}</details>`;
  }
  document.addEventListener('toggle', (e) => { if (e.target.matches && e.target.matches('.isr-lejant')) sakla('dk:isrlej', e.target.open ? '1' : '0'); }, true);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.ks-dug'); if (!b) return;
    const on = !ksYal(); sakla('dk:kesin', on ? '1' : '0');
    document.documentElement.classList.toggle('ks-yal', on);
    $$('.ks-dug').forEach((x) => x.setAttribute('aria-pressed', String(on)));
    const o = $('#oyn', ana);
    if (on && o && ana.dataset.cozkip === 'liste') $('.coz-kip button[data-kip="oyn"]', ana)?.click(); // süzgeç oynatıcıda çalışır
    if (o && o.__yenile) o.__yenile();
  });
  // çekmece _kesin: bölüm bölüm kesin adımlar (hızlı tekrar); pusula açıksa kavramların «Asıl bil» maddeleri
  function kesinCk(K, ne, ayni) {
    const V = SV(K), say = kesinSay(K);
    kirintiYaz(K, [['Kesin bil', null]]);
    $('#ck-sira').innerHTML = ''; $('#ck-sekme').innerHTML = ustSekme(K, 'kesin');
    $('#ck-baslik').innerHTML = `Kesin bil · hızlı tekrar<small>${say ? `${say.adim} kesin adım · ${say.soru} soru` : 'bu kitapta işaretli adım yok'}${V ? ' · pusula açık' : ''}</small>`;
    if (ayni) return;
    const sat = (q, a, i) => `<li><a class="ks-sat" href="#${K.id}/${q.id}/o${i + 1}" data-ana="${q.id}/o${i + 1}"><span class="ks-no">${i + 1}</span><span class="ks-ne">${kac(a.ne || '')}${a.kesin_neden ? ` <small class="isr-neden">· ${kac(a.kesin_neden)}</small>` : ''}</span></a>${a.islem ? `<span class="ks-islem">${kac(kisalt(a.islem, 150))}</span>` : ''}${a.sonuc ? `<span class="ks-sonuc">${isr('sonuc', { kucuk: true })}<b>${kac(kisalt(a.sonuc, 110))}</b></span>` : ''}</li>`;
    let h = `<p class="ck-not">Puanın geldiği yerler, bölüm bölüm: her sorunun kesin adımları (ana formülün yerine konduğu adım ve kâğıda yazılacak sonuç)${V ? ', altında kavramların «Asıl bil» maddeleri' : ''}. Bir adıma dokun: soru o adımda açılır.</p>`;
    if (say) h += `<p class="isr-lej-dug"><button type="button" class="kucuk ks-dug" aria-pressed="${ksYal()}">${isr('kesin', { kucuk: true })}<span>Oynatıcıda yalnız kesin bil</span></button></p>`;
    const F = BAGF; let fq = F ? F.sq : null, fk = F ? F.kv : null; // ESZ4 F6: bağlam süzgeci (sorular · kavramlar)
    const govde = () => {
      let g = '', n = 0, m = 0;
      for (const b of K.bolumler) {
        const qs = bolumSorulari(K, b).map((s) => K.sorular[s]).filter((q) => q && (!fq || fq.has(q.id)));
        const sq = qs.map((q) => {
          const A = (czSoru(K, q.id) || {}).adim || [], L = A.map((a, i) => (a && a.kesin === true ? sat(q, a, i) : '')).filter(Boolean); if (!L.length) return '';
          n += L.length;
          const S = V && (V.soru || {})[q.id];
          return `<section class="ks-soru"><h4><a href="#${K.id}/${q.id}" data-soru="${q.id}"><b>${q.id}</b> ${kac(kisalt(q.baslik, 70))}</a>${S && snN(S.olasilik) === 3 ? isr('sik', { kucuk: true }) + snKil() : ''}${mkGrupHTML(K, `soru:${q.id}`, true)}</h4><ol class="ks-liste">${L.join('')}</ol></section>`;
        }).join('');
        const kvL = V ? (K.kavramlar || []).filter((k) => k.bolum === b.id && (!fk || fk.has(k.id)) && (((V.kavram || {})[k.id] || {}).bil || []).length) : [];
        m += kvL.length;
        const kv = kvL.map((k) => `<section class="ks-kv isr-k">${snCip(K, 'kavram:' + k.id, true)}${snUl(V.kavram[k.id].bil)}</section>`).join('');
        if (sq || kv) g += `<h3 class="ks-bol">${kac(bolumAd(K, b))}</h3>${sq}${kv ? `<p class="sn-alt ks-kv-bas" data-sn>${isr('kesin', { kucuk: true })}Asıl bil · kavramlar</p>${kv}` : ''}`;
      }
      return { g, n, m };
    };
    let R = govde(), genis = false;
    if (F && !R.n && !R.m && F.tur !== 'bol') { fq = new Set(K.bolumler.filter((b) => F.bol.has(b.id)).flatMap((b) => bolumSorulari(K, b))); fk = new Set((K.kavramlar || []).filter((k) => F.bol.has(k.bolum)).map((k) => k.id)); R = govde(); genis = !!(R.n || R.m); }
    BAGS = F ? { n: R.n, m: R.m, genis } : null;
    ckIc.innerHTML = h + R.g;
  }

  /* ---------- ETK Ö3 (26 Kas): sınav kipi — «Sınava çalış» (kilit açıksa) ----------
     Açınca: kitap akışında olasılık 3 açık, 2 katlı, 1 yalnız «Asıl bil» satırı; her sayfanın üstünde strateji.sira çalışma yolu
     (adım n / N, Önceki / Sonraki, Bitti, ilerleme çubuğu; dk:snyol:<kitap>). Kipten çıkınca katlama durumu eski hâline döner (kip kendi
     açık / kapalı seçimini saklamaz). Tercih: dk:snkip:<kitap>. */
  const snKip = (K) => !!SV(K) && oku(`dk:snkip:${K.id}`) === '1';
  const snYolOku = (kid) => { try { const x = JSON.parse(oku(`dk:snyol:${kid}`) || 'null') || {}; return { i: +x.i || 0, b: new Set(x.b || []) }; } catch (e) { return { i: 0, b: new Set() }; } };
  const snYolYaz = (kid, y) => sakla(`dk:snyol:${kid}`, JSON.stringify({ i: y.i, b: [...y.b] }));
  function snHedefGit(K, g) {
    const t = String(g || ''), i = t.indexOf(':'), tur = t.slice(0, i), id = t.slice(i + 1);
    if (tur === 'soru') anaGit(`#${K.id}/${id}`);
    else if (tur === 'bol') anaGit(`#${K.id}/bol/${id}`);
    else if (tur === 'kavram') location.hash = `#${anaOnEk(K)}/k/${id}/${snKv(K, id) ? 'sinav' : 'tanim'}`;
    else if (tur === 'sozluk') location.hash = `#${anaOnEk(K)}/k/_sozluk/${id}`;
  }
  function snYolHTML(K, V) {
    const L = (V.strateji || {}).sira || []; if (!L.length) return '';
    const y = snYolOku(K.id), i = Math.max(0, Math.min(y.i, L.length - 1)), x = L[i], bit = L.filter((_, j) => y.b.has(j)).length;
    return `<section class="sn-x sn-yol" aria-label="Sınav çalışma yolu"><div class="sn-yol-ust"><b>Çalışma yolu</b><span class="say">adım ${i + 1} / ${L.length} · bitti ${bit}</span>${kesinSay(K) ? `<button type="button" class="kucuk ks-git" data-git="${kac(`#${anaOnEk(K)}/k/_kesin`)}" data-bagk="_kesin">${isr('kesin', { kucuk: true })}Kesin bil listesi</button>` : ''}<button type="button" class="kucuk sn-kipdug" aria-pressed="true">Kipten çık</button></div>
      <div class="sn-ilerle" role="progressbar" aria-label="Biten adımlar" aria-valuemin="0" aria-valuemax="${L.length}" aria-valuenow="${bit}"><i style="width:${Math.round((bit / L.length) * 100)}%"></i></div>
      <div class="sn-yol-adim"><span class="sn-yol-no">${i + 1}</span>${snCip(K, x.git)}${x.neden ? `<span class="sn-sneden">${kac(x.neden)}</span>` : ''}</div>
      <div class="sn-yol-dug"><button type="button" class="kucuk" data-yol="geri"${i ? '' : ' disabled'}>‹ Önceki</button><button type="button" class="kucuk sn-bitti" data-yol="bitti" aria-pressed="${y.b.has(i)}">${y.b.has(i) ? 'Bitti ✓' : 'Bitti olarak işaretle'}</button><button type="button" class="dugme" data-yol="ileri"${i < L.length - 1 ? '' : ' disabled'}>Sonraki ›</button></div></section>`;
  }
  // dar ekranda çekmece ana akışı örter: sınav kipinde çalışma yolu çekmecenin başında da görünür (Bitti / Sonraki ulaşılır kalsın)
  function snYolCk() {
    $$('.sn-yol', ckIc).forEach((x) => x.remove());
    if (!ckDurum || ckYanda() || !snKip(ckDurum.K)) return;
    const h = snYolHTML(ckDurum.K, SV(ckDurum.K)); if (h) ckIc.insertAdjacentHTML('afterbegin', h.replace('class="sn-x sn-yol"', 'class="sn-yol sn-yol-ck"'));
    snIsaretle(ckIc);
  }
  function snKipAyarla(K, on) {
    sakla(`dk:snkip:${K.id}`, on ? '1' : '0');
    document.documentElement.classList.toggle('sn-kip', on);
    if (on && !String(ana.dataset.sayfa || '').startsWith('akis')) { anaGit(`#${K.id}/akis`); return; }
    const im = sbImza(); sonSayfa = ''; yonlendir().then(() => sbImzaGit(im)); // kipten çıkınca sayfa yeniden çizilir: okunan yer korunur
  }
  document.addEventListener('click', (e) => {
    if (!simdiK) return;
    const kb = e.target.closest('.sn-kipdug');
    if (kb) { snKipAyarla(simdiK, kb.getAttribute('aria-pressed') !== 'true'); return; }
    const b = e.target.closest('.sn-yol [data-yol]'); if (!b) return;
    const V = SV(simdiK), L = ((V || {}).strateji || {}).sira || []; if (!L.length) return;
    const y = snYolOku(simdiK.id); y.i = Math.max(0, Math.min(y.i, L.length - 1));
    const k = b.dataset.yol;
    if (k === 'bitti') { const ckte = ckIc.contains(b); if (y.b.has(y.i)) y.b.delete(y.i); else y.b.add(y.i); snYolYaz(simdiK.id, y); sinavSusle(simdiK, false); snYolCk(); $('.sn-yol .sn-bitti', ckte ? ckIc : ana)?.focus({ preventScroll: true }); return; }
    y.i = Math.max(0, Math.min(L.length - 1, y.i + (k === 'ileri' ? 1 : -1))); snYolYaz(simdiK.id, y);
    sinavSusle(simdiK, false); snHedefGit(simdiK, L[y.i].git);
  });

  /* ---------- ETK Ö4 (26 Kas): akışta arama — çekmecede _ara ----------
     «/» · Ctrl+K · üst çubukta «Ara» → #…/k/_ara/<sorgu>: ana akış yerinde kalır, odak çekmecedeki kutuda (yazdıkça adres yerinde
     güncellenir; Geri / İleri çalışır). Sonuçlar gruplu; satıra dokun → önizleme YERİNDE (tanım, formül, ilk adımlar, bağlar); eylemler
     Çekmecede aç · Akışta göster · ＋ Karşılaştır. Türkçe harf duyarsız; sözlükle TR ↔ EN eş anlam; sembol ve birim (ΔS, CN, mm/h, hPa);
     son aramalar dk:arason. Dizin tarayıcıda kitap verisinden kurulur; öbür kitaplar isteğe bağlı (ilk çapraz aramada tembel yüklenir). */
  /* ---------- ETK2 DKM (26 Kas): arama motoru (Ö2) ----------
     Tam metin dizin, kitap başına tarayıcıda tembel kurulur (ARD): kavram (ad · tanım · TR ↔ EN cümleleri), kavramın içi (formül terimleri,
     türetim, diyagram / animasyon / kod açıklaması), formül TeX'i (SVG etiketinden), soru (metin, ipucu, rehber, EN çevirisi, şöyle olsaydı,
     ayrım), çözüm adımları (cozum ya da kitap), konu sayfaları, sözlük (TR, EN, fark, örnek), hesap araçları (girdi / çıktı sembolleri),
     kimya (tür, tepkime, çevrim), karşılaştırmalar, terim kartları (yüklenince), sınav notları (kilit açıksa).
     Eşleşme: Türkçe katlama (büyük-küçük, şapka / nokta), Türkçe ek budama + İngilizce basit kök, önek, TR ↔ EN eş anlam (sözlük, kavram,
     hesap, kimya, terim + çekirdek sözlük), sembol / birim belirteçleri (ΔS, CN, tᶜ, mm/h, m³/s, hPa, dBZ), yazım hatası hoşgörüsü
     (1–2 harf). Sıralama: ad > tanım > gövde; tam > kök > önek > yakın; tür önceliği; kitap içi önce. Vurgulu kesit.
     Sonuç yoksa en yakın öneriler; «bulunamayan aramalar» yalnız bu cihazda (dk:arayok; içerik tamamlamak için, dışa gönderilmez). */
  const ARA_GRUP = [['terim', 'Terim kartı'], ['kavram', 'Kavram'], ['formul', 'Formül · sembol'], ['soru', 'Soru'], ['adim', 'Çözüm adımı'], ['konu', 'Konu sayfası'], ['parca', 'Kavramın içinde'], ['sozluk', 'Sözlük TR ↔ EN'], ['hesap', 'Hesap aracı'], ['kimya', 'Kimya'], ['kars', 'Karşılaştırma'], ['sinav', 'Sınav notu']];
  const GRUP_AD = Object.fromEntries(ARA_GRUP);
  const GRUP_ON = { kavram: 0.8, terim: 0.7, sozluk: 0.4, formul: 0.35, soru: 0.3, hesap: 0.25, kimya: 0.25, kars: 0.15, adim: 0, konu: 0.05, sinav: 0, parca: -0.2 };
  const ALAN_W = [3, 2, 1];
  const ARD = new Map();
  let arSon = null, arCapraz = false, arZaman = 0, arTur = '', arYokZaman = 0;
  // TAM5 düzeltme turu (telefon, CPU 4×): yazarken uzun görev tuşu bekletmesin. arSonTus = son tuş anı; arMaliyet = son tam çizimlerin
  // süresi (kayan ortalama) → erteleme = 1,5 × maliyet (140–450 ms; masaüstünde 140 kalır); tek harf 350 ms. arDurul(f): yazım durulunca f.
  // Yazım hızı da sayılır: son tuş aralıklarının ortancası × 1,3 (yavaş yazan telefonda kelime ortasında çizim olmaz). Maliyet azalan en büyük.
  let arSonTus = 0, arMaliyet = 0; const arAralik = [];
  const arTusSay = () => { const t = performance.now(), d = t - arSonTus; if (arSonTus && d < 1000) { arAralik.push(d); if (arAralik.length > 5) arAralik.shift(); } arSonTus = t; };
  const arGecikme = () => { const S = [...arAralik].sort((a, b) => a - b), ort = S.length >= 2 ? S[S.length >> 1] : 0; return Math.max(140, Math.min(450, Math.round(Math.max(arMaliyet * 1.5, ort * 1.3)))); };
  const arDurul = (f) => { const b = performance.now() - arSonTus, g = arGecikme(); if (b >= g) f(); else setTimeout(() => arDurul(f), g - b + 10); };
  const arOlc = (f) => { const t0 = performance.now(); try { f(); } finally { const d = performance.now() - t0; arMaliyet = Math.max(d, arMaliyet * 0.7); } };
  /* ESZ4 F10 (3 Ara): DERS SÜZGECİ — Ara sonuçlarının üstünde ders çipleri «Tüm dersler (n) · <ders> (n) …» (sayılı, simgeli,
     sarılır; yatay şerit değil). Eski «Bu kitap / Tüm kitaplar» düğmeleri bu TEK denetime katıldı. Seçim oturumda hatırlanır:
     sessionStorage dk:ders = {d, k} (d = 'tum' ya da kitap kimliği, k = seçildiği kitap; d === k «bulunduğum ders» demek → başka
     kitaba geçince o kitabın kendisi olur). Kimlik ve görünen ad katalog.js'ten (dersAd); ders kodu elle yazılmaz.
     SÖZLEŞME: ?ders=<kitapId|tum> ile açılır (ör. ?gomulu=1&ders=mto316#mto316/k/_ara/thiessen) · üst pencere
     {ab:'dk-ders', ders:'<kitapId|tum>'} yollar → aynı süzgeç (geri bildirim yok) · kullanıcı seçimi değiştirince üst pencereye
     {ab:'dk-ders-secildi', ders} gider (aynı köken). Sayılar: dizini kurulu kitaplar anında; öbürleri ince işaretçide (fare)
     boşta arka planda yüklenip sayılır, dokunmatikte çipe basınca yüklenir («…» = henüz sayılmadı). */
  const DERS_AN = 'dk:ders';
  let DERSM = null, dersArkaS = null;
  const dersGecerli = (d) => d === 'tum' || (window.DK_KATALOG || []).some((c) => c.id === d);
  function dersAl(K) {
    let x = DERSM;
    if (!x) { try { x = JSON.parse(sessionStorage.getItem(DERS_AN) || 'null'); } catch (e) { x = null; } DERSM = x; }
    if (!x || !dersGecerli(x.d)) return 'tum'; // ESZ5 D3: varsayılan «Tümü» (kitaptan bağımsız)
    return x.d === 'tum' ? 'tum' : K && x.d === x.k ? K.id : x.d;
  }
  function dersKoy(d, kid) { DERSM = { d, k: kid || '' }; try { sessionStorage.setItem(DERS_AN, JSON.stringify(DERSM)); } catch (e) { /* depolama kapalı */ } }
  try {
    const d0 = new URLSearchParams(location.search).get('ders');
    if (d0 && dersGecerli(d0)) { let h0 = location.hash.slice(1); try { h0 = decodeURIComponent(h0); } catch (e) { /* bozuk */ } dersKoy(d0, h0.split('/')[0]); }
  } catch (e) { /* adres okunamadı */ }
  const dersHazir = (id) => !!(window.DK && window.DK[id]) && ARD.has(id);
  // kitapları sırayla yükle → terim dizini → boşta arama dizini; her kitap bitince her(id)
  function dersHazirla(ids, her) {
    const tek = (id) => yukle(id).then((K2) => terimYukle(K2).catch(() => null).then(() => new Promise((ok) => {
      const f = () => { try { araDizin2(K2); } catch (e) { /* sonra kurulur */ } ok(); };
      if (typeof requestIdleCallback === 'function') requestIdleCallback(f, { timeout: 1200 }); else setTimeout(f, 30);
    }))).then(() => { if (her) her(id); }).catch(() => null);
    return ids.reduce((pr, id) => pr.then(() => tek(id)), Promise.resolve());
  }
  // çip sayılarını yerinde güncelle (görünüm yeniden çizilmez: açık önizleme / odak bozulmaz)
  function dersSayYaz() {
    if (!arGorunum() || !arSon || !katla(arSon.q).trim()) return;
    const kap = $('.ar-ders', ckIc); if (!kap) return;
    let top = 0, eks = 0;
    $$('.ar-dc', kap).forEach((b) => {
      const id = b.dataset.ders; if (id === 'tum') return;
      const K2 = (window.DK || {})[id];
      if (!K2 || !(id === arSon.K.id || ARD.has(id))) { eks++; return; }
      const nn = araBul2(K2, arSon.q).L.length; top += nn;
      const sy = $('.say', b); if (sy) sy.textContent = String(nn);
      b.classList.toggle('ar-dc-0', !nn); b.removeAttribute('title');
    });
    const t = $('.ar-dc[data-ders="tum"] .say', kap); if (t) t.textContent = eks ? `${top}+` : String(top);
  }
  function arDersSec(d, bildir) {
    if (!dersGecerli(d)) return;
    const K = (arSon && arSon.K) || simdiK;
    dersKoy(d, K ? K.id : '');
    arCapraz = d === 'tum';
    if (bildir && window.parent !== window) { try { window.parent.postMessage({ ab: 'dk-ders-secildi', ders: d }, location.origin); } catch (e) { /* yok */ } }
    if (K && arGorunum()) {
      araTamYaz(K, araInp.value);
      if (bildir) { const b = $(`.ar-dc[data-ders="${d}"]`, ckIc); if (b) b.focus({ preventScroll: true }); }
    }
    try { if (SYK && SYK.ders) SYK.ders(d, true); } catch (e) { /* palet yok */ } // ESZ4 D5: palet çipleri de aynı ders
  }
  window.addEventListener('message', (e) => {
    const m = e.data;
    if (!m || m.ab !== 'dk-ders' || window.parent === window || e.source !== window.parent || e.origin !== location.origin) return;
    arDersSec(String(m.ders || ''), false);
  });
  window.__dkDers = { al: () => dersAl(simdiK), sec: (d) => arDersSec(d, true), hazir: (id) => dersHazir(id) }; // sınama kancası
  /* ESZ4 F2 (3 Ara): EŞ İFADE KANALI — veri/<kitap>.slayt.js (eş ifade listesi; biçim: window.DK_SLAYT = window.DK_SLAYT || {};
     DK_SLAYT['<kitap>'] = [{i:'…', tr:'…', hedef:{kavram:'<id>'} | {soru:'S12'} | {konu:'<bölüm kimliği ya da konu başlığı>'}}]).
     Dosya yalnız katalog.js'te kitabın bayrağı varsa (slayt: true ya da sürüm dizgisi) tembel yüklenir: bayrak yoksa istek de yok (konsol 0).
     Eşleşme: sorgunun bütün sözcükleri ifadede (önek / tekil-çoğul / Türkçe ek hoşgörülü) ve ifadenin en az %60'ı sorguda. Eşleşen
     ifadenin hedefi öne alınır (Ara'da en üstte «Eş ifadeyle» kümesi), satırda «“…” ifadesiyle eşleşti» notu. Arayüzde ifadenin
     nereden geldiği yazılmaz. */
  const ESI = {}, ESI_DUR = new Set(['the', 'of', 'and', 'or', 'a', 'an', 'in', 'on', 'at', 'for', 'to', 'by', 'with', 'from', 'is', 'are', 've', 'ile', 'bir', 'bu', 'su', 'de', 'da', 'icin', 'gibi']);
  const esiTok = (m) => [...new Set(toklar(m).filter((t) => !/[/·\-.,]/.test(t) && !ESI_DUR.has(t)))];
  const esiEs = (t, w) => t === w || (t.length >= 4 && w.length >= 4 && (w.startsWith(t) || t.startsWith(w) || trKok(t) === trKok(w)));
  function esiYukle(K) {
    if (!K) return Promise.resolve(null);
    if (ESI[K.id] !== undefined) return Promise.resolve(ESI[K.id]);
    const c = (window.DK_KATALOG || []).find((x) => x.id === K.id);
    if (!c || !c.slayt) { ESI[K.id] = null; return Promise.resolve(null); }
    const a = `es:${K.id}`;
    if (!bekleyen[a]) {
      bekleyen[a] = betikYukle(`veri/${K.id}.slayt.js${typeof c.slayt === 'string' ? `?v=${encodeURIComponent(c.slayt)}` : ''}`).then(() => {
        const L = (window.DK_SLAYT || {})[K.id];
        ESI[K.id] = (Array.isArray(L) ? L : []).filter((x) => x && x.hedef && (x.i || x.tr))
          .map((x) => ({ h: x.hedef, S: [x.i, x.tr].filter(Boolean).map((m) => [esiTok(m), String(m)]).filter(([T]) => T.length) })).filter((x) => x.S.length);
        return ESI[K.id];
      });
    }
    return bekleyen[a];
  }
  function esiHedef(IX, h) {
    if (!h) return -1;
    if (h.kavram) return IX.D.findIndex((o) => o.g === 'kavram' && o.kv === h.kavram);
    if (h.soru) return IX.D.findIndex((o) => o.g === 'soru' && o.soru === h.soru);
    if (h.konu) { const v = String(h.konu), kv = katla(v); return IX.D.findIndex((o) => o.g === 'konu' && (o.bol === v || o.ck === v || o.ana === v || katla(o.ad) === kv)); }
    return -1;
  }
  function esiUygula(K, IX, q, R) {
    const ES2 = ESI[K.id]; if (!ES2 || !ES2.length) return;
    const Q = esiTok(q); if (!Q.length || Q.join('').length < 3) return;
    let ust = 0; R.forEach((r) => { if (r.tam && r.p > ust) ust = r.p; });
    const B = new Map();
    for (const e of ES2) {
      let en = null;
      for (const [T, ham] of e.S) {
        if (!Q.every((t) => T.some((w) => esiEs(t, w)))) continue;
        const k = T.filter((w) => Q.some((t) => esiEs(t, w))).length / T.length;
        if (k >= 0.6 && (!en || k > en[0])) en = [k, ham]; // ifadenin en az %60 sözcüğü (tek sözcük yalnız tek sözcüklü ifadeye)
      }
      if (!en) continue;
      const d = esiHedef(IX, e.h); if (d < 0) continue;
      const y = B.get(d); if (!y || en[0] > y[0]) B.set(d, en);
    }
    for (const [d, [k, ham]] of B) { const x = R.get(d); R.set(d, { d, o: IX.D[d], p: ust + 1 + k + (x ? x.p / 100 : 0), tam: true, n: x ? x.n : 1, esn: ham }); }
  }
  // katlama: küçük harf (tr), şapka / nokta / Türkçe harf → ASCII; NFKD üst / alt simgeyi düz harfe indirir (m³ → m3, tᶜ → tc, P̄ → p)
  const katla = (s) => String(s ?? '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => TRH[c]).normalize('NFKD').replace(/[̀-ͯ]/g, '');
  const TOK = /[\p{L}\p{N}]+(?:[/·\-.,][\p{L}\p{N}]+)*/gu;
  function toklar(s) {
    const o = [];
    for (const m of katla(s).matchAll(TOK)) {
      const w = m[0];
      if (/[/·\-.,]/.test(w)) { o.push(w.replace(/·/g, '/')); for (const p of w.split(/[/·\-.,]+/)) if (p) o.push(p); } else o.push(w);
    }
    return o;
  }
  // Türkçe ek budama (katlanmış biçim; uzundan kısaya) + son ünsüz yumuşaması geri (kitabı → kitap, rengi → renk)
  const EK_TR = ['larindan', 'lerinden', 'larinin', 'lerinin', 'larinda', 'lerinde', 'larina', 'lerine', 'larini', 'lerini', 'sindan', 'sinden', 'sundan', 'larla', 'lerle', 'ndaki', 'ndeki', 'sinin', 'sunun', 'sinda', 'sinde', 'sunda', 'siyla', 'siyle', 'suyla', 'masi', 'mesi', 'lari', 'leri', 'daki', 'deki', 'taki', 'teki', 'ndan', 'nden', 'sina', 'sine', 'suna', 'sini', 'sunu', 'nin', 'nun', 'dan', 'den', 'tan', 'ten', 'nda', 'nde', 'yla', 'yle', 'lar', 'ler', 'dir', 'dur', 'tir', 'tur', 'mak', 'mek', 'si', 'su', 'in', 'un', 'da', 'de', 'ta', 'te', 'na', 'ne', 'ya', 'ye', 'yi', 'yu', 'ni', 'nu', 'la', 'le', 'ma', 'me'];
  function trKok(w) {
    if (w.length < 4 || /\d/.test(w) || !/^[a-z]+$/.test(w)) return w;
    let s = w, sesli = false;
    for (let tur = 0; tur < 3; tur++) {
      let kes = false;
      for (const e of EK_TR) {
        if (!s.endsWith(e)) continue;
        const kalan = s.length - e.length, min = e.length >= 3 ? 3 : (e === 'ma' || e === 'me') ? 5 : 4;
        if (kalan < min) continue;
        s = s.slice(0, kalan); sesli = /^[aeiou]/.test(e); kes = true; break;
      }
      if (!kes) { if (/[aeiu]$/.test(s) && s.length > 4) { s = s.slice(0, -1); sesli = true; } else break; }
    }
    if (sesli && s !== w) s = s.replace(/b$/, 'p').replace(/g$/, 'k').replace(/d$/, 't');
    return s;
  }
  function enKok(w) {
    if (w.length < 4 || !/^[a-z]+$/.test(w)) return w;
    if (w.endsWith('ies') && w.length > 4) return `${w.slice(0, -3)}y`;
    if (/(sses|xes|ches|shes|zes)$/.test(w)) return w.slice(0, -2);
    if (/(ss|us|is)$/.test(w)) return w;
    if (w.endsWith('s')) return w.slice(0, -1);
    if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3);
    if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2);
    return w;
  }
  const kokler = (w) => { const a = trKok(w), b = enKok(w); return a === b ? [a] : [a, b]; };
  // en çok k uzaklık (yer değiştirme dahil; aşınca k + 1)
  function mesafe(a, b, k) {
    const n = a.length, m = b.length; if (Math.abs(n - m) > k) return k + 1;
    let o2 = null, o1 = Array.from({ length: m + 1 }, (_, j) => j);
    for (let i = 1; i <= n; i++) {
      const c = [i]; let enaz = i;
      for (let j = 1; j <= m; j++) {
        let v = Math.min(o1[j] + 1, c[j - 1] + 1, o1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (o2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, o2[j - 2] + 1);
        c[j] = v; if (v < enaz) enaz = v;
      }
      if (enaz > k) return k + 1;
      o2 = o1; o1 = c;
    }
    return o1[m];
  }
  // TeX → düz metin (sembol araması için): \Delta S → ΔS, \frac{a}{b} → a/b, Q_{p} → Qp
  const TEXK = { alpha: 'α', beta: 'β', gamma: 'γ', Gamma: 'Γ', delta: 'δ', Delta: 'Δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', Theta: 'Θ', kappa: 'κ', lambda: 'λ', Lambda: 'Λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', Pi: 'Π', rho: 'ρ', sigma: 'σ', Sigma: 'Σ', tau: 'τ', phi: 'φ', varphi: 'φ', Phi: 'Φ', chi: 'χ', psi: 'ψ', Psi: 'Ψ', omega: 'ω', Omega: 'Ω', partial: '∂', nabla: '∇', infty: '∞', pm: '±', times: '×', cdot: '·', approx: '≈', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', sum: 'Σ', int: '∫', to: '→', rightarrow: '→', propto: '∝', circ: '°' };
  const texDuz = (t) => String(t || '').replace(/\\(?:mathrm|text|textrm|mathit|mathbf|operatorname|mbox|bar|overline|hat|vec|tilde|dot|boldsymbol)\{([^{}]*)\}/g, '$1')
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2').replace(/\\([A-Za-z]+)/g, (m, a) => TEXK[a] || ' ').replace(/[_^]\{([^{}]*)\}/g, '$1').replace(/[_^{}]/g, '')
    .replace(/\\[,;:! ]/g, ' ').replace(/([α-ωΑ-Ω∂∇])\s+(?=[A-Za-z0-9])/g, '$1').replace(/\s+/g, ' ').trim();
  const svgTex = (K, i) => { let v = (K.svg || [])[+i]; if (typeof v === 'number') v = K.svg[v]; const m = /aria-label="([^"]*)"/.exec(String(v || '')); return m ? texDuz(m[1].replace(/&amp;/g, '&')) : ''; };
  const htmlTex = (K, h) => [...String(h || '').matchAll(/data-tex="(\d+)"/g)].map((m) => svgTex(K, m[1])).join(' · ');
  const semKat = (s) => katla(s).replace(/\s+/g, '');
  const metin = (...L) => L.flat(3).filter((x) => x != null && x !== '').map((x) => (typeof x === 'string' ? (/[<&]/.test(x) ? duzMetin(x) : x) : String(x))).join(' · ');
  // çekirdek TR ↔ EN eş anlam (kitap sözlüğünde olmasa da iki dilde aranır)
  const CEKIRDEK = [['yağış', 'precipitation'], ['yağmur', 'rain|rainfall'], ['yağış şiddeti', 'rainfall intensity|precipitation intensity'], ['kar', 'snow'], ['dolu', 'hail'], ['çisenti', 'drizzle'], ['sis', 'fog'], ['bulut', 'cloud'], ['bulutluluk', 'cloud cover'], ['rüzgâr|rüzgar', 'wind'], ['rüzgâr hızı', 'wind speed'], ['basınç', 'pressure'], ['deniz seviyesi basıncı', 'sea level pressure'], ['sıcaklık', 'temperature'], ['çiy noktası', 'dew point'], ['nem', 'humidity|moisture'], ['bağıl nem', 'relative humidity'], ['özgül nem', 'specific humidity'], ['karışma oranı', 'mixing ratio'], ['buhar basıncı', 'vapour pressure|vapor pressure'], ['doyma buhar basıncı', 'saturation vapour pressure'], ['yoğuşma|yoğunlaşma', 'condensation'], ['buharlaşma', 'evaporation'], ['terleme', 'transpiration'], ['evapotranspirasyon|buharlaşma terleme', 'evapotranspiration|et'], ['sızma|infiltrasyon', 'infiltration'], ['süzülme', 'percolation'], ['yüzey akışı', 'surface runoff|overland flow'], ['akış', 'runoff|flow'], ['debi', 'discharge|flow rate'], ['akım', 'streamflow'], ['taban akışı', 'baseflow|base flow'], ['yeraltı suyu', 'groundwater'], ['havza', 'catchment|basin|watershed'], ['taşkın', 'flood'], ['kuraklık', 'drought'], ['hidrograf', 'hydrograph'], ['dönüş aralığı|dönüş periyodu|tekerrür süresi', 'return period'], ['olasılık', 'probability'], ['frekans|sıklık', 'frequency'], ['eğim', 'slope|gradient'], ['alan', 'area'], ['hacim', 'volume'], ['derinlik', 'depth'], ['yükseklik', 'height'], ['yoğunluk', 'density'], ['kütle', 'mass'], ['ısı', 'heat'], ['gizli ısı', 'latent heat'], ['duyulur ısı', 'sensible heat'], ['ışınım|radyasyon', 'radiation'], ['güneş ışınımı', 'solar radiation'], ['yansıtabilirlik|albedo', 'albedo'], ['troposfer', 'troposphere'], ['stratosfer', 'stratosphere'], ['tropopoz', 'tropopause'], ['inversiyon|sıcaklık terselmesi', 'inversion'], ['kararlılık', 'stability'], ['kararsızlık', 'instability'], ['adyabatik', 'adiabatic'], ['potansiyel sıcaklık', 'potential temperature'], ['eşdeğer potansiyel sıcaklık', 'equivalent potential temperature'], ['sanal sıcaklık', 'virtual temperature'], ['sıcaklık azalma oranı', 'lapse rate'], ['cephe', 'front'], ['soğuk cephe', 'cold front'], ['sıcak cephe', 'warm front'], ['oklüzyon|kapanmış cephe', 'occlusion|occluded front'], ['alçak basınç', 'low pressure|depression'], ['yüksek basınç', 'high pressure|anticyclone'], ['siklon', 'cyclone'], ['oluk', 'trough'], ['sırt', 'ridge'], ['jet akımı', 'jet stream'], ['jeostrofik rüzgâr', 'geostrophic wind'], ['girdaplık|vortisite', 'vorticity'], ['ıraksama|diverjans', 'divergence'], ['yakınsama|konverjans', 'convergence'], ['adveksiyon|taşınım', 'advection'], ['konveksiyon', 'convection'], ['türbülans', 'turbulence'], ['sınır tabaka', 'boundary layer'], ['yansıtıcılık', 'reflectivity'], ['uydu', 'satellite'], ['yağış ölçer|plüviyometre', 'rain gauge'], ['gözlem', 'observation'], ['tahmin', 'forecast'], ['sayısal hava tahmini', 'numerical weather prediction|nwp'], ['ızgara', 'grid|mesh'], ['çözünürlük', 'resolution'], ['zaman adımı', 'time step'], ['sonlu fark', 'finite difference'], ['kesme hatası', 'truncation error'], ['yuvarlama hatası', 'round-off error'], ['sınır koşulu', 'boundary condition'], ['başlangıç koşulu', 'initial condition'], ['hazne|rezervuar', 'reservoir'], ['göl', 'lake'], ['nehir|akarsu', 'river|stream'], ['öteleme', 'routing'], ['kalibrasyon', 'calibration'], ['doğrulama', 'validation|verification'], ['ortalama', 'mean|average'], ['standart sapma', 'standard deviation'], ['dağılım', 'distribution'], ['ozon', 'ozone'], ['sera etkisi', 'greenhouse effect'], ['asit yağmuru', 'acid rain'], ['tepkime', 'reaction'], ['hız sabiti', 'rate constant'], ['ömür|yaşam süresi', 'lifetime'], ['kalış süresi', 'residence time'], ['derişim|konsantrasyon', 'concentration'], ['mol kesri', 'mole fraction'], ['bulut yoğunlaşma çekirdeği', 'cloud condensation nucleus|ccn'], ['damla', 'droplet|drop'], ['çarpışma', 'collision'], ['birleşme', 'coalescence'], ['aşırı doyma', 'supersaturation'], ['kaldırma kuvveti', 'buoyancy'], ['kararlı hâl|kararlı durum', 'steady state'], ['izobar|eş basınç çizgisi', 'isobar'], ['izoterm', 'isotherm'], ['izohiyet|eş yağış çizgisi', 'isohyet'], ['eğri numarası', 'curve number|cn'], ['birim hidrograf', 'unit hydrograph'], ['akış katsayısı', 'runoff coefficient'], ['toplanma süresi|konsantrasyon süresi', 'time of concentration|tc'], ['gecikme süresi', 'lag time'], ['tepe debisi', 'peak discharge|peak flow'], ['su bütçesi|su dengesi', 'water balance|water budget'], ['hidrolojik döngü|su döngüsü', 'hydrological cycle|water cycle'], ['olası en büyük yağış', 'probable maximum precipitation|pmp'], ['şiddet süre sıklık', 'intensity duration frequency|idf'], ['hektopaskal', 'hpa'], ['milibar', 'mb'], ['santigrat', 'celsius'], ['milimetre', 'mm'], ['saat', 'hour|h'], ['saniye', 'second|s']];
  // eş anlam ağı (doğrudan komşuluk; geçişli birleştirme yok ki gruplar şişmesin)
  function esKur(K) {
    const G = new Map(), es1 = (x) => katla(x).replace(/\s+/g, ' ').trim();
    const bag = (...L) => { const A = [...new Set(L.map(es1).filter((x) => x.length > 1 && x.length < 60))]; if (A.length < 2 || A.length > 10) return; for (const a of A) { let s = G.get(a); if (!s) G.set(a, (s = new Set())); for (const b of A) if (b !== a) s.add(b); } };
    const parca = (s) => { const t = String(s || ''), P = []; for (const x of t.replace(/\([^)]*\)/g, ' ').split(/[,;/|]| ya da | veya | or /)) if (x.trim()) P.push(x.trim()); for (const m of t.matchAll(/\(([^)]{2,40})\)/g)) for (const y of m[1].split(/[,;/]/)) if (y.trim().length > 1) P.push(y.trim()); return P; };
    for (const [tr, en] of CEKIRDEK) bag(...parca(tr), ...parca(en));
    (K.sozluk || []).forEach((s) => bag(...parca(s.en), ...parca(s.tr)));
    (K.kavramlar || []).forEach((k) => { if (k.en && k.en.split(/\s+/).length <= 5 && !/[(,]/.test(k.en)) bag(k.ad, k.en); });
    HS(K).forEach((h) => { const a = iki(h.ad); [...(h.girdi || []), ...(h.cikti || [])].forEach((g) => { const b = iki(g.ad); if (b.tr && b.en && b.en.split(/\s+/).length <= 5) bag(b.tr, b.en); }); if (a.tr && a.en && a.en.split(/\s+/).length <= 5) bag(a.tr, a.en); });
    turlar(K).forEach((t) => bag(iki(t.ad).tr, iki(t.ad).en, t.f, ...(t.ara || [])));
    terimler(K).forEach((t) => bag(t.tr, t.en, ...(t.es || []), ...(t.kisa && t.kisa.length > 1 ? [t.kisa] : [])));
    return G;
  }
  /* dizin: D = belgeler ({g, ad, alt, m: [ad, tanım, gövde], hedef…}), P = belirteç → [belge*3 + alan], V = sözcük dağarcığı, KK = belirteç → kökler */
  // ESZ4 F8: ad karşılaştırması için norm — «Stefan–Boltzmann law» = «stefan-boltzmann law» = «stefan boltzmann law»
  const adNorm = (a) => katla(a).replace(/[-‐‑‒–—_/]+/g, ' ').replace(/\s+/g, ' ').trim();
  const araAnah = (K) => `${(SN[K.id] || {}).d || ''}|${oku('dk:sinav')}|${K.cozum ? 1 : 0}|${TV[K.id] ? 1 : 0}`;
  function araDizin2(K) {
    const anah = araAnah(K), x = ARD.get(K.id);
    if (x && x.anah === anah) return x.IX;
    const D = [], P = new Map();
    const ekle = (o, ad, tanim, govde, adlar) => {
      const d = D.length; o.m = [metin(ad), metin(tanim), metin(govde)]; o.adlar = (adlar || [o.ad]).map(adNorm).filter(Boolean); o.adp = [...new Set(o.adlar.flatMap((a) => a.split(/\s*[,;·()]\s*/)).map((x) => x.trim()).filter((x) => x.length > 2))]; D.push(o);
      o.m.forEach((s, f) => { if (!s) return; for (const t of new Set(toklar(s))) { let L = P.get(t); if (!L) P.set(t, (L = [])); L.push(d * 3 + f); } });
    };
    const szEn = new Set(terimler(K).map((t) => enNorm(t.en)));
    terimler(K).forEach((t) => {
      const sz = szBul(K, t.en);
      ekle({ g: 'terim', ad: t.tr, alt: `${t.en}${t.kisa ? ` · ${t.kisa}` : ''}`, ck: `_terim/${t.id}`, tid: t.id, sem: semKat(t.kisa) }, [t.tr, t.en, t.kisa, t.es], [t.tanim, t.tanim_en], [(t.ornek || {}).baslik, (t.ornek || {}).metin, (t.fark || []).map((f) => f.fark), (t.formul || []).map((f) => [f.rol, texDuz(f.tex)]), sz ? [sz.fark, (sz.ornek || {}).en, (sz.ornek || {}).tr] : []], [t.tr, t.en, ...(t.es || [])]);
    });
    (K.kavramlar || []).forEach((k) => {
      const pr = k.parcalar || {}, D2 = dilK(K, k.id) || {};
      ekle({ g: 'kavram', ad: `${k.sembol} · ${k.ad}`, alt: k.en, ck: `${k.id}/tanim`, kv: k.id, sem: semKat(k.sembol) }, [k.ad, k.en, k.sembol, k.id.replace(/-/g, ' ')], (pr.tanim || {}).html, [(D2.cumle || []).map((c) => [c.tr, c.en]), (D2.terim || []).map((t) => [t.tr, t.en])], [k.ad, k.en, k.id.replace(/-/g, ' ')]);
      const P2 = pr.formul;
      if (P2) {
        ekle({ g: 'parca', ad: `Formül · ${k.ad}`, alt: k.sembol, ck: `${k.id}/formul`, kv: k.id }, [`${k.ad} formülü`], (P2.terimler || []).map((t) => [t.sembol, t.ad, t.birim]), [P2.html, (P2.terimler || []).map((t) => [t.anlam, t.tipik]), P2.tex != null ? svgTex(K, P2.tex) : '']);
        (P2.terimler || []).forEach((t) => ekle({ g: 'formul', ad: `${t.sembol} · ${t.ad}`, alt: `${k.ad}${t.birim ? ` · ${t.birim}` : ''}`, ck: `${k.id}/formul`, kv: k.id, tsem: t.sembol, sem: semKat(t.sembol), bg: k.ad, br: t.birim || '' }, [t.sembol, t.ad], [t.anlam, t.birim], [t.tipik, k.ad], [t.ad]));
      }
      if (pr.ispat) ekle({ g: 'parca', ad: `Türetim · ${k.ad}`, alt: k.sembol, ck: `${k.id}/ispat`, kv: k.id }, [`${k.ad} türetim`], pr.ispat.html, (pr.ispat.adimlar || []).map((a) => [a.html, a.tex != null ? svgTex(K, a.tex) : '']));
      if (pr.diyagram) ekle({ g: 'parca', ad: `Diyagram · ${k.ad}`, alt: k.sembol, ck: `${k.id}/diyagram`, kv: k.id }, [`${k.ad} diyagram`], pr.diyagram.html, []);
      if (pr.anim) ekle({ g: 'parca', ad: `Animasyon · ${k.ad}`, alt: k.sembol, ck: `${k.id}/anim`, kv: k.id }, [`${k.ad} animasyon`], pr.anim.html, (pr.anim.kareler || []).map((x) => x.html));
      if (pr.kod) ekle({ g: 'parca', ad: `Kod · ${k.ad}`, alt: pr.kod.dil || '', ck: `${k.id}/kod`, kv: k.id }, [`${k.ad} kod ${pr.kod.dil || ''}`], pr.kod.html, (pr.kod.satirlar || []).map((s) => s[1]));
    });
    soruSirasi(K).forEach((q) => {
      const R = q.rehber || {}, C = czSoru(K, q.id), DS = dilS(K, q.id) || {};
      ekle({ g: 'soru', ad: `${q.id} · ${q.baslik}`, alt: `PDF s. ${q.pdf_soru ?? '—'}`, soru: q.id, ana: q.id }, [q.id, q.baslik], [q.soru, R.istiyor], [q.ipucu, q.giris, q.oz, R.tip, R.tuzak, R.kural, R.kalip, R.veriler, (R.formul || []).map((f) => [f.ad, f.neden, htmlTex(K, f.tex), (f.terimler || []).map((t) => t.join(' '))]), htmlTex(K, q.soru), (DS.cift || []).map((c) => [c.tr, c.en]), (DS.yaz || []).map((c) => [c.tr, c.en]), C ? [(C.alternatif || []).map((a) => [a.ne, a.sonuc]), (C.ayrim || []).map((a) => [a.soru, a.cevap])] : []], [q.baslik]);
      const A = C && (C.adim || []).length ? C.adim.map((a) => ({ ne: a.ne, s: a.sonuc, t: [a.ne, a.sonuc], g: [a.islem, a.neden, a.kontrol, a.dikkat, a.en], o: 1 }))
        : (R.adimlar || []).length ? R.adimlar.map((a) => ({ ne: `${a.kisa} · ${duzMetin(a.ne)}`, s: duzMetin(a.sonuc), t: [a.kisa, a.ne, a.sonuc], g: [a.nasil, a.neden, htmlTex(K, a.nasil)] }))
          : (q.adimlar || []).map((a) => ({ ne: kisalt(duzMetin(a.html), 90), s: '', t: [a.html], g: [htmlTex(K, a.html)] }));
      A.forEach((a, i) => ekle({ g: 'adim', ad: `${q.id} · ${i + 1}. adım: ${kisalt(a.ne, 90)}`, alt: kisalt(a.s, 60), soru: q.id, adim: i, oyn: !!a.o, ana: `${q.id}/${a.o ? 'o' : 'a'}${i + 1}` }, [`${q.id} ${i + 1}. adım`], a.t, a.g, [a.ne]));
    });
    if (puVar(K)) { // VIZE-316: Vize pusulası + beş akış
      ekle({ g: 'konu', tl: 'Vize pusulası', ad: K.pusula.ad, alt: K.pusula.alt, ck: '_pusula' }, [K.pusula.ad, K.pusula.alt, 'vize pusulası el hesabı', K.pusula.en], K.pusula.giris, K.pusula.akis.map((x) => [x.ad, x.alt]));
      K.pusula.akis.forEach((x) => ekle({ g: 'konu', tl: 'Vize pusulası', ad: `${x.ad} · ${x.alt}`, alt: K.pusula.ad, ck: `_pusula/${x.id}` }, [x.ad, x.alt, x.en], [x.ne, x.verilen], [x.adim, x.denetle, x.tuzak, x.yaz, x.kisa, (x.ornek || []).map((o) => o.metin)]));
    }
    K.bolumler.forEach((b) => b.ogeler.filter((o) => o.tur !== 'soru' && o.html).forEach((o) => ekle({ g: 'konu', ad: o.baslik, alt: bolumAd(K, b), ana: `bol/${b.id}`, bol: b.id }, [o.baslik], o.html, [o.oz, htmlTex(K, o.html)])));
    (K.sozluk || []).forEach((s) => { if (szEn.has(enNorm(s.en))) return; ekle({ g: 'sozluk', ad: s.en, alt: s.tr, ck: `_sozluk/${s.en}`, en: s.en }, [s.en, s.tr], [s.fark], [(s.ornek || {}).en, (s.ornek || {}).tr, s.es, s.bak], [s.en, s.tr]); });
    HS(K).forEach((h) => {
      const a = iki(h.ad);
      ekle({ g: 'hesap', ad: a.tr, alt: h.formul || iki(h.aciklama).tr, ck: `_hesap/${h.id}`, hs: h.id }, [a.tr, a.en], [iki(h.aciklama).tr, h.formul], [iki(h.aciklama).en, (h.hazir || []).map((z) => z.ad)], [a.tr, a.en]);
      [...(h.girdi || []), ...(h.cikti || [])].forEach((g) => ekle({ g: 'formul', ad: `${g.sembol || g.id} · ${iki(g.ad).tr}`, alt: `${a.tr}${g.birim ? ` · ${g.birim}` : ''}`, ck: `_hesap/${h.id}`, hs: h.id, gid: String(g.id), sem: semKat(g.sembol || g.id), bg: a.tr, br: g.birim || '' }, [g.sembol || g.id, iki(g.ad).tr, iki(g.ad).en], [g.birim, iki(g.yorum).tr], [], [iki(g.ad).tr, iki(g.ad).en]));
    });
    turlar(K).forEach((t) => ekle({ g: 'kimya', tl: 'Tür', ad: `${t.f} · ${iki(t.ad).tr}`, alt: iki(t.ad).en, ck: `_tur/${t.id}`, sem: semKat(t.f) }, [t.f, iki(t.ad).tr, iki(t.ad).en, t.ara], [iki(t.sinif).tr, iki(t.aciklama).tr], [iki(t.aciklama).en, iki(t.sinif).en], [iki(t.ad).tr, iki(t.ad).en]));
    tepkimeler(K).forEach((r) => ekle({ g: 'kimya', tl: 'Tepkime', ad: `${r.id} · ${r.denk}`, alt: iki(r.ad).tr, ck: `_tepkime/${r.id}` }, [r.denk, iki(r.ad).tr, iki(r.ad).en, r.id], [tipAd(r.tip), iki(r.aciklama).tr], [iki(r.aciklama).en], [iki(r.ad).tr]));
    donguler(K).forEach((d) => ekle({ g: 'kimya', tl: 'Çevrim', ad: iki(d.ad).tr, alt: iki(d.ad).en, ck: `_dongu/${d.id}` }, [iki(d.ad).tr, iki(d.ad).en, 'çevrim döngü cycle'], [iki(d.aciklama).tr], (d.adim || []).map((s) => iki(s.ne).tr)));
    czKars(K).forEach((y) => ekle({ g: 'kars', ad: y.baslik, alt: (y.sutun || []).map(sutunAd).join(' · '), ck: `_kars/=${y.id}`, kz: y.id }, [y.baslik, (y.sutun || []).map((s) => (typeof s === 'string' ? s : [s.tr, s.en]))], (y.satir || []).map((r) => [r.ad, r.h]), [(y.sec || []), (y.satir || []).map((r) => r.en)]));
    (K.kavramlar || []).forEach((k) => ((dilK(K, k.id) || {}).karsilastir || []).forEach((kr) => ekle({ g: 'kars', ad: kr.baslik || 'Karşılaştır', alt: k.ad, ck: `${k.id}/dil` }, [kr.baslik], (kr.sutun || []).map((s) => [s.en, s.tr]), (kr.sutun || []).map((s) => s.not))));
    const V = SV(K);
    if (V) {
      Object.entries(V.kavram || {}).forEach(([id, X]) => { const k = kavramBul(K, id); if (k) ekle({ g: 'sinav', ad: `${k.sembol} · ${k.ad}`, alt: kisalt(X.neden, 70), ck: `${id}/sinav`, kv: id, sn: X }, [k.ad, k.en], [X.neden], [X.bil, X.sorulus, X.tuzak]); });
      Object.entries(V.soru || {}).forEach(([sid, S]) => { const q = K.sorular[sid]; if (q) ekle({ g: 'sinav', ad: `${sid} · ${q.baslik}`, alt: kisalt(S.neden, 70), soru: sid, ana: sid, sn: S }, [sid, q.baslik], [S.neden, S.ipucu], [S.varyant]); });
    }
    const KK = new Map(); for (const t of P.keys()) KK.set(t, kokler(t));
    const IX = { D, P, V: [...P.keys()], KK, ES: esKur(K) };
    ARD.set(K.id, { anah, IX });
    return IX;
  }
  // bir sorgu belirtecinin dağarcıktaki karşılıkları: tam 1 · kök 0,85 · önek 0,72 · kök önek 0,62 (· w eş anlam katsayısı)
  function eslesen(IX, q, w, m = new Map()) {
    const koy = (v, k) => { k *= w; if (!(m.get(v) >= k)) m.set(v, k); };
    if (IX.P.has(q)) koy(q, 1);
    if (q.length < 3 && !/[^\x00-\x7f]/.test(q)) return m; // kısa belirteç (p, cn, et): yalnız tam
    const qk = kokler(q);
    for (const v of IX.V) {
      if (v === q) continue;
      const vk = IX.KK.get(v);
      if (qk.some((x) => vk.includes(x))) koy(v, 0.85);
      else if (q.length >= 3 && v.startsWith(q)) koy(v, 0.72);
      else if (qk.some((x) => x.length >= 4 && x !== q && v.startsWith(x))) koy(v, 0.62);
    }
    return m;
  }
  // yazım hatası: ilk harf aynı, uzaklık ≤ 1 (4–7 harf) ya da ≤ 2 (8+ harf)
  function bulanik(IX, q) {
    const m = new Map(), k = q.length >= 8 ? 2 : 1;
    for (const v of IX.V) { if (v[0] !== q[0] || Math.abs(v.length - q.length) > k || v.length < 3) continue; const d = mesafe(q, v, k); if (d <= k) m.set(v, d === 1 ? 0.5 : 0.4); }
    return m;
  }
  function esBul(IX, ifade) { const a = katla(ifade).replace(/\s+/g, ' ').trim(); const s = IX.ES.get(a); if (s) return [...s]; for (const k of kokler(a)) { const t = IX.ES.get(k); if (t) return [...t]; } return []; }
  // belge puanı: her sorgu belirteci için en iyi (kalite × alan ağırlığı) toplamı + ad / sembol / tür artısı; eksik belirteç cezası
  function puanla(IX, M, q) {
    const N = M.length, S = new Map();
    M.forEach((m, i) => { for (const [v, k] of m) { const L = IX.P.get(v); if (!L) continue; for (const x of L) { const d = (x / 3) | 0, p = k * ALAN_W[x % 3]; let s = S.get(d); if (!s) S.set(d, (s = new Float32Array(N))); if (p > s[i]) s[i] = p; } } });
    const qn = adNorm(q), qc = katla(q).replace(/\s+/g, ''), R = new Map();
    for (const [d, s] of S) {
      let top = 0, n = 0; for (const v of s) if (v > 0) { n++; top += v; }
      const o = IX.D[d];
      let p = top;
      if (o.adlar.some((a) => a === qn)) p += 5; else if (o.adp && o.adp.includes(qn)) p += 4; else if (o.adlar.some((a) => a.startsWith(qn))) p += 2.5; // ESZ4 F8: ad parçası tam («thickness, hypsometric equation») else if (qn.length > 2 && o.adlar.some((a) => a.includes(qn))) p += 1.2;
      if (o.sem && qc && (o.sem === qc || o.sem.split(/[=/·,()]/).includes(qc))) p += 6;
      p += GRUP_ON[o.g] || 0;
      R.set(d, { d, o, p: p * (n / N) ** 2, tam: n === N, n });
    }
    return R;
  }
  // arama: {L: [{o, p, tam}], E: vurgulanacak belirteçler, es: eş anlamla aranan ifadeler, duz: [[yazılan, düzeltme]]}
  /* ESZ3 E4 (3 Ara): «Formül · sembol» sonuçlarında aynı sembol + aynı ad TEK satır — başlık bir kez, altında «N bağlamda: …» (her bağlam ayrı bağ);
     öbür türlerde tam kopya (tür + ad + alt + hedef) bir kez. Sayaçlar (Tümü, tür grupları) birleşmiş listeden sayılır. */
  const arHedef = (o) => o.ck || o.ana || o.soru || o.en || '';
  function arBirlestir(L) {
    const out = [], H = new Map();
    for (const x of L) {
      const o = x.o, k = o.g === 'formul' ? `f|${katla(o.ad)}` : `${o.g}|${katla(o.ad)}|${katla(o.alt || '')}|${arHedef(o)}`, y = H.get(k);
      if (!y) { const z = o.g === 'formul' ? { ...x, bag: [x] } : x; H.set(k, z); out.push(z); continue; }
      if (o.g === 'formul' && !y.bag.some((b) => arHedef(b.o) === arHedef(o))) y.bag.push(x);
    }
    return out;
  }
  function araBul2(K, q) {
    const IX = araDizin2(K); let qt = [...new Set(toklar(q))].slice(0, 8);
    if (!qt.length) return { L: [], E: new Set(), es: [], duz: [] };
    const esKull = new Set(), duz = [];
    const Mtek = (t, yan) => {
      const m = eslesen(IX, t, 1);
      for (const a of esBul(IX, t)) if (!/\s/.test(a)) { const n0 = m.size; eslesen(IX, a, 0.85, m); if (m.size > n0 && !yan) esKull.add(a); }
      if (!yan && !m.size && t.length >= 4 && /\p{L}/u.test(t) && !/[/·\-.,]/.test(t)) { const f = bulanik(IX, t); if (f.size) { for (const [v, k] of f) m.set(v, k); duz.push([t, [...f.entries()].sort((a, b) => b[1] - a[1] || (IX.P.get(b[0]) || []).length - (IX.P.get(a[0]) || []).length)[0][0]]); } }
      return m;
    };
    let M = qt.map((t) => Mtek(t));
    /* ESZ4 F8 (3 Ara): İngilizce (ve Türkçe) yazım biçimleri.
       Tireli / bölülü belirteç (runge-kutta, stefan-boltzmann, mm/h) parçalarıyla da dizinde: parçaların hepsi eşleşiyorsa ya da bileşik hiç
       eşleşmiyorsa bileşik zorunlu değil (eşleştiği belgeye küçük ek puan); bir parça eşleşmiyorsa o parça düşer, bileşik taşır.
       Bitişik ↔ ayrık: zayıf eşleşen uzun sözcük iki dizin sözcüğüne bölünür (raingauges → rain gauges, doublemass → double mass);
       yan yana iki sözcüğün bitişiği dizinde varsa (base flow → baseflow, jet streak → jetstreak) o da denenir. Büyük / küçük harf katla()'da. */
    const bonus = [];
    {
      const at = new Set();
      qt.forEach((t, i) => {
        if (!/[/·\-.,]/.test(t)) return;
        const J = t.split(/[/·\-.,]+/).filter(Boolean).map((x) => qt.indexOf(x)); if (!J.length || J.some((j) => j < 0)) return;
        if (!M[i].size || J.every((j) => M[j].size)) { at.add(i); if (M[i].size) bonus.push(M[i]); } else J.forEach((j) => { if (!M[j].size) at.add(j); });
      });
      if (at.size && at.size < qt.length) { qt = qt.filter((_, i) => !at.has(i)); M = M.filter((_, i) => !at.has(i)); }
    }
    const R = puanla(IX, M, q), Eek = new Set();
    if (bonus.length) { const BD = new Set(); bonus.forEach((m) => m.forEach((k, v) => (IX.P.get(v) || []).forEach((x) => BD.add((x / 3) | 0)))); R.forEach((r, d) => { if (BD.has(d)) r.p += 1.5; }); }
    {
      const varMi = (x) => x.length >= 3 && (IX.P.has(x) || kokler(x).some((k) => k.length >= 3 && IX.P.has(k)));
      const bol = (t) => { let en = null, s = 0; for (let k = 3; k <= t.length - 3; k++) { const a = t.slice(0, k), b = t.slice(k), m = Math.min(a.length, b.length); if (m > s && varMi(a) && varMi(b)) { s = m; en = [a, b]; } } return en; };
      const alt = [];
      // bölme: eşleşmesi yok / yalnız yakın / pek az belgede (en çok 2) geçen bitişik sözcük
      const azMi = (m) => { const B = new Set(); for (const [v, k] of m) { if (k < 0.85) continue; for (const x of IX.P.get(v) || []) { B.add((x / 3) | 0); if (B.size > 2) return false; } } return true; };
      qt.forEach((t, i) => { if (t.length < 7 || !/^[a-z]+$/.test(t) || !azMi(M[i])) return; const b = bol(t); if (b) alt.push([[...qt.slice(0, i), ...b, ...qt.slice(i + 1)], t, b.join(' ')]); });
      for (let i = 0; i + 1 < qt.length; i++) { const j = qt[i] + qt[i + 1]; if (/^[a-z]+$/.test(j) && varMi(j)) alt.push([[...qt.slice(0, i), j, ...qt.slice(i + 2)], '', j]); }
      for (const [T, eski, yeni] of alt.slice(0, 4)) {
        const AM = T.map((t) => Mtek(t, true)); if (AM.some((m) => !m.size)) continue;
        let kat = false;
        for (const [d, r] of puanla(IX, AM, T.join(' '))) { if (!r.tam) continue; kat = true; const x = R.get(d); if (!x || !x.tam || x.p < r.p) R.set(d, r); }
        if (kat) { AM.forEach((m) => m.forEach((k, v) => { if (k >= 0.6) Eek.add(v); })); if (eski) { const di = duz.findIndex(([a]) => a === eski); if (di >= 0) duz[di] = [eski, yeni]; else duz.push([eski, yeni]); } } // yalnız bölmede «raingauges → rain gauges» notu
      }
    }
    // bütün ifadenin eş anlamları (su bütçesi ↔ water balance; tek sözcükte yalnız çok sözcüklü karşılıklar)
    for (const a of esBul(IX, q).filter((x) => qt.length > 1 || /\s/.test(x)).slice(0, 4)) {
      const at = [...new Set(toklar(a))]; if (!at.length) continue;
      const AM = at.map((t) => eslesen(IX, t, 0.85));
      let kat = false;
      for (const [d, r] of puanla(IX, AM, a)) { if (!r.tam) continue; kat = true; const x = R.get(d); if (!x || !x.tam || x.p < r.p) R.set(d, r); }
      if (kat) { esKull.add(a); AM.forEach((m) => m.forEach((k, v) => { if (k >= 0.6) Eek.add(v); })); }
    }
    // bitişik yazım (subutcesi, waterbalance): sonuç yoksa boşluksuz ad içinde ara
    if (!R.size) { const qc = katla(q).replace(/[^\p{L}\p{N}]+/gu, ''); if (qc.length >= 4) IX.D.forEach((o, d) => { if (o.adlar.some((a) => a.replace(/[^\p{L}\p{N}]+/gu, '').includes(qc))) R.set(d, { d, o, p: 2 + (GRUP_ON[o.g] || 0), tam: true, n: 1 }); }); }
    esiUygula(K, IX, q, R); // ESZ4 F2: eş ifadenin hedefi öne
    const E = new Set(Eek); M.forEach((m) => m.forEach((_, v) => E.add(v)));
    const L = [...R.values()].sort((a, b) => (b.tam - a.tam) || b.p - a.p);
    const tam = L.filter((x) => x.tam);
    return { L: arBirlestir(tam.length ? tam : L.filter((x) => x.n >= Math.ceil(qt.length / 2)).map((x) => ({ ...x, kismi: true }))), E, es: [...esKull].filter((a) => !qt.includes(a)).slice(0, 4), duz, qt };
  }
  // eski arayüzün çağırdığı ad (önizleme, sınamalar): yalnız belgeler
  const araBul = (K, q) => araBul2(K, q).L.map((x) => x.o);
  // ESZ4 F8: sonucun bağlı olduğu kavram(lar) — sınama için (kavram, parça, formül terimi, terim kartı, sözlük, hesap, sınav notu)
  function arKv(K, o) {
    if (o.kv) return [o.kv];
    if (o.tid) { const t = terimBul(K, o.tid); return ((t && t.bag) || {}).kavram || []; }
    if (o.g === 'sozluk') { const s = szBul(K, o.en); const L = (s && s.kavram) || []; if (L.length) return L; const e = enNorm(o.en); return (K.kavramlar || []).filter((k) => enNorm(k.en) === e).map((k) => k.id); }
    if (o.hs) { const h = hesapBul(K, o.hs); return (h && h.kavram) || []; }
    if (o.ck && /^_pusula\//.test(o.ck)) { const a = puAkis(K, o.ck.split('/')[1]); return (a && a.kavram) || []; }
    if (o.ck && !o.ck.startsWith('_')) return [o.ck.split('/')[0]];
    return [];
  }
  // sınama kancası (tools/dkm_test.cjs --o a): sorgu → ilk 10 sonuç özeti; dizin kurma süresi
  window.__dkAra = {
    ara: (kid, q) => { const K = (window.DK || {})[kid]; if (!K) return null; const A = araBul2(K, q); return { n: A.L.length, kismi: A.L.some((x) => x.kismi), es: A.es, duz: A.duz, L: A.L.slice(0, 10).map((x) => ({ g: x.o.g, ad: x.o.ad, ck: x.o.ck || '', ana: x.o.ana || '', p: Math.round(x.p * 100) / 100, kv: arKv(K, x.o), es: x.esn || '' })) }; },
    dizin: (kid) => { const K = (window.DK || {})[kid]; if (!K) return null; ARD.delete(kid); const t = performance.now(); const IX = araDizin2(K); return { ms: Math.round(performance.now() - t), belge: IX.D.length, sozcuk: IX.V.length, es: IX.ES.size }; },
    yukle: (kid) => yukle(kid).then((K) => terimYukle(K).then(() => terimTam(K)).then(() => esiYukle(K))).then(() => true),
    kopya: (kid) => { const K = (window.DK || {})[kid]; if (!K) return null; const L = araDizin2(K).D.map((o) => ({ o, p: 0 })), M = arBirlestir(L), F = M.filter((x) => x.bag && x.bag.length > 1); return { ham: L.length, birlesik: M.length, formulHam: L.filter((x) => x.o.g === 'formul').length, formulBirlesik: M.filter((x) => x.o.g === 'formul').length, cokBaglam: F.length, ornek: F.slice(0, 3).map((x) => `${x.o.ad} ×${x.bag.length}`) }; }, // ESZ3 E4
  };
  // vurgulu kesit: eşleşen sözcükler <mark>; ilk eşleşmenin çevresinden ~uz karakter
  function kesit(s0, E, uz = 170) {
    const s = String(s0 || ''); if (!s) return '';
    const W = [...s.matchAll(TOK)].filter((m) => { const f = katla(m[0]); return E.has(f) || f.split(/[/·\-.,]+/).some((x) => x.length > 1 && E.has(x)); });
    let bas = 0;
    if (W.length && W[0].index > 40 && s.length > uz) { bas = Math.max(0, W[0].index - 45); const b = s.indexOf(' ', bas); if (b > 0 && b < W[0].index) bas = b + 1; }
    const son = Math.min(s.length, bas + uz);
    let h = '', j = bas;
    for (const m of W) { if (m.index < bas) continue; if (m.index + m[0].length > son) break; h += kac(s.slice(j, m.index)) + `<mark>${kac(m[0])}</mark>`; j = m.index + m[0].length; }
    h += kac(s.slice(j, son));
    return (bas > 0 ? '…' : '') + h.trim() + (son < s.length ? '…' : '');
  }
  const kesitSec = (o, E, uz) => { for (const f of [1, 2, 0]) { const s = o.m[f]; if (s && [...s.matchAll(TOK)].some((m) => E.has(katla(m[0])))) return kesit(s, E, uz); } return kac(kisalt(o.m[1] || o.m[2] || '', uz || 140)); };
  const arSonOku = () => { try { return JSON.parse(oku('dk:arason') || '[]').filter((x) => typeof x === 'string').slice(0, 8); } catch (e) { return []; } };
  const arSonYaz = (q) => { const t = String(q || '').trim(); if (t.length < 2) return; sakla('dk:arason', JSON.stringify([t, ...arSonOku().filter((x) => x !== t)].slice(0, 8))); };
  // bulunamayan aramalar: yalnız bu cihazda (içerik tamamlamak için; dışa gönderilmez)
  const arYokOku = () => { try { const x = JSON.parse(oku('dk:arayok') || '[]'); return Array.isArray(x) ? x.filter((y) => y && typeof y.q === 'string').slice(0, 60) : []; } catch (e) { return []; } };
  const arYokYaz = (q, kid) => { const t = String(q || '').trim(); if (t.length < 3) return; const L = arYokOku(), i = L.findIndex((x) => katla(x.q) === katla(t) && x.k === kid); const x = i >= 0 ? L.splice(i, 1)[0] : { q: t, k: kid, n: 0 }; x.n++; x.t = Date.now(); sakla('dk:arayok', JSON.stringify([x, ...L].slice(0, 60))); };
  const arGorunum = () => !!ckDurum && /^_ara(\/|$)/.test(ckDurum.kPart || '');
  const esiNot = (m) => `<span class="ar-esn">“${kac(kisalt(m, 90))}” ifadesiyle eşleşti</span>`; // ESZ4 F2
  // ESZ5 D4: satırda terim dili önce (kavram: sembol · EN ad, TR soluk ikinci satırda; terim kartı: EN, TR ikinci)
  const arAdAlt = (o) => {
    if (terimDil() !== 'en' || !o.alt) return [o.ad, o.alt];
    if (o.g === 'kavram') { const i = o.ad.indexOf(' · '), s0 = i >= 0 ? o.ad.slice(0, i) : '', tr = i >= 0 ? o.ad.slice(i + 3) : o.ad; return [`${s0 ? `${s0} · ` : ''}${o.alt}`, tr]; }
    if (o.g === 'terim') { const j = o.alt.indexOf(' · '), en = j >= 0 ? o.alt.slice(0, j) : o.alt; return [en, `${o.ad}${j >= 0 ? o.alt.slice(j) : ''}`]; }
    return [o.ad, o.alt];
  };
  function araSatir(x, i, E, kid) {
    const o = x.o, B = x.bag && x.bag.length > 1 ? x.bag : null, [ad0, alt0] = arAdAlt(o), anA = x.an ? ` data-an="${kac(x.an)}"` : '', kK = ckDurum ? ckDurum.K : simdiK;
    if (B) { // E4: tek başlık, bağlamlar altında ayrı bağ
      const br = [...new Set(B.map((b) => b.o.br || ''))];
      // aynı ad iki bağlamda (kavram formülü + aynı adlı hesap aracı): kaynak türü yanında; yine aynıysa sıra numarası
      const ham = B.map((b) => (b.lab != null ? b.lab : `${b.o.bg || b.o.alt || ''}${b.o.hs ? ' · hesap aracı' : ''}`)), say = {}, sira = {};
      ham.forEach((t) => { say[t] = (say[t] || 0) + 1; });
      const bagl = (b, j) => { const t = ham[j], n = say[t] > 1 ? ` (${(sira[t] = (sira[t] || 0) + 1)})` : '', ad = `${b.o.hs ? sim('hesap') : b.lab != null ? sim(AR_GRUP_SIM[b.o.g] || 'tanim') : ''}${kesit(t, E, 70)}${n}`, bK = b.K || x.K; if (!b.o.ck && b.o.ana) return `<a class="ar-bg" href="#${kac(bK.id)}/${kac(b.o.ana)}"${bK === kK ? ` data-ana="${kac(b.o.ana)}"` : ''}>${ad}</a>`; return bK !== kK ? `<a class="ar-bg" href="#${kac(bK.id)}/k/${kac(b.o.ck)}">${ad}</a>` : ckBag(b.o.ck, ad, 'ar-bg'); };
      const kb = kyEkleDug(x, i); // ESZ4 F4
      return `<li class="ar-o ar-coklu${kb ? ' ar-kv' : ''}" data-bag="${B.length}"${anA}${x.tekil ? ` data-tekil="${x.tekil}"` : ''}><button type="button" class="ar-sat" data-i="${i}" aria-expanded="false"><span class="ar-t">${kac(o.tl || GRUP_AD[o.g] || '')}${kid ? ` · ${kac(kid)}` : ''}</span><span class="a">${kesit(ad0, E, 200)}</span>${x.esn ? esiNot(x.esn) : ''}<span class="b">${x.tekil && alt0 ? `${kesit(alt0, E, 90)} · ` : ''}${B.length} bağlamda${br.length === 1 && br[0] ? ` · ${kac(br[0])}` : ''}</span></button><p class="ar-bglr"><span class="yok">${B.length} bağlamda:</span> ${B.map(bagl).join('<span class="ar-ay" aria-hidden="true">·</span>')}</p><div class="ar-on" hidden></div>${kb}</li>`;
    }
    const kb = kyEkleDug(x, i); // ESZ4 F4: «⇄ Karşılaştırmaya ekle»
    return `<li class="ar-o${kb ? ' ar-kv' : ''}"${anA}><button type="button" class="ar-sat" data-i="${i}" aria-expanded="false"><span class="ar-t">${kac(o.tl || GRUP_AD[o.g] || '')}${kid ? ` · ${kac(kid)}` : ''}${o.sn ? snKil() : ''}</span><span class="a">${kesit(ad0, E, 200)}</span>${x.esn ? esiNot(x.esn) : ''}${alt0 ? `<span class="b">${kesit(alt0, E, 90)}</span>` : ''}<span class="ar-kesit">${kesitSec(o, E, 170)}</span></button><div class="ar-on" hidden></div>${kb}</li>`; // ⇄ düğmesi DOM'da sonda (.ar-sat'ın kardeşi .ar-on kalır: ara-balon.js E8 Ctrl + tık), CSS order ile sağ üstte
  }
  /* ---------- ETK4 SITE (27 Kas): arama sonuçlarında «Sitede» kümesi ----------
     ../ortak/ara-dizin.json (tools/ara_dizin.mjs): Akademi öğeleri (ders kartı, ispat, simülasyon, kavram, 3B şekil, canlı hava, araç),
     alt site çapaları (Harita Okulu, HEC-HMS Okulu, Brifing, CBS …), soru çözümü / sınav atölyesi konu başlıkları, ders notu bölümleri,
     alt site sayfaları. İlk kitap kümesinin altına en iyi 8 eşleşme; bağ ana pencerede açılır (gömülüde üst pencere). Dosya yoksa küme çıkmaz. */
  let SITE = null;
  const SITE_HARF = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
  const siteNorm = (s) => String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => SITE_HARF[c]).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  // TAM5 B1: ara-dizin.json (2 MB) bu pencerede TEK istek — ortak/ara-balon.js ve ortak/ara-kart.js ile ortak söz (window.__abVeriPay), veri salt okunur
  const dizinHam = () => { const P = (window.__abVeriPay = window.__abVeriPay || {}); return P['ara-dizin.json'] || (P['ara-dizin.json'] = fetch(new URL('../ortak/ara-dizin.json', location.href).href, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((j) => { if (!j) delete P['ara-dizin.json']; return j; })); };
  const siteYukle = () => SITE || (SITE = dizinHam().then((j) => ((j && j.o) || []).map(([tur, ad, kisa, url]) => ({ tur, ad, kisa, url, n: siteNorm(ad), k: siteNorm(kisa) }))).catch(() => []));
  function siteBul(L, q) {
    const qn = siteNorm(q), T = qn.split(' ').filter((x) => x.length >= 2);
    if (!T.length) return [];
    const kok = (t) => (t.length > 5 ? t.slice(0, Math.max(4, t.length - 2)) : t); // basit ek budama (yağışın → yağı…)
    const R = [];
    for (const x of L) {
      let p = 0;
      for (const t of T) { const k = kok(t); if (x.n.includes(t)) p += x.n.startsWith(t) || x.n.includes(' ' + t) ? 3 : 2; else if (x.n.includes(k)) p += 1.5; else if (x.k.includes(k)) p += 0.6; else { p = -1; break; } }
      if (p > 0) R.push([p + (x.n === qn ? 4 : 0) - x.n.length / 400, x]);
    }
    return R.sort((a, b) => b[0] - a[0]).slice(0, 8).map((y) => y[1]);
  }
  function siteEkle(q) {
    const s0 = String(q || '').trim(); if (s0.length < 2) return;
    siteYukle().then((L) => {
      if (!arGorunum() || araInp.value.trim() !== s0 || !L || !L.length) return;
      $$('.ar-site', ckIc).forEach((x) => x.remove());
      if (arTur) return; // tür süzgeci açıkken yalnız o tür
      const R = siteBul(L, s0); if (!R.length) return;
      const kok = new URL('../', location.href).href;
      const h = `<section class="ar-g ar-site" data-g="_site"><h3 class="ar-h">Sitede <span class="say">${R.length}</span></h3><ul class="ar-l ar-site-l">${R.map((x, i) => `<li${i >= AR_GRUP_N ? ' hidden' : ''}><a class="ar-site-sat" href="${kac(new URL(x.url, kok).href)}"><span class="ar-t">${kac(x.tur)}</span><span class="a">${kac(x.ad)}</span>${x.kisa ? `<span class="b">${kac(x.kisa)}</span>` : ''}</a></li>`).join('')}</ul>${R.length > AR_GRUP_N ? `<button type="button" class="kucuk ar-daha" data-g="_site" aria-label="${R.length - AR_GRUP_N} sonuç daha">${sim('dah')}+${R.length - AR_GRUP_N} daha</button>` : ''}</section>`;
      const ilk = $('.ar-g', ckIc);
      if (ilk) ilk.insertAdjacentHTML('afterend', h); else ckIc.insertAdjacentHTML('beforeend', h);
      if (arSon && arSon.K && arAcikG.q === `${arSon.K.id}|${s0}` && arAcikG.g.has('_site')) { $$('.ar-site-l > li', ckIc).forEach((x) => { x.hidden = false; }); const d = $('.ar-site > .ar-daha', ckIc); if (d) d.hidden = true; }
    });
  }
  window.__dkSite = { yukle: siteYukle, bul: (q) => siteYukle().then((L) => siteBul(L, q)) }; // sınama kancası
  function araTamYaz(K, q) {
    const V = SV(K), ipucu = 'Kavram, terim (TR ya da EN), formül, sembol (ΔS, CN, tc), birim (mm/h, hPa, dBZ), soru (S12) ya da çözüm adımı ara. Türkçe harf ve ek gerekmez; küçük yazım hataları da bulunur.';
    if (!katla(q).trim()) {
      const son = arSonOku(), yok = arYokOku().filter((x) => x.k === K.id);
      arSon = { K, q, L: [] };
      ckIc.innerHTML = `<p class="ck-not">${ipucu}</p>${son.length ? `<h3 class="ar-h">Son aramalar</h3><div class="ar-cipler">${son.map((x) => `<button type="button" class="kucuk ar-son" data-q="${kac(x)}">${kac(x)}</button>`).join('')}</div>` : ''}<h3 class="ar-h">Örnekler</h3><div class="ar-cipler">${[...(K.kavramlar || []).slice(0, 2).map((k) => k.ad), (K.kavramlar || [])[0] && K.kavramlar[0].en, (K.kavramlar || []).map((k) => k.sembol).find((s) => s && s.length <= 4), 'S1'].filter(Boolean).map((x) => `<button type="button" class="kucuk ar-son" data-q="${kac(x)}">${kac(x)}</button>`).join('')}</div>${yok.length ? `<details class="ar-yok"><summary>Bulunamayan aramaların · ${yok.length} <span class="yok">(yalnız bu cihazda)</span></summary><p class="yok">İçerik tamamlarken bakmak için tutulur; hiçbir yere gönderilmez.</p><ul>${yok.map((x) => `<li><button type="button" class="kucuk ar-son" data-q="${kac(x.q)}">${kac(x.q)}</button>${x.n > 1 ? ` <span class="yok">${x.n} kez</span>` : ''}</li>`).join('')}</ul><button type="button" class="kucuk ar-yok-sil">Listeyi temizle</button></details>` : ''}`;
      arKartDoldur(''); kpsYaz(K); // ESZ5 D3
      return;
    }
    // ESZ5 D3 (4 Ara): kapsam varsayılan «Tümü» (kitaptan bağımsız: tür gruplarında BÜTÜN kitapların sonuçları puan sırasıyla, eşitlikte bulunulan
    // kitap önde); aynı kavram TEK satır (arTekil: farklı kitap / tür bağlamları satırın altında); grup başına 5 satır + «+n daha»; en üstte ortak
    // cevap kartı (../ortak/ara-kart.js); ders + tür süzgeci «⚙ Süz» içinde; kapsam çipleri arama kutusunun altında (#ck-kapsam).
    const D = dersAl(K), KAT = [K.id, ...(window.DK_KATALOG || []).map((c) => c.id).filter((id) => id !== K.id)];
    arCapraz = D === 'tum';
    [K, D !== 'tum' && D !== K.id ? (window.DK || {})[D] : null].forEach((K2) => { // ESZ4 F2: eş ifadeler (bayraklı kitapta) gelince yeniden çiz
      if (K2 && ESI[K2.id] === undefined) esiYukle(K2).then((Le) => { if (Le && Le.length) arDurul(() => { if (arGorunum() && arSon && arSon.K === K && arSon.q === q && !$('#ck-ic .ar-on:not([hidden])')) arOlc(() => araTamYaz(K, q)); }); });
    });
    const AB = new Map(), bul = (id) => { if (!AB.has(id)) AB.set(id, araBul2(id === K.id ? K : window.DK[id], q)); return AB.get(id); };
    KAT.forEach((id) => { if (id === K.id || dersHazir(id)) bul(id); });
    const KS = D === 'tum' ? K : D === K.id ? K : dersHazir(D) ? window.DK[D] : null;
    const bos = { L: [], E: new Set(), es: [], duz: [], qt: [] }, A = KS ? bul(KS.id) : bos, L = [];
    const RB = A.L.map((x) => ({ ...x, K: KS }));
    const RO = D === 'tum' ? KAT.filter((id) => id !== K.id && AB.has(id)).flatMap((id) => AB.get(id).L.map((x) => ({ ...x, K: window.DK[id] }))) : [];
    // tam ad eşleşmesi (2) ve adın içinde bütün sorgu öbeği (1) önce (S2: «tam eşleşen önce»; eş anlam genişlemesi öbeği geçemez)
    const R = arTekil(arSirala([...RB, ...RO], q, K), K);
    const say = {}; R.forEach((x) => { say[x.o.g] = (say[x.o.g] || 0) + 1; });
    if (arTur && !say[arTur]) arTur = '';
    const eksik = KAT.filter((id) => !AB.has(id)), top = [...AB.values()].reduce((t, a) => t + a.L.length, 0);
    const etk = (x) => (x.K === K ? '' : dersAd(x.K.id));
    const cip = (id, ad, nn, ik, ek) => `<button type="button" class="kucuk ar-dc ar-kap${nn === 0 ? ' ar-dc-0' : ''}" data-ders="${kac(id)}"${ek} aria-pressed="${D === id}"${nn == null ? ' title="Sayı, ders yüklenince görünür"' : ''}>${sim(ik)}<span class="ar-dc-ad">${kac(ad)}</span><span class="say">${nn == null ? '…' : nn}</span></button>`;
    const cipler = `<div class="ar-ders" role="group" aria-label="Ders süzgeci">${cip('tum', 'Tüm dersler', eksik.length ? `${top}+` : top, 'raf', ' data-kap="tum"')}${KAT.map((id) => cip(id, dersAd(id), AB.has(id) ? AB.get(id).L.length : null, KITAP_SIM[id] || 'raf', id === K.id ? ' data-kap="bu"' : '')).join('')}</div>`;
    const ESR = arTur ? [] : R.filter((x) => x.esn), Rg = ESR.length ? R.filter((x) => !x.esn) : R; // ESZ4 F2: eş ifade kümesi en üstte
    // grup sırası: en iyi satırı en önde olan grup önce (sabit tür sırası değil)
    const gIlk = (g) => Rg.findIndex((x) => x.o.g === g);
    const gruplar = ARA_GRUP.filter(([g]) => Rg.some((x) => x.o.g === g) && (!arTur || arTur === g)).sort((a, b) => gIlk(a[0]) - gIlk(b[0])).map(([g, ad]) => [g, ad, Rg.filter((x) => x.o.g === g)]);
    const E = new Set([...A.E, ...(D === 'tum' ? [...AB.entries()].filter(([id]) => id !== K.id).flatMap(([, B]) => [...B.E]) : [])]);
    const hafif = D === 'tum' && eksik.length > 0 && !arTumIzin && dkHafif(); // TAM5 B1: dokunmatik / veri tasarrufu → öbür kitaplar dokununca
    const yuk = D !== 'tum' && !KS ? D : '', bekle = D === 'tum' ? (hafif ? [] : eksik) : yuk ? [yuk] : [];
    const turCip = R.length ? `<div class="ar-suz" role="group" aria-label="Türe göre süz"><button type="button" class="kucuk" data-tur="" aria-pressed="${!arTur}">${sim('dah')}Tümü <span class="say">${R.length}</span></button>${ARA_GRUP.filter(([g]) => say[g]).map(([g, ad]) => `<button type="button" class="kucuk" data-tur="${g}" aria-pressed="${arTur === g}">${sim(AR_GRUP_SIM[g] || 'tanim')}${ad} <span class="say">${say[g]}</span></button>`).join('')}</div>` : '';
    const suzN = (D !== 'tum' ? 1 : 0) + (arTur ? 1 : 0);
    let h = `<div class="ar-ust">${kyTepsiHTML()}${GOMULU ? `<div class="ar5-suz-sat">${arSuzDugHTML(suzN)}</div>` : ''}<div class="ar-suz-pan" id="ar-suz-pan"${arSuzAcik ? '' : ' hidden'}>${cipler}${turCip}</div></div><div class="ar5-ozet"><p class="ar-ozet">${yuk ? `<b>${kac(dersAd(yuk))}</b> yükleniyor…` : `<b>${R.length}</b> sonuç${D === 'tum' && eksik.length && !hafif ? ' <span class="yok">(öbür dersler yükleniyor)</span>' : ''}${A.L.some((x) => x.kismi) ? ' <span class="yok">(kısmi eşleşme: sözcüklerin bir kısmı)</span>' : ''}`}</p></div>`;
    if (A.es.length) h += `<p class="ar-bilgi">Eş anlamlarıyla da arandı: ${A.es.map((x) => `<b>${kac(x)}</b>`).join(' · ')}</p>`;
    if (A.duz.length && R.length) h += `<p class="ar-bilgi">Yazım hoşgörüsü: ${A.duz.map(([a, b]) => `«${kac(a)}» → <b>${kac(b)}</b>`).join(' · ')}</p>`;
    const G = {}, grupHTML = (g, ad, l, sinif = '') => { G[g] = l.map((x) => { L.push(x); return L.length - 1; }); const n = arTur ? 40 : AR_GRUP_N; return `<section class="ar-g${sinif}" data-g="${g}"><h3 class="ar-h">${ad} <span class="say">${l.length}</span></h3><ul class="ar-l">${G[g].slice(0, n).map((i) => araSatir(L[i], i, E, etk(L[i]))).join('')}</ul>${l.length > n ? `<button type="button" class="kucuk ar-daha" data-g="${g}" aria-label="${l.length - n} sonuç daha">${sim('dah')}+${l.length - n} daha</button>` : ''}</section>`; };
    const OB = hafif ? arOburHTML(K, q, eksik) : null, qa = adNorm(q);
    const obOnce = !!(OB && OB.kesin && R.length && !R.some((x) => (x.o.adlar || []).includes(qa) || (x.o.adp || []).includes(qa)));
    if (obOnce) h += OB.h;
    if (ESR.length) h += grupHTML('_es', 'Eş ifadeyle', ESR, ' ar-es');
    h += gruplar.map(([g, ad, l]) => grupHTML(g, ad, l)).join('');
    if (OB && !obOnce) h += `${R.length ? '' : `<p class="ar-bilgi">«${kac(q)}» <b>${kac(dersAd(K.id))}</b> kitabında yok; öbür kitaplarda:</p>`}${OB.h}`;
    if (R.length && !RB.length && D !== 'tum') h += `<p class="ar-bilgi">«${kac(q)}» <b>${kac(dersAd((KS || K).id))}</b> kitabında yok; öbür kitaplarda:</p>`;
    if (!R.length && !yuk && !(D === 'tum' && eksik.length)) {
      const oneri = arOneri(KS || K, q, A);
      h += `<div class="ar-bos"><p><b>«${kac(q)}»</b> ${D === 'tum' ? 'hiçbir kitapta' : `<b>${kac(dersAd((KS || K).id))}</b> kitabında`} bulunamadı.</p>${oneri}${D === 'tum' ? '' : `<p><button type="button" class="kucuk ar-dc ar-dc-tek" data-ders="tum">${sim('raf')}<span>Tüm derslerde ara</span></button></p>`}<p class="yok">Bu arama «bulunamayan aramalar» listesine eklenir (yalnız bu cihazda; içerik tamamlamak için).</p></div>`;
      clearTimeout(arYokZaman); arYokZaman = setTimeout(() => { if (arGorunum() && araInp.value.trim() === String(q).trim()) arYokYaz(q, (KS || K).id); }, 1500);
    }
    // seçili ders / tüm dersler yüklenmemişse yükle → aynı arama hâlâ açıksa yeniden çiz; değilse sayılar arka planda
    if (bekle.length) {
      const yap = () => dersHazirla(bekle, () => dersSayYaz()).then(() => { if (arGorunum() && arSon && arSon.K === K && arSon.q === q && dersAl(K) === D && !$('#ck-ic .ar-on:not([hidden])')) araTamYaz(K, q); });
      clearTimeout(arTumZ);
      if (D === 'tum') { arTumZ = setTimeout(() => { if (arGorunum() && arSon && arSon.K === K && arSon.q === q) yap(); }, arTumHemen ? 0 : 900); arTumHemen = false; } // ESZ5 D3: «Tümü» varsayılan → arama durulunca
      else yap();
    } else if (eksik.length && !dersArkaS && matchMedia('(pointer:fine)').matches && !((navigator.connection || {}).saveData)) {
      // arama durulunca (1,5 sn) — yazarken yükleme / dizin kurma araya girmez
      dersArkaS = new Promise((ok) => setTimeout(ok, 1500)).then(() => (arGorunum() ? dersHazirla(KAT.filter((id) => !dersHazir(id) && id !== K.id), () => dersSayYaz()) : null)).then(() => { dersArkaS = null; });
    }
    arSon = { K, KS: KS || K, q, L, E, G };
    const odakD = document.activeElement && document.activeElement.matches && document.activeElement.matches('#ck-ic .ar-ders .ar-dc') ? document.activeElement.dataset.ders : null;
    arKartEl.remove(); // kalıcı kart öğesi yeniden çizimde silinmesin (aynı sorguda kart yeniden basılmaz, titremez)
    ckIc.innerHTML = h;
    $('.ar5-ozet', ckIc).before(arKartEl);
    if (arAcikG.q === `${K.id}|${q}`) arAcikG.g.forEach((gg) => { const d = $(`.ar-g[data-g="${gg}"] .ar-daha`, ckIc); if (d && !d.hidden) d.click(); });
    if (odakD) { const b = $(`.ar-ders .ar-dc[data-ders="${odakD}"]`, ckIc); if (b) b.focus({ preventScroll: true }); } // yeniden çizimde odak çipte kalır
    kpsYaz(K); arKartDoldur(q);
    siteEkle(q);
  }
  // sonuç yoksa: yazım düzeltmesi + adı en çok benzeyen kavram / terim / sözlük girdileri
  function arOneri(K, q, A) {
    const IX = araDizin2(K), qk = katla(q).replace(/\s+/g, ' ').trim();
    const duz = A.duz.length ? A.qt.map((t) => (A.duz.find(([a]) => a === t) || [t, t])[1]).join(' ') : '';
    const tri = (s) => { const t = `  ${s} `, S = new Set(); for (let i = 0; i < t.length - 2; i++) S.add(t.slice(i, i + 3)); return S; };
    const qs = tri(qk);
    const benz = IX.D.filter((o) => ['terim', 'kavram', 'sozluk', 'formul'].includes(o.g)).map((o) => { let b = 0; for (const a of o.adlar) { const s = tri(a); let n = 0; for (const x of qs) if (s.has(x)) n++; b = Math.max(b, n / (qs.size + s.size - n || 1)); } return [o, b]; }).filter(([, b]) => b > 0.18).sort((a, b) => b[1] - a[1]).slice(0, 6);
    return `${duz && duz !== qk ? `<p>Bunu mu demek istedin: <button type="button" class="kucuk ar-son" data-q="${kac(duz)}">${kac(duz)}</button></p>` : ''}${benz.length ? `<p class="yok">Yakın adlar:</p><div class="ar-cipler">${benz.map(([o]) => `<button type="button" class="kucuk ar-son" data-q="${kac(o.ad.replace(/^.*? · /, ''))}">${kac(o.ad)}</button>`).join('')}</div>` : ''}`;
  }
  // önizleme: tanım / formül / ilk adımlar / bağlar — yerinde açılır
  function araOnizle(K, o) {
    const ayni = K === simdiK, kb = ayni ? '' : K.id;
    const dug = (ad, veri, sinif = 'kucuk') => `<button type="button" class="${sinif} ar-eylem" ${veri}>${ad}</button>`;
    const ckDug = (ck) => dug('Çekmecede aç', `data-ar="ck" data-ck2="${kac(ck)}" data-kb="${kac(kb)}"`);
    const akDug = (h, ad = 'Akışta göster') => dug(ad, `data-ar="ak" data-h="${kac(h)}" data-kb="${kac(kb)}"`, 'kucuk ar-ak');
    const krDug = (id) => (ayni ? dug('＋ Karşılaştır', `data-ar="kr" data-kv="${kac(id)}"`) : '');
    let h = '';
    if (o.g === 'terim') {
      const t = terimBul(K, o.tid);
      if (t && TV[K.id] && !TV[K.id].tam) terimTam(K);
      if (t) { const f = (t.formul || []).find((x) => x && x.s != null), tv = TV[K.id]; h += terimKartHTML(K, t, true).replace(/<p class="ar-dug">[\s\S]*$/, ''); if (f && tv) h += `<div class="ar-formul" data-ab-terim="${kac(t.id)}">${tv.svg[f.s] || ''}</div>${f.rol ? `<p class="ar-terim">${kac(f.rol)}</p>` : ''}`; if (t.ornek && t.ornek.metin) h += `<p class="ar-terim"><b>Örnek:</b> ${kac(kisalt(t.ornek.metin, 200))}</p>`; }
      return h + `<p class="ar-dug">${ckDug(o.ck)}</p>`;
    }
    if (o.g === 'parca' || o.g === 'konu' || o.g === 'kimya') {
      h += `<p>${kesitSec(o, (arSon && arSon.E) || new Set(), 320)}</p>`;
      return h + `<p class="ar-dug">${o.ck ? ckDug(o.ck) : ''}${o.ana ? akDug(o.ana, o.g === 'konu' ? 'Konu sayfasını aç' : 'Akışta göster') : ''}${o.kv && o.g === 'parca' ? ckDug(`${o.kv}/tanim`).replace('Çekmecede aç', 'Kavramın tanımı') : ''}</p>`;
    }
    if (o.kv && (o.g === 'kavram' || o.g === 'formul' || o.g === 'sinav')) {
      const k = kavramBul(K, o.kv), P = (k.parcalar || {}).formul;
      const t = o.tsem && P ? (P.terimler || []).find((x) => x.sembol === o.tsem) : null;
      h += `<p>${kac(kisalt(duzMetin(((k.parcalar || {}).tanim || {}).html), 320))}</p>`;
      if (P && P.tex != null) h += `<div class="ar-formul" data-tex="${P.tex}"></div>`;
      if (t) h += `<p class="ar-terim"><b>${kac(t.sembol)}</b> — ${kac(t.ad)}${t.birim ? ` · <span class="yok">${kac(t.birim)}</span>` : ''}${t.anlam ? `<br>${kac(kisalt(duzMetin(t.anlam), 200))}` : ''}</p>`;
      else if (P && (P.terimler || []).length) h += `<p class="ar-terimler">${P.terimler.slice(0, 6).map((x) => `<span><b>${kac(x.sembol)}</b> ${kac(x.ad)}</span>`).join('')}</p>`;
      if (o.sn) h += `<p class="ar-sn">${snNokta(o.sn.olasilik)} ${kac(o.sn.neden || '')}</p>${snUl((o.sn.bil || []).slice(0, 3))}`;
      if ((k.sorular || []).length) h += `<div class="ar-cipler">${k.sorular.slice(0, 8).map((s) => dug(kac(s), `data-ar="ak" data-h="${kac(`${s}`)}" data-kb="${kac(kb)}"`, 'kucuk ar-ak ar-sq')).join('')}</div>`;
      h += `<p class="ar-dug">${ckDug(o.ck)}${krDug(k.id)}</p>`;
    } else if (o.soru) {
      const q = K.sorular[o.soru], A = oynAdimlar(K, q);
      if (o.g === 'adim') {
        const C = czSoru(K, q.id), a = o.oyn && C ? C.adim[o.adim] : null, r = !a ? ((q.rehber || {}).adimlar || [])[o.adim] : null;
        h += a ? `${a.kesin ? `<p class="isr-bas">${isr('kesin')}</p>` : ''}<p class="oyn-ne">${kac(a.ne)}</p>${a.islem ? `<div class="oyn-islem">${kac(a.islem)}</div>` : ''}${a.sonuc ? `<p class="oyn-sonuc">${isr('sonuc')}<b>${kac(a.sonuc)}</b></p>` : ''}${a.neden ? `<p><span class="oyn-et">Neden</span> ${kac(a.neden)}</p>` : ''}`
          : r ? `<p class="oyn-ne"><b>${kac(r.kisa)}</b> · ${r.ne || ''}</p>${r.sonuc ? `<p class="oyn-sonuc">${isr('sonuc')}<b>${r.sonuc}</b></p>` : ''}` : '';
        h += `<p class="ar-dug">${akDug(`${q.id}/${o.oyn ? 'o' : 'a'}${o.adim + 1}`, 'Bu adımı akışta göster')}</p>`;
      } else {
        h += `<p>${kac(kisalt(duzMetin(q.soru), 300))}</p>`;
        if (o.sn) h += `<p class="ar-sn">${snNokta(o.sn.olasilik)} ${kac(o.sn.neden || '')}${o.sn.ipucu ? ` · <b>İlk adım:</b> ${kac(o.sn.ipucu)}` : ''}</p>`;
        if (A.length && !A[0].html) h += `<ol class="ar-adim">${A.slice(0, 2).map((a) => `<li>${a.bas ? `<b>${a.bas}</b> · ` : ''}${a.ne}${a.sonuc ? ` → <b>${a.sonuc}</b>` : ''}</li>`).join('')}</ol>`;
        h += `<p class="ar-dug">${akDug(q.id, 'Soruyu akışta aç')}${A.length ? akDug(`${q.id}/o0`, 'Adım adım çöz') : ''}</p>`;
      }
    } else if (o.g === 'sozluk') {
      h += szKart(K, szBul(K, o.en), o.en).replace(/<a [^>]*data-ck="[^"]*"[^>]*>/g, '<span class="ar-pas">').replace(/<\/a>/g, '</span>');
      h += `<p class="ar-dug">${ckDug(o.ck)}</p>`;
    } else if (o.hs) {
      const hh = hesapBul(K, o.hs);
      h += hh && hh.tur !== 'eklenti' ? `<div class="hs-formul">${formulHTML(hh)}</div>` : hh && hh.aciklama ? `<p>${kac(iki(hh.aciklama).tr)}</p>` : '';
      h += `<p class="ar-dug">${ckDug(o.ck)}</p>`;
    } else if (o.g === 'kars') {
      const y = o.kz ? czKars(K).find((z) => z.id === o.kz) : null;
      if (y) h += `<p><b>${(y.sutun || []).map((s) => kac(sutunAd(s))).join(' · ')}</b></p>${snUl((y.sec || []).slice(0, 3))}`;
      h += `<p class="ar-dug">${ckDug(o.ck)}</p>`;
    } else h += `<p class="ar-dug">${ckDug(o.ck)}</p>`;
    return h;
  }
  document.addEventListener('click', (e) => {
    if (!arGorunum()) return;
    const b = e.target.closest('#ck-ic .ar-obur-yuk, #ck-ic .ar-sat, #ck-ic .ar-son, #ck-ic .ar-daha, #ck-ic .ar-dc, #ck-ic .ar-eylem, #ck-ic .ar-suz button, #ck-ic .ar-yok-sil'); if (!b || !arSon) return;
    e.preventDefault(); e.stopPropagation();
    if (b.classList.contains('ar-son')) { araInp.value = b.dataset.q; araSuz(); if (ckMod() !== 'alt') araInp.focus(); return; }
    if (b.classList.contains('ar-yok-sil')) { sakla('dk:arayok', JSON.stringify(arYokOku().filter((x) => x.k !== arSon.K.id))); araTamYaz(arSon.K, ''); return; }
    if (b.closest('.ar-suz')) { arTur = b.dataset.tur || ''; araTamYaz(arSon.K, araInp.value); return; }
    if (b.classList.contains('ar-dc')) { arDersSec(b.dataset.ders, true); return; } // ESZ4 F10
    if (b.classList.contains('ar-obur-yuk')) { arTumIzin = true; arTumHemen = true; araTamYaz(arSon.K, araInp.value); return; } // TAM5 B1
    if (b.classList.contains('ar-daha')) {
      const g = b.dataset.g, ul = $(`.ar-g[data-g="${g}"] .ar-l`, ckIc), var_ = $$('.ar-sat', ul).map((x) => +x.dataset.i);
      if (arAcikG.q !== `${arSon.K.id}|${arSon.q}`) arAcikG = { q: `${arSon.K.id}|${arSon.q}`, g: new Set() }; arAcikG.g.add(g);
      if (g === '_site') { $$('li', ul).forEach((x) => { x.hidden = false; }); b.hidden = true; return; } // Sitede: satırlar hazır, yalnız gizli
      if (arSon.G && arSon.G[g]) { ul.insertAdjacentHTML('beforeend', arSon.G[g].filter((i) => !var_.includes(i)).map((i) => araSatir(arSon.L[i], i, arSon.E, arSon.L[i].K === arSon.K ? '' : dersAd(arSon.L[i].K.id))).join('')); b.hidden = true; return; } // ESZ5 D3
      ul.insertAdjacentHTML('beforeend', arSon.L.map((x, i) => [x, i]).filter(([x, i]) => (g === '_obur' ? x.K !== arSon.KS : x.o.g === g && x.K === arSon.KS && !(x.esn && !arTur)) && !var_.includes(i)).map(([x, i]) => araSatir(x, i, arSon.E, x.K === arSon.K ? '' : dersAd(x.K.id))).join(''));
      b.hidden = true; return;
    }
    if (b.classList.contains('ar-sat')) {
      const x = arSon.L[+b.dataset.i], on = b.parentElement.querySelector(':scope > .ar-on'); if (!x || !on) return;
      const ac = on.hidden;
      if (ac && !on.childElementCount) { on.innerHTML = araOnizle(x.K, x.o); texDoldur(on, x.K); glifDuzelt(on); }
      on.hidden = !ac; b.setAttribute('aria-expanded', String(ac));
      if (ac) arSonYaz(araInp.value);
      return;
    }
    // eylemler
    const k = b.dataset.ar, kb = b.dataset.kb;
    arSonYaz(araInp.value);
    if (k === 'kr') { sepetEkle(simdiK, b.dataset.kv); return; }
    if (kb) { location.hash = k === 'ck' ? `#${kb}/k/${b.dataset.ck2}` : `#${kb}/${b.dataset.h}`; return; }
    if (k === 'ck') location.hash = `#${ckDurum.onEk}/k/${b.dataset.ck2}`;
    else if (k === 'ak') anaGit(`#${ckDurum.K.id}/${b.dataset.h}`, true);
  }, true);
  function araCk(K, q, ayni) {
    kirintiYaz(K, [['Ara', null]]);
    $('#ck-baslik').innerHTML = `Ara<small>kavram · soru · çözüm adımı · terim · formül · hesap${SV(K) ? ' · sınav notu' : ''} · ders süzgeci</small>`;
    $('#ck-sira').innerHTML = ''; $('#ck-sekme').innerHTML = ustSekme(K, '');
    if (araInp.value !== q) araInp.value = q;
    araKapat();
    arIsit(K);
    if (ayni) return;
    araTamYaz(K, q);
    if (terimVar(K) && !TV[K.id]) terimYukle(K).then(() => { if (arGorunum() && ckDurum.K === K) araTamYaz(K, araInp.value); });
  }
  function araAc() {
    const K = simdiK; if (!K) return;
    if (!arGorunum()) location.hash = `#${ckDurum ? ckDurum.onEk : anaOnEk(K)}/k/_ara${araInp.value.trim() ? '/' + araInp.value.trim() : ''}`;
    setTimeout(() => { araInp.focus(); araInp.select(); }, 80);
  }
  document.addEventListener('keydown', (e) => {
    if (!simdiK || e.altKey) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); araAc(); return; }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { e.preventDefault(); araAc(); }
  });

  // _ara görünümünde ↓ ilk sonuca; sonuçlarda ↑ ↓ gezinme
  ckIc.addEventListener('keydown', (e) => {
    if (!arGorunum() || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    const S = $$('.ar-sat', ckIc), i = S.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); const j = i + (e.key === 'ArrowDown' ? 1 : -1);
    if (j < 0) araInp.focus(); else if (S[j]) S[j].focus();
  });

  /* ---------- ETK Ö6 (26 Kas): kavram karşılaştırma ----------
     «＋ Karşılaştır» kavram çekmecesinde, atlas satırında ve arama önizlemesinde → çekmecenin altında sepet (2–4 kavram, dk:sepet:<kitap>)
     → #…/k/_kars/<a>~<b>[~<c>~<d>]: sütun başına kavram; satırlar sembol, İngilizce, tanımın ilk maddesi, formül, birim, ne zaman,
     sorular, sınav olasılığı (kilit açıksa). Seçilenleri içeren hazır karşılaştırma (cozum.kars) üstte. Telefonda satır yığını. */
  const SEPET_EN = 4;
  const sepetOku = (kid) => { try { const x = JSON.parse(oku(`dk:sepet:${kid}`) || '[]'); return Array.isArray(x) ? x.filter((y) => typeof y === 'string').slice(0, SEPET_EN) : []; } catch (e) { return []; } };
  const sepetYaz = (kid, L) => sakla(`dk:sepet:${kid}`, JSON.stringify(L.slice(0, SEPET_EN)));
  const sepetEl = document.createElement('div');
  sepetEl.className = 'sepet'; sepetEl.id = 'sepet'; sepetEl.hidden = true; sepetEl.setAttribute('aria-label', 'Karşılaştırma sepeti');
  ck.append(sepetEl);
  function sepetYazdir() {
    if (KS_YENI) { sepetEl.hidden = true; return; } // ETK7-B: eski sepet yerine seçim kartı
    const K = ckDurum && ckDurum.K; if (!K) { sepetEl.hidden = true; return; }
    const L = sepetOku(K.id).map((id) => kavramBul(K, id)).filter(Boolean);
    sepetEl.hidden = !L.length;
    if (!L.length) { sepetEl.innerHTML = ''; return; }
    sepetEl.innerHTML = `<span class="sepet-et">Karşılaştır</span><span class="sepet-l">${L.map((k) => `<span class="sepet-cip" title="${kac(k.ad)}"><b>${kac(k.sembol)}</b><span class="sepet-ad">${kac(kisalt(k.ad, 22))}</span><button type="button" class="sepet-x" data-kv="${kac(k.id)}" aria-label="Sepetten çıkar: ${kac(k.ad)}">×</button></span>`).join('')}</span><span class="sepet-dug">${L.length >= 2 ? ckBag(`_kars/${L.map((k) => k.id).join('~')}`, `Yan yana (${L.length})`, 'dugme sepet-git') : `<span class="yok sepet-not">bir kavram daha seç</span>`}<button type="button" class="kucuk sepet-sil">Temizle</button></span>`;
  }
  function sepetEkle(K, id) {
    if (!K || !kavramBul(K, id)) return;
    const L = sepetOku(K.id), i = L.indexOf(id);
    if (i >= 0) L.splice(i, 1); else { L.push(id); if (L.length > SEPET_EN) L.shift(); }
    sepetYaz(K.id, L); sepetYazdir();
    $$('.kr-ekle', ck).forEach((b) => { if (b.dataset.kv) b.setAttribute('aria-pressed', String(L.includes(b.dataset.kv))); });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.kr-ekle, .sepet-x, .sepet-sil'); if (!b || !ckDurum) return;
    e.preventDefault();
    if (KS_YENI && b.classList.contains('kr-ekle')) { if (b.dataset.kv) location.hash = `#${ckDurum.onEk}/k/_kars/+${b.dataset.kv}`; return; } // ETK7-B
    if (b.classList.contains('sepet-sil')) { sepetYaz(ckDurum.K.id, []); sepetYazdir(); $$('.kr-ekle', ck).forEach((x) => x.setAttribute('aria-pressed', 'false')); return; }
    sepetEkle(ckDurum.K, b.dataset.kv);
  });
  const krEkleDug = (K, k, mini) => `<button type="button" class="kr-ekle${mini ? ' kr-mini' : ' kucuk'}" data-kv="${kac(k.id)}" ${mini ? `aria-label="Karşılaştır: ${kac(k.ad)} neyle?" title="Karşılaştır: bunu neyle?"` : ''}>${mini ? '＋' : 'Karşılaştır…'}</button>`;
  const ilkMadde = (k) => { const h = String(((k.parcalar || {}).tanim || {}).html || ''); const m = /<li[^>]*>([\s\S]*?)<\/li>/.exec(h) || /<p[^>]*>([\s\S]*?)<\/p>/.exec(h); return kisalt(duzMetin(m ? m[1] : h).replace(/^(Tanım|Tanim)\s*:\s*/u, '').replace(/\s*\(\s*[,;:·=]?\s*\)/g, '').replace(/\s+([,.;:])/g, '$1').replace(/\s{2,}/g, ' ').trim(), 170); }; // TAM5 B5: boş () yok
  const kvTerim = (k) => { const T = (((k.parcalar || {}).formul || {}).terimler) || []; return T.find((t) => t.sembol === k.sembol) || T[0] || null; };
  const neZamanSn = (K, k) => { const X = snKv(K, k.id); return !!(X && (X.sorulus || []).length); }; // ESZ3 E6: metin parolalı katmandan
  const neZaman = (K, k) => { const X = snKv(K, k.id); if (X && (X.sorulus || []).length) return X.sorulus[0]; const t = duzMetin(((k.parcalar || {}).tanim || {}).html); const c = t.split(/(?<=[.;])\s+/).find((x) => /kullan|seçil|uygula|gerekir/i.test(x)); return c ? kisalt(c, 170) : ''; };
  function karsOzelHTML(K, ids) {
    const L = ids.map((id) => kavramBul(K, id)).filter(Boolean), V = SV(K);
    if (L.length < 2) return `<p class="yok">Karşılaştırmak için en az iki kavram seç (atlasta ya da kavram çekmecesinde «＋ Karşılaştır»).</p>`;
    const sat = [['Sembol', (k) => `<b class="kz-sem">${kac(k.sembol)}</b>`], ['İngilizce', (k) => `<span lang="en">${kac(k.en || '—')}</span>`], ['Tanım', (k) => kac(ilkMadde(k) || '—')],
      ['Formül', (k) => { const P = (k.parcalar || {}).formul; return P && P.tex != null ? `<div class="kz-formul" data-tex="${P.tex}"></div>` : '—'; }],
      ['Birim', (k) => { const t = kvTerim(k); return t && t.birim ? kac(t.birim) : '—'; }], ['Ne zaman?', (k) => kac(neZaman(K, k) || '—') + (neZamanSn(K, k) ? snKil() : '')],
      ['Sorular', (k) => ((k.sorular || []).length ? `<span class="kz-sq">${k.sorular.slice(0, 6).map((s) => soruCip(K, s)).join('')}</span>` : '—')],
      ...(V ? [['Sınav olasılığı', (k) => { const X = snKv(K, k.id); return X ? `${snKil()}${snNokta(X.olasilik)}${X.neden ? `<span class="kz-en">${kac(kisalt(X.neden, 90))}</span>` : ''}` : '—'; }]] : [])];
    const hazir = czKars(K).map((x) => [x, (x.kavram || []).filter((id) => ids.includes(id)).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).map(([x]) => x);
    return `${hazir.length ? `<section class="kz-hazir"><h3>Hazır karşılaştırma: ${kac(hazir[0].baslik)}</h3>${karsHazirHTML(K, hazir[0])}${hazir.length > 1 ? `<p class="ilgili"><span class="yok">Öbür hazırlar:</span> ${hazir.slice(1, 4).map((x) => ckBag(`_kars/=${x.id}`, kac(x.baslik), 'soru-bag')).join('')}</p>` : ''}</section>` : ''}
      <h3>Seçtiğin kavramlar yan yana</h3>${karsTabloHTML(L.map((k) => `${ckBag(`${k.id}/tanim`, `${kac(k.sembol)} · ${tIkinci(k.ad, k.en) ? tAdA(k.ad, k.en) : kac(k.ad)}`, 'kz-kv')}`), L.map((k) => `${k.sembol} · ${k.ad}`), sat.map(([ad, f]) => ({ ad: kac(ad), h: L.map(f) })))}`;
  }

  /* ---------- ETK7-B (ETK6-3) KARŞILAŞTIR: «Bunu neyle karşılaştıralım?» seçim kartı + hizalı sonuç ----------
     Giriş: kavram çekmecesi «⋯ → Karşılaştır…» ve «＋» düğmeleri (atlas / liste / arama önizlemesi) → #…/k/_kars/+<kavram>[~<seçili>…].
     Kart: temel kavram + hazır karşılaştırmalar + önerilen (bağlı kavram, ortak soru, aynı bölüm) + arama; en çok 3 ek seçim (çipler)
     → tek belirgin düğme «Karşılaştır (n)» → #…/k/_kars/<a>~<b>[~<c>~<d>] (eski adresler aynen çalışır). Sonuç: masada hizalı sütunlar,
     dar alanda (telefon, dar çekmece) yana gezilen kartlar; satırlar Tanım · Formül · Birim · Ne zaman? · Fark (+ Sorular, Sınav
     olasılığı); hepsinde aynı olan satır soluk («hepsinde aynı»), farklı satır vurgulu. «Değiştir» kartı aynı seçimle açar, «Kapat»
     temel kavrama döner. Eski sepet gösterilmez (dk:sepet okunmaz). Kanca window.__dkKars. */
  const KS_YENI = true, KS_EN = 3;
  const ksNorm = (s) => String(s || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
  function ksOneriler(K, ana) {
    const a = kavramBul(K, ana); if (!a) return [];
    const M = new Map(), ekle = (id, neden) => { if (id === ana || !kavramBul(K, id)) return; const x = M.get(id); if (x) { if (!x.includes(neden)) x.push(neden); } else M.set(id, [neden]); };
    czKars(K).filter((x) => (x.kavram || []).includes(ana)).forEach((x) => (x.kavram || []).forEach((id) => ekle(id, 'hazır karşılaştırmada')));
    (a.bag || []).forEach((id) => ekle(id, 'bağlı kavram'));
    (K.kavramlar || []).forEach((k) => { if ((k.bag || []).includes(ana)) ekle(k.id, 'bağlı kavram'); });
    const sq = new Set(a.sorular || []);
    (K.kavramlar || []).forEach((k) => { if ((k.sorular || []).some((s) => sq.has(s))) ekle(k.id, 'ortak soru'); });
    (K.kavramlar || []).forEach((k) => { if (k.bolum && k.bolum === a.bolum) ekle(k.id, 'aynı bölüm'); });
    return [...M].sort((p, q) => q[1].length - p[1].length).slice(0, 8);
  }
  let KS = null; // { K, ana, sec[], q }
  const ksAday = (k, neden) => { const on = KS.sec.includes(k.id), dolu = !on && KS.sec.length >= KS_EN; return `<button type="button" class="kar-aday" data-kv="${kac(k.id)}" aria-pressed="${on}"${dolu ? ' aria-disabled="true"' : ''}><b class="kar-sem">${kac(k.sembol)}</b><span class="kar-ad">${kac(k.ad)}${k.en ? `<small lang="en">${kac(k.en)}</small>` : ''}${neden ? `<span class="kar-neden">${kac(neden)}</span>` : ''}</span><span class="kar-isaret" aria-hidden="true"></span></button>`; };
  const ksTumHTML = () => { const { K, ana, q } = KS; const L = (K.kavramlar || []).filter((k) => k.id !== ana && (!q || ksNorm(`${k.ad} ${k.sembol} ${k.en || ''}`).includes(ksNorm(q)))); return L.map((k) => ksAday(k, '')).join('') || '<p class="yok">Eşleşen kavram yok.</p>'; };
  const ksSecimHTML = () => { const { K, ana, sec } = KS, a = kavramBul(K, ana); return `<span class="kar-cip kar-temel"><b>${kac(a.sembol)}</b> ${kac(kisalt(a.ad, 26))}</span><span class="kar-ile" aria-hidden="true">ile</span>${sec.map((id) => { const k = kavramBul(K, id); return `<span class="kar-cip"><b>${kac(k.sembol)}</b> ${kac(kisalt(k.ad, 22))}<button type="button" class="kar-x" data-kv="${kac(id)}" aria-label="Seçimden çıkar: ${kac(k.ad)}">×</button></span>`; }).join('')}${sec.length < KS_EN ? `<span class="kar-bos">${sec.length ? `en çok ${KS_EN - sec.length} kavram daha` : 'aşağıdan 1–3 kavram seç'}</span>` : ''}`; };
  function karsSecCk(K, ne, ayni) {
    const P = String(ne || '').split('~'), ana = P[0], a = kavramBul(K, ana);
    if (!a) return false;
    $('#ck-sekme').innerHTML = ustSekme(K, 'kars');
    kirintiYaz(K, [['Karşılaştırmalar', '_kars'], [kac(kisalt(a.ad, 30)), `${ana}/tanim`], ['Neyle?', null]]);
    $('#ck-baslik').innerHTML = `Bunu neyle karşılaştıralım?<small>${kac(a.sembol)} · ${kac(a.ad)}</small>`;
    $('#ck-sira').innerHTML = '';
    const ayniAna = !!(KS && KS.K === K && KS.ana === ana);
    if (ayni && ayniAna && $('.kar', ckIc)) return true;
    const us = P.slice(1).filter((id, i, X) => id !== ana && kavramBul(K, id) && X.indexOf(id) === i).slice(0, KS_EN);
    KS = { K, ana, sec: us.length || !ayniAna ? us : KS.sec, q: ayniAna ? KS.q : '' }; // aynı kart yeniden çizilirse seçim kaybolmaz
    const O = ksOneriler(K, ana), hz = czKars(K).filter((x) => (x.kavram || []).includes(ana));
    ckIc.innerHTML = `<div class="kar" data-ana="${kac(ana)}"><div class="kar-secim" aria-live="polite">${ksSecimHTML()}</div>`
      + (hz.length ? `<section class="kar-b"><h3>Hazır karşılaştırma</h3><div class="ilgili">${hz.map((x) => ckBag(`_kars/=${x.id}`, kac(x.baslik), 'soru-bag')).join('')}</div></section>` : '')
      + (O.length ? `<section class="kar-b"><h3>Önerilen</h3><div class="kar-liste kar-oneri">${O.map(([id, nd]) => ksAday(kavramBul(K, id), nd.join(' · '))).join('')}</div></section>` : '')
      + `<section class="kar-b"><h3>Bütün kavramlar</h3><input class="kar-ara" type="search" placeholder="Kavram ara: ad, sembol, İngilizce" aria-label="Karşılaştırılacak kavramı ara" autocomplete="off" spellcheck="false" value="${kac(KS.q)}"><div class="kar-liste kar-tum">${ksTumHTML()}</div></section>`
      + `<div class="kar-alt"><button type="button" class="dugme kar-git"${KS.sec.length ? '' : ' disabled'}>Karşılaştır (${1 + KS.sec.length})</button>${ckBag(`${ana}/tanim`, 'Vazgeç', 'kar-vaz')}</div></div>`;
    return true;
  }
  function ksGuncelle() {
    const r = $('.kar', ckIc); if (!r || !KS) return;
    $('.kar-secim', r).innerHTML = ksSecimHTML();
    $$('.kar-aday', r).forEach((b) => { const on = KS.sec.includes(b.dataset.kv); b.setAttribute('aria-pressed', String(on)); if (!on && KS.sec.length >= KS_EN) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); });
    const g = $('.kar-git', r); g.disabled = !KS.sec.length; g.textContent = `Karşılaştır (${1 + KS.sec.length})`;
  }
  document.addEventListener('click', (e) => {
    const r = e.target.closest && e.target.closest('.kar'); if (!r || !KS || !ckDurum) return;
    const b = e.target.closest('.kar-aday, .kar-x, .kar-git'); if (!b) return;
    e.preventDefault();
    if (b.classList.contains('kar-git')) { if (KS.sec.length) location.hash = `#${ckDurum.onEk}/k/_kars/${[KS.ana, ...KS.sec].join('~')}`; return; }
    const id = b.dataset.kv, i = KS.sec.indexOf(id);
    if (i >= 0) KS.sec.splice(i, 1);
    else if (b.classList.contains('kar-aday')) { if (KS.sec.length >= KS_EN) { const n = $('.kar-bos', r) || $('.kar-secim', r); if (n) { n.classList.remove('kar-uyar'); void n.offsetWidth; n.classList.add('kar-uyar'); } return; } KS.sec.push(id); }
    ksGuncelle();
  });
  document.addEventListener('input', (e) => { if (!KS || !e.target.classList || !e.target.classList.contains('kar-ara')) return; KS.q = e.target.value; const t = $('.kar-tum', ckIc); if (t) t.innerHTML = ksTumHTML(); });
  document.addEventListener('keydown', (e) => { if (e.key !== 'Enter' || !KS || !e.target.classList || !e.target.classList.contains('kar-ara')) return; const L = $$('.kar-tum .kar-aday', ckIc); if (L.length === 1) { e.preventDefault(); L[0].click(); } });
  function ksSonucHTML(K, ids) {
    const L = ids.map((id) => kavramBul(K, id)).filter(Boolean), V = SV(K);
    if (L.length < 2) return karsOzelHTML(K, ids);
    const fT = (k) => (((k.parcalar || {}).formul || {}).terimler || []).map((t) => t.sembol).filter(Boolean);
    const birim = (k) => { const t = kvTerim(k); return t && t.birim ? String(t.birim) : ''; };
    const bolAd = (k) => { const b = (K.bolumler || []).find((x) => x.id === k.bolum); return b ? b.ad : ''; };
    const fark = (k) => {
      const O = L.filter((x) => x !== k), obur = new Set(O.flatMap(fT)), p = [];
      const yalniz = [...new Set(fT(k))].filter((s) => !obur.has(s)); if (yalniz.length) p.push(`Formülünde yalnız bunda: ${yalniz.slice(0, 5).map(kac).join(', ')}`);
      const bk = birim(k); if (bk && O.some((x) => birim(x) && birim(x) !== bk)) p.push(`Birimi: ${kac(bk)}`);
      const ba = bolAd(k); if (ba && O.some((x) => x.bolum !== k.bolum)) p.push(`Bölümü: ${kac(kisalt(ba, 44))}`);
      const sq = (k.sorular || []).filter((s) => !O.some((x) => (x.sorular || []).includes(s))); if (sq.length) p.push(`Yalnız bunun soruları: ${sq.slice(0, 4).map(kac).join(', ')}`);
      return p;
    };
    const SAT = [
      ['Tanım', (k) => kac(ilkMadde(k) || '—'), (k) => ilkMadde(k)],
      ['Formül', (k) => { const P = (k.parcalar || {}).formul; return P && P.tex != null ? `<div class="kz-formul" data-tex="${P.tex}"></div>` : '—'; }, (k) => { const P = (k.parcalar || {}).formul; return P && P.tex != null ? 'f' + P.tex : ''; }],
      ['Birim', (k) => kac(birim(k) || '—'), birim],
      ['Ne zaman?', (k) => kac(neZaman(K, k) || '—') + (neZamanSn(K, k) ? snKil() : ''), (k) => neZaman(K, k)],
      ['Fark', (k) => { const p = fark(k); return p.length ? p.map((x) => `<span class="karn-fm">${x}</span>`).join('') : '—'; }, (k) => fark(k).join('|')],
      ['Sorular', (k) => ((k.sorular || []).length ? `<span class="kz-sq">${k.sorular.slice(0, 6).map((s) => soruCip(K, s)).join('')}</span>` : '—'), (k) => (k.sorular || []).join(',')],
      ...(V ? [['Sınav olasılığı', (k) => { const X = snKv(K, k.id); return X ? `${snKil()}${snNokta(X.olasilik)}${X.neden ? `<span class="kz-en">${kac(kisalt(X.neden, 90))}</span>` : ''}` : '—'; }, (k) => { const X = snKv(K, k.id); return X ? String(X.olasilik) : ''; }]] : []),
    ];
    const hazir = czKars(K).map((x) => [x, (x.kavram || []).filter((id) => ids.includes(id)).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).map(([x]) => x);
    const bas = L.map((k, i) => `<div class="karn-bas es${i % ES_RENK}" role="columnheader">${ckBag(`${k.id}/tanim`, `<b class="kz-sem">${kac(k.sembol)}</b> <span>${kac(k.ad)}</span>${k.en ? `<small lang="en">${kac(k.en)}</small>` : ''}`, 'karn-kv')}</div>`).join('');
    const sat = SAT.map(([ad, h, d]) => { const v = L.map((k) => String(d(k) || '')); const esit = v.every((x) => x && x === v[0]); return `<div class="karn-et${esit ? ' karn-esit' : ' karn-farkli'}" role="rowheader">${kac(ad)}${esit ? '<small>hepsinde aynı</small>' : ''}</div>${L.map((k) => `<div class="karn-h${esit ? ' karn-esit' : ''}" data-et="${kac(ad)}${esit ? ' · hepsinde aynı' : ''}" role="cell">${h(k)}</div>`).join('')}`; }).join('');
    return `<div class="karn-ust">${ckBag(`_kars/+${ids.join('~')}`, 'Değiştir', 'karn-dug')}${ckBag(`${ids[0]}/tanim`, 'Kapat', 'karn-dug')}<span class="yok karn-ip">${L.length} kavram yan yana<span class="karn-dar"> · yana gez</span></span></div>`
      + `<div class="karn-kap"><div class="karn" role="table" aria-label="Karşılaştırma: ${kac(L.map((k) => k.ad).join(', '))}" style="--n:${L.length}"><div class="karn-et karn-kose" role="rowheader"></div>${bas}${sat}</div></div>`
      + (hazir.length ? `<section class="kz-hazir karn-hz"><h3>Hazır karşılaştırma: ${kac(hazir[0].baslik)}</h3>${karsHazirHTML(K, hazir[0])}${hazir.length > 1 ? `<p class="ilgili"><span class="yok">Öbür hazırlar:</span> ${hazir.slice(1, 4).map((x) => ckBag(`_kars/=${x.id}`, kac(x.baslik), 'soru-bag')).join('')}</p>` : ''}</section>` : '');
  }
  window.__dkKars = { durum: () => KS && { ana: KS.ana, sec: KS.sec.slice(), q: KS.q }, oneriler: (kid, id) => { const K = window.DK && window.DK[kid]; return K ? ksOneriler(K, id) : []; } };
  /* ---------- ESZ4 F7 + F4 (3 Ara): KARŞILAŞTIR YAZARAK · arama sonucundan ekle ----------
     Karşılaştır görünümü açılınca (_kars, _kars/+<kavram>, _kars/=<hazır>, _kars/a~b) en üstte iki yuva (A · B) ve odak alan kutu:
     yazdıkça öneri (kavram, formül terimi, hesap girdisi, terim kartı, sözlük, hazır karşılaştırma ve onun sütunları; önce bu kitap,
     sonra yüklü öbür kitaplar ders etiketiyle). ↑ ↓ Enter ya da tık seçer: boş ilk yuvaya girer; ikisi de doluysa eski B → A, yeni → B
     (son seçilen iki öğe). × yuvayı boşaltır. İki yuva dolunca yan yana karşılaştırma (dar alanda alt alta): ad (TR + EN), tanım,
     formül, birim, tipik değer, fark / ne zaman, ilgili sorular; iki yanda da verisi olmayan satır basılmaz. Seçim tek anahtarda
     (dk:kars-yuva; depolama kapalıysa bellekte). F4: arama sonucundaki «⇄» düğmesi (kyEkle) aynı yuvalara ekler; arama başlığında
     «Karşılaştır · 1/2» tepsisi; ikinci öğe karşılaştırmayı açar. Kanca window.__dkKy. */
  SIM.kyEk = '<path d="M4 8h13M13.5 4.5 17 8l-3.5 3.5"/><path d="M20 16H7M10.5 12.5 7 16l3.5 3.5"/>';
  SIM.kyX = '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>';
  SIM.kyAra = '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>';
  const KY_AN = 'dk:kars-yuva';
  const KY_TUR = { kv: 'Kavram', ft: 'Formül terimi', hg: 'Hesap girdisi', tm: 'Terim kartı', sz: 'Sözlük', ks: 'Hazır karşılaştırmada', kz: 'Hazır karşılaştırma' };
  const KY_SIM = { kv: 'tanim', ft: 'formul', hg: 'hesap', tm: 'terim', sz: 'sozluk', ks: 'kars', kz: 'kars' };
  const dersAd = (kid) => { const c = (window.DK_KATALOG || []).find((x) => x.id === kid); return (c && (c.kisa || c.kod)) || ((window.DK || {})[kid] || {}).kod || kid; };
  const kyAnah = (r) => (r ? `${r.k}|${r.t}|${r.id}|${r.s == null ? '' : r.s}|${r.i == null ? '' : r.i}` : '');
  let KYM = null; // depolama kapalıysa bellek
  function kyOku() {
    const ok = (r) => (r && typeof r === 'object' && typeof r.k === 'string' && /^(kv|ft|hg|tm|sz|ks)$/.test(r.t) && r.id != null ? { k: r.k, t: r.t, id: String(r.id), ...(r.s != null ? { s: String(r.s) } : {}), ...(r.i != null ? { i: +r.i } : {}) } : null);
    const ham = oku(KY_AN);
    if (ham == null && KYM) return { A: KYM.A, B: KYM.B, z: KYM.z || '' };
    try { const x = JSON.parse(ham || 'null') || {}; return { A: ok(x.A), B: ok(x.B), z: typeof x.z === 'string' ? x.z : '' }; } catch (e) { return { A: null, B: null, z: '' }; }
  }
  // z: bağlamın kendiliğinden koyduğu öğe (kyTohum); kullanıcı seçmediği için bir sonraki bağlam onun yerini alabilir
  const kyYaz = (Y) => { KYM = { A: Y.A || null, B: Y.B || null }; if (Y.z && [kyAnah(KYM.A), kyAnah(KYM.B)].includes(Y.z)) KYM.z = Y.z; sakla(KY_AN, JSON.stringify(KYM)); };
  function kyEkle(r, yer) {
    const Y = kyOku(), a = kyAnah(r);
    if (!r || kyAnah(Y.A) === a || kyAnah(Y.B) === a) return Y;
    if (yer === 'A' || yer === 'B') Y[yer] = r;
    else if (!Y.A) Y.A = r; else if (!Y.B) Y.B = r; else { Y.A = Y.B; Y.B = r; }
    kyYaz(Y); return Y;
  }
  const kySay = (Y = kyOku()) => (Y.A ? 1 : 0) + (Y.B ? 1 : 0);
  // arama belgesi → yuva başvurusu (kz = bütün hazır karşılaştırma: yuvaya girmez, kendisi açılır)
  function kyRef(K, o) {
    if (!K || !o) return null;
    if (o.g === 'kavram' || o.g === 'parca' || (o.g === 'sinav' && o.kv)) return o.kv ? { k: K.id, t: 'kv', id: o.kv } : null;
    if (o.g === 'formul') return o.kv && o.tsem ? { k: K.id, t: 'ft', id: o.kv, s: o.tsem } : o.hs && o.gid ? { k: K.id, t: 'hg', id: o.hs, s: o.gid } : null;
    if (o.g === 'terim') return o.tid ? { k: K.id, t: 'tm', id: o.tid } : null;
    if (o.g === 'sozluk') return o.en ? { k: K.id, t: 'sz', id: o.en } : null;
    if (o.g === 'kars') return o.kz ? { k: K.id, t: 'kz', id: o.kz } : null;
    return null;
  }
  const kyFx = (K, i) => { if (i == null || !K.svg) return ''; let v = K.svg[+i]; if (typeof v === 'number') v = K.svg[v]; return v || ''; };
  // hazır karşılaştırma satırı adından ortak alan: tanım / formül / ne zaman / birim (gerisi «ek» satır olarak kendi adıyla)
  const kyAlan = (ad) => { const a = katla(ad); return /^formul/.test(a) ? 'fx' : /^(ne yapar|nedir|tanim|ne olcer|hangi sorunu|ne\b)/.test(a) ? 'tanim' : /ne zaman|secilir|kosul/.test(a) ? 'ne' : /^birim/.test(a) ? 'birim' : ''; };
  // bir öğenin karşılaştırma verisi (kitap yüklü değilse null)
  function kyVeri(r) {
    const K = r && (window.DK || {})[r.k]; if (!K) return null;
    const o = { r, K, ad: '', en: '', sem: '', kp: '', tanim: '', fx: '', fxMetin: '', birim: '', tipik: '', ne: '', neKil: false, fark: [], ornek: '', sorular: [], ek: [], fT: null };
    const sqKv = (L) => [...new Set((L || []).flatMap((id) => (kavramBul(K, id) || {}).sorular || []))];
    if (r.t === 'kv' || r.t === 'ft') {
      const k = kavramBul(K, r.id); if (!k) return null;
      const P = (k.parcalar || {}).formul || {};
      o.fx = kyFx(K, P.tex); o.sorular = (k.sorular || []).slice(); o.fT = (P.terimler || []).map((t) => t.sembol).filter(Boolean);
      if (r.t === 'kv') {
        const t = kvTerim(k);
        Object.assign(o, { ad: k.ad, en: k.en || '', sem: k.sembol || '', kp: `${k.id}/tanim`, tanim: ilkMadde(k), birim: t && t.birim ? String(t.birim) : '', tipik: t && t.tipik ? duzMetin(t.tipik) : '', ne: neZaman(K, k), neKil: neZamanSn(K, k) });
        return o;
      }
      const t = (P.terimler || []).find((x) => x.sembol === r.s); if (!t) return null;
      const en = ftEn(K, k, t);
      Object.assign(o, { ad: t.ad, en: en ? en.en : '', sem: t.sembol, kp: `${k.id}/formul`, tanim: duzMetin(t.anlam || ''), birim: t.birim || '', tipik: duzMetin(t.tipik || '') });
      o.ek.push(['Geçtiği formül', `${kac(k.sembol)} · ${kac(k.ad)}`]);
      return o;
    }
    if (r.t === 'hg') {
      const h = hesapBul(K, r.id); if (!h) return null;
      const g = [...(h.girdi || []), ...(h.cikti || [])].find((x) => String(x.id) === r.s); if (!g) return null;
      const cikti = (h.cikti || []).includes(g);
      Object.assign(o, { ad: iki(g.ad).tr, en: iki(g.ad).en, sem: g.sembol || g.id, kp: `_hesap/${h.id}`, fxMetin: h.formul || '', birim: g.birim || '', tipik: g.vars != null ? `${g.vars}${g.birim ? ` ${g.birim}` : ''}` : '', tanim: iki(g.yorum).tr || '', sorular: (h.soru || []).filter((s) => K.sorular[s]) });
      o.ek.push([cikti ? 'Hesap aracının çıktısı' : 'Hesap aracının girdisi', kac(iki(h.ad).tr)]);
      if (!o.sorular.length) o.sorular = sqKv(h.kavram);
      return o;
    }
    if (r.t === 'tm') {
      const tv = TV[K.id], t = terimBul(K, r.id); if (!t) return null;
      const f = (t.formul || []).find((x) => x && x.s != null);
      Object.assign(o, { ad: t.tr, en: t.en || '', sem: t.kisa || '', kp: `_terim/${t.id}`, tanim: (t.tanim || [])[0] || '', fx: f && tv ? tv.svg[f.s] || '' : '', birim: t.birim || '' });
      (t.fark || []).slice(0, 2).forEach((x) => { const b = x.ile && terimBul(K, x.ile); o.fark.push(`${b ? `${b.tr} ile: ` : ''}${x.fark || ''}`); });
      if (t.ornek && t.ornek.metin) o.ornek = kisalt(t.ornek.metin, 220);
      const B = t.bag || {}; o.sorular = (B.soru || []).filter((s) => K.sorular[s]); if (!o.sorular.length) o.sorular = sqKv(B.kavram);
      return o;
    }
    if (r.t === 'sz') {
      const s = szBul(K, r.id); if (!s) return null;
      const tk = terimler(K).find((x) => enNorm(x.en) === enNorm(s.en));
      Object.assign(o, { ad: s.tr, en: s.en, kp: `_sozluk/${s.en}`, tanim: tk ? (tk.tanim || [])[0] || '' : '', sorular: sqKv(s.kavram) });
      if (s.fark) o.fark.push(s.fark);
      if (s.ornek && (s.ornek.en || s.ornek.tr)) o.ornek = `${s.ornek.en || ''}${s.ornek.tr ? ` · ${s.ornek.tr}` : ''}`;
      return o;
    }
    if (r.t === 'ks') {
      const x = czKars(K).find((y) => y.id === r.id), s = x && (x.sutun || [])[r.i]; if (!s) return null;
      Object.assign(o, { ad: sutunAd(s), en: typeof s === 'object' ? s.en || '' : '', kp: `_kars/=${x.id}`, sorular: sqKv(x.kavram).slice(0, 8), hz: x });
      (x.satir || []).forEach((row) => {
        const h = (row.h || [])[r.i], en = (row.en || [])[r.i]; if (h == null || h === '') return;
        const al = kyAlan(row.ad), v = `${h}${en ? ` · ${en}` : ''}`;
        if (al === 'fx' && !o.fxMetin) o.fxMetin = v; else if (al === 'tanim' && !o.tanim) o.tanim = v; else if (al === 'ne' && !o.ne) o.ne = v; else if (al === 'birim' && !o.birim) o.birim = v; else o.ek.push([row.ad, kac(v)]);
      });
      o.ek.push(['Hazır karşılaştırma', kac(x.baslik)]);
      return o;
    }
    return null;
  }
  // yüklü olmayan kitaptaki yuva: kitap (ve terim kartları) yüklenince yeniden çiz
  const kyBekle = new Set();
  function kyEksikYukle(Y) {
    [Y.A, Y.B].filter(Boolean).forEach((r) => {
      const K = (window.DK || {})[r.k], gerek = !K || (r.t === 'tm' && !TV[r.k]);
      if (!gerek || kyBekle.has(r.k)) return;
      kyBekle.add(r.k);
      yukle(r.k).then((K2) => terimYukle(K2)).catch(() => null).then(() => { kyBekle.delete(r.k); kyGuncelle(); });
    });
  }
  const kyBag = (v, ic, sinif) => (ckDurum && v.K === ckDurum.K ? ckBag(v.kp, ic, sinif) : `<a class="${sinif}" href="#${kac(v.K.id)}/k/${kac(v.kp)}">${ic}</a>`);
  const kySoruHTML = (v) => v.sorular.slice(0, 8).map((s) => (ckDurum && v.K === ckDurum.K ? soruCip(v.K, s) : `<a class="soru-cip" href="#${kac(v.K.id)}/${kac(s)}" title="${kac(dersAd(v.K.id))} · ${kac((v.K.sorular[s] || {}).baslik || '')}">${kac(s)}</a>`)).join('');
  function kySonucHTML(rA, rB) {
    const A = kyVeri(rA), B = kyVeri(rB);
    if (!A || !B) return '<p class="yok kyu-yuk">Karşılaştırma yükleniyor…</p>';
    const V = [A, B], S = [];
    const yok = '<span class="yok">—</span>';
    const sat = (ad, f) => { const h = V.map(f); if (h.every((x) => x == null || x === '')) return; S.push([ad, h.map((x) => (x == null || x === '' ? yok : x))]); };
    // fark: kavram / formül terimi formülünde yalnız birinde olan semboller + birim farkı (otomatik) + kaynağın kendi fark notu
    const otoFark = (v, w) => { const p = [...v.fark.map(kac)]; if (v.fT && w.fT && kyAnah(v.r) !== kyAnah(w.r)) { const ob = new Set(w.fT), y = [...new Set(v.fT)].filter((s) => !ob.has(s)); if (y.length && y.length < v.fT.length + 1) p.push(`Formülünde yalnız bunda: ${y.slice(0, 5).map(kac).join(', ')}`); } if (v.birim && w.birim && v.birim !== w.birim) p.push(`Birimi farklı: ${kac(v.birim)}`); return p; };
    sat('Tanım', (v) => (v.tanim ? kac(v.tanim) : ''));
    sat('Formül', (v) => (v.fx ? `<div class="kyu-fx">${v.fx}</div>` : v.fxMetin ? `<span class="kyu-fxm">${kac(v.fxMetin)}</span>` : ''));
    sat('Birim', (v) => (v.birim ? kac(v.birim) : ''));
    sat('Tipik değer', (v) => (v.tipik ? kac(v.tipik) : ''));
    // kaynağın kendi satırları (hazır karşılaştırma, geçtiği formül …): aynı adlılar aynı satırda
    const ekAd = []; V.forEach((v) => v.ek.forEach(([ad]) => { if (!ekAd.some((x) => katla(x) === katla(ad))) ekAd.push(ad); }));
    ekAd.forEach((ad) => sat(ad, (v) => { const x = v.ek.find(([a]) => katla(a) === katla(ad)); return x ? x[1] : ''; }));
    const FK = [otoFark(A, B), otoFark(B, A)];
    sat('Fark / ne zaman', (v, i) => { const p = [...(v.ne ? [`${kac(v.ne)}${v.neKil ? snKil() : ''}`] : []), ...FK[i]]; return p.map((x) => `<span class="kyu-fm">${x}</span>`).join(''); });
    sat('Örnek', (v) => (v.ornek ? kac(v.ornek) : ''));
    sat('İlgili sorular', (v) => (v.sorular.length ? `<span class="kyu-sq">${kySoruHTML(v)}</span>` : ''));
    const ayniHz = A.hz && B.hz && A.hz === B.hz ? A.hz : null;
    const bas = (v, y) => `<div class="kyu-c kyu-bas" data-y="${y}" role="columnheader">${kyBag(v, `<span class="kyu-rozet" aria-hidden="true">${y}</span><b>${v.sem && v.sem !== v.ad ? `<span class="kyu-sem">${kac(v.sem)}</span> ` : ''}${kac(v.ad)}</b>${v.en ? `<small lang="en">${kac(v.en)}</small>` : ''}`, 'kyu-ad-bag')}<span class="kyu-tur">${sim(KY_SIM[v.r.t])}${kac(KY_TUR[v.r.t])}${ckDurum && v.K !== ckDurum.K ? ` · ${kac(dersAd(v.K.id))}` : ''}</span></div>`;
    return `<div class="kyu-t" role="table" aria-label="Karşılaştırma: ${kac(A.ad)} ile ${kac(B.ad)}">${bas(A, 'A')}${bas(B, 'B')}${S.map(([ad, h]) => `<div class="kyu-et" role="rowheader">${kac(ad)}</div>${h.map((x, i) => `<div class="kyu-c" role="cell" data-y="${i ? 'B' : 'A'}" data-et="${kac(ad)}">${x}</div>`).join('')}`).join('')}</div>`
      + (ayniHz && (ayniHz.sec || []).length ? `<section class="kyu-sec"><h4>Ne zaman hangisi?</h4>${snUl(ayniHz.sec)}</section>` : '');
  }
  function kyYuvaHTML(y, r) {
    if (!r) return `<div class="kyu-y kyu-bos" data-y="${y}"><span class="kyu-rozet" aria-hidden="true">${y}</span><span class="kyu-yer">${y === 'A' ? 'birinci öğe' : 'ikinci öğe'}</span></div>`;
    const v = kyVeri(r), ad = v ? v.ad : '…';
    return `<div class="kyu-y kyu-dolu" data-y="${y}"><span class="kyu-rozet" aria-hidden="true">${y}</span><span class="kyu-ad">${v ? `${v.sem && v.sem !== v.ad ? `<b class="kyu-sem">${kac(v.sem)}</b> ` : ''}${kac(v.ad)}${v.en ? ` <small lang="en">${kac(v.en)}</small>` : ''}` : '<span class="yok">yükleniyor…</span>'}<span class="kyu-tur">${sim(KY_SIM[r.t])}${kac(KY_TUR[r.t])}${ckDurum && r.k !== ckDurum.K.id ? ` · ${kac(dersAd(r.k))}` : ''}</span></span><button type="button" class="kyu-x ab-s" data-y="${y}" aria-label="${y} yuvasını boşalt: ${kac(ad)}" title="${y} yuvasını boşalt">${sim('kyX')}<span class="ab-et">Boşalt</span></button></div>`;
  }
  const kyYerTut = (Y) => (!Y.A ? 'A: yaz · kavram, formül, terim (TR ya da EN)' : !Y.B ? 'B: neyle karşılaştıralım? yaz' : 'Yeni öğe yaz: B olur, eski B A\'ya geçer');
  const kyYuvalarHTML = (Y) => `${kyYuvaHTML('A', Y.A)}${Y.A && Y.B ? `<button type="button" class="kyu-ile kyu-takas ab-s" aria-label="A ile B'nin yerini değiştir" title="Yer değiştir">${sim('kyEk')}<span class="ab-et">Yer değiştir</span></button>` : `<span class="kyu-ile" aria-hidden="true">${sim('kyEk')}</span>`}${kyYuvaHTML('B', Y.B)}`;
  function kyHTML(sonucYok) {
    const Y = kyOku();
    return `<section class="kyu" aria-label="Yazarak karşılaştır"><div class="kyu-yuvalar">${kyYuvalarHTML(Y)}</div>`
      + `<div class="kyu-ara">${sim('kyAra')}<input class="kyu-inp" id="kyu-inp" type="search" placeholder="${kac(kyYerTut(Y))}" autocomplete="off" spellcheck="false" enterkeyhint="done" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="kyu-l" aria-label="Karşılaştırılacak öğeyi yaz: kavram, formül, terim, sözlük (TR ya da EN)"></div>`
      + `<p class="kyu-not" role="status" aria-live="polite" hidden></p><ul class="kyu-l" id="kyu-l" role="listbox" aria-label="Öneriler" hidden></ul>`
      + `<div class="kyu-sonuc" aria-live="polite"${sonucYok ? ' data-yok="1"' : ''}>${!sonucYok && Y.A && Y.B ? kySonucHTML(Y.A, Y.B) : ''}</div></section>`;
  }
  function kyGuncelle() {
    const s = $('.kyu', ckIc); if (!s) return;
    const Y = kyOku(), so = $('.kyu-sonuc', s), inp = $('.kyu-inp', s);
    $('.kyu-yuvalar', s).innerHTML = kyYuvalarHTML(Y);
    if (so.dataset.yok !== '1' || kyDegisti) { delete so.dataset.yok; so.innerHTML = Y.A && Y.B ? kySonucHTML(Y.A, Y.B) : ''; glifDuzelt(so); }
    if (inp) inp.placeholder = kyYerTut(Y);
    kyEksikYukle(Y);
  }
  let kyDegisti = false; // _kars/a~b sonucu varken yuvaya dokunulunca kendi karşılaştırması da çizilir
  // öneriler: önce bu kitap (en çok 10), sonra yüklü öbür kitaplar (kitap başına 4) · hazır karşılaştırmanın sütunları adla eşleşir
  function kySutunlar(K, q) {
    const qk = katla(q).replace(/\s+/g, ' ').trim(); if (qk.length < 2) return [];
    const rx = new RegExp(`(^|[^\\p{L}\\p{N}])${qk.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'u'), R = [];
    czKars(K).forEach((x) => (x.sutun || []).forEach((s, i) => {
      const ad = sutunAd(s), en = s && typeof s === 'object' ? s.en || '' : ''; let p = 0;
      for (const a of [katla(ad), katla(en)].filter(Boolean)) p = Math.max(p, a === qk ? 12 : a.startsWith(qk) ? 9 : rx.test(a) ? 7 : 0);
      if (p) R.push({ r: { k: K.id, t: 'ks', id: x.id, i }, p, ad, alt: x.baslik, en });
    }));
    return R;
  }
  function kyAra(q) {
    const K0 = ckDurum && ckDurum.K; if (!K0) return [];
    const Y = kyOku(), sec = new Set([kyAnah(Y.A), kyAnah(Y.B)]), out = [], gor = new Set();
    const KL = [K0, ...(window.DK_KATALOG || []).map((c) => (window.DK || {})[c.id]).filter((K) => K && K !== K0)];
    KL.forEach((K, ki) => {
      const A = araBul2(K, q), L = [];
      A.L.forEach((x) => { const r = kyRef(K, x.o); if (r && (r.t !== 'kz' || !ki)) L.push({ r, p: x.p, ad: x.o.ad, alt: x.o.alt || '', E: A.E }); });
      kySutunlar(K, q).forEach((y) => L.push({ ...y, E: A.E }));
      L.sort((a, b) => b.p - a.p);
      let n = 0;
      for (const y of L) { const a = kyAnah(y.r); if (gor.has(a)) continue; gor.add(a); out.push({ ...y, K, obur: ki > 0, secili: sec.has(a) }); if (++n >= (ki ? 4 : 10)) break; }
    });
    return out; // puan sırası korunur: en iyi eşleşme zaten yuvadaysa Enter onu ikinci kez eklemez, «zaten … yuvasında» der (kySec)
  }
  // boş kutu: A dolu ve bu kitabın kavramıysa «Önerilen» (hazır karşılaştırmadaki eşleri, bağlı kavramlar)
  function kyBosOneri() {
    const Y = kyOku(), K = ckDurum && ckDurum.K; if (!K || !Y.A || Y.B || Y.A.k !== K.id || Y.A.t !== 'kv') return [];
    const out = [];
    czKars(K).filter((x) => (x.kavram || []).includes(Y.A.id)).forEach((x) => (x.sutun || []).forEach((s, i) => out.push({ r: { k: K.id, t: 'ks', id: x.id, i }, ad: sutunAd(s), alt: x.baslik, K, p: 0 })));
    ksOneriler(K, Y.A.id).forEach(([id, nd]) => { const k = kavramBul(K, id); if (k) out.push({ r: { k: K.id, t: 'kv', id }, ad: `${k.sembol} · ${k.ad}`, alt: nd.join(' · '), K, p: 0 }); });
    return out.slice(0, 8).map((y) => ({ ...y, oneri: true }));
  }
  let KYL = [], kyAk = -1, kyZaman = 0, kyQ = null;
  function kyListeYaz(L) {
    const l = $('#kyu-l', ckIc), inp = $('.kyu-inp', ckIc); if (!l || !inp) return;
    KYL = L; kyAk = L.length ? 0 : -1;
    l.innerHTML = L.map((y, i) => `<li class="kyu-o${y.secili ? ' kyu-secili' : ''}" role="option" id="kyu-o${i}" data-i="${i}" aria-selected="${i === kyAk}">${sim(KY_SIM[y.r.t])}<span class="kyu-o-ad"><span class="a">${y.E ? kesit(y.ad, y.E, 120) : kac(y.ad)}</span>${y.alt ? `<span class="b">${y.E ? kesit(y.alt, y.E, 80) : kac(y.alt)}</span>` : ''}</span><span class="kyu-o-tur">${kac(y.oneri ? 'önerilen' : KY_TUR[y.r.t])}${y.obur ? ` · ${kac(dersAd(y.K.id))}` : ''}${y.secili ? ' · seçili' : ''}</span></li>`).join('')
      + (!L.length && inp.value.trim() ? '<li class="kyu-yok" role="presentation">Eşleşen yok: başka bir ad, sembol ya da İngilizcesini dene.</li>' : '');
    l.hidden = !L.length && !inp.value.trim();
    inp.setAttribute('aria-expanded', String(!l.hidden));
    kyIsaretle();
  }
  function kyIsaretle() {
    const l = $('#kyu-l', ckIc), inp = $('.kyu-inp', ckIc); if (!l || !inp) return;
    $$('.kyu-o', l).forEach((e, i) => { const s = i === kyAk; e.setAttribute('aria-selected', String(s)); e.classList.toggle('kyu-ak', s); if (s) { const y = e.offsetTop - l.offsetTop; if (y < l.scrollTop) l.scrollTop = y; else if (y + e.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = y + e.offsetHeight - l.clientHeight; } });
    if (kyAk >= 0) inp.setAttribute('aria-activedescendant', `kyu-o${kyAk}`); else inp.removeAttribute('aria-activedescendant');
  }
  function kyListeKapat() { const l = $('#kyu-l', ckIc), inp = $('.kyu-inp', ckIc); KYL = []; kyAk = -1; if (l) { l.hidden = true; l.innerHTML = ''; } if (inp) { inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); } }
  function kyOneriYaz() {
    const inp = $('.kyu-inp', ckIc); if (!inp) return;
    const q = inp.value.trim(); kyQ = q;
    if (!q) { kyListeYaz(document.activeElement === inp ? kyBosOneri() : []); return; }
    kyListeYaz(kyAra(q));
    // bu kitapta az öneri varsa öbür kitaplar arka planda yüklenir (ders süzgeci tek kitaptaysa yalnız o)
    if (q.length >= 3 && KYL.filter((y) => !y.obur).length < 3) kyObur().then((yeni) => { if (yeni && $('.kyu-inp', ckIc) === inp && inp.value.trim() === q) kyListeYaz(kyAra(q)); });
  }
  let kyOburS = null;
  const kyObur = () => {
    const eksik = (window.DK_KATALOG || []).filter((c) => !(window.DK || {})[c.id]);
    if (!eksik.length) return Promise.resolve(false);
    return kyOburS || (kyOburS = eksik.reduce((p, c) => p.then(() => yukle(c.id).catch(() => null)), Promise.resolve()).then(() => { kyOburS = null; return true; }));
  };
  function kySec(y) {
    if (!y || !ckDurum) return;
    const inp = $('.kyu-inp', ckIc);
    if (y.r.t === 'kz') { location.hash = `#${ckDurum.onEk}/k/_kars/=${y.r.id}`; return; }
    const Y0 = kyOku(), a = kyAnah(y.r), yer = kyAnah(Y0.A) === a ? 'A' : kyAnah(Y0.B) === a ? 'B' : '';
    if (yer) { kyNot(`«${kisalt(duzMetin(y.ad), 50)}» zaten ${yer} yuvasında. Başka bir öğe için ↓ ile seç ya da yazmayı sürdür.`); if (inp) inp.focus({ preventScroll: true }); return; }
    kyEkle(y.r); kyDegisti = true; kyNot('');
    if (inp) inp.value = '';
    kyListeKapat(); kyGuncelle();
    if (inp) { inp.focus({ preventScroll: true }); if (kySay() < 2) kyOneriYaz(); }
  }
  function kyNot(m) { const n = $('.kyu-not', ckIc); if (!n) return; n.textContent = m || ''; n.hidden = !m; }
  function kyBosalt(y) {
    const Y = kyOku(); Y[y] = null; kyYaz(Y); kyDegisti = true; kyGuncelle();
    const inp = $('.kyu-inp', ckIc); if (inp) inp.focus({ preventScroll: true });
  }
  ckIc.addEventListener('input', (e) => { if (!e.target.classList || !e.target.classList.contains('kyu-inp')) return; kyNot(''); clearTimeout(kyZaman); kyZaman = setTimeout(kyOneriYaz, 70); });
  ckIc.addEventListener('focusin', (e) => { if (e.target.classList && e.target.classList.contains('kyu-inp') && !e.target.value.trim()) kyOneriYaz(); });
  ckIc.addEventListener('focusout', (e) => { if (!e.target.classList || !e.target.classList.contains('kyu-inp')) return; setTimeout(() => { const a = document.activeElement; if (!a || !a.closest || !a.closest('.kyu')) { const inp = $('.kyu-inp', ckIc); if (!inp || !inp.value.trim()) kyListeKapat(); } }, 180); });
  ckIc.addEventListener('keydown', (e) => {
    if (!e.target.classList || !e.target.classList.contains('kyu-inp') || e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!KYL.length) { if (e.key === 'ArrowDown') kyOneriYaz(); e.preventDefault(); return; } e.preventDefault(); kyAk = (kyAk + (e.key === 'ArrowDown' ? 1 : -1) + KYL.length) % KYL.length; kyIsaretle(); return; }
    if (e.key === 'Enter') {
      e.preventDefault();
      clearTimeout(kyZaman); if (e.target.value.trim() !== kyQ) kyOneriYaz(); // yazıp hemen Enter: önce bu yazının önerisi kurulur
      if (KYL.length) kySec(KYL[Math.max(0, kyAk)]);
      return;
    }
    if (e.key === 'Escape' && (e.target.value || KYL.length)) { e.preventDefault(); e.stopPropagation(); e.target.value = ''; kyNot(''); kyListeKapat(); }
  });
  ckIc.addEventListener('mousedown', (e) => { if (e.button === 0 && e.target.closest && e.target.closest('#kyu-l')) e.preventDefault(); });
  ckIc.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const o = e.target.closest && e.target.closest('.kyu-o'); if (o && +o.dataset.i !== kyAk) { kyAk = +o.dataset.i; kyIsaretle(); } });
  ckIc.addEventListener('click', (e) => {
    const o = e.target.closest && e.target.closest('.kyu-o'); if (o) { e.preventDefault(); kySec(KYL[+o.dataset.i]); return; }
    const x = e.target.closest && e.target.closest('.kyu-x'); if (x) { e.preventDefault(); kyBosalt(x.dataset.y); return; }
    if (e.target.closest && e.target.closest('.kyu-takas')) { e.preventDefault(); const Y = kyOku(); kyYaz({ A: Y.B, B: Y.A, z: Y.z }); kyDegisti = true; kyGuncelle(); const t = $('.kyu-takas', ckIc); if (t) t.focus({ preventScroll: true }); }
  });
  // _kars/+<kavram>: A yuvası o kavram. Kullanıcının seçtiği öğe (⇄ ya da yazarak) SİLİNMEZ: B'ye geçer (ikisi de doluysa en son
  // seçilen B'de kalır). Yalnız bir önceki bağlamın kendiliğinden koyduğu kavram (z) yerini bırakır.
  function kyTohum(K, X) {
    if (!kavramBul(K, X)) return;
    const Y = kyOku(), r = { k: K.id, t: 'kv', id: X }, a = kyAnah(r);
    if (kyAnah(Y.A) === a) return;
    const L = [Y.A, Y.B].filter((y) => y && kyAnah(y) !== a && kyAnah(y) !== Y.z);
    kyYaz({ A: r, B: L[L.length - 1] || null, z: kyAnah(Y.B) === a ? Y.z : a });
  }
  // görünüme yerleştir: karsCk çizdikten sonra (ayni değilse) en üste; odak kutuda (yalnız seçim görünümlerinde)
  function kyYerlestir(odak, sonucYok) {
    if ($('.kyu', ckIc)) return;
    kyDegisti = false;
    ckIc.insertAdjacentHTML('afterbegin', kyHTML(sonucYok));
    const so = $('.kyu-sonuc', ckIc); if (so) glifDuzelt(so);
    kyEksikYukle(kyOku());
    if (odak) { const inp = $('.kyu-inp', ckIc); if (inp) inp.focus({ preventScroll: true }); }
  }
  // F4: arama sonucundaki «⇄» düğmesi
  // geçiş düğmesi: basılıysa ikinci basış öğeyi yuvadan çıkarır; ad ve title durumu söyler
  const kyDugEt = (r, ad) => { const Y = kyOku(), a = kyAnah(r), yer = kyAnah(Y.A) === a ? 'A' : kyAnah(Y.B) === a ? 'B' : ''; return { on: !!yer, et: yer ? `Karşılaştırmada (${yer}) · çıkar` : 'Karşılaştırmaya ekle', aria: yer ? `Karşılaştırmadan çıkar (${yer} yuvası): ${ad}` : `Karşılaştırmaya ekle: ${ad}` }; };
  const kyEkleDug = (x, i) => { const r = kyRef(x.K, x.o); if (!r || r.t === 'kz') return ''; const d = kyDugEt(r, duzMetin(x.o.ad)); return `<button type="button" class="ar-kr ab-s" data-i="${i}" aria-pressed="${d.on}" aria-label="${kac(d.aria)}" title="${kac(d.et)}">${sim('kyEk')}<span class="ab-et">${kac(d.et)}</span></button>`; };
  // Ara listesindeki bütün ⇄ düğmelerini yuvalarla eşle (aynı öğe birden çok satırda olabilir)
  function kyDugTazele() {
    if (!arSon) return;
    $$('#ck-ic .ar-kr').forEach((b) => { const x = arSon.L[+b.dataset.i], r = x && kyRef(x.K, x.o); if (!r) return; const d = kyDugEt(r, duzMetin(x.o.ad)); b.setAttribute('aria-pressed', String(d.on)); b.setAttribute('aria-label', d.aria); b.title = d.et; const s = $('.ab-et', b); if (s) s.textContent = d.et; });
  }
  const kyTepsiHTML = () => { const Y = kyOku(), n = kySay(Y); if (!n || !ckDurum) return ''; const ad = [Y.A, Y.B].filter(Boolean).map((r) => { const v = kyVeri(r); return v ? v.ad : ''; }).filter(Boolean).join(' ⇄ '); return `<a class="kyu-tepsi" href="#${kac(ckDurum.onEk)}/k/_kars" data-ck="_kars" aria-label="Karşılaştır · ${n}/2${ad ? `: ${kac(ad)}` : ''}">${sim('kyEk')}<span class="kyu-tepsi-n">Karşılaştır · ${n}/2</span>${ad ? `<span class="kyu-tepsi-ad">${kac(kisalt(ad, 60))}</span>` : ''}</a>`; };
  function kyTepsiYaz() { const u = $('.ar-ust', ckIc); if (!u) return; const t = $('.kyu-tepsi', u); const h = kyTepsiHTML(); if (t) t.outerHTML = h || ''; else if (h) u.insertAdjacentHTML('afterbegin', h); }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('#ck-ic .ar-kr'); if (!b || !arSon) return;
    e.preventDefault(); e.stopPropagation();
    const x = arSon.L[+b.dataset.i], r = x && kyRef(x.K, x.o); if (!r) return;
    const a = kyAnah(r), Y0 = kyOku();
    if (kyAnah(Y0.A) === a || kyAnah(Y0.B) === a) { // basılı düğme: öğe yuvadan çıkar
      Y0[kyAnah(Y0.A) === a ? 'A' : 'B'] = null; kyYaz(Y0); kyDegisti = true;
      kyDugTazele(); kyTepsiYaz(); return;
    }
    const once = kySay(), Y = kyEkle(r);
    kyDugTazele();
    kyTepsiYaz();
    if (kySay(Y) >= 2 && (once < 2 || kyAnah(Y.B) === a)) { kyDegisti = true; location.hash = `#${ckDurum.onEk}/k/_kars`; }
  }, true);
  window.__dkKy = { durum: () => kyOku(), ekle: (r, y) => kyEkle(r, y), bosalt: (y) => { const Y = kyOku(); Y[y] = null; kyYaz(Y); }, temizle: () => kyYaz({ A: null, B: null }), ara: (q) => kyAra(q).map((y) => ({ r: y.r, ad: y.ad, tur: KY_TUR[y.r.t], ders: y.K.id, p: Math.round((y.p || 0) * 100) / 100 })), veri: (r) => { const v = kyVeri(r); return v && { ad: v.ad, en: v.en, tanim: v.tanim, fx: !!(v.fx || v.fxMetin), birim: v.birim, tipik: v.tipik, sorular: v.sorular.length }; } };
  /* ---------- ESZ4 F6 (3 Ara): bağlama duyarlı düğmeler ----------
     Son girilen kavram / soru / bölüm (BAG, kitap başına; sessionStorage dk:bag) çekmece sekmelerine (ustSekme), üst çubuğun Atlas ve
     Vize pusulası düğmelerine, atlas giriş kutularına, Konu atlası sayfasının çiplerine ve kırıntının ilk halkasına taşınır:
     Atlas → o kavram işaretli ve görünür · Sınav → o kavramın notu (snHedef) · Kesin bil → o kavramın soruları ve «Asıl bil» maddeleri ·
     Ağ → kavram merkezde, komşuları çevrede · Sözlük / Terimler → o kavramın terimleri · Hesap → o kavramın araçları (soru bağlamında o
     sorunun) · Karşılaştır → A yuvası o kavram · Vize pusulası → o kavramın akışı. Görünümde son parça @<tür>:<id> süzgeçtir
     (#…/k/_kesin/@kv:thiessen); süzülen görünümün tepesinde «… için» şeridi ve küçük «Tüm kitap» bağı. Kendi öğesi olmayan kavramda
     aynı konu (bölüm) gösterilir. Yalnız kitaba girişte (henüz kavram / soru / bölüm açılmamışken) genel görünüm. Bağlam düğmenin
     adında (title / aria-label: «Kesin bil · Thiessen…»), simgeli düğmede küçük nokta, yazılı düğmede alt satır. Kanca window.__dkBag. */
  const BAG_AN = 'dk:bag';
  const BAG_SIM = { kv: 'tanim', soru: 'sorular', bol: 'atlas' };
  const BAG_SAY = { _sozluk: 'sözlük girdisi', _terim: 'terim kartı', _hesap: 'araç', _tur: 'tür', _tepkime: 'tepkime', _dongu: 'çevrim', _kesin: 'kesin adım' };
  let BAGM = {}, BAGF = null, BAGS = null; // BAGM: bellekteki kopya · BAGF: o an çizilen görünümün süzgeci · BAGS: süzgeç sonucu {n, genis}
  function bagHepsi() { try { const x = JSON.parse(sessionStorage.getItem(BAG_AN) || 'null'); if (x && typeof x === 'object') BAGM = x; } catch (e) { /* bellekteki */ } return BAGM; }
  const bagGecerli = (K, B) => !!(K && B && (B.tur === 'kv' ? kavramBul(K, B.id) : B.tur === 'soru' ? K.sorular[B.id] : B.tur === 'bol' ? (K.bolumler || []).some((b) => b.id === B.id) : false));
  function bagAl(K) { const B = K && bagHepsi()[K.id]; return B && bagGecerli(K, B) ? B : null; }
  function bagKoy(K, tur, id) {
    if (!K) return;
    const H = { ...bagHepsi() }, eski = H[K.id];
    if (tur) { if (!bagGecerli(K, { tur, id }) || (eski && eski.tur === tur && eski.id === id)) return; H[K.id] = { tur, id }; } else { if (!eski) return; delete H[K.id]; }
    BAGM = H;
    try { sessionStorage.setItem(BAG_AN, JSON.stringify(H)); } catch (e) { /* bellekte kalır */ }
  }
  // bağlamın kümeleri: kavramlar, sorular, bölümler
  function bagKume(K, B) {
    if (!bagGecerli(K, B)) return null;
    const L = K.kavramlar || [];
    if (B.tur === 'kv') { const k = kavramBul(K, B.id); return { tur: 'kv', id: k.id, ad: k.ad, kv: new Set([k.id]), sq: new Set(k.sorular || []), bol: new Set(k.bolum ? [k.bolum] : []) }; }
    if (B.tur === 'soru') { const q = K.sorular[B.id]; return { tur: 'soru', id: B.id, ad: `${B.id}${q && q.baslik ? ` · ${q.baslik}` : ''}`, kv: new Set(L.filter((k) => (k.sorular || []).includes(B.id)).map((k) => k.id)), sq: new Set([B.id]), bol: new Set(K.bolumler.filter((b) => bolumSorulari(K, b).includes(B.id)).map((b) => b.id)) }; }
    const b = K.bolumler.find((x) => x.id === B.id);
    return { tur: 'bol', id: b.id, ad: bolumAd(K, b), kv: new Set(L.filter((k) => k.bolum === b.id).map((k) => k.id)), sq: new Set(bolumSorulari(K, b)), bol: new Set([b.id]) };
  }
  const bagAdi = (F, n = 34) => kisalt(F.ad, n);
  function bagCoz(K, s) { const m = /^@(kv|soru|bol):(.+)$/.exec(String(s || '')); return m ? bagKume(K, { tur: m[1], id: m[2] }) : null; }
  // düğmenin hedefi: taban görünüm (_kesin …) + bağlam
  function bagKp(K, base, F = bagKume(K, bagAl(K))) {
    if (!F) return base === '_sinav' ? snHedef(K) : base;
    const kv1 = F.tur === 'kv' ? F.id : [...F.kv][0];
    if (base === '_sinav') return snVar(K) ? snHedef(K, F.tur === 'kv' ? F.id : F.tur === 'soru' ? `_soru/${F.id}` : `_bol/${F.id}`) : base;
    if (base === '_kars') return kv1 ? `_kars/+${kv1}` : base;
    if (base === '_pusula') { const P = bagPuAkis(K, F); if (!P) return base; return P.yakin === 'kendi' ? `_pusula/${P.a.id}` : `_pusula/${P.a ? `${P.a.id}/` : ''}@${F.tur}:${F.id}`; }
    return `${base}/@${F.tur}:${F.id}`;
  }
  // Vize pusulası: bağlamın kendi akışı; yoksa aynı bölümün akışı; o da yoksa bölüm sırasında en yakın akış (asla bağlamsız liste değil).
  // yakin: 'kendi' | 'bolum' | 'komsu' | 'yok' (bölümü bilinmeyen bağlam: liste + şerit)
  function bagPuAkis(K, F) {
    if (!F || !puVar(K)) return null;
    const L = K.pusula.akis || [];
    const a = L.find((x) => (x.kavram || []).some((k) => F.kv.has(k)));
    if (a) return { a, yakin: 'kendi' };
    const BI = (K.bolumler || []).map((b) => b.id);
    const bolI = (id) => { const k = kavramBul(K, id); return k && k.bolum ? BI.indexOf(k.bolum) : -1; };
    const H = [...F.bol].map((b) => BI.indexOf(b)).filter((i) => i >= 0);
    if (!H.length) F.kv.forEach((id) => { const i = bolI(id); if (i >= 0) H.push(i); });
    let en = null, d0 = Infinity;
    if (H.length) L.forEach((x) => (x.kavram || []).forEach((id) => { const i = bolI(id); if (i < 0) return; const d = Math.min(...H.map((h) => Math.abs(h - i))); if (d < d0) { d0 = d; en = x; } }));
    return en ? { a: en, yakin: d0 === 0 ? 'bolum' : 'komsu' } : { a: null, yakin: 'yok' };
  }
  const bagPuNot = (P) => (P && P.yakin !== 'kendi' ? (P.a ? `kendi el hesabı akışı yok; ${P.yakin === 'bolum' ? 'aynı konudan' : 'en yakın'}: ${P.a.ad}` : 'kendi el hesabı akışı yok') : '');
  // görünüm süzgeci: izinli satırlar (data-ck değerleri); genis = aynı bölümün kavramları
  function bagIzin(K, bas, F, genis) {
    const kv = genis ? new Set((K.kavramlar || []).filter((k) => F.bol.has(k.bolum)).map((k) => k.id)) : F.kv;
    const sq = genis ? new Set(K.bolumler.filter((b) => F.bol.has(b.id)).flatMap((b) => bolumSorulari(K, b))) : F.sq;
    const kvMi = (o) => (o.kavram || []).some((x) => kv.has(x)), sqMi = (o) => (o.soru || []).some((x) => sq.has(x)) || (o.hazir || []).some((z) => sq.has(z.soru));
    if (bas === '_sozluk') {
      const en = new Set();
      (K.sozluk || []).forEach((s) => { if ((s.kavram || []).some((x) => kv.has(x))) en.add(enNorm(s.en)); });
      kv.forEach((id) => { const k = kavramBul(K, id); if (k && k.en) en.add(enNorm(k.en)); kavramTerim(K, id).forEach((t) => { if (t.en) en.add(enNorm(t.en)); }); ((dilK(K, id) || {}).terim || []).forEach((t) => { if (t.en) en.add(enNorm(t.en)); }); });
      return new Set((K.sozluk || []).filter((s) => en.has(enNorm(s.en))).map((s) => `_sozluk/${s.en}`));
    }
    if (bas === '_terim') return new Set([...kv].flatMap((id) => kavramTerim(K, id).map((t) => `_terim/${t.id}`)));
    if (bas === '_hesap') return new Set(HS(K).filter((h) => (F.tur === 'soru' && !genis ? sqMi(h) || kvMi(h) : kvMi(h))).map((h) => `_hesap/${h.id}`));
    const T = bas === '_tur' ? turlar(K) : bas === '_tepkime' ? tepkimeler(K) : bas === '_dongu' ? donguler(K) : [];
    return new Set(T.filter((x) => kvMi(x) || sqMi(x)).map((x) => `${bas}/${x.id}`));
  }
  // liste görünümünde izinsiz satırları çıkarır; hiç yoksa aynı bölüme genişler
  function bagSuzListe(K, bas, F) {
    let izin = bagIzin(K, bas, F, false), genis = false;
    if (!izin.size && F.tur !== 'bol') { izin = bagIzin(K, bas, F, true); genis = izin.size > 0; }
    $$('li', ckIc).forEach((li) => { const a = li.querySelector(':scope > a[data-ck]'); if (a && !izin.has(a.dataset.ck)) li.remove(); });
    $$('section', ckIc).forEach((s) => { if (s.querySelector('ul, ol') && !s.querySelector('li')) s.remove(); });
    $$('ul, ol', ckIc).forEach((u) => { if (!u.children.length) u.remove(); });
    return { n: izin.size, genis };
  }
  const bagSeritHTML = (base, F, metin) => `<p class="bag-serit" role="note">${sim(BAG_SIM[F.tur])}<span>${metin}</span>${ckBag(base, `${sim('raf')}Tüm kitap`, 'bag-tum').replace('<a ', '<a data-bagtum="1" title="Bağlamsız: bütün kitap" ')}</p>`;
  // ckGoster çizdikten sonra: süzgeç + şerit + atlas işareti
  function bagUygula(K, bas) {
    const F = BAGF; if (!F) return;
    const ad = `<b>${kac(bagAdi(F, 60))}</b>`;
    let metin = '';
    if (bas === '_atlas') {
      const on = [];
      if (F.tur === 'bol') { const h = $(`#ck-ic .at-bol h3 a[data-ck="_bol/${CSS.escape(F.id)}"]`); if (h) on.push(h.closest('.at-bol')); }
      F.kv.forEach((id) => { const a = $(`#ck-ic .kv-li > a[data-ck="${CSS.escape(id)}/tanim"]`); if (a) on.push(a.closest('.kv-li')); });
      if (F.tur === 'soru') $$(`#ck-ic [data-soru="${CSS.escape(F.id)}"]`).forEach((x) => on.push(x));
      on.forEach((x) => x.classList.add('bag-on'));
      metin = `${ad} atlasta işaretli${on.length > 1 ? ` · ${on.length} yer` : ''}`;
      ckIc.insertAdjacentHTML('afterbegin', bagSeritHTML('_atlas', F, metin));
      const ilk = on[0];
      if (ilk) requestAnimationFrame(() => { const r = ilk.getBoundingClientRect(), c = ckIc.getBoundingClientRect(); ckIc.scrollTop += r.top - c.top - Math.min(120, c.height * 0.25); });
      return;
    }
    if (bas === '_pusula') {
      const P = bagPuAkis(K, F); if (!P) return;
      metin = P.yakin === 'kendi' ? `${ad} için el hesabı akışı` : P.a ? `${ad} için kendi el hesabı akışı yok · ${P.yakin === 'bolum' ? 'aynı konudan' : 'en yakın'}: <b>${kac(P.a.ad)}</b>` : `${ad} için kendi el hesabı akışı yok · aşağıdaki akışlardan birini seç`;
      ckIc.insertAdjacentHTML('afterbegin', bagSeritHTML('_pusula', F, metin));
      return;
    }
    if (bas === '_ag') { const n = $$('#ck-ic .ag-d:not(.ag-mrk)').length; metin = `${ad} merkezde · ${n} bağlı kavram`; }
    else if (bas === '_kesin') { const S = BAGS || { n: 0, m: 0 }; metin = S.n || S.m ? `${ad} · ${S.n} kesin adım${S.m ? ` · ${S.m} kavram notu` : ''}${S.genis ? ' (kendi sorusunda yok; aynı konudan)' : ''}` : `${ad} için işaretli kesin adım yok`; }
    else if (BAG_SAY[bas]) { const S = bagSuzListe(K, bas, F); metin = S.n ? `${ad} · ${S.n} ${BAG_SAY[bas]}${S.genis ? ' (kendisinde yok; aynı konudan)' : ''}` : `${ad} için ${BAG_SAY[bas]} yok`; if (!S.n) ckIc.insertAdjacentHTML('beforeend', `<p class="yok">Bu bağlama bağlı ${BAG_SAY[bas]} bulunamadı. Bütün liste için «Tüm kitap».</p>`); }
    else return;
    ckIc.insertAdjacentHTML('afterbegin', bagSeritHTML(bas, F, metin));
  }
  // çekmece rotasından bağlam (görünümün kendi süzgeci öncelikli)
  function bagCkKoy(K, bas, kalan, F) {
    if (F) { bagKoy(K, F.tur, F.id); return; }
    const x = kalan[0];
    if (bas === '_soru' || bas === '_adim') { if (x) bagKoy(K, 'soru', x); }
    else if (bas === '_bol') { if (x) bagKoy(K, 'bol', x); }
    else if (bas === '_konu') { const o = x && ogeBul(K, x); if (o && o.b) bagKoy(K, 'bol', o.b.id); }
    else if (bas === '_sinav') { if (x === 'kavram' && kalan[1]) bagKoy(K, 'kv', kalan[1]); else if (x === 'soru' && kalan[1]) bagKoy(K, 'soru', kalan[1]); else if (x === 'bol' && kalan[1]) { if (kalan[2]) bagKoy(K, 'kv', kalan[2]); else bagKoy(K, 'bol', kalan[1]); } }
    else if (bas === '_terim') { const t = x && terimBul(K, x), kv = t && ((t.bag || {}).kavram || [])[0]; if (kv) bagKoy(K, 'kv', kv); }
    else if (bas === '_hesap') { const h = x && hesapBul(K, x), kv = h && (h.kavram || [])[0]; if (kv) bagKoy(K, 'kv', kv); }
    else if (bas === '_sozluk') { const s = x && szBul(K, kalan.join('/').split('~')[0]), kv = s && (s.kavram || [])[0]; if (kv) bagKoy(K, 'kv', kv); }
    else if (bas && !bas.startsWith('_') && kavramBul(K, bas)) bagKoy(K, 'kv', bas);
  }
  // ana sayfa rotasından bağlam: soru / bölüm sayfası; kitabın köküne dışarıdan girişte bağlam sıfırlanır
  function bagAnaKoy(K, parca, onceki) {
    const x = parca[1];
    if (x && /^S\d+$/.test(x) && K.sorular[x]) bagKoy(K, 'soru', x);
    else if (x === 'bol' && parca[2]) bagKoy(K, 'bol', parca[2]);
    else if (!x && String(onceki || '').split('/')[0] !== K.id) bagKoy(K, null);
  }
  // [data-bagk] düğmeleri: hedef + ad (+ yazılı düğmede alt satır)
  function bagDugYaz() {
    const K = simdiK; if (!K) return;
    const F = bagKume(K, bagAl(K)), ad = F ? bagAdi(F) : '';
    $$('[data-bagk]').forEach((el) => {
      if (el.closest('[data-bagtum]')) return;
      const base = el.dataset.bagk, kp = bagKp(K, base, F), bagli = !!F && kp !== base;
      if (el.dataset.ck != null) { el.dataset.ck = kp; if (el.hasAttribute('href') && ckDurum) el.setAttribute('href', `#${ckDurum.onEk}/k/${kp}`); }
      else if (el.dataset.ckac != null) { el.dataset.ckac = kp; if (el.hasAttribute('href')) el.setAttribute('href', `#${anaYol(K)}/k/${kp}`); }
      else if (el.dataset.git != null) el.dataset.git = String(el.dataset.git).replace(/\/k\/.*$/, `/k/${kp}`);
      else if (el.hasAttribute('href')) el.setAttribute('href', String(el.getAttribute('href')).replace(/\/k\/.*$/, `/k/${kp}`));
      if (el.dataset.bagad == null) el.dataset.bagad = (el.getAttribute('title') || el.getAttribute('data-et') || el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim();
      let t = bagli ? `${el.dataset.bagad} · ${ad}` : el.dataset.bagad;
      if (bagli && base === '_pusula') { const n = bagPuNot(bagPuAkis(K, F)); if (n) t += ` (${n})`; }
      el.setAttribute('title', t);
      if (el.matches('.ks-git')) { const n = $('.ks-git-n', el); if (n) { if (n.dataset.ilk == null) n.dataset.ilk = n.textContent; n.textContent = bagli ? ` · ${ad}` : n.dataset.ilk; } } // bağlamlıyken kitabın toplam adım sayısı değil, bağlamın adı
      if (el.hasAttribute('data-et')) el.setAttribute('data-et', t);
      if (el.hasAttribute('aria-label') || bagli) el.setAttribute('aria-label', t);
      el.classList.toggle('bagli', bagli);
      if (el.matches('.ka-cip, .at-kutu')) { let s = $('.bag-alt', el); if (bagli) { if (!s) { s = document.createElement('small'); s.className = 'bag-alt'; el.append(s); } s.textContent = ad; } else if (s) s.remove(); }
    });
  }
  window.__dkBag = { al: () => bagAl(simdiK), kume: () => { const F = bagKume(simdiK, bagAl(simdiK)); return F && { tur: F.tur, id: F.id, ad: F.ad, kv: [...F.kv], sq: [...F.sq], bol: [...F.bol] }; }, kp: (b) => bagKp(simdiK, b), izin: (bas) => { const F = bagKume(simdiK, bagAl(simdiK)); return F ? [...bagIzin(simdiK, bas, F, false)] : null; }, sifirla: () => bagKoy(simdiK, null) };
  /* ---------- ETK7-B (ETK6-5) KAYBOLMA YOK: «Kaldığın yere dön» çipi + katlı «Buradasın» ----------
     Ana akışta başka bir sayfaya (soru / bölüm / akış / atlas) atlayınca okunan yer (ilk görünür bloğun imzası, sbImza) saklanır ve tepede
     küçük çip belirir: «Kaldığın yere dön · S10 · Thiessen…» (dokun → o sayfa, aynı blok aynı yerde; × kapatır; 14 sn sonra küçülür).
     Yalnız gerçekten okunan yer saklanır (sayfanın başından ≥ 200 px inilmişse); aynı sorunun adım çapası (a3 / o2 / yol / oz) atlama sayılmaz.
     Başlık: soru üst satırında katlı «Buradasın» (dokun → kitap › bölüm › soru yolu, bağlarıyla); çekmece kırıntısında gizli halka varsa
     sonunda «…» (dokun → yolun tamamı; eski «kırıntıya dokun» davranışı aynen). Kanca window.__dkKaldigin. */
  const KY = { geri: null, don: null, el: null, z: 0 };
  const kyAnahtar = (onEk) => { const P = String(onEk || '').split('/'); return ['bol', 'akis'].includes(P[1]) ? P.slice(0, 3).join('/') : P.slice(0, 2).join('/'); };
  function kyAd(onEk) {
    const P = String(onEk || '').split('/'), K = simdiK; if (!K) return P[1] || '';
    if (P[1] === 'bol') { const b = (K.bolumler || []).find((x) => x.id === P[2]); return b ? b.ad : 'Bölüm'; }
    if (P[1] === 'akis') return 'Kitap akışı';
    if (P[1] === 'kavram' || P[1] === 'atlas') return 'Konu atlası';
    const q = K.sorular && K.sorular[P[1]]; return q ? `${q.id} · ${q.baslik || ''}` : P[1] || K.kod;
  }
  function kyAyrildi(eski, yeni) {
    if (!eski || GOMULU || kyAnahtar(eski) === kyAnahtar(yeni)) return;
    let im = null; try { im = sbImza(); } catch (e) { im = null; }
    if (!im || (im.sY || 0) < 200) return; // okunmamış sayfa: önceki okunan yer kalır
    KY.geri = { rota: eski, imza: im, ad: kyAd(eski) };
  }
  const KY_IK = '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
  /* ESZ2: «Kaldığın yere dön» artık sayfanın üstünde yüzen çip DEĞİL (telefonda içerik düğmelerini örtüyordu): tek çubukta, «⋯»nın hemen solunda
     tek simge (.ab-s; adı imleçle / basılı tutunca). Çubuk sığmazsa ustSigdir onu da «⋯» listesine satır olarak taşır. Kapatmak: basılı tut /
     sağ tık → «Bu öneriyi gizle» (dk-ky sağlayıcısı). Dönünce ya da o sayfaya kendin gidince kalkar. */
  function kyCip() {
    const g = KY.geri, u = $('#ust'), var0 = u && $('.ky-dug', u);
    if (!g || GOMULU || kyAnahtar(sonSayfa) === kyAnahtar(g.rota)) { if (var0) { var0.remove(); ustSigdir(); } KY.el = null; return; }
    let b = var0;
    if (!b) {
      const yer = u && $('.takip > .tk-dah', u); if (!yer) return;
      b = document.createElement('button'); b.type = 'button'; b.className = 'ab-s us ky-dug';
      b.innerHTML = `${KY_IK}<span class="ab-et"></span>`;
      yer.before(b);
    }
    const ad = `Kaldığın yere dön: ${kisalt(g.ad, 46)}`;
    b.setAttribute('aria-label', ad); b.dataset.et = ad; $('.ab-et', b).textContent = ad;
    KY.el = b; ustSigdir();
    b.classList.add('ky-yeni'); clearTimeout(KY.z); KY.z = setTimeout(() => { b.classList.remove('ky-yeni'); }, 2600);
  }
  const kyGit = () => { const x = KY.geri; if (!x) return; KY.don = x; KY.geri = null; if (KY.el) KY.el.remove(); KY.el = null; ustSigdir(); location.hash = '#' + x.rota; };
  const kyGizle = () => { KY.geri = null; if (KY.el) KY.el.remove(); KY.el = null; ustSigdir(); };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.ky-dug'); if (!b || e.button || e.ctrlKey || e.metaKey) return; e.preventDefault(); kyGit(); });
  function kyDondu(sayfa) { const d = KY.don; if (!d || kyAnahtar(d.rota) !== kyAnahtar(sayfa)) return; KY.don = null; setTimeout(() => { try { sbImzaGit(d.imza); } catch (e) { /* yok */ } }, 60); }
  function kyBuradasin() {
    const u = $('.soru-ust', ana), K = simdiK; if (!u || !K || u.querySelector('.bur-ac')) return;
    const P = String(sonSayfa || '').split('/'), q = K.sorular && (K.sorular[P[1]] || null); if (!q) return;
    const b = (K.bolumler || []).find((x) => x.id === q.bolum) || (K.bolumler || []).find((x) => (x.ogeler || []).some((o) => o.id === q.id));
    const yol = [[`#${K.id}/kavram`, K.kisa || K.kod], b ? [`#${K.id}/bol/${b.id}`, b.ad] : null, [null, `${q.id} · ${q.baslik || ''}`]].filter(Boolean);
    u.insertAdjacentHTML('beforeend', `<button type="button" class="bur-ac" aria-expanded="false" title="Buradasın: kitap › bölüm › soru">Buradasın</button><nav class="bur-yol" aria-label="Buradasın" hidden>${yol.map(([h, ad], i) => (i ? '<span class="ayrac" aria-hidden="true">›</span>' : '') + (h ? `<a href="${kac(h)}">${kac(kisalt(ad, 44))}</a>` : `<span>${kac(kisalt(ad, 64))}</span>`)).join('')}</nav>`);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.bur-ac');
    if (b) { const n = b.nextElementSibling, ac = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(ac)); if (n) n.hidden = !ac; return; }
    const k = e.target.closest && e.target.closest('#kirinti'); if (k) { const t = k.querySelector('.kir-bur'); if (t) setTimeout(() => t.setAttribute('aria-expanded', String(k.classList.contains('acik'))), 0); }
  });
  { // var olan işlevlere ince kanca (gövdelerine dokunmadan)
    const sg = soruGoster; soruGoster = function (...a) { const r = sg.apply(this, a); try { kyBuradasin(); } catch (e) { /* yok */ } return r; };
    const ky = kirintiYaz; kirintiYaz = function (...a) { const r = ky.apply(this, a); const k = $('#kirinti'); if (k && k.querySelector('.etk6-kir-ek') && !k.querySelector('.kir-bur')) k.insertAdjacentHTML('beforeend', `<button type="button" class="kir-bur" aria-expanded="${k.classList.contains('acik')}" aria-label="Buradasın: yolun tamamı" title="Buradasın: yolun tamamı">…</button>`); return r; };
  }
  window.__dkKaldigin = { durum: () => ({ geri: KY.geri && { rota: KY.geri.rota, ad: KY.geri.ad, sY: KY.geri.imza.sY }, cip: !!(KY.el && KY.el.isConnected) }) };
  /* ---------- ETK2 DKM (26 Kas): terim kartı ----------
     Veri: terim/<kitap>.json → tools/derle.mjs → src/veri/<kitap>.terim.js (tembel; ana veride yalnız K.terim = {n, v}).
     Çekmece: _terim (bütün terimler, A–Z) · _terim/<id> (kart): tanım TR / EN · formüllerdeki yeri (sembol vurgulu + «bu formülde ne iş görür»)
     · 2–3 görsel (kitap şekli, kavram diyagramı, Akademi / Harita Okulu bağı; tembel) · gerçek meteorolojik örnek · benzer kavramlardan fark
     · bağlar (kavram, soru / adım, hesap aracı, sözlük). Arama sonucunda önizleme (araOnizle). */
  const TV = {};
  const terimVar = (K) => !!(K && K.terim && (K.terim.n || Array.isArray(K.terim.terim)));
  const tvKur = (d) => ({ terim: Array.isArray(d.terim) ? d.terim : [], svg: d.svg || [], bul: new Map((d.terim || []).map((t) => [t.id, t])) });
  /* ETK3 MOBIL (27 Kas): ilk açılışta hafif dizin (veri/<kitap>.terim-dizin.js ~0,2 MB: ad · kısaltma · tür · eş anlam · tanım · bağ; 316'da tam dosya
     1,8 MB). Dizinin sürümü ana veriyle (K.terim.v) tutmazsa ya da dosya yoksa tam dosya. Tam dosya (formül, görsel, örnek, fark) terim kartı
     açılınca, arama kutusuna odaklanınca ve arama ön izlemesinde yüklenir (terimTam); gelince arama dizini tam metinle yeniden kurulur. */
  const betikYukle = (src) => new Promise((ok) => { const s = document.createElement('script'); s.src = src; s.onload = () => ok(true); s.onerror = () => ok(false); document.head.append(s); });
  function terimYukle(K) {
    if (!terimVar(K)) return Promise.resolve(null);
    if (TV[K.id]) return Promise.resolve(TV[K.id]);
    if (Array.isArray(K.terim.terim)) { TV[K.id] = tvKur(K.terim); TV[K.id].tam = true; return Promise.resolve(TV[K.id]); }
    const a = `t:${K.id}`;
    if (!bekleyen[a]) {
      bekleyen[a] = betikYukle(`veri/${K.id}.terim-dizin.js?v=${encodeURIComponent(K.terim.v || '')}`).then(() => {
        const d = (window.DK_TERIM_DIZIN || {})[K.id];
        if (d && d.v === K.terim.v && Array.isArray(d.terim)) { if (!TV[K.id]) { TV[K.id] = tvKur(d); TV[K.id].tam = false; ARD.delete(K.id); } return TV[K.id]; }
        return terimTam(K);
      });
    }
    return bekleyen[a];
  }
  function terimTam(K) {
    if (!terimVar(K)) return Promise.resolve(null);
    if (TV[K.id] && TV[K.id].tam) return Promise.resolve(TV[K.id]);
    if (Array.isArray(K.terim.terim)) return terimYukle(K);
    const a = `tt:${K.id}`;
    if (!bekleyen[a]) bekleyen[a] = betikYukle(`veri/${K.id}.terim.js?v=${encodeURIComponent(K.terim.v || '')}`).then(() => { const d = (window.DK_TERIM || {})[K.id]; if (d) { TV[K.id] = tvKur(d); TV[K.id].tam = true; ARD.delete(K.id); } return TV[K.id] || null; });
    return bekleyen[a];
  }
  const terimler = (K) => (K && TV[K.id] ? TV[K.id].terim : []);
  const terimBul = (K, id) => (K && TV[K.id] ? TV[K.id].bul.get(id) || null : null);
  const terimSira = (K) => [...terimler(K)].sort((a, b) => String(a.tr).localeCompare(String(b.tr), 'tr'));
  const terimEn = (K, en) => { const a = enNorm(en); return a ? terimler(K).find((t) => enNorm(t.en) === a) || null : null; };
  const kavramTerim = (K, kid) => terimler(K).filter((t) => ((t.bag || {}).kavram || []).includes(kid));
  /* ---------- ESZ3 E5 (3 Ara): formül terim çipi kartı — İngilizce ad + «Soruda nasıl geçer» (TR / EN örnek ifade) ----------
     İngilizce ad sırası (yalnız TR adı aynı olan girdiler): kavramın TR ↔ EN terim listesi (K.dil.kavram) · kitap sözlüğü · terim sözlüğü ·
     kavramın kendi İngilizcesi · öbür kavramların terim listesi · soru kalıpları.
     Örnek ifade sırası: soruların TR ↔ EN cümle çiftleri + kalıpları · soru metnindeki TR / EN paragraf çiftleri · kavramın sınav cümleleri;
     yalnız Türkçe soru metni varsa yalnız TR. Eşleşen ifade iki dilde de aynı biçimde (altı çizili). Veri yoksa satır basılmaz.
     Sınama: window.__dkFt.tara(kid) → her formül çipi için {kv, id, sembol, ad, en, tr, enO}. */
  const ftKat = (s) => katla(String(s || '').replace(/<[^>]+>/g, ' ').replace(/\([^)]*\)/g, ' ')).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  // son sözcüğün tamlama eki (-ı/-i/-u/-ü, -sı/-si…) atılır, yumuşamış son ğ → k: «yüzey sıcaklığı» ↔ «yüzey sıcaklık», «debisi» ↔ «debi»
  const ftKok = (v) => { const W = v.split(' '), w = W.pop(); if (w.length < 5) return v; const x = w.replace(/s?[iu]$/, '').replace(/g$/, 'k'); return x === w || x.length < 3 ? v : [...W, x].join(' '); };
  function ftAdlar(s) { // ad biçimleri: parantezsiz tam ad + virgül / noktalı virgül / eğik çizgi / «ya da» parçaları (+ eksiz biçimleri)
    const S = new Set(), ek = (x) => { S.add(x); const k = ftKok(x); if (k !== x) S.add(k); }, a = ftKat(s); if (a) ek(a);
    String(s || '').replace(/\([^)]*\)/g, ' ').split(/[,;]|\sya da\s|\sveya\s|\sor\s/).forEach((p) => { const x = ftKat(p); if (x.length >= 2) ek(x); });
    return S;
  }
  const ftKac = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[^\\p{L}\\p{N}]+');
  const ftRx = (S0) => { const S = new Set(S0); S0.forEach((v) => { if (v.length >= 7 && /k$/.test(v)) S.add(v.slice(0, -1)); }); const L = [...S].filter((v) => v.length >= 3).sort((a, b) => b.length - a.length); return L.length ? new RegExp(`(^|[^\\p{L}\\p{N}])(${L.map(ftKac).join('|')})`, 'u') : null; };
  function ftEn(K, k, t) {
    const A = ftAdlar(t.ad), es = (s) => [...ftAdlar(s)].some((v) => A.has(v)), D = dilK(K, k.id);
    // ad sonunda parantezli eş ad taşıyorsa («girdap (vortisite)»): parantez içi ad + aynı sembol taşıyan terim önce (yalın «girdap» → eddy yanılgısı);
    // parantez adın ortasındaysa («kaynak (emisyon) hızı») bütün adı nitelemez → kullanılmaz
    const PA = String(t.ad || '').match(/\(([^)]+)\)\s*$/);
    if (PA && t.sembol) {
      const AP = ftAdlar(PA[1]);
      const sm = (x) => String(x || '').normalize('NFKC').trim(), r0 = terimler(K).find((x) => x.en && x.kisa && sm(x.kisa) === sm(t.sembol) && [...ftAdlar(x.tr)].some((v) => AP.has(v)));
      if (r0) return { en: r0.en, ipa: '', kay: 'terim-p' };
    }
    let r = D && (D.terim || []).find((x) => es(x.tr)); if (r) return { en: r.en, ipa: r.ipa || '', kay: 'dil' };
    r = (K.sozluk || []).find((x) => es(x.tr)); if (r) return { en: r.en, ipa: r.ipa || '', kay: 'sozluk' };
    // terim sözlüğünde yalnız TR adı aynı olan (eş anlam listesi ve sembol eşleşmesi yakın ama farklı terimleri getirebiliyor: kullanılmaz)
    r = terimler(K).find((x) => x.en && es(x.tr)); if (r) return { en: r.en, ipa: '', kay: 'terim' };
    if (k.en && es(k.ad)) return { en: k.en, ipa: '', kay: 'kavram' };
    for (const S of Object.values((K.dil || {}).kavram || {})) { r = (S.terim || []).find((x) => es(x.tr)); if (r) return { en: r.en, ipa: r.ipa || '', kay: 'dil2' }; }
    for (const S of Object.values((K.dil || {}).soru || {})) { r = (S.kalip || []).find((x) => es(x.tr)); if (r) return { en: r.en, ipa: '', kay: 'kalip' }; }
    return null;
  }
  // düz metinde ilk eşleşmenin çevresi; eşleşme <u> içinde (katlama karakter karakter yapılır → konum korunur)
  function ftKesit(s0, rx, uz = 130) {
    const s = duzMetin(s0).replace(/\s+/g, ' ').trim(), M = []; let f = '';
    for (let i = 0; i < s.length; i++) { const c = katla(s[i]); for (let j = 0; j < c.length; j++) M.push(i); f += c; }
    M.push(s.length);
    const m = rx ? rx.exec(f) : null;
    if (!m) return kac(s.length > uz ? `${s.slice(0, uz - 1).replace(/\s+\S*$/, '')}…` : s);
    const b0 = M[m.index + m[1].length], b1 = M[m.index + m[0].length];
    let a = Math.max(0, b0 - 55), z = Math.min(s.length, b1 + 75);
    if (a > 0) { const w = s.indexOf(' ', a); a = w >= 0 && w < b0 ? w + 1 : a; }
    if (z < s.length) { const w = s.lastIndexOf(' ', z); z = w > b1 ? w : z; }
    return `${a > 0 ? '…' : ''}${kac(s.slice(a, b0))}<u class="ftk-hd">${kac(s.slice(b0, b1))}</u>${kac(s.slice(b1, z))}${z < s.length ? '…' : ''}`;
  }
  function ftParagraf(h) { // soru metnindeki TR / EN paragraf çiftleri («TR: … / EN: …» ya da p.tr-en.tr / p.tr-en.en)
    const P = [...String(h || '').matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)].map((m) => ({ a: m[1], t: duzMetin(m[2]).replace(/\s+/g, ' ').trim() })), tr = [], en = [];
    for (const p of P) {
      if (/tr-en\s+en\b|lang="en"/.test(p.a) || /^EN\s*:/.test(p.t)) en.push(p.t.replace(/^EN\s*:\s*/, ''));
      else if (/tr-en\s+tr\b/.test(p.a) || /^TR\s*:/.test(p.t)) tr.push(p.t.replace(/^TR\s*:\s*/, ''));
    }
    return tr.length && tr.length === en.length ? tr.map((x, i) => ({ tr: x, en: en[i] })) : [];
  }
  function ftOrnek(K, k, t, en) {
    const rT = ftRx(ftAdlar(t.ad)), rE = en ? ftRx(ftAdlar(en)) : null, kt = (s) => katla(duzMetin(s));
    const ts = (s) => !!(rT && rT.test(kt(s))), es = (s) => !!(rE && rE.test(kt(s)));
    const Q = [...new Set([...(k.sorular || []), ...Object.keys(K.sorular || {})])].filter((x) => K.sorular[x]), C = [];
    for (const id of Q) { const S = dilS(K, id); if (S) [...(S.cift || []), ...(S.kalip || [])].forEach((c) => C.push({ tr: c.tr, en: c.en, sid: id })); }
    for (const id of Q) ftParagraf(K.sorular[id].soru).forEach((c) => C.push({ ...c, sid: id }));
    const D = dilK(K, k.id); if (D) [...(D.sinav || []), ...(D.cumle || [])].forEach((c) => C.push({ tr: c.tr, en: c.en, sid: '' }));
    const c = C.find((x) => x.tr && x.en && ts(x.tr) && es(x.en)) || C.find((x) => x.tr && x.en && (es(x.en) || ts(x.tr)));
    if (c) return { tr: ftKesit(c.tr, rT), en: ftKesit(c.en, rE), sid: c.sid };
    if (!rT) return null;
    for (const id of Q) { // yalnız Türkçe soru metni
      const s = duzMetin(String(K.sorular[id].soru || '').replace(/<div class="yaz"[\s\S]*?<\/div>/g, ' ')).replace(/\s+/g, ' ').trim();
      if (!ts(s)) continue;
      const cu = s.split(/(?<=[.?!])\s+/).find(ts) || s;
      return { tr: ftKesit(cu.replace(/^(Soru|Konu)\s*:\s*/, ''), rT), en: '', sid: id };
    }
    return null;
  }
  const FT_IK = IK('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>');
  function ftKartEk(K, k, t) {
    if (!K || !k) return { en: '', so: '' };
    const E = ftEn(K, k, t), O = ftOrnek(K, k, t, E && E.en);
    const en = E ? `<p class="ftk-en" lang="en"><span class="ftk-et">EN</span><b>${kac(E.en)}</b>${E.ipa ? ` <span class="ftk-ipa">/${kac(E.ipa)}/</span>` : ''}</p>` : '';
    const so = O && (O.tr || O.en) ? `<div class="ftk-soru"><p class="ftk-sb">${FT_IK}<span>Soruda nasıl geçer${O.sid ? ` · <span class="ftk-sid">${kac(O.sid)}</span>` : ' · sınav cümlesi'}</span></p>${O.tr ? `<p class="ftk-tr" lang="tr"><span class="ftk-et">TR</span><span>${O.tr}</span></p>` : ''}${O.en ? `<p class="ftk-enc" lang="en"><span class="ftk-et">EN</span><span>${O.en}</span></p>` : ''}</div>` : '';
    return { en, so };
  }
  window.__dkFt = {
    tara: (kid) => {
      const K = (window.DK || {})[kid]; if (!K) return null; const R = [];
      for (const k of K.kavramlar || []) { const P = (k.parcalar || {}).formul; if (!P) continue; (P.terimler || []).forEach((t) => { const E = ftEn(K, k, t), O = ftOrnek(K, k, t, E && E.en); R.push({ kv: k.id, id: t.id, sembol: t.sembol, ad: t.ad, en: E ? E.en : '', kay: E ? E.kay : '', tr: !!(O && O.tr), enO: !!(O && O.en), sid: O ? O.sid : '' }); }); }
      return R;
    },
  };
  const TERIM_TUR_AD = { kavram: 'kavram', olcu: 'büyüklük', birim: 'birim', yontem: 'yöntem', surec: 'süreç', cihaz: 'cihaz', kod: 'kod' };
  const GORSEL_AD = { sekil: 'Kitap şekli', diyagram: 'Kavram diyagramı', sim: 'Akademi simülasyonu', lab: 'Harita Okulu laboratuvarı', dis: 'Kaynak' };
  const semNorm = (s) => norm(String(s || '').replace(/[\s{}_^\\]/g, ''));
  const kisaUrl = (u) => String(u || '').replace(/^https:\/\/akinci22\.github\.io\/atmosfer-akademisi\//, '').replace(/^https?:\/\//, '').replace(/^\.\.\//, '');
  // terimin kitaptaki formülleri: kavram formül terimlerinde sembolü terimin kısaltmasıyla eşleşenler (en çok 3)
  function kitapFormulleri(K, t) {
    const k0 = semNorm(t.kisa); if (!k0) return [];
    const L = [];
    for (const k of K.kavramlar || []) { const P = (k.parcalar || {}).formul; if (!P || P.tex == null) continue; const x = (P.terimler || []).find((y) => semNorm(y.sembol) === k0); if (x) L.push({ k, P, x }); }
    return L.slice(0, 3);
  }
  const terimAdHTML = (K, id) => { const t = terimBul(K, id); if (t) return ckBag(`_terim/${t.id}`, kac(t.tr), 'tk-ad'); const k = kavramBul(K, id); return k ? ckBag(`${k.id}/tanim`, `${kac(k.sembol)} · ${kac(k.ad)}`, 'tk-ad') : kac(id); };
  function terimGorselHTML(K, g) {
    const bas = kac(g.baslik || GORSEL_AD[g.tur] || '');
    if (g.tur === 'sekil') return `<figure class="tk-g"><a class="tk-g-res" href="${kac(g.ref)}" target="_blank" rel="noopener"><img src="${kac(g.ref)}" alt="${bas}" loading="lazy" decoding="async"></a><figcaption><span class="tk-g-tur">${GORSEL_AD.sekil}</span>${bas}</figcaption></figure>`;
    if (g.tur === 'diyagram') {
      const id = String(g.ref).replace(/\/diyagram$/, ''), k = kavramBul(K, id), P = k && (k.parcalar || {}).diyagram;
      return P ? `<figure class="tk-g tk-g-dy" data-tk-dy="${kac(id)}"><div class="tk-g-kap"></div><figcaption><span class="tk-g-tur">${GORSEL_AD.diyagram}</span>${ckBag(`${id}/diyagram`, `${bas} ›`, 'tk-g-bag')}</figcaption></figure>` : '';
    }
    return `<a class="tk-g tk-g-dis" href="${kac(g.ref)}" target="_blank" rel="noopener"><span class="tk-g-tur">${GORSEL_AD[g.tur] || 'Bağ'}</span><b>${bas}</b><span class="tk-g-url">${kac(kisaUrl(g.ref))} ↗</span></a>`;
  }
  // kavram diyagramı küçük resmi: görününce çizilir (IntersectionObserver), çizim kitabın kendi Sekil işlevi
  let tkGozcu = null;
  function terimDiyagramKur(kok, K) {
    const L = $$('.tk-g-dy', kok); if (!L.length) return;
    const ciz = (f) => { if (f.dataset.cizildi) return; f.dataset.cizildi = '1'; const k = kavramBul(K, f.dataset.tkDy), P = k && k.parcalar.diyagram, kap = $('.tk-g-kap', f); try { if (P && window.Sekil && window.Sekil[P.sekil]) window.Sekil[P.sekil](kap, P.ayar || {}); } catch (e) { kap.textContent = ''; } };
    if (tkGozcu) tkGozcu.disconnect();
    if (typeof IntersectionObserver === 'undefined') { L.forEach(ciz); return; }
    tkGozcu = new IntersectionObserver((G) => G.forEach((x) => { if (x.isIntersecting) { ciz(x.target); tkGozcu.unobserve(x.target); } }), { root: ckIc, rootMargin: '200px 0px' });
    L.forEach((f) => tkGozcu.observe(f));
  }
  const soruBagHTML = (K, s) => { const m = /^(S\d+)(?:\/([ao])(\d+))?$/.exec(String(s)); if (!m || !K.sorular[m[1]]) return ''; const q = K.sorular[m[1]]; return m[2] ? `<a class="soru-bag" href="#${K.id}/${kac(s)}" data-soru="${kac(s)}">${m[1]} · ${m[3]}. adım <span class="yok">${kac(kisalt(q.baslik, 40))}</span></a>` : soruCip(K, m[1], true); };
  function terimKartHTML(K, t, kisa) {
    const tv = TV[K.id], F = (t.formul || []).filter((f) => f && f.tex), G = (t.gorsel || []).filter((g) => g && g.ref), b = t.bag || {};
    const kf = kitapFormulleri(K, t), sz = szBul(K, t.en);
    let h = `<div class="tk-ust">${t.kisa ? `<span class="tk-kisa">${semHTML(t.kisa)}</span>` : ''}${t.tur ? `<span class="tk-tur">${kac(TERIM_TUR_AD[t.tur] || t.tur)}</span>` : ''}${(t.es || []).length ? `<span class="tk-es"><span class="yok">Öbür adları:</span> ${t.es.slice(0, 5).map(kac).join(' · ')}</span>` : ''}</div>`;
    h += `<section class="tk-b tk-tanim"><h3>Tanım</h3>${(t.tanim || []).length ? `<ul>${t.tanim.map((x) => `<li>${kac(x)}</li>`).join('')}</ul>` : ''}${t.tanim_en ? `<p class="tk-en" lang="en">${kac(t.tanim_en)}</p>` : ''}</section>`;
    if (kisa) return h + `<p class="ar-dug">${ckBag(`_terim/${t.id}`, 'Terim kartını aç', 'kucuk')}</p>`;
    if (F.length || kf.length) {
      h += `<section class="tk-b tk-formul"><h3>Formüllerdeki yeri</h3>${F.map((f) => `<figure class="tk-f" data-ab-terim="${kac(t.id)}"><div class="tk-f-svg">${tv && f.s != null ? tv.svg[f.s] || '' : `<code>${kac(f.tex)}</code>`}</div>${f.rol ? `<figcaption><b>Bu formülde ne iş görür?</b> ${kac(f.rol)}</figcaption>` : ''}</figure>`).join('')}`;
      if (kf.length) h += `<p class="tk-alt">Kitaptaki formüllerde:</p>${kf.map(({ k, P, x }) => `<figure class="tk-f tk-f-kitap" data-ab-kavram="${kac(k.id)}"><div class="tk-f-svg" data-tex="${P.tex}"></div><figcaption><b>${kac(x.sembol)}</b> — ${kac(x.ad)}${x.birim ? ` <span class="yok">(${kac(x.birim)})</span>` : ''} · ${ckBag(`${k.id}/formul`, `${kac(k.ad)} ›`, 'tk-ad')}</figcaption></figure>`).join('')}`;
      h += '</section>';
    }
    if (G.length) h += `<section class="tk-b tk-gorsel"><h3>Görseller</h3><div class="tk-g-liste">${G.slice(0, 4).map((g) => terimGorselHTML(K, g)).join('')}</div></section>`;
    if (t.ornek && t.ornek.metin) h += `<section class="tk-b tk-ornek"><h3>Gerçek meteorolojik örnek</h3><div class="tk-ornek-kutu">${t.ornek.baslik ? `<b>${kac(t.ornek.baslik)}</b>` : ''}<p>${kac(t.ornek.metin)}</p></div></section>`;
    if ((t.fark || []).length) h += `<section class="tk-b tk-fark"><h3>Benzer kavramlardan farkı</h3><div class="tk-fark-kap"><table class="tk-fark-t"><thead><tr><th scope="col">Bununla</th><th scope="col">Farkı</th></tr></thead><tbody>${t.fark.map((f) => `<tr><th scope="row">${terimAdHTML(K, f.ile)}</th><td>${kac(f.fark)}</td></tr>`).join('')}</tbody></table></div></section>`;
    const kv = kvSira(K, b.kavram), sq = (b.soru || []).map((s) => soruBagHTML(K, s)).filter(Boolean), hs = (b.hesap || []).map((id) => hesapBul(K, id)).filter(Boolean);
    if (kv.length || sq.length || hs.length || sz) {
      h += `<section class="tk-b tk-bag"><h3>Bağlar</h3>`;
      if (kv.length) h += `<div class="tk-bag-sat"><span class="yok">Kavram</span>${kv.map((k) => ckBag(`${k.id}/tanim`, `${kac(k.sembol)} · ${kac(k.ad)}`, 'soru-bag')).join('')}</div>`;
      if (sq.length) h += `<div class="tk-bag-sat"><span class="yok">Soru · adım</span>${sq.join('')}</div>`;
      if (hs.length) h += `<div class="tk-bag-sat"><span class="yok">Hesapla</span>${hs.map((x) => ckBag(`_hesap/${x.id}`, kac(iki(x.ad).tr), 'soru-bag')).join('')}</div>`;
      if (sz) h += `<div class="tk-bag-sat"><span class="yok">Sözlük</span>${ckBag(`_sozluk/${sz.en}`, `<span lang="en">${kac(sz.en)}</span> · okunuş, örnek cümle`, 'soru-bag')}</div>`;
      h += '</section>';
    }
    h += `<p class="yok tk-kaynak">Kaynak: ${kac(t.kaynak || 'kitap')}${t.emin === false ? ' · <span class="tk-taslak">doğrulaması sürüyor</span>' : ''}</p>`;
    return h;
  }
  const kavramTerimHTML = (K, k) => { const L = kavramTerim(K, k.id); return L.length ? `<section class="tk-ilgili"><h3>Terim kartları</h3><div class="ilgili">${L.map((t) => ckBag(`_terim/${t.id}`, tIkinci(t.tr, t.en) ? `${tAdA(t.tr, t.en)} <span class="yok t-ikinci">${kac(t.tr)}</span>` : `${kac(t.tr)} <span class="yok" lang="en">${kac(t.en)}</span>`, 'soru-bag')).join('')}</div></section>` : ''; }; // ESZ5 D4: EN önce
  const szTerimHTML = (K, s) => { const t = s && terimEn(K, s.en); return t ? `<p class="sz-dug tk-sz-bag"><span class="yok">Terim kartı:</span> ${ckBag(`_terim/${t.id}`, `${kac(t.tr)} · formül, görsel, gerçek örnek ›`, 'soru-bag')}</p>` : ''; };
  // terim verisi çekmece açıkken gelirse: kavramda «Terim kartları», sözlük kartında terim kartı bağı (yeniden çizmeden eklenir)
  function terimSusle(K) {
    if (!ckDurum || ckDurum.K !== K || $('.tk-ilgili, .tk-sz-bag', ckIc)) return;
    const [bas, p] = String(ckDurum.kPart || '').split('/');
    if (bas === '_sozluk' && p && !p.includes('~')) { const kart = $('.sz-kart', ckIc); if (kart) kart.insertAdjacentHTML('beforeend', szTerimHTML(K, szBul(K, p))); }
    else if (bas && !bas.startsWith('_')) { const k = kavramBul(K, bas); if (k) ckIc.insertAdjacentHTML('beforeend', kavramTerimHTML(K, k)); }
  }
  function terimCk(K, ne, ayni) {
    $('#ck-sekme').innerHTML = ustSekme(K, ne ? '' : 'terim');
    const tv = TV[K.id];
    if (!tv) {
      kirintiYaz(K, [['Terimler', null]]);
      $('#ck-baslik').innerHTML = `Terimler<small>${terimVar(K) ? 'yükleniyor…' : 'bu kitapta terim kartı yok'}</small>`; $('#ck-sira').innerHTML = '';
      ckIc.innerHTML = `<p class="ck-not">${terimVar(K) ? 'Terim kartları yükleniyor…' : 'Bu kitabın terim kartları hazırlanıyor. Sözlük ve kavram atlası açık.'}</p>`;
      if (terimVar(K)) terimYukle(K).then(() => { if (ckDurum && ckDurum.K === K && /^_terim(\/|$)/.test(ckDurum.kPart)) ckYenile(); });
      return;
    }
    const L = terimSira(K);
    if (!ne) {
      kirintiYaz(K, [['Terimler', null]]);
      $('#ck-baslik').innerHTML = `Terimler · ${L.length}<small>dokun: tanım, formüllerdeki yeri, görseller, gerçek örnek, benzerlerinden farkı</small>`; $('#ck-sira').innerHTML = '';
      if (ayni) return;
      const EN = terimDil() === 'en', LS = EN ? [...L].sort((a, b) => String(a.en || a.tr).localeCompare(String(b.en || b.tr), 'en')) : L; // ESZ5 D4: EN önce → İngilizce ada göre
      const harf = (t) => String((EN ? t.en || t.tr : t.tr) || '?').charAt(0).toLocaleUpperCase(EN ? 'en' : 'tr');
      const gr = []; LS.forEach((t) => { const hf = harf(t); if (!gr.length || gr[gr.length - 1][0] !== hf) gr.push([hf, []]); gr[gr.length - 1][1].push(t); });
      ckIc.innerHTML = `<p class="ck-not">${EN ? 'İngilizce' : 'Türkçe'} ada göre sıralı. Üstteki kutuya yazarak da bulursun (TR ya da EN).</p>${gr.map(([hf, T]) => `<section class="tk-harf"><h3>${kac(hf)}</h3><ul class="tk-liste">${T.map((t) => `<li>${ckBag(`_terim/${t.id}`, tIkinci(t.tr, t.en) ? `${tAdA(t.tr, t.en, 'tk-l-en tk-l-bas')}${t.kisa ? `<span class="tk-l-kisa">${semHTML(t.kisa)}</span>` : ''}<span class="tk-l-tr t-ikinci">${kac(t.tr)}</span>` : `<span class="tk-l-tr">${kac(t.tr)}</span>${t.kisa ? `<span class="tk-l-kisa">${semHTML(t.kisa)}</span>` : ''}<span class="tk-l-en" lang="en">${kac(t.en)}</span>`, 'tk-sat')}</li>`).join('')}</ul></section>`).join('')}`;
      return;
    }
    const t = terimBul(K, ne);
    if (!t) { kirintiYaz(K, [['Terimler', '_terim'], [kac(ne), null]]); $('#ck-baslik').innerHTML = `${kac(ne)}<small>bu kitapta böyle bir terim yok</small>`; $('#ck-sira').innerHTML = ''; ckIc.innerHTML = `<p class="yok">Terim bulunamadı. ${ckBag('_terim', 'Bütün terimler →', 'soru-bag')}</p>`; return; }
    kirintiYaz(K, [['Terimler', '_terim'], [kac(t.tr), null]]);
    $('#ck-baslik').innerHTML = tIkinci(t.tr, t.en) ? `${tAdA(t.tr, t.en)}<small class="t-ikinci">${kac(t.tr)}</small><span class="ck-dar-sekme"> · Terim</span>` : `${kac(t.tr)}<small lang="en">${kac(t.en)}</small><span class="ck-dar-sekme"> · Terim</span>`; // ESZ5 D4
    const i = L.indexOf(t), o = L[i - 1], s = L[i + 1];
    $('#ck-sira').innerHTML = siraHTML(o && [`_terim/${o.id}`, kac(o.tr)], `terim ${i + 1} / ${L.length}`, s && [`_terim/${s.id}`, kac(s.tr)]);
    if (ayni) return;
    ckIc.innerHTML = `<article class="tk-kart">${terimKartHTML(K, t)}</article>`;
    texDoldur(ckIc, K);
    terimDiyagramKur(ckIc, K);
    if (!tv.tam) terimTam(K).then(() => { if (ckDurum && ckDurum.K === K && ckDurum.kPart === `_terim/${ne}`) ckYenile(); });
  }

  /* ---------- ETK3 MERCEK-UI (27 Kas): her parçada 4 mercek, yalnız simge ----------
     Çekmecede açılan görünümün başlık satırında 4 simge (role=radiogroup; yazı yok, aria-label + title; telefonda basılı tut → küçük
     ad ipucu): ① Sınav (kronometre) ② Akademik (kep, varsayılan) ③ Çok basit (ampul) ④ Gerçek olay (bulut + büyüteç). Seçim dk-mercek
     (localStorage) → parçadan parçaya korunur. Veri: mercek/<kitap>.json → tools/derle.mjs → src/veri/<kitap>.mercek.js (tembel; ana
     veride K.mercek = {n, v, m: {anahtar: bit}} → simgeler dosya gelmeden doğru çizilir). Birim: kavram:<id> · konu:<öğe> · formul:<öğe>
     · soru:<S> · terim:<id> (hesap / karşılaştır görünümünde bağlı ilk kavram). Veri yoksa: Sınav ← kesin adımlar + «Sınavda yaz» +
     ezber formülü + tuzak (+ pusula açıksa «Asıl bil»); Akademik ← var olan tam içerik; Çok basit / Gerçek olay simgesi görünmez.
     Ana akışta konu başlıklarında, kavram kutularında, soru başlığında ve Kesin bil listesinde de aynı simgeler: dokun → çekmece o
     birimi o mercekle açar (_konu/<öğe>, <kavram>/tanim, _soru/<S>). Sınama: tools/dkm_test.cjs --o m. */
  const MK = [
    ['sinav', 'Sınav için', '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.6M9.6 2.6h4.8M12 2.6v3.4M18.4 6.6l1.6-1.6"/>'],
    ['akademik', 'Teknik-akademik', '<path d="M2 9.6 12 5l10 4.6-10 4.6z"/><path d="M6.2 11.6v4.1c0 1.5 2.6 2.8 5.8 2.8s5.8-1.3 5.8-2.8v-4.1"/><path d="M22 9.6v4.8"/>'],
    ['basit', 'Çok basit, kolay anlaşılır', '<path d="M9.2 18.2h5.6M10.2 21h3.6"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.1v.3h5v-.3c0-.8.4-1.6 1.1-2.1A6 6 0 0 0 12 3z"/>'],
    ['olay', 'Gerçek meteorolojik olay', '<path d="M6.8 16.6a4.1 4.1 0 0 1-.5-8.2 5.6 5.6 0 0 1 10.8 1.1 3.6 3.6 0 0 1 2.4 5.6"/><circle cx="13.6" cy="15.4" r="3.1"/><path d="m15.9 17.7 3.1 3.1"/>'],
  ];
  const MK_AD = Object.fromEntries(MK.map(([k, ad]) => [k, ad])), MK_D = Object.fromEntries(MK.map(([k, , d]) => [k, d]));
  const MK_BIT = { sinav: 1, akademik: 2, basit: 4, olay: 8 };
  const IZ_AD = { uydu: 'Uydu', radar: 'Radar', sondaj: 'Sondaj', istasyon: 'İstasyon', harita: 'Harita', yagis: 'Yağış', akim: 'Akım', hasar: 'Hasar' };
  let mkSec = (() => { const v = oku('dk-mercek'); return MK_BIT[v] ? v : 'akademik'; })();
  const MV = {};
  const mkVar = (K) => !!(K && K.mercek && (K.mercek.n || K.mercek.birim));
  const mkSvg = (k, sinif = '') => `<svg class="mk-ik${sinif ? ' ' + sinif : ''}" viewBox="0 0 24 24" aria-hidden="true">${MK_D[k]}</svg>`;
  function mercekYukle(K) {
    if (!mkVar(K)) return Promise.resolve(null);
    if (MV[K.id]) return Promise.resolve(MV[K.id]);
    if (K.mercek.birim) { MV[K.id] = K.mercek; return Promise.resolve(MV[K.id]); } // sınama: ana veride tam katman
    const a = `m:${K.id}`;
    if (!bekleyen[a]) {
      bekleyen[a] = new Promise((ok) => {
        const s = document.createElement('script'); s.src = `veri/${K.id}.mercek.js?v=${encodeURIComponent(K.mercek.v || '')}`;
        s.onload = () => { const d = (window.DK_MERCEK || {})[K.id]; if (d) MV[K.id] = d; ok(MV[K.id] || null); };
        s.onerror = () => ok(null);
        document.head.append(s);
      });
    }
    return bekleyen[a];
  }
  const mkBit = (K, anah) => (K && K.mercek && K.mercek.m ? K.mercek.m[anah] || 0 : K && K.mercek && K.mercek.birim && K.mercek.birim[anah] ? MK.reduce((t, [k]) => t | (K.mercek.birim[anah][k] ? MK_BIT[k] : 0), 0) : 0);
  // birimde görünen mercekler: Sınav + Akademik her zaman (veri yoksa kitabın kendi içeriği); Çok basit / Gerçek olay yalnız veride
  const mkVarlar = (K, anah) => MK.map(([k]) => k).filter((k) => k === 'sinav' || k === 'akademik' || (mkBit(K, anah) & MK_BIT[k]));
  function mkGrupHTML(K, anah, bag = false) {
    const V = mkVarlar(K, anah), s = V.includes(mkSec) ? mkSec : 'akademik';
    return `<span class="mk-grup${bag ? ' mk-bag' : ''}" role="radiogroup" aria-label="Mercek: aynı konuyu başka gözle oku" data-mk-birim="${kac(anah)}">${MK.filter(([k]) => V.includes(k)).map(([k, ad]) => `<button type="button" class="mk-dug mk-${k}" role="radio" aria-checked="${k === s}" aria-label="${ad}" title="${ad}" data-mk="${k}" tabindex="${k === s ? 0 : -1}">${mkSvg(k)}</button>`).join('')}</span>`;
  }
  const ogeBul = (K, id) => { for (const b of K.bolumler || []) for (const o of b.ogeler || []) if (o.id === id && (o.tur === 'konu' || o.tur === 'formul')) return { o, b }; return null; };
  // çekmece görünümünün birimi (anahtar) ve «ana görünüm» mü (öbür mercekte kitabın içeriği gizlenir; sekme / araç görünümünde gizlenmez)
  function mkBirimBul(K, kPart) {
    const [bas, ...kalan] = String(kPart || '').split('/');
    if (bas === '_konu') { const x = ogeBul(K, kalan[0]); return x ? { anah: `${x.o.tur}:${x.o.id}`, ana: true } : null; }
    if (bas === '_soru') return K.sorular[kalan[0]] ? { anah: `soru:${kalan[0]}`, ana: true } : null;
    if (bas === '_terim') return kalan[0] ? { anah: `terim:${kalan[0]}`, ana: true } : null;
    if (bas === '_hesap') { const h = hesapBul(K, kalan[0]), kv = h && (h.kavram || [])[0]; return kv && kavramBul(K, kv) ? { anah: `kavram:${kv}`, ana: false } : null; }
    if (bas === '_kars') { const r = kalan.join('/'); let kv = null; if (r.startsWith('=')) { const x = czKars(K).find((y) => y.id === r.slice(1)); kv = x && (x.kavram || [])[0]; } else kv = r.split('~')[0]; return kv && kavramBul(K, kv) ? { anah: `kavram:${kv}`, ana: false } : null; }
    if (!bas || bas.startsWith('_')) return null;
    return kavramBul(K, bas) ? { anah: `kavram:${bas}`, ana: !kalan[0] || kalan[0] === 'tanim' } : null;
  }
  // dokunulan simgenin birimi için çekmece adresi
  const mkRota = (K, anah) => { const i = anah.indexOf(':'), t = anah.slice(0, i), id = anah.slice(i + 1); return t === 'kavram' ? `${id}/tanim` : t === 'konu' || t === 'formul' ? `_konu/${id}` : t === 'soru' ? `_soru/${id}` : t === 'terim' ? `_terim/${id}` : null; };
  // mercek metni: düz metin ya da derlenmiş parçalar ["metin", {s|k, b?}] (s: mercek dosyasının SVG'si, k: kitabın SVG'si)
  function mkMetin(K, M, x) {
    if (x == null) return '';
    if (!Array.isArray(x)) return kac(x);
    return x.map((p) => {
      if (typeof p === 'string') return kac(p);
      let s = '';
      if (p && p.s != null) s = (M.svg || [])[p.s] || '';
      else if (p && p.k != null) { const v = K.svg[p.k]; s = (typeof v === 'number' ? K.svg[v] : v) || ''; }
      return p && p.b ? `<span class="mk-tb">${s}</span>` : s;
    }).join('');
  }
  // tek metin (düz ya da TeX parçalı) ya da metin listesi → liste (parçalı metin: en az bir {s|k} nesnesi taşıyan dizi)
  const mkCoklu = (x) => (Array.isArray(x) ? (x.some((p) => p && typeof p === 'object' && !Array.isArray(p)) ? [x] : x) : x ? [x] : []);
  const mkListe = (K, M, L, sinif = '') => ((L || []).length ? `<ul class="mk-liste${sinif ? ' ' + sinif : ''}">${L.map((x) => `<li>${mkMetin(K, M, x)}</li>`).join('')}</ul>` : '');
  const mkFormul = (K, M, L) => (L || []).map((f) => { let s = ''; if (f && f.s != null) s = (M.svg || [])[f.s] || ''; else if (f && f.k != null) { const v = K.svg[f.k]; s = (typeof v === 'number' ? K.svg[v] : v) || ''; } return s ? `<div class="mk-f">${s}</div>` : ''; }).join('');
  function mkVeriHTML(K, M, x, lens, anah = '') {
    if (lens === 'sinav') {
      let mi = 0; // E2: soruya / çözüme değinen madde → sıradaki misal (kavramın soruları sırayla)
      let h = (x.madde || []).length ? `<ul class="mk-liste">${x.madde.map((m) => { const t = Array.isArray(m) ? m.filter((p) => typeof p === 'string').join('') : String(m || ''); return `<li>${mkMetin(K, M, m)}${MISAL_RX.test(t) ? misalHTML(K, anah, mi++, t) : ''}</li>`; }).join('')}</ul>` : '';
      h += mkFormul(K, M, x.tex);
      if (x.yaz || x.yaz_en) h += `<div class="isr-blok isr-k mk-yaz">${isr('yaz')}${x.yaz ? `<p>${mkMetin(K, M, x.yaz)}</p>` : ''}${x.yaz_en ? `<p lang="en">${mkMetin(K, M, x.yaz_en)}</p>` : ''}</div>`;
      const T = mkCoklu(x.tuzak);
      if (T.length) h += `<div class="mk-tuzak">${isr('tuzak')}${T.map((t) => `<p>${mkMetin(K, M, t)}</p>`).join('')}</div>`;
      if (x.kalip) h += `<p class="mk-kalip">${isr('kisa', { kucuk: true })} ${mkMetin(K, M, x.kalip)}</p>`;
      return h;
    }
    if (lens === 'akademik') return mkListe(K, M, x.madde) + mkFormul(K, M, x.tex) + (x.kaynak ? `<p class="mk-kaynak">${mkMetin(K, M, x.kaynak)}</p>` : '');
    if (lens === 'basit') return mkListe(K, M, x.madde) + (x.benzetme ? `<p class="mk-benzetme">${mkSvg('basit', 'mk-ik-k')}<span>${mkMetin(K, M, x.benzetme)}</span></p>` : '');
    const o = (M.olay || {})[x.olay];
    if (!o) return '';
    let h = `<div class="mk-olay-kart"><b>${kac(o.ad)}</b>${o.ad_en ? ` <span class="mk-en" lang="en">${kac(o.ad_en)}</span>` : ''}<span class="mk-olay-kunye">${[o.tarih, o.yer].filter(Boolean).map(kac).join(' · ')}</span></div>`;
    if ((x.iz || []).length) h += `<h4 class="mk-alt">İzler</h4><ul class="mk-liste mk-iz">${x.iz.map((z) => (z && typeof z === 'object' && !Array.isArray(z) ? `<li><span class="mk-iz-tur">${kac(IZ_AD[z.tur] || z.tur || '')}</span>${mkMetin(K, M, z.metin)}</li>` : `<li>${mkMetin(K, M, z)}</li>`)).join('')}</ul>`;
    if ((x.madde || []).length) h += mkListe(K, M, x.madde);
    if ((x.elestiri || []).length) h += `<h4 class="mk-alt">Eleştiri</h4>${mkListe(K, M, x.elestiri, 'mk-elestiri')}`;
    if (x.ders) h += `<p class="mk-ders"><b>Ders:</b> ${mkMetin(K, M, x.ders)}${x.ders_en ? ` <span class="mk-en" lang="en">${mkMetin(K, M, x.ders_en)}</span>` : ''}</p>`;
    const kay = (o.kaynak || []).filter((y) => y && y.ad);
    if (kay.length) h += `<p class="mk-kaynak">Kaynak: ${kay.map((y) => (y.url ? `<a href="${kac(y.url)}" target="_blank" rel="noopener">${kac(y.ad)} ↗</a>` : kac(y.ad))).join(' · ')}</p>`;
    return h;
  }
  // veri yoksa Sınav merceği kitabın kendi içeriğinden: pusula «Asıl bil» (kilit açıksa) + ezber formülü + «Sınavda yaz» / «Sık hata» satırları + kesin adımlar
  const mkSatirlar = (html) => { const d = document.createElement('div'); d.innerHTML = html || ''; return $$('li, p', d).map((x) => x.textContent.replace(/\s+/g, ' ').trim()).filter((t) => /^(Sınavda yaz|Sık hata|Dikkat|Tuzak)\b/i.test(t)).slice(0, 4); };
  function mkKesinAdimlar(K, filtre, sinir = 5) {
    const L = [];
    for (const q of soruSirasi(K)) {
      const A = (czSoru(K, q.id) || {}).adim || [];
      A.forEach((a, i) => { if (a && a.kesin === true && filtre(q, a) && L.length < sinir) L.push(`<li>${adimBagHTML(K, q.id, `o${i + 1}`, `<b>${q.id} · ${i + 1}</b> ${kac(kisalt(a.ne || '', 70))}`, 'soru-bag ks-sat')}${a.sonuc ? ` <span class="ks-sonuc">${isr('sonuc', { kucuk: true })}<b>${kac(kisalt(a.sonuc, 90))}</b></span>` : ''}</li>`); });
      if (L.length >= sinir) break;
    }
    return L.length ? `<h4 class="mk-alt">${isr('kesin', { kucuk: true })} Kesin adımlar</h4><ol class="mk-liste mk-ks">${L.join('')}</ol>` : '';
  }
  function mkSinavYedek(K, anah) {
    const i = anah.indexOf(':'), t = anah.slice(0, i), id = anah.slice(i + 1);
    let h = '';
    const satir = (L) => (L.length ? L.map((s) => (/^Sık hata|^Dikkat|^Tuzak/i.test(s) ? `<div class="mk-tuzak">${isr('tuzak')}<p>${kac(s.replace(/^(Sık hata|Dikkat|Tuzak)\s*[:→-]?\s*/i, ''))}</p></div>` : `<div class="isr-blok isr-k mk-yaz">${isr('yaz')}<p>${kac(s.replace(/^Sınavda yaz\s*[:→-]?\s*/i, ''))}</p></div>`)).join('') : '');
    if (t === 'kavram') {
      const k = kavramBul(K, id); if (!k) return '';
      const X = snKv(K, k.id), P = (k.parcalar || {}).formul;
      if (X && (X.bil || []).length) h += `<div data-sn><h4 class="mk-alt">${isr('kesin', { kucuk: true })} Asıl bil</h4>${snUl(X.bil)}</div>`;
      if (P && P.tex != null) h += `<div class="isr-ezf" data-ab-kavram="${kac(k.id)}">${isr('ezber')}<div class="isr-f"><div class="tex-blok" data-tex="${P.tex}"></div></div></div>${(P.terimler || []).length ? `<ul class="mk-liste mk-terim">${P.terimler.slice(0, 8).map((x) => `<li><b>${kac(x.sembol)}</b> — ${kac(x.ad)}${x.birim ? ` <span class="yok">(${kac(x.birim)})</span>` : ''}</li>`).join('')}</ul>` : ''}`;
      h += satir(mkSatirlar(((k.parcalar || {}).tanim || {}).html));
      h += misalSatirHTML(K, anah);
      h += mkKesinAdimlar(K, (q, a) => (a.kavram || []).includes(k.id) || ((q.kavram || []).includes(k.id) && /formül/.test(a.kesin_neden || '')));
    } else if (t === 'konu' || t === 'formul') {
      const x = ogeBul(K, id); if (!x) return '';
      const m = /data-tex="(\d+)"/.exec(x.o.html || '');
      if (t === 'formul' && m) h += `<div class="isr-ezf">${isr('ezber')}<div class="isr-f"><div class="tex-blok" data-tex="${m[1]}"></div></div></div>`;
      h += satir(mkSatirlar(`${x.o.html || ''}${x.o.oz || ''}`));
      h += misalSatirHTML(K, anah);
      const sq = new Set((x.b.ogeler || []).filter((o) => o.tur === 'soru').map((o) => o.id));
      h += mkKesinAdimlar(K, (q) => sq.has(q.id), 4);
    } else if (t === 'soru') {
      const q = K.sorular[id]; if (!q) return '';
      const S = SV(K) && (SV(K).soru || {})[q.id];
      if (S && (S.neden || S.ipucu)) h += `<p class="mk-kalip" data-sn>${S.neden ? kac(S.neden) : ''}${S.ipucu ? ` · <b>İlk adım:</b> ${kac(S.ipucu)}` : ''}</p>`;
      h += mkKesinAdimlar(K, (x) => x.id === q.id, 8);
      h += satir(mkSatirlar(`${q.oz || ''}${(q.adimlar || []).map((a) => a.html).join('')}`));
    } else if (t === 'terim') {
      const tr = terimBul(K, id); if (!tr) return '';
      if ((tr.tanim || []).length) h += `<div class="isr-blok isr-k mk-yaz">${isr('yaz')}<p>${kac(tr.tanim[0])}</p>${tr.tanim_en ? `<p lang="en">${kac(tr.tanim_en)}</p>` : ''}</div>`;
      const tv = TV[K.id], F = (tr.formul || []).filter((f) => f && f.tex && f.s != null);
      if (F.length && tv) h += `<div class="isr-ezf">${isr('ezber')}<div class="isr-f">${F.map((f) => tv.svg[f.s] || '').join('')}</div></div>`;
      if ((tr.fark || []).length) h += `<div class="mk-tuzak">${isr('tuzak')}${tr.fark.slice(0, 3).map((f) => `<p><b>${terimAdHTML(K, f.ile)}</b>: ${kac(f.fark)}</p>`).join('')}</div>`;
      { const kb = (((tr.bag || {}).kavram) || []).map((x) => kavramBul(K, x)).find((x) => x && snKv(K, x.id)), X = kb && snKv(K, kb.id); if (X) { h += `<div data-sn><h4 class="mk-alt">Üst kavram: ${ckBag(`_sinav/kavram/${kb.id}/${tr.id}`, `${kac(kb.sembol)} · ${kac(kb.ad)}`, 'tk-ad')}</h4>`; if ((X.bil || []).length) h += snUl(X.bil.slice(0, 4)); if ((X.tuzak || []).length) h += `<div class="mk-tuzak">${isr('tuzak')}${X.tuzak.slice(0, 2).map((x) => `<p>${kac(x)}</p>`).join('')}</div>`; h += '</div>'; } } // ETK4: terimin üst kavramının sınav notu
    }
    return h;
  }
  /* ESZ3 E2: misal — birimin (kavram / terim → kavram / konu · formül → bölüm / soru) sorularından i'incisi; kavramın geçtiği yol haritası adımı
     (formül adımı önce) varsa o adım, yoksa sorunun kendisi. Bağ yan panelde açılır (_adim / _soru), Ctrl+tık ayrı pencere. */
  const MISAL_RX = /tipik soru|sorul|(^|\s)soru|çözüm/i;
  const MISAL_SVG = IK('<path d="M5 4h14v16H5z"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>');
  // madde metniyle en uygun soru: başlıkta geçen kök ×3, soru metni / öz / adımlarda geçen ayırt edici kök (adayların en çok yarısında) ×1,
  // başlığı kavramın adını (köklerinin en az %60'ı) taşıyan soru +3; en az 3 puan ve sıradakinden yüksekse o, yoksa sıradaki (kavramın soru sırası)
  const MISAL_DUR = new Set(['tipik', 'soru', 'sorul', 'sorud', 'soruy', 'cozum', 'cozul', 'hesap', 'hesab', 'veril', 'veriy', 'isten', 'bulun', 'olara', 'belir', 'farkl', 'deger', 'mikta', 'ardin', 'ilisk', 'arasi', 'kulla', 'yapil', 'gerek', 'once', 'sonra', 'adim', 'adimi', 'ifade', 'durum', 'icin', 'ile', 'veya', 'gibi']);
  const misalKok = (s) => new Set(katla(duzMetin(s)).split(/[^a-z0-9]+/).filter((w) => w.length >= 4).map((w) => w.slice(0, 5)).filter((w) => !MISAL_DUR.has(w)));
  function misalSec(K, L, metin, i, kvAd = '') {
    const vars = L[i % L.length], M = metin ? misalKok(metin) : null;
    if (!M || !M.size || L.length < 2) return vars;
    const A = L.map((sid) => { const q = K.sorular[sid], R = (q.rehber || {}).adimlar || []; return { sid, B: misalKok(q.baslik), G: misalKok(`${q.soru || ''} ${q.oz || ''} ${R.map((a) => `${a.kisa || ''} ${a.ne || ''} ${a.sonuc || ''}`).join(' ')} ${(q.adimlar || []).map((a) => a.html || '').join(' ')}`), R }; });
    const sik = (w) => A.filter((x) => x.B.has(w) || x.G.has(w)).length, KA = misalKok(kvAd);
    const puan = (x) => { let p = 0; M.forEach((w) => { if (x.B.has(w)) p += 3; else if (x.G.has(w) && sik(w) * 2 <= A.length) p += 1; }); if (KA.size && [...KA].filter((w) => x.B.has(w)).length >= Math.ceil(KA.size * 0.6)) p += 3; return p; };
    let en = null, ep = -1, vp = 0;
    A.forEach((x) => { const p = puan(x); if (x.sid === vars) vp = p; if (p > ep) { en = x.sid; ep = p; } });
    return en && ep >= 3 && ep > vp ? en : vars;
  }
  function misalHedef(K, anah, i = 0, metin = '') {
    const j = String(anah).indexOf(':'), t = anah.slice(0, j), id = anah.slice(j + 1);
    let kv = null, L = [];
    if (t === 'kavram') { const k = kavramBul(K, id); if (k) { kv = k.id; L = k.sorular || []; } }
    else if (t === 'terim') { const tr = terimBul(K, id), kb = tr && (((tr.bag || {}).kavram) || []).map((x) => kavramBul(K, x)).find(Boolean); if (kb) { kv = kb.id; L = kb.sorular || []; } }
    else if (t === 'konu' || t === 'formul') { const x = ogeBul(K, id); if (x) L = bolumSorulari(K, x.b); }
    else if (t === 'soru') L = [id];
    L = L.filter((x) => K.sorular[x]); if (!L.length) return null;
    const sid = misalSec(K, L, metin, i, kv ? (kavramBul(K, kv) || {}).ad : ''), q = K.sorular[sid], R = (q.rehber || {}).adimlar || [];
    if (t === 'soru') { const ks = oynAdimlar(K, q).findIndex((a) => a.kesin); return ks >= 0 ? { sid, an: `o${ks + 1}` } : R.length ? { sid, an: 'a1' } : { sid }; }
    if (kv && R.length) {
      const es = R.map((a, n) => ({ a, n })).filter((x) => x.a.kavram === kv), f = es.find((x) => x.a.parca === 'formul');
      if (es.length && es.length < R.length) return { sid, an: `a${(f || es[0]).n + 1}` };
      if (f) return { sid, an: `a${f.n + 1}` };
    }
    return { sid };
  }
  function misalHTML(K, anah, i = 0, metin = '') {
    const h = misalHedef(K, anah, i, metin); if (!h) return '';
    const ic = `${MISAL_SVG}<span>Misal: ${kac(h.sid)}${h.an ? ` · adım ${h.an.slice(1)}` : ''} →</span>`;
    return h.an ? adimBagHTML(K, h.sid, h.an, ic, 'mk-misal') : ckBag(`_soru/${h.sid}`, ic, 'mk-misal');
  }
  window.__dkMisal = { hedef: (kid, anah, metin, i = 0) => { const K = (window.DK || {})[kid]; return K ? misalHedef(K, anah, i, metin) : null; } }; // sınama kancası (dk3_e2: madde ↔ misal sorusu)
  const misalSatirHTML = (K, anah) => { const h = misalHedef(K, anah, 0), q = h && K.sorular[h.sid]; return q ? `<p class="mk-misal-sat"><b>Tipik soru:</b> ${kac(kisalt(q.baslik, 60))}${misalHTML(K, anah, 0)}</p>` : ''; };
  function mkBlokHTML(K, anah, lens) {
    const M = MV[K.id], x = M && M.birim && M.birim[anah] && M.birim[anah][lens];
    const ic = x ? mkVeriHTML(K, M, x, lens, anah) : lens === 'sinav' ? mkSinavYedek(K, anah) : '';
    if (ic && lens === 'sinav') { // ESZ3 E1: varsayılan kapalı; açık / kapalı tercihi bütün kavramlarda tek (dk:snblok)
      const acik = oku('dk:snblok') === '1', n = mkMaddeSay(ic);
      return `<section class="mk-blok mk-b-sinav mk-kat" aria-label="${kac(MK_AD[lens])}"><button type="button" class="mk-cubuk" aria-expanded="${acik}" aria-controls="mk-sn-govde" title="${acik ? 'Sınav notunu kapat' : 'Sınav notunu aç'}"><span class="mk-bas" aria-hidden="true">${mkSvg(lens)}</span><span class="mk-ozet">Sınav notu${n ? ` · ${n} madde` : ''}</span><svg class="ik mk-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button><div class="mk-govde" id="mk-sn-govde"${acik ? '' : ' hidden'}>${ic}</div></section>`;
    }
    return ic ? `<section class="mk-blok mk-b-${lens}" aria-label="${kac(MK_AD[lens])}"><div class="mk-bas" role="img" aria-label="${kac(MK_AD[lens])}">${mkSvg(lens)}</div>${ic}</section>` : '';
  }
  // «N madde»: liste maddeleri + ayrı bloklar (Sınavda yaz, tuzak, kalıp, ezber formülü, misal)
  const mkMaddeSay = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.querySelectorAll('li').length + d.querySelectorAll('.isr-blok, .mk-tuzak, .mk-kalip, .isr-ezf, .mk-misal-sat').length; };
  function mkKatAc(bl, acik, kalici = true) {
    const b = bl && $('.mk-cubuk', bl), g = bl && $('.mk-govde', bl); if (!b || !g) return;
    b.setAttribute('aria-expanded', String(acik)); b.title = acik ? 'Sınav notunu kapat' : 'Sınav notunu aç'; g.hidden = !acik;
    if (kalici) sakla('dk:snblok', acik ? '1' : '0');
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.mk-cubuk'); if (!b) return;
    e.preventDefault();
    const bl = b.closest('.mk-blok'), ac = b.getAttribute('aria-expanded') !== 'true';
    if (!ac && bl.getBoundingClientRect().top < (ckIc.contains(bl) ? ckIc.getBoundingClientRect().top : 0)) bl.scrollIntoView({ block: 'nearest' }); // kapanırken çubuk görünür kalsın
    mkKatAc(bl, ac);
  });
  // başlık satırındaki grup + merceğin içeriği (Akademik + veri yoksa kitabın içeriği aynen)
  function mkUygula(K) {
    const kap = $('#ck-mercek'); if (!kap) return;
    $$('.mk-blok', ckIc).forEach((x) => x.remove()); ckIc.classList.remove('mk-odak');
    const B = ckDurum && ckDurum.K === K ? mkBirimBul(K, ckDurum.kPart) : null;
    if (!B) { kap.innerHTML = ''; kap.hidden = true; return; }
    kap.hidden = false; kap.innerHTML = mkGrupHTML(K, B.anah);
    const V = mkVarlar(K, B.anah), lens = V.includes(mkSec) ? mkSec : 'akademik', veri = !!(mkBit(K, B.anah) & MK_BIT[lens]);
    if (lens === 'akademik' && !veri) return;
    const ciz = () => {
      if (!ckDurum || ckDurum.K !== K || (mkBirimBul(K, ckDurum.kPart) || {}).anah !== B.anah) return;
      const h = mkBlokHTML(K, B.anah, lens); if (!h) return;
      $$('.mk-blok', ckIc).forEach((x) => x.remove());
      const so = $(':scope > .so-kap', ckIc); if (so) so.insertAdjacentHTML('afterend', h); else ckIc.insertAdjacentHTML('afterbegin', h); // ESZ5 D1: soru kartı önce
      const bl = $('.mk-blok', ckIc); texDoldur(bl, K); glifDuzelt(bl); snIsaretle(bl);
      ckIc.classList.toggle('mk-odak', lens !== 'akademik' && lens !== 'sinav' && B.ana);
      if (lens === 'sinav' && $('[data-sn-is]', bl)) $('.mk-ozet', bl)?.insertAdjacentHTML('beforeend', snKil()); // E6: kapalı çubukta da katman işareti
    };
    if (veri) mercekYukle(K).then(ciz); else ciz();
  }
  function mkSecYap(k, grup) {
    mkSec = k; sakla('dk-mercek', k);
    if (grup && grup.closest('#ck-mercek') && simdiK) {
      const st = ckIc.scrollTop; mkUygula(simdiK); if (!ckIc.classList.contains('mk-odak') && !$('.mk-blok', ckIc)) ckIc.scrollTop = st; else ckIc.scrollTop = 0;
      const b = $(`#ck-mercek .mk-dug[data-mk="${k}"]`); if (b) b.focus({ preventScroll: true });
      return;
    }
    const anah = grup && grup.dataset.mkBirim, rota = anah && simdiK && mkRota(simdiK, anah);
    if (rota) location.hash = `#${anaOnEk(simdiK)}/k/${rota}`;
  }
  // basılı tut (dokunmatik) → küçük ad ipucu; dokunuş seçmez
  const mkIp = document.createElement('div'); mkIp.className = 'mk-ip'; mkIp.hidden = true; mkIp.setAttribute('role', 'tooltip'); document.body.append(mkIp);
  let mkIpZam = 0, mkUzun = false;
  document.addEventListener('pointerdown', (e) => {
    const b = e.target && e.target.closest && e.target.closest('.mk-dug'); clearTimeout(mkIpZam); mkUzun = false;
    if (!b || e.pointerType === 'mouse' || window.AbMenu) return; // ortak menü varken basılı tut onun sayfasını açar (başlığı = düğmenin adı)
    mkIpZam = setTimeout(() => {
      mkUzun = true; mkIp.textContent = b.getAttribute('aria-label'); mkIp.hidden = false;
      const r = b.getBoundingClientRect(), w = mkIp.offsetWidth, h = mkIp.offsetHeight;
      mkIp.style.left = `${Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2))}px`; mkIp.style.top = `${r.top - h - 8 > 6 ? r.top - h - 8 : r.bottom + 8}px`;
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (x) { /* yok */ }
    }, 450);
  }, true);
  const mkIpBit = () => { clearTimeout(mkIpZam); if (!mkIp.hidden) setTimeout(() => { mkIp.hidden = true; }, 1100); };
  document.addEventListener('pointerup', mkIpBit, true); document.addEventListener('pointercancel', mkIpBit, true);
  document.addEventListener('contextmenu', (e) => { if (!window.AbMenu && e.target && e.target.closest && e.target.closest('.mk-dug')) e.preventDefault(); }, true);
  document.addEventListener('click', (e) => {
    const b = e.target && e.target.closest && e.target.closest('.mk-dug'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (mkUzun) { mkUzun = false; return; }
    mkSecYap(b.dataset.mk, b.closest('.mk-grup'));
  }, true);
  // radiogroup klavyesi: ← → seç, Home / End
  document.addEventListener('keydown', (e) => {
    const b = e.target && e.target.closest && e.target.closest('.mk-dug'); if (!b) return;
    const L = $$('.mk-dug', b.closest('.mk-grup')), i = L.indexOf(b);
    const j = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (i + 1) % L.length : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (i - 1 + L.length) % L.length : e.key === 'Home' ? 0 : e.key === 'End' ? L.length - 1 : -1;
    if (j < 0) return;
    e.preventDefault(); e.stopPropagation();
    if (b.closest('#ck-mercek')) mkSecYap(L[j].dataset.mk, b.closest('.mk-grup')); else { L.forEach((x, n) => { x.tabIndex = n === j ? 0 : -1; }); L[j].focus(); }
  }, true);
  window.__dkMercek = { sec: () => mkSec, yukle: (kid) => mercekYukle(window.DK[kid]), birim: (kp) => (simdiK ? mkBirimBul(simdiK, kp) : null) }; // sınama kancası
  // çekmece: tek konu / formül öğesi (ana akıştaki konu başlığının simgesinden) — _konu/<öğe>
  function konuCk(K, oid, ayni) {
    const x = ogeBul(K, oid); if (!x) return atlasCk(K, false);
    const { o, b } = x, L = (K.bolumler || []).flatMap((y) => (y.ogeler || []).filter((z) => z.tur === 'konu' || z.tur === 'formul')), i = L.indexOf(o), on = L[i - 1], so = L[i + 1];
    kirintiYaz(K, [[kac(bolumAd(K, b)), `_bol/${b.id}`], [kac(kisalt(o.baslik, 40)), `_konu/${o.id}`]]);
    $('#ck-baslik').innerHTML = `${kac(o.baslik)}<small>${o.tur === 'formul' ? 'formül' : 'konu'} · ${kac(bolumAd(K, b))}</small>`;
    $('#ck-sira').innerHTML = siraHTML(on && [`_konu/${on.id}`, kac(kisalt(on.baslik, 32))], `${i + 1} / ${L.length}`, so && [`_konu/${so.id}`, kac(kisalt(so.baslik, 32))]);
    $('#ck-sekme').innerHTML = ustSekme(K, '');
    if (ayni) return;
    ckIc.innerHTML = `<section class="konu-sayfa ck-konu">${o.html || ''}${o.oz ? ozHTML(o.oz) : ''}</section><p><a class="soru-bag" href="#${K.id}/bol/${b.id}" data-ana="bol/${b.id}">Bölümün konu sayfası (ana akışta) →</a></p>`;
    texDoldur(ckIc, K);
    $$('table', ckIc).forEach((t) => { if (!t.parentElement.classList.contains('tablo-kap')) { const k = document.createElement('div'); k.className = 'tablo-kap'; t.before(k); k.append(t); } });
  }
  // çekmece: soru · çözüm (soru başlığının ve Kesin bil listesinin simgesinden) — _soru/<S>
  function soruCk(K, sid, ayni) {
    const q = K.sorular[sid]; if (!q) return atlasCk(K, false);
    const L = soruSirasi(K), i = L.indexOf(q), on = L[i - 1], so = L[i + 1], b = K.bolumler.find((x) => x.id === q.bolum);
    kirintiYaz(K, [...(b ? [[kac(bolumAd(K, b)), `_bol/${b.id}`]] : []), [q.id, `_soru/${q.id}`]]);
    $('#ck-baslik').innerHTML = `${q.id} · ${kac(q.baslik)}<small>soru · çözüm · PDF s. ${q.pdf_soru ?? '—'}</small>`;
    $('#ck-sira').innerHTML = siraHTML(on && [`_soru/${on.id}`, on.id], `soru ${i + 1} / ${L.length}`, so && [`_soru/${so.id}`, so.id]);
    $('#ck-sekme').innerHTML = ustSekme(K, '');
    if (ayni) return;
    const A = (czSoru(K, q.id) || {}).adim || [];
    const adim = A.length ? A.map((a, j) => `<li${a.kesin ? ' class="isr-k"' : ''}><a class="soru-bag" href="#${K.id}/${q.id}/o${j + 1}" data-ana="${q.id}/o${j + 1}"><b>${j + 1}.</b> ${kac(a.ne || '')}</a>${a.islem ? `<div class="ck-coz-islem">${kac(a.islem)}</div>` : ''}${a.sonuc ? `<p class="oyn-sonuc">${isr('sonuc')}<b>${kac(a.sonuc)}</b></p>` : ''}</li>`).join('')
      : (q.adimlar || []).map((a) => `<li>${a.html || ''}</li>`).join('');
    ckIc.innerHTML = `<div class="soru-govde">${q.soru || ''}</div><p><a class="soru-bag" href="#${K.id}/${q.id}" data-soru="${q.id}">Soruyu ana akışta aç →</a></p>${adim ? `<h3>Çözüm</h3><ol class="ck-coz">${adim}</ol>` : ''}`;
    texDoldur(ckIc, K);
    $$('table', ckIc).forEach((t) => { if (!t.parentElement.classList.contains('tablo-kap')) { const k = document.createElement('div'); k.className = 'tablo-kap'; t.before(k); k.append(t); } });
  }

  /* ---------- ESZ3 E3 (3 Ara): çözüm adımı yan panelde — _adim/<S>/a<N> (yol haritası adımı) · _adim/<S>/o<N> (oynatıcı adımı) ----------
     Plan bağları (ve E2 «Misal» bağları) sayfayı ötelemez: ≥ 1100 px adım sağdaki çekmecede, dar ekranda alttan açılan çekmecede açılır
     (plan + soru metni yerinde kalır). Ctrl+tık / orta tık: ortak AbCtrl ile yeni yüzen pencere (gömülü çekmece görünümü). Esc çekmeceyi
     kapatır, odak tıklanan bağa döner. Bağ: adimBagHTML(K, sid, 'a2', içerik) → <a class="pl-a" data-adim="S11/a2" href="#K/S/k/_adim/S11/a2">. */
  let adimOdak = null;
  const adimBagHTML = (K, sid, an, ic, sinif = 'pl-a') => `<a class="${sinif}" href="#${kac(K.id)}/${kac(sid)}/k/_adim/${kac(sid)}/${an}" data-adim="${kac(sid)}/${an}" title="${kac(sid)} · ${an[0] === 'a' ? '' : 'çözüm '}adım ${an.slice(1)}: yan panelde aç (Ctrl+tık: ayrı pencere)">${ic}</a>`;
  function adimBul(K, yol) {
    const [sid, an = ''] = String(yol || '').split('/'), q = K.sorular[sid], m = /^([ao])(\d+)$/.exec(an);
    if (!q || !m) return null;
    const n = +m[2], tur = m[1], L = tur === 'a' ? ((q.rehber || {}).adimlar || []) : oynAdimlar(K, q);
    return n >= 1 && n <= L.length ? { q, sid, tur, n, L, a: L[n - 1] } : null;
  }
  function adimGovdeHTML(K, A) {
    const { q, tur, n, a } = A;
    if (tur === 'a') return `<p class="adim-bas"><b>${n} · ${kac(a.kisa || '')}</b></p><p><b>Ne yapıyoruz?</b> ${a.ne || ''}</p>${a.nasil ? `<p class="nasil">${a.nasil}</p>` : ''}${a.sonuc ? `<p class="sonuc">→ <b>${a.sonuc}</b></p>` : ''}${a.neden ? `<details class="neden"><summary>Neden böyle?</summary><p>${a.neden}</p></details>` : ''}${bagHTML(K, a.kavram ? [a.kavram] : [], q.id)}`;
    if (a.html) return `${a.html}${bagHTML(K, a.kv, q.id)}`;
    return `${a.kesin ? `<p class="isr-bas">${isr('kesin')}${a.kn ? `<span class="isr-neden">${a.kn}</span>` : ''}</p>` : ''}<p class="oyn-ne">${a.bas ? `<b>${a.bas}</b> · ` : ''}${a.ne}</p>${a.en ? `<p class="oyn-en"><span lang="en">${a.en}</span></p>` : ''}${a.fx || ''}${a.islem ? `<div class="oyn-islem">${a.islem}</div>` : a.islemH ? `<div class="oyn-islem oyn-tex">${a.islemH}</div>` : ''}${a.sonuc ? `<p class="oyn-sonuc">${isr('sonuc')}<b>${a.sonuc}</b></p>` : ''}${a.neden ? `<details class="oyn-neden"><summary>Neden?</summary><p>${a.neden}</p></details>` : ''}${a.kontrol ? `<p class="oyn-kontrol">${isr('denetle')}${a.kontrol}</p>` : ''}${a.dikkat ? `<p class="oyn-dikkat">${isr('tuzak')}${a.dikkat}</p>` : ''}${bagHTML(K, a.kv, q.id)}`;
  }
  const ADIM_SAYFA = IK('<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>'), ADIM_SORU = IK('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.3 2.4c-.6.3-.9.8-.9 1.5v.4M12 16.8h.01"/>');
  function adimCk(K, yol, ayni) {
    const A = adimBul(K, yol); if (!A) { const sid = String(yol || '').split('/')[0]; return K.sorular[sid] ? soruCk(K, sid, ayni) : atlasCk(K, false); }
    const { q, sid, tur, n, L } = A, b = K.bolumler.find((x) => x.id === q.bolum), ad = (x) => (tur === 'a' ? kac(x.kisa || '') : '');
    kirintiYaz(K, [...(b ? [[kac(bolumAd(K, b)), `_bol/${b.id}`]] : []), [sid, `_soru/${sid}`], [`adım ${n}`, null]]);
    $('#ck-baslik').innerHTML = `${kac(sid)} · ${n}. adım${tur === 'a' && A.a.kisa ? ` · ${kac(A.a.kisa)}` : ''}<small>${kac(q.baslik)} · ${tur === 'a' ? 'yol haritası' : 'adım adım çözüm'}</small>`;
    const kp = (j) => `_adim/${sid}/${tur}${j}`;
    $('#ck-sira').innerHTML = siraHTML(n > 1 && [kp(n - 1), `${n - 1}${ad(L[n - 2]) ? ' · ' + ad(L[n - 2]) : ''}`], `adım ${n} / ${L.length}`, n < L.length && [kp(n + 1), `${n + 1}${ad(L[n]) ? ' · ' + ad(L[n]) : ''}`]);
    $('#ck-sekme').innerHTML = ustSekme(K, '');
    if (ayni) return;
    const burada = ckDurum && ckDurum.qid === sid;
    ckIc.innerHTML = `${burada ? '' : `<details class="ck-adim-soru"><summary>${ADIM_SORU}<span>Soru metni · ${kac(sid)}</span></summary><div class="soru-govde">${q.soru || ''}</div></details>`}<div class="ck-adim${tur === 'o' && A.a.kesin ? ' isr-k' : ''}">${adimGovdeHTML(K, A)}</div>
      <p class="ck-adim-dip"><a class="soru-bag" href="#${kac(K.id)}/${kac(sid)}/${tur}${n}" data-ana="${kac(sid)}/${tur}${n}">${ADIM_SAYFA}<span>${burada ? 'Çözümde bu adıma in' : `${kac(sid)} sayfasında bu adım`}</span></a>${ckBag(`_soru/${sid}`, `${ADIM_SORU}<span>Bütün çözüm · ${kac(sid)}</span>`, 'soru-bag')}</p>`;
    texDoldur(ckIc, K);
    $$('table', ckIc).forEach((t) => { if (!t.parentElement.classList.contains('tablo-kap')) { const k = document.createElement('div'); k.className = 'tablo-kap'; t.before(k); k.append(t); } });
  }
  // tık: sayfa yerinde kalır (plan bağının ekran yeri korunur), adım çekmecede; Ctrl+tık ortak ctrltik'te (yakalama evresi) pencere açar
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[data-adim]'); if (!a || !simdiK) return;
    e.preventDefault();
    if (ana.contains(a)) {
      adimOdak = a;
      // yan panelde (geniş ekran) sayfa genişliği değişir: tarayıcı «Geri»de eski scrollY'yi dar düzene uygular ve bağ yer değiştirir →
      // bu geçmiş girdisi için kendi geri yüklemesini kapat; panel kapanırken bağı sabitTut yerinde tutar (cekmeceKapat 'auto'ya döndürür)
      if (!ckDurum || ckMod() !== 'alt') sabitTut(a, { kab: window, sure: 900 });
      if (ckMod() !== 'alt') try { history.scrollRestoration = 'manual'; } catch (x) { /* eski tarayıcı */ } // alttan çekmecede tarayıcının geri yüklemesi doğru yer
    }
    location.hash = `#${anaOnEk(simdiK)}/k/_adim/${a.dataset.adim}`;
  });
  // orta tık: yeni yüzen pencere (Ctrl+tık ile aynı yol); otomatik sürükleme başlamasın
  document.addEventListener('mousedown', (e) => { if (e.button === 1 && e.target.closest && e.target.closest('a[data-adim]') && window.AbCtrl) e.preventDefault(); });
  document.addEventListener('auxclick', (e) => {
    if (e.button !== 1) return;
    const a = e.target.closest && e.target.closest('a[data-adim]'); if (!a || !window.AbCtrl || typeof window.AbCtrl.ac !== 'function') return;
    e.preventDefault(); e.stopPropagation();
    try { window.AbCtrl.ac(a); } catch (x) { /* ortak katman yok: tarayıcı */ }
  });
  // çekmecedeki adımın ana akıştaki plan bağı (ekrandaysa): panel açılıp kapanırken çapa
  function adimCapa() {
    const m = ckDurum && /^_adim\/(.+)$/.exec(ckDurum.kPart || ''), a = m && $(`main a[data-adim="${CSS.escape(m[1])}"]`);
    if (!a) return null;
    const r = a.getBoundingClientRect(); return r.height && r.bottom > 0 && r.top < innerHeight ? a : null;
  }
  // çekmece kapanınca odak, adımı açan bağa (ya da aynı adımın plandaki bağına) döner
  function adimOdakDon(onceKp) {
    const m = /^_adim\/(.+)$/.exec(onceKp || ''), hedef = (m && $(`main a[data-adim="${CSS.escape(m[1])}"]`)) || (adimOdak && adimOdak.isConnected ? adimOdak : null);
    adimOdak = null;
    if (!hedef || !m) return;
    const r = hedef.getBoundingClientRect(), od = document.activeElement; // sayfa başka yere gittiyse (ör. «Çözümde bu adıma in») odak çalınmaz
    if (r.bottom > 0 && r.top < innerHeight && (!od || od === document.body || ck.contains(od))) hedef.focus({ preventScroll: true });
  }

  /* --- aç / kapat / yönlendir --- */
  function cekmeceKapat() {
    const onceKp = ckDurum ? ckDurum.kPart : '';
    if (window.__dkKenar && window.__dkKenar.gizli()) window.__dkKenar.getir(false, true); // ETK5-B: kenardaysa anında geri (sonraki açılışta görünür)
    if (animTutucu && animTutucu.dur) animTutucu.dur(); animTutucu = null;
    ipKapat(); araKapat();
    ck.hidden = true; perde.hidden = true; ck.setAttribute('aria-hidden', 'true'); ckDurum = null; document.body.classList.remove('ck-acik'); sepetEl.hidden = true; $$('.sn-yol', ckIc).forEach((x) => x.remove());
    document.documentElement.classList.remove('ck-acik');
    if (ckBoyOnce !== null) { ckBoy = ckBoyOnce; ckBoyOnce = null; boyUygula(); }
    if (onceKp) adimOdakDon(onceKp); // ESZ3 E3
    try { if (history.scrollRestoration !== 'auto') history.scrollRestoration = 'auto'; } catch (x) { /* eski tarayıcı */ }
  }
  /* ---------- VIZE-316 (28 Kas): «Vize pusulası» — çekmece _pusula (liste) · _pusula/<akış> (kart) ----------
     Veri: K.pusula = pusula/<kitap>.json (HERKESE AÇIK: beş el hesabı akışı; olasılık yok). Kilit açıkken SN[K.id].v.pusula
     (sinav/<kitap>.json) en üste «Sınavda en çok çıkacak 5 şey» + «Çalışma yolu» ekler; akış listesinde olasılık noktaları.
     Formül = kavramın kendi formülü (K.svg); terim düğmesi formülde yakar (\hl eşi). Çalışma yolu işaretleri dk:puyol:<kitap>. */
  const puVar = (K) => !!(K && K.pusula && (K.pusula.akis || []).length);
  const puSV = (K) => { const s = K && SN[K.id]; return s && s.d === 'acik' && s.v && s.v.pusula ? s.v : null; };
  const puAkis = (K, id) => (K.pusula.akis || []).find((a) => a.id === id) || null;
  const puOlas = (V, a) => Math.max(0, ...(a.kavram || []).map((id) => snN(((V.kavram || {})[id] || {}).olasilik)));
  function puHedef(K, g) {
    const s = String(g || ''), i = s.indexOf(':'), t = s.slice(0, i), id = s.slice(i + 1);
    if (t === 'pusula') { const a = puAkis(K, id); return a ? { ck: `_pusula/${id}`, ad: a.ad } : null; }
    if (t === 'kavram') { const k = kavramBul(K, id); return k ? { ck: `${id}/tanim`, ad: k.ad } : null; }
    if (t === 'soru') { const q = K.sorular[id]; return q ? { soru: id, ad: `${id} · ${q.baslik}` } : null; }
    if (t === 'ck') return { ck: id, ad: id === '_kesin' ? 'Kesin bil listesi' : id === '_sinav' ? 'Sınav pusulası' : id };
    return null;
  }
  const puBag = (K, g, sinif = 'pu-hedef') => { const h = puHedef(K, g); if (!h) return ''; return h.ck ? ckBag(h.ck, `${kac(h.ad)} ›`, sinif) : `<a href="#${kac(K.id)}/${kac(h.soru)}" data-soru="${kac(h.soru)}" class="${sinif}">${kac(h.ad)} ›</a>`; };
  const puYol = (K) => { try { return new Set(JSON.parse(oku(`dk:puyol:${K.id}`) || '[]')); } catch (e) { return new Set(); } };
  const puUl = (L, sinif = 'pu-ul') => ((L || []).length ? `<ul class="${sinif}">${L.map((x) => `<li>${kac(x)}</li>`).join('')}</ul>` : '');
  function puUstHTML(K) {
    const P = K.pusula, V = puSV(K), s = SN[K.id] || { d: 'yok' };
    if (V) {
      const X = V.pusula, Y = X.yol || [], g = puYol(K), bit = [...g].filter((i) => i < Y.length).length;
      return `<section class="pu-blok pu-kilit" aria-label="Sınavda en çok çıkacak 5 şey"><h3>${PUSULA_SVG}<span>Sınavda en çok çıkacak 5 şey</span></h3><ol class="pu-bes">${(X.bes || []).map((b) => `<li><span class="pu-m">${kac(b.metin)}</span><span class="pu-git">${(b.git || []).map((x) => puBag(K, x)).join('')}</span></li>`).join('')}</ol>${X.not ? `<p class="pu-not">${kac(X.not)}</p>` : ''}</section>
        <section class="pu-blok pu-kilit pu-yolu" aria-label="Çalışma yolu"><h3><span>Çalışma yolu</span><span class="say pu-yol-say">${bit} / ${Y.length}</span></h3><ol class="pu-yol">${Y.map((y, i) => `<li><label class="pu-yk"><input type="checkbox" data-i="${i}"${g.has(i) ? ' checked' : ''}><span class="gizli">${i + 1}. adım bitti</span></label><span class="pu-m">${kac(y.metin)}</span>${puBag(K, y.git)}</li>`).join('')}</ol></section>`;
    }
    return `<section class="pu-blok pu-acik"><p class="pu-bas"><b>${kac(P.ad)}</b> · ${kac(P.alt)} <span class="yok" lang="en">${kac(P.en || '')}</span></p>${puUl(P.giris)}${s.d === 'kilitli' || s.d === 'bekle' ? `<p class="pu-kilitli">${KILIT_SVG}<span>Sınav pusulası parolayla açılınca bu sayfanın en üstünde «Sınavda en çok çıkacak 5 şey» ve sıralı çalışma yolu da görünür.</span> ${ckBag('_sinav', 'Parolayla aç ›', 'pu-hedef')}</p>` : ''}</section>`;
  }
  function puListeHTML(K) {
    const V = puSV(K);
    return `<section class="pu-blok"><h3><span>Beş el hesabı akışı</span><span class="say">${K.pusula.akis.length} akış</span></h3><ol class="pu-liste">${K.pusula.akis.map((a, i) => `<li>${ckBag(`_pusula/${a.id}`, `<span class="pu-no">${i + 1}</span><span class="pu-ad"><b>${kac(a.ad)}</b><span class="pu-alt">${kac(a.alt)}</span><span class="pu-ne">${kac(a.ne)}</span></span>${V ? snNokta(puOlas(V, a), true, 'pu-n') : ''}<span class="pu-ok" aria-hidden="true">›</span>`, 'pu-kart')}</li>`).join('')}</ol></section>`;
  }
  function puKartHTML(K, a) {
    const V = puSV(K), n = V ? puOlas(V, a) : 0, D = a.dene || {}, kid = encodeURIComponent(K.id);
    const F = (a.formul || []).map((f, j) => {
      const k = kavramBul(K, f.kavram), P = k && k.parcalar && k.parcalar.formul;
      if (!P || P.tex == null) return '';
      return `<div class="pu-f" data-j="${j}" data-ab-kavram="${kac(k.id)}"><p class="pu-fad">${isr('kesin', { kucuk: true, neden: 'ana formül' })}<b>${kac(f.ad)}</b>${f.ezber ? isr('ezber') : ''}${ckBag(`${k.id}/formul`, 'formül sayfası ›', 'pu-hedef')}</p><div class="formul-kap" data-tex="${P.tex}"></div><div class="terim-list pu-tl" role="group" aria-label="Terimler: formülde yakmak için bas">${(P.terimler || []).map((t, i) => `<button type="button" aria-pressed="false" data-t="${i}">${kac(t.sembol)}</button>`).join('')}</div><p class="pu-tk" aria-live="polite"></p></div>`;
    }).join('');
    const HL = HS(K), hs = (D.hesap || []).map((h) => HL.find((x) => x.id === h)).filter(Boolean);
    const ornek = (a.ornek || []).map((o) => { const k = o.kavram && kavramBul(K, o.kavram); return `<p class="pu-ornek"><span class="pu-ky">${o.soru ? `<a href="#${kac(K.id)}/${kac(o.soru)}" data-soru="${kac(o.soru)}">Kitapta ${kac(o.soru)}</a>` : k ? ckBag(`${k.id}/tanim`, `Kitapta: ${kac(k.ad)}`) : 'Kitapta'}</span> ${kac(o.metin)}</p>`; }).join('');
    const h3 = (no, ic) => `<h3><span class="pu-h-no" aria-hidden="true">${no}</span>${ic}</h3>`;
    return `${n ? `<p class="pu-olas">${snNokta(n)}<span class="yok">sınav olasılığı · pusula açık</span></p>` : ''}<p class="pu-ne">${kac(a.ne)}</p>
      <section class="pu-blok">${h3(1, '<span>Verilenler</span>')}${puUl(a.verilen)}</section>
      <section class="pu-blok">${h3(2, '<span>Formül</span>')}${F}</section>
      <section class="pu-blok">${h3(3, '<span>Adımlar</span>')}<ol class="pu-adim">${(a.adim || []).map((x) => `<li>${kac(x)}</li>`).join('')}</ol>${ornek}${a.yaz ? `<p class="pu-yaz">${isr('yaz')}<span>${kac(a.yaz)}</span></p>` : ''}${a.kisa ? `<p class="pu-kisa">${isr('kisa')}<span>${kac(a.kisa)}</span></p>` : ''}</section>
      <section class="pu-blok">${h3(4, isr('denetle', { ad: 'Denetim: birim ve mantık' }))}${puUl(a.denetle)}</section>
      <section class="pu-blok">${h3(5, isr('tuzak', { ad: 'Tipik tuzak' }))}${puUl(a.tuzak)}</section>
      <section class="pu-blok pu-dene">${h3(6, '<span>Kendini dene</span>')}<ul class="pu-dl">${(D.soru || []).filter((s) => K.sorular[s]).map((s) => `<li><a class="pu-d" href="#${kac(K.id)}/${kac(s)}" data-soru="${kac(s)}"><b>Çözümlü soru · ${kac(s)}</b><span>${kac(K.sorular[s].baslik)}: önce kendin çöz, sonra adım adım bak</span></a></li>`).join('')}${hs.map((h) => `<li>${ckBag(`_hesap/${h.id}`, `<b>Hesap aracı</b><span>${kac(iki(h.ad).tr)}: sayıları değiştir, sonucu kitapla karşılaştır</span>`, 'pu-d')}</li>`).join('')}${(D.atolye || []).map((x) => `<li><a class="pu-d" href="../soru-cozum/${kid}/#${encodeURIComponent(x.id)}"><b>Sınav Atölyesi ↗</b><span>${kac(x.ad)}</span></a></li>`).join('')}${(D.atlas || [])[0] ? `<li><a class="pu-d" href="../soru-cozum/${kid}/#atlas/${encodeURIComponent(D.atlas[0])}"><b>Formül atlası ↗</b><span>terimler, birimler ve ne zaman hangi alternatif</span></a></li>` : ''}</ul>${(a.kavram || [])[0] ? `<p class="pu-mk"><span class="yok">Konuyu başka gözle oku:</span>${mkGrupHTML(K, `kavram:${a.kavram[0]}`, true)}</p>` : ''}</section>`;
  }
  function puKur(kok, K, a) {
    $$('.pu-f', kok).forEach((el) => {
      const f = a.formul[+el.dataset.j], k = kavramBul(K, f.kavram), T = (k.parcalar.formul.terimler || []), kap = $('.formul-kap', el), tk = $('.pu-tk', el);
      const yak = (L) => { $$('.on', kap).forEach((e) => e.classList.remove('on')); L.forEach((c) => $$(`.${CSS.escape(c)}`, kap).forEach((e) => e.classList.add('on'))); };
      const sec = (i) => {
        const t = T[i]; $$('.pu-tl button', el).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.t === i)));
        yak([t.id]); tk.innerHTML = `<b>${kac(t.sembol)}</b> · ${kac(t.ad)}${t.birim ? ` · ${kac(t.birim)}` : ''}${t.tipik ? ` <span class="yok">(${kac(t.tipik)})</span>` : ''}`;
      };
      $$('.pu-tl button', el).forEach((b) => b.addEventListener('click', () => sec(+b.dataset.t)));
      const i0 = T.findIndex((t) => (f.hl || []).includes(t.id));
      if (i0 >= 0) sec(i0); else yak(f.hl || []);
    });
  }
  function pusulaCk(K, ne, ayni) {
    const P = K.pusula, L = P.akis, a = ne ? puAkis(K, ne) : null;
    $('#ck-sekme').innerHTML = ustSekme(K, 'pusula');
    if (!a) {
      kirintiYaz(K, [[kac(P.ad), null]]);
      $('#ck-baslik').innerHTML = `${kac(P.ad)}<small>${kac(P.alt)} · ${kac(K.kod)}</small>`;
      $('#ck-sira').innerHTML = '';
      if (ayni) return;
      ckIc.innerHTML = `${puUstHTML(K)}${puListeHTML(K)}${puSV(K) ? `<p class="pu-dip">${ckBag('_sinav', 'Bütün sınav pusulası: strateji, son gün listesi →', 'soru-bag')}</p>` : ''}`;
      return;
    }
    const i = L.indexOf(a), o = L[i - 1], s = L[i + 1];
    kirintiYaz(K, [[kac(P.ad), '_pusula'], [kac(a.ad), null]]);
    $('#ck-baslik').innerHTML = `${kac(a.ad)}<small>${kac(a.alt)} · <span lang="en">${kac(a.en || '')}</span></small>`;
    $('#ck-sira').innerHTML = siraHTML(o && [`_pusula/${o.id}`, kac(o.ad)], `akış ${i + 1} / ${L.length}`, s && [`_pusula/${s.id}`, kac(s.ad)]);
    if (ayni) return;
    ckIc.innerHTML = `${puKartHTML(K, a)}<p class="pu-dip">${ckBag('_pusula', '← Beş akışın listesi', 'soru-bag')}${s ? ckBag(`_pusula/${s.id}`, `Sonraki akış: ${kac(s.ad)} →`, 'soru-bag') : ''}</p>`;
    texDoldur(ckIc, K);
    puKur(ckIc, K, a);
  }
  document.addEventListener('change', (e) => {
    const t = e.target; if (!t.matches || !t.matches('.pu-yol input[type=checkbox]') || !ckDurum) return;
    const K = ckDurum.K, g = puYol(K), i = +t.dataset.i;
    if (t.checked) g.add(i); else g.delete(i);
    sakla(`dk:puyol:${K.id}`, JSON.stringify([...g].sort((x, y) => x - y)));
    const say = $('.pu-yol-say', ckIc), n = $$('.pu-yol input[type=checkbox]', ckIc).length; if (say) say.textContent = `${[...g].filter((x) => x < n).length} / ${n}`;
  });

  function ckGoster(K, kPart, onEk) {
    const ilk = !ckDurum, ayni = !ilk && ckDurum.K === K && ckDurum.kPart === kPart;
    const qm = /^[^/]+\/(S\d+)(?:\/|$)/.exec(onEk), qid = qm ? qm[1] : null;
    ckDurum = { K, kPart, onEk, qid };
    ck.hidden = false; perde.hidden = true; ck.setAttribute('aria-hidden', 'false'); document.body.classList.add('ck-acik');
    document.documentElement.classList.add('ck-acik');
    // aramaya odaklanınca geçici tam boy: aramadan başka bir görünüme geçince eski boy
    if (!ayni && ckBoyOnce !== null && !/^_ara(\/|$)/.test(kPart)) { ckBoy = ckBoyOnce; ckBoyOnce = null; boyUygula(); }
    const don = $('#ck-don');
    don.textContent = qid ? `← ${qid}` : /\/bol\//.test(onEk) ? '← Bölüme dön' : '← Kitaba dön'; // ETK6 SADE: kısa («← S3»), tam adı aria-label'da
    if (qid) { don.setAttribute('aria-label', `${yonelme(qid)} dön`); don.title = `${yonelme(qid)} dön`; } else { don.removeAttribute('aria-label'); don.removeAttribute('title'); }
    don.onclick = () => { location.hash = `#${onEk}`; };
    $('#ck-geri').disabled = history.length <= 1;
    sabitYaz();
    if (!ayni) { if (animTutucu && animTutucu.dur) animTutucu.dur(); animTutucu = null; ipKapat(); araKapat(); }
    const [bas, ...kalan] = kPart.split('/');
    BAGF = kalan.length && /^@/.test(kalan[kalan.length - 1]) ? bagCoz(K, kalan.pop()) : null; BAGS = null; // ESZ4 F6: #…/k/_kesin/@kv:x
    if (!ayni) bagCkKoy(K, bas, kalan, BAGF);
    if (bas === '_atlas') atlasCk(K, ayni);
    else if (bas === '_bol') bolumCk(K, kalan[0], ayni);
    else if (bas === '_sozluk') sozlukCk(K, kalan.join('/'), ayni);
    else if (bas === '_tur') turCk(K, kalan[0] || '', ayni);
    else if (bas === '_tepkime') tepkimeCk(K, kalan[0] || '', ayni);
    else if (bas === '_dongu') donguCk(K, kalan[0] || '', ayni);
    else if (bas === '_hesap') hesapCk(K, kalan.join('/'), ayni);
    else if (bas === '_ag') agCk(K, ayni);
    else if (bas === '_sinav') sinavCk(K, kalan.join('/'), ayni);
    else if (bas === '_kars') karsCk(K, kalan.join('/'), ayni);
    else if (bas === '_ara') araCk(K, kalan.join('/'), ayni);
    else if (bas === '_terim') terimCk(K, kalan.join('/'), ayni);
    else if (bas === '_kesin') kesinCk(K, kalan.join('/'), ayni);
    else if (bas === '_konu') konuCk(K, kalan[0] || '', ayni);
    else if (bas === '_soru') soruCk(K, kalan[0] || '', ayni);
    else if (bas === '_adim') adimCk(K, kalan.join('/'), ayni); // ESZ3 E3
    else if (bas === '_pusula' && puVar(K)) pusulaCk(K, kalan[0] || '', ayni); // VIZE-316
    else kavramCk(K, bas, kalan[0] || 'tanim', ayni, kalan[1]);
    etk6Sade(); kpsYaz(K); // ESZ5 D3
    if (ilk && terimVar(K) && !TV[K.id]) terimYukle(K).then(() => { if (ckDurum && ckDurum.K === K && !/^_terim(\/|$)/.test(ckDurum.kPart)) terimSusle(K); });
    // arama dizini boşta önceden kurulur (ilk aramada bekleme olmasın; telefonda dizin kurmak ~0,1–0,5 sn)
    if (ilk && !ARD.has(K.id) && typeof requestIdleCallback === 'function') requestIdleCallback(() => { try { araDizin2(K); } catch (e) { /* sonra kurulur */ } }, { timeout: 5000 });
    sepetYazdir();
    if (ayni) { $$('[data-soru]', ckIc).forEach((a) => { const on = a.dataset.soru === qid; a.classList.toggle('simdi', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); snYolCk(); bagDugYaz(); return; }
    snYolCk();
    glifDuzelt(ckIc); isrSusle(ckIc);
    snCkIsaretle(); // ESZ3 E6
    krKur(ckIc);
    ipucuEkle(ckIc, K);
    mkUygula(K);
    ckIc.scrollTop = 0; basUygula(); sekmeOrtala();
    bagUygula(K, bas); bagDugYaz(); // ESZ4 F6
    if (ilk && ckMod() === 'alt') altGorunurTut();
    if (GOMULU) { /* odak üst pencerede kalır */ }
    else if (ilk) don.focus({ preventScroll: true });
    else if (!document.activeElement || document.activeElement === document.body || !document.activeElement.isConnected) $('#ck-baslik').focus({ preventScroll: true });
  }
  // ana sayfaya giden bağ: çekmece açık kalsın mı? (yan yana kipte Sabitle; telefonda alttaki panel hep açık kalır —
  // panelden basılan bağ ana akışı değiştirince panel %85 / tam boydaysa %55'e iner ki yeni sayfa görünsün)
  function anaGit(hedef, icten) {
    if (ckDurum && (ckSabitSorar() ? sabit : true)) {
      if (icten && ckMod() === 'alt' && ckBoy >= 2) boyAyarla(1, false);
      location.hash = `${hedef}/k/${ckDurum.kPart}`;
    } else location.hash = hedef;
  }
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const t = e.target.closest('[data-ck],[data-soru],[data-ana]');
    if (t && ckDurum) {
      e.preventDefault();
      if (t.dataset.ck) location.hash = `#${ckDurum.onEk}/k/${t.dataset.ck}`;
      else anaGit(`#${ckDurum.K.id}/${t.dataset.soru || t.dataset.ana}`, true);
      return;
    }
    if (!ckDurum || (ckSabitSorar() && !sabit)) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a || ck.contains(a) || ipKart.contains(a)) return;
    const h = a.getAttribute('href'), kid = ckDurum.K.id;
    if (h.includes('/k/') || !(h === `#${kid}` || h.startsWith(`#${kid}/`))) return;
    e.preventDefault(); location.hash = `${h}/k/${ckDurum.kPart}`;
  });
  // ‹ › kavram komşusu (atlas sırası); aynı parça varsa orada kalır
  function kavramKomsu(yon) {
    if (!ckDurum) return null;
    const [bas, p = 'tanim'] = ckDurum.kPart.split('/'), K = ckDurum.K, L = K.kavramlar || [];
    const i = L.findIndex((k) => k.id === bas); if (i < 0) return null;
    const k = L[i + yon]; if (!k) return null;
    return `${k.id}/${parcaVar(K, k, p) ? p : 'tanim'}`;
  }

  /* --- dar ekranda küçülen başlık: içerik aşağı inince kırıntı · sıra · sekmeler gizlenir (başlık ≤ ekranın ~%30'u); başlığa dokun → başa --- */
  // ETK2 DKM: kısa çekmecede (alttaki panelin küçük boyları, yatay telefon) başlık baştan sıkı —
  // < 340 px yalnız başlık satırı (ck-dar; dokun → panel %85'e büyür) · 340–560 px kırıntı, sıra ve alt yazı gizli, sekmeler görünür (ck-orta)
  const ckYuk = () => (ckMod() === 'alt' ? BOY[ckBoy] * innerHeight : ckMod() === 'yan' ? innerHeight : ckMod() === 'yuzen' ? (ck.getBoundingClientRect().height || 400) : 1e4);
  const zorunluDar = () => (ckMod() === 'alt' && ckBoy === 0) || (ckMod() !== 'genis' && ckYuk() < 340);
  // sıkı başlıkta (ck-orta) sekmeler tek satır, yana kayar: seçili sekme görünür ortada
  function sekmeOrtala() {
    const sek = $('#ck-sekme'), s = sek && $('[aria-selected=true]', sek);
    if (s && sek.scrollWidth > sek.clientWidth + 2) sek.scrollLeft = Math.max(0, s.offsetLeft - sek.offsetLeft - (sek.clientWidth - s.offsetWidth) / 2);
  }
  function basUygula() {
    const m = ckMod(), h = ckYuk();
    ck.classList.toggle('ck-orta', m !== 'genis' && h >= 340 && h < 560);
    if (zorunluDar()) ck.classList.add('ck-dar'); else if (m === 'genis' || ckIc.scrollTop < 6) ck.classList.remove('ck-dar');
  }
  ckIc.addEventListener('scroll', () => {
    if (ckGenis()) { ck.classList.remove('ck-dar'); return; }
    const y = ckIc.scrollTop, dar = ck.classList.contains('ck-dar');
    if (!dar && y > 56) {
      const gizli = ['#kirinti', '#ck-sira', '#ck-sekme', '#ck-baslik small'].reduce((t, s) => t + (($(s, ck) || {}).offsetHeight || 0), 0);
      if (ckIc.scrollHeight - ckIc.clientHeight - gizli > 80) ck.classList.add('ck-dar');
    } else if (dar && y < 6 && !zorunluDar()) ck.classList.remove('ck-dar');
  }, { passive: true });
  $('#ck-baslik').addEventListener('click', () => {
    if (tikYut || !ck.classList.contains('ck-dar')) return;
    if (ckMod() === 'alt' && ckBoy < 2) { boyAyarla(2, true); return; }
    sabitBirak(); ck.classList.remove('ck-dar'); ckIc.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* --- Sabitle + genişlik (kenardan sürükle; 360 px – 60 vw; hatırlanır) · yan kipte oran %35–%65 (dk:ckyan) · alt kipte boy durağı (dk:ckboy) --- */
  const sabitBtn = $('#ck-sabit');
  function sabitYaz() { sabitBtn.setAttribute('aria-pressed', String(sabit)); sabitBtn.title = sabit ? 'Sabit: soru değişince çekmece açık kalır. Dokun: soruya geçince kapansın.' : 'Sabitle: soru değişince çekmece açık kalsın.'; }
  sabitBtn.addEventListener('click', () => { sabit = !sabit; sakla('dk:sabit', sabit ? '1' : '0'); sabitYaz(); });
  const tutamak = $('#ck-tutamak');
  let ckGen = +oku('dk:ckgen') || 0;
  const yanSinir = (o) => Math.max(0.35, Math.min(0.65, +o || 0.5));
  let ckYan = yanSinir(oku('dk:ckyan'));
  const genSinir = (g) => Math.round(Math.max(360, Math.min(innerWidth * 0.6, g)));
  /* --- ETK3 YUZEN (27 Kas): basılı tut → yüzen pencere ---
     Alt panelin (ya da yan çekmecenin) tutamağına / başlık şeridine ~450 ms basılı tut (varsa 10 ms titreşim) ya da başlıktaki simge
     (yazı yok) → yüzen pencere (html[data-ckmod=yuzen]): tutamak / başlıktan sürükle-taşı, köşeden boyutlandır (en küçük 240×200,
     ekrana sığar), içerik kendi içinde gezilir, pencere dışındaki dokunuşlar kitaba gider. Simge («yerleştir») ya da başlığa çift
     dokunuş → eski yerine. Kip, konum, boyut yönlendirmeye (dikey / yatay) göre dk:ckyuz'da (oran); klavye açılınca pencere görünür
     alanda kalır (visualViewport; istenen konum değişmez). Tutamakta ok tuşları taşır, Shift + ok boyutlandırır, Enter yerleştirir. */
  const YZ_MIN_W = 240, YZ_MIN_H = 200;
  const yzOku = () => { try { const x = JSON.parse(oku('dk:ckyuz') || 'null'); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } };
  const yzYon = () => (innerWidth > innerHeight ? 'yatay' : 'dikey');
  let yzKonum = null, yzSonYon = '';
  function yzVarsayilan() {
    const W = innerWidth, H = innerHeight, ustH = ($('#ust') || {}).offsetHeight || 48;
    if (yzYon() === 'yatay') { const w = Math.round(Math.min(Math.max(W * 0.42, YZ_MIN_W), 460)), h = Math.max(YZ_MIN_H, H - ustH - 16); return { x: W - w - 8, y: ustH + 8, w, h }; }
    const w = Math.min(W - 16, 460), h = Math.round(Math.min(Math.max(H * 0.46, YZ_MIN_H), 560)); return { x: Math.round((W - w) / 2), y: H - h - 12, w, h };
  }
  // görünür alana sığdır (klavye açıkken visualViewport); en küçük boy ekrandan büyükse ekran
  function yzSinirla(r) {
    const vv = window.visualViewport, ox = vv ? vv.offsetLeft : 0, oy = vv ? vv.offsetTop : 0, W = vv ? vv.width : innerWidth, H = vv ? vv.height : innerHeight;
    const w = Math.max(Math.min(YZ_MIN_W, W - 8), Math.min(r.w, W - 8)), h = Math.max(Math.min(YZ_MIN_H, H - 8), Math.min(r.h, H - 8));
    return { x: Math.round(Math.max(ox + 4, Math.min(r.x, ox + W - w - 4))), y: Math.round(Math.max(oy + 4, Math.min(r.y, oy + H - h - 4))), w: Math.round(w), h: Math.round(h) };
  }
  function yzYaz() {
    if (!yzKonum || yzSonYon !== yzYon()) yzYukle();
    const r = yzSinirla(yzKonum), st = document.documentElement.style;
    st.setProperty('--yz-x', `${r.x}px`); st.setProperty('--yz-y', `${r.y}px`); st.setProperty('--yz-w', `${r.w}px`); st.setProperty('--yz-h', `${r.h}px`);
  }
  function yzSakla() {
    const x = yzOku(), W = innerWidth, H = innerHeight, r = yzKonum;
    if (r) x[yzYon()] = { x: +(r.x / W).toFixed(4), y: +(r.y / H).toFixed(4), w: +(r.w / W).toFixed(4), h: +(r.h / H).toFixed(4) };
    x.acik = ckYuz; sakla('dk:ckyuz', JSON.stringify(x));
  }
  function yzYukle() { yzSonYon = yzYon(); const o = yzOku()[yzSonYon]; yzKonum = o && o.w > 0 && o.h > 0 ? { x: o.x * innerWidth, y: o.y * innerHeight, w: o.w * innerWidth, h: o.h * innerHeight } : yzVarsayilan(); }
  const yzDug = $('#ck-yz');
  const YZ_IK = { yuz: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><rect x="11" y="10" width="8" height="7" rx="1.2" fill="currentColor" stroke="none"/>', yer: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 14h18"/><path d="M12 7v4M10 9.5l2 2 2-2"/>' };
  function yzDugYaz() {
    if (!yzDug) return;
    const ad = ckYuz ? 'Yerine yerleştir' : 'Yüzen pencere (başlığa basılı tutarak da)';
    yzDug.setAttribute('aria-pressed', String(ckYuz)); yzDug.setAttribute('aria-label', ad); yzDug.title = ad;
    yzDug.innerHTML = `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${ckYuz ? YZ_IK.yer : YZ_IK.yuz}</svg>`;
  }
  function yuzenAyarla(on, { r = null } = {}) {
    if (on === ckYuz) { if (on && r) { yzKonum = r; yzYaz(); yzSakla(); } return; }
    if (ckDurum) sbPanel(); // ana akışın payı (alttaki boşluk / yandaki pay) değişir: okunan yer korunsun
    ckYuz = on;
    if (on) { if (r) { yzKonum = r; yzSonYon = yzYon(); } else yzYukle(); }
    genUygula(); yzDugYaz(); yzSakla();
    if (ckDurum) { basUygula(); sekmeOrtala(); }
  }
  if (yzDug) { yzDugYaz(); yzDug.addEventListener('click', () => yuzenAyarla(!ckYuz)); }
  // basılı tut / taşı / boyutlandır: tutamak ya da başlık şeridi (düğme, bağ, kutu dışı); köşe tutamağı boyut
  let yzBas = null, yzTas = null, yzSonTik = 0, yzSonXY = [0, 0];
  const yzHedef = (t) => !!(t && t.closest) && (!!t.closest('.ck-tutamak') || (!!t.closest('.ck-ust, #ck-baslik') && !t.closest('button, a, input, select, textarea, label, .ck-sonuc')));
  function yzBasiliTut() {
    const b = yzBas; yzBas = null; if (!b || !ckDurum || ckMod() === 'yuzen') return;
    sur = null; document.body.classList.remove('ck-surukle'); boyUygula(); // alt kipin boy sürüklemesi iptal (parmak kalkmadan pencereye geçer)
    try { if (navigator.vibrate) navigator.vibrate(10); } catch (x) { /* titreşim yok */ }
    const v = yzVarsayilan(), r0 = ck.getBoundingClientRect(), h = Math.max(YZ_MIN_H, Math.min(v.h, r0.height || v.h));
    const r = yzSinirla({ x: Math.round(b.x0 - v.w / 2), y: Math.round(b.y0 - 22), w: v.w, h });
    yuzenAyarla(true, { r });
    yzTas = { id: b.id, x0: b.x0, y0: b.y0, r0: { ...r }, kose: false, basladi: true, tut: false, iz: [] };
    try { ck.setPointerCapture(b.id); } catch (x) { /* yakalanamadı */ }
    tikYut = true; setTimeout(() => { tikYut = false; }, 600);
  }
  ck.addEventListener('pointerdown', (e) => {
    if (!ckDurum || (e.pointerType === 'mouse' && e.button)) return;
    const t = e.target;
    if (ckMod() === 'yuzen') {
      const kose = !!t.closest('.ck-yz-kose');
      if (!kose && !yzHedef(t)) return;
      e.preventDefault();
      const r = ck.getBoundingClientRect();
      yzTas = { id: e.pointerId, x0: e.clientX, y0: e.clientY, r0: { x: r.left, y: r.top, w: r.width, h: r.height }, kose, basladi: false, tut: !kose && !!t.closest('.ck-tutamak'), iz: [[e.clientX, e.clientY, e.timeStamp]] };
      try { ck.setPointerCapture(e.pointerId); } catch (x) { /* yakalanamadı */ }
      return;
    }
    if (!yzHedef(t)) return;
    if (window.AbMenu && !t.closest('.ck-tutamak')) return; // başlık şeridinde basılı tut = ortak menü (satırı: «Yüzen pencere»); tutamakta kendi sayacı sürer
    if (yzBas) clearTimeout(yzBas.zam);
    yzBas = { id: e.pointerId, x0: e.clientX, y0: e.clientY, zam: setTimeout(yzBasiliTut, 450) };
  });
  ck.addEventListener('pointermove', (e) => {
    if (yzBas && e.pointerId === yzBas.id && Math.hypot(e.clientX - yzBas.x0, e.clientY - yzBas.y0) > 8) { clearTimeout(yzBas.zam); yzBas = null; }
    const s = yzTas; if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x0, dy = e.clientY - s.y0;
    s.iz.push([e.clientX, e.clientY, e.timeStamp]); if (s.iz.length > 8) s.iz.shift();
    if (!s.basladi) { if (Math.hypot(dx, dy) < 6) return; s.basladi = true; }
    document.body.classList.add('ck-surukle');
    yzKonum = s.kose ? { x: s.r0.x, y: s.r0.y, w: s.r0.w + dx, h: s.r0.h + dy } : { ...s.r0, x: s.r0.x + dx, y: s.r0.y + dy };
    yzYaz();
    const A = s.tut && AO(); if (A) A.ipucu(A.gizlemeYonu({ eksen: 'serbest' }, e.clientX, dx, A.hiz(s.iz), dy)); // ETK5-B: kenara bırak / fırlat → gizle
  });
  const yzBit = (e) => {
    if (yzBas && e.pointerId === yzBas.id) { clearTimeout(yzBas.zam); yzBas = null; }
    const s = yzTas; if (!s || e.pointerId !== s.id) return;
    yzTas = null; document.body.classList.remove('ck-surukle');
    const A = AO();
    if (s.basladi) {
      const yon = A && s.tut && e.type === 'pointerup' ? A.gizlemeYonu({ eksen: 'serbest' }, e.clientX, e.clientX - s.x0, A.hiz(s.iz), e.clientY - s.y0) : null;
      if (A && s.tut) A.ipucu(null);
      tikYut = true; setTimeout(() => { tikYut = false; }, 320);
      if (yon) { // ETK5-B: eski yerine dönerek kenara gizlenir (geri gelince orada açılır)
        const r1 = ck.getBoundingClientRect(); yzKonum = { ...s.r0 }; yzYaz(); yzSakla();
        const r0 = ck.getBoundingClientRect(); ck.style.transition = 'none'; ck.style.transform = `translate3d(${Math.round(r1.left - r0.left)}px,${Math.round(r1.top - r0.top)}px,0)`; void ck.offsetWidth;
        ckGizle(yon); return;
      }
      yzKonum = yzSinirla(yzKonum); yzYaz(); yzSakla(); if (ckDurum) basUygula(); return;
    }
    const t = performance.now(); // taşımadan dokunma: çift dokunuş → yerine yerleştir · tutamakta tek dokunuş → seçenek menüsü (ETK5-B)
    if (e.type === 'pointerup' && !s.kose && t - yzSonTik < 340 && Math.hypot(e.clientX - yzSonXY[0], e.clientY - yzSonXY[1]) < 24) { yzSonTik = 0; ckMenuYut = performance.now(); if (A) A.menuKapat(false); yuzenAyarla(false); return; }
    yzSonTik = t; yzSonXY = [e.clientX, e.clientY];
  };
  ck.addEventListener('pointerup', yzBit); ck.addEventListener('pointercancel', yzBit);
  // dokunma / kalemde tarayıcının basılı tut menüsü bastırılır; fare sağ tıkı ortak menüye (AbMenu) bırakılır
  let yzSonTur = 'mouse';
  ck.addEventListener('pointerdown', (e) => { yzSonTur = e.pointerType || 'mouse'; }, true);
  ck.addEventListener('contextmenu', (e) => { if (yzHedef(e.target) && (yzSonTur !== 'mouse' || !window.AbMenu)) e.preventDefault(); });
  /* ESZ KABUK: yüzen çekmece ortak AbYuzen'e tanıtılır (C + sol sürükle = taşı · C + sağ sürükle = boyut). Ortak katman sonra yüklenirse
     «abyuzen-hazir» olayıyla bağlanır; hiç yoksa kendi başlık / köşe sürüklemesi aynen çalışır. */
  let yzOrtak = false;
  function yzOrtakKur() {
    const Y = window.AbYuzen; if (yzOrtak || !Y) return;
    const ekle = Y.ekle || Y['kay' + 'det']; if (typeof ekle !== 'function') return;
    yzOrtak = true;
    try {
      ekle.call(Y, {
        ad: 'dk-cekmece', sec: 'html[data-ckmod=yuzen] #cekmece:not([hidden])',
        tasi: (el, x, y) => { yzKonum = { ...(yzKonum || yzVarsayilan()), x, y }; yzYaz(); },
        boyut: (el, w, h, x, y) => { yzKonum = { x, y, w, h }; yzYaz(); },
        bitti: () => { yzKonum = yzSinirla(yzKonum || yzVarsayilan()); yzYaz(); yzSakla(); if (ckDurum) basUygula(); sekmeDuzenle(); },
        enAz: { w: YZ_MIN_W, h: YZ_MIN_H }, kilitli: () => ckMod() !== 'yuzen',
      });
    } catch (e) { yzOrtak = false; }
  }
  yzOrtakKur(); document.addEventListener('abyuzen-hazir', yzOrtakKur);
  if (window.visualViewport) { const f = () => { if (ckMod() === 'yuzen') yzYaz(); }; visualViewport.addEventListener('resize', f); visualViewport.addEventListener('scroll', f); }
  window.__dkYuzen = { ayarla: (on) => yuzenAyarla(!!on), konum: () => (yzKonum ? { ...yzKonum } : null), acik: () => ckYuz }; // sınama kancası
  /* --- ETK5-B (28 Kas): tutma çubuğu = arama paneliyle AYNI davranış (ortak/ara-balon.js window.__abOrtak: menü + kenar hapı) ---
     Dokun / tıkla / Enter → seçenek menüsü: Yüzen · Sağda / Solda böl (telefonda Alt panel) · alt kipte Büyüt / Küçült (boy durakları) ·
     Sağa / Sola gizle · Balona küçült · Kapat. Alt ve yüzen kipte tutamağı sağa / sola sürükle ya da fırlat → o kenara gizlenir; kenarda
     yalnız ince dikey hap (44 px) kalır, dokun / içeri sürükle → yaylı geri gelir (html.ck-kenarda: ana akış payı kalkar, okunan yer korunur).
     Alt kipte yukarı-aşağı sürükleme boyu değiştirmeye devam eder. «Solda böl» = html[data-ckyon=sol] (dk:ckyon). Kabuk yoksa eski davranış. */
  const AO = () => window.__abOrtak || null;
  let ckYon = oku('dk:ckyon') === 'sol' ? 'sol' : 'sag', ckKB = null, ckSonMod = '';
  const ckYerlesik = () => (genisMq.matches ? 'genis' : yanMq.matches ? 'yan' : 'alt');
  const ckYonUygula = () => { document.documentElement.dataset.ckyon = ckYon; };
  ckYonUygula();
  const ckGizliMi = () => !!(ckKB && ckKB.yon());
  function ckKenar() {
    const A = AO(); if (!A) return null;
    if (!ckKB) ckKB = A.kenar({ el: () => ck, tx: (y) => (y === 'sag' ? Math.round(innerWidth - ck.offsetLeft + 24) : Math.round(-(ck.offsetLeft + ck.offsetWidth + 24))), yer: () => ({ top: ck.offsetTop, h: ck.offsetHeight }), getir: (odak) => ckGetir(odak), ad: 'Çekmeceyi geri getir', title: 'Çekmece · dokun ya da içeri sürükle', kimlik: 'cekmece' });
    return ckKB;
  }
  function ckGizle(yon) {
    const K = ckKenar(); if (!K || !ckDurum) return;
    AO().menuKapat(false);
    sbPanel(); document.documentElement.classList.add('ck-kenarda');
    K.gizle(yon);
  }
  function ckGetir(odak, hemen) {
    if (!ckGizliMi()) return;
    const hapOdak = odak && document.activeElement === ckKB.hap();
    if (ckDurum) sbPanel();
    document.documentElement.classList.remove('ck-kenarda');
    ckKB.getir(!!hemen);
    if (hapOdak && ckDurum) tutamak.focus({ preventScroll: true });
  }
  window.__dkKenar = { gizli: ckGizliMi, getir: (odak, hemen) => ckGetir(odak, hemen), gizle: (y) => ckGizle(y) }; // ara-balon (basılı tut) + sınama kancası
  addEventListener('hashchange', () => { if (ckGizliMi()) ckGetir(false); }); // yeni görünüm istendi → çekmece geri gelir
  const BOY_KISA = ['%35', '%55', '%85', 'Tam'];
  const IK_BOY = { buyut: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>', kucult: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' };
  function ckMenuOgeler() {
    const I = AO().IK, m = ckMod(), yz = m === 'yuzen';
    const L = [{ id: 'yuzen', ad: 'Yüzen pencere', ik: I.yuz, rol: 'menuitemradio', secili: yz }];
    if (ckYerlesik() === 'alt') L.push({ id: 'alt', ad: 'Alt panel', ik: I.alt, rol: 'menuitemradio', secili: !yz });
    else L.push({ id: 'bolSag', ad: 'Sağda böl', ik: I.bol, rol: 'menuitemradio', secili: !yz && ckYon !== 'sol' }, { id: 'bolSol', ad: 'Solda böl', ik: I.bolSol, rol: 'menuitemradio', secili: !yz && ckYon === 'sol' });
    if (m === 'alt') { // boy durakları (eski «tutamağa dokun = bir boy büyüt»)
      L.push('-');
      if (ckBoy < 3) L.push({ id: 'buyut', ad: 'Büyüt', ik: IK_BOY.buyut, kisa: BOY_KISA[ckBoy + 1] });
      if (ckBoy > 0) L.push({ id: 'kucult', ad: 'Küçült', ik: IK_BOY.kucult, kisa: BOY_KISA[ckBoy - 1] });
    }
    L.push('-', { id: 'gizSag', ad: 'Sağa gizle', ik: I.gizSag }, { id: 'gizSol', ad: 'Sola gizle', ik: I.gizSol }, '-', { id: 'balon', ad: 'Balona küçült', ik: I.balon }, { id: 'kapat', ad: 'Kapat', ik: I.x, kisa: 'Esc' });
    return L;
  }
  function ckMenuSec(id) {
    const A = AO(); if (A) A.menuKapat(false);
    if (id === 'gizSag' || id === 'gizSol') { ckGizle(id === 'gizSag' ? 'sag' : 'sol'); return; }
    if (id === 'buyut' || id === 'kucult') { boyAyarla(ckBoy + (id === 'buyut' ? 1 : -1), true); tutamak.focus({ preventScroll: true }); return; }
    ckGetir(false, true);
    if (id === 'balon' || id === 'kapat') { if (id === 'kapat') araInp.value = ''; kapatAlt(); return; }
    if (id === 'bolSag' || id === 'bolSol') { const y = id === 'bolSol' ? 'sol' : 'sag'; if (y !== ckYon) { if (ckDurum) sbPanel(); ckYon = y; sakla('dk:ckyon', y === 'sol' ? 'sol' : ''); ckYonUygula(); } }
    yuzenAyarla(id === 'yuzen');
    tutamak.focus({ preventScroll: true });
  }
  // dokunuş / tık → menü: pointerup'ta değil click'te açılır (dokunmatikte menü parmağın altına açılırsa «hayalet tık» öğeyi seçerdi);
  // sürükleme / basılı tutma sonrası tık tikYut ile, yüzen pencerede çift dokunuşun ikinci tıkı ckMenuYut ile yutulur
  // (fareyle yüzen / alt kipte imleç çekmeceye yakalandığından tık hedefi #cekmece olur → basış tutamakta başladıysa o da sayılır)
  let ckMenuYut = 0, ckTutBas = 0;
  tutamak.addEventListener('pointerdown', () => { ckTutBas = performance.now(); }, true);
  ck.addEventListener('click', (e) => {
    const t = e.target, tut = !!(t.closest && t.closest('.ck-tutamak')) || (t === ck && performance.now() - ckTutBas < 1200);
    if (!tut || tikYut || performance.now() - ckMenuYut < 450) return;
    const m = ckMod();
    ckMenuAc(false, m === 'alt' || m === 'yuzen' ? null : [e.clientX, e.clientY]);
  });
  function ckMenuAc(klavye, nokta) { // false: kabuk yok (eski davranış sürer)
    const A = AO(); if (!A || !ckDurum) return false;
    if (A.menuAcik()) { A.menuKapat(false); return true; } // açıkken ikinci dokunuş kapatır
    A.menu(tutamak, ckMenuOgeler(), ckMenuSec, klavye, { ad: 'Çekmece seçenekleri', odak: () => !!ckDurum && !ckGizliMi(), nokta });
    return true;
  }
  /* ---------- ETK6 SADE (28 Kas): sekmeler en çok 4 + seçili (gerisi «⋯» menüsünde) · «⋯» = seyrek sekmeler, karşılaştır, yüzen pencere,
     sabitle, yolun tamamı · kırıntıya (bağ dışına) dokun → tamamı. Gizli öğeler DOM'da kalır (menü onların click()'ini çağırır). ---------- */
  const ETK6_ONC = ['tanim', 'sinav', 'diyagram', 'formul', 'anim', 'hesap', 'dil', 'kimya', 'ispat', 'kod', 'sorular'], ETK6_GOR = 5;
  const SADE = () => document.documentElement.classList.contains('etk6-sade');
  /* ESZ KABUK: sekmeler simge + gizli ad (seçilinin adı görünür). Sıra kullanıcının: sürükle (ortak AbSira; dokunmada basılı tut + sürükle),
     Alt+← / →, sağ tık › Öne al / Sona at / Gizle. Saklama: dk:sekme-sira (iki sekme ailesi tek dizide: atlas, sinav, … ve p:tanim, p:formul, …),
     dk:sekme-gizli (kullanıcının «⋯» listesine yolladıkları). Görünen = DOM sırasıyla ilk ETK6_GOR (seçili hep görünür) ve genişliğe sığan kadarı;
     gerisi sekmelerin hemen sağındaki «⋯» listesinde (aynı sırayla). Gizli sekme DOM'da kalır (liste onun click()'ini çağırır). */
  const SK_AN = 'dk:sekme-sira', SK_GZ = 'dk:sekme-gizli';
  const skOku = (a) => { try { const v = JSON.parse(oku(a) || 'null'); return Array.isArray(v) ? v.map(String) : []; } catch (e) { return []; } };
  const skKim = (el) => (el && el.dataset ? el.dataset.sk || '' : '');
  const skAyar = { oge: '.sk', kimlik: skKim, anahtar: SK_AN, yon: 'x', degisti: () => sekmeDuzenle() };
  const skSira = () => { const S = window.AbSira; return S && typeof S.kur === 'function' ? S : null; };
  function skKur() { // ortak sıralayıcı (varsa) bir kez bağlanır: olay devri kap üstünde, sekmeler yeniden çizilse de sürer
    const sek = $('#ck-sekme'), S = skSira(); if (!sek || !S || sek.__abSira || !SADE() || PNK) return;
    try { S.kur(sek, skAyar); } catch (e) { /* ortak katman hazır değil */ }
  }
  function sekmeSirala() { // DOM'u saklanan sıraya dizer (bilinmeyen sekme: bir öncekinin ardı)
    const sek = $('#ck-sekme'); if (!sek) return;
    skKur();
    const S = skSira();
    if (S && typeof S.uygula === 'function') { try { S.uygula(sek, skAyar); return; } catch (e) { /* aşağıdaki yerel yol */ } }
    const kay = skOku(SK_AN); if (!kay.length) return;
    const B = $$('.sk', sek); let son = -1;
    const P = B.map((el, i) => { let r = kay.indexOf(skKim(el)); if (r < 0) r = son + 0.5; else son = r; return { el, i, r }; }).sort((a, b) => a.r - b.r || a.i - b.i);
    if (P.some((x, i) => x.el !== B[i])) P.forEach((x) => sek.appendChild(x.el));
  }
  function skTam() { // tam sıra: saklanan + DOM'da olup saklananda olmayanlar
    const dom = $$('#ck-sekme .sk').map(skKim), T = skOku(SK_AN).filter((k, i, A) => A.indexOf(k) === i);
    dom.forEach((k, i) => { if (T.includes(k)) return; let j = -1; for (let q = i - 1; q >= 0 && j < 0; q--) j = T.indexOf(dom[q]); T.splice(j + 1, 0, k); });
    return T;
  }
  function skTasi(id, n) { // n: ±1 | 'bas' | 'son'
    const sek = $('#ck-sekme'), S = skSira(); if (!sek) return false;
    if (S && sek.__abSira && typeof S.tasi === 'function') { let r = false; try { r = S.tasi(sek, id, n); } catch (e) { r = false; } sekmeDuzenle(); return r; }
    const dom = $$('.sk', sek).map(skKim), D = dom.slice(), i = D.indexOf(id); if (i < 0) return false;
    D.splice(i, 1); D.splice(n === 'bas' ? 0 : n === 'son' ? D.length : Math.max(0, Math.min(D.length, i + n)), 0, id);
    let q = 0; const T = skTam().map((k) => (dom.includes(k) ? D[q++] : k));
    sakla(SK_AN, JSON.stringify(T)); sekmeSirala(); sekmeDuzenle();
    try { sek.dispatchEvent(new CustomEvent('absira', { bubbles: true, detail: { sira: T.slice(), anahtar: SK_AN, kimlik: id, kaynak: 'yerel' } })); } catch (e) { /* olay yok */ }
    return true;
  }
  function skGizle(id, on) { const G = new Set(skOku(SK_GZ)); if (on) G.add(id); else G.delete(id); sakla(SK_GZ, JSON.stringify([...G])); sekmeDuzenle(); }
  const skOzel = () => skOku(SK_AN).length > 0 || skOku(SK_GZ).length > 0;
  function skSifirla() { sakla(SK_AN, '[]'); sakla(SK_GZ, '[]'); ckYenile(); }
  let skOlcer = null, skN = 0; // ad ölçer (tuval) · son ölçülen görünür sekme sayısı
  function sekmeDuzenle() {
    const sek = $('#ck-sekme'); if (!sek || !SADE()) return;
    const B = $$('.sk', sek), dah = $('#ck-dah');
    if (dah && sek.nextElementSibling !== dah && sek.parentElement) sek.after(dah); // önbellekte eski index.html: «⋯» sekmelerin sağına alınır
    if (PNK) { B.forEach((b) => b.classList.remove('etk6-gizli')); return; }
    /* Görünen sekmeler seçimden BAĞIMSIZ: DOM sırasıyla ilk n sekme (kullanıcının gizledikleri hariç). Seçili sekme bunların dışındaysa
       (listeden seçildi) son yuvaya geçer. n genişliğe göre ölçülür ve seçili sekmenin yazısı için EN UZUN ad kadar yer ayrılır →
       sekme seçtikçe görünenler yer değiştirmez, az önce kullanılan sekme kaybolmaz. */
    const G = new Set(skOku(SK_GZ)), sec = B.find((b) => b.getAttribute('aria-selected') === 'true');
    const L = B.filter((b) => !G.has(skKim(b)));
    const uygula = (n) => {
      const g = L.slice(0, n);
      if (sec && !g.includes(sec)) { if (g.length >= n && g.length) g[g.length - 1] = sec; else g.push(sec); }
      const S = new Set(g); B.forEach((b) => b.classList.toggle('etk6-gizli', !S.has(b)));
    };
    let n = Math.max(1, Math.min(ETK6_GOR, L.length));
    // görünmüyor (dar başlık / kapalı): ölçülemez → son ölçülen sayı kullanılır (görünür olduğu an taşan sekme belirmesin); görünür olunca gözlemci yeniden ölçer
    if (!sek.getClientRects().length) { uygula(skN ? Math.min(n, skN) : n); return; }
    uygula(n);
    // ölçüm süresince seçili sekmenin yazısı en uzun ad kadar (yazının en çok genişliğiyle sınırlı) geniş tutulur; sonra bırakılır
    const et = sec && $('.ab-et', sec);
    if (et && et.getClientRects().length) {
      const st = getComputedStyle(et), enCok = parseFloat(st.maxWidth) || 9999;
      const olc = skOlcer || (skOlcer = document.createElement('canvas').getContext('2d'));
      let uzun = 0;
      if (olc) { olc.font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`; L.forEach((b) => { const t = ($('.ab-et', b) || {}).textContent || ''; uzun = Math.max(uzun, Math.min(enCok, Math.ceil(olc.measureText(t).width) + 2)); }); }
      if (uzun > et.getBoundingClientRect().width) et.style.minWidth = `${uzun}px`;
    }
    for (let i = 0; i < 14 && n > 1 && sek.scrollWidth > sek.clientWidth + 1; i++) uygula(--n);
    if (et) et.style.minWidth = '';
    skN = n;
  }
  let skRO = null, skRaf = 0;
  function etk6Sade() {
    if (!SADE()) return;
    sekmeSirala(); sekmeDuzenle();
    // yeniden ölç: şerit satırı, şeridin kendisi, komşu sıra bağları (sığarken genişlik içerik kadar: satır boyu değişmeden daralabilir),
    // ve çekmece başlık kipleri (ck-orta / ck-dar: sekmeler tek satıra iner ya da gizlenir) — tek rAF'ta
    if (!skRO && typeof ResizeObserver !== 'undefined') {
      const g = $('.ck-gezsat', ck);
      if (g) {
        const iste = () => { if (!skRaf) skRaf = requestAnimationFrame(() => { skRaf = 0; sekmeDuzenle(); }); };
        skRO = new ResizeObserver(iste); [g, $('#ck-sekme', ck), $('#ck-sira', ck)].forEach((x) => { if (x) skRO.observe(x); });
        // kip değişimi: hemen (mikro görevde) yeniden ölç — bir sonraki kareyi beklerken taşan sekme bir an görünür ve tık yanlış yere düşebilir
        new MutationObserver(() => sekmeDuzenle()).observe(ck, { attributes: true, attributeFilter: ['class', 'hidden'] });
      }
    }
    $$('#ck-sira .sira-bag').forEach((a) => { const t = ($('.sira-ad', a) || {}).textContent; if (t) { a.title = t; a.setAttribute('aria-label', `${a.classList.contains('sag') ? 'Sonraki' : 'Önceki'}: ${t}`); } });
    const kir = $('#kirinti'); kir.classList.remove('acik'); kir.title = $('.etk6-kir-ek', kir) ? 'Dokun: yolun tamamı' : '';
  }
  $('#kirinti').addEventListener('click', (e) => { if (!SADE() || e.target.closest('a')) return; const k = e.currentTarget; if ($('.etk6-kir-ek', k)) k.classList.toggle('acik'); });
  const etk6Dah = $('#ck-dah');
  let etk6Mn = null; // kabuk (ortak menü) yüklenmezse yedek menü
  function etk6YedekKapat() { if (etk6Mn) { etk6Mn.remove(); etk6Mn = null; if (etk6Dah) etk6Dah.setAttribute('aria-expanded', 'false'); } }
  function etk6Yedek(L, sec) {
    if (etk6Mn) { etk6YedekKapat(); return; }
    etk6Mn = document.createElement('div'); etk6Mn.className = 'etk6-mn'; etk6Mn.setAttribute('role', 'menu'); etk6Mn.setAttribute('aria-label', 'Öbür seçenekler');
    etk6Mn.innerHTML = L.map((x) => (x === '-' ? '<hr>' : `<button type="button" role="menuitem" data-id="${kac(x.id)}">${x.ik || ''}<span>${kac(x.ad)}</span></button>`)).join('');
    etk6Mn.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) sec(b.dataset.id); });
    document.body.appendChild(etk6Mn);
    const r = etk6Dah.getBoundingClientRect(), mh = etk6Mn.offsetHeight, mw = etk6Mn.offsetWidth, vw = document.documentElement.clientWidth;
    etk6Mn.style.top = `${r.bottom + 4 + mh > innerHeight - 8 ? Math.max(8, r.top - mh - 4) : r.bottom + 4}px`;
    etk6Mn.style.left = `${Math.max(8, Math.min(r.left, vw - mw - 8))}px`; // «⋯» artık sekmelerin yanında: liste düğmenin altından sağa açılır, ekrana sığdırılır
    etk6Dah.setAttribute('aria-expanded', 'true');
    const ilk = $('button', etk6Mn); if (ilk) ilk.focus({ preventScroll: true });
  }
  document.addEventListener('pointerdown', (e) => { if (etk6Mn && !etk6Mn.contains(e.target) && !etk6Dah.contains(e.target)) etk6YedekKapat(); }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && etk6Mn) { e.preventDefault(); e.stopImmediatePropagation(); etk6YedekKapat(); etk6Dah.focus({ preventScroll: true }); } }, true);
  function etk6Ogeler() {
    const L = [], gizli = $$('#ck-sekme .etk6-gizli');
    const skIk = (b) => { const v = b.querySelector('svg'); return v ? `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${v.innerHTML}</svg>` : simTam('tanim'); };
    gizli.forEach((b, i) => L.push({ id: `sk${i}`, ad: b.textContent.replace(/\s+/g, ' ').trim(), ik: skIk(b) }));
    if (skOzel()) L.push({ id: 'skSifir', ad: 'Sekme sırasını sıfırla', ik: simTam('dongu') });
    if (L.length) L.push('-');
    const kr = $('.kr-ekle-sat .kr-ekle', ckIc);
    if (kr) L.push({ id: 'kars', ad: 'Karşılaştır… (bunu neyle?)', ik: simTam('kars') });
    L.push({ id: 'yuzen', ad: ckMod() === 'yuzen' ? 'Yüzen pencereyi yerine koy' : 'Yüzen pencere', ik: (AO() && AO().IK && AO().IK.yuz) || simTam('pencere') });
    if (ckSabitSorar()) L.push({ id: 'sabit', ad: 'Sabitle: soru değişince açık kalsın', ik: simTam('sabit'), rol: 'menuitemcheckbox', secili: sabit });
    if ($('#kirinti .etk6-kir-ek')) L.push({ id: 'yol', ad: 'Yolun tamamı (Buradasın)', ik: simTam('yol') });
    // ETK6 AYRI PENCERE: o anki öğe ayrı pencerede · açık pencereler (bir bakışta)
    const [b0, p0 = 'tanim'] = (ckDurum ? ckDurum.kPart : '').split('/'), blok = b0 && !b0.startsWith('_') && ['diyagram', 'anim', 'formul'].includes(p0);
    L.push('-', { id: 'pn', ad: 'Ayrı pencerede aç', ik: simTam('pencere') });
    if (blok) L.push({ id: 'pnTam', ad: 'Ayrı pencerede aç: tam görünüm', ik: simTam('buyut') });
    const AP = window.AbPencere, PL = AP ? AP.liste() : [];
    if (PL.length) { L.push('-'); PL.forEach((x, i) => L.push({ id: `pw${i}`, ad: `${x.gizli ? 'Kenarda' : 'Açık'} pencere: ${x.baslik}`, ik: simTam('pencere'), a: x.anahtar })); }
    return { L, gizli };
  }
  function etk6MenuAc(klavye) {
    const { L, gizli } = etk6Ogeler(), A = AO();
    const sec = (id) => {
      if (A) A.menuKapat(false); etk6YedekKapat();
      if (id === 'skSifir') skSifirla();
      else if (id.startsWith('sk')) { const b = gizli[+id.slice(2)]; if (b) b.click(); }
      else if (id === 'kars') { const kr = $('.kr-ekle-sat .kr-ekle', ckIc); if (kr) kr.click(); }
      else if (id === 'yuzen') $('#ck-yz').click();
      else if (id === 'sabit') sabitBtn.click();
      else if (id === 'yol') $('#kirinti').classList.add('acik');
      else if (id === 'pn' || id === 'pnTam') pnGorunum(id === 'pnTam');
      else if (id.startsWith('pw')) { const x = L.find((o) => o.id === id); if (x && window.AbPencere) window.AbPencere.odakla(x.a); }
    };
    if (!A) { etk6Yedek(L, sec); return; }
    if (A.menuAcik()) { A.menuKapat(false); return; }
    A.menu(etk6Dah, L, sec, klavye, { ad: 'Öbür seçenekler', odak: () => !!ckDurum });
  }
  if (etk6Dah) etk6Dah.addEventListener('click', (e) => etk6MenuAc(e.detail === 0)); // önbellekte eski index.html kalmışsa düğme yok
  /* ESZ KABUK: çekmece sağda yana yerleşikken kapladığı genişlik html üstünde --ab-sag olur → ortak sağ kenar çizgileri (sade.js) ve
     mavi balon kümesi (ara-balon.js) çekmecenin soluna geçer, hiçbir çekmece düğmesini örtmez. Kapalı / yüzen / alt / solda / kenarda → kaldırılır. */
  let abSagSon = '', abSagRaf = 0;
  function abSagYaz() {
    const H = document.documentElement, m = ckMod();
    let v = '';
    if (!GOMULU && !ck.hidden && (m === 'genis' || m === 'yan') && !H.classList.contains('ck-kenarda') && H.dataset.ckyon !== 'sol') {
      const r = ck.getBoundingClientRect(), gw = H.clientWidth, w = Math.round(gw - r.left);
      if (r.width > 0 && w > 0 && w < gw) v = `${w}px`;
    }
    if (v === abSagSon) return;
    abSagSon = v;
    if (v) H.style.setProperty('--ab-sag', v); else H.style.removeProperty('--ab-sag');
  }
  const abSagIste = () => { if (!abSagRaf) abSagRaf = requestAnimationFrame(() => { abSagRaf = 0; abSagYaz(); }); };
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(abSagIste).observe(ck);
  new MutationObserver(abSagIste).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-ckmod', 'data-ckyon'] });
  new MutationObserver(abSagIste).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(abSagIste).observe(ck, { attributes: true, attributeFilter: ['hidden', 'style'] });
  ck.addEventListener('transitionend', abSagIste);
  addEventListener('resize', abSagIste);
  abSagIste();
  /* ESZ KABUK: ortak bağlam menüsü (AbMenu) sağlayıcıları — sekme · soru / adım · kavram · formül terimi · çekmece başlığı · üst çubuk.
     Ortak katman yoksa hiçbiri kurulmaz (sayfa eksiksiz çalışır); sonra gelirse «abmenu-hazir» olayıyla ya da kısa yoklamayla bağlanır. */
  const mnKitapta = () => !!simdiK && document.body.classList.contains('kitapta');
  const mnSoru = () => { if (!mnKitapta()) return null; const sf = ana.dataset.sayfa || '', id = sf.startsWith('soru:') ? sf.slice(5) : anaYol(simdiK).split('/')[1]; return (id && simdiK.sorular[id]) || null; }; // «#kitap» girişi de soru sayfası açar (adres S'siz)
  const mnCk = (kp) => () => { if (simdiK) location.hash = `#${anaYol(simdiK)}/k/${kp}`; };
  const mnPdf = (n) => () => { if (simdiK && simdiK.pdf) window.open(`${simdiK.pdf}#page=${n}`, '_blank', 'noopener'); };
  const mnKvId = (b) => { const v = b.dataset.git ? String(b.dataset.git).split('/k/')[1] : b.dataset.ck; return String(v || '').split('/')[0]; };
  const mnKavramlar = (kok) => [...new Set($$('[data-git*="/k/"], [data-ck]', kok).map(mnKvId).filter((x) => x && !x.startsWith('_')))].map((id) => kavramBul(simdiK, id)).filter(Boolean);
  const mnKvOge = (k, on = '') => ({ id: `kv-${on}${k.id}`, ad: `${k.sembol ? `${k.sembol} · ` : ''}${k.ad}`, simge: SIM.tanim, calistir: mnCk(`${k.id}/tanim`) });
  const mnSinav = (k) => (snVar(simdiK) ? [{ id: `sn-${k.id}`, ad: 'Sınav pusulasında gör', simge: SIM.hedef, calistir: mnCk(snHedef(simdiK, `${k.id}/tanim`)) }] : []);
  const mnTerimKv = (id) => (simdiK && simdiK.kavramlar ? simdiK.kavramlar.filter((k) => ((k.parcalar && k.parcalar.formul && k.parcalar.formul.terimler) || []).some((t) => t.id === `t-${id}`)) : []);
  const mnTerimBul = (el) => { const g = el && el.closest && el.closest('svg [class*="t-"], .tex-blok [class*="t-"], .formul-kap [class*="t-"]'); if (!g) return null; const c = [...(g.classList || [])].find((x) => x.startsWith('t-')); return c ? { id: c.slice(2), el: g } : null; };
  const mnSaglayicilar = [
    ['dk-sekme', (h) => {
      const b = h.el && h.el.closest && h.el.closest('#ck-sekme .sk'); if (!b) return null;
      const id = skKim(b), ad = ($('.ab-et', b) || b).textContent.trim();
      const L = [{ id: 'sk-bas', ad: 'Öne al', calistir: () => skTasi(id, 'bas') }, { id: 'sk-sol', ad: 'Sola taşı', tus: 'Alt+←', calistir: () => skTasi(id, -1) },
        { id: 'sk-sag', ad: 'Sağa taşı', tus: 'Alt+→', calistir: () => skTasi(id, 1) }, { id: 'sk-son', ad: 'Sona at', calistir: () => skTasi(id, 'son') }];
      const G = [{ id: 'sk-giz', ad: skOku(SK_GZ).includes(id) ? 'Sekmelerde göster' : 'Gizle («⋯» listesine)', calistir: () => skGizle(id, !skOku(SK_GZ).includes(id)) }];
      if (skOzel()) G.push({ id: 'sk-sifir', ad: 'Sekme sırasını sıfırla', calistir: skSifirla });
      return { bas: { tur: 'Sekme', ad }, bolumler: [L, G], oncelik: 85 };
    }, 85],
    ['dk-adim', (h) => {
      const q = mnSoru(); if (!q || !h.el || !h.el.closest) return null;
      const li = h.el.closest('ol.adimlar > li'), bas = !li && h.el.closest('.soru-ust, #soru-h, .cozum-bas'); if (!li && !bas) return null;
      const kv = li ? mnKavramlar(li) : (q.kavram || []).map((x) => kavramBul(simdiK, x)).filter(Boolean);
      const n = li ? q.pdf_cozum : q.pdf_soru, L = [];
      if (n != null && simdiK.pdf) L.push({ id: 'pdf', ad: `PDF'te aç · s. ${n}`, simge: SIM.raf, calistir: mnPdf(n) });
      if (kv.length) L.push({ id: 'kv', ad: li ? 'Bu adımın kavramları' : 'Bu sorunun kavramları', simge: SIM.tanim, alt: kv.map((k) => mnKvOge(k)) });
      if (kv.length) mnSinav(kv[0]).forEach((x) => L.push(x));
      return L.length ? { bas: { tur: li ? 'Çözüm adımı' : 'Soru', ad: li ? `${q.id} · ${+li.dataset.i + 1}. adım` : `${q.id} · ${q.baslik}` }, bolumler: [L], oncelik: 70 } : null;
    }, 70],
    ['dk-kavram', (h) => {
      if (!mnKitapta() || !h.el || !h.el.closest) return null;
      const bag = h.el.closest('.bag'), b = bag || h.el.closest('[data-git*="/k/"], [data-ck]'); if (!b || b.closest('#ck-sekme')) return null;
      const kid = bag ? mnKvId($('[data-git], [data-ck]', bag) || bag) : mnKvId(b), k = kid && kavramBul(simdiK, kid); if (!k) return null;
      const P = PARCA.map(([p]) => p).filter((p) => k.parcalar && k.parcalar[p]), L = [];
      if (P.length) L.push({ id: 'pr', ad: 'Parçalar', simge: SIM.tanim, alt: P.map((p) => ({ id: `pr-${p}`, ad: PAD[p] || p, simge: SIM[p] || SIM.tanim, calistir: mnCk(`${k.id}/${p}`) })) });
      if ((k.sorular || []).length) L.push({ id: 'ks', ad: `Geçtiği sorular (${k.sorular.length})`, simge: SIM.sorular, alt: k.sorular.slice(0, 30).map((s) => ({ id: `ks-${s}`, ad: String(s), calistir: () => { location.hash = `#${simdiK.id}/${s}`; } })) });
      if ((simdiK.kavramlar || []).length > 1 || czKars(simdiK).length) L.push({ id: 'kars', ad: 'Karşılaştır', simge: SIM.kars, calistir: mnCk(`_kars/+${k.id}`) }); // ESZ4 F6
      mnSinav(k).forEach((x) => L.push(x));
      return { bas: { tur: 'Kavram', ad: `${k.sembol ? `${k.sembol} · ` : ''}${k.ad}` }, bolumler: [L], oncelik: 72 };
    }, 72], // ortak «bağ» sağlayıcısının (70) «Düğme» başlığı yerine «Kavram · …»; Aç / Pencerede aç satırları yine gelir
    ['dk-terim', (h) => {
      if (!mnKitapta()) return null;
      if (window.AbTerim && h.terim) return null; // ortak terim kartı «Bu terimle ilgili ›» satırını zaten veriyor (sorular · kavramlar · formüller)
      const t = mnTerimBul(h.el); if (!t) return null;
      const kv = mnTerimKv(t.id); if (!kv.length) return null;
      const S = [...new Set(kv.flatMap((k) => k.sorular || []))];
      const L = [{ id: 'tk', ad: 'Bu terimi içeren kavramlar', simge: SIM.formul, alt: kv.map((k) => ({ ...mnKvOge(k, 't'), calistir: mnCk(`${k.id}/formul`) })) }];
      if (S.length) L.push({ id: 'ts', ad: `Geçtiği sorular (${S.length})`, simge: SIM.sorular, alt: S.slice(0, 30).map((s) => ({ id: `ts-${s}`, ad: String(s), calistir: () => { location.hash = `#${simdiK.id}/${s}`; } })) });
      return { bolumler: [L], oncelik: 75 };
    }, 75],
    ['dk-mercek', (h) => { // mercek düğmeleri: basılı tut / sağ tık → aynı birimin bütün mercekleri (seçili olan işaretli); kendi ipucu yalnız ortak menü yokken
      const b = h.el && h.el.closest && h.el.closest('.mk-dug'), g = b && b.closest('.mk-grup'); if (!g) return null;
      const L = $$('.mk-dug', g).map((x) => { const sec = x.getAttribute('aria-checked') === 'true', ad = x.getAttribute('aria-label') || x.dataset.mk; return { id: `mk-${x.dataset.mk}`, ad: sec ? `${ad} · seçili` : ad, simge: MK_D[x.dataset.mk] || '', calistir: () => mkSecYap(x.dataset.mk, g) }; });
      return L.length ? { bas: { tur: 'Mercek', ad: b.getAttribute('aria-label') || '' }, bolumler: [L], oncelik: 80 } : null;
    }, 80],
    ['dk-ky', (h) => { // çubuktaki «Kaldığın yere dön» simgesi
      const b = h.el && h.el.closest && h.el.closest('.ky-dug'); if (!b || !KY.geri) return null;
      return { bas: { tur: 'Kaldığın yere dön', ad: kisalt(KY.geri.ad, 60) }, bolumler: [[{ id: 'ky-git', ad: 'Oraya dön', simge: SIM.once, calistir: kyGit }, { id: 'ky-giz', ad: 'Bu öneriyi gizle', simge: '<path d="M6 6l12 12M18 6 6 18"/>', calistir: kyGizle }]], oncelik: 90 };
    }, 90],
    ['dk-cekmece', (h) => {
      if (!ckDurum || !AO() || !h.el || !h.el.closest || !h.el.closest('.ck-ust, #ck-baslik, .ck-tutamak, .kirinti') || h.el.closest('#ck-sekme')) return null;
      const L = []; let B = [];
      ckMenuOgeler().forEach((x) => { if (x === '-') { if (B.length) L.push(B); B = []; } else B.push({ id: `ck-${x.id}`, ad: x.ad, simge: x.ik || '', tus: x.kisa || '', calistir: () => ckMenuSec(x.id) }); });
      if (B.length) L.push(B);
      return { bas: { tur: 'Çekmece', ad: ($('#ck-baslik') || {}).firstChild ? String($('#ck-baslik').firstChild.textContent || '').trim() : 'Çekmece' }, bolumler: L, oncelik: 65 };
    }, 65],
    ['dk-ust', (h) => {
      const u = h.el && h.el.closest && h.el.closest('#ust'); if (!u || !mnKitapta() || h.el.closest('a, button, input, .tk-dah-ic')) return null;
      const K = simdiK, L = [{ id: 'akis', ad: 'Kitap akışı', simge: SIM.raf, calistir: () => anaGit(`#${K.id}/akis`) },
        { id: 'konu', ad: 'Konu atlası', simge: SIM.atlas, calistir: () => anaGit(`#${K.id}/kavram`) }];
      if (K.pdf) L.push({ id: 'pdf', ad: 'PDF', simge: SIM.raf, calistir: () => window.open(K.pdf, '_blank', 'noopener') });
      return { bas: { tur: 'Ders Kitaplığı', ad: `${K.kod} · ${K.ad}` }, bolumler: [L], oncelik: 40 };
    }, 40],
  ];
  let mnKurulu = false;
  function mnKur() {
    const M = window.AbMenu; if (mnKurulu || !M) return mnKurulu;
    const ekle = M.ekle || M['kay' + 'det']; if (typeof ekle !== 'function') return false;
    mnKurulu = true;
    mnSaglayicilar.forEach(([ad, f, onc]) => { try { ekle.call(M, ad, (h) => { try { return f(h); } catch (e) { return null; } }, { oncelik: onc }); } catch (e) { /* ortak menü hazır değil */ } });
    return true;
  }
  if (!mnKur()) {
    document.addEventListener('abmenu-hazir', mnKur, { once: true });
    let mnSay = 0; const mnYok = setInterval(() => { if (mnKur() || ++mnSay > 24) clearInterval(mnYok); }, 250); // olay kaçtıysa: 6 sn boyunca tek seferlik yoklama
  }
  /* ESZ KABUK: ortak menünün blok satırları («Bu bloktaki terimler», «Kendini sına») için işaret blokları + adım / soru data-abctx ile adlanır */
  function abctxIsle(kok) {
    if (!kok || !kok.querySelectorAll) return;
    const ad = (el, t) => { if (el && !el.dataset.abctx) el.dataset.abctx = t; };
    $$('.isr-blok.isr-k', kok).forEach((b) => ad(b, b.classList.contains('isr-yz') ? 'sinav' : 'kesin'));
    $$('.isr-tz', kok).forEach((b) => ad(b, 'tuzak'));
    [['ezber', 'ezber'], ['denetle', 'denetle'], ['kisa', 'kisa'], ['yaz', 'sinav'], ['kesin', 'kesin']].forEach(([s, t]) => $$(`.isr.isr-${s}`, kok).forEach((x) => ad(x.closest('.isr-blok, li, p, .formul-kap, div'), t)));
    $$('ol.adimlar > li', kok).forEach((b) => ad(b, 'adim'));
    $$('ol.ispat', kok).forEach((b) => ad(b, 'ispat'));
    $$('article.soru-kart', kok).forEach((b) => ad(b, 'soru'));
  }
  /* ESZ KABUK: ortak terim kartı (AbTerim) için çözücü — formülün BAĞLAMINI verir, terim kimliğini motor kendisi bulur (t-X sınıfı / atom).
     Aynı sembol kavrama göre anlam değiştirir (t-Q: ortalama debi / tepe debi), bu yüzden sıra: terim kartındaki vurgulu terim (.tkhl) → { ders, id: kart };
     kavram formülü (çekmece parçası, ayrı pencere, pusula, ezber kutusu, kitaptaki formül) → { ders, kavram }; soru gövdesi / çözüm adımı →
     { ders, soru, kavram: [adımın kavramları…, sorunun kavramları…] }. Bilinmiyorsa null (motor adresten / sembol dizininden çözer). */
  function trBaglam(el) {
    const K = simdiK; if (!K || !el || !el.closest) return null;
    const ders = K.id, tk = el.closest('[data-ab-terim]');
    if (tk && el.closest('.tkhl')) return { ders, id: tk.dataset.abTerim };
    const kv = el.closest('[data-ab-kavram]');
    if (kv && kavramBul(K, kv.dataset.abKavram)) return { ders, kavram: kv.dataset.abKavram };
    if (ckDurum && ckDurum.K === K && ck.contains(el)) { const b = ckDurum.kPart.split('/')[0]; if (b && !b.startsWith('_') && kavramBul(K, b)) return { ders, kavram: b }; }
    const sk = el.closest('[data-ab-soru]'), q = sk && K.sorular[sk.dataset.abSoru];
    if (q) {
      const adim = el.closest('ol.adimlar > li, .oyn-a, li');
      const L = [...(adim ? mnKavramlar(adim).map((k) => k.id) : []), ...(q.kavram || [])].filter((x, i, A) => x && A.indexOf(x) === i && kavramBul(K, x));
      return L.length ? { ders, soru: q.id, kavram: L } : { ders, soru: q.id };
    }
    return null;
  }
  let trKurulu = false;
  function trKur() {
    const T = window.AbTerim; if (trKurulu || !T) return;
    trKurulu = true;
    try { if (typeof T.ders === 'function') T.ders(() => (simdiK ? simdiK.id : null)); } catch (e) { /* yok */ }
    try { if (typeof T.cozucu === 'function') T.cozucu((el) => { try { return trBaglam(el); } catch (e) { return null; } }); } catch (e) { /* yok */ }
    trTara(document.body);
  }
  window.__dkTerim = { baglam: trBaglam }; // sınama kancası
  /* ESZ2: çekmece sekmesi / bağı «Pencerede aç» (menü satırı, iki parmak) ile açılınca pencere başlığı sekmenin çıplak adıydı («Sınav», «Tanım»).
     Gömülü pencere görünümü (pn=1) kendi bağlamını bilir: üst belgedeki pencere başlığı «<çekmece başlığı> · <seçili sekme>» olur. */
  function pnBaslikYaz() {
    if (!PNK) return;
    try {
      const f = window.frameElement, w = f && f.closest && f.closest('.abp'), a = w && w.querySelector('.abp-ad'); if (!a) return;
      const bas = String((($('#ck-baslik') || {}).firstChild || {}).textContent || '').trim(), sk = $('#ck-sekme .sk[aria-selected="true"] .ab-et'), skAd = sk ? sk.textContent.trim() : '';
      const eski = a.textContent.trim(), ciplak = a.dataset.dkPn === '1' || eski === skAd || (!eski.includes('·') && eski.length <= 18); // bağın kendi uzun adı korunur
      const t = (bas && skAd && !bas.includes(skAd) ? `${bas} · ${skAd}` : bas || skAd).slice(0, 80); if (!t || !ciplak || eski === t) return;
      a.textContent = t; a.dataset.dkPn = '1'; w.setAttribute('aria-label', t); f.title = t;
    } catch (e) { /* başka köken / pencere yok */ }
  }
  if (PNK) { const pb = () => requestAnimationFrame(pnBaslikYaz); new MutationObserver(pb).observe($('#ck-baslik') || document.body, { childList: true, subtree: true, characterData: true }); pb(); }
  function trTara(kok) { const T = window.AbTerim; if (T && typeof T.tara === 'function') { try { T.tara(kok); } catch (e) { /* yok */ } } }
  trKur(); document.addEventListener('abterim-hazir', trKur);
  const ckPnD = $('#ck-pn'); if (ckPnD) ckPnD.addEventListener('click', () => pnGorunum(false)); // ETK6 AYRI PENCERE: başlık satırındaki mini simge
  window.__etk6 = { sade: SADE, menuAc: etk6MenuAc, ogeler: () => etk6Ogeler().L, sekme: { tasi: skTasi, gizle: skGizle, sifirla: skSifirla, duzenle: sekmeDuzenle, sira: skTam } };
  document.addEventListener('abyuzen-hazir', () => { skKur(); if (ckDurum) { sekmeSirala(); sekmeDuzenle(); } });
  const BOY_AD = ['küçük (%35)', 'orta (%55)', 'büyük (%85)', 'tam ekran'];
  function boyUygula() {
    const kok = document.documentElement;
    if (ckDurum && ckMod() === 'alt') sbPanel(); // değişimden önce: okunan yer ölçülsün
    kok.style.setProperty('--ck-oran', String(BOY[ckBoy]));
    kok.dataset.ckboy = String(ckBoy);
    if (ckMod() === 'alt') { tutamak.setAttribute('aria-valuenow', String(ckBoy)); tutamak.setAttribute('aria-valuetext', `Panel ${BOY_AD[ckBoy]}`); }
    if (ckDurum) basUygula();
  }
  function boyAyarla(i, kalici) {
    ckBoy = Math.max(0, Math.min(3, i));
    if (kalici) { ckBoyOnce = null; sakla('dk:ckboy', String(ckBoy)); }
    boyUygula();
  }
  function genUygula() {
    const kok = document.documentElement, m = ckMod();
    kok.dataset.ckmod = m;
    if (ckGizliMi()) { if (m !== ckSonMod) ckGetir(false, true); else ckKB.yerle(); } // ETK5-B: kip değişince kenardan anında geri
    ckSonMod = m;
    if (m === 'yuzen') yzYaz();
    if (ckGen) kok.style.setProperty('--ck-gen', `${genSinir(ckGen)}px`); else kok.style.removeProperty('--ck-gen');
    kok.style.setProperty('--ck-yan', `${(ckYan * 100).toFixed(1)}vw`);
    const alt = m === 'alt', yz = m === 'yuzen';
    tutamak.setAttribute('aria-orientation', alt || yz ? 'horizontal' : 'vertical');
    tutamak.setAttribute('aria-haspopup', 'menu'); if (!tutamak.hasAttribute('aria-expanded')) tutamak.setAttribute('aria-expanded', 'false');
    tutamak.setAttribute('aria-label', yz ? 'Pencere seçenekleri: dokun ya da Enter · sürükle ya da ok tuşları: taşı (Shift + ok: boyut) · kenara at: gizle · çift dokun: yerine yerleştir' : alt ? 'Panel seçenekleri: dokun ya da Enter · yukarı-aşağı sürükle ya da ↑ ↓: boy · aşağı atınca kapanır · sağa / sola sürükle: gizle · basılı tut: yüzen pencere' : 'Çekmece genişliği: sürükle ya da ← → (çift tık: varsayılan) · dokun ya da Enter: seçenekler · basılı tut: yüzen pencere');
    tutamak.title = yz ? 'Dokun: seçenekler · sürükle: taşı · kenara at: gizle · çift dokun: yerine yerleştir' : alt ? 'Dokun: seçenekler · yukarı-aşağı sürükle: boy · sağa / sola sürükle: gizle · basılı tut: yüzen pencere' : 'Sürükle: genişlik · dokun: seçenekler · çift tık: varsayılan · basılı tut: yüzen pencere';
    if (alt) { tutamak.setAttribute('aria-valuemin', '0'); tutamak.setAttribute('aria-valuemax', '3'); } else ['aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext'].forEach((a) => tutamak.removeAttribute(a));
    boyUygula();
  }
  genUygula();
  addEventListener('resize', genUygula, { passive: true });
  // yanda (genis / yan): sol kenardan sürükle → genişlik
  let yanSur = null; // ETK5-B: yanda kıpırdamadan dokunuş → seçenek menüsü (dokunulan yerde); sürükleme → genişlik
  tutamak.addEventListener('pointerdown', (e) => { if (ckMod() === 'alt' || ckMod() === 'yuzen') return; e.preventDefault(); tutamak.setPointerCapture(e.pointerId); yanSur = { x0: e.clientX, y0: e.clientY, oyn: false }; });
  tutamak.addEventListener('pointermove', (e) => {
    if (!tutamak.hasPointerCapture(e.pointerId) || ckMod() === 'alt' || ckMod() === 'yuzen') return;
    if (yanSur && !yanSur.oyn) { if (Math.hypot(e.clientX - yanSur.x0, e.clientY - yanSur.y0) < 4) return; yanSur.oyn = true; document.body.classList.add('ck-surukle'); }
    const W = document.documentElement.clientWidth, g = ckYon === 'sol' ? e.clientX : W - e.clientX;
    if (ckMod() === 'yan') ckYan = yanSinir(g / W); else ckGen = g;
    genUygula();
  });
  const surBit = (e) => {
    if (tutamak.hasPointerCapture(e.pointerId)) tutamak.releasePointerCapture(e.pointerId);
    document.body.classList.remove('ck-surukle');
    const s = yanSur; yanSur = null;
    if (s && !s.oyn) return; // dokunuş: menü tutamağın click'inde açılır
    if (s) { tikYut = true; setTimeout(() => { tikYut = false; }, 320); } // genişlik sürüklemesinden sonraki tık menü açmasın
    if (ckMod() === 'yan') sakla('dk:ckyan', ckYan.toFixed(3)); else if (ckGen) { ckGen = genSinir(ckGen); sakla('dk:ckgen', String(ckGen)); }
  };
  tutamak.addEventListener('pointerup', surBit); tutamak.addEventListener('pointercancel', surBit);
  tutamak.addEventListener('dblclick', () => { if (ckMod() === 'yuzen') return; const A = AO(); if (A) A.menuKapat(false); if (ckMod() === 'yan') { ckYan = 0.5; sakla('dk:ckyan', ''); } else { ckGen = 0; sakla('dk:ckgen', ''); } genUygula(); });
  const kapatAlt = () => { if (ckDurum) location.hash = `#${ckDurum.onEk}`; };
  tutamak.addEventListener('keydown', (e) => {
    const m = ckMod(), k = e.key;
    if ((k === 'Enter' || k === ' ') && !e.repeat && ckMenuAc(true)) { e.preventDefault(); return; } // ETK5-B: Enter / boşluk → seçenek menüsü
    if (m === 'yuzen') { // ok: taşı · Shift + ok: boyut · (kabuk yoksa) Enter / boşluk: yerine yerleştir
      const ad = 16, dx = k === 'ArrowLeft' ? -ad : k === 'ArrowRight' ? ad : 0, dy = k === 'ArrowUp' ? -ad : k === 'ArrowDown' ? ad : 0;
      if (dx || dy) { e.preventDefault(); const r = yzKonum || yzVarsayilan(); yzKonum = e.shiftKey ? { ...r, w: r.w + dx, h: r.h + dy } : { ...r, x: r.x + dx, y: r.y + dy }; yzKonum = yzSinirla(yzKonum); yzYaz(); yzSakla(); }
      else if (k === 'Enter' || k === ' ') { e.preventDefault(); yuzenAyarla(false); }
      return;
    }
    if (m === 'alt') {
      if (k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); if (k === 'ArrowDown' && ckBoy === 0) kapatAlt(); else boyAyarla(ckBoy + (k === 'ArrowUp' ? 1 : -1), true); }
      else if (k === 'Home' || k === 'End') { e.preventDefault(); boyAyarla(k === 'End' ? 3 : 0, true); }
      else if (k === 'Enter' || k === ' ') { e.preventDefault(); boyAyarla(ckBoy < 3 ? ckBoy + 1 : 1, true); }
      return;
    }
    if (k !== 'ArrowLeft' && k !== 'ArrowRight') return;
    e.preventDefault();
    const buyu = (k === 'ArrowLeft') !== (ckYon === 'sol'); // solda böl: → genişletir
    if (m === 'yan') { ckYan = yanSinir(ckYan + (buyu ? 0.05 : -0.05)); sakla('dk:ckyan', ckYan.toFixed(3)); }
    else { ckGen = genSinir((ckGen || ck.getBoundingClientRect().width) + (buyu ? 40 : -40)); sakla('dk:ckgen', String(ckGen)); }
    genUygula();
  });
  // alt kip: tutamaktan ya da başlık şeridinden (düğme / kutu dışı) yukarı-aşağı sürükle → boy; bırakınca en yakın durağa oturur,
  // hızlı atış bir sonraki durağa gider, en küçüğün altına atınca panel kapanır; tutamağa dokunmak bir boy büyütür (tamdan sonra ortaya döner)
  let sur = null;
  ck.addEventListener('pointerdown', (e) => {
    if (ckMod() !== 'alt' || !ckDurum || (e.pointerType === 'mouse' && e.button)) return;
    const t = e.target, tut = !!t.closest('.ck-tutamak');
    if (!tut && (!t.closest('.ck-ust, #ck-baslik') || t.closest('button, a, input, select, textarea, label, .ck-sonuc'))) return;
    sur = { id: e.pointerId, y0: e.clientY, x0: e.clientX, h0: ck.getBoundingClientRect().height, iz: [[e.timeStamp, e.clientY]], izx: [[e.clientX, e.clientY, e.timeStamp]], basladi: false, eksen: null, tut };
    e.preventDefault(); // yazı seçimi / yerel sürükle-bırak başlamasın (pointercancel)
    if (tut) { try { ck.setPointerCapture(e.pointerId); } catch (x) { /* yakalanamadı */ } }
  });
  ck.addEventListener('pointermove', (e) => {
    if (!sur || e.pointerId !== sur.id) return;
    const dy = e.clientY - sur.y0, dx = e.clientX - sur.x0, A = AO();
    sur.izx.push([e.clientX, e.clientY, e.timeStamp]); if (sur.izx.length > 8) sur.izx.shift();
    if (!sur.basladi) {
      const yatay = !!A && sur.tut && Math.abs(dx) >= 7 && Math.abs(dx) >= Math.abs(dy) * 0.8; // ETK5-B: tutamağı sağa / sola sürükle → kenara gizle
      if (!yatay && Math.abs(dy) < 7) return;
      sur.basladi = true; sur.eksen = yatay ? 'x' : 'y'; document.body.classList.add('ck-surukle');
      try { ck.setPointerCapture(e.pointerId); } catch (x) { /* yakalanamadı */ }
      if (yatay) ck.style.transition = 'none';
    }
    if (sur.eksen === 'x') { ck.style.transform = `translate3d(${Math.round(dx)}px,0,0)`; ck.style.opacity = String(1 - Math.min(0.3, Math.abs(dx) / innerWidth)); A.ipucu(A.gizlemeYonu({ eksen: 'x' }, e.clientX, dx, A.hiz(sur.izx))); return; }
    sbPanel(400);
    document.documentElement.style.setProperty('--ck-oran', String(Math.max(0.12, Math.min(1, (sur.h0 - dy) / innerHeight))));
    sur.iz.push([e.timeStamp, e.clientY]); if (sur.iz.length > 6) sur.iz.shift();
  });
  const surAltBit = (e) => {
    if (!sur || e.pointerId !== sur.id) return;
    const s = sur; sur = null;
    if (!s.basladi) { if (s.tut && e.type === 'pointerup' && !AO()) boyAyarla(ckBoy < 3 ? ckBoy + 1 : 1, true); return; } // ETK5-B: dokun → menü (tutamağın click'inde; boy durakları menüde) · kabuk yoksa eski davranış
    document.body.classList.remove('ck-surukle');
    tikYut = true; setTimeout(() => { tikYut = false; }, 320);
    if (s.eksen === 'x') { // ETK5-B: eşik / fırlatma → o kenara gizlen; yoksa yaylı geri
      const A = AO(), yon = e.type === 'pointercancel' ? null : A.gizlemeYonu({ eksen: 'x' }, e.clientX, e.clientX - s.x0, A.hiz(s.izx));
      A.ipucu(null);
      if (yon) { ckGizle(yon); return; }
      ck.style.transition = A.azHareket() ? 'none' : 'transform .34s cubic-bezier(.22,1.16,.36,1),opacity .2s ease'; ck.style.transform = ''; ck.style.opacity = '';
      setTimeout(() => { if (!ckGizliMi() && !sur) ck.style.transition = ''; }, 420);
      return;
    }
    // atış hızı: son ~100 ms'lik hareket (px/ms; + = aşağı); pencerede tek örnek varsa bir öncekiyle
    const [t1, y1] = s.iz[s.iz.length - 1];
    let j = s.iz.findIndex(([t]) => t >= t1 - 100); if (j >= s.iz.length - 1) j = Math.max(0, s.iz.length - 2);
    const [t0, y0] = s.iz[j], v = t1 > t0 ? (y1 - y0) / (t1 - t0) : 0;
    const oran = ck.getBoundingClientRect().height / innerHeight;
    if (oran < 0.2 || (v > 0.8 && oran < BOY[0] + 0.04)) { boyUygula(); kapatAlt(); return; }
    let i = BOY.reduce((b, x, j) => (Math.abs(x - oran) < Math.abs(BOY[b] - oran) ? j : b), 0);
    if (v > 0.55) { i = -1; BOY.forEach((x, j) => { if (x < oran - 0.02) i = j; }); if (i < 0) { boyUygula(); kapatAlt(); return; } }
    else if (v < -0.55) { i = BOY.findIndex((x) => x > oran + 0.02); if (i < 0) i = 3; }
    boyAyarla(i, true);
  };
  ck.addEventListener('pointerup', surAltBit); ck.addEventListener('pointercancel', surAltBit);
  ck.addEventListener('click', (e) => { if (tikYut) { e.preventDefault(); e.stopPropagation(); } }, true);
  // telefonda panel ilk açılınca dokunulan öğe (adımdaki kavram düğmesi) panelin altında kalmasın: ana akış hafifçe yukarı kayar
  let sonDokunus = null;
  document.addEventListener('pointerdown', (e) => { if (ana.contains(e.target)) sonDokunus = { el: e.target.closest('button, a, summary, [data-git]') || e.target, t: Date.now() }; }, true);
  function altGorunurTut() {
    const s = sonDokunus; sonDokunus = null;
    if (!s || Date.now() - s.t > 1500 || !sbGorunur(s.el) || ckMod() !== 'alt') return;
    const r = s.el.getBoundingClientRect(), u = sbUst(window), sinir = innerHeight * (1 - BOY[ckBoy]) - 16;
    if (!r.height || r.top < u - 1 || r.top > innerHeight || r.bottom <= sinir) return; // ekranda değildi ya da zaten panelin üstünde
    sabitTut(s.el, { kab: window, hedefY: Math.max(u + 8, sinir - r.height - 8), yumusak: 260 });
  }

  /* --- süzgeç: yazdıkça süzer (Türkçe harf ve boşluk duyarsız; TR, EN, sembol); ↑ ↓ Enter; Esc temizler --- */
  const araInp = $('#ck-ara'), araSonuc = $('#ck-sonuc');
  /* ESZ4 D5 (3 Ara): site paleti (../ortak/ara-balon.js window.__abSayfa) çekmece arama kutusunun altında (#ck-sy): sayfa / araç / içerik
     satırları; ders çipleri F10 seçimiyle eş (sec + dersDegisti → arDersSec; kitaplıkta seçim değişince SYK.ders(d, sessiz)). Kutuya ilk
     odakta tembel kurulur; yazdıkça SYK.yaz(q) (Ara görünümünde boş: orada ders çipleri ve «Sitede» kümesi var). Yakalayan keydown:
     SYK.tus(e) işlerse olay durur; paletin son satırından ↓ kitaplık sonuçlarının ilk satırına iner (yazınca palete döner). Gömülü
     kipte (iframe) palet yok. */
  let SYK = null, syAlt = false;
  function sykKur() {
    if (SYK) return SYK;
    const kap = $('#ck-sy'), A = window.__abSayfa;
    if (!kap || !A || typeof A.kur !== 'function' || GOMULU) return null;
    try {
      SYK = A.kur(kap, araInp, {
        ders: () => (ckDurum && ckDurum.K && ckDurum.K.id) || '',
        sec: (ckDurum && dersAl(ckDurum.K)) || 'tum',
        kapat: () => araKapat(),
        dersDegisti: (g) => arDersSec(g, true),
      });
    } catch (e) { SYK = null; }
    return SYK;
  }
  const syGor = () => { const k = $('#ck-sy'); return !!(SYK && k && !k.hidden && k.childElementCount); };
  const sySecili = () => { try { return SYK.liste().some((r) => r.secili); } catch (e) { return false; } };
  const syYaz = () => {
    if (!SYK) return; syAlt = false;
    try { SYK.yaz(arGorunum() ? '' : araInp.value); } catch (e) { /* palet */ }
    setTimeout(() => { if (!syAlt && syGor() && sySecili() && !araSonuc.hidden) { araSec = -1; araYaz(); } }, 0); // tek vurgulu satır
  };
  let araDizin = null, araKitap = null, araSec = 0, araListe = [];
  function araDizinKur(K) {
    if (araKitap === K && araDizin) return araDizin;
    araKitap = K; araDizin = [];
    const ekle = (o) => araDizin.push({ ...o, n: norm(o.n) });
    ekle({ t: 'Atlas', ad: `${K.kod} · kavram atlası`, ck: '_atlas', n: `atlas kavram atlası ${K.kod} ${K.ad}` });
    if (puVar(K)) ekle({ t: 'Pusula', ad: `${K.kod} · ${K.pusula.ad}`, alt: K.pusula.alt, ck: '_pusula', n: `vize pusulası pusula el hesabı akış ${K.pusula.akis.map((x) => `${x.ad} ${x.alt} ${x.en}`).join(' ')}` }); // VIZE-316
    ekle({ t: 'Sözlük', ad: `Sözlük · ${(K.sozluk || []).length} terim`, ck: '_sozluk', n: 'sözlük glossary terimler tr en' });
    if ((K.kavramlar || []).length > 1) ekle({ t: 'Atlas', ad: 'Kavram ağı', ck: '_ag', n: 'kavram ağı ag graf bağlar network' });
    if (snVar(K)) ekle({ t: 'Sınav', ad: 'Sınav pusulası', alt: 'strateji · olasılık · son gün', ck: '_sinav', n: 'sınav pusulası vize quiz strateji olasılık son gün' });
    if (terimVar(K)) ekle({ t: 'Terimler', ad: `Terim kartları · ${K.terim.n || (K.terim.terim || []).length}`, ck: '_terim', n: 'terimler terim kartları terms glossary cards' });
    K.bolumler.filter((b) => bolumDolu(K, b)).forEach((b) => ekle({ t: 'Bölüm', ad: bolumAd(K, b), ck: `_bol/${b.id}`, n: `${bolumAd(K, b)} ${b.ad}` }));
    (K.kavramlar || []).forEach((k) => ekle({ t: 'Kavram', ad: `${k.sembol} · ${k.ad}`, alt: k.en, ck: `${k.id}/tanim`, n: `${k.ad} ${k.en || ''} ${k.sembol} ${k.id}` }));
    (K.sozluk || []).forEach((s) => ekle({ t: 'Terim', ad: s.en, alt: s.tr, ck: `_sozluk/${s.en}`, n: `${s.en} ${s.tr}` }));
    (K.kavramlar || []).forEach((k) => (dilK(K, k.id)?.terim || []).forEach((t) => ekle({ t: 'TR↔EN', ad: t.en, alt: `${t.tr} · ${k.ad}`, ck: `${k.id}/dil`, n: `${t.en} ${t.tr}` })));
    // DK323: türler (ad, formül, yazımlar), tepkimeler (denklem, ad, tip), çevrimler, hesap araçları
    if (turlar(K).length) ekle({ t: 'Kimya', ad: `Türler · ${turlar(K).length}`, ck: '_tur', n: 'türler tür species kimya' });
    turlar(K).forEach((t) => ekle({ t: 'Tür', ad: `${t.f} · ${iki(t.ad).tr}`, alt: iki(t.ad).en, ck: `_tur/${t.id}`, n: `${iki(t.ad).tr} ${iki(t.ad).en} ${t.f} ${(t.ara || []).join(' ')} ${t.id} ${iki(t.sinif).tr} ${iki(t.sinif).en}` }));
    if (tepkimeler(K).length) ekle({ t: 'Kimya', ad: `Tepkimeler · ${tepkimeler(K).length}`, ck: '_tepkime', n: 'tepkimeler reactions kimya' });
    tepkimeler(K).forEach((r) => ekle({ t: 'Tepkime', ad: `${r.id} · ${r.denk}`, alt: iki(r.ad).tr, ck: `_tepkime/${r.id}`, n: `${iki(r.ad).tr} ${iki(r.ad).en} ${r.id} ${r.denk} ${tipAd(r.tip)} ${r.tip || ''}` }));
    donguler(K).forEach((d) => ekle({ t: 'Çevrim', ad: iki(d.ad).tr, alt: iki(d.ad).en, ck: `_dongu/${d.id}`, n: `${iki(d.ad).tr} ${iki(d.ad).en} ${d.id} çevrim döngü cycle` }));
    if (HS(K).length) ekle({ t: 'Hesap', ad: `Hesap laboratuvarı · ${HS(K).length} araç`, ck: '_hesap', n: 'hesap laboratuvarı hesapla calculator' });
    HS(K).forEach((h) => ekle({ t: 'Hesap', ad: iki(h.ad).tr, alt: h.formul, ck: `_hesap/${h.id}`, n: `${iki(h.ad).tr} ${iki(h.ad).en} ${h.formul || ''} ${h.id}` }));
    czKars(K).forEach((x) => ekle({ t: 'Karşılaştır', ad: x.baslik, alt: (x.sutun || []).map((s) => (typeof s === 'string' ? s : s.tr || s.en || '')).join(' · '), ck: `_kars/=${x.id}`, n: `${x.baslik} ${(x.sutun || []).map((s) => (typeof s === 'string' ? s : `${s.tr || ''} ${s.en || ''}`)).join(' ')} karşılaştır fark` }));
    soruSirasi(K).forEach((q) => ekle({ t: 'Soru', ad: `${q.id} · ${q.baslik}`, alt: `PDF s. ${q.pdf_soru ?? '—'}`, soru: q.id, n: `${q.id} ${q.baslik}` }));
    return araDizin;
  }
  function araKapat() { if (SYK) { try { SYK.yaz(''); } catch (e) { /* palet */ } } if (!araSonuc) return; araSonuc.hidden = true; araInp.setAttribute('aria-expanded', 'false'); araInp.removeAttribute('aria-activedescendant'); araListe = []; }
  function araYaz() {
    $$('.ck-s', araSonuc).forEach((x, i) => { x.setAttribute('aria-selected', String(i === araSec)); if (i === araSec) { araInp.setAttribute('aria-activedescendant', x.id); x.scrollIntoView({ block: 'nearest' }); } });
  }
  function araSuz() {
    if (arGorunum()) {
      clearTimeout(arZaman); arTusSay();
      const g = araInp.value.trim().length === 1 ? Math.max(350, arGecikme()) : arGecikme();
      arZaman = setTimeout(() => { if (!arGorunum()) return; const v = araInp.value; ckDurum.kPart = `_ara/${v}`; try { history.replaceState(null, '', `#${ckDurum.onEk}/k/_ara/${encodeURIComponent(v)}`); } catch (e) { /* dosya kipi */ } arOlc(() => araTamYaz(ckDurum.K, v)); }, g);
      return;
    }
    const q0 = araInp.value.trim(), q = norm(q0);
    if (!q || !ckDurum) { araKapat(); return; }
    // ETK2 DKM: gezinme girdileri (atlas, sözlük, ağ, sınav, bölüm, kimya, hesap laboratuvarı, terimler) ad önekiyle + arama motorunun en iyi sonuçları;
    // açık görünümün türü öne çıkar (Tepkimeler açıkken «ozon» önce tepkimeleri getirir)
    const K = ckDurum.K, one = { _tur: '_tur/', _tepkime: '_tepkime/', _dongu: '_dongu/', _hesap: '_hesap/' }[String(ckDurum.kPart || '').split('/')[0]];
    const NAV = new Set(['Atlas', 'Sözlük', 'Sınav', 'Bölüm', 'Kimya', 'Terimler']);
    const nav = araDizinKur(K).filter((o) => (NAV.has(o.t) || o.ck === '_hesap') && (o.n.startsWith(q) || o.n.includes(q))).slice(0, 3);
    const A = araBul2(K, q0);
    // TAM5 B2 + F2: açılır listede de aynı kavram TEK satır (arTekil) ve tam ad eşleşen kavram önce → Enter doğru hedefe
    const hed = new Set(A.L.map((x) => x.o.ck || x.o.ana).filter(Boolean));
    const R = arTekil(arSirala(A.L.map((x) => ({ ...x, K })), q0, K), K).slice(0, 40), satir = (x) => ({ t: x.o.tl || GRUP_AD[x.o.g] || '', ad: x.o.ad, alt: x.esn ? `“${kisalt(x.esn, 70)}” ifadesiyle eşleşti` : x.o.alt, ck: x.o.ck, ana: x.o.ana, E: A.E });
    const onde = one ? R.filter((x) => String(x.o.ck || '').startsWith(one)) : [];
    const goruldu = new Set();
    // eski süzgeç (Türkçe harf ve boşluk duyarsız ad içinde) motorun bulamadığını tamamlar (motorun bulduğu hedefe ikinci satır açmaz)
    const eski = R.length >= 9 ? [] : araDizinKur(K).filter((o) => !NAV.has(o.t) && o.ck !== '_hesap' && o.n.includes(q) && !hed.has(o.ck || o.ana)).slice(0, 9 - R.length);
    const navBas = nav.filter((o) => o.n.startsWith(q)), navIc = nav.filter((o) => !o.n.startsWith(q));
    araListe = [...onde.map(satir), ...navBas, ...R.filter((x) => !onde.includes(x)).map(satir), ...navIc, ...eski]
      .filter((o) => { const a = `${o.ck || o.ana || o.soru}|${o.ad}`; if (goruldu.has(a)) return false; goruldu.add(a); return true; }).slice(0, 12);
    araListe.push({ t: 'Ara', ad: `Tüm sonuçlar: «${q0}» (gruplu, önizlemeli)`, ck: `_ara/${q0}` });
    araSec = 0;
    araSonuc.innerHTML = araListe.map((o, i) => `<div class="ck-s" role="option" id="ck-s-${i}" data-i="${i}" aria-selected="false"><span class="t">${kac(o.t)}</span><span class="a">${o.E ? kesit(o.ad, o.E, 200) : kac(o.ad)}</span>${o.alt ? `<span class="b">${o.E ? kesit(o.alt, o.E, 80) : kac(o.alt)}</span>` : ''}</div>`).join('') + (araListe.length > 1 ? '' : '<p class="yok ck-s-yok">Eşleşen yok. «Tüm sonuçlar» yakın adları ve yazım önerisini gösterir.</p>');
    araSonuc.hidden = false; araInp.setAttribute('aria-expanded', 'true'); araYaz();
  }
  function araGit(o) {
    if (!o || !ckDurum) return;
    if (String(o.ck || '').startsWith('_ara/')) { araKapat(); location.hash = `#${ckDurum.onEk}/k/${o.ck}`; return; }
    araInp.value = ''; araKapat();
    if (ckMod() === 'alt') araInp.blur(); // telefonda sonuç seçilince klavye kapansın
    if (o.ck) location.hash = `#${ckDurum.onEk}/k/${o.ck}`;
    else if (o.ana || o.soru) anaGit(`#${ckDurum.K.id}/${o.ana || o.soru}`, true);
  }
  araInp.addEventListener('input', araSuz);
  araInp.addEventListener('input', syYaz); // ESZ4 D5
  araInp.addEventListener('keydown', (e) => {
    if (!SYK || e.isComposing || arGorunum() || !syGor()) { syAlt = false; return; }
    if (syAlt && (e.key === 'ArrowDown' || e.key === 'Enter')) return; // kitaplık sonuçlarında
    if (syAlt && e.key === 'ArrowUp') { if (araSec > 0) return; e.preventDefault(); e.stopImmediatePropagation(); syAlt = false; araSec = -1; araYaz(); return; }
    let isl = false; try { isl = SYK.tus(e); } catch (x) { isl = false; }
    if (isl) { e.stopImmediatePropagation(); araSec = sySecili() ? -1 : 0; araYaz(); return; }
    if (e.key === 'ArrowDown') { syAlt = true; araSec = -1; } // paletin son satırı → kitaplık işleyicisi ilk sonuca indirir
  }, true);
  araInp.addEventListener('focus', () => {
    // telefonda (alttaki panel) klavye açılınca kutu ve sonuçlar görünür kalsın: panel geçici olarak tam boy
    if (ckMod() === 'alt' && ckDurum && ckBoy < 3) { if (ckBoyOnce === null) ckBoyOnce = ckBoy; ckBoy = 3; boyUygula(); }
    if (ckDurum && terimVar(ckDurum.K) && !(TV[ckDurum.K.id] && TV[ckDurum.K.id].tam)) terimTam(ckDurum.K).then(() => { if (document.activeElement === araInp && araInp.value) araSuz(); });
    sykKur(); syYaz(); // ESZ4 D5: palet ilk odakta
    if (ckDurum && arGorunum()) arIsit(ckDurum.K); // TAM5 düzeltme: kutu odakta → dizin boşta ısınır
    if (ckDurum && ESI[ckDurum.K.id] === undefined) esiYukle(ckDurum.K).then((Le) => { if (Le && Le.length && document.activeElement === araInp && araInp.value) araSuz(); }); // ESZ4 F2
    if (araInp.value) araSuz();
  });
  araInp.addEventListener('blur', () => setTimeout(() => {
    if (ckBoyOnce === null || document.activeElement === araInp || arGorunum()) return;
    ckBoy = ckBoyOnce; ckBoyOnce = null; boyUygula();
  }, 260));
  araInp.addEventListener('keydown', (e) => {
    if (arGorunum()) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') { const b = $('#ck-ic .ar-sat'); if (b) { e.preventDefault(); arSonYaz(araInp.value); b.focus(); if (e.key === 'Enter' && b.getAttribute('aria-expanded') !== 'true') b.click(); } }
      else if (e.key === 'Escape' && araInp.value) { e.preventDefault(); e.stopPropagation(); araInp.value = ''; araSuz(); }
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!araListe.length) return; e.preventDefault(); araSec = (araSec + (e.key === 'ArrowDown' ? 1 : -1) + araListe.length) % araListe.length; araYaz(); }
    else if (e.key === 'Enter') { e.preventDefault(); araGit(araListe[araSec]); }
    else if (e.key === 'Escape') { if (araInp.value || !araSonuc.hidden) { e.preventDefault(); e.stopPropagation(); araInp.value = ''; araKapat(); } }
  });
  araSonuc.addEventListener('mousedown', (e) => e.preventDefault());
  araSonuc.addEventListener('click', (e) => { const x = e.target.closest('.ck-s'); if (x) araGit(araListe[+x.dataset.i]); });
  document.addEventListener('click', (e) => { if (!araSonuc.hidden && !e.target.closest('.ck-ust')) araKapat(); });

  $('#ck-geri').addEventListener('click', () => history.back());
  $('#ck-ileri').addEventListener('click', () => history.forward());
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-git]'); if (b) { e.preventDefault(); location.hash = b.dataset.git; } });
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented) return; // ortak katman (terim kartı, menü, içindekiler…) tuşu kendisi kullandıysa sayfa gezinmez
    const yaziyor = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
    if (e.key === 'Escape') {
      if (ipAcik()) { const h = ipHedef; ipKapat(); h?.focus?.(); return; }
      if (ckDurum) { location.hash = `#${ckDurum.onEk}`; return; }
    }
    if (yaziyor) return;
    if (ckDurum && (e.key === '[' || e.key === ']') && !e.metaKey) { const kp = kavramKomsu(e.key === ']' ? 1 : -1); if (kp) { e.preventDefault(); location.hash = `#${ckDurum.onEk}/k/${kp}`; } return; }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (ckDurum && (!ckAnaGorunur() || ck.contains(document.activeElement))) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const a = takipBag(e.key === 'ArrowLeft' ? -1 : 1); if (a) anaGit(a.getAttribute('href')); }
  });

  /* ---------- tam ekran: sade okuma, tek ince üst şerit ---------- */
  const H = document.documentElement;
  const hud = document.createElement('div');
  hud.className = 'hud'; hud.id = 'hud'; hud.hidden = true;
  hud.innerHTML = '<div class="hud-ic"><button type="button" data-k="ic" aria-label="İçindekiler" title="İçindekiler (T)"><svg class="hs" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg><span class="he">İçindekiler</span></button><button type="button" data-k="once" aria-label="Önceki soru" title="Önceki soru"><svg class="hs" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button><span class="hud-ad" aria-live="polite"><span class="hud-ders"></span><span class="hud-kisa"></span></span><button type="button" data-k="sonra" aria-label="Sonraki soru" title="Sonraki soru"><svg class="hs" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button><button type="button" data-k="kalem" aria-pressed="false" aria-label="Kalem" title="Kalem (P)"><svg class="hs" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg><span class="he">Kalem</span></button><a data-k="pdf" target="_blank" rel="noopener" aria-label="PDF" title="PDF"><svg class="hs" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M8.5 13h7M8.5 16.5h4.5"/></svg><span class="he">PDF</span></a><button type="button" data-k="kapat" aria-label="Tam ekranı kapat" title="Kapat (Esc)"><svg class="hs" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg><span class="he">Kapat</span></button></div>';
  document.body.appendChild(hud);
  let tamMi = false, hudZaman = 0;
  const takipBag = (yon) => $(`.takip .${yon < 0 ? 'tk-once' : 'tk-sonra'}`); // ‹ önceki · sonraki › (telefonda da çubukta)
  function hudYaz() {
    if (!tamMi) return;
    const t = $('#soru-h') || $('main h1'), no = $('.soru-ust .no');
    const nt = no ? no.textContent : '', ki = nt.lastIndexOf('·');
    $('.hud-ders', hud).textContent = ki > 0 ? nt.slice(0, ki).trim() + ' · ' : '';
    $('.hud-kisa', hud).textContent = (ki > 0 ? nt.slice(ki + 1).trim() : nt) + (t ? (nt ? ' · ' : '') + t.textContent : '');
    $('[data-k=once]', hud).disabled = !takipBag(-1); $('[data-k=sonra]', hud).disabled = !takipBag(1);
    const pdf = $('.takip .tk-pdf'); const hp = $('[data-k=pdf]', hud); if (pdf) { hp.href = pdf.href; hp.hidden = false; } else hp.hidden = true;
  }
  // 3 sn sonra sade hap (simgeler + kısa başlık); imleç üste gelince, dokununca ya da klavyeyle açılır
  function hudSadele() {
    const ustte = matchMedia('(hover:hover)').matches && hud.matches(':hover');
    if (tamMi && !ustte && !hud.querySelector(':focus-visible') && !ckDurum) hud.classList.add('sakin');
    else if (tamMi) hudZaman = setTimeout(hudSadele, 1500);
  }
  function hudGoster() {
    if (!tamMi) return;
    hud.classList.remove('sakin'); clearTimeout(hudZaman);
    hudZaman = setTimeout(hudSadele, 3000);
  }
  // kalem: tam ekranla birlikte; çizgiler soru (rota) başına ayrı
  const kalem = () => window.__kalem;
  window.__kalemKolon = () => ana;
  window.__kalemAnahtar = () => location.hash.split('/k/')[0];
  document.addEventListener('kalem', (e) => { const b = $('[data-k=kalem]', hud); if (b) b.setAttribute('aria-pressed', String(!!(e.detail && e.detail.acik))); });
  window.__hudGoster = hudGoster;
  function tamAc() {
    if (tamMi) return;
    tamMi = true; H.classList.add('tam'); hud.hidden = false; tkDahKapat();
    if (H.requestFullscreen && !document.fullscreenElement) H.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    requestAnimationFrame(() => { hudYaz(); hudGoster(); if (kalem()) kalem().goster(true); });
  }
  function tamKapat() {
    if (!tamMi) return;
    tamMi = false; H.classList.remove('tam'); hud.hidden = true; hud.classList.remove('sakin'); clearTimeout(hudZaman);
    if (kalem()) kalem().goster(false);
    ustSigdir();
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && tamMi) tamKapat(); });
  // ESZ KABUK: içindekiler = ortak sağ kenar ağacı (yoksa kitap akışı); açıksa kapatır (aç / kapat). acikti: basış anındaki durum (dışarı basış paneli o an kapatır)
  const icCevir = (acikti) => {
    const S = window.__abSade, acik = acikti ?? icAcikMi();
    if (acik && sadeBagli && S && typeof S.kapat === 'function') { try { S.kapat(); } catch (e) { /* ortak katman hazır değil */ } return; }
    icAc();
  };
  hud.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    const k = b.dataset.k;
    if (k === 'ic') { const o = hudIcOnce; hudIcOnce = null; icCevir(o ?? undefined); }
    else if (k === 'once' || k === 'sonra') { const a = takipBag(k === 'once' ? -1 : 1); if (a) anaGit(a.getAttribute('href')); }
    else if (k === 'kapat') tamKapat();
    else if (k === 'kalem' && kalem()) kalem().cevir();
    hudGoster();
  });
  hud.addEventListener('pointerenter', hudGoster);
  hud.addEventListener('pointerdown', hudGoster);
  hud.addEventListener('focusin', hudGoster);
  document.addEventListener('click', (e) => {
    if (e.target.closest('.tam-ac')) { tamAc(); return; }
  });
  // imleç üst kenara yaklaşınca açılır; dokunmatikte içeriğe kısa dokunuş açar (parmakla çekme ve çizim açmaz)
  addEventListener('mousemove', (e) => { if (tamMi && e.clientY < 72) hudGoster(); }, { passive: true });
  let dokun = null;
  addEventListener('pointerdown', (e) => { dokun = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY, t: Date.now() }; }, { passive: true });
  addEventListener('pointerup', (e) => {
    const b = dokun; dokun = null;
    if (!tamMi || !b || Date.now() - b.t > 350 || Math.abs(e.clientX - b.x) + Math.abs(e.clientY - b.y) > 12) return;
    if (e.target.closest && e.target.closest('a,button,summary,input,textarea,select,.kalem-katman,.kalem-panel,.en-ip')) return;
    hudGoster();
  }, { passive: true });
  new MutationObserver(() => { hudYaz(); }).observe(ana, { childList: true });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    const k = e.key;
    if ((k === 'f' || k === 'F') && !ckDurum) { e.preventDefault(); if (tamMi) tamKapat(); else tamAc(); return; }
    if (!tamMi || ckDurum) return;
    if (k === 'Escape' || k === 't' || k === 'T' || k === 'Tab') hudGoster();
    if (k === 'Escape') { e.preventDefault(); const o = escOnce && escOnce.e === e ? escOnce : null; if (o && (o.ic || o.menu)) return; tamKapat(); } // içindekiler / menü açıktıysa Esc yalnız onu kapattı
    else if (k === 't' || k === 'T') { e.preventDefault(); icCevir(); }
  });
  window.__okuma = { ac: tamAc, kapat: tamKapat, icindekiler: icAc, durum: () => ({ tam: tamMi, hud: !hud.hidden && !hud.classList.contains('sakin'), ic: sadeBagli, soru: location.hash }) };

  /* ---------- yönlendirme ---------- */
  let sonSayfa = '';
  async function yonlendir() { try { await yonlendirIc(); } finally { kabukSon(); try { bagDugYaz(); } catch (e) { /* ilk çizim */ } } }
  function kabukSon() { icYenile(); } // ESZ KABUK: her rota sonunda ortak içindekiler ağacı tazelenir
  async function yonlendirIc() {
    const h = decodeURIComponent(location.hash.slice(1));
    const [onEk, kPart] = h.split('/k/');
    if (!GOMULU && onEk !== sonSayfa) kyAyrildi(sonSayfa, onEk); setTimeout(() => { kyDondu(onEk); kyCip(); }, 380); // ETK7-B: kaldığın yere dön
    const parca = onEk.split('/');
    const kitapId = parca[0];
    document.body.classList.toggle('kitapta', !!kitapId);
    if (!kitapId && GOMULU && (window.DK_KATALOG || [])[0]) { location.replace(`#${window.DK_KATALOG[0].id}/k/_ara`); return; }
    if (!kitapId) { cekmeceKapat(); sonSayfa = ''; return kitaplik(); }
    let K;
    try { K = await yukle(kitapId); } catch (e) { ana.innerHTML = `<p>Bu kitap bulunamadı. <a href="#">Kitaplığa dön</a></p>`; return; }
    simdiK = K;
    sinavYukle(K);
    if (GOMULU) { if (!ckDurum || ckDurum.K !== K) bagKoy(K, null); sonSayfa = onEk; if (!kPart) { location.replace(`#${onEk}/k/_ara`); return; } ckGoster(K, kPart, onEk); gomuluBildir(); return; }
    const sayfa = onEk;
    const ayniSayfa = sayfa === sonSayfa;
    if (!ayniSayfa) { sabitBirak(); sbEkYaz(0); SB.son = null; }
    if (sayfa !== sonSayfa) {
      bagAnaKoy(K, parca, sonSayfa); // ESZ4 F6
      sonSayfa = sayfa;
      if (parca[1] === 'kavram' || parca[1] === 'atlas') atlasSayfa(K);
      else if (parca[1] === 'bol') bolumGoster(K, parca[2]);
      else if (parca[1] === 'akis') { akisGoster(K, parca[2] || ''); if (parca[2]) { sonSayfa = sayfa; return kPart ? ckGoster(K, kPart, onEk) : cekmeceKapat(); } }
      else {
        const sid = parca[1] || oku(`dk:son:${K.id}`);
        const am = /^a(\d+)$/.exec(parca[2] || ''), om = /^o(\d+)$/.exec(parca[2] || '');
        if (am) acikAdim[`${K.id}/${sid}`] = +am[1];
        if (om) oynAdim[`${K.id}/${(K.sorular[sid] || soruSirasi(K)[0]).id}`] = +om[1];
        cozZorla = am ? 'liste' : om ? 'oyn' : ''; // #…/S10/a3 → liste görünümünde 3. adım · #…/S10/o2 → oynatıcıda 2. adım
        soruGoster(K, K.sorular[sid] || soruSirasi(K)[0]);
        cozZorla = '';
        if (parca[2] === 'yol' || parca[2] === 'oz') { const y = $('#yol', ana); if (y) katKapa(y, false); }
        if (am || om || parca[2] === 'yol' || parca[2] === 'oz') {
          const hedef = $(am ? `#a${am[1]}` : om ? ($('#oyn .oyn-a.simdi', ana) || $('#oyn', ana) ? '#oyn' : '#adimlar') : parca[2] === 'oz' ? ($('#oz') ? '#oz' : '#yol') : '#yol');
          if (hedef) { hedef.classList.add('vurgu'); setTimeout(() => hedefeOtele(hedef, om && hedef.id === 'oyn' ? $('#coz-h', ana) : null), 60); sonSayfa = sayfa; return kPart ? ckGoster(K, kPart, onEk) : cekmeceKapat(); }
        }
      }
      window.scrollTo({ top: 0 });
    }
    if (ayniSayfa && (kPart || ckDurum)) { const pa = adimCapa(); if (pa) sabitTut(pa, { kab: window, sure: 900 }); else sbPanel(); } // ESZ3 E3: adım paneli kapanırken / değişirken plan bağı yerinde
    if (kPart) ckGoster(K, kPart, onEk);
    else cekmeceKapat();
  }
  /* ---------- ETK4 BALON (27 Kas): gömülü kip — ders-kitapligi/?gomulu=1#<kitap>/k/<görünüm> ----------
     Site geneli arama balonu (../ortak/ara-balon.js) bu sayfayı iframe'de açar: yalnız çekmece (arama, kavram, terim, sözlük,
     mercekler, pusula); üst çubuk, kitap akışı, tutamak yok. Ana sayfaya giden bağ (soru, bölüm, akış, başka alt site) üst
     pencerede açılır (postMessage {ab:'git'}), çekmece içi bağlar iframe'de kalır. Esc → üst pencere balonu kapatır.
     Kanca: window.__dkGomulu = { ara(q), git(kitap, kp), kitap(), ilk(), odak(), geri() }. */
  function gomuluBildir() {
    if (!GOMULU || window.parent === window || !ckDurum) return;
    try { window.parent.postMessage({ ab: 'durum', kitap: ckDurum.K.id, kp: ckDurum.kPart, baslik: (($('#ck-baslik') || {}).textContent || '').slice(0, 120) }, location.origin); } catch (e) { /* yok */ }
  }
  function gomuluDis(url, yeni) {
    const u = new URL(url, location.href); u.searchParams.delete('gomulu');
    if (window.parent !== window) { try { window.parent.postMessage({ ab: 'git', url: u.href, yeni: !!yeni }, location.origin); return; } catch (e) { /* yok */ } }
    location.href = u.href;
  }
  if (GOMULU) {
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button) return;
      const s = e.target.closest('[data-soru],[data-ana]'), g = e.target.closest('[data-git]'), a = e.target.closest('a[href]');
      let hedef = null;
      if (s && ckDurum) hedef = `#${ckDurum.K.id}/${s.dataset.soru || s.dataset.ana}`;
      else if (g && !String(g.dataset.git).includes('/k/')) hedef = g.dataset.git;
      else if (a && !s && !g) { const h = a.getAttribute('href') || ''; if (h.startsWith('#')) { if (!h.includes('/k/')) hedef = h; } else if (a.target !== '_blank') hedef = a.href; }
      if (!hedef) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (hedef.startsWith('#')) { const kp = ckDurum ? ckDurum.kPart : ''; hedef = `${location.pathname}${hedef}${kp && !/^_ara(\/|$)/.test(kp) ? '/k/' + kp : ''}`; }
      gomuluDis(hedef, e.ctrlKey || e.metaKey);
    }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); try { window.parent.postMessage({ ab: 'kapat' }, location.origin); } catch (x) { /* yok */ } }
      else if ((e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)) || ((e.ctrlKey || e.metaKey) && /^k$/i.test(e.key))) { e.preventDefault(); e.stopImmediatePropagation(); try { window.parent.postMessage({ ab: 'odak' }, location.origin); } catch (x) { /* yok */ } }
    }, true);
    window.__dkGomulu = {
      ara: (q) => { const K = simdiK || (window.DK_KATALOG || [])[0]; if (!K) return; const h = `#${K.id}/k/_ara${q ? '/' + q : ''}`; let su = location.hash; try { su = decodeURIComponent(su); } catch (e) { /* bozuk */ } if (su !== h) location.replace(location.href.split('#')[0] + h); }, // mutlak adres: göreli adres çağıran (üst) pencereye göre çözülür
      git: (kitap, kp) => { location.replace(location.href.split('#')[0] + `#${kitap}/k/${kp}`); },
      kitap: () => (simdiK ? simdiK.id : null),
      ilk: () => { const a = $('#ck-ic .ar-sat'); if (a) a.click(); return !!a; },
      odak: () => { const a = $('#ck-ic .ar-sat'); if (a) a.focus({ preventScroll: false }); return !!a; },
      geri: () => history.back(),
    };
    window.addEventListener('hashchange', () => setTimeout(gomuluBildir, 60));
  }
  /* ---------- ESZ5 D3 (4 Ara): ARAMA GÖRÜNÜMÜ kargaşasız ----------
     Kapsam: arama kutusunun HEMEN altında ince çip satırı (#ck-kapsam, yalnız Ara görünümünde): «Tümü» (varsayılan) · «Yalnız bu kitap»
     (başka ders seçiliyse onun çipi) · «⚙ Süz» (ders çipleri + tür süzgeci .ar-suz-pan içinde; açık / kapalı oturumda hatırlanır). Seçim F10
     sözleşmesiyle aynı (dk:ders, ?ders=, {ab:'dk-ders'}); yalnız varsayılan «tum». Gömülü kipte çubuk yok (üst pencerenin paleti var) →
     «⚙ Süz» sonuç özetinin yanında. Sorgu yazılıyken kırıntı / başlık / sekme satırı gizli (genel bloklar yalnız boş sorguda).
     Aynı kavram TEK satır: arAnahtar (kanonik anahtar ../ortak/ara-kart.js anahtarBul varsa + kitap·kavram + EN / TR ad) ile birleşir;
     temsilci satır türü kavram > terim > sözlük > formül > parça > sınav, sıra = en iyi puan; öbürleri satırın altında bağlam bağı. */
  // ESZ5 D4: terim dili (EN önce varsayılan; «⋯» › Terim dili) — işlev bildirimi: ilk çizimden önce de çağrılır
  function terimDil() { return oku('dk:terim-dil') === 'tr' ? 'tr' : 'en'; }
  const AR_GRUP_N = 5;
  let arTumZ = 0; // «Tümü»de öbür kitapların yüklenme zamanlayıcısı
  /* TAM5 B1 (aşama 6): telefonda (pointer:coarse) ya da veri tasarrufunda öbür kitaplar (her biri 2–10 MB) aramayla kendiliğinden inmez.
     Öbür kitapların sonuçları ortak dizinden gelir (../ortak/ara-kart.js sorgula; kitap verisi gerekmez); «+n öbür kitaplarda» düğmesine
     dokununca kitaplar yüklenir ve tam sonuç çizilir (o oturumda bir kez izin yeter). Masa üstünde davranış aynı (0,9 sn sonra yüklenir). */
  let arTumIzin = false, arTumHemen = false;
  const dkHafif = () => { try { return matchMedia('(pointer:coarse)').matches || !!(navigator.connection || {}).saveData; } catch (e) { return false; } };
  function arOburHTML(K, q, eksik) {
    const A = window.__abAraKart; let L = [];
    if (A && typeof A.sorgula === 'function') { try { L = A.sorgula(q, { limit: 60 }) || []; } catch (e) { L = []; } }
    const E = new Set(eksik), yer = (x) => { const y = (x.yerler || []).find((z) => E.has(z.ders) && /\/ders-kitapligi\/#/.test(z.url)); return y ? y : null; };
    const R = L.filter((x) => (x.ders || []).some((d) => E.has(d)) && !(x.ders || []).includes(K.id)).map((x) => ({ x, y: yer(x) })).filter((z) => z.y);
    const G = R.slice(0, AR_GRUP_N), kalan = R.length - G.length, en = terimDil() === 'en';
    const sat = G.map(({ x, y }) => { const a = en && x.en ? x.en : x.tr || x.en, b = en && x.en ? x.tr : x.en; return `<li><a class="ar-site-sat ar-obur-sat" href="${kac(y.url)}"><span class="ar-t">${kac(dersAd(y.ders))}</span><span class="a">${kac(a)}</span>${b && b !== a ? `<span class="b">${kac(b)}</span>` : ''}</a></li>`; }).join('');
    // TAM5 B1: kesin (birebir ad) eşleşme öbür kitaptaysa ve bu kitapta tam ad yoksa bölüm sonuçların ÜSTÜNE çıkar (araTamYaz)
    return { kesin: G.some(({ x }) => x.kesin), h: `<section class="ar-g ar-obur5" data-g="_obur5"><h3 class="ar-h">Öbür kitaplarda${R.length ? ` <span class="say">${R.length}</span>` : ''}</h3>${sat ? `<ul class="ar-l ar-site-l">${sat}</ul>` : ''}<button type="button" class="kucuk ar-obur-yuk" aria-label="Öbür ${eksik.length} kitabı yükle ve bütün sonuçları göster">${sim('raf')}<span>${kalan > 0 ? `+${kalan} öbür kitaplarda` : 'Öbür kitaplarda tam ara'}</span><span class="say">${eksik.length} kitap</span></button></section>` };
  }
  let arAcikG = { q: null, g: new Set() }; // «+n daha» ile açılan gruplar (aynı sorguda yeniden çizimde açık kalır)
  const AR_GRUP_SIM = { terim: 'terim', kavram: 'atlas', formul: 'formul', soru: 'sorular', adim: 'akis', konu: 'ic', parca: 'tanim', sozluk: 'sozluk', hesap: 'hesap', kimya: 'tur', kars: 'kars', sinav: 'hedef' };
  const AR_TEMSIL = { kavram: 0, terim: 1, sozluk: 2, formul: 3, parca: 4, sinav: 5 };
  let arSuzAcik = (() => { try { return sessionStorage.getItem('dk:suz') === '1'; } catch (e) { return false; } })();
  const AK = () => { const A = window.__abAraKart; return A && typeof A.anahtarBul === 'function' ? A : null; };
  const tkAd = (s) => katla(String(s || '').replace(/\s*\([^)]*\)\s*/g, ' ')).replace(/[^a-z0-9]+/g, ' ').trim();
  const AR_AN = new WeakMap(); // TAM5: satır anahtarları önbelleği (açılır listede her tuşta yeniden hesaplanmasın; ara-kart hazır olunca yenilenir)
  function arAnahtar(x) {
    const o = x.o, K = x.K, A = AK(), m = AR_AN.get(o); if (m && m.a === !!A) return m.L;
    const L = arAnahtar0(o, K, A); AR_AN.set(o, { a: !!A, L }); return L;
  }
  function arAnahtar0(o, K, A) {
    const L = [];
    const ad = (s) => { const t = tkAd(s); if (t.length >= 3) L.push(`n|${t}`); };
    const an = (q) => { if (!A) return false; try { const a = A.anahtarBul(q); if (a) { L.unshift(`c|${a}`); return true; } } catch (e) { /* ara-kart */ } return false; };
    if (o.kv && (o.g === 'kavram' || o.g === 'parca' || o.g === 'sinav')) {
      L.push(`kv|${K.id}|${o.kv}`);
      if (o.g === 'kavram') { const k = kavramBul(K, o.kv); if (k) { ad(k.en); ad(k.ad); } an({ kitap: K.id, kavram: o.kv }); }
    } else if (o.g === 'terim') { const t = terimBul(K, o.tid); if (t) { ad(t.en); ad(t.tr); an({ terim: t.en || t.tr }); } }
    else if (o.g === 'sozluk') { ad(o.en); ad(o.alt); an({ terim: o.en }); }
    else if (o.g === 'formul') {
      // TAM5 B2: sembol yazımı birleşir (γ_d = γd = γ_{d}); aynı adlı (en az iki sözcük) formül terimi, kavram / terim / hesap satırıyla tek satır
      const i = o.ad.indexOf(' · '), s0 = o.tsem != null ? o.tsem : i >= 0 ? o.ad.slice(0, i) : '', a0 = i >= 0 ? o.ad.slice(i + 3) : o.ad;
      if (!o.hs) L.push(`f|${arSem(s0)}|${tkAd(a0)}`);
      if (tkAd(a0).includes(' ')) ad(a0);
    } else if (o.g === 'hesap' || o.g === 'konu' || o.g === 'kars') ad(o.ad);
    else if (o.g === 'soru') ad(String(o.ad).replace(/^S?\d+[a-zçğıöşü]?\s·\s/i, ''));
    return L;
  }
  const arSem = (s) => katla(String(s || '')).replace(/[_{}\\\s]/g, ''); // TAM5 B2: sembol anahtarı (alt simge / küme ayracı / boşluk yok)
  // TAM5 B2 + F2: sıra = kısmi en sonda · tam ad (ya da ad parçası) eşleşmesi önce · tam eşleşmede kavram, sözlük / terim girdisinin önünde · puan
  function arSirala(L, q, K) {
    const qn = adNorm(q), ph = (x) => { const N = x.o.adlar || []; return N.includes(qn) || (x.o.adp || []).includes(qn) ? 2 : qn.length > 2 && N.some((a) => ` ${a} `.includes(` ${qn} `)) ? 1 : 0; };
    const P = new Map(L.map((x) => [x, ph(x)])), kv = (x) => (x.o.g === 'kavram' ? 1 : 0);
    return L.sort((a, b) => (!!a.kismi - !!b.kismi) || (P.get(b) - P.get(a)) || (P.get(a) === 2 ? kv(b) - kv(a) : 0) || (b.p - a.p) || ((a.K !== K) - (b.K !== K)));
  }
  const arBagAd = (o, bK, K) => `${GRUP_AD[o.g] || ''}${o.g === 'formul' && o.bg ? ` · ${o.bg}` : ''}${o.hs && o.g !== 'hesap' ? ' · hesap aracı' : ''}${o.g === 'konu' && o.alt ? ` · ${o.alt}` : ''}${o.g === 'soru' && o.soru ? ` · ${o.soru}` : ''}${bK && bK !== K ? ` · ${dersAd(bK.id)}` : ''}`;
  // TAM5 F2: kavramın formül terimi (sembol + birim + anlam, kavram bağlamında) aynı adlı sözlük girdisinin önünde temsilci olur
  const arTemsil = (o) => (o.g === 'formul' && o.kv && o.tsem != null ? 1.5 : AR_TEMSIL[o.g] ?? 9);
  function arTekil(R, K) {
    const out = [], H = new Map();
    for (const x of R) {
      const keys = arAnahtar(x); let y = null;
      for (const k of keys) { y = H.get(k); if (y) break; }
      if (!y) { const z = { ...x, tk: [x], an: keys[0] || '' }; out.push(z); keys.forEach((k) => H.set(k, z)); continue; }
      y.tk.push(x); keys.forEach((k) => { if (!H.has(k)) H.set(k, y); });
    }
    return out.map((z) => {
      const T = z.tk; delete z.tk;
      if (T.length < 2) return z;
      // temsilci: en «merkezî» tür (sıra yeri = grubun en iyi puanı); bağlamlar: her üyenin kendi bağlamları (E4 formül bağları dahil)
      const tm = [...T].sort((a, b) => arTemsil(a.o) - arTemsil(b.o))[0], bag = [];
      T.forEach((x) => (x.bag && x.bag.length ? x.bag.map((b) => ({ o: b.o, K: x.K })) : [{ o: x.o, K: x.K }]).forEach((b) => {
        if (!(b.o.ck || b.o.ana) || bag.some((c) => c.K === b.K && arHedef(c.o) === arHedef(b.o))) return; // TAM5 B2: soru / konu (ana akış) bağlamı da
        bag.push({ o: b.o, K: b.K, lab: arBagAd(b.o, b.K, K) });
      }));
      return { ...tm, p: z.p, kismi: z.kismi, esn: tm.esn || z.esn, an: z.an, bag: bag.length > 1 ? bag : tm.bag, tekil: T.length };
    });
  }
  // cevap kartı: kalıcı öğe (yeniden çizimde yerinde kalır); ara-kart.js yoksa gizli
  const arKartEl = document.createElement('div');
  arKartEl.className = 'ar-kart-yer'; arKartEl.hidden = true;
  let arKartQ = null, arAkHazir = false;
  function arKartDoldur(q) {
    const s0 = String(q || '').trim();
    if (!s0) { arKartEl.hidden = true; arKartEl.innerHTML = ''; arKartQ = null; return; }
    if (arKartQ === s0) return;
    const A = window.__abAraKart;
    if (!A || typeof A.kart !== 'function') { akYukle().then((B) => { if (B && arGorunum() && araInp.value.trim() === s0) arKartDoldur(s0); }); return; }
    arKartQ = s0;
    Promise.resolve(typeof A.hazir === 'function' ? A.hazir() : null).catch(() => null).then(() => {
      if (arKartQ !== s0 || !arGorunum()) return;
      const yeni = document.createElement('div'); let ok = false;
      try { ok = !!A.kart(yeni, s0, { kaynak: 'dk' }); } catch (e) { ok = false; }
      arKartEl.innerHTML = ''; if (ok) while (yeni.firstChild) arKartEl.appendChild(yeni.firstChild);
      arKartEl.hidden = !ok;
      if (!arAkHazir) { // ilk hazır: liste kanonik anahtarla yeniden birleşir (okuma yeri korunur) — yazım durulunca (kelime ortasında değil)
        arAkHazir = true;
        // düzeltme turu: açık önizleme varsa yeniden çizme (eş ifade / ders yüklemesi gibi; kullanıcının açtığı satır kapanmasın)
        arDurul(() => { if (arSon && arSon.q === s0 && arSon.K && arGorunum() && araInp.value.trim() === s0 && !$('#ck-ic .ar-on:not([hidden])')) { const st = ckIc.scrollTop; arOlc(() => araTamYaz(arSon.K, s0)); ckIc.scrollTop = st; } });
      }
    });
  }
  window.__dkKart = { el: () => arKartEl, q: () => arKartQ }; // sınama kancası
  const SUZ_IK = '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';
  const arSuzDugHTML = (n) => `<button type="button" class="kucuk ar5-suz" aria-expanded="${arSuzAcik}" aria-controls="ar-suz-pan" aria-label="Süz: ders ve tür${n ? ` (${n} süzgeç açık)` : ''}" title="Süz: ders ve tür">${SUZ_IK}<span>Süz</span>${n ? `<span class="say">${n}</span>` : ''}</button>`;
  // #ck-kapsam: yalnız Ara görünümünde; sorgu yazılıyken çekmecenin genel satırları (kırıntı, başlık, sekmeler) gizli
  function kpsYaz(K) {
    const kap = $('#ck-kapsam'), ara = arGorunum();
    ck.classList.toggle('ar-sorgu', ara && !!katla(araInp.value).trim());
    if (!kap) return;
    if (!ara || GOMULU) { kap.hidden = true; kap.innerHTML = ''; delete kap.dataset.h; return; }
    K = K || (ckDurum && ckDurum.K); if (!K) return;
    const D = dersAl(K), n = (D !== 'tum' ? 1 : 0) + (arTur ? 1 : 0);
    const c = (d, ad, ik, ek = '') => `<button type="button" class="kps-c" role="radio" data-ders="${kac(d)}" aria-checked="${D === d}"${ek}>${sim(ik)}<span>${kac(ad)}</span></button>`;
    const odak = document.activeElement && kap.contains(document.activeElement) ? document.activeElement.dataset.ders || (document.activeElement.classList.contains('ar5-suz') ? '_suz' : '') : '';
    const h = `<span class="kps-g" role="radiogroup" aria-label="Arama kapsamı">${c('tum', 'Tümü', 'raf', ' title="Bütün kitaplarda: en iyi eşleşme önce"')}${c(K.id, 'Yalnız bu kitap', KITAP_SIM[K.id] || 'raf', ` title="Yalnız ${kac(dersAd(K.id))}"`)}${D !== 'tum' && D !== K.id ? c(D, dersAd(D), KITAP_SIM[D] || 'raf') : ''}</span>${arSuzDugHTML(n)}`;
    if (kap.hidden || kap.dataset.h !== h) { kap.innerHTML = h; kap.dataset.h = h; } // değişmediyse düğmeler yerinde kalır
    kap.hidden = false;
    if (odak) { const b = odak === '_suz' ? $('.ar5-suz', kap) : $(`.kps-c[data-ders="${odak}"]`, kap); if (b) b.focus({ preventScroll: true }); }
  }
  // TAM5 B6: Süz açıkken Esc → yalnız Süz kapanır. Pencere yakalama evresi: çekmecenin (belge) ve gömülü kipin (belge yakalama) Esc'inden önce.
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.isComposing || e.defaultPrevented || !arSuzAcik) return;
    const pan = $('#ar-suz-pan'); if (!pan || pan.hidden || !arGorunum()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    arSuzAc(false); const d = $('.ar5-suz'); if (d) d.focus({ preventScroll: true });
  }, true);
  function arSuzAc(ac) {
    arSuzAcik = ac; try { sessionStorage.setItem('dk:suz', ac ? '1' : '0'); } catch (e) { /* depolama kapalı */ }
    const p = $('#ar-suz-pan'); if (p) p.hidden = !ac;
    $$('.ar5-suz').forEach((b) => b.setAttribute('aria-expanded', String(ac)));
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('#ck-kapsam .kps-c, .ar5-suz'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.classList.contains('ar5-suz')) { arSuzAc(!arSuzAcik); if (arSuzAcik) { const p = $('#ar-suz-pan'); if (p) p.scrollIntoView({ block: 'nearest' }); } return; }
    if (b.getAttribute('aria-checked') !== 'true') arDersSec(b.dataset.ders, true);
  }, true);
  // kapsam çipleri: ← → seç (radiogroup)
  document.addEventListener('keydown', (e) => {
    const b = e.target && e.target.closest && e.target.closest('#ck-kapsam .kps-c'); if (!b || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const L = $$('#ck-kapsam .kps-c'), i = L.indexOf(b), j = e.key === 'Home' ? 0 : e.key === 'End' ? L.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + L.length) % L.length;
    e.preventDefault(); L[j].focus(); arDersSec(L[j].dataset.ders, true);
  }, true);
  // D5: ortak cevap kartı betiği tembel (yoksa / yüklenemezse sessizce eski davranış)
  let akSoz = null;
  function akYukle() {
    if (window.__abAraKart) return Promise.resolve(window.__abAraKart);
    if (akSoz) return akSoz;
    akSoz = new Promise((ok) => {
      if (document.querySelector('script[data-dk-arakart]')) { setTimeout(() => ok(window.__abAraKart || null), 1500); return; }
      const s = document.createElement('script'); s.src = '../ortak/ara-kart.js'; s.async = true; s.dataset.dkArakart = '1';
      s.onload = () => ok(window.__abAraKart || null); s.onerror = () => ok(null);
      document.head.appendChild(s);
    });
    return akSoz;
  }
  window.__dkAraKart = { yukle: akYukle, isi: () => { const K = ckDurum && ckDurum.K, x = K && ARD.get(K.id); return { k: arIsiK && arIsiK.id, dizin: !!x, anah: x ? x.anah : '', simdi: K ? araAnah(K) : '', maliyet: Math.round(arMaliyet) }; } }; // sınama kancası
  // TAM5 düzeltme turu: Ara görünümü açılınca / kutu odaklanınca kitap dizini (araDizin2) ve ortak kart verisi BOŞTA ısınır → ilk tuşlarda
  // soğuk kurulum (telefon 4×: ≈ 630 + 520 ms) yazımın arasına düşmez. Ağ yükü artmaz: aynı dosyalar ilk aramada zaten iner.
  // Tam terim verisi (terimTam: kutu odağında zaten iner) dizini geçersiz kılar (ARD.delete) → ısıtma onun ARDINDAN; dizin anahtarı güncelse dokunulmaz.
  let arIsiK = null;
  const bosta = (f, t = 1500) => (window.requestIdleCallback ? requestIdleCallback(() => f(), { timeout: t }) : setTimeout(f, 60));
  function arIsit(K) {
    if (!K) return; arIsiK = K;
    Promise.resolve(terimVar(K) && !(TV[K.id] && TV[K.id].tam) ? terimTam(K) : null).catch(() => null).then(() => bosta(() => {
      if (arIsiK !== K || !ckDurum || ckDurum.K !== K) return;
      const x = ARD.get(K.id); if (!(x && x.anah === araAnah(K))) { try { araDizin2(K); } catch (e) { /* çizimde yeniden denenir */ } }
      bosta(() => siteYukle()); // «Sitede» kümesi (ara-dizin.json o[] adları) bir kez normalleşir
      akYukle().then((A) => { if (A && typeof A.hazir === 'function') bosta(() => A.hazir()); });
    }));
  }
  /* ---------- ESZ5 D1 (4 Ara): SORU-ÖNCE AKIŞ — «çaktırmadan vize çalışması» ----------
     Kavram (tanım) ve bölüm görünümü bir SORUYLA açılır: kavramın misal sorusu (kitabın gerçek sorusu, misalHedef); soru yoksa kavramın
     adından kurulan kısa soru (bilgi eklenmez). Cevap katman katman, basitten tekniğe: ① sade cevap (kitabın tanımı: ilk madde, devamı
     yerinde) ② gerçek havada (↑↓ etki ../ortak/terim/_etki.json + formül terimlerinin tipik değerleri + mercek gerçek olayı) ③ formül +
     birim + tıklanır terimler ④ teknik (türetim adımları — her adım yerinde açılır; şekil / animasyon / kod) ⑤ sınav kalıbı (soruların
     TR / EN ifadesi, soru tipi, cevapta yaz; parolalı katman yalnız 🔒). İlk açılışta soru + ①; «Cevabın devamı» sıradakini, «Hepsini aç»
     hepsini açar; derinlik kitapta hatırlanır (dk:so-derin:<kitap>). Sonda tek «Kendini dene» (şıklı, veriden). Acil kip (sa:acil = 1,
     ortak soru-anlat ile aynı anahtar; «⋯» › Acil kip): yalnız ① ③ ⑤. Var olan içerik silinmez: tanım ①'e taşınır, kalan bloklar altta.
     D2: soru kartının altında «Başka yerde» şeridi (../ortak/ara-kart.js yerler + aynı şekli kullanan kavramlar); veri yoksa basılmaz. */
  const SO_KAT = [['oz', 'Sade cevap', 'tanim'], ['olay', 'Gerçek havada', 'dunya'], ['formul', 'Formül · birim', 'formul'], ['teknik', 'Teknik: türetim · yöntem', 'ispat'], ['sinav', 'Sınav kalıbı', 'hedef']];
  const SO_ACIL = new Set(['oz', 'formul', 'sinav']);
  function soAcil() { return oku('sa:acil') === '1'; }
  const soDerinOku = (K) => { const v = parseInt(oku(`dk:so-derin:${K.id}`), 10); return v >= 1 ? Math.min(v, 9) : 1; };
  const SO_IK = {
    soru: IK('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.5"/><circle cx="12" cy="16.7" r=".7" fill="currentColor"/>'),
    devam: IK('<path d="M6 9l6 6 6-6"/>'), hepsi: IK('<path d="M6 5l6 6 6-6M6 12l6 6 6-6"/>'), kapa: IK('<path d="M6 15l6-6 6 6"/>'),
    kitap: IK('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5V5.5"/>'),
    dene: IK('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8.5 12.2l2.4 2.4 4.8-5"/>'), sik: IK('<circle cx="12" cy="12" r="7"/>'),
    yer: IK('<circle cx="12" cy="10" r="2.8"/><path d="M12 21s-6.5-5.9-6.5-11a6.5 6.5 0 0 1 13 0c0 5.1-6.5 11-6.5 11z"/>'),
    art: IK('<path d="M12 19V5M6 11l6-6 6 6"/>'), azal: IK('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  };
  const soTemiz = (t) => String(t || '').replace(/(^|[\s(>])sla[y]t[a-zçğıöşü]*\s*/giu, '$1'); // kitap metnindeki kaynak anıştırması kartta görünmez
  // soru metni: TR paragrafı (etiketsiz, TeX parçaları korunur) + soru ise eksik kalan şıklar; EN paragrafı varsa
  function soSoru(q) {
    const d = document.createElement('div'); d.innerHTML = q.soru || '';
    $$('.yaz, figure, .sekil-kap, script, style', d).forEach((x) => x.remove());
    const P = $$('p', d), ET = /^\s*(TR|Soru|Konu)\s*:/i;
    const tr = P.find((p) => p.classList.contains('tr')) || P.find((p) => ET.test(p.textContent)) || P.find((p) => !/^\s*EN\s*:/i.test(p.textContent) && !p.classList.contains('en'));
    const en = P.find((p) => p.classList.contains('en')) || P.find((p) => /^\s*EN\s*:/i.test(p.textContent));
    let trH = '';
    if (tr) { const c = tr.cloneNode(true), s = c.firstElementChild; if (s && /^(STRONG|B)$/.test(s.tagName) && /^(TR|Soru|Konu)\s*:?$/i.test(s.textContent.trim())) s.remove(); trH = c.innerHTML.replace(/^\s*:?\s*/, '').trim(); }
    const ek = [];
    if (!/\?\s*$/.test(tr ? tr.textContent.trim() : '')) $$('li', d).forEach((li) => { if (ek.length < 3 && (/\?/.test(li.textContent) || /^\s*\(?[a-e]\)/i.test(li.textContent))) ek.push(soTemiz(li.innerHTML)); });
    return { trH: soTemiz(trH), ek, en: en ? en.textContent.replace(/^\s*EN\s*:\s*/i, '').trim() : '' };
  }
  const soPdf = (K, q) => (q && q.pdf_soru != null && K.pdf ? `<a class="ab-s so-pdf" href="${kac(K.pdf)}#page=${kac(q.pdf_soru)}" target="_blank" rel="noopener" aria-label="Kaynak: kitap PDF s. ${kac(q.pdf_soru)}" title="Kaynak: kitap PDF s. ${kac(q.pdf_soru)}">${SO_IK.kitap}<span class="ab-et">PDF s. ${kac(q.pdf_soru)}</span></a>` : '');
  // TAM5 B7: tipik soru yoksa kalıp soru — formül terimi (sol yan ve kavramın kendi sembolü dışındaki ilk terim) → «X artarsa ne olur?»;
  // _etki.json'da «artarsa» varsa soEtkiDoldur soruyu «… artarsa ne olur?» yapar (cevabı ② katmanında); genel kalıp en son
  const soKisaAd = (k) => String(k.ad || '').split(/\s·\s|:\s/)[0].trim();
  function soKalipSoru(k) {
    // formülün sol yanı (ilk terim, «=» varsa) sonuçtur, girdi değil → atlanır
    const F = (k.parcalar || {}).formul || {}, T0 = (F.terimler || []), sol = T0.length > 1 && /=/.test(String(F.tex || '')) ? 1 : 0;
    const ks = String(k.sembol || '').trim(), T = T0.slice(sol).filter((t) => t && t.ad && t.sembol && String(t.sembol).trim() !== ks);
    const t = T.find((x) => { const a = duzMetin(x.ad).trim(); return a.length >= 3 && a.length <= 60 && katla(a) !== katla(soKisaAd(k)); });
    if (t) { const a = duzMetin(t.ad).trim(); return `«${soKisaAd(k)}»: ${a.charAt(0).toLocaleUpperCase('tr') + a.slice(1)} artarsa ne olur?`; }
    return `«${k.ad}» neyi açıklar, sınavda neden gerekir?`;
  }
  function soSoruKartHTML(K, q, misal, yedek) {
    const S = q ? soSoru(q) : null, m = S && S.trH ? `${S.trH}${S.ek.length ? `<ul class="so-soru-ek">${S.ek.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}` : kac(yedek);
    return `<div class="so-soru" role="group" aria-label="Soru"><p class="so-soru-ust"><span class="so-rozet">${SO_IK.soru}<span>${q ? 'Tipik soru' : 'Soru'}</span></span>${q ? `<span class="so-sid">${kac(q.id)}</span>` : ''}${soPdf(K, q)}</p><div class="so-soru-m${q ? '' : ' so-kalip'}">${m}</div>${misal ? `<p class="so-soru-alt">${misal}</p>` : ''}</div><div class="so-yer" hidden></div>`;
  }
  // ① tanım: ilk madde görünür, kalanı yerinde «Tanımın devamı»
  function soOzHTML(html) {
    const d = document.createElement('div'); d.innerHTML = html || '';
    const ul = [...d.children].find((x) => /^(UL|OL)$/.test(x.tagName) && x.children.length > 1);
    if (!ul) return d.innerHTML.trim() ? d.innerHTML : '';
    let n = 0;
    [...ul.children].forEach((li, i) => { if (i >= 1) { li.hidden = true; li.classList.add('so-ek'); n++; } });
    for (let x = ul.nextElementSibling; x; x = x.nextElementSibling) { x.hidden = true; x.classList.add('so-ek'); n++; }
    return `${d.innerHTML}${n ? `<button type="button" class="kucuk so-tdaha" aria-expanded="false">${SO_IK.devam}<span>Tanımın devamı · ${n} madde</span></button>` : ''}`;
  }
  // ② gerçek havada: tipik değerler hemen; ↑↓ etki + mercek olayı sonradan dolar
  function soOlayHTML(K, k) {
    const T = (((k.parcalar || {}).formul || {}).terimler || []).filter((t) => t && t.tipik && t.sembol);
    const h = `<div class="so-etki" hidden></div>${T.length ? `<p class="so-alt-bas">Tipik değerler</p><ul class="so-tipik">${T.slice(0, 5).map((t) => `<li><b class="so-sem">${semHTML(t.sembol)}</b> ${tAd(t.ad, '')}: <span>${kac(t.tipik)}</span>${t.birim ? ` <span class="yok">(${kac(t.birim)})</span>` : ''}</li>`).join('')}</ul>` : ''}<div class="so-mkolay" hidden></div>`;
    return { h, dolu: T.length > 0 };
  }
  function soFormulHTML(K, k) {
    const P = (k.parcalar || {}).formul; if (!P || P.tex == null) return '';
    return `<div class="so-f"><div class="formul-kap so-fk" data-tex="${P.tex}" data-ab-kavram="${kac(k.id)}"></div>${(P.terimler || []).length ? `<p class="yok so-ipucu">Bir terime bas: formülde yanar, adı · birimi · anlamı aşağıda.</p><div class="terim-list" role="group" aria-label="Formülün terimleri">${P.terimler.map((t, j) => `<button type="button" aria-pressed="false" data-t="${j}" title="${kac(t.ad)}">${kac(t.sembol)}</button>`).join('')}</div><div class="terim-kart" hidden></div>` : ''}</div>`;
  }
  function soTeknikHTML(K, k) {
    const pr = k.parcalar || {}, I = pr.ispat; let h = '';
    if (I) {
      if (I.html) h += `<div class="so-hedef">${I.html}</div>`;
      const A = I.adimlar || [];
      if (A.length) h += `<ol class="so-adimlar">${A.map((a, j) => `<li><details class="so-adim"><summary>${kac(kisalt(duzMetin(a.html), 110) || `${j + 1}. adım`)}</summary><div class="so-adim-ic">${a.tex != null ? `<div class="tex-blok" data-tex="${a.tex}"></div>` : ''}${a.html || ''}</div></details></li>`).join('')}</ol>`;
    }
    const yol = [['ispat', 'Türetim adım adım'], ['diyagram', 'Şekil'], ['anim', 'Animasyon'], ['kod', 'Kod']].filter(([p]) => pr[p]);
    if (yol.length) h += `<p class="so-yol">${yol.map(([p, ad]) => ckBag(`${k.id}/${p}`, `${sim(p)}<span>${ad}</span>`, 'kucuk so-git')).join('')}</p>`;
    return h;
  }
  const soTip = (q) => (String(((q && q.rehber) || {}).tip || '').split('·')[0] || '').trim();
  function soKalipHTML(K, Q) {
    return Q.map((q) => {
      const x = soSoru(q), DS = dilS(K, q.id), tr = kisalt(duzMetin(x.trH), 150), en = x.en || ((DS && (DS.cift || []).find((c) => /\?/.test(c.en || ''))) || {}).en || '';
      return tr ? `<li>${soTip(q) ? `<span class="so-tip">${kac(soTip(q))}</span>` : ''}<span class="so-tr">${kac(tr)}</span>${en ? `<span class="so-en" lang="en">${kac(kisalt(en, 150))}</span>` : ''}${ckBag(`_soru/${q.id}`, `${sim('sorular')}<span>${kac(q.id)}</span>`, 'so-sq')}</li>` : '';
    }).join('');
  }
  function soSinavHTML(K, k) {
    let h = '';
    const L = soKalipHTML(K, (k.sorular || []).map((sid) => K.sorular[sid]).filter(Boolean).slice(0, 3));
    if (L) h += `<p class="so-alt-bas">Soruda böyle gelir · TR / EN</p><ul class="so-kalip">${L}</ul>`;
    const D = (dilK(K, k.id) || {}).sinav || [];
    if (D.length) h += `<p class="so-alt-bas">Cevapta böyle yaz</p><ul class="so-kalip">${D.slice(0, 2).map((c) => `<li><span class="so-tr">${kac(c.tr)}</span>${c.en ? `<span class="so-en" lang="en">${kac(c.en)}</span>` : ''}</li>`).join('')}</ul>`;
    if (snVar(K)) h += `<p class="so-kilit-sat">${ckBag(snHedef(K, `${k.id}/tanim`), `${KILIT_SVG}<span class="ab-et">Parolalı katman</span>`, 'ab-s so-kilit')}</p>`;
    return h;
  }
  // tek «Kendini dene»: formül terimi (şıklı) ya da İngilizce ad (şıklı) — yalnız kitabın verisinden
  const soKarma = (s) => [...String(s)].reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 7);
  function soDeneHTML(K, k) {
    const h = soKarma(k.id), T = (((k.parcalar || {}).formul || {}).terimler || []).filter((t) => t && t.sembol && t.ad);
    let soru = '', sec = [], dogru = '', neden = '';
    if (T.length >= 3) {
      const t = T[h % T.length], yan = []; T.forEach((x) => { if (x !== t && yan.length < 2 && katla(x.ad) !== katla(t.ad) && !yan.some((y) => katla(y.ad) === katla(x.ad))) yan.push(x); });
      if (yan.length === 2) { soru = `Formülde «${t.sembol}» neyi gösterir?`; sec = [t.ad, yan[0].ad, yan[1].ad]; dogru = t.ad; neden = `${t.sembol}: ${t.ad}${t.birim ? ` (${t.birim})` : ''}. ${kisalt(duzMetin(t.anlam), 150)}`; }
    }
    if (!soru && k.en) {
      const L = (K.kavramlar || []).filter((x) => x !== k && x.ad && katla(x.ad) !== katla(k.ad));
      if (L.length >= 2) { const a = L[h % L.length], b = L[(h + 1 + (h % 5)) % L.length] === a ? L[(h + 1) % L.length] : L[(h + 1 + (h % 5)) % L.length]; if (a !== b) { soru = `«${k.en}» hangisinin İngilizce adı?`; sec = [k.ad, a.ad, b.ad]; dogru = k.ad; neden = `${k.en} = ${k.ad}.`; } }
    }
    if (!soru) return '';
    const r = h % sec.length; sec = [...sec.slice(r), ...sec.slice(0, r)];
    return `<div class="so-dene" role="group" aria-label="Kendini dene"><p class="so-dene-bas">${SO_IK.dene}<b>Kendini dene</b></p><p class="so-dene-s">${kac(soru)}</p><div class="so-sec">${sec.map((s) => `<button type="button" class="kucuk so-sik" data-d="${s === dogru ? 1 : 0}" aria-pressed="false">${SO_IK.sik}<span>${kac(s)}</span></button>`).join('')}</div><p class="so-neden" hidden>${kac(neden)}</p></div>`;
  }
  const soKatHTML = ([id, ic, bos]) => { const [, ad, ik] = SO_KAT.find((x) => x[0] === id); return `<section class="so-kat so-k-${id}" data-kat="${id}"${bos ? ' data-bos="1"' : ''} aria-label="${kac(ad)}" hidden><h4 class="so-kat-bas" tabindex="-1">${sim(ik)}<span>${kac(ad)}</span></h4><div class="so-kat-ic">${ic}</div></section>`; };
  const soGezHTML = () => `<div class="so-gez"><button type="button" class="kucuk so-devam">${SO_IK.devam}<span>Cevabın devamı</span><span class="so-sonra"></span></button><button type="button" class="ab-s so-hepsi" aria-pressed="false" aria-label="Hepsini aç" title="Hepsini aç">${SO_IK.hepsi}<span class="ab-et">Hepsini aç</span></button></div>`;
  function soHTML(K, k, html) {
    const anah = `kavram:${k.id}`, h0 = misalHedef(K, anah, 0), q = h0 && K.sorular[h0.sid];
    const misal = q ? misalHTML(K, anah, 0).replace('<span>Misal: ', '<span>Çözümde gör: ') : '';
    const ol = soOlayHTML(K, k);
    const kat = [['oz', soOzHTML(html)], ['olay', ol.h, !ol.dolu], ['formul', soFormulHTML(K, k)], ['teknik', soTeknikHTML(K, k)], ['sinav', soSinavHTML(K, k)]].filter(([, h]) => h);
    return `<section class="so-kap" data-kitap="${kac(K.id)}" data-kv="${kac(k.id)}" aria-label="Soru ve cevap: ${kac(k.ad)}">${soSoruKartHTML(K, q, misal, soKalipSoru(k))}${kat.map(soKatHTML).join('')}${soGezHTML()}${soDeneHTML(K, k)}</section>`;
  }
  // bölüm: soru (bölümün ilk sorusu) → ① kavramlar ve özleri → ⑤ soru tipleri (bölümün soruları)
  function soBolumHTML(K, b, kv, sq) {
    const Q = sq.map((s) => K.sorular[s]).filter(Boolean), q = Q[0];
    const oz = kv.length ? `<ul class="kv-liste so-kv">${kv.map((k) => kavramSatir(K, k).replace(/<\/li>$/, `<p class="so-kv-oz">${kac(ilkMadde(k))}</p></li>`)).join('')}</ul>` : '';
    const L = soKalipHTML(K, Q.slice(0, 4));
    const sn = `${L ? `<p class="so-alt-bas">Soru tipleri · TR / EN</p><ul class="so-kalip">${L}</ul>` : ''}${Q.length ? `<div class="ilgili">${Q.map((x) => soruCip(K, x.id, true)).join('')}</div>` : ''}`;
    const kat = [['oz', oz], ['sinav', sn]].filter(([, h]) => h), kd = kv.length ? kv[soKarma(b.id) % kv.length] : null;
    return `<section class="so-kap so-bol" data-kitap="${kac(K.id)}" data-bol="${kac(b.id)}" aria-label="Soru ve cevap: ${kac(bolumAd(K, b))}">${soSoruKartHTML(K, q, q ? ckBag(`_soru/${q.id}`, `${MISAL_SVG}<span>Çözümde gör: ${kac(q.id)} →</span>`, 'so-misal') : '', 'Bu bölüm hangi soruları çözmeyi öğretir?')}${kat.map(soKatHTML).join('')}${soGezHTML()}${kd ? soDeneHTML(K, kd) : ''}</section>`;
  }
  // katmanları derinliğe göre aç; acil kipte yalnız «şart» katmanlar
  function soUygula(kap, yeni) {
    const K = (window.DK || {})[kap.dataset.kitap]; if (!K) return null;
    const acil = soAcil(), H = $$(':scope > .so-kat', kap), L = H.filter((x) => !x.dataset.bos && (!acil || SO_ACIL.has(x.dataset.kat)));
    H.forEach((x) => { if (!L.includes(x)) x.hidden = true; });
    const d = Math.min(soDerinOku(K), L.length);
    let ilkYeni = null;
    L.forEach((x, i) => { const ac = i < d; if (ac && x.hidden && yeni) { x.classList.add('so-yeni'); if (!ilkYeni) ilkYeni = x; } x.hidden = !ac; });
    const sonra = L[d], dv = $(':scope > .so-gez .so-devam', kap), hp = $(':scope > .so-gez .so-hepsi', kap);
    if (dv) { dv.hidden = !sonra; const s = $('.so-sonra', dv); if (s) s.textContent = sonra ? ` · ${SO_KAT.find((y) => y[0] === sonra.dataset.kat)[1]}` : ''; }
    if (hp) { const hepsi = d >= L.length, ad = hepsi ? 'Yalnız sade cevap' : 'Hepsini aç'; hp.hidden = L.length < 2; hp.setAttribute('aria-pressed', String(hepsi)); hp.setAttribute('aria-label', ad); hp.title = ad; hp.innerHTML = `${hepsi ? SO_IK.kapa : SO_IK.hepsi}<span class="ab-et">${ad}</span>`; }
    kap.dataset.derin = String(d); kap.dataset.n = String(L.length); kap.classList.toggle('so-acil', acil);
    return ilkYeni;
  }
  function soKur(kok, K, k) {
    const kap = $(':scope > .so-kap', kok); if (!kap) return;
    soUygula(kap);
    const f = $('.so-f', kap); if (f && k && $('.terim-list', f)) { try { terimSecKur(f, k.parcalar.formul, K, k); } catch (e) { /* terim kartı */ } }
    if (k) soMercekOlay(kap, K, k);
    const bos = (f) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 900 }) : setTimeout(f, 120));
    bos(() => { if (!kap.isConnected) return; if (k) soEtkiDoldur(kap, K, k); soYerDoldur(kap, K, k); }); // ortak arama dizini boşta yüklenir
  }
  window.__dkSo = { uygula: (kap) => soUygula(kap || $('#ck-ic .so-kap')), derin: (kid) => soDerinOku(window.DK[kid]) }; // sınama kancası
  // boş başlayan katman veri gelince sıraya girer (açık derinlik korunur)
  function soKatDolu(kap, id) { const x = $(`:scope > .so-kat[data-kat="${id}"]`, kap); if (!x || !x.dataset.bos) return; delete x.dataset.bos; soUygula(kap); }
  let etkiSoz = null;
  const etkiYukle = () => etkiSoz || (etkiSoz = fetch(new URL('../ortak/terim/_etki.json', location.href).href, { cache: 'force-cache' }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
  const akAnahtar = (A, q) => Promise.resolve(A && typeof A.hazir === 'function' ? A.hazir() : null).catch(() => null).then(() => { try { return (A && A.anahtarBul(q)) || null; } catch (e) { return null; } });
  function soEtkiDoldur(kap, K, k) {
    const yedek = String(k.en || '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); // ara-kart yoksa: _etki.json anahtar biçimi (İngilizce ad)
    akYukle().then((A) => (A && kap.isConnected ? akAnahtar(A, { kitap: K.id, kavram: k.id }) : null)).then((an) => (an || yedek ? etkiYukle().then((E) => (E && ((an && E[an]) || (yedek && E[yedek]))) || null) : null)).then((x) => {
      const el = kap.isConnected && $('.so-etki', kap); if (!x || !el) return;
      el.innerHTML = `${x.art ? `<p class="so-art"${x.en_art ? ` title="${kac(x.en_art)}"` : ''}>${SO_IK.art}<b>Artarsa</b> <span>${kac(x.art)}</span></p>` : ''}${x.azal ? `<p class="so-azal"${x.en_azal ? ` title="${kac(x.en_azal)}"` : ''}>${SO_IK.azal}<b>Azalırsa</b> <span>${kac(x.azal)}</span></p>` : ''}${x.olay ? `<p class="so-olay">${sim('dunya')}<b>Gerçek olay</b> <span>${kac(x.olay)}</span></p>` : ''}`;
      el.hidden = !el.innerHTML; if (!el.hidden) soKatDolu(kap, 'olay');
      const km = x.art && $('.so-soru-m.so-kalip', kap); if (km) km.textContent = `«${soKisaAd(k)}» artarsa ne olur?`; // TAM5 B7
    }).catch(() => null);
  }
  function soMercekOlay(kap, K, k) {
    const anah = `kavram:${k.id}`; if (!(mkBit(K, anah) & MK_BIT.olay)) return;
    mercekYukle(K).then((M) => {
      const x = M && M.birim && M.birim[anah] && M.birim[anah].olay, o = x && (M.olay || {})[x.olay], el = kap.isConnected && $('.so-mkolay', kap); if (!o || !el) return;
      el.innerHTML = `<p class="so-olay">${sim('dunya')}<b>${kac(o.ad)}</b>${[o.tarih, o.yer].filter(Boolean).length ? ` <span class="yok">${kac(kisalt([o.tarih, o.yer].filter(Boolean).join(' · '), 90))}</span>` : ''}</p>${(x.iz || []).length ? mkListe(K, M, x.iz.slice(0, 2).map((z) => (z && typeof z === 'object' && !Array.isArray(z) ? z.metin : z)), 'so-iz') : ''}${x.ders ? `<p class="so-sonuc"><b>Sonuç:</b> ${mkMetin(K, M, x.ders)}</p>` : ''}`;
      el.hidden = false; texDoldur(el, K); soKatDolu(kap, 'olay');
    }).catch(() => null);
  }
  // D2: «Başka yerde» — aynı kavramın sitedeki öbür yerleri + aynı şekli kullanan kavramlar.
  // TAM5 B3 (aşama 6): düz dokunuş / tık = YERİNDE yüzen pencere (adres değişmez; ANA KURAL: ilgili her şey yerinde açılır), Ctrl / ⌘ + tık =
  // o sayfaya git, basılı tut = ortak menü (menu.js). Pencere betiği yoksa bağ olağan çalışır. Olay işleyici pencere yakalama evresinde ve
  // ortak ctrltik.js'ten ÖNCE kurulur (app.js ertelenmeden yüklenir; ctrltik sonradan gelir) → Ctrl + tık'ı ctrltik pencereye çevirmez.
  const soYerPencere = (a) => {
    try { const C = window.AbCtrl; if (C && typeof C.ac === 'function' && C.ac(a)) return true; } catch (e) { /* ortak betik yok */ }
    try { const A = window.__abAraKart; if (A && typeof A.pencere === 'function' && A.pencere(a.href, (a.getAttribute('title') || a.textContent || '').trim())) return true; } catch (e) { /* yok */ }
    return false;
  };
  // Düzeltme turu (dokunmatikte Ctrl yok): basılı tut → ortak menünün «Aç» ögesi bağı programla tıklar (isTrusted = false) → o sayfaya git;
  // menüde «Pencerede aç» yüzen pencereyi açar. Kullanıcının kendi tık / dokunuşu (isTrusted) yerinde pencere kalır.
  window.addEventListener('click', (e) => {
    const a = e.target && e.target.closest && e.target.closest('.so-yer .so-yer-c[href]'); if (!a || e.button || e.shiftKey || e.altKey) return;
    if (e.ctrlKey || e.metaKey || !e.isTrusted) { e.preventDefault(); e.stopImmediatePropagation(); try { const T = window.top; let W = T; if (T !== window) { try { const k = T.document.documentElement.classList.contains('ab-kabuk-acik') ? T.frames.abkabuk : null; if (k && k.document) W = k; } catch (z) { W = T; } } W.location.assign(a.href); } catch (x) { location.assign(a.href); } return; } // tam ekran kabuğu açıksa bağ kabuğun çerçevesinde açılır (üst belge gezinirse tam ekran düşer)
    if (soYerPencere(a)) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  const YER_SIM = { kavram: 'atlas', terim: 'terim', formul: 'formul', soru: 'sorular', sayfa: 'ic', arac: 'hesap', sim: 'anim', lab: 'anim', harita: 'harita', atlas: 'atlas', kitap: 'raf' };
  function soYerDoldur(kap, K, k) {
    const el = $(':scope > .so-yer', kap); if (!el) return;
    const sk = k && ((k.parcalar || {}).diyagram || {}).sekil;
    const S = sk ? Object.values(window.DK || {}).flatMap((K2) => (K2.kavramlar || []).filter((x) => x !== k && ((x.parcalar || {}).diyagram || {}).sekil === sk).map((x) => ({ K: K2, k: x }))) : [];
    if (S.length) soYerCiz(el, K, k, [], S);
    if (!k) return;
    akYukle().then((A) => (A && typeof A.yerler === 'function' && kap.isConnected ? akAnahtar(A, { kitap: K.id, kavram: k.id }).then((an) => { try { return an ? A.yerler(an) || [] : []; } catch (e) { return []; } }) : [])).then((Y) => { if (Y.length && kap.isConnected) soYerCiz(el, K, k, Y, S); }).catch(() => null);
  }
  function soYerCiz(el, K, k, Y, S) {
    const bu = (u) => { try { const x = new URL(u, location.href); let h = x.hash; try { h = decodeURIComponent(h); } catch (e) { /* */ } return x.pathname === location.pathname && new RegExp(`^#${K.id}(/|$)`).test(h) && h.includes(`/k/${k.id}`); } catch (e) { return false; } };
    const gor = new Set(), C = [];
    for (const y of Y) {
      if (!y || !y.url || (k && bu(y.url))) continue;
      const a = String(y.url).replace(/\/+$/, ''); if (gor.has(a)) continue; gor.add(a);
      const kil = !!y.kilit || /\.kilit|🔒/.test(`${y.url} ${y.ad || ''}`);
      C.push(`<a class="so-yer-c${kil ? ' so-yer-kil' : ''}" href="${kac(y.url)}" title="${kac(kil ? 'Parolalı katman' : y.ad || '')}"${kil ? ' aria-label="Parolalı katman"' : ''}>${kil ? KILIT_SVG : `${sim(YER_SIM[y.tur] || 'ic')}<span>${kac(kisalt(String(y.ad || '').replace(/🔒/g, '').trim(), 34))}</span>`}</a>`);
    }
    S.forEach(({ K: K2, k: x }) => { const ic = `${sim('diyagram')}<span>Aynı şekil: ${tAd(x.ad, x.en)}${K2 !== K ? ` · ${kac(dersAd(K2.id))}` : ''}</span>`; C.push(K2 === K ? ckBag(`${x.id}/diyagram`, ic, 'so-yer-c so-yer-sekil') : `<a class="so-yer-c so-yer-sekil" href="#${kac(K2.id)}/k/${kac(x.id)}/diyagram">${ic}</a>`); });
    if (!C.length) { el.hidden = true; el.innerHTML = ''; return; }
    el.innerHTML = `<span class="so-yer-et" title="Bu kavram başka yerde">${SO_IK.yer}<span class="ab-et">Bu kavram başka yerde</span></span><span class="so-yer-l">${C.join('')}</span><button type="button" class="kucuk so-yer-daha" aria-expanded="false" hidden></button>`;
    el.hidden = false;
    el.classList.remove('acik');
    soYerSigdir(el);
  }
  // tek satır: satıra sığmayan çipler gizlenir (ilk çip her zaman görünür, adı kısalır), «+n» = gizlenen sayısı
  function soYerSigdir(el) {
    const L = $(':scope > .so-yer-l', el), d = $(':scope > .so-yer-daha', el); if (!L || !d || el.hidden || el.classList.contains('acik')) return;
    const A = $$(':scope > .so-yer-c', L); A.forEach((a) => { a.hidden = false; }); d.hidden = true;
    const sig = () => {
      A.forEach((a) => { a.hidden = false; }); L.classList.add('so-olc'); // ölçerken çipler doğal genişlikte (daralmaz)
      const sag = L.getBoundingClientRect().right + 1, j = A.findIndex((a, i) => i > 0 && a.getBoundingClientRect().right > sag);
      A.forEach((a, i) => { a.hidden = j > 0 && i >= j; }); L.classList.remove('so-olc');
      return j > 0 ? A.length - j : 0;
    };
    // TAM5 B4: düğme yalnız yazı değil — simge + sayı (dokunmatikte de ne yaptığı belli)
    const yaz = (n) => { d.innerHTML = `${sim('dah')}<span>+${n}</span>`; d.setAttribute('aria-label', `${n} yer daha`); d.title = `${n} yer daha`; d.hidden = !n; };
    let n = sig();
    if (n) { yaz(n); n = sig(); yaz(n); }
  }
  let soYerZ = 0;
  window.addEventListener('resize', () => { clearTimeout(soYerZ); soYerZ = setTimeout(() => $$('.so-yer:not([hidden]):not(.acik)').forEach(soYerSigdir), 200); });
  // olaylar: devam / hepsi / tanımın devamı / şık / şerit
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.so-devam, .so-hepsi, .so-tdaha, .so-sik, .so-yer-daha'); if (!b) return;
    const kap = b.closest('.so-kap'); if (!kap) return;
    e.preventDefault();
    const K = (window.DK || {})[kap.dataset.kitap];
    if (b.classList.contains('so-tdaha')) { const ac = b.getAttribute('aria-expanded') !== 'true'; $$('.so-ek', b.parentElement).forEach((x) => { x.hidden = !ac; }); b.setAttribute('aria-expanded', String(ac)); $('span', b).textContent = ac ? 'Tanımı kısalt' : `Tanımın devamı · ${$$('.so-ek', b.parentElement).length} madde`; return; }
    if (b.classList.contains('so-yer-daha')) {
      const ac = b.getAttribute('aria-expanded') !== 'true', el = b.parentElement;
      b.setAttribute('aria-expanded', String(ac)); el.classList.toggle('acik', ac);
      if (ac) { $$('.so-yer-l > .so-yer-c', el).forEach((a) => { a.hidden = false; }); b.innerHTML = `${sim('daralt')}<span>Daralt</span>`; b.setAttribute('aria-label', 'Şeridi daralt'); b.title = 'Şeridi daralt'; } else soYerSigdir(el);
      return;
    }
    if (b.classList.contains('so-sik')) {
      const kut = b.closest('.so-dene'), dogru = b.dataset.d === '1';
      $$('.so-sik', kut).forEach((x) => { x.classList.toggle('so-d', x.dataset.d === '1'); x.classList.toggle('so-y', x === b && !dogru); x.setAttribute('aria-pressed', String(x === b)); });
      const n = $('.so-neden', kut); n.hidden = false; n.dataset.s = dogru ? 'd' : 'y';
      if (!$('.so-sonuc-et', n)) n.insertAdjacentHTML('afterbegin', `<b class="so-sonuc-et"></b> `);
      $('.so-sonuc-et', n).textContent = dogru ? 'Doğru.' : 'Yanlış.';
      return;
    }
    if (!K) return;
    const L = $$(':scope > .so-kat', kap).filter((x) => !x.dataset.bos && (!soAcil() || SO_ACIL.has(x.dataset.kat))), d = +kap.dataset.derin || 1;
    if (b.classList.contains('so-hepsi')) sakla(`dk:so-derin:${K.id}`, d >= L.length ? '1' : '9');
    else sakla(`dk:so-derin:${K.id}`, String(Math.min(d + 1, L.length)));
    const y = soUygula(kap, true);
    if (y) { y.scrollIntoView({ block: 'nearest' }); const hb = $('.so-kat-bas', y); if (hb && b.classList.contains('so-devam') && b.hidden) hb.focus({ preventScroll: true }); }
  });

  /* ---------- ESZ5 D4 (4 Ara): EN-ÖNCE TERİM ----------
     Kavram başlığı, kavram satırları (atlas / bölüm), terim çipleri, sözlük ve terim listeleri, karşılaştır sütunları: İngilizce teknik ad
     önde, Türkçe ad imleçle (title + .t-ip balonu; dokunmatikte dokununca). Düz Türkçe cümleye dokunulmaz (yalnız terim olarak işaretli öğeler).
     «⋯» › «Terim dili: EN önce / TR önce» (dk:terim-dil; varsayılan EN). */
  function tAd(tr, en, sinif = '') {
    tr = String(tr || '').trim(); en = String(en || '').trim();
    const c = sinif ? ` ${sinif}` : '';
    if (!en || !tr || katla(en) === katla(tr)) return `<span class="t-ad${c}"${!tr ? ' lang="en"' : ''}>${kac(tr || en)}</span>`;
    const E = terimDil() === 'en', alt = E ? tr : en;
    return `<span class="t-ad${c}"${E ? ' lang="en"' : ''} title="${kac(alt)}" data-alt="${kac(alt)}">${kac(E ? en : tr)}</span>`;
  }
  // satır / çip: EN önde ve TR ikinci ad (imleçli cihazda gizli → ipucunda; dokunmatikte küçük ikinci satır, bağ dokununca gider)
  function tIkinci(tr, en) { return terimDil() === 'en' && !!en && !!tr && katla(en) !== katla(tr); }
  const tAdA = (tr, en, sinif = '') => `<span class="t-ad${sinif ? ` ${sinif}` : ''}" lang="en" title="${kac(tr)}" data-alt="${kac(tr)}">${kac(en)}</span>`;
  const tIp = document.createElement('div'); tIp.className = 't-ip'; tIp.setAttribute('role', 'tooltip'); tIp.hidden = true; document.body.append(tIp);
  let tIpZ = 0, tIpEl = null, tIpR = null;
  function tIpGoster(el) {
    const alt = el.dataset.alt; if (!alt || !el.isConnected) return;
    tIp.textContent = alt; tIp.hidden = false; tIpEl = el; tIpR = el.getBoundingClientRect();
    const r = el.getBoundingClientRect(), w = tIp.offsetWidth, h = tIp.offsetHeight;
    tIp.style.left = `${Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2))}px`; tIp.style.top = `${r.top - h - 6 > 4 ? r.top - h - 6 : r.bottom + 6}px`;
  }
  const tIpGizle = () => { clearTimeout(tIpZ); tIp.hidden = true; };
  document.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const el = e.target.closest && e.target.closest('.t-ad[data-alt]'); clearTimeout(tIpZ); if (!el) { tIp.hidden = true; return; } tIpZ = setTimeout(() => tIpGoster(el), 280); });
  document.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('.t-ad[data-alt]');
    if (!el || el.closest('a, button, summary, [role=tab], label')) { if (!tIp.hidden) tIpGizle(); return; }
    if (!tIp.hidden && tIp.textContent === el.dataset.alt) { tIpGizle(); return; }
    tIpGoster(el); clearTimeout(tIpZ); tIpZ = setTimeout(tIpGizle, 2600);
  });
  addEventListener('scroll', () => { if (tIp.hidden) return; const r = tIpEl && tIpEl.isConnected ? tIpEl.getBoundingClientRect() : null; if (!r || Math.abs(r.top - tIpR.top) > 2 || Math.abs(r.left - tIpR.left) > 2) tIpGizle(); }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !tIp.hidden) tIpGizle(); }, true);
  // «⋯» ayarları: terim dili + acil kip (seçim yeni çizimde geçerli)
  function dkAyarHTML() { const E = terimDil() === 'en', A = soAcil(); return `<button type="button" class="kucuk tk-tdil" role="menuitem" aria-pressed="${E}" title="Teknik terimlerde hangi dil önde (öbürü imleçle görünür)">${sim('dil')}Terim dili: ${E ? 'EN önce' : 'TR önce'}</button><button type="button" class="kucuk tk-acil" role="menuitem" aria-pressed="${A}" title="Sınav yarın: yalnız şart katmanlar ve soru tipleri">${sim('hedef')}Acil kip${A ? ': açık' : ': kapalı'}</button>`; }
  function dkYenidenCiz() { $$('.tk-tdil, .tk-acil').forEach((b) => { const t = document.createElement('template'); t.innerHTML = dkAyarHTML(); const y = $(b.classList.contains('tk-tdil') ? '.tk-tdil' : '.tk-acil', t.content); if (y) b.replaceWith(y); }); try { ckYenile(); } catch (e) { /* çekmece kapalı */ } }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.tk-tdil, .tk-acil'); if (!b) return;
    e.preventDefault();
    if (b.classList.contains('tk-tdil')) sakla('dk:terim-dil', terimDil() === 'en' ? 'tr' : 'en');
    else sakla('sa:acil', soAcil() ? '0' : '1');
    dkYenidenCiz();
  });
  window.__dkTerimDil = { al: () => terimDil(), koy: (d) => { sakla('dk:terim-dil', d === 'tr' ? 'tr' : 'en'); dkYenidenCiz(); } }; // sınama kancası
  window.addEventListener('hashchange', yonlendir);
  yonlendir();
})();
