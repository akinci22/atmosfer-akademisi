/* Tek parmak çekirdeği v3 → window.AbTp */
(function () {
  'use strict';
  var W = window, D = document, HT = D.documentElement;
  if (W.AbTp && W.AbTp.surum >= 3) return;
  var DEPO = 'ab:tp', A = {}, KOK = [], P = null, LS = null, YZ = null, yutZ = 0, yutHer = 0, basZ = 0, dinliyor = 0, rzEl, rzT, etEl;
  try { A = JSON.parse(localStorage.getItem(DEPO) || '{}') || {}; } catch (e) { A = {}; }
  var YUVA = [['dokun', 'Dokun'], ['basili', 'Basılı tut'], ['itYu', '↑ it'], ['itAs', '↓ it'], ['itSo', '← it'], ['itSa', '→ it'], ['yuB', '↑ it + beklet'], ['asB', '↓ it + beklet'], ['soB', '← it + beklet'], ['saB', '→ it + beklet']], YAD = {};
  YUVA.forEach(function (y) { YAD[y[0]] = y[1]; });
  var K1 = 'var(--kart,var(--panel,#fff))', V1 = 'var(--vurgu,#1f5fbf)', S1 = 'var(--soluk,#5a6370)', C1 = 'var(--cizgi,#e3e7ec)', Y1 = 'var(--yazi,#1b1f24)';
  var CSS = [
    '.abtp-rz,.abtp-et{position:fixed;left:50%;transform:translateX(-50%);z-index:2147483600;padding:8px 16px;border-radius:999px;background:' + Y1 + ';color:' + K1 + ';font-size:15px;font-weight:600;opacity:0;pointer-events:none;transition:opacity .12s;white-space:nowrap}',
    '.abtp-rz{top:46%}.abtp-et{top:17%}.abtp-rz.ac,.abtp-et.ac{opacity:.94}.abtp-et.ac{transition-delay:.08s}',
    'html.abtp-acik,html.abtp-acik *{touch-action:none!important}',
    '.abtp-ls{position:fixed;z-index:2147483400;background:' + K1 + ';border:1px solid ' + C1 + ';box-shadow:0 8px 30px rgba(0,0,0,.18);touch-action:none;overflow:hidden;font-size:15.5px;user-select:none;-webkit-user-select:none}',
    '.abtp-ls.yan{width:200px;border-radius:16px}',
    '.abtp-ls.ust{left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 8px);height:46px;border-radius:999px;display:flex;justify-content:safe center;white-space:nowrap}',
    '.abtp-lo{height:46px;padding:0 16px;display:flex;align-items:center;flex:none;color:' + S1 + '}',
    '.abtp-lo.on{background:' + V1 + ';color:#fff;font-weight:600}.abtp-lo.n{justify-content:center;opacity:.45}.abtp-lo.n.on{background:var(--vz,#eef4fd);color:' + S1 + ';opacity:1}',
    '.abtp-nk{position:fixed;z-index:2147483100;width:34px;height:34px;margin:-17px 0 0 -17px;padding:0;border-radius:50%;background:' + K1 + ';border:1px solid ' + C1 + ';color:' + S1 + ';font-size:15px;opacity:.78;touch-action:none;box-shadow:0 2px 10px rgba(0,0,0,.12)}',
    '.abtp-nk.cal{color:' + V1 + ';border-color:' + V1 + '}.abtp-nk.ac{opacity:1}',
    '.abtp-hap{position:fixed;z-index:2147483100;display:flex;flex-wrap:wrap;align-items:center;max-width:calc(100vw - 16px);padding:4px 8px;border-radius:22px;background:' + K1 + ';border:1px solid ' + C1 + ';box-shadow:0 8px 30px rgba(0,0,0,.18)}',
    '.abtp-hap.kal{width:min(300px,calc(100vw - 16px))}',
    '.abtp-hap button{min-width:44px;height:40px;border:0;background:none;color:' + Y1 + ';font-size:15px;font-weight:600;font-family:inherit}',
    '.abtp-ilr{flex:1 0 100%;height:26px;display:flex;align-items:center;gap:8px;touch-action:none;color:' + S1 + ';font-size:12px}',
    '.abtp-ilr u{flex:1;height:5px;border-radius:3px;background:' + C1 + ';text-decoration:none;overflow:hidden}.abtp-ilr u i{display:block;height:100%;width:0;background:' + V1 + '}',
    '.abtp-dz{position:fixed;inset:0;z-index:2147483300;background:var(--zemin,#f5f6f8);color:' + Y1 + ';display:flex;flex-direction:column;padding:12px 16px calc(env(safe-area-inset-bottom,0px) + 12px);font-size:17px;touch-action:none}',
    '.abtp-dz-u{display:flex;justify-content:space-between;align-items:center;min-height:44px}',
    '.abtp-dz button{min-height:44px;border:1px solid ' + C1 + ';border-radius:12px;background:' + K1 + ';color:inherit;font-size:16px;font-family:inherit;padding:0 14px}',
    '.abtp-dz-g,.abtp-dz-s{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px}',
    '.abtp-dz-k{flex:1;min-height:180px;border:1.5px dashed ' + S1 + ';border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none}',
    '.abtp-dz-k small,.abtp-dz-s small{display:block;margin-top:8px;color:' + S1 + ';font-size:13px}',
    '.abtp-dz-l{flex:1;min-height:0;overflow-y:auto;touch-action:pan-y;display:flex;flex-direction:column;gap:6px}',
    '.abtp-dz-r{text-align:left;display:flex;align-items:center;gap:10px;flex:none}',
    '.abtp-dz-r i{width:22px;height:22px;border-radius:50%;border:1px solid ' + C1 + ';font-style:normal;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex:none}',
    '.abtp-dz-r.on{border-color:' + V1 + '}.abtp-dz-r.on i{background:' + V1 + ';color:#fff;border-color:' + V1 + '}',
    '.abtp-dz-d{display:flex;gap:8px}.abtp-dz-d button{flex:1}',
    '.abtp-dz [hidden],.abtp-hap[hidden],.abtp-nk[hidden],.abtp-ls[hidden]{display:none!important}',
    'html.abtp-i,html.abtp-i body,html.abtp-i #ci-kok,html.abtp-i .ci-panel,html.abtp-i .ci-sol{touch-action:pinch-zoom}',
    'html.abtp-i .od-bar,html.abtp-i .ci-kom{display:none!important}.abtp-gz{display:none!important}',
    '.abtp-say{display:flex;justify-content:center;gap:5px;padding:10px 0;color:' + S1 + ';font-size:12px}.abtp-say i{width:6px;height:6px;border-radius:50%;background:' + C1 + '}.abtp-say i.on{background:' + V1 + '}'
  ].join('');
  function stilKoy() { if (D.getElementById('abtp-stil')) return; var s = D.createElement('style'); s.id = 'abtp-stil'; s.textContent = CSS; (D.head || HT).appendChild(s); }
  function yaz() { try { localStorage.setItem(DEPO, JSON.stringify(A)); } catch (e) {} }
  function kp(k) { var o = A[k] || (A[k] = {}); if (!o.h) o.h = {}; return o; }
  function carpan() { return [0.75, 1, 1.5][A.sure == null ? 1 : A.sure] || 1; }
  function simdi() { return Date.now(); }
  function dar() { try { return W.matchMedia('(max-width: 560px)').matches && ('ontouchstart' in W || navigator.maxTouchPoints > 0); } catch (e) { return false; } }
  function el(t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; e.setAttribute('data-abtp', ''); return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function adi(e) { return typeof e.ad === 'function' ? e.ad() : e.ad; }
  function simi(e) { return typeof e.sim === 'function' ? e.sim() : e.sim; }
  function varMi(e) { try { return !('var' in e) || !!(typeof e.var === 'function' ? e.var() : e.var); } catch (x) { return false; } }
  function benim(t) { return !!(t && t.closest && t.closest('[data-abtp]') && !t.closest('[data-abtp-k]')); }
  function titre(n) { try { if (navigator.vibrate) navigator.vibrate(n || 8); } catch (e) {} }
  function rozet(m) { stilKoy(); if (!rzEl) { rzEl = el('div', 'abtp-rz'); D.body.appendChild(rzEl); } rzEl.textContent = m; rzEl.classList.add('ac'); clearTimeout(rzT); rzT = setTimeout(function () { rzEl.classList.remove('ac'); }, 950); }
  function etiket(m) { if (!etEl) { if (!m) return; stilKoy(); etEl = el('div', 'abtp-et'); D.body.appendChild(etEl); } if (!m) { etEl.classList.remove('ac'); return; } etEl.textContent = m; etEl.classList.add('ac'); }
  function yaziUstu(x, y) { try { var r = D.caretRangeFromPoint ? D.caretRangeFromPoint(x, y) : null, n = r && r.startContainer; if (!n || n.nodeType !== 3 || !/\S/.test(n.nodeValue)) return false; var g = D.createRange(); g.selectNodeContents(n); var K = g.getClientRects(), i; for (i = 0; i < K.length; i++) if (x >= K[i].left - 2 && x <= K[i].right + 2 && y >= K[i].top - 2 && y <= K[i].bottom + 2) return true; } catch (e) {} return false; }
  function oynar(n, yon) { return yon > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0; }
  function kayan(t, yon) { var n = t, s; while (n && n.nodeType === 1 && n !== D.body && n !== HT) { s = getComputedStyle(n).overflowY; if ((s === 'auto' || s === 'scroll') && oynar(n, yon)) return n; n = n.parentNode; } n = D.scrollingElement; return n && oynar(n, yon) ? n : null; }
  function medya() { try { var d = W.AbMedya && W.AbMedya.durum(); return d && d.acik ? d : null; } catch (e) { return null; } }
  function sn(t) { t = Math.max(0, Math.round(t || 0)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }

  // yuva çözümü
  function ogeler(H, L) { var O = [], i, x, e; for (i = 0; i < (L || []).length; i++) { x = L[i]; if (x == null) { if (O.length && O[O.length - 1] !== null) O.push(null); continue; } if (typeof x === 'string') { e = H.ey[x]; if (!e || !varMi(e)) continue; O.push({ ad: adi(e), yap: e.yap, alt: e.alt, on: e.on ? !!e.on() : false }); } else O.push(x); } while (O.length && O[O.length - 1] === null) O.pop(); return O; }
  function altL(H, a) { return ogeler(H, typeof a === 'function' ? a() : a); }
  function coz(H, yv) { var v = kp(H.kip).h[yv], e, L; if (v == null) v = (H.vars || {})[yv]; if (!v || v === '-') return null; if (typeof v === 'string') { e = H.ey[v]; if (!e || !varMi(e)) return null; if (!e.alt) return { tek: e, ad: adi(e) }; L = altL(H, e.alt); return L.length ? { liste: L, ad: adi(e) } : null; } L = ogeler(H, v); return L.length ? { liste: L, ad: 'Seç' } : null; }
  function yuvaCalis(H, yv, g) { if (H.tani) { H.tani(yv); return true; } var c = coz(H, yv); if (!c) return false; if (c.tek) { c.tek.yap(); return true; } listeAc(H, c.liste, /^(itYu|itAs|yuB|asB)$/.test(yv) ? 'ust' : 'yan', g, true); return true; }

  // kökler
  function par(k, H) { var i; H.el = k; for (i = 0; i < KOK.length; i++) if (KOK[i].el === k) { KOK[i] = H; return; } KOK = KOK.filter(function (h) { return h.el && h.el.isConnected; }); KOK.push(H); stilKoy(); dinleKur(); }
  function bul(t) { var b = null, i, h; for (i = 0; i < KOK.length; i++) { h = KOK[i]; if (h.el && h.el.isConnected && h.el.contains(t) && (!b || b.el.contains(h.el))) b = h; } return b; }
  function dinleKur() {
    if (dinliyor) return; dinliyor = 1;
    D.addEventListener('pointerdown', ind, true); W.addEventListener('pointermove', mov, true); W.addEventListener('pointerup', up, true); W.addEventListener('pointercancel', ipt, true);
    D.addEventListener('click', function (e) { if (!e.isTrusted) return; var z = simdi(); if (z < yutHer || (z < yutZ && bul(e.target) && !benim(e.target))) { e.preventDefault(); e.stopPropagation(); } }, true);
    D.addEventListener('contextmenu', function (e) { if (simdi() < basZ) e.preventDefault(); }, true);
  }
  function pSil() { var p = P; if (!p) return; P = null; clearTimeout(p.bt); clearTimeout(p.st); etiket(''); }

  function ind(e) {
    if (e.isPrimary === false || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (P) { var q = P; pSil(); try { if (q.H.bit) q.H.bit(); } catch (x) {} }
    var t = e.target; if (t && t.nodeType !== 1) t = t.parentNode;
    if (LS && LS.kilit) { listeBas(e); return; }
    if (!t || !t.closest || benim(t)) return;
    var H = bul(t); if (!H) return;
    yutZ = 0;
    if (!H.hepsi && t.closest('button, a, input, select, textarea, [data-myr], .abt[data-abt]')) return;
    if (H.yasak && H.yasak(t)) return;
    P = { H: H, t: t, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, z0: simdi(), eks: '', yv: '', hx: e.clientX, hy: e.clientY, hz: simdi(), v: 0, vy: 0 };
    P.bt = setTimeout(basiliZ, 520);
  }
  function basiliZ() { var p = P; if (!p || p.eks || p.bitti) return; if (p.H.yazi && p.H.yazi(p.x0, p.y0)) { P = null; return; } if (!p.H.tani && !coz(p.H, 'basili')) return; p.bitti = p.bas = 1; titre(12); basZ = yutZ = simdi() + 900; yuvaCalis(p.H, 'basili', p); }
  function sayac(p) { clearTimeout(p.st); if (!p.dolu) return; p.st = setTimeout(function () { if (P === p && !p.bitti) beklet(p); }, (p.eks === 'x' ? 200 : 260) * carpan()); }
  function mov(e) {
    if (LS && LS.sur && e.pointerId === LS.id) { listeSur(e); return; }
    var p = P; if (!p || e.pointerId !== p.id) return;
    var z = simdi(), x = e.clientX, y = e.clientY, dx = x - p.x0, dy = y - p.y0, d, yv, c;
    if (z - p.hz > 70) { p.v = Math.sqrt((x - p.hx) * (x - p.hx) + (y - p.hy) * (y - p.hy)) / (z - p.hz); p.vy = (y - p.hy) / (z - p.hz); p.hx = x; p.hy = y; p.hz = z; }
    p.x = x; p.y = y; if (p.bitti) return;
    if (!p.eks) {
      if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return; p.eks = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; clearTimeout(p.bt);
      if (p.eks === 'y' && p.H.kay) { c = p.H.kay(p.t, dy < 0 ? 1 : -1); if (c) { p.kay = c; p.st0 = c.scrollTop + dy; } }
    }
    if (p.kay) { p.kay.scrollTop = p.st0 - dy; return; }
    if (p.H.sur) p.H.sur(dx, dy, p.eks);
    d = p.eks === 'x' ? dx : dy;
    if (Math.abs(d) < 46) { if (p.yv) { p.yv = ''; clearTimeout(p.st); etiket(''); } return; }
    yv = p.eks === 'x' ? (d < 0 ? 'soB' : 'saB') : (d < 0 ? 'yuB' : 'asB');
    if (yv !== p.yv) { p.yv = yv; c = p.H.tani ? { ad: YAD[yv] } : coz(p.H, yv); p.dolu = !!c; etiket(c ? c.ad : ''); p.cx = x; p.cy = y; sayac(p); }
    else if (Math.abs(x - p.cx) > 8 || Math.abs(y - p.cy) > 8) { p.cx = x; p.cy = y; sayac(p); }
  }
  function beklet(p) { var H = p.H, c; etiket(''); if (H.tani) { p.bitti = 1; if (H.bit) H.bit(); titre(10); H.tani(p.yv); return; } c = coz(H, p.yv); if (!c) return; p.bitti = 1; titre(10); if (H.bit) H.bit(); if (c.tek) c.tek.yap(); else listeAc(H, c.liste, p.eks === 'y' ? 'ust' : 'yan', p, false); }
  function up(e) {
    if (LS && LS.sur && e.pointerId === LS.id) { pSil(); listeBirak(e); return; }
    var p = P; if (!p || e.pointerId !== p.id) return; pSil();
    var z = simdi(), H = p.H, dx = e.clientX - p.x0, dy = e.clientY - p.y0, r, yv = '';
    if (p.bitti) { yutZ = z + 450; if (p.bas) yutHer = z + 350; return; }
    if (p.kay) { yutZ = z + 450; if (Math.abs(p.vy) > 0.3) { try { p.kay.scrollBy({ top: -p.vy * 240, behavior: 'smooth' }); } catch (x) {} } return; }
    if (H.bit) H.bit();
    if (!p.eks) { if (z - p.z0 > 600) return; r = H.dokunOn ? H.dokunOn(p.t, p) : 0; if (r === 'yerel') return; yutZ = z + 450; if (!r) yuvaCalis(H, 'dokun', p); return; }
    yutZ = z + 450;
    if (p.eks === 'x') { if (Math.abs(dx) > 70 || (Math.abs(dx) > 24 && p.v > 0.55)) yv = dx < 0 ? 'itSo' : 'itSa'; }
    else if (Math.abs(dy) > 46 || (Math.abs(dy) > 24 && p.v > 0.55)) yv = dy < 0 ? 'itYu' : 'itAs';
    if (yv && !yuvaCalis(H, yv, p)) titre(4);
  }
  function ipt(e) { if (LS && LS.sur && e.pointerId === LS.id) { LS.sur = 0; if (!LS.kilit) listeKapat(); } var p = P; if (!p || e.pointerId !== p.id) return; pSil(); if (p.H.bit) p.H.bit(); }

  // liste (yan = dikey menü, ust = üstte yatay şerit)
  function listeAc(H, O, mod, g, kilit, yig) {
    listeKapat(); stilKoy(); var L = O.slice(), i, i0 = -1;
    if (kilit) { L = L.filter(function (o) { return o !== null; }); if (yig && yig.length) L.unshift({ ad: '‹ geri', geri: 1 }); for (i = 0; i < L.length; i++) if (L[i].on) { i0 = i; break; } if (i0 < 0) i0 = yig && yig.length && L.length > 1 ? 1 : 0; }
    else { for (i = 0; i < L.length; i++) if (L[i] && L[i].on) { i0 = i; break; } if (i0 < 0) i0 = L.indexOf(null); if (i0 < 0) { i0 = Math.floor(L.length / 2); L.splice(i0, 0, null); } }
    LS = { H: H, O: L, ham: O, mod: mod, i: i0, i0: i0, kilit: !!kilit, yig: yig || [], sur: 0, px: g ? g.x : W.innerWidth / 2, py: g ? g.y : W.innerHeight / 2 };
    if (g && !kilit) { LS.sur = 1; LS.id = g.id; LS.ax = g.x; LS.ay = g.y; LS.oyn = 1; }
    listeCiz(); if (kilit) listeSay();
  }
  function listeCiz() { D.documentElement.classList.add('abtp-acik');
    var s = LS, h = '', i, o, n = s.O.length, x, y, yuk;
    s.el = el('div', 'abtp-ls ' + s.mod); D.body.appendChild(s.el);
    for (i = 0; i < n; i++) { o = s.O[i]; h += '<div class="abtp-lo' + (o === null ? ' n' : '') + (i === s.i ? ' on' : '') + '" data-abl="' + i + '">' + (o === null ? '·' : esc(o.ad) + (o.alt ? ' ›' : '')) + '</div>'; }
    s.el.innerHTML = h;
    if (s.mod === 'yan') { yuk = Math.min(n * 46, W.innerHeight - 16); x = s.px > W.innerWidth / 2 ? s.px - 224 : s.px + 24; x = Math.max(8, Math.min(x, W.innerWidth - 208)); y = Math.max(8, Math.min(s.py - (s.i0 * 46 + 23), W.innerHeight - 8 - yuk)); s.el.style.cssText = 'left:' + x + 'px;top:' + y + 'px;height:' + yuk + 'px'; }
    ortala();
  }
  function ortala() { var s = LS, o = s.el.children[s.i]; if (!o) return; if (s.mod === 'ust') s.el.scrollLeft = o.offsetLeft - (s.el.clientWidth - o.offsetWidth) / 2; else s.el.scrollTop = o.offsetTop - (s.el.clientHeight - o.offsetHeight) / 2; }
  function vurgu(i) { var s = LS, C = s.el.children; i = Math.max(0, Math.min(s.O.length - 1, i)); if (i === s.i) return; if (C[s.i]) C[s.i].classList.remove('on'); s.i = i; if (C[i]) C[i].classList.add('on'); ortala(); titre(3); }
  function listeBas(e) { var s = LS, t = e.target, o = t && t.closest ? t.closest('[data-abl]') : null; s.sur = 1; s.id = e.pointerId; s.ax = e.clientX; s.ay = e.clientY; s.i0 = s.i; s.oyn = 0; s.ht = o && s.el.contains(o) ? +o.getAttribute('data-abl') : -1; clearTimeout(s.zt); e.preventDefault(); }
  function listeSur(e) { var s = LS, d = s.mod === 'ust' ? e.clientX - s.ax : e.clientY - s.ay; if (!s.oyn) { if (Math.abs(e.clientX - s.ax) < 9 && Math.abs(e.clientY - s.ay) < 9) return; s.oyn = 1; } vurgu(s.i0 + Math.round(d / (s.mod === 'ust' ? 48 : 46))); }
  function listeBirak(e) { var s = LS, i; s.sur = 0; yutHer = simdi() + 450; if (!s.oyn) { if (s.ht < 0) { listeKapat(); return; } i = s.ht; } else i = s.i; listeSec(i); }
  function listeSec(i) {
    var s = LS, o = s.O[i], H = s.H, L, yig, g = { x: s.px, y: s.py };
    if (!o) { listeKapat(); return; }
    if (o.geri) { yig = s.yig.slice(); L = yig.pop(); listeAc(H, L, s.mod, g, true, yig); return; }
    if (o.alt) { L = altL(H, o.alt); if (L.length) { listeAc(H, L, s.mod, g, true, s.yig.concat([s.ham])); return; } listeKapat(); return; }
    listeKapat(); if (!o.on && o.yap) { titre(6); o.yap(); }
  }
  function listeSay() { var s = LS; clearTimeout(s.zt); s.zt = setTimeout(function () { if (LS === s && !s.sur) listeKapat(); }, 8000); }
  function listeKapat() { var s = LS; if (!s) return; LS = null; D.documentElement.classList.remove('abtp-acik'); clearTimeout(s.zt); if (s.el && s.el.parentNode) s.el.parentNode.removeChild(s.el); }

  // yüzen grup: nokta (dokun = 4 sn'lik çubuk · basılı tut = kalıcı pencere · sürükle = taşı, yeri hatırlanır)
  function yuzen(H) {
    stilKoy(); if (YZ) { YZ.H = H; yuzenCiz(); return; }
    var nk = el('button', 'abtp-nk'), hap = el('div', 'abtp-hap'), g = null;
    nk.type = 'button'; nk.setAttribute('aria-label', 'Oynatıcı'); nk.hidden = hap.hidden = true; D.body.appendChild(hap); D.body.appendChild(nk);
    YZ = { H: H, nk: nk, hap: hap, mod: '', sonH: '' };
    nk.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); try { nk.setPointerCapture(e.pointerId); } catch (x) {} var r = nk.getBoundingClientRect(); g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, ox: e.clientX - (r.left + r.width / 2), oy: e.clientY - (r.top + r.height / 2), tas: 0, uz: 0 }; var q = g; g.t = setTimeout(function () { if (g === q && !q.tas) { q.uz = 1; titre(12); yzMod(YZ.mod === 'kal' ? '' : 'kal'); } }, 450); });
    nk.addEventListener('pointermove', function (e) { if (!g || e.pointerId !== g.id) return; if (!g.tas) { if (g.uz || (Math.abs(e.clientX - g.x0) < 8 && Math.abs(e.clientY - g.y0) < 8)) return; g.tas = 1; clearTimeout(g.t); } kp(YZ.H.kip).yp = [(e.clientX - g.ox) / W.innerWidth, (e.clientY - g.oy) / W.innerHeight]; yzYer(); });
    function son(e) { if (!g || e.pointerId !== g.id) return; var q = g; g = null; clearTimeout(q.t); if (q.tas) { yaz(); return; } if (!q.uz && e.type === 'pointerup') yzMod(YZ.mod ? '' : 'hap'); }
    nk.addEventListener('pointerup', son); nk.addEventListener('pointercancel', son);
    nk.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (e.detail === 0) yzMod(YZ.mod ? '' : 'hap'); });
    hap.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-yz]'), a; if (!b) return; a = YZ.H.ey[b.getAttribute('data-yz')]; if (!a) return; titre(5); try { a.yap(); } catch (x) {} setTimeout(yuzenCiz, 60); setTimeout(yuzenCiz, 450); yzSay(); });
    function ilr(e) { var u = e.target.closest && e.target.closest('.abtp-ilr'), d, r, o; if (!u) return; if (e.type === 'pointermove' && e.pointerType === 'mouse' && !e.buttons) return; d = medya(); if (!d || !d.sure) return; r = u.querySelector('u').getBoundingClientRect(); o = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); e.preventDefault(); try { W.AbMedya.git(o * d.sure); } catch (x) {} zamanCiz(o * d.sure, d.sure); }
    hap.addEventListener('pointerdown', ilr); hap.addEventListener('pointermove', ilr);
    ['abmedya:durum', 'abmedya:hazir'].forEach(function (ad) { W.addEventListener(ad, yuzenCiz); D.addEventListener(ad, yuzenCiz); });
    W.addEventListener('abmedya:zaman', zmn); D.addEventListener('abmedya:zaman', zmn); W.addEventListener('resize', yzYer);
    yuzenCiz();
  }
  function zmn(e) { var d = e && e.detail; if (!d || d.sure == null) d = medya(); if (d) zamanCiz(d.t, d.sure); }
  function zamanCiz(t, sure) { if (!YZ || YZ.mod !== 'kal') return; var u = YZ.hap.querySelector('.abtp-ilr'); if (!u) return; u.querySelector('.a').textContent = sn(t); u.querySelector('.b').textContent = sn(sure); u.querySelector('i').style.width = (sure ? Math.max(0, Math.min(100, t / sure * 100)) : 0) + '%'; }
  function yzMod(m) { YZ.mod = m; YZ.sonH = ''; yuzenCiz(); yzSay(); }
  function yzSay() { clearTimeout(YZ.t); if (YZ.mod === 'hap') YZ.t = setTimeout(function () { if (YZ.mod === 'hap') yzMod(''); }, 4000); }
  function yzDugme() { var H = YZ.H, L = kp(H.kip).yz || H.yz || []; return L.filter(function (a) { var e = H.ey[a]; return e && e.sim != null && varMi(e); }); }
  function yuzenCiz() {
    if (!YZ) return; var H = YZ.H, L = yzDugme(), d = medya(), h = '', gz = !L.length || !!(H.yzGizli && H.yzGizli());
    YZ.nk.hidden = gz; if (gz) { YZ.hap.hidden = true; return; }
    YZ.nk.textContent = H.yzSim || '♪'; YZ.nk.classList.toggle('cal', !!(d && d.caliyor)); YZ.nk.classList.toggle('ac', !!YZ.mod); YZ.hap.hidden = !YZ.mod;
    if (YZ.mod) {
      L.forEach(function (a) { var e = H.ey[a]; h += '<button type="button" data-yz="' + a + '" aria-label="' + esc(adi(e)) + '">' + esc(simi(e)) + '</button>'; });
      if (YZ.mod === 'kal' && d) h += '<div class="abtp-ilr"><small class="a"></small><u><i></i></u><small class="b"></small></div>';
      if (h !== YZ.sonH) { YZ.hap.innerHTML = h; YZ.sonH = h; } YZ.hap.classList.toggle('kal', YZ.mod === 'kal'); if (d) zamanCiz(d.t, d.sure);
    }
    yzYer();
  }
  function yzYer() {
    if (!YZ || YZ.nk.hidden) return; var H = YZ.H, yp = kp(H.kip).yp || H.yp || [0.5, 0.93], w = W.innerWidth, hh = W.innerHeight, x = Math.max(22, Math.min(w - 22, yp[0] * w)), y = Math.max(22, Math.min(hh - 22, yp[1] * hh)), r, by;
    YZ.nk.style.left = x + 'px'; YZ.nk.style.top = y + 'px'; if (YZ.hap.hidden) return;
    YZ.hap.style.left = '0px'; YZ.hap.style.top = '0px'; r = YZ.hap.getBoundingClientRect(); by = y - 26 - r.height; if (by < 8) by = y + 26;
    YZ.hap.style.left = Math.max(8, Math.min(w - 8 - r.width, x - r.width / 2)) + 'px'; YZ.hap.style.top = by + 'px';
  }

  // «Düzenle»: boş kartta hareketi taklit et → o hareketin işini seç
  function duzenle(H) {
    stilKoy(); listeKapat(); var o = el('div', 'abtp-dz'), k = kp(H.kip), YV = '', SEC = [], g1, g2, dk;
    o.innerHTML = '<div class="abtp-dz-u"><b>Düzenle</b><button type="button" data-dz="kapat" aria-label="Kapat">✕</button></div>' +
      '<div class="abtp-dz-g"><div class="abtp-dz-k" data-abtp-k>Ayarlamak istediğin hareketi<br>burada yap<small>dokun · basılı tut · it · it + beklet</small></div>' +
      '<button type="button" data-dz="yz">Yüzen düğmeler ›</button><button type="button" data-dz="sure"></button><button type="button" data-dz="sifir">Varsayılana dön</button></div>' +
      '<div class="abtp-dz-s" hidden><b class="abtp-dz-b"></b><small>Sırayla dokun. Tek seçim doğrudan çalışır, birkaç seçim menü olur.</small><div class="abtp-dz-l"></div>' +
      '<div class="abtp-dz-d"><button type="button" data-dz="tamam">Tamam</button><button type="button" data-dz="vars">Varsayılan</button><button type="button" data-dz="geri">‹ Geri</button></div></div>';
    D.body.appendChild(o); g1 = o.querySelector('.abtp-dz-g'); g2 = o.querySelector('.abtp-dz-s'); dk = o.querySelector('.abtp-dz-k');
    function sureYaz() { o.querySelector('[data-dz="sure"]').textContent = 'Bekleme: ' + ['kısa', 'orta', 'uzun'][A.sure == null ? 1 : A.sure]; }
    function isle() { [].forEach.call(o.querySelectorAll('.abtp-dz-r'), function (b) { var j = SEC.indexOf(b.getAttribute('data-ey')); b.classList.toggle('on', j >= 0); b.firstChild.textContent = j >= 0 ? j + 1 : ''; }); }
    function sec(yv) {
      var v, h = '', ad; YV = yv; v = yv === 'yz' ? (k.yz || H.yz || []) : (k.h[yv] != null ? k.h[yv] : (H.vars || {})[yv]);
      SEC = !v || v === '-' ? [] : typeof v === 'string' ? [v] : v.filter(function (a) { return a && H.ey[a]; });
      o.querySelector('.abtp-dz-b').textContent = yv === 'yz' ? 'Yüzen düğmeler' : YAD[yv];
      for (ad in H.ey) { if (H.ey[ad].gizli || (yv === 'yz' && H.ey[ad].sim == null)) continue; h += '<button type="button" class="abtp-dz-r" data-ey="' + ad + '"><i></i>' + esc(adi(H.ey[ad])) + (H.ey[ad].alt ? ' ›' : '') + '</button>'; }
      o.querySelector('.abtp-dz-l').innerHTML = h; isle(); g1.hidden = true; g2.hidden = false;
    }
    function don() { g2.hidden = true; g1.hidden = false; }
    o.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-dz], [data-ey]'), a, j; if (!b) return;
      if ((a = b.getAttribute('data-ey'))) { j = SEC.indexOf(a); if (j >= 0) SEC.splice(j, 1); else SEC.push(a); isle(); return; }
      a = b.getAttribute('data-dz');
      if (a === 'kapat') { o.parentNode.removeChild(o); KOK = KOK.filter(function (h) { return h.el !== dk; }); yuzenCiz(); if (H.duzBit) H.duzBit(); }
      else if (a === 'yz') sec('yz');
      else if (a === 'sure') { A.sure = ((A.sure == null ? 1 : A.sure) + 1) % 3; yaz(); sureYaz(); }
      else if (a === 'sifir') { A[H.kip] = {}; k = kp(H.kip); yaz(); rozet('Varsayılana döndü'); }
      else if (a === 'geri') don();
      else if (a === 'vars') { if (YV === 'yz') delete k.yz; else delete k.h[YV]; yaz(); rozet('Varsayılan ✓'); don(); }
      else if (a === 'tamam') { if (YV === 'yz') k.yz = SEC.slice(); else k.h[YV] = !SEC.length ? '-' : SEC.length === 1 ? SEC[0] : SEC.slice(); yaz(); rozet('Ayarlandı ✓'); don(); }
    });
    sureYaz(); par(dk, { kip: H.kip, hepsi: true, ey: H.ey, vars: H.vars, tani: sec });
  }

  // animasyonlu anlatım (izle) sayfası
  function izleKur() {
    var API = W.CIK_API, GOM, HZ = [0.8, 1, 1.25, 1.5, 1.75, 2], sonSes = '', PS = { an: '', i: 0, B: [], acik: null }, mo = null, ey, HI, pn0;
    if (W.__abtpIzle) return true; if (!API || !D.body || !dar()) return false;
    W.__abtpIzle = 1; stilKoy(); HT.classList.add('abtp-i');
    GOM = HT.classList.contains('ci-gom') || HT.classList.contains('ci-gomulu') || /[?&]gom=1/.test(location.search);
    function $(s) { return D.querySelector(s); }
    function tik(s) { return function () { var b = $(s); if (b) b.click(); }; }
    function varEl(s) { return function () { return !!$(s); }; }
    function tus(k) { return function () { D.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); }; }
    function yer() { try { return API.konu() + '/' + API.adim(); } catch (e) { return ''; } }
    function dinle() { var d = medya(), y = yer(); if (d && d.caliyor) { W.AbMedya.duraklat(); rozet('❚❚'); } else if (d && sonSes === y) { W.AbMedya.oynat(); rozet('▶'); } else { sonSes = y; try { API.dinle(); rozet('▶ dinle'); } catch (e) { rozet('Bu adımın sesi yok'); } } }
    function atla(s) { return function () { if (!medya()) return; W.AbMedya.atla(s); rozet((s > 0 ? '+' : '−') + Math.abs(s) + ' sn'); }; }
    function hizYaz(v) { return String(Math.round((v || 1) * 100) / 100).replace('.', ',') + '×'; }
    function hiz() { var d = medya(), i = 0, e = 9, v; if (!d) return; HZ.forEach(function (h, j) { var f = Math.abs(h - (d.hiz || 1)); if (f < e) { e = f; i = j; } }); v = HZ[(i + 1) % HZ.length]; W.AbMedya.hiz(v); rozet(hizYaz(v)); }
    function don() { try { if (GOM && W.parent && W.parent.__ktIzleKapa) { W.parent.__ktIzleKapa(); return; } } catch (e) {} var a = $('a.ci-geri'); if (a) a.click(); }
    function konular() { var L = []; try { (API.konular() || []).forEach(function (k) { var id = k && k.id != null ? k.id : k, b = API.bilgi(id) || {}; L.push({ ad: b.kisa || b.ad || String(id), on: API.konu() === id, yap: function () { API.git(id, 1); } }); }); } catch (e) {} return L; }
    function adimlar() { var L = [], id, n, i; try { id = API.konu(); n = (API.bilgi(id) || {}).toplam || 0; for (i = 1; i <= n; i++) (function (i) { L.push({ ad: 'Adım ' + i, on: API.adim() === i, yap: function () { API.git(id, i); } }); })(i); } catch (e) {} return L; }
    function yatayKutu(t) { var n = t, s; while (n && n.nodeType === 1 && n !== D.body) { if (n.scrollWidth > n.clientWidth + 6) { s = getComputedStyle(n).overflowX; if (s === 'auto' || s === 'scroll') return true; } n = n.parentNode; } return false; }
    function yasak(t) { if (/abi-(kalemde|ciziyor|oto)/.test(HT.className)) return true; if (t.closest('canvas,[data-sur="yok"],.ci-daha,#ci-tikpop,dialog,[role="dialog"]')) return true; var s = $('#ci-sahne'); if (s && s.contains(t) && s.querySelector('input,canvas,select,.ci-canli-ust')) return true; return yatayKutu(t); }
    function dokunOn(t) { var n = t, i, sl = W.getSelection && W.getSelection(); if (sl && !sl.isCollapsed) return 'yerel'; for (i = 0; n && n.nodeType === 1 && i < 6; i++, n = n.parentNode) { if (n.tagName === 'SUMMARY' || n.tagName === 'LABEL') return 'yerel'; try { if (getComputedStyle(n).cursor === 'pointer') return 'yerel'; } catch (e) {} } return 0; }
    // tek parça sunumu
    function sinif(x) { return ' ' + (x.getAttribute('class') || '') + ' '; }
    function birimler() {
      var pn = $('#ci-panel'), B = [], ev = [], gor, kap, C, i, n, bas = null, lis, j, ilk = [], lead = 0;
      [].forEach.call(D.querySelectorAll('.abtp-gz'), function (x) { x.classList.remove('abtp-gz'); }); B.ev = ev; if (!pn) return B;
      gor = pn.getAttribute('data-od-gor') || 'adim';
      if (gor === 'formul' || gor === 'veri') {
        kap = pn.querySelector('.od-gor'); if (!kap) return B; C = [].slice.call(kap.children);
        for (i = 0; i < C.length; i++) {
          n = C[i]; ev.push(n);
          if (/^H[1-6]$/.test(n.tagName)) { bas = n; continue; }
          if (n.tagName === 'OL' || n.tagName === 'UL') { lis = [].slice.call(n.children); for (j = 0; j < lis.length; j++) { ev.push(lis[j]); B.push({ g: bas ? [bas, n, lis[j]] : [n, lis[j]] }); } bas = null; continue; }
          if (n.tagName === 'DETAILS') { lis = [].filter.call(n.querySelectorAll('li'), function (li) { return li.parentNode.parentNode === n; }); if (lis.length > 1) { for (j = 0; j < lis.length; j++) { ev.push(lis[j]); B.push({ g: [n, lis[j]], ac: n }); } bas = null; continue; } }
          B.push({ g: bas ? [bas, n] : [n], ac: n.tagName === 'DETAILS' ? n : null }); bas = null;
        }
        return B;
      }
      C = [].filter.call(pn.children, function (x) { return !/ (ci-ph|od-bar|ci-kom|abtp-say) /.test(sinif(x)) && x.tagName !== 'SCRIPT' && x.tagName !== 'STYLE' && x.getClientRects().length > 0; });
      for (i = 0; i < C.length; i++) { n = C[i]; if (n.tagName === 'DETAILS' || (lead && !/ ci-lead /.test(sinif(n)))) break; if (/ ci-lead /.test(sinif(n))) lead = 1; ilk.push(n); }
      if (ilk.length) B.push({ g: ilk }); for (; i < C.length; i++) B.push({ g: [C[i]], ac: C[i].tagName === 'DETAILS' ? C[i] : null });
      C.forEach(function (x) { ev.push(x); }); return B;
    }
    function goster() {
      var B = PS.B, b = B[PS.i], pn = $('#ci-panel'), s, h = '', i; if (!pn) return;
      (B.ev || []).forEach(function (x) { x.classList.toggle('abtp-gz', !!b && b.g.indexOf(x) < 0); });
      if (PS.acik && PS.acik !== (b && b.ac)) { PS.acik.open = false; PS.acik = null; }
      if (b && b.ac && !b.ac.open) { b.ac.open = true; PS.acik = b.ac; }
      s = pn.querySelector('.abtp-say'); if (s) s.parentNode.removeChild(s);
      if (B.length > 1) { s = D.createElement('div'); s.className = 'abtp-say od-ek'; if (B.length <= 12) for (i = 0; i < B.length; i++) h += '<i' + (i === PS.i ? ' class="on"' : '') + '></i>'; else h = (PS.i + 1) + ' / ' + B.length; s.innerHTML = h; pn.appendChild(s); }
      pn.scrollTop = 0; if (mo) mo.takeRecords();
    }
    function parcala() { var pn = $('#ci-panel'), an = yer() + '/' + ((pn && pn.getAttribute('data-od-gor')) || 'adim'); PS.acik = null; PS.B = birimler(); if (an !== PS.an) { PS.an = an; PS.i = 0; } if (PS.i >= PS.B.length) PS.i = Math.max(0, PS.B.length - 1); goster(); }
    function pGit(y) { var j = PS.i + y; if (j >= 0 && j < PS.B.length) { PS.i = j; goster(); titre(3); return; } if (y > 0) { if (API.ileri() === false) rozet('Konunun sonu'); } else if (API.geri() === false) rozet('Konunun başı'); }
    function segler() { return [].slice.call(D.querySelectorAll('#ci-panel .od-seg')); }
    function bolum() { var S = segler(), i, j = 0; if (S.length < 2) { rozet('Tek bölüm'); return; } for (i = 0; i < S.length; i++) if (S[i].classList.contains('on')) j = i; j = (j + 1) % S.length; S[j].click(); rozet(S[j].textContent.trim()); }
    function bolumler() {
      var S = segler(); if (S.length > 1) return S.map(function (b) { return { ad: b.textContent.trim(), on: b.classList.contains('on'), yap: function () { b.click(); } }; });
      return PS.B.map(function (b, i) { var n = b.g[b.g.length - 1], q = i && n.querySelector ? (n.querySelector('summary, h1, h2, h3, h4') || n) : null, t = q ? q.textContent.trim().replace(/\s+/g, ' ') : 'Anlatım'; if (t.length > 18) t = t.slice(0, 17) + '…'; return { ad: t || ('Parça ' + (i + 1)), on: i === PS.i, yap: function () { PS.i = i; goster(); } }; });
    }
    ey = {
      isaret: { ad: 'Adımı işaretle', yap: tus('d') }, tekrar: { ad: 'Adımı baştan çiz', yap: tik('#ci-tek') }, oyn: { ad: 'Çizimi durdur / sürdür', yap: tik('#ci-oyn') },
      sonrakiP: { ad: 'Sıradaki parça', yap: function () { pGit(1); } }, oncekiP: { ad: 'Önceki parça', yap: function () { pGit(-1); } },
      sonrakiA: { ad: 'Sıradaki adım', yap: function () { if (API.ileri() === false) rozet('Konunun sonu'); } }, oncekiA: { ad: 'Önceki adım', yap: function () { if (API.geri() === false) rozet('Konunun başı'); } },
      bolum: { ad: 'Sıradaki bölüm', yap: bolum }, bolumler: { ad: 'Bölüm seç', alt: bolumler },
      dinle: { ad: function () { var d = medya(); return d && d.caliyor ? 'Duraklat' : 'Dinle'; }, sim: function () { var d = medya(); return d && d.caliyor ? '❚❚' : '▶'; }, yap: dinle },
      geri10: { ad: '10 sn geri', sim: '−10', var: function () { return !!medya(); }, yap: atla(-10) }, ileri10: { ad: '10 sn ileri', sim: '+10', var: function () { return !!medya(); }, yap: atla(10) },
      hiz: { ad: 'Hız', sim: function () { var d = medya(); return hizYaz(d ? d.hiz : 1); }, var: function () { return !!medya(); }, yap: hiz },
      adimlar: { ad: 'Adımlar', alt: adimlar }, konular: { ad: 'Konular', alt: konular },
      konu: { ad: 'Konu listesi', var: varEl('#ci-tsec-b'), yap: tik('#ci-tsec-b') }, bas: { ad: 'Başa dön', var: varEl('#ci-bas'), yap: tik('#ci-bas') }, ozet: { ad: 'Özet', var: varEl('#ci-ozet'), yap: tik('#ci-ozet') },
      kutu: { ad: 'Kutuları aç / kapat', var: varEl('#ci-hepac'), yap: tik('#ci-hepac') }, acil: { ad: 'Acil kip', var: varEl('#ci-acil'), yap: tik('#ci-acil') }, notlar: { ad: 'Notlarım', var: varEl('#ci-notlar'), yap: tik('#ci-notlar') }, duzen: { ad: 'Blok düzeni', var: varEl('#ci-duzb'), yap: tik('#ci-duzb') },
      don: { ad: GOM ? 'Karta dön' : 'Geri', yap: don }, duzenle: { ad: 'Düzenle', yap: function () { duzenle(HI); } },
      git: { ad: 'Git', alt: ['sonrakiA', 'oncekiA', 'adimlar', 'konular', null, 'bas', 'ozet', 'don'] }, yap: { ad: 'Yap', alt: ['oyn', 'tekrar', null, 'acil', 'notlar', 'duzenle'] }
    };
    HI = { kip: 'i', ey: ey, yp: [0.9, 0.5], yz: ['geri10', 'dinle', 'ileri10', 'hiz'], vars: { dokun: 'isaret', basili: 'tekrar', itSo: 'sonrakiP', itSa: 'oncekiP', itYu: 'bolum', itAs: 'dinle', yuB: GOM ? 'don' : 'konu', asB: 'bolumler', saB: 'git', soB: 'yap' }, yazi: yaziUstu, yasak: yasak, dokunOn: dokunOn, kay: kayan };
    par($('#ci-kok') || D.body, HI); yuzen(HI);
    D.addEventListener('ab:icerik', parcala); W.addEventListener('ci:adim', parcala); W.addEventListener('ci:odak', parcala);
    try { pn0 = $('#ci-panel'); if (pn0) { mo = new MutationObserver(parcala); mo.observe(pn0, { childList: true }); } } catch (e) {}
    parcala(); return true;
  }

  W.AbTp = { surum: 3, par: par, yuzen: yuzen, yuzenCiz: yuzenCiz, duzenle: duzenle, rozet: rozet, titre: titre, dar: dar, yaziUstu: yaziUstu, kayan: kayan, kapat: listeKapat, izle: izleKur };
  (function bekle(n) { if (W.__abtpIzle || n > 800) return; if (W.CIK_API && D.body) { if (dar()) izleKur(); return; } if (n > 5 && D.querySelector('#kt-sahne')) return; setTimeout(function () { bekle(n + 1); }, 700); })(0);
})();
