// Atmosfer Akademisi · «▶ Adım adım izle» köprüsü (soru-cozum/ortak/cik-kopru.js, 19 Ara 2026).
// Eski biçimli çözüm sayfalarında her sorunun yanına, o sorunun «Çıkarım izle» karşılığına giden düğmeyi ekler.
// Hedefler soru-cozum/<ders>/cikarim-izle/kopru.json'da (üreteç: ereader-studio/tools/sc_sinav/cikarim_izle/kopru_uret.py;
// yalnız sayfa türü + soru kimliği + konu / adım). Bağ biçimi: <ders>/cikarim-izle/#/<konu>/<adım> (adım 1'den).
// Sayfa çizildikten sonra çalışır (parolalı sayfalarda kilit açılınca gelen içerik de MutationObserver ile yakalanır).
// Ayrıca çözüm kitabının açılışına (302E, 342E) CFD sayfasındaki gibi büyük giriş kartları koyar.
(() => {
  'use strict';
  if (window.__cikKopru) return; window.__cikKopru = 1;
  const d = document, me = d.currentScript && d.currentScript.src;
  if (!me) return;
  const KOK = new URL('../../', me);   // site kökü (bu dosya soru-cozum/ortak/ altında)
  let yer = decodeURIComponent(location.pathname);
  const kp = decodeURIComponent(KOK.pathname);
  if (!yer.startsWith(kp)) return;
  yer = yer.slice(kp.length).replace(/index\.html$/, '');
  const TUR = [
    [/^soru-cozum\/(mto302e)\/sc2\/$/, 'sc2'],
    [/^soru-cozum\/(mto302e)\/harita\/odev\/$/, 'odev'],
    [/^soru-cozum\/(mto302e)\/harita\/$/, 'harita'],
    [/^soru-cozum\/(mto302e)\/bloklar-hodograf\/$/, 'bh'],
    [/^soru-cozum\/(mto342e)\/hazirlik\/$/, 'hazirlik'],
    [/^soru-cozum\/(mto302e|mto342e)\/(?:calis|kesif)\/$/, 'banka'],
    [/^soru-cozum\/(mto302e|mto342e)\/$/, 'kitap'],
    [/^(sinoptik-brifing)\/$/, 'brifing'],
  ];
  let ders = '', tur = '';
  for (const [r, t] of TUR) { const m = r.exec(yer); if (m) { ders = m[1] === 'sinoptik-brifing' ? 'mto302e' : m[1]; tur = t; break; } }
  if (!tur) return;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CSS = `.ck-izle{display:inline-flex;flex-direction:column;justify-content:center;gap:2px;box-sizing:border-box;min-height:44px;max-width:100%;margin:8px 0;padding:8px 14px;border:2px solid #b42318;border-radius:10px;background:#fff5f4;color:#b42318;text-decoration:none;font:inherit;line-height:1.25;text-align:left;text-transform:none;letter-spacing:normal;white-space:normal;cursor:pointer}
.ck-izle b{font-size:16px;font-weight:700;color:#b42318}
.ck-izle span{font-size:13.5px;color:#5a6370;overflow-wrap:anywhere}
.ck-izle:hover,.ck-izle:focus-visible{background:#ffe9e6;border-color:#8f1c13}
.ck-izle.ck-kucuk{min-height:36px;margin:6px 0 2px;padding:5px 10px;border-width:1px;border-color:#f0c7c3}
.ck-izle.ck-kucuk b{font-size:14.5px}
@media (pointer:coarse){.ck-izle.ck-kucuk{min-height:44px}}
.ck-satir{margin:8px 0 10px}
@media print{.ck-izle,.ck-giris{display:none!important}}`;
  function stil() {
    if (d.getElementById('ck-stil')) return;
    const s = d.createElement('style'); s.id = 'ck-stil'; s.textContent = CSS; (d.head || d.documentElement).appendChild(s);
  }

  // ---------- giriş kartları (çözüm kitabı açılışı; CFD açılışındaki «vize-bag» kartlarıyla aynı görünüş) ----------
  const GIRIS = {
    mto302e: [
      ['k', 'cikarim-izle/', '▶ Çıkarım izle · soru tipleri adım adım →', 'SYNOP, istasyon modeli, izobar, cephe, adveksiyon, trof, kalınlık, jet, kararlılık, harita ödevi: tahtada çiziliyormuş gibi adım adım; aşağıdaki her sorunun yanındaki «▶ Adım adım izle» düğmesi buraya götürür'],
      ['s', 'harita/odev/', '🗺 Harita ödevi adım adım →', '5 gerçek harita (yer, 850, 700, 500, 300 hPa): her adımda haritanın neresine bakılacağı; her haritada ▶ adım adım izle'],
      ['m', 'sc2/', '◆ Soru çözümü 2 · 23 soru →'],
      ['m', 'calis/#deneme', '🎯 Deneme sınavı →'],
    ],
    mto342e: [
      ['k', 'cikarim-izle/', '▶ Çıkarım izle · soru tipleri adım adım →', 'Kuru kaldırma, kaldırma kuvveti, Kelvin, Köhler, CCN, tohumlama, bulut türleri, kararlılık + CAPE, Bergeron, sis, föhn: tahtada çiziliyormuş gibi adım adım; aşağıdaki her sorunun yanındaki «▶ Adım adım izle» düğmesi buraya götürür'],
      ['s', 'hazirlik/', '✎ 2. vize hazırlığı →', 'Konu konu sorular ve çözümler; çözümün yanında ▶ adım adım izle'],
      ['m', '../../bulut-fizigi-rehberi/', '🧭 Proje rehberi adım adım →'],
      ['m', 'calis/#deneme', '🎯 Deneme sınavı →'],
    ],
  };
  function giris() {
    const L = GIRIS[ders], bas = d.querySelector('header.ust#ust');
    if (!L || !bas || bas.querySelector('.vize-bag, .ck-giris')) return;
    const h1 = bas.querySelector('h1'); if (!h1) return;
    const kap = d.createElement('div'); kap.className = 'ck-giris';
    const ST = {
      k: ['display:block;max-width:640px;padding:12px 16px;border:2px solid #b42318;border-radius:12px;text-decoration:none;color:#b42318', '1.15em', 'margin:8px 0 10px'],
      s: ['display:block;max-width:640px;padding:10px 16px;border:2px solid #1b1f24;border-radius:12px;text-decoration:none;color:#1b1f24', '1.1em', 'margin:0 0 10px'],
    };
    let mavi = '';
    for (const [t, href, ad, alt] of L) {
      if (t === 'm') { mavi += `<a href="${esc(href)}" style="display:inline-block;padding:6px 12px;margin:0 8px 8px 0;border:1px solid #1f5fbf;border-radius:10px;text-decoration:none">${esc(ad)}</a>`; continue; }
      const [s, fs, m] = ST[t];
      kap.insertAdjacentHTML('beforeend', `<p class="vize-bag" style="${m}"><a href="${esc(href)}" style="${s}"><b style="font-size:${fs}">${esc(ad)}</b><br><span style="color:#5a6370;font-size:.9em">${esc(alt)}</span></a></p>`);
    }
    if (mavi) kap.insertAdjacentHTML('beforeend', `<p class="vize-bag" style="margin:0 0 14px">${mavi}</p>`);
    h1.after(kap);
  }

  // ---------- köprü düğmeleri ----------
  let K = null;   // kopru.json
  const bag = (k) => new URL(`soru-cozum/${ders}/cikarim-izle/#/${k[0]}/${k[1]}`, KOK).href;
  function dugme(k, kucuk) {
    const a = d.createElement('a');
    a.className = 'ck-izle' + (kucuk ? ' ck-kucuk' : '');
    a.href = bag(k);
    if (tur === 'banka') { a.target = '_blank'; a.rel = 'noopener'; }
    a.dataset.ck = k[0] + '/' + k[1];
    yaz(a, k);
    return a;
  }
  function yaz(a, k) {
    const ko = (K.konu && K.konu[k[0]]) || {};
    const alt = (ko.ad ? ko.ad + ' · ' : '') + (k[2] ? 'adım ' + k[1] : 'bu tipin adım adım çözümü');
    a.href = bag(k); a.dataset.ck = k[0] + '/' + k[1];
    a.innerHTML = `<b>▶ Adım adım izle</b><span>${esc(alt)}</span>`;
    a.title = 'Çıkarım izle: ' + (ko.ad || k[0]) + (k[2] ? ', adım ' + k[1] : '');
  }
  const satir = (k, kucuk) => { const p = d.createElement('p'); p.className = 'ck-satir'; p.appendChild(dugme(k, kucuk)); return p; };
  const S = () => (K.sayfa && K.sayfa[tur === 'bh' ? 'bh-izle' : tur]) || {};

  const ISLE = {
    sc2() {   // section.soru#sN (soru metni açık; çözüm parolalı)
      const M = S();
      d.querySelectorAll('section.soru[id^="s"]:not([data-ck])').forEach((sec) => {
        sec.dataset.ck = '1';
        const k = M[sec.id.slice(1)]; if (!k) return;
        const yerI = sec.querySelector(':scope > button.ac') || sec.querySelector(':scope > .coz');
        const p = satir(k); if (yerI) yerI.before(p); else sec.appendChild(p);
      });
    },
    kitap() {   // article.soru#sN · başlığın altına
      const M = S();
      d.querySelectorAll('article.soru[id]:not([data-ck])').forEach((ar) => {
        ar.dataset.ck = '1';
        const k = M[ar.id]; if (!k) return;
        const h = ar.querySelector(':scope > header'); const p = satir(k);
        if (h) h.after(p); else ar.prepend(p);
      });
    },
    hazirlik() {   // soru-anlat kartı .sa[data-sa] · üst satırın altına
      const M = S();
      d.querySelectorAll('.sa[data-sa]:not([data-ck])').forEach((el) => {
        el.dataset.ck = '1';
        const k = M[el.dataset.sa]; if (!k) return;
        const u = el.querySelector(':scope > .sa-ust'), p = satir(k, true);
        if (u) u.after(p); else el.prepend(p);
      });
    },
    harita() { ISLE.hazirlik(); },
    banka() {   // sınav atölyesi: sonuç açılınca «Neden?» alanının altına küçük bağ
      const M = S();
      d.querySelectorAll('article.sv-kart[data-id]').forEach((ar) => {
        const k = M[ar.dataset.id]; if (!k) return;
        const son = ar.querySelector('.sv-sonuc');
        if (!son || son.hidden || son.querySelector('.ck-izle')) return;
        const hedef = son.querySelector('.sv-acik') || son;
        const alt = son.querySelector(':scope > .sv-s-alt'), p = satir(k, true);
        if (hedef === son && alt) alt.before(p); else hedef.appendChild(p);
      });
    },
    odev() {   // 5 harita sekmesi: seçili haritanın düğmesi adım listesinin üstünde
      const M = (K.sayfa && K.sayfa.odev) || {}, ad = d.getElementById('adimlar'), sek = d.getElementById('sekme');
      if (!ad || !sek) return;
      const bt = sek.querySelectorAll('button'), i = [].findIndex.call(bt, (b) => b.getAttribute('aria-selected') === 'true');
      const k = M[['yer', '850', '700', '500', '300'][i < 0 ? 0 : i]]; if (!k) return;
      let p = d.getElementById('ck-odev');
      if (!p) { p = satir(k); p.id = 'ck-odev'; ad.before(p); }
      const a = p.querySelector('.ck-izle');
      if (a.dataset.ck !== k[0] + '/' + k[1] || a.dataset.h !== String(i)) { yaz(a, k); a.dataset.h = String(i); }
    },
    bh() {   // hodograf oynatıcısı: «▶ Adım adım izle» o anki adımın çıkarım-izle karşılığına; blok bölümleri ayrı
      const M = S(), B = (K.sayfa && K.sayfa['bh-blok']) || {};
      const gez = d.querySelector('#hodograf .bh-gez'), say = d.getElementById('say');
      if (gez) {
        const n = say && (/(\d+)\s*\/\s*\d+/.exec(say.textContent) || [])[1];
        const k = (n && M[n]) || ['s3hodograf', 1, 0];
        let p = d.getElementById('ck-bh');
        if (!p) { p = satir(k); p.id = 'ck-bh'; gez.before(p); }
        const a = p.querySelector('.ck-izle');
        if (a.dataset.ck !== k[0] + '/' + k[1]) yaz(a, k);
      }
      for (const id of Object.keys(B)) {
        const sec = d.getElementById(id); if (!sec || sec.dataset.ck) continue;
        sec.dataset.ck = '1';
        const h = sec.querySelector(':scope > h2'); const p = satir(B[id]);
        if (h) h.after(p); else sec.prepend(p);
      }
    },
    brifing() {   // sinoptik-brifing «Soru çözümleri» sahnesi: tek soru görünür (.sc-soru, «Soru N»); soru değişince yeniden çizilir
      const M = S();
      d.querySelectorAll('#soru-cozum-sahne .sc-soru:not([data-ck])').forEach((el) => {
        el.dataset.ck = '1';
        const et = el.querySelector('.kd-et'), n = et && (/Soru\s*(\d+)/.exec(et.textContent) || [])[1];
        const k = n && M['s' + n]; if (!k) return;
        el.appendChild(satir(k));
      });
    },
  };

  let bekle = 0;
  function tara() { bekle = 0; try { if (tur === 'kitap') giris(); if (K) ISLE[tur](); } catch (e) { if (window.console) console.warn('cik-kopru', e); } }
  const sirala = () => { if (!bekle) bekle = setTimeout(tara, 120); };
  function basla() {
    stil(); tara();
    new MutationObserver((ml) => {
      for (const m of ml) { if (m.target && m.target.closest && m.target.closest('.ck-izle, .ck-satir, .ck-giris')) continue; sirala(); return; }
    }).observe(d.body, { childList: true, subtree: true, characterData: tur === 'bh', attributes: tur === 'odev' || tur === 'banka', attributeFilter: tur === 'odev' ? ['aria-selected'] : tur === 'banka' ? ['hidden'] : undefined });
  }
  fetch(new URL(`soru-cozum/${ders}/cikarim-izle/kopru.json`, KOK).href, { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null)).catch(() => null)
    .then((j) => { K = j && j.sayfa ? j : null; if (d.body) basla(); else d.addEventListener('DOMContentLoaded', basla, { once: true }); });
})();
