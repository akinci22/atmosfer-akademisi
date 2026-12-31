/* ortak/hazirlik.js — HAZIRLIK HARİTASI + HIZLI TUR (3 Ara 2026). Sınav odaklı ders sayfası:
   konu konu çıkma olasılığı, «bilmeden girme» maddeleri, soru → adım adım çözüm (ortak/soru-anlat.js), ve çözdükçe dolan hazırlık haritası.
   Sayfada: <div id="hz-kok" data-src="veri.json" data-ders="mto316"></div> + soru-anlat.js (defer) + bu dosya (defer, ondan SONRA).
   veri.json: { v, ders, baslik, konular:[{id, ad, en, hafta[], olasilik, gerekce, hizli_tur, soru_tipleri[], bilmeden_girme[],
                fark[{ile,tr,en}], formuller[TeX], sorular[id]}], sorular:[soru-anlat sorusu + konu, olasilik, ne_istiyor, yol] }
   Depo (yalnız bu tarayıcıda): localStorage ab:hazirlik = { <ders>: { s: {<soru id>: {d:0|1, n, t}}, b: {<konu>.<i>: 1}, g: {<konu>: 1} } }.
   Dış kanca: window.AbHazirlik { veri, durum(), sifirla() }. */
(function () {
  'use strict';
  if (window.AbHazirlik) return;
  const d = document, H = d.documentElement;
  const BETIK = d.currentScript;
  const KOK = new URL('..', BETIK && BETIK.src ? BETIK.src : location.href).href;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DEPO = 'ab:hazirlik';
  const OL = { yuksek: ['Yüksek', 3], orta: ['Orta', 2], dusuk: ['Düşük', 1] };
  let V = null, DERS = 'ders', D = null, kok = null;

  // ---------- depo ----------
  function oku() { try { return JSON.parse(localStorage.getItem(DEPO) || '{}') || {}; } catch (e) { return {}; } }
  function yaz() { try { const t = oku(); t[DERS] = D; localStorage.setItem(DEPO, JSON.stringify(t)); } catch (e) { /* kapalı */ } }

  // ---------- simgeler (her konu bir görselle temsil edilir) ----------
  const S = {
    yagis: '<path d="M14 26a8 8 0 0 1 1-16 11 11 0 0 1 20 3 7 7 0 0 1 1 13z"/><path d="M17 31l-2 5M25 31l-2 5M33 31l-2 5M21 39l-2 5M29 39l-2 5"/>',
    egri: '<path d="M6 42h36M6 42V6"/><path d="M10 10c4 18 10 24 30 28"/><path d="M10 18c5 12 12 17 30 21" opacity=".55"/>',
    poligon: '<path d="M8 12l14-6 18 8 2 18-12 10-18-4-6-14z"/><path d="M22 6l2 16 18-8M24 22l-6 22M24 22l-18-2M24 22l18 10"/><circle cx="24" cy="22" r="2.4"/>',
    olcer: '<path d="M16 8h16v6l-4 4v22H20V18l-4-4z"/><path d="M20 30h8M20 36h8"/><path d="M12 44h24"/>',
    tepe: '<path d="M6 42h36M6 42V6"/><path d="M8 40l8-6 6 2 6-22 5 18 9 4"/><path d="M28 14V6M25 9l3-3 3 3"/>',
    kar: '<path d="M24 6v36M8 15l32 18M8 33l32-18"/><path d="M20 9l4 4 4-4M20 39l4-4 4 4M9 20l5-1-1-5M39 28l-5 1 1 5"/>',
    gunes: '<circle cx="24" cy="16" r="6"/><path d="M24 4v3M24 25v3M12 16h3M33 16h3M15.5 7.5l2 2M30.5 22.5l2 2M15.5 24.5l2-2M30.5 9.5l2-2"/><path d="M6 36c4-3 8-3 12 0s8 3 12 0 8-3 12 0M6 43c4-3 8-3 12 0s8 3 12 0 8-3 12 0"/>',
    hazne: '<path d="M6 16h10l4 26H6z"/><path d="M20 26h22M20 32h22M20 38h22"/><path d="M28 10v10M24 16l4 4 4-4"/>',
    kurak: '<circle cx="34" cy="12" r="5"/><path d="M4 30h40M8 30l6 12M18 30l-2 8 6 4M30 30l4 6-4 6M40 30l-4 12"/>',
    dag: '<path d="M4 40l12-20 8 10 6-12 14 22z"/><path d="M14 40c4-6 6-10 10-10s6 6 12 10" opacity=".55"/>',
    sizma: '<path d="M4 16h40"/><path d="M4 26h40M4 36h40" opacity=".45"/><path d="M14 6v20M10 22l4 4 4-4M30 6v28M26 30l4 4 4-4"/>',
    hidrograf: '<path d="M6 42h36M6 42V6"/><path d="M8 40c6 0 8-26 14-26s10 20 20 24"/><path d="M10 8h3v6h-3zM15 8h3v10h-3zM20 8h3v4h-3z"/>',
    model: '<rect x="4" y="8" width="12" height="9" rx="2"/><rect x="32" y="8" width="12" height="9" rx="2"/><rect x="18" y="31" width="12" height="9" rx="2"/><path d="M10 17l10 14M38 17L28 31M16 12h16"/>',
    frekans: '<path d="M6 42h36M6 42V6"/><path d="M8 38C14 30 22 22 40 10"/><circle cx="12" cy="34" r="1.8"/><circle cx="18" cy="28" r="1.8"/><circle cx="24" cy="23" r="1.8"/><circle cx="31" cy="17" r="1.8"/><circle cx="37" cy="12" r="1.8"/>',
  };
  const ESLE = [[/idf|horton-radar|siddet/, 'egri'], [/alansal|thiessen/, 'poligon'], [/olcer|cift-kutle/, 'olcer'], [/pmp|hershfield|zarf/, 'tepe'],
    [/kar|swe/, 'kar'], [/buhar|et-|tava/, 'gunes'], [/hazne|butce/, 'hazne'], [/kurak|spi/, 'kurak'], [/dem|cbs|havza-ayir/, 'dag'],
    [/sizma|phi|scs/, 'sizma'], [/hidrograf|rasyonel/, 'hidrograf'], [/hec|model|kalibr/, 'model'], [/taskin|frekans|gumbel|risk/, 'frekans'], [/yagis/, 'yagis']];
  const SK = {}; // konu id → veri.json'daki simge anahtarı (k.simge); yoksa ESLE düzenli ifadeleri
  const simge = (id, ek = '') => { const k = SK[id] && S[SK[id]] ? SK[id] : (ESLE.find(([r]) => r.test(id)) || [0, 'yagis'])[1]; return `<svg class="hz-simge${ek}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${S[k]}</svg>`; };
  // Sayfanın ana görseli: üstte yağış çubukları (hiyetograf), altta akış eğrisi (hidrograf) — dersin özü tek resimde
  const KAPAK = `<svg class="hz-kapak" viewBox="0 0 320 150" role="img" aria-label="Yağıştan akışa: hiyetograf ve hidrograf">
<g fill="currentColor" opacity=".35">${[18, 34, 52, 40, 22, 12].map((h, i) => `<rect x="${40 + i * 20}" y="10" width="14" height="${h}" rx="2"/>`).join('')}</g>
<path d="M30 140h276M30 140V70" stroke="currentColor" stroke-width="1.6" fill="none" opacity=".6"/>
<path d="M32 136c40 0 52-2 70-24s30-44 44-44 34 40 70 58 50 10 86 10" stroke="var(--hz-vurgu)" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M32 136c40 0 52-2 70-6s60-8 90-6 70 6 110 6" stroke="currentColor" stroke-width="1.6" fill="none" stroke-dasharray="5 5" opacity=".55"/>
<text x="196" y="30" font-size="11" fill="currentColor" opacity=".75">yağış (mm/sa)</text><text x="176" y="84" font-size="11" fill="currentColor" opacity=".75">debi Q (m³/s)</text>
<text x="210" y="128" font-size="10" fill="currentColor" opacity=".6">taban akışı</text></svg>`;

  // ---------- hesap ----------
  function konuDurum(k) {
    const ids = k.sorular || [];
    let cev = 0, dog = 0, yan = 0;
    for (const id of ids) { const s = D.s[id]; if (!s) continue; cev++; if (s.d) dog++; else yan++; }
    const n = ids.length || 1;
    const durum = cev === 0 ? ['bas', 'Başlamadın'] : yan ? ['tek', 'Tekrar et'] : cev === ids.length ? ['haz', 'Hazır'] : ['dev', 'Devam'];
    const ag = (OL[k.olasilik] || OL.orta)[1];
    return { cev, dog, yan, n: ids.length, oran: dog / n, durum, oncelik: ag * (1 - dog / n) + (yan ? 0.6 : 0) };
  }
  function bilSay() { let n = 0, t = 0; for (const k of V.konular) (k.bilmeden_girme || []).forEach((_, i) => { t++; if (D.b[k.id + '.' + i]) n++; }); return [n, t]; }

  // ---------- çizim ----------
  function ozetCiz() {
    const yer = kok.querySelector('.hz-ozet-ic'); if (!yer) return;
    const tum = V.konular.map((k) => [k, konuDurum(k)]);
    const sCev = tum.reduce((a, [, x]) => a + x.cev, 0), sDog = tum.reduce((a, [, x]) => a + x.dog, 0), sN = V.sorular.length;
    const hazir = tum.filter(([, x]) => x.durum[0] === 'haz').length;
    const once = tum.filter(([, x]) => x.durum[0] !== 'haz').sort((a, b) => b[1].oncelik - a[1].oncelik).slice(0, 3);
    const [bn, bt] = bilSay();
    yer.innerHTML = `<h2>Hazırlık haritan</h2>
<ul class="hz-sayilar"><li><b>${sCev}</b>/${sN}<span>soru çözüldü</span></li><li><b>${sDog}</b><span>doğru</span></li><li><b>${hazir}</b>/${V.konular.length}<span>konu hazır</span></li><li><b>${bn}</b>/${bt}<span>«girmeden bil» işaretli</span></li></ul>
<div class="hz-dug"><button type="button" class="hz-tur-ac">⚡ Hızlı tur <span>${V.konular.length} konu · 10–15 dk</span></button><a class="hz-ilk" href="#k-${esc(once[0] ? once[0][0].id : V.konular[0].id)}">Sıradaki konuya git →</a></div>
${once.length ? `<h3>Önce bunlar</h3><ol class="hz-once">${once.map(([k, x]) => `<li><a href="#k-${esc(k.id)}">${simge(k.id, ' hz-k')}<span><b>${esc(k.ad)}</b><small>${OL[k.olasilik] ? 'Çıkma olasılığı ' + OL[k.olasilik][0].toLowerCase() : ''} · ${x.cev ? `${x.dog}/${x.n} doğru${x.yan ? ` · ${x.yan} yanlış` : ''}` : 'henüz çözülmedi'}</small></span></a></li>`).join('')}</ol>` : '<p class="hz-tamam">Bütün konular hazır görünüyor. Acil kiple son bir tur at.</p>'}`;
    const h = kok.querySelector('.hz-harita');
    h.innerHTML = tum.map(([k, x]) => `<a class="hz-kare hz-${x.durum[0]}" href="#k-${esc(k.id)}">${simge(k.id)}<b>${esc(k.ad)}</b><span class="hz-ol hz-ol-${esc(k.olasilik)}">${(OL[k.olasilik] || OL.orta)[0]}</span><span class="hz-cubuk" aria-hidden="true"><i style="width:${Math.round(x.oran * 100)}%"></i></span><small>${x.durum[1]} · ${x.dog}/${x.n}</small></a>`).join('');
    for (const k of V.konular) { const e = kok.querySelector(`#k-${CSS.escape(k.id)} .hz-k-durum`); if (e) { const x = konuDurum(k); e.className = 'hz-k-durum hz-' + x.durum[0]; e.textContent = `${x.durum[1]} · ${x.dog}/${x.n} doğru`; } }
  }

  // konu şekli: veri.json'da k.sekil = {svg, yazi} (üretici betikten gelen satır içi SVG; dış girdi değil)
  const sekilHtml = (k, ek = '') => k.sekil && k.sekil.svg ? `<figure class="hz-sekil${ek}">${k.sekil.svg}${k.sekil.yazi && !ek ? `<figcaption>${esc(k.sekil.yazi)}</figcaption>` : ''}</figure>` : '';
  const tabloHtml = (t) => `<div class="hz-tablo" tabindex="0"><table><thead><tr>${(t.bas || []).map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${(t.sat || []).map((r) => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  function konuHtml(k) {
    const bil = (k.bilmeden_girme || []).map((m, i) => `<li><label><input type="checkbox" data-bil="${esc(k.id)}.${i}"${D.b[k.id + '.' + i] ? ' checked' : ''}><span>${esc(m)}</span></label></li>`).join('');
    const fark = (k.fark || []).map((f) => `<li><b>${esc(f.ile)}</b><span>${esc(f.tr)}</span>${f.en ? `<em lang="en">${esc(f.en)}</em>` : ''}</li>`).join('');
    const form = (k.formuller || []).map((t) => `<div class="hz-f">$$${t}$$</div>`).join('');
    return `<section class="hz-konu" id="k-${esc(k.id)}">
<header class="hz-k-bas">${simge(k.id, ' hz-k-buyuk')}<div><h2>${esc(k.ad)}</h2>${k.en ? `<p class="hz-en" lang="en">${esc(k.en)}</p>` : ''}
<p class="hz-cipler"><span class="hz-ol hz-ol-${esc(k.olasilik)}">Çıkma olasılığı: ${(OL[k.olasilik] || OL.orta)[0]}</span>${(k.hafta || []).length ? `<span>Hafta ${k.hafta.join(', ')}</span>` : ''}<span class="hz-k-durum"></span></p></div></header>
<p class="hz-tur-m">${esc(k.hizli_tur)}</p>
${sekilHtml(k)}
${k.gerekce ? `<p class="hz-gerekce"><b>Neden önemli:</b> ${esc(k.gerekce)}</p>` : ''}
${k.tablo ? tabloHtml(k.tablo) : ''}
${bil ? `<div class="hz-bil"><h3>${esc(k.bil_baslik || 'Bilmeden girme')}</h3><ul>${bil}</ul></div>` : ''}
${(k.yontem || []).length ? `<details class="hz-ac" open><summary>Adım adım (elle)</summary><ol class="hz-yontem">${k.yontem.map((y) => Array.isArray(y) ? `<li><b>${esc(y[0])}</b> ${esc(y[1])}</li>` : `<li>${esc(y)}</li>`).join('')}</ol></details>` : ''}
${(k.uyari || []).length ? `<div class="hz-uyari"><h3>Puan kaybettiren sık hatalar</h3><ul>${k.uyari.map((u) => `<li>${esc(u)}</li>`).join('')}</ul></div>` : ''}
${form ? `<details class="hz-ac"><summary>Formüller (${k.formuller.length})</summary>${form}</details>` : ''}
${(k.soru_tipleri || []).length ? `<details class="hz-ac"><summary>Bu konudan gelen soru tipleri (${k.soru_tipleri.length})</summary><ul>${k.soru_tipleri.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></details>` : ''}
${fark ? `<details class="hz-ac"><summary>Karıştırılanlar (${k.fark.length})</summary><ul class="hz-fark">${fark}</ul></details>` : ''}
<h3 class="hz-s-bas">Sorular <small>önce cevapla, sonra çözüm adım adım açılır</small></h3><div class="hz-sorular"></div></section>`;
  }

  // ---------- hızlı tur ----------
  let TUR = null, turI = 0;
  function turSira() { return V.konular.slice().sort((a, b) => (OL[b.olasilik] || OL.orta)[1] - (OL[a.olasilik] || OL.orta)[1]); }
  function turAc(i) {
    const L = turSira(); turI = Math.max(0, Math.min(L.length - 1, i)); const k = L[turI];
    if (!TUR) {
      TUR = d.createElement('div'); TUR.className = 'hz-tur'; TUR.setAttribute('role', 'dialog'); TUR.setAttribute('aria-modal', 'true'); TUR.setAttribute('aria-label', 'Hızlı tur');
      TUR.addEventListener('click', (e) => {
        const b = e.target.closest('button,a'); if (!b) { if (e.target === TUR) turKapat(); return; }
        if (b.dataset.y) turAc(turI + +b.dataset.y); else if (b.classList.contains('hz-kapat')) turKapat(); else if (b.classList.contains('hz-git')) turKapat();
      });
      d.addEventListener('keydown', (e) => { if (!TUR || TUR.hidden) return; if (e.key === 'Escape') turKapat(); else if (e.key === 'ArrowRight') turAc(turI + 1); else if (e.key === 'ArrowLeft') turAc(turI - 1); });
      d.body.appendChild(TUR);
    }
    D.g[k.id] = 1; yaz();
    const acil = V.sorular.find((s) => s.konu === k.id && s.acil) || V.sorular.find((s) => s.konu === k.id);
    TUR.innerHTML = `<div class="hz-tur-k"><p class="hz-tur-say">Hızlı tur · ${turI + 1} / ${L.length}</p>
${simge(k.id, ' hz-k-buyuk')}<h2>${esc(k.ad)}</h2><p class="hz-cipler"><span class="hz-ol hz-ol-${esc(k.olasilik)}">Çıkma olasılığı: ${(OL[k.olasilik] || OL.orta)[0]}</span></p>
<p class="hz-tur-m">${esc(k.hizli_tur)}</p>
${sekilHtml(k, ' hz-sekil-k')}
${(k.bilmeden_girme || []).length ? `<h3>${esc(k.bil_baslik || 'Bilmeden girme')}</h3><ul>${k.bilmeden_girme.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}
${(k.soru_tipleri || []).length ? `<h3>Gelen soru tipleri</h3><ul>${k.soru_tipleri.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
${acil ? `<h3>Kendini dene</h3><p class="hz-tur-soru">${acil.soru}</p>` : ''}
<div class="hz-tur-ar"><button type="button" data-y="-1"${turI ? '' : ' disabled'}>‹ Önceki</button><a class="hz-git" href="#k-${esc(k.id)}">Bu konunun sorularına git</a><button type="button" data-y="1"${turI < L.length - 1 ? '' : ' disabled'}>Sonraki ›</button></div>
<button type="button" class="hz-kapat" aria-label="Kapat">×</button></div>`;
    TUR.hidden = false; H.classList.add('hz-tur-acik');
    mat(TUR); const f = TUR.querySelector('[data-y="1"]:not([disabled])') || TUR.querySelector('.hz-kapat'); if (f) f.focus({ preventScroll: true });
  }
  function turKapat() { if (TUR) TUR.hidden = true; H.classList.remove('hz-tur-acik'); ozetCiz(); }
  function mat(el) { const f = () => { try { window.renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false }); } catch (e) { /* yok */ } }; if (window.renderMathInElement) f(); else { let n = 0; const t = setInterval(() => { if (window.renderMathInElement || ++n > 40) { clearInterval(t); if (window.renderMathInElement) f(); } }, 150); } }

  // ---------- soru sonuçlarını izle (soru-anlat.js .sa-sonuc ok/yok) ----------
  function izle() {
    new MutationObserver((ml) => {
      let degisti = false;
      for (const m of ml) {
        const el = m.target; if (!el.classList || !el.classList.contains('sa-sonuc')) continue;
        const ok = el.classList.contains('ok'), yok = el.classList.contains('yok'); if (!ok && !yok) continue;
        const sa = el.closest('.sa'); if (!sa || !sa.dataset.sa) continue;
        const id = sa.dataset.sa, o = D.s[id] || { n: 0 };
        D.s[id] = { d: ok ? 1 : 0, n: (o.n || 0) + 1, t: Math.round(Date.now() / 1000) }; degisti = true;
      }
      if (degisti) { yaz(); ozetCiz(); }
    }).observe(kok.parentNode || d.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  // soru-anlat motorunun göstermediği alanlar: ne istiyor · yol · olasılık
  function soruEk() {
    for (const s of V.sorular) {
      const k = kok.querySelector(`.sa[data-sa="${CSS.escape(s.id)}"]`); if (!k || k.dataset.hz) continue; k.dataset.hz = '1';
      const ust = k.querySelector('.sa-ust');
      if (ust && s.olasilik) ust.insertAdjacentHTML('beforeend', `<span class="hz-ol hz-ol-${esc(s.olasilik)}" title="${esc(s.gerekce || '')}">${(OL[s.olasilik] || OL.orta)[0]} olasılık</span>`);
      const onceki = D.s[s.id]; if (ust && onceki) ust.insertAdjacentHTML('beforeend', `<span class="hz-gecmis hz-${onceki.d ? 'haz' : 'tek'}">${onceki.d ? 'Önceki denemen doğru' : 'Önceki denemen yanlış'}</span>`);
      const coz = k.querySelector('.sa-coz');
      if (coz && (s.ne_istiyor || s.yol)) coz.insertAdjacentHTML('afterbegin', `<div class="hz-ne">${s.ne_istiyor ? `<p><b>Ne istiyor?</b> ${s.ne_istiyor}</p>` : ''}${s.yol ? `<p><b>Yol:</b> ${s.yol}</p>` : ''}</div>`);
    }
  }

  function kur(veri) {
    V = veri; DERS = kok.dataset.ders || veri.ders || 'ders';
    if (V.simgeler) Object.assign(S, V.simgeler);
    for (const k of V.konular) if (k.simge) SK[k.id] = k.simge;
    D = Object.assign({ s: {}, b: {}, g: {} }, oku()[DERS] || {});
    const css = d.createElement('link'); css.rel = 'stylesheet'; css.href = KOK + 'ortak/hazirlik.css?v=2'; d.head.appendChild(css);
    kok.innerHTML = `<section class="hz-ozet"><figure class="hz-gorsel">${V.kapak || KAPAK}</figure><div class="hz-ozet-ic"></div></section>
<nav class="hz-harita" aria-label="Konular"></nav>${V.konular.map(konuHtml).join('')}
<p class="hz-not">İlerlemen yalnız bu tarayıcıda tutulur. <button type="button" class="hz-sifirla">İlerlemeyi sıfırla</button></p>`;
    kok.addEventListener('change', (e) => { const c = e.target.closest('input[data-bil]'); if (!c) return; if (c.checked) D.b[c.dataset.bil] = 1; else delete D.b[c.dataset.bil]; yaz(); ozetCiz(); });
    kok.addEventListener('click', (e) => {
      if (e.target.closest('.hz-tur-ac')) turAc(0);
      const z = e.target.closest('.hz-sifirla');
      if (z) { if (z.dataset.emin) { D = { s: {}, b: {}, g: {} }; yaz(); kok.querySelectorAll('input[data-bil]').forEach((c) => { c.checked = false; }); z.textContent = 'Sıfırlandı'; delete z.dataset.emin; ozetCiz(); } else { z.dataset.emin = '1'; z.textContent = 'Emin misin? Bir daha bas'; } }
    });
    const qs = V.sorular.map((s) => Object.assign({}, s, { yer: `#k-${CSS.escape(s.konu)} .hz-sorular` }));
    const bas = () => { window.AbSoruAnlat.kur({ v: 1, sorular: qs }, kok); soruEk(); izle(); ozetCiz(); mat(kok); yereGit(); };
    if (window.AbSoruAnlat) bas(); else { let n = 0; const t = setInterval(() => { if (window.AbSoruAnlat || ++n > 60) { clearInterval(t); if (window.AbSoruAnlat) bas(); } }, 100); }
  }

  // «#k-…» bağı: formüller, biçem dosyası ve yazı ailesi sonradan yerleşir, konu aşağı kayar. Yer oturana dek (en çok 5 sn) yeniden gidilir; kullanıcı dokununca bırakılır (31 Ara 2026).
  function yereGit() {
    let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    const h = id && d.getElementById(id); if (!h) return;
    let son = NaN, ayni = 0, n = 0, birak = false; const OL_ = ['wheel', 'touchstart', 'pointerdown', 'keydown'], bitir = () => { birak = true; OL_.forEach((t) => removeEventListener(t, bitir)); };
    OL_.forEach((t) => addEventListener(t, bitir, { passive: true }));
    const git = () => { if (birak) return; const y = Math.round(h.getBoundingClientRect().top + scrollY); if (y !== son) { son = y; ayni = 0; h.scrollIntoView(); } else ayni++; if (++n < 40 && ayni < 16) setTimeout(git, 125); else bitir(); };
    git();
  }
  function basla() {
    kok = d.getElementById('hz-kok'); if (!kok) return;
    // veri.json.kilit (yayıncı metni olan dersler): soru-cozum/ortak/kilit-ortak.js parola formu, anahtar atölyelerle ortak
    const src = kok.dataset.src || 'veri.json', u = new URL(src, location.href), geri = d.querySelector('.ust .geri');
    const al = /\.kilit$/.test(src)
      ? (window.akKilit ? window.akKilit.jsonAl(u.href, { iste: true, ad: d.title.split(' · ')[0], geri: geri ? geri.href : '', geriAd: geri ? geri.textContent : '' }) : Promise.reject(new Error('kilit-ortak.js yok')))
      : fetch(u).then((r) => r.json());
    al.then((v) => { if (!v) throw new Error('veri açılmadı'); kur(v); }).catch((e) => { kok.innerHTML = '<p>Veri yüklenemedi.</p>'; console.warn('hazirlik:', e); });
  }
  // ESZ2 · İZ B3 (3 Ara 2026; ANA-KURALLAR 19 · 27): üstteki «… soru çözümleri» dönüş bağı geri simgesi (yazı imleçle); alt site ortak
  // yardımcısı ../alt-ortak/cubuk.js (AbAltCubuk) yüklenir. Yoksa bağ olduğu gibi kalır.
  (window.__abAltOto = window.__abAltOto || []).push(['header.ust>.geri', 'simge', 'geri']);
  if (!window.AbAltCubuk && !d.getElementById('ab-alt-cubuk')) { const s = d.createElement('script'); s.id = 'ab-alt-cubuk'; s.src = KOK + 'alt-ortak/cubuk.js?v=b3d'; (d.head || H).appendChild(s); }
  window.AbHazirlik = { get veri() { return V; }, durum: () => V && V.konular.map((k) => [k.id, konuDurum(k)]), sifirla: () => { D = { s: {}, b: {}, g: {} }; yaz(); ozetCiz(); } };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', basla, { once: true }); else basla();
})();
