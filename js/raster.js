// Belegung je Kachel (1 m): Häuser füllen, Durchgänge öffnen. Vom Worker und von city.js genutzt
export function fill(R, rings, val, N, hit) { // Even-Odd-Füllung. rings: [[{x, y}, ...], ...] in Kachelmetern. hit sammelt neu belegte Zellen
  let z0 = 1e9, z1 = -1e9; for (const r of rings) for (const p of r) { z0 = Math.min(z0, p.y); z1 = Math.max(z1, p.y); } const xs = [];
  for (let z = Math.max(0, Math.floor(z0)); z <= Math.min(N - 1, Math.ceil(z1)); z++) {
    const Z = z + .5; xs.length = 0; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i].y > Z) != (r[j].y > Z)) xs.push((r[j].x - r[i].x) * (Z - r[i].y) / (r[j].y - r[i].y) + r[i].x);
    xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) { const a = Math.max(0, Math.round(xs[k])), b = Math.min(N, Math.round(xs[k + 1])); if (b <= a) continue; if (hit) for (let i = z * N + a; i < z * N + b; i++) if (R[i] != 255) hit.add(i); R.fill(val, z * N + a, z * N + b); }
  }
}
// Echte Durchgänge öffnen. Ein Weg zählt nur dann als Durchgang, wenn er wirklich ins Haus führt (ringsum mindestens 2 m Haus),
// nicht wenn er an der Fassade entlangläuft. pts: [[x, z], ...] im Abstand von höchstens 1 m. only begrenzt auf bestimmte Zellen
export function cut(R, pts, w, val, N, only) {
  const at = (x, z) => { x |= 0; z |= 0; return x < 0 || z < 0 || x >= N || z >= N ? -1 : R[z * N + x]; }, in_ = v => v == 255 || v == -1, runs = []; let run = null;
  for (const p of pts) { if (p[0] < 0 || p[1] < 0 || at(p[0], p[1]) != 255) { run = null; continue; } if (!run) runs.push(run = { p: [], deep: false }); run.p.push(p); if (!run.deep && in_(at(p[0] - 2, p[1])) && in_(at(p[0] + 2, p[1])) && in_(at(p[0], p[1] - 2)) && in_(at(p[0], p[1] + 2))) run.deep = true; }
  const v = Math.max(1, w / 2); let any = 0; for (const r of runs) { if (!r.deep) continue; any = 1; for (const p of r.p) for (let i = -v; i <= v; i++) for (let j = -v; j <= v; j++) { const x = p[0] + i | 0, z = p[1] + j | 0; if (x < 0 || z < 0 || x >= N || z >= N) continue; const k = z * N + x; if (R[k] == 255 && (!only || only.has(k))) R[k] = val | 128; } }
  return any;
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
