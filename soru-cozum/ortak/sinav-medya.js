// Atmosfer Akademisi · konu medyası (soru-cozum/ortak/sinav-medya.js, 20 Ara 2026; v2 mobil 21 Ara 2026). Çıkarım izle
// sayfasında açık konunun (#/<id>/<adım>) podcastini, infografiğini, slaytlarını gösterir. Dosyalar medya/<ad>.kilit
// (sayfayla aynı AES-GCM anahtarı; akKilit.saklanan() ile çözülür), liste medya/medya.json. Liste yoksa hiçbir şey yapmaz.
// v2: telefonda alttan açılan tam genişlik panel, açılır-kapanır bölümler, görseller küçük resim olarak hemen görünür,
// dokununca galeri (iki parmakla / çift dokunuşla yakınlaştır, yana sürükleyerek sonraki), telefonun GERİ tuşu önce galeriyi /
// paneli kapatır (sayfadan çıkmaz).
// v3 (23 Ara 2026): parola bu cihazda hiç girilmediyse düğme HİÇ çıkmaz (ANA KURAL); Dinle sayfasının çerçevesinde açılmaz;
// yavaş hızlar (0,5× 0,75× 0,85×); «Dinle sayfası» bağları (#d=<ders>, #p=<ders>/<dosya>; kalınan yer ortak anahtarda).
// Kaynak: ereader-studio/tools/sc_sinav/cikarim_izle/dinle/sinav-medya.js → dinle_yayin.sh kopyalar.
(() => {
  'use strict';
  if (window.__akMedya) return; window.__akMedya = 1;
  if (window.top !== window) return;   // Dinle sayfasındaki çerçevede ikinci bir çalar açılmasın
  const anahtarVar = () => { try { const x = JSON.parse(localStorage.getItem('ak-defter-anahtar') || 'null'); return !!(x && x.k); } catch (e) { return false; } };
  const DERS = (location.pathname.match(/soru-cozum\/([^/]+)\/cikarim-izle/) || [])[1] || '', DINLE = '../../dinle/';
  const HIZLAR = [0.5, 0.75, 0.85, 1, 1.25, 1.5, 1.75, 2], hizYaz = (v) => String(v).replace('.', ',') + '×';
  const temiz = (s) => String(s || '').replace(/^(Podcast|İnfografik|Slaytlar|Zihin haritası) · /, '');
  const KOK = 'medya/', HIZ = 'ak-medya-hiz', KONUM = 'ak-medya-konum:', ACIK_B = 'ak-medya-bolum:';
  let liste = null, acik = false; const cozulen = {};
  const css = `.akm{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147482000;font:15px/1.45 system-ui,sans-serif;width:min(440px,calc(100vw - 24px));pointer-events:none}
.akm>*{pointer-events:auto}.akm [hidden],.akm[hidden],.akm-g [hidden]{display:none!important}
.akm-d{border:0;border-radius:999px;padding:11px 18px;background:#1d4ed8;color:#fff;font:inherit;font-weight:650;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer;min-height:44px}
.akm-p{margin-top:8px;background:#fff;color:#111827;border:1px solid #d1d5db;border-radius:16px;box-shadow:0 8px 28px rgba(0,0,0,.25);display:flex;flex-direction:column;max-height:min(72vh,640px);overflow:hidden}
.akm-ust{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid #e5e7eb;flex:none}
.akm-ust b{flex:1;font-size:15px}
.akm-x{border:0;background:#f1f5f9;color:#111827;border-radius:999px;width:40px;height:40px;font-size:18px;cursor:pointer;flex:none}
.akm-ic{overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;min-height:0;flex:1 1 auto;padding:6px 12px 14px}
.akm details{border-bottom:1px solid #eef0f3}.akm details:last-child{border-bottom:0}
.akm summary{list-style:none;cursor:pointer;padding:12px 2px;font-weight:650;display:flex;align-items:center;gap:8px;min-height:44px;box-sizing:border-box}
.akm summary::-webkit-details-marker{display:none}
.akm summary::after{content:'▾';margin-left:auto;transition:transform .2s;color:#6b7280}
.akm details:not([open])>summary::after{transform:rotate(-90deg)}
.akm summary small{color:#6b7280;font-weight:500}
.akm-bl{display:grid;gap:10px;padding:0 0 12px}
.akm-b{border:1px solid #cbd5e1;background:#f8fafc;color:#111827;border-radius:12px;padding:11px 13px;font:inherit;text-align:left;cursor:pointer;min-height:44px;text-decoration:none;display:block}
.akm-b:hover{background:#eef2ff}.akm audio{width:100%}
.akm-dn{background:#eef2ff;border-color:#c7d2fe;font-weight:650;margin:6px 0 2px}.akm-dk{font-size:13.5px;color:#1d4ed8;text-decoration:none;padding:2px 0}
.akm-ses{display:grid;gap:8px;border:1px solid #c7d2fe;background:#eef2ff;border-radius:12px;padding:10px}
.akm-ses h5{margin:0;font-size:14px}
.akm-h{display:flex;gap:6px;flex-wrap:wrap}.akm-h button{border:1px solid #cbd5e1;background:#fff;color:#111827;border-radius:8px;padding:6px 11px;font:inherit;cursor:pointer;min-height:36px}
.akm-h button[aria-pressed=true]{background:#1d4ed8;color:#fff;border-color:#1d4ed8}
.akm-iz{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px}
.akm-k{position:relative;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;background:#f1f5f9;aspect-ratio:4/3;padding:0;cursor:zoom-in;display:flex;align-items:center;justify-content:center;color:#6b7280;font:12px/1.3 system-ui,sans-serif}
.akm-k img{width:100%;height:100%;object-fit:cover;display:block}
.akm-k span{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(transparent,rgba(0,0,0,.7));color:#fff;padding:14px 6px 5px;text-align:left;font-size:11.5px;line-height:1.25}
.akm-g{position:fixed;inset:0;z-index:2147482100;background:#0b1220;display:flex;flex-direction:column;color:#fff;font:15px/1.4 system-ui,sans-serif;touch-action:none}
.akm-gu{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top,0px)) 10px 8px;flex:none;background:rgba(0,0,0,.35)}
.akm-gu b{flex:1;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.akm-gu button,.akm-ga button{border:0;background:rgba(255,255,255,.14);color:#fff;border-radius:999px;min-width:44px;height:44px;padding:0 12px;font:inherit;font-weight:650;cursor:pointer}
.akm-gs{flex:1;overflow:hidden;position:relative}
.akm-gs img{position:absolute;left:50%;top:50%;max-width:100%;max-height:100%;transform-origin:center center;background:#fff;user-select:none;-webkit-user-drag:none;will-change:transform}
.akm-ga{display:flex;justify-content:center;gap:10px;padding:8px 10px calc(10px + env(safe-area-inset-bottom,0px));flex:none;background:rgba(0,0,0,.35)}
.akm-ga span{align-self:center;min-width:56px;text-align:center;opacity:.8}
@media (max-width:640px){.akm{left:0;right:0;width:auto;bottom:0;display:flex;flex-direction:column;align-items:flex-start;padding:0 12px calc(12px + env(safe-area-inset-bottom,0px))}
.akm.acik{padding:0}
.akm.acik .akm-d{display:none}
.akm-p{margin:0;width:100%;border-radius:18px 18px 0 0;border-bottom:0;max-height:82vh;padding-bottom:env(safe-area-inset-bottom,0px)}
.akm-ust{padding:12px 14px}
.akm-ust::before{content:'';position:absolute;left:50%;transform:translateX(-50%);margin-top:-20px;width:40px;height:4px;border-radius:4px;background:#cbd5e1}
.akm-iz{grid-template-columns:repeat(2,1fr)}}
@media (prefers-color-scheme:dark){.akm-p{background:#111827;color:#e5e7eb;border-color:#374151}.akm-ust,.akm details{border-color:#1f2937}.akm-x{background:#1f2937;color:#e5e7eb}.akm-b{background:#1f2937;color:#e5e7eb;border-color:#374151}.akm-ses{background:#1e1b4b;border-color:#3730a3}.akm-h button{background:#1f2937;color:#e5e7eb;border-color:#374151}.akm-k{background:#1f2937;border-color:#374151}.akm-dn{background:#1e1b4b;border-color:#3730a3}.akm-dk{color:#93b4ff}}`;

  const konu = () => (location.hash.split('/')[1] || '').trim();
  async function coz(ad, tip) {
    if (cozulen[ad]) return cozulen[ad];
    const k = window.akKilit && await window.akKilit.saklanan();
    if (!k) throw new Error('anahtar');
    const r = await fetch(KOK + ad, { cache: 'force-cache' });
    if (!r.ok) throw new Error(ad + ' ' + r.status);
    const b = new Uint8Array(await r.arrayBuffer());
    const duz = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12));
    return (cozulen[ad] = URL.createObjectURL(new Blob([duz], { type: tip })));
  }
  function el(t, s, x) { const e = document.createElement(t); if (s) e.className = s; if (x != null) e.textContent = x; return e; }
  const hataYazi = (e) => (e && e.message === 'anahtar' ? '🔒 Önce sayfanın parolasını gir' : '⚠ Açılamadı, yeniden dene');

  // ── GERİ tuşu yığını: açılan her katman (panel, galeri) bir geçmiş girdisi ekler; geri basılınca en üstteki kapanır.
  const katman = [];
  function katmanAc(kapat) { katman.push(kapat); try { history.pushState({ akm: katman.length }, '', location.href); } catch (e) { /* yok */ } }
  function katmanKapat(kapat) { // düğmeyle kapatıldı → kendi geçmiş girdimizi de geri al
    const i = katman.lastIndexOf(kapat); if (i < 0) return;
    if (i === katman.length - 1) { katman.pop(); kapat(); try { if (history.state && history.state.akm) { yutGeri++; history.back(); } } catch (e) { /* yok */ } }
    else { katman.splice(i, 1); kapat(); }
  }
  let yutGeri = 0;
  addEventListener('popstate', (ev) => {
    if (yutGeri) { yutGeri--; return; }
    const f = katman.pop(); if (f) { f(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); }
  }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && katman.length) katmanKapat(katman[katman.length - 1]); });

  // ── ses
  function sesKur(kutu, m) {
    const dg = el('button', 'akm-b', '🎧 ' + temiz(m.ad) + (m.sure ? ' · ' + m.sure : ''));
    dg.onclick = async () => {
      dg.disabled = true; dg.textContent = '⏳ açılıyor…';
      try {
        const au = el('audio'); au.controls = true; au.preload = 'auto'; au.setAttribute('playsinline', ''); au.src = await coz(m.d, m.tip || 'audio/mp4');
        let hz = 1; try { hz = parseFloat(localStorage.getItem(HIZ)) || 1; } catch (e) { /* yok */ }
        au.playbackRate = hz;
        try { const t = parseFloat(localStorage.getItem(KONUM + m.d)); if (t > 5) au.currentTime = t - 3; } catch (e) { /* yok */ }
        au.addEventListener('timeupdate', () => { try { localStorage.setItem(KONUM + m.d, String(au.currentTime | 0)); } catch (e) { /* yok */ } });
        au.addEventListener('play', () => { calan = au; etiket(); }); au.addEventListener('pause', etiket);
        const hb = el('div', 'akm-h');
        HIZLAR.forEach((v) => {
          const b = el('button', '', hizYaz(v)); b.setAttribute('aria-pressed', String(v === hz)); b.setAttribute('aria-label', 'Hız ' + hizYaz(v));
          b.onclick = () => { au.playbackRate = v; try { localStorage.setItem(HIZ, String(v)); } catch (e) { /* yok */ } hb.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); };
          hb.appendChild(b);
        });
        const dl = el('a', 'akm-dk', 'Dinle sayfasında aç: slayt ve infografikle birlikte →'); dl.href = DINLE + '#p=' + DERS + '/' + encodeURIComponent(m.d);
        dl.onclick = () => { try { au.pause(); localStorage.setItem(KONUM + m.d, String(au.currentTime | 0)); } catch (e) { /* yok */ } };
        const s = el('div', 'akm-ses'); s.append(el('h5', '', '🎧 ' + temiz(m.ad)), au, hb); if (DERS) s.appendChild(dl); dg.replaceWith(s); au.play().catch(() => {});
      } catch (e) { dg.disabled = false; dg.textContent = hataYazi(e); }
    };
    kutu.appendChild(dg);
  }

  // ── görseller: küçük resim ızgarası + galeri
  function izgara(kutu, dizi) {
    const resim = dizi.filter((m) => !/pdf/.test(m.tip || m.d)), pdf = dizi.filter((m) => /pdf/.test(m.tip || m.d));
    if (resim.length) {
      const iz = el('div', 'akm-iz');
      resim.forEach((m, i) => {
        const k = el('button', 'akm-k', '⏳'); k.type = 'button'; k.setAttribute('aria-label', m.ad + ' — büyüt');
        k.onclick = () => galeri(resim, i);
        iz.appendChild(k);
        coz(m.d, m.tip || 'image/png').then((u) => { k.textContent = ''; const im = el('img'); im.src = u; im.alt = ''; im.loading = 'lazy'; k.append(im, el('span', '', temiz(m.ad))); })
          .catch((e) => { k.dataset.hata = '1'; k.textContent = e.message === 'anahtar' ? '🔒' : '⚠'; k.appendChild(el('span', '', temiz(m.ad))); });
      });
      kutu.appendChild(iz);
    }
    pdf.forEach((m) => {
      const dg = el('button', 'akm-b', '📑 ' + temiz(m.ad) + ' (slayt · PDF)');
      dg.onclick = async () => {
        dg.disabled = true; dg.textContent = '⏳ açılıyor…';
        try { const u = await coz(m.d, m.tip || 'application/pdf'); const a = el('a', 'akm-b', '📑 ' + temiz(m.ad) + ' → yeni sekmede aç ↗'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; dg.replaceWith(a); window.open(u, '_blank', 'noopener'); }
        catch (e) { dg.disabled = false; dg.textContent = hataYazi(e); }
      };
      kutu.appendChild(dg);
    });
  }

  function galeri(dizi, bas) {
    let i = bas, z = 1, x = 0, y = 0;
    const g = el('div', 'akm-g'), ust = el('div', 'akm-gu'), bas_ = el('b'), kap = el('button', '', '✕');
    kap.setAttribute('aria-label', 'Kapat'); ust.append(bas_, kap);
    const sah = el('div', 'akm-gs'), img = el('img'); img.draggable = false; sah.appendChild(img);
    const alt = el('div', 'akm-ga'), geri = el('button', '', '‹'), say = el('span'), ileri = el('button', '', '›'), eksi = el('button', '', '−'), arti = el('button', '', '+');
    alt.append(geri, eksi, say, arti, ileri);
    if (dizi.length < 2) { geri.hidden = true; ileri.hidden = true; }
    g.append(ust, sah, alt); document.body.appendChild(g);
    const eskiTasma = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    const uygula = () => { img.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${z})`; };
    const sinirla = () => { const r = sah.getBoundingClientRect(), w = img.offsetWidth * z, h = img.offsetHeight * z;
      const mx = Math.max(0, (w - r.width) / 2), my = Math.max(0, (h - r.height) / 2); x = Math.min(mx, Math.max(-mx, x)); y = Math.min(my, Math.max(-my, y)); };
    const zum = (yeni) => { z = Math.min(6, Math.max(1, yeni)); if (z === 1) { x = 0; y = 0; } sinirla(); uygula(); };
    function goster() {
      const m = dizi[i]; bas_.textContent = temiz(m.ad); say.textContent = (i + 1) + ' / ' + dizi.length; z = 1; x = 0; y = 0; uygula();
      img.removeAttribute('src'); coz(m.d, m.tip || 'image/png').then((u) => { if (dizi[i] === m) img.src = u; }).catch(() => { bas_.textContent = '⚠ ' + temiz(m.ad); });
    }
    const git = (d) => { if (dizi.length < 2) return; i = (i + d + dizi.length) % dizi.length; goster(); };
    geri.onclick = () => git(-1); ileri.onclick = () => git(1); arti.onclick = () => zum(z * 1.6); eksi.onclick = () => zum(z / 1.6);
    // dokunma: iki parmak = yakınlaştır, tek parmak = yakınken sürükle / normalde sağa-sola geç, çift dokunuş = 2.5× ↔ 1×
    const p = new Map(); let bas0 = null, son = 0;
    sah.addEventListener('pointerdown', (e) => { sah.setPointerCapture(e.pointerId); p.set(e.pointerId, { x: e.clientX, y: e.clientY });
      bas0 = { z, x, y, d: p.size === 2 ? uzak() : 0, px: e.clientX, py: e.clientY, t: Date.now() }; });
    sah.addEventListener('pointermove', (e) => { if (!p.has(e.pointerId) || !bas0) return; p.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (p.size === 2 && bas0.d) { zum(bas0.z * uzak() / bas0.d); return; }
      if (p.size === 1 && z > 1) { x = bas0.x + (e.clientX - bas0.px); y = bas0.y + (e.clientY - bas0.py); sinirla(); uygula(); } });
    const birak = (e) => { if (!p.has(e.pointerId)) return; p.delete(e.pointerId);
      if (bas0 && p.size === 0) { const dx = e.clientX - bas0.px, dy = e.clientY - bas0.py, dt = Date.now() - bas0.t;
        if (z === 1 && bas0.z === 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) git(dx < 0 ? 1 : -1);
        else if (z === 1 && dy > 110 && Math.abs(dy) > Math.abs(dx) * 1.5) katmanKapat(kapat);
        else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && dt < 300) { const t = Date.now(); if (t - son < 320) { zum(z > 1 ? 1 : 2.5); son = 0; } else son = t; } }
      if (p.size === 1) { const [k] = p.values(); bas0 = { z, x, y, d: 0, px: k.x, py: k.y, t: Date.now() }; } };
    sah.addEventListener('pointerup', birak); sah.addEventListener('pointercancel', birak);
    sah.addEventListener('wheel', (e) => { e.preventDefault(); zum(z * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); }, { passive: false });
    function uzak() { const [a, b] = [...p.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; }
    const tus = (e) => { if (e.key === 'ArrowRight') git(1); else if (e.key === 'ArrowLeft') git(-1); };
    addEventListener('keydown', tus);
    function kapat() { removeEventListener('keydown', tus); g.remove(); document.documentElement.style.overflow = eskiTasma; }
    kap.onclick = () => katmanKapat(kapat);
    katmanAc(kapat); goster();
  }

  // ── panel
  let kok = null, d = null, panelKapat = null, calan = null, dolBekleyen = [], yeniden = null;
  function etiket() { if (!d) return; const c = calan && !calan.paused; d.textContent = (c ? '⏸ Çalıyor · ' : '') + d.dataset.t; }
  function bolum(ic, anah, baslik, sayi, acikVars, doldur) {
    const de = el('details'); let ac = acikVars; try { const v = localStorage.getItem(ACIK_B + anah); if (v) ac = v === '1'; } catch (e) { /* yok */ }
    de.open = ac; const su = el('summary', '', baslik + ' '); su.appendChild(el('small', '', '(' + sayi + ')')); const bl = el('div', 'akm-bl');
    de.append(su, bl); let dolu = false; const dol = () => { if (!dolu && de.open && acik) { dolu = true; doldur(bl); } }; dolBekleyen.push(dol);
    de.addEventListener('toggle', () => { try { localStorage.setItem(ACIK_B + anah, de.open ? '1' : '0'); } catch (e) { /* yok */ } dol(); });
    ic.appendChild(de); dol();
  }
  function ciz() {
    const id = konu(), m = (liste && id && liste[id]) || {}, gn = (liste && id && liste._genel) || {};
    const ms = m.ses || [], mg = m.gorsel || [], gs = gn.ses || [], gg = gn.gorsel || [];
    if (calan && !calan.paused && kok && !kok.hidden) return; // çalan ses varken konu değişse de paneli bozma
    if (!(ms.length + mg.length + gs.length + gg.length)) { if (kok) kok.hidden = true; return; }
    if (!kok) { const st = el('style'); st.textContent = css; document.head.appendChild(st); kok = el('div', 'akm'); document.body.appendChild(kok); }
    if (acik && panelKapat) { katmanKapat(panelKapat); }
    kok.hidden = false; kok.innerHTML = ''; calan = null; dolBekleyen = [];
    const ns = ms.length + gs.length, ng = mg.length + gg.length;
    d = el('button', 'akm-d'); d.dataset.t = (ns ? '🎧 Podcast' : '') + (ns && ng ? ' · ' : '') + (ng ? '🖼 Görsel ' + ng : ''); etiket();
    const p = el('div', 'akm-p'), ust = el('div', 'akm-ust'), x = el('button', 'akm-x', '✕'), ic = el('div', 'akm-ic');
    x.setAttribute('aria-label', 'Kapat'); ust.append(el('b', '', 'Podcast ve görseller'), x); p.append(ust, ic); p.hidden = true;
    const bolumler = () => { ic.innerHTML = ''; dolBekleyen = [];
    if (DERS) { const a = el('a', 'akm-b akm-dn', '🎧 Bütün podcastler, infografikler, slaytlar · Dinle sayfası →'); a.href = DINLE + '#d=' + DERS; ic.appendChild(a); }
    if (ms.length) bolum(ic, 'ses', '🎧 Bu sorunun podcasti', ms.length, true, (b) => ms.forEach((s) => sesKur(b, s)));
    if (mg.length) bolum(ic, 'gorsel', '🖼 Görseller (soru grubu)', mg.length, true, (b) => izgara(b, mg));
    if (gs.length) bolum(ic, 'gses', '🎧 Ders geneli podcastler', gs.length, false, (b) => gs.forEach((s) => sesKur(b, s)));
    if (gg.length) bolum(ic, 'ggorsel', '🖼 Ders geneli görseller ve slaytlar', gg.length, false, (b) => izgara(b, gg)); };
    bolumler();
    const kapat = () => { acik = false; p.hidden = true; kok.classList.remove('acik'); d.setAttribute('aria-expanded', 'false'); };
    panelKapat = kapat;
    d.setAttribute('aria-expanded', 'false');
    d.onclick = () => { if (acik) { katmanKapat(kapat); return; } acik = true; p.hidden = false; kok.classList.add('acik'); d.setAttribute('aria-expanded', 'true'); katmanAc(kapat);
      if (ic.querySelector('[data-hata]')) bolumler(); dolBekleyen.forEach((f) => f()); };
    x.onclick = () => katmanKapat(kapat);
    kok.append(d, p);
  }
  let sonId = null;
  function izle() { const id = konu(); if (id !== sonId) { sonId = id; ciz(); } }
  const basla = () => fetch(KOK + 'medya.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((j) => {
    if (!j) return; liste = j; izle(); addEventListener('hashchange', izle);
  }).catch(() => {});
  // ANA KURAL: bu cihazda parola hiç girilmediyse hiçbir şey çizilmez; sayfada parola girilince düğme kendiliğinden gelir
  if (anahtarVar()) basla();
  else { const s = setInterval(() => { if (anahtarVar()) { clearInterval(s); basla(); } }, 2000); }
})();
