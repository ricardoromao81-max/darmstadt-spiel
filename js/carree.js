// Im Carree: Nordseite mit Rippendach, drei Durchgänge und Platz mit Terrasse. Paket werkstatt/carree, dort steht, was gemessen und was geschätzt ist.
// Achsen des Platzes: u nach Osten, v nach Süden, um .2122 gedreht, Nullpunkt an der Nordwestecke der Terrasse. Höhen sind absolute Meter
import { T, circle, rect } from './landmarks_kit.js';
const W = .2122, CO = Math.cos(W), SI = Math.sin(W), X0 = 104, Z0 = 73.6, GLAS = 0x3d4a50, STAHL = 0x59635f, HELL = 0xd6d6d1, GRANIT = 0x908f8a, DUNKEL = 0x3f4245, BLAU = 0x333e4b, PLATTE = 0xdfe2e3, FUGE = [15, 14], UK = 149.4, FETT = '700 44px "Barlow",Arial,sans-serif';
export const welt = (u, v) => [X0 + u * CO + v * SI, Z0 - u * SI + v * CO], lokal = (x, z) => [(x - X0) * CO - (z - Z0) * SI, (x - X0) * SI + (z - Z0) * CO];
const reihe = P => u => { let i = 0; while (i < P.length - 2 && P[i + 1][0] < u) i++; const a = P[i], b = P[i + 1], t = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; }, LW = L => L.map(p => lokal(...p));

/* ---------- Dach vor der Nordseite: Rippen quer zur Front, vorne geschwungen. Umriss DOP20, Höhe DOM1 ---------- */
const FRONT = -16.42, VORBAU = LW([[113.2, 55], [117, 55.05], [120.8, 56], [124.6, 56.45], [129.1, 55.55], [133, 54.3], [138.3, 53.15], [145.35, 52.3]]), vb = reihe(VORBAU);
const VORN_W = reihe(LW([[67, 68.6], [74, 68.3], [80, 66.4], [86, 64.7], [92, 63.1], [98, 62.1], [104, 61.9], [110, 61], [114.2, 60]])), VORN_O = reihe(LW([[113, 60.2], [117, 58.8], [120.5, 59.6], [124, 61.2], [128, 61], [132, 59.8], [137, 58.7], [145.6, 57]]));
const DACH = [{ a: -34.2, b: 12.4, hinten: () => FRONT, vorn: VORN_W, y0: 150, y1: 149.1 }, { a: 12.9, b: 44.6, hinten: u => vb(u) + .1, vorn: VORN_O, y0: 148.3, y1: 147.9 }];
// Glasflächen über den Rippen und über dem Lichthof des Durchgangs, gezeichnet in leben_moebel.js. Vierecke in Weltkoordinaten
export function glasflaechen() { const Q = [], w = (u, y, v) => { const [x, z] = welt(u, v); return [x, y, z]; };
  for (const D of DACH) for (let i = 0, n = Math.round((D.b - D.a) / 2.2); i < n; i++) { const a = D.a + (D.b - D.a) * i / n, b = D.a + (D.b - D.a) * (i + 1) / n; Q.push([w(a, D.y1 + .06, D.vorn(a) - .06), w(b, D.y1 + .06, D.vorn(b) - .06), w(b, D.y0 + .06, D.hinten(b)), w(a, D.y0 + .06, D.hinten(a))]); }
  for (const [t0, t1, n0, n1] of HOF) { const m = (n0 + n1) / 2, p = (t, y, n) => { const q = gang(t, n); return [q[0], y, q[1]]; }; Q.push([p(t0, TRAUFE + .05, n0), p(t1, TRAUFE + .05, n0), p(t1, GIEBEL + .05, m), p(t0, GIEBEL + .05, m)], [p(t1, TRAUFE + .05, n1), p(t0, TRAUFE + .05, n1), p(t0, GIEBEL + .05, m), p(t1, GIEBEL + .05, m)]); }
  for (const [a, b] of BALKONE) Q.push([w(a, 146.74, -15.17), w(b, 146.74, -15.17), w(b, 147.64, -15.17), w(a, 147.64, -15.17)]);
  return Q; }

/* ---------- Baukasten ---------- */
// Um den Punkt (cu, cv) verschoben bauen: danach gelten u, v und absolute Höhen
const rahmen = (k, cu, cv, f) => { const b = k.base; k.push().move(-cu, -b, -cv); f((u, v) => k.H(u - cu, v - cv) + b); k.pop(); };
const glasT = (k, a = 255, b = 255) => k.set(GLAS, T.CURTAIN, a, b);
// Zweigeschossige Ladenfront in Wandkoordinaten: l Länge, g(s) Boden, y1 Sturz, y2 Oberkante Blende, y3 Oberkante. aus: Abschnitte mit eigener Ladenfront, m Teilung
function front(k, l, g, y1, y2, y3, aus = [], m = 2.75) {
  const teile = []; let s = 0; for (const [a, b] of [...aus].sort((p, q) => p[0] - q[0])) { if (a - s > .3) teile.push([s, a, 0]); teile.push([a, b, 1]); s = b; } if (l - s > .3) teile.push([s, l, 0]);
  const hi = k.hi, w = (a, b, y, o, z) => k.quad([a, y, z], [b, y, z], [b, o, z], [a, o, z]);
  for (const [a, b, laden] of teile) { const G = Math.min(g(a), g(b));
    if (laden) { k.set(BLAU); w(a, b, Math.max(g(a), g(b)) + 2.6, y1, .04); w(a, b, G - .3, Math.max(g(a), g(b)) + 2.7, .02); continue; }
    glasT(k); w(a, b, G + .3, y1, .05); const n = Math.max(1, Math.round((b - a) / m));
    if (!hi) { k.set(0x8d8f8c); w(a, b, G - .3, G + .32, .08); continue; }
    k.set(0x7f817e, T.STEIN); k.box(a, G - .3, 0, b, Math.max(g(a), g(b)) + .3, .12, 'zxXy'); // Sockel
    k.set(STAHL); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; k.box(Math.max(a, x - .035), G + .2, 0, Math.min(b, x + .035), y1, .12, 'zyY'); if (i < n && i % 3 == 1) { const x1 = a + (b - a) * (i + 1) / n, c = (x + x1) / 2; k.box(c - .03, G, 0, c + .03, G + 2.5, .1, 'zy'); for (const q of [-.12, .12]) k.box(c + q - .015, G + .95, .1, c + q + .015, G + 1.45, .15, 'z'); } }
    k.box(a, G + 2.5, 0, b, G + 2.58, .1, 'zxX'); }
  if (hi) { k.set(BLAU, T.METALL, 27, 30); for (const x of [0, l, ...teile.flatMap(t => t[2] ? [t[0], t[1]] : []), ...teile.flatMap(([a, b, q]) => { const n = q ? 0 : Math.floor((b - a) / (m * 2.6)); return Array.from({ length: n }, (_, i) => a + (b - a) * (i + 1) / (n + 1)); })]) { const p = Math.max(.2, Math.min(l - .2, x)); k.box(p - .2, Math.min(g(p - .2), g(p + .2)) - .3, 0, p + .2, y1, .2, 'zyY'); } }
  k.set(BLAU, T.METALL, 27, 12); k.box(0, y1, 0, l, y2, .24, 'z'); 
  glasT(k); w(0, l, y2, y3, .05); if (hi) { k.set(STAHL); const n = Math.round(l / 1.375); for (let i = 0; i <= n; i++) { const x = l * i / n; k.box(Math.max(0, x - .03), y2, 0, Math.min(l, x + .03), y3, .11, 'zyY'); } k.box(0, y2 + 1, 0, l, y2 + 1.06, .1, 'zxX'); }
  k.set(BLAU, T.METALL, 27, 12); k.box(0, y3, 0, l, y3 + .25, .2, 'z'); }
// Schmales Blech oder Stab zwischen zwei Punkten in Wand oder Platzkoordinaten
const latte = (k, a, b, d, h) => { const n = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, x = -(b[2] - a[2]) / n * d / 2, z = (b[0] - a[0]) / n * d / 2, P = (p, s, t) => [p[0] + x * s, p[1] - t, p[2] + z * s]; k.quad(P(a, 1, h), P(b, 1, h), P(b, 1, 0), P(a, 1, 0)); k.quad(P(b, -1, h), P(a, -1, h), P(a, -1, 0), P(b, -1, 0)); k.quad(P(a, 1, 0), P(b, 1, 0), P(b, -1, 0), P(a, -1, 0)); k.quad(P(a, -1, h), P(b, -1, h), P(b, 1, h), P(a, 1, h)); };

// Strauch im Gefäß: dunkler Kern und Blätter auf einer Kugel, unten etwas eingezogen
const busch = (k, u, y, v, r, h) => { const n = k.hi ? (k.lite ? 34 : 300) : 0, g = k.lite ? .19 : .075, z = i => { const q = Math.sin(i * 127.1 + u * 7 + v * 3) * 43758.5453; return q - Math.floor(q); }; k.set(0x34481f, T.LEAF); k.lathe(u, v, [[r * .35, y], [r * .8, y + h * .35], [r * .74, y + h * .7], [r * .3, y + h * .93], [0, y + h * .95]], 7);
  for (let i = 0; i < n; i++) { const a = z(i) * 6.283, t = z(i + 400), c = Math.sin(Math.PI * (.12 + .86 * t)) ** .7 * r, x = u + Math.cos(a) * c, w = v + Math.sin(a) * c, o = y + .04 + h * t, b = a + 1.57 + (z(i + 900) - .5) * 1.4, e = g * (.7 + z(i + 77) * .7), dx = Math.cos(b) * e, dz = Math.sin(b) * e, m = (z(i + 55) - .3) * e; k.set([0x4a6a2b, 0x5b7d31, 0x3d5a25, 0x6b8740][i & 3], T.LEAF); k.face([[x - dx, o - m * .4, w - dz], [x + Math.cos(a) * m, o - e, w + Math.sin(a) * m], [x + dx, o + m * .4, w + dz], [x - Math.cos(a) * m, o + e, w - Math.sin(a) * m]]); } };

const G_ = {}; export { G_ as K_ };
// Welche Abschnitte der Front haben eine eigene Ladenfront (Feld nm), in u. Dieselben Werte setzt einbau.py
export const LAEDEN = { nord: [[-34.2, -29.6], [-29.4, -26.2], [-25, -18.4], [-9.7, -6.5], [-6.2, -1.1], [-.8, 5], [5.1, 9.6]], vorbau: 3 };
const STUETZEN = [-27.4, -22.8, -18.2, -13.6, -8.8, -4.2, .4, 5, 9.6].map(u => [u, -13.2]), BALKONE = [[-33.9, -19.2], [-9.7, 12.2]];
const dach = (k, D) => { const n = Math.round((D.b - D.a) / (k.hi ? 1.1 : 2.2)); k.set(0x474d52);
  for (let i = 0; i <= n; i++) { const u = D.a + (D.b - D.a) * i / n, v0 = D.hinten(u), v1 = D.vorn(u), h = k.hi ? .24 : .2, x = .045; for (const s of [1, -1]) { const q = [[u + s * x, D.y0 - h * 1.5, v0], [u + s * x, D.y1 - h * .5, v1], [u + s * x, D.y1, v1], [u + s * x, D.y0, v0]]; k.face(s > 0 ? q.reverse() : q); } if (k.hi) { k.quad([u - x, D.y0 - h * 1.5, v0], [u + x, D.y0 - h * 1.5, v0], [u + x, D.y1 - h * .5, v1], [u - x, D.y1 - h * .5, v1]); k.quad([u - x, D.y1 - h * .5, v1], [u + x, D.y1 - h * .5, v1], [u + x, D.y1, v1], [u - x, D.y1, v1]); } }
  const m = Math.round((D.b - D.a) / 2.2); for (const t of k.hi ? [.02, .5, .985] : [.985]) for (let i = 0; i < m; i++) { const p = j => { const u = D.a + (D.b - D.a) * j / m, v0 = D.hinten(u), v1 = D.vorn(u); return [u, D.y0 + (D.y1 - D.y0) * t - (t > .9 ? -.03 : .02), v0 + (v1 - v0) * t]; }; latte(k, p(i), p(i + 1), t > .9 ? .1 : .06, t > .9 ? .2 : .08); } };

G_.carree_nord = { ids: [], frei: 1, c: welt(5, -14), ang: W, door: [0, 3], foot: rect(-39.5, -3, 39.8, 4), build(k) { rahmen(k, 5, -14, h => {
  const R0 = -15.72, R1 = -9.96;
  for (const [a, b, l] of [[-34.45, R0, LAEDEN.nord.slice(0, 3)], [R1, 12.72, LAEDEN.nord.slice(3)]]) k.wall([a, -16.5], [b, -16.5], w => front(k, w, s => h(a + s, -16.2), 146.5, 146.95, 149.55, l.map(q => [q[0] - a, q[1] - a])));
  // Portal des Durchgangs zum Luisenplatz
  k.push().move(0, 0, -16.5); const oben = h(-12.8, -16.5) + 3.02; k.set(BLAU, T.METALL, 27, 12); k.box(R0, oben, 0, R1, 146.95, .24, 'z'); glasT(k); k.quad([R0, 146.95, .05], [R1, 146.95, .05], [R1, 149.55, .05], [R0, 149.55, .05]); k.set(BLAU, T.METALL, 27, 12); k.box(R0, 149.55, 0, R1, 149.8, .2, 'z'); k.set(BLAU, T.METALL, 27, 30); for (const [x, s] of [[R0, 1], [R1, -1]]) k.box(Math.min(x, x + s * .24), 142.2, 0, Math.max(x, x + s * .24), oben, .24, 'zyY'); if (k.hi) { k.set(STAHL); for (let i = 0; i < 5; i++) { const x = R0 + (R1 - R0) * i / 4; k.box(x - .03, 146.95, 0, x + .03, 149.55, .11, 'zyY'); } } k.pop();
  // Vorbau unter dem östlichen Dach: eingeschossige Ladenzeile, Front folgt dem Bogen
  for (let i = 0; i + 1 < VORBAU.length; i++) { const a = VORBAU[i], b = VORBAU[i + 1]; k.wall(a, b, w => { const g = s => h(a[0] + (b[0] - a[0]) * s / w, a[1] + (b[1] - a[1]) * s / w + .3), G = Math.min(g(0), g(w)), y1 = 146.45, L = i === LAEDEN.vorbau ? 4.1 : 0, a0 = (w - L) / 2, Q = (x0, x1, y0, yo, z) => k.quad([x0, y0, z], [x1, y0, z], [x1, yo, z], [x0, yo, z]);
    if (L) { k.set(BLAU); Q(0, w, G - .3, y1, .03); } else { glasT(k); Q(0, w, G + .3, y1, .05); k.set(0x7f817e, T.STEIN); k.box(0, G - .3, 0, w, G + .32, .12, 'zxXy'); if (k.hi) { k.set(STAHL); const n = Math.round(w / 1.3); for (let j = 1; j < n; j++) k.box(w * j / n - .03, G + .3, 0, w * j / n + .03, y1, .1, 'zyY'); k.box(0, G + 2.5, 0, w, G + 2.58, .1, 'zxX'); } }
    k.set(BLAU, T.METALL, 27, 30); if (k.hi) { k.box(-.02, G - .3, 0, .22, y1, .18, 'zyY'); k.box(w - .22, G - .3, 0, w + .02, y1, .18, 'zyY'); } k.set(BLAU, T.METALL, 27, 12); k.box(-.05, y1, -.1, w + .05, 147.05, .22, 'z'); }); }
  for (const D of DACH) dach(k, D);
  // Schlanke Stützen unter dem westlichen Dach, Lage aus dem Rundblick zurückgerechnet
  k.set(0x8b9093, T.METALL, 60, 60); for (const [u, v] of STUETZEN) { k.cyl(u, v, .13, h(u, v) - .05, 149.35, 10); if (k.hi) k.cyl(u, v, .2, h(u, v) - .05, h(u, v) + .12, 10); }
  // Laubengänge im ersten Stock: weiße Platte, Geländer mit Glas (das Glas zeichnet leben_moebel.js)
  for (const [a, b] of BALKONE) { k.set(0xe4e5e3); k.box(a, 146.44, -16.3, b, 146.68, -15.1, 'z'); k.set(0x9aa0a3); k.box(a, 147.68, -15.2, b, 147.74, -15.14, ''); for (let i = 0, n = Math.round((b - a) / (k.hi ? 1.4 : 2.8)); i <= n; i++) { const u = a + .04 + (b - a - .08) * i / n; k.box(u - .02, 146.68, -15.2, u + .02, 147.68, -15.16, 'y'); } }
  // Eingang Im Carree 1: helle Nische mit Glastür zwischen zwei Nebentüren
  k.wall([-6.2, -16.5], [-1.1, -16.5], w => { const g = h(-3.6, -16.2), Q = (a, b, y, o, z) => k.quad([a, y, z], [b, y, z], [b, o, z], [a, o, z]); k.set(0xe6e3dc, T.INNEN, 0); Q(.02, w - .02, g - .2, 145.5, .13); k.set(DUNKEL); Q(1.55, 3.15, g - .1, 144.95, .15); glasT(k); Q(1.65, 3.05, g + .02, 144.5, .17); k.set(0x8f9699); for (const x of [.45, 3.75]) { Q(x, x + .9, g - .1, g + 2.12, .15); k.set(0xb9cad3); Q(x + .08, x + .82, g, g + 2.04, .16); k.set(0x8f9699); } if (k.hi) k.sign('Im Carree 1', 2.35, 144.62, .15, .17, { color: '#d9dcdc', font: FETT }); });
}); } };

// Weiße Metalltafeln zwischen den Fensterbändern. Y: Unter und Oberkanten der Streifen, A: Abschnitte ohne Fensterband. Fenster und dunkle Felder stehen als mf an der Wand
const tafeln = (k, a, b, Y, oben, A = []) => k.wall(a, b, w => { const Q = (x0, x1, y0, y1) => y1 - y0 > .05 && k.quad([x0, y0, .045], [x1, y0, .045], [x1, y1, .045], [x0, y1, .045]); k.set(PLATTE, T.METALL, ...FUGE); let y = UK; for (const [u, o] of Y) { if (u >= oben) break; Q(0, w, y, u); for (const [p, q] of A) Q(p, q, u, Math.min(o, oben)); y = o; } Q(0, w, y, oben); k.set(0x9da3a6); k.box(0, UK - .1, 0, w, UK + .06, .1, 'z'); });
export const BAENDER = [[151.3, 152.7], [154.2, 155.6], [157.05, 158.35]];
const blau = (k, a, b, h, f) => k.wall(a, b, w => { k.set(BLAU, T.METALL, 15, 14); const G = h - .3; k.quad([0, G, .05], [w, G, .05], [w, UK, .05], [0, UK, .05]); f && f(w); });
const tuer = (k, x, y, b, z = .05) => { k.set(0x23282d); k.box(x, y, z, x + b, y + 2.35, z + .05, 'z'); glasT(k); k.quad([x + .08, y + .08, z + .06], [x + b - .08, y + .08, z + .06], [x + b - .08, y + 2.27, z + .06], [x + .08, y + 2.27, z + .06]); };
const scheibe = (k, x, y, b, h, z = .05) => { k.set(0x8d9498); k.box(x, y, z, x + b, y + h, z + .04, 'z'); glasT(k); k.quad([x + .06, y + .06, z + .05], [x + b - .06, y + .06, z + .05], [x + b - .06, y + h - .06, z + .05], [x + .06, y + h - .06, z + .05]); };
// Im Carree 7 mit dem Brückenhaus: Hofseite und Luisenstraße
G_.carree_west = { ids: [], frei: 1, c: welt(-41.7, 2.3), ang: W, door: [8, 0], foot: rect(-7.5, -19, 7.5, 19), build(k) { rahmen(k, -41.7, 2.3, h => {
  k.wall([-34.5, 9.7], [-34.5, -8.4], w => { front(k, w, s => h(-34.2, 9.7 - s), 145.5, 146.35, 149.15); if (k.hi) k.sign('Rathausfoyer', w - 4.5, 145.7, .26, .42, { color: '#eef1f2', font: FETT, glow: 1 }); });
  tafeln(k, [-34.5, 9.7], [-34.5, -16.4], BAENDER.slice(0, 2), 158.1); tafeln(k, [-34.5, 16.2], [-34.5, 9.7], BAENDER, 164.6, [[0, 2.6], [3.7, 6.5]]);
  blau(k, [-34.5, 21.1], [-34.5, 9.7], h(-34.2, 15.4), w => { const g = h(-34.2, 14); tuer(k, 6.2, g, 1.8); scheibe(k, 6, 146.5, 2.3, 2.3); });
  // Sonnenschutz am Dachrand
  k.set(0x3a4148); k.box(-36.2, 161.1, -14.9, -34.2, 161.24, 9.6, ''); if (k.hi) for (let i = 0; i < 21; i++) k.box(-34.2, 160.9, -14.8 + i * 1.2, -33.9, 161.3, -14.72 + i * 1.2, '');
  k.wall([-49, -8.4], [-49, 21], w => { front(k, w, s => h(-49.3, -8.4 + s), 145.3, 146.3, 149.15); if (k.hi) k.sign('Rathausfoyer', 4.5, 145.58, .26, .45, { color: '#eef1f2', font: FETT, glow: 1 }); });
  tafeln(k, [-48.96, -16.9], [-48.96, 21], BAENDER.slice(0, 2), 158.1); }); } };
// Haus an der Ernst Ludwig Straße: Hofseite mit Fensterbändern und Treppenhaus, Straßenseite mit Tafeln
G_.carree_ost = { ids: [], frei: 1, c: welt(61.3, -3), ang: W, door: [-17, 0], foot: rect(-16.6, -15.6, 16.6, 15.2), build(k) { rahmen(k, 61.3, -3, h => {
  tafeln(k, [44.9, -16.8], [44.9, -2], BAENDER, 159.5); tafeln(k, [44.88, -2], [44.88, 4.2], BAENDER, 159.5, [[4.8, 6.2]]); tafeln(k, [44.88, 4.2], [44.88, 11.9], BAENDER, 162.9, [[0, 3.2], [4.3, 7.7]]);
  k.wall([44.88, -3.9], [44.88, 2.6], w => front(k, w, s => h(44.6, -3.9 + s), 146.3, 147, 149.15)); blau(k, [44.88, 2.6], [44.88, 11.9], h(44.6, 7), w => { const g = h(44.6, 6.5); tuer(k, 3.4, g, 1.2); scheibe(k, 5, 147, 1.1, 1.5); });
  k.wall([77.72, -9.8], [77.72, -18.2], w => front(k, w, s => h(77.9, -9.8 - s), 146.6, 147.3, 149.15, [[.3, 6.3]])); k.wall([77.6, 10.2], [77.6, -3.8], w => front(k, w, s => h(77.9, 10.2 - s), 146.6, 147.3, 149.15, [[8.3, 13.7]]));
  tafeln(k, [77.75, -2.9], [77.75, -18.3], BAENDER.slice(0, 2), 157.9); tafeln(k, [77.62, 10.3], [77.62, -2.9], BAENDER.slice(0, 1), 155.5); }); } };

/* ---------- Durchgänge ---------- */
// Luisenplatz: t läuft vom Luisenplatz (43.4, 24.8) nach Südosten, n quer dazu nach Nordosten
const DX = .7834, DZ = .6217, gang = (t, n) => [43.4 + DX * t + DZ * n, 24.8 + DZ * t - DX * n], HOF = [[18.95, 33.4, -4.02, 2.45], [33.4, 42.75, -3.9, 3.72]], TRAUFE = 146.1, GIEBEL = 148.1;
const WAND = 0xd8d5cc, DECKE = 0xe6e5df;
// Gang mit Ladenfronten auf beiden Seiten und durchgehender Leuchtdecke: P(t, n) gibt Baukoordinaten, H(t, n) den Boden
function tunnel(k, P, H, t0, t1, L, R, hoch) { const n = Math.max(1, Math.round((t1 - t0) / 2.5)), S = Array.from({ length: n + 1 }, (_, i) => t0 + (t1 - t0) * i / n), y = t => H(t, 0) + hoch, q = (t, m, o) => { const p = P(t, m); return [p[0], o, p[1]]; }, vier = (a, b, m, s, u, o) => { const p = [q(a, m, u(a)), q(b, m, u(b)), q(b, m, o(b)), q(a, m, o(a))]; s > 0 ? k.quad(...p) : k.quad(p[1], p[0], p[3], p[2]); };
  const wand = (a, b, m, s) => { if (b - a < .05) return; const g = d => t => H(t, m) + d, o = d => t => y(t) - d, z = m - s * .03, l = b - a; k.set(BLAU); vier(a, b, m, s, g(-.15), g(.24)); vier(a, b, m, s, o(.42), o(0)); const uv = [[a, 0], [b, 0], [b, hoch], [a, hoch]]; glasT(k, 255, 253); { const p = [q(a, m, H(a, m) + .24), q(b, m, H(b, m) + .24), q(b, m, y(b) - .42), q(a, m, y(a) - .42)]; s > 0 ? k.quad(...p, uv) : k.quad(p[1], p[0], p[3], p[2], [uv[1], uv[0], uv[3], uv[2]]); } k.set(0x5d666c); const c = k.hi ? 2 : 1; for (let i = 0; i < c; i++) { const x = a + l * i / c; vier(x, Math.min(b, x + .07), z, s, g(0), o(.02)); } if (k.hi) vier(a, b, z, s, g(2.3), g(2.36)); };
  for (let i = 0; i < n; i++) { const a = S[i], b = S[i + 1]; wand(Math.max(a, L[0]), Math.min(b, L[1]), L[2], -1); wand(Math.max(a, R[0]), Math.min(b, R[1]), R[2], 1); k.set(DECKE, T.INNEN, 0); const ka = [Math.max(a, L[0]), Math.min(b, L[1])], kb = [Math.max(a, R[0]), Math.min(b, R[1])]; if (ka[1] > ka[0] || kb[1] > kb[0]) k.quad(q(Math.min(ka[0], b), L[2], y(ka[0])), q(Math.max(ka[1], a), L[2], y(ka[1])), q(Math.max(kb[1], a), R[2], y(kb[1])), q(Math.min(kb[0], b), R[2], y(kb[0])));
    const c = Math.max(a, L[0] + 1, R[0] + 1), d = Math.min(b, L[1] - .8, R[1] - .8); if (d > c) { k.set(0xf6f6f2, T.INNEN, 1); const w = R[2] * .45; k.quad(q(c, -w, y(c) - .04), q(d, -w, y(d) - .04), q(d, w, y(d) - .04), q(c, w, y(c) - .04)); } } }
G_.carree_luisenplatz = { ids: [], frei: 1, c: gang(29, 0), ang: 0, door: [0, 0], foot: rect(-23, -18, 23, 18), build(k) { const [cx, cz] = this.c, b0 = k.base; k.push().move(-cx, -b0, -cz); const H = (t, n) => { const p = gang(t, n); return k.H(p[0] - cx, p[1] - cz) + b0; }, q = (t, n, y) => { const p = gang(t, n); return [p[0], y, p[1]]; };
  tunnel(k, gang, H, 1.6, 19, [4.7, 19, -2.12], [4.8, 19, 2.12], 3); tunnel(k, gang, H, 42.7, 58.6, [42.7, 55.1, -2.12], [42.7, 58.55, 2.12], 2.86);
  // Lichthof: Ladenfronten an beiden Seiten, Stirnwände mit Öffnung, Glasdach auf Stahlrahmen
  const seite = (t0, t1, n, s, aus, namen = []) => { const A = s > 0 ? gang(t1, n) : gang(t0, n), B = s > 0 ? gang(t0, n) : gang(t1, n), T_ = x => s > 0 ? t1 - x : t0 + x; k.wall(A, B, w => { const g = x => H(T_(x), n), Q = (x0, x1, y0, y1, z) => k.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]), G = Math.min(g(0), g(w)) - .2; k.set(WAND, T.INNEN, 0); Q(0, w, 145.35, 147.2, 0); k.set(0x6e6c67); Q(0, w, G, G + .62, .03); const l = aus.map(([a, b]) => s > 0 ? [t1 - b, t1 - a] : [a - t0, b - t0]).sort((p, r) => p[0] - r[0]); let x = 0; for (const [p, r, z] of [...l.map(e => [...e, 1]), [w, w, 0]]) { if (p - x > .2) { glasT(k); Q(x, p, G + .5, 145.35, .02); if (k.hi) { k.set(STAHL); const n = Math.max(1, Math.round((p - x) / 1.4)); for (let i = 0; i <= n; i++) { const X = x + (p - x) * i / n; k.box(Math.max(x, X - .035), G, 0, Math.min(p, X + .035), 145.35, .09, 'zyY'); } k.box(x, g((x + p) / 2) + 2.4, 0, p, g((x + p) / 2) + 2.47, .08, 'zxX'); } } if (z) { k.set(WAND, T.INNEN, 3); Q(p, r, G, 145.36, .01); } x = r; } k.set(0xb9bab6); k.box(0, 145.3, 0, w, 145.75, .12, 'z'); if (k.hi) for (const [t, name] of namen) k.sign(name, s > 0 ? t1 - t : t - t0, 145.4, .14, .2, { color: '#2d3a45', font: FETT, glow: 1 }); }); };
  seite(18.95, 43, -4.02, -1, []); seite(18.95, 33.42, 2.45, 1, [], [[24.2, 'VOLKSBANK GELDAUTOMAT']]); seite(33.42, 42.72, 3.72, 1, [[33.9, 37.4], [37.8, 40.4]]);
  const stirn = (t, n0, n1, halb, y, s) => { k.set(WAND, T.INNEN, 0); const Q = (a, b, u, o) => s > 0 ? k.quad(q(t, a, u), q(t, b, u), q(t, b, o), q(t, a, o)) : k.quad(q(t, b, u), q(t, a, u), q(t, a, o), q(t, b, o)); const m = halb ? H(t, 0) + y : 147.2; if (halb) { Q(n0, -halb, H(t, n0) - .2, 147.2); Q(halb, n1, H(t, n1) - .2, 147.2); Q(-halb, halb, m, 147.2); } else Q(n0, n1, H(t, n0) - .2, 147.2); };
  stirn(18.97, -4.02, 2.45, 2.12, 3, 1); stirn(42.72, -4.02, 3.72, 2.12, 2.86, -1); stirn(33.43, 2.45, 3.72, 0, 0, 1);
  k.set(0x6b7072); for (const [t0, t1, n0, n1] of HOF) { const m = (n0 + n1) / 2, n = Math.round((t1 - t0) / (k.hi ? 1.2 : 3.6)); for (let i = 0; i <= n; i++) { const t = t0 + .05 + (t1 - t0 - .1) * i / n; for (const e of [n0, n1]) latte(k, q(t, e, TRAUFE), q(t, m, GIEBEL), .07, .14); } for (const [e, y] of [[n0 + .06, TRAUFE], [n1 - .06, TRAUFE], [m, GIEBEL + .04]]) latte(k, q(t0, e, y), q(t1, e, y), .12, .2); if (k.hi) for (const e of [n0, n1]) latte(k, q(t0, (e + m) / 2, (TRAUFE + GIEBEL) / 2), q(t1, (e + m) / 2, (TRAUFE + GIEBEL) / 2), .05, .08); }
  if (k.hi) for (const t of [22, 26.5, 31, 35.5, 40]) { k.set(0xfff3dc, T.INNEN, 1); const p = q(t, -.6, 0); k.box(p[0] - .2, 145.3, p[2] - .2, p[0] + .2, 145.42, p[2] + .2); k.set(0x4a4e50); k.rod([p[0], 145.42, p[2]], [p[0], 147.6, p[2]], .012, 4); }
  k.pop(); } };
// Raute mit C und Schriftzug, je Eingang in eigener Farbe
const raute = (k, x, y, r, f, z) => { k.set(f); for (const [a, b, c] of [[[x, y - r * 1.25], [x + r, y], [x, y + r * 1.25]], [[x, y + r * 1.25], [x - r, y], [x, y - r * 1.25]]]) k.face([a, b, c].map(p => [p[0], p[1], z + .16])); for (const [a, b] of [[[0, -1.25], [1, 0]], [[1, 0], [0, 1.25]], [[0, 1.25], [-1, 0]], [[-1, 0], [0, -1.25]]]) k.quad([x + a[0] * r, y + a[1] * r, z], [x + b[0] * r, y + b[1] * r, z], [x + b[0] * r, y + b[1] * r, z + .16], [x + a[0] * r, y + a[1] * r, z + .16]); k.sign('C', x, y - r * .5, z + .175, r * 1.05, { color: '#ffffff', font: FETT, glow: 1 }); };
// Zweigeschossiger Durchgang unter dem Brückenhaus: verglaste Läden, helle Decke, abgehängte Leuchtdecke, die zur Straße mit dem Schriftzug vorsteht
const halle = (u0, u1, v0, v1, strasse, farbe, y1, y2) => { const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, b = (v1 - v0) / 2; return { ids: [], frei: 1, c: welt(cu, cv), ang: W, door: [0, 0], foot: rect(u0 - cu - 1.3, -b, u1 - cu + 1.3, b), build(k) { rahmen(k, cu, cv, h => {
  k.wall([u0, v0 + .02], [u1, v0 + .02], w => front(k, w, s => h(u0 + s, v0 + .3), y1, y2, 149.1)); k.wall([u1, v1 - .02], [u0, v1 - .02], w => front(k, w, s => h(u1 - s, v1 - .3), y1, y2, 149.1));
  const flach = (a, c, d, e, y) => k.quad([a, y, d], [c, y, d], [c, y, e], [a, y, e]); k.set(0xe9e9e5, T.INNEN, 0); flach(u0, u1, v0, v1, UK - .02);
  const m = b * .72, s = strasse < 0 ? u0 : u1, a = strasse < 0 ? u0 - 1.1 : u0 + .9, c = strasse < 0 ? u1 - .9 : u1 + 1.1; k.set(0xeceded); k.box(a, 148.62, cv - m, c, 149.12, cv + m, 'yY'); k.set(0xf7f7f3, T.INNEN, 1); flach(a + .35, c - .35, cv - m + .35, cv + m - .35, 148.6); k.set(0xeceded); flach(a, c, cv - m, cv + m, 148.615);
  if (k.hi) { k.set(0xaab0b3); for (let i = 0; i < 5; i++) for (const e of [-m + .2, m - .2]) k.box(a + 1.4 + (c - a - 2.4) * i / 4 - .02, 149.12, cv + e - .02, a + 1.4 + (c - a - 2.4) * i / 4 + .02, UK, cv + e + .02, 'yY'); }
  const E = strasse < 0 ? [[a, cv - m], [a, cv + m]] : [[c, cv + m], [c, cv - m]]; k.wall(...E, w => { k.set(0xeceded); k.box(0, 148.6, 0, w, 149.3, .06, 'z'); if (k.hi) for (const x of [w * .22, w * .78]) k.sign('carree', x, 148.77, .075, .36, { color: '#5b6266', font: '500 44px "Barlow",Arial,sans-serif' }); raute(k, w * .5, 149.35, .62, farbe, .07); }); }); } }; };
G_.carree_luisenstrasse = halle(-48.9, -34.55, -16.5, -8.5, -1, 0xd98aa6, 145.4, 146.3);
G_.carree_ernst_ludwig = halle(45, 77.6, -9.6, -4, 1, 0xb7a3d6, 146.4, 147.1);
// Offene Ecke am Luisenplatz: Pfeiler aus grauem Stein, darüber die Hausecke mit Schriftzug und türkiser Raute
export const PFEILER = [[-48.3, -59.4, .75], [-43.95, -59.75, .3], [-48.6, -55.5, .3]];
G_.carree_ecke = { ids: [], frei: 1, c: welt(-47, -58), ang: W, door: [-3, -4], foot: rect(-2.4, -2.6, 5, 4), build(k) { rahmen(k, -47, -58, h => { const g = Math.min(h(-49.2, -60.3), h(-47.4, -58.6)) - .3, y = 145.15;
  k.set(0x7b7f88, T.ASHLAR, 14, 6); k.box(-48.98, g, -60.12, -47.5, y, -58.66, 'yY'); k.box(-44.4, g, -60.14, -43.5, y, -59.4, 'yY'); k.box(-49, g, -55.95, -48.2, y, -55.05, 'yY');
  k.set(0xdcdad4, T.STEIN); k.box(-48.93, y, -60.06, -47.42, 158.35, -58.7, '');
  k.set(DECKE, T.INNEN, 0); k.face([[-48.9, y - .25, -60], [-43.6, y - .25, -60], [-43.6, y - .25, -59.2], [-48.1, y - .25, -55.1], [-48.9, y - .25, -55.1]]);
  // Schaufenster zwischen den äußeren Pfeilern und dem Gang
  for (const [a, b] of [[[-44.45, -59.45], [-44.3, -58.05]], [[-47.55, -55.5], [-48.3, -55.5]]]) k.wall(a, b, w => { const G = h(a[0], a[1]) - .1, Q = (u, o, z) => k.quad([0, u, z], [w, u, z], [w, o, z], [0, o, z]); k.set(BLAU); Q(G, y - .25, 0); glasT(k); Q(G + .35, y - .65, .02); });
  const s = (a, b, x) => k.wall(a, b, w => { k.set(0xe6e4de); k.box(0, y - .27, -.3, w, y + .28, .06, 'z'); if (k.hi) k.sign('carree', x, y + .5, .08, .6, { color: '#8a9094', font: '500 44px "Barlow",Arial,sans-serif' }); });
  s([-43.6, -60.06], [-48.9, -60.06], 2.6); s([-48.96, -60], [-48.96, -55.1], 2.7);
  // Raute über Eck
  k.push().move(-48.98, 0, -60.1).rotY(-Math.PI * .75); raute(k, 0, y + 1.15, .85, 0x3fb3b5, .1); k.pop(); }); } };

/* ---------- Platz: Terrasse, Stufen, Kiosk, Schirme. Höhen DGM1 ---------- */
export const STUFEN = { west: { u: -1.9, d: .55, n: 5, v1: 7.3 }, nord: { v: 1.9, d: .5, u1: 18.4 }, ost: { v: 1.3, d: .5, u0: 22.6, u1: 34.5 }, h: 143.93, s: .146, sued: { v: 20.2, d: .5, n: 9, u0: -23, u1: -5.1, h: 144.17, s: .15 } };
G_.carree_platz = { ids: [], frei: 1, c: welt(3, 9), ang: W, door: [-12, -4], foot: rect(-30, -23, 36, 16), build(k) { rahmen(k, 3, 9, h => { const S = STUFEN, w = S.west, hi = k.hi;
  // Stufen aus hellem Granit: ineinander gestellte Platten, die untersten verschwinden im ansteigenden Pflaster
  const platte = (u0, v0, u1, v1, y) => { k.set(GRANIT, T.ASHLAR, 14, 9); k.flat(rect(u0, v0, u1, v1), y); k.set(GRANIT, T.STEIN); k.box(u0, y - .32, v0, u1, y, v1, 'yYZ'); };
  for (let i = 1; i < 5; i++) platte(w.u - (5 - i) * w.d, S.nord.v - (5 - i) * S.nord.d, S.nord.u1, w.v1, S.h - (5 - i) * S.s); 
  const kante = (u0, v0, u1, v1, y) => { k.set(GRANIT, T.ASHLAR, 14, 9); k.flat(rect(u0, v0, u1, v1), y); }; k.set(GRANIT, T.STEIN); k.box(w.u, S.h - .3, S.nord.v, S.nord.u1, S.h + .02, w.v1, 'yYZ'); kante(w.u, S.nord.v, S.nord.u1, S.nord.v + .45, S.h + .02); kante(w.u, S.nord.v + .45, w.u + .45, w.v1, S.h + .02);
  for (let i = 2; i < 5; i++) platte(S.ost.u0, S.ost.v - (5 - i) * S.ost.d, S.ost.u1, 6, S.h - (5 - i) * S.s); k.set(GRANIT, T.STEIN); k.box(S.ost.u0, S.h - .3, S.ost.v, S.ost.u1, S.h + .02, 6, 'yYZ'); kante(S.ost.u0, S.ost.v, S.ost.u1, S.ost.v + .45, S.h + .02);
  { const s = S.sued; for (let i = 1; i < s.n; i++) platte(s.u0, s.v - i * s.d, s.u1, s.v + .4, s.h - i * s.s); k.set(GRANIT, T.STEIN); k.box(s.u0, 142.6, s.v, s.u1, s.h + .02, 24.95, 'yYZ'); kante(s.u0, s.v, s.u1, s.v + .45, s.h + .02); }
  // Werbestele an der Stufenecke, schaut nach Nordwesten
  k.push().move(-3.15, 0, .75).rotY(-Math.PI * .75); k.set(0x9da2a5, T.METALL, 60, 60); k.box(-.56, 143, -.17, .56, 145.95, .17, 'y'); k.set(0x15181b); k.box(-.44, 143.95, .17, .44, 145.7, .19, 'z'); k.box(-.44, 143.95, -.19, .44, 145.7, -.17, 'Z'); k.pop();
  // Mauer aus dunklem Naturstein mit Geländer
  k.set(0x3a3b3c, T.ASHLAR, 9, 4); k.box(-2.15, 142.8, w.v1, -1.85, 144.1, 15.4, 'yY'); k.set(0x8b8a86, T.STEIN); k.box(-2.2, 144.08, w.v1 - .03, -1.8, 144.16, 15.4); k.set(0x4a4d50); const gel = (a, b, y) => k.wall(a, b, l => { const n = Math.max(1, Math.round(l / 1.35)); for (let i = 0; i <= n; i++) k.rod([l * i / n, y, 0], [l * i / n, y + .98, 0], .022, 5); for (const o of hi ? [.12, .95] : [.95]) k.rod([0, y + o, 0], [l, y + o, 0], .02, 5); if (hi) for (let i = 1, m = Math.round(l / .14); i < m; i++) { const x = l * i / m; k.quad([x - .008, y + .12, 0], [x + .008, y + .12, 0], [x + .008, y + .95, 0], [x - .008, y + .95, 0]); } }); gel([-2, w.v1 + .1], [-2, 15.3], 144.16);
  // Kiosk am unteren Platz, davor die Terrasse in halber Höhe
  { const a = -5.07, b = -1.98, c = 15.33, d = 20.08, o = 146.75; k.set(0x565a5d, T.METALL, 12, 14); k.box(a, 142.8, c, b, o, d, 'y'); k.set(0x33373a); k.box(a - .12, o - .1, c - .12, b + .12, o + .1, d + .12, ''); const F = (p, q, f) => k.wall(p, q, f); F([b, c], [a, c], l => { const g = 143.22; k.set(0x26292b); k.box(.15, g, 0, 1.7, g + 2.35, .05, 'z'); glasT(k); k.quad([.23, g + .08, .06], [1.62, g + .08, .06], [1.62, g + 2.25, .06], [.23, g + 2.25, .06]); k.set(STAHL); k.box(.9, g, .05, .95, g + 2.3, .09, 'z'); });
    F([a, c], [a, d], l => { const g = 143.2; for (let i = 0; i < 3; i++) { const x = .35 + i * 1.42; k.set(0xc9cbc9); k.box(x, g + .95, 0, x + 1.22, g + 2.45, .05, 'z'); glasT(k); k.quad([x + .07, g + 1.02, .06], [x + 1.15, g + 1.02, .06], [x + 1.15, g + 2.38, .06], [x + .07, g + 2.38, .06]); } }); }
  // Kleiner grauer Bau vor der Centralstation, Lage und Höhe gemessen, Ansicht geschätzt
  k.set(0x8b8e8f, T.METALL, 14, 25); k.box(-26.55, 142.4, 19.95, -20.45, 146.4, 23.85, 'y'); k.set(0x5d6163); k.box(-26.65, 146.38, 19.85, -20.35, 146.5, 23.95);
  // Markise des Grand Café: vier Bahnen auf schlanken Stützen
  { const a = 1.7, b = 14.4, c = -12.7, d = -7.35, y0 = 146.65, y1 = 146.05; for (let i = 0; i < 4; i++) { const x0 = a + (b - a) * i / 4 + .04, x1 = a + (b - a) * (i + 1) / 4 - .04; k.set(0x343a42); k.quad([x0, y1, d], [x1, y1, d], [x1, y0, c], [x0, y0, c]); k.set(0x2b3037); k.quad([x1, y1 - .02, d], [x0, y1 - .02, d], [x0, y0 - .02, c], [x1, y0 - .02, c]); k.set(0x343a42); k.box(x0, y1 - .22, d - .01, x1, y1, d + .01, 'xXyY'); } k.set(0x4a4e52); for (let i = 0; i < 5; i++) { const x = a + (b - a) * i / 4; for (const [v, y] of [[c + .1, y0], [d - .1, y1]]) k.rod([x, h(x, v) - .05, v], [x, y - .02, v], .035, 5); latte(k, [x, y1 - .02, d], [x, y0 - .02, c], .05, .08); } }
  // Drei große Schirme auf der Terrasse, Umriss aus dem Luftbild, Höhe aus dem DOM1
  for (const [u, v, a, b, e, o, f, g] of GROSS) { const y = h(u, v), P = [[-a, b], [a, b], [a, -b], [-a, -b]].map(p => [u + p[0], v + p[1]]); for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4]; k.set(f); k.face([[p[0], e, p[1]], [q[0], e, q[1]], [u, o, v]]); k.quad([p[0], e - .28, p[1]], [q[0], e - .28, q[1]], [q[0], e, q[1]], [p[0], e, p[1]]); k.set(g); k.face([[q[0], e - .015, q[1]], [p[0], e - .015, p[1]], [u, o - .015, v]]); k.set(0x8d9092); if (hi) latte(k, [p[0], e - .02, p[1]], [u, o - .06, v], .05, .07); } k.set(0x8d9092); k.cyl(u, v, .08, y - .05, o - .05, 8); k.box(u - .6, y - .05, v - .6, u + .6, y + .14, v + .6, 'y'); }
  // Pflanzgefäße: runde Töpfe, zwei lange Kästen an den Stufen.
  for (const [x, z] of TOEPFE) { const [u, v] = lokal(x, z), y = h(u, v); k.set(0x55585a, T.STEIN); k.lathe(u, v, [[.2, y - .05], [.3, y + .46], [.27, y + .46], [.26, y + .4], [0, y + .4]], 12); if (z < 68) busch(k, u, y + .38, v, .33, .5); else busch(k, u, y + .38, v, .5, 1.25); } for (const [x, z] of KAESTEN) { const [u, v] = lokal(x, z), y = Math.min(h(u - 1, v), h(u + 1, v)); k.set(0x4a382c); for (let i = 0; i < 3; i++) k.box(u - 1.05, y - .05 + i * .21, v - .45, u + 1.05, y + .14 + i * .21, v + .45, 'y'); for (const e of [-.62, 0, .62]) busch(k, u + e, y + .5, v, .42, .7); }
  // Abfallbehälter aus grauem Metall, OpenStreetMap
  for (const [x, z] of EIMER) { const [u, v] = lokal(x, z), y = h(u, v); k.set(0x8e9294, T.METALL, 40, 40); k.cyl(u, v, .2, y - .03, y + .86, 12, false); k.set(0x5c6062); k.lathe(u, v, [[.215, y + .86], [.215, y + .93], [.13, y + .93], [.12, y + .8]], 12); }
}); } };
// Standorte in Weltmetern nach dem Luftbild vom Juni 2025
export const TOEPFE = [[100.9, 61.2], [101.2, 62.6], [101.6, 64], [102.1, 65.6], [105.2, 67.1], [107, 66.9], [109, 66.3], [110.9, 65.8], [113, 65.3], [114.9, 64.9], [117.2, 64.6], [119, 63.9], [120.7, 63.3], [120.4, 69.2], [126.8, 67.1], [131.2, 66.3], [136.3, 65.3], [139.9, 66.6], [91, 71.4], [94.4, 76.7], [95, 82.3], [96.5, 85.9], [88.7, 82.6], [110, 73.7], [108.3, 74.9], [111.9, 81.6], [113.4, 90.3]];
export const GROSS = [[11.5, 6.3, 4.9, 4.6, 146.5, 148.75, 0xcfcfd1, 0xaeaeb0], [27.1, 4.75, 2.2, 3.2, 146.6, 147.75, 0x7c8086, 0x64686d], [31.6, 4.75, 2.2, 3.2, 146.6, 147.75, 0x7c8086, 0x64686d]];
export const KAESTEN = [[101.3, 72.9], [102.45, 83.3]], EIMER = [[86.4, 66], [93.5, 72.1], [103.55, 79.2]];
export const SOLIDS_C = [...[...PFEILER, [-3.15, .75, .5], ...STUETZEN.map(p => [...p, .16])].map(([u, v, r]) => [...welt(u, v), r]), ...TOEPFE.map(p => [...p, .32]), ...KAESTEN.flatMap(([x, z]) => [-.6, .6].map(d => [x + d * CO, z - d * SI, .5])), ...EIMER.map(p => [...p, .25]), ...GROSS.map(g => [...welt(g[0], g[1]), .65]), ...[0, 1, 2, 3, 4].flatMap(i => [-12.6, -7.45].map(v => [...welt(1.7 + 3.175 * i, v), .12])), ...[7.8, 9.3, 10.8, 12.3, 13.8, 15].map(v => [...welt(-2, v), .35])];
export const TXT_C = {
  carree_platz: ['Carree', 'Der Platz liegt zwischen Luisenplatz und Markthalle. Granitstufen führen auf die obere Terrasse vor der Centralstation.'],
  carree_nord: ['Carree, Ladenzeile', 'Vor den Läden an der Nordseite liegt ein langes Glasdach auf hellen Stahlrippen, dessen Vorderkante geschwungen ist.'],
  carree_west: ['Im Carree 7', 'Das Haus zwischen Luisenstraße und Carree öffnet sich zum Platz mit einer hohen Glasfront.'],
  carree_luisenplatz: ['Durchgang Luisenplatz', 'Eine kleine Passage führt vom Luisenplatz schräg durch das Haus ins Carree. In der Mitte liegt sie unter einem Glasdach.'],
  carree_luisenstrasse: ['Durchgang Luisenstraße', 'Breiter Durchgang über zwei Geschosse unter dem Brückenhaus, von der Luisenstraße ins Carree.'],
  carree_ecke: ['Eingang Luisenplatz', 'Die offene Hausecke mit dem grauen Pfeiler ist der Eingang vom Luisenplatz ins Carree.'],
  carree_ost: ['Carree, Ostseite', 'Das Haus mit den weißen Tafeln steht als Brücke über dem Weg zur Ernst Ludwig Straße.'],
  carree_ernst_ludwig: ['Durchgang Ernst Ludwig Straße', 'Der hohe Durchgang mit Läden verbindet die Fußgängerzone mit dem Carree.'] };
// Möbel für leben_moebel.js. Schirme: [x, z, Drehung, Farbe, Größe], Farbe aus dem Luftbild, Tische geschätzt
const OR = [.8, .25, .045, 0], WE = [.93, .92, .88, 0];
export const SCHIRME_C = [[118.2, 61.3, W, OR, .85], [121.4, 60.9, W, OR, .85], [79, 65, W, WE, .8], ...[18.9, 22.95].flatMap(u => [3.8, 7.85].map(v => [...welt(u, v), W, OR, 1]))];
const ecken = (u, v, a, b, n) => [[-a, -b], [a, -b], [-a, b], [a, b]].filter(([p, q]) => !(u + p > 18 && u + p < 23 && v + q < 5)).map(([p, q]) => [...welt(u + p, v + q), n]); // auf der Rampe stehen keine Tische
export const TISCHE_C = [...SCHIRME_C.slice(0, 3).flatMap(([x, z]) => [-1, 1].map(p => [x + p * CO, z - p * SI, 3])), ...[18.9, 22.95].flatMap(u => [3.8, 7.85].flatMap(v => ecken(u, v, 1, 1, 3))), ...GROSS.slice(1).flatMap(g => ecken(g[0], g[1], 1.1, 1.9, 4)), ...[0, 1, 2, 3, 4].flatMap(i => [-11.3, -8.9].map(v => [...welt(3 + i * 2.55, v), 3])), ...[-3.3, -1.1, 1.4, 3.4].flatMap(a => [-2.9, 2.7].map(b => [...welt(11.5 + a, 6.3 + b), 4])), [94.8, 79.6, 3], [109.4, 78.9, 3], [110.8, 80.4, 3]];
