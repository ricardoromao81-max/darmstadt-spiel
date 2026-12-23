// Geschäfte mit eigener Fassade: HiFi-Profis (Grafenstraße 29) und Kiosk am Weißen Turm. Nach Fotos nachgebaut, nur Namen und Farben, keine Logos.
import { T, circle, rect } from './landmarks_kit.js';
export const H = {};
export const SOLIDS_H = [[183.4, -6, 1.75], [-593.7, 1624.45, 1.8], [-1026.6, 1941.9, 2.1], [-1029.1, 1942.7, 2.1]];
const FETT = '900 46px "Barlow","Arial Black",Arial,sans-serif', GLAS = 0x34454f, STEIN = 0x3f4043, WEISS = 0xeeeeea, GELB = '#f2c500';

// Lokal: x entlang der Front (nach Norden), z zur Straße, Mitte der Hausfront als Nullpunkt
H.hifi_profis = { ids: [], c: [-143.15, 128.95], ang: 1.768, door: [0, 1.6], foot: [[-5.9, -.05], [5.9, -.05], [5.9, .12], [-5.9, .12]], build(k) {
  const L = -5.88, R = 5.88, A = -2.5, B = 2.75, Y0 = 3.32, OBEN = 15.35;
  const stein = () => k.set(STEIN, T.ASHLAR, 12, 6), glas = (x0, y0, x1, y1, z) => { k.set(GLAS, T.CURTAIN, 255, 255); k.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]); };
  const fenster = (x0, y0, x1, y1, z, n, quer) => { glas(x0, y0, x1, y1, z + .02); k.set(WEISS); const b = .05; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; k.box(x - b, y0, z, x + b, y1, z + .09); } for (const y of [y0, y1, ...(quer ? [quer] : [])]) k.box(x0 - b, y - b, z, x1 + b, y + b, z + .1); };
  // Erdgeschoss: Pfeiler und Sturz aus dunklem Stein, Hauseingang links. Die Schaufenster setzt die Ladenzeile davor.
  stein(); for (const [a, b] of [[L, -5.62], [-4.2, -4.02], [-2.56, -2.24], [2.58, 2.82], [5.74, R]]) k.box(a, -.4, -.05, b, Y0, .16);
  stein(); k.box(L, Y0, -.05, R, 3.8, .17); k.box(-5.62, 2.55, -.05, -4.2, Y0, .16);
  k.set(0x17181a); k.quad([-5.62, 0, .07], [-4.2, 0, .07], [-4.2, 2.55, .07], [-5.62, 2.55, .07]); k.set(WEISS); k.box(-4.96, 0, .07, -4.88, 2.55, .12); k.sign('29', -4.91, 2.72, .15, .22, { color: '#e8e8e8' });
  // Obergeschosse links und rechts vom Erker, etwas vor der alten Hauswand
  k.push().move(0, 0, .14);
  const N = 4, h = (OBEN - 3.8) / N;
  for (const [a, b, n] of [[L, A, 3], [B, R, 2]]) for (let i = 0; i < N; i++) { const y = 3.8 + i * h; stein(); k.box(a, y + h - .62, -.05, b, y + h, .12); stein(); k.box(a, y, -.05, a + .12, y + h, .12); k.box(b - .12, y, -.05, b, y + h, .12); fenster(a + .17, y + .06, b - .17, y + h - .66, .02, n, y + 1.05);
    if (!i) { k.set(0x55636b); k.box(a + .22, y + .12, .03, b - .22, y + 1.0, .085); const s = n == 3 ? .39 : .34; k.sign('HIFI-PROFIS', (a + b) / 2, y + .3, .13, s, { color: GELB, font: FETT, glow: 1 }); } }
  // Runder Glaserker ab dem ersten Stock
  const s = 1.2, w = (B - A) / 2, r = (w * w + s * s) / (2 * s), m = (A + B) / 2, a0 = Math.asin(w / r), n = k.hi ? 6 : 4, P = []; for (let i = 0; i <= n; i++) { const t = -a0 + 2 * a0 * i / n; P.push([m + Math.sin(t) * r, s - r + Math.cos(t) * r]); }
  k.set(0xd9d8d3); k.flat(P, Y0 + .02); stein(); k.flat(P, 16.4); k.set(0xc9c8c4); k.box(A, Y0 - .02, .1, B, Y0 + .03, .3);
  for (let i = 0; i < n; i++) k.wall(P[i], P[i + 1], b => { stein(); k.quad([0, Y0, 0], [b, Y0, 0], [b, 3.8, 0], [0, 3.8, 0]); for (let j = 0; j < N; j++) { const y = 3.8 + j * h; stein(); k.quad([0, y + h - .62, 0], [b, y + h - .62, 0], [b, y + h, 0], [0, y + h, 0]); fenster(.03, y + .06, b - .03, y + h - .66, -.04, 1, y + 1.05); if (!j) { k.set(0xb9c6ca); k.quad([.08, y + .12, .03], [b - .08, y + .12, .03], [b - .08, y + 1.0, .03], [.08, y + 1.0, .03]); } } stein(); k.quad([0, OBEN, 0], [b, OBEN, 0], [b, 16.4, 0], [0, 16.4, 0]); });
  k.set(0xe8e8e4); k.box(L - .02, OBEN - .02, -.2, R + .02, OBEN + .1, .2); k.pop();
} };

// Parkdeck auf dem Dach von Hornbach mit geschwungener Rampe: Lage der Rampe, Stellplätze, Masten und Autos nach dem Luftbild, Höhe des Decks aus LoD2. Höhenverlauf der Rampe, Brüstung und Eingangsblende geschätzt
H.parkdeck_hornbach = { ids: [], frei: 1, c: [-845.2, -1788], ang: .0567, door: [17.8, -46.6], foot: [[50.1, 37.5], [-61, 38.2], [-61.3, -36.6], [58.4, -38.1], [62.5, -38.1], [63, 23.4], [63.1, 37.4]], build(k) {
  const D = 135.6 - k.base, y = D + .07, BETON = 0xa7a49b, ORANGE = 0xe8741c, F = this.foot, oben = (a, b, c, d) => { const n = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); n > 0 ? k.quad(a, b, c, d) : k.quad(d, c, b, a); };
  k.set(BETON); k.flat(F, y); for (const i of [0, 1, 4, 5, 6]) k.wall(F[(i + 1) % 7], F[i], l => k.box(0, D - .1, -.12, l, D + 1, .04, 'y')); // niedrige Brüstung, im Norden steht schon die hohe aus LoD2
  // Stellplätze: x, z von, z bis, Tiefe. Tiefe über 7 Meter heißt Doppelreihe
  k.set(0xdededa); const S = (x0, z0, x1, z1) => oben([x0, y + .03, z0], [x1, y + .03, z0], [x1, y + .03, z1], [x0, y + .03, z1]), b = k.hi ? .07 : .12;
  for (const [x, z0, z1, w] of [[-47.2, -15.9, 24.2, 10.8], [-30.3, -16.1, 23.4, 10.4], [-14.1, -12.8, 24.3, 10.3], [2.7, -16.7, 24.1, 10.2], [18.4, -16.6, 23.7, 10.8], [35, -16.6, 24.1, 11.3], [1.7, -34.2, -24.6, 10.4], [18.4, -34.1, -23.3, 10.3], [33.8, -34.1, -24, 12], [-59.2, -12.4, 27.8, 6], [55.8, -33.1, 30.2, 6.2]]) {
    for (const u of w > 7 ? [0, w / 2, w] : [x > 0 ? 0 : w]) S(x + u - b, z0, x + u + b, z1); if (k.hi) for (let i = 0, n = Math.round((z1 - z0) / 2.6); i <= n; i++) { const z = z0 + (z1 - z0) * i / n; S(x, z - b, x + w, z + b); } }
  S(-59.3, 31.2 - b, 52, 31.2 + b); if (k.hi) for (let i = 0; i <= 46; i++) S(-59.3 + i * 2.42 - b, 31.2, -59.3 + i * 2.42 + b, 36.9);
  // Rampe von der Einfahrt über den Bogen aufs Deck
  const R = [[-2.4, -81.6], [-3.3, -85.3], [-5.5, -88.8], [-10.6, -92], [-18.3, -93.1], [-26, -91.9], [-33, -88.4], [-37.6, -82.9], [-39.5, -74.8], [-39.8, -62.4], [-40.2, -39.3], [-40.6, -25.7]], N = R.length, g0 = k.H(...R[0]), YR = [126.36, 126.86, 127.4, 128.14, 129.2, 130.24, 131.33, 132.35, 133.38, 134.88, 135.45, 135.7]; // absolut, dieselben Höhen stehen in einbau.py
  const P = R.map((p, i) => { const a = R[Math.max(0, i - 1)], c = R[Math.min(N - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l, h = YR[i] - k.base; return { h, s: [1, -1].map(q => [p[0] + nx * 4.5 * q, p[1] + nz * 4.5 * q]) }; });
  for (let i = 0; i < N - 1; i++) { const p = P[i], q = P[i + 1]; k.set(0x9c9a93); oben([p.s[0][0], p.h, p.s[0][1]], [p.s[1][0], p.h, p.s[1][1]], [q.s[1][0], q.h, q.s[1][1]], [q.s[0][0], q.h, q.s[0][1]]);
    for (const j of [0, 1]) { const a = p.s[j], c = q.s[j], W = (u, v, w, z) => { const A = [a[0], u, a[1]], B = [c[0], v, c[1]], C = [c[0], z, c[1]], E = [a[0], w, a[1]]; k.quad(A, B, C, E); k.quad(B, A, E, C); }; if (i < N - 2) { k.set(BETON); W(-1.5, -1.5, p.h, q.h); } k.set(ORANGE); W(p.h, q.h, p.h + 1.1, q.h + 1.1); } }
  k.set(ORANGE); k.box(-45.6, D, -39.3, -45, D + 2.9, -32.6); k.box(-35.8, D, -39.3, -35.2, D + 2.9, -32.6); k.box(-45.6, D + 2.4, -39.4, -35.2, D + 2.9, -32.5); k.set(0x24272a); for (const z of [-39.2, -32.8]) { const u = z < -36 ? 1 : -1; k.quad([-40.4 + u * 4.6, D - .3, z], [-40.4 - u * 4.6, D - .3, z], [-40.4 - u * 4.6, D + 2.4, z], [-40.4 + u * 4.6, D + 2.4, z]); } // Durchfahrt unter der Brüstung
  k.set(0x9a9c9c); k.rod([-7.2, 3 + g0, -81.2], [2.4, 3 + g0, -81.2], .09, 5); for (const x of [-7.2, 2.4]) k.rod([x, g0 - .3, -81.2], [x, 3 + g0, -81.2], .07, 5); k.set(0xf0d020); k.box(-6.4, 2.45 + g0, -81.25, 1.6, 2.7 + g0, -81.15); // Höhenbegrenzung
  // Eingang im Norden: orange Blende hinter dem Schild
  k.wall([33.9, -46.2], [1.8, -46.02], l => { k.set(ORANGE); k.box(0, 4.6, -.3, l, 6.7, .06); k.box(0, 0, -.3, .7, 4.6, .06); k.box(l - .7, 0, -.3, l, 4.6, .06); });
  // Lichtmasten, Dächer für Einkaufswagen, Autos
  for (const [x, z] of [[-44.8, -14.9], [-22.6, -15.1], [5.1, -15.1], [43.2, -15.2], [-44.3, 22.5], [-22.9, 22.1], [5, 22.2], [43, 21.9]]) { k.set(0xb8b5ac); if (k.hi) k.box(x - .5, y, z - .5, x + .5, y + .7, z + .5, 'y'); k.set(0x8d9294); k.rod([x, y, z], [x, y + 8, z], .08, 5); if (k.hi) for (const q of [-1, 1]) { k.rod([x, y + 8, z], [x + q, y + 8.1, z], .04, 4); k.box(x + q - .3, y + 8.02, z - .15, x + q + .3, y + 8.16, z + .15); } }
  if (!k.hi) return; for (const [x, z] of [[-42.4, -4.2], [24.5, -4.6]]) { k.set(0x8d9294); for (const u of [-4.4, 0, 4.4]) for (const v of [-1.2, 1.2]) k.rod([x + u, y, z + v], [x + u, y + 2.2, z + v], .04, 4); k.set(0xb9c4c8); k.box(x - 4.6, y + 2.2, z - 1.4, x + 4.6, y + 2.28, z + 1.4); }
  const LACK = [0x26282b, 0xe9e9e7, 0x8d9196, 0x33363a, 0xc9ccce, 0x7a2420, 0x2f4560], auto = (x, z, quer, i) => { k.push().move(x, y, z).rotY(quer ? Math.PI / 2 : i % 2 ? Math.PI : 0); const h = i % 5 ? 0 : .22, f = LACK[(i * 5 + (i >> 2)) % 7]; k.set(f); k.box(-2.15, .3, -.88, 2.15, .92 + h, .88, 'y'); k.loft(rect(-1.75, -.82, 1.05, .82), .92 + h, rect(-1.3, -.66, .4, .66), 1.42 + h * 2); k.set(0x1c2126); for (const v of [-1, 1]) k.box(-1.2, 1 + h, v * .78 - .01, .45, 1.3 + h * 1.6, v * .78 + .01); k.set(f); k.flat(rect(-1.3, -.66, .4, .66), 1.42 + h * 2); k.set(0x17181a); for (const u of [-1.35, 1.35]) for (const v of [-.8, .8]) k.box(u - .32, 0, v - .1, u + .32, .62, v + .1, 'Y'); k.pop(); };
  AUTOS_DECK.forEach(([x, z, q], i) => { if (!k.lite || i % 2) auto(x, z, q, i); });
} };
const AUTOS_DECK = [[-40, -15.1], [-40, -11.9], [-40.1, -6.8], [-28.5, -15.1], [-22.9, -9.4], [-28.7, -7], [-23.2, -4.3], [-12.2, -12.5], [-11.8, -6.7], [-28.3, 1.2], [-39.6, 6.8], [-42.4, 1.1], [-56.9, 6.4], [9.3, -24.5], [26, -32.5], [36.6, -30], [37.3, -27.5], [42.7, -27.6], [36.9, -25], [42, -24.8], [43.7, -32.9], [38.1, -15.5], [8.8, 3.6], [9.7, 14.9], [9.6, 17.4], [9.9, 19.9], [21.7, 11.8], [26, 14.6], [26.3, 17.5], [21.5, 23], [26.3, 23], [37.6, 14.8], [37.8, 20.2], [37.9, 22.5], [-28.4, 17.6], [-23.2, 17.2], [53.4, -31.1], [53.3, -28.3], [53.1, -25.7], [53, -23.1], [52.7, -17.8], [52.5, -15.2], [55, -12], [54.9, -9.5], [54.7, -6.9], [54.6, -4.2], [54.3, 1], [54.1, 4], [54, 6.5], [53.8, 9.2], [53.6, 12.3], [53.5, 14.7], [53.2, 19.7], [52.9, 24.4], [52.8, 26.8], [52.6, 29.6], [-16.9, 33.5, 1], [-5.2, 33.1, 1], [-3, 33.5, 1], [5.3, 33.5, 1], [10.5, 33.6, 1], [20.5, 33.3, 1], [28.5, 33.2, 1], [30.8, 33.5, 1], [33.6, 33.5, 1]];

// Nostalgie-Kiosk Moltkestraße 1A: runder Glaskiosk mit weitem Dach und Kuppel, nach Foto von 2016, Grundkreis aus OSM, Dach nach Luftbild. Lage der Tür geschätzt
H.kiosk_moltkestrasse = { ids: [], c: [-593.7, 1624.45], ang: -.53, door: [0, 1.7], foot: circle(0, 0, 1.6, 14), build(k) {
  const n = 9, W = Math.PI * 2 / n, r0 = 1.56, r1 = 1.92, Y0 = .82, Y1 = 2.3, RAHMEN = 0x3d3429, p = (t, r) => [Math.sin(t) * r, Math.cos(t) * r];
  k.set(0x585754); k.prism(circle(0, 0, 2.7, 24), -.5, .03); k.set(0xa3a29e); k.lathe(0, 0, [[1.6, -.3], [1.6, Y0]], 28); k.set(0x4a4038); k.lathe(0, 0, [[1.6, Y0], [1.66, Y0 + .02], [1.66, Y0 + .07], [1.5, Y0 + .07]], 28);
  for (let i = 0; i < n; i++) { const a = (i - .5) * W, b = a + W, tuer = !i, [ax, az] = p(a, r0), [bx, bz] = p(b, r0), [cx, cz] = p(b, r1), [dx, dz] = p(a, r1);
    if (tuer) { k.wall(p(a, 1.74), p(b, 1.74), l => { const m = l / 2; k.set(RAHMEN); k.box(m - .5, 0, -.06, m + .5, 2.32, .03); k.set(0xb59a5c); k.quad([m - .42, .12, .035], [m + .42, .12, .035], [m + .42, .5, .035], [m - .42, .5, .035]); k.set(GLAS, T.CURTAIN, 255, 255); k.quad([m - .42, .56, .035], [m + .42, .56, .035], [m + .42, 2.22, .035], [m - .42, 2.22, .035]); k.set(0x9c9a94); k.box(m - .6, -.2, .03, m + .6, .13, .55); }); k.set(0x4f4840); k.quad([ax, Y0, az], [bx, Y0, bz], [cx, Y1, cz], [dx, Y1, dz]); continue; }
    k.set(0x8a7a52, T.CURTAIN, 255, 255); k.quad([ax, Y0 + .06, az], [bx, Y0 + .06, bz], [cx, Y1, cz], [dx, Y1, dz]); k.set(RAHMEN); if (i > 1) k.rod([ax, Y0, az], [dx, Y1, dz], .035, 5); }
  for (const t of [.5, -.5]) { const [ax, az] = p(t * W, r0), [dx, dz] = p(t * W, r1); k.set(RAHMEN); k.rod([ax, Y0, az], [dx, Y1, dz], .035, 5); }
  if (k.hi) for (let i = 1; i < n; i++) { const t = i * W, q = .93, P = (u, y, o) => { const r = r0 + (r1 - r0) * (y - Y0) / (Y1 - Y0) - o, [x, z] = p(t, r * Math.cos(W / 2)); return [x + Math.cos(t) * u, y, z - Math.sin(t) * u]; }; for (const [u, y, w, h] of [[-.38, 1.62, .3, .34], [.02, 1.62, .34, .3], [-.36, 1.2, .34, .3], [.08, 1.22, .3, .34]]) { k.set((i + (u > 0)) % 3 ? 0xe9e6dc : 0xd9cfae); k.quad(P(u, y, -.012), P(u + w, y, -.012), P(u + w, y + h, -.012), P(u, y + h, -.012)); } }
  k.set(0xd6d5cf); k.lathe(0, 0, [[0, Y1], [1.95, Y1], [2.5, Y1 + .12]], 32); k.set(0x4a4d50); k.lathe(0, 0, [[2.5, Y1 + .1], [2.55, Y1 + .12], [2.55, Y1 + .24], [2.48, Y1 + .26]], 32);
  k.set(0x5c6266, T.SEAM); k.lathe(0, 0, [[2.5, Y1 + .25], [1.42, Y1 + .5], [1.36, Y1 + .56], [1.28, Y1 + .78], [1.05, Y1 + 1.02], [.7, Y1 + 1.2], [.3, Y1 + 1.29], [0, Y1 + 1.31]], 32);
} };

// Kiosk am Südbahnhof (Haardtring): geschwungenes weißes Dach, runde Ecke, Riemchen im Sockel, nach Foto von 2023. Grundriss LoD2, Name nach OSM, Farben des Schilds nach dem Foto
H.kiosk_suedbahnhof = { ids: [], c: [-1027.8, 1942.25], ang: -2.805, door: [2.2, 1.6], foot: [[-2.5, -2.05], [3.35, -2.05], [3.35, 1.9], [2.65, 1.9], [2.65, 1.15], [-2.5, 1.15]], build(k) {
  const CREME = 0xf1ead0, ROT = 0xb8202c, m = k.hi ? 7 : 3, P = [[-2.5, -2.05], [-2.5, .15]]; for (let i = 1; i <= m; i++) { const a = i / m * Math.PI / 2; P.push([-1.5 - Math.cos(a), .15 + Math.sin(a)]); } P.push([1.85, 1.15]);
  P.slice(0, -1).forEach((a, i) => k.wall(a, P[i + 1], l => { if (!i) { k.set(CREME); k.quad([0, -.4, 0], [l, -.4, 0], [l, 2.85, 0], [0, 2.85, 0]); return; }
    k.set(0xb98548); k.quad([0, -.4, 0], [l, -.4, 0], [l, 1.02, 0], [0, 1.02, 0]); if (k.hi) { k.set(0xd8b67c); const s = Math.max(1, Math.round(l / .15)); for (let j = 0; j < s; j++) { const u = (j + .25) * l / s; k.quad([u, -.3, .006], [u + l / s / 2, -.3, .006], [u + l / s / 2, 1.0, .006], [u, 1.0, .006]); } }
    k.set(0x8c8a84); k.box(-.02, 1.02, -.1, l + .02, 1.07, .08); k.set(GLAS, T.CURTAIN, 255, 255); k.quad([0, 1.07, -.02], [l, 1.07, -.02], [l, 2.38, -.02], [0, 2.38, -.02]); k.set(0xb9b8b2); const f = l > 1 ? 4 : 1; for (let j = 0; j <= f; j++) if (f > 1 || i % 3 == 1) k.box(j * l / f - .025, 1.07, -.04, j * l / f + .025, 2.38, .03); if (f > 1) k.box(0, 1.72, -.04, l, 1.77, .035);
    k.set(ROT); k.box(-.01, 2.38, -.1, l + .01, 2.78, .06); if (f > 1) { k.sign('CANNAMAT', l * .36, 2.47, .075, .2, { color: '#ffffff', font: FETT, glow: 1 }); k.sign('24/7', l * .82, 2.47, .075, .2, { color: '#ffffff', font: FETT, glow: 1 }); } }));
  k.set(CREME); k.box(1.85, -.4, -.3, 2.65, 2.85, 1.0); k.box(2.65, -.4, -2.05, 3.35, 2.85, 1.9); k.quad([3.35, -.4, -2.05], [-2.5, -.4, -2.05], [-2.5, 2.85, -2.05], [3.35, 2.85, -2.05]);
  k.set(0xeeeeec); k.box(1.9, 0, 1.0, 2.6, 2.2, 1.05); k.set(0x4b555b); k.quad([2.0, 1.08, 1.06], [2.5, 1.08, 1.06], [2.5, 2.0, 1.06], [2.0, 2.0, 1.06]); k.set(ROT); k.quad([2.0, .12, 1.06], [2.5, .12, 1.06], [2.5, .98, 1.06], [2.0, .98, 1.06]); k.sign('EINGANG', 2.25, 2.05, 1.07, .08, { color: '#b8202c', font: FETT });
  const D = [[3.38, -2.1], [3.38, 1.95], [2.3, 1.85], [1.2, 1.8], [.2, 1.9], [-.8, 2.06], [-1.7, 2.16], [-2.5, 2.05], [-3.1, 1.7], [-3.42, 1.1], [-3.5, .3], [-3.4, -.7], [-3.1, -1.6], [-2.8, -2.1]];
  k.set(0xf2f2ef); k.prism(D, 2.85, 3.2, false, true); k.set(0x777b7e); k.prism(D, 3.2, 3.28, true, false); k.set(0xe6e6e2); for (const x of [-2.5, -.6]) k.rod([x, 3.25, .5], [x, 4.15, .5], .035, 5); for (const y of [3.5, 4.12]) k.rod([-2.5, y, .5], [-.6, y, .5], .035, 5); k.rod([-.6, 4.1, .5], [-.3, 3.25, -.6], .03, 5);
} };

// Rundkiosk mit weißem Dach, z zeigt nach Süden zum Platz
H.kiosk_weisser_turm = { ids: [], c: [183.4, -6], ang: -.35, door: [0, 2.6], foot: circle(0, 0, 1.6, 12), build(k) {
  const R = 1.62, n = 12, P = circle(0, 0, R, n), W = Math.PI * 2 / n;
  k.set(0x5a2e2a); k.lathe(0, 0, [[R + .03, -.3], [R + .03, .14]], 24);
  for (let i = 0; i < n; i++) { const a = i * W, b = a + W, p = t => [Math.sin(t) * R, Math.cos(t) * R]; k.wall(p(a), p(b), l => { k.set(0xf0efea); k.box(0, .1, -.1, l, .98, 0); if (k.hi) { k.set(0x55565a); for (let x = .06; x < l; x += .12) k.box(x, .16, 0, x + .025, .92, .012); } k.set(0xf0efea); k.box(0, .98, -.05, l, 1.06, .1); const zu = i >= 5 && i <= 8;
      if (zu) { k.set([0x3e9b45, 0xe9e7e0, 0x2f5f9e, 0xe9e7e0][i - 5]); k.quad([.05, 1.06, .01], [l - .05, 1.06, .01], [l - .05, 2.05, .01], [.05, 2.05, .01]); } else { k.set(GLAS, T.CURTAIN, 255, 255); k.quad([0, 1.06, -.02], [l, 1.06, -.02], [l, 2.05, -.02], [0, 2.05, -.02]); }
      k.set(0xf0efea); k.box(0, 1.06, -.05, .05, 2.45, .04); k.box(l - .05, 1.06, -.05, l, 2.45, .04); k.set(zu ? 0xf0efea : 0xffd400); k.quad([.05, 2.08, .02], [l - .05, 2.08, .02], [l - .05, 2.42, .02], [.05, 2.42, .02]); if (!zu && i % 2 == 0) k.sign('LOTTO', l / 2, 2.15, .03, .17, { color: '#d2001a', font: FETT }); }); }
  k.set(0xf3f2ee); k.lathe(0, 0, [[0, 2.45], [2.55, 2.5], [2.62, 2.56], [2.62, 2.72]], 32); k.set(0x3a3b3d); k.lathe(0, 0, [[2.62, 2.72], [2.6, 2.78], [0, 2.86]], 32);
  k.push().move(0, 0, 1.75); k.set(0xf6f5f1); k.box(-1.7, 2.82, -.08, 1.1, 3.4, .08); k.sign('PRESSE', -.3, 2.95, .09, .32, { color: '#c3141e', font: FETT, glow: 1 }); k.set(0xe7e9ea); k.box(1.2, 2.82, -.08, 1.95, 3.75, .08); k.set(0x2468a8); k.shape(circle(1.575, 3.42, .23, 18), .08, .12); k.sign('AM WEISSEN TURM', 1.575, 2.95, .09, .07, { color: '#222222' }); k.pop();
  k.set(0x2f5f9e); k.box(-2.75, 0, .5, -2.25, 1.7, 1.0); k.set(0xe8e6df); k.box(-2.7, .35, 1.0, -2.3, 1.45, 1.02); // Zeitungsständer
} };
