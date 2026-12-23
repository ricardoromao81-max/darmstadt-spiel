// Kleine Bauten der Gründerzeitviertel: Kiosk Kantplatz, Tor am Orangeriegarten, Kapellberg, Gartenmauer Klappacher Straße 106, Torbögen Herdweg 79 und Prinz-Christians-Weg 2, Brunnen Trinkender Jüngling.
// Lage aus OSM, LoD2 und Luftbild DOP20. Höhen und Aufriss nach freien Fotos (Wikimedia Commons) geschätzt, nur angesehen, keine Fotos als Textur.
import { T, rect } from './landmarks_kit.js';
const { sin, cos, PI } = Math;
export const V = {};
const oct = (r, x = 0, z = 0) => Array.from({ length: 8 }, (_, i) => { const a = PI / 8 + i * PI / 4; return [x + cos(a) * r, z + sin(a) * r]; });
const bogen = (k, x, y, r, n = k.hi ? 12 : 7, a0 = 0, a1 = PI) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + cos(a) * r, y + sin(a) * r]; });
const zaun = (k, x0, x1, z, y0, y1, dx, spitze) => { k.set(0x26302c); for (const y of [y0 + .12, y1 - .3]) k.box(x0, y, z - .02, x1, y + .05, z + .02); if (!k.hi) dx *= 2; const n = Math.max(2, Math.round((x1 - x0) / dx)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; k.box(x - .013, y0, z - .013, x + .013, y1, z + .013, 'yY'); } if (spitze && k.hi) { k.set(0xc9a13f, T.GILD); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, d = .035; k.pyramid(rect(x - d, z - d, x + d, z + d), y1, x, z, .2); } } };

/* ---------- Kiosk am Kantplatz, August Buxbaum: Achteck aus Putz mit Kupferdach ---------- */
V.kiosk_kantplatz = { ids: [], c: [404.35, -554.45], ang: 0, door: [0, 1.8], foot: oct(1.55), build(k) {
  k.set(0xe9e5db); k.loft(oct(1.5), 0, oct(1.55), .12); k.loft(oct(1.42), .12, oct(1.68), 1.12); k.loft(oct(1.68), 1.12, oct(1.74), 1.16); k.loft(oct(1.74), 1.16, oct(1.74), 1.26); k.loft(oct(1.74), 1.26, oct(1.4), 1.3); k.loft(oct(1.4), 1.3, oct(1.4), 2.5);
  const E = oct(1.4); for (let i = 0; i < 8; i++) k.wall(E[(i + 1) % 8], E[i], w => { k.set(0xcfcabd); if (k.hi) for (const u of [.04, w - .16]) k.box(u, 1.3, 0, u + .12, 2.45, .04, 'zy'); if (i % 2) { k.set(0x2c2f33); k.box(w * .24, 1.42, 0, w * .76, 2.32, .03, 'zy'); } });
  k.set(0x4a3f35); k.loft(oct(1.4), 2.42, oct(2.3), 2.58); k.set(0x5d9c86, T.GREEN); k.loft(oct(2.36), 2.58, oct(2.36), 2.68); k.loft(oct(2.36), 2.68, oct(1.2), 3.05); k.loft(oct(1.2), 3.05, oct(.42), 3.52); k.pyramid(oct(.42), 3.52, 0, 0, .34);
} };

/* ---------- Nordtor des Orangeriegartens ---------- */
V.orangerie_nordtor = { ids: [], c: [155.7, 1487.3], ang: 0, door: [0, 0], foot: rect(-4, -.7, 4, .7), build(k) {
  for (const s of [-1, 1]) { k.push().move(s * 3.35, 0, 0);
    k.set(0x8d8070, T.ASHLAR); k.box(-.86, -.4, -.72, .86, 1.05, .72, 'y'); k.set(0xa67f70, T.ASHLAR); k.box(-.72, 1.05, -.6, .72, 4.55, .6, 'yY'); k.set(0x987165); k.box(-.8, 4.55, -.68, .8, 4.72, .68); k.box(-.9, 4.72, -.78, .9, 4.98, .78); k.box(-.72, 4.98, -.6, .72, 5.14, .6, 'y');
    if (k.hi) { k.set(0x987165); for (const z of [-1, 1]) k.box(-.5, 1.4, z * .6 - .03, .5, 4.2, z * .6 + .03); }
    k.set(0x776a58); const b = (x, y, z, a, h, t) => { k.push().move(x, y, z).scale(a, h, t); k.ball(0, 0, 0, 1, 10); k.pop(); }; // Trophäe mit Helm und Waffen, vereinfacht
    b(0, 5.5, 0, .62, .42, .46); b(0, 5.95, 0, .36, .42, .32); b(0, 6.42, .02, .2, .24, .22); if (k.hi) for (const q of [-1, 1]) { b(q * .45, 5.45, .2, .24, .3, .24); k.rod([q * .2, 5.3, -.1], [q * .72, 6.2, -.12], .05, 6); }
    k.pop();
    // Flügel des Gitters auf der Mauer, Torflügel offen nach innen
    const a = s * 4.15, e = s * 10.2; k.set(0x8d8070, T.ASHLAR); k.box(Math.min(a, e), -.4, -.24, Math.max(a, e), 1.4, .24, 'y'); zaun(k, Math.min(a, e), Math.max(a, e), 0, 1.4, 3.7, .2, true);
    k.push().move(s * 2.6, 0, .3).rotY(PI / 2 + s * .12); zaun(k, -2.5, 0, 0, .1, 3.5, .17, true); k.pop(); }
} };

/* ---------- Ecke am Kapellberg: Terrasse aus Bruchstein mit Türmchen ---------- */
V.kapellberg = { ids: [], c: [-88.35, 1628.8], ang: .722, door: [0, 1], foot: [[-1.7, 0], [1.7, 0], [6.9, -5.6], [0, -8.5], [-7.6, -5.2]], build(k) {
  const L = [-7.6, -5.2], R = [6.9, -5.6], P = [[-1.7, 0], [1.7, 0], R, [0, -8.5], L], RT = 0x7f5a50, st = 0x6d625f, H = 3.45;
  k.set(st, T.RUBBLE); k.prism(P, -.8, H, true); k.set(0x4a4341); k.band(P, -.1, .25, .05);
  k.set(RT, T.ASHLAR); k.band(P, H, H + .22, .12);
  k.set(st, T.RUBBLE); for (const [a, b] of [[L, [-1.7, 0]], [[1.7, 0], R]]) k.wall(a, b, w => { k.box(0, H + .22, -.34, w, H + .92, 0); k.set(RT); k.box(0, H + .92, -.4, w, H + 1.04, .06); k.box(a === L ? 0 : w - .6, H, -.6, a === L ? .6 : w, H + 1.75, .05); k.pyramid(rect(a === L ? -.05 : w - .65, -.65, a === L ? .65 : w + .05, .1), H + 1.75, a === L ? .3 : w - .3, -.28, .35);
    zaun(k, .6, w - .3, -.17, H + 1.04, H + 1.75, .22); k.set(0xd8cdb8); const u = w / 2; k.shape([[u - 1.35, .55], [u + 1.35, .55], [u + 1.35, 2.2], [u + .9, 2.5], [u, 2.65], [u - .9, 2.5], [u - 1.35, 2.2]], 0, .05); k.set(0xb9b8b2, T.STRIPE); k.box(u - .8, 1.05, .05, u + .8, 2.1, .08, 'z'); k.set(st, T.RUBBLE); });
  // Eingang und Türmchen
  k.set(RT, T.ASHLAR); k.shape([[-.95, 0], [-.62, 0], [-.62, 2.1], ...bogen(k, 0, 2.1, .62, 8, PI, 0), [.62, 0], [.95, 0], [.95, 2.2], ...bogen(k, 0, 2.2, .95, 8)], 0, .16); k.set(0x74392f); k.shape([[-.62, 0], [.62, 0], [.62, 2.1], ...bogen(k, 0, 2.1, .62, 8)], .02, .06);
  k.set(st, T.RUBBLE); k.box(-1.35, H, -2.55, 1.35, H + 1.3, .02, 'y'); k.set(RT); k.box(-1.45, H + 1.3, -2.65, 1.45, H + 1.5, .12); const y0 = H + 1.5, y1 = H + 2.95; for (const x of [-1.25, -.17, .91]) for (const z of [-2.45, -.42]) k.box(x, y0, z, x + .34, y1, z + .34, 'yY'); for (const z of [-1.44]) for (const x of [-1.25, .91]) k.box(x, y0, z, x + .34, y1, z + .34, 'yY'); k.set(0x7b574d); k.box(-1.35, y1, -2.55, 1.35, y1 + .5, .02);
  k.set(0x3f464e, T.SLATE); const Q = (a, b) => rect(-a, -1.265 - b, a, -1.265 + b); k.loft(Q(1.68, 1.62), y1 + .45, Q(1.2, 1.12), y1 + 1.2); k.loft(Q(1.2, 1.12), y1 + 1.2, Q(.72, .2), y1 + 3.1); k.flat(Q(.72, .2), y1 + 3.1); k.set(0xc9ced0); for (const x of [-.55, .55]) { k.rod([x, y1 + 3.1, -1.265], [x, y1 + 3.95, -1.265], .035, 5); k.ball(x, y1 + 3.75, -1.265, .12, 8); }
} };

/* ---------- Gartenmauer mit zwei Pavillons, Klappacher Straße 106 ---------- */
V.klappacher_mauer = { ids: [], c: [381.75, 2063.15], ang: -1.0558, door: [0, .8], foot: rect(-14.7, -4.5, 14.7, .1), build(k) {
  const PU = 0xcdb794, ST = 0xa98d74, ZI = 0x96604b;
  for (const s of [-1, 1]) { const X = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)], [a, b] = X(10.05, 14.7);
    k.set(PU); k.box(a, .8, -4.5, b, 2.9, 0, 'yY'); k.set(ST, T.ASHLAR); k.box(a - .06, -.8, -4.56, b + .06, .85, .06, 'y');
    // Mansarddach, außen geschwungener Giebel mit Schornstein
    k.set(ZI, T.TILE); const i0 = s * 9.8, g = s * 14.55, z0 = .3, z1 = -4.8; const F = p => k.face(s > 0 ? p : p.slice().reverse()); F([[i0, 2.85, z0], [g, 2.85, z0], [g, 3.75, -.25], [s * 10.35, 3.75, -.25]]); F([[s * 10.35, 3.75, -.25], [g, 3.75, -.25], [g, 5.05, -2.25], [s * 12.1, 5.05, -2.25]]); F([[g, 2.85, z1], [i0, 2.85, z1], [s * 10.35, 3.75, -4.25], [g, 3.75, -4.25]]); F([[g, 3.75, -4.25], [s * 10.35, 3.75, -4.25], [s * 12.1, 5.05, -2.25], [g, 5.05, -2.25]]); F([[i0, 2.85, z1], [i0, 2.85, z0], [s * 10.35, 3.75, -.25], [s * 10.35, 3.75, -4.25]]); F([[s * 10.35, 3.75, -4.25], [s * 10.35, 3.75, -.25], [s * 12.1, 5.05, -2.25]]);
    const G = [[-4.62, 2.7], [-4.62, 3.15], [-4.2, 3.35], [-3.85, 3.8], [-3.6, 4.5], [-3.1, 5.15], [-2.6, 5.4], [-1.9, 5.4], [-1.4, 5.15], [-.9, 4.5], [-.65, 3.8], [-.3, 3.35], [.12, 3.15], [.12, 2.7]]; k.push().move(s * 14.62, 0, 0).rotY(-PI / 2); k.set(PU); k.shape(G, -.12, .12); if (k.hi) { k.set(0x9fa6a6); for (let i = 1; i + 2 < G.length; i++) k.quad([G[i][0], G[i][1] + .04, .16], [G[i][0], G[i][1] + .04, -.16], [G[i + 1][0], G[i + 1][1] + .04, -.16], [G[i + 1][0], G[i + 1][1] + .04, .16]); } k.pop(); k.set(ST); k.box(s * 14.6 - .22, 5.35, -2.6, s * 14.6 + .22, 5.8, -1.9);
    k.set(0x3b3f42); k.push().move(s * 12.4, 2.15, .02); k.lathe(0, 0, [[0, 0]], 6); k.shape(bogen(k, 0, 0, .33, 12, 0, 2 * PI).slice(0, -1), 0, .02); if (k.hi) { k.set(0xe2ded2); k.box(-.33, -.02, .02, .33, .02, .04); k.box(-.02, -.33, .02, .02, .33, .04); } k.pop();
    // Mauer mit Gitterfenstern bis zur Einfahrt
    const [m0, m1] = X(1.75, 10.05); k.set(ST, T.ASHLAR); k.box(m0, -.8, -.42, m1, .85, .04, 'y'); k.set(PU); const n = 2, w = (m1 - m0) / n; for (let i = 0; i < n; i++) { const a = m0 + i * w, b = a + w, u0 = a + 1.1, u1 = b - 1.1; k.box(a, .85, -.36, u0, 2.35, -.02, 'y'); k.box(u1, .85, -.36, b, 2.35, -.02, 'y'); k.box(u0, .85, -.36, u1, 1.05, -.02, 'y'); k.box(u0, 2.05, -.36, u1, 2.35, -.02); zaun(k, u0, u1, -.18, 1.05, 2.05, .16); k.set(PU); }
    k.set(ZI, T.TILE); k.roof(m0, -.42, m1, .04, 2.35, .32, { ax: 'x', hip: 0, ov: .12 }); k.set(ST, T.ASHLAR); const p = s * 1.95; k.box(p - .3, -.6, -.55, p + .3, 2.5, .12, 'y'); k.box(p - .38, 2.5, -.63, p + .38, 2.62, .2); }
} };

/* ---------- Torbogen Herdweg 79 ---------- */
V.herdweg_bogen = { ids: [], c: [645.15, 930.8], ang: -.4182, door: [0, 1], foot: rect(-3.5, -.4, 3.5, .4), build(k) {
  const RT = 0x7c5147, KU = 0x86b5a4, r = 2.55, y = 1.75; k.set(RT); const O = [[3.45, 0], [3.45, 3.15], [2.6, 3.95], [1.45, 4.75], [-1.45, 4.75], [-2.6, 3.95], [-3.45, 3.15], [-3.45, 0]]; k.shape([[-r, 0], ...bogen(k, 0, y, r, k.hi ? 14 : 8, PI, 0), [r, 0], ...O], -.33, .33);
  if (k.hi) { k.set(0x8c5f53); k.shape([...bogen(k, 0, y, r + .28, 14, PI, 0), ...bogen(k, 0, y, r + .02, 14, 0, PI)], .33, .38); }
  k.set(KU, T.GREEN); k.roof(-1.6, -.4, 1.6, .4, 4.75, .32, { ax: 'x', hip: 0, ov: .15 }); for (const s of [-1, 1]) { const a = [s * 1.45, 4.35], b = [s * 3.65, 3.15]; for (const [z0, z1] of [[-.5, 0], [0, .5]]) { const p = [[a[0], a[1] + (z0 ? 0 : .22), z0], [a[0], a[1] + (z1 ? 0 : .22), z1], [b[0], b[1] + (z1 ? 0 : .22), z1], [b[0], b[1] + (z0 ? 0 : .22), z0]]; k.face(s > 0 ? p : p.slice().reverse()); } }
  for (const s of [-1, 1]) { k.push().move(s * r, 0, 0).rotY(s > 0 ? PI + .35 : -.35); zaun(k, 0, 2.3, 0, .1, 1.35, .15); k.pop(); }
} };

/* ---------- Gartentor Prinz-Christians-Weg 2 ---------- */
V.pcw_bogen = { ids: [], c: [910.9, -207.2], ang: .478, door: [0, .8], foot: rect(-2.1, -.3, 2.1, .3), build(k) {
  const PU = 0xe4ded1; const A = [[2.15, 0], [2.15, 1.75], [1.75, 1.95], [1.6, 2.35], ...bogen(k, 0, 2.2, 1.55, k.hi ? 12 : 8, .1, PI - .1), [-1.6, 2.35], [-1.75, 1.95], [-2.15, 1.75], [-2.15, 0]]; k.set(PU); k.shape([[-.85, 0], ...bogen(k, 0, 1.95, .85, k.hi ? 10 : 6, PI, 0), [.85, 0], ...A], -.24, .24);
  k.set(0x55504b); for (let i = 1; i + 2 < A.length; i++) k.quad([A[i][0], A[i][1] + .05, -.32], [A[i][0], A[i][1] + .05, .32], [A[i + 1][0], A[i + 1][1] + .05, .32], [A[i + 1][0], A[i + 1][1] + .05, -.32]);
  for (const s of [-1, 1]) { k.push().move(s * .85, 0, -.2).rotY(s > 0 ? PI + 1 : -1); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { k.set((i + j) & 1 ? 0xf2f0ea : 0x24282b); k.box(i * .2, .08 + j * .2, -.015, i * .2 + .2, .28 + j * .2, .015, 'xXyY'); } k.pop();
    for (const x of [2.15, 4.35]) { k.set(PU); k.box(Math.min(s * x, s * (x + 2)), -.7, -.14, Math.max(s * x, s * (x + 2)), 1.35, .14); k.set(0x6b4236, T.BRICK); k.box(Math.min(s * (x + 2), s * (x + 2.32)), -.7, -.2, Math.max(s * (x + 2), s * (x + 2.32)), 1.5, .2); } }
} };

/* ---------- Brunnen Trinkender Jüngling, Alexandraweg ---------- */
V.trinkender_juengling = { ids: [], c: [1261.9, -372.4], ang: .993, door: [0, 3], foot: rect(-4.2, -.4, 4.2, .4), build(k) {
  const KL = 0x865545, ST = 0xd9d3c4, GR = 0x9f9b93, W = 2.65; const N = [[-1.95, 0], [-1.95, .95], [-1.35, 2.15], [-.75, 2.5], [.75, 2.5], [1.35, 2.15], [1.95, .95], [1.95, 0]];
  k.set(KL, k.hi ? T.BRICKG : T.BRICK); k.shape([...N, [W, 0], [W, 3.35], [-W, 3.35], [-W, 0]], -.45, .12); k.set(0x6f4438); k.box(-W - .05, 3.35, -.5, W + .05, 3.45, .18);
  for (const s of [-1, 1]) { k.set(0x8d7d6c, T.RUBBLE); k.box(Math.min(s * W, s * 4.3), -.5, -.4, Math.max(s * W, s * 4.3), 2.75, 0, 'y'); k.set(KL, T.BRICK); k.box(Math.min(s * W, s * 4.3), 2.75, -.45, Math.max(s * W, s * 4.3), 3.1, .05); }
  k.set(ST); k.shape(N, -.42, -.38); k.shape([...bogen(k, 0, .95, 2.28, k.hi ? 14 : 8, 0, PI), ...N.slice(1, -1)], .1, .2); k.box(-1.95, 0, -.38, 1.95, .95, .05, 'y'); k.box(-.72, .95, -.38, .72, 2.4, -.26, 'z');
  // Relief: kniende Figur, die aus der Hand trinkt
  k.set(0xc4bdac); const b = (x, y, a, h, t, r = 0) => { k.push().move(x, y, -.24).rotZ(r).scale(a, h, t); k.ball(0, 0, 0, 1, 10); k.pop(); }; b(.02, 1.62, .2, .34, .14, -.25); b(-.14, 2.05, .13, .15, .13); b(.12, 1.25, .3, .13, .14, .3); b(-.1, 1.3, .11, .3, .12, .5); if (k.hi) { b(-.24, 1.72, .07, .26, .1, .9); b(-.3, 1.95, .1, .07, .1); b(.26, 1.08, .22, .08, .12); }
  // Becken im Halbrund, vorn offen
  k.set(GR); const n = k.hi ? 7 : 4; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const p = (r, t) => { const a = .3 + (PI / 2 - .3) * t; return [s * sin(a) * r * 1.12, .1 + cos(a) * r * .95]; }, t0 = i / n, t1 = (i + 1) / n, Q = [p(1.95, t0), p(2.55, t0), p(2.55, t1), p(1.95, t1)]; k.prism(s > 0 ? Q : Q.reverse(), -.4, .72); }
  k.set(0x6e8285); k.flat(rect(-1.5, .1, 1.5, 1.7), .12);
} };
/* ---------- Hoftore der alten Vorstadt, Magdalenenstraße 5 bis 27 ---------- */
// Lage zwischen den LoD2 Häusern, Durchfahrten bei 7 und 15 auf dem OSM Weg. Höhen und Öffnungen nach Commons Fotos von 2016 geschätzt. x nach rechts gesehen von der Straße
const mPos = (u, v) => [608.8 - .6118 * u + .791 * v, -315.4 - .791 * u - .6118 * v], mV = u => 14.23 - .0088 * u;
const bogenmauer = (k, B, H, OE, kappe) => { // OE: [Mitte, halbe Breite, Kämpferhöhe, Bogenhöhe] von links nach rechts
  const p = [[-B, -.6]]; for (const [x, r, y, s] of OE) { p.push([x - r, -.6]); const n = k.hi ? 10 : 6; for (let i = 0; i <= n; i++) { const a = PI - PI * i / n; p.push([x + cos(a) * r, y + sin(a) * s]); } p.push([x + r, -.6]); } p.push([B, -.6], [B, H], [-B, H]); k.shape(p, -.2, .2);
  k.set(kappe[0], kappe[1] || 0); if (kappe[1] === T.TILE) k.roof(-B, -.24, B, .24, H, .26, { ax: 'x', hip: 0, ov: .08 }); else k.box(-B, H, -.27, B, H + .12, .27); };
const torblatt = (k, x, r, y, s, col) => { k.set(col); const n = k.hi ? 10 : 6, p = [[x - r, .06]]; for (let i = 0; i <= n; i++) { const a = PI - PI * i / n; p.push([x + cos(a) * r, y + sin(a) * s]); } p.push([x + r, .06]); k.shape(p, -.12, -.06); if (k.hi) { k.set(0x5c6a74); k.box(x - .015, .06, -.06, x + .015, y + s - .05, -.045); } };
const gittertor = (k, x, r, h, col) => { k.set(col); const n = k.hi ? 14 : 7; for (const y of [.12, h * .55, h]) k.box(x - r, y, -.03, x + r, y + .05, .01); for (let i = 0; i <= n; i++) { const a = x - r + 2 * r * i / n; k.box(a - .014, .1, -.02, a + .014, h, .0, 'yY'); } };
const tor = (u0, u1, build) => { const u = (u0 + u1) / 2, B = (u1 - u0) / 2 + .05; return { ids: [], c: mPos(u, mV(u) - .12), ang: -.9037, door: [0, 1.2], foot: rect(-B, -.3, B, .3), build: k => build(k, B, q => u - q) }; };
const WE = 0xd3d1cb;
V.hoftor_3 = tor(17.85, 23.25, (k, B, X) => { const a = X(20.4); k.set(WE); bogenmauer(k, B, 5, [[a, 1.3, 2.3, 1.3]], [0x9a5f4b, T.TILE]); if (k.hi) { k.set(0xa9a59c); k.shape([...bogen(k, a, 2.3, 1.5), ...bogen(k, a, 2.3, 1.3).reverse()], .2, .24); } k.push().move(a - 1.28, 0, -.1).rotY(1.25); k.set(0x8293a0); k.box(0, .06, -.03, 1.25, 3.1, .03); k.pop(); });
V.hoftor_5 = tor(37.5, 40.4, (k, B, X) => { k.set(0xe3dbc4); bogenmauer(k, B, 4.5, [[0, 1.05, 2, 1.05]], [0xe3dbc4]); k.set(0x8a5645); k.shape(bogen(k, 0, 3.55, .55), .2, .23); gittertor(k, 0, 1.05, 2, 0x2b2d2c); });
V.hoftor_7 = tor(49.5, 56.4, (k, B, X) => { const a = X(54.1), t = X(50.9); k.set(WE); bogenmauer(k, B, 4.1, [[a, 1.65, 1.85, 1.6]], [0x9a5f4b, T.TILE]); k.set(0x8a5a48); k.box(t - .85, 0, .18, t + .85, 2.35, .25); k.set(0x5d5047); k.box(t - .7, .02, .2, t + .7, 2.2, .28); });
V.hoftor_13 = tor(97.1, 104.1, (k, B, X) => { const a = X(101.4), t = X(98.2); k.set(0xcbc8c0); bogenmauer(k, B, 4.4, [[a, 1.5, 2, 1.45], [t, .55, 1.85, .5]], [0xb9b5ab]); gittertor(k, a, 1.5, 2.3, 0x2b2d2c); gittertor(k, t, .55, 1.9, 0x2b2d2c); });
V.hoftor_15 = tor(113, 120.4, (k, B, X) => { const a = X(117.4), t = X(114.1); k.set(WE); bogenmauer(k, B, 3.9, [[a, 1.65, 1.75, 1.55], [t, .55, 1.8, .5]], [0xd2cfc7]); gittertor(k, t, .55, 1.9, 0x2b2d2c); });
V.hoftor_17 = tor(129.6, 136.55, (k, B, X) => { const a = X(133.9); k.set(WE); bogenmauer(k, B, 4.2, [[a, 1.4, 2.1, 1.35]], [0xb4babd]); torblatt(k, a, 1.4, 2.1, 1.35, 0x8293a0); });
V.hoftor_19 = tor(145.75, 152.65, (k, B, X) => { const R = 0xa0604f; for (const u of [145.95, 147.75, 150.95]) { k.set(R); k.box(X(u) - .19, -.5, -.19, X(u) + .19, 2.3, .19, 'y'); k.box(X(u) - .24, 2.3, -.24, X(u) + .24, 2.4, .24); } k.set(0x4d2f28); k.box(X(147.56), .05, -.05, X(146.14), 2.1, .03); k.set(0xe0c4aa); k.box(X(152.65), -.5, -.15, X(151.14), 2.2, .15); k.set(R); k.box(X(152.65), 2.2, -.2, X(151.14), 2.3, .2); });
V.hoftor_21 = tor(161.75, 168.85, (k, B, X) => { const R = 0xa0604f; for (const u of [161.95, 163.9]) { k.set(R); k.box(X(u) - .19, -.5, -.19, X(u) + .19, 2.4, .19, 'y'); } k.box(X(164.1), 2.4, -.24, X(161.75), 2.52, .24); k.set(0x53352c); k.box(X(163.7), .05, -.05, X(162.15), 2.3, .03); k.set(0x6e3430); k.box(X(168.85), -.3, -.03, X(164.1), 1.65, .03); if (k.hi) { k.set(0x5b2a27); for (let u = 164.4; u < 168.8; u += .55) k.box(X(u) - .012, 0, .03, X(u) + .012, 1.65, .04); } });
V.hoftor_27 = tor(195.95, 201.55, (k, B, X) => { const a = X(198.9); k.set(WE); bogenmauer(k, B, 4.1, [[a, 1.6, 2.1, 1.45]], [0xc9c7c0]); gittertor(k, a, 1.6, 2.2, 0xa9adaf); });
export const TXT_V = {
  kiosk_kantplatz: ['Kiosk am Kantplatz', 'Den achteckigen Kiosk mit Kupferdach entwarf August Buxbaum. Er ist heute nicht mehr in Betrieb.'],
  orangerie_nordtor: ['Nordtor des Orangeriegartens', 'Zwei Pfeiler aus rotem Sandstein mit Bekrönung stehen am Eingang zur Allee des Orangeriegartens.'],
  kapellberg: ['Am Kapellberg', 'Terrasse aus Bruchstein mit einem Türmchen an der Ecke zur Bessunger Straße.'],
  klappacher_mauer: ['Gartenmauer Klappacher Straße 106', 'Zwei kleine Pavillons mit Ziegeldach fassen die Mauer der Villa ein.'],
  herdweg_bogen: ['Torbogen Herdweg 79', 'Der rote Bogen mit Kupferabdeckung führt zur Villa mit dem Rundturm.'],
  pcw_bogen: ['Gartentor Prinz-Christians-Weg 2', 'Geschwungenes Tor aus Putz mit schwarz weiß gemusterten Flügeln, Lage geschätzt.'],
  trinkender_juengling: ['Trinkender Jüngling', 'Den Brunnen am Alexandraweg entwarf Joseph Maria Olbrich 1901, das Relief stammt von Ludwig Habich.'],
  hoftor_3: ['Hoftor Magdalenenstraße 3', 'Zwischen den Giebelhäusern der alten Vorstadt schließen Mauern mit Toren die Höfe zur Straße ab.'],
  hoftor_5: ['Hoftor Magdalenenstraße 5', 'Zwischen den Giebelhäusern der alten Vorstadt schließen Mauern mit Toren die Höfe zur Straße ab.'],
  hoftor_7: ['Hoftor Magdalenenstraße 7', 'Zwischen den Giebelhäusern der alten Vorstadt schließen Mauern mit Toren die Höfe zur Straße ab.'],
  hoftor_13: ['Hoftor Magdalenenstraße 13', 'Zwischen den Giebelhäusern der alten Vorstadt schließen Mauern mit Toren die Höfe zur Straße ab.'],
  hoftor_15: ['Hoftor Magdalenenstraße 15', 'Zwischen den Giebelhäusern der alten Vorstadt schließen Mauern mit Toren die Höfe zur Straße ab.'],
  hoftor_17: ['Hoftor Magdalenenstraße 17', 'Zwischen den Giebelhäusern der alten Vorstadt schließen Mauern mit Toren die Höfe zur Straße ab.'],
  hoftor_19: ['Hoftor Magdalenenstraße 19', 'Zwischen den Giebelhäusern der alten Vorstadt schließen Mauern mit Toren die Höfe zur Straße ab.'],
  hoftor_21: ['Hoftor Magdalenenstraße 21', 'Zwischen den Giebelhäusern der alten Vorstadt schließen Mauern mit Toren die Höfe zur Straße ab.'],
  hoftor_27: ['Hoftor Magdalenenstraße 27', 'Zwischen den Giebelhäusern der alten Vorstadt schließen Mauern mit Toren die Höfe zur Straße ab.'],
};
