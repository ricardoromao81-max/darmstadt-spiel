// Belegung je Kachel (1 m): Häuser füllen, Durchgänge öffnen. Vom Worker und von city.js genutzt
export function fill(R, rings, val, N, hit) { // Even-Odd-Füllung. rings: [[{x, y}, ...], ...] in Kachelmetern. hit sammelt neu belegte Zellen
  let z0 = 1e9, z1 = -1e9; for (const r of rings) for (const p of r) { z0 = Math.min(z0, p.y); z1 = Math.max(z1, p.y); } const xs = [];
  for (let z = Math.max(0, Math.floor(z0)); z <= Math.min(N - 1, Math.ceil(z1)); z++) {
    const Z = z + .5; xs.length = 0; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i].y > Z) != (r[j].y > Z)) xs.push((r[j].x - r[i].x) * (Z - r[i].y) / (r[j].y - r[i].y) + r[i].x);
    xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) { const a = Math.max(0, Math.round(xs[k])), b = Math.min(N, Math.round(xs[k + 1])); if (b <= a) continue; if (hit) for (let i = z * N + a; i < z * N + b; i++) if (R[i] != 255) hit.add(i); R.fill(val, z * N + a, z * N + b); }
  }
}
// Echte Durchgänge: Abschnitte eines Wegs im Haus als [Anfang, Ende]. Ein Weg zählt nur dann, wenn er wirklich ins Haus führt (ringsum
// mindestens 2 m Haus) und auf mindestens der halben Strecke beidseits Haus hat, nicht wenn er an der Fassade entlangläuft.
// P: [[x, z], ...] im Abstand von höchstens 1 m, w: Breite. durch.js öffnet an denselben Stellen die Wände
// belegt: die Durchfahrt steht so in den Daten (Feld dg), dann zählt jeder Abschnitt im Haus
export function laeufe(R, P, N, w, belegt) {
  const haus = (x, z) => { x |= 0; z |= 0; return x < 0 || z < 0 || x >= N || z >= N || R[z * N + x] == 255; }, o = [], h = Math.max(1, Math.min(3.2, w / 2)) + .85; let a = -1, deep = false, beid = 0;
  const offen = p => { if (!p || p[0] < 0 || p[1] < 0 || p[0] >= N || p[1] >= N) return false; const v = R[(p[1] | 0) * N + (p[0] | 0)]; return v > 127 && v < 255; }; // ein Rest von wenigen Metern neben einem schon geöffneten Durchgang gehört dazu
  for (let i = 0; i <= P.length; i++) {
    const p = P[i]; if (!p || p[0] < 0 || p[1] < 0 || p[0] >= N || p[1] >= N || !haus(p[0], p[1])) { if (a >= 0 && (belegt || deep && beid * 2 >= i - a || i - a < 5 && (offen(P[a - 1]) || offen(p)))) o.push([a, i - 1]); a = -1; deep = false; beid = 0; continue; }
    if (a < 0) a = i; if (!deep) deep = haus(p[0] - 2, p[1]) && haus(p[0] + 2, p[1]) && haus(p[0], p[1] - 2) && haus(p[0], p[1] + 2);
    const u = P[Math.max(0, i - 1)], v = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, x = -(v[1] - u[1]) / l * h, z = (v[0] - u[0]) / l * h; if (haus(p[0] + x, p[1] + z) && haus(p[0] - x, p[1] - z)) beid++;
  }
  return o;
}
// Durchgänge im Raster öffnen. only begrenzt auf bestimmte Zellen
export function cut(R, pts, w, val, N, only, belegt) {
  const L = laeufe(R, pts, N, w, belegt), v = Math.max(1, w / 2); if (belegt) { for (const l of L) { l[0] = Math.max(0, l[0] - 2); l[1] = Math.min(pts.length - 1, l[1] + 2); } pts.forEach((p, i) => { if ((p[0] < 0 || p[1] < 0 || p[0] >= N || p[1] >= N) && p[0] > -v - 1 && p[1] > -v - 1 && p[0] < N + v + 1 && p[1] < N + v + 1) L.push([i, i]); }); } for (const [a, b] of L) for (let n = a; n <= b; n++) { const p = pts[n]; for (let i = -v; i <= v; i++) for (let j = -v; j <= v; j++) { const x = p[0] + i | 0, z = p[1] + j | 0; if (x < 0 || z < 0 || x >= N || z >= N) continue; const k = z * N + x; if (R[k] == 255 && (!only || only.has(k))) R[k] = val | 128; } }
  return L.length ? 1 : 0;
}
// Belegte Durchfahrten einer Kachel (Feld dg, aus hof/durchfahrten.py) in Metern: Linie im Abstand von höchstens 0,8 m, Tor mit Richtung
export function durchfahrten(d) {
  return (d.dg || []).map(g => { const p = [], T = []; for (let i = 4; i < g.length; i += 2) T.push([g[i] / 10, g[i + 1] / 10]); for (let i = 0; i + 1 < T.length; i++) { const a = T[i], b = T[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / .8)); for (let k = 0; k < n; k++) p.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } p.push(T[T.length - 1]); const a = T[Math.max(0, g[3] - 1)], b = T[Math.min(T.length - 1, g[3] + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p, w: g[0] / 10, hoch: g[1] / 10, tor: g[2], t: T[g[3]], r: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; });
}
// Rundes, das kein Haus ist, aber im Weg steht (Welt: x, z, Radius): Marktbrunnen, Marktstände, Weißer Turm
export const RUND = [[305.5, 56.3, 3.4], [312, 42.6, 1.6], [314, 44.3, 1.6], [321, 44.2, 1.6], [323, 46.2, 1.6], [179, 20, 3.4],
  [3.7, 206, .75], [4.4, 209.4, .75], [2.9, 202.6, .75], [37.6, 344, .75], [38.6, 349, .75], [36.2, 338, .75], [39.5, 353, .75], // Pflanzkästen Wilhelminenstraße
  [290.4, 62, 1.2], [293.3, 65.6, .9], [5.4, 142.7, 1.3], [188.6, -212.9, .3], [143.6, -203.4, .3]]; // Kübel am Markt, Treppenturm Luisencenter, Fahnenmasten am Museum
// Stützmauer der Terrasse am Ausstellungsgebäude (Welt)
const eck = (c, w, P) => P.map(([x, z]) => ({ x: c[0] + x * Math.cos(w) + z * Math.sin(w), y: c[1] - x * Math.sin(w) + z * Math.cos(w) }));
// und Gänge im Luisencenter samt Obergeschoss daneben, die in OSM als Wege stehen, hier aber hinter geschlossenen Wänden liegen
export const MAUERN = [eck([1182.2, -458.3], .2227, [[-13.5, -45], [18, -47], [31, -36], [34, 10], [31, 36], [8, 41], [-13, 41]]),
  eck([26.5, 111.9], .2095, [[-24.5, -55], [25, -55], [25, 58], [-23, 58]]), eck([0, 0], 0, [[9, 158], [13, 158], [16, 170], [35, 264], [29.7, 264], [9.8, 170]])];
// Gänge nur für Menschen zu Fuß (Paket ladennah): [Breite in m, [x, z], ...] in Weltkoordinaten nach OpenStreetMap. Zweiräder werden dort geschoben, für Auto und Drohne bleiben sie gesperrt (rawP in city.js)
export const GAENGE = [[3.4, [27.0, 54.0], [49.5, 160.2]], [3.4, [32.2, 78.5], [45.6, 75.6]], [3.2, [8.1, 169.6], [62.9, 157.9]], [4, [49.1, 339.7], [77.4, 333.8], [88.1, 339.5], [97.9, 337.7], [115.3, 334.0], [118.2, 331.4]]];
const L2 = GAENGE.flatMap(([w, ...p]) => p.slice(1).map((b, i) => [...p[i], ...b, w / 2 + .9])), KA = [Math.min(...L2.flatMap(l => [l[0], l[2]])) - 4, Math.max(...L2.flatMap(l => [l[0], l[2]])) + 4, Math.min(...L2.flatMap(l => [l[1], l[3]])) - 4, Math.max(...L2.flatMap(l => [l[1], l[3]])) + 4];
export const inGang = (x, z) => { if (x < KA[0] || x > KA[1] || z < KA[2] || z > KA[3]) return false; for (const [a, b, c, d, r] of L2) { const u = c - a, v = d - b, t = ((x - a) * u + (z - b) * v) / (u * u + v * v); if (t < 0 || t > 1) continue; if ((x - a - u * t) ** 2 + (z - b - v * t) ** 2 < r * r) return true; } return false; };
// Wände der Gänge für Zweiräder: 2,2 m neben der Mitte, sie stehen schräg zum Raster (wie wand() in fahrzeug_modelle.js für Menschen zu Fuß)
export const gangWand = (x, z) => { if (x < KA[0] || x > KA[1] || z < KA[2] || z > KA[3]) return false; let q = false; for (const [a, b, c, d] of L2) { const u = c - a, v = d - b, t = ((x - a) * u + (z - b) * v) / (u * u + v * v), k = Math.min(1, Math.max(0, t)), e = Math.hypot(x - a - u * k, z - b - v * k); if (e < 2.2) return false; if (e < 4 && t > 0 && t < 1) q = true; } return q; };
// Nächster Eingang für alle, die drinnen vom Gehen auf ein Rad wechseln: [x, z, Blick nach draußen]. Frei: Prüfung in main.js
export const gangTor = (x, z, frei) => { let b = null, d = 1e9; for (const [, ...p] of GAENGE) for (const q of [p, p.slice().reverse()]) { const [e, f] = q, l = Math.hypot(e[0] - f[0], e[1] - f[1]), u = (e[0] - f[0]) / l, v = (e[1] - f[1]) / l; for (let s = 1; s < 9; s++) { const X = e[0] + u * s, Z = e[1] + v * s, m = Math.hypot(X - x, Z - z); if (inGang(X, Z) || !frei(X, Z)) continue; if (m < d) { d = m; b = [X, Z, Math.atan2(-u, -v)]; } break; } } return b; };
