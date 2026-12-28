// Durchgänge und Brückenhäuser: Wo ein Weg wirklich durch ein Haus führt, bekommen die Wände eine Öffnung und das Haus einen Gang.
// Läuft im Worker, einmal je Kachel, bevor die Häuser gezeichnet werden. Das Raster (raster.js) öffnet dieselben Stellen für die Fahrt
import { fill, laeufe, durchfahrten, MAUERN } from './raster.js';
// Häuser, die als Ganzes über dem Weg schweben, nach OpenStreetMap (building=bridge, min_level, min_height): Welt x, z, lichte Höhe in m
export const HEBEN = [[-105.9, -322.9, 4.6], [-41, -336.7, 4.6], [284.2, -254.8, 8], [-934.7, 894.7, 3.4], [-596.7, -1469.5, 3.4],
  [1587.2, -2658.2, 3], [1587.1, -2660.8, 3], [1587.3, -2655.8, 3], [1546.8, -2656.2, 3], [1546.6, -2658.7, 3], [1546.9, -2653.7, 3], [1506.3, -2654.1, 3], [1506.2, -2656.6, 3], [1506.5, -2651.6, 3]];
const inP = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) != (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
// d: Kachel, H(x, z): Gelände in Kachelmetern, sample: Wegpunkte im festen Abstand, Q: Teiler der Wegdaten
export function oeffnen(d, cx, cz, H, sample, Q, S) {
  if (d.auf) return; d.auf = []; const ox = cx * S, oz = cz * S, plan = b => b.F.map(f => f.map(i => [(b.x + b.v[i * 3]) / 10, (b.z + b.v[i * 3 + 1]) / 10])), V = r => r.map(p => ({ x: p[0], y: p[1] }));
  for (const [x, z, u] of HEBEN) { const X = x - ox, Z = z - oz; if (X < -40 || Z < -40 || X > S + 40 || Z > S + 40) continue; for (const b of d.b) if (b.F && plan(b).some(r => inP(r, X, Z))) b.u = u; }
  const R = new Uint8Array(S * S), wege = []; for (const b of d.b) if (b.s != 15 && !b.u && !b.b) { if (b.F) for (const r of plan(b)) fill(R, [V(r)], 255, S); else fill(R, b.r.map(r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push({ x: r[i] / Q, y: r[i + 1] / Q }); return o; }), 255, S); }
  const haus = (x, z) => { x |= 0; z |= 0; return x < 0 || z < 0 || x >= S || z >= S || R[z * S + x] == 255; };
  for (const n of d.n) {
    if (n[4] || n[1] == 'R' || n[1] == 'T') continue; const P = sample(n[8], .8), hw = Math.max(1, Math.min(3.2, n[2] / Q / 2)) + .25, hoch = '1234m'.includes(n[1]) || n[2] / Q > 4 ? 3.6 : 2.8;
    for (const [i, j] of laeufe(R, P, S, n[2] / Q)) { const a = Math.max(0, i - 4), p = P.slice(a, j + 5), m = P[i + j >> 1]; if (p.length < 2 || MAUERN.some(M => inP(M.map(q => [q.x, q.y]), m[0] + ox, m[1] + oz))) continue;  wege.push({ p, hw, hoch }); }
  }
  for (const g of durchfahrten(d)) for (const [i, j] of laeufe(R, g.p, S, g.w, true)) { const m = g.p[i + j >> 1], a = Math.max(0, i - 4), p = g.p.slice(a, j + 5); if (p.length < 2 || MAUERN.some(M => inP(M.map(q => [q.x, q.y]), m[0] + ox, m[1] + oz)) || wege.some(o => o.p.some(q => (q[0] - m[0]) ** 2 + (q[1] - m[1]) ** 2 < 1.5))) continue; wege.push({ p, hw: Math.max(1, g.w / 2) + .1, hoch: g.hoch }); }
  if (!wege.length) return; const at = (x, z) => x >= 0 && z >= 0 && x < S && z < S && haus(x, z);
  for (const w of wege) { w.y = w.p.map(q => H(q[0], q[1]) + w.hoch); w.bb = [Math.min(...w.p.map(q => q[0])) - 1, Math.max(...w.p.map(q => q[0])) + 1, Math.min(...w.p.map(q => q[1])) - 1, Math.max(...w.p.map(q => q[1])) + 1]; }
  // Hausecke mitten im Gang: dort läuft die Öffnung um die Ecke weiter, eine Laibung stünde als freie Platte im Weg
  const mitten = q => wege.some(w => q[0] > w.bb[0] && q[0] < w.bb[1] && q[1] > w.bb[2] && q[1] < w.bb[3] && w.p.some((a, k) => { const c = w.p[k + 1]; if (!c) return false; const x = c[0] - a[0], z = c[1] - a[1], l = x * x + z * z || 1, t = ((q[0] - a[0]) * x + (q[1] - a[1]) * z) / l; return t >= 0 && t <= 1 && Math.abs((q[0] - a[0]) * z - (q[1] - a[1]) * x) / Math.sqrt(l) < w.hw - .35; }));
  for (const b of d.b) { if (!b.F || b.s == 15 || b.u || !b.W.length) continue;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < b.v.length; i += 3) { const x = (b.x + b.v[i]) / 10, z = (b.z + b.v[i + 1]) / 10; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    const W = wege.filter(w => w.bb[1] > x0 && w.bb[0] < x1 && w.bb[3] > z0 && w.bb[2] < z1); if (!W.length) continue; const neu = [], ph = [], lage = [], base = b.y / 10; let n = 0;
    const pt = i => [(b.x + b.v[i * 3]) / 10, (b.z + b.v[i * 3 + 1]) / 10, b.v[i * 3 + 2]];
    b.W.forEach((I, wi) => {
      const foto = b.ph && b.ph.includes(wi), T = I.slice(1).map(i => [i, ...pt(i)]), A = T[0], B = T[T.length - 1], dx = B[1] - A[1], dz = B[2] - A[2], l = Math.hypot(dx, dz), cuts = [];
      if (l > .3) for (const w of W) for (let k = 0; k + 1 < w.p.length; k++) {
        const a = w.p[k], c = w.p[k + 1], ex = c[0] - a[0], ez = c[1] - a[1], q = dx * ez - dz * ex; if (Math.abs(q) < 1e-6) continue; const t = ((a[0] - A[1]) * ez - (a[1] - A[2]) * ex) / q, s = ((a[0] - A[1]) * dz - (a[1] - A[2]) * dx) / q, sn = Math.abs(q) / l / (Math.hypot(ex, ez) || 1); if (s < 0 || s >= 1 || sn < .3) continue;
        const h = w.hw / sn / l; if (t < -h || t > 1 + h) continue; cuts.push([Math.max(0, t - h) * l, Math.min(1, t + h) * l, w.y[k], q > 0 ? ex : -ex, q > 0 ? ez : -ez]);
      }
      if (!cuts.length) { lage.push([wi, neu.length, 0, 1e9]); if (foto) ph.push(neu.length); neu.push(I); return; }
      n++; cuts.sort((a, b) => a[0] - b[0]); const M = []; for (const c of cuts) { const o = M[M.length - 1]; if (o && c[0] < o[1] + .3) { o[1] = Math.max(o[1], c[1]); o[2] = Math.max(o[2], c[2]); } else M.push(c.slice()); } if (M[0][0] < .3) M[0][0] = 0; if (M[M.length - 1][1] > l - .3) M[M.length - 1][1] = l;
      if (!I[0]) for (const s of d.nm || []) { if (s[9] == 6) continue; // Läden rücken neben die Durchfahrt, sonst stünde das Schaufenster davor
        const X = s[0] / Q - A[1], Z = s[1] / Q - A[2], ux = dx / l, uz = dz / l, g = s[5] / 20; if (Math.abs(X * uz - Z * ux) > .9) continue; const m = X * ux + Z * uz; let a = Math.max(.1, m - g), c = Math.min(l - .1, m + g); if (c - a < .5) continue;
        let treffer = false; for (const o of M) if (o[0] - .15 < c && o[1] + .15 > a) { treffer = true; if (o[0] - .15 - a > c - o[1] - .15) c = o[0] - .15; else a = o[1] + .15; } if (!treffer) continue; if (c - a < 1.8) { s.weg = 1; continue; } const v = (a + c) / 2 - m; s[0] += ux * v * Q; s[1] += uz * v * Q; s[5] = (c - a) * 10;
      }
      const D = T.map(p => Math.hypot(p[1] - A[1], p[2] - A[2])), idx = [], eck = s => { for (let i = 0; i < D.length; i++) if (Math.abs(D[i] - s) < .02) return [T[i][0], i]; let i = 0; while (i < D.length - 2 && D[i + 1] < s) i++; const t = (s - D[i]) / (D[i + 1] - D[i] || 1), p = b.v.length / 3, u = T[i][0] * 3, v = T[i + 1][0] * 3; for (let k = 0; k < 3; k++) b.v.push(b.v[u + k] + (b.v[v + k] - b.v[u + k]) * t); return [p, i + .5]; };
      const teil = (s0, s1, tief) => { if (s1 - s0 < .02) return; const [a, i] = eck(s0), [c, j] = eck(s1), o = [tief, a]; for (let k = Math.floor(i) + 1; k < j; k++) o.push(T[k][0]); o.push(c); for (let k = 1; k + 1 < o.length; k++) { const m = Math.min(T.length - 2, Math.floor(i) + k - 1); (b.kn ||= []).push([o[k] * 4096 + o[k + 1], T[m][0] * 4096 + T[m + 1][0]]); } lage.push([wi, neu.length, s0, s1, tief > I[0]]); if (foto) ph.push(neu.length); neu.push(o); };
      let s = 0; const top = Math.min(...T.map(p => p[3])); for (const [a, c, y, ex, ez] of M) { teil(s, a, I[0]); teil(a, c, Math.max(1, I[0], Math.min(top - 2, (y - base) * 10))); s = c; if (I[0]) continue; // Laibung vom Mauerrand bis in den Gang
        const L = (q, k, u) => [q[0] + e * k, u, q[1] + f * k], g = Math.hypot(ex, ez) || 1, e = ex / g, f = ez / g, p0 = [A[1] + dx / l * a, A[2] + dz / l * a], p1 = [A[1] + dx / l * c, A[2] + dz / l * c]; for (const [q, v] of [[p0, 1], [p1, -1]]) { if (mitten(q)) continue; const u = H(q[0], q[1]) - .3; d.auf.push([...L(q, 0, u), ...L(q, 1.6, u), ...L(q, 1.6, y), ...L(q, 0, y), dx / l * v, dz / l * v]); } d.auf.push([...L(p0, 0, y), ...L(p1, 0, y), ...L(p1, 1.6, y), ...L(p0, 1.6, y)]);
        if (foto) (d.loch ||= []).push([...p0, ...p1, y]); } teil(s, l, I[0]);
    });
    if (n) { umlegen(b, lage); b.W = neu; if (b.ph) b.ph = ph; if (b.pw) b.pw = lage.filter(o => b.pw.includes(o[0]) && !o[4]).map(o => o[1]); if (b.ak) b.ak = Object.fromEntries(lage.filter(o => b.ak[o[0]] && !o[4]).map(o => [o[1], b.ak[o[0]]])); // Türen und Balkone auf die neuen Wandstücke umrechnen
      if (b.T) b.T = b.T.flatMap(t => { const o = lage.find(o => o[0] == t[0] && t[1] / 10 - .6 >= o[2] - .01 && t[1] / 10 + .6 <= o[3] + .01 && !o[4]); return o ? [[o[1], t[1] - o[2] * 10, ...t.slice(2)]] : []; });
      if (b.B) b.B = b.B.flatMap(t => { const o = lage.find(o => o[0] == t[0] && (t[1] - t[2] / 2) / 10 >= o[2] - .01 && (t[1] + t[2] / 2) / 10 <= o[3] + .01); return o ? [[o[1], t[1] - o[2] * 10, ...t.slice(2)]] : []; }); }
  }
  if (d.nm) d.nm = d.nm.filter(s => !s.weg);
  // Gänge: Seitenwände und Decke, offen, wo ein anderer Gang kreuzt
  const frei = (x, z, w) => wege.some(o => { if (o == w || o.bb[0] > x || o.bb[1] < x || o.bb[2] > z || o.bb[3] < z) return false; for (const q of o.p) if ((q[0] - x) ** 2 + (q[1] - z) ** 2 < (o.hw - .1) ** 2) return true; return false; });
  for (const w of wege) { const P = w.p, n = P.length, nr = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    for (let i = 0; i + 1 < n; i++) { const a = P[i], b = P[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!at(m[0], m[1])) continue; const e = (k, s) => [P[k][0] + nr[k][0] * w.hw * s, P[k][1] + nr[k][1] * w.hw * s], ya = H(a[0], a[1]), yb = H(b[0], b[1]), A = e(i, -1), B = e(i + 1, -1), C = e(i + 1, 1), D = e(i, 1); /* carree */ if (!cx && !cz && [A, B, C, D].some(([x, z]) => { const u = (x - 104) * .97757 - (z - 73.6) * .21061, v = (x - 104) * .21061 + (z - 73.6) * .97757; return u > -17.5 && u < -8 && v > -16.45 && v < -12 || u > -53 && u < -42 && v < -53 && v > -64 && (u < -48.9 || v < -60); })); else d.auf.push([A[0], w.y[i], A[1], B[0], w.y[i + 1], B[1], C[0], w.y[i + 1], C[1], D[0], w.y[i], D[1]]);
      for (const [p, q, s] of [[A, B, 1], [C, D, -1]]) { const x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, N = nr[i]; if (!at(x - N[0] * s * .4, z - N[1] * s * .4) || !at(x - N[0] * s * 1.2, z - N[1] * s * 1.2) || frei(x, z, w)) continue; const yp = s > 0 ? ya : yb, yq = s > 0 ? yb : ya, tp = s > 0 ? w.y[i] : w.y[i + 1], tq = s > 0 ? w.y[i + 1] : w.y[i]; d.auf.push([p[0], yp - .3, p[1], q[0], yq - .3, q[1], q[0], tq, q[1], p[0], tp, p[1], N[0] * s, N[1] * s]); } }
  }
}
/* Wandwerte umlegen (Paket balkone) */
// lage je Wandstück: [alte Wand, neue Wand, Anfang, Ende (m), über einer Durchfahrt]
function umlegen(b, lage) {
  const von = w => lage.filter(o => o[0] == w), stueck = (w, cm) => von(w).find(o => cm >= o[2] * 100 - 1 && cm <= o[3] * 100 + 1);
  if (b.bal) { const r = []; for (let i = 0; i < b.bal.length; i += 9) { const o = stueck(b.bal[i], b.bal[i + 2]); if (o) r.push(o[1], b.bal[i + 1], Math.round(b.bal[i + 2] - o[2] * 100), ...b.bal.slice(i + 3, i + 9)); } b.bal = r; b.geteilt = 1; }
  if (b.blo) b.blo = b.blo.flatMap(w => von(w).map(o => o[1]));
  if (b.ges) { const r = []; for (let i = 0; i < b.ges.length; i += 5) for (const o of von(b.ges[i])) r.push(o[1], ...b.ges.slice(i + 1, i + 5)); b.ges = r; }
  if (b.hn) { const r = []; for (let i = 0; i < b.hn.length; i += 3) { let g = null, gd = 1e9; const x = b.hn[i + 1] / 10; for (const o of von(b.hn[i])) if (!o[4] && o[3] - o[2] > 1.2) { const d = Math.max(o[2] - x, x - o[3], 0); if (d < gd) { gd = d; g = o; } } if (g) r.push(g[1], Math.round((Math.max(g[2], Math.min(g[3], x)) - g[2]) * 10), b.hn[i + 2]); } b.hn = r; }
  if (b.mf) b.mf = b.mf.flatMap(m => von(m[0]).map(o => { if (!o[2] && o[3] > 1e8) return [o[1], ...m.slice(1)];
    const s = o[2] * 100, e = o[3] * 100, r = m.slice(), mitte = (L, k, j) => { const a = []; for (let i = 0; i < (L || []).length; i += k) if (L[i + j] >= s && L[i + j] < e) { const t = L.slice(i, i + k); t[j] = Math.round(t[j] - s); a.push(...t); } return a; }, alle = L => (L || []).map((v, i) => i % 5 ? v : Math.round(v - s)); r[0] = o[1];
    const R = []; for (let i = 0; i < (m[6] || []).length; i += 7) { const t = m[6].slice(i, i + 7), c0 = Math.max(0, Math.ceil((s - t[3]) / t[4])), c1 = Math.min(t[1], Math.ceil((e - t[3]) / t[4])); if (c1 > c0) R.push(t[0], c1 - c0, t[2], Math.round(t[3] + c0 * t[4] - s), ...t.slice(4)); }
    r[6] = R; r[7] = mitte(m[7], 5, 1); if (m[8]) r[8] = alle(m[8]); if (m[9]) r[9] = mitte(m[9], 6, 0); if (m[10]) r[10] = mitte(m[10], 5, 0); if (m[11]) r[11] = alle(m[11]); if (m[12]) r[12] = m[12].map((v, i) => i && (i - 1) % 9 == 1 ? Math.round(v - s) : v); return r; }));
}
/* Ende umlegen */
