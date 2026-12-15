/* Atmosfer Akademisi · tek ayar paneli (window.AbKalemX.panel = { ac(grup?), kapat(), acik() })
   Çekirdeğin şemasından (X.sema) çizilir: kalem, vurgu, el, yeni sayfa… bütün ayarlar tek yerde. Şemaya yeni grup / ayar gelince
   kendiliğinden görünür; tanımadığı ayar tipini salt okunur gösterir.
   Kabuk: AbPencere varsa onun penceresi; yoksa, dar ekranda, tek el modunda ya da «alttan açılsın» seçiliyken alttan açılan sayfa.
   Yalnız çekirdeğe dayanır (pencere.js isteğe bağlı, kalem.js gerekmez). Dış kaynak yüklemez; biçemini kendi <style> öğesiyle ekler.
   Kök öğe data-kalem-arayuz + .abx taşır: «yalnız çizim» görevinde de kalemle kullanılır. */
(function (W) {
  'use strict';
  const X = W && W.AbKalemX;
  if (!X || X.panel) return;
  const D = W.document, AD = 'Kalem ayarları', ANAHTAR = 'abx:ayar';
  const now = () => (W.performance && W.performance.now ? W.performance.now() : Date.now());
  const raf = f => (W.requestAnimationFrame ? W.requestAnimationFrame(f) : W.setTimeout(f, 16));
  const esit = (a, b) => (Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]) : a === b);
  const sik = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ond = (v, n) => String((+v).toFixed(n)).replace('.', ',');
  // arama için sade metin: küçük harf, Türkçe harfler yalın karşılığına
  const duz = s => String(s == null ? '' : s).toLocaleLowerCase('tr').replace(/[âàá]/g, 'a').replace(/[îíì]/g, 'i').replace(/[ûúù]/g, 'u')
    .replace(/ı/g, 'i').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[’'`´«»“”"]/g, '');
  const kimlik = s => String(s).replace(/[^\w-]/g, '_');
  function h(etiket, oz) {
    const e = D.createElement(etiket);
    if (oz) for (const k in oz) {
      const v = oz[k]; if (v == null || v === false) continue;
      if (k === 'c') e.className = v; else if (k === 't') e.textContent = v; else e.setAttribute(k, v === true ? '' : v);
    }
    for (let i = 2; i < arguments.length; i++) ekle(e, arguments[i]);
    return e;
  }
  function ekle(e, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(x => ekle(e, x)); else e.appendChild(typeof c === 'string' ? D.createTextNode(c) : c);
  }
  const IK = {
    ara: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    don: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4.5 4.5V9H9"/>', ok: '<path d="m9 6 6 6-6 6"/>',
    yu: '<path d="M6 14l6-6 6 6"/>', as: '<path d="M6 10l6 6 6-6"/>',
    sol: '<path d="m14.5 6-6 6 6 6"/>', sag: '<path d="m9.5 6 6 6-6 6"/>', arti: '<path d="M12 5v14M5 12h14"/>',
  };
  function simge(ad) { const s = h('span', { c: 'abxa-ik', 'aria-hidden': 'true' }); s.innerHTML = '<svg viewBox="0 0 24 24">' + IK[ad] + '</svg>'; return s; }
  const titret = () => { try { if (X.al('el.titresim') && W.navigator && W.navigator.vibrate) W.navigator.vibrate(8); } catch (_) {} };
  const cihazAl = () => { try { return X.cihaz() || {}; } catch (_) { return {}; } };
  const yetenekAl = () => { try { return X.yetenek() || {}; } catch (_) { return {}; } };
  const bagliMi = k => { try { return X.bagliMi ? !!X.bagliMi(k) : true; } catch (_) { return true; } };
  const yanAl = () => (D.documentElement.getAttribute('data-ab-yan') === 'sol' ? 'sol' : 'sag');

  // ───────────────────────── biçem (bir kez; renkler sitenin değişkenlerinden, yoksa kendi nötr tonları)
  const BICEM = `
.abxa,.abxa-sayfa{--xz:var(--zemin,#fff);--xy:var(--yuzey,#f3f5f8);--xc:var(--cizgi,#d5dae1);--xt:var(--yazi,#16181d);--xs:var(--ikincil,var(--soluk,#566070));--xa:var(--acc,var(--odak,#1d5fd6));--xat:#fff;--xa2:rgba(29,95,214,.12);--xk:#b3261e;--xkt:#fff;--xi:#0f7b4f;--xd:var(--ab-dug,44px);--xg:var(--ab-aralik,6px);--xn:max(12px,var(--ab-kenar,12px))}
html[data-theme=dark] .abxa,html[data-tema=koyu] .abxa,html[data-theme=dark] .abxa-sayfa,html[data-tema=koyu] .abxa-sayfa{--xz:var(--zemin,#131922);--xy:var(--yuzey,#1b2431);--xc:var(--cizgi,#313c4f);--xt:var(--yazi,#e8edf4);--xs:var(--ikincil,var(--soluk,#a7b2c2));--xa:var(--acc,var(--odak,#6ea2ff));--xat:#0b1220;--xa2:rgba(110,162,255,.18);--xk:#ff8a80;--xkt:#1a0b0a;--xi:#4cc38a}
@media (pointer:fine){.abxa{--xd:max(32px,calc(var(--ab-dug,44px) - 10px))}html[data-ab-tekel] .abxa{--xd:var(--ab-dug,44px)}}
.abxa{position:relative;display:flex;flex-direction:column;flex:1 1 auto;min-width:0;min-height:0;width:100%;height:100%;overflow:hidden;background:var(--xz);color:var(--xt);font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-align:start;letter-spacing:normal;word-spacing:normal;-webkit-text-size-adjust:100%;text-size-adjust:100%}
html[data-ab-tekel] .abxa{flex-direction:column-reverse}
.abxa *,.abxa *::before,.abxa *::after{box-sizing:border-box}
.abxa [hidden]{display:none!important}
.abxa p{margin:0 0 8px;line-height:1.55}
.abxa h3,.abxa h4{margin:0;font-size:inherit;font-weight:inherit;line-height:1.35;letter-spacing:normal;text-transform:none}
.abxa small{font-size:13px;line-height:1.5;font-weight:400}
.abxa button,.abxa input,.abxa select,.abxa textarea{font:inherit;letter-spacing:inherit;color:inherit;margin:0;text-transform:none}
.abxa button{-webkit-tap-highlight-color:transparent;touch-action:manipulation;-webkit-appearance:none;appearance:none}
.abxa :focus-visible{outline:2px solid var(--xa);outline-offset:2px}
.abxa-ik{display:inline-flex;flex:none;width:20px;height:20px}
.abxa-ik svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.abxa-ust{flex:none;display:flex;align-items:center;gap:8px;padding:8px var(--xn);border-bottom:1px solid var(--xc);background:var(--xz)}
html[data-ab-tekel] .abxa-ust{border-bottom:0;border-top:1px solid var(--xc)}
html[data-ab-yan=sol] .abxa-ust{flex-direction:row-reverse}
.abxa-ara{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:6px;height:var(--xd);padding:0 6px 0 12px;border:1px solid var(--xc);border-radius:999px;background:var(--xy);color:var(--xs)}
.abxa-ara:focus-within{border-color:var(--xa);color:var(--xt)}
.abxa-ara-g{flex:1 1 auto;min-width:0;width:100%;height:100%;padding:0;border:0;background:transparent;color:var(--xt);font-size:16px;-webkit-appearance:none;appearance:none}
.abxa-ara-g:focus,.abxa-ara-g:focus-visible{outline:none}
.abxa-ara-g::-webkit-search-cancel-button{display:none}
.abxa-ara-g::placeholder{color:var(--xs);opacity:1}
.abxa-ara-sil{flex:none;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--xs);cursor:pointer}
.abxa-govde{flex:1 1 auto;min-height:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;overflow-anchor:none;-webkit-overflow-scrolling:touch;padding:10px var(--xn) 18px}
.abxa-d{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:var(--xd);max-width:100%;padding:6px 14px;border:1px solid var(--xc);border-radius:10px;background:var(--xz);color:var(--xt);font-size:14px;font-weight:600;line-height:1.3;text-align:center;white-space:normal;cursor:pointer;box-shadow:none;text-decoration:none}
.abxa-d:hover{background:var(--xy)}
.abxa-d.abxa-ana{background:var(--xa);border-color:var(--xa);color:var(--xat)}
.abxa-d.abxa-ince{min-height:max(32px,calc(var(--xd) - 8px));padding:4px 10px;font-size:13px;font-weight:500;border-radius:8px}
.abxa-d.abxa-simge{width:var(--xd);min-width:var(--xd);padding:0}
.abxa-d[data-emin]{background:var(--xk);border-color:var(--xk);color:var(--xkt)}
.abxa-d[data-tamam]{border-color:var(--xi);color:var(--xi)}
.abxa-d:disabled,.abxa-d[aria-disabled=true]{opacity:.5;cursor:default}
.abxa-dugmeler{display:flex;flex-wrap:wrap;align-items:center;gap:var(--xg)}
.abxa-sen{margin:0 0 10px;padding:10px 12px 12px;border:1px solid var(--xc);border-radius:14px;background:var(--xy)}
.abxa-sen-bas{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;margin-bottom:8px}
.abxa-sen-h{font-size:16px!important;font-weight:650!important}
.abxa-sen-bas small{color:var(--xs)}
.abxa-sen-cips{display:flex;gap:var(--xg);overflow-x:auto;padding:3px 3px 6px;margin:0 -3px;scrollbar-width:thin;overscroll-behavior-x:contain}
.abxa-sen-cip{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:var(--xd);padding:4px 14px;border:1px solid var(--xc);border-radius:999px;background:var(--xz);color:var(--xt);font-size:15px;white-space:nowrap;cursor:pointer}
.abxa-sen-cip[aria-pressed=true]{background:var(--xa);border-color:var(--xa);color:var(--xat);font-weight:650}
.abxa-sen-bilgi{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:6px 0 8px;color:var(--xs);font-size:13px;line-height:1.5}
.abxa-sen-duzen{display:grid;gap:8px;margin-top:10px;padding-top:10px;border-top:1px dashed var(--xc)}
.abxa-alan{display:grid;gap:4px;font-size:13px;color:var(--xs)}
.abxa-metin{width:100%;min-width:0;min-height:var(--xd);padding:6px 10px;border:1px solid var(--xc);border-radius:10px;background:var(--xz);color:var(--xt);font-size:16px}
.abxa-simgeler{display:flex;flex-wrap:wrap;gap:var(--xg)}
.abxa-simge-d{width:var(--xd);height:var(--xd);padding:0;border:1px solid var(--xc);border-radius:10px;background:var(--xz);color:var(--xt);font-size:18px;line-height:1;cursor:pointer}
.abxa-simge-d[aria-checked=true]{border-color:var(--xa);box-shadow:inset 0 0 0 2px var(--xa)}
.abxa-kapsam{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:14px;line-height:1.45;color:var(--xt)}
html[data-ab-yan=sol] .abxa-kapsam{flex-direction:row-reverse}
.abxa-kapsam label{flex:1 1 auto;min-width:0;cursor:pointer}
.abxa-bolum{margin:8px 0;border:1px solid var(--xc);border-radius:14px;background:var(--xz)}
.abxa-bolum-b{display:flex;align-items:center;gap:10px;width:100%;min-height:calc(var(--xd) + 8px);padding:8px 12px;border:0;border-radius:14px;background:transparent;color:var(--xt);text-align:start;cursor:pointer}
html[data-ab-yan=sol] .abxa-bolum-b{flex-direction:row-reverse}
.abxa-bolum-b>.abxa-ik{color:var(--xs)}
.abxa-bolum.abxa-acik>.abxa-bolum-h .abxa-ik{transform:rotate(90deg)}
.abxa-bolum-y{flex:1 1 auto;min-width:0;display:block}
.abxa-bolum-ad{display:block;font-size:16px;font-weight:650;line-height:1.35}
.abxa-bolum-alt{display:block;color:var(--xs)}
.abxa-sayac{flex:none;padding:1px 8px;border-radius:999px;background:var(--xa2);color:var(--xa);font-size:13px;font-weight:650;white-space:nowrap}
.abxa-bolum-ic{display:none;padding:0 12px 12px}
.abxa-bolum.abxa-acik>.abxa-bolum-ic,.abxa-araniyor .abxa-bolum.abxa-var>.abxa-bolum-ic{display:block}
.abxa-araniyor .abxa-bolum:not(.abxa-var),.abxa-araniyor .abxa-ara-gizle{display:none}
.abxa-araniyor .abxa-bolum-b{pointer-events:none}
.abxa-araniyor .abxa-bolum-b>.abxa-ik{visibility:hidden}
.abxa-bolum-son{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:var(--xg);margin-top:10px;padding-top:10px;border-top:1px dashed var(--xc)}
html[data-ab-yan=sol] .abxa-bolum-son{justify-content:flex-start}
.abxa-satir{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 0;border-top:1px solid var(--xc)}
html[data-ab-yan=sol] .abxa-satir{flex-direction:row-reverse}
.abxa-yazi{flex:1 1 150px;min-width:0}
.abxa-adsat{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px}
.abxa-ad{font-size:15px;font-weight:550;line-height:1.4;overflow-wrap:anywhere}
.abxa-ack{display:block;color:var(--xs);overflow-wrap:anywhere}
.abxa-rozet{flex:none;padding:0 8px;border:1px solid var(--xc);border-radius:999px;color:var(--xs);font-size:13px;line-height:1.5;white-space:nowrap}
.abxa-rozet-s{border-color:var(--xa);background:var(--xa2);color:var(--xa)}
.abxa-den{flex:0 1 auto;min-width:0;max-width:100%;display:flex;align-items:center}
.abxa-yigin>.abxa-den{flex:1 1 100%;order:3}
.abxa-don{flex:none;display:inline-flex;align-items:center;justify-content:center;width:max(32px,calc(var(--xd) - 8px));height:max(32px,calc(var(--xd) - 8px));padding:0;border:1px solid transparent;border-radius:50%;background:transparent;color:var(--xs);cursor:pointer}
.abxa-don:hover{background:var(--xy);color:var(--xt)}
.abxa-don.abxa-yok{visibility:hidden}
.abxa-satir.abxa-kosul-yok,.abxa-suz-yok{display:none!important}
.abxa-araniyor .abxa-satir.abxa-kosul-yok:not(.abxa-suz-yok){display:flex!important;opacity:.8}
.abxa-anahtar{position:relative;flex:none;width:52px;height:32px;padding:0;border:1px solid var(--xc);border-radius:999px;background:var(--xy);cursor:pointer}
.abxa-anahtar::after{content:"";position:absolute;left:-4px;right:-4px;top:calc((30px - var(--xd))/2);bottom:calc((30px - var(--xd))/2)}
.abxa-anahtar-top{position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35);pointer-events:none}
.abxa-anahtar[aria-checked=true]{background:var(--xa);border-color:var(--xa)}
.abxa-anahtar[aria-checked=true] .abxa-anahtar-top{transform:translateX(20px)}
.abxa-anahtar:disabled{opacity:.55;cursor:default}
.abxa-parca{display:flex;flex-wrap:wrap;gap:var(--xg);min-width:0;max-width:100%}
.abxa-yigin .abxa-parca{width:100%}
.abxa-parca-d{flex:1 1 auto;min-width:0;min-height:var(--xd);padding:6px 12px;border:1px solid var(--xc);border-radius:10px;background:var(--xz);color:var(--xt);font-size:14px;line-height:1.35;text-align:center;overflow-wrap:anywhere;cursor:pointer}
.abxa-parca-uzun .abxa-parca-d{flex-basis:100%;text-align:start}
.abxa-parca-d[aria-checked=true]{border-color:var(--xa);background:var(--xa2);box-shadow:inset 0 0 0 1px var(--xa);font-weight:650}
.abxa-parca-d[aria-disabled=true]{opacity:.5;cursor:default}
.abxa-secim{width:100%;min-width:0;max-width:100%;min-height:var(--xd);padding:6px 10px;border:1px solid var(--xc);border-radius:10px;background:var(--xz);color:var(--xt);font-size:16px}
.abxa-sayi-sar{display:flex;align-items:center;gap:8px;width:100%;min-width:0}
.abxa-surgu{flex:1 1 auto;min-width:0;width:100%;height:var(--xd);margin:0;padding:0;accent-color:var(--xa);background:transparent;cursor:pointer}
.abxa-sayi{flex:none;width:76px;min-height:max(32px,calc(var(--xd) - 8px));padding:4px 6px;border:1px solid var(--xc);border-radius:8px;background:var(--xz);color:var(--xt);font-size:16px;text-align:right}
.abxa-birim{flex:none;min-width:22px;color:var(--xs);font-size:13px}
.abxa-sirali{display:grid;gap:8px;width:100%;min-width:0}
.abxa-cipler,.abxa-cip-ekle{display:flex;flex-wrap:wrap;align-items:center;gap:var(--xg);min-width:0}
.abxa-cip{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:var(--xd);max-width:100%;padding:4px 14px;border:1px solid var(--xc);border-radius:999px;background:var(--xy);color:var(--xt);font-size:14px;line-height:1.3;cursor:pointer;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.abxa-cipler .abxa-cip{cursor:grab}
.abxa-cip[aria-pressed=true]{border-color:var(--xa);background:var(--xa2);box-shadow:inset 0 0 0 2px var(--xa)}
.abxa-cip.abxa-hazir{transform:scale(1.06)}
.abxa-cip.abxa-suruk{z-index:3;opacity:.92;box-shadow:0 8px 22px rgba(10,20,40,.3);cursor:grabbing}
.abxa-cip.abxa-once::before,.abxa-cip.abxa-sonra::after{content:"";position:absolute;top:2px;bottom:2px;width:3px;border-radius:2px;background:var(--xa)}
.abxa-cip.abxa-once::before{left:-5px}
.abxa-cip.abxa-sonra::after{right:-5px}
.abxa-cip-soluk{opacity:.6}
.abxa-cip-yeni{border-style:dashed;background:transparent;color:var(--xs)}
.abxa-renk{width:var(--xd);min-width:var(--xd);padding:0}
.abxa-renk i{display:block;width:62%;height:62%;border:1px solid rgba(127,127,127,.55);border-radius:50%}
.abxa-cip-arac{display:flex;flex-wrap:wrap;align-items:center;gap:var(--xg);padding:8px;border:1px dashed var(--xc);border-radius:12px}
.abxa-cip-kim{flex:1 1 70px;min-width:0;color:var(--xs);font-size:13px;overflow-wrap:anywhere}
.abxa-renk-sec{position:relative;overflow:hidden}
.abxa-renk-sec:focus-within{outline:2px solid var(--xa);outline-offset:2px}
.abxa-renk-sec input{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;opacity:0;cursor:pointer}
.abxa-cip-ekle-ad,.abxa-bos-not{color:var(--xs);font-size:13px}
.abxa-deneme{position:sticky;top:0;z-index:2;margin:8px 0;padding:8px 10px 10px;border:1px solid var(--xc);border-radius:14px;background:var(--xy);box-shadow:0 4px 14px rgba(10,20,40,.1)}
.abxa-kisa .abxa-deneme{position:static;box-shadow:none}
.abxa-deneme-ust{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin-bottom:6px}
.abxa-deneme-ust b{font-size:14px;font-weight:650}
.abxa-olcum{flex:1 1 120px;min-width:0;color:var(--xs);font-size:13px;font-variant-numeric:tabular-nums}
.abxa-tuval-sar{position:relative;height:132px;border:1px solid var(--xc);border-radius:10px;background:#fff;overflow:hidden}
.abxa-tuval{display:block;width:100%;height:100%;touch-action:none;cursor:crosshair}
.abxa-tuval-ipucu{position:absolute;left:10px;bottom:6px;right:70px;color:#5b6472;font-size:13px;line-height:1.4;pointer-events:none}
.abxa-egri{position:absolute;right:6px;top:6px;width:56px;height:56px;border:1px solid #d5dae1;border-radius:8px;background:rgba(255,255,255,.92);pointer-events:none}
.abxa-canli{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px 12px;margin:0 0 10px;padding:0}
.abxa-canli div{min-width:0}
.abxa-canli dt{color:var(--xs);font-size:13px;font-weight:400}
.abxa-canli dd{margin:0;font-weight:600;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.abxa-ped{display:flex;align-items:center;justify-content:center;min-height:104px;margin:8px 0;padding:10px;border:2px dashed var(--xc);border-radius:14px;color:var(--xs);text-align:center;touch-action:none;-webkit-user-select:none;user-select:none}
.abxa-gunluk{max-height:220px;overflow:auto;margin:8px 0;padding:8px 10px;border:1px solid var(--xc);border-radius:10px;background:var(--xy);font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere}
.abxa-liste{display:grid;gap:6px;margin:0 0 10px;padding:0;list-style:none}
.abxa-liste li{display:flex;align-items:flex-start;gap:8px;margin:0;line-height:1.5}
.abxa-liste li>span{flex:1 1 auto;min-width:0}
.abxa-liste li::before{content:"•";flex:none;width:18px;text-align:center;color:var(--xs)}
.abxa-liste li[data-d=iyi]::before{content:"✓";color:var(--xi);font-weight:700}
.abxa-liste li[data-d=kotu]::before{content:"✕";color:var(--xk);font-weight:700}
.abxa-kutu-metin{display:block;width:100%;min-height:96px;margin:8px 0;padding:8px 10px;border:1px solid var(--xc);border-radius:10px;background:var(--xz);color:var(--xt);font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;resize:vertical}
.abxa-ogret{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;gap:10px;padding:12px var(--xn) 14px;background:var(--xz);overflow-y:auto;overscroll-behavior:contain}
.abxa-ogret-ust{display:flex;align-items:center;gap:10px}
html[data-ab-yan=sol] .abxa-ogret-ust{flex-direction:row-reverse}
.abxa-ogret-ad{flex:1 1 auto;min-width:0;font-size:17px!important;font-weight:700!important;line-height:1.3}
.abxa-adimlar{display:flex;gap:6px}
.abxa-adimlar i{flex:1;height:5px;border-radius:3px;background:var(--xc)}
.abxa-adimlar i[data-d=simdi]{background:var(--xa)}
.abxa-adimlar i[data-d=iyi]{background:var(--xi)}
.abxa-adimlar i[data-d=kotu]{background:var(--xk)}
.abxa-ogret-ne{margin:0!important;font-size:16px;line-height:1.5}
.abxa-hedef{flex:1 1 auto;min-height:170px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:14px;border:2px dashed var(--xa);border-radius:18px;background:var(--xa2);text-align:center;touch-action:none}
.abxa-hedef[data-d=iyi]{border-style:solid;border-color:var(--xi)}
.abxa-hedef-yazi{max-width:34em;margin:0!important;font-size:17px;line-height:1.7;-webkit-user-select:text!important;user-select:text!important;cursor:text}
.abxa-hedef-yazi[hidden]+.abxa-hedef-bos{display:block}
.abxa-hedef-bos{color:var(--xs);font-size:15px}
.abxa-gosterge{min-height:1.5em;color:var(--xs);font-size:13px;font-variant-numeric:tabular-nums}
.abxa-sonuc{min-height:1.5em;font-weight:650}
.abxa-sonuc[data-d=iyi]{color:var(--xi)}
.abxa-sonuc[data-d=kotu]{color:var(--xk)}
.abxa-ogret-alt{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:var(--xg)}
html[data-ab-yan=sol] .abxa-ogret-alt{justify-content:flex-start}
.abxa-ozet{flex:1 1 auto;min-height:0}
.abxa-ozet li{display:block}
.abxa-ozet li::before{float:left;margin-right:8px}
.abxa-oneri{display:flex;flex-wrap:wrap;gap:var(--xg);margin:6px 0 2px 26px}
.abxa-kart{padding:10px 0;border-top:1px solid var(--xc)}
.abxa-kart h4{margin:0 0 2px;font-size:15px;font-weight:650}
.abxa-kart p{margin:0 0 8px;color:var(--xs);font-size:14px}
.abxa-rehber{margin:10px 0 4px;padding:10px 12px;border:1px solid var(--xc);border-radius:12px;background:var(--xy)}
.abxa-rehber h4{margin:0 0 6px;font-size:15px;font-weight:650}
.abxa-rehber .abxa-liste{margin-bottom:8px}
.abxa-rehber b{font-weight:650}
.abxa-yakin{margin:0;padding:0;list-style:none;opacity:.72}
.abxa-yakin li{margin:0;padding:8px 0;border-top:1px solid var(--xc)}
.abxa-yakin li:first-child{border-top:0}
.abxa-yakin b{display:block;font-weight:550}
.abxa-yakin small{display:block;color:var(--xs)}
.abxa-bos{margin:18px 0;color:var(--xs);text-align:center}
.abxa-bildir{position:absolute;left:50%;bottom:14px;z-index:8;max-width:calc(100% - 24px);transform:translateX(-50%);padding:8px 14px;border-radius:999px;background:var(--xt);color:var(--xz);font-size:14px;line-height:1.4;text-align:center;box-shadow:0 6px 20px rgba(10,20,40,.3);pointer-events:none}
.abxa-bildir:empty{display:none}
html[data-ab-tekel] .abxa-bildir{top:14px;bottom:auto}
.abp.abxa-pen>.abp-ic{display:flex;flex-direction:column;padding:0;overflow:hidden}
.abxa-sayfa{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147482500;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;pointer-events:none}
.abxa-perde{position:absolute;left:0;top:0;right:0;bottom:0;background:rgba(10,16,28,.4);opacity:0;pointer-events:auto;touch-action:none}
.abxa-kutu{position:relative;display:flex;flex-direction:column;width:100%;max-width:760px;height:86vh;height:min(86dvh,calc(100% - 12px));max-height:calc(100% - 12px);padding-bottom:calc(var(--ab-alt,0px) + env(safe-area-inset-bottom,0px));border:1px solid var(--xc);border-bottom:0;border-radius:18px 18px 0 0;background:var(--xz);color:var(--xt);box-shadow:0 -12px 40px rgba(10,20,40,.28);transform:translateY(105%);overflow:hidden;outline:none;pointer-events:auto}
html[data-ab-tekel] .abxa-kutu{height:max(340px,var(--ab-erisim,55vh))}
.abxa-sayfa.abxa-gel .abxa-kutu{transform:none}
.abxa-sayfa.abxa-gel .abxa-perde{opacity:1}
.abxa-sayfa.abxa-gidiyor,.abxa-sayfa.abxa-gidiyor *{pointer-events:none!important}
.abxa-tut{flex:none;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 0 3px;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none}
.abxa-tut-cubuk{width:40px;height:5px;border-radius:3px;background:var(--xc)}
.abxa-tut-ad{font:650 13px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--xs)}
.abxa-araniyor .abxa-ara-gizle.abxa-ara-goster{display:block}
.abxa-sd{display:flex;flex-direction:column;gap:12px;margin:0 0 14px;min-width:0}
.abxa-sd-yerler{display:flex;flex-direction:column;gap:10px;min-width:0}
.abxa-sd h4.abxa-sd-bas{font-weight:650;font-size:16px}
.abxa-sd h5{margin:0 0 4px;font:inherit;font-weight:650;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px}
.abxa-sd h5 small{color:var(--xs)}
.abxa-sd-ac{margin:0;color:var(--xs);font-size:13px}
.abxa-sd-yer{border:1px solid var(--xc);border-radius:12px;padding:8px 10px;background:var(--xy);min-width:0}
.abxa-sd ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.abxa-sd li{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;padding:4px 0;border-top:1px solid var(--xc);min-width:0}
.abxa-sd li:first-child{border-top:0}
.abxa-sd-ad{flex:1 1 8.5rem;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:2px;font-weight:600;overflow-wrap:anywhere}
.abxa-sd-ko{display:flex;align-items:center;gap:6px;flex:0 0 auto;max-width:100%}
.abxa-sd-b{display:inline-flex;align-items:center;justify-content:center;min-width:var(--ab-dug,44px);min-height:var(--ab-dug,44px);padding:0;border:1px solid var(--xc);border-radius:10px;background:var(--xz);color:var(--xt);cursor:pointer}
.abxa-sd-b:hover{background:var(--xy)}
.abxa-sd-b:disabled{opacity:.4;cursor:default}
.abxa-sd select{min-height:var(--ab-dug,44px);min-width:0;max-width:100%;padding:4px 8px;border:1px solid var(--xc);border-radius:10px;background:var(--xz);color:var(--xt);font-size:15px}
.abxa-sd-roz{font-size:12px;font-weight:600;line-height:1.5;padding:0 8px;border-radius:999px;background:var(--xa2);color:var(--xt)}
.abxa-sd-not{font-size:12px;font-weight:400;color:var(--xs);opacity:.85}
.abxa-sd-bos{margin:0;color:var(--xs);font-size:13px}
.abxa-sd .abxa-d{min-height:var(--ab-dug,44px)}
.abxa-sd-vars{display:flex;flex-direction:column;gap:6px;border-top:1px dashed var(--xc);padding-top:10px}
.abxa-sd-vd{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
@media (prefers-reduced-motion:no-preference){.abxa-kutu{transition:transform .24s cubic-bezier(.2,.8,.2,1)}.abxa-kutu.abxa-surukleniyor{transition:none}.abxa-perde{transition:opacity .2s}.abxa-anahtar-top,.abxa-bolum-b>.abxa-ik{transition:transform .14s}}
@supports (background:color-mix(in srgb,red 10%,transparent)){.abxa,.abxa-sayfa,html[data-theme=dark] .abxa,html[data-tema=koyu] .abxa{--xa2:color-mix(in srgb,var(--xa) 15%,transparent)}}`;
  function bicemKoy() {
    if (D.getElementById('abxa-bicem')) return;
    const s = D.createElement('style'); s.id = 'abxa-bicem'; s.textContent = BICEM; (D.head || D.documentElement).appendChild(s);
  }

  // ───────────────────────── durum
  let P = null;                                   // açık panel
  let SM = null;                                  // şema (her açılışta tazelenir)
  const SON = { acik: null, kapsam: false };      // bu belgede son görünüm: yeniden açınca aynı bölümler açık gelir
  const DST = new Map();                          // X.destekli önbelleği (her eşlemede boşalır)
  const dst = id => { let v = DST.get(id); if (v === undefined) { try { v = !!X.destekli(id); } catch (_) { v = true; } DST.set(id, v); } return v; };

  function bildir(metin) {
    if (!P || !P.bildir) return;
    const b = P.bildir; b.textContent = metin || ''; W.clearTimeout(P.bildirZ);
    if (metin) P.bildirZ = W.setTimeout(() => { if (P && P.bildir === b) b.textContent = ''; }, 3200);
  }
  // iki adımlı onay: ilk dokunuş düğmeyi «emin misin» hâline getirir, yanına Vazgeç koyar; ikinci dokunuş işi yapar
  function onayli(dugme, soru, yap) {
    const ilk = dugme.textContent; let z = 0, t0 = 0, vaz = null;
    const birak = () => {
      if (!z) return; W.clearTimeout(z); z = 0; dugme.removeAttribute('data-emin'); dugme.textContent = ilk;
      if (vaz) { vaz.remove(); vaz = null; }
      if (P) P.emin.delete(birak);
    };
    dugme.addEventListener('click', () => {
      if (z) { if (now() - t0 < 450) return; birak(); yap(); return; }   // çift tık tek adım sayılmaz
      t0 = now(); dugme.setAttribute('data-emin', '1'); dugme.textContent = soru;
      vaz = h('button', { type: 'button', c: dugme.className.replace(/\babxa-ana\b/, ''), t: 'Vazgeç' });
      vaz.addEventListener('click', () => { birak(); try { dugme.focus({ preventScroll: true }); } catch (_) {} });
      if (dugme.parentNode) dugme.parentNode.insertBefore(vaz, dugme.nextSibling);
      z = W.setTimeout(birak, 8000); if (P) P.emin.add(birak);
    });
    return birak;
  }
  // ayarı yazar: «yalnız bu senaryoya» açıksa değişiklik etkin senaryoya özel olur
  function ayarYaz(k, v) {
    let sid = ''; try { sid = X.senaryo(); } catch (_) {}
    try { return P && P.kapsam && sid && sid !== 'serbest' ? X.yaz(k, v, { senaryo: sid }) : X.yaz(k, v); } catch (_) { return false; }
  }
  function panoyaYaz(metin, yedekKap, tamam) {   // pano yoksa: metin seçili bir kutuda gösterilir
    const yedek = () => {
      if (!yedekKap) return;
      let kutu = yedekKap.querySelector('.abxa-kutu-metin[data-yedek]');
      if (!kutu) { kutu = h('textarea', { c: 'abxa-kutu-metin', 'data-yedek': '1', readonly: true, rows: '5', 'aria-label': 'Kopyalanacak metin' }); yedekKap.appendChild(kutu); }
      kutu.value = metin; kutu.hidden = false;
      try { kutu.focus({ preventScroll: true }); kutu.select(); } catch (_) {}
      let ok = false; try { ok = D.execCommand && D.execCommand('copy'); } catch (_) {}
      bildir(ok ? (tamam || 'Kopyalandı.') : 'Pano kapalı: metin seçili, elle kopyala.');
    };
    try {
      const n = W.navigator;
      if (n && n.clipboard && n.clipboard.writeText) { n.clipboard.writeText(metin).then(() => bildir(tamam || 'Kopyalandı.'), yedek); return; }
    } catch (_) {}
    yedek();
  }

  // ───────────────────────── satırlar: şemadaki her bağlı ayar bir satır
  // seçenekleri araç olan ayarlar: seçenek X.destekli(önek + değer) değilse «(yakında)» görünür, seçilemez (şemada `destek` alanı varsa o geçerli)
  const ARAC_ON = { 'tus.basili': 'tut:', 'tus.silgiUcu': 'tut:', 'arac.ilk': 'arac:', 'hizli.liste': 'arac:' };
  const ARAC_MUAF = { yok: 1, son: 1 };
  function secDestek(t) {   // → v => seçilebilir mi · null: kısıt yok
    if (t.tip === 'eylem') return v => dst(v);
    const on = t.destek || ARAC_ON[t.k]; if (!on) return null;
    const l = (t.s || []).filter(o => !ARAC_MUAF[o[0]]);
    if (!l.some(o => dst(on + o[0]))) return null;   // ayarı bağlayan motor araç desteğini hiç bildirmemiş: kısıtlama yapılmaz
    return v => !!ARAC_MUAF[v] || dst(on + v);
  }
  // başka bir ayara bağlı satırlar: koşul sağlanmıyorsa gizlenir (aramada yine bulunur)
  const KOSUL = {
    'rol.metin': A => A.rol === 'cizvurgu', 'uc.aci': A => A['uc.tip'] === 'kaligrafi', 'cizgi.px': A => A['cizgi.kalinlik'] === 'ozel',
    'basinc.egri': A => A['basinc.acik'], 'basinc.gama': A => A['basinc.acik'] && A['basinc.egri'] === 'ozel', 'basinc.taban': A => A['basinc.acik'],
    'basinc.tavan': A => A['basinc.acik'], 'basinc.guc': A => A['basinc.acik'], 'egim.guc': A => A['egim.acik'], 'hiz.guc': A => A['hiz.acik'],
    'denge.guc': A => A['denge.kip'] !== 'yok', 'sekil.ms': A => A['uc.cizBekle'], 'lazer.ms': A => A['lazer.kip'] === 'iz',
    'imlec.bicim': A => A['imlec.goster'], 'serit.miniOlcek': A => A['serit.mini'], 'el.erisim': A => A['el.tekEl'],
    'avuc.boy': A => A['avuc.red'], 'avuc.ms': A => A['avuc.red'],
  };
  // çekirdeğin başka bir ayara göre zorladığı değerler: satır kilitli görünür
  const KILIT = { oto: A => (A.rol === 'ciz' || A.rol === 'cizvurgu' ? '«Yalnız çizim» görevlerinde hep açık.' : '') };
  // kilitlemeyen uyarı: ayar seçilebilir ama bu cihazda karşılığı yok (cihazın yeteneği kalem olaylarından ve «Tuşu öğret»ten öğrenilir)
  const TUS_YOK = 'Bu cihazda çalışmıyor: tuş basılıyken kalem ekrana değince tarayıcı o hareketi siteye iletmiyor (yazı seçmeye ayırıyor). Yerine «Havada tuşa tek bas» satırını kullan.';
  const tusYok = () => (yetenekAl().temasAkis === false ? TUS_YOK : '');
  const UYARI = { 'tus.basili': tusYok, 'tus.tut': tusYok };

  function okGez(e, kap, sec, dongu) {   // ok tuşlarıyla öğeler arasında odak · → odaklanan öğe ya da null
    const y = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : e.key === 'Home' ? -9 : e.key === 'End' ? 9 : 0;
    if (!y || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return null;
    const L = Array.prototype.filter.call(kap.querySelectorAll(sec), x => !x.disabled && x.getAttribute('aria-disabled') !== 'true');
    if (!L.length) return null;
    let i = L.indexOf(D.activeElement);
    if (y === -9) i = 0; else if (y === 9) i = L.length - 1; else if (i < 0) i = 0; else if (dongu) i = (i + y + L.length) % L.length; else i = sik(i + y, 0, L.length - 1);
    e.preventDefault(); e.stopPropagation();
    L.forEach((x, j) => { x.tabIndex = j === i ? 0 : -1; });
    try { L[i].focus(); } catch (_) {}
    return L[i];
  }
  function anahtarYap(kimD, ackId) {
    return h('button', { type: 'button', role: 'switch', c: 'abxa-anahtar', id: kimD, 'aria-checked': 'false', 'aria-describedby': ackId }, h('span', { c: 'abxa-anahtar-top', 'aria-hidden': 'true' }));
  }

  const YAP = {};
  YAP.ac = (S, kim) => {
    const b = anahtarYap(kim, S.ackId); S.ad.setAttribute('for', kim); S.den.appendChild(b);
    b.addEventListener('click', () => { ayarYaz(S.t.k, b.getAttribute('aria-checked') !== 'true'); });
    S.guncelle = (v, kilit) => { const d = v ? 'true' : 'false'; if (b.getAttribute('aria-checked') !== d) b.setAttribute('aria-checked', d); b.disabled = !!kilit; };
  };
  function secimYap(S, kim, liste) {   // açılır liste · liste() → [[değer, ad, seçilebilir, senaryo mu]]
    const sel = h('select', { c: 'abxa-secim', id: kim, 'aria-describedby': S.ackId }); let imza = null;
    S.ad.setAttribute('for', kim); S.el.classList.add('abxa-yigin'); S.den.appendChild(sel);
    sel.addEventListener('change', () => { if (!ayarYaz(S.t.k, sel.value)) esleIste(); });
    S.guncelle = (v, kilit) => {
      const l = liste(), varMi = l.some(o => o[0] === v);
      const im = l.map(o => o[0] + '\u0001' + o[1] + '\u0001' + (o[2] ? 1 : 0)).join('\u0002') + (varMi ? '' : '\u0002+' + v);
      if (im !== imza) {
        imza = im; sel.textContent = ''; let og = null;
        l.forEach(o => {
          const op = h('option', { value: o[0], t: o[1] + (o[2] ? '' : ' (yakında)') }); if (!o[2]) op.disabled = true;
          if (o[3]) { if (!og) { og = h('optgroup', { label: 'Senaryoya geç' }); sel.appendChild(og); } og.appendChild(op); } else sel.appendChild(op);
        });
        if (!varMi) { const op = h('option', { value: v, t: String(v) + ' (artık yok)' }); op.disabled = true; sel.appendChild(op); }
      }
      if (sel.value !== v) sel.value = v;
      sel.disabled = !!kilit;
      const o = l.find(x => x[0] === v); S.araEk = duz(o ? o[1] : '');
    };
  }
  YAP.sec = (S, kim) => {
    const t = S.t, sec = Array.isArray(t.s) ? t.s : [];
    if (sec.length > 4) { secimYap(S, kim, () => { const f = secDestek(t); return sec.map(o => [o[0], o[1], !f || f(o[0])]); }); return; }
    const g = h('div', { c: 'abxa-parca', role: 'radiogroup', 'aria-labelledby': kim + '-ad', 'aria-describedby': S.ackId });
    if (sec.reduce((n, o) => n + String(o[1]).length, 0) > 22) { S.el.classList.add('abxa-yigin'); if (sec.some(o => String(o[1]).length > 26)) g.classList.add('abxa-parca-uzun'); }
    const dl = sec.map(o => { const d = h('button', { type: 'button', role: 'radio', c: 'abxa-parca-d', 'data-v': o[0], 'aria-checked': 'false', tabindex: '-1', t: o[1] }); g.appendChild(d); return d; });
    const sec1 = d => { if (d && d.getAttribute('aria-disabled') !== 'true') ayarYaz(t.k, d.getAttribute('data-v')); };
    g.addEventListener('click', e => sec1(e.target.closest ? e.target.closest('.abxa-parca-d') : null));
    g.addEventListener('keydown', e => { const d = okGez(e, g, '.abxa-parca-d', true); if (d) sec1(d); });
    S.den.appendChild(g);
    S.guncelle = (v, kilit) => {
      const f = secDestek(t); let odak = false;
      dl.forEach((d, i) => {
        const dv = sec[i][0], ok = !f || f(dv), on = dv === v, m = sec[i][1] + (ok ? '' : ' (yakında)');
        if (d.textContent !== m) d.textContent = m;
        d.setAttribute('aria-checked', on ? 'true' : 'false');
        if (ok && !kilit) d.removeAttribute('aria-disabled'); else d.setAttribute('aria-disabled', 'true');
        d.tabIndex = on ? 0 : -1; if (on) odak = true;
      });
      if (!odak && dl[0]) dl[0].tabIndex = 0;
    };
  };
  YAP.eylem = (S, kim) => secimYap(S, kim, () => {
    if (!P.eylemL) {
      P.eylemL = SM.eylemler.map(e => [e[0], e[1], dst(e[0])]);
      try { X.senaryolar().forEach(s => P.eylemL.push(['senaryo:' + s.id, 'Senaryo: ' + s.ad, true, 1])); } catch (_) {}
    }
    return P.eylemL;
  });
  YAP.sayi = (S, kim) => {
    const t = S.t, en = typeof t.en === 'number' ? t.en : 0, cok = typeof t.cok === 'number' ? t.cok : 100, adim = t.adim > 0 ? t.adim : 1;
    const r = h('input', { type: 'range', c: 'abxa-surgu', id: kim, min: String(en), max: String(cok), step: String(adim), 'aria-describedby': S.ackId });
    const n = h('input', { type: 'number', c: 'abxa-sayi', min: String(en), max: String(cok), step: String(adim), inputmode: 'decimal', 'aria-label': (t.ad || t.k) + ': sayı olarak' });
    let z = 0, bek = null;
    S.ad.setAttribute('for', kim); S.el.classList.add('abxa-yigin');
    S.den.appendChild(h('div', { c: 'abxa-sayi-sar' }, r, n, t.birim ? h('span', { c: 'abxa-birim', t: t.birim }) : null));
    r.addEventListener('input', () => {   // sürüklerken canlı yazılır (kare başına en çok bir kez)
      bek = +r.value; n.value = r.value;
      if (!z) z = raf(() => { z = 0; if (bek != null) { const v = bek; bek = null; ayarYaz(t.k, v); } });
    });
    r.addEventListener('change', () => { bek = null; ayarYaz(t.k, +r.value); });
    n.addEventListener('change', () => { const v = parseFloat(String(n.value).replace(',', '.')); if (isFinite(v) && ayarYaz(t.k, v)) return; n.value = String(X.al(t.k)); });
    n.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); n.blur(); } });
    S.guncelle = (v, kilit) => {
      if (+r.value !== v && bek == null) r.value = String(v);
      if (D.activeElement !== n && +n.value !== v) n.value = String(v);
      r.disabled = n.disabled = !!kilit;
    };
  };
  // sıralanabilir çipler (liste ve renk): dokun = seç, sürükle = sırala, seçili öğe için ok / çıkar düğmeleri, altta eklenebilecekler
  const YENI_RENK = ['#111111', '#1d4ed8', '#dc2626', '#16a34a', '#f59e0b', '#7c3aed', '#0891b2', '#db2777'];
  function siraliYap(S, kim, renk) {
    const t = S.t, tum = Array.isArray(t.s) ? t.s : [];
    const cipler = h('div', { c: 'abxa-cipler', role: 'group', 'aria-labelledby': kim + '-ad', 'aria-describedby': S.ackId });
    const kimM = h('span', { c: 'abxa-cip-kim' });
    const once = h('button', { type: 'button', c: 'abxa-d abxa-ince', 'data-is': 'once', 'aria-label': 'Öne al' }, simge('sol'), 'Öne');
    const sonra = h('button', { type: 'button', c: 'abxa-d abxa-ince', 'data-is': 'sonra', 'aria-label': 'Arkaya al' }, 'Arkaya', simge('sag'));
    const renkG = renk ? h('input', { type: 'color', 'aria-label': 'Rengi değiştir' }) : null;
    const renkD = renk ? h('span', { c: 'abxa-d abxa-ince abxa-renk-sec' }, 'Rengi değiştir', renkG) : null;
    const cikarD = h('button', { type: 'button', c: 'abxa-d abxa-ince', 'data-is': 'cikar', t: 'Çıkar' });
    const arac = h('div', { c: 'abxa-cip-arac', role: 'group', 'aria-label': 'Seçili öğe', hidden: true }, kimM, once, sonra, renkD, cikarD);
    const ekleK = h('div', { c: 'abxa-cip-ekle' });
    S.el.classList.add('abxa-yigin'); S.den.appendChild(h('div', { c: 'abxa-sirali' }, cipler, arac, ekleK));
    let deger = [], secili = -1, odakI = -1, odakIs = '', sr = null, tikYut = 0, ekleImza = null, rz = 0, rbek = null;
    const adOf = v => { const o = tum.find(x => x[0] === v); return o ? o[1] : v; };
    const yazL = (l, odak, is) => { odakI = odak == null ? -1 : odak; odakIs = is || ''; if (!ayarYaz(t.k, l)) { odakI = -1; odakIs = ''; bildir(renk ? 'En az bir, en çok sekiz renk olur.' : 'Bu liste yazılamadı.'); esleIste(); } };
    const tasi = (i, y, is) => { const j = i + y; if (i < 0 || j < 0 || j >= deger.length) return; const l = deger.slice(), x = l.splice(i, 1)[0]; l.splice(j, 0, x); secili = j; yazL(l, is ? -1 : j, is); };
    const cikar = i => { if (i < 0 || i >= deger.length || (renk && deger.length <= 1)) return; const l = deger.slice(); l.splice(i, 1); secili = -1; yazL(l, Math.min(i, l.length - 1)); };
    function ciz() {
      const f = renk ? null : secDestek(t);
      if (secili >= deger.length) secili = -1;
      if (cipler.querySelectorAll('.abxa-cip').length !== deger.length) {
        cipler.textContent = '';
        deger.forEach((v, i) => cipler.appendChild(h('button', { type: 'button', c: 'abxa-cip' + (renk ? ' abxa-renk' : ''), 'data-i': String(i) }, renk ? h('i') : null)));
        if (!deger.length) cipler.appendChild(h('span', { c: 'abxa-bos-not', t: 'Liste boş: aşağıdan ekle.' }));
      }
      const C = cipler.querySelectorAll('.abxa-cip');
      deger.forEach((v, i) => {
        const c = C[i], on = i === secili;
        c.setAttribute('aria-pressed', on ? 'true' : 'false'); c.tabIndex = (secili < 0 ? i === 0 : on) ? 0 : -1;
        if (renk) { c.firstChild.style.background = v; c.setAttribute('aria-label', 'Renk ' + (i + 1) + ': ' + v); c.title = v; }
        else { const ok = !f || f(v), m = adOf(v) + (ok ? '' : ' (yakında)'); if (c.textContent !== m) c.textContent = m; c.classList.toggle('abxa-cip-soluk', !ok); }
      });
      arac.hidden = secili < 0;
      if (secili >= 0) {
        kimM.textContent = (renk ? 'Renk ' + (secili + 1) + ': ' + deger[secili] : adOf(deger[secili])) + ' · ' + (secili + 1) + ' / ' + deger.length;
        once.disabled = secili === 0; sonra.disabled = secili === deger.length - 1; cikarD.disabled = renk && deger.length <= 1;
        if (renkG && D.activeElement !== renkG && renkG.value !== deger[secili]) renkG.value = deger[secili];
      }
      const kalan = renk ? (deger.length < 8 ? ['+'] : []) : tum.filter(o => deger.indexOf(o[0]) < 0).map(o => o[0]);
      const im = kalan.join('\u0001') + '|' + (f ? kalan.map(v => (f(v) ? 1 : 0)).join('') : '');
      if (im !== ekleImza) {
        ekleImza = im; ekleK.textContent = '';
        if (kalan.length) ekleK.appendChild(h('span', { c: 'abxa-cip-ekle-ad', t: 'Ekle:' }));
        kalan.forEach(v => {
          const ok = renk || !f || f(v);
          const b = h('button', { type: 'button', c: 'abxa-cip abxa-cip-yeni', 'data-ekle': v }, simge('arti'), renk ? 'Renk ekle' : adOf(v) + (ok ? '' : ' (yakında)'));
          if (!ok) b.disabled = true; ekleK.appendChild(b);
        });
      }
      if (odakIs) { const b = arac.querySelector('[data-is="' + odakIs + '"]'); odakIs = ''; if (b && !b.disabled) { try { b.focus({ preventScroll: true }); } catch (_) {} } else if (secili >= 0) odakI = secili; }
      if (odakI >= 0) { const c = C[odakI]; odakI = -1; if (c) { try { c.focus({ preventScroll: true }); } catch (_) {} } }
    }
    once.addEventListener('click', () => tasi(secili, -1, 'once'));
    sonra.addEventListener('click', () => tasi(secili, 1, 'sonra'));
    cikarD.addEventListener('click', () => cikar(secili));
    if (renkG) {
      const yolla = son => { const v = String(renkG.value || '').toLowerCase(); if (secili < 0 || !/^#[0-9a-f]{6}$/.test(v) || deger[secili] === v) return; const l = deger.slice(); l[secili] = v; ayarYaz(t.k, l); if (son) rbek = null; };
      renkG.addEventListener('input', () => { rbek = 1; if (!rz) rz = raf(() => { rz = 0; if (rbek) yolla(false); }); });
      renkG.addEventListener('change', () => yolla(true));
    }
    ekleK.addEventListener('click', e => {
      const b = e.target.closest ? e.target.closest('[data-ekle]') : null; if (!b || b.disabled) return;
      let v = b.getAttribute('data-ekle');
      if (renk) { const var_ = deger.map(x => String(x).toLowerCase()); v = YENI_RENK.find(x => var_.indexOf(x) < 0) || '#6b7280'; }
      secili = deger.length; yazL(deger.concat([v]), deger.length);
    });
    cipler.addEventListener('click', e => {
      const c = e.target.closest ? e.target.closest('.abxa-cip') : null; if (!c || now() - tikYut < 350) return;
      const i = +c.getAttribute('data-i'); secili = secili === i ? -1 : i; ciz();
    });
    cipler.addEventListener('keydown', e => {
      const c = e.target.closest ? e.target.closest('.abxa-cip') : null; if (!c) return;
      const i = +c.getAttribute('data-i'), y = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (y && (e.ctrlKey || e.altKey || e.shiftKey)) { e.preventDefault(); e.stopPropagation(); tasi(i, y); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); cikar(i); }
      else okGez(e, cipler, '.abxa-cip');
    });
    // sürükleyerek sırala: fare ve kalem hemen; parmak kısa basılı tutunca (yoksa parmak sayfayı gezdirir)
    const isaretSil = () => { for (const c of cipler.children) c.classList.remove('abxa-once', 'abxa-sonra'); };
    const birak = () => {
      if (!sr) return; W.clearTimeout(sr.z); const c = sr.el; c.classList.remove('abxa-suruk', 'abxa-hazir'); c.style.transform = ''; isaretSil();
      try { c.releasePointerCapture(sr.id); } catch (_) {} sr = null;
    };
    function hedef(x, y) {   // bırakılacak sıra (sürüklenen çıkarılmış listede)
      const L = Array.prototype.filter.call(cipler.querySelectorAll('.abxa-cip'), c => c !== sr.el); if (!L.length) return 0;
      const R = L.map(c => c.getBoundingClientRect()); let en = R[0], enD = 1e9;
      R.forEach(r => { const d = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0; if (d < enD) { enD = d; en = r; } });
      let j = -1, son = -1;
      for (let i = 0; i < L.length; i++) { if (Math.abs(R[i].top - en.top) > R[i].height / 2) continue; son = i; if (x < R[i].left + R[i].width / 2) { j = i; break; } }
      isaretSil();
      if (j >= 0) L[j].classList.add('abxa-once'); else { j = son + 1; if (L[son]) L[son].classList.add('abxa-sonra'); }
      return j;
    }
    cipler.addEventListener('pointerdown', e => {
      const c = e.target.closest ? e.target.closest('.abxa-cip') : null; if (!c || e.button > 0 || sr || deger.length < 2) return;
      const s = sr = { id: e.pointerId, el: c, i: +c.getAttribute('data-i'), x0: e.clientX, y0: e.clientY, hazir: e.pointerType !== 'touch', on: false, j: -1, z: 0 };
      if (!s.hazir) s.z = W.setTimeout(() => { if (sr === s && !s.on) { s.hazir = true; c.classList.add('abxa-hazir'); titret(); } }, 320);
    });
    cipler.addEventListener('pointermove', e => {
      if (!sr || e.pointerId !== sr.id) return;
      const dx = e.clientX - sr.x0, dy = e.clientY - sr.y0;
      if (!sr.on) {
        if (Math.hypot(dx, dy) < 8) return;
        if (!sr.hazir) { birak(); return; }   // parmak beklemeden oynadı: sayfa gezinmesi
        sr.on = true; sr.el.classList.remove('abxa-hazir'); sr.el.classList.add('abxa-suruk'); try { sr.el.setPointerCapture(sr.id); } catch (_) {}
      }
      sr.el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; sr.j = hedef(e.clientX, e.clientY);
    });
    const bit = e => {
      if (!sr || e.pointerId !== sr.id) return;
      const s = sr, iptal = e.type === 'pointercancel'; birak();
      if (!s.on) return; tikYut = now();
      if (!iptal && s.j >= 0 && s.j !== s.i) { const l = deger.slice(), x = l.splice(s.i, 1)[0]; l.splice(s.j, 0, x); secili = s.j; yazL(l, s.j); }
    };
    cipler.addEventListener('pointerup', bit); cipler.addEventListener('pointercancel', bit);
    cipler.addEventListener('touchmove', e => { if (sr && sr.hazir && e.cancelable) e.preventDefault(); }, { passive: false });
    cipler.addEventListener('contextmenu', e => { if (sr) e.preventDefault(); });
    S.guncelle = v => { deger = Array.isArray(v) ? v.slice() : []; if (sr && !sr.on) birak(); ciz(); };
  }
  YAP.liste = (S, kim) => siraliYap(S, kim, false);
  YAP.renk = (S, kim) => siraliYap(S, kim, true);
  YAP._ = S => {   // bu sürümün tanımadığı ayar tipi: değeri gösterir, düzenletmez
    const m = h('span', { c: 'abxa-bos-not' }); S.el.classList.add('abxa-yigin'); S.den.appendChild(m);
    S.guncelle = v => { let s = ''; try { s = typeof v === 'string' ? v : JSON.stringify(v); } catch (_) { s = String(v); } m.textContent = s + ' · bu ayar türü bu sürümde düzenlenemiyor'; };
  };

  function satirYap(t) {
    const kim = P.on + 'a-' + kimlik(t.k), g = SM.gruplar.find(x => x.id === t.grup);
    const ad = h('label', { c: 'abxa-ad', id: kim + '-ad', t: t.ad || t.k });
    const rozet = h('span', { c: 'abxa-rozet', hidden: true });
    const ack = t.ac ? h('small', { c: 'abxa-ack', id: kim + '-ac', t: t.ac }) : null;
    const not = h('small', { c: 'abxa-ack', hidden: true });
    const den = h('div', { c: 'abxa-den' });
    const don = h('button', { type: 'button', c: 'abxa-don abxa-yok', tabindex: '-1' }, simge('don'));
    const el = h('div', { c: 'abxa-satir', 'data-k': t.k, 'data-tip': t.tip }, h('div', { c: 'abxa-yazi' }, h('div', { c: 'abxa-adsat' }, ad, rozet), ack, not), den, don);
    const S = { t, el, ad, rozet, not, den, don, ackId: ack ? kim + '-ac' : null, rozetM: null, notM: '', degisik: false, degis: false, gorunur: true, araEk: '', guncelle: null,
      ara: duz([t.ad, t.ac, t.k, g ? g.ad : '', t.tip === 'eylem' ? '' : (Array.isArray(t.s) ? t.s : []).map(o => o[1]).join(' ')].join(' ')) };
    try { (YAP[t.tip] || YAP._)(S, kim); } catch (_) { den.textContent = ''; YAP._(S, kim); }
    don.addEventListener('click', () => varsayilanaDon(S));
    return S;
  }
  function varsayilanaDon(S) {
    const t = S.t; let kay = ''; try { kay = X.kaynak(t.k); } catch (_) {}
    try {
      if (kay === 'senaryo') {   // senaryodaki özel değer kalkar; genel ayar geri gelir
        const sid = X.senaryo(), s = X.senaryolar().find(x => x.id === sid); if (!s) return;
        const u = Object.assign({}, s.u); delete u[t.k]; X.senaryoYaz(sid, { u });
        bildir('«' + (t.ad || t.k) + '» artık bu senaryoya özel değil.');
      } else X.yaz(t.k, t.on);
    } catch (_) {}
    try { (S.el.querySelector('.abxa-den button,.abxa-den input,.abxa-den select') || P.govde).focus({ preventScroll: true }); } catch (_) {}
  }
  function satirGuncelle(S, A) {
    const t = S.t, v = A[t.k], kay = (A._kaynak || {})[t.k] || '';
    const ozel = kay === 'senaryo', degis = !ozel && (kay === 'kullanici' || kay === 'eski') && !esit(v, t.on);
    const rm = ozel ? 'bu senaryoya özel' : degis ? 'değiştirildi' : '';
    S.degisik = ozel || degis; S.degis = degis;
    if (S.rozetM !== rm) {
      S.rozetM = rm; S.rozet.textContent = rm; S.rozet.hidden = !rm; S.rozet.className = 'abxa-rozet' + (ozel ? ' abxa-rozet-s' : '');
      S.don.classList.toggle('abxa-yok', !rm); S.don.tabIndex = rm ? 0 : -1;
      const m = (ozel ? 'Senaryodaki özel değeri kaldır: ' : 'Varsayılana dön: ') + (t.ad || t.k); S.don.setAttribute('aria-label', m); S.don.title = ozel ? 'Senaryodaki özel değeri kaldır' : 'Varsayılana dön';
    }
    let kilit = ''; try { kilit = KILIT[t.k] ? KILIT[t.k](A) : ''; } catch (_) {}
    let notM = kilit; if (!notM) { try { notM = UYARI[t.k] ? UYARI[t.k](A) : ''; } catch (_) {} }
    if (S.notM !== notM) { S.notM = notM; S.not.textContent = notM; S.not.hidden = !notM; }
    try { S.guncelle(v, kilit); } catch (_) {}
    let kosul = true; try { kosul = KOSUL[t.k] ? !!KOSUL[t.k](A) : true; } catch (_) {}
    S.el.classList.toggle('abxa-kosul-yok', !kosul);
  }
  function satirKoy(S) {
    let B = P.bolum.get(S.t.grup);
    if (!B || !B.grup) B = grupBolumu({ id: S.t.grup, ad: S.t.grup, ac: '' }, true);   // şemada tanımı olmayan grup: özel bölümlerden önce eklenir
    const L = SM.ayarlar; let sonra = null;
    for (let i = L.indexOf(S.t) + 1; i < L.length; i++) { if (L[i].grup !== S.t.grup) continue; const o = P.satir.get(L[i].k); if (o && o.el.parentNode === B.liste) { sonra = o.el; break; } }
    B.liste.insertBefore(S.el, sonra);
  }

  // ───────────────────────── bölümler (açılır / kapanır)
  function bolumYap(id, ad, alt) {
    const kim = P.on + 'b-' + kimlik(id), say = h('span', { c: 'abxa-sayac', hidden: true });
    const b = h('button', { type: 'button', c: 'abxa-bolum-b', 'aria-expanded': 'false', 'aria-controls': kim },
      simge('ok'), h('span', { c: 'abxa-bolum-y' }, h('span', { c: 'abxa-bolum-ad', t: ad }), alt ? h('small', { c: 'abxa-bolum-alt', t: alt }) : null), say);
    const ic = h('div', { c: 'abxa-bolum-ic', id: kim, role: 'group', 'aria-label': ad });
    const el = h('section', { c: 'abxa-bolum', 'data-g': id }, h('h3', { c: 'abxa-bolum-h' }, b), ic);
    const B = { id, ad, el, b, ic, say, grup: false, icAcik: false, bos: false, ara: duz(ad + ' ' + (alt || '')), suz: null, acildi: null, kapandi: null, guncelle: null };
    b.addEventListener('click', () => bolumAcKapa(id));
    P.bolum.set(id, B);
    return B;
  }
  function bolumAcKapa(id, ac) {
    const B = P && P.bolum.get(id); if (!B) return;
    const a = ac === undefined ? !P.acik.has(id) : !!ac, y0 = B.b.getBoundingClientRect().top;
    if (a) P.acik.add(id); else P.acik.delete(id);
    SON.acik = Array.from(P.acik);
    suzUygula();
    const d = B.b.getBoundingClientRect().top - y0; if (Math.abs(d) > 0.5) P.govde.scrollTop += d;   // dokunulan başlık yerinde kalır
  }
  const GRUP_EK = {};   // grup kimliği → (B) => { el?, guncelle(A)?, dolu? } : grubun üstüne özel içerik (aşağıda doldurulur)
  function grupBolumu(g, sona) {
    const B = bolumYap(g.id, g.ad || g.id, g.ac || '');
    B.grup = true; B.ek = h('div', { c: 'abxa-ara-gizle' }); B.liste = h('div', { c: 'abxa-satirlar' });
    B.sifir = h('button', { type: 'button', c: 'abxa-d abxa-ince', t: 'Bu grubu varsayılana döndür' });
    onayli(B.sifir, 'Emin misin? Grubu döndür', () => { try { X.sifirla(g.id); bildir('«' + B.ad + '» varsayılana döndü.'); } catch (_) {} });
    ekle(B.ic, [B.ek, B.liste, h('div', { c: 'abxa-bolum-son abxa-ara-gizle' }, B.sifir)]);
    if (GRUP_EK[g.id]) { try { B.ekG = GRUP_EK[g.id](B) || null; if (B.ekG && B.ekG.el) B.ek.appendChild(B.ekG.el); } catch (_) { B.ekG = null; } }
    if (sona) P.govde.insertBefore(B.el, P.ozelIlk || null);
    return B;
  }
  function bolumGuncelle(A) {
    P.bolum.forEach(B => {
      if (B.grup) {
        let n = 0, d = 0, d2 = 0;
        for (const c of B.liste.children) { n++; const S = P.satir.get(c.getAttribute('data-k')); if (S && S.degisik) d++; if (S && S.degis) d2++; }
        if (B.ekG && B.ekG.guncelle) { try { B.ekG.guncelle(A); } catch (_) {} }
        B.bos = !n && !(B.ekG && B.ekG.dolu); B.el.hidden = B.bos;
        const m = d ? d + ' değişik' : ''; if (B.say.textContent !== m) { B.say.textContent = m; B.say.hidden = !d; }
        B.sifir.disabled = !d2 && !B.sifir.hasAttribute('data-emin');
      } else if (B.guncelle) { try { B.guncelle(A); } catch (_) {} }
    });
  }

  // ───────────────────────── senaryo şeridi
  const SIMGE = ['★', '✦', '✎', '☝', '◆', '●', '▲', '♪', '⚑', '☀', '✂', '⌂', '📖', '🔦'];
  const CIHAZ_GRUP = { el: 1, avuc: 1, samsung: 1 };   // cihaza / ele ait gruplar: yeni senaryoya kendiliğinden kopyalanmaz
  function anlikU() {   // «bu ayarlarla yeni senaryo»: şu an varsayılandan farklı olan (ve etkin senaryonun ezdiği) ayarlar
    const A = X.hepsi(), kay = A._kaynak || {}, u = {};
    SM.ayarlar.forEach(t => { const v = A[t.k]; if (kay[t.k] === 'senaryo' || (!CIHAZ_GRUP[t.grup] && t.k !== 'tus.kod' && !esit(v, t.on))) u[t.k] = Array.isArray(v) ? v.slice() : v; });
    return u;
  }
  function senaryoKur() {
    const gr = SM.gruplar.find(x => x.id === 'senaryo') || { ad: 'Senaryo', ac: '' };
    const cips = h('div', { c: 'abxa-sen-cips', role: 'group', 'aria-label': 'Senaryo seç' });
    const bilgiM = h('span'), suzD = h('button', { type: 'button', c: 'abxa-d abxa-ince', 'aria-pressed': 'false', t: 'Yalnız değiştirilenleri göster' });
    const arac = h('div', { c: 'abxa-dugmeler' }), duzen = h('div', { c: 'abxa-sen-duzen', hidden: true });
    const kapD = anahtarYap(P.on + 'kapsam', null);
    const kapsam = h('div', { c: 'abxa-kapsam', hidden: true }, h('label', { for: P.on + 'kapsam', t: 'Değişiklikler yalnız bu senaryoda geçerli olsun' }), kapD);
    const el = h('section', { c: 'abxa-sen', 'data-g': 'senaryo', 'aria-label': gr.ad },
      h('div', { c: 'abxa-sen-bas' }, h('h3', { c: 'abxa-sen-h', t: gr.ad }), gr.ac ? h('small', { t: gr.ac }) : null), cips, h('div', { c: 'abxa-sen-bilgi' }, bilgiM, suzD), arac, kapsam, duzen);
    let imza = null, aracImza = null, etkin = null, eminler = [], kip = '';
    const liste = () => { try { return X.senaryolar() || []; } catch (_) { return []; } };
    const etkinS = () => { const l = liste(); let id = ''; try { id = X.senaryo(); } catch (_) {} return l.find(s => s.id === id) || null; };
    const yeniAd = () => { const l = liste().map(s => s.ad); let n = 1; while (l.indexOf('Senaryom ' + n) >= 0) n++; return 'Senaryom ' + n; };
    function duzenKapat(odak) {
      if (duzen.hidden) return false;
      const k = kip; kip = ''; duzen.hidden = true; duzen.textContent = '';
      if (odak) { const b = arac.querySelector('[data-is="' + k + '"]'); try { (b || P.govde).focus({ preventScroll: true }); } catch (_) {} }
      return true;
    }
    function duzenAc(k) {
      const s = etkinS(); if (!s) return;
      if (kip === k) { duzenKapat(true); return; }
      kip = k; duzen.textContent = ''; duzen.hidden = false;
      const yeni = k === 'yeni', simgeAcik = yeni || !s.yerlesik; let ik = yeni ? '★' : s.ik;
      const adG = h('input', { type: 'text', c: 'abxa-metin', maxlength: '40', autocomplete: 'off', enterkeyhint: 'done', id: P.on + 'sen-ad' }); adG.value = yeni ? yeniAd() : s.ad;
      const sg = h('div', { c: 'abxa-simgeler', role: 'radiogroup', 'aria-label': 'Simge' });
      (SIMGE.indexOf(ik) < 0 ? [ik].concat(SIMGE) : SIMGE).forEach(x => sg.appendChild(h('button', { type: 'button', role: 'radio', c: 'abxa-simge-d', 'data-ik': x, 'aria-checked': x === ik ? 'true' : 'false', tabindex: x === ik ? '0' : '-1', t: x })));
      const sec = b => { if (!b) return; ik = b.getAttribute('data-ik'); for (const c of sg.children) { const on = c === b; c.setAttribute('aria-checked', on ? 'true' : 'false'); c.tabIndex = on ? 0 : -1; } };
      sg.addEventListener('click', e => sec(e.target.closest ? e.target.closest('.abxa-simge-d') : null));
      sg.addEventListener('keydown', e => sec(okGez(e, sg, '.abxa-simge-d', true)));
      const tamam = h('button', { type: 'button', c: 'abxa-d abxa-ana', 'data-is': 'tamam', t: yeni ? 'Senaryoyu oluştur' : 'Tamam' }), vaz = h('button', { type: 'button', c: 'abxa-d', t: 'Vazgeç' });
      const bitir = () => {
        const ad = adG.value.trim().slice(0, 40) || (yeni ? yeniAd() : s.ad);
        try {
          if (yeni) {
            const id = X.senaryoYaz('', { ad, ik, u: anlikU() });
            if (id) { P.kapsamTut = true; P.kapsam = true; X.senaryoSec(id); bildir('«' + ad + '» oluşturuldu ve seçildi.'); } else bildir('Senaryo oluşturulamadı.');
          } else { X.senaryoYaz(s.id, simgeAcik ? { ad, ik } : { ad }); bildir('Senaryo güncellendi.'); }
        } catch (_) { bildir('Senaryo yazılamadı.'); }
        duzenKapat(true);
      };
      tamam.addEventListener('click', bitir); vaz.addEventListener('click', () => duzenKapat(true));
      adG.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); bitir(); } });
      ekle(duzen, [
        h('label', { c: 'abxa-alan', for: P.on + 'sen-ad' }, yeni ? 'Yeni senaryonun adı' : 'Senaryonun adı', adG),
        simgeAcik ? h('div', { c: 'abxa-alan' }, 'Simge', sg) : h('small', { t: 'Hazır senaryonun simgesi sabittir; adını değiştirebilirsin.' }),
        yeni ? h('small', { t: 'Şu anki ayarların (varsayılandan farklı olanlar) bu senaryoya kopyalanır.' }) : null,
        h('div', { c: 'abxa-dugmeler' }, tamam, vaz),
      ]);
      try { adG.focus({ preventScroll: true }); adG.select(); } catch (_) {}
    }
    function aracCiz(s) {
      eminler.forEach(f => f()); eminler = []; arac.textContent = '';
      const d1 = h('button', { type: 'button', c: 'abxa-d abxa-ince', 'data-is': 'duzenle', t: 'Düzenle' });
      const d2 = h('button', { type: 'button', c: 'abxa-d abxa-ince', 'data-is': 'yeni', t: 'Bu ayarlarla yeni senaryo' });
      d1.addEventListener('click', () => duzenAc('duzenle')); d2.addEventListener('click', () => duzenAc('yeni'));
      ekle(arac, [d1, d2]);
      if (s.yerlesik && s.degisik) {
        const d = h('button', { type: 'button', c: 'abxa-d abxa-ince', 'data-is': 'ilk', t: 'İlk hâline döndür' });
        eminler.push(onayli(d, 'Emin misin? İlk hâline döndür', () => { try { X.senaryoKaldir(s.id); bildir('«' + s.ad + '» ilk hâline döndü.'); } catch (_) {} })); arac.appendChild(d);
      }
      if (!s.yerlesik) {
        const d = h('button', { type: 'button', c: 'abxa-d abxa-ince', 'data-is': 'kaldir', t: 'Kaldır' });
        eminler.push(onayli(d, 'Emin misin? Senaryoyu kaldır', () => { try { X.senaryoKaldir(s.id); bildir('«' + s.ad + '» kaldırıldı.'); } catch (_) {} })); arac.appendChild(d);
      }
    }
    cips.addEventListener('click', e => {
      const c = e.target.closest ? e.target.closest('.abxa-sen-cip') : null; if (!c) return;
      duzenKapat(false); try { X.senaryoSec(c.getAttribute('data-id')); } catch (_) {}
    });
    cips.addEventListener('keydown', e => { okGez(e, cips, '.abxa-sen-cip'); });
    kapD.addEventListener('click', () => { P.kapsam = !P.kapsam; SON.kapsam = P.kapsam; esle(); });
    suzD.addEventListener('click', () => { P.suz = !P.suz; esle(); if (P.suz) bildir('Yalnız değiştirilen ayarlar gösteriliyor.'); });
    function guncelle(A) {
      const l = liste(), s = etkinS(), sid = s ? s.id : '';
      if (etkin !== sid) { if (etkin !== null && !P.kapsamTut) P.kapsam = false; P.kapsamTut = false; etkin = sid; duzenKapat(false); }
      const im = l.map(x => x.id + '\u0001' + x.ad + '\u0001' + x.ik + '\u0001' + (x.degisik ? 1 : 0)).join('\u0002') + '|' + sid;
      if (im !== imza) {
        const odakli = cips.contains(D.activeElement); imza = im; cips.textContent = '';
        l.forEach(x => {
          const on = x.id === sid, c = h('button', { type: 'button', c: 'abxa-sen-cip', 'data-id': x.id, 'aria-pressed': on ? 'true' : 'false', tabindex: on ? '0' : '-1' }, h('span', { 'aria-hidden': 'true', t: x.ik }), x.ad + (x.yerlesik && x.degisik ? ' •' : ''));
          if (x.yerlesik && x.degisik) c.title = 'Değiştirilmiş hazır senaryo';
          cips.appendChild(c);
        });
        const c = cips.querySelector('[aria-pressed=true]') || cips.firstChild;
        if (c) { if (!cips.querySelector('[tabindex="0"]')) c.tabIndex = 0; if (odakli) { try { c.focus({ preventScroll: true }); } catch (_) {} } try { const r = c.getBoundingClientRect(), k = cips.getBoundingClientRect(); if (r.left < k.left || r.right > k.right) cips.scrollLeft += r.left - k.left - 12; } catch (_) {} }
      }
      const ai = s ? s.id + '|' + s.yerlesik + '|' + s.degisik + '|' + s.ad : '';
      if (ai !== aracImza) { const od = arac.contains(D.activeElement) ? D.activeElement.getAttribute('data-is') : ''; aracImza = ai; if (s) aracCiz(s); else arac.textContent = ''; if (od) { const b = arac.querySelector('[data-is="' + od + '"]') || arac.firstChild; try { if (b) b.focus({ preventScroll: true }); } catch (_) {} } }
      const kay = A._kaynak || {}; let oz = 0, dg = 0;
      SM.ayarlar.forEach(t => { const y = kay[t.k]; if (y === 'senaryo') oz++; else if ((y === 'kullanici' || y === 'eski') && !esit(A[t.k], t.on)) dg++; });
      const m = (oz ? oz + ' ayar bu senaryoya özel. ' : sid === 'serbest' || !sid ? 'Serbest: genel ayarların geçerli. ' : 'Bu senaryoya özel ayar yok. ') + (dg ? dg + ' ayar değiştirildi.' : '');
      if (bilgiM.textContent !== m) bilgiM.textContent = m;
      suzD.hidden = !P.suz && !(oz + dg); suzD.setAttribute('aria-pressed', P.suz ? 'true' : 'false');
      if (suzD.hasAttribute('data-tamam') !== !!P.suz) { if (P.suz) suzD.setAttribute('data-tamam', '1'); else suzD.removeAttribute('data-tamam'); }
      kapsam.hidden = !sid || sid === 'serbest';
      kapD.setAttribute('aria-checked', P.kapsam && !kapsam.hidden ? 'true' : 'false');
    }
    return { el, guncelle, duzenKapat, duzenAcik: () => !duzen.hidden };
  }

  // ───────────────────────── arama ve süzme
  function suzUygula() {
    if (!P) return;
    const q = duz(P.ara).split(/\s+/).filter(Boolean), ara = q.length > 0, var_ = ara || P.suz;
    const uyar = m => q.every(x => m.indexOf(x) >= 0);
    P.kok.classList.toggle('abxa-araniyor', var_);
    let say = 0;
    P.satir.forEach(S => {
      const ok = !var_ || ((!ara || uyar(S.ara + ' ' + S.araEk)) && (!P.suz || S.degisik));
      S.el.classList.toggle('abxa-suz-yok', !ok); S.gorunur = ok; if (ok) say++;
    });
    let ozelVar = false, deneme = false;
    P.bolum.forEach(B => {
      let v = false;
      if (B.grup) {
        for (const c of B.liste.children) { const S = P.satir.get(c.getAttribute('data-k')); if (S && S.gorunur) { v = true; break; } }
        if (B.ekG && B.ekG.suz) {   // grubun özel içeriği (ör. araç şeridi düzenleyicisi) aramada kendi metniyle bulunur
          let m = false; try { m = var_ && !!B.ekG.suz(ara ? uyar : null, P.suz); } catch (_) {}
          B.ek.classList.toggle('abxa-ara-goster', m); if (m) { v = true; ozelVar = true; }
        }
      }
      else if (var_) { v = B.suz ? !!B.suz(ara ? uyar : null, P.suz) : ara && !P.suz && uyar(B.ara); if (v) ozelVar = true; }
      const acik = P.acik.has(B.id), ic = !B.bos && !B.el.hidden && (var_ ? v : acik);
      B.el.classList.toggle('abxa-acik', acik); B.el.classList.toggle('abxa-var', var_ && v);
      B.b.tabIndex = var_ ? -1 : 0; B.b.setAttribute('aria-expanded', ic ? 'true' : 'false');
      if (!var_ && B.suz) B.suz(null, false);
      if (ic !== B.icAcik) { B.icAcik = ic; try { if (ic) { if (B.acildi) B.acildi(); } else if (B.kapandi) B.kapandi(); } catch (_) {} }
      if (ic && DENEME_GRUP[B.id]) deneme = true;
    });
    P.sen.el.hidden = ara;
    if (P.deneme) P.deneme.goster(deneme);
    const bos = var_ && !say && !ozelVar;
    P.bos.hidden = !bos; if (bos) P.bos.textContent = ara ? '«' + P.ara.trim() + '» için eşleşen ayar yok.' : 'Değiştirilmiş ayar yok.';
    const dm = !var_ ? '' : bos ? 'Eşleşen ayar yok' : say + ' ayar bulundu';
    if (P.durum.textContent !== dm) P.durum.textContent = dm;
  }

  // ───────────────────────── eşleme: panel açıkken her değişimde yerinde güncellenir (odak ve gezinme konumu korunur)
  let esleZ = false;
  function esleIste() { if (!P || esleZ) return; esleZ = true; Promise.resolve().then(() => { esleZ = false; if (P) { try { esle(); } catch (_) {} } }); }
  function capaAl() {
    const g = P.govde; if (!g.scrollTop) return null;
    const gt = g.getBoundingClientRect().top, L = g.querySelectorAll('.abxa-satir,.abxa-bolum-b,.abxa-kart');
    for (let i = 0; i < L.length; i++) { const el = L[i]; if (!el.offsetParent) continue; const r = el.getBoundingClientRect(); if (r.bottom > gt + 4) return { el, dy: r.top - gt }; }
    return null;
  }
  function capaKoy(a) {
    if (!a || !a.el.isConnected || !a.el.offsetParent) return;
    const d = a.el.getBoundingClientRect().top - P.govde.getBoundingClientRect().top - a.dy; if (Math.abs(d) > 0.5) P.govde.scrollTop += d;
  }
  function esle() {
    if (!P) return;
    const A = X.hepsi(), capa = capaAl();
    DST.clear(); P.eylemL = null;
    SM.ayarlar.forEach(t => {
      const bagli = bagliMi(t.k); let S = P.satir.get(t.k);
      if (bagli && !S) { S = satirYap(t); P.satir.set(t.k, S); satirKoy(S); }
      else if (!bagli && S) { if (S.el.contains(D.activeElement)) { try { P.govde.focus({ preventScroll: true }); } catch (_) {} } S.el.remove(); P.satir.delete(t.k); S = null; }
      if (S) satirGuncelle(S, A);
    });
    bolumGuncelle(A);
    P.sen.guncelle(A);
    suzUygula();
    capaKoy(capa);
  }

  // ───────────────────────── kabuk: kurulum, pencere / alt sayfa, açılış ve kapanış
  let SAYAC = 0;
  const DENEME_GRUP = { cizgi: 1, denge: 1 };   // bu gruplar açıkken deneme alanı görünür
  const OZEL = [];                              // özel bölüm üreticileri (sırayla): () => bolumYap ile kurulmuş bölüm
  const ozel = (sira, f) => { f.sira = sira; OZEL.push(f); };
  const KANCA = { deneme: null };               // deneme alanı üreticisi (sonraki parça doldurur)
  const KISA_YOL = 640;   // bundan alçak panelde deneme alanı yapışmaz (içeriği örtmesin)
  const azHareket = () => { try { return !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) { return false; } };

  function aramaTemizle() {
    if (!P) return;
    P.ara = ''; P.araG.value = ''; P.araSil.hidden = true; suzUygula();
  }
  function kokKur() {
    const araG = h('input', { type: 'search', c: 'abxa-ara-g', id: P.on + 'ara', placeholder: 'Ayar ara', 'aria-label': 'Ayarlarda ara', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search' });
    const araSil = h('button', { type: 'button', c: 'abxa-ara-sil', 'aria-label': 'Aramayı temizle', hidden: true }, simge('x'));
    const ara = h('div', { c: 'abxa-ara', role: 'search' }, simge('ara'), araG, araSil);
    const kapD = h('button', { type: 'button', c: 'abxa-d abxa-simge', 'aria-label': 'Ayarları kapat', title: 'Kapat (Esc)', hidden: true }, simge('x'));
    const ust = h('div', { c: 'abxa-ust' }, ara, kapD);
    const govde = h('div', { c: 'abxa-govde', tabindex: '-1' });
    const bildirE = h('div', { c: 'abxa-bildir', role: 'status', 'aria-live': 'polite' });
    const kok = h('div', { c: 'abxa abx', 'data-kalem-arayuz': '1', role: 'group', 'aria-label': AD }, ust, govde, bildirE);
    Object.assign(P, { kok, ust, govde, araG, araSil, kapD, bildir: bildirE });
    araG.addEventListener('input', () => { P.ara = araG.value; araSil.hidden = !araG.value; suzUygula(); });
    araG.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); try { araG.blur(); } catch (_) {} } });
    araSil.addEventListener('click', () => { aramaTemizle(); try { araG.focus({ preventScroll: true }); } catch (_) {} });
    kapD.addEventListener('click', () => kapat());
    kok.addEventListener('keydown', kokTus);
    // içerik
    P.sen = senaryoKur(); govde.appendChild(P.sen.el);
    P.durum = h('div', { c: 'abxa-bos-not abxa-durum', role: 'status', 'aria-live': 'polite' });
    P.bos = h('p', { c: 'abxa-bos', hidden: true });
    govde.appendChild(P.durum); govde.appendChild(P.bos);
    try { P.deneme = KANCA.deneme ? KANCA.deneme() : null; } catch (_) { P.deneme = null; }
    SM.gruplar.forEach(g => { if (g.id === 'senaryo') return; const B = grupBolumu(g); govde.appendChild(B.el); });
    OZEL.slice().sort((a, b) => a.sira - b.sira).forEach(f => { try { const B = f(); if (B) { govde.appendChild(B.el); if (!P.ozelIlk) P.ozelIlk = B.el; } } catch (_) {} });
    if (typeof W.ResizeObserver === 'function') {
      const ro = new W.ResizeObserver(() => { if (P && P.kok === kok) kok.classList.toggle('abxa-kisa', kok.clientHeight > 0 && kok.clientHeight < KISA_YOL); });
      ro.observe(kok); P.son.push(() => ro.disconnect());
    }
  }
  // Esc: önce en içteki durum kapanır; hiçbiri yoksa pencere / sayfa kendi kapanır
  function kokTus(e) {
    if (!P || e.key !== 'Escape' || e.repeat || e.defaultPrevented) return;
    const yut = () => { e.preventDefault(); e.stopPropagation(); };
    if (P.ogret && P.ogret.acik()) { yut(); P.ogret.kapat(); return; }
    if (P.emin.size) { yut(); Array.from(P.emin).forEach(f => f()); return; }
    if (P.sen && P.sen.duzenAcik()) { yut(); P.sen.duzenKapat(true); return; }
    if (P.ara) { yut(); aramaTemizle(); return; }
    if (P.tur === 'sayfa') { yut(); kapat(); }
  }
  function grupAc(id) {
    if (!P) return false;
    let B = P.bolum.get(id); if (!B) return false;
    if (P.ara) aramaTemizle();
    if (B.el.hidden) { const Y = P.bolum.get('yakinda'); if (Y && !Y.el.hidden) { id = 'yakinda'; B = Y; } }
    P.acik.add(id); SON.acik = Array.from(P.acik); suzUygula();
    const git = () => {
      const b = P && P.bolum.get(id); if (!b) return;
      P.govde.scrollTop += b.el.getBoundingClientRect().top - P.govde.getBoundingClientRect().top - 6;
      try { b.b.focus({ preventScroll: true }); } catch (_) {}
    };
    git(); raf(git); return true;
  }

  // pencere kabuğu (AbPencere varsa, geniş ekranda)
  function pencereMi() {
    try { return !!(W.AbPencere && W.AbPencere.ac) && !cihazAl().dar && !X.al('el.tekEl') && !X.al('el.menuAlt') && (W.innerWidth || 1024) > 640; } catch (_) { return false; }
  }
  function pencereKur() {
    const pen = W.AbPencere.ac({
      anahtar: ANAHTAR, baslik: AD, w: 480, h: 720,
      ciz: (kap, p) => {
        try { p.el.setAttribute('data-kalem-arayuz', '1'); p.el.classList.add('abx', 'abxa-pen'); } catch (_) {}
        kap.appendChild(P.kok);
        return { dur: () => { if (P && P.tur === 'pencere') yokEt(); } };
      },
    });
    if (P.kok.isConnected) { P.tur = 'pencere'; P.pen = pen; }
  }
  // alt sayfa kabuğu (dar ekran, tek el, pencere yok): aşağıdan açılır, sürükleyerek ya da dokunarak kapanır
  function sayfaKur() {
    const perde = h('div', { c: 'abxa-perde' });
    const tut = h('div', { c: 'abxa-tut', title: 'Aşağı sürükle: kapat' }, h('div', { c: 'abxa-tut-cubuk' }), h('div', { c: 'abxa-tut-ad', t: AD }));
    const kutu = h('div', { c: 'abxa-kutu abx', role: 'dialog', 'aria-modal': 'true', 'aria-label': AD, tabindex: '-1', 'data-kalem-arayuz': '1' }, tut, P.kok);
    const kap = h('div', { c: 'abxa-sayfa abx', 'data-kalem-arayuz': '1' }, perde, kutu);
    (D.body || D.documentElement).appendChild(kap);
    P.tur = 'sayfa'; P.kap = kap; P.kutu = kutu; P.kapD.hidden = false;
    perde.addEventListener('click', () => kapat());
    let sr = null;
    tut.addEventListener('pointerdown', e => {
      if (e.button > 0 || sr) return;
      sr = { id: e.pointerId, y0: e.clientY, t0: now(), dy: 0 }; kutu.classList.add('abxa-surukleniyor');
      try { tut.setPointerCapture(e.pointerId); } catch (_) {}
    });
    tut.addEventListener('pointermove', e => {
      if (!sr || e.pointerId !== sr.id) return;
      sr.dy = Math.max(0, e.clientY - sr.y0); kutu.style.transform = 'translateY(' + sr.dy + 'px)';
    });
    const birak = e => {
      if (!sr || e.pointerId !== sr.id) return;
      const s = sr; sr = null; kutu.classList.remove('abxa-surukleniyor'); kutu.style.transform = '';
      if (e.type !== 'pointercancel' && (s.dy > 110 || (s.dy > 36 && s.dy / Math.max(1, now() - s.t0) > 0.6))) kapat();
    };
    tut.addEventListener('pointerup', birak); tut.addEventListener('pointercancel', birak);
    // Tab odağı sayfanın içinde döner
    kutu.addEventListener('keydown', e => {
      if (e.key !== 'Tab' || e.defaultPrevented) return;
      const L = Array.prototype.filter.call(kutu.querySelectorAll('button,input,select,textarea,a[href],[tabindex]'), x => !x.disabled && x.tabIndex >= 0 && x.offsetParent !== null && !x.closest('[inert]'));
      if (!L.length) return;
      const a = L[0], b = L[L.length - 1], o = D.activeElement;
      if (e.shiftKey && (o === a || o === kutu)) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && o === b) { e.preventDefault(); a.focus(); }
    });
    const doc = e => { if (P && P.kap === kap && e.key === 'Escape' && !e.defaultPrevented) kokTus(e); };
    D.addEventListener('keydown', doc); P.son.push(() => D.removeEventListener('keydown', doc));
    void kutu.offsetWidth; kap.classList.add('abxa-gel');
    try { kutu.focus({ preventScroll: true }); } catch (_) {}
  }

  function yokEt() {
    const p = P; if (!p) return; P = null;
    W.clearTimeout(p.bildirZ);
    p.emin.forEach(f => { try { f(); } catch (_) {} });
    p.son.forEach(f => { try { f(); } catch (_) {} });
    if (p.tur === 'sayfa' && p.kap) {
      const kap = p.kap; kap.classList.remove('abxa-gel'); kap.classList.add('abxa-gidiyor');
      if (azHareket()) kap.remove(); else W.setTimeout(() => kap.remove(), 280);
    }
    const o = p.onceki;
    try {
      if (o && o.isConnected && o !== D.body && typeof o.focus === 'function') o.focus({ preventScroll: true });
      else { const y = D.querySelector('.t9kalem-serit [data-p="daha"], .abi-serit [data-a="daha"]'); if (y && typeof y.focus === 'function') y.focus({ preventScroll: true }); } // açan öğe yeniden çizildiyse odak şeridin «Diğer» düğmesine döner
    } catch (_) {}
    yenileIste();
  }
  function yenileIste() { try { if (X.yenile) X.yenile(); } catch (_) {} }   // çekirdek, panel açıkken arayüzün yanını sabit tutar: kapanınca yerleşimi yeniden uygular
  function kapat() {
    if (!P) return false;
    if (P.tur === 'pencere' && W.AbPencere && W.AbPencere.kapat) { try { W.AbPencere.kapat(ANAHTAR); } catch (_) {} if (P) yokEt(); return true; }
    yokEt(); return true;
  }
  function ac(grup) {
    if (P) {
      if (grup) grupAc(grup);
      else { try { (P.tur === 'sayfa' ? P.kutu : P.pen && P.pen.el).focus({ preventScroll: true }); } catch (_) {} }
      return true;
    }
    bicemKoy();
    try { SM = X.sema(); } catch (_) { return false; }
    P = { on: 'abxa' + (++SAYAC) + '-', tur: '', ara: '', acik: new Set(Array.isArray(SON.acik) ? SON.acik : ['rol']), bolum: new Map(), satir: new Map(), emin: new Set(), son: [], kapsam: !!SON.kapsam, kapsamTut: false, suz: false, onceki: D.activeElement, eylemL: null, ozelIlk: null, bildirZ: 0 };
    try {
      kokKur(); esle();
      if (pencereMi()) { try { pencereKur(); } catch (_) {} }
      if (!P.kok.isConnected) sayfaKur();
      const onX = e => { if (e && e.detail && e.detail.k === 'serit') seritGuncelle(); else esleIste(); }; D.addEventListener('abkalemx', onX); P.son.push(() => D.removeEventListener('abkalemx', onX));
      if (grup) grupAc(grup);
    } catch (err) {
      try { if (W.console && W.console.error) W.console.error('kalem-ayar', err); } catch (_) {}
      const p = P; if (p) { try { p.son.forEach(f => f()); if (p.kap) p.kap.remove(); } catch (_) {} } P = null; yenileIste(); return false;
    }
    return true;
  }

  // ───────────────────────── özel bölümler: Yakında, Yedek, Sorun mu var?, Samsung rehberi, «Tuşu öğret» girişi
  const maddeler = (l, c) => h('ul', { c: 'abxa-liste' + (c ? ' ' + c : '') }, l.map(m => h('li', { 'data-d': m[0] }, h('span', { t: m[1] }))));
  const grupAdi = id => { const g = SM.gruplar.find(x => x.id === id); return g ? g.ad : ''; };
  // hızlı çare: ayar listesini yazar; bu sayfada etkisi olmayanı dürüstçe söyler
  function kur(l, ileti) {
    let n = 0;
    l.forEach(a => { try { if (X.yaz(a[0], a[1])) n++; } catch (_) {} });
    const yok = l.some(a => !bagliMi(a[0]));
    bildir(n ? (ileti || 'Ayarlandı.') + (yok ? ' Bu sayfada kalem yüklü değil; etkisi kalemin olduğu sayfada görünür.' : '') : 'Ayar yazılamadı.');
  }

  // Yakında: bu sayfada henüz uygulanmayan ayarlar (soluk, düzenlenemez)
  ozel(90, () => {
    const B = bolumYap('yakinda', 'Yakında (bu sayfada henüz etkin değil)', 'Kalem yüklü olunca bu ayarlar yerine gelir');
    const ul = h('ul', { c: 'abxa-yakin' }); B.ic.appendChild(ul);
    let imza = null, ogeler = [];
    B.guncelle = () => {
      const l = SM.ayarlar.filter(t => !bagliMi(t.k)), im = l.map(t => t.k).join(',');
      if (im !== imza) {
        imza = im; ul.textContent = '';
        ogeler = l.map(t => { const li = h('li', {}, h('b', { t: t.ad || t.k }), h('small', { t: grupAdi(t.grup) + (t.ac ? ' · ' + t.ac : '') })); ul.appendChild(li); return { li, ara: duz((t.ad || '') + ' ' + (t.ac || '') + ' ' + t.k + ' ' + grupAdi(t.grup)) }; });
      }
      B.bos = !l.length; B.el.hidden = B.bos; B.say.textContent = String(l.length); B.say.hidden = !l.length;
    };
    B.suz = (uyar, suz) => {   // aramada eşleşen satırları gösterir; «yalnız değiştirilenler» süzgecinde yok
      let n = 0; ogeler.forEach(o => { const ok = !suz && (!uyar || uyar(o.ara)); o.li.hidden = !ok; if (ok) n++; });
      return n > 0;
    };
    return B;
  });

  // Yedek: dışa / içe aktarma + her şeyi varsayılana döndürme
  ozel(80, () => {
    const B = bolumYap('yedek', 'Yedek ve sıfırlama', 'Ayarları kopyala, başka cihaza aktar, hepsini döndür');
    B.ara += ' ' + duz('dışa aktar içe aktar yedek yapıştır kopyala sıfırla varsayılan hepsi');
    const dis = h('button', { type: 'button', c: 'abxa-d', t: 'Ayarlarımı kopyala' });
    const disKutu = h('textarea', { c: 'abxa-kutu-metin', readonly: true, rows: '3', hidden: true, 'aria-label': 'Dışa aktarılan ayarlar' });
    const ice = h('textarea', { c: 'abxa-kutu-metin', rows: '3', placeholder: 'Başka cihazdan kopyaladığın ayar metnini buraya yapıştır', 'aria-label': 'İçe aktarılacak ayar metni', spellcheck: 'false', autocomplete: 'off' });
    const iceD = h('button', { type: 'button', c: 'abxa-d', t: 'İçe aktar' });
    const hepsi = h('button', { type: 'button', c: 'abxa-d', t: 'Her şeyi varsayılana döndür' });
    dis.addEventListener('click', () => {
      let m = ''; try { m = X.disa(); } catch (_) {}
      if (!m) { bildir('Ayarlar okunamadı.'); return; }
      disKutu.value = m; disKutu.hidden = false; panoyaYaz(m, null, 'Ayarlar kopyalandı.');
      try { disKutu.focus({ preventScroll: true }); disKutu.select(); } catch (_) {}
    });
    iceD.addEventListener('click', () => {
      const m = ice.value.trim(); if (!m) { bildir('Önce ayar metnini yapıştır.'); return; }
      let ok = false; try { ok = X.ice(m); } catch (_) {}
      if (ok) { ice.value = ''; bildir('Ayarlar içe aktarıldı.'); } else bildir('Bu metin geçerli bir kalem ayarı değil; ayarlar değişmedi.');
    });
    onayli(hepsi, 'Emin misin? Hepsi döner', () => { try { X.sifirla(); bildir('Bütün ayarlar ve senaryolar varsayılana döndü.'); } catch (_) {} });
    ekle(B.ic, [
      h('p', { t: 'Ayarların bu cihazda saklanır. Başka cihaza taşımak için kopyala, orada yapıştırıp içe aktar.' }),
      h('div', { c: 'abxa-dugmeler' }, dis), disKutu,
      h('div', { c: 'abxa-alan' }, h('span', { t: 'İçe aktar' }), ice), h('div', { c: 'abxa-dugmeler' }, iceD),
      h('div', { c: 'abxa-bolum-son' }, hepsi),
    ]);
    return B;
  });

  // Sorun mu var? belirti → çare kartları
  const SORUN = [
    ['Kalem çizmiyor', 'Kalemin görevi «Parmak gibi» ise kalem çizmez. «Kalem değince doğrudan yaz» kapalıysa önce araç şeridini açman gerekir.',
      [['Görevi «Yalnız çizim» yap', () => kur([['rol', 'ciz'], ['oto', true]], 'Kalem artık hep çizer.')], ['Ayarı göster', () => grupAc('rol')]]],
    ['Kalem istemeden tıklıyor', '«Yalnız çizim» görevinde kalem hiçbir bağa ya da düğmeye tıklamaz; gezinmeyi parmak yapar.',
      [['Yalnız çizim yap', () => kur([['rol', 'ciz']], 'Kalem artık tıklamaz.')], ['Ayarı göster', () => grupAc('rol')]]],
    ['Avuç çiziyor ya da sayfayı gezdiriyor', 'Kalem yakınken geniş dokunuşlar yok sayılır. Eşiği küçültüp bekleme süresini uzatmak avucu daha sıkı eler.',
      [['Avuç korumasını güçlendir', () => kur([['avuc.red', true], ['avuc.boy', 36], ['avuc.ms', 700], ['parmak.ciz', false]], 'Avuç koruması güçlendi.')], ['Ayarı göster', () => grupAc('avuc')]]],
    ['Kalem tuşu çalışmıyor', 'Cihazın tuşu nasıl bildirdiği değişir; «Tuşu öğret» bunu sınar. Tuş olmasa da aynı işi yapan tuşsuz yollar var.',
      [['Tuşu öğret', () => ogretAc()], ['Uç çift dokunuşu = geri al', () => kur([['uc.cift', 'geriAl']], 'Kalem ucuyla çift dokununca geri alınır.')], ['Tuş ayarlarını göster', () => grupAc('tus')]]],
    ['Çizgi gecikiyor', 'Dengeleme çizgiyi ucun biraz gerisinden çeker. Kapatmak, uç tahminini ve ham veriyi açmak gecikmeyi azaltır.',
      [['Gecikmeyi azalt', () => kur([['denge.kip', 'yok'], ['denge.ongoru', true], ['denge.ham', true]], 'Gecikme azaltıldı.')], ['Ayarı göster', () => grupAc('denge')]]],
    ['Sistemin seçim menüsü çıkıyor', 'Kalemle uzun basınca ya da tuşla çizerken tarayıcı yazı seçmeye çalışabilir. Bu iki engel açıkken kalem sitede çizer.',
      [['Seçim ve menüyü engelle', () => kur([['samsung.secimEngel', true], ['samsung.uzunBas', true], ['rol', 'ciz']], 'Seçim ve uzun basma menüsü engellendi.')], ['S Pen bölümünü göster', () => grupAc('samsung')]]],
    ['Şerit elimin altında kalıyor', 'Şeridi yana alabilir ya da tek el modunda düğmeleri başparmağın yetiştiği alt bölgeye indirebilirsin.',
      [['Şeridi yana al', () => kur([['serit.yer', 'yan']], 'Şerit yana alındı.')], ['Tek el modunu aç', () => kur([['el.tekEl', true]], 'Tek el modu açıldı.')], ['El ayarlarını göster', () => grupAc('el')]]],
  ];
  ozel(10, () => {
    const B = bolumYap('sorun', 'Sorun mu var?', 'Belirtiyi bul, tek dokunuşla düzelt');
    B.ara += ' ' + duz(SORUN.map(s => s[0] + ' ' + s[1]).join(' '));
    SORUN.forEach(s => {
      const dl = h('div', { c: 'abxa-dugmeler' });
      s[2].forEach(d => { const b = h('button', { type: 'button', c: 'abxa-d abxa-ince', t: d[0] }); b.addEventListener('click', () => { try { d[1](); } catch (_) {} }); dl.appendChild(b); });
      B.ic.appendChild(h('div', { c: 'abxa-kart' }, h('h4', { t: s[0] }), h('p', { t: s[1] }), dl));
    });
    return B;
  });

  // Araç şeridi düzenleyicisi (Akademi uygulamasındaki ile aynı metinler, aynı anahtar: ab:kalem-serit). Grubun en üstünde.
  const SD = {
    bas: 'Araç şeridi', ac: 'Her aracın sırasını ve yerini seç: şeritte dursun, «Diğer» kutusuna insin ya da hiç görünmesin.',
    yer: { serit: 'Şeritte', diger: '«Diğer» kutusunda', gizli: 'Gizli' }, kisa: { serit: 'Şeritte', diger: 'Kutuda', gizli: 'Gizli' },
    yukari: 'Öne al', asagi: 'Arkaya al', yerAd: 'Yeri', bos: 'Burada araç yok.', sifirla: 'Varsayılan düzene dön', sifirSoru: 'Emin misin? Düzeni döndür',
    roz: {}, yok: 'bu sayfada yükleniyor', // 16 Ara: her öğe her yerde (nerede = h); rozet kalmadı
    vars: 'Varsayılan araç', varsAc: 'Kalem açılınca ve kalem ucu sayfaya doğrudan değince bu araçla başlanır.', degistir: 'Değiştir', son: 'Son kullanılan',
  };
  function seritGuncelle() { const B = P && P.bolum.get('serit'); if (B && B.ekG && B.ekG.guncelle) { try { B.ekG.guncelle(X.hepsi()); } catch (_) {} } }
  GRUP_EK.serit = () => {
    const SR = X.serit; if (!SR || !SR.ogeler) return null;
    const ogeler = SR.ogeler(), ADI = {}; ogeler.forEach(o => { ADI[o.id] = o; });
    const KOK = h('div', { c: 'abxa-sd', 'data-sd': '1' });
    const baslik = h('h4', { c: 'abxa-sd-bas', t: SD.bas }), ac = h('p', { c: 'abxa-sd-ac', t: SD.ac });
    const yerKap = {}; const yerE = h('div', { c: 'abxa-sd-yerler' });
    SR.yerler.forEach(y => { yerKap[y] = h('div', { c: 'abxa-sd-yer', 'data-yer': y }); yerE.appendChild(yerKap[y]); });
    const sifirD = h('button', { type: 'button', c: 'abxa-d abxa-ince', 'data-is': 'sifirla', t: SD.sifirla });
    onayli(sifirD, SD.sifirSoru, () => { try { SR.sifirla(); bildir('Araç şeridi varsayılan düzene döndü.'); } catch (_) {} });
    const varsM = h('span', { c: 'abxa-sd-vm' }), varsD = h('button', { type: 'button', c: 'abxa-d abxa-ince', 'data-is': 'vars-git', t: SD.degistir });
    const vars = h('div', { c: 'abxa-sd-vars', 'data-sd-vars': '1' }, h('div', { c: 'abxa-ad', t: SD.vars }), h('small', { c: 'abxa-ack', t: SD.varsAc }), h('div', { c: 'abxa-sd-vd' }, varsM, varsD));
    ekle(KOK, [baslik, ac, yerE, h('div', { c: 'abxa-dugmeler' }, sifirD), vars]);
    const ARAMA = duz([SD.bas, SD.ac, 'sira yer serit diger kutu gizli gizle sirala one al arkaya al varsayilan arac', ogeler.map(o => o.ad).join(' ')].join(' '));
    let imza = null;
    const varsayilanMi = () => { try { return JSON.stringify(SR.al()) === JSON.stringify(SR.varsayilan()); } catch (_) { return true; } };
    function aracAdi(A) {
      const t = SM.ayarlar.find(x => x.k === 'arac.ilk'), v = A['arac.ilk'], o = t && Array.isArray(t.s) ? t.s.find(x => x[0] === v) : null;
      return v === 'son' || !o ? SD.son : o[1];
    }
    function satir(id, i, n, y) {
      const o = ADI[id], ad = o.ad, burada = (() => { try { return SR.burada(id); } catch (_) { return true; } })();
      const roz = SD.roz[o.nerede] ? h('span', { c: 'abxa-sd-roz', t: SD.roz[o.nerede] }) : null;
      const not = !roz && !burada ? h('span', { c: 'abxa-sd-not', t: SD.yok }) : null;
      const yu = h('button', { type: 'button', c: 'abxa-sd-b', 'data-is': 'yukari', title: SD.yukari, 'aria-label': ad + ': ' + SD.yukari, disabled: i === 0 }, simge('yu'));
      const as = h('button', { type: 'button', c: 'abxa-sd-b', 'data-is': 'asagi', title: SD.asagi, 'aria-label': ad + ': ' + SD.asagi, disabled: i === n - 1 }, simge('as'));
      const sec = h('select', { 'data-is': 'yer', 'aria-label': ad + ': ' + SD.yerAd }, SR.yerler.map(k => h('option', { value: k, t: SD.kisa[k], selected: k === y })));
      yu.addEventListener('click', () => { if (SR.tasi(id, -1)) bildir('«' + ad + '» öne alındı.'); });
      as.addEventListener('click', () => { if (SR.tasi(id, 1)) bildir('«' + ad + '» arkaya alındı.'); });
      sec.addEventListener('change', () => { const k = sec.value; if (SR.yer(id, k)) bildir('«' + ad + '» ' + (k === 'serit' ? 'şeride alındı.' : k === 'diger' ? '«Diğer» kutusuna alındı.' : 'gizlendi.')); });
      return h('li', { 'data-oge': id }, h('span', { c: 'abxa-sd-ad' }, ad, roz, not), h('span', { c: 'abxa-sd-ko' }, yu, as, sec));
    }
    function ciz(A) {
      const kal = SR.al(); let burada = ''; ogeler.forEach(o => { try { burada += SR.burada(o.id) ? '1' : '0'; } catch (_) { burada += '1'; } });
      const im = JSON.stringify([kal.sira, kal.yer, burada]);
      if (im !== imza) {
        imza = im;
        const ak = D.activeElement, iceride = !!(ak && ak !== KOK && KOK.contains(ak) && ak.closest('li[data-oge]'));
        const kimlikO = iceride ? ak.closest('li[data-oge]').getAttribute('data-oge') : '', is = iceride ? ak.getAttribute('data-is') : '';
        const y0 = iceride ? ak.getBoundingClientRect().top : 0, capa = iceride ? null : (P ? capaAl() : null);
        SR.yerler.forEach(y => {
          const K = yerKap[y], L = SR.liste(y).filter(id => ADI[id]); K.textContent = '';
          K.appendChild(h('h5', { id: P.on + 'sd-' + y }, SD.yer[y], h('small', { t: String(L.length) })));
          if (!L.length) K.appendChild(h('p', { c: 'abxa-sd-bos', t: SD.bos }));
          else K.appendChild(h('ul', { 'aria-labelledby': P.on + 'sd-' + y }, L.map((id, i) => satir(id, i, L.length, y))));
        });
        if (iceride) {
          const li = KOK.querySelector('li[data-oge="' + kimlikO + '"]');
          if (li) {
            let b = li.querySelector('[data-is="' + is + '"]');
            if (!b || b.disabled) b = li.querySelector('[data-is="yukari"]:not(:disabled)') || li.querySelector('[data-is="asagi"]:not(:disabled)') || li.querySelector('[data-is="yer"]');
            if (b) { try { b.focus({ preventScroll: true }); } catch (_) {} const d = b.getBoundingClientRect().top - y0; if (P && Math.abs(d) > 0.5) P.govde.scrollTop += d; }
          }
        } else if (capa) capaKoy(capa);
      }
      const vm = SD.vars + ': ' + aracAdi(A); if (varsM.textContent !== vm) varsM.textContent = vm;
      varsD.hidden = !P.satir.get('arac.ilk');
    }
    varsD.addEventListener('click', () => {   // «Varsayılan araç» satırı «Kalem» grubundadır: oraya götürür ve denetimine odaklanır
      const S = P && P.satir.get('arac.ilk'); if (!S) return;
      if (P.ara) aramaTemizle();
      const id = S.t.grup; P.acik.add(id); SON.acik = Array.from(P.acik); suzUygula();
      const git = () => {
        if (!P || !S.el.isConnected) return;
        P.govde.scrollTop += S.el.getBoundingClientRect().top - P.govde.getBoundingClientRect().top - 8;
        try { (S.el.querySelector('.abxa-den button,.abxa-den input,.abxa-den select') || P.govde).focus({ preventScroll: true }); } catch (_) {}
      };
      git(); raf(git);
    });
    return {
      el: KOK, dolu: true,
      guncelle: A => { if (!P) return; ciz(A); },
      suz: (uyar, suz) => (uyar ? uyar(ARAMA) : !!suz && !varsayilanMi()),
    };
  };

  // Samsung S Pen: grubun üstünde kısa rehber (araştırmaya dayanır; cihazda doğrulanmadıkça kesin yazılmaz)
  GRUP_EK.samsung = () => {
    const det = h('details', { c: 'abxa-rehber' });
    const ozet = h('summary', { c: 'abxa-ad' });
    det.appendChild(ozet);
    ekle(det, [
      h('p', { t: 'Aşağıdakiler araştırmaya dayanır; cihazına göre değişebilir. «Tuşu öğret» senin cihazında hangisinin çalıştığını sınar.' }),
      h('h4', { t: 'Sistemde kalanlar' }),
      maddeler([['kotu', 'Havada tuşa basınca açılan Air command menüsü ve Air actions hareketleri sistemindir; siteye olay göndermeyebilir. Tuşun siteye gelmesini istiyorsan Ayarlar > Gelişmiş özellikler > S Pen bölümünden Air command’ı kapatmayı dene.'],
        ['kotu', 'Tuşa önce basıp sonra ekrana değersen Chrome çoğu zaman kendi yazı seçimini başlatır; site o dokunuşu hiç görmeyebilir.']]),
      h('h4', { t: 'Siteye gelebilenler' }),
      maddeler([['iyi', 'Havada tuşa bas-bırak (tek ya da çift): «Havada tuşa tek bas» satırlarına eylem atayabilirsin.'],
        ['iyi', 'Tuş + sürükle yazı seçer; seçtiğin yazıyı vurgulamak için kullanabilirsin.'],
        ['bilgi', 'Kalem ekrana değerken Chrome tuşu hiç bildirmeyebilir; Samsung Internet’te olay gelir ama tuş ayırt edilemeyebilir. Bu yüzden «tuş basılıyken çiz» özelliği cihazına göre çalışmayabilir.']]),
      h('h4', { t: 'Tuşsuz yollar' }),
      maddeler([['bilgi', 'Araç şeridindeki düğmeler, kalem ucuyla çift dokunuş, iki parmakla dokunuş ve hızlı menü tuşla aynı işi görür.'],
        ['bilgi', 'Kalemle yazı alanına yazma (S Pen to text) çizim yüzeyinde kapanır, yazı kutularında açık kalır.']]),
      h('div', { c: 'abxa-dugmeler' }, (() => { const b = h('button', { type: 'button', c: 'abxa-d abxa-ince', t: 'Tuşu öğret' }); b.addEventListener('click', () => ogretAc()); return b; })()),
    ]);
    let son = null;
    return {
      el: det,
      guncelle: A => {
        const sp = !!cihazAl().spen; det.hidden = A['samsung.rehber'] === false;
        if (sp !== son) { son = sp; ozet.textContent = sp ? 'S Pen rehberi' : 'S Pen rehberi (bu cihazda S Pen algılanmadı)'; if (sp) det.setAttribute('open', ''); else det.removeAttribute('open'); }
      },
    };
  };

  // Kalem tuşu grubu: «Tuşu öğret» girişi ve cihazın şu ana dek öğrendikleri
  GRUP_EK.tus = () => {
    const ozetE = h('p', { c: 'abxa-bos-not' });
    const b = h('button', { type: 'button', c: 'abxa-d abxa-ana', t: 'Tuşu öğret (4 kısa adım)' });
    b.addEventListener('click', () => ogretAc());
    return { el: h('div', { c: 'abxa-rehber' }, h('p', { t: 'Kalem tuşunun bu cihazda nasıl göründüğünü dört adımda sınayıp ayarları kendisi kurar.' }), h('div', { c: 'abxa-dugmeler' }, b), ozetE), guncelle: () => { const s = yetenekOzet(); if (ozetE.textContent !== s) ozetE.textContent = s; } };
  };
  function yetenekOzet() {
    const y = yetenekAl(), l = [];
    if (y.hover) l.push('havada tanınıyor'); if (y.basinc) l.push('basınç var'); if (y.egim) l.push('eğim var');
    if (y.havaTus) l.push('havada tuş görünüyor'); if (y.temasTus) l.push('temasta tuş görünüyor'); if (y.temasAkis === false) l.push('tuş basılıyken dokunuş siteye gelmiyor');
    return l.length ? 'Bu cihazda öğrenilenler: ' + l.join(', ') + '.' : 'Bu cihazda henüz bir şey öğrenilmedi; kalemle biraz yaz ya da «Tuşu öğret»i dene.';
  }

  // ───────────────────────── tanılama: canlı kalem verisi, son 40 olay, kopyalanabilir rapor
  const TURAD = pt => (pt === 'pen' ? 'Kalem' : pt === 'touch' ? 'Parmak' : pt === 'mouse' ? 'Fare' : pt || '—');
  function yetenekListesi() {   // X.yetenek() insan diliyle: [[durum, metin]]
    const y = yetenekAl(), c = cihazAl(), l = [];
    l.push(c.kalem ? ['iyi', 'Bu cihazda kalem görüldü.'] : ['bilgi', 'Henüz kalem görülmedi: kalemle bir kez dokun ya da gezdir.']);
    l.push(y.hover ? ['iyi', 'Kalem havadayken tanınıyor: imleç ve havada tuş çalışabilir.'] : ['bilgi', 'Havada tanıma henüz görülmedi.']);
    l.push(y.basinc ? ['iyi', 'Basınç bilgisi geliyor.'] : ['bilgi', 'Basınç bilgisi henüz görülmedi; yoksa çizgi her yerde aynı kalınlıkta olur.']);
    l.push(y.egim ? ['iyi', 'Eğim bilgisi geliyor.'] : ['bilgi', 'Eğim bilgisi henüz görülmedi.']);
    l.push(y.havaTus ? ['iyi', 'Havada tuşa basınca olay geliyor.'] : ['bilgi', 'Havada tuş basışı henüz görülmedi.']);
    if (y.temasTus) l.push(['iyi', 'Kalem ekrana değerken tuş bilgisi geliyor.']);
    else if (y.temasAkis === false) l.push(['kotu', 'Tuş basılıyken ekrana değince dokunuş siteye gelmiyor: tuşla çizme özellikleri çalışmaz, tuşsuz yollar çalışır.']);
    else l.push(['bilgi', 'Kalem ekrana değerken tuş bilgisi henüz görülmedi.']);
    if (c.spen) l.push(['bilgi', 'S Pen profili açık.']);
    return l;
  }
  ozel(20, () => {
    const B = bolumYap('tani', 'Tanılama', 'Kalemin ne gönderdiğini canlı gör');
    B.ara += ' ' + duz('tanı olay basınç eğim tuş kopyala kalem veri rapor');
    const dd = ad => { const e = h('dd', { t: '—' }); return { e, d: h('div', {}, h('dt', { t: ad }), e) }; };
    const A1 = { tur: dd('Tür'), durum: dd('Durum'), tus: dd('Tuş (button / buttons)'), basinc: dd('Basınç'), egim: dd('Eğim'), gen: dd('Çizgi genişliği') };
    const canli = h('dl', { c: 'abxa-canli' }); Object.keys(A1).forEach(k => canli.appendChild(A1[k].d));
    const ped = h('div', { c: 'abxa-ped', t: 'Kalemi buraya getir: havada gezdir, değdir, tuşa bas.' });
    const gunluk = h('pre', { c: 'abxa-gunluk', tabindex: '0', 'aria-label': 'Son 40 kalem olayı' });
    const ozetE = h('div', {});
    const dur = h('button', { type: 'button', c: 'abxa-d abxa-ince', t: 'Duraklat', 'aria-pressed': 'false' });
    const sil = h('button', { type: 'button', c: 'abxa-d abxa-ince', t: 'Temizle' });
    const kop = h('button', { type: 'button', c: 'abxa-d abxa-ince', t: 'Kopyala' });
    const ogr = h('button', { type: 'button', c: 'abxa-d abxa-ince', t: 'Tuşu öğret' });
    ekle(B.ic, [ozetE, canli, ped, gunluk, h('div', { c: 'abxa-dugmeler' }, dur, sil, kop, ogr)]);
    const olaylar = [], temas = new Set(); let abone = null, son = null, durdu = false, z = 0, imza = null;
    const satir = m => {
      const o = m.o, t0 = olaylar.length ? olaylar[0].o.t : o.t;
      if (o.tip === 'contextmenu') return '+' + (o.t - t0) + 'ms menü (contextmenu) ' + (o.pt || 'türsüz') + ' · seçili harf ' + o.sec + ' (' + o.x + ',' + o.y + ')';
      if (o.tip === 'secim') return '+' + (o.t - t0) + 'ms ' + (o.tur === 'basla' ? 'tuşla seçim başladı (tarayıcı yapıyor)' : 'tuşla seçim bitti: ' + (o.tur === 'dokun' ? 'dokunuş' : 'sürükleme') + (o.ust ? ' → vurguya çevrildi' : ' → üstlenen olmadı'));
      return '+' + (o.t - t0) + 'ms ' + o.tip.replace('pointer', '') + (m.n > 1 ? ' ×' + m.n : '') + ' ' + o.pt + ' b' + o.b + ' bs' + o.bs + ' p' + o.p + ' eğim' + Math.round(o.eg) + ' ' + o.w + '×' + o.h + ' (' + o.x + ',' + o.y + ')' + (o.g ? '' : ' [yapay]');
    };
    function ciz() {
      z = 0; if (!P) return;
      if (son) {
        const o = son, g = ond(X.genislik(X.tabanKalin(), { p: o.p, v: 0, egim: o.eg }), 1);
        A1.tur.e.textContent = TURAD(o.pt); A1.durum.e.textContent = temas.has(o.id) ? 'temasta' : o.pt === 'touch' || o.pt === 'mouse' ? (o.bs ? 'basılı' : 'havada') : (o.bs & 35) && !o.p ? 'havada · tuş basılı' : 'havada';
        A1.tus.e.textContent = o.b + ' / ' + o.bs; A1.basinc.e.textContent = o.p ? ond(o.p, 2) + (o.p === 0.5 ? ' (sabit: bilgi yok olabilir)' : '') : '0';
        A1.egim.e.textContent = Math.round(o.eg) + '°'; A1.gen.e.textContent = g + ' px';
      }
      gunluk.textContent = olaylar.map(satir).join('\n'); gunluk.scrollTop = gunluk.scrollHeight;
    }
    const ciziste = () => { if (!z) z = raf(ciz); };
    function al(o) {
      if (durdu) return;
      if (o.tip === 'contextmenu' || o.tip === 'secim') { olaylar.push({ o, n: 1 }); if (olaylar.length > 40) olaylar.shift(); ciziste(); return; } // işaretçi dışı iz: canlı göstergeyi değiştirmez
      if (o.tip === 'pointerdown') temas.add(o.id); else if (o.tip === 'pointerup' || o.tip === 'pointercancel') temas.delete(o.id);
      son = o; const m = olaylar[olaylar.length - 1];
      if (m && o.tip === 'pointermove' && m.o.tip === 'pointermove' && m.o.id === o.id && m.o.bs === o.bs && m.o.pt === o.pt) { m.n++; m.o = o; }
      else { olaylar.push({ o, n: 1 }); if (olaylar.length > 40) olaylar.shift(); }
      ciziste();
    }
    function rapor() {
      const n = W.navigator || {}, A = X.hepsi(), mm = q => { try { return String(W.matchMedia(q).matches); } catch (_) { return '?'; } };
      return ['Kalem tanılama', 'Tarayıcı: ' + (n.userAgent || ''), 'Cihaz: ' + JSON.stringify(cihazAl()), 'Yetenek: ' + JSON.stringify(yetenekAl()),
        'Ekran: ' + W.innerWidth + '×' + W.innerHeight + ' @' + (W.devicePixelRatio || 1) + ' · hover: ' + mm('(hover: hover)') + ' · any-pointer fine: ' + mm('(any-pointer: fine)') + ' · pointer coarse: ' + mm('(pointer: coarse)'),
        'Senaryo: ' + X.senaryo() + ' · rol: ' + A.rol + ' · tuş sinyali: ' + A['tus.kod'], 'Son ' + olaylar.length + ' olay:'].concat(olaylar.map(satir)).join('\n');
    }
    B.acildi = () => { if (!abone) { try { abone = X.izle(al); } catch (_) {} } B.guncelle(X.hepsi()); };
    B.kapandi = () => { if (abone) { abone(); abone = null; } };
    P.son.push(() => { if (abone) { abone(); abone = null; } W.cancelAnimationFrame && z && W.cancelAnimationFrame(z); });
    B.guncelle = () => {
      const l = yetenekListesi(), im = l.map(x => x[0] + x[1]).join('|');
      if (im !== imza) { imza = im; ozetE.textContent = ''; ozetE.appendChild(maddeler(l)); }
    };
    dur.addEventListener('click', () => { durdu = !durdu; dur.textContent = durdu ? 'Sürdür' : 'Duraklat'; dur.setAttribute('aria-pressed', durdu ? 'true' : 'false'); });
    sil.addEventListener('click', () => { olaylar.length = 0; son = null; temas.clear(); Object.keys(A1).forEach(k => { A1[k].e.textContent = '—'; }); ciz(); });
    kop.addEventListener('click', () => panoyaYaz(rapor(), B.ic, 'Tanılama raporu kopyalandı.'));
    ogr.addEventListener('click', () => ogretAc());
    return B;
  });

  // ───────────────────────── «Tuşu öğret» sihirbazı: dört kısa adım, sonuçlar X.yetenekYaz ile cihaza yazılır
  const OGR_ADIM = [
    ['Havada gezdir', 'Kalemi ekrana DEĞDİRMEDEN, çerçevenin üstünde havada gezdir.'],
    ['Havada tuşa bas', 'Kalem hâlâ havadayken yan tuşa bir kez bas ve bırak.'],
    ['Tuş basılıyken değdir', 'Yan tuşa BASILI TUTARAK kalemi önce ekrana değdir, sonra çerçevedeki yazının üstünde sürükle.'],
    ['Önce değdir, sonra tuş', 'Kalemi ekrana değdir ve ekrandayken yan tuşa bas; sonra kaldır.'],
  ];
  const OGR_YAZI = 'Bu yazı seçilebilir. Tuşa basılı tutarak kalemi buraya değdirip sürüklersen tarayıcı yazıyı seçebilir; bu da cihazının davranışını gösterir.';
  function ogretAc() {
    if (!P && !ac()) return;
    if (!P || (P.ogret && P.ogret.acik())) return;
    const p0 = P, kok = P.kok, R = {}, drm = ['', '', '', ''], temas = new Map();
    let adim = 0, evre = 'adim', st = {}, abone = null, bitti = false;
    const bas = h('h3', { c: 'abxa-ogret-ad', t: 'Tuşu öğret' });
    const kapD = h('button', { type: 'button', c: 'abxa-d abxa-simge', 'aria-label': 'Sihirbazı kapat', title: 'Kapat (Esc)' }, simge('x'));
    const bar = h('div', { c: 'abxa-adimlar', 'aria-hidden': 'true' }, OGR_ADIM.map(() => h('i')));
    const orta = h('div', { c: 'abxa-ogret-orta', style: 'display:flex;flex-direction:column;gap:10px;flex:1 1 auto;min-height:0' });
    const alt = h('div', { c: 'abxa-ogret-alt' });
    const el = h('div', { c: 'abxa-ogret', role: 'dialog', 'aria-label': 'Tuşu öğret', 'aria-modal': 'true' }, h('div', { c: 'abxa-ogret-ust' }, bas, kapD), bar, orta, alt);
    const kut = (ad, c, f) => { const b = h('button', { type: 'button', c: 'abxa-d' + (c ? ' ' + c : ''), t: ad }); b.addEventListener('click', f); return b; };
    let ne, hedef, yazi, bosE, gosterge, sonuc;
    function inert(a) { try { p0.ust.inert = a; p0.govde.inert = a; } catch (_) {} }
    function temizle() {
      if (bitti) return; bitti = true;
      if (abone) { abone(); abone = null; } D.removeEventListener('selectionchange', secim);
      try { X.tani.durdur(false); } catch (_) {}
      el.remove(); inert(false);
    }
    function kapat() { temizle(); if (p0.ogret === obj) p0.ogret = null; try { p0.govde.focus({ preventScroll: true }); } catch (_) {} }
    const obj = { acik: () => !bitti, kapat };
    function ici(o) { const r = hedef.getBoundingClientRect(); return o.x >= r.left && o.x <= r.right && o.y >= r.top && o.y <= r.bottom; }
    function yaz(m) { gosterge.textContent = m || ''; }
    function biti(ok, m, v) {   // adımın sonucu
      if (st.bitti) return; st.bitti = true; drm[adim] = ok ? 'iyi' : 'kotu';
      if (v) { if (v.kod != null) { R.havaKod = v.kod; delete v.kod; } Object.assign(R, v); }
      sonuc.textContent = m; sonuc.setAttribute('data-d', ok ? 'iyi' : 'kotu'); hedef.setAttribute('data-d', ok ? 'iyi' : 'kotu');
      alt.querySelectorAll('[data-ogr="ileri"]').forEach(b => { b.hidden = false; try { b.focus({ preventScroll: true }); } catch (_) {} });
      barCiz();
    }
    function soru(m, evet, hayir) {   // belirsiz durumda kullanıcıya sor
      if (st.bitti || st.soruda) return; st.soruda = true; sonuc.textContent = m; sonuc.removeAttribute('data-d');
      const k = h('div', { c: 'abxa-dugmeler', 'data-soru': '1' }, kut('Evet', 'abxa-ana', () => { k.remove(); st.soruda = false; evet(); }), kut('Hayır, tekrar dene', '', () => { k.remove(); st = { soruldu: 0 }; sonuc.textContent = ''; yaz(''); hayir && hayir(); }));
      orta.appendChild(k);
    }
    function olay(o) {
      if (bitti || evre !== 'adim' || st.bitti || o.pt !== 'pen') return;
      const ic = ici(o), eski = temas.has(o.id);
      if (o.tip === 'pointerdown') temas.set(o.id, o.bs);
      if (adim === 0) {
        if (o.tip === 'pointermove' && !eski && ic && !(o.p > 0)) { st.n = (st.n || 0) + 1; yaz('Havada ' + st.n + ' olay geldi.'); if (st.n >= 6) biti(true, 'Havada tanındı.', { hover: true }); }
      } else if (adim === 1) {
        if (o.tip !== 'pointerdown' && !temas.has(o.id) && ic) {
          if (o.bs !== 0) { if (!st.bas) { st.bas = true; st.kod = o.bs; yaz('Tuş basıldı (buttons ' + o.bs + '). Şimdi bırak.'); } }
          else if (st.bas) biti(true, 'Tuş basışı siteye geldi.', { havaTus: true, kod: st.kod });
        }
      } else if (adim === 2) {
        if (o.tip === 'pointerdown' && ic) {
          if ((o.bs & ~1) !== 0) biti(true, 'Tuş basılıyken dokunuş siteye geldi ve tuş görünüyor.', { temasAkis: true, temasTus: true });
          else if (!st.soruldu) { st.soruldu = 1; yaz('Dokunuş geldi (buttons ' + o.bs + ').'); soru('Dokunuş siteye geldi. Değdirirken yan tuşa basılı mıydı?', () => biti(true, 'Dokunuş geldi; tuş bilgisi görünmüyor (çekirdek havada görülen tuşu kullanır).', { temasAkis: true })); }
        }
      } else if (adim === 3) {
        if (o.tip === 'pointerdown' && ic) { st.id = o.id; st.bs0 = o.bs; yaz('Dokundu; şimdi tuşa bas.'); }
        else if (st.id === o.id) {
          if (o.tip === 'pointermove' && o.bs !== st.bs0 && (o.bs & ~1) !== 0 && (st.bs0 & ~1) === 0) biti(true, 'Çizerken tuşa basınca değişim görünüyor.', { temasSonraTus: true });
          else if (o.tip === 'pointercancel') biti(false, 'Tuşa basınca çizgi kesildi.', { temasSonraTus: false, temasKesik: true });
          else if (o.tip === 'pointerup' && !st.soruldu) { st.soruldu = 1; soru('Dokunduktan sonra tuşa bastın mı?', () => biti(false, 'Tuşa basışı hiç görmedim: çizerken tuş değişimi siteye gelmiyor.', { temasSonraTus: false }), () => { st.id = null; }); }
        }
      }
      if (o.tip === 'pointerup' || o.tip === 'pointercancel') temas.delete(o.id);
    }
    function secim() {   // 3. adım: tuş basılıyken tarayıcı yazıyı seçerse dokunuş siteye gelmemiştir
      if (bitti || evre !== 'adim' || adim !== 2 || st.bitti || st.soruldu) return;
      const s = D.getSelection && D.getSelection(); if (!s || s.isCollapsed || !yazi || !yazi.contains(s.anchorNode)) return;
      st.soruldu = 1; yaz('Yazı seçildi; siteye dokunuş gelmedi.');
      soru('Tarayıcı yazıyı seçti. Değdirirken yan tuşa basılı mıydı?', () => biti(false, 'Tuş basılıyken dokunuş siteye gelmiyor: tarayıcı kendi yazı seçimini başlatıyor.', { temasAkis: false }));
    }
    function barCiz() { Array.prototype.forEach.call(bar.children, (c, i) => { const d = i < adim || (i === adim && st.bitti) ? drm[i] || 'atla' : i === adim ? 'simdi' : ''; if (d) c.setAttribute('data-d', d); else c.removeAttribute('data-d'); }); }
    function adimGoster() {
      st = {}; evre = 'adim'; orta.textContent = ''; alt.textContent = '';
      ne = h('p', { c: 'abxa-ogret-ne', t: (adim + 1) + '/4 · ' + OGR_ADIM[adim][0] + '. ' + OGR_ADIM[adim][1] });
      yazi = h('p', { c: 'abxa-hedef-yazi', t: OGR_YAZI, hidden: adim !== 2 });
      bosE = h('div', { c: 'abxa-hedef-bos', t: 'Kalemi bu çerçevede kullan.' });
      hedef = h('div', { c: 'abxa-hedef' }, yazi, bosE);
      gosterge = h('div', { c: 'abxa-gosterge', role: 'status', 'aria-live': 'polite' }); sonuc = h('div', { c: 'abxa-sonuc', role: 'status', 'aria-live': 'polite' });
      ekle(orta, [ne, hedef, gosterge, sonuc]);
      const ileri = kut(adim === 3 ? 'Sonucu gör' : 'İleri', 'abxa-ana', () => { adim === 3 ? ozetGoster() : (adim++, adimGoster()); }); ileri.setAttribute('data-ogr', 'ileri'); ileri.hidden = true;
      ekle(alt, [
        kut('Geri', '', () => { if (adim > 0) { adim--; adimGoster(); } }),
        kut('Olmadı', '', () => { const v = [{ hover: false }, { havaTus: false }, { temasAkis: false }, { temasSonraTus: false }][adim]; biti(false, 'Bu adımda hiçbir şey gelmedi.', v); }),
        kut('Geç', '', () => { if (!st.bitti) drm[adim] = ''; adim === 3 ? ozetGoster() : (adim++, adimGoster()); }),
        ileri,
      ]);
      alt.firstChild.disabled = adim === 0; barCiz();
    }
    function ozetGoster() {
      evre = 'ozet'; orta.textContent = ''; alt.textContent = ''; barCiz();
      const y = {}; if (R.havaTus !== undefined) y.havaTus = R.havaTus ? 1 : 0; if (R.temasTus !== undefined) y.temasTus = R.temasTus ? 1 : 0;
      if (R.temasAkis !== undefined) y.temasAkis = !!R.temasAkis; if (R.temasSonraTus !== undefined) y.temasSonraTus = !!R.temasSonraTus; if (R.temasKesik) y.temasKesik = 1;
      if (R.hover) y.hover = 1;
      try { X.yetenekYaz(y); } catch (_) {}
      let kodM = '';
      if (R.havaKod > 1) { const k = (R.havaKod & 2) && !(R.havaKod & 32) ? '2' : (R.havaKod & 32) && !(R.havaKod & 2) ? '32' : ''; if (k) { try { X.yaz('tus.kod', k); } catch (_) {} kodM = 'Tuş sinyali «' + (k === '2' ? 'Yan tuş' : 'Silgi sinyali') + '» olarak ayarlandı.'; } }
      const O = [];   // [durum, metin, [[etiket, [[ayar, değer]], ileti]]]
      if (R.hover === true) O.push(['iyi', 'Havada tanıma çalışıyor: kalem havadayken imleç ve havada tuş kullanılabilir.', []]);
      else if (R.hover === false) O.push(['kotu', 'Kalem havadayken olay gelmiyor: imleç ve havada tuş çalışmaz. Yerine ekrana değerek çalışan yollar var.', [['Uç çift dokunuşu = Geri al', [['uc.cift', 'geriAl']], 'Kalem ucuyla çift dokununca geri alınır.']]]);
      if (R.havaTus === true) O.push(['iyi', 'Havada tuşa basış çalışıyor. ' + (kodM || (R.havaKod === 1 ? 'Tuş «1» olarak görünüyor; havadayken bu tuş sayılır.' : '')), [['Havada tuşa tek bas = Silgi', [['tus.hava', 'arac:silgi']], 'Havada tuşa basınca silgi gelir; bir daha basınca önceki araca döner.'], ['Havada tuşa tek bas = Sıradaki hızlı araç', [['tus.hava', 'aracDongu']], 'Havada tuşa basınca sıradaki hızlı araç gelir.'], ['Havada tuşa çift bas = Geri al', [['tus.havaCift', 'geriAl']], 'Havada tuşa çift basınca geri alınır.']]]);
      else if (R.havaTus === false) O.push(['kotu', 'Havada tuş basışı siteye gelmiyor; Air command ya da sistem tutuyor olabilir. Yerine kalem ucuyla çift dokunuş, şerit düğmeleri ve iki parmakla dokunuş var.', [['Uç çift dokunuşu = Geri al', [['uc.cift', 'geriAl']], 'Kalem ucuyla çift dokununca geri alınır.']]]);
      if (R.temasAkis === false) O.push(['kotu', 'Tuş basılıyken ekrana değince dokunuş siteye gelmiyor: «tuş basılıyken çiz = silgi» bu cihazda çalışmaz. Tuş + sürükle yazıyı seçer; seçilen yazı vurguya çevrilir. Silgi için tuşa havada bir kez bas (bir daha basınca önceki araç); uç çift dokunuşu ve şerit silgisi de var.', [['Havada tuşa tek bas = Silgi', [['tus.hava', 'arac:silgi']], 'Havada tuşa basınca silgi gelir; bir daha basınca önceki araca döner.'], ['Uç çift dokunuşu = Silgi', [['uc.cift', 'arac:silgi']], 'Kalem ucuyla çift dokununca silgi gelir.'], ['Tuş basılıyken: hiçbir şey', [['tus.basili', 'yok']], 'Tuş basılıyken özel araç yok.']]]);
      else if (R.temasAkis === true) O.push(['iyi', 'Tuş basılıyken dokunuş siteye geliyor' + (R.temasTus ? ' ve tuş görünüyor' : '; tuş bilgisi görünmüyor olabilir') + '.', [['Tuş basılıyken çiz = Silgi', [['tus.basili', 'silgi']], 'Tuşa basılıyken çizersen siler.']]]);
      if (R.temasSonraTus === true) O.push(['iyi', 'Çizerken tuşa basınca değişim görünüyor.', []]);
      else if (R.temasSonraTus === false) O.push(['kotu', R.temasKesik ? 'Çizerken tuşa basınca çizgi kesiliyor.' : 'Çizerken tuşa basınca siteye değişiklik gelmiyor.', []]);
      if (!O.length) O.push(['bilgi', 'Hiçbir adım sınanmadı; sonuç yok.', []]);
      O.push(['bilgi', 'Hangi durumda olursan ol araç şeridi ve iki parmakla çift dokunuş (geri al) çalışır.', []]);
      const ul = h('ul', { c: 'abxa-liste abxa-ozet' });
      O.forEach(x => {
        const li = h('li', { 'data-d': x[0] }, h('span', { t: x[1] }));
        if (x[2].length) { const g = h('div', { c: 'abxa-oneri' }); x[2].forEach(s => { const b = kut(s[0], 'abxa-ince', () => { kur(s[1], s[2]); b.setAttribute('data-tamam', '1'); b.textContent = 'Kuruldu: ' + s[0]; }); g.appendChild(b); }); li.appendChild(g); }
        ul.appendChild(li);
      });
      orta.appendChild(h('p', { c: 'abxa-ogret-ne', t: 'Sonuç: bu cihaz için' })); orta.appendChild(ul);
      const bit = kut('Bitti', 'abxa-ana', kapat); ekle(alt, [kut('Baştan', '', () => { Object.keys(R).forEach(k => delete R[k]); drm.fill(''); adim = 0; adimGoster(); }), bit]);
      try { bit.focus({ preventScroll: true }); } catch (_) {}
    }
    kapD.addEventListener('click', kapat);
    kok.appendChild(el); inert(true); p0.ogret = obj; p0.son.push(temizle);
    try { X.tani.durdur(true); } catch (_) {}
    try { abone = X.izle(olay); } catch (_) {}
    D.addEventListener('selectionchange', secim);
    adimGoster();
    try { kapD.focus({ preventScroll: true }); } catch (_) {}
  }

  // ───────────────────────── deneme alanı: o anki uç, basınç, eğim, hız ve dengeleme ayarlarıyla çizer; ayar değişince çizgiler yeniden çizilir
  KANCA.deneme = () => {
    const tuval = h('canvas', { c: 'abxa-tuval', 'aria-label': 'Deneme tuvali: kalemle, parmakla ya da fareyle çiz' });
    const egri = h('canvas', { c: 'abxa-egri', width: '56', height: '56', 'aria-hidden': 'true' });
    const ipucu = h('div', { c: 'abxa-tuval-ipucu', t: 'Burada çiz: ayarlar anında görünür.' });
    const olcum = h('div', { c: 'abxa-olcum', role: 'status' });
    const sil = h('button', { type: 'button', c: 'abxa-d abxa-ince', t: 'Temizle' });
    const el = h('section', { c: 'abxa-deneme', 'aria-label': 'Deneme alanı', hidden: true }, h('div', { c: 'abxa-deneme-ust' }, h('b', { t: 'Deneme alanı' }), olcum, sil), h('div', { c: 'abxa-tuval-sar' }, tuval, ipucu, egri));
    const cx = tuval.getContext('2d'), ex = egri.getContext('2d');
    let L = [], cur = null, dpr = 1, gorunur = false, z = 0, son = null;
    const uclar = () => (SM && SM.uclar) || {};
    function boyut() {
      const r = tuval.getBoundingClientRect(); if (!r.width) return false;
      dpr = W.devicePixelRatio || 1; const w = Math.round(r.width * dpr), hh = Math.round(r.height * dpr);
      if (tuval.width !== w || tuval.height !== hh) { tuval.width = w; tuval.height = hh; return true; }
      return false;
    }
    function oturum() { return { deng: X.dengeleyici(), s: null, A: X.hepsi() }; }
    function parca(O, s, pt) {   // bir ham noktayı dengeleyip bir çizgi parçası çizer
      const d = O.deng.ekle(pt.x, pt.y, pt.t); if (!d) return;
      const A = O.A, k = uclar()[A['uc.tip']] || { s: 1 }, renk = (A['cizgi.renkler'] || ['#111111'])[0];
      if (O.s) {
        const dx = d[0] - O.s.x, dy = d[1] - O.s.y, dt = Math.max(1, pt.t - O.s.t), v = Math.hypot(dx, dy) / dt;
        const w = X.genislik(X.tabanKalin(A), { p: pt.p, v, egim: pt.eg, yon: Math.atan2(dy, dx) }, A);
        cx.save(); cx.scale(dpr, dpr); cx.globalAlpha = k.s; cx.strokeStyle = renk; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.lineWidth = w;
        cx.beginPath(); cx.moveTo(O.s.x, O.s.y); cx.lineTo(d[0], d[1]); cx.stroke(); cx.restore();
        s.v = v; s.w = w;
      } else { cx.save(); cx.scale(dpr, dpr); cx.fillStyle = renk; cx.globalAlpha = k.s; cx.beginPath(); cx.arc(d[0], d[1], Math.max(0.6, X.tabanKalin(A) / 2), 0, 7); cx.fill(); cx.restore(); }
      O.s = { x: d[0], y: d[1], t: pt.t };
    }
    function bitir(O, s) { const b = O.deng.bitir(); if (b && O.s) parca(O, s, { x: b[0], y: b[1], t: O.s.t + 1, p: s.pts.length ? s.pts[s.pts.length - 1].p : 0.5, eg: 0 }); }
    function yeniden() {
      z = 0; if (!P || !gorunur) return; boyut(); cx.clearRect(0, 0, tuval.width, tuval.height);
      L.forEach(s => { const O = oturum(); s.pts.forEach(pt => parca(O, s, pt)); if (!s.acik) bitir(O, s); if (s.acik) cur = Object.assign(s, { O }); });
      ipucu.hidden = L.length > 0; egriCiz();
    }
    const yenidenIste = () => { if (!z) z = raf(yeniden); };
    function egriCiz() {
      ex.clearRect(0, 0, 56, 56); ex.strokeStyle = '#9aa3b2'; ex.lineWidth = 1; ex.strokeRect(4.5, 4.5, 47, 47);
      ex.strokeStyle = '#1d5fd6'; ex.lineWidth = 2; ex.beginPath(); const A = X.hepsi();
      for (let i = 0; i <= 20; i++) { const p = Math.min(1, Math.max(0.001, i / 20)) + (i === 10 ? 0.0004 : 0), q = X.basinc(p, A), x = 5 + p * 46, y = 51 - q * 46; i ? ex.lineTo(x, y) : ex.moveTo(x, y); }
      ex.stroke();
      if (son && son.p > 0) { ex.fillStyle = '#dc2626'; ex.beginPath(); ex.arc(5 + son.p * 46, 51 - X.basinc(son.p, A) * 46, 3, 0, 7); ex.fill(); }
    }
    function bilgi(e, v, w) { son = e; olcum.textContent = TURAD(e.pointerType) + ' · basınç ' + (e.pressure ? ond(e.pressure, 2) : '0') + ' · eğim ' + Math.round(X.egimDerece(e)) + '° · hız ' + ond(v || 0, 1) + ' px/ms · ' + ond(w || 0, 1) + ' px'; }
    function nokta(e) { const r = tuval.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp || now(), p: e.pressure || 0, eg: X.egimDerece(e) }; }
    tuval.addEventListener('pointerdown', e => {
      if (e.button > 0 || cur) return; e.preventDefault(); boyut();
      try { tuval.setPointerCapture(e.pointerId); } catch (_) {}
      const s = { pts: [], acik: true, id: e.pointerId, v: 0, w: 0 }, O = oturum(); cur = Object.assign(s, { O });
      if (L.length >= 40) L.shift(); L.push(s); ipucu.hidden = true;
      const pt = nokta(e); s.pts.push(pt); parca(O, s, pt); bilgi(e, 0, X.genislik(X.tabanKalin(), { p: pt.p, egim: pt.eg }));
    });
    tuval.addEventListener('pointermove', e => {
      if (!cur || e.pointerId !== cur.id) return;
      let L2 = [e]; try { if (X.al('denge.ham') && e.getCoalescedEvents) { const c = e.getCoalescedEvents(); if (c && c.length) L2 = c; } } catch (_) {}
      L2.forEach(q => { const pt = nokta(q); cur.pts.push(pt); parca(cur.O, cur, pt); });
      bilgi(e, cur.v, cur.w);
    });
    const birak = e => {
      if (!cur || e.pointerId !== cur.id) return;
      const s = cur; cur = null; s.acik = false; bitir(s.O, s); try { tuval.releasePointerCapture(e.pointerId); } catch (_) {}
      if (e.type === 'pointercancel') { const i = L.indexOf(s); if (i >= 0) L.splice(i, 1); yenidenIste(); }
    };
    tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
    tuval.addEventListener('contextmenu', e => e.preventDefault());
    sil.addEventListener('click', () => { L = []; cur = null; son = null; olcum.textContent = ''; yeniden(); });
    const dinle = () => yenidenIste();
    let ro = null;
    if (P) P.son.push(() => { D.removeEventListener('abkalemx', dinle); if (ro) { ro.disconnect(); ro = null; } if (z && W.cancelAnimationFrame) W.cancelAnimationFrame(z); gorunur = false; });
    return {
      el, tuval,
      goster(b) {
        if (!P) return;
        let hedef = null;
        if (b) P.bolum.forEach(B => { if (!hedef && B.grup && DENEME_GRUP[B.id] && B.icAcik && !B.el.hidden) hedef = B; });
        if (!hedef) {
          if (gorunur) { gorunur = false; el.hidden = true; D.removeEventListener('abkalemx', dinle); if (ro) { ro.disconnect(); ro = null; } }
          return;
        }
        if (el.nextSibling !== hedef.el || el.parentNode !== P.govde) P.govde.insertBefore(el, hedef.el);
        if (!gorunur) {
          gorunur = true; el.hidden = false; D.addEventListener('abkalemx', dinle);
          if (typeof W.ResizeObserver === 'function') { ro = new W.ResizeObserver(() => { if (boyut()) yenidenIste(); }); ro.observe(tuval); }
          yenidenIste();
        }
      },
    };
  };

  X.panel = { ac, kapat, acik: () => !!P };
})(typeof window !== 'undefined' ? window : null);
