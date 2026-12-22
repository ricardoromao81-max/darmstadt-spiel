// Darmstädter Straßenbahnen als Netz: ST15 (Stadler TINA, gelb), ST14 (weiß, blau, orange) und Beiwagen SB9.
// Maße der ST15 nach dem Stadler Datenblatt TI_HEAG0324de, Formen und Farben nach Fotos (siehe README). Grundform aus werkzeug/eigenbau/tram.mjs.
// Ein Netz je Zug, Wagenteile und Türflügel hängen an Knochen, die Bälge biegen sich zwischen zwei Teilen.
import { GB, clamp, lerp } from './bike.js';
const PI = Math.PI, S = Math.sin, K = Math.cos;

// Kurve durch Stützpunkte, ohne Überschwingen
function kurve(P, x) {
  if (x <= P[0][0]) return P[0][1]; const n = P.length;
  for (let i = 1; i < n; i++) if (x <= P[i][0]) {
    const a = P[i - 1], b = P[i], h = b[0] - a[0], d = (b[1] - a[1]) / h, u = (x - a[0]) / h, lim = m => d === 0 || Math.sign(m) !== Math.sign(d) ? 0 : Math.sign(d) * Math.min(Math.abs(m), 3 * Math.abs(d));
    const m1 = lim(i > 1 ? (b[1] - P[i - 2][1]) / (b[0] - P[i - 2][0]) : d) * h, m2 = lim(i < n - 1 ? (P[i + 1][1] - a[1]) / (P[i + 1][0] - a[0]) : d) * h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * m2;
  }
  return P[n - 1][1];
}

/* ---------- Stoffe: Farbe, rau, metallisch, leuchten ---------- */
const M = {
  gelb: ['#f2a900', .3], schwarz: ['#0c0e10', .2], glas: ['#312f2b', .06, 0, 1], nase: ['#262d35', .24], unten: ['#17181a', .85], stahl: ['#5d6164', .45, .7], kohle: ['#1d1e20', .6], balg: ['#212327', .9], griff: ['#b9bcbf', .35, .7],
  licht: ['#f4f8ff', .15, 0, 6], rueck: ['#c80d12', .2, 0, 6], blink: ['#e8821a', .25], led: ['#7fe0a0', .3, 0, 6], fuge: ['#a87404', .5], dach: ['#d79a08', .5], teil: ['#8f9497', .6, .1], isol: ['#6b3b22', .4],
  weiss: ['#ecebe6', .3], blau: ['#1c3f9e', .3], orange: ['#dd4a1c', .34], teilB: ['#274a9c', .45], silber: ['#d3d5d5', .3, .25], fugeW: ['#9b9a95', .5]
};

/* ---------- Bauarten. s = Meter ab Bug, y = Höhe über Schiene ---------- */
const ST15 = {
  L: 43.95, kl: 2.1, ex: [2.9, 2.6], schurz: .5, rot: 0, qs: [[.24, 1.165], [.5, 1.19], [.9, 1.2], [2.5, 1.2], [2.95, 1.17], [3.08, 1.145], [3.2, 1.1], [3.3, 1.03], [3.38, .94], [3.43, .82]],
  bug: [[.24, .1], [.45, 0], [.7, .02], [.95, .22], [1.2, .42], [2, .66], [3, .94], [3.24, 1.02], [3.36, 1.2], [3.43, 1.5]], zonen: [[.24, 'gelb']], dach: 'dach', dt: 'teil', balg: 'balg', num: 'n15',
  mod: [
    { a: 0, b: 12.12, dg: [4.58, 10.18], strom: 4.0, gitter: [2.6, 3.9], dach: [[1.75, 2.8, 1.3, .13], [5.6, 7.8, 1.5, .14], [9.1, 10.1, 1.4, .15], [10.3, 11.2, 1.4, .15], [11.7, 12.1, 1.5, .16]], band: [3.15, 11.6], tuer: [6.57, 8.16], fen: [[3.22, 6.42, 1], [8.32, 11.52]] },
    { a: 12.94, b: 16.43, dg: [], dach: [[13, 13.4, 1.5, .16], [16, 16.4, 1.5, .16]], band: [13.35, 16], tuer: [13.44, 15.05], fen: [[15.2, 15.92]] },
    { a: 17.25, b: 26.76, dg: [19.18, 24.8], dach: [[17.3, 17.7, 1.5, .16], [19.4, 20, 1.4, .15], [20.4, 23, 1.5, .14], [23.3, 24.6, 1.4, .14], [25, 25.9, 1.4, .15], [26.3, 26.7, 1.5, .16]], band: [17.72, 26.25], tuer: [21.18, 22.8], fen: [[17.8, 21.02, 1], [22.96, 26.17]] },
    { a: 27.55, b: 31.04, dg: [], dach: [[27.6, 28, 1.5, .16], [30.6, 31, 1.5, .16]], band: [27.96, 30.62], tuer: [28.05, 29.67], fen: [[29.82, 30.54]] },
    { a: 31.86, b: 43.95, dg: [33.8, 39.4], gitter: [40.2, 41.3], dach: [[31.9, 32.3, 1.5, .16], [32.7, 33.6, 1.4, .15], [33.9, 35.3, 1.4, .14], [36.1, 38, 1.5, .14], [38.6, 39.5, 1.4, .15], [39.9, 40.4, 1.4, .15]], band: [32.3, 40.85], tuer: [35.8, 37.4], tuer1: [41.45, 42.37], fen: [[32.38, 35.64], [37.56, 40.77, 1]] }]
};
const ZW = [[.2, 'blau'], [.62, 'weiss'], [1.27, 'orange'], [2.79, 'weiss'], [3.03, 'blau']];
const ST14 = {
  L: 27.66, kl: 1.55, ex: [4.6, 3.2], schurz: .3, rot: 1, qs: [[.2, 1.16], [.45, 1.19], [.7, 1.2], [2.9, 1.2], [3.03, 1.185], [3.2, 1.1], [3.36, 1.02], [3.42, .97], [3.45, .9]],
  bug: [[.2, .16], [.38, .03], [.6, 0], [.68, .06], [.95, .1], [1.27, .16], [2, .33], [2.9, .53], [3.03, .55], [3.36, .66], [3.42, .75], [3.45, .95]], zonen: ZW, dach: 'teilB', dt: 'teilB', balg: 'balg', num: 'n14',
  mod: [
    { a: 0, b: 10.4, dg: [4.9], strom: 8.7, haube: [2.3, 10.3], dach: [[2.9, 6.4, 1.5, .34], [6.8, 7.7, 1.3, .3]], tuer1: [1.62, 2.44], tuer: [7.2, 8.5], fen: [[2.68, 4.28], [4.38, 5.98], [6.08, 6.98], [8.72, 10.2]] },
    { a: 10.95, b: 16.7, dg: [12.75], haube: [11.0, 16.65], dach: [[11.4, 16.2, 1.5, .3]], tuer: [14.35, 15.65], fen: [[11.15, 12.6], [12.7, 14.15], [15.85, 16.5]] },
    { a: 17.25, b: 27.66, dg: [22.3], haube: [17.3, 25.8], dach: [[17.8, 20.6, 1.4, .3], [21.4, 25.2, 1.5, .3]], tuer: [18.45, 19.75], tuer1: [25.1, 25.92], fen: [[17.45, 18.25], [19.97, 21.4], [21.5, 23.0], [23.1, 24.86]] }]
};
const SB9 = { ...ST14, L: 14.78, bei: 1, mod: [{ a: 0, b: 14.78, dg: [3.6, 11.2], haube: [1.9, 12.9], dach: [[5.4, 9.4, 1.4, .3]], tuer: [6.75, 8.05], tuer1: [12.15, 12.97], fen: [[1.75, 3.2], [3.3, 4.85], [4.95, 6.5], [8.3, 9.9], [10.0, 11.9]] }] };
export const TYP = { ST15, ST14, SB9 };

// U: Zellen im Bildatlas. nah: 1 volle Form, 0 Fernstufe
export function bauTram(F, U, nah) {
  const g = new GB(true), { L, kl: KL } = F, nM = F.mod.length, mat = (n, e) => { const m = M[n]; g.set(m[0], m[1], m[2] || 0, e ?? m[3] ?? 0); }, HW = y => kurve(F.qs, y);
  const y0 = F.qs[0][0], yT = F.qs[F.qs.length - 1][0], farbe = y => { let f = F.zonen[0][1]; for (const [z, n] of F.zonen) if (y >= z - 1e-6) f = n; return f; };
  // Fläche aus f(u, v) -> [x, y, z], Normalen aus der Form selbst, dadurch glatt über Farbgrenzen hinweg
  const surf = (f, us, vs, inn, uv) => {
    const nu = us.length, k = g.p.length / 3, nrm = [], e = 1e-3; let sg = 0;
    for (const v of vs) for (const u of us) { const p = f(u, v), a = f(u + e, v), b = f(u - e, v), c = f(u, v + e), d = f(u, v - e), x = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], y = [c[0] - d[0], c[1] - d[1], c[2] - d[2]], n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...n); if (l > 1e-12) { n[0] /= l; n[1] /= l; n[2] /= l; } const I = inn(p); sg += Math.sign(n[0] * (p[0] - I[0]) + n[1] * (p[1] - I[1]) + n[2] * (p[2] - I[2])); nrm.push([p, n, l > 1e-12]); }
    sg = sg < 0 ? -1 : 1; nrm.forEach(([p, n, ok], i) => { if (!ok) { const q = nrm[i + nu] || nrm[i - nu]; n = q[1]; } const t = uv ? uv(i % nu / (nu - 1), (i / nu | 0) / (vs.length - 1)) : [.002, .002]; g.vert(...p, n[0] * sg, n[1] * sg, n[2] * sg, ...t); });
    const q = f((us[0] + us[1]) / 2, (vs[0] + vs[1]) / 2), P = i => nrm[i][0], A = P(0), B = P(1), D = P(nu), c = [(B[1] - A[1]) * (D[2] - A[2]) - (B[2] - A[2]) * (D[1] - A[1]), (B[2] - A[2]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[2] - A[2]), (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0])]; let I = inn(q), w = c[0] * (q[0] - I[0]) + c[1] * (q[1] - I[1]) + c[2] * (q[2] - I[2]); if (Math.abs(w) < 1e-9) { const n = nrm[0][1]; w = (c[0] * n[0] + c[1] * n[1] + c[2] * n[2]) * sg; }
    for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = k + j * nu + i, b = a + 1, d = a + nu, e2 = d + 1; w > 0 ? g.i.push(a, b, e2, a, e2, d) : g.i.push(a, e2, b, a, d, e2); }
  };
  const inn = p => [0, 1.7, p[2]], rows = (a, b, ys) => [a, ...ys.filter(y => y > a + 1e-3 && y < b - 1e-3), b], YS = nah ? [.5, .9, 2.5, 2.8, 3.03, 3.12, 3.2, 3.28, 3.34, 3.39] : [.9, 2.6, 3.05, 3.25, 3.38];
  // Farbstreifen einer Wand zwischen ya und yb
  const baender = (ya, yb, tu) => { const z = F.zonen; z.forEach(([a, n], i) => { const lo = Math.max(ya, a), hi = Math.min(yb, z[i + 1] ? z[i + 1][0] : 9); if (hi > lo + 1e-4) { mat(n); tu(lo, hi); } }); };
  const seite = (re, off = 0) => (s, y) => [-re * (HW(y) + off), y, -s];
  // abgerundete Tafel auf der Seitenwand
  const tafel = (re, a, b, ya, yb, r, off, cell, rs = nah ? r > .055 ? 3 : 2 : 0) => { if (!rs) { surf(seite(re, off), [a, b], rows(ya, yb, cell === U.innen && nah ? [.5, .9, 2.4, 2.6] : [1.6, 2.6]), inn, cell && ((u, v) => [lerp(cell[0], cell[2], re > 0 ? 1 - u : u), lerp(cell[1], cell[3], v)])); return; } const Y = []; for (let i = 0; i <= rs; i++) { const t = i / rs * PI / 2; Y.push([ya + r - r * K(t), r - r * S(t)]); } for (const y of [1.6, 2.4, 2.7]) if (y > ya + r + .01 && y < yb - r - .01) Y.push([y, 0]); for (let i = rs; i >= 0; i--) { const t = i / rs * PI / 2; Y.push([yb - r + r * K(t), r - r * S(t)]); } const ins = y => { for (let i = 1; i < Y.length; i++) if (y <= Y[i][0]) { const p = Y[i - 1], q = Y[i]; return lerp(p[1], q[1], clamp((y - p[0]) / (q[0] - p[0] || 1), 0, 1)); } return Y[Y.length - 1][1]; }; const f = (t, y) => { const e = ins(clamp(y, ya, yb)); return [-re * (HW(y) + off), y, -lerp(a + e, b - e, t)]; }; surf(f, [0, 1], Y.map(p => p[0]), inn, cell && ((u, v) => [lerp(cell[0], cell[2], re > 0 ? 1 - u : u), lerp(cell[1], cell[3], (Y[Math.round(v * (Y.length - 1))][0] - ya) / (yb - ya))])); };
  const bild = (cell, e = 0, r = .4) => g.set('#ffffff', r, 0, e);

  F.mod.forEach((m, mi) => {
    g.bone = mi; const vorn = mi === 0, hint = mi === nM - 1, sa = vorn ? KL : m.a, sb = hint ? m.b - KL : m.b, leaf = nM + mi * 2;
    for (const re of [1, -1]) {
      // Wand, unten über den Drehgestellen ausgespart
      const cut = [sa, sb]; for (const b of m.dg) cut.push(b - 1.42, b + 1.42); cut.sort((a, b) => a - b);
      baender(F.schurz, yT, (a, b) => surf(seite(re), [sa, sb], rows(a, b, YS), inn)); for (let i = 0; i < cut.length - 1; i += 2) if (cut[i + 1] > cut[i] + .02) baender(y0, F.schurz, (a, b) => surf(seite(re), [cut[i], cut[i + 1]], rows(a, b, YS), inn));
      const tl = re > 0 && m.tuer, t1 = re > 0 && m.tuer1;
      const zweifl = (a, b, n) => { // Tür: Innenraum als Bild, davor die Flügel an eigenen Knochen
        bild(U.innen, .6, .6); tafel(re, a, b, .3, 2.68, .02, .0105, U.innen, 0); mat('schwarz'); if (nah && !F.rot) tafel(re, a - .03, b + .03, .27, .31, .01, .02, null, 0);
        const w = (b - a) / n; for (let k = 0; k < n; k++) { const p = a + w * k, q = p + w; g.bone = leaf + (n === 1 ? 1 : k); const o = .016;
          if (F.rot) { if (nah) baender(.3, 2.74, (lo, hi) => surf(seite(re, o), [p + .012, q - .012], rows(lo, hi, [2.4]), inn)); else { mat('orange'); surf(seite(re, o), [p, q], [1.27, 2.74], inn); mat('weiss'); surf(seite(re, o), [p, q], [.62, 1.27], inn); } mat('schwarz'); tafel(re, p + .1, q - .1, .66, 2.52, .05, o + .006); mat('glas'); tafel(re, p + .15, q - .15, .72, 2.46, .04, o + .012); }
          else { mat('schwarz'); tafel(re, p + .008, q - .008, .3, 2.66, .03, o); mat('glas'); tafel(re, p + .07, q - .07, .42, 1.27, .05, o + .008); tafel(re, p + .07, q - .07, 1.31, 2.56, .05, o + .008); if (nah) { mat('griff'); const h = n === 1 ? q - .1 : k ? p + .06 : q - .06; tafel(re, h - .014, h + .014, 1.15, 2.4, .012, o + .03, null, 2); } }
          if (nah && n > 1) { bild(U.pikto); const c = U.pikto, h = (c[2] - c[0]) / 2; tafel(re, p + w / 2 - .17, p + w / 2 + .17, .74, 1.14, .01, o + .016, [c[0] + h * k, c[1], c[0] + h * (k + 1), c[3]], 0); } }
        g.bone = mi; if (nah && !F.rot) { mat('led'); tafel(re, a + .2, b - .2, 2.7, 2.715, .005, .02, null, 0); }
      };
      if (F.rot) { // Einzelfenster im orangen Band
        const X = [...m.fen]; if (!tl && m.tuer) X.push(m.tuer); if (!t1 && m.tuer1 && !vorn) X.push(m.tuer1);
        for (const [a, b] of X) { mat('schwarz'); tafel(re, a, b, 1.34, 2.72, .07, .008); mat('glas'); tafel(re, a + .05, b - .05, 1.39, 2.67, .04, .014); if (nah && b - a > 1.2) { mat('schwarz'); tafel(re, a + .05, b - .05, 2.14, 2.17, .01, .02, null, 0); } }
        if (tl) zweifl(...tl, 2); if (t1) zweifl(...t1, 1); if (nah) { bild(U.logo); if (vorn) tafel(re, KL + 1.35, KL + 2.35, 2.81, 3.0, .01, .006, U.logo, 0); bild(U.n14); g.mt[3] = 3; tafel(re, sa + 2.7, sa + 3.15, 2.83, 2.98, .01, .006, U.n14, 0); mat('fugeW'); if (sb - sa > 5) for (const s of [sa + 1.2, sb - 2.4]) tafel(re, s, s + .012, .64, 1.25, .004, .003, null, 0); mat('orange'); for (const s of [sa + 1.0, sb - 1.0]) tafel(re, s, s + .08, .95, 1.03, .035, .012, null, 3); }
      } else { // durchgehendes schwarzes Band
        mat('schwarz'); tafel(re, ...m.band, .88, 2.88, .13, .006); for (const [a, b, z] of m.fen) { if (nah) { mat('stahl'); tafel(re, a, b, 1.15, 2.6, .06, .01); } mat('glas'); tafel(re, a + .03, b - .03, 1.18, 2.57, .05, .015); if (z && nah) { bild(U.ziel, 6); g.mt[3] = 2; tafel(re, (a + b) / 2 - .7, (a + b) / 2 + .7, 2.64, 2.83, .01, .013, U.ziel, 0); } if (nah && b - a > 2) { mat('schwarz'); tafel(re, a + .1, a + .4, 2.66, 2.8, .01, .013, null, 0); } }
        if (tl) zweifl(...tl, 2); else if (m.tuer) { mat('glas'); tafel(re, m.tuer[0] + .05, m.tuer[1] - .05, 1.18, 2.57, .05, .015); } if (t1) zweifl(...t1, 1);
        if (nah) { mat('fuge'); for (const b of m.dg) { for (const x of [-1.4, 0, 1.4]) tafel(re, b + x - .006, b + x + .006, .52, .82, .004, .003, null, 0); tafel(re, b - 1.4, b + 1.4, .82, .832, .004, .003, null, 0); mat('schwarz'); for (const x of [-.3, .22]) tafel(re, b + x, b + x + .1, .72, .8, .01, .004, null, 0); mat('fuge'); } for (let s = sa + 1.9; s < sb - .8; s += 1.95) tafel(re, s, s + .01, 3.06, 3.36, .004, .003, null, 0); tafel(re, sa, sb, 3.052, 3.064, .004, .003, null, 0); mat('blink'); tafel(re, sa + .35, sa + .42, .7, .77, .03, .01, null, 3); }
        if (nah && m.gitter) { mat('schwarz'); const [a, b] = m.gitter; for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const s = lerp(a, b, i / 9); tafel(re, s, s + .085, 3.12 + j * .06, 3.155 + j * .06, .01, .004, null, 0); } }
      }
      // Drehgestell
      for (const b of m.dg) { mat('unten'); surf((s, y) => [-re * 1.08, y, -s], [b - 1.42, b + 1.42], [.3, F.schurz + .02], inn); if (nah) { for (const e of [-.9, .9]) { mat('stahl'); g.lathe([[0, -.05], [.12, -.05], [.27, 0], [.33, 0], [.33, .1]].reverse(), 12, rad(re, b + e)); } mat('unten'); g.box(-re * 1.06, .36, -b, .1, .16, 1.5); g.box(-re * 1.0, .22, -b, .12, .1, .9); mat('stahl'); g.box(-re * 1.1, .33, -b - .9, .05, .2, .2).box(-re * 1.1, .33, -b + .9, .05, .2, .2); } }
    }
    // Boden, Dach, Stirnwände
    mat('unten'); surf((s, x) => [x, y0 + .02, -s], [sa, sb], [-1.15, 1.15], () => [0, 3, 0]); const wT = HW(yT); mat(F.dach); surf((s, x) => [x, yT + .03 * (1 - (x / wT) ** 2), -s], [sa, sb], nah ? [-wT, -wT / 2, 0, wT / 2, wT] : [-wT, 0, wT], p => [p[0], 0, p[2]]);
    for (const [s, ok] of [[m.a, vorn], [m.b, hint]]) if (!ok) { mat('unten'); surf((x, y) => [x * HW(y), y, -s], [-1, 1], rows(y0, yT, YS), () => [0, 1.7, -(m.a + m.b) / 2]); }
    if (m.haube) { mat('blau'); const [a, b] = m.haube, h = .24; for (const re of [1, -1]) surf((s, t) => [-re * lerp(1.0, .93, t), yT - .06 + (h + .06) * t * clamp((s - a) / .9 + .02, 0, 1), -s], [a, a + .9, b], [0, 1], inn); }
    for (const [a, b, w, h] of m.dach) { mat(F.rot ? 'teil' : F.dt); g.box(0, yT + h / 2 - .02, -(a + b) / 2, w, h, b - a, nah ? .04 : 0); if (nah && b - a > 1.6) { mat('kohle'); for (const e of [-.5, .5]) g.tube([0, yT + h - .03, -(a + b) / 2 - e], [0, yT + h - .005, -(a + b) / 2 - e], .3, undefined, 16); } }
    if (m.strom) stromab(m.strom);
    // Köpfe
    for (const [an, bugs] of [[vorn, 1], [hint, 0]]) if (an) kopf(bugs);
    // Balg zur nächsten Einheit: Gewicht läuft von einem Teil zum anderen
    if (!hint) { const a = m.b, b = F.mod[mi + 1].a, n = nah ? 10 : 1, ring = (nah ? [.34, .8, 1.7, 2.6, 2.95, 3.1, 3.2, 3.27] : [.34, 3.0, 3.27]).map(y => [HW(y) - .05, y]), R = [...ring.map(([x, y]) => [-x, y]), ...ring.slice().reverse()], k0 = g.p.length / 3; mat(F.rot ? 'teil' : 'balg'); g.mt[0] = .85; if (F.rot) g.set('#8d9092', .8);
      for (let j = 0; j <= n; j++) for (let i = 0; i < R.length; i++) { const e = n > 1 && j % 2 ? .05 : 0, [x, y] = R[i], sx = Math.sign(x); const v = g.vert(x - sx * e, y - (y > 3.05 ? e : 0), -lerp(a, b, j / n), y > 3.15 ? sx * .4 : sx, y > 3.15 ? .9 : 0, n > 1 ? (j % 2 ? 0 : 0) : 0, .002, .002, e ? .45 : 1), t = j / n; g.si[v * 4] = mi; g.si[v * 4 + 1] = mi + 1; g.sw[v * 4] = 1 - t; g.sw[v * 4 + 1] = t; }
      const N = R.length; for (let j = 0; j < n; j++) for (let i = 0; i < N - 1; i++) { const p = k0 + j * N + i, q = p + 1, r = p + N, s = r + 1; g.i.push(p, q, s, p, s, r); } }
  });
  function rad(re, s) { const G = g.M.clone(); G.makeRotationZ(re * PI / 2); G.setPosition(-re * .52, .325, -s); return G; }
  function kopf(z) { // z: 1 Bug, 0 Heck
    const sp = s => z ? -s : -(L - s), tab = new Map();
    const pkt = (c, y) => { const f = kurve(F.bug, y), a = clamp(Math.abs(c), 0, 1) * PI / 2, re = c < 0 ? -1 : 1; return [KL - (KL - f) * Math.pow(K(a), 2 / F.ex[0]), re * HW(y) * Math.pow(S(a), 2 / F.ex[1])]; };
    const T = y => { const q = Math.round(y * 50); let t = tab.get(q); if (!t) { t = [0]; let p = pkt(0, q / 50); for (let i = 1; i <= 60; i++) { const n = pkt(i / 60, q / 50); t.push(t[i - 1] + Math.hypot(n[0] - p[0], n[1] - p[1])); p = n; } tab.set(q, t); } return t; };
    const cv = (u, y) => { const t = T(y), a = Math.abs(u); if (a >= t[60]) return null; let i = 1; while (t[i] < a) i++; return Math.sign(u) * (i - 1 + (a - t[i - 1]) / (t[i] - t[i - 1] || 1)) / 60; };
    const at = (u, y) => { const c = cv(u, y); let s, l; if (c === null) { s = KL + Math.abs(u) - T(y)[60]; l = Math.sign(u) * HW(y); } else [s, l] = pkt(c, y); return [-l, y, sp(s)]; };
    const I = () => [0, 1.7, sp(KL + .3)], cs = nah ? 10 : 4, us = []; for (let i = -cs; i <= cs; i++) us.push(i / cs); const yh = nah ? [.32, .45, .57, .7, .83, .98, 1.2, 1.6, 2.1, 2.7, 3.03, 3.12, 3.2, 3.28, 3.34, 3.39] : [.45, .7, .88, 1.05, 1.25, 1.6, 2.6, 3.05, 3.25, 3.38];
    baender(y0, yT, (a, b) => surf((c, y) => { const [s, l] = pkt(clamp(c, -1, 1), y); return [-l, y, sp(s)]; }, us, rows(a, b, yh), I));
    mat(F.dach); surf((c, t) => { const [s, l] = pkt(clamp(c, -1, 1), yT); return [-l * t, yT + .03 * (1 - t * t), sp(lerp(KL, s, t))]; }, us, nah ? [0, .5, 1] : [0, 1], p => [p[0], 0, p[2]]); mat('unten'); surf((c, t) => { const [s, l] = pkt(clamp(c, -1, 1), y0); return [-l * t, y0 + .01, sp(lerp(KL, s, t))]; }, us, [0, 1], () => [0, 4, 0]);
    // Fläche auf dem Kopf: Zeilen [y, u links, u rechts], Abstand entlang der Normalen
    const auf = (Y, off, nu, uv) => { if (!nah) off = off * 3 + .02; const a = Y[0][0], b = Y[Y.length - 1][0], kn = (y, k) => { for (let i = 1; i < Y.length; i++) if (y <= Y[i][0]) { const p = Y[i - 1], q = Y[i]; return lerp(p[k], q[k], clamp((y - p[0]) / (q[0] - p[0] || 1), 0, 1)); } return Y[Y.length - 1][k]; };
      const f = (t, y) => { const yy = clamp(y, a, b), u = lerp(kn(yy, 1), kn(yy, 2), clamp(t, 0, 1)), e = .01, p = at(u, y), A = at(u + e, y), B = at(u - e, y), C = at(u, y + e), D = at(u, y - e), x = [A[0] - B[0], A[1] - B[1], A[2] - B[2]], w = [C[0] - D[0], C[1] - D[1], C[2] - D[2]]; let n = [x[1] * w[2] - x[2] * w[1], x[2] * w[0] - x[0] * w[2], x[0] * w[1] - x[1] * w[0]]; const l = Math.hypot(...n) || 1, i = I(), sg = n[0] * (p[0] - i[0]) + n[1] * (p[1] - i[1]) * .2 + n[2] * (p[2] - i[2]) < 0 ? -1 : 1; return p.map((v, k) => v + n[k] / l * sg * off); };
      const ts = []; for (let i = 0; i <= nu; i++) ts.push(i / nu); surf(f, ts, Y.map(p => p[0]), I, uv && ((u, v) => { const t = z ? u : u, vy = (Y[Math.round(v * (Y.length - 1))][0] - a) / (b - a); return [lerp(uv[0], uv[2], z ? 1 - t : t), lerp(uv[1], uv[3], vy)]; })); };
    const eck = (u0, u1, a, b, r = .03) => { if (!nah) return [[a, u0, u1], [b, u0, u1]]; const Y = [], n = 3; for (let i = 0; i <= n; i++) { const t = i / n * PI / 2; Y.push([a + r - r * K(t), u0 + r - r * S(t), u1 - r + r * S(t)]); } for (let i = n; i >= 0; i--) { const t = i / n * PI / 2; Y.push([b - r + r * K(t), u0 + r - r * S(t), u1 - r + r * S(t)]); } return Y; };
    const sym = P => P.map(([y, w]) => [y, -w, w]), dicht = (Y, st = .16) => { const o = [Y[0]]; for (let i = 1; i < Y.length; i++) { const p = Y[i - 1], q = Y[i], n = Math.max(1, Math.round((q[0] - p[0]) / (nah ? st : .45))); for (let k = 1; k <= n; k++) o.push(p.map((v, j) => lerp(v, q[j], k / n))); } return o; }, N = nah ? 12 : 6, paar = (Y, off, nu) => { auf(Y, off, nu); auf(Y.map(([y, a, b]) => [y, -b, -a]), off, nu); };
    const sE = s => T(1.6)[60] + s - KL, zi = Y => { bild(U.ziel, 6); g.mt[3] = 2; auf(Y, .026, 8, U.ziel); };
    if (!F.rot) {
      mat('schwarz'); auf(dicht(sym(nah ? [[.86, .3], [.885, .52], [.93, .7], [1, .84], [1.1, .95], [1.22, 1.02], [1.5, 1.06], [2.6, 1.02], [3.0, .97], [3.13, .9], [3.21, .78], [3.26, .6], [3.285, .4]] : [[.88, .5], [1.2, 1.02], [2.8, 1], [3.27, .7]])), .012, N);
      mat('nase'); auf(dicht(sym([[.89, .34], [.93, .6], [1, .77], [1.1, .89], [1.2, .95], [1.26, .97]])), .017, N); mat('glas'); g.mt[2] = .5; auf(dicht(sym([[1.42, .98], [1.5, 1.01], [2.6, .97], [2.8, .95]]), .2), .018, N); zi([[2.86, -.6, .6], [3.04, -.6, .6]]);
      if (nah) { bild(U.logoW); auf([[.93, -.3, .3], [1.09, -.3, .3]], .024, 8, U.logoW); bild(U.n15); g.mt[3] = 3; auf([[1.29, z ? .52 : -.86, z ? .86 : -.52], [1.4, z ? .52 : -.86, z ? .86 : -.52]], .024, 4, U.n15); mat(z ? 'licht' : 'rueck'); for (const q of [-.15, -.05, .05, .15]) auf(eck(q - .03, q + .03, 3.12, 3.175, .025), .022, 1); mat('kohle'); auf([[.36, -.55, .55], [.37, -.55, .55]], .004, 8); g.set('#1b1d1f', .5); paar([[.36, .78, .84], [.42, .78, .84]], .01, 2); if (z) for (const [a, b] of [[[.12, 1.5], [-.32, 2.25]], [[-.32, 1.5], [-.3, 2.3]]]) g.tube(at(a[0], a[1]).map((v, k) => v + (k === 2 ? .045 : 0)), at(b[0], b[1]).map((v, k) => v + (k === 2 ? .045 : 0)), .012, undefined, 5); }
      mat(z ? 'licht' : 'rueck'); if (nah) { paar([[1.02, .54, .85], [1.06, .53, .88]], .024, 5); paar([[1.06, .82, .88], [1.22, .91, .955]], .024, 1); paar([[1.06, .53, .57], [1.13, .505, .545]], .024, 1); paar([[1.075, .6, .78], [1.12, .6, .8]], .023, 3); } else paar([[1.03, .54, .88], [1.17, .54, .92]], .024, 2);
      // Fahrerfenster hinter der gelben Säule, dahinter die Fahrertür
      const e = sE(z ? 1.78 : 1.42), d0 = z ? 1.8 : 1.45, d1 = z ? 2.52 : 2.37; mat('schwarz'); paar(dicht(nah ? [[.83, e - .42, e], [.93, e - .78, e], [1.02, 1.36, e], [1.12, 1.31, e], [2.75, 1.27, e], [2.84, 1.3, e], [2.88, 1.36, e]] : [[.9, e - .6, e], [1.05, 1.34, e], [2.87, 1.3, e]], .22), .008, nah ? 7 : 3); mat('glas'); paar(dicht([[1.3, 1.37, e - .04], [2.5, 1.33, e - .04], [2.56, 1.38, e - .06]], .25), .015, nah ? 6 : 2);
      const zs = s => z ? s : L - s; for (const re of [1, -1]) { if (!z && re > 0) continue; const a = Math.min(zs(d0), zs(d1)), b = Math.max(zs(d0), zs(d1)); mat('schwarz'); tafel(re, a, b, .82, 2.88, .1, .007); if (nah) { mat('stahl'); tafel(re, a + .13, b - .13, .92, 2.68, .06, .011); mat('schwarz'); tafel(re, a + .145, b - .145, .935, 2.665, .05, .014); } mat('glas'); tafel(re, a + .2, b - .2, 1.35, 2.5, .05, .018); if (nah && z) { bild(U.stadler); tafel(re, 1.35 + .75, 1.35 + 1.35, .36, .45, .01, .006, U.stadler, 0); } }
      if (nah && z) for (const s of [1, -1]) { const p = at(s * 1.75, 2.68); mat('schwarz'); g.box(p[0] - s * .07, p[1], p[2], .12, .16, .1, .03); }
    } else {
      const bei = F.bei; if (nah && !bei) { mat('silber'); auf(dicht(sym([[.68, .98], [.95, 1.0], [1.27, .99]]), .15), .004, N); }
      mat('weiss'); if (!bei) auf(dicht(sym([[1.2, .99], [1.3, .985], [1.36, .8], [1.42, .4], [1.435, .12]]), .05), .012, N); mat('schwarz'); auf(dicht(sym([[1.29, .99], [2.72, .92], [2.79, .86]]), .2), .009, N); mat('glas'); g.mt[2] = .5; auf(dicht(sym([[1.35, .95], [2.5, .89]]), .2), .0115, N);
      if (!bei) { mat('weiss'); auf(dicht(sym([[1.24, 1.0], [1.3, .992], [1.36, .8], [1.42, .45], [1.44, .15]]), .05), .02, N); } zi([[2.52, -.62, .62], [2.7, -.62, .62]]);
      if (nah) { mat('fugeW'); auf([[.685, -1, 1], [.697, -1, 1]], .006, N); auf([[.93, -.98, .98], [.942, -.98, .98]], .008, N); bild(U.n14); g.mt[3] = 3; auf([[.79, z ? .62 : -.94, z ? .94 : -.62], [.9, z ? .62 : -.94, z ? .94 : -.62]], .012, 4, U.n14); mat('licht'); auf(eck(-.05, .05, 3.13, 3.22, .045), .012, 2); g.set('#8d9294', .3); paar(eck(.8, .94, .4, .5, .045), .012, 3); }
      // Leuchten: dunkle Schale, darin Lampen
      mat('kohle'); paar(nah ? [[.95, .6, .94], [.98, .545, .955], [1.04, .52, .965], [1.12, .56, .97], [1.18, .66, .97], [1.22, .84, .96]] : [[.96, .56, .96], [1.2, .7, .96]], .016, 6); mat(z ? 'licht' : 'rueck'); paar(eck(.57, .7, .97, 1.1, .06), .024, 3); if (nah) { mat(z ? 'silber' : 'rueck'); paar(eck(.72, .84, .97, 1.09, .058), .024, 3); mat('blink'); paar(eck(.82, .93, 1.09, 1.19, .05), .024, 3); }
      const e = sE(1.42); mat('schwarz'); paar(dicht([[1.33, 1.12, e], [2.7, 1.08, e], [2.76, 1.13, e - .04]], .25), .008, nah ? 7 : 2); mat('glas'); paar(dicht([[1.38, 1.18, e - .06], [2.66, 1.14, e - .06]], .25), .014, nah ? 6 : 2);
      if (z && !bei) { const p = at(1.12, 2.86), q = [p[0] - .3, 2.7, p[2] + .06]; mat('schwarz'); g.curve([[p[0] + .04, 2.92, p[2]], [p[0] - .16, 2.95, p[2] + .04], [q[0], 2.86, q[2]], q], .04, nah ? 7 : 3, nah ? 8 : 2); g.box(q[0], 2.42, q[2], .22, .56, .16, nah ? .05 : 0); if (nah) { g.set('#d8ea2a', .5, 0, 0); const k = g.p.length / 3; g.vert(q[0] - .09, 2.46, q[2] + .083, 0, 0, 1); g.vert(q[0] + .09, 2.46, q[2] + .083, 0, 0, 1); g.vert(q[0], 2.26, q[2] + .083, 0, 0, 1); g.i.push(k + 2, k + 1, k); } mat('silber'); if (nah) g.tube([-.45, yT, -1.6], [-.45, yT + .3, -1.6], .06, .05, 10); }
      if (!z || bei) { mat('unten'); g.box(0, .42, sp(-.02), .34, .16, .22, nah ? .03 : 0); }
    }
  }
  function stromab(s) { // Einholmstromabnehmer, Schleifleiste auf 5,46 m
    const p = (a, y, x = 0) => [x, y, -(s + a)], h = yT + (F.rot ? .1 : 0), n = nah ? 7 : 3; mat('stahl'); g.box(0, h + .12, -s, 1.0, .07, 1.3, nah ? .02 : 0); if (nah) { mat('isol'); for (const e of [-1, 1]) for (const q of [-.5, .5]) g.tube(p(q, h - .02, e * .4), p(q, h + .1, e * .4), .035, undefined, 8); }
    const ky = 4.28, kx = -1.05; mat('kohle'); g.tube(p(-.3 + .4, h + .16), p(kx, ky), .05, .035, n); if (nah) { g.tube(p(.3, h + .16, .1), p(kx + .1, ky - .06, .05), .014, undefined, 5); mat('stahl'); g.tube(p(kx, ky, -.16), p(kx, ky, .16), .035, undefined, 8); } mat('stahl');
    for (const e of [-1, 1]) { g.tube(p(kx, ky, e * .14), p(.7, 5.36, e * .36), .024, .018, nah ? 6 : 3); if (nah) g.tube(p(kx + .55, lerp(ky, 5.36, .32), e * .21), p(kx + .55, lerp(ky, 5.36, .32), -e * .02), .012, undefined, 5); }
    mat('kohle'); for (const q of nah ? [-.17, .17] : [0]) g.curve([p(.7 + q, 5.26, -.9), p(.7 + q, 5.41, -.7), p(.7 + q, 5.455, -.45), p(.7 + q, 5.46, 0), p(.7 + q, 5.455, .45), p(.7 + q, 5.41, .7), p(.7 + q, 5.26, .9)], .02, nah ? 6 : 3, nah ? 16 : 6); if (nah) for (const e of [-.36, .36]) g.tube(p(.5, 5.4, e), p(.9, 5.4, e), .013, undefined, 5);
  }
  return g;
}
