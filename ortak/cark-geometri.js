/**
 * cark-geometri.js — ÇARK çekirdeği: geometri + jest durum makinesi (DOM'suz, çerçevesiz).
 *
 * NapList (ADHD Say & Track) radyal menüsünün saf JS taşıması. Satır atıfları:
 *   SFM = C:/Users/akinc/adhd_app/src/demo/SwipeFocusMenu.tsx
 *   BF  = C:/Users/akinc/adhd_app/src/demo/BubbleField.tsx
 *   BW  = C:/Users/akinc/adhd_app/src/demo/BreadcrumbWheel.tsx
 *   BS  = C:/Users/akinc/adhd_app/src/demo/BubbleScreen.tsx
 * Ayrıntı ve gerekçeler: forLM/_CARK/NAPLIST-PORT.md
 *
 * Kurallar:
 *  - Zaman isteyen her yöntem saati DIŞARIDAN alır (`now`, ms) → node ile sınanabilir.
 *  - Koordinatlar mutlak ekran noktasıdır (DOM: clientX/clientY). NapList grant'a göre
 *    göreli dx/dy kullanıyordu; basış noktası = iz merkezi olduğundan eşdeğerdir.
 *  - Tek İzleyici tüm girişlere hizmet eder (parmak, fare, kalem, klavye). NapList'te iki
 *    kopya yol vardı (dış jest + kendi PanResponder) ve ayrışmaları v2.49 hatasını doğurdu.
 *
 * Tarayıcı: window.AbCarkGeo · Node: require('./cark-geometri.js')
 */
(function (kok, fabrika) {
  'use strict';
  var api = fabrika();
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  else kok.AbCarkGeo = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ── SABİTLER (değer · NapList yeri · sürüm notu NAPLIST-PORT.md §b) ─────────────
  const SABIT = Object.freeze({
    // Yerleşim — SFM :116-121, :401-405
    COMPASS_RADIUS: 132,
    OPTION_SIZE: 94,
    EDGE_MARGIN: 14,
    ORB_SIZE: 88,
    MIN_RADIUS: 70,
    MAX_DRAG: 132,
    // Seçim — SFM :122, :125, :132, :135-136, :263
    SELECT_THRESHOLD: 40, // yalnız ileri (advance) eşiğinin tabanı
    EXTERNAL_THRESHOLD: 14, // asıl yön seçim eşiği (v2.49: her yolda bu)
    TRAIL_RADIUS: 54,
    ADJACENT_SWITCH_FACTOR: 1.25,
    ADJACENT_SWITCH_EXTRA: 14,
    CENTER_RELEASE_FACTOR: 0.5,
    // Merkez mıknatısı — SFM :153-154 (v2.52)
    CENTER_SNAP_R: 24,
    CENTER_SNAP_EXIT: 46,
    // Dokun-seç — SFM :157-159 (v2.52)
    TAP_MOVE_MAX: 12,
    TAP_TIME_MAX: 450,
    TAP_HIT_SLACK: 14,
    // [EK c10] görünen parçanın üstünde olmak = o parça (çapraz / kaymış merkezde yön ölçümü yanılmasın)
    HIT_ARM_PX: 16, // seviye başından bu kadar oynamadan «üstünde» sayılmaz
    HIT_EXIT_EXTRA: 18, // üstünden çıkış payı (sınırda titremesin)
    MIN_DOT: 0.6, // hiçbir parçaya ~53 dereceden yakın olmayan yön: seçim yok
    HIT_DWELL_MS: 140, // parçanın üstünde bu kadar kalınınca seçilir (hızlı geçiş sayılmaz)
    ANGLE_STICK: 0.1, // seçili parçadan komşuya geçmek için gereken nokta çarpımı farkı
    // Bekle → geri — SFM :491-501, :520-536, :1148 (v2.50 / v2.54)
    HOLD_BACK_MS: 2000,
    HOLD_BACK_SLOW_MS: 1200,
    HOLD_STILL_PX: 8,
    HOLD_UNLOCK_PX: 14,
    SLOW_SPEED: 0.25, // px/ms — yalnız «yavaş içe kayış» tespiti için
    TEMPO_SMOOTH: 0.7,
    // Bas-tut-seç — SFM :140 (v2.55)
    DWELL_SELECT_MS: 550,
    // İleri (advance) — SFM :143-150, :946 (FIX 3, v2.47, v2.59)
    ADVANCE_EXTRA_PX: 40,
    END_DRAG_DWELL_MS: 2500,
    END_DRAG_REACH_LIMIT: 1.35,
    CHAIN_STEP: 0.2,
    CHAIN_MIN: 0.45,
    // Değer kipi — SFM :128 (v2.54: 34 → 26)
    PX_PER_VALUE_STEP: 26,
    // reachFactor kıstırması — SFM :228
    REACH_MIN: 0.5,
    REACH_MAX: 1.5,
    // Baloncuk açma — BF :139, :141, :143, :448, :488
    GESTURE_TRIGGER_TH: 25,
    STATIONARY_CANCEL_TH: 12,
    RELEASE_TH: 46,
    CAPTURE_TH: 10,
    STATIONARY_HOLD_MS: 2000,
    // Görsel — SFM :834-873, :817-826, :1425-1426, :1727-1729
    SCALE_ACTIVE: 1.5,
    SCALE_ACTIVE_PLAYFUL: 1.8,
    SCALE_OTHER: 0.5,
    HIGHLIGHT_MS: 110,
    RESET_MS: 90,
    ENTRANCE_MS: 80,
    PULSE_MS: 900,
    SCRIM_ALPHA: 0.16,
    SCRIM_SOLID_ALPHA: 0.62,
    // [EK] klavye: yön tuşu ile yuva arasında en az bu kosinüs (≤ ~45°)
    KLAVYE_MIN_DOT: 0.7,
  });

  // ── YÖNLER — SFM :29-30, :51-71, :76-86 ────────────────────────────────────────
  const DIRS = Object.freeze([
    'up', 'down', 'left', 'right', 'upLeft', 'upRight', 'downLeft', 'downRight',
  ]);
  const DIR_VECTORS = Object.freeze({
    up: Object.freeze({ dx: 0, dy: -1 }),
    down: Object.freeze({ dx: 0, dy: 1 }),
    left: Object.freeze({ dx: -1, dy: 0 }),
    right: Object.freeze({ dx: 1, dy: 0 }),
    upLeft: Object.freeze({ dx: -0.71, dy: -0.71 }),
    upRight: Object.freeze({ dx: 0.71, dy: -0.71 }),
    downLeft: Object.freeze({ dx: -0.71, dy: 0.71 }),
    downRight: Object.freeze({ dx: 0.71, dy: 0.71 }),
  });
  const DIR_ARROWS = Object.freeze({
    up: '↑', down: '↓', left: '←', right: '→',
    upLeft: '↖', upRight: '↗', downLeft: '↙', downRight: '↘',
  });
  const CARDINALS = Object.freeze(['up', 'down', 'left', 'right']);
  const DIAGONAL_FALLBACK = Object.freeze({
    up: ['up'],
    down: ['down'],
    left: ['left'],
    right: ['right'],
    upLeft: ['left', 'up', 'down', 'right'],
    upRight: ['right', 'up', 'down', 'left'],
    downLeft: ['left', 'down', 'up', 'right'],
    downRight: ['right', 'down', 'up', 'left'],
  });

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  /** SFM :93-114 — 4 yuvalı kipte çaprazları boş asal yuvalara taşı.
   *  Öncelik: danger (sil) > advance (alt küme) > diğer; 4 yuva dolunca kalan düşer. */
  function remapToCardinal(options) {
    const rank = (o) => (o.danger ? 0 : o.advance ? 1 : 2);
    const ordered = options
      .map((o, i) => ({ o, i }))
      .sort((a, b) => rank(a.o) - rank(b.o) || a.i - b.i)
      .map((x) => x.o);
    const used = new Set();
    const result = [];
    for (const o of ordered) {
      if (used.size >= CARDINALS.length) break;
      const prefs = CARDINALS.includes(o.dir) ? [o.dir] : DIAGONAL_FALLBACK[o.dir] || [];
      const slot = prefs.concat(CARDINALS).find((d) => !used.has(d));
      if (!slot) continue;
      used.add(slot);
      result.push(slot === o.dir ? o : Object.assign({}, o, { dir: slot }));
    }
    return result;
  }

  /** SFM :401-405 — yarıçap güvenli alana sığsın (yatay telefonda üst üste binme hatası). */
  function uygunYaricap(ekran, bosluk) {
    const b = bosluk || {};
    const w = ekran.w - (b.sol || 0) - (b.sag || 0);
    const h = ekran.h - (b.ust || 0) - (b.alt || 0);
    const maxR = Math.min(w, h) / 2 - SABIT.OPTION_SIZE / 2 - SABIT.EDGE_MARGIN;
    return Math.max(SABIT.MIN_RADIUS, Math.min(SABIT.COMPASS_RADIUS, maxR));
  }

  /** SFM :190-205 — yuva konumu. NapList merkezi ekran ortasıydı; burada AÇILIŞ NOKTASI.
   *  Her parça ayrı ayrı ekran içine kıstırılır. Dönüş: sol-üst köşe + parça merkezi. */
  function optionPosition(dir, merkez, ekran, yaricap, boyut) {
    const S = boyut || SABIT.OPTION_SIZE;
    const r = yaricap == null ? SABIT.COMPASS_RADIUS : yaricap;
    const v = DIR_VECTORS[dir];
    const half = S / 2;
    const left = clamp(merkez.x + v.dx * r - half, SABIT.EDGE_MARGIN, ekran.w - SABIT.EDGE_MARGIN - S);
    const top = clamp(merkez.y + v.dy * r - half, SABIT.EDGE_MARGIN, ekran.h - SABIT.EDGE_MARGIN - S);
    return { left, top, x: left + half, y: top + half };
  }

  /** [EK] Görsel merkezi, bütün halka ekrana sığacak kadar içeri çek (parçalar üst üste
   *  binmesin — köşedeki tek-el baloncuğu için). Yön ölçümü bundan ETKİLENMEZ: NapList'te de
   *  görsel merkez (ekran ortası) ile yön merkezi (parmak) ayrıydı. */
  function merkezKistir(merkez, ekran, yaricap, boyut) {
    const S = boyut || SABIT.OPTION_SIZE;
    const r = yaricap == null ? SABIT.COMPASS_RADIUS : yaricap;
    const pay = r + S / 2 + SABIT.EDGE_MARGIN;
    const k = (v, lo, hi, orta) => (lo > hi ? orta : clamp(v, lo, hi));
    return {
      x: k(merkez.x, pay, ekran.w - pay, ekran.w / 2),
      y: k(merkez.y, pay, ekran.h - pay, ekran.h / 2),
    };
  }

  /** SFM :207-209 — orb'un seçili yuvaya kayma hedefi. */
  function slotOffset(dir, yol) {
    const r = yol == null ? SABIT.COMPASS_RADIUS : yol;
    return { x: DIR_VECTORS[dir].dx * r, y: DIR_VECTORS[dir].dy * r };
  }

  /** SFM :211-229 — KONUMA DUYARLI HASSASİYET. ox/oy 0..1 (basış noktası / ekran).
   *  Zor ulaşılan yön (kenara doğru az yer kalan) < 1 → daha az mesafe ister. */
  function reachFactor(dir, ox, oy) {
    const v = DIR_VECTORS[dir];
    const upF = 0.65 + oy * 0.65;
    const downF = 1.3 - oy * 0.65;
    const rightF = 1.3 - ox * 0.65;
    const leftF = 0.65 + ox * 0.65;
    const fv = v.dy < -0.01 ? upF : v.dy > 0.01 ? downF : 1;
    const fh = v.dx > 0.01 ? rightF : v.dx < -0.01 ? leftF : 1;
    const aw = Math.abs(v.dx);
    const bw = Math.abs(v.dy);
    const factor = aw + bw > 0 ? (aw * fh + bw * fv) / (aw + bw) : 1;
    return clamp(factor, SABIT.REACH_MIN, SABIT.REACH_MAX);
  }

  /** SFM :231-256 — en yüksek nokta çarpımlı yuva; mesafe < eşik × reach ise null. */
  function matchDir(dx, dy, options, threshold, factorFn) {
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist <= 0) return null;
    const ux = dx / dist;
    const uy = dy / dist;
    let best = null;
    let bestDot = -Infinity;
    for (const opt of options) {
      const v = DIR_VECTORS[opt.dir];
      const dot = ux * v.dx + uy * v.dy;
      if (dot > bestDot) {
        bestDot = dot;
        best = opt;
      }
    }
    if (!best || bestDot < SABIT.MIN_DOT) return null; // [EK c10] boş yöne gidiş kimseyi seçmez
    const eff = threshold * (factorFn ? factorFn(best.dir) : 1);
    if (dist < eff) return null;
    return best;
  }

  /** SFM :258-296 — HİSTEREZİS + KOMŞU GEÇİŞ. Komşuya (nokta ≥ 0.5) geçiş
   *  eşik×reach×1.25+14 ister; eşiğin altında seçim, eşik×0.5'e inene dek korunur. */
  function nextSnapKey(dx, dy, options, threshold, factorFn, currentKey) {
    const matched = matchDir(dx, dy, options, threshold, factorFn);
    if (matched) {
      if (currentKey && matched.key !== currentKey) {
        const cur = options.find((o) => o.key === currentKey);
        if (cur) {
          const a = DIR_VECTORS[cur.dir];
          const b = DIR_VECTORS[matched.dir];
          const dot = a.dx * b.dx + a.dy * b.dy;
          // [EK c10] açı yapışkanlığı: sınırda (iki parçaya eşit uzak yön) seçim yer değiştirmez
          const uz = Math.hypot(dx, dy) || 1;
          const fark = ((dx * b.dx + dy * b.dy) - (dx * a.dx + dy * a.dy)) / uz;
          if (fark < SABIT.ANGLE_STICK) return currentKey;
          if (dot >= 0.5) {
            const eff =
              threshold * (factorFn ? factorFn(matched.dir) : 1) * SABIT.ADJACENT_SWITCH_FACTOR +
              SABIT.ADJACENT_SWITCH_EXTRA;
            if (Math.hypot(dx, dy) < eff) return currentKey;
          }
        }
      }
      return matched.key;
    }
    if (currentKey && Math.hypot(dx, dy) >= threshold * SABIT.CENTER_RELEASE_FACTOR) return currentKey;
    return null;
  }

  /** SFM :644-667 — KAYAN MERKEZ. `trail` nesnesini YERİNDE günceller (parmağın en çok
   *  yarıçap gerisinde). dx/dy kırpılmış (≤ yarıçap); rawMag kırpılmamış (yalnız tek
   *  karelik sıçramada yarıçapı aşar → ileri eşiği bununla ÖLÇÜLMEZ, v2.45/v2.49). */
  function dirFromTrail(trail, x, y, yaricap) {
    const R = yaricap == null ? SABIT.TRAIL_RADIUS : yaricap;
    const rawMag = Math.hypot(x - trail.x, y - trail.y);
    let ddx = x - trail.x;
    let ddy = y - trail.y;
    const dist = Math.hypot(ddx, ddy);
    if (dist > R) {
      const k = (dist - R) / dist;
      trail.x += ddx * k;
      trail.y += ddy * k;
      ddx = x - trail.x;
      ddy = y - trail.y;
    }
    return { dx: ddx, dy: ddy, rawMag };
  }

  /** SFM :1337-1344 — dokun-seç isabet testi: basış noktası parça merkezine
   *  yarım boyut + 14 px içinde mi? Dizideki ilk isabet döner. */
  function dokunusHedefi(nokta, options, merkez, ekran, yaricap, boyut) {
    const S = boyut || SABIT.OPTION_SIZE;
    const half = S / 2;
    for (const o of options) {
      const p = optionPosition(o.dir, merkez, ekran, yaricap, S);
      if (Math.hypot(nokta.x - p.x, nokta.y - p.y) <= half + SABIT.TAP_HIT_SLACK) return o;
    }
    return null;
  }

  /** SFM :910-926, :1271-1284 — değer kipi: DOĞRUSAL + KENETLİ (v2.54), tek eksen (v2.52). */
  function degerHesapla(nokta, taban, eksen, baslangic, min, max, adimPx) {
    const av = DIR_VECTORS[eksen];
    const proj = (nokta.x - taban.x) * av.dx + (nokta.y - taban.y) * av.dy;
    const off = clamp(proj, -SABIT.MAX_DRAG, SABIT.MAX_DRAG);
    const steps = Math.round(proj / (adimPx || SABIT.PX_PER_VALUE_STEP));
    return {
      deger: clamp(baslangic + steps, min, max),
      proj,
      orb: { x: av.dx * off, y: av.dy * off },
    };
  }

  /** [EK] Klavye: basılı yön tuşları → Dir (İ-22). Girdi: 'ArrowUp'… adlarından bir küme /
   *  dizi ya da {yukari, asagi, sol, sag} nesnesi. Zıt tuşlar birbirini götürür. */
  function tuslardanYon(basili) {
    let u, d, l, r;
    if (basili && typeof basili[Symbol.iterator] === 'function') {
      const s = new Set(basili);
      u = s.has('ArrowUp');
      d = s.has('ArrowDown');
      l = s.has('ArrowLeft');
      r = s.has('ArrowRight');
    } else {
      const o = basili || {};
      u = !!o.yukari;
      d = !!o.asagi;
      l = !!o.sol;
      r = !!o.sag;
    }
    const x = (r ? 1 : 0) - (l ? 1 : 0);
    const y = (d ? 1 : 0) - (u ? 1 : 0);
    if (!x && !y) return null;
    if (!x) return y < 0 ? 'up' : 'down';
    if (!y) return x < 0 ? 'left' : 'right';
    if (y < 0) return x < 0 ? 'upLeft' : 'upRight';
    return x < 0 ? 'downLeft' : 'downRight';
  }

  /** SFM :828-855 — seçili büyür, ötekiler küçülür; seçim yoksa hepsi 1. */
  function vurguOlcekleri(options, aktifKey, olcek) {
    const o = Object.assign({ secili: SABIT.SCALE_ACTIVE, diger: SABIT.SCALE_OTHER }, olcek || {});
    const out = {};
    for (const op of options) out[op.key] = aktifKey ? (op.key === aktifKey ? o.secili : o.diger) : 1;
    return out;
  }

  /** BW :62-76 — yol izinde x'e en yakın kırıntı merkezi (sürükle-gez). */
  function enYakinIndeks(merkezler, x, varsayilan) {
    let best = varsayilan == null ? merkezler.length - 1 : varsayilan;
    let bd = Infinity;
    for (let i = 0; i < merkezler.length; i++) {
      if (merkezler[i] == null) continue;
      const d = Math.abs(merkezler[i] - x);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  }

  // ── İZLEYİCİ — NapList jest durum makinesinin tek kopyası ──────────────────────
  // Olay sözlüğü (hareket().olay, zaman(), birak() dönüşü):
  //   {tur:'sec',   anahtar, secenek, neden:'surukle'|'dokun'|'bekle'|'klavye'}
  //   {tur:'ileri', anahtar, secenek, neden}   parmak kalkmadan alt seviyeye (advance)
  //   {tur:'geri'}                             merkez kilidi + bırak (2 sn bekle)
  //   {tur:'bos',   anahtar:null}              merkezde bırak → hiçbir şey (İ-19)
  //   {tur:'deger', deger}                     değer kipi, değer değişti
  //   {tur:'yok'}                              bu basış zaten tüketildi
  //   {tur:'merkezKilidi'}                     (yalnız hareket/zaman) 2 sn kıpırdamama
  // birak() sonucu ayrıca `dokunus` (≤12 px, ≤450 ms) taşır → UI «dışarı tık = kapat» için.
  class Izleyici {
    constructor(ayar) {
      const A = Object.assign(
        {
          ekran: { w: 1024, h: 768 },
          yaricap: null, // null → uygunYaricap(ekran)
          esik: SABIT.EXTERNAL_THRESHOLD,
          trailRadius: SABIT.TRAIL_RADIUS,
          secimEsigi: SABIT.SELECT_THRESHOLD, // NapList selectThreshold (yalnız ileri)
          ileriAcik: false, // NapList continuousAdvance (varsayılan KAPALI)
          bekleSec: false, // v2.55 bas-tut-seç (NapList'te yalnız hızlı kip)
          bekleGeri: true, // armHold 2 sn → merkez kilidi → bırak = geri
          bekleGeriKapsam: 'merkez', // 'merkez' (AKTARIM §4.1) | 'her-yer' (NapList)
          dokunSec: true,
          merkezMiknatisi: true,
          gorselMerkezIptal: true, // [EK] İ-19: görsel merkezde bırak = boş
          gorselMerkezR: SABIT.CENTER_SNAP_R,
          dortYuva: false, // NapList cardinalOnly / menuDensity 'compact'
        },
        ayar || {},
      );
      // v2.49 DOYGUNLUK KORUMASI: kırpılmış yön büyüklüğü trailRadius'u geçemez; eşik ×
      // en büyük reach (1.5) bunu aşarsa hiçbir yön seçilemez. Kurucu eşiği kıstırır.
      const tavan = (A.trailRadius - 1) / SABIT.REACH_MAX;
      this.esikKistirildi = A.esik > tavan;
      if (this.esikKistirildi) A.esik = tavan;
      if (A.yaricap == null) A.yaricap = uygunYaricap(A.ekran);
      this.ayar = A;
      this.seviye = null;
      this.secenekler = [];
      this.deger = null;
      this.merkez = null;
      this._zincir = 0; // SFM chainDepthRef — çark kapanana dek birikir
      this._s = this._bosDurum();
    }

    get kip() {
      return this.deger ? 'deger' : 'yon';
    }
    get anahtar() {
      return this._s.snapped;
    }
    get basili() {
      return this._s.basili;
    }

    _bosDurum() {
      return {
        basili: false,
        trail: { x: 0, y: 0 }, // SFM trailRef
        base: { x: 0, y: 0 }, // SFM valueBaseRef — seviye/basış başı nokta
        origin: { x: 0.5, y: 0.5 }, // SFM touchOriginRef (0..1)
        snapped: null, // SFM snappedKeyRef
        advanced: false, // SFM advancedRef
        centerSnap: false, // SFM centerSnapRef
        centerLock: false, // SFM centerLockRef
        lockPos: null,
        holdAt: null, // SFM holdTimerRef (son tarih olarak)
        stillPos: null, // SFM stillPosRef
        tempo: 0, // SFM tempoRef
        lastMove: null, // SFM lastMoveRef
        lastDist: 0, // SFM lastDistRef
        tapStart: null, // SFM tapStartRef
        endDragAt: null, // SFM endDragTimerRef
        endDragKey: null,
        dwellKey: null, // SFM dwellSelKeyRef
        dwellSince: 0,
        dwellSelected: false, // SFM dwellSelectedRef
        bekleyenOrtala: false, // SFM seenLevelKeyRef farkı
        son: null,
      };
    }

    _seviyeKur(seviye) {
      const sv = seviye || {};
      this.seviye = sv.anahtar != null ? sv.anahtar : null;
      const ops = sv.secenekler || [];
      this.secenekler = this.ayar.dortYuva ? remapToCardinal(ops) : ops.slice();
      if (sv.deger) {
        const D = Object.assign(
          { baslangic: 1, min: 1, max: 5, eksen: 'up', adimPx: SABIT.PX_PER_VALUE_STEP },
          sv.deger,
        );
        D.canli = clamp(D.baslangic, D.min, D.max);
        D.jestBas = D.canli;
        this.deger = D;
      } else {
        this.deger = null;
      }
    }

    _bul(key) {
      return this.secenekler.find((o) => o.key === key) || null;
    }

    _norm(x, y) {
      const e = this.ayar.ekran;
      return { x: clamp(x / e.w, 0, 1), y: clamp(y / e.h, 0, 1) };
    }

    /** Çarkı aç: seviye = {anahtar, secenekler:[{key,dir,advance?,danger?}]} ya da
     *  {anahtar, deger:{baslangic,min,max,eksen,adimPx}}; merkez = görsel açılış noktası. */
    ac(seviye, merkez) {
      this._s = this._bosDurum();
      this._zincir = 0;
      this._seviyeKur(seviye);
      const e = this.ayar.ekran;
      this.merkez = merkez ? { x: merkez.x, y: merkez.y } : { x: e.w / 2, y: e.h / 2 };
      return this;
    }

    kapat() {
      this._s = this._bosDurum();
      this._zincir = 0;
      this.seviye = null;
      this.secenekler = [];
      this.deger = null;
      this.merkez = null;
    }

    /** SFM syncRecenter :617-642 (v2.45 / v2.47). Yeni seviye: `nokta` verilirse merkez
     *  O AN oraya taşınır (önerilen: DOM'da güncel nokta hep bilinir); verilmezse bir
     *  sonraki hareket() yalnız yeniden ortalar ve yön işlemez (NapList davranışı). */
    seviyeDegistir(seviye, nokta, merkez) {
      this._seviyeKur(seviye);
      const s = this._s;
      s.dwellSelected = false; // SFM :796
      if (merkez) this.merkez = { x: merkez.x, y: merkez.y };
      else if (nokta) this.merkez = { x: nokta.x, y: nokta.y };
      if (nokta) this._ortala(nokta.x, nokta.y);
      else {
        s.bekleyenOrtala = true;
        s.snapped = null;
        s.advanced = false;
      }
      return this;
    }

    /** [EK] görsel merkez basış noktasına yakın mı (kıstırma merkezi ötelemediyse) → yalnız o zaman «merkezde bırak = boş». */
    _mIptalUygun(x, y) {
      const A = this.ayar;
      return !this.merkez || Math.hypot(x - this.merkez.x, y - this.merkez.y) <= 2 * A.gorselMerkezR;
    }

    _ortala(x, y) {
      const s = this._s;
      s.mIptal = this._mIptalUygun(x, y);
      s.trail = { x, y };
      s.base = { x, y };
      s.hitKey = null;
      s.hitDis = null;
      s.hitGir = null;
      s.origin = this._norm(x, y); // BS :2523-2525 (advance'te origin = parmak)
      s.advanced = false;
      s.snapped = null;
      s.endDragAt = null;
      s.centerSnap = false;
      s.dwellKey = null;
      s.bekleyenOrtala = false;
      if (this.deger) this.deger.jestBas = this.deger.canli;
    }

    /** SFM onPanResponderGrant :1126-1171 */
    bas(x, y, now) {
      const s = this._s;
      const A = this.ayar;
      s.basili = true;
      s.trail = { x, y }; // v2.48: resetTrail — yeni basış = yeni iz merkezi
      s.base = { x, y };
      s.origin = this._norm(x, y);
      s.snapped = null;
      s.advanced = false;
      s.dwellSelected = false;
      s.dwellKey = null;
      s.endDragAt = null;
      s.tapStart = { x, y, t: now };
      s.mIptal = this._mIptalUygun(x, y); // [EK] İ-10: kenardaki baloncuktan / kıstırılmış merkezden uzakta başlayan basışta «merkezde bırak = boş» yok
      s.tempo = 0;
      s.lastMove = null;
      s.lastDist = 0;
      s.stillPos = { x, y };
      s.centerLock = false;
      s.lockPos = null;
      s.centerSnap = false;
      s.bekleyenOrtala = false;
      s.son = { x, y, t: now };
      // SFM :1145-1148: bekle→geri YALNIZ yön kipinde (değer kipinde kilit değeri atıyordu)
      s.holdAt = this.kip === 'yon' && A.bekleGeri ? now + (A.bekleGeriMs || SABIT.HOLD_BACK_MS) : null;
      if (this.deger) this.deger.jestBas = this.deger.canli; // SFM :1127
      return { anahtar: null };
    }

    /** SFM externalGestureRef.onMove :901-1016 ve onPanResponderMove :1173-1286 (tek yol). */
    hareket(x, y, now) {
      const s = this._s;
      const A = this.ayar;
      const r = {
        anahtar: s.snapped,
        degisti: false,
        olay: null,
        yenidenOrtalandi: false,
        merkezde: false,
        kilitli: false,
        rawMag: 0,
        orb: null,
      };
      if (!s.basili) return r;
      const onceki = s.snapped;
      s.son = { x, y, t: now };
      if (s.bekleyenOrtala) {
        this._ortala(x, y);
        r.yenidenOrtalandi = true;
        return this._son(r, onceki, now);
      }
      // NapList'te setTimeout bu hareketten önce ateşlenmiş olurdu → önce süreler.
      const zo = this.zaman(now);
      if (zo) {
        r.olay = zo;
        if (zo.tur === 'sec' || zo.tur === 'ileri') return this._son(r, onceki, now);
      }
      if (this.deger) {
        s.holdAt = null; // v2.54: değer kipinde bekle-geri yok (kazara iptal olmasın)
        const D = this.deger;
        const h = degerHesapla({ x, y }, s.base, D.eksen, D.jestBas, D.min, D.max, D.adimPx);
        r.deger = h.deger;
        r.orb = h.orb;
        if (h.deger !== D.canli) {
          D.canli = h.deger;
          r.degisti = true;
        }
        r.anahtar = null;
        return r;
      }
      const d = dirFromTrail(s.trail, x, y, A.trailRadius);
      const mag = Math.hypot(d.dx, d.dy);
      r.rawMag = d.rawMag;
      this._bekleTik(x, y, mag, now);
      if (s.centerLock) {
        r.kilitli = true;
        return this._son(r, onceki, now);
      }
      if (A.merkezMiknatisi && this._merkezTik(mag)) return this._son(r, onceki, now);
      if (
        A.gorselMerkezIptal &&
        s.mIptal !== false &&
        this.merkez &&
        Math.hypot(x - this.merkez.x, y - this.merkez.y) < A.gorselMerkezR
      ) {
        s.snapped = null;
        s.dwellKey = null;
        s.endDragAt = null;
        return this._son(r, onceki, now);
      }
      const reach = (dir) => reachFactor(dir, s.origin.x, s.origin.y);
      const opts = this.secenekler;
      const ust = this._ustunde(x, y, d, now); // [EK c10] görünen parçanın üstünde mi
      const matched = ust || matchDir(d.dx, d.dy, opts, A.esik, reach);
      // İLERİ (advance) — SFM :940-988. Mesafe KÜMÜLATİF (seviye başı noktadan), rawMag değil.
      if (A.ileriAcik && matched && matched.advance && !s.advanced) {
        const tx = x - s.base.x;
        const ty = y - s.base.y;
        const advMag = Math.hypot(tx, ty);
        const effAdvTh =
          (A.secimEsigi + SABIT.ADVANCE_EXTRA_PX) *
          Math.max(SABIT.CHAIN_MIN, 1 - this._zincir * SABIT.CHAIN_STEP);
        if (advMag > effAdvTh) {
          const mv = DIR_VECTORS[matched.dir];
          const ters = tx * mv.dx + ty * mv.dy < 0; // v2.59 gerçek ters dönüş
          const uc = reach(matched.dir) >= SABIT.END_DRAG_REACH_LIMIT; // FIX 3 ulaşma sınırı
          if (ters || uc) {
            if (s.endDragAt == null) {
              s.endDragAt = now + SABIT.END_DRAG_DWELL_MS;
              s.endDragKey = matched.key;
            }
            // [SAPMA] uçta beklerken 2 sn bekle→geri sayacı 2,5 sn'lik ileri sayacını
            // yemesin (NapList'te önce armHold ateşleyebiliyordu).
            s.holdAt = null;
            return this._son(r, onceki, now);
          }
          s.endDragAt = null;
          r.olay = this._ilerle(matched.key, 'surukle');
          return this._son(r, onceki, now);
        }
      }
      s.endDragAt = null;
      const key = ust ? ust.key : nextSnapKey(d.dx, d.dy, opts, A.esik, reach, s.snapped);
      if (A.bekleSec) {
        // SFM checkDwell :719-785 — sayaç yön değişince yeniden kurulur
        if (!key) s.dwellKey = null;
        else if (key !== s.dwellKey) {
          s.dwellKey = key;
          s.dwellSince = now;
        }
      }
      s.snapped = key;
      return this._son(r, onceki, now);
    }

    /** [EK c10] ÜSTÜNDEYSEN O. Parçalar görsel merkezin çevresinde çizilir; yön ise parmağın gidişinden ölçülür.
     *  Merkez parmaktan kaymışsa (telefonda halka hep ekran ortasında; kenara yakın alt küme) ya da parçaya eğri bir yolla
     *  varılmışsa ölçülen yön başka parçayı gösterir. Kural: imleç / parmak bir parçanın üstündeyse seçili olan odur. */
    _ustunde(x, y, d, now) {
      const s = this._s;
      const A = this.ayar;
      if (!this.merkez || !A.ekran || !s.base || !this.secenekler.length) return null;
      if (Math.hypot(x - s.base.x, y - s.base.y) < SABIT.HIT_ARM_PX) return null;
      const half = (A.boyut || SABIT.OPTION_SIZE) / 2;
      if (!s.hitDis) {
        s.hitDis = new Set();
        for (const o of this.secenekler) {
          const p0 = optionPosition(o.dir, this.merkez, A.ekran, A.yaricap, A.boyut);
          if (Math.hypot(s.base.x - p0.x, s.base.y - p0.y) <= half + SABIT.TAP_HIT_SLACK) s.hitDis.add(o.key);
        }
      }
      let en = null;
      let enU = Infinity;
      for (const o of this.secenekler) {
        const p = optionPosition(o.dir, this.merkez, A.ekran, A.yaricap, A.boyut);
        const u = Math.hypot(x - p.x, y - p.y);
        const sinir = half + SABIT.TAP_HIT_SLACK + (s.hitKey === o.key ? SABIT.HIT_EXIT_EXTRA : 0);
        if (s.hitDis.has(o.key)) {
          if (u > sinir) s.hitDis.delete(o.key); // seviye başında altındaydı: dışına bir kez çıkınca geçerli olur
          continue;
        }
        if (u <= sinir && u < enU) {
          en = o;
          enU = u;
        }
      }
      if (!en) {
        s.hitGir = null;
        s.hitKey = null;
        return null;
      }
      if (!s.hitGir || s.hitGir.key !== en.key) s.hitGir = { key: en.key, t: now };
      // Üstünden hızla GEÇMEK yön hareketidir (baloncuktan savurma eskisi gibi çalışır);
      // üstünde kısa bir an (HIT_DWELL_MS) DURMAK o parçayı seçer.
      if (s.hitKey !== en.key && now - s.hitGir.t < SABIT.HIT_DWELL_MS) return null;
      s.hitKey = en.key;
      return en;
    }

    /** SFM centerSnapTick :539-566 — giriş < 24, çıkış ≥ 46 (histerezis). */
    _merkezTik(mag) {
      const s = this._s;
      if (s.centerSnap) {
        if (mag < SABIT.CENTER_SNAP_EXIT) {
          s.snapped = null;
          s.dwellKey = null;
          s.endDragAt = null;
          return true;
        }
        s.centerSnap = false;
        return false;
      }
      if (mag < SABIT.CENTER_SNAP_R) {
        s.centerSnap = true;
        s.snapped = null;
        s.dwellKey = null;
        s.endDragAt = null;
        return true;
      }
      return false;
    }

    /** SFM tempoTick :502-538 — eşik ölçekleme ALINMADI; yalnız kıpırdamama sayacı ve
     *  «yavaş içe kayış → 1,2 sn» kısaltması. */
    _bekleTik(x, y, mag, now) {
      const s = this._s;
      const A = this.ayar;
      const lm = s.lastMove;
      if (lm) {
        const dt = Math.max(1, now - lm.t);
        const spd = Math.hypot(x - lm.x, y - lm.y) / dt;
        s.tempo = s.tempo * SABIT.TEMPO_SMOOTH + spd * (1 - SABIT.TEMPO_SMOOTH);
      }
      s.lastMove = { t: now, x, y };
      const slowInward = s.tempo < SABIT.SLOW_SPEED && mag < s.lastDist - 0.5;
      s.lastDist = mag;
      // [SAPMA] kilit, KİLİT NOKTASINDAN 14 px uzaklaşınca çözülür. NapList'te (SFM :525)
      // ardışık iki «durgun nokta» arası >14 px sıçrama gerekiyordu → örnekleme sıklığı
      // arttıkça (kalem 120-240 Hz) çözülmesi zorlaşırdı.
      if (s.centerLock && s.lockPos && Math.hypot(x - s.lockPos.x, y - s.lockPos.y) > SABIT.HOLD_UNLOCK_PX) {
        s.centerLock = false;
        s.lockPos = null;
      }
      const sp = s.stillPos;
      if (!sp || Math.hypot(x - sp.x, y - sp.y) > SABIT.HOLD_STILL_PX) {
        s.stillPos = { x, y };
        if (A.bekleGeri && !s.centerLock && s.endDragAt == null && !(A.bekleSec && s.snapped)) {
          s.holdAt = now + (slowInward ? SABIT.HOLD_BACK_SLOW_MS * (A.bekleGeriMs || SABIT.HOLD_BACK_MS) / SABIT.HOLD_BACK_MS : (A.bekleGeriMs || SABIT.HOLD_BACK_MS));
        } else if (!s.centerLock) {
          s.holdAt = null;
        }
      }
    }

    _ilerle(key, neden) {
      const s = this._s;
      s.advanced = true;
      this._zincir += 1;
      s.snapped = null;
      s.dwellKey = null;
      s.endDragAt = null;
      return { tur: 'ileri', anahtar: key, secenek: this._bul(key), neden };
    }

    _son(r, onceki, now) {
      const s = this._s;
      const A = this.ayar;
      if (A.bekleGeri && A.bekleGeriKapsam === 'merkez' && !this.deger) {
        // AKTARIM §4.1 «merkezde ~2 sn»: seçili yön üstünde beklemek geri SAYMAZ.
        if (s.snapped || s.endDragAt != null) s.holdAt = null;
        else if (s.holdAt == null && !s.centerLock) s.holdAt = now + (A.bekleGeriMs || SABIT.HOLD_BACK_MS);
      }
      r.anahtar = s.snapped;
      r.degisti = r.degisti || s.snapped !== onceki;
      r.merkezde = !s.snapped;
      r.kilitli = s.centerLock;
      if (!this.deger) {
        const o = s.snapped ? this._bul(s.snapped) : null;
        r.orb = o ? slotOffset(o.dir, A.yaricap) : { x: 0, y: 0 };
      }
      return r;
    }

    /** Süresi dolan sayaçlar (armHold, uçta-bekle ileri, bas-tut-seç). DOM: rAF ya da
     *  setTimeout(sonrakiSure()) ile çağrılır; hareket/birak da kendisi çağırır. */
    zaman(now) {
      const s = this._s;
      const A = this.ayar;
      if (!s.basili) return null;
      if (s.holdAt != null && now >= s.holdAt) {
        s.holdAt = null;
        if (!s.centerLock && !(A.bekleGeriKapsam === 'merkez' && s.snapped)) {
          // SFM armHold :493-500
          s.centerLock = true;
          s.lockPos = s.son ? { x: s.son.x, y: s.son.y } : null;
          s.snapped = null;
          s.dwellKey = null;
          s.endDragAt = null;
          return { tur: 'merkezKilidi' };
        }
      }
      if (s.endDragAt != null && now >= s.endDragAt) {
        s.endDragAt = null;
        if (!s.advanced) return this._ilerle(s.endDragKey, 'uc-bekle');
      }
      if (
        A.bekleSec &&
        s.dwellKey &&
        s.snapped === s.dwellKey &&
        now - s.dwellSince >= SABIT.DWELL_SELECT_MS
      ) {
        // SFM :753-784 — advance seçenek alt seviyeye, öteki seçilir; bırakma çift seçmez
        const key = s.dwellKey;
        s.dwellKey = null;
        s.dwellSelected = true;
        s.holdAt = null;
        s.snapped = null;
        const o = this._bul(key);
        if (o && o.advance) {
          this._zincir += 1;
          return { tur: 'ileri', anahtar: key, secenek: o, neden: 'bekle' };
        }
        return { tur: 'sec', anahtar: key, secenek: o, neden: 'bekle' };
      }
      return null;
    }

    /** En yakın sayaç son tarihi (ms) ya da null — DOM setTimeout için. */
    sonrakiSure() {
      const s = this._s;
      if (!s.basili) return null;
      const t = [s.holdAt, s.endDragAt];
      if (this.ayar.bekleSec && s.dwellKey) t.push(s.dwellSince + SABIT.DWELL_SELECT_MS);
      const v = t.filter((z) => z != null);
      return v.length ? Math.min.apply(null, v) : null;
    }

    /** SFM onPanResponderRelease :1288-1403 (+ dış onRelease :1017-1086). */
    birak(x, y, now) {
      const s = this._s;
      const A = this.ayar;
      if (!s.basili) return { tur: 'yok', anahtar: null, dokunus: false };
      const zo = this.zaman(now);
      s.basili = false;
      const ts = s.tapStart;
      s.tapStart = null;
      const dokunus =
        !!ts &&
        Math.hypot(x - ts.x, y - ts.y) <= SABIT.TAP_MOVE_MAX &&
        now - ts.t <= SABIT.TAP_TIME_MAX;
      const bitir = (sonuc) => {
        s.holdAt = null;
        s.endDragAt = null;
        s.dwellKey = null;
        s.snapped = null;
        s.centerLock = false;
        s.lockPos = null;
        if (sonuc.anahtar === undefined) sonuc.anahtar = null;
        sonuc.dokunus = dokunus;
        return sonuc;
      };
      if (zo && (zo.tur === 'sec' || zo.tur === 'ileri')) {
        s.dwellSelected = false;
        return bitir(zo);
      }
      if (s.dwellSelected) {
        s.dwellSelected = false; // v2.55 çift seçim yok
        return bitir({ tur: 'yok' });
      }
      if (s.centerLock) return bitir({ tur: 'geri' }); // 2 sn kilit: bırak = geri
      if (A.dokunSec && dokunus && !this.deger && this.merkez) {
        const hit = dokunusHedefi(ts, this.secenekler, this.merkez, A.ekran, A.yaricap);
        if (hit) return bitir({ tur: 'sec', anahtar: hit.key, secenek: hit, neden: 'dokun' });
      }
      if (s.advanced) {
        s.advanced = false; // bu basışta zaten ilerlendi → çift gezinme yok
        return bitir({ tur: 'yok' });
      }
      if (this.deger) {
        const D = this.deger; // v2.55 ölçüt: değer GERÇEKTEN değişti mi
        if (D.canli !== D.jestBas) return bitir({ tur: 'deger', deger: D.canli });
        return bitir({ tur: 'bos' });
      }
      // [EK c10] bırakış anında görünen bir parçanın üstündeyse o seçilir (durup bırakınca hareket olayı gelmeyebilir)
      const ustB = s.trail ? this._ustunde(x, y, { dx: x - s.trail.x, dy: y - s.trail.y }, now) : null;
      const snapped = ustB ? ustB.key : s.snapped;
      if (
        A.gorselMerkezIptal &&
        s.mIptal !== false &&
        this.merkez &&
        Math.hypot(x - this.merkez.x, y - this.merkez.y) < A.gorselMerkezR
      ) {
        return bitir({ tur: 'bos' });
      }
      if (snapped) {
        return bitir({ tur: 'sec', anahtar: snapped, secenek: this._bul(snapped), neden: 'surukle' });
      }
      return bitir({ tur: 'bos' }); // İ-19 (NapList burada onBack çağırıyordu)
    }

    /** SFM onPanResponderTerminate :1405-1421 / dış onCancel :1087-1097 → pointercancel. */
    iptal() {
      this._s = this._bosDurum();
    }

    /** [EK] Klavye (İ-22): yön tuşu → yuva. Basılı tetik + yön tuşu bunu çağırır. */
    yonSec(dir) {
      const s = this._s;
      if (!dir || !DIR_VECTORS[dir]) {
        s.snapped = null;
        return null;
      }
      const v = DIR_VECTORS[dir];
      const vm = Math.hypot(v.dx, v.dy);
      let best = null;
      let bestDot = -Infinity;
      for (const o of this.secenekler) {
        const w = DIR_VECTORS[o.dir];
        const dot = (v.dx * w.dx + v.dy * w.dy) / (vm * Math.hypot(w.dx, w.dy));
        if (dot > bestDot) {
          bestDot = dot;
          best = o;
        }
      }
      s.snapped = best && bestDot >= SABIT.KLAVYE_MIN_DOT ? best.key : null;
      return s.snapped;
    }

    /** [EK] Klavye giriş tuşu (E): seçili yuvayı onayla. */
    onayla() {
      const s = this._s;
      const k = s.snapped;
      s.snapped = null;
      if (!k) return { tur: 'bos', anahtar: null, dokunus: false };
      return { tur: 'sec', anahtar: k, secenek: this._bul(k), neden: 'klavye', dokunus: false };
    }

    /** Sınama / hata ayıklama için iç durumun kopyası. */
    durum() {
      const s = this._s;
      return {
        basili: s.basili,
        trail: { x: s.trail.x, y: s.trail.y },
        base: { x: s.base.x, y: s.base.y },
        origin: { x: s.origin.x, y: s.origin.y },
        snapped: s.snapped,
        advanced: s.advanced,
        centerSnap: s.centerSnap,
        centerLock: s.centerLock,
        holdAt: s.holdAt,
        endDragAt: s.endDragAt,
        zincir: this._zincir,
        esik: this.ayar.esik,
        seviye: this.seviye,
        merkez: this.merkez ? { x: this.merkez.x, y: this.merkez.y } : null,
      };
    }
  }

  // ── AÇMA JESTİ — baloncuk sürükle (BF :492-554) / boşta basılı tut (BF :475-489) ─
  //   Baloncuk:  new AcmaJesti()                         → 25 px'te 'ac' (surukle)
  //   Fare boşta: new AcmaJesti({esik:null, tutMs:400})  → 400 ms kıpırdamadan 'ac' (tut)
  class AcmaJesti {
    constructor(ayar) {
      this.ayar = Object.assign(
        { esik: SABIT.GESTURE_TRIGGER_TH, tutMs: null, iptalEsik: SABIT.STATIONARY_CANCEL_TH },
        ayar || {},
      );
      this.p0 = null;
      this.son = null;
      this.acildi = false;
      this.durgun = false;
    }
    bas(x, y, now) {
      this.p0 = { x, y, t: now };
      this.son = { x, y };
      this.acildi = false;
      this.durgun = this.ayar.tutMs != null;
      return null;
    }
    hareket(x, y, now) {
      if (!this.p0 || this.acildi) return null;
      this.son = { x, y };
      // BF :499-501 — eksen başına (Chebyshev) eşik, Öklid değil
      const ax = Math.abs(x - this.p0.x);
      const ay = Math.abs(y - this.p0.y);
      if (this.durgun && (ax > this.ayar.iptalEsik || ay > this.ayar.iptalEsik)) this.durgun = false;
      if (this.ayar.esik != null && (ax > this.ayar.esik || ay > this.ayar.esik)) {
        this.acildi = true;
        this.durgun = false;
        return { tur: 'ac', neden: 'surukle', x, y };
      }
      return this.zaman(now);
    }
    zaman(now) {
      if (!this.p0 || this.acildi || !this.durgun) return null;
      if (now - this.p0.t >= this.ayar.tutMs) {
        this.acildi = true;
        this.durgun = false;
        return { tur: 'ac', neden: 'tut', x: this.son.x, y: this.son.y };
      }
      return null;
    }
    birak(x, y, now) {
      if (!this.p0) return { tur: 'yok' };
      const p0 = this.p0;
      const acildi = this.acildi;
      this.p0 = null;
      this.acildi = false;
      this.durgun = false;
      if (acildi) return { tur: 'acikBirakildi' }; // bırakışı İzleyici.birak işler
      if (Math.hypot(x - p0.x, y - p0.y) <= SABIT.TAP_MOVE_MAX && now - p0.t <= SABIT.TAP_TIME_MAX)
        return { tur: 'dokun' }; // BS handleBubbleTap — dokun = çarkı aç
      return { tur: 'yok' };
    }
    iptal() {
      this.p0 = null;
      this.acildi = false;
      this.durgun = false;
    }
  }

  return {
    SABIT,
    DIRS,
    DIR_VECTORS,
    DIR_ARROWS,
    CARDINALS,
    DIAGONAL_FALLBACK,
    clamp,
    remapToCardinal,
    uygunYaricap,
    optionPosition,
    merkezKistir,
    slotOffset,
    reachFactor,
    matchDir,
    nextSnapKey,
    dirFromTrail,
    dokunusHedefi,
    degerHesapla,
    tuslardanYon,
    vurguOlcekleri,
    enYakinIndeks,
    Izleyici,
    AcmaJesti,
  };
});
