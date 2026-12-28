(function () {
  'use strict';
  const A = window.ADIMLAR, V = window.VERI, $ = (s, k = document) => k.querySelector(s);
  const API = (/[?&]api=test\b/.test(location.search) ? 'https://atmosfer-geri.yolhava-fb1907.workers.dev/g/test' : 'https://atmosfer-geri.yolhava-fb1907.workers.dev/g/hidro-316-gorus');
  const R = { olcum: '#111827', d1: '#1d5fd6', d2: '#e0701a', gri: '#8a94a6', su: '#2f9e8f' };
  const sakla = { al(k) { try { return localStorage.getItem('g316:' + k) || ''; } catch (e) { return ''; } }, koy(k, v) { try { v ? localStorage.setItem('g316:' + k, v) : localStorage.removeItem('g316:' + k); } catch (e) { /* özel pencere */ } } };
  let anahtar = sakla.al('anahtar');
  if (anahtar.length < 16) { anahtar = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join(''); sakla.koy('anahtar', anahtar); }
  let no = 0, notlar = [], okundu = false;

  const el = (ad, oz = {}, ...ic) => { const e = document.createElement(ad); for (const [k, v] of Object.entries(oz)) { if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== null && v !== undefined && v !== false) e.setAttribute(k, v === true ? '' : v); } e.append(...ic.filter((x) => x !== null && x !== undefined)); return e; };
  const tr = (x) => String(x).replace('.', ',').replace('-', '−');

  // ───────── grafik (SVG): seriler [{ad, d:[[x,y]], renk, tip:'n'|'c'|'k', gizli}], yagis [{d, renk, ad}]
  function grafik(o) {
    const kap = el('div'), cizim = el('div'), g = el('div', { class: 'gosterge' }), kapali = new Set(o.seriler.filter((s) => s.gizli).map((s) => s.ad));
    function ciz() {
      const W = Math.max(300, Math.round(kap.clientWidth || 640)), H = o.H || Math.round(Math.min(430, Math.max(270, W * 0.55))), sol = 46, sag = 14, alt = 44, ust = 24, yh = o.yagis ? Math.round(H * 0.2) : 0;
      const X = (v) => sol + (v - (o.x0 || 0)) / (o.x1 - (o.x0 || 0)) * (W - sol - sag), y0 = ust + yh + (yh ? 34 : 0), Y = (v) => H - alt - v / o.y1 * (H - alt - y0);
      let s = '';
      for (let v = 0; v <= o.y1 + 1e-9; v += o.dy) s += `<line x1="${sol}" x2="${W - sag}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e8ecf2"/><text x="${sol - 8}" y="${Y(v) + 5}" text-anchor="end">${tr(v)}</text>`;
      const dx = W < 480 && !o.xet ? o.dx * 2 : o.dx;
      for (let v = o.x0 || 0; v <= o.x1 + 1e-9; v += dx) s += `<text x="${X(v)}" y="${H - alt + 19}" text-anchor="middle">${tr(v)}</text>`;
      s += `<text x="${(sol + W - sag) / 2}" y="${H - 5}" text-anchor="middle">${o.xad}</text><text x="${4}" y="${y0 - 11}">${o.yad || 'm³/s'}</text>`;
      if (o.yagis) { const enb = Math.max(...o.yagis.flatMap((y) => y.d.map((p) => p[1]))), w = Math.max(2, (X(1) - X(0)) * 0.74); s += `<text x="4" y="${ust - 9}">mm/saat (en çok ${tr(enb.toFixed(1))})</text>`; for (const y of o.yagis) for (const [x, v] of y.d) s += `<rect x="${X(x) - w / 2}" y="${ust}" width="${w}" height="${v / enb * yh}" fill="${y.renk}" opacity=".5"/>`; }
      for (const c of o.cizgiler || []) s += `<line x1="${sol}" x2="${W - sag}" y1="${Y(c.y)}" y2="${Y(c.y)}" stroke="${c.renk}" stroke-width="2" stroke-dasharray="${c.kesik ? '6 5' : ''}"/><text x="${W - sag}" y="${Y(c.y) - 7}" text-anchor="end" style="fill:${c.renk};font-weight:600">${c.ad}</text>`;
      for (const r of o.seriler) { if (kapali.has(r.ad)) continue; if (r.tip === 'n') s += r.d.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${W < 480 ? 2.4 : 3.2}" fill="${r.renk}"/>`).join(''); else s += `<path d="M${r.d.map(([x, y]) => X(x).toFixed(1) + ' ' + Y(y).toFixed(1)).join('L')}" fill="none" stroke="${r.renk}" stroke-width="2.8" stroke-linejoin="round" ${r.tip === 'k' ? 'stroke-dasharray="7 6"' : ''}/>`; if (r.daire) s += r.d.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="${r.renk}"/>`).join(''); }
      if (o.imlec !== undefined) { s += `<line x1="${X(o.imlec)}" x2="${X(o.imlec)}" y1="${y0}" y2="${H - alt}" stroke="#111827" stroke-width="1.5"/>`; for (const r of o.seriler) { const p = r.d.find((q) => q[0] === o.imlec); if (p) s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="7" fill="#fff" stroke="${r.renk}" stroke-width="3"/>`; } }
      cizim.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.ad}">${s}</svg>`;
    }
    for (const r of o.seriler) g.append(el('button', { type: 'button', 'aria-pressed': String(!kapali.has(r.ad)), title: 'Göster / gizle', onclick(e) { kapali.has(r.ad) ? kapali.delete(r.ad) : kapali.add(r.ad); e.currentTarget.setAttribute('aria-pressed', String(!kapali.has(r.ad))); ciz(); } }, el('i', { class: r.tip, style: r.tip === 'n' ? `background:${r.renk}` : `border-color:${r.renk}` }), r.ad));
    kap.append(cizim, g); kap.ciz = ciz; kap.ayar = o; return kap;
  }
  const cizilen = () => document.querySelectorAll('.gr').forEach((k) => k.ciz && k.ciz());
  const gr = (o) => { const k = grafik(o); k.classList.add('gr'); return k; };
  const not = (m) => el('p', { class: 'not', html: m });
  const resim = (ad, alt) => el('a', { href: `g/${ad}.webp`, target: '_blank', rel: 'noopener', title: 'Büyük aç' }, el('img', { src: `g/${ad}.webp`, alt, loading: 'lazy' }));
  function secenek(liste) {   // [[ad, () => öğe]]
    const yer = el('div'), s = el('div', { class: 'secim' });
    const sec = (i) => { [...s.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); yer.replaceChildren(...[].concat(liste[i][1]())); cizilen(); };
    liste.forEach(([ad], i) => s.append(el('button', { type: 'button', onclick: () => sec(i) }, ad)));
    const k = el('div', {}, s, yer); requestAnimationFrame(() => sec(0)); return k;
  }
  // yatay çubuklar: [[ad, değer, renk, yazı]]
  function cubuk(baslik, enb, satirlar, birim) {
    return el('div', { style: 'margin:0 0 20px' }, el('p', { class: 'etiket' }, baslik), ...satirlar.map(([ad, v, renk]) => el('div', { style: 'display:grid;grid-template-columns:minmax(96px,170px) 1fr;gap:12px;align-items:center;margin:7px 0' }, el('span', {}, ad), el('div', { style: 'display:flex;align-items:center;gap:10px' }, el('i', { style: `display:block;height:24px;border-radius:5px;background:${renk};width:${v / enb * 74}%` }), el('b', { style: 'white-space:nowrap' }, tr(v) + (birim || ''))))));
  }
  const sub = () => ({ ad: 'Ölçülen debi', d: V.subQ, renk: R.olcum, tip: 'n' }), kas = () => ({ ad: 'Ölçülen debi', d: V.kasQ, renk: R.olcum, tip: 'n' });
  const ys = [{ d: V.subP, renk: R.gri }], yk = [{ d: V.kasP, renk: R.gri }];
  const SA = 'Olayın başından itibaren saat';

  const GORSEL = {
    ikiolay: () => [
      el('div', { class: 'buyuk' }, el('div', { style: `border-color:${R.d1}` }, el('b', {}, '60 mm → 42 m³/s'), el('span', {}, 'Şubat 2016')), el('div', { style: `border-color:${R.d2}` }, el('b', {}, '75 mm → 11 m³/s'), el('span', {}, 'Kasım 2016'))),
      gr({ ad: 'İki olayın ölçülen debisi', x1: 72, dx: 12, y1: 50, dy: 10, xad: SA, seriler: [{ ad: 'Şubat debisi', d: V.subQ, renk: R.d1, tip: 'n' }, { ad: 'Kasım debisi', d: V.kasQ, renk: R.d2, tip: 'n' }] }),
      not('Yağış fazla olduğu hâlde Kasım tepesi dörtte bir kadar.')],
    havza: () => [resim('havza', 'Alibeyköy havzası: yükseklik ve arazi örtüsü haritası'), not('Solda yükseklik ve iki alt havza, sağda 2021 arazi örtüsü. Görsele basınca büyür.')],
    okuma: () => secenek([
      ['Kasım', () => [el('p', { class: 'etiket' }, 'Tezdeki grafik (Dikici, 2016, Şekil 3.15)'), resim('d315', 'Dikici 2016 Şekil 3.15'), el('p', { class: 'etiket', style: 'margin-top:16px' }, 'Okuduğum değerler'), gr({ ad: 'Kasım debisi', x1: 80, dx: 10, y1: 12, dy: 2, H: 270, xad: 'Saat numarası', seriler: [kas()] })]],
      ['Şubat', () => [el('p', { class: 'etiket' }, 'Tezdeki grafik (Bakırcı, 2022, Şekil 4.5)'), resim('b45', 'Bakırcı 2022 Şekil 4.5'), el('p', { class: 'etiket', style: 'margin-top:16px' }, 'Okuduğum değerler'), gr({ ad: 'Şubat debisi', x1: 70, dx: 10, y1: 50, dy: 10, H: 270, xad: 'Saat numarası', seriler: [sub()] })]]]),
    dsi: () => [
      cubuk('Tepe debi (m³/s)', 43.5, [['Şubat, grafik', 42.1, R.d1], ['Şubat, DSİ', 43.5, '#8fb3ee'], ['Kasım, grafik', 11.2, R.d2], ['Kasım, DSİ', 6.2, '#f3b98c']]),
      cubuk('Toplam akış (mm)', 22.4, [['Şubat, grafik', 22.4, R.d1], ['Şubat, DSİ', 18, '#8fb3ee'], ['Kasım, grafik', 8.8, R.d2], ['Kasım, DSİ', 5.8, '#f3b98c']]),
      not('Yağıştan önceki gün DSİ debisi: 4 Şubat’ta 0,77, 27 Kasım’da 0,14 m³/s. Kasım’da dere daha kuruydu.')],
    model: () => [el('div', { class: 'kay' }, el('table', { html: '<thead><tr><th>Süreç</th><th>Deney 1</th><th>Deney 2</th></tr></thead><tbody><tr><td>Kayıp</td><td>SCS-CN, Ia = 0,2 S</td><td class="f">SCS-CN, Ia = 0,05 S</td></tr><tr><td>Yağıştan akışa</td><td>SCS birim hidrografı<br>gecikme = 0,6 Tc</td><td class="f">Clark<br>Tc ve depolama R</td></tr><tr><td>Akarsu ötelemesi</td><td>Lag (1,5 m/s)</td><td class="f">Muskingum–Cunge<br>n = 0,035</td></tr><tr><td>Taban akışı</td><td>Recession</td><td>Recession</td></tr></tbody>' })), not('Turuncu hücreler Deney 1’den farklı olan yerler.'), gr({ ad: 'Şubat olayında iki deney', x1: 72, dx: 12, y1: 50, dy: 10, H: 280, xad: SA + ' (Şubat, kalibre)', seriler: [sub(), { ad: 'Deney 1', d: V.k1, renk: R.d1, tip: 'c' }, { ad: 'Deney 2', d: V.k2, renk: R.d2, tip: 'c' }] })],
    kalibrasyon: () => [gr({ ad: 'Şubat kalibrasyonu', x1: 72, dx: 12, y1: 50, dy: 10, H: 440, xad: SA, yagis: ys, seriler: [sub(), { ad: 'Deney 1, harita değerleri', d: V.h1, renk: R.d1, tip: 'k' }, { ad: 'Deney 1, kalibre', d: V.k1, renk: R.d1, tip: 'c' }, { ad: 'Deney 2, harita değerleri', d: V.h2, renk: R.d2, tip: 'k', gizli: true }, { ad: 'Deney 2, kalibre', d: V.k2, renk: R.d2, tip: 'c', gizli: true }] }), not('Eğri adlarına basarak gösterip gizleyebilirsiniz. Gri çubuklar yağış.')],
    gecirimsiz: () => [cubuk('Kasım’da yalnız geçirimsiz alandan gelecek akış (mm)', 17.5, [['%23,2 olsaydı', 17.5, '#f3b98c'], ['%2,5 ile', 1.9, R.d1], ['Ölçülen toplam', 8.8, R.olcum]]), el('div', { class: 'kay' }, el('table', { html: '<thead><tr><th></th><th>Bakırcı (2022)</th><th>Bu proje</th></tr></thead><tbody><tr><td>CN</td><td>70,2</td><td>76,1</td></tr><tr><td>Geçirimsiz alan</td><td>%23,2</td><td>%2,5</td></tr><tr><td>Toplam CN</td><td><b>76,6</b></td><td><b>76,6</b></td></tr></tbody>' })), not('Hesap: 75,4 mm yağış × geçirimsiz pay. Bu projedeki değerler Deney 1’in havza ortalaması.')],
    kasim: () => secenek([
      ['Hidrograf', () => [gr({ ad: 'Kasım hidrografı', x1: 72, dx: 12, y1: 50, dy: 10, H: 430, xad: SA, yagis: yk, seriler: [kas(), { ad: 'Deney 1, Şubat katsayıları', d: V.n1, renk: R.d1, tip: 'k' }, { ad: 'Deney 1, S × 2,37', d: V.m1, renk: R.d1, tip: 'c' }, { ad: 'Deney 2, Şubat katsayıları', d: V.n2, renk: R.d2, tip: 'k', gizli: true }, { ad: 'Deney 2, S × 2,37', d: V.m2, renk: R.d2, tip: 'c', gizli: true }] }), not('Kesikli: Şubat katsayılarıyla. Düz: toprak nemi eklenince.')]],
      ['S kaç kat olmalıydı?', () => {
        const F = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 7], al = (e, f) => V.tani.find((t) => t[0] === e && t[1] === f), oku = el('output'), bilgi = el('p', { class: 'not', style: 'font-size:16px;color:#111827' });
        const g = gr({ ad: 'S çarpanına göre tepe debi', x0: 1, x1: 7, dx: 1, xet: true, y1: 50, dy: 10, H: 360, xad: 'S kaç katına çıkarıldı', imlec: 2.5, cizgiler: [{ y: 11.2, renk: R.olcum, ad: 'ölçülen 11,2' }, { y: 6.2, renk: R.gri, ad: '', kesik: true }], seriler: [{ ad: 'Deney 1 tepe debisi', d: V.tani.filter((t) => t[0] === 1).map((t) => [t[1], t[2]]), renk: R.d1, tip: 'c', daire: true }, { ad: 'Deney 2 tepe debisi', d: V.tani.filter((t) => t[0] === 2).map((t) => [t[1], t[2]]), renk: R.d2, tip: 'c', daire: true }] });
        const s = el('input', { type: 'range', min: 0, max: F.length - 1, step: 1, value: 3, 'aria-label': 'S çarpanı', oninput: () => { const f = F[s.value], a = al(1, f), b = al(2, f); g.ayar.imlec = f; g.ciz(); oku.textContent = '× ' + tr(f); bilgi.innerHTML = `Deney 1: tepe <b>${tr(a[2])}</b>, NSE <b>${tr(a[3])}</b> · Deney 2: tepe <b>${tr(b[2])}</b>, NSE <b>${tr(b[3])}</b>`; } });
        requestAnimationFrame(() => s.dispatchEvent(new Event('input')));
        return [el('div', { class: 'kayan' }, el('span', {}, 'S çarpanı'), s, oku), g, bilgi, not('Her nokta ayrı bir HEC-HMS koşusu. Kesikli gri çizgi DSİ tepesi (6,2). Toprak nemi 2,37 kat diyor.')];
      }]]),
    derinlik: () => [cubuk('Kasım / Şubat boş hacim oranı', 4, [['Üst 28 cm', 1.75, '#8fb3ee'], ['Üst 1 m (seçtiğim)', 2.37, R.d1], ['Üst 289 cm', 1.39, '#8fb3ee'], ['Ölçüm için gereken, Deney 1', 3, R.gri], ['Ölçüm için gereken, Deney 2', 4, R.gri]], ' kat'), resim('nem', 'ERA5-Land günlük yağış ve toprak nemi'), not('ERA5-Land toprak nemi. 28–100 cm katmanı Şubat’ta 0,33, Kasım’da 0,17 m³/m³. Siyah nokta olayın başlangıcı.')],
    ikitepe: () => [gr({ ad: 'Kasım: modelde iki tepe', x1: 72, dx: 12, y1: 25, dy: 5, H: 440, xad: SA, yagis: yk, seriler: [kas(), { ad: 'Deney 1, S × 2,37', d: V.m1, renk: R.d1, tip: 'c' }, { ad: 'Deney 2, S × 2,37', d: V.m2, renk: R.d2, tip: 'c' }] }), not('Üstteki gri çubuklarda yağışın iki parçası, eğrilerde modelin iki tepesi görülüyor.')],
    era5: () => [el('div', { class: 'buyuk' }, el('div', { style: `border-color:${R.d1}` }, el('b', {}, '60 mm → 40 ve 38 m³/s'), el('span', {}, 'Ölçülen yağış (Deney 1 ve 2)')), el('div', { style: `border-color:${R.su}` }, el('b', {}, '32 mm → 8 ve 11 m³/s'), el('span', {}, 'ERA5 yağışı (Deney 1 ve 2)'))), gr({ ad: 'Şubat: ERA5 yağışı ile', x1: 72, dx: 12, y1: 50, dy: 10, H: 380, xad: SA + ' (Şubat)', seriler: [sub(), { ad: 'Deney 1, ölçülen yağış', d: V.k1, renk: R.d1, tip: 'c' }, { ad: 'Deney 1, ERA5', d: V.e1, renk: R.d1, tip: 'k' }, { ad: 'Deney 2, ölçülen yağış', d: V.k2, renk: R.d2, tip: 'c', gizli: true }, { ad: 'Deney 2, ERA5', d: V.e2, renk: R.d2, tip: 'k' }] })],
    liste: () => { const k = el('div', { class: 'liste', id: 'soruListe' }); return [k, el('div', { style: 'margin-top:14px' }, el('button', { type: 'button', onclick(e) { kopyala(e.currentTarget); } }, 'Bütün cevapları kopyala'))]; },
  };
  function listeCiz() {
    const k = $('#soruListe'); if (!k) return;
    k.replaceChildren(...A.slice(0, -1).map((a, i) => { const n = sayi(a.id); return el('button', { type: 'button', onclick: () => git(i) }, el('span', { class: 'no' }, String(i + 1)), el('span', {}, a.soru), n ? el('span', { class: 'rozet v' }, n + ' cevap') : a.oncelik ? el('span', { class: 'rozet' }, 'öncelikli') : null); }));
  }
  const sayi = (id) => notlar.filter((n) => n.step === id && !n.parent).length;
  async function kopyala(b) {
    const m = A.map((a, i) => { const l = notlar.filter((n) => n.step === a.id); return l.length ? `${i + 1}. ${a.ad}\nSoru: ${a.soru}\n` + l.map((n) => `- ${n.name || 'İsimsiz'}: ${n.body}`).join('\n') : ''; }).filter(Boolean).join('\n\n') || 'Henüz cevap yok.';
    try { await navigator.clipboard.writeText(m); b.textContent = 'Kopyalandı'; } catch (e) { b.textContent = 'Kopyalanamadı'; }
    setTimeout(() => { b.textContent = 'Bütün cevapları kopyala'; }, 1800);
  }

  // ───────── cevaplar
  async function cek() {
    try { const r = await fetch(API, { cache: 'no-store' }); if (!r.ok) throw 0; const y = (await r.json()).notes || []; const degisti = JSON.stringify(y) !== JSON.stringify(notlar); notlar = y; okundu = true; if (degisti) { mesajlar(); ustCiz(); listeCiz(); } } catch (e) { if (!okundu) { const d = $('#durum'); if (d) { d.textContent = 'Cevaplar şu an yüklenemedi. Yazdığınız metin bu cihazda saklanıyor.'; d.className = 'durum hata'; } } }
  }
  async function gonder(govde, ust, durum) {
    durum.className = 'durum'; durum.textContent = 'Gönderiliyor…';
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ step: A[no].id, kind: 'cevap', parent: ust || undefined, name: sakla.al('ad'), body: govde, owner: anahtar }) });
      const y = await r.json(); if (!r.ok) throw new Error(y.error || 'Gönderilemedi.');
      const b = JSON.parse(sakla.al('benim') || '[]'); b.push(y.note.id); sakla.koy('benim', JSON.stringify(b));
      notlar.push(y.note); mesajlar(); ustCiz(); listeCiz(); durum.className = 'durum ok'; durum.textContent = 'Gönderildi, teşekkür ederim.'; return true;
    } catch (e) { durum.className = 'durum hata'; durum.textContent = (e.message && !/fetch/i.test(e.message) ? e.message : 'Gönderilemedi.') + ' Metniniz duruyor, tekrar deneyebilirsiniz.'; return false; }
  }
  function mesajlar() {
    const k = $('#mesajlar'); if (!k || k.contains(document.activeElement) && document.activeElement.tagName === 'TEXTAREA') return;
    let benim = []; try { benim = JSON.parse(sakla.al('benim') || '[]'); } catch (e) { /* boş */ }
    const bu = notlar.filter((n) => n.step === A[no].id);
    const kart = (n) => {
      const is = el('div', { class: 'is' });
      if (!n.parent) is.append(el('button', { type: 'button', onclick() { yanitKutusu(n, c); } }, 'Yanıtla'));
      if (benim.includes(n.id)) is.append(el('button', { type: 'button', async onclick() { const r = await fetch(`${API}/${n.id}`, { method: 'DELETE', headers: { 'x-owner': anahtar } }).catch(() => null); if (r && r.ok) { notlar = notlar.filter((x) => x.id !== n.id && x.parent !== n.id); mesajlar(); ustCiz(); listeCiz(); } } }, 'Geri al'));
      const c = el('div', { class: 'mesaj' + (n.parent ? ' yanit' : '') }, el('div', { class: 'kim' }, el('b', {}, n.staff ? 'Ömer Faruk' : n.name || 'İsimsiz')), el('p', {}, n.body), is.children.length ? is : null); return c;
    };
    k.replaceChildren(...bu.filter((n) => !n.parent).flatMap((n) => [kart(n), ...bu.filter((y) => y.parent === n.id).map(kart)]));
  }
  function yanitKutusu(n, kart) {
    if ($('.yaz', kart)) return; const d = el('div', { class: 'durum' }), t = el('textarea', { 'aria-label': 'Yanıtınız', placeholder: 'Yanıtınız' });
    kart.append(el('div', { class: 'yaz' }, t, el('div', { class: 'satir' }, el('button', { type: 'button', class: 'dolu', async onclick() { const m = t.value.trim(); if (m.length < 3) { d.textContent = 'Birkaç kelime yazın.'; return; } t.blur(); if (await gonder(m, n.id, d)) mesajlar(); } }, 'Yanıtı gönder')), d)); t.focus();
  }
  function cevapKutusu(a) {
    let hizli = ''; const d = el('div', { class: 'durum', id: 'durum', 'aria-live': 'polite' });
    const t = el('textarea', { id: 'cevap', 'aria-label': 'Cevabınız', placeholder: 'Cevabınız ya da notunuz', oninput: () => sakla.koy('taslak:' + a.id, t.value) }); t.value = sakla.al('taslak:' + a.id);
    const ad = el('input', { 'aria-label': 'Adınız', placeholder: 'Adınız (isteğe bağlı)', maxlength: 40, autocomplete: 'name', oninput: () => sakla.koy('ad', ad.value) }); ad.value = sakla.al('ad');
    const h = el('div', { class: 'hizli' }); const HZ = a.id === 'son' ? ['Teslime uygun', 'Düzeltme gerekli', 'Yüz yüze konuşalım'] : ['Uygun', 'Değiştirin', 'Yüz yüze konuşalım'];
    HZ.forEach((m) => h.append(el('button', { type: 'button', 'aria-pressed': 'false', onclick() { hizli = hizli === m ? '' : m; [...h.children].forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === hizli))); } }, m)));
    const g = el('button', { type: 'button', class: 'dolu', async onclick() { const m = [hizli && hizli + '.', t.value.trim()].filter(Boolean).join(' '); if (m.length < 3) { d.className = 'durum'; d.textContent = 'Bir seçenek seçin ya da birkaç kelime yazın.'; return; } g.disabled = true; if (await gonder(m, null, d)) { t.value = ''; sakla.koy('taslak:' + a.id, ''); hizli = ''; [...h.children].forEach((b) => b.setAttribute('aria-pressed', 'false')); } g.disabled = false; } }, 'Gönder');
    return el('div', { class: 'yaz' }, h, t, el('div', { class: 'satir' }, ad, g), d);
  }

  // ───────── adım
  function ustCiz() {
    $('#sayac').textContent = `${no + 1} / ${A.length}`; $('#cubuk').style.width = (no + 1) / A.length * 100 + '%';
    $('#adimListe').replaceChildren(...A.map((a, i) => { const n = sayi(a.id); return el('li', {}, el('button', { type: 'button', 'aria-current': i === no ? 'step' : null, onclick: () => { $('#adimlar').open = false; git(i); } }, el('span', { class: 'no' }, String(i + 1)), el('span', {}, a.ad), n ? el('span', { class: 'rozet v' }, n + ' cevap') : a.oncelik ? el('span', { class: 'rozet' }, 'öncelikli') : null)); }));
    $('#geri').disabled = no === 0; $('#ileri').disabled = no === A.length - 1;
  }
  function ciz() {
    const a = A[no], sol = el('div', { class: 'kutu gorsel' }), solk = el('div', {}, sol), sag = el('div');
    sol.append(...[].concat(GORSEL[a.gorsel]()));
    sag.append(el('div', { class: 'kutu' }, el('p', { class: 'etiket' }, a.id === 'son' ? 'Not' : 'Ne yaptım'), el('ul', { class: 'yap' }, ...a.yaptim.map((m) => el('li', { html: m })))));
    if (a.kunye) solk.append(el('dl', { class: 'kunye' }, el('dt', {}, 'Veri'), el('dd', {}, a.kunye.veri), el('dt', {}, 'Yöntem'), el('dd', {}, a.kunye.yontem), el('dt', {}, 'Kaynak'), el('dd', {}, ...a.kunye.makale.flatMap((m, i) => { const [ad, u] = MAKALE[m]; return [i ? ' · ' : '', u ? el('a', { href: u, target: '_blank', rel: 'noopener' }, ad) : ad]; }))));
    for (const k of a.kaynak || []) solk.append(el('details', { class: 'kaynak' }, el('summary', {}, k.ozet), el('div', { class: 'ic' }, k.alinti ? el('blockquote', {}, k.alinti) : null, ...k.gor.map((g) => resim(g, k.ozet)), el('span', { class: 'not', style: 'margin:0' }, k.alt))));
    if (a.takildim) sag.append(el('div', { class: 'takil' }, el('p', { class: 'etiket' }, 'Takıldığım yer'), el('div', {}, a.takildim)));
    sag.append(el('section', { class: 'soru' }, el('p', { class: 'etiket' }, a.oncelik ? 'Sorum (öncelikli)' : 'Sorum'), el('h2', {}, a.soru), a.onerim ? el('p', { class: 'oner' }, a.onerim) : null, cevapKutusu(a), el('div', { class: 'mesajlar', id: 'mesajlar' })));
    if (no === 0) sag.append(not('Sayfa parolasızdır: buraya yazılanları sayfayı açan herkes görür. Yazdığınız cevap bana hemen ulaşır, yanıtımı aynı yerde görürsünüz.'));
    $('#ana').replaceChildren(el('h1', {}, a.ad), el('p', { class: 'alt-baslik' }, a.kisa), el('div', { class: 'iki' }, solk, sag));
    ustCiz(); cizilen(); mesajlar(); listeCiz(); window.scrollTo(0, 0);
  }
  function git(i) { i = Math.max(0, Math.min(A.length - 1, i)); const h = '#/' + (i + 1); if (location.hash !== h) location.hash = h; else { no = i; ciz(); } }
  const adres = () => { const n = parseInt((location.hash.match(/^#\/(\d+)/) || [])[1] || '1', 10); no = Math.max(0, Math.min(A.length - 1, n - 1)); ciz(); };
  addEventListener('hashchange', adres);
  $('#geri').onclick = () => git(no - 1); $('#ileri').onclick = () => git(no + 1);
  addEventListener('keydown', (e) => { if (e.ctrlKey || e.altKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') git(no + 1); else if (e.key === 'ArrowLeft') git(no - 1); });
  addEventListener('pointerdown', (e) => { const d = $('#adimlar'); if (d.open && !d.contains(e.target)) d.open = false; });
  let z; addEventListener('resize', () => { clearTimeout(z); z = setTimeout(cizilen, 120); });
  // tam ekran: ortak katmanın kendi ayarı (ab:tamekran); dış okur için görünür kapatma
  const tamB = $('#tam'), tamKapali = () => { try { return localStorage.getItem('ab:tamekran') === '0'; } catch (e) { return false; } }, tamYaz = () => { tamB.textContent = tamKapali() ? 'Tam ekranı aç' : 'Tam ekranı kapat'; };
  tamB.onclick = () => { try { localStorage.setItem('ab:tamekran', tamKapali() ? '1' : '0'); } catch (e) { /* yok */ } tamYaz(); if (tamKapali() && document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  tamYaz(); adres(); cek(); setInterval(() => { if (!document.hidden) cek(); }, 20000);
})();
