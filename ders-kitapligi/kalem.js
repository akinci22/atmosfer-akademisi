// Kalem: tam ekran okumada sayfanın üstüne not çizme (soru çözümleri + Ders Kitaplığı ortak dosyası).
// Asıl kopya: ereader-studio/tools/sc_qr/kalem.js → birebir kopyaları: _ATMOSFER-AKADEMI/ders-kitapligi/src/kalem.js, klon ders-kitapligi/kalem.js,
// klon soru-cozum/kalem.js (cmp ile aynı tutulur).
// Çizgiler içerik sütununa bağlı durur (sütun yer değiştirse de yazının üstünde kalır), sayfa / rota başına bellekte tutulur.
// Ev sahibi: window.__kalemKolon = () => öğe (içerik sütunu), window.__kalemAnahtar = () => 'rota' (isteğe bağlı).
// Arayüz: window.__kalem.goster(true|false) tam ekranla birlikte; cevir() / ac() / kapat(); 'kalem' olayı {acik, oto, hap}.
//
// KALEMLİ TABLET (2 Ara 2026 · ETKILESIM-TASARIM §4) — ayar localStorage ab:kalem-ayar (JSON; ortak/kalem.js ve Akademi t9kalem ile ortak):
//   { oto: true, tus: 'silgi'|'fosfor'|'sec'|'gerial'|'yok', parmak: false, basinc: true, ikinciParmak: true, ciftDokun: 'gerial'|'yok' }
// · Tam ekran okumada kalem kapalıyken içeriğe kalemle (pointerType 'pen') dokunulursa kalem sessizce açılır, o dokunuş çizginin başıdır
//   («kalem-yalnız»: parmak sayfayı gezdirir, fare etkilenmez; html.kalem-oto). Düğme / bağ / girdi / sürgü / özet / sekme = tık (çizmez).
//   Panel küçük bir hap olur (renk + geri al); 6 sn kalem dokunuşu olmazsa hap solar, oturum kapanır (çizimler durur). Hapa dokun = tam panel.
// · Kalem tuşu (yan tuş buttons & 2 / button 2, silgi ucu buttons & 32 / button 5) basılıyken «tus» eylemi (varsayılan silgi); çizgi
//   ortasında tuş durumu değişirse çizgi biter, araç değişir; bırakınca önceki araca dönülür. Kalemden gelen contextmenu önlenir.
// · ikinciParmak: kalem çizerken ekranda (uçtan uzakta, küçük temaslı) bir parmak basılıysa silgi. ciftDokun: iki parmakla çift dokunuş = geri al.
//   parmak: kalem görülen cihazda kipli açılışta parmak da çizer (kapalıyken tek parmak gezdirir). basinc: basınca göre kalınlık.
// · Kalem havadayken ucun çevresinde küçük saydam kapı (.kalem-kapi, touch-action: none) → dokunuş tarayıcıya sayfa çektirmez.
//   Kapı (en çok 96 px) yakındaki denetimlerin kutusuna değmez (kırpılır); uç denetimin üstündeyse kurulmaz.
// · Panelde «⋯» → kalem ayarları. Sınama kancası: window.__kalem._durum().
(() => {
  'use strict';
  const d = document, H = d.documentElement, NS = 'http://www.w3.org/2000/svg';
  const FOSFOR = '#facc15';
  const RENK = [['#111827', 'Siyah kalem'], ['#1d4ed8', 'Mavi kalem'], ['#dc2626', 'Kırmızı kalem'], [FOSFOR, 'Fosforlu kalem']];
  const S = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const IK = {
    silgi: S('<path d="m7 21-4.3-4.3a1 1 0 0 1 0-1.4l9.6-9.6a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>'),
    geri: S('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    temizle: S('<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
    bitti: S('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
    daha: S('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'),
  };
  const CSS = `.kalem-katman{position:absolute;left:0;top:0;z-index:28;pointer-events:none;overflow:visible}
.kalem-katman path{fill:none;stroke-linecap:round;stroke-linejoin:round}
html.kalem-acik .kalem-katman{pointer-events:auto;touch-action:none;cursor:crosshair}
html.kalem-acik.kalem-silgi .kalem-katman{cursor:cell}
html.kalem-ciziyor body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.kalem-kapi{position:fixed;left:0;top:0;z-index:44;width:96px;height:96px;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.kalem-kapi[hidden]{display:none}
.kalem-panel{position:fixed;z-index:45;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:flex;align-items:center;gap:2px;max-width:calc(100vw - 12px);padding:4px 6px;border:1px solid var(--cizgi,#e2e7ee);border-radius:999px;background:color-mix(in srgb,var(--zemin,#fff) 92%,transparent);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 4px 18px rgb(0 0 0/.10);animation:kalemGir .2s ease-out}
.kalem-panel[hidden]{display:none}
.kalem-panel button{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border:1px solid transparent;border-radius:999px;background:none;color:var(--yazi,#111827);cursor:pointer}
.kalem-panel button:hover{border-color:var(--cizgi,#e2e7ee)}
.kalem-panel button:focus-visible{outline:3px solid #f59e0b;outline-offset:1px}
.kalem-panel button[aria-pressed=true]{border-color:currentColor;background:color-mix(in srgb,var(--yazi,#111827) 8%,transparent)}
.kalem-panel i{display:block;width:18px;height:18px;border-radius:50%;background:var(--r);box-shadow:inset 0 0 0 1px rgb(0 0 0/.15)}
.kalem-panel svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.kalem-panel .ayrac{width:1px;height:22px;margin:0 4px;background:var(--cizgi,#e2e7ee)}
.kalem-panel button.onay{color:#dc2626;border-color:#dc2626}
.kalem-panel [data-p=genis]{display:none}
.kalem-panel.hap{padding:3px 4px;gap:0;animation:none}
.kalem-panel.hap>*{display:none}
.kalem-panel.hap>[data-p=genis],.kalem-panel.hap>[data-p=geri]{display:inline-flex}
.kalem-panel.sol{opacity:0;transition:opacity .5s ease}
.kalem-ayar{position:fixed;z-index:46;left:50%;bottom:calc(66px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(420px,calc(100vw - 24px));max-height:calc(100vh - 100px);overflow:auto;padding:12px 14px;border:1px solid var(--cizgi,#e2e7ee);border-radius:14px;background:var(--zemin,#fff);color:var(--yazi,#111827);box-shadow:0 10px 30px rgb(0 0 0/.18);font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
.kalem-ayar[hidden]{display:none}
.kalem-ayar h2{margin:0 0 8px;font-size:16px}
.kalem-ayar label{display:flex;gap:10px;align-items:flex-start;margin:0 0 10px;cursor:pointer}
.kalem-ayar label.sl{justify-content:space-between;align-items:center;cursor:default}
.kalem-ayar input{width:18px;height:18px;margin:2px 0 0;flex:none}
.kalem-ayar select{flex:none;max-width:48%;min-height:36px;padding:4px 8px;border:1px solid var(--cizgi,#cbd5e1);border-radius:8px;background:var(--zemin,#fff);color:inherit;font:inherit}
.kalem-ayar small{display:block;opacity:.75;font-size:13px}
.kalem-ayar .kapat{float:right;width:36px;height:36px;margin:-4px -6px 0 0;border:0;border-radius:999px;background:none;color:inherit;cursor:pointer}
.kalem-ayar .kapat svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
@keyframes kalemGir{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}
@media (prefers-reduced-motion:reduce){.kalem-panel{animation:none}.kalem-panel.sol{transition:none}}
@media (max-width:420px){.kalem-panel button{width:36px;height:36px}}`;

  // --- ayarlar (ab:kalem-ayar — üç kalem motoru aynı anahtarı okur)
  const AYAR_ON = { oto: true, tus: 'silgi', parmak: false, basinc: true, ikinciParmak: true, ciftDokun: 'gerial' };
  const TUS_SEC = ['silgi', 'fosfor', 'sec', 'gerial', 'yok'];
  const oku = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  let ayarOn = null, ayarT = 0;
  function ayar(taze) {
    const n = Date.now();
    if (!taze && ayarOn && n - ayarT < 1500) return ayarOn;
    const a = Object.assign({}, AYAR_ON); let v = null;
    try { v = JSON.parse(oku('ab:kalem-ayar') || 'null'); } catch (e) { v = null; }
    if (v && typeof v === 'object') for (const k in AYAR_ON) if (typeof v[k] === typeof AYAR_ON[k]) a[k] = v[k];
    if (!TUS_SEC.includes(a.tus)) a.tus = 'silgi';
    if (a.ciftDokun !== 'yok') a.ciftDokun = 'gerial';
    ayarOn = a; ayarT = n; return a;
  }
  function ayarYaz(p) {
    const a = Object.assign({}, ayar(true), p || {});
    try { localStorage.setItem('ab:kalem-ayar', JSON.stringify(a)); } catch (e) { /* depolama kapalı: yalnız bu açılış */ }
    ayarOn = a; ayarT = Date.now();
    d.dispatchEvent(new CustomEvent('abayar', { detail: { k: 'kalem-ayar', ayar: a } }));
    return a;
  }
  const AYAR_SATIR = [
    ['oto', 'Kalemle doğrudan yaz', 'Kalem (stylus) sayfaya değince kip açmadan çizer; düğme ve bağlarda kalem dokunuşu tıklamadır, parmak sayfayı gezdirir'],
    ['tus', 'Kalem tuşu basılıyken', 'Yan tuş ya da silgi ucu; bırakınca önceki araca döner', [['silgi', 'Silgi'], ['fosfor', 'Fosforlu kalem'], ['sec', 'Seçerek vurgula'], ['gerial', 'Geri al'], ['yok', 'Hiçbir şey']]],
    ['ikinciParmak', 'İkinci parmak basılıyken silgi', 'Tuşsuz kalem için: çizerken öbür elin parmağını ekranda tut'],
    ['basinc', 'Basınca duyarlı kalınlık', 'Kalem bastırdıkça çizgi kalınlaşır'],
    ['parmak', 'Kalem kullanılan cihazda parmak da çizsin', 'Kapalıyken parmak çizmez, sayfayı gezdirir'],
    ['ciftDokun', 'İki parmakla çift dokunuş', 'Kalem açıkken', [['gerial', 'Geri al'], ['yok', 'Hiçbir şey']]],
  ];

  let svg = null, g = null, panel = null, kapi = null, ayarEl = null, acik = false, gorunur = false, silgi = false, renk = RENK[1][0];
  let oto = false, hap = false, stylus = false, anahtar = '', onayZaman = 0, olcu = 0, sonPenBas = 0, sonPen = 0;
  let cz = null; // süren dokunuş: {id, tip, oto, taban, arac, el, silgi, son, sabit, bs, bn, uz, lx, ly, yum, gez, t0}
  const gruplar = new Map(), dokunus = new Map(), PARMAK = new Map();
  let cekme = null; // iki parmakla sayfa yukarı/aşağı (kipli çizimde)
  const kolon = () => (window.__kalemKolon && window.__kalemKolon()) || d.querySelector('main') || d.body;
  const anahtarAl = () => location.pathname + '|' + (window.__kalemAnahtar ? window.__kalemAnahtar() : '');
  const kipli = () => acik && !oto;
  const yaziAlani = (el) => !!(el && el.closest && el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
  const KENDI = '.kalem-katman, .kalem-panel, .kalem-kapi, .kalem-ayar';
  const altindaki = (x, y) => { for (const n of d.elementsFromPoint(x, y)) { if (n === H || n === d.body || (n.closest && n.closest(KENDI))) continue; return n; } return d.body; };

  function kur() {
    if (svg) return;
    const st = d.createElement('style'); st.id = 'kalem-stil'; st.textContent = CSS; d.head.appendChild(st);
    svg = d.createElementNS(NS, 'svg'); svg.setAttribute('class', 'kalem-katman'); svg.setAttribute('aria-hidden', 'true');
    svg.style.display = 'none';
    d.body.appendChild(svg);
    panel = d.createElement('div'); panel.className = 'kalem-panel'; panel.hidden = true; panel.setAttribute('data-ab-ic', '');
    panel.setAttribute('role', 'toolbar'); panel.setAttribute('aria-label', 'Kalem araçları');
    panel.innerHTML = `<button type="button" data-p="genis" aria-label="Kalem araçlarını aç" title="Kalem araçlarını aç"><i></i></button>`
      + RENK.map(([r, ad]) => `<button type="button" data-r="${r}" aria-label="${ad}" title="${ad}" style="--r:${r}"><i></i></button>`).join('')
      + '<span class="ayrac"></span>'
      + `<button type="button" data-p="silgi" aria-label="Silgi" title="Silgi (E)">${IK.silgi}</button>`
      + `<button type="button" data-p="geri" aria-label="Son çizgiyi geri al" title="Geri al (Ctrl+Z)">${IK.geri}</button>`
      + `<button type="button" data-p="temizle" aria-label="Bu sayfadaki çizgileri temizle" title="Temizle (iki kez dokun)">${IK.temizle}</button>`
      + `<button type="button" data-p="ayar" aria-label="Kalem ayarları" title="Kalem ayarları">${IK.daha}</button>`
      + `<button type="button" data-p="bitti" aria-label="Kalemi kapat" title="Kalemi kapat (P)">${IK.bitti}</button>`;
    d.body.appendChild(panel);
    panel.addEventListener('click', panelTik);
    panel.addEventListener('contextmenu', (e) => e.preventDefault());
    kapi = d.createElement('div'); kapi.className = 'kalem-kapi'; kapi.hidden = true; kapi.setAttribute('aria-hidden', 'true');
    d.body.appendChild(kapi);
    svg.addEventListener('pointerdown', bas);
    addEventListener('resize', () => { yerlestir(); hapPlan(); });
    if (window.ResizeObserver) new ResizeObserver(yerlestir).observe(d.body);
    addEventListener('hashchange', () => { if (gorunur) rota(); });
    addEventListener('keydown', tus, true);
  }

  // --- sayfa / rota başına çizgi grubu
  function rota() {
    const a = anahtarAl();
    if (a === anahtar && g) return;
    if (g) g.remove();
    anahtar = a;
    g = gruplar.get(a);
    if (!g) { g = d.createElementNS(NS, 'g'); gruplar.set(a, g); }
    svg.appendChild(g);
    yerlestir();
  }
  // --- katman boyu = belge boyu; grup sütunun sol üst köşesine taşınır
  function yerlestir() {
    if (!svg || !gorunur) return;
    cancelAnimationFrame(olcu);
    olcu = requestAnimationFrame(() => {
      svg.style.display = 'none';
      const de = d.documentElement, w = de.scrollWidth, h = Math.max(de.scrollHeight, d.body.scrollHeight);
      svg.style.display = '';
      svg.setAttribute('width', w); svg.setAttribute('height', h);
      svg.style.width = w + 'px'; svg.style.height = h + 'px';
      if (g) { const r = kolon().getBoundingClientRect(); g.setAttribute('transform', `translate(${(r.left + scrollX).toFixed(1)} ${(r.top + scrollY).toFixed(1)})`); }
    });
  }
  function nokta(e) { const r = kolon().getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  const n1 = (v) => Math.round(v * 10) / 10;
  const olaylar = (e) => { let c = null; try { c = e.getCoalescedEvents ? e.getCoalescedEvents() : null; } catch (x) { c = null; } return c && c.length ? c : [e]; };
  const geriAl = () => { if (g && g.lastElementChild) g.lastElementChild.remove(); };

  // --- hedef türü: 0 denetim (kalem dokunuşu tarayıcıya → tık) · 1 çizilir · 2 yumuşak (kıpırdamayan dokunuş = tık, sürükleme = çizgi)
  const SERT = 'a[href], area[href], button, input, select, textarea, summary, label, option, audio, video, iframe, embed, object, [contenteditable=""], [contenteditable="true"], [role=button], [role=link], [role=tab], [role=menuitem], [role=option], [role=switch], [role=checkbox], [role=radio], [role=slider], [role=scrollbar], [role=combobox], [role=textbox], [draggable=true], [role=toolbar], [role=dialog], [role=menu], .abi-ui, .abm, .ab-balon, .ab-pencere, .ab-menu';
  const YUMUSAK = '[onclick], [data-terim], [data-git]';
  function hedefTur(el, x, y) {
    if (!el || el.nodeType !== 1 || el.closest(KENDI)) return 0;
    if (x >= H.clientWidth || y >= H.clientHeight) return 0; // belgenin sürgü çubuğu
    const z = el.closest('[data-kalem]'), zv = z ? z.getAttribute('data-kalem') : '';
    if (zv === 'yok') return 0;
    if (zv === 'ciz') return 1;
    if (el === d.body || el === H) return 1;
    if (el.closest(SERT)) return 0;
    let yum = zv === 'tik' || !!el.closest(YUMUSAK);
    for (let n = el; n && n !== d.body && n !== H; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (n === el) {
        if (/^(grab|grabbing|move|all-scroll|crosshair|not-allowed|no-drop|(col|row|[nsew]{1,2}|nesw|nwse)-resize)$/.test(s.cursor)) return 0;
        if (/^(pointer|help|zoom-in|zoom-out|context-menu|alias|copy|cell)$/.test(s.cursor)) yum = true;
      }
      if (s.touchAction === 'none') return 0;
    }
    return yum ? 2 : 1;
  }

  // --- tuş / ikinci parmak → o an geçerli araç
  function parmakVar(x, y) {
    const n = performance.now();
    for (const [id, p] of PARMAK) {
      if (n - p.t > 60000) { PARMAK.delete(id); continue; }
      if (p.w > 48 || Math.hypot(p.x - x, p.y - y) < 96) continue;
      return true;
    }
    return false;
  }
  function penArac(e, taban, AY, ilk) {
    const t = (e.buttons & 34) !== 0 || (ilk && (e.button === 5 || e.button === 2));
    if (t && AY.tus !== 'yok') return AY.tus === 'sec' ? 'fosfor' : AY.tus;
    if (AY.ikinciParmak && PARMAK.size && parmakVar(e.clientX, e.clientY)) return 'silgi';
    return taban;
  }
  const basincEkle = (c, e) => { const p = e.pressure; if (c.tip === 'pen' && p > 0 && p !== 0.5) { c.bs += p; c.bn++; } };
  const kalinlik = (c) => (c.tip === 'pen' && c.bn && c.ay.basinc ? 1.6 + 2.4 * (c.bs / c.bn) : 2.8);

  // --- çizim parçası (tuş durumu değişince parça biter, yenisi başlar)
  function parcaBasla(c, e, arac) {
    c.arac = arac; c.el = null; c.silgi = false;
    if (arac === 'gerial') { geriAl(); return; }
    if (arac === 'silgi') { c.silgi = true; sil(e); return; }
    const [x, y] = nokta(e);
    const fos = arac === 'fosfor' || renk === FOSFOR;
    c.bs = 0; c.bn = 0; basincEkle(c, e);
    const p = d.createElementNS(NS, 'path');
    p.setAttribute('stroke', fos ? FOSFOR : renk);
    p.setAttribute('stroke-width', fos ? '16' : kalinlik(c).toFixed(2));
    if (fos) p.setAttribute('stroke-opacity', '.38');
    p.__n = 1; p.__p = [n1(x), n1(y)]; p.__f = fos;
    c.son = [x, y]; c.sabit = `M${n1(x)} ${n1(y)}`;
    p.setAttribute('d', c.sabit + 'l0 0');
    g.appendChild(p); c.el = p;
  }
  function parcaBit(c, iptal) {
    if (iptal && c.el) c.el.remove();
    c.el = null; c.silgi = false;
  }
  function uzat(c, e) {
    const p = c.el; if (!p) return;
    for (const o of olaylar(e)) {
      const [x, y] = nokta(o);
      if (Math.abs(x - c.son[0]) + Math.abs(y - c.son[1]) < 1.2) continue;
      c.sabit += ` Q${n1(c.son[0])} ${n1(c.son[1])} ${n1((c.son[0] + x) / 2)} ${n1((c.son[1] + y) / 2)}`;
      c.son = [x, y]; p.__n++; p.__p.push(n1(x), n1(y)); basincEkle(c, o);
    }
    p.setAttribute('d', `${c.sabit} L${n1(c.son[0])} ${n1(c.son[1])}`);
    if (!p.__f && c.tip === 'pen') p.setAttribute('stroke-width', kalinlik(c).toFixed(2));
  }
  const uzak = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
  function sil(e) {
    if (!g) return;
    for (const o of olaylar(e)) {
      const [x, y] = nokta(o);
      for (const p of [...g.children]) {
        const P = p.__p;
        if (!P) { // eski çizgi (nokta listesi yok): üstündeki öğe
          const el = d.elementFromPoint(o.clientX, o.clientY); if (el === p) p.remove();
          continue;
        }
        const esik = Math.max(10, (+p.getAttribute('stroke-width') || 3) / 2 + 5);
        for (let j = 0; j < P.length; j += 2) {
          const bx = j + 3 < P.length ? P[j + 2] : P[j], by = j + 3 < P.length ? P[j + 3] : P[j + 1];
          if (uzak(x, y, P[j], P[j + 1], bx, by) <= esik) { p.remove(); break; }
        }
      }
    }
  }

  // --- kipli çizim: katman her işaretçiyi alır (fare / parmak / kalem)
  function ortaY() { let t = 0; for (const v of dokunus.values()) t += v; return t / dokunus.size; }
  function bas(e) {
    if (!kipli() || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    const AY = ayar(), tip = e.pointerType || 'mouse';
    if (tip === 'pen') { penGoruldu(); sonPenBas = Date.now(); }
    if (tip === 'touch') {
      if (cz && cz.tip === 'pen' && !cz.bitti) return; // kalem çizerken parmak: çizgi sürer (ikinci parmak ayarı silgiye çevirir)
      dokunus.set(e.pointerId, e.clientY);
      if (dokunus.size === 2) { // ikinci parmak: kısa çizgiyi bırak, sayfayı parmakla çek
        if (cz && cz.el && cz.el.__n < 12) cz.el.remove();
        cz = null; cekme = { y: ortaY() };
        return;
      }
      if (dokunus.size > 2) return;
      if (stylus && !AY.parmak) { cz = { id: e.pointerId, tip, gez: true, y: e.clientY, x: e.clientX }; return; } // kalem görülen cihaz: parmak gezdirir
    } else if (cz && !cz.bitti) {
      if (tip !== 'pen') return;
      parcaBit(cz, cz.tip === 'touch' && cz.el && cz.el.__n < 12); // kalem geldi: parmak çizgisi biter
    }
    try { svg.setPointerCapture(e.pointerId); } catch (x) { /* yok */ }
    const c = cz = { id: e.pointerId, tip, oto: false, ay: AY, taban: silgi ? 'silgi' : 'kalem', t0: Date.now(), uz: 0, bs: 0, bn: 0 };
    parcaBasla(c, e, tip === 'pen' ? penArac(e, c.taban, AY, true) : c.taban);
  }

  // --- kalem doğrudan yazar (oto): tam ekran okuma görünürken, kalem kapalıyken kalem dokunuşu
  function kalemBas(e, kapida) {
    if (!gorunur || kipli() || (cz && !cz.bitti)) return;
    const AY = ayar(true);
    const hedef = kapida ? altindaki(e.clientX, e.clientY) : e.target;
    const tur = AY.oto ? hedefTur(hedef, e.clientX, e.clientY) : 0;
    if (!tur) { if (kapida) { kapiGizle(); aktar = { id: e.pointerId, el: hedef, x: e.clientX, y: e.clientY, t: Date.now() }; } return; }
    otoAc();
    e.preventDefault();
    H.classList.add('kalem-ciziyor');
    const c = cz = { id: e.pointerId, tip: 'pen', oto: true, ay: AY, taban: silgi ? 'silgi' : 'kalem', t0: Date.now(), uz: 0, bs: 0, bn: 0, yum: tur === 2 ? hedef : null, lx: e.clientX, ly: e.clientY };
    parcaBasla(c, e, penArac(e, c.taban, AY, true));
  }
  function tasi(e) {
    const c = cz; if (!c || c.bitti || e.pointerId !== c.id) return;
    if (c.gez) { const dy = e.clientY - c.y, dx = e.clientX - c.x; c.y = e.clientY; c.x = e.clientX; scrollBy(-dx, -dy); return; }
    if (c.tip === 'pen') { const a = penArac(e, c.taban, c.ay, false); if (a !== c.arac) { parcaBit(c, false); parcaBasla(c, e, a); } }
    if (c.lx !== undefined) c.uz += Math.abs(e.clientX - c.lx) + Math.abs(e.clientY - c.ly);
    c.lx = e.clientX; c.ly = e.clientY;
    if (c.silgi) { sil(e); return; }
    uzat(c, e);
  }
  function bitir(e, iptal) {
    if (e.pointerType === 'touch') { dokunus.delete(e.pointerId); if (dokunus.size < 2) cekme = null; }
    const c = cz; if (!c || c.bitti || e.pointerId !== c.id) return;
    c.bitti = true; cz = null;
    if (c.gez) return;
    if (!c.oto) { parcaBit(c, iptal); return; }
    H.classList.remove('kalem-ciziyor');
    const nokta0 = c.uz < 6;
    if (!iptal && nokta0 && c.yum) { // yumuşak hedefte kıpırdamayan dokunuş: mürekkep yok, tık
      const cizdi = c.arac === c.taban;
      parcaBit(c, true);
      if (cizdi && Date.now() - c.t0 < 450 && c.yum.isConnected) tikla(c.yum, e);
    } else {
      parcaBit(c, iptal);
      if (!iptal) tikYut(e);
    }
    if (kapi && !kapi.hidden) kapiGoster(e.clientX, e.clientY);
    otoSay();
  }

  // --- tık: yumuşak hedefte kalem dokunuşu tek tıkla sonuçlanır; çizgiden sonra tarayıcının tıkı yutulur
  let yut = null, aktar = null;
  function tikYut(e, ms) { yut = { t: performance.now() + (ms || 400), x: e.clientX, y: e.clientY }; }
  function tikla(el, e) {
    tikYut(e, 350);
    const o = { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: e.clientX, clientY: e.clientY, button: 0 };
    setTimeout(() => {
      if (!el.isConnected) return;
      try { const f = el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'); if (f && f.focus) f.focus({ preventScroll: true }); } catch (x) { /* yok */ }
      let ev; try { ev = new PointerEvent('click', Object.assign({ pointerId: e.pointerId || 0, pointerType: e.pointerType || 'pen', isPrimary: true }, o)); } catch (x) { ev = new MouseEvent('click', o); }
      el.dispatchEvent(ev);
    }, 0);
  }
  addEventListener('click', (e) => {
    const y = yut; if (!y || !e.isTrusted) return;
    if (performance.now() > y.t) { yut = null; return; }
    if (e.pointerType && e.pointerType !== 'pen') return;
    if (Math.hypot(e.clientX - y.x, e.clientY - y.y) > 48) return;
    yut = null; e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  function aktarBit(e) {
    const a = aktar; if (!a || e.pointerId !== a.id) return;
    aktar = null;
    if (Date.now() - a.t > 700 || Math.hypot(e.clientX - a.x, e.clientY - a.y) > 10 || !a.el || !a.el.isConnected) return;
    tikla(a.el, e);
  }

  // --- kapı: kalem havadayken ucun çevresinde küçük saydam kutu (yalnız altı çizilebilir içerikse). Hiçbir denetimin kutusuyla kesişmez:
  //     yakındaki her denetim için ucu içinde tutup kalan alanı en büyük bırakan kenardan kırpılır; uç denetimin üstündeyse kurulmaz.
  const KAPI = 96, KAPI_EN_AZ = 12, ENGEL_ALAN = 80;
  const ENGEL_KENDI = '.kalem-panel, .kalem-ayar', KENDI_MI = (n) => !!(n.closest && n.closest(KENDI));
  let kapiZ = 0, kapiT = 0, kapiSon = null, kapiBekle = 0, engel = [], engelM = null;
  function vurulur(n, q, x, y) { // denetimin uç çevresindeki parçası gerçekten dokunulabilir mi (gizli / örtülü / kırpılmış değil)
    const l = Math.max(q.left, x - ENGEL_ALAN), r = Math.min(q.right, x + ENGEL_ALAN), t = Math.max(q.top, y - ENGEL_ALAN), b = Math.min(q.bottom, y + ENGEL_ALAN);
    if (r - l < 1 || b - t < 1) return false;
    const W = H.clientWidth, Yh = H.clientHeight, ix = Math.min(2, (r - l) / 4), iy = Math.min(2, (b - t) / 4);
    for (const [px, py] of [[(l + r) / 2, (t + b) / 2], [l + ix, t + iy], [r - ix, t + iy], [l + ix, b - iy], [r - ix, b - iy]]) {
      if (px < 0 || py < 0 || px >= W || py >= Yh) continue;
      const u = altindaki(px, py);
      if (u === n || n.contains(u)) return true;
    }
    return false;
  }
  function engelTopla(x, y) { // uç çevresindeki dokunulabilir denetim kutuları (satır satır kırılan bağda her satır ayrı) + kalemin kendi araç çubukları
    const L = [];
    const al = (n, kendiUi) => {
      for (const q of n.getClientRects()) {
        if (q.width < 1 || q.height < 1 || q.right <= x - ENGEL_ALAN || q.left >= x + ENGEL_ALAN || q.bottom <= y - ENGEL_ALAN || q.top >= y + ENGEL_ALAN) continue;
        if (!kendiUi && !vurulur(n, q, x, y)) continue;
        L.push({ l: q.left - 1, t: q.top - 1, r: q.right + 1, b: q.bottom + 1 });
      }
    };
    try { for (const n of d.querySelectorAll(SERT)) if (!KENDI_MI(n)) al(n, false); } catch (e) { /* yok */ }
    try { for (const n of d.querySelectorAll(ENGEL_KENDI)) al(n, true); } catch (e) { /* yok */ }
    engel = L; engelM = { x, y };
  }
  function kapiKirp(x, y) { // uçtaki kapı kutusu (denetimlere değmeyen) ya da null
    const h = KAPI / 2;
    let k = { l: x - h, t: y - h, r: x + h, b: y + h };
    for (const o of engel) {
      if (o.r <= k.l || o.l >= k.r || o.b <= k.t || o.t >= k.b) continue;
      if (x >= o.l && x <= o.r && y >= o.t && y <= o.b) return null; // uç denetimin üstünde
      let en = null, enA = -1;
      const dene = (c) => { const A = Math.max(0, c.r - c.l) * Math.max(0, c.b - c.t); if (A > enA) { enA = A; en = c; } };
      if (o.r <= x) dene(Object.assign({}, k, { l: o.r }));
      if (o.l >= x) dene(Object.assign({}, k, { r: o.l }));
      if (o.b <= y) dene(Object.assign({}, k, { t: o.b }));
      if (o.t >= y) dene(Object.assign({}, k, { b: o.t }));
      if (!en) return null;
      k = en;
    }
    const l = Math.ceil(k.l), t = Math.ceil(k.t), w = Math.floor(k.r) - l, hh = Math.floor(k.b) - t;
    return w < KAPI_EN_AZ || hh < KAPI_EN_AZ ? null : { l, t, w, h: hh };
  }
  function kapiYer(x, y, taze) { // kapıyı uca yerleştir; taze = denetim kutularını yeniden topla. false: kurulamaz
    if (!kapi) return false;
    if (taze || !engelM || Math.abs(x - engelM.x) > ENGEL_ALAN - KAPI / 2 || Math.abs(y - engelM.y) > ENGEL_ALAN - KAPI / 2) engelTopla(x, y);
    const k = kapiKirp(x, y); if (!k) return false;
    kapi.style.transform = `translate(${k.l}px,${k.t}px)`; kapi.style.width = k.w + 'px'; kapi.style.height = k.h + 'px';
    return true;
  }
  function kapiGizle() { clearTimeout(kapiZ); kapiZ = 0; if (kapi) kapi.hidden = true; }
  function kapiGoster(x, y) {
    if (!kapi) return;
    if (!kapiYer(x, y, true)) { kapiGizle(); return; }
    kapi.hidden = false;
    clearTimeout(kapiZ); kapiZ = setTimeout(kapiGizle, 1200);
  }
  function kapiBak() {
    const k = kapiSon; kapiSon = null; if (!k || (cz && !cz.bitti)) return;
    kapiT = performance.now();
    if (!gorunur || kipli() || !ayar().oto) { kapiGizle(); return; }
    if (hedefTur(altindaki(k.x, k.y), k.x, k.y) > 0) kapiGoster(k.x, k.y); else kapiGizle();
  }
  function penHavada(e) {
    penGoruldu();
    if (e.buttons || (cz && !cz.bitti) || !gorunur) return;
    if (kapi && !kapi.hidden && !kapiYer(e.clientX, e.clientY, false)) kapiGizle(); // kutu ucu izler (önbellekteki denetim kutularıyla kırpılır)
    kapiSon = { x: e.clientX, y: e.clientY };
    const n = performance.now();
    if (n - kapiT >= 50) { clearTimeout(kapiBekle); kapiBekle = 0; kapiBak(); }
    else if (!kapiBekle) kapiBekle = setTimeout(() => { kapiBekle = 0; kapiBak(); }, 55);
  }
  function penGoruldu() {
    if (stylus) return;
    stylus = true;
    let dok = false; try { dok = 'ontouchstart' in window || navigator.maxTouchPoints > 0; } catch (x) { /* yok */ }
    if (!dok) return;
    const f = (e) => { if (cz && cz.oto && !cz.bitti && e.cancelable) e.preventDefault(); }; // kalem çizgisi sürerken sayfa çekilmez
    addEventListener('touchstart', f, { capture: true, passive: false });
    addEventListener('touchmove', f, { capture: true, passive: false });
  }

  // --- sessiz oturum (hap): 6 sn kalem dokunuşu yoksa solar
  const OTO_MS = 6000;
  let otoZ = 0, otoZ2 = 0, hapZ = 0;
  function otoTemizle() { clearTimeout(otoZ); clearTimeout(otoZ2); otoZ = otoZ2 = 0; if (panel) panel.classList.remove('sol'); }
  function otoAc() {
    if (acik) return;
    kur(); otoTemizle();
    acik = true; oto = true; hap = true; H.classList.add('kalem-oto');
    panel.classList.add('hap'); panel.hidden = false; panelYaz(); hapYerle(); bildir();
  }
  function otoSay() { if (!hap) return; otoTemizle(); otoZ = setTimeout(otoSol, OTO_MS); }
  function otoSol() {
    otoZ = 0; if (!hap) return;
    if ((cz && !cz.bitti) || panel.matches(':hover') || panel.querySelector(':focus-visible')) { otoZ = setTimeout(otoSol, 1500); return; }
    const az = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || H.dataset.hareket === 'az';
    if (az) { kapat(); return; }
    panel.classList.add('sol'); otoZ2 = setTimeout(kapat, 560);
  }
  function genis() { // hap → tam panel: kalem-yalnız sürer (solmaz); «parmak da çizsin» açıksa kipli
    otoTemizle(); hap = false; panel.classList.remove('hap', 'sol');
    panel.style.left = panel.style.transform = panel.style.bottom = '';
    if (ayar(true).parmak) { oto = false; H.classList.remove('kalem-oto'); H.classList.add('kalem-acik'); kapiGizle(); }
    panelYaz(); bildir();
  }
  function hapOrtuyor(L, T, w, h) {
    for (const y of [T + 5, T + h / 2, T + h - 5]) for (let x = L + 4; x <= L + w - 4; x += 12) {
      const el = altindaki(x, y); if (el && el !== d.body && el !== H && hedefTur(el, x, y) === 0) return true;
    }
    return false;
  }
  function hapYerle() { // hap hiçbir denetimi örtmez: alt orta → alt sol, gerekirse yukarı basamaklar
    if (!panel || !hap || panel.hidden) return;
    const W = H.clientWidth || innerWidth, Y = innerHeight, w = panel.offsetWidth, h = panel.offsetHeight;
    for (let i = 0; i <= 7; i++) for (const x of [Math.round((W - w) / 2), 12]) {
      const alt = 14 + i * 54;
      if (Y - alt - h < 60) break;
      if (!hapOrtuyor(x, Y - alt - h, w, h)) { panel.style.left = x + 'px'; panel.style.transform = 'none'; panel.style.bottom = `calc(${alt}px + env(safe-area-inset-bottom,0px))`; return; }
    }
    panel.style.left = panel.style.transform = panel.style.bottom = '';
  }
  const hapPlan = () => { if (hap && !hapZ) hapZ = setTimeout(() => { hapZ = 0; hapYerle(); }, 180); };
  addEventListener('scroll', hapPlan, { capture: true, passive: true });

  // --- parmak izleme: ikinci parmak (silgi) + iki parmakla çift dokunuş (geri al)
  let ikili = null, sonIkili = 0;
  function parmakBas(e) {
    const n = performance.now();
    PARMAK.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: n, w: Math.max(e.width || 0, e.height || 0) });
    if (PARMAK.size === 1) ikili = { t: n, n: 1, ok: true };
    else if (PARMAK.size === 2 && ikili && ikili.n === 1 && n - ikili.t < 200) ikili.n = 2;
    else if (ikili) ikili.ok = false;
  }
  function parmakKalk(e, iptal) {
    if (!PARMAK.delete(e.pointerId)) return;
    const n = performance.now(), c = ikili;
    if (c && iptal) c.ok = false;
    if (PARMAK.size) return;
    ikili = null;
    if (!c || c.n !== 2) return;
    if (!c.ok || n - c.t > 420) { sonIkili = 0; return; }
    if (n - sonIkili < 600) { sonIkili = 0; if (acik && ayar().ciftDokun === 'gerial') { geriAl(); if (hap) otoSay(); } } else sonIkili = n;
  }

  // --- belge düzeyi işaretçi olayları (yakalama evresi)
  addEventListener('pointerdown', (e) => {
    const t = e.pointerType;
    yut = null; // önceki dokunuşun tarayıcı tıkı (varsa) çoktan geldi: yeni dokunuşun tıkı yutulmaz
    if (t === 'touch') { parmakBas(e); if (kapi && !kapi.hidden && e.target === kapi) { kapiGizle(); aktar = { id: e.pointerId, el: altindaki(e.clientX, e.clientY), x: e.clientX, y: e.clientY, t: Date.now() }; } return; }
    if (t !== 'pen') { if (kapi && e.target === kapi) { kapiGizle(); if (e.button === 0) aktar = { id: e.pointerId, el: altindaki(e.clientX, e.clientY), x: e.clientX, y: e.clientY, t: Date.now() }; } return; }
    sonPen = sonPenBas = Date.now(); penGoruldu();
    if (!svg || e.target === svg || (panel && panel.contains(e.target)) || (ayarEl && ayarEl.contains(e.target))) return; // kipli katman kendi işleyicisinde
    kalemBas(e, e.target === kapi);
  }, true);
  addEventListener('pointermove', (e) => {
    if (cz && e.pointerId === cz.id) { tasi(e); return; }
    if (cekme && e.pointerType === 'touch' && dokunus.has(e.pointerId)) { dokunus.set(e.pointerId, e.clientY); const y = ortaY(); scrollBy(0, cekme.y - y); cekme.y = y; return; }
    if (e.pointerType === 'touch') { const p = PARMAK.get(e.pointerId); if (p) { p.x = e.clientX; p.y = e.clientY; if (ikili && Math.hypot(p.x - p.x0, p.y - p.y0) > 16) ikili.ok = false; } return; }
    if (e.pointerType === 'pen') { sonPen = Date.now(); penHavada(e); return; }
    if (kapi && !kapi.hidden) kapiGizle(); // fare: kapı iner
  }, { capture: true, passive: true });
  addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') parmakKalk(e, false); aktarBit(e); bitir(e, false); }, true);
  addEventListener('pointercancel', (e) => { if (e.pointerType === 'touch') parmakKalk(e, true); if (aktar && aktar.id === e.pointerId) aktar = null; bitir(e, true); }, true);
  addEventListener('lostpointercapture', (e) => { if (cz && cz.id === e.pointerId && !cz.oto && !cz.bitti && e.target === svg) bitir(e, false); }, true);
  d.addEventListener('pointerout', (e) => { if (e.pointerType === 'pen' && !e.relatedTarget && !cz) kapiGizle(); }, true);
  // sayfa gezinince kapının altı değişir: iner (kalem yeniden gezinince taze kutularla kurulur)
  addEventListener('scroll', () => { engelM = null; if (kapi && !kapi.hidden && !(cz && !cz.bitti)) kapiGizle(); }, { capture: true, passive: true });
  addEventListener('contextmenu', (e) => { // kalemden gelen bağlam menüsü (yan tuş / uzun basış) her zaman önlenir (yazı alanında da — kalem tuşu silgidir)
    if (!gorunur && !acik) return;
    const kalemden = e.pointerType ? e.pointerType === 'pen' : Date.now() - sonPen < 1200;
    if (!kalemden) return;
    e.preventDefault();
  }, true);

  // --- araç çubuğu
  function panelYaz() {
    if (!panel) return;
    for (const b of panel.querySelectorAll('[data-r]')) b.setAttribute('aria-pressed', String(!silgi && b.dataset.r === renk));
    panel.querySelector('[data-p=silgi]').setAttribute('aria-pressed', String(silgi));
    const gi = panel.querySelector('[data-p=genis] i'); if (gi) gi.style.setProperty('--r', silgi ? '#94a3b8' : renk);
    H.classList.toggle('kalem-silgi', silgi);
  }
  function panelTik(e) {
    const b = e.target.closest('button'); if (!b) return;
    if (hap && b.dataset.p !== 'genis') otoSay();
    if (b.dataset.p === 'genis') { genis(); return; }
    if (b.dataset.r) { renk = b.dataset.r; silgi = false; }
    else if (b.dataset.p === 'silgi') silgi = !silgi;
    else if (b.dataset.p === 'geri') geriAl();
    else if (b.dataset.p === 'temizle') {
      if (b.classList.contains('onay')) { if (g) g.replaceChildren(); b.classList.remove('onay'); clearTimeout(onayZaman); }
      else { b.classList.add('onay'); b.setAttribute('title', 'Emin misin? Bir kez daha dokun'); clearTimeout(onayZaman); onayZaman = setTimeout(() => { b.classList.remove('onay'); b.setAttribute('title', 'Temizle (iki kez dokun)'); }, 2600); }
    }
    else if (b.dataset.p === 'ayar') { ayarAc(); return; }
    else if (b.dataset.p === 'bitti') { kapat(); return; }
    panelYaz();
  }
  // --- kalem ayarları (panel «⋯»)
  function ayarAc() {
    kur();
    if (ayarEl && !ayarEl.hidden) { ayarKapat(); return; }
    if (!ayarEl) {
      ayarEl = d.createElement('div'); ayarEl.className = 'kalem-ayar'; ayarEl.setAttribute('role', 'dialog'); ayarEl.setAttribute('aria-label', 'Kalem ayarları'); ayarEl.setAttribute('data-ab-ic', '');
      d.body.appendChild(ayarEl);
      ayarEl.addEventListener('change', (e) => { const i = e.target.closest('[data-ka]'); if (i) ayarYaz({ [i.dataset.ka]: i.type === 'checkbox' ? i.checked : i.value }); });
      ayarEl.addEventListener('click', (e) => { if (e.target.closest('.kapat')) ayarKapat(); });
      ayarEl.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); ayarKapat(); } });
    }
    const a = ayar(true);
    ayarEl.innerHTML = `<button type="button" class="kapat" aria-label="Kapat" title="Kapat">${IK.bitti}</button><h2>Kalem ayarları</h2>` + AYAR_SATIR.map(([k, bas, alt, sec]) => (sec
      ? `<label class="sl"><span>${bas}<small>${alt}</small></span><select data-ka="${k}" aria-label="${bas}">${sec.map(([v, t]) => `<option value="${v}"${a[k] === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`
      : `<label><input type="checkbox" data-ka="${k}"${a[k] ? ' checked' : ''}><span>${bas}<small>${alt}</small></span></label>`)).join('');
    ayarEl.hidden = false;
    if (hap) genis();
    const ilk = ayarEl.querySelector('input, select'); if (ilk) ilk.focus({ preventScroll: true });
  }
  function ayarKapat() { if (ayarEl) ayarEl.hidden = true; }
  function ayarDegisti() {
    const AY = ayar(true);
    if (!AY.oto) { kapiGizle(); if (hap) kapat(); }
    if (acik && oto && !hap && (AY.parmak || !AY.oto)) { oto = false; H.classList.remove('kalem-oto'); H.classList.add('kalem-acik'); kapiGizle(); bildir(); } // kalem-yalnız tam panel → kipli
    if (ayarEl && !ayarEl.hidden) for (const i of ayarEl.querySelectorAll('[data-ka]')) { const v = AY[i.dataset.ka]; if (i.type === 'checkbox') i.checked = !!v; else i.value = v; }
  }
  d.addEventListener('abayar', (e) => { if (e.detail && e.detail.k === 'kalem-ayar') { ayarOn = null; ayarDegisti(); } });
  addEventListener('storage', (e) => { if (e.key === 'ab:kalem-ayar') { ayarOn = null; ayarDegisti(); } });

  function tus(e) {
    if (!gorunur || e.altKey || e.metaKey) return;
    const t = e.target;
    if (t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]')) return;
    const k = e.key;
    const dur = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (e.ctrlKey) { if (acik && (k === 'z' || k === 'Z')) { dur(); geriAl(); if (hap) otoSay(); } return; }
    if (hap) { if (k === 'p' || k === 'P') { dur(); ac(false); } return; } // sessiz oturum: sayfanın tuşları sayfanın; P olağan kipte açar
    if (k === 'p' || k === 'P') { dur(); cevir(); }
    else if (acik && k === 'Escape') { dur(); if (ayarEl && !ayarEl.hidden) ayarKapat(); else kapat(); }
    else if (acik && (k === 'e' || k === 'E')) { dur(); silgi = !silgi; panelYaz(); }
  }

  function bildir() { d.dispatchEvent(new CustomEvent('kalem', { detail: { acik, oto, hap } })); }
  // kalemle açılış (HUD düğmesine kalemle dokunuldu): kalem-yalnız; «parmak da çizsin» açıksa kipli. ac(false): klavyeden — her zaman olağan kip
  function ac(kalemV) {
    kur(); if (!gorunur) goster(true);
    const AY = ayar(true), kalemle = kalemV !== false && Date.now() - sonPenBas < 800;
    otoTemizle(); hap = false; panel.classList.remove('hap', 'sol'); panel.style.left = panel.style.transform = panel.style.bottom = '';
    oto = AY.oto && !AY.parmak && kalemle;
    acik = true; H.classList.toggle('kalem-acik', !oto); H.classList.toggle('kalem-oto', oto);
    panel.hidden = false; panelYaz(); bildir();
  }
  function kapat() {
    if (!svg) return;
    if (cz && !cz.bitti) { const c = cz; c.bitti = true; cz = null; if (!c.gez) parcaBit(c, false); }
    acik = false; oto = false; hap = false; silgi = false; cekme = null; dokunus.clear(); otoTemizle(); kapiGizle(); ayarKapat();
    H.classList.remove('kalem-acik', 'kalem-silgi', 'kalem-oto', 'kalem-ciziyor');
    panel.hidden = true; panel.classList.remove('hap', 'sol'); panel.style.left = panel.style.transform = panel.style.bottom = '';
    bildir();
  }
  function cevir() { if (acik) kapat(); else ac(); }
  function goster(v) {
    kur(); gorunur = !!v;
    svg.style.display = gorunur ? '' : 'none';
    if (!gorunur) kapat(); else rota();
  }
  window.__kalem = {
    goster, ac, kapat, cevir, acikMi: () => acik, sayi: () => (g ? g.childElementCount : 0),
    gorunurMu: () => gorunur, oto: () => (hap ? 'hap' : acik && oto ? 'sabit' : ''), ayar: () => Object.assign({}, ayar(true)), ayarYaz, ayarAc,
    _durum: () => ({ acik, oto, hap, gorunur, silgi, renk, stylus, n: g ? g.childElementCount : 0, ciziyor: !!(cz && !cz.bitti), arac: cz ? cz.arac || '' : '', kapi: !!(kapi && !kapi.hidden), parmak: PARMAK.size,
      son: g && g.lastElementChild ? { w: +g.lastElementChild.getAttribute('stroke-width'), f: !!g.lastElementChild.__f, n: g.lastElementChild.__n } : null }),
  };
})();
