/* ortak/soru-anlat.js — SORU-GÜDÜMLÜ ANLATIM MOTORU (2 Ara 2026). Şema: _ATMOSFER-AKADEMI/ANA-KURALLAR.md «Soru-anlat JSON».
   Sayfada: <script type="application/json" id="sa-veri">{…}</script> + <script src="../ortak/soru-anlat.js" defer></script>
   (ya da <div class="sa-kok" data-sa-src="veri.json">). CSS: ortak/soru-anlat.css (kendiliğinden eklenir).
   Akış: konu SORUYLA açılır (mcq · dy · sayi · sira) → cevaplayınca çözüm adım adım açılır → her adım tıklanınca ayrı pencere
   (ortak/pencere.js): Simülasyon · Tanım · İspat · Gerçek olay (yalnız verilenler). Simülasyon sayfadaki öğeyi pencereye TAŞIR,
   pencere kapanınca yerine döner. «Acil kip» (sınav yarın): yalnız acil:true sorular, soru tipine göre sıralı tek liste.
   Dış kanca: window.AbSoruAnlat { kur(veri, kok?), acil(v?) }. Depo: localStorage sa:acil ('1'). */
(function () {
  'use strict';
  if (window.AbSoruAnlat) return;
  const d = document, H = d.documentElement;
  const BETIK = d.currentScript;
  const KOK = new URL('..', BETIK && BETIK.src ? BETIK.src : location.href).href;
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yaz = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* kapalı */ } };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TIPAD = { mcq: 'Çoktan seçmeli', dy: 'Doğru mu yanlış mı?', sayi: 'Sayı gir', sira: 'Sırala' };
  const TIPSIRA = ['dy', 'mcq', 'sayi', 'sira'];
  const SEKME = [['sim', 'Simülasyon'], ['tanim', 'Tanım'], ['ispat', 'İspat'], ['olay', 'Gerçek olay']];

  function css() {
    if (d.getElementById('sa-css')) return;
    const l = d.createElement('link'); l.id = 'sa-css'; l.rel = 'stylesheet'; l.href = KOK + 'ortak/soru-anlat.css?v=1'; (d.head || H).appendChild(l);
  }
  function mat(el) {
    const f = () => { try { window.renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false }); } catch (e) { /* yok */ } };
    if (window.renderMathInElement) f(); else { let n = 0; const t = setInterval(() => { if (window.renderMathInElement || ++n > 40) { clearInterval(t); if (window.renderMathInElement) f(); } }, 150); }
  }
  let pnSoz = null;
  const pencere = () => (window.AbPencere ? Promise.resolve(window.AbPencere) : (pnSoz = pnSoz || new Promise((coz) => { const s = d.createElement('script'); s.src = KOK + 'ortak/pencere.js?v=7c'; s.async = true; s.onload = () => coz(window.AbPencere || null); s.onerror = () => { pnSoz = null; coz(null); }; (d.head || H).appendChild(s); })));

  // ---------- adım penceresi ----------
  function pencereAc(adim, sid) {
    const P = adim.pencere || {}, S = SEKME.filter(([k]) => P[k]);
    if (!S.length) return;
    pencere().then((AP) => {
      const ciz = (kap) => {
        kap.classList.add('sa-pn');
        let tasinan = null, yer = null;
        const geriKoy = () => { if (tasinan && yer && yer.parentNode) { yer.parentNode.replaceChild(tasinan, yer); } tasinan = yer = null; };
        const goster = (k) => {
          geriKoy();
          kap.querySelectorAll('.sa-pn-sek button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.k === k)));
          const g = kap.querySelector('.sa-pn-gov'); g.innerHTML = '';
          if (k === 'sim') {
            const el = typeof P.sim === 'string' && /^[#.]/.test(P.sim) ? d.querySelector(P.sim) : null;
            if (el) { yer = d.createElement('div'); yer.className = 'sa-yer'; yer.textContent = 'Bu simülasyon şu an pencerede açık.'; el.parentNode.replaceChild(yer, el); g.appendChild(el); tasinan = el; }
            else g.innerHTML = '<p>' + P.sim + '</p>';
          } else { g.innerHTML = P[k]; }
          mat(g);
        };
        kap.innerHTML = `<div class="sa-pn-sek" role="tablist">${S.map(([k, a]) => `<button type="button" role="tab" data-k="${k}">${a}</button>`).join('')}</div><div class="sa-pn-gov"></div>`;
        kap.addEventListener('click', (e) => { const b = e.target.closest('.sa-pn-sek button'); if (b) goster(b.dataset.k); });
        goster(S[0][0]);
        return { dur: geriKoy };
      };
      const w = P.sim ? Math.min(760, innerWidth - 24) : 460;
      if (!AP) { // pencere yoksa yerinde aç
        const kap = d.createElement('div'); kap.className = 'sa-yerinde'; const kb = d.querySelector(`[data-sa-adim="${sid}"]`); if (kb) kb.after(kap); ciz(kap); return;
      }
      AP.ac({ anahtar: 'sa:' + sid, baslik: adim.baslik.replace(/\\\(|\\\)/g, ''), w, h: Math.min(P.sim ? 620 : 460, Math.round(innerHeight * 0.8)), ciz });
    });
  }

  // ---------- adımlar (iç içe) ----------
  function adimlarHtml(L, yol) {
    return '<ol class="sa-adim">' + L.map((a, i) => {
      const id = yol + '.' + i, pn = a.pencere && SEKME.some(([k]) => a.pencere[k]);
      const ic = `<button type="button" class="sa-adim-b${pn ? ' sa-pn-var' : ''}" data-sa-adim="${id}"${pn ? ' title="Aç: ' + SEKME.filter(([k]) => a.pencere[k]).map(([, x]) => x).join(' · ') + '"' : ''}><b>${a.baslik}</b>${a.kisa ? `<span>${a.kisa}</span>` : ''}${a.en ? `<em lang="en">${a.en}</em>` : ''}${pn ? '<i aria-hidden="true">↗</i>' : ''}</button>`;
      const alt = a.alt && a.alt.length ? `<details class="sa-alt"><summary>Ayrıntı</summary>${adimlarHtml(a.alt, id)}</details>` : '';
      return `<li${i ? ' hidden' : ''}>${ic}${alt}</li>`;
    }).join('') + '</ol>';
  }
  function adimBul(S, yol) { const p = yol.split('.').slice(1).map(Number); let L = S.adimlar, a = null; for (const i of p) { a = L[i]; L = a && a.alt || []; } return a; }

  // ---------- soru ----------
  function soruYap(S, kip) {
    const k = d.createElement('div');
    k.className = 'sa'; k.dataset.sa = S.id; k.dataset.tip = S.tip; if (S.acil) k.dataset.acil = '1';
    let govde = '';
    if (S.tip === 'mcq') govde = `<div class="sa-sec">${S.secenek.map((s, i) => `<button type="button" data-i="${i}">${s}</button>`).join('')}</div>`;
    else if (S.tip === 'dy') govde = `<div class="sa-sec sa-dy"><button type="button" data-i="1">Doğru</button><button type="button" data-i="0">Yanlış</button></div>`;
    else if (S.tip === 'sayi') govde = `<form class="sa-sayi"><input type="text" inputmode="decimal" aria-label="Cevabın" placeholder="Cevap">${S.birim ? `<span>${S.birim}</span>` : ''}<button type="submit">Kontrol</button></form>`;
    else if (S.tip === 'sira') govde = `<ol class="sa-sira">${S.secenek.map((s, i) => `<li data-i="${i}"><span>${s}</span><button type="button" data-y="-1" aria-label="Yukarı">↑</button><button type="button" data-y="1" aria-label="Aşağı">↓</button></li>`).join('')}</ol><button type="button" class="sa-sira-k">Kontrol</button>`;
    k.innerHTML = `<div class="sa-ust"><span class="sa-tip">${TIPAD[S.tip] || ''}</span>${S.acil && !kip ? '<span class="sa-acil-r" title="Acil kipte de çıkar">acil</span>' : ''}</div><p class="sa-soru">${S.soru}</p>${S.en ? `<p class="sa-en" lang="en">${S.en}</p>` : ''}${govde}<p class="sa-sonuc" role="status" hidden></p><div class="sa-coz" hidden>${adimlarHtml(S.adimlar || [], S.id)}<div class="sa-coz-ar"><button type="button" class="sa-sonraki">Sonraki adım ▶</button><button type="button" class="sa-hepsi">Hepsi</button></div>${S.izle && S.izle.length ? `<p class="sa-izle">İzle: ${S.izle.map((v) => `<a href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.ad)} ↗</a>`).join(' · ')}</p>` : ''}</div>`;
    const sonuc = k.querySelector('.sa-sonuc'), coz = k.querySelector('.sa-coz');
    if (S.tip === 'sira') {   // «Sırala»: ↑ ↓ düğmelerine ek olarak sürükleyerek (mobilde basılı tutup) sıralanır — ortak/yuzen.js AbSira; sıra kalıcı değil (anahtar yok)
      const ol = k.querySelector('.sa-sira'), sr = () => { try { if (window.AbSira && ol) window.AbSira.kur(ol, { oge: 'li', kimlik: (el) => el.dataset.i, yon: 'y' }); } catch (e) { /* ortak katman yoksa ↑ ↓ yeter */ } };
      if (window.AbSira) sr(); else d.addEventListener('abyuzen-hazir', sr, { once: true });
    }
    const ac = (dogru, dogruMetin) => {
      sonuc.hidden = false; sonuc.className = 'sa-sonuc ' + (dogru ? 'ok' : 'yok');
      sonuc.innerHTML = (dogru ? 'Doğru.' : 'Değil. Doğrusu: ' + dogruMetin) + (S.neden ? ' <span>' + S.neden + '</span>' : '');
      coz.hidden = false; k.classList.add('sa-cevapli'); mat(sonuc); kalan();
    };
    const kalan = () => { const g = coz.querySelectorAll(':scope > .sa-adim > li[hidden]').length; coz.querySelector('.sa-coz-ar').hidden = g === 0; };
    k.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.closest('.sa-sec') && !k.classList.contains('sa-cevapli')) {
        const i = +b.dataset.i, dg = S.tip === 'dy' ? (S.dogru ? 1 : 0) : S.dogru;
        b.classList.add(i === dg ? 'ok' : 'yok'); const db = k.querySelector(`.sa-sec [data-i="${dg}"]`); if (db) db.classList.add('ok');
        ac(i === dg, S.tip === 'dy' ? (S.dogru ? 'Doğru' : 'Yanlış') : S.secenek[dg]); return;
      }
      if (b.dataset.y) { const li = b.closest('li'), y = +b.dataset.y; if (y < 0 && li.previousElementSibling) li.parentNode.insertBefore(li, li.previousElementSibling); else if (y > 0 && li.nextElementSibling) li.parentNode.insertBefore(li.nextElementSibling, li); return; }
      if (b.classList.contains('sa-sira-k')) { const o = [...k.querySelectorAll('.sa-sira li')].map((x) => +x.dataset.i); ac(o.join() === S.dogru.join(), S.dogru.map((i) => S.secenek[i].replace(/<[^>]+>/g, '')).join(' → ')); return; }
      if (b.classList.contains('sa-sonraki')) { const h = coz.querySelector(':scope > .sa-adim > li[hidden]'); if (h) h.hidden = false; kalan(); return; }
      if (b.classList.contains('sa-hepsi')) { coz.querySelectorAll(':scope > .sa-adim > li[hidden]').forEach((x) => { x.hidden = false; }); kalan(); return; }
      if (b.dataset.saAdim) { const a = adimBul(S, b.dataset.saAdim); if (a) pencereAc(a, (kip ? 'acil-' : '') + b.dataset.saAdim); }
    });
    k.addEventListener('submit', (e) => {
      e.preventDefault(); if (k.classList.contains('sa-cevapli')) return;
      const v = parseFloat(String(k.querySelector('input').value).replace(',', '.'));
      const tol = S.tol == null ? 0.02 : S.tol, dg = Number.isFinite(v) && Math.abs(v - S.dogru) <= Math.abs(S.dogru) * tol + 1e-9;
      ac(dg, String(S.dogru).replace('.', ',') + (S.birim ? ' ' + S.birim : ''));
    });
    mat(k);
    return k;
  }

  // ---------- kur ----------
  let VERI = null, ACILK = null;
  function kur(veri, kok) {
    VERI = veri; css();
    for (const S of veri.sorular || []) {
      const yer = S.yer ? d.querySelector(S.yer) : kok;
      if (!yer || yer.querySelector(`:scope > .sa[data-sa="${S.id}"]`)) continue;
      const k = soruYap(S, false), onceki = yer.querySelectorAll(':scope > .sa'), bas = yer.querySelector(':scope > h2');
      if (onceki.length) onceki[onceki.length - 1].after(k); else if (bas) bas.after(k); else yer.prepend(k);
      if (S.kapat) { // konu anlatımını derine indir: öz → detay → derin
        const det = d.createElement('details'); det.className = 'sa-derin';
        det.innerHTML = '<summary>Konu anlatımı · derin</summary>';
        let n = k.nextSibling; while (n) { const s = n.nextSibling; if (!(n.classList && n.classList.contains('sa'))) det.appendChild(n); n = s; }
        k.after(det);
      }
    }
    dugme();
    if (oku('sa:acil') === '1') acil(true);
  }
  function dugme() {
    if (d.querySelector('.sa-acil-d') || !(VERI.sorular || []).some((s) => s.acil)) return;
    const b = d.createElement('button'); b.type = 'button'; b.className = 'sa-acil-d'; b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<span aria-hidden="true">⚡</span> Acil kip'; b.title = 'Sınav yarın: yalnız bilinmesi şart sorular, tipe göre sıralı';
    b.addEventListener('click', () => acil(!H.classList.contains('sa-acil-on')));
    const ana = d.querySelector('main') || d.body; ana.prepend(b);
  }
  function acil(v) {
    if (v === undefined) return H.classList.contains('sa-acil-on');
    H.classList.toggle('sa-acil-on', !!v); yaz('sa:acil', v ? '1' : null);
    const b = d.querySelector('.sa-acil-d'); if (b) b.setAttribute('aria-pressed', String(!!v));
    if (v && !ACILK) {
      ACILK = d.createElement('section'); ACILK.className = 'sa-acil-liste';
      const L = (VERI.sorular || []).concat(VERI.acil || []).filter((s) => s.acil);
      L.sort((a, b) => TIPSIRA.indexOf(a.tip) - TIPSIRA.indexOf(b.tip));
      ACILK.innerHTML = `<h2>Acil kip · ${L.length} soru</h2><p class="sa-acil-not">Yalnız bilinmesi şart olanlar; tipe göre: doğru-yanlış → çoktan seçmeli → sayı → sıralama.</p>`;
      let tip = '';
      for (const S of L) { if (S.tip !== tip) { tip = S.tip; const h = d.createElement('h3'); h.textContent = TIPAD[tip]; ACILK.appendChild(h); } ACILK.appendChild(soruYap(S, true)); }
      (d.querySelector('.sa-acil-d') || d.body.firstChild).after(ACILK);
    }
    if (ACILK) ACILK.hidden = !v;
    return !!v;
  }
  function basla() {
    const j = d.getElementById('sa-veri');
    if (j) { try { kur(JSON.parse(j.textContent), d.querySelector('main') || d.body); } catch (e) { console.warn('soru-anlat: JSON okunamadı', e); } return; }
    const k = d.querySelector('.sa-kok[data-sa-src]');
    if (k) fetch(new URL(k.dataset.saSrc, location.href)).then((r) => r.json()).then((v) => kur(v, k)).catch((e) => console.warn('soru-anlat:', e));
  }
  window.AbSoruAnlat = { kur, acil };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', basla, { once: true }); else basla();
})();
