// Atmosfer Akademisi · konu medyası (soru-cozum/ortak/sinav-medya.js, 20 Ara 2026). Çıkarım izle sayfasında açık konunun
// (#/<id>/<adım>) podcastini, infografiğini, slaytlarını gösterir. Dosyalar medya/<ad>.kilit (sayfayla aynı AES-GCM anahtarı;
// sayfa açılınca akKilit.saklanan() ile çözülür), liste medya/medya.json. Liste yoksa hiçbir şey yapmaz.
(() => {
  'use strict';
  if (window.__akMedya) return; window.__akMedya = 1;
  const KOK = 'medya/', HIZ = 'ak-medya-hiz', KONUM = 'ak-medya-konum:';
  let liste = null, acik = false, cozulen = {};
  const css = `.akm{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147482000;font:14px/1.4 system-ui,sans-serif;max-width:min(420px,calc(100vw - 24px))}
.akm-d{border:0;border-radius:999px;padding:10px 16px;background:#1d4ed8;color:#fff;font:inherit;font-weight:650;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer}
.akm-p{margin-top:8px;background:#fff;color:#111827;border:1px solid #d1d5db;border-radius:14px;padding:12px;box-shadow:0 8px 24px rgba(0,0,0,.22);display:grid;gap:10px;max-height:70vh;overflow:auto}
.akm-p h4{margin:0;font-size:13px;color:#4b5563;font-weight:650}
.akm-b{border:1px solid #cbd5e1;background:#f8fafc;color:#111827;border-radius:10px;padding:9px 12px;font:inherit;text-align:left;cursor:pointer}
.akm-b:hover{background:#eef2ff}.akm audio{width:100%}
.akm-h{display:flex;gap:6px;flex-wrap:wrap}.akm-h button{border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:4px 9px;font:inherit;cursor:pointer}
.akm-h button[aria-pressed=true]{background:#1d4ed8;color:#fff;border-color:#1d4ed8}
.akm-a{color:#1d4ed8;font-weight:650}
.akm-o{position:fixed;inset:0;z-index:2147482100;background:rgba(15,23,42,.92);overflow:auto;padding:48px 12px 24px;text-align:center}
.akm-o img{max-width:100%;height:auto;background:#fff;border-radius:8px}
.akm-o button{position:fixed;top:10px;right:12px;border:0;border-radius:999px;padding:8px 14px;font:inherit;font-weight:650;cursor:pointer}
@media (prefers-color-scheme:dark){.akm-p{background:#111827;color:#e5e7eb;border-color:#374151}.akm-b{background:#1f2937;color:#e5e7eb;border-color:#374151}.akm-h button{background:#1f2937;color:#e5e7eb}}`;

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

  function sesKur(kutu, m, id) {
    const dg = el('button', 'akm-b', '🎧 ' + m.ad + (m.sure ? ' · ' + m.sure : ''));
    dg.onclick = async () => {
      dg.disabled = true; dg.textContent = '⏳ açılıyor…';
      try {
        const au = el('audio'); au.controls = true; au.preload = 'auto'; au.src = await coz(m.d, m.tip || 'audio/mp4');
        let hz = 1; try { hz = parseFloat(localStorage.getItem(HIZ)) || 1; } catch (e) { /* yok */ }
        au.playbackRate = hz;
        try { const t = parseFloat(localStorage.getItem(KONUM + m.d)); if (t > 5) au.currentTime = t - 3; } catch (e) { /* yok */ }
        au.addEventListener('timeupdate', () => { try { localStorage.setItem(KONUM + m.d, String(au.currentTime | 0)); } catch (e) { /* yok */ } });
        const hb = el('div', 'akm-h');
        [1, 1.25, 1.5, 1.75, 2].forEach((v) => {
          const b = el('button', '', v + '×'); b.setAttribute('aria-pressed', String(v === hz));
          b.onclick = () => { au.playbackRate = v; try { localStorage.setItem(HIZ, String(v)); } catch (e) { /* yok */ } hb.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); };
          hb.appendChild(b);
        });
        dg.replaceWith(el('h4', '', '🎧 ' + m.ad), au, hb); au.play().catch(() => {});
      } catch (e) { dg.disabled = false; dg.textContent = e.message === 'anahtar' ? '🔒 Önce sayfanın parolasını gir' : '⚠ Açılamadı, yeniden dene'; }
    };
    kutu.appendChild(dg);
  }
  function gorselKur(kutu, m) {
    const pdf = /pdf/.test(m.tip || m.d);
    const dg = el('button', 'akm-b', (pdf ? '📑 ' : '🖼 ') + m.ad);
    dg.onclick = async () => {
      dg.disabled = true; const eski = dg.textContent; dg.textContent = '⏳ açılıyor…';
      try {
        const url = await coz(m.d, m.tip || (pdf ? 'application/pdf' : 'image/png'));
        if (pdf) { const a = el('a', 'akm-a akm-b', '📑 ' + m.ad + ' → yeni sekmede aç'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; dg.replaceWith(a); return; }
        const o = el('div', 'akm-o'), img = el('img'), x = el('button', '', '✕ Kapat');
        img.src = url; img.alt = m.ad; x.onclick = () => o.remove(); o.onclick = (ev) => { if (ev.target === o) o.remove(); };
        o.append(x, img); document.body.appendChild(o); dg.disabled = false; dg.textContent = eski;
      } catch (e) { dg.disabled = false; dg.textContent = e.message === 'anahtar' ? '🔒 Önce sayfanın parolasını gir' : '⚠ Açılamadı, yeniden dene'; }
    };
    kutu.appendChild(dg);
  }

  let kok = null;
  function ciz() {
    const id = konu(), m = (liste && id && liste[id]) || {}, gn = (liste && id && liste._genel) || {};
    const gs = gn.ses || [], gg = gn.gorsel || [];
    if (!((m.ses || []).length + (m.gorsel || []).length + gs.length + gg.length)) { if (kok) kok.hidden = true; return; }
    if (!kok) {
      const st = el('style'); st.textContent = css; document.head.appendChild(st);
      kok = el('div', 'akm'); document.body.appendChild(kok);
    }
    kok.hidden = false; kok.innerHTML = '';
    const n = (m.ses || []).length, g = (m.gorsel || []).length, ns = n + gs.length, ng = g + gg.length;
    const d = el('button', 'akm-d', (ns ? '🎧 Podcast' : '') + (ns && ng ? ' · ' : '') + (ng ? '🖼 Görsel ' + ng : ''));
    d.setAttribute('aria-expanded', String(acik));
    const p = el('div', 'akm-p'); p.hidden = !acik;
    if (n) { p.appendChild(el('h4', '', 'Bu sorunun podcasti')); m.ses.forEach((x) => sesKur(p, x, id)); }
    if (g) { p.appendChild(el('h4', '', 'Görseller (soru grubu)')); m.gorsel.forEach((x) => gorselKur(p, x)); }
    if (gs.length + gg.length) { p.appendChild(el('h4', '', 'Ders geneli')); gs.forEach((x) => sesKur(p, x, id)); gg.forEach((x) => gorselKur(p, x)); }
    d.onclick = () => { acik = !acik; p.hidden = !acik; d.setAttribute('aria-expanded', String(acik)); };
    kok.append(d, p);
  }
  let sonId = null;
  function izle() { const id = konu(); if (id !== sonId) { sonId = id; ciz(); } }
  fetch(KOK + 'medya.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((j) => {
    if (!j) return; liste = j; izle(); addEventListener('hashchange', izle);
  }).catch(() => {});
})();
