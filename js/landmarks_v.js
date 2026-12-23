// Kleine Bauten der Gründerzeitviertel: Kiosk Kantplatz, Tor am Orangeriegarten, Kapellberg, Gartenmauer Klappacher Straße 106, Torbögen Herdweg 79 und Prinz-Christians-Weg 2, Brunnen Trinkender Jüngling.
// Lage aus OSM, LoD2 und Luftbild DOP20. Höhen und Aufriss nach freien Fotos (Wikimedia Commons) geschätzt, nur angesehen, keine Fotos als Textur.
import { T, rect, circle } from './landmarks_kit.js';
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
/* ---------- Bessunger Kirche ---------- */
// Grundriss, Trauf und Firsthöhen aus LoD2, Aufriss nach zwei Commons Fotos geschätzt. Weißer Putz, Schiefer, Fenster in rotem Sandstein
V.bessunger_kirche = { ids: [], c: [-42.6, 1610.2], ang: 0, door: [13, 0], foot: [[-14.7, -4.4], [-4.4, -4.4], [-4.4, -9.8], [11.6, -9.6], [11.7, 9.1], [4.5, 9.1], [4.4, 10], [-4.3, 10], [-4.3, 4.8], [-14.7, 4.8]], build(k) {
  const PU = 0xe9e7e0, RT = 0x8f5a4a, SG = 0x4d5359, GL = 0x23282d;
  const fen = (u, y, w, h) => { const r = w / 2, n = k.hi ? 8 : 5, B = (r, z0, z1) => k.shape([[u - r, y], [u + r, y], [u + r, y + h], ...bogen(k, u, y + h, r, n).slice(1, -1), [u - r, y + h]], z0, z1); if (k.hi) { k.set(RT); k.shape([[u - r - .16, y - .16], [u + r + .16, y - .16], [u + r + .16, y + h], ...bogen(k, u, y + h, r + .16, n).slice(1, -1), [u - r - .16, y + h]], 0, .05); } k.set(GL); B(r, .02, .09); };
  const haus = (x0, z0, x1, z1, e) => { k.set(PU); k.box(x0, -1.2, z0, x1, e, z1, 'yY'); k.set(0xb9b3a6); k.box(x0 - .06, -1.2, z0 - .06, x1 + .06, .45, z1 + .06, 'y'); };
  haus(-12.5, -4.4, 5, 4.8, 9.7); haus(-14.7, -1.4, -12.4, 1.8, 9.2); haus(-4.2, -9.6, 2.9, -4.3, 9.7); haus(-4.2, 4.7, 4.3, 9.6, 9.7);
  k.set(SG, T.SLATE); k.roof(-12.5, -4.4, 5, 4.8, 9.7, 5.7, { ax: 'x', hip: 0, ov: .35 }); k.roof(-14.7, -1.4, -12, 1.8, 9.2, 2.2, { ax: 'x', hip: 1.4, ov: .25 });
  for (const [x0, x1, s, zr, z1] of [[-4.2, 2.9, -1, -5.4, -9.6], [-4.2, 4.3, 1, 5.6, 9.6]]) { const m = (x0 + x1) / 2, a = x0 - .35, b = x1 + .35, e = 9.5, r = 15.4, z2 = z1 + s * .35, F = p => k.face(s > 0 ? p : p.slice().reverse()); F([[a, e, z2], [b, e, z2], [m, r, zr]]); F([[b, e, z2], [b, e, s * 3], [m, r, 0], [m, r, zr]]); F([[a, e, s * 3], [a, e, z2], [m, r, zr], [m, r, 0]]); }
  k.set(PU); k.push(); for (const [x, s] of [[-12.5, -1]]) { const p = [[x, 9.7, -4.4], [x, 9.7, 4.8], [x, 15.3, .2]]; k.face(p); } k.pop();
  // Anbauten neben dem Turm mit Pultdach
  for (const [z0, z1, e0, e1] of [[-3.3, -9.4, 8.6, 5.5], [3.6, 9, 9.2, 6.5]]) { const s = Math.sign(z1), a = Math.min(z0, z1), b = Math.max(z0, z1); k.set(PU); k.box(2.9, -1.2, a, 11.5, e1, b, 'yY'); for (const [x, f] of [[11.5, 1], [2.9, -1]]) { const p = [[x, e1, z1], [x, e1, z0], [x, e0, z0]]; k.face(s * f > 0 ? p : p.slice().reverse()); } k.set(SG, T.SLATE); const o = z1 + s * .35, q = [[2.8, e1 - .15, o], [11.8, e1 - .15, o], [11.8, e0 + .1, z0], [2.8, e0 + .1, z0]]; k.face(s > 0 ? q : q.slice().reverse()); }
  // Turm
  k.set(PU); k.box(4.9, -1.2, -3.4, 11.65, 16.4, 3.7, 'yY'); const S = (r, d = r) => rect(8.28 - r, .15 - d, 8.28 + r, .15 + d); k.set(0xcfcbc0); k.loft(S(3.4, 3.57), 16.1, S(3.62, 3.78), 16.4); k.set(SG, T.SLATE); k.loft(S(3.85, 4), 16.35, S(2.7, 2.8), 17.9); k.loft(S(2.7, 2.8), 17.9, S(2, 2.05), 20.2); k.pyramid(S(2, 2.05), 20.2, 8.28, .15, 10.8); k.set(0xb9932f, T.GILD); k.ball(8.28, 31.2, .15, .22, 8); k.rod([8.28, 31, .15], [8.28, 33, .15], .04, 5); k.box(7.8, 32.2, .12, 8.76, 32.3, .18);
  const W = [[[11.65, 3.7], [11.65, -3.4]], [[4.9, 3.7], [11.65, 3.7]], [[11.65, -3.4], [4.9, -3.4]], [[4.9, -3.4], [4.9, 3.7]]];
  W.forEach(([a, b], i) => k.wall(a, b, w => { const m = w / 2; for (const d of [-.52, .52]) fen(m + d, 13.2, .62, 1.55); if (i) { k.set(0x1d2b45); k.shape(bogen(k, m, 11.6, .72, k.hi ? 16 : 10, 0, 2 * PI).slice(0, -1), .02, .08); if (k.hi) { k.set(0xe8e2d0); for (let j = 0; j < 12; j++) { const t = j * PI / 6; k.box(m + cos(t) * .58 - .04, 11.6 + sin(t) * .58 - .04, .08, m + cos(t) * .58 + .04, 11.6 + sin(t) * .58 + .04, .1); } k.box(m - .03, 11.6, .1, m + .03, 12.15, .12); k.box(m, 11.57, .1, m + .4, 11.63, .12); } } else { fen(m, 9.6, .45, .7); fen(m, 2.6, 1.5, 3); } }));
  k.wall([11.5, 9], [11.5, 3.7], w => { for (const u of [1.4, 3.7]) fen(u, 4.3, .4, .7); }); k.wall([11.5, -3.4], [11.5, -9.4], w => { k.set(RT); k.box(1.6, 1.3, 0, 4.4, 2.9, .05, 'z'); k.set(GL); for (const u of [1.75, 2.7, 3.65]) k.box(u, 1.45, 0, u + .65, 2.75, .08, 'z'); });
  // Fenster von Schiff und Querhaus
  k.wall([-4.2, 9.6], [4.3, 9.6], w => { for (const u of [2, 4.25, 6.5]) fen(u, 2.6, 1.05, 3.7); }); k.wall([2.9, -9.6], [-4.2, -9.6], w => { for (const u of [1.7, 3.55, 5.4]) fen(u, 2.6, 1, 3.7); });
  k.wall([-12.5, 4.8], [-4.2, 4.8], w => { for (const u of [2, 5]) fen(u, 3, 1.1, 3.6); }); k.wall([-4.2, -4.4], [-12.5, -4.4], w => { for (const u of [3.3, 6.3]) fen(u, 3, 1.1, 3.6); });
} };
/* ---------- Prinz Georg Palais ---------- */
// Grundriss aus LoD2, Dachhöhen aus dem Laserscan, Aufriss der Gartenseite nach Commons Foto, Hofseite und Seitenwände danach geschätzt
V.prinz_georg_palais = { ids: [], c: [150.9, -769.8], ang: .497, door: [0, 7], foot: [[-9.2, -5.2], [9.2, -5.2], [9.2, 5.2], [-9.2, 5.2]], build(k) {
  const RO = 0xe9b9ab, SA = 0xc4877a, SC = 0x55595f, ZI = 0xb9603c, LA = 0xe9e2bd, GL = 0x2b3338, EI = 0x2c2e30, E = 8.7;
  k.set(RO); k.box(-9.2, -1, -5.2, 9.2, E, 5.2, 'yY'); k.set(SA); k.box(-9.28, -1, -5.28, 9.28, .5, 5.28, 'y');
  const s = (x, z) => rect(-x, -z, x, z);
  k.loft(s(9.2, 5.2), E - .35, s(9.55, 5.55), E - .05); k.set(EI); k.loft(s(9.7, 5.7), E - .08, s(9.7, 5.7), E + .06);
  k.set(ZI, T.TILE17 || T.TILE); k.loft(s(9.68, 5.68), E, s(9, 5), E + .85); k.loft(s(9, 5), E + .85, s(7.95, 3.95), 12); k.set(SC, T.SLATE); k.loft(s(7.95, 3.95), 12, s(7.85, 3.85), 12.5); k.set(SA); k.loft(s(8, 4), 12.5, s(8, 4), 12.62);
  k.set(ZI, T.TILE17 || T.TILE); k.roof(-8.05, -4.05, 8.05, 4.05, 12.6, 1.75, { ax: 'x', hip: 1, ov: 0 });
  if (k.hi) { k.set(SC, T.SLATE); for (const [a, b, y0, y1] of [[9.72, 9.04, E, E + .85], [9.04, 7.99, E + .85, 12]]) for (const x of [-1, 1]) for (const z of [-1, 1]) { const q = [[x * a, y0, z * (a - 4)], [x * (a - .28), y0, z * (a - 4)], [x * (b - .28), y1, z * (b - 4)], [x * b, y1, z * (b - 4)]], r = [[x * a, y0, z * (a - 4)], [x * a, y0, z * (a - 4.28)], [x * b, y1, z * (b - 4.28)], [x * b, y1, z * (b - 4)]]; k.face(x * z > 0 ? q.reverse() : q); k.face(x * z > 0 ? r : r.reverse()); } }
  for (const x of [-4, 4]) { k.set(0xeeeeea); k.box(x - .32, 13.6, -.32, x + .32, 15.6, .32, 'y'); k.box(x - .4, 15.4, -.4, x + .4, 15.65, .4); }
  const stich = (u, y, w, h, z0, z1) => { const r = w / 2, n = k.hi ? 6 : 3, p = [[u - r, y], [u + r, y]]; for (let i = 0; i <= n; i++) { const t = 1 - 2 * i / n; p.push([u + r * t, y + h + (1 - t * t) * w * .16]); } k.shape(p, z0, z1); };
  const fenster = (u, y, w, h, l) => { k.set(SA); k.box(u - w / 2 - .16, y - .16, 0, u + w / 2 + .16, y + h + .16, .06, 'z'); k.set(GL); k.box(u - w / 2, y, .02, u + w / 2, y + h, .08, 'z');
    if (l === 1) { k.set(LA); for (const d of [-w / 4, w / 4]) k.box(u + d - w / 4 + .02, y + .02, .08, u + d + w / 4 - .02, y + h - .02, .13, 'z'); if (k.hi) { k.set(0xa8a27f); for (let i = 1; i < 14; i++) for (const d of [-w / 4, w / 4]) k.box(u + d - w / 4 + .1, y + h * i / 14 - .025, .13, u + d + w / 4 - .1, y + h * i / 14 + .015, .14, 'z'); } }
    else { k.set(LA); for (const d of [-1, 1]) k.box(u + d * (w * .75 + .06) - w / 4, y, .06, u + d * (w * .75 + .06) + w / 4, y + h, .11, 'z'); if (k.hi) { k.set(0x8fa0a4); for (const d of [-w / 2 + .03, 0, w / 2 - .03]) k.box(u + d - .03, y, .08, u + d + .03, y + h, .1, 'z'); for (let i = 0; i < 5; i++) k.box(u - w / 2, y + h * i / 4 - .02, .08, u + w / 2, y + h * i / 4 + .02, .1, 'z'); } } };
  const ecke = w => { k.set(SA); for (const u of [0, w - .5]) if (k.hi) for (let i = 0; i < 16; i++) k.box(u + .01, .5 + i * .49, 0, u + .49, .95 + i * .49, .05, 'z'); else k.box(u, .5, 0, u + .5, E - .35, .05, 'z'); k.box(0, E - .4, 0, w, E - .05, .1, 'z'); };
  for (const f of [1, -1]) k.wall([-9.2 * f, 5.2 * f], [9.2 * f, 5.2 * f], w => { ecke(w);
    [1.75, 3.9, 6.1, 12.3, 14.5, 16.65].forEach((u, i) => { fenster(u, 5.25, 1.05, 2.05, i === 5 ? 0 : 1); fenster(u, 1.35, 1.05, 1.9, 1); });
    k.set(SA); stich(9.2, 4.6, 1.75, 2.75, 0, .08); k.set(0x6f8790); stich(9.2, 4.6, 1.4, 2.65, .04, .1); k.set(GL); for (const d of [-.34, .34]) for (let i = 0; i < 4; i++) k.box(9.2 + d - .27, 4.75 + i * .62, .1, 9.2 + d + .27, 5.27 + i * .62, .12, 'z'); k.set(LA); for (const d of [-1, 1]) k.box(9.2 + d * 1.12 - .22, 4.6, .06, 9.2 + d * 1.12 + .22, 7.35, .11, 'z');
    k.set(SA); stich(9.2, 0, 3, 2.95, 0, .1); k.set(LA); k.box(7.95, .1, .08, 10.45, 2.55, .16, 'z'); k.set(GL); { const p = [[7.95, 2.65], [10.45, 2.65]]; for (let i = 0; i <= 6; i++) { const t = 1 - i / 3; p.push([9.2 + 1.25 * t, 2.7 + (1 - t * t) * .55]); } k.shape(p, .1, .15); }
    if (k.hi) { k.set(0xbdb48c); k.box(9.18, .1, .16, 9.22, 2.55, .18, 'z'); for (const d of [-.62, .62]) for (const [a, b] of [[.35, 1.1], [1.3, 2.3]]) for (const [m, n, o, q] of [[-.45, a, .45, a + .04], [-.45, b, .45, b + .04], [-.45, a, -.41, b], [.41, a, .45, b]]) k.box(9.2 + d + m, n, .16, 9.2 + d + o, q, .18, 'z'); }
    if (f > 0) { k.set(SA); k.box(7.6, 4.35, 0, 10.8, 4.6, 1.05); for (const u of [7.95, 10.2]) k.box(u, 3.8, 0, u + .25, 4.35, .7); k.set(EI); for (const y of [4.7, 5.5]) { k.box(7.62, y, .98, 10.78, y + .05, 1.03); for (const u of [7.62, 10.73]) k.box(u, y, 0, u + .05, y + .05, 1); } for (let i = 0, n = k.hi ? 26 : 8; i <= n; i++) k.box(7.64 + 3.1 * i / n - .015, 4.6, .99, 7.64 + 3.1 * i / n + .015, 5.52, 1.02); if (k.hi) { k.set(0xb9932f, T.GILD); for (let i = 0; i < 5; i++) { const u = 7.95 + i * .625; k.shape(bogen(k, u, 5.1, .2, 10, 0, 2 * PI).slice(0, -1), 1.02, 1.04); } } }
  });
  for (const f of [1, -1]) k.wall([9.2 * f, 5.2 * f], [9.2 * f, -5.2 * f], w => { ecke(w); for (const u of [2.3, 5.2, 8.1]) { fenster(u, 5.25, 1.05, 2.05, 1); fenster(u, 1.35, 1.05, 1.9, 1); } });
  // Gauben
  for (const f of [1, -1]) k.wall([-9.2 * f, 5.2 * f], [9.2 * f, 5.2 * f], () => { for (const u of [3.9, 9.2, 14.5]) { k.set(SC, T.SLATE); k.box(u - .85, 9.45, -1.6, u + .85, 11, -.32, 'z'); k.set(SA); stich(u, 9.65, .95, 1.05, -.9, -.12); k.set(LA); stich(u, 9.78, .68, .85, -.2, -.09); k.set(GL); for (const d of [-.16, .16]) for (const y of [9.84, 10.22]) k.box(u + d - .13, y, -.1, u + d + .13, y + .33, -.07, 'z'); } });
  // Gartentor auf der Mittelachse, die Hecken dahinter stehen in vorgarten.json
  for (const x of [-1.9, 1.9]) { k.set(0xb48672, T.ASHLAR); k.box(x - .3, -.6, 25.5, x + .3, 2.5, 26.1, 'y'); k.box(x - .4, 2.5, 25.4, x + .4, 2.72, 26.2); k.ball(x, 3, 25.8, .28, k.hi ? 10 : 6); }
  k.set(EI); for (const x of [-1, 1]) { for (const y of [.25, 1.9]) k.box(x * 1.58 - .02, y, 25.8, x * 1.58 + .02, y + .05, 24.4); for (let i = 0; i <= (k.hi ? 11 : 4); i++) { const z = 25.75 - i * 1.3 / (k.hi ? 11 : 4); k.box(x * 1.58 - .015, .1, z - .015, x * 1.58 + .015, 2.05, z + .015); } }
} };
/* ---------- Pretlacksches Gartenhaus ---------- */
// Grundriss aus LoD2, Dachhöhen zwischen LoD2 und Laserscan gemittelt, Gartenseite nach Commons Foto, Malerei stark vereinfacht
V.pretlacksches_gartenhaus = { ids: [], c: [307.6, -690.9], ang: -.903, door: [0, 6], foot: [[-22.7, -2.3], [23.6, -2.3], [23.6, 2.3], [-22.7, 2.3]], build(k) {
  const PU = 0xe3d3b0, SA = 0xbf7657, SC = 0x5b6066, GL = 0x3a2622, OK = 0xc9a24a, GR = 0x5f7d45, TO = 0xb5643f;
  const haus = (x0, x1, z, e) => { k.set(PU); k.box(x0, -1, -z, x1, e, z, 'yY'); k.set(SA); k.box(x0 - .05, -1, -z - .05, x1 + .05, .3, z + .05, 'y'); k.box(x0 - .08, e - .3, -z - .08, x1 + .08, e, z + .08); };
  haus(-17.8, -8.9, 2.15, 3.7); haus(8.9, 18.5, 2.15, 3.7); haus(-8.95, 8.95, 2.25, 6.1); haus(-22.7, -17.8, 2.3, 6.1); haus(18.5, 23.6, 2.3, 6.1);
  k.set(SC, T.SLATE); for (const [a, b] of [[-17.9, -8.8], [8.8, 18.6]]) k.roof(a, -2.15, b, 2.15, 3.7, 1.85, { ax: 'x', hip: 0, ov: .3 });
  const haube = (a, b, g, h) => { const q = (d, z) => rect(a + d, -z, b - d, z); k.set(SC, T.SLATE); k.loft(q(-.45, 2.75), 6.05, q(.05, 2.25), 6.5); k.loft(q(.05, 2.25), 6.5, q(.55, 1.75), 7.35); k.roof(a + .55, -1.75, b - .55, 1.75, 7.35, h, { ax: 'x', hip: g, ov: 0 }); k.set(0xc79a34, T.GILD); for (const x of b - a > 6 ? [a + .55 + g, b - .55 - g] : [(a + b) / 2]) { k.rod([x, 7.3 + h, 0], [x, 8 + h, 0], .04, 5); k.ball(x, 7.6 + h, 0, .14, 6); } };
  haube(-8.95, 8.95, 1.5, 1.25); haube(-22.7, -17.8, 1.85, 1.15); haube(18.5, 23.6, 1.95, 1.15);
  k.set(0xc9c9c4); for (const x of [-11.6, -9.9, 10.4]) k.box(x - .36, 4.6, -.36, x + .36, 7.5, .36, 'y');
  const F = (u, y, w, h, tor) => { k.set(SA); k.box(u - w / 2 - .18, y - (tor ? 0 : .18), 0, u + w / 2 + .18, y + h + .2, .06, 'z'); k.set(tor ? 0x8a3f2a : GL); k.box(u - w / 2, y, .02, u + w / 2, y + h, .08, 'z'); if (k.hi && !tor) { k.set(0x7b4632); k.box(u - .03, y, .08, u + .03, y + h, .1, 'z'); for (const f of [.25, .5, .75]) k.box(u - w / 2, y + h * f - .02, .08, u + w / 2, y + h * f + .02, .1, 'z'); } };
  const baum = (u, y, h) => { if (!k.hi) return; k.set(TO); k.shape([[u - .14, y], [u + .14, y], [u + .19, y + .32], [u - .19, y + .32]], .01, .03); k.set(0x6b4d33); k.box(u - .025, y + .32, .01, u + .025, y + .5, .03, 'z'); k.set(GR); k.shape([[u - .16, y + .5], [u + .16, y + .5], [u + .24, y + .5 + h * .45], [u + .12, y + .5 + h * .9], [u, y + .5 + h], [u - .12, y + .5 + h * .9], [u - .24, y + .5 + h * .45]], .01, .03); };
  const ranke = (u, y, r, d) => { if (!k.hi) return; k.set(OK); const A = [], B = []; for (let i = 0; i <= 10; i++) { const t = i / 10 * 4.6, q = r * (1 - i / 14); A.push([u + d * cos(t) * q, y + sin(t) * q]); B.push([u + d * cos(t) * (q - .07), y + sin(t) * (q - .07)]); } for (let i = 0; i < 10; i++) { const p = [A[i], A[i + 1], B[i + 1], B[i]]; k.shape(d > 0 ? p : p.slice().reverse(), .005, .02); } };
  for (const f of [1, -1]) { const W = (a, b, z, g) => k.wall([a * f, z * f], [b * f, z * f], g);
    W(-8.95, 8.95, 2.25, w => { const m = w / 2; k.set(SA); for (const u of [0, w - .45]) k.box(u, .3, 0, u + .45, 5.8, .07, 'z'); for (const o of [-7.4, -5.55, -3.7, -1.9, 1.9, 3.7, 5.55, 7.4]) F(m + o, 3, .95, 1.95); for (const o of [-6.47, -4.62, -2.8, 2.8, 4.62, 6.47]) baum(m + o, 3, 1); for (const o of [-6.5, -2.9, 2.9, 6.5]) for (const d of [-1, 1]) { ranke(m + o + d * .5, 5.5, .24, d); ranke(m + o + d * .8, 1.9, .42, d); }
      k.set(SA); k.box(m - 1.05, 2, 0, m + 1.05, 5.15, .14, 'z'); k.shape([[m - 1.3, 5.15], [m + 1.3, 5.15], [m, 5.75]], 0, .22); k.set(0x9a4a30); k.box(m - .72, 2, .14, m + .72, 4.75, .18, 'z'); if (k.hi) { k.set(0x7a3524); k.box(m - .02, 2, .18, m + .02, 4.75, .2, 'z'); for (const d of [-.36, .36]) for (const y of [2.3, 3.2, 4.1]) k.box(m + d - .24, y, .18, m + d + .24, y + .6, .2, 'z'); } });
    for (const [a, b] of [[-17.8, -8.95], [8.95, 18.5]]) W(f > 0 ? a : -b, f > 0 ? b : -a, 2.15, w => { const n = 6; for (let i = 0; i < n; i++) { const u = w * (i + .5) / n; F(u, i == (a < 0 ? 1 : 0) ? .3 : .85, .8, i == (a < 0 ? 1 : 0) ? 2.3 : 1.75, i == (a < 0 ? 1 : 0)); if (i) baum(w * i / n, .75, .75); } });
    for (const [a, b] of [[-22.7, -17.8], [18.5, 23.6]]) W(f > 0 ? a : -b, f > 0 ? b : -a, 2.3, w => { const m = w / 2; k.set(SA); for (const u of [0, w - .4]) k.box(u, .3, 0, u + .4, 5.8, .07, 'z'); F(m, 4.2, 1.2, .95); F(m, .3, 1.2, 2.3); k.set(SA); k.box(m - .95, 2.85, 0, m + .95, 3.1, .2); for (const d of [-1, 1]) { baum(m + d * 1.35, .8, .8); ranke(m + d * 1.3, 4.8, .42, d); ranke(m + d * 1.3, 3.7, .3, -d); } }); }
  // Freitreppe mit Wangen
  k.set(0xb87960); for (let i = 0; i < 8; i++) { const q = 7 - i; k.box(-1.2 - q * .26, -.4, 2.2, 1.2 + q * .26, .25 * (i + 1), 3.2 + q * .32); } k.set(SA); for (const x of [-1, 1]) { const a = x * 1.35, b = x * 1.62; k.box(Math.min(a, b), 0, 2.2, Math.max(a, b), 3, 3.3); k.box(Math.min(a, b) - .04, 0, 3.3, Math.max(a, b) + .04, 2.4, 3.7); k.box(Math.min(a, b) - .08, 3, 2.2, Math.max(a, b) + .08, 3.12, 3.35); }
} };
/* ---------- Denkmale nach Commons Fotos, Grundriss LoD2, Höhen LoD2 und Laserscan ---------- */
const flachbogen = (u, y, w, h, st, n) => { const p = [[u - w / 2, y], [u + w / 2, y]]; for (let i = 0; i <= n; i++) { const t = 1 - 2 * i / n; p.push([u + w / 2 * t, y + h + (1 - t * t) * st]); } return p; };
// Achteckiges Haus, Mauerstraße 17: rosa Putz, Sandsteinrahmen, Schieferzelt, Treppenvorbau mit Giebel nach Westen
V.achteckiges_haus = { ids: [], c: [638.1, -512.4], ang: -1.382, door: [0, 8.2], foot: Array.from({ length: 8 }, (_, i) => [cos((i + .5) * PI / 4) * 6.44, sin((i + .5) * PI / 4) * 6.44]), build(k) {
  const PU = 0xe0af94, SA = 0xb08470, SC = 0x565158, GL = 0x33383e, E = 11.3, A = [], n = k.hi ? 6 : 3, R = r => Array.from({ length: 8 }, (_, i) => [cos((i + .5) * PI / 4) * r, sin((i + .5) * PI / 4) * r]);
  k.set(PU); k.loft(R(6.44), -1.2, R(6.44), E); k.set(SA); k.loft(R(6.52), -1.2, R(6.52), .5); k.loft(R(6.5), 5.75, R(6.5), 5.95); k.loft(R(6.5), E - .4, R(6.75), E - .02); k.set(SC, T.SLATE); k.loft(R(6.95), E - .1, R(5.7), E + .75); k.pyramid(R(5.7), E + .75, 0, 0, 6);
  k.set(0x6c6a68); k.rod([0, 17.8, 0], [0, 19.2, 0], .07, 6); k.ball(0, 18.5, 0, .28, 8);
  const Q = R(6.44); for (let i = 0; i < 8; i++) { const a = Q[(i + 1) % 8], b = Q[i]; if ((a[1] + b[1]) / 2 > 5) continue; k.wall(a, b, w => { const m = w / 2;
    k.set(SA); k.shape(flachbogen(m, 7.3, 1.75, 2.35, .3, n), 0, .08); k.shape(flachbogen(m, 9.75, 2, .12, .45, n), .02, .2); k.box(m - 1, 7.15, 0, m + 1, 7.32, .18); k.box(m - .78, 1.85, 0, m + .78, 4.7, .08, 'z'); k.box(m - .9, 4.7, 0, m + .9, 4.88, .16);
    k.set(GL); k.box(m - .55, 7.5, .04, m + .55, 9.4, .11, 'z'); k.box(m - .55, 2.1, .04, m + .55, 4.45, .11, 'z'); if (k.hi) { k.set(0xb9b2a4); for (const [y, h] of [[7.5, 1.9], [2.1, 2.35]]) { k.box(m - .03, y, .11, m + .03, y + h, .13, 'z'); for (const f of [.33, .66]) k.box(m - .55, y + h * f - .02, .11, m + .55, y + h * f + .02, .13, 'z'); } } }); }
  k.set(PU); k.box(-1.5, -1.2, 5, 1.5, 11.4, 7.6, 'yY'); k.face([[-1.5, 11.4, 7.6], [1.5, 11.4, 7.6], [0, 14.2, 7.6]]); k.set(SA); k.box(-1.6, 11.2, 5.5, 1.6, 11.42, 7.72); k.box(-1.56, 5.75, 5.5, 1.56, 5.95, 7.66); for (const x of [-1, 1]) { k.set(SC, T.SLATE); const q = [[0, 14.35, 7.85], [0, 14.35, 2.6], [x * 1.75, 11.15, 2.6], [x * 1.75, 11.15, 7.85]]; k.face(x > 0 ? q.reverse() : q); }
  k.wall([-1.5, 7.6], [1.5, 7.6], w => { k.set(SA); k.shape(flachbogen(1.5, .1, 1.6, 2.35, .4, n), 0, .08); k.set(0x6d3b2a); k.shape(flachbogen(1.5, .15, 1.2, 2.2, .32, n), .02, .12); k.set(SA); k.box(1.05, 6.2, 0, 1.95, 7.9, .08, 'z'); k.set(GL); k.box(1.2, 6.38, .03, 1.8, 7.72, .11, 'z'); });
} };
// Brauereiturm Dieburger Straße: gelber Klinker, rote Lisenen und Rahmen, Zinnenkranz. Alle vier Seiten nach der im Foto sichtbaren gebaut
V.brauereiturm = { ids: [], c: [1305.6, -742.4], ang: .532, door: [0, 8], foot: rect(-5.35, -6.9, 5.35, 6.9), build(k) {
  const GE = 0xbd9c78, RO = 0x8f5a4c, GL = 0x39414a, n = k.hi ? 6 : 3, E = 18.6;
  k.set(GE, T.BRICK); k.box(-5.35, -2, -6.9, 5.35, E, 6.9, 'yY'); k.set(0x8a8780); k.box(-5.2, 18, -6.75, 5.2, 18.15, 6.75); k.set(0x8d5a49, T.RUBBLE); k.box(-5.45, -2, -7, 5.45, 1.1, 7, 'y');
  const seite = (w, N) => { const b = (w - .9) / N; k.set(RO, T.BRICK); for (let i = 0; i <= N; i++) k.box(i * b + .02, 1.1, 0, i * b + .88, E, .18, 'z'); for (const [y, h, d] of [[3.2, .25, .1], [9.5, .22, .24], [9.95, .5, .16], [13.75, .3, .16], [17.5, .55, .16]]) k.box(0, y, 0, w, y + h, d, 'z'); if (k.hi) for (let u = .3; u < w; u += .5) { k.box(u, 17.15, 0, u + .25, 17.5, .14, 'z'); k.box(u, 9.6, .1, u + .25, 9.95, .22, 'z'); }
    const F = (u, y, W, h, st) => { k.set(RO, T.BRICK); k.shape(flachbogen(u, y - .15, W + .55, h + .15, st + .25, n), 0, .12); k.set(GL); k.shape(flachbogen(u, y, W, h, st, n), .03, .16); if (k.hi) { k.set(0xcfd3d2); for (const o of [-W / 2, -.03, W / 2 - .06]) k.box(u + o, y, .16, u + o + .06, y + h, .19, 'z'); for (let q = y + .7; q < y + h; q += .7) k.box(u - W / 2, q - .025, .16, u + W / 2, q + .025, .18, 'z'); } };
    for (let i = 0; i < N; i++) { const u = i * b + .45 + b / 2; F(u, 14.5, 1, 1.45, .3); F(u, 11, 1, 1.45, .3); if (i || N < 3) F(u, 4.1, 1.5, 4.1, .55); else { F(u, 7.2, 1, 1.3, .3); F(u, 3.9, 1, 1.3, .3); } }
    k.set(RO, T.BRICK); for (let i = 0; i < Math.ceil(w / 1.05); i++) { const u = i * w / Math.ceil(w / 1.05), e = 1 - Math.abs(u + .3 - w / 2) / (w / 2), h = e > .72 ? 1.5 : e > .45 ? .9 : .35; k.box(u, E - .1, -.45, u + w / Math.ceil(w / 1.05) + .001, E + h, .14); if (i % 2 == 0) k.box(u + .1, E + h, -.4, u + .85, E + h + .32, .1); } };
  k.wall([-5.35, 6.9], [5.35, 6.9], w => seite(w, 2)); k.wall([5.35, 6.9], [5.35, -6.9], w => seite(w, 3)); k.wall([5.35, -6.9], [-5.35, -6.9], w => seite(w, 2)); k.wall([-5.35, -6.9], [-5.35, 6.9], w => seite(w, 3));
  k.set(RO, T.BRICK); for (const x of [-5.1, 5.1]) for (const z of [-6.65, 6.65]) { k.box(x - .55, 17.4, z - .55, x + .55, 20, z + .55); k.box(x - .68, 20, z - .68, x + .68, 20.25, z + .68); }
} };
// Kavaliershaus im Bessunger Jagdhof: weißer Putz, Mansarddach, Mittelbau mit Freitreppe nach Osten
V.kavaliershaus_jagdhof = { ids: [], c: [-240.5, 1650.4], ang: 1.417, door: [0, 9], foot: [[-8.5, -3.2], [8.5, -3.2], [8.5, 3.2], [2.95, 3.2], [2.95, 6], [-2.95, 6], [-2.95, 3.2], [-8.5, 3.2]], build(k) {
  const PU = 0xf0ede6, SA = 0xcfc7b8, ZI = 0xc2583a, LA = 0x8a9e96, GL = 0x39424a, E = 8.4;
  k.set(PU); k.box(-8.5, -3, -3.2, 8.5, E, 3.2, 'yY'); k.box(-2.95, -3, 3, 2.95, E, 6, 'yY'); k.set(SA); k.box(-8.62, E - .3, -3.32, 8.62, E, 3.32); k.box(-3.07, E - .3, 3, 3.07, E, 6.12);
  k.set(ZI, T.TILE); const q = (x, z) => rect(-x, -z, x, z); k.loft(q(8.95, 3.65), E - .05, q(8.2, 2.95), E + .8); k.loft(q(8.2, 2.95), E + .8, q(7.6, 2.4), 11.1); k.roof(-7.65, -2.45, 7.65, 2.45, 11.1, 1.75, { ax: 'x', hip: 2.4, ov: .12 });
  k.loft(rect(-3.4, .4, 3.4, 6.45), E - .05, rect(-2.65, .4, 2.65, 5.7), E + .8); k.loft(rect(-2.65, .4, 2.65, 5.7), E + .8, rect(-2.1, .4, 2.1, 5.1), 11.2); k.pyramid(rect(-2.2, .3, 2.2, 5.2), 11.2, 0, 2.2, 2.4); k.set(0x55504a); k.rod([0, 13.4, 2.2], [0, 14.9, 2.2], .04, 5);
  const F = (u, y, w, h, l) => { k.set(SA); k.box(u - w / 2 - .14, y - .14, 0, u + w / 2 + .14, y + h + .14, .06, 'z'); k.set(GL); k.box(u - w / 2, y, .02, u + w / 2, y + h, .08, 'z'); if (k.hi) { k.set(0xf2f1ec); for (const o of [-w / 2, -.03, w / 2 - .06]) k.box(u + o, y, .08, u + o + .06, y + h, .1, 'z'); for (const f of [0, .33, .66, .97]) k.box(u - w / 2, y + h * f, .08, u + w / 2, y + h * f + .05, .1, 'z'); } if (l) { k.set(LA); for (const d of [-1, 1]) k.box(u + d * (w * .75 + .12) - w / 4, y, .05, u + d * (w * .75 + .12) + w / 4, y + h, .1, 'z'); } };
  const G = (u, z) => { k.set(0xe9e4da); k.box(u - .62, 9.15, z - 1.5, u + .62, 10.75, z, 'y'); k.set(GL); k.box(u - .38, 9.35, z, u + .38, 10.5, z + .03, 'z'); k.set(ZI, T.TILE); k.box(u - .75, 10.75, z - 1.6, u + .75, 10.88, z + .15); };
  for (const x of [-6.9, -4.3, 4.3, 6.9]) { G(x, 3.05); k.push(); k.pop(); }
  G(0, 5.75);
  k.wall([-8.5, 3.2], [-2.95, 3.2], w => { for (const u of [1.6, 4.1]) for (const y of [2.7, 5.9]) F(u, y, 1, 1.65, 1); k.set(GL); k.box(1.3, .4, .02, 2, .95, .06, 'z'); }); k.wall([2.95, 3.2], [8.5, 3.2], w => { for (const u of [1.45, 3.95]) for (const y of [2.7, 5.9]) F(u, y, 1, 1.65, 1); k.set(GL); k.box(3.5, .4, .02, 4.2, .95, .06, 'z'); });
  k.wall([-2.95, 6], [2.95, 6], w => { for (const u of [.85, 2.95, 5.05]) { F(u, 5.9, .95, 1.65); if (u != 2.95) F(u, 2.7, .95, 1.75); } k.set(SA); k.box(2.3, 2, 0, 3.6, 4.6, .07, 'z'); k.set(0x5f93b8); k.box(2.45, 2, .03, 3.45, 4.45, .1, 'z'); });
  k.wall([8.5, -3.2], [-8.5, -3.2], w => { for (let i = 0; i < 6; i++) for (const y of [2.7, 5.9]) F(1.6 + i * 2.76, y, 1, 1.65, 1); }); for (const f of [1, -1]) k.wall([8.5 * f, 3.2 * f], [8.5 * f, -3.2 * f], w => { for (const u of [1.8, 4.6]) for (const y of [2.7, 5.9]) F(u, y, 1, 1.65, 1); });
  // zweiläufige Freitreppe
  k.set(0xb9b3a7); k.box(-1.5, -.6, 6, 1.5, 2, 7.5); k.set(0x2f2b28); k.box(-.65, 0, 7.5, .65, 1.6, 7.53, 'z'); for (const d of [-1, 1]) for (let i = 0; i < 9; i++) { const a = d * (1.5 + i * .33), b = d * (1.83 + i * .33), h = 1.8 - i * .2; k.set(0xc4beb2); k.box(Math.min(a, b), -.6, 6.05, Math.max(a, b), h, 7.5); }
  k.set(0x6c7475); for (const d of [-1, 1]) { k.rod([d * 1.5, 2.95, 7.42], [d * 4.45, 1.05, 7.42], .03, 5); for (let i = 0; i <= (k.hi ? 9 : 3); i++) { const f = i / (k.hi ? 9 : 3); k.rod([d * (1.5 + 2.95 * f), 2 - 1.9 * f, 7.42], [d * (1.5 + 2.95 * f), 2.95 - 1.9 * f, 7.42], .02, 4); } } k.rod([-1.5, 2.95, 7.42], [1.5, 2.95, 7.42], .03, 5);
} };
// Ecktürmchen der Villa Elisabeth, Moosbergstraße 2: nur der Aufsatz über dem LoD2 Haus, Höhe aus dem Laserscan
V.villa_elisabeth_turm = { ids: [], c: [333.3, 2030.7], ang: PI, door: [0, 5.5], foot: rect(-1.2, -1.2, 1.2, 1.2), build(k) {
  const R = r => Array.from({ length: 8 }, (_, i) => [cos((i + .5) * PI / 4) * r, sin((i + .5) * PI / 4) * r]), WE = 0xf0efec, n = k.hi ? 8 : 4, Q = R(2.35);
  k.set(0x8d8a8c); k.loft(Q, 7.6, Q, 14.3); k.set(WE); k.loft(R(2.42), 10.9, R(2.42), 11.15); k.loft(R(2.42), 13.6, R(3), 14.3); k.set(0x4b5563, T.SLATE); k.loft(R(3.05), 14.3, R(1.75), 15.1); k.loft(R(1.75), 15.1, R(.95), 18.2); k.set(WE); k.loft(R(1.15), 18.2, R(1.15), 18.4);
  k.set(0x9aa0a4); for (const [x, z] of R(1.05)) k.rod([x, 18.4, z], [x * 1.12, 19.4, z * 1.12], .03, 4); k.loft(R(1.17), 19.35, R(1.17), 19.42);
  for (let i = 0; i < 8; i++) k.wall(Q[(i + 1) % 8], Q[i], w => { const m = w / 2; k.set(WE); k.shape([[m - .55, 11.3], [m + .55, 11.3], ...bogen(k, m, 12.6, .55, n)], 0, .08); k.set(0x39434f); k.shape([[m - .38, 11.45], [m + .38, 11.45], ...bogen(k, m, 12.6, .38, n)], .02, .12); });
} };
/* ---------- Runde 7: Mathildenhöhe, Rosenhöhe, Woogsviertel. Grundriss und Höhen aus LoD2 und DOM1, Aufriss nach freien Fotos, nicht sichtbare Seiten frei ergänzt ---------- */
// Flache Teile vor der Wand: in der Ferne nur die Vorderseite
const flach7 = k => k.hi ? 'z' : 'zxXyY';
// Fenster in Wandkoordinaten: r Rahmen, g Glas, n mal m Scheiben
const fen7 = (k, u, y, w, h, { r = 0xd9d5cb, g = 0x2c343a, s = 0xf0eee8, n = 2, m = 2, b = .1 } = {}) => { if (r !== null) { k.set(r); k.box(u - w / 2 - b, y - b, 0, u + w / 2 + b, y + h + b, .04, flach7(k)); } k.set(g); k.box(u - w / 2, y, .02, u + w / 2, y + h, .06, flach7(k));
  if (k.hi) { k.set(s); for (let i = 1; i < n; i++) k.box(u - w / 2 + w * i / n - .025, y, .06, u - w / 2 + w * i / n + .025, y + h, .08, 'zyY'); for (let i = 1; i < m; i++) k.box(u - w / 2, y + h * i / m - .025, .06, u + w / 2, y + h * i / m + .025, .08, 'zxX'); } };
const reihe = (k, w, n, y, b, h, o) => { for (let i = 0; i < n; i++) fen7(k, w * (i + .5) / n, y, b, h, o); };
const giebel7 = (k, a, b, E, F, tief = .25) => k.wall(a, b, w => k.shape([[0, E], [w, E], [w / 2, F]], -tief, 0));

/* Ostbahnhof: weiß gestrichener Klinker mit Fachwerk, oben Bretterschalung */
V.ostbahnhof = { ids: [], c: [1608.4, -227.6], ang: -1.1085, door: [-13, 0], foot: rect(-11.1, -4.7, 27.7, 4.2), build(k) {
  const W = 0xe4e1d8, H = 0xb39a74, B = 0x5c4a3e, DA = 0x73797d, GL = { r: 0x6a5648, g: 0x2b2f30, s: 0x8a7562, n: 2, m: 3 };
  k.set(W, T.BRICK); k.box(-11.2, -1, -4.8, 11.2, 3.5, 4.7, 'yY'); k.box(-4.5, -1, -5.5, 4.5, 3.5, 5.8, 'yY'); k.box(11.2, -1, -4.25, 27.8, 3.9, 4.25, 'yYx');
  k.set(H); k.box(-11.2, 3.5, -4.8, 11.2, 6.3, 4.7, 'yY'); k.box(-4.5, 3.5, -5.5, 4.5, 6.1, 5.8, 'yY');
  giebel7(k, [-11.2, -4.8], [-11.2, 4.7], 6.25, 7.95); giebel7(k, [11.2, 4.7], [11.2, -4.8], 6.25, 7.95); giebel7(k, [-4.5, 5.8], [4.5, 5.8], 6.05, 7.8); giebel7(k, [4.5, -5.5], [-4.5, -5.5], 6.05, 7.8);
  k.set(W, T.BRICK); giebel7(k, [27.8, 4.25], [27.8, -4.25], 3.85, 4.6);
  k.set(DA, T.SLATE); for (const [x0, z0, x1, z1, y, h, ax, ov] of [[-11.2, -4.8, 11.2, 4.7, 6, 2.1, 'x', 1.05], [-4.5, -5.5, 4.5, 5.8, 5.8, 2.15, 'z', 1.05], [11.6, -4.25, 27.8, 4.25, 3.75, 1, 'x', .6]]) { k.roof(x0, z0, x1, z1, y, h, { ax, hip: 0, ov }); }
  k.set(0x5a4c42); k.box(-12.2, 5.96, -5.8, 12.2, 6.0, 5.7, 'xXzZY'); k.box(-5.5, 5.76, -6.5, 5.5, 5.8, 6.8, 'xXzZY');
  // Balkenband zwischen den Geschossen, Ständer und Streben
  const wand = (a, b, unten, oben, x = 1) => k.wall(a, b, w => { k.set(B); k.box(0, 3.3, 0, w, 3.62, .07, flach7(k)); k.box(0, 2.75, 0, w, 2.87, .05, flach7(k)); k.box(0, .7, 0, w, .84, .05, flach7(k)); for (const u of [.1, w - .1]) k.box(u - .1, 0, 0, u + .1, 3.3, .06, flach7(k));
    if (x) for (const [p, q] of [[.25, 1.35], [w - 1.35, w - .25]]) for (const [y0, y1] of [[.84, 2.75], [2.75, .84]]) k.shape([[p, y0], [p + .14, y0], [q, y1], [q - .14, y1]], .0, .05);
    for (const u of unten) { fen7(k, u, .95, .85, 1.85, GL); if (k.hi) { k.set(0x6a5648); k.shape([[u - .5, 2.8], [u + .5, 2.8], [u, 3.25]], 0, .06); } } for (const [u, b2] of oben) fen7(k, u, 4.1, b2, 1.4, { ...GL, r: 0x9a8468 });
    if (k.hi) { k.set(0x9c855f); for (let u = .3; u < w; u += .42) k.box(u, 3.62, 0, u + .05, 6.05, .025, 'zyY'); } });
  wand([-11.2, -4.8], [-11.2, 4.7], [2.2, 4.75, 7.3], [[2.4, .75], [4.75, 1.5], [7.1, .75]]); wand([11.2, 4.7], [11.2, -4.8], [], []);
  wand([-11.2, 4.7], [-4.5, 4.7], [2.2, 4.5], [[2.2, 1.3], [4.8, 1.3]], 0); wand([4.5, 4.7], [11.2, 4.7], [2.2, 4.5], [[2, 1.3], [4.7, 1.3]], 0); wand([-4.5, -4.8], [-11.2, -4.8], [2, 4.6], [[2.4, 1.4]], 1); wand([11.2, -4.8], [4.5, -4.8], [2, 4.6], [[3.4, 1.4]], 0);
  for (const [a, b] of [[[-4.5, 5.8], [4.5, 5.8]], [[4.5, -5.5], [-4.5, -5.5]]]) wand(a, b, [1.9, 4.5, 7.1], [[1.9, 1.1], [4.5, 1.1], [7.1, 1.1]], 0);
  for (const [a, b] of [[[11.2, 4.25], [27.8, 4.25]], [[27.8, -4.25], [11.2, -4.25]], [[27.8, 4.25], [27.8, -4.25]]]) k.wall(a, b, w => { k.set(B); for (const y of [.75, 2.9]) k.box(0, y, 0, w, y + .14, .05, flach7(k)); const n = Math.round(w / 2.75); for (let i = 0; i <= n; i++) k.box(w * i / n - .07, 0, 0, w * i / n + .07, 3.5, .05, flach7(k)); reihe(k, w, n, .95, .9, 1.75, GL); });
  // Kopfbänder unter den weiten Dachüberständen
  if (k.hi) { k.set(B); for (const z of [-4.6, -2.3, 0, 2.3, 4.5]) k.rod([-11.2, 5.6 + (4.75 - Math.abs(z)) * .33, z], [-12.1, 6.2 + (4.75 - Math.abs(z)) * .36, z], .07, 4); for (const s of [-1, 1]) for (const x of [-4.2, 0, 4.2]) k.rod([x, 5.3 + (4.5 - Math.abs(x)) * .35, s < 0 ? -5.5 : 5.8], [x, 6 + (4.5 - Math.abs(x)) * .4, s < 0 ? -6.4 : 6.7], .07, 4); }
  k.set(0x8a4a3a, T.BRICK); for (const [x, z] of [[-3.8, 1.6], [6.5, -.6], [17, .4]]) { const y = x > 11 ? 4 : 7; k.box(x - .4, y, z - .35, x + .4, y + 2.1, z + .35, 'y'); }
  // Stellwerk am Bahnsteig und Vordach
  k.set(0xc4cacb); k.box(-4.4, 0, -8, -1.2, 2.9, -5.5, 'yZ'); k.set(0x2a3338); k.box(-4.43, 1.15, -8.03, -1.17, 2.05, -5.6, 'yYZ'); k.set(0xc4cacb); for (const x of [-4.45, -2.85, -1.27]) k.box(x, 1.1, -8.06, x + .1, 2.1, -7.96, 'yY'); k.set(0x9aa0a2); k.box(-4.6, 2.9, -8.2, 11.2, 3.08, -4.8, 'Z'); if (k.hi) { k.set(0x5c6468); for (const x of [1.5, 5.5, 10.5]) k.rod([x, 0, -7.8], [x, 2.9, -7.8], .06, 6); }
} };

/* Altes Mausoleum auf der Rosenhöhe: roter Sandstein, seitlich Säulengänge und Pavillons mit Kupferhauben */
V.altes_mausoleum = { ids: [], c: [2011.65, -516.65], ang: -1.432, door: [0, 1.5], foot: rect(-3.5, -14, 3.5, -.1), build(k) {
  const R = 0x9c6d5e, R2 = 0xab8070, L = 0xcfc7ab, L2 = 0xdcd6c0, G = 0x6b9a8a;
  k.set(R, T.ASHLAR); k.box(-3.6, -1, -14.1, 3.6, 7.4, 0, 'yY'); giebel7(k, [-3.6, 0], [3.6, 0], 7.35, 8.75); giebel7(k, [3.6, -14.1], [-3.6, -14.1], 7.35, 8.75);
  k.set(R2); k.box(-3.75, 7, -14.2, 3.75, 7.4, .18, ''); k.box(-3.72, -1, -14.2, 3.72, .5, .12, 'y'); k.wall([-3.6, 0], [3.6, 0], w => { for (const [p, q] of [[[-.25, 7.4], [w / 2, 9.0]], [[w + .25, 7.4], [w / 2, 9.0]]]) k.shape(p[0] < 0 ? [p, [p[0] + .9, 7.4], [w / 2, 8.72], q] : [q, [w / 2, 8.72], [p[0] - .9, 7.4], p], 0, .22);
    k.set(0x465044); k.box(w / 2 - .62, .35, .02, w / 2 + .62, 3.1, .08, flach7(k)); if (k.hi) { k.set(0x6b765f); for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) k.box(w / 2 - .52 + i * .56, .5 + j * .64, .08, w / 2 - .06 + i * .56, 1 + j * .64, .1, 'z'); }
    k.set(R2); for (const s of [-1, 1]) { k.cyl(w / 2 + s * 1.05, .45, .2, .35, 3.4, 10, false, .17); k.box(w / 2 + s * 1.05 - .27, 3.35, .15, w / 2 + s * 1.05 + .27, 3.6, .72, ''); k.box(w / 2 + s * 1.05 - .28, 0, 0, w / 2 + s * 1.05 + .28, .4, .75, 'yz'); } k.box(w / 2 - 1.5, 3.6, 0, w / 2 + 1.5, 4.05, .8, 'z'); k.shape([[w / 2 - 1.65, 4.05], [w / 2 + 1.65, 4.05], [w / 2, 4.75]], 0, .85); k.box(w / 2 - 1.5, -.5, 0, w / 2 + 1.5, .3, 1.3, 'yz'); k.box(w / 2 - 1.9, -.5, 0, w / 2 + 1.9, .14, 1.8, 'yz'); });
  k.set(0x72868c, T.SEAM); k.roof(-3.6, -14.1, 3.6, 0, 7.4, 1.68, { ax: 'z', hip: 0, ov: .3 }); k.set(R2); k.box(-.18, 8.9, -.2, .18, 9.35, .15, 'y'); k.set(0xc9a13f, T.GILD); k.box(-.04, 9.35, -.07, .04, 10.5, .01, 'y'); k.box(-.32, 10, -.07, .32, 10.08, .01);
  for (const s of [-1, 1]) { const X = (a, z0, b, z1) => s > 0 ? [a, z0, b, z1] : [-b, z0, -a, z1], bx = (a, y0, z0, b, y1, z1, q = '') => { const p = X(a, z0, b, z1); k.box(p[0], y0, p[1], p[2], y1, p[3], q); };
    // Säulengang
    k.set(L); bx(3.6, -1, -6.4, 10.3, 4.4, -5.9, 'yY'); k.set(L2); bx(3.6, -1, -6.3, 10.3, .3, -1.9, 'y'); bx(3.6, 4.2, -6.4, 10.3, 5.05, -1.85, ''); { const p = X(3.6, -6.3, 10.4, -1.9); k.set(G, T.SEAM); k.roof(p[0], p[1], p[2], p[3], 5.05, .6, { ax: 'x', hip: 0, ov: .12 }); }
    k.set(0xe2dcc6); for (const x of [5.7, 8]) for (const z of k.hi ? [-2.3, -4.3] : [-2.3]) { k.cyl(s * x, z, .23, .3, 3.95, 12, false, .19); k.box(s * x - .32, 3.95, z - .28, s * x + .32, 4.22, z + .28, ''); }
    // Pavillon
    k.set(L, T.ASHLAR); bx(10.35, -1, -6.6, 16.4, 6.3, -.7, 'yY'); bx(11.2, -1, -8.2, 15.5, 5.6, -6.6, 'yZ'); k.set(L2); bx(10.2, 4.75, -6.75, 16.55, 5.05, -.55, ''); bx(10.25, 6.15, -6.7, 16.5, 6.45, -.6, ''); bx(10.25, -1, -6.7, 16.5, .45, -.6, 'y');
    { const c = [s * 13.375, -3.65], q = (h, d) => rect(c[0] - h, c[1] - d, c[0] + h, c[1] + d), P = k.hi ? [[2.85, 6.45], [2.75, 6.9], [2.45, 7.5], [1.9, 8.05], [1.15, 8.4], [.35, 8.55]] : [[2.85, 6.45], [2.45, 7.5], [1.15, 8.4]]; k.set(G, T.SEAM); for (let i = 1; i < P.length; i++) k.loft(q(P[i - 1][0], P[i - 1][0]), P[i - 1][1], q(P[i][0], P[i][0]), P[i][1]); const e = P[P.length - 1]; k.flat(q(e[0], e[0]), e[1]); }
    k.wall([s * 13.375 - 3, -.7], [s * 13.375 + 3, -.7], w => { k.set(L2); k.box(w / 2 - 1.2, 2.75, 0, w / 2 + 1.2, 4.1, .08, flach7(k)); k.set(0x353b38); for (const u of [-.72, 0, .72]) k.box(w / 2 + u - .25, 2.95, .05, w / 2 + u + .25, 3.9, .1, flach7(k)); }); }
  if (k.hi) for (const s of [-1, 1]) { k.set(0xb59a5a); k.box(s * 10 - .3, -.3, 1.6, s * 10 + .3, .5, 2.2, 'y'); k.set(0x34453d); k.lathe(s * 10, 1.9, [[.12, .5], [.1, .75], [.38, 1.0], [.4, 1.3], [.52, 1.42], [.4, 1.42]], 14); }
} };

/* Neues Mausoleum: Kreuzbau aus Basaltlava nach dem Vorbild in Ravenna */
V.neues_mausoleum = { ids: [], c: [1933.4, -506], ang: -1.425, door: [0, 0], foot: rect(-2.8, -5.9, 2.8, 8.1), build(k) {
  const S = 0x716a61, S2 = 0x857d72, Z = 0x9a6a52, D = .2; k.push().move(0, D, 0);
  k.set(S, T.ASHLAR); k.box(-2.9, 3, -2.9, 2.9, 8.5, 2.9, 'yY'); k.box(-2.8, -2, -6.1, 2.8, 4.3, 8.3, 'yY'); k.box(-6.1, -2, -2.8, 6.1, 4.3, 2.8, 'yY');
  for (const [a, b] of [[[-2.8, 8.3], [2.8, 8.3]], [[2.8, -6.1], [-2.8, -6.1]], [[6.1, 2.8], [6.1, -2.8]], [[-6.1, -2.8], [-6.1, 2.8]]]) giebel7(k, a, b, 4.25, 5.65);
  k.set(S2); k.box(-3.05, 7.6, -3.05, 3.05, 7.85, 3.05, ''); k.box(-3.2, 8.35, -3.2, 3.2, 8.75, 3.2, ''); for (const [x, z0, z1] of [[2.8, -6.1, 8.3], [6.1, -2.8, 2.8]]) k.box(-x - .12, 3.95, z0 - .12, x + .12, 4.25, z1 + .12, '');
  k.set(Z, T.TILE); k.pyramid(rect(-3.45, -3.45, 3.45, 3.45), 8.75, 0, 0, 1.35); k.roof(-2.8, 2.9, 2.8, 8.3, 4.3, 1.5, { ax: 'z', hip: 0, ov: .25 }); k.roof(-2.8, -6.1, 2.8, -2.9, 4.3, 1.5, { ax: 'z', hip: 0, ov: .25 }); for (const s of [-1, 1]) k.roof(s > 0 ? 2.9 : -6.1, -2.8, s > 0 ? 6.1 : -2.9, 2.8, 4.3, 1.5, { ax: 'x', hip: 0, ov: .25 });
  k.set(0x4c5a50); k.rod([0, 10, 0], [0, 11.3, 0], .05, 5); k.rod([-.4, 10.75, 0], [.4, 10.75, 0], .05, 5);
  k.wall([-2.8, 8.3], [2.8, 8.3], w => { const m = w / 2; k.set(0x938b7e); k.shape([[m - 1.35, 0], [m + 1.35, 0], ...bogen(k, m, 1.95, 1.35)], 0, .12); k.set(0x4d6b5e); k.shape([[m - .98, 0], [m + .98, 0], ...bogen(k, m, 1.95, .98)], .1, .16); if (k.hi) { k.set(0x395247); k.box(m - .02, 0, .16, m + .02, 2.9, .18, 'z'); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) k.box(m + s * .48 - .34, .25 + j * .72, .16, m + s * .48 + .34, .8 + j * .72, .19, 'z'); }
    k.set(0xb49a58); k.box(m - .32, 4.25, 0, m + .32, 4.95, .06, flach7(k)); k.set(0x39424a); k.box(m - .22, 4.35, .05, m + .22, 4.85, .08, flach7(k)); });
  // Blendbögen an den Seitenarmen
  for (const [a, b] of [[[2.9, 2.8], [6.1, 2.8]], [[-6.1, 2.8], [-2.9, 2.8]], [[6.1, -2.8], [2.9, -2.8]], [[-2.9, -2.8], [-6.1, -2.8]], [[6.1, 2.8], [6.1, -2.8]], [[-6.1, -2.8], [-6.1, 2.8]], [[2.8, -6.1], [-2.8, -6.1]]]) k.wall(a, b, w => { const n = Math.round(w / 1.6); k.set(0x47423d); for (let i = 0; i < n; i++) { const m = w * (i + .5) / n; k.shape([[m - .5, .5], [m + .5, .5], ...bogen(k, m, 2.6, .5, k.hi ? 8 : 4)], -.02, .02); } });
  // Treppe zum Portal
  k.set(0x8b857a); for (let i = 0; i < 7; i++) k.box(-1.5, -2.2, 8.3 + i * .38, 1.5, -.02 - i * .17, 8.68 + i * .38, 'yz'); k.set(S2); for (const s of [-1, 1]) k.wall([s * 1.75 + .25, 8.3], [s * 1.75 + .25, 11.2], () => { k.shape([[0, -2.2], [2.9, -2.2], [2.9, -1], [.4, .25], [0, .25]].map(q => q), 0, .5); }); k.pop();
} };

/* Tor und Pförtnerhäuschen am Eingang der Rosenhöhe */
V.rosenhoehe_tor = { ids: [], c: [1646.1, -266.3], ang: -.863, door: [0, 4], foot: rect(-2.2, -2.2, 2.2, 2.2), build(k) {
  const G = 0xc6a262, S = 0x8d7459, RO = 0xa35f4c, BL = 0x7c838d, EI = 0x565a60;
  k.set(G, T.BRICK); k.box(-2.25, 1, -2.25, 2.25, 4, 2.25, 'yY'); k.set(RO); k.box(-2.35, -1, -2.35, 2.35, 1, 2.35, 'y'); k.set(S); for (const y of k.hi ? [1.55, 2.3, 3.05] : [2.3]) k.box(-2.29, y, -2.29, 2.29, y + .3, 2.29, 'yY'); k.set(0xb79a6c); k.box(-2.4, 3.9, -2.4, 2.4, 4.15, 2.4, ''); k.box(-2.65, 4.15, -2.65, 2.65, 4.4, 2.65, '');
  { const P = k.hi ? [[2.6, 4.4], [2.55, 4.85], [2.42, 5.35], [2.15, 5.85], [1.75, 6.3], [1.2, 6.62], [.95, 6.7], [.9, 7.05], [1.1, 7.2]] : [[2.6, 4.4], [2.42, 5.35], [1.75, 6.3], [.95, 6.7], [1.1, 7.2]]; k.set(BL, T.SLATE); for (let i = 1; i < P.length; i++) { const q = P[i - 1][0], w = P[i][0]; k.loft(rect(-q, -q, q, q), P[i - 1][1], rect(-w, -w, w, w), P[i][1]); } k.pyramid(rect(-1.1, -1.1, 1.1, 1.1), 7.2, 0, 0, .45); k.lathe(0, 0, [[.16, 7.5], [.24, 7.7], [.08, 7.95], [.12, 8.1], [.02, 8.9]], 8); }
  for (let i = 0; i < 4; i++) { k.push().rotY(i * PI / 2).move(0, 0, 2.25); k.set(BL); const ring = (r, z0, z1) => k.shape(Array.from({ length: k.hi ? 14 : 7 }, (_, j) => { const a = j / (k.hi ? 14 : 7) * PI * 2; return [cos(a) * r, 5.45 + sin(a) * r * 1.15]; }), z0, z1); ring(.62, -.6, .25); k.set(0x3a3f45); ring(.36, .2, .3); k.set(S); k.shape([[-.85, 1.1], [.85, 1.1], [.85, 3], ...bogen(k, 0, 3, .85, 5).slice(1, -1).map(q => [q[0], 3 + (q[1] - 3) * .4]), [-.85, 3]], 0, .06); k.set(0x33373a); k.box(-.6, 1.3, .05, .6, 2.95, .09, flach7(k)); k.pop(); }
  // Vorgelegte runde Mauer mit Gitter vor dem Fenster
  { const n = k.hi ? 9 : 5, P = Array.from({ length: n + 1 }, (_, i) => { const t = i / n * 2 - 1; return [t * 2.75, 2.75 + (1 - t * t) * 1.5]; }); for (let i = 0; i < n; i++) k.wall(P[i], P[i + 1], w => { k.set(G, T.BRICK); k.box(-.02, -.8, -.3, w + .02, .85, 0, 'yxX'); k.set(RO); k.box(-.02, .85, -.34, w + .02, 1, .04, 'xX'); k.set(EI); k.box(0, 2.35, -.17, w, 2.4, -.13); const m = k.hi ? Math.max(2, Math.round(w / .16)) : 1; for (let j = 0; j < m; j++) k.box(w * j / m, 1, -.165, w * j / m + .025, 2.5, -.135, 'yY'); }); }
  const pf = (x, z, r, h, kr) => { k.set(RO); k.box(x - r - .06, -.6, z - r - .06, x + r + .06, .75, z + r + .06, 'y'); k.set(G, T.BRICK); k.box(x - r, .75, z - r, x + r, h, z + r, 'yY'); k.set(S); const n = k.hi ? 4 : 2; for (let i = 0; i < n; i++) { const y = .95 + (h - 1.2) * i / n; k.box(x - r - .03, y, z - r - .03, x + r + .03, y + (h - 1.2) / n * .45, z + r + .03, ''); } k.box(x - r - .12, h, z - r - .12, x + r + .12, h + .25, z + r + .12, '');
    if (kr) { k.set(EI); k.lathe(x, z, [[.2, h + .25], [.1, h + .45], [.24, h + .65], [.27, h + 1.15], [.1, h + 1.3], [.02, h + 1.55]], 8); } else { k.set(S); k.ball(x, h + .45, z, .22, 8); } };
  pf(-3.7, 1.4, .42, 3.6, 1); pf(-7.8, 1.4, .42, 3.6, 1); pf(-9.55, 1.4, .33, 2.9, 0); pf(3.5, 2.6, .42, 3.2, 0);
  // Torflügel, nach innen geöffnet
  const fluegel = (x, w, y0, y1, a) => { k.push().move(x, 0, 1.4).rotY(a); k.set(EI); const n = k.hi ? Math.round(w / .15) : 5, H = t => y0 + (y1 - y0) * t * t; for (let i = 0; i <= n; i++) { const t = i / n; k.box(t * w - .018, .12, -.018, t * w + .018, H(t), .018, 'yY'); } for (const y of [.15, 1, 2.05]) k.box(0, y, -.02, w, y + .06, .02, 'xX'); const m = k.hi ? 8 : 3; for (let i = 0; i < m; i++) k.rod([i / m * w, H(i / m), 0], [(i + 1) / m * w, H((i + 1) / m), 0], .035, 4); if (k.hi) for (const [u, y, r] of [[.45, 1.5, .24], [1.05, 1.5, .24], [1.55, 1.5, .2], [.4, .58, .2], [.95, .58, .2], [1.5, .58, .2], [1.45, 2.6, .26], [.8, 2.45, .2]]) if (u < w - .1) for (let j = 0; j < 10; j++) { const p = j / 10 * PI * 2, q = (j + 1) / 10 * PI * 2; k.rod([u + cos(p) * r, y + sin(p) * r, 0], [u + cos(q) * r, y + sin(q) * r, 0], .018, 3); } k.pop(); };
  fluegel(-4.15, 1.8, 2.7, 4.1, PI * .5); fluegel(-7.35, 1.8, 2.7, 4.1, PI * .5); fluegel(-3.25, 1, 2.2, 2.5, 0); fluegel(-9.2, 1, 2.2, 2.5, 0);
  k.push().move(0, 0, 1.4); k.set(RO); k.box(-14, -.6, -.15, -9.85, .7, .15, 'y'); zaun(k, -14, -9.85, 0, .7, 2.5, .14, 0); k.pop();
} };

/* Haus Habich, Alexandraweg 27 (Olbrich 1901, Dach 1951 verändert) */
V.haus_habich = { ids: [], c: [1240.4, -347.3], ang: 2.930, door: [6.5, 0], foot: rect(-5, -7.8, 5, 7.8), build(k) {
  const P = 0xd2c5b2, P2 = 0xc3b6a3, E = 10.9; k.set(P); k.box(-5.05, -2, -7.9, 5.05, E, 7.9, 'yY'); k.box(.7, -2, 7.9, 4.35, 7.6, 8.7, 'yz'); k.box(-6.6, -3, -3.4, -5.05, 8.2, 3.5, 'yX'); k.set(P2); k.box(.6, 7.6, 7.9, 4.5, 7.75, 8.85, 'z'); k.box(-6.75, 8.2, -3.55, -5.05, 8.35, 3.65, 'X');
  k.set(0x8d8070); k.box(-6.15, E - .02, -9, 6.15, E + .16, 9, 'Y'); k.set(0xae644c, T.TILE); k.roof(-5.05, -7.9, 5.05, 7.9, E + .16, 2.1, { ax: 'z', hip: 1, ov: 1.15 }); k.set(0xb9ae9e); for (const z of [-3, 2.2]) k.box(-.5, 12, z - .35, .4, 13.9, z + .35, 'y');
  const o = { r: 0xbdb09d, g: 0x38434a, s: 0xf0eee8, n: 3, m: 3, b: .07 };
  k.wall([-5.05, 7.9], [5.05, 7.9], w => { for (const u of [4, 5.8, 7.8]) fen7(k, u, 8.45, .85, 1.35, o); fen7(k, 3, .4, 1.1, 2.3, { ...o, n: 2 }); fen7(k, 3.4, 4.6, 1, 1.5, o); });
  k.wall([.7, 8.7], [4.35, 8.7], w => { fen7(k, w / 2, 4.6, 1.45, 1.6, o); fen7(k, w / 2, .3, 1.2, 2.5, { ...o, n: 2 }); });
  k.wall([5.05, 7.9], [5.05, -7.9], w => { for (const u of [2.9, 5.1, 6.9, 8.4, 9.9, 11.4]) fen7(k, u, 8.75, .5, .95, { ...o, n: 2 }); fen7(k, 3, 4.7, .9, 1.4, o); fen7(k, 13.4, 4.7, .9, 1.4, o); fen7(k, 3.2, 1, .8, 1.5, o); fen7(k, 13.4, 1, .8, 1.5, o);
    k.set(P2); k.box(5.5, 0, 0, 5.75, 7.5, .1, 'z'); k.box(10.95, 0, 0, 11.2, 7.5, .1, 'z'); k.box(5.4, 7.5, 0, 11.3, 7.65, .14, 'z'); fen7(k, 8.35, 4.25, 1.05, 2.35, { ...o, n: 2 }); for (const u of [6.6, 10.1]) fen7(k, u, 5.7, .4, .6, { ...o, n: 1, m: 2 });
    k.set(P2); k.box(6.4, 3.95, 0, 10.3, 4.15, 1.15, 'z'); k.set(0x26282a); for (const y of [4.95, 5.1]) k.box(6.4, y, 1.1, 10.3, y + .04, 1.15); for (const u of [6.42, 10.28]) k.box(u - .02, 4.95, 0, u + .02, 5, 1.15); for (let i = 0, n = k.hi ? 24 : 8; i <= n; i++) k.box(6.4 + 3.9 * i / n - .015, 4.15, 1.11, 6.4 + 3.9 * i / n + .015, 4.95, 1.14, 'yY');
    k.set(0x7a4a3a); k.box(7.75, .35, 0, 8.95, 2.75, .05, flach7(k)); k.set(0x54281f); k.box(7.9, .4, .04, 8.8, 2.6, .09, flach7(k)); k.set(0x8a5a4a); k.box(7.3, -1, 0, 9.4, .33, 1.2, 'yz'); if (k.hi) { k.set(0x26282a); for (const u of [7.15, 9.55]) { for (const d of [-.16, .16]) k.box(u + d - .02, -.3, .5, u + d + .02, 2.6, .54, 'yY'); k.box(u - .3, 2.6, .35, u + .3, 2.72, .7); } } });
  for (const [a, b, n] of [[[4.9, -7.9], [-5.05, -7.9], 3], [[-5.05, -7.9], [-5.05, -3.4], 1], [[-5.05, 3.5], [-5.05, 7.9], 1]]) k.wall(a, b, w => { reihe(k, w, n, .9, 1.2, 1.6, o); reihe(k, w, n, 4.6, 1.2, 1.6, o); reihe(k, w, n, 8.45, .9, 1.3, o); }); k.wall([-6.6, -3.4], [-6.6, 3.5], w => { reihe(k, w, 3, .4, 1.5, 2.3, o); reihe(k, w, 3, 4.7, 1.5, 1.9, o); });
} };

/* Großes Haus Glückert, Alexandraweg 23 (Olbrich 1901): geschweifte Giebel, dunkles Ziegeldach */
V.haus_glueckert_gross = { ids: [], c: [1180.3, -333.95], ang: -2.890, door: [7.5, 0], foot: rect(-5.6, -9.3, 1.1, 9.3), build(k) {
  const P = 0xe3dfd5, D = 0x4c362e, E = 9.6, o = { r: 0xcfcabd, g: 0x343c42, n: 4, m: 3, b: .08 }; k.set(P); k.box(-5.75, -3, -9.5, 1.25, E, 9.5, 'yY'); k.box(1.25, -3, -7.6, 5.8, E, 7.6, 'yYx');
  k.set(D, T.TILE); k.roof(-5.75, -9.35, 1.25, 9.35, E, 4.75, { ax: 'z', hip: 0, ov: .02 }); k.roof(-5.75, -7.6, 5.7, 7.6, E, 5.2, { ax: 'x', hip0: .62, hip1: 0, ov: .3 }); k.set(0xd8d2c4); k.box(-5.95, E - .25, -7.8, 5.75, E, 7.8, 'Y');
  const schweif = (a, b, H, n = 1) => k.wall(a, b, w => { const m = w / 2, L = H.map(q => [q[0] * m, q[1]]); k.set(P); k.shape([[0, E - .3], [w, E - .3], ...L.map(q => [m + q[0], q[1]]), ...L.slice(0, -1).reverse().map(q => [m - q[0], q[1]])], -.4, .06); if (k.hi) { k.set(0xc8c2b4); const Q = [...L.map(q => [m + q[0], q[1]]), ...L.slice(0, -1).reverse().map(q => [m - q[0], q[1]])]; for (let i = 0; i < Q.length - 1; i++) k.rod([Q[i][0], Q[i][1], -.17], [Q[i + 1][0], Q[i + 1][1], -.17], .1, 4); } });
  const A = [[1, E], [.95, 10.2], [.83, 11.1], [.72, 12.1], [.67, 13], [.58, 13.7], [.36, 14.35], [.15, 14.6], [0, 14.65]]; schweif([-5.75, 9.5], [1.25, 9.5], A); schweif([1.25, -9.5], [-5.75, -9.5], A); schweif([5.8, 7.6], [5.8, -7.6], [[1, E - .2], [.9, 10], [.74, 11.2], [.58, 12.6], [.45, 13.9], [.36, 14.7], [.2, 15.3], [0, 15.45]]);
  k.set(P); k.box(1.5, 6, 6.3, 2.7, 16.3, 7.5, 'y'); k.box(1.4, 16.1, 6.2, 2.8, 16.5, 7.6, ''); k.box(-4.6, 13, -2, -3.7, 15.6, -1.2, 'y');
  for (const q of [0, 1]) k.wall(q ? [1.25, -9.5] : [-5.75, 9.5], q ? [-5.75, -9.5] : [1.25, 9.5], w => { const m = w / 2; k.set(0xd3cec2); k.box(m - 1.25, 1.6, 0, m + 1.25, 3.9, .05, flach7(k)); if (k.hi) { k.set(0xbdb8ac); for (let y = 1.8; y < 3.8; y += .2) k.box(m - 1.2, y, .05, m + 1.2, y + .02, .06, 'z'); } fen7(k, m, 6.4, 2.1, 1.35, { ...o, m: 2 }); k.set(0x2b2c2c); k.box(m - 1.5, 6.1, 0, m + 1.5, 6.18, .5, 'z'); k.box(m - 1.5, 6.4, .46, m + 1.5, 6.44, .5); k.set(0xc9c3b5); k.shape([[m - 1.15, 10.4], [m + 1.15, 10.4], [m + 1, 11.1], [m + .5, 11.6], [m, 11.75], [m - .5, 11.6], [m - 1, 11.1]], 0, .05 + .06); k.set(0x343c42); k.shape([[m - .95, 10.5], [m + .95, 10.5], [m + .8, 11.05], [m + .4, 11.45], [m, 11.58], [m - .4, 11.45], [m - .8, 11.05]], .1, .14); if (k.hi) { k.set(0xf0eee8); for (const u of [-.4, 0, .4]) k.box(m + u - .03, 10.5, .14, m + u + .03, 11.45, .16, 'z'); } k.set(0xcdc7ba); k.box(m - 2.3, 8.75, 0, m + 2.3, 8.87, .08, flach7(k)); for (const s of [-1, 1]) k.box(m + s * 2.35 - .05, 4.3, 0, m + s * 2.35 + .05, 8.87, .07, flach7(k)); });
  for (const q of [0, 1]) k.wall(q ? [5.8, -7.6] : [1.25, 7.6], q ? [1.25, -7.6] : [5.8, 7.6], w => { k.set(0xd3cec2); k.box(w / 2 - 1, 1.6, 0, w / 2 + 1, 3.9, .05, flach7(k)); fen7(k, w / 2, 7.1, 1.9, 1.6, o); });
  k.wall([5.8, 7.6], [5.8, -7.6], w => { const m = w / 2; fen7(k, 3, 6.5, .95, 1.5, { ...o, n: 3 }); fen7(k, w - 3, 6.5, .95, 1.5, { ...o, n: 3 }); fen7(k, m, 10.4, 1.4, 1.6, o); fen7(k, m, 6.5, 1.6, 1.5, o); for (const u of [3, w - 3]) for (const d of [-.4, 0, .4]) fen7(k, u + d, 2.2, .18, .95, { ...o, n: 1, m: 1, b: .05 }); k.set(0xc9c3b5); k.shape([[m - 2, -1], [m + 2, -1], ...bogen(k, m, 1.7, 2)], 0, .1); k.set(0x8d6f42); k.shape([[m - 1.65, -1], [m + 1.65, -1], ...bogen(k, m, 1.7, 1.65)], .08, .13); k.set(0x4a3226); k.box(m - .65, -.2, .12, m + .65, 2.3, .17, flach7(k)); });
  k.wall([-5.75, -7.6], [-5.75, 7.6], w => { reihe(k, w, 4, 1.4, 1.3, 1.8, o); reihe(k, w, 4, 6.4, 1.3, 1.5, o); });
} };

/* Haus Deiters, Mathildenhöhweg 2 (Olbrich 1901): weißer Eckbau mit steilem Turmdach und zwei Ecktürmchen */
V.haus_deiters = { ids: [], c: [1280.6, -316.2], ang: -.123, door: [4.4, 5], foot: rect(-5.6, -4.4, 4.9, 3), build(k) {
  const P = 0xe9e8e3, RO = 0xb9603c, SC = 0x474c54, o = { r: 0xd6d4cc, g: 0x3a434a, n: 5, m: 3, b: .06 }; k.set(P); k.box(-5.7, -1.5, -4.53, 5, 8.6, 4.35, 'yY'); k.set(0xdcdad2); k.box(-6, 8.4, -4.85, 5.3, 8.62, 4.6, 'Y');
  k.set(RO, T.TILE); k.roof(-5.7, -4.53, 5, 4.35, 8.6, 3.5, { ax: 'x', hip: .75, ov: .35 }); k.set(0x9a5a44, T.BRICK); k.box(-3.4, 10.5, -1.2, -2.6, 13.2, -.4, 'y');
  const C = [1.9, 1.9], PO = [[-1.3, 5.05], [2.9, 5.05], [5.1, 3.05], [5.1, -1.6], [-1.3, -1.6]], G = PO.map(q => [q[0] + (q[0] - C[0]) * .06, q[1] + (q[1] - C[1]) * .06]), Q = f => PO.map(q => [C[0] + (q[0] - C[0]) * f, C[1] + (q[1] - C[1]) * f]); k.set(P); k.loft(G, -1.5, PO, 9.3); k.loft(PO, 9.3, Q(.9), 9.45); k.set(RO, T.TILE); k.loft(Q(.93), 9.35, Q(.66), 11.6); k.loft(Q(.66), 11.6, Q(.44), 13.6);
  const rund = (x, z, r, n = 8) => Array.from({ length: n }, (_, i) => { const a = PI / 8 + i * PI * 2 / n; return [x + cos(a) * r, z + sin(a) * r]; }); k.set(P); k.prism(rund(...C, 1.6), 13.4, 14.35); k.set(0xcfcdc4); k.prism(rund(...C, 1.85), 14.3, 14.5); k.set(RO, T.TILE); k.pyramid(rund(...C, 1.8), 14.5, ...C, .7); k.set(0xe4e4e0); k.rod([C[0], 15.1, C[1]], [C[0], 17, C[1]], .045, 5); k.lathe(C[0], C[1], [[.02, 16.7], [.32, 16.78], [.32, 16.84], [.02, 16.95]], 10);
  for (const [x, z] of [[-1.5, 4.45], [4.5, -1.9]]) { k.set(P); k.cyl(x, z, .85, 7.5, 11, 14, false); k.set(0x39424a); for (let i = 0; i < 6; i++) { const a = i * PI / 3; k.push().move(x, 0, z).rotY(a).move(0, 0, .83); k.box(-.2, 9.7, 0, .2, 10.7, .05, flach7(k)); k.pop(); } k.set(SC, T.SLATE); k.lathe(x, z, [[1.05, 10.95], [.95, 11.4], [.6, 12.2], [.05, 12.75]], 14); if (k.hi) { k.set(0xe4e4e0); k.ball(x, 12.85, z, .12, 6); } }
  k.wall([2.9, 5.05], [5.1, 3.05], w => { fen7(k, w / 2, 6.8, 2.1, 1.3, { ...o, m: 1 }); fen7(k, w / 2, 2.2, 1.9, 1.5, o); }); k.wall([-1.3, 5.05], [2.9, 5.05], w => { fen7(k, w / 2, 6.8, 2.4, 1.3, { ...o, m: 1 }); fen7(k, w / 2, 2.2, 2.2, 1.5, o); });
  k.wall([5.1, 3.05], [5.1, -1.6], w => { fen7(k, 1, 2.2, .7, 1.5, { ...o, n: 2 }); fen7(k, w / 2, 6.5, 1.5, 1.4, o); k.set(0x9db2b8); k.shape([[2, 2.4], [4.3, 2.4], [4.3, 2.7], [3.8, 3.25], [3.15, 3.4], [2.5, 3.25], [2, 2.7]], 0, 1.2); k.set(0x5a3a2a); k.shape([[2.45, 0], [3.85, 0], ...bogen(k, 3.15, 1.9, .7)], .01, .05); });
  for (const [a, b, n] of [[[-5.7, 4.35], [-2.4, 4.35], 1], [[-5.7, -4.53], [-5.7, 4.35], 3], [[5, -4.53], [-5.7, -4.53], 4]]) k.wall(a, b, w => { reihe(k, w, n, 1.6, 1.2, 1.6, { ...o, n: 3 }); reihe(k, w, n, 5.7, 1.2, 1.5, { ...o, n: 3 }); });
} };

/* Oberhessisches Haus, Olbrichweg 15 (Olbrich 1908) */
V.oberhessisches_haus = { ids: [], c: [1268.4, -415], ang: 3.1026, door: [0, 8], foot: rect(-6.4, -6.1, 6.4, 6.6), build(k) {
  const P = 0xcbc2b0, S = 0x8f7868, S2 = 0x675d56, D = 0x7b5546, SC = 0x50545a, E = 8.6, o = { r: S, g: 0x39434a, n: 3, m: 4, b: .12 }; k.set(P); k.box(-6.5, -2, -6.2, 6.5, E, 6.7, 'yY'); k.box(-6.4, -2, -9.2, 2.2, 6.4, -6.2, 'yZ'); k.set(S2, T.ASHLAR); k.box(-8.5, -2, -1.1, -6.5, 6.2, 5.8, 'yX'); k.box(6.5, -2, -1.6, 8.3, 6.2, 5.4, 'yx'); k.set(S); k.balustrade([[-6.3, -6.4], [-6.3, -9.1], [2.1, -9.1], [2.1, -6.4]], 6.4, .8, .5, false);
  k.set(0x6e6258); k.box(-7.3, E - .3, -7, 7.3, E, 7.5, 'Y'); k.set(D, T.TILE); const q = (a, y) => rect(-6.5 - a, -6.2 - a, 6.5 + a, 6.7 + a); k.loft(q(.95), E - .05, q(-.35), E + 1.05); k.loft(q(-.35), E + 1.05, rect(-3.1, -2.2, 3.1, 2.7), E + 5); k.roof(-3.1, -2.2, 3.1, 2.7, E + 5, .55, { ax: 'x', hip: 1, ov: .2 }); k.set(0x8a4a3a, T.BRICK); k.box(1.9, 12, .4, 2.6, 15.6, 1.1, 'y');
  for (const [a, b, U] of [[[-6.5, 6.7], [6.5, 6.7], [4.5, 8.5]], [[6.5, -6.2], [-6.5, -6.2], [3.5, 6.5, 9.5]], [[-6.5, -6.2], [-6.5, 6.7], [3.4, 6.45, 9.5]]]) k.wall(a, b, () => { for (const u of U) k.dormer(u, E + 1.3, 1.15, 1.35, -.9, 1.7, { wall: SC, roof: [SC, T.SLATE], rh: .65 }); });
  k.wall([-6.5, 6.7], [6.5, 6.7], w => { k.set(S); k.box(0, 4.75, 0, w, 5.1, .1, flach7(k)); k.box(0, 7.75, 0, w, 8.3, .08, flach7(k)); k.box(2.1, 5.1, 0, w - 2.1, 7.75, .07, flach7(k)); for (const u of [.2, w - .2]) k.box(u - .2, 5.1, 0, u + .2, 7.75, .07, flach7(k)); for (let i = 0; i < 8; i++) { k.push().move(0, 0, .06); fen7(k, 2.85 + i * (w - 5.7) / 7, 5.45, .72, 1.95, { ...o, r: null }); k.pop(); } for (const u of [2.1, 5.2, 7.6, 8.5, 10.4, 11.3]) fen7(k, u, 1.2, .65, 1.7, { ...o, n: 2 }); });
  for (const [a, b, n] of [[[6.5, 6.7], [6.5, -6.2], 3], [[-6.5, -6.2], [-6.5, 6.7], 3], [[6.5, -6.2], [-6.5, -6.2], 4]]) k.wall(a, b, w => { k.set(S); k.box(0, 4.75, 0, w, 5.1, .1, flach7(k)); reihe(k, w, n, 6.5, 1.1, 1.3, { ...o, m: 2 }); }); k.wall([2.2, -9.2], [-6.4, -9.2], w => { reihe(k, w, 3, .8, 1.5, 2.3, o); reihe(k, w, 3, 4.3, 1.5, 1.4, { ...o, m: 2 }); }); for (const [a, b] of [[[-8.5, 5.8], [-6.5, 5.8]], [[6.5, 5.4], [8.3, 5.4]]]) k.wall(a, b, w => fen7(k, w / 2, 1.3, .8, 1.7, { ...o, n: 2 }));
} };

/* Ateliergebäude, Olbrichweg 10 (Albin Müller 1914): Klinkerfelder zwischen weißem Putz */
V.ateliergebaeude = { ids: [], c: [1270.4, -495.2], ang: .225, door: [0, 9], foot: rect(-11.4, -6.2, 11.4, 4.6), build(k) {
  const P = 0xe6e5e0, B = 0x865545, G = 0x2f4a45, H = 12.5, o = { r: 0xf2f1ec, g: 0x4c5860, n: 2, m: 2, b: .06 }; k.set(P); k.box(-11.55, -2, -6.3, -1.9, H, 4.75, 'yYX'); k.box(-1.9, -2, -6.3, 11.55, H, 6.85, 'yY'); k.set(0x5d6266); k.box(-12, H, -6.75, -1.9, H + .22, 5.2, 'X'); k.box(-1.9, H, -6.75, 12, H + .22, 7.3, ''); k.set(0xb9b8b2); k.box(1, H + .2, -1.5, 3, H + 2.4, .3, 'y');
  // Raster je Feld: Klinkerstreifen, Fensterreihen auf weißem Grund, dazwischen weiße Tafeln
  const feld = (a, b, z) => k.wall([a, z], [b, z], w => { const n = 4, dx = w / n, y0 = 3, y1 = 12.1; k.set(B, T.BRICK); k.box(0, y0, 0, w, y1, .06, flach7(k)); k.set(P); for (const [p, q] of [[4.2, 5.7], [8, 9.4], [10.2, 11.6]]) k.box(0, p, .04, w, q, .08, flach7(k)); for (let i = 0; i < n; i++) k.box(dx * (i + .5) - dx * .22, 5.7, .04, dx * (i + .5) + dx * .22, 8, .08, flach7(k));
    k.set(G); for (const y of [3, 4.2, 5.7, 8, 9.4, 10.2, 11.6, 12.1]) k.box(0, y - .08, .05, w, y + .08, .11, flach7(k)); if (k.hi) { for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const u = dx * (i + .5) + s * dx * .22; k.box(u - .06, 3, .05, u + .06, 12.1, .1, 'zyY'); } } for (const u of [0, w]) k.box(u - .07, 3, .05, u + .07, 12.1, .11, flach7(k)); k.push().move(0, 0, .07); for (const y of [4.3, 8.1, 10.3]) reihe(k, w, n, y, dx * .36, 1.2, o); k.pop(); });
  feld(-10.9, -2.1, 4.75); feld(3.2, 10.8, 6.85);
  k.wall([-1.9, 6.85], [3, 6.85], w => { for (const [y, h] of [[1, 2.7], [5.1, 2.6], [9, 2.7]]) fen7(k, w / 2, y, 1.75, h, { ...o, n: 3, m: 3 }); k.set(P); k.box(w - .02, 0, 0, w + .15, H, .12, 'zyY'); });
  k.wall([-11.55, 4.75], [-1.9, 4.75], w => { for (const u of [1.6, 6, 8.4]) fen7(k, u, .9, 1.1, 1.1, o); fen7(k, 3.9, .1, 1.3, 2.1, o); }); k.wall([3, 6.85], [11.55, 6.85], w => { for (const u of [1.2, 3.6, 7.8]) fen7(k, u, .9, 1.1, 1.1, o); fen7(k, 5.7, .1, 2.3, 2.1, { ...o, n: 4 }); });
  for (const [a, b, n] of [[[11.55, -6.3], [-11.55, -6.3], 9], [[11.55, 6.85], [11.55, -6.3], 4], [[-11.55, -6.3], [-11.55, 4.75], 3]]) k.wall(a, b, w => { for (const y of [.9, 4.3, 7.4, 10.3]) reihe(k, w, n, y, 1.15, 1.35, o); });
} };

/* Tankstelle Teichhausstraße 41 aus den fünfziger Jahren */
V.tankstelle_teichhaus = { ids: [], c: [780, 260], ang: 1.488, door: [-2, 5], foot: rect(-5.3, -5.5, 1.4, -.5), build(k) {
  const RO = 0xc4201f, W = 0xe8e6e0, GR = 0xa9aaa8, GL = 0x2c353b; const rnd = (x0, z0, x1, z1, r, n = k.hi ? 6 : 3) => [[x0, z0], [x1, z0], ...Array.from({ length: n + 1 }, (_, i) => { const a = i / n * PI / 2; return [x1 - r + cos(a) * r, z1 - r + sin(a) * r]; }), ...Array.from({ length: n + 1 }, (_, i) => { const a = PI / 2 + i / n * PI / 2; return [x0 + r + cos(a) * r, z1 - r + sin(a) * r]; })];
  const S = rnd(-5.5, -5.7, 1.6, 1, 1.4); k.set(W); k.prism(S, -.5, .75, false); k.set(RO); k.prism(S, .75, 1.35, false); k.set(GL); k.prism(S, 1.35, 2.55, false); k.set(RO); k.prism(S, 2.55, 3.15, false); k.set(W); k.prism(S, 3.15, 3.35, false); k.set(0x8b8e8e); k.prism(rnd(-6.1, -5.9, 2.2, 1.7, 1.7), 3.35, 3.52, true, true);
  k.set(W); k.box(-5.55, 1.3, -5.75, -5.5, 2.6, -1.5, 'yYX'); for (const [x, z] of [[-4.2, 1.02], [-2, 1.02], [.1, 1.02], [1.62, -.6], [-5.52, -.6]]) k.box(x - .06, .75, z - .05, x + .06, 2.55, z + .04, 'yY');
  k.set(W); k.box(1.6, -.5, -6.3, 8.5, 3.9, 0, 'yYx'); k.set(0x8b8e8e); k.box(1.4, 3.9, -6.5, 8.8, 4.08, .4, ''); k.wall([1.6, 0], [8.5, 0], w => { for (const u of [1.9, 5]) { k.set(RO); k.box(u - 1.3, 0, 0, u + 1.3, 3, .05, flach7(k)); k.set(0xcfd2d2); k.box(u - 1.15, 1.5, .04, u + 1.15, 2.8, .07, flach7(k)); } });
  // Flugdach auf zwei Stützen
  const D = rnd(-8.4, -1.2, 4.5, 9.8, 1.5), y = q => 4.35 + (q[1] + 1.2) * .035; { const n = D.length; for (let i = 0; i < n; i++) { const a = D[i], b = D[(i + 1) % n]; k.set(0xd3d3cf); k.face([[a[0], y(a), a[1]], [a[0], y(a) + .28, a[1]], [b[0], y(b) + .28, b[1]], [b[0], y(b), b[1]]]); k.set(RO); k.face([[a[0], y(a) + .28, a[1]], [a[0], y(a) + .46, a[1]], [b[0], y(b) + .46, b[1]], [b[0], y(b) + .28, b[1]]]); }
    k.set(GR); k.face(D.map(q => [q[0], y(q), q[1]])); k.set(0xc7c8c4); k.face(D.map(q => [q[0], y(q) + .46, q[1]]).reverse()); }
  for (const x of [-4.6, .6]) { k.set(0x8d9191); k.loft(rect(x - .13, 5.05, x + .13, 5.35), 0, rect(x - .13, 4.9, x + .13, 5.5), 3.4); k.loft(rect(x - .13, 4.9, x + .13, 5.5), 3.4, rect(x - .3, 4.6, x + .3, 5.8), 4.58); }
  k.set(0xb8b6ae); k.box(-6, -.4, 4.6, 2, .15, 5.8, 'y'); for (const x of [-3.3, -.7]) { k.set(0xe6e6e2); k.box(x - .42, .15, 4.95, x + .42, 1.75, 5.45, 'y'); k.set(RO); k.box(x - .44, .5, 4.93, x + .44, 1.05, 5.47, 'yY'); k.set(GL); k.box(x - .3, 1.2, 4.92, x + .3, 1.6, 5.48, 'yYxX'); if (k.hi) { k.set(0x1b1c1d); for (const s of [-1, 1]) { k.rod([x + s * .46, 1.4, 5.2], [x + s * .55, .35, 5.2], .03, 5); k.box(x + s * .45 - .04, 1, 5.1, x + s * .45 + .04, 1.35, 5.3); } } }
  k.set(0x9a9c9c); for (const x of [6.2, 7.3]) k.box(x - .04, 0, 8.76, x + .04, 1, 8.84, 'yY'); k.set(0x24509c); k.box(6.1, 1, 8.7, 7.4, 3.6, 8.9, ''); k.set(0xe9e9e6); k.box(6.15, 3.05, 8.68, 7.35, 3.5, 8.92, 'yYxX'); if (k.hi) { k.set(0xdfe4ee); for (let i = 0; i < 6; i++) k.box(6.3, 1.3 + i * .27, 8.69, 7.05, 1.36 + i * .27, 8.91, 'yYxX'); }
} };

/* Haus Kempin, Prinz Christians Weg 25: steiles Satteldach, Schiefergaube, Laube auf Säulen */
V.haus_kempin = { ids: [], c: [1284.5, -283.1], ang: -2.850, door: [-7, 0], foot: rect(-4.7, -5, 4.7, 5), build(k) {
  const P = 0xdad5cb, D = 0x6b5a51, SC = 0x424a55, HO = 0x3b2a25, Y = .1, E = 5.8, F = 13.2, o = { r: null, g: 0x2a3034, s: 0x3a2d28, n: 3, m: 3 }; k.set(P); k.box(-4.75, -1, -5.04, 4.75, E, 5.04, 'yYxX');
  for (const s of [-1, 1]) k.wall([s * 4.75, s * 5.04], [s * 4.75, -s * 5.04], w => { k.set(P); k.shape([[0, -1], [w, -1], [w, E], [w / 2, F - .2], [0, E]], -.3, 0); k.set(0xc9b68e); for (const u of [2.1, 3.6, w - 3.6, w - 2.1]) { const h = E + (F - E) * Math.min(u, w - u) / (w / 2) - .5; k.box(u - .14, 3.6, 0, u + .14, h, .06, flach7(k)); } fen7(k, w / 2, 4.4, 1.1, 1.6, o); fen7(k, w / 2, 8, 1, 1.6, o); fen7(k, s < 0 ? 7.2 : 5, 1.1, 1.3, 1.6, o); k.set(HO); for (const d of [-1, 1]) k.box((s < 0 ? 7.2 : 5) + d * 1 - .33, 1, 0, (s < 0 ? 7.2 : 5) + d * 1 + .33, 2.8, .07, flach7(k)); });
  // Dach: Südseite glatt, Nordseite mit Aufschiebling über der Laube
  const X = 5.35, prof = [[-5.6, 5], [0, F], [5, E + .05], [7.45, 3.45]]; k.set(D, T.TILE); for (let i = 0; i < 3; i++) { const [a, p] = prof[i], [b, q] = prof[i + 1]; k.set(D, T.TILE); k.face([[-X, p, a], [-X, q, b], [X, q, b], [X, p, a]]); k.set(0x4a3a33); k.face([[X, p - .16, a], [X, q - .16, b], [-X, q - .16, b], [-X, p - .16, a]]); k.set(SC); for (const s of [-1, 1]) { const f = [[s * X, p - .16, a], [s * X, q - .16, b], [s * X, q + .02, b], [s * X, p + .02, a]]; k.face(s > 0 ? f.reverse() : f); } }
  k.set(SC, T.SLATE); k.box(-3.6, E, 1.5, 3.6, 8.7, 4.9, 'yYz'); k.set(D, T.TILE); k.face([[-4, 8.6, 5.3], [4, 8.6, 5.3], [4, 11.1, 1.45], [-4, 11.1, 1.45]]); for (const s of [-1, 1]) { k.set(SC, T.SLATE); const f = [[s * 3.6, 8.6, 4.9], [s * 3.6, 8.6, 1.5], [s * 3.6, 11, 1.5]]; k.face(s > 0 ? f : f.reverse()); }
  k.wall([-3.6, 4.9], [3.6, 4.9], w => { fen7(k, 2, 6.55, 2, 1.5, { ...o, n: 5 }); fen7(k, 5.6, 6.55, 1.1, 1.5, o); }); k.wall([-4.75, 5.04], [4.75, 5.04], w => { fen7(k, 2.2, .9, 1.4, 1.7, o); fen7(k, 5.2, .1, 1, 2.3, { ...o, g: 0x4a2f26, n: 1, m: 1 }); fen7(k, 7.6, .9, 1.2, 1.7, o); }); k.wall([4.75, -5.04], [-4.75, -5.04], w => { reihe(k, w, 3, 1, 1.4, 1.6, o); });
  for (const x of [-1.7, 1.7]) k.push().move(0, 0, 0) && (k.dormer(x, 9.35, .9, .7, 3.6, 1.6, { wall: SC, roof: [SC, T.SLATE], rh: .4 }), k.pop());
  k.set(0xb4ab98); for (const x of [-4.5, -1.5, 1.5, 4.5]) k.cyl(x, 7, .24, -.6, 3.45, 10, false, .2); k.set(P); k.box(-4.7, -1, 6.8, 4.7, .75, 7.05, 'y'); k.set(0x9b958a); k.box(-4.75, -1, 5.04, 4.75, .05, 7, 'yz');
  { const B = [[-4.75, -4.5], [-4.75, -1.3], [-6.3, -1.3], [-6.95, -2.1], [-6.95, -3.7], [-6.3, -4.5]].reverse(); k.set(P); k.prism(B, -1, 2.75, false); k.set(0x39424a); k.box(-7, 1.15, -3.6, -6.9, 2.35, -2.2, 'yYX'); k.box(-6.25, 1.15, -4.54, -5.3, 2.35, -4.4, 'yYZ'); k.box(-6.25, 1.15, -1.4, -5.3, 2.35, -1.26, 'yYz'); k.set(SC, T.SLATE); k.pyramid(B.map(q => [q[0] - (q[0] < -5 ? .3 : 0), q[1] + (q[1] > -2.9 ? .3 : -.3)]), 2.7, -4.75, -2.9, 1.35); }
  k.set(0x7a4a3c, T.BRICK); k.box(1, 11.8, -.4, 1.8, 14.2, .4, 'y');
} };

export const TXT_V = {
  ostbahnhof:['Ostbahnhof','Bahnhof an der Odenwaldbahn mit Fachwerk und Bretterschalung unter weiten Dächern.'],
  altes_mausoleum:['Altes Mausoleum','Grabbau der großherzoglichen Familie auf der Rosenhöhe aus rotem Sandstein. Säulengänge führen zu zwei Pavillons mit Kupferhauben.'],
  neues_mausoleum:['Neues Mausoleum','Der Kreuzbau auf der Rosenhöhe folgt dem Mausoleum der Galla Placidia in Ravenna.'],
  rosenhoehe_tor:['Tor der Rosenhöhe','Schmiedeeisernes Tor mit Pförtnerhäuschen aus gelbem Klinker am Eingang zum Park.'],
  haus_habich:['Haus Habich','Joseph Maria Olbrich entwarf das Haus im Alexandraweg 1901 für den Bildhauer Ludwig Habich.'],
  haus_glueckert_gross:['Großes Haus Glückert','Das Haus im Alexandraweg entstand 1901 nach Entwurf von Joseph Maria Olbrich für die Ausstellung der Künstlerkolonie.'],
  haus_deiters:['Haus Deiters','Olbrichs Eckhaus am Mathildenhöhweg von 1901 mit steilem Turmdach.'],
  oberhessisches_haus:['Oberhessisches Haus','Joseph Maria Olbrich baute das Haus für die Landesausstellung 1908.'],
  ateliergebaeude:['Ateliergebäude','Albin Müller entwarf das Ateliergebäude am Olbrichweg für die Ausstellung von 1914.'],
  tankstelle_teichhaus:['Tankstelle Teichhausstraße','Tankstelle der Nachkriegszeit mit weit auskragendem Flugdach, ein Kulturdenkmal.'],
  haus_kempin:['Haus Kempin','Wohnhaus am Prinz Christians Weg mit steilem Satteldach und Laube.'],
  michaelskirche: ['Michaelskirche', 'Die evangelische Kirche an der Liebfrauenstraße entstand von 1958 bis 1960. Bruchsteinwände, eine Betonwabe mit Glas und der schlanke Glockenturm prägen sie.'],
  schloesschen_emilstrasse: ['Schlösschen Emilstraße', 'Das gelbe Haus mit den grauen Klappläden gehört zum städtischen Altersheim und wird Schlösschen genannt.'],
  martinsstift: ['Martinsstift', 'Das Martinsstift an der Heinheimer Straße von 1891 hat ein tief herabgezogenes Schieferdach mit Dachreiter.'],
  giebel_kittler: ['Kittlerstraße 36 bis 46', 'Die Hausgruppe fällt durch ihre hellen Schweifgiebel über den Erkern auf.'],
  giebel_landwehr: ['Landwehrstraße 5', 'Über der Mitte des Hauses sitzt ein geschweifter Giebel.'],
  giebel_dieburger: ['Dieburger Straße 76 und 78', 'Das Doppelhaus trägt zwei geschweifte Giebel.'],
  giebel_moller: ['Mollerstraße 17 bis 21', 'Die Häusergruppe von 1906 hat runde Giebel zur Straße.'],
  paulusplatz: ['Paulusplatz', 'Über dem Platz liegt die Terrasse der ehemaligen Landeshypothekenbank, die zwischen 1906 und 1912 entstand. Eine breite Freitreppe mit zwei Löwen führt hinauf.'],
  teehaus_herdweg: ['Teehäuschen am Herdweg', 'Das kleine Haus im Park am Herdweg wurde um 1820 gebaut.'],
  laternenturm_bessungen: ['Bessunger Straße 66', 'Das Eckhaus von 1901 und 1902 fällt durch den verschieferten Turmaufsatz über dem Erker auf.'],
  achteckiges_haus: ['Achteckiges Haus', 'Das achteckige Haus mit dem Schieferdach steht in der kleinen Grünanlage an der Mauerstraße.'],
  brauereiturm: ['Brauereiturm', 'Der Klinkerturm mit dem Zinnenkranz an der Dieburger Straße gehörte zu einer Brauerei.'],
  kavaliershaus_jagdhof: ['Kavaliershaus im Jagdhof', 'Das weiße Haus mit dem roten Mansarddach und der doppelten Freitreppe gehört zum Bessunger Jagdhof.'],
  villa_elisabeth_turm: ['Villa Elisabeth', 'Die Villa an der Moosbergstraße fällt durch ihr Ecktürmchen auf.'],
  pretlacksches_gartenhaus: ['Pretlacksches Gartenhaus', 'Das niedrige Gartenhaus mit den bemalten Wänden schließt den Prinz Georgs Garten nach Osten ab.'],
  prinz_georg_palais: ['Prinz Georg Palais', 'Das rosa Barockschlösschen von etwa 1710 mit Mansarddach steht am Prinz Georgs Garten und heißt auch Porzellanschlösschen.'],
  bessunger_kirche: ['Bessunger Kirche', 'Die weiß verputzte Kirche mit dem spitzen Schieferturm steht erhöht im ummauerten Kirchgarten an der Bessunger Straße.'],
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

/* ---------- Paulusplatz 1: Terrasse mit Balustrade, Freitreppe, Löwen und Brunnenschale ---------- */
// Lage und Höhen aus OSM, Luftbild DOP20 und DGM1, Balustrade und Figuren nach Commons Foto vereinfacht
const baluster = (k, w, y0, dy, st) => { // Balustrade entlang einer Wand, dy: Höhenunterschied bis zum Ende
  const h = u => y0 + dy * u / w, sch = (a, b, z0, z1) => k.shape([[0, y0 + a], [w, y0 + dy + a], [w, y0 + dy + b], [0, y0 + b]], z0, z1), n = Math.max(1, Math.round(w / 3.6)), t = k.hi ? .27 : .9;
  k.set(st, T.ASHLAR); sch(0, .16, -.34, .02); sch(.82, .98, -.38, .06);
  for (let i = 0; i <= n; i++) { const u = Math.min(w - .22, Math.max(.22, w * i / n)); k.box(u - .22, h(u), -.4, u + .22, h(u) + 1.04, .08); }
  k.set(st); for (let i = 0; i < n; i++) { const a = w * i / n + .3, m = Math.max(1, Math.round((w / n - .6) / t)); for (let j = 0; j <= m; j++) { const u = a + (w / n - .6) * j / m, y = h(u); if (k.hi) { k.box(u - .045, y + .14, -.21, u + .045, y + .84, -.11, 'yY'); k.box(u - .085, y + .26, -.25, u + .085, y + .52, -.07); } else k.box(u - .1, y + .14, -.2, u + .1, y + .84, -.12, 'yYxX'); } } };
const loewe = (k, x, y, z) => { k.push().move(x, y, z); k.set(0x8d8577); const n = k.hi ? 10 : 6, b = (a, c, d, r, s, t) => { k.push().move(a, c, d).scale(r, s, t); k.ball(0, 0, 0, 1, n); k.pop(); }; // sitzender Wappenlöwe, stark vereinfacht
  k.box(-.36, 0, -.5, .36, .14, .5); b(0, .4, -.22, .33, .33, .34); b(0, .72, -.02, .25, .48, .25); b(0, .95, .12, .24, .34, .22); b(0, 1.3, .08, .27, .33, .25); b(0, 1.36, .24, .17, .19, .17); b(0, 1.29, .4, .1, .09, .11); if (k.hi) for (const s of [-1, 1]) { k.rod([s * .17, .14, .32], [s * .15, .95, .16], .075, 6); b(s * .17, .2, .38, .09, .07, .13); b(s * .3, .32, .02, .12, .2, .26); b(s * .16, 1.57, .12, .05, .07, .04); } k.pop(); };
V.paulusplatz = { ids: [], c: [621.34, 1121.31], ang: 1.828, door: [0, 9.5], foot: rect(-4.7, -.4, 4.7, 3.2), build(k) {
  const H = 2.3, ST = 0x9d9586, PU = 0xb3ada0, W = (a, b, bal = 1) => k.wall(a, b, w => { k.set(PU); k.box(0, -.6, -.5, w, H - .16, 0); k.set(0x8a8375, T.ASHLAR); k.box(0, -.6, 0, w, .28, .07); k.set(ST, T.ASHLAR); k.box(0, H - .16, -.55, w, H + .04, .08); if (bal) baluster(k, w, H + .04, 0, ST); });
  W([4.7, 0], [21, 0]); W([-22.6, 0], [-4.7, 0]); W([-22.6, 3.9], [-22.6, 0]); W([-32.1, 3.8], [-22.6, 3.9]); W([-32.1, -6.5], [-32.1, 3.8]);
  // Podest und Stufen, unten breiter als oben
  const n = 14, z0 = 3.3, z1 = 8; k.set(0xa19a8c, T.PAVE); k.box(-4.7, -.6, -.6, 4.7, H + .03, z0, 'y');
  k.set(0x8f897c, T.ASHLAR); for (let i = 1; i < n; i++) { const t = i / n, x = 3.7 + 4.6 * t, a = z0 + (z1 - z0) * (i - 1) / (n - 1), y = H * (1 - t); k.box(-x, i > 9 ? -.6 : y - .5, a - .2, x, y, z0 + (z1 - z0) * i / (n - 1), 'yz'); }
  for (const s of [-1, 1]) { const p = s * 3.95, q = s * 11.1, f = s > 0 ? [[p, 3.55], [q, 3.55]] : [[q, 3.55], [p, 3.55]], hoch = s > 0; // Wangen laufen parallel zur Mauer nach außen hinab
    for (const [a, b, v] of [[f[0], f[1], hoch], [f[1], f[0], !hoch]]) k.wall(a, b, w => { k.set(PU, T.ASHLAR); k.shape(v ? [[0, -.6], [w, -.6], [w, .55], [0, H]] : [[0, -.6], [w, -.6], [w, H], [0, .55]], -.42, 0); });
    k.wall(f[0], f[1], w => baluster(k, w, hoch ? H : .55, hoch ? .55 - H : H - .55, ST));
    k.set(ST, T.ASHLAR); k.box(p - .5, -.6, 2.95, p + .5, H + 1.25, 3.95); k.box(p - .6, H + 1.25, 2.85, p + .6, H + 1.42, 4.05); loewe(k, p, H + 1.42, 3.45); k.box(q - .45, -.6, 2.95, q + .45, 1.75, 3.85); k.box(q - .55, 1.75, 2.85, q + .55, 1.92, 3.95);
    k.set(PU, T.ASHLAR); k.box(Math.min(p, s * 4.7), -.6, 0, Math.max(p, s * 4.7), H + .1, 3.4); }
  // Brunnenschale mit Bronzesäule auf dem Podest
  const c = r => circle(0, 2.35, r, k.hi ? 20 : 10); k.set(ST, T.ASHLAR); k.loft(c(1.42), H, c(1.42), H + .16); k.loft(c(1.25), H + .16, c(1.32), H + .62); k.loft(c(1.42), H + .62, c(1.42), H + .76); k.set(0x3f5a57); k.flat(c(1.2), H + .77);
  k.set(0x3d5f55, T.GREEN); { const r = (a, y0, b, y1) => k.loft(circle(0, 2.35, a, k.hi ? 10 : 6), y0, circle(0, 2.35, b, k.hi ? 10 : 6), y1); r(.3, H + .7, .26, H + 1.1); r(.13, H + 1.1, .1, H + 2.6); r(.24, H + 2.6, .3, H + 2.75); r(.2, H + 2.75, .06, H + 3.3); k.ball(0, H + 3.5, 2.35, .22, k.hi ? 10 : 6); if (k.hi) for (let i = 0; i < 4; i++) { const a = i * PI / 2; k.ball(cos(a) * .26, H + 1.35, 2.35 + sin(a) * .26, .14, 8); } }
  // Säule mit Figur am Vorsprung
  k.set(ST, T.ASHLAR); k.box(-31.7, H, -1.6, -30.5, H + 1.5, -.4); k.box(-31.8, H + 1.5, -1.7, -30.4, H + 1.68, -.3); k.loft(circle(-31.1, -1, .34, k.hi ? 12 : 7), H + 1.68, circle(-31.1, -1, .29, k.hi ? 12 : 7), H + 4.2); k.box(-31.55, H + 4.2, -1.45, -30.65, H + 4.5, -.55); loewe(k, -31.1, H + 4.5, -1);
  // drei violette Fahnen vor dem Haus
  for (const x of [-7.6, -5.4, -3.2]) { k.set(0xd8dadb); k.rod([x, H - .4, -14], [x, H + 7.4, -14], .05, k.hi ? 8 : 5); k.set(0x5b3a94); k.box(x + .08, H + 2.9, -14.02, x + 1.3, H + 7.1, -13.98); if (k.hi) { k.set(0xe9e6f0); k.box(x + .64, H + 4.6, -14.03, x + .74, H + 5.5, -13.97); k.box(x + .34, H + 5, -14.03, x + 1.04, H + 5.1, -13.97); } }
} };

/* ---------- Teehaus Herdweg 48 ---------- */
V.teehaus_herdweg = { ids: [], c: [380.1, 1027.2], ang: .955, door: [0, 4], foot: rect(-2.95, -2.95, 2.95, 2.95), build(k) {
  const W = 0xe3d3cd, R = 0x74483d, B = 0x9fd0d2, GL = 0x2b3338, S = 2.95, E = 6.5, s = x => rect(-x, -x, x, x), g = k.hi ? 16 : 8;
  k.set(W); k.box(-S, -1, -S, S, E, S, 'yY'); k.set(R); k.box(-S - .05, -1, -S - .05, S + .05, .3, S + .05, 'y'); k.box(-S - .07, 3.55, -S - .07, S + .07, 3.78, S + .07, 'yY');
  k.set(0x6b3b32); k.loft(s(S + .05), E - .4, s(S + .5), E); k.set(0x3b4246); k.loft(s(S + .58), E, s(S + .58), E + .1); k.set(0x4a5054, T.SEAM ?? 0); k.loft(s(S + .58), E + .1, s(1.2), E + 1.05); k.set(0x8fa3ab); k.loft(s(1.1), E + 1, s(1.1), E + 1.6); k.set(0x4a5054); k.loft(s(1.2), E + 1.6, s(1.2), E + 1.68); k.pyramid(s(1.2), E + 1.68, 0, 0, .3); k.rod([0, E + 1.9, 0], [0, E + 3, 0], .02, 4);
  const fen = (u, y, w, h) => { k.set(R); k.box(u - w / 2 - .12, y - .14, 0, u + w / 2 + .12, y + h + .1, .06, 'z'); k.box(u - w / 2 - .18, y - .2, 0, u + w / 2 + .18, y - .06, .14); k.set(GL); k.box(u - w / 2, y, .03, u + w / 2, y + h, .08, 'z'); k.set(0xf0efe9); k.box(u - .035, y, .08, u + .035, y + h, .1, 'z'); if (k.hi) for (const t of [.33, .66]) k.box(u - w / 2, y + h * t - .02, .08, u + w / 2, y + h * t + .02, .1, 'z'); };
  const laden = (a, b, y, h) => { k.set(B); k.box(a, y - .04, .04, b, y + h + .04, .1, 'z'); if (k.hi) { k.set(0x7fb0b3); for (let i = 1; i < 12; i++) k.box(a + .07, y + h * i / 12 - .02, .1, b - .07, y + h * i / 12 + .02, .115, 'z'); } };
  const rund = u => { k.set(R); k.shape(bogen(k, u, 2.75, .42, g, 0, 2 * PI).slice(0, -1), 0, .06); k.set(GL); k.shape(bogen(k, u, 2.75, .29, g, 0, 2 * PI).slice(0, -1), .05, .08); if (k.hi) { k.set(0xe8e6df); k.box(u - .02, 2.46, .08, u + .02, 3.04, .095, 'z'); k.box(u - .29, 2.73, .08, u + .29, 2.77, .095, 'z'); } };
  const seite = (a, b, tuer) => k.wall(a, b, () => { if (tuer) { fen(S, 4.15, 1.15, 1.75); laden(S - 1.32, S - .7, 4.15, 1.75); laden(S + .7, S + 1.32, 4.15, 1.75); rund(1.35); rund(4.55); k.set(R); k.box(S - .62, 0, 0, S + .62, 3.05, .06, 'z'); k.set(B); k.box(S - .52, .05, .04, S + .52, 2.95, .1, 'z'); k.set(0x74a6aa); k.box(S - .015, .05, .1, S + .015, 2.95, .12, 'z'); if (k.hi) for (let i = 0; i < 13; i++) for (const q of [-1, 1]) { const y = .2 + i * .2; k.shape(q > 0 ? [[S + .06, y], [S + .48, y + .25], [S + .48, y + .275], [S + .06, y + .025]] : [[S - .48, y + .25], [S - .06, y], [S - .06, y + .025], [S - .48, y + .275]], .1, .112); } }
    else for (const u of [1.75, 4.15]) { fen(u, 4.15, .95, 1.75); laden(u - 1.06, u - .58, 4.15, 1.75); laden(u + .58, u + 1.06, 4.15, 1.75); } });
  seite([-S, S], [S, S], 1); seite([S, S], [S, -S]); seite([S, -S], [-S, -S]); seite([-S, -S], [-S, S]);
} };

/* ---------- Bessunger Straße 66: verschieferter Laternenturm über dem Eckerker ---------- */
V.laternenturm_bessungen = { ids: [], c: [-35.7, 1652.4], ang: PI / 8, door: [2.2, -5.5], foot: circle(0, 0, 1.2, 8), build(k) {
  const o = r => oct(r), SF = 0x5d6066, HO = 0xc9c3bb, FE = 0xeeeeea, GL = 0x46525b, wand = (r, f) => { const P = oct(r); for (let i = 0; i < 8; i++) k.wall(P[(i + 1) % 8], P[i], f); };
  k.set(0x3a3533); k.loft(o(2.3), 13.35, o(2.5), 13.75); k.set(SF, T.SLATE); k.loft(o(2.4), 13.6, o(2.36), 16.7); k.set(0x4b423d); k.band ? k.band(o(2.36), 14.45, 14.55, .06) : 0;
  wand(2.37, w => { for (const d of k.hi ? [-1, 1] : [0]) { const u = w / 2 + d * w * .21, b = k.hi ? w * .17 : w * .36, y = 14.6; k.set(FE); k.shape([[u - b, y], [u + b, y], ...bogen(k, u, 15.75, b, k.hi ? 8 : 4)], 0, .05); k.set(GL); const c = b - .06; k.shape([[u - c, y + .07], [u + c, y + .07], ...bogen(k, u, 15.75, c, k.hi ? 8 : 4)], .04, .08); } });
  k.set(0x3a3533); k.loft(o(2.36), 16.6, o(2.55), 16.85); k.set(HO); k.loft(o(2.55), 16.85, o(2.62), 17.55); k.set(0x4d7a6d, T.GREEN); k.loft(o(2.68), 17.55, o(2.68), 17.62); k.loft(o(2.68), 17.62, o(2.1), 17.7);
  k.set(SF, T.SLATE); k.loft(o(2.12), 17.65, o(2.12), 18.95); wand(2.13, w => { k.set(FE); k.box(.14, 17.85, 0, w - .14, 18.85, .05, 'z'); k.set(GL); for (const d of [0, 1]) k.box(.22 + d * (w / 2 - .18), 17.93, .05, w / 2 - .04 + d * (w / 2 - .18), 18.77, .07, 'z'); });
  k.set(0x3a3533); k.loft(o(2.4), 18.95, o(2.42), 19.1); k.set(0x4d7a6d, T.GREEN); k.pyramid(o(2.42), 19.1, 0, 0, .5);
} };

/* ---------- Michaelskirche Liebfrauenstraße 14: Bruchstein, Betonwabe, Glockenturm mit Gitterfeldern ---------- */
// Grundriss, Trauf und Turmhöhe aus LoD2 und DOM1, Aufriss nach Foto. Vom Foto nicht gezeigte Seiten frei ergänzt
V.michaelskirche = { ids: [], c: [254.6, -1058.7], ang: .1993, door: [-2, 13], foot: rect(-14.95, -7.85, 14.95, 7.85), build(k) {
  const X = 14.95, Z = 7.85, E = 11.1, F = 14.1, ST = 0x877662, BE = 0xd6d3cb, DU = 0x23282c;
  k.set(ST, T.FELD, 4); k.box(-X, -1, -Z, X, E, Z, 'yY');
  for (const s of [-1, 1]) k.wall([s * X, s * Z], [s * X, -s * Z], w => k.shape([[0, -1], [w, -1], [w, E], [w / 2, F], [0, E]], -.3, .02));
  k.set(0x5d5148); for (const s of [-1, 1]) { const q = [[-X - .15, E - .06, s * (Z + .3)], [X + .15, E - .06, s * (Z + .3)], [X + .15, F + .1, 0], [-X - .15, F + .1, 0]]; k.face(s > 0 ? q : q.reverse()); }
  k.set(0xb9b2a4); for (const s of [-1, 1]) for (const e of [-1, 1]) k.rod([e * (X + .1), E, s * (Z + .2)], [e * (X + .1), F + .08, 0], .1, 4);
  // Betonwabe mit Glas am östlichen Ende der Südwand, unregelmäßiges Raster
  k.wall([-X, Z], [X, Z], w => { const a = w - 5.6, b = w - .9, y0 = .5, y1 = 10.7; k.set(BE); k.box(a, y0, 0, b, y1, .1, 'z'); const N = 8, M = 15, dx = (b - a) / N, dy = (y1 - y0) / M; let r = 5; const z = () => (r = r * 73 % 101) / 101;
    for (let j = 0; j < M; j++) for (let i = 0; i < N;) { const n = z() < .4 && i < N - 1 ? 2 : 1, h = k.hi ? .5 + z() * .42 : .72; k.set(z() < .25 ? 0x5b6a72 : DU); if (k.hi || (i + j) % 2 === 0) k.box(a + i * dx + .09, y0 + j * dy + (1 - h) * dy * .5, .1, a + (i + n) * dx - .09, y0 + j * dy + (1 + h) * dy * .5, .12, 'z'); i += n; }
    k.set(DU); for (const u of [4, 7.2, 10.4, 13.6, 16.8]) k.box(u, 5.2, 0, u + .45, 7.6, .04, 'z'); });
  k.wall([X, -Z], [-X, -Z], w => { k.set(DU); for (let i = 0; i < 8; i++) k.box(3 + i * 3.2, 5.2, 0, 3.45 + i * 3.2, 9, .04, 'z'); });
  // Flachbau zwischen Turm und Kirche
  k.set(BE); k.box(-14.6, 3, Z, -9.9, 3.45, 13.8, ''); k.set(0x4b4038); k.box(-14.2, 0, Z, -10.3, 3, 11.5, 'yY');
  // Turm: geschlossene Betonscheiben im Süden und Norden, Gitterfelder im Osten und Westen
  k.push().move(-12.1, 0, 16); const B = 2.2, H = 35.3; k.set(0xd2c7b0); for (const s of [-1, 1]) k.box(-B, 0, s * B - (s > 0 ? .3 : 0), B, H, s * B + (s > 0 ? 0 : .3), 'y');
  k.set(BE); for (const s of [-1, 1]) for (const e of [-1, 1]) k.box(s * B - (s > 0 ? .28 : 0), 0, e * (B - .3) - (e > 0 ? .35 : 0), s * B + (s > 0 ? 0 : .28), H, e * (B - .3) + (e > 0 ? 0 : .35), 'yY'); k.box(-B, H - .3, -B, B, H, B, ''); k.box(-B + .3, 3.4, -B + .3, B - .3, 3.7, B - .3, '');
  k.set(0x4a4540); k.box(-B + .7, 28.4, -B + .4, B - .7, H - .4, B - .4, 'yY');
  for (const s of [-1, 1]) k.wall([s * B, s * (B - .3)], [s * B, -s * (B - .3)], w => { const m = w / 2; k.set(BE); for (let i = 0; i <= 6; i++) k.box(.3, 3.6 + i * 4, -.28, w - .3, 4.3 + i * 4, 0);
    for (let i = 0; i < 6; i++) { const y = 4.3 + i * 4, h = 3.3; k.set(0xb7b4ac); for (const [p, q] of [[y, y + h], [y + h, y]]) k.shape([[.35, p - .1], [.35, p + .1], [w - .35, q + .1], [w - .35, q - .1]], -.2, -.1); const n = k.hi ? 7 : 3; for (let j = 1; j < n; j++) { const u = .35 + (w - .7) * j / n; k.box(u - .05, y, -.22, u + .05, y + h, -.12, 'yY'); } if (k.hi) for (let j = 1; j < 4; j++) k.box(.35, y + h * j / 4 - .04, -.2, w - .35, y + h * j / 4 + .04, -.14, 'xX'); }
    k.set(0x7b5e40); for (const [a, b] of [[.35, m - .12], [m + .12, w - .35]]) for (let i = 0, n = k.hi ? 16 : 5; i < n; i++) k.box(a, 28.4 + i * 6.3 / n, -.2, b, 28.4 + (i + .62) * 6.3 / n, -.08); k.set(BE); k.box(m - .12, 28.3, -.2, m + .12, H - .3, 0, 'yY'); k.box(.3, 32.6, -.2, w - .3, 32.85, 0); });
  if (k.hi) k.wall([-B, B], [B, B], () => { k.set(0x5b554b); for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) k.box(1.2 + i * .55 + (j % 2) * .2, 29.4 + j * .5, 0, 1.42 + i * .55 + (j % 2) * .2, 29.62 + j * .5, .02, 'z'); }); k.pop();
} };

/* ---------- Schlösschen Emilstraße 1 ---------- */
V.schloesschen_emilstrasse = { ids: [], c: [103.1, -1063.15], ang: -1.4126, door: [0, 5], foot: rect(-8.25, -7.7, 8.25, 0), build(k) {
  const W = 0xefdfa9, G = 0xc3c8cb, SW = 0xefe8d2, GL = 0x2d353a, X = 8.25, D = 7.7, E = 8.5;
  k.set(W); k.box(-X, -1, -D, X, E, 0, 'yY'); k.box(-8.2, -1, -15.1, -1.6, E - .1, -D, 'yYZ'); k.box(1.4, -1, -13.1, 7.8, E - .1, -D, 'yYZ');
  k.set(0xd9cfb2); k.box(-X - .06, -1, -D - .06, X + .06, .45, .06, 'y'); k.set(SW); k.box(-X - .07, 4.15, -D - .07, X + .07, 4.4, .07, 'yY'); k.loft(rect(-X, -D, X, 0), E - .35, rect(-X - .35, -D - .35, X + .35, .35), E);
  k.set(0x6a7078, T.SLATE); k.roof(-X - .45, -D - .45, X + .45, .45, E, 2.9, { ax: 'x', hip: 1, ov: 0 }); k.roof(-8.4, -15.3, -1.4, -D + 2.5, E - .1, 1.6, { ax: 'z', hip: 0, ov: 0 }); k.roof(1.2, -13.3, 8, -D + 2.5, E - .1, 1.5, { ax: 'z', hip: 0, ov: 0 });
  const fen = (u, y, w, h, hut) => { k.set(SW); k.box(u - w / 2 - .1, y - .14, 0, u + w / 2 + .1, y + h + .08, .05, 'z'); if (hut) k.box(u - w / 2 - .2, y + h + .28, 0, u + w / 2 + .2, y + h + .46, .16); k.set(GL); k.box(u - w / 2, y, .02, u + w / 2, y + h, .07, 'z'); k.set(0xf3f1ea); k.box(u - .03, y, .07, u + .03, y + h, .09, 'z'); if (k.hi) for (const t of [.36, .7]) k.box(u - w / 2, y + h * t - .02, .07, u + w / 2, y + h * t + .02, .09, 'z');
    for (const s of [-1, 1]) { const a = u + s * (w / 2 + .32); k.set(G); k.box(a - .25, y - .05, .04, a + .25, y + h + .05, .1, 'z'); if (k.hi) { k.set(0x99a0a4); for (let i = 1; i < 13; i++) k.box(a - .2, y + h * i / 13 - .015, .1, a + .2, y + h * i / 13 + .02, .11, 'z'); } } };
  k.wall([-X, 0], [X, 0], () => { for (const u of [1.9, 5.05, 11.45, 14.6]) { fen(u, 1.1, 1.05, 1.65); fen(u, 5, 1.05, 2.05, 1); } fen(X, 4.45, 1.05, 2.5, 1);
    k.set(0xe6d49a); k.shape([[X - 1, 0], [X + 1, 0], ...bogen(k, X, 2.35, 1, k.hi ? 10 : 5)], 0, .05); k.set(0xf3f1ea); k.shape([[X - .82, .05], [X + .82, .05], ...bogen(k, X, 2.3, .82, k.hi ? 10 : 5)], .04, .08); k.set(GL); for (const s of [-1, 1]) k.box(X + s * .4 - .28, 1.2, .08, X + s * .4 + .28, 2.7, .1, 'z');
    k.set(SW); k.box(X - 1.5, 4.15, 0, X + 1.5, 4.38, 1); for (const s of [-1, 1]) k.box(X + s * 1.25 - .08, 3.55, 0, X + s * 1.25 + .08, 4.15, .6); k.set(0xe9e9e6); for (const y of [4.6, 5.3]) { k.box(X - 1.46, y, .92, X + 1.46, y + .05, .97); for (const s of [-1, 1]) k.box(X + s * 1.44 - .025, y, 0, X + s * 1.44 + .025, y + .05, .95); } for (let i = 0, n = k.hi ? 24 : 7; i <= n; i++) k.box(X - 1.44 + 2.88 * i / n - .012, 4.38, .93, X - 1.44 + 2.88 * i / n + .012, 5.3, .96, 'yY');
    k.set(0xb8352c); k.box(X - 1.4, 5.32, .85, X + 1.4, 5.5, 1.05); k.set(0x5f8a45); k.box(X - 1.42, 5.22, .84, X + 1.42, 5.34, 1.07); });
  for (const s of [-1, 1]) k.wall(s < 0 ? [-X, -D] : [X, 0], s < 0 ? [-X, 0] : [X, -D], () => { for (const u of [2.3, 5.3]) { fen(u, 1.1, .95, 1.65); fen(u, 5, .95, 2.05, 1); } });
  // Schleppgaube
  k.set(0x565c64, T.SLATE); k.box(-1.35, 9.2, -2.9, 1.35, 10.35, -.75, 'z'); k.roof(-1.6, -3.3, 1.6, -.5, 10.35, .45, { ax: 'x', hip: 1, ov: 0 }); k.set(0xf3f1ea); for (const s of [-1, 1]) k.box(s * .5 - .42, 9.45, -.75, s * .5 + .42, 10.2, -.7, 'z'); k.set(GL); for (const s of [-1, 1]) for (const t of [-1, 1]) k.box(s * .5 + t * .19 - .15, 9.52, -.7, s * .5 + t * .19 + .15, 10.13, -.68, 'z');
} };

/* ---------- Martinsstift Heinheimer Straße 41a ---------- */
V.martinsstift = { ids: [], c: [755.1, -766.7], ang: .2009, door: [0, 5], foot: rect(-4.2, -17.8, 4.2, 0), build(k) {
  const W = 0xeeeae0, RO = 0x96685b, SC = 0x4d5258, GL = 0x2b3136, D = 17.8, R = 13.6;
  k.set(W); k.box(-4.2, -1, -D, 4.2, 6.6, 0, 'yY'); k.box(-4.2, -1, -5.2, .2, 9.3, .5, 'yY');
  k.shape([[-4.2, 6.6], [4.2, 6.6], [.4, R - .4]], -D, -D + .3); k.set(0x6f5a50, T.RUBBLE); k.box(-4.28, -1, -D - .08, 4.28, .5, .08, 'y'); k.box(-4.28, -1, 0, .28, .5, .58, 'y');
  // Hauptdach, vorn abgewalmt und weit herabgezogen, dazu das höhere Walmdach über dem linken Teil
  k.set(SC, T.SLATE); { const y = 6.5, a = -4.65, b = 4.7, v = .45, h = -D - .1, m = .4, t = -3.6; k.face([[b, y, v], [b, y, h], [m, R, h], [m, R, t]]); k.face([[a, y, h], [a, y, v], [m, R, t], [m, R, h]]); k.face([[a, y, v], [b, y, v], [m, R, t]]); k.box(a, y - .12, h, b, y, v, 'Y'); }
  k.loft(rect(-4.75, -5.7, .7, 1), 9.2, rect(-2.6, -4.6, -.6, -1.8), 12.4); k.roof(-2.6, -4.6, -.6, -1.8, 12.4, 1, { ax: 'z', hip: .5, ov: 0 }); k.set(0x3a3330); k.box(-4.7, 9.08, -5.6, .65, 9.2, .95, 'Y');
  k.wall([-4.2, .5], [.2, .5], () => { k.set(RO); k.box(1.2, 5.75, 0, 3.7, 8.1, .06, 'z'); k.set(GL); for (let i = 0; i < 3; i++) k.box(1.38 + i * .76, 5.98, .05, 1.98 + i * .76, 7.85, .08, 'z'); k.set(0xeeeae0); if (k.hi) for (let i = 0; i < 3; i++) k.box(1.38 + i * .76, 7.15, .08, 1.98 + i * .76, 7.2, .1, 'z');
    k.set(0x8b4c40); k.box(1.1, 4.35, 0, 3.6, 4.75, .07, 'z'); for (const u of [.75, 3]) { k.set(RO); k.box(u - .1, 1.1, 0, u + .85, 2.75, .05, 'z'); k.set(GL); k.box(u + .08, 1.3, .04, u + .67, 2.55, .07, 'z'); }
  }); k.wall([-4.2, 0], [4.2, 0], () => {
    k.set(RO); k.shape([[4.75, 0], [7.95, 0], [7.95, 3.7], [7.6, 4.3], [6.95, 4.62], [6.35, 4.72], [5.75, 4.62], [5.1, 4.3], [4.75, 3.7]], 0, .09); k.set(0x5c3429); k.shape([[5.1, 0], [7.6, 0], [7.6, 2.3], [7.2, 2.6], [6.35, 2.75], [5.5, 2.6], [5.1, 2.3]], .08, .13); k.set(0x54231a); k.box(6.33, .05, .13, 6.37, 2.7, .14, 'z'); if (k.hi) { k.set(0x26201e); for (const s of [-1, 1]) for (const y of [.8, 1.9]) k.box(6.35 + s * .65 - .5, y, .13, 6.35 + s * .65 + .5, y + .07, .15, 'z'); }
    k.set(GL); for (const [a, b, h] of [[5.15, 5.8, 3.95], [5.95, 6.75, 4.25], [6.9, 7.55, 3.95]]) k.box(a, 3.1, .08, b, h, .11, 'z'); });
  for (const s of [-1, 1]) k.wall(s > 0 ? [4.2, 0] : [-4.2, -D], s > 0 ? [4.2, -D] : [-4.2, 0], w => { for (let u = 7; u < w - 1; u += 3) { k.set(RO); k.box(u - .55, 1.5, 0, u + .55, 3.6, .05, 'z'); k.set(GL); k.box(u - .4, 1.65, .04, u + .4, 3.45, .07, 'z'); } });
  // Schornstein und Dachreiter
  k.set(0x8d5a48, T.BRICK); k.box(2.9, 7, -6.6, 3.7, 13.6, -5.8, 'y'); k.box(2.82, 13.2, -6.68, 3.78, 13.45, -5.72);
  { const o = (r, z = -9.5) => Array.from({ length: 8 }, (_, i) => { const a = PI / 8 + i * PI / 4; return [.4 + cos(a) * r, z + sin(a) * r]; }); k.set(SC, T.SLATE); k.loft(o(.72), 12.6, o(.6), 14); k.set(0x5a4435); for (const p of o(.5)) k.rod([p[0], 14, p[1]], [p[0], 15, p[1]], .06, 4); k.loft(o(.6), 13.95, o(.6), 14.1); k.set(SC, T.SLATE); k.loft(o(.95), 14.95, o(.5), 15.6); k.pyramid(o(.5), 15.6, .4, -9.5, 2.6); k.set(0x2c2e30); k.rod([.4, 18.1, -9.5], [.4, 19.3, -9.5], .03, 4); k.box(.15, 18.85, -9.52, .65, 18.9, -9.48); }
} };

/* ---------- Schmuckgiebel an Mietshäusern: weiße Schweifgiebel über den Erkern ---------- */
// P: vordere Kante je Giebel [x0, z0, x1, z1] von links nach rechts gesehen von der Straße, Y Unterkante über Gelände am Bezugspunkt
const giebelreihe = (P, Y, { h = 4.4, wand = 0xebe6da, dach = 0xb4573c, art = 0, tief = 5, rand = .3 }) => { const n = P.length, f = P[0], l = P[n - 1], D = Math.hypot(l[2] - f[0], l[3] - f[1]), ex = (l[2] - f[0]) / D, ez = (l[3] - f[1]) / D, c = [(f[0] + l[2]) / 2, (f[1] + l[3]) / 2], ang = Math.atan2(-ez, ex);
  return { ids: [], c, ang, door: [0, 5], foot: rect(-.3, -.6, .3, -.3), build(k) { for (const [x0, z0, x1, z1] of P) { const a = (x0 - c[0]) * ex + (z0 - c[1]) * ez, b = (x1 - c[0]) * ex + (z1 - c[1]) * ez, m = (a + b) / 2, w = (b - a) / 2 + rand, zz = -(x0 - c[0]) * ez + (z0 - c[1]) * ex, g = k.hi ? 8 : 3, L = [];
    if (art === 1) { L.push([w, 0], [w, h * .3], [w * .86, h * .3]); for (let i = 1; i <= g; i++) { const t = i / g * PI / 2; L.push([w * .86 * cos(t), h * .3 + h * .7 * sin(t)]); } }
    else { L.push([w, 0], [w, h * .2], [w * .9, h * .24], [w * .9, h * .32]); for (let i = 1; i <= g; i++) { const t = i / g * PI / 2; L.push([w * (.38 + .52 * (1 - sin(t))), h * (.32 + .42 * (1 - cos(t)))]); } L.push([w * .44, h * .78]); for (let i = 1; i <= g; i++) { const t = i / g * PI / 2; L.push([w * .4 * cos(t), h * (.78 + .22 * sin(t))]); } }
    const R = L.map(q => [m + q[0], Y + q[1]]), Q = [...R, ...L.slice(0, -1).reverse().map(q => [m - q[0], Y + q[1]])]; k.push().move(0, 0, zz); k.set(wand); k.shape(Q, -.35, .02);
    if (k.hi) { k.set(0xc9c0b0); for (let i = 1; i < Q.length - 2; i++) k.rod([Q[i][0], Q[i][1], -.1], [Q[i + 1][0], Q[i + 1][1], -.1], .09, 5); k.ball(m, Y + h + .2, -.15, .2, 8); }
    k.set(dach, dach === 0xb4573c ? T.TILE : T.SLATE); const o = h * (art ? .72 : .68); for (const s of [-1, 1]) { const q = [[m + s * w * .88, Y + h * .1, -.3], [m, Y + o, -.3], [m, Y + o, -tief], [m + s * w * .88, Y + h * .1, -tief]]; k.face(s > 0 ? q.reverse() : q); }
    k.set(wand); for (const s of [-1, 1]) k.box(m + s * w * .86 - .04, Y - .2, -tief * .6, m + s * w * .86 + .04, Y + h * .1, -.3, 'yY');
    const fe = (u, y, b, H) => { k.set(0xc9bfae); k.box(u - b / 2 - .1, y - .1, 0, u + b / 2 + .1, y + H + .1, .06, 'z'); k.set(0x2b3338); k.box(u - b / 2, y, .03, u + b / 2, y + H, .08, 'z'); k.set(0xf0eee8); k.box(u - .03, y, .08, u + .03, y + H, .1, 'z'); }; const s = Math.min(.5, w * .27); for (const u of [-s, s]) fe(m + u, Y + .55, Math.min(.75, w * .38), Math.min(1.5, h * .33)); if (k.hi && !art) fe(m, Y + h * .62, .4, .5); k.pop(); } } }; };
V.giebel_kittler = giebelreihe([[1069.8, -852.6, 1066, -854.9], [1060.8, -858.1, 1057, -860.4], [1051.3, -863.7, 1047.5, -866], [1042.2, -869.1, 1038.4, -871.5], [1032.8, -874.6, 1029, -877], [1023.8, -880, 1020.2, -882.2]], 14.80, { h: 4.7 });
V.giebel_landwehr = giebelreihe([[-129.6, -484.2, -124.8, -482.7]], 19.19, { h: 3.4, wand: 0xe9e1e4, dach: 0x5d636b });
V.giebel_dieburger = giebelreihe([[1130.48, -658.02, 1134.44, -658.57], [1141.37, -659.54, 1145.33, -660.09]], 14.63, { h: 4.8, wand: 0xc3ae86, dach: 0x5d5a5c });
V.giebel_moller = giebelreihe([[161.08, -1067.74, 160.57, -1064.17], [159.64, -1057.74, 159.12, -1054.18], [157.91, -1045.87, 157.4, -1042.3]], 14.73, { h: 3.3, wand: 0xe9e4d2, dach: 0x5d636b, art: 1 });

// Fernfassung und iPhone: flache Zierteile nur mit Vorderseite, dünne Stäbe mit zwei Seiten, winzige Teile gar nicht. Spart Speicher ohne sichtbaren Unterschied
const sparen = f => function (k) { if (k.hi && !k.lite) return f.call(this, k); const fern = !k.hi, G = fern ? .16 : .1, box = k.box, rod = k.rod, shape = k.shape;
  // erhabene, konvexe Flächen vor der Wand brauchen in der Ferne keine Rückseite und keine Kanten
  k.shape = function (p, z0, z1, h = []) { let A = 0, gut = z0 >= -.05 && z1 - z0 < (fern ? .2 : .1) && !h.length; const n = p.length; for (let i = 0; i < n && gut; i++) { const a = p[i], b = p[(i + 1) % n], c = p[(i + 2) % n], w = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(w) < 1e-6) continue; if (A && w * A < 0) gut = false; A = w; } if (!gut || !A) return shape.call(this, p, z0, z1, h); const q = p.map(v => [v[0], v[1], z1]); this.face(A > 0 ? q : q.reverse()); };
  k.box = function (x0, y0, z0, x1, y1, z1, q = '') { const a = x1 - x0, b = y1 - y0, c = z1 - z0; if (fern && Math.max(a, b, c) < .3) return; if (c < G && q.includes('z') && a > c && b > c) q += 'xXyY'; else if (c < G * .8 && a > c && b > c) q += 'xXyY'; else if (a < G * .8 && b > a && c > a) q += 'zZyY'; else if (b < G * .8 && a > b && c > b) q += 'xXzZ'; else if (a < .1 && c < .1) q += 'xXyY'; else if (b < .1 && c < .1) q += 'xXyY'; else if (a < .1 && b < .1) q += 'yYzZ'; return box.call(this, x0, y0, z0, x1, y1, z1, q); };
  k.rod = function (a, b, r, seg = 6, r1 = r) { return rod.call(this, a, b, r, r < .08 ? 3 : fern ? Math.min(seg, 5) : seg, r1); };
  try { f.call(this, k); } finally { delete k.box; delete k.rod; delete k.shape; } };
for (const d of Object.values(V)) d.build = sparen(d.build);

/* >>> PLAETZE2: Denkmäler, Brunnen und Platzmöbel nach freien Fotos, OSM, Luftbild DOP20 und Laserscan (DOM1 minus DGM1) */
const WD = 0xd3d0c8, BRZ = 0x4a4a3e, WAS = 0x2e3a3c;
const nr = (n, r, x = 0, z = 0, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i * 2 * PI / n; return [x + cos(a) * r, z + sin(a) * r]; });
// flache Fläche oder Streifen, folgt dem Gelände
const auf = (k, P, dy) => k.face((P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0 ? P : P.slice().reverse()).map(([x, z]) => [x, k.H(x, z) + dy, z]));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const wasser = (k, x, z, r, y, n = 24) => { const s = k.state; k.set(WAS, T.CURTAIN, 255, 255); k.face(nr(k.hi ? n : 10, r, x, z).reverse().map(p => [p[0], y, p[1]])); k.restore(s); };
const strahl = (k, x, z, y, h, r = .05) => { if (!k.hi) return; const s = k.state; k.set(0xe3ebee); k.lathe(x, z, [[r * .5, y], [r * .8, y + h * .7], [r * 1.7, y + h * .93], [0, y + h]], 7); k.lathe(x, z, [[r * 4.5, y], [r * 3.4, y + h * .35], [r * 1.6, y + h * .85], [r * 1.2, y + h * .92]], 8); k.restore(s); };
// Linienzug glätten (Catmull Rom) und als Mauer mit Krone ziehen
const glatt = (P, m) => { const o = []; for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < m; j++) { const t = j / m, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); o.push([f(0), f(1)]); } } o.push(P[P.length - 1]); return o; };
const zug = (k, P, w, h, o = 0) => { const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), q = (i, s) => [P[i][0] + N[i][0] * (o + s * w / 2), P[i][1] + N[i][1] * (o + s * w / 2)], y = P.map(p => k.H(p[0], p[1]));
  const v = (p, yy) => [p[0], yy, p[1]]; for (let i = 0; i + 1 < P.length; i++) { const a = q(i, 1), b = q(i + 1, 1), c = q(i, -1), d = q(i + 1, -1), A = y[i], B = y[i + 1]; k.quad(v(a, A - .3), v(b, B - .3), v(b, B + h), v(a, A + h)); k.quad(v(d, B - .3), v(c, A - .3), v(c, A + h), v(d, B + h)); k.quad(v(a, A + h), v(b, B + h), v(d, B + h), v(c, A + h)); }
  for (const [i, s] of [[0, 1], [P.length - 1, -1]]) { const a = q(i, s), c = q(i, -s); k.quad(v(c, y[i] - .3), v(a, y[i] - .3), v(a, y[i] + h), v(c, y[i] + h)); } return N; };

/* ---------- Georg Büchner Platz: Betonschirme, Bandmauern, Rasenstreifen, Grande Disco ---------- */
const GB = [-17, 462], gl = ([x, z]) => [x - GB[0], z - GB[1]];
export const PILZE = [[-3.3, 436.1], [-20.2, 439.7], [-36.8, 443.2], [-53.5, 446.7], [22.9, 479.3], [6, 483], [-10.3, 486.6], [-27.2, 489.9], [-43.7, 493.5]];
const BAND = [[[-28.9,441.7],[-27.1,441.2],[-26.2,440.6],[-25.1,438.4],[-23.7,436.6],[-21.7,435.5],[-20.6,435.1],[-18.6,435.4],[-17.6,435.9],[-15.9,437.4],[-14.5,438.1]], [[-11.8,437.9],[-10.4,437.2],[-9.1,435.6],[-7.5,432.8],[-6.6,432.1],[-4.4,431.1],[-2.1,431.3],[-.1,432.1],[1.2,433.6],[2.4,434.5]], [[-59.6,443.4],[-53.8,441.9],[-52.6,442],[-50.9,442.6],[-49.1,444.1],[-47.7,444.9]], [[-45.4,444.9],[-43.6,444.4],[-42.8,443.9],[-41.6,441.6],[-40.1,439.8],[-38.1,438.8],[-37.1,438.4],[-35,438.6],[-31,441.4]], [[4.3,434.2],[6.1,433.7],[7,433.1],[8.9,429.7],[9.6,429.1],[11.6,428]],
  [[-19.1,488.2],[-17.2,487.9],[-16.1,488.1],[-14.2,489.8],[-12.1,490.9],[-8.8,490.9],[-7,489.8],[-4.4,485.8]], [[-45.8,498.8],[-42.1,497.9],[-40.9,497.4],[-39.6,496.1],[-38.6,494],[-37.6,492.9]], [[-35.8,491.7],[-33.9,491.4],[-32.9,491.6],[-30.9,493.2],[-28.9,494.4],[-25.4,494.4],[-23.7,493.3],[-23.1,492.6],[-22.1,490.4],[-21.1,489.2]], [[30.8,477.4],[32.5,477.1],[33.6,477.4],[36.8,479.7],[37.6,480.1],[39.9,480.2]], [[14.8,480.5],[16.3,480.6],[19.1,482.6],[21.2,483.7],[23.4,483.9],[24.6,483.7],[26.4,482.7],[27,481.9],[28.1,479.9],[29,478.6]], [[-2.6,484.6],[-.8,484.4],[.2,484.6],[2.1,486.1],[4.2,487.2],[6.5,487.4],[7.7,487.2],[9.4,486.2],[10.1,485.4],[11.1,483.4],[12.1,482.1]]];
const RASEN = [[[-51.9,454.4],[-37.2,451.4],[-30.9,481.7],[-45.3,485.2]], [[-35,450.9],[-20.4,447.8],[-14.2,478.3],[-28.9,481.4]], [[-18.6,447.3],[-3.7,444.2],[2.4,475],[-12.2,478]], [[-2,443.9],[12.4,440.8],[18.9,471.4],[4.7,474.4]]];
V.buechnerplatz = { ids: [], frei: 1, c: GB, ang: 0, door: [0, 0], foot: rect(-46, -36, 58, 38), build(k) {
  for (const p of PILZE) { const [x, z] = gl(p), y = k.H(x, z), n = k.hi ? 30 : 14; k.set(WD);
    k.lathe(x, z, [[2.75, y - .4], [2.75, y + .86], [2.72, y + .9], [2.4, y + .9], [2.4, y + .55], [.4, y + .55]], n);
    k.lathe(x, z, k.hi ? [[.5, y + .5], [.44, y + 1.3], [.44, y + 2.2], [.52, y + 3], [.72, y + 3.65], [1.05, y + 4.15], [1.5, y + 4.5], [2, y + 4.64], [3.86, y + 4.74]] : [[.48, y + .5], [.46, y + 2.4], [.8, y + 3.8], [1.6, y + 4.55], [3.86, y + 4.74]], n);
    k.set(0xc2bfb6); k.lathe(x, z, [[3.86, y + 4.74], [3.94, y + 4.78], [3.94, y + 4.98], [0, y + 5.04]], n); }
  const Z = [4, 462 - GB[1]]; BAND.forEach(b => { const P = glatt(b.map(gl), k.hi ? 3 : 1), m = P[P.length >> 1], N = (k.set(WD), zug(k, P, .36, .96)), n = N[P.length >> 1], s = Math.sign(n[0] * (Z[0] - m[0]) + n[1] * (Z[1] - m[1])) || 1; // s: Seite zum Platz
    if (k.hi) { k.set(0x22262a); let l = 1.2; for (let i = 0; i + 1 < P.length; i++) { const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); while (l < d) { const [x, z] = mix(P[i], P[i + 1], l / d); k.push().move(x + N[i][0] * s * .185, k.H(x, z) + .52, z + N[i][1] * s * .185).rotY(Math.atan2(N[i][0] * s, N[i][1] * s)).rotX(PI / 2); k.cyl(0, 0, .16, -.01, .02, 12); k.pop(); l += 3.6; } l -= d; } }
    if (P.length > (k.hi ? 16 : 6)) { k.set(0x46612c, T.LEAF); zug(k, P.slice(0, Math.ceil(P.length * .55)), .75, .78, -s * .72); } });
  // vier Felder: Betonbalken im Rasen, leicht über dem Boden
  if (k.hi) for (const [a, b, c, d] of RASEN) { const n = 17; for (let i = 0; i < n; i++) { const t0 = (i + .02) / n, t1 = (i + .62) / n, m = k.lite ? 3 : 6; for (let j = 0; j < m; j++) { const e = (t, u) => mix(mix(a, b, t), mix(d, c, t), u); k.set(0x9b978c); auf(k, [e(t0, j / m), e(t1, j / m), e(t1, (j + 1) / m), e(t0, (j + 1) / m)].map(gl), .075); k.set(0x5f7a35, T.LEAF); auf(k, [e(t1, j / m), e((i + 1.02) / n, j / m), e((i + 1.02) / n, (j + 1) / m), e(t1, (j + 1) / m)].map(gl), .06); } }
    k.set(0xd2cec4); for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]]) zug(k, Array.from({ length: 5 }, (_, i) => gl(mix(p, q, i / 4))), .4, .1); }
  // dunkle Pflasterfläche mit zwei flachen Wasserbecken
  const q = [[14.1, 439.7], [30.3, 436.3], [37, 468], [20.6, 471.3]]; k.set(0x77787a, T.PAVE); const m = k.hi ? 5 : 2; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const e = (t, u) => mix(mix(q[0], q[1], t), mix(q[3], q[2], t), u); auf(k, [e(i / m, j / m), e((i + 1) / m, j / m), e((i + 1) / m, (j + 1) / m), e(i / m, (j + 1) / m)].map(gl), k.hi ? .05 : .12); }
  const D = gl([21.8, 444.7]), y = k.H(...D); wasser(k, D[0], D[1], 4.5, y + .1); const K = gl([25.8, 456.7]), yk = k.H(...K); wasser(k, K[0], K[1], 2.6, yk + .1, 16); strahl(k, K[0], K[1], yk + .1, 2.2, .09);
  // Grande Disco: gespaltene Bronzescheibe, Fläche nach Osten und Westen
  const S = gl([21.2, 444.5]); k.push().move(S[0], k.H(...S) + 2.15, S[1]).rotY(PI / 2 + .22); const R = 2.15, tz = .2, sekt = [[.12, 1.42], [1.58, 2.9], [3.06, 4.35], [4.52, 6.16]];
  k.set(0x80613f); for (const [a0, a1] of sekt) { const n = k.hi ? 14 : 6, P = [[cos((a0 + a1) / 2) * .16, sin((a0 + a1) / 2) * .16]]; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cos(a) * R, sin(a) * R]); } k.shape(P, -tz, tz); }
  k.set(0x2b211c); k.push().rotX(PI / 2); k.cyl(0, 0, 1.75, -.12, .12, k.hi ? 24 : 10); k.pop();
  if (k.hi) for (let i = 0; i < 46; i++) { const a = i * 2.399, r0 = .15 + .5 * ((i * 7 % 11) / 11), r1 = r0 + .45 + .75 * ((i * 5 % 13) / 13), f = i % 2 ? 1 : -1; k.set(i % 3 ? 0x3f3024 : 0x9a7a50); k.push().rotZ(a); k.box(r0, -.035, Math.min(f * tz, f * (tz + .13)), r1, .035, Math.max(f * tz, f * (tz + .13))); k.pop(); }
  k.set(0xc09a50); k.box(-.17, -.17, -.42, .17, .17, .42); k.pop(); k.set(0x3a3230); k.box(S[0] - .3, y - .1, S[1] - .7, S[0] + .3, y + .25, S[1] + .7);
} };

/* ---------- Plastiken: weich verschmolzene Kapseln und Ellipsoide, einmal berechnet (Surface Nets) ---------- */
const plaCache = new Map();
const plastik = (k, name, P, lo, hi, g) => { if (k.lite) g *= 1.5; if (!k.hi) g *= 2; const key = name + g; let F = plaCache.get(key); if (!F) {
  const nx = Math.ceil((hi[0] - lo[0]) / g), ny = Math.ceil((hi[1] - lo[1]) / g), nz = Math.ceil((hi[2] - lo[2]) / g), X = nx + 1, Y = ny + 1, D = new Float32Array(X * Y * (nz + 1)), id = (i, j, l) => i + X * (j + Y * l);
  const f = (x, y, z) => { let d = 9; for (const p of P) { let e, w = p.k ?? .06; if (p.e) { const [c, r] = p.e, q = Math.hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]); e = (q - 1) * Math.min(...r); } else { const [a, b, r0, r1] = p.c, ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.max(0, Math.min(1, (ax * px + ay * py + az * pz) / (ax * ax + ay * ay + az * az))); e = Math.hypot(px - ax * t, py - ay * t, pz - az * t) - r0 - (r1 - r0) * t; } const h = Math.max(w - Math.abs(d - e), 0) / w; d = Math.min(d, e) - h * h * w * .25; } return d; };
  for (let l = 0; l <= nz; l++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) D[id(i, j, l)] = f(lo[0] + i * g, lo[1] + j * g, lo[2] + l * g);
  const cell = new Int32Array(D.length).fill(-1), p = [], n = [], ix = [], co = [[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]], ed = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = co.map(q => D[id(i + q[0], j + q[1], l + q[2])]), s = [0, 0, 0]; let c = 0; for (const [a, b] of ed) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); for (let q = 0; q < 3; q++) s[q] += co[a][q] + (co[b][q] - co[a][q]) * t; c++; } if (!c) continue;
    const x = lo[0] + (i + s[0] / c) * g, y = lo[1] + (j + s[1] / c) * g, z = lo[2] + (l + s[2] / c) * g, e = g * .4, N = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], L = Math.hypot(...N) || 1; cell[id(i, j, l)] = p.length; p.push([x, y, z]); n.push(N.map(q => q / L)); }
  const q = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; fl ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c); };
  for (let l = 1; l < nz; l++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const a = D[id(i, j, l)] < 0; if (a !== (D[id(i + 1, j, l)] < 0)) q(cell[id(i, j - 1, l - 1)], cell[id(i, j, l - 1)], cell[id(i, j, l)], cell[id(i, j - 1, l)], a); if (a !== (D[id(i, j + 1, l)] < 0)) q(cell[id(i - 1, j, l - 1)], cell[id(i - 1, j, l)], cell[id(i, j, l)], cell[id(i, j, l - 1)], a); if (a !== (D[id(i, j, l + 1)] < 0)) q(cell[id(i - 1, j - 1, l)], cell[id(i, j - 1, l)], cell[id(i, j, l)], cell[id(i - 1, j, l)], a); }
  plaCache.set(key, F = { p, n, ix }); }
  const b = k.nv; F.p.forEach((v, i) => k.vtx(k.tp(v), k.tn(F.n[i]), v[0] * 2, v[1] * 2)); for (const i of F.ix) k.ix.push(b + i); };
const C = (a, b, r, q = r, w) => ({ c: [a, b, r, q], k: w }), El = (c, r, w) => ({ e: [c, r], k: w }), beide = f => [-1, 1].flatMap(f);
const PFERD = [El([0, 1.25, 0], [.3, .37, .78]), El([0, 1.32, .5], [.27, .4, .34], .15), El([0, 1.34, -.58], [.31, .37, .4], .15), C([0, 1.5, .68], [0, 2.06, 1.1], .23, .13, .15), C([0, 2.12, 1.1], [0, 1.8, 1.5], .125, .075, .06), El([0, 2.02, 1.18], [.09, .15, .12], .06), C([0, 1.72, .7], [0, 2.18, .98], .09, .05, .05),
  ...beide(s => [C([s * .06, 2.2, 1.06], [s * .08, 2.36, 1.08], .04, .012, .02), C([s * .15, 1.15, .62], [s * .15, .6, .68], .115, .066), C([s * .15, .6, .68], [s * .15, .1, .64], .058, .05, .03), El([s * .15, .06, .67], [.075, .07, .1], .03), C([s * .18, 1.2, -.68], [s * .18, .68, -.62], .19, .08), C([s * .18, .68, -.62], [s * .18, .5, -.86], .075, .06, .04), C([s * .18, .5, -.86], [s * .18, .1, -.8], .056, .05, .03), El([s * .18, .06, -.77], [.075, .07, .1], .03)]), C([0, 1.5, -.92], [0, 1.2, -1.12], .07, .09, .06), C([0, 1.2, -1.12], [0, .55, -1.14], .09, .05, .05)];
const REITER = [El([0, 1.68, -.05], [.26, .12, .36], .05), C([0, 1.72, -.04], [0, 2.14, -.05], .19, .2), C([-.19, 2.2, -.05], [.19, 2.2, -.05], .085, .085), C([0, 2.25, -.04], [0, 2.4, -.02], .065, .06, .04), El([0, 2.5, 0], [.095, .13, .115], .03), El([0, 2.41, .08], [.07, .09, .06], .04), El([0, 2.62, 0], [.125, .045, .135], .02), El([0, 2.6, .11], [.08, .02, .06], .02),
  ...beide(s => [C([s * .2, 1.66, .05], [s * .37, 1.25, .36], .13, .09), C([s * .37, 1.25, .36], [s * .38, .82, .22], .078, .06, .04), C([s * .38, .8, .2], [s * .39, .76, .42], .055, .045, .03), C([s * .25, 2.17, -.05], [s * .37, 1.88, -.1], .075, .06, .05), C([s * .37, 1.88, -.1], [s * .1, 1.74, .26], .058, .045, .04)]), C([.4, 1.6, 0], [.42, .75, -.5], .025, .02, .02)];
const LOEWE = [C([0, .5, -.95], [0, .95, .3], .3, .35, .15), C([0, .75, -.3], [0, 1.1, .4], .3, .36, .15), El([0, 1.32, .45], [.37, .5, .42], .1), El([0, 1.78, .62], [.2, .22, .26], .1), C([0, 1.86, .8], [0, 2.02, 1], .12, .085, .05), C([0, 1.74, .8], [0, 1.72, .98], .09, .06, .04), C([-.23, .95, .5], [-.25, .14, .72], .16, .1, .1), El([-.25, .08, .8], [.12, .09, .2], .05), C([.22, 1.15, .5], [.27, 1.12, 1.02], .15, .11, .1), C([.27, 1.12, 1.02], [.26, 1.62, 1.22], .1, .09, .06), El([.26, 1.72, 1.27], [.12, .13, .1], .04),
  ...beide(s => [El([s * .27, .4, -.85], [.2, .38, .45], .1), C([s * .32, .12, -1], [s * .33, .1, -.3], .1, .09, .05), El([s * .33, .08, -.2], [.1, .08, .16], .04), El([s * .15, 1.98, .55], [.05, .07, .04], .03)]), C([0, .32, -1.3], [.12, .1, -1.75], .07, .055, .06), C([.12, .1, -1.75], [.1, .1, -2.15], .05, .09, .04)];
const reiter = k => { plastik(k, 'pferd', PFERD, [-.5, 0, -1.35], [.5, 2.5, 1.7], .055); plastik(k, 'reiter', REITER, [-.6, .6, -.65], [.6, 2.75, .6], .05); };

/* ---------- Reiterstandbild Ludwig IV., Friedensplatz ---------- */
const oval = (a, b, n) => Array.from({ length: n }, (_, i) => { const t = i * 2 * PI / n, c = cos(t), s = sin(t), e = .42; return [Math.sign(c) * Math.abs(c) ** e * a, Math.sign(s) * Math.abs(s) ** e * b]; });
V.ludwig4 = { ids: [], frei: 1, c: [189.7, -71.4], ang: .3, door: [0, 0], foot: rect(-1.3, -1.9, 1.3, 1.9), build(k) { const n = k.hi && !k.lite ? 32 : 16, o = (a, b) => oval(a, b, n), S = (a, b, y0, a1, b1, y1) => k.loft(o(a, b), y0, o(a1, b1), y1);
  k.set(0x97806c, T.ASHLAR, 9, 6); S(1.22, 1.85, -.3, 1.22, 1.85, .62); k.flat(o(1.22, 1.85), .62); k.set(0x75594a); S(1.1, 1.7, .62, 1.05, 1.65, .92); S(1.05, 1.65, .92, .84, 1.42, 1.12); S(.84, 1.42, 1.12, .8, 1.36, 1.3); k.set(0x654a3c); S(.78, 1.34, 1.3, .76, 1.3, 2.75);
  k.set(0x3f4a44, T.BRONZE, 1); S(.82, 1.38, 2.75, .82, 1.38, 3.08); k.set(0x75594a); S(.8, 1.36, 3.08, .96, 1.54, 3.3); S(.96, 1.54, 3.3, .98, 1.56, 3.42); S(.98, 1.56, 3.42, .86, 1.42, 3.5); k.flat(o(.86, 1.42), 3.5);
  k.set(0x7ba592, T.BRONZE, 1); k.box(-.42, 3.5, -1.3, .42, 3.6, 1.3); k.push().move(0, 3.58, -.05).scale(1.27, 1.27, 1.27); reiter(k); k.pop();
  if (k.hi) { k.push().move(0, 2.4, 1.34); k.set(0x3f4a44, T.BRONZE, 1); k.ball(0, 0, 0, .3, 10, 1.3); k.pop(); } } };

/* ---------- Leibgardistendenkmal: sterbender Löwe auf Sandsteinsockel ---------- */
V.leibgardisten = { ids: [], frei: 1, c: [215.5, -149.2], ang: -2.12, door: [0, 0], foot: rect(-1.4, -2.4, 1.4, 2.4), build(k) { const R = 0x96705f;
  k.set(R, T.ASHLAR, 9, 4); k.box(-1.05, -.4, -2.15, 1.05, .55, 1.95, 'y'); k.box(-.88, .55, -1.95, .88, 1.75, 1.75, 'y'); k.set(0x8a6456); k.box(-.8, 1.75, -1.85, .8, 1.95, 1.65, 'y');
  k.set(0x3f5a4e, T.BRONZE, 1); k.box(-.55, 1.95, -1.75, .55, 2.04, 1.3, 'y'); k.push().move(0, 2.02, .15); plastik(k, 'loewe', LOEWE, [-.65, 0, -2.35], [.65, 2.25, 1.5], .065); k.pop();
  k.set(R, T.ASHLAR, 9, 4); k.box(2.2, -.5, -3.4, 2.6, 1.15, 2.6, 'y'); k.set(0x8d8078); k.box(2.12, 1.15, -3.5, 2.68, 1.27, 2.7); } };

/* ---------- Bismarckbrunnen, Ludwigsplatz ---------- */
V.bismarckbrunnen = { ids: [], frei: 1, c: [225.2, 230.8], ang: 0, door: [0, 5.3], foot: nr(12, 5), build(k) { const S = 0xa89c86, n = k.hi ? 40 : 16;
  k.set(0x8d8676); k.lathe(0, 0, [[4.95, -.5], [4.95, .42], [4.9, .48], [4.45, .48], [4.4, .42], [4.4, .1], [2.6, .1]], n); wasser(k, 0, 0, 4.42, .34, 32);
  k.set(S, T.ASHLAR, 11, 5); k.lathe(0, 0, [[2.55, -.2], [2.42, .3], [2.4, 1.4]], n); k.set(0x9d927e); k.lathe(0, 0, [[2.4, 1.4], [2.52, 1.45], [2.52, 1.6], [2.15, 1.6], [2.15, 1.3], [.9, 1.3]], n); wasser(k, 0, 0, 2.16, 1.48);
  for (let i = 0; i < 4; i++) { k.push().rotY(i * PI / 2 + PI / 4).move(0, 0, 2.55); k.set(S, T.ASHLAR, 11, 5); k.box(-.42, -.2, -.35, .42, 1.95, .4, 'y'); k.set(0x9d927e); k.box(-.48, 1.95, -.42, .48, 2.08, .47); k.box(-.75, -.2, .4, .75, .62, 1.15, 'y'); if (k.hi) { k.set(0x55705f, T.BRONZE, 1); k.ball(0, 1.45, .42, .24, 9, 1.2); k.set(0xe3ebee); k.rod([0, 1.3, .6], [0, .62, .85], .025, 5); } k.pop(); }
  k.set(S, T.ASHLAR, 9, 5); const q = (a, y0, b, y1) => k.loft(rect(-a, -a, a, a), y0, rect(-b, -b, b, b), y1); q(.95, 1, .92, 2.2); q(.92, 2.2, .78, 2.35); q(.72, 2.35, .7, 3.7); k.set(0x9d927e); q(.7, 3.7, .82, 3.82); q(.82, 3.82, .82, 3.98); q(.82, 3.98, .62, 4.08); q(.6, 4.08, .55, 4.85); k.flat(rect(-.55, -.55, .55, .55), 4.85);
  if (k.hi) for (let i = 0; i < 4; i++) { k.push().rotY(i * PI / 2); k.box(-.4, 2.6, .7, .4, 3.5, .75); k.pop(); }
  k.set(0x9c8f78); k.figure(0, 4.83, 0, 2.62, -.6, { coat: 1, cape: 0, armR: [[-.3, 1.15, -.02], [-.27, .9, .08]], armL: [[.31, 1.16, .02], [.3, .98, .2]] }); k.push().move(0, 4.83, 0).rotY(-.6).scale(1.455, 1.455, 1.455); k.lathe(0, 0, [[.11, 1.77], [.115, 1.8], [.1, 1.87], [.03, 1.9]], 12); k.rod([.31, 0, .24], [.3, 1.02, .22], .022, 6); k.pop();
} };

/* ---------- Alice Denkmal, Wilhelminenplatz: Obelisk mit vier Figuren und Brunnenschalen ---------- */
V.alice = { ids: [], frei: 1, c: [55.2, 415.6], ang: -.21, door: [0, 5], foot: nr(12, 4.6), build(k) { const S = 0xa39d90, n = k.hi ? 36 : 14, q = (a, y0, b, y1) => k.loft(rect(-a, -a, a, a), y0, rect(-b, -b, b, b), y1);
  k.set(0xaeaba2); k.lathe(0, 0, [[4.7, -.4], [4.7, .14], [4.1, .15], [4.1, .3], [3.5, .31], [3.5, .46], [0, .48]], n);
  for (let i = 0; i < 4; i++) { k.push().rotY(PI / 4 + i * PI / 2); k.set(S); const h = 1, P = [[1.6, .1], [4.3, .1], [4.35, 1.25], [4.1, 1.35], [3.7, 1.3], [3.1, 1.45], [2.6, 1.85], [2.25, 2.35], [1.6, 2.5]]; k.shape(k.hi ? P : [P[0], P[1], P[2], P[5], P[8]], -.32, .32); k.pop();
    k.push().rotY(i * PI / 2); k.set(S, T.RUBBLE, 7); k.box(-1.25, .4, 1.2, 1.25, 2.5, 1.62, 'yz'); k.set(0x8f897c); k.push().move(0, 0, 1.62); if (k.hi) { k.lathe(0, .1, [[1.15, .45], [1.2, .85], [1.05, .85], [1, .7], [0, .7]], 18, { a0: 0, a1: PI }); k.ball(0, 1.75, .02, .3, 10, .9); k.set(0xe3ebee); k.rod([0, 1.6, .28], [0, .75, .55], .03, 5); } else k.box(-1.1, .4, 0, 1.1, .85, .9); k.pop(); k.pop(); }
  k.set(S); q(1.6, .4, 1.6, 2.5); k.set(0x978f80); q(1.72, 2.5, 1.72, 2.85); k.flat(rect(-1.72, -1.72, 1.72, 1.72), 2.85); q(1.35, 2.85, 1.3, 3.2); k.flat(rect(-1.3, -1.3, 1.3, 1.3), 3.2);
  k.set(S); q(.86, 3.2, .82, 5.6); q(1, 5.6, 1.02, 5.95); k.flat(rect(-1.02, -1.02, 1.02, 1.02), 5.95); q(.95, 5.95, .9, 6.25); q(.72, 6.2, .7, 6.5); q(.68, 6.5, .42, 15.4); q(.42, 15.4, 0.02, 16.3);
  for (let i = 0; i < 4; i++) { k.push().rotY(PI / 4 + i * PI / 2); k.set(0x8d8475); k.figure(0, 3.18, 1.12, 2.45, 0, { robe: 1, hair: 2 }); k.pop(); k.push().rotY(i * PI / 2).move(0, 5.05, .86).rotX(PI / 2); k.set(0xb98d2e, T.GOLD); k.cyl(0, 0, .3, -.02, .05, 14); k.pop(); }
} };

/* ---------- Dragonerdenkmal ---------- */
V.dragoner = { ids: [], frei: 1, c: [-630, 292], ang: .3, door: [0, 1.5], foot: rect(-5.6, -1.6, 5.6, 2.4), build(k) { const S = 0xa9a596;
  k.set(0x86837a); k.box(-5.6, -.6, -1.2, 5.6, .15, 2.2, 'y'); k.box(-5.4, .15, -1.1, 5.4, .3, 1.8, 'y'); k.box(-5.2, .3, -1, 5.2, .45, 1.4, 'y');
  k.set(S, T.ASHLAR, 14, 6); k.box(-2.75, .45, -.55, 2.75, .95, .55, 'y'); k.loft(rect(-2.55, -.48, 2.55, .48), .95, rect(-2.4, -.42, 2.4, .42), 3.2); k.set(0x6e6c62); k.box(-2.62, 3.2, -.58, 2.62, 3.4, .58); k.set(S); k.box(-1.1, 3.4, -.4, 1.1, 3.62, .4, 'y');
  k.set(0x46695a, T.BRONZE, 1); k.lathe(0, 0, [[.1, 3.62], [.5, 3.75], [.78, 4.02], [.82, 4.08], [0, 3.95]], k.hi ? 18 : 8); if (k.hi) for (const s of [-1, 1]) { k.push().move(s * .95, 3.8, 0).scale(.36, .17, .16); k.ball(0, 0, 0, 1, 9); k.pop(); }
  k.set(S, T.ASHLAR, 14, 6); for (const s of [-1, 1]) { k.set(S, T.ASHLAR, 14, 6); k.box(Math.min(s * 2.7, s * 4.1), .45, -.4, Math.max(s * 2.7, s * 4.1), 1.05, .4, 'y'); if (k.hi) { k.push().move(s * 2.95, 1.5, -.35).rotX(PI / 2); k.cyl(0, 0, .42, 0, .7, 14); k.pop(); }
    k.push().move(s * 4.7, 0, 0); k.set(S, T.ASHLAR, 14, 6); k.box(-.62, .45, -.62, .62, 1.35, .62, 'y'); k.set(S); k.box(-.5, 1.35, -.5, .5, 1.55, .5); k.column(0, 0, 1.55, 6.35, .33); k.box(-.42, 6.35, -.42, .42, 6.5, .42); k.set(0x4c8370, T.BRONZE, 1); k.push().move(0, 6.48, 0).rotY(-PI / 2).scale(.5, .5, .5); k.push().rotX(-.45).move(0, .15, .1); reiter(k); k.pop(); k.pop(); k.pop(); }
} };

/* ---------- Merck Stele (Herrngarten), Niebergall Denkmal (Wilhelminenplatz) ---------- */
V.merckstele = { ids: [], frei: 1, c: [65.6, -567.6], ang: .1, door: [0, 1], foot: rect(-2.8, -.6, 2.8, 5), build(k) { k.set(0x8b857c); k.box(-.75, -.3, -.5, .75, .28, .5, 'y'); k.set(0x7d6c66); k.loft(rect(-.44, -.24, .44, .24), .28, rect(-.33, -.18, .33, .18), 3.35); k.flat(rect(-.33, -.18, .33, .18), 3.35);
  if (k.hi) for (const s of [-1, 1]) { k.set(0x77736c); k.box(s * 2.5 - .22, -.1, 1.2, s * 2.5 + .22, .36, 1.6); k.box(s * 2.5 - .22, -.1, 3.4, s * 2.5 + .22, .36, 3.8); k.set(0x594b3f); k.box(s * 2.5 - .26, .36, .9, s * 2.5 + .26, .46, 4.1); } } };
V.niebergall = { ids: [], frei: 1, c: [64.6, 469], ang: 0, door: [0, 1], foot: rect(-.8, -.8, .8, .8), build(k) { k.set(0xa88278); k.box(-.72, -.3, -.72, .72, .16, .72, 'y'); k.box(-.6, .16, -.6, .6, 1.42, .6, 'y'); k.set(0x4d4a46); k.box(-.28, .62, .6, .28, 1.05, .63); k.set(0x3b3430, T.BRONZE, 1); k.figure(0, 1.42, 0, 1.95, 0, { coat: 1, hair: 1, armR: [[-.29, 1.17, .03], [.02, 1.12, .2]], armL: [[.3, 1.15, .03], [.12, .98, .24]] }); k.push().move(0, 1.42, 0).scale(1.083, 1.083, 1.083); k.lathe(0, .01, [[.17, 1.79], [.17, 1.805], [.105, 1.81], [.125, 2.03], [0, 2.04]], 14); k.pop(); } };

/* ---------- Ruine der Stadtkapelle: Mauern 10,1 m hoch (Laserscan), Umriss nach OSM ---------- */
const KA = [538, 304.5], KW = [[525.2,307.4],[525.5,306.4],[542.2,313.6],[545.2,313.1],[546.9,311.7],[548.2,310],[548.8,307.3],[548.5,305],[546.9,302.6],[530.1,295.4],[530.6,294.3]].map(([x, z]) => [x - KA[0], z - KA[1]]);
export const KAPELLE = KW.map(([x, z]) => [x + KA[0], z + KA[1]]);
V.stadtkapelle = { ids: [], frei: 1, c: KA, ang: 0, door: [-9, 2], foot: rect(-13, -10.5, 11, 9.5), build(k) { const R = 0x8f7868, H = 10.1, D = .85;
  for (let i = 0; i + 1 < KW.length; i++) { const a = KW[i], b = KW[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), lang = L > 10, nF = lang ? 4 : L > 2 && L < 4 ? 1 : 0, y0 = Math.min(k.H(...a), k.H(...b)) - .3; k.push().move(a[0], 0, a[1]).rotY(-Math.atan2(b[1] - a[1], b[0] - a[0]));
    const loch = [], w = lang ? 2 : 1.05, s0 = 3, s1 = lang ? 6.2 : 6.6; for (let j = 0; j < nF; j++) { const u = lang ? 2.4 + j * (L - 4.8) / 3 : L / 2, n = k.hi ? 6 : 3, B = []; for (let t = 0; t <= n; t++) { const g = t / n * PI / 3; B.push([u + w / 2 - w + w * cos(g), s1 + w * sin(g)]); } const Q = B.slice(0, -1).reverse().map(p => [2 * u - p[0], p[1]]); loch.push([[u - w / 2, s0], [u + w / 2, s0], ...B, ...Q]); }
    k.set(R, T.FELD, 5); k.shape([[0, y0], [L, y0], [L, H - (i ? 0 : 3)], [L * .7, H - .1], [L * .35, H + .05], [0, H - (i === KW.length - 2 ? 3 : 0)]], -D / 2, D / 2, loch);
    if (k.hi) { k.set(0xb09483); for (const F of loch) { const P = F.slice(1).concat([F[0]]); for (const z of [-D / 2 - .03, D / 2 - .05]) { const m = [P.reduce((s, p) => s + p[0], 0) / P.length, 6]; k.shape(P.map(p => [m[0] + (p[0] - m[0]) * 1.16, p[1] + (p[1] > 6.5 ? .16 : p[1] < 3.1 ? -.18 : 0)]), z, z + .08, [P]); } } }
    if (lang) for (let j = 0; j < 5; j++) { const u = .5 + j * (L - 1) / 4, o = i === 1 ? 1 : 1; k.set(0x9b7d6c, T.ASHLAR, 7, 4); k.box(u - .42, y0, D / 2 * o, u + .42, 6.6, D / 2 + .75, 'yz'); k.quad([u - .42, 6.6, D / 2 + .75], [u + .42, 6.6, D / 2 + .75], [u + .42, 7.6, D / 2], [u - .42, 7.6, D / 2]); }
    k.pop(); }
  const g = (x, z) => k.H(x, z); k.set(0x9f8a7e, T.PAVE); const F = KW.slice(1, -1), c = [0, 0]; for (let i = 0; i < F.length; i++) auf(k, [F[i], F[(i + 1) % F.length], c], .09);
  // Kreuz aus Beton im Chor
  k.push().move(5.6, g(5.6, 2), 2).rotY(-PI / 2 + .4); k.set(0xb9b4a8); k.box(-.18, 0, -.14, .18, 5.6, .14, 'y'); k.box(-1.35, 3.7, -.14, 1.35, 4.06, .14); k.pop(); } };

/* ---------- Liebig Denkmal, Luisenplatz ---------- */
const block = (k, a, b, y0, a1, b1, y1) => k.loft(rect(-a, -b, a, b), y0, rect(-a1, -b1, a1, b1), y1);
const SITZEND = [C([0, .55, -.1], [0, 1.02, -.12], .19, .2), C([-.17, 1.12, -.1], [.17, 1.12, -.1], .09, .09), C([0, 1.15, -.1], [0, 1.32, -.06], .065, .06, .04), El([0, 1.43, -.03], [.1, .135, .12], .03), ...beide(s => [C([s * .11, .52, -.02], [s * .14, .56, .42], .12, .09), C([s * .14, .54, .42], [s * .13, .06, .44], .085, .06), El([s * .13, .04, .52], [.06, .05, .13], .03), C([s * .23, 1.1, -.1], [s * .3, .82, .02], .07, .06), C([s * .3, .82, .02], [s * .17, .68, .3], .055, .045)]), C([-.25, .3, -.05], [.25, .3, -.05], .24, .24, .1), C([0, .4, .1], [0, .15, .3], .22, .24, .1)];
V.liebig = { ids: [], frei: 1, c: [50.4, -40.2], ang: -.9, door: [0, 1.6], foot: rect(-1.4, -1.4, 1.4, 1.4), build(k) { k.set(0x9a958b); block(k, 1.35, 1.35, -.3, 1.35, 1.35, .3); k.flat(rect(-1.35, -1.35, 1.35, 1.35), .3); block(k, 1.05, 1.05, .3, 1, 1, 1); block(k, 1.15, 1.15, 1, 1.15, 1.15, 1.14); k.flat(rect(-1.15, -1.15, 1.15, 1.15), 1.14); block(k, .85, .85, 1.14, .82, .82, 1.75); k.flat(rect(-.82, -.82, .82, .82), 1.75);
  k.set(0xb8b4aa); block(k, .68, .68, 1.75, .6, .6, 3.45); if (k.hi) for (let i = 0; i < 4; i++) { k.push().rotY(i * PI / 2); k.set(0xa9a59b); k.box(-.45, 2.05, .6, .45, 3.1, .68, 'z'); if (i % 2 === 0) { k.set(0xb8b4aa); for (const x of [-.2, .2]) k.figure(x, 2.1, .66, .92, 0, { robe: 1 }); } k.pop(); }
  k.set(0x9a958b); block(k, .6, .6, 3.45, .78, .78, 3.6); block(k, .78, .78, 3.6, .78, .78, 3.72); k.flat(rect(-.78, -.78, .78, .78), 3.72); k.set(0xa8a399); k.push().move(0, 3.72, 0).scale(1.4, 1.4, 1.4); k.box(-.3, 0, -.42, .3, .5, .12, 'y'); plastik(k, 'sitzend', SITZEND, [-.5, 0, -.55], [.5, 1.65, .75], .055); k.pop(); } };

/* ---------- Berserker von Waldemar Grzimek, Marktplatz ---------- */
const BERSERKER = [C([0, 1.12, -.12], [0, 1.6, .16], .19, .25), C([-.24, 1.72, .18], [.24, 1.72, .2], .13, .13, .08), C([0, 1.75, .25], [0, 1.86, .42], .09, .08, .05), El([0, 1.93, .52], [.11, .13, .14], .04), El([0, 1.45, .3], [.2, .2, .1], .1), C([-.14, 1.08, -.14], [-.24, .68, .1], .15, .095), C([-.24, .68, .1], [-.2, .2, -.12], .09, .055), El([-.2, .14, -.04], [.07, .06, .15], .03), C([.14, 1.08, -.14], [.2, .72, .22], .15, .095), C([.2, .72, .22], [.18, .34, .05], .09, .055), El([.18, .3, .14], [.07, .06, .15], .03),
  C([-.32, 1.7, .18], [-.48, 1.36, .38], .1, .075), C([-.48, 1.36, .38], [-.3, 1.42, .74], .07, .05), El([-.27, 1.43, .8], [.07, .06, .09], .03), C([.32, 1.7, .2], [.46, 1.42, .5], .1, .075), C([.46, 1.42, .5], [.3, 1.55, .84], .07, .05), El([.28, 1.56, .9], [.07, .06, .09], .03), El([.1, .1, .02], [.36, .17, .34], .06), El([-.1, .05, -.1], [.34, .12, .3], .06)];
V.berserker = { ids: [], frei: 1, c: [245.5, 15.6], ang: 2.2, door: [0, 3], foot: nr(12, 3), build(k) { k.set(0x605f5d, T.PAVE); k.lathe(0, 0, [[3.05, -.3], [3.05, .1], [2.8, .13], [0, .16]], k.hi ? 32 : 14); k.set(0x59605f); k.push().move(0, .15, 0).scale(1.08, 1.08, 1.08); plastik(k, 'berserker', BERSERKER, [-.65, -.02, -.5], [.65, 2.12, 1.02], .05); k.pop(); } };

/* ---------- Datterich Brunnen ---------- */
V.datterich = { ids: [], frei: 1, c: [491.2, 54.3], ang: .3, door: [0, 2.3], foot: nr(12, 2), build(k) { const n = k.hi ? 36 : 14, B = 0x6b5a46;
  k.set(0x3f4a42, T.BRONZE, 1); k.lathe(0, 0, [[.75, -.2], [.72, .1], [.62, .35], [1, .5]], n); k.set(B, T.BRONZE, 1); k.lathe(0, 0, [[.9, .42], [1.6, .46], [1.95, .56], [2.08, .72], [2.02, .9], [1.8, 1], [1.45, 1.02], [1.4, .9]], n); wasser(k, 0, 0, 1.42, .92); k.lathe(0, 0, [[.75, .85], [.75, 1.06], [0, 1.08]], n);
  if (k.hi) { k.set(0x8a8068); for (let i = 0; i < 18; i++) { const a = i * PI / 9; k.rod([cos(a) * 2, .57, sin(a) * 2], [cos(a) * 2.1, .72, sin(a) * 2.1], .02, 4); k.rod([cos(a) * 2.1, .72, sin(a) * 2.1], [cos(a) * 1.82, 1.01, sin(a) * 1.82], .02, 4); } }
  k.set(0x5f4a39); for (const s of [-1, 1]) { k.box(s * .62 - .13, 1, -.16, s * .62 + .13, 3.2, .16, 'y'); k.set(0x4a3a2e); if (k.hi) for (let j = 0; j < 4; j++) k.rod([s * .4 - s * j * .05, 1.15, -.06 + j * .04], [s * .44 - s * j * .03, 2.92, -.06 + j * .04], .035, 5); k.set(0x5f4a39); k.ball(s * .62, 3.42, 0, .24, 14); } k.box(-.75, 2.95, -.15, .75, 3.22, .15); k.set(0xe8e4d6, T.LAMP); k.ball(.2, 2.6, 0, .14, 10); k.set(0x3a2c22); k.rod([.2, 2.72, 0], [.2, 2.96, 0], .012, 4);
  // Figuren aus der Lokalposse auf dem Beckenrand
  [[.25, 0], [.75, 1], [1.05, 0], [2.2, 1], [2.55, 0], [3.3, 0], [4, 1], [4.75, 0], [5.5, 1]].forEach(([a, r], i) => { const x = cos(a) * 1.68, z = sin(a) * 1.68; k.set(0x3f463f, T.BRONZE, 1); k.figure(x, 1, z, 1.05, PI / 2 - a + (i % 3 - 1) * .5, r ? { robe: 1, hair: 2 } : { coat: 1, armR: [[-.32, 1.2, .1], [-.2, 1.3, .3]] }); if (!r) { k.push().move(x, 1, z).scale(.583, .583, .583); k.lathe(0, 0, [[.17, 1.79], [.17, 1.81], [.1, 1.81], [.115, 2.02], [0, 2.03]], 9); k.pop(); } });
} };

/* ---------- Niebergall Brunnen (Große Bachgasse), Löwenbrunnen (Stadtkirchplatz) ---------- */
V.niebergallbrunnen = { ids: [], frei: 1, c: [501.1, 164], ang: 0, door: [0, 1.5], foot: rect(-1.6, -1, 1, 1), build(k) { const S = 0x8f7f6c; k.push().move(.55, 0, 0); k.set(S); k.box(-.42, -.3, -.42, .42, .3, .42, 'y'); k.box(-.31, .3, -.31, .31, 3.05, .31, 'y'); k.loft(rect(-.31, -.31, .31, .31), 3.05, rect(-.46, -.46, .46, .46), 3.3); k.loft(rect(-.46, -.46, .46, .46), 3.3, rect(-.1, -.1, .1, .1), 3.55); k.flat(rect(-.1, -.1, .1, .1), 3.55); for (let i = 0; i < 4; i++) { k.push().rotY(i * PI / 2); k.box(-.36, 1.78, .3, .36, 1.9, .4); if (k.hi) for (const x of [-.16, .16]) k.figure(x, 1.9, .34, .98, 0, { coat: 1 }); k.pop(); } k.pop();
  k.set(0x9a8973); k.push().move(-.55, 0, 0); k.lathe(0, 0, [[.55, -.2], [.55, .25], [.72, .42], [.8, .72], [.93, .76], [.93, .92], [.74, .92], [.7, .7]], k.hi ? 28 : 12); wasser(k, 0, 0, .72, .8, 18); k.pop(); k.set(0x44685a, T.BRONZE, 1); k.rod([.3, 1.25, 0], [-.35, 1.2, 0], .035, 7); k.set(0xe3ebee); k.rod([-.35, 1.18, 0], [-.48, .8, 0], .018, 5); } };
const LIEGE = [C([0, .34, -.75], [0, .4, .35], .28, .3, .15), El([0, .72, .45], [.36, .46, .34], .1), El([0, .98, .66], [.2, .22, .22], .08), El([0, .9, .86], [.12, .1, .1], .05), ...beide(s => [El([s * .28, .28, -.7], [.18, .28, .36], .08), C([s * .26, .12, .3], [s * .24, .09, .95], .11, .09), C([s * .34, .1, -.7], [s * .36, .08, -.25], .09, .08), El([s * .17, 1.16, .56], [.05, .07, .04], .03)]), C([.1, .15, -1], [.42, .08, -.6], .05, .05)];
V.stadtkirchbrunnen = { ids: [], frei: 1, c: [349.9, 191.4], ang: .5, door: [0, 2], foot: rect(-2.1, -1, 2.1, 2), build(k) { const R = 0x9a7466; k.set(R, T.ASHLAR, 14, 7); k.box(-1.02, -.3, -.55, 1.02, 1.05, .55, 'y'); k.set(0x7f7a5d); k.box(-1.08, 1.05, -.6, 1.08, 1.25, .6); k.set(R); k.box(-.95, 1.25, -.5, .95, 2.35, .5, 'yY'); k.set(0x8c6759); k.box(-1.02, 2.35, -.56, 1.02, 2.5, .56); k.box(-1.12, 2.5, -.66, 1.12, 2.66, .66);
  k.set(0x7d7358); k.box(-1, 2.66, -.5, 1, 2.8, .5, 'y'); k.push().move(.05, 2.78, 0).rotY(-PI / 2).scale(1.05, 1.05, 1.05); plastik(k, 'liege', LIEGE, [-.6, -.02, -1.15], [.6, 1.3, 1.15], .055); k.pop();
  for (const [x, z] of [[0, .95], [-1.45, 0], [1.45, 0]]) { k.push().move(x, 0, z); k.set(0xa58377); k.lathe(0, 0, [[.4, -.2], [.4, .12], [.3, .25], [.42, .5], [.66, .75], [.72, .95], [.8, .97], [.8, 1.06], [.66, 1.06], [.62, .9]], k.hi ? 22 : 10); wasser(k, 0, 0, .64, .97, 16); k.pop(); }
  if (k.hi) for (const [x, z, a] of [[0, .5, 0], [-.95, 0, -PI / 2], [.95, 0, PI / 2]]) { k.push().move(x, 1.85, z).rotY(a); k.set(0x3a3230); k.ball(0, 0, .04, .13, 9); k.set(0xe3ebee); k.rod([0, -.05, .14], [0, -.85, .4], .015, 4); k.pop(); } } };

/* ---------- Ernst Ludwig Brunnen, Mathildenhöhe: gestuftes Becken vor halbrunder Reliefmauer ---------- */
V.ernstludwigbrunnen = { ids: [], frei: 1, c: [1192.6, -375.2], ang: 0, door: [2, 4], foot: nr(12, 6), build(k) { const R = 0x8a6f69, bg = Array.from({ length: k.hi ? 22 : 10 }, (_, i, A) => { const a = 2.75 + (5.75 - 2.75) * i / ((k.hi ? 22 : 10) - 1); return [.6 + cos(a) * 5.7, .3 + sin(a) * 5.7]; });
  k.set(R, T.FELD, 6); zug(k, bg, .55, 1.9); k.set(0x7b625d); for (const p of [bg[0], bg[bg.length - 1]]) { const y = k.H(...p); k.box(p[0] - .5, y - .3, p[1] - .5, p[0] + .5, y + 2.35, p[1] + .5, 'y'); }
  if (k.hi) for (let i = 1; i < 21; i++) for (let j = 0; j < 4; j++) { const q = (i * 7 + j * 5) % 9 / 9, a = 2.75 + 3 * i / 21, y = k.H(...bg[i]); k.push().move(.6 + cos(a) * 5.42, y + .3 + j * .42, .3 + sin(a) * 5.42).rotY(-a - PI / 2); k.box(-.18 - q * .15, 0, -.02, .18 + q * .12, .2 + q * .16, .07 + q * .07, 'z'); k.pop(); }
  const n = k.hi ? 36 : 14, ring = (r, x, z, r1, x1, z1, dy) => { for (let i = 0; i < n; i++) { const q = (r, x, z, i) => [x + cos(i * 2 * PI / n) * r, z + sin(i * 2 * PI / n) * r]; auf(k, [q(r, x, z, i), q(r, x, z, i + 1), q(r1, x1, z1, i + 1), q(r1, x1, z1, i)], dy); } }, s = [[5.4, .6, .3], [3.9, .3, .4], [3.4, .22, .3], [2.75, .1, .15], [2.05, 0, 0], [1.4, 0, 0]], y = k.H(0, 0);
  for (let i = 0; i < 5; i++) { k.set([0x7d746c, 0x6f645e, 0x5f5550, 0x50474300 >> 8, 0x3f3936][i], i ? T.PLAIN : T.PAVE); ring(...s[i], ...s[i + 1], .09 + i * .004); } wasser(k, 0, 0, 1.2, y + .17); strahl(k, 0, 0, y + .16, 1.1, .05); } };

/* ---------- Friedensplatz: neun Pflanztröge aus Beton mit Gräsern, umlaufende Stufe ---------- */
export const TROEGE = [[153.5,-143.3],[155.3,-135.6],[157,-127.7],[158.8,-120],[160.5,-112.2],[164.4,-94.9],[166.1,-87],[167.9,-79.2],[169.7,-71.4]];
const FP = [161.5, -107], flP = ([x, z]) => [x - FP[0], z - FP[1]];
V.friedensplatz = { ids: [], frei: 1, c: FP, ang: 0, door: [0, 0], foot: rect(-15, -42, 16, 44), build(k) {
  for (const P of [[[147.3,-145.6],[158.5,-148.1],[167.3,-108.1],[155.9,-105.6]], [[157.5,-100],[168.8,-101.9],[176.5,-66],[165,-63.8]]]) for (const [a, b, h] of [[0, 1, .34], [1, 2, .3], [2, 3, .16]]) { const p = P[a], q = P[b], n = 6, L = Array.from({ length: n + 1 }, (_, i) => flP(mix(p, q, i / n))); k.set(0xc4c1b8); zug(k, L, .42, h); if (k.hi && h > .2) { k.set(0xaeaba2); zug(k, L, .42, h * .5, (b === 1 ? 1 : 1) * -.42); } }
  TROEGE.forEach(([X, Z], t) => { const [x, z] = flP([X, Z]), y = k.H(x, z); k.push().move(x, y, z).rotY(-.215); const a = 2.2, w = .2, h = .78; k.set(0xa3a19a); k.box(-a, -.4, -a, a, h, -a + w, 'y'); k.box(-a, -.4, a - w, a, h, a, 'y'); k.box(-a, -.4, -a + w, -a + w, h, a - w, 'yzZ'); k.box(a - w, -.4, -a + w, a, h, a - w, 'yzZ'); k.set(0x4a3b2c); k.face([[-a, .62, a], [a, .62, a], [a, .62, -a], [-a, .62, -a]]);
    const n = k.hi ? (k.lite ? 26 : 60) : 10; for (let i = 0; i < n; i++) { const u = ((i * .618 + t * .37) % 1) * 3.5 - 1.75, v = ((i * .381 + t * .71 + i * i * .013) % 1) * 3.5 - 1.75, q = i * 7 % 10 / 10, H = .35 + q * .5; k.set([0x6f8a45, 0x8a9a55, 0x5d7a3a, 0xb0a56c][i % 4], T.LEAF); const m = k.hi ? 7 : 5; for (let j = 0; j < m; j++) { const e = j * 2 * PI / m + i, r = .16 + q * .2, c = cos(e), s = sin(e), b = .045; k.face([[u + s * b, .6, v - c * b], [u - s * b, .6, v + c * b], [u + c * r, .6 + H * (.8 + (j % 3) * .15), v + s * r]]); }
      if (k.hi && i % 6 === 0) { k.set([0xa55a86, 0xc9b06a, 0xb86a50][i / 6 % 3 | 0], T.LEAF); k.ball(u, .6 + H, v, .1, 6); } }
    k.pop(); }); } };

/* ---------- Wilhelminenplatz: Wege aus dunklem Kleinpflaster mit hellen Bändern ---------- */
const WP = [62, 450], wl = ([x, z]) => [x - WP[0], z - WP[1]];
V.wilhelminenplatz = { ids: [], frei: 1, c: WP, ang: 0, door: [0, 0], foot: rect(-18, -44, 19, 40), build(k) {
  const HE = 0xa8a499, DU = 0x55575a; for (const [a, b, br, off] of [[[46.6, 420], [60.2, 487], 2.9, 0], [[64.8, 410.5], [78.2, 484.5], 2.9, 0], [[60.6, 488.2], [80, 484.2], 2.2, 0]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], p = (s, t) => wl([a[0] + u[0] * s - u[1] * t * br / 2, a[1] + u[1] * s + u[0] * t * br / 2]), fl = (s0, s1, t0, t1, dy) => auf(k, [p(s0, t0), p(s1, t0), p(s1, t1), p(s0, t1)], dy), y = k.hi ? .065 : .12, N = Math.max(3, Math.round(L / 5.6)), e = L / N;
    for (let i = 0; i < N; i++) { const s = i * e; k.set(DU); for (const [q, r] of [[0, .5], [.5, 1]]) fl(s + e * q, s + e * r, -1, 1, y); if (!k.hi) continue; k.set(HE); fl(s, s + e / 2, -1, -.8, y + .008); fl(s + e / 2, s + e, -1, -.8, y + .008); fl(s, s + e / 2, .8, 1, y + .008); fl(s + e / 2, s + e, .8, 1, y + .008); // Randbänder und Felder
      if (i % 3 === 2) { for (let j = 0; j < 6; j++) for (let m = 0; m < 5; m++) if ((j + m) % 2) fl(s + .9 + j * .55, s + 1.45 + j * .55, -.55 + m * .22, -.33 + m * .22, y + .008); }
      else { const s0 = s + .7, s1 = s + e - .7, w = .12; for (const [q, r, t0, t1] of [[s0, s0 + w, -.5, .5], [s1 - w, s1, -.5, .5], [s0, s1, -.5, -.5 + w * .7], [s0, s1, .5 - w * .7, .5]]) fl(q, r, t0, t1, y + .008); if (i % 3 === 1) fl((s0 + s1) / 2 - .35, (s0 + s1) / 2 + .35, -.25, .25, y + .008); } } } } };

/* ---------- Kennedyplatz: rundes Becken mit rotem Sandsteinrand, helle Sitzblöcke, Plastiken ---------- */
const PLASTIK = [C([-.75, .3, 0], [.55, .32, .05], .24, .16, .15), C([.45, .35, 0], [.75, .75, .1], .17, .1, .1), El([.8, .85, .1], [.14, .16, .14], .06), C([-.6, .35, 0], [-.35, .85, .12], .16, .12, .1), C([-.35, .85, .12], [-.8, .2, .3], .1, .07, .06), C([-.05, .4, -.05], [-.12, 1.2, 0], .14, .12, .1), C([-.12, 1.2, 0], [.02, 1.6, 0], .15, .06, .1), C([-.12, 1.2, 0], [-.3, 1.65, .05], .12, .04, .08)];
const KP = [-462.3, 73.4];
V.kennedyplatz = { ids: [], frei: 1, c: KP, ang: 0, door: [0, 4], foot: nr(12, 4), build(k) { const n = k.hi ? 44 : 16, y = k.H(0, 0); k.set(0x83766d, T.RUBBLE, 5); k.lathe(0, 0, [[3.72, y - .5], [3.72, y + .42]], n); k.set(0x8f6256); k.lathe(0, 0, [[3.72, y + .42], [3.8, y + .44], [3.8, y + .56], [3.25, y + .58], [3.25, y + .1]], n); k.set(0x8d8779); k.lathe(0, 0, [[3.25, y + .1], [1, y + .12], [1, y + .3], [.6, y + .3]], n); wasser(k, 0, 0, 3.26, y + .34, 36);
  if (k.hi) { k.set(0xe3ebee); for (let i = 0; i < 20; i++) { const a = i * PI / 10, h = 3 + (i % 3) * .5, r = .75 + (i % 4) * .14; let p = [0, y + .3, 0]; for (let j = 1; j <= 5; j++) { const t = j / 5, q = [cos(a) * r * t, y + .3 + h * 4 * t * (1 - t) * (1 - t * .25) + .05, sin(a) * r * t]; k.rod(p, q, .014 + t * .008, 4); p = q; } } strahl(k, 0, 0, y + .3, 3.6, .05); }
  k.set(0xe2dfd6); for (const [x, z, a] of [[-6.2, -5.5, .5], [-3.8, -6.6, .2], [3.4, -6.5, -.3], [6.2, -4.2, -.9], [7.3, -1.5, -1.3], [7.2, 1.6, -1.6]]) { k.push().move(x, k.H(x, z), z).rotY(a); k.box(-.75, -.1, -.24, .75, .42, .24, 'y'); k.pop(); }
  for (const [X, Z, a] of [[-463.2, 61.5, .4], [-467, 55.6, 1.6], [-466.5, 53.6, 2.6]]) { const x = X - KP[0], z = Z - KP[1]; k.push().move(x, k.H(x, z), z).rotY(a); k.set(0x9a978d); k.box(-1.05, -.2, -.45, 1.05, .28, .45, 'y'); k.set(0x59625e, T.BRONZE, 1); k.push().move(0, .2, 0); plastik(k, 'kennedy', PLASTIK, [-1.1, 0, -.45], [1.1, 1.8, .55], .06); k.pop(); k.pop(); } } };

/* ---------- Abt Vogler Denkmal, Obelisk für Georg Ludwig Hartig ---------- */
V.vogler = { ids: [], frei: 1, c: [-40.6, -181.8], ang: .19, door: [0, 2.2], foot: rect(-1.9, -1.9, 1.9, 1.9), build(k) { k.set(0x8a8478); k.box(-1.9, -.3, -1.9, 1.9, .16, 1.9, 'y'); k.set(0x7c6a60); block(k, .85, .85, .16, .85, .85, .42); k.flat(rect(-.85, -.85, .85, .85), .42); block(k, .72, .72, .42, .5, .5, .8); block(k, .5, .5, .8, .46, .46, 2.35); block(k, .46, .46, 2.35, .62, .62, 2.55); k.flat(rect(-.62, -.62, .62, .62), 2.55); k.lathe(0, 0, [[.3, 2.55], [.2, 2.7], [.24, 2.85]], 14);
  k.set(0x5c8573, T.BRONZE, 1); k.box(-.53, 1.05, -.53, .53, 1.2, .53); k.push().move(0, 2.2, 0).scale(1.35, 1.35, 1.35); plastik(k, 'bueste', [El([0, .52, 0], [.24, .14, .14], .08), C([-.17, .62, 0], [.17, .62, 0], .09, .09), C([0, .62, 0], [0, .82, .02], .075, .065, .05), El([0, .95, .03], [.1, .135, .12], .03), El([0, .99, -.03], [.12, .12, .12], .03)], [-.35, .4, -.25], [.35, 1.2, .25], .045); k.pop();
  k.set(0x24282a); const m = k.hi ? 9 : 3; for (let i = 0; i < 4; i++) { k.push().rotY(i * PI / 2); for (const y of [.3, .78]) k.box(-1.8, y, 1.77, 1.8, y + .04, 1.81); for (let j = 0; j <= m; j++) { const x = -1.8 + j * 3.6 / m; k.box(x - .02, .16, 1.77, x + .02, .86, 1.81, 'y'); if (k.hi && j < m) k.rod([x, .32, 1.79], [x + 3.6 / m, .78, 1.79], .012, 4); if (k.hi && j < m) k.rod([x, .78, 1.79], [x + 3.6 / m, .32, 1.79], .012, 4); } k.pop(); } } };
V.hartig = { ids: [], frei: 1, c: [2446.8, -1998.7], ang: 0, door: [0, 2], foot: rect(-1.5, -1.5, 1.5, 1.5), build(k) { k.set(0x8d8272, T.ASHLAR, 9, 5); block(k, 1.4, 1.4, -.5, 1.35, 1.35, .7); k.flat(rect(-1.35, -1.35, 1.35, 1.35), .7); block(k, 1.05, 1.05, .7, .98, .98, 1.1); k.flat(rect(-.98, -.98, .98, .98), 1.1); block(k, .85, .85, 1.1, .8, .8, 2.7); block(k, .95, .95, 2.7, .95, .95, 2.9); k.flat(rect(-.95, -.95, .95, .95), 2.9); block(k, .62, .62, 2.9, .34, .34, 7); block(k, .34, .34, 7, .01, .01, 7.6); } };

/* ---------- DA Buchstaben am Ludwigsplatz ---------- */
V.da_buchstaben = { ids: [], frei: 1, c: [178.8, 241.4], ang: .2, door: [0, .8], foot: rect(-1.7, -.6, 1.7, .6), build(k) { for (const s of [-1, 1]) { k.push().move(s * .85, 0, 0); k.set(0x8d6f4e); k.box(-.75, -.1, -.42, .75, .32, .42, 'y'); k.set(0x7a4a32); const A = [], I = []; if (s < 0) { for (let i = 0; i <= 10; i++) { const a = -PI / 2 + PI * i / 10; A.push([cos(a) * .85 - .3, 1.17 + sin(a) * .85]); I.push([cos(a) * .52 - .26, 1.17 + sin(a) * .54]); } A.push([-.6, 2.02], [-.6, .32]); I.push([-.27, 1.71], [-.27, .63]); k.shape(A, -.26, .26, [I]); } else k.shape([[-.68, .32], [-.36, .32], [-.24, .75], [.24, .75], [.36, .32], [.68, .32], [.18, 2.02], [-.18, 2.02]], -.26, .26, [[[-.16, 1.03], [.16, 1.03], [0, 1.65]]]);
  k.set(0x5d7a3a, T.LEAF); k.ball(s < 0 ? -.05 : 0, s < 0 ? .72 : 1.12, .1, .2, 7, .7); k.pop(); } } };

/* ---------- Rosarium auf der Rosenhöhe und Eiben der Orangerie: Lage nach Luftbild DOP20 (Juni 2025), Höhen nach Laserscan, Aussehen nach Fotos ---------- */
const zf = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const drin = (P, x, z) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, e] = P[j]; if (b > z !== e > z && x < (c - a) * (z - b) / (e - b) + a) d = !d; } return d; };
// Beet: Umriss als grüner Saum, darüber Büsche und Blüten. f: Farben der Blüten, dicht: Blüten je Quadratmeter
const beet = (k, P, h, f, dicht, gr = [0x47602c, 0x53703a, 0x3c5427]) => {
  if (P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0) P = P.slice().reverse();
  const X = P.map(p => p[0]), Z = P.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, inn = P.map(([x, z]) => mix([x, z], [mx, mz], Math.min(.12, .22 / Math.max(.5, Math.hypot(x - mx, z - mz)))));
  k.set(gr[0], T.LEAF); P.forEach((a, i) => { const j = (i + 1) % P.length, b = P[j], c = inn[j], d = inn[i], v = ([x, z], y) => [x, k.H(x, z) + y, z]; k.quad(v(a, -.05), v(b, -.05), v(c, h * .8), v(d, h * .8)); }); auf(k, inn, h * .8);
  const fl = (x1 - x0) * (z1 - z0), s = k.hi && !k.lite ? .62 : k.hi ? .95 : 1.6;
  for (let i = 0, x = x0 + s / 2; x < x1; x += s, i++) for (let j = 0, z = z0 + s / 2; z < z1; z += s, j++) { const u = x + (zf(x, z) - .5) * s * .5, w = z + (zf(z, x) - .5) * s * .5; if (!drin(P, u, w)) continue; const y = k.H(u, w), H = h * (.8 + zf(u, w) * .3), r = s * .62, n = k.hi && !k.lite ? 6 : 4, a0 = zf(w, u) * 3;
    k.set(gr[(i * 2 + j) % 3], T.LEAF); const R = nr(n, r, u, w, a0); for (let q = 0; q < n; q++) { const a = R[q], b = R[(q + 1) % n]; k.face([[b[0], y + h * .55, b[1]], [a[0], y + h * .55, a[1]], [u, y + H, w]]); }
    if (k.hi && !k.lite) for (let q = 0; q < 14; q++) { const a = zf(q, u + w) * 6.283, d = Math.sqrt(zf(u, q + 3)) * r; blatt(k, u + cos(a) * d, y + H - (H - h * .55) * d / r, w + sin(a) * d, .17, q * 5.1 + u * 3 + w); }
    const m = dicht * s * s * (k.lite ? .45 : k.hi ? 1.35 : .5); for (let q = 0; q < m; q++) { const a = zf(u + q, w) * 6.283, d = Math.sqrt(zf(w + q, u)) * r * .9, bx = u + cos(a) * d, bz = w + sin(a) * d, by = y + H - (H - h * .55) * d / r + .03, e = k.lite ? .11 : .045 + zf(q, u) * .03; k.set(f[(zf(bx, bz) * f.length) | 0]); stern(k, bx, by, bz, e, a); } } };
// einzelnes Blatt als gefaltete Raute, Baustoff ist beidseitig
const GRUEN = [0x47662c, 0x587a38, 0x3a5526, 0x668746], EIBE = [0x37542c, 0x426233, 0x2c4623, 0x4c6e3a];
const blatt = (k, x, y, z, e, s, gr = GRUEN) => { const a = zf(s, 1.3) * 6.283, b = (zf(s, 2.7) - .5) * 2.2, c = cos(a), d = sin(a), cb = cos(b) * e, sb = sin(b) * e, w = e * .42; k.set(gr[(zf(s, 4.1) * 4) | 0], T.LEAF); k.face([[x, y, z], [x + c * cb * .5 - d * w, y + sb * .5 + w * .3, z + d * cb * .5 + c * w], [x + c * cb, y + sb, z + d * cb], [x + c * cb * .5 + d * w, y + sb * .5 - w * .3, z + d * cb * .5 - c * w]]); };
// Laub als unruhiger Körper um eine Achse: prof [Radius, Höhe]
const laub = (k, x, z, prof, n, un = .1, gr = 0x3f5a2b, farbe = GRUEN) => { if (!k.hi) n = Math.max(6, n >> 1); else if (k.lite) n = Math.max(7, n * .6 | 0); const y = k.H(x, z), p = prof.map(([r, h], j) => Array.from({ length: n }, (_, i) => { const a = i * 2 * PI / n, q = r * (1 + (zf(i + x, j + z) - .5) * 2 * un); return [x + cos(a) * q, y + h * (1 + (zf(j + x, i + z) - .5) * un * .5), z + sin(a) * q]; }));
  for (let j = 0; j + 1 < p.length; j++) { k.set(gr, T.LEAF); for (let i = 0; i < n; i++) { const q = (i + 1) % n; k.quad(p[j][q], p[j][i], p[j + 1][i], p[j + 1][q]); } }
  if (k.hi) for (let j = 0; j + 1 < prof.length; j++) { const [r0, h0] = prof[j], [r1, h1] = prof[j + 1], fl = PI * (r0 + r1) * Math.hypot(r1 - r0, h1 - h0), m = Math.min(260, fl * (k.lite ? 9 : 34) / Math.max(.6, prof[1][0] ** .5)); for (let i = 0; i < m; i++) { const t = zf(i + x, j), a = zf(j + z, i) * 6.283, r = r0 + (r1 - r0) * t + .01; blatt(k, x + cos(a) * r, y + h0 + (h1 - h0) * t, z + sin(a) * r, k.lite ? .24 : .15, i * 3.7 + j * 51 + x, farbe); } } };
const mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const kern = (k, a, b, r) => { k.set(0x34502a, T.LEAF); k.rod(a, b, r, k.hi ? 6 : 4, r * .8); };
const topf = (k, x, z, s = 1) => { const y = k.H(x, z); k.set(0x9a6a52); k.lathe(x, z, [[.0, y], [.24 * s, y], [.34 * s, y + .48 * s], [.38 * s, y + .5 * s], [.38 * s, y + .58 * s], [.3 * s, y + .58 * s], [0, y + .52 * s]], 12); };
const RS = [2050, -350], rl = ([x, z]) => [x - RS[0], z - RS[1]], ROT = [0xb5202c, 0xc42f38, 0xa81a2a, 0xcf4a4e], WEI = [0xf0ece2, 0xe8e0d2, 0xf4f1ea, 0xe6d6cc], BUNT = [ROT, WEI, [0xe59a9e, 0xd9788a], [0xe8c65a, 0xf0d98a], [0xd98a4a, 0xe8b07a], [0xb04a78, 0xc9688f]];
V.rosarium = { ids: [], frei: 1, c: RS, ang: 0, door: [0, 0], foot: rect(-72, -56, 46, 46), build(k) {
  const vier = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]].map(rl);
  // vier Parterres mit gekreuzten Graswegen
  for (const [X, Z] of [[2051.6, -346], [2080.1, -346.2], [2052, -321.6], [2080.2, -321.7]]) { const g = L => L.map(([a, b]) => rl([X + a, Z + b]));
    for (const s of [1, -1]) { beet(k, g([[-8, -7.7 * s], [7.8, -7.7 * s], [2.3, -2.6 * s], [-2.3, -2.6 * s]]), .42, WEI, 9); beet(k, g([[-10.2 * s, -6.1], [-9.2 * s, -6.1], [-3.1 * s, -1.7], [-3.1 * s, 1.6], [-9.4 * s, 6.1], [-10.2 * s, 6.1]]), .42, ROT, 11); }
    for (const [a, b, h] of [[0, 0, 1.4], [-9.4, -7.7, 1], [9.4, -7.7, 1], [-9.4, 7.5, 1], [9.4, 7.5, 1]]) { const [x, z] = rl([X + a, Z + b]); topf(k, x, z, h); const y = .5 * h; if (h > 1.2) { k.set(0x5b4736); k.rod([x, k.H(x, z) + y, z], [x, k.H(x, z) + 1.7, z], .035, 5); laub(k, x, z, [[.1, 1.45], [.5, 1.6], [.62, 1.95], [.42, 2.3], [0, 2.4]], 9, .16, 0x5a7a3c); } else laub(k, x, z, [[.28, .55], [.46, .75], [.4, .98], [0, 1.1]], 8, .18, 0x54743a); } }
  // Staudenbänder um die Parterres, Stauden und Kräutergarten im Westen
  const ST = [[0xe4d9a0, 0xd8c04a, 0xf0ece2], [0x7b6aa8, 0x9a86c2, 0xe9e2ee], [0xd98aa0, 0xf0ece2, 0xb04a78], [0xe2b93a, 0xd9803a, 0xf2e3a0]], G2 = [0x5f7d3f, 0x6f8c4a, 0x4e6b36];
  [[2038.4, 2062.6, -357.6, -355.8], [2068.6, 2083, -357.6, -355.8], [2091.9, 2093.6, -353, -334.5], [2091.9, 2093.6, -329, -311], [2038.6, 2062.6, -311.6, -310], [2070.4, 2092, -311.6, -310], [2038.2, 2039.6, -356, -350.4], [2038.2, 2039.6, -343.6, -336], [2038.2, 2039.6, -330, -312], [1978, 2012.8, -348.4, -347.2], [2015.6, 2027.8, -348.6, -347.4], [1978, 2012.8, -344.8, -343.6], [2015.6, 2027.8, -345.2, -344]].forEach((b, i) => beet(k, vier(...b), .5, ST[i % 4], 4, G2));
  [[1997.2, 2005.8, -331.3, -326.6], [1997.2, 2005.8, -325.4, -321], [1997.2, 2005.8, -318.1, -314], [1997.2, 2005.8, -312.8, -309], [2008.7, 2013.2, -331.3, -321.2], [2008.7, 2013.2, -318.2, -309.2], [2016, 2028, -331.6, -327.4], [2016, 2028, -325.6, -321.3], [2016, 2028, -318.4, -314.6], [2016, 2028, -313.2, -309.4]].forEach((b, i) => beet(k, vier(...b), .55, ST[(i * 3 + 1) % 4], 3.2, G2));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) { const x = 1986.4 + i * 3.1, z = -331 + j * 3.7 + (j > 2 ? .9 : 0); beet(k, vier(x, x + 2.5, z, z + 2.9), .35, ST[(i + j) % 4], 5, G2); }
  // Rosenbeete der Sorten in vier Reihen am Rasen
  let q = 0; for (const [z, x0, x1] of [[-403, 1985.8, 2025], [-400.2, 1985.8, 2025], [-403.8, 2045.4, 2087], [-401.2, 2045.4, 2087], [-375.6, 1981, 2025], [-373, 1981, 2025], [-376.8, 2042, 2087], [-374.2, 2042, 2087]]) for (let x = x0; x < x1; x += 2.86) beet(k, vier(x, x + 1.55, z - .6, z + .6), .4, BUNT[(q++ * 5 + (q / 7 | 0)) % 6], 7);
  // Rosendom: Eisenrippen mit Kletterrosen, 5,8 m hoch, rund 9 m breit
  const [dx, dz] = rl([2065.9, -333.6]), dy = k.H(dx, dz), PR = [[4.3, 0], [4.3, 2.5], [3.9, 3.6], [3.1, 4.6], [2.1, 5.3], [1, 5.7], [.35, 5.8]], n = k.hi ? 20 : 10, EI = 0x3c453f;
  const punkt = (a, [r, h]) => [dx + cos(a) * r, dy + h, dz + sin(a) * r], offen = a => Math.min(...[0, 1, 2, 3].map(m => Math.abs(Math.atan2(sin(a - m * PI / 2), cos(a - m * PI / 2))))) < .3;
  for (let i = 0; i < n; i++) { const a = (i + .5) * 2 * PI / n; k.set(EI); PR.forEach((p, j) => { if (j && !(j === 1 && offen(a))) k.rod(punkt(a, PR[j - 1]), punkt(a, p), .035, 5); });
    if (!offen(a)) kern(k, punkt(a, [4.3, 0]), punkt(a, [4.25, 2.7]), .24), kern(k, punkt(a, [4.25, 2.6]), punkt(a, [3.7, 3.9]), .2);
    if (!offen(a)) for (let j = 0; j < (k.hi ? 9 : 4); j++) { const h = j * (k.hi ? .42 : .9), r = h < 2.5 ? 4.3 : 4.3 - (h - 2.5) * .36; ranke(k, dx + cos(a) * r, dy + h + .2, dz + sin(a) * r, .42, i * 9 + j); } else for (const h of [2.6, 3]) ranke(k, dx + cos(a) * 4.2, dy + h, dz + sin(a) * 4.2, .4, i * 9 + h); if (i % 2) for (const h of [3.7, 4.3]) ranke(k, ...((p => [p[0], p[1], p[2]])(punkt(a, [h < 4 ? 3.8 : 3.35, h]))), .34, i + h); }
  k.set(EI); for (const j of [1, 2, 3, 4, 5]) for (let i = 0; i < n; i++) k.rod(punkt(i * 2 * PI / n, PR[j]), punkt((i + 1) * 2 * PI / n, PR[j]), .022, 4); k.ball(dx, dy + 5.86, dz, .2, 8);
  // Laubengänge in Kreuzform, 2,6 m hoch, Joche von 4 m
  const gang = (A, B, w) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), N = Math.round(L / 4), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], p = (s, t) => { const x = A[0] + u[0] * s - u[1] * t, z = A[1] + u[1] * s + u[0] * t; return [x, k.H(x, z), z]; }, H = 2.45, oben = ([x, y, z], h) => [x, y + h, z];
    for (let i = 0; i <= N; i++) { const s = i * L / N; for (const t of [-1, 1]) { const f = p(s, t * w / 2); k.set(0x8d8578); k.box(f[0] - .13, f[1] - .2, f[2] - .13, f[0] + .13, f[1] + H, f[2] + .13); kern(k, [f[0], f[1] + .5 + zf(i, t + 3) * .8, f[2]], oben(f, H + .1), .24); for (let j = 0; j < (k.hi ? 7 : 3); j++) ranke(k, f[0], f[1] + .3 + j * (k.hi ? .36 : .85), f[2], .34, i * 31 + j * 7 + t); if (i < N) { const g = p(s + L / N, t * w / 2); k.set(0x4f4438); k.rod(oben(f, H + .06), oben(g, H + .06), .07, 4); kern(k, oben(f, H + .12), oben(mix3(f, g, .3 + zf(i, t) * .5), H + .1), .17); for (let j = 1; j < (k.hi ? 7 : 3); j++) { const m = j / (k.hi ? 7 : 3); if (zf(i * 7 + j, t) < .72) ranke(k, f[0] + (g[0] - f[0]) * m, f[1] + (g[1] - f[1]) * m + H + .08, f[2] + (g[2] - f[2]) * m, .3, i * 13 + j + t); } } }
      for (let j = 0; j < (i < N ? (k.hi ? 4 : 2) : 1); j++) { const q = s + j * L / N / (k.hi ? 4 : 2), a = p(q, -w / 2 - .3), b = p(q, w / 2 + .3); k.set(0x5a4d3f); k.rod(oben(a, H + .17), oben(b, H + .17), .05, 4); } } };
  gang(rl([2066.2, -360.6]), rl([2066.2, -338.6]), 3); gang(rl([2066.2, -328.6]), rl([2066.2, -306]), 3); gang(rl([2041, -333]), rl([2060.9, -333.2]), 3.2); gang(rl([2070.9, -333.4]), rl([2093.4, -333.6]), 3.2);
  // Eibenrondell in der Mittelachse, 3,4 m hoch, Durchgang in Nord Süd Richtung
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = -1.15 + i * 2.3 / 6, [x, z] = rl([2033.3 + s * cos(a) * 3.1, -346.6 + sin(a) * 3.1]); laub(k, x, z, [[.95, 0], [1.05, 1.2], [1, 2.6], [.7, 3.2], [0, 3.5]], 12, .05, 0x2c4422, EIBE); }
  // Rosenlaube im Westen: Halbkreis, 2,8 m hoch, Säule in der Mitte
  for (let i = 0; i <= 14; i++) { const a = PI + .25 + i * (PI - .5) / 14, [x, z] = rl([1990.5 + cos(a) * 4.4, -356.6 + sin(a) * 4.4]), y = k.H(x, z); k.set(EI); k.rod([x, y, z], [x, y + 2.6, z], .04, 5); for (let j = 0; j < (k.hi ? 8 : 4); j++) ranke(k, x, y + .3 + j * (k.hi ? .33 : .7), z, .46, i * 17 + j); }
  { const [x, z] = rl([1990.8, -356.8]), y = k.H(x, z); k.set(0xb3a995); k.lathe(x, z, [[.42, y], [.42, y + .14], [.24, y + .2], [.18, y + .8], [.34, y + .92], [.42, y + 1.02], [0, y + .98]], 14); }
  // weiße Bänke mit Blick auf den Rasen, runde Steinbank im Osten
  for (const X of [1981.5, 1990, 2008.8, 2017.2, 2047.5, 2056.2, 2074.3, 2083.3]) { const [x, z] = rl([X, -368.8]); k.push().move(x, k.H(x, z), z); k.set(0xe9e7e0); for (let i = 0; i < 4; i++) k.box(-1.15, .43, -.3 + i * .14, 1.15, .47, -.19 + i * .14); for (let i = 0; i < 3; i++) k.box(-1.15, .58 + i * .15, .27, 1.15, .69 + i * .15, .31); for (const s of [-1.05, 0, 1.05]) { k.box(s - .04, 0, .24, s + .04, 1, .3); k.box(s - .04, 0, -.3, s + .04, .43, -.24); k.box(s - .04, .38, -.3, s + .04, .43, .3); } for (const s of [-1.12, 1.12]) k.box(s - .04, .6, -.32, s + .04, .65, .28); k.pop(); }
  k.set(0xd6d1c5); zug(k, Array.from({ length: 13 }, (_, i) => { const a = -PI / 2 + .2 + i * (PI - .4) / 12; return rl([2089.4 + cos(a) * 3.8, -389.1 + sin(a) * 3.8]); }), .55, .46); { const [x, z] = rl([2089, -389.1]), y = k.H(x, z); k.set(0xa89f90); k.lathe(x, z, [[2.1, y - .1], [2.1, y + .09], [.5, y + .1], [.28, y + .3], [.24, y + .75], [.44, y + .85], [.44, y + .95], [0, y + .96]], 20); }
} };
// Blüte aus zwei gekreuzten Schalen
function stern(k, x, y, z, e, a) { for (const g of [0, 1.57]) { const c = cos(a + g) * e, s = sin(a + g) * e; k.face([[x - c, y + e * .7, z - s], [x + s * .8, y - e * .5, z - c * .8], [x + c, y + e * .7, z + s], [x - s * .8, y + e * .5, z + c * .8]]); } }
function ranke(k, x, y, z, r, s) { const n = k.hi ? (k.lite ? 6 : 30) : 4, e = k.hi ? (k.lite ? .28 : .17) : .36; for (let i = 0; i < n; i++) { const a = zf(s, i) * 6.283, b = zf(i, s) * 2 - 1, d = r * (.5 + .4 * zf(s + 3, i)); blatt(k, x + cos(a) * d, y + b * r * .7, z + sin(a) * d, e, i * 2.9 + s * 7.3); }
  const m = k.hi ? (k.lite ? 1 : 3) : 0; k.set([0xc9667c, 0xe6d2d4, 0xb03a50][Math.floor(zf(s, 8) * 3)]); for (let i = 0; i < m; i++) { const a = zf(s + 2, i) * 6.283; stern(k, x + cos(a) * r * .85, y + (zf(i, s + 7) - .5) * r, z + sin(a) * r * .85, .05, a); } }
const OR = [161, 1697];
V.orangerieeiben = { ids: [], frei: 1, c: OR, ang: 0, door: [0, 0], foot: rect(-20, -34, 20, 34), build(k) { for (const [x, z] of [[143.8, 1666], [153.6, 1665.6], [168.1, 1665.2], [177.4, 1665.4], [145.7, 1728.4], [155, 1728.2], [169.4, 1728], [178.8, 1727.8]]) laub(k, x - OR[0], z - OR[1], [[1.75, 0], [2.1, .5], [2.2, 1.05], [2.1, 1.6], [1.85, 2.15], [1.45, 2.65], [.95, 3.05], [.45, 3.28], [0, 3.35]], 24, .03, 0x2c4422, EIBE); } };

/* ---------- Großer Woog: Stege, Sprungturm, Bootsanleger und Badeinsel. Lage nach Luftbild DOP20, Höhen nach Laserscan, Turm nach Foto ---------- */
const BET = 0xada594, BETD = 0x8d877a, deck = (k, P, y0, y1, f = BET) => { if (P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0) P = P.slice().reverse(); const T0 = f === BET ? T.PAVE : 0; k.set(f, T0); k.face(P.map(([x, z]) => [x, y1, z])); k.set(BETD); P.forEach((a, i) => { const b = P[(i + 1) % P.length]; k.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); }); k.set(0x4a463e); k.face(P.slice().reverse().map(([x, z]) => [x, y0, z])); };
const pfahl = (k, a, b, w, y, e = 5) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / (k.hi ? e : e * 2))), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; k.set(0x5f5a50); for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const x = a[0] + u[0] * L * i / n - u[1] * w * s, z = a[1] + u[1] * L * i / n + u[0] * w * s; k.box(x - .14, -.5, z - .14, x + .14, y, z + .14); } };
const reling = (k, P, y, h = 1, zu = false) => { k.set(0xc9ccca); const Q = zu ? [...P, P[0]] : P; for (let i = 0; i + 1 < Q.length; i++) { const [a, b] = [Q[i], Q[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.1)); for (const q of k.hi ? [.35, .68, 1] : [1]) k.rod([a[0], y + h * q, a[1]], [b[0], y + h * q, b[1]], .022, 5); for (let j = 0; j <= n; j++) { const p = mix(a, b, j / n); k.rod([p[0], y, p[1]], [p[0], y + h, p[1]], .022, 5); } } };
const leine = (k, P, ab = 1.3) => { for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); k.set(0xb9b4a6); k.rod([a[0], .05, a[1]], [b[0], .05, b[1]], .03, 4); if (k.hi && !k.lite) for (let j = 0; j < L / ab; j++) { const p = mix(a, b, j * ab / L); k.set(j % 6 ? 0xe6e4dc : 0xc8402c); k.ball(p[0], .07, p[1], .13, 6); } } };
const boje = (k, x, z) => { k.set(0xd0442c); k.ball(x, .12, z, .28, 10); };
const boot = (k, x, z, a, f, L = 3.8) => { k.push().move(x, 0, z).rotY(a); const b = .72, R = [[-L / 2, -b * .75], [L * .2, -b], [L / 2, 0], [L * .2, b], [-L / 2, b * .75]], U = R.map(([p, q]) => [p * .86, q * .6]); R.forEach((p, i) => { const j = (i + 1) % 5, q = R[j]; k.set(f); k.quad([U[i][0], -.1, U[i][1]], [U[j][0], -.1, U[j][1]], [q[0], .42, q[1]], [p[0], .42, p[1]]); }); k.set(0x9a7a54); k.face(U.slice().reverse().map(([p, q]) => [p, .1, q])); for (const s of [-.9, .3]) k.box(s, .28, -b * .8, s + .28, .33, b * .8); k.pop(); };
const WO = [1229, 12], wo = ([x, z]) => [x - WO[0], z - WO[1]];
V.woog = { ids: [], frei: 1, c: WO, ang: 0, door: [0, 0], foot: rect(-32, -108, 50, 80), build(k) {
  const y0 = .3, y1 = .6, W = L => L.map(wo), rand = P => P.slice(0, -1).forEach((a, i) => pfahl(k, a, P[i + 1], 1, .32));
  // Längssteg mit zwei Querstegen, sie trennen die Schwimmbecken ab
  for (const P of [[[1220.6, -47], [1222.3, -47.2], [1229, -7.6], [1226.3, -7.2]], [[1226.3, -7.2], [1229, -7.6], [1238.8, 47.6], [1242.6, 68], [1238.6, 68.7], [1235.2, 47.9]], [[1203.2, -2.6], [1226.8, -6.1], [1227.4, -3], [1209.5, -.2], [1203.6, -.1]], [[1216, 49.6], [1235.1, 46.1], [1235.7, 49.4], [1216.8, 53]],
    [[1219, 71.6], [1238.6, 68.6], [1242.6, 68], [1242.8, 72], [1229.5, 74.6], [1229.5, 78], [1212, 80.5], [1212, 77.4], [1219.4, 75.4]], [[1217, 80], [1220.2, 79.4], [1221.8, 87.6], [1219, 88]]]) deck(k, W(P), y0, y1);
  rand(W([[1221.4, -46], [1227.6, -7.4], [1237, 48], [1240.4, 69]])); rand(W([[1205, -1.5], [1226, -4.6]])); rand(W([[1217, 51.2], [1234, 48]])); rand(W([[1221, 73.4], [1241, 70.2]]));
  // Uferweg am Westdamm mit Geländer
  const U = W([[1198.6, -43], [1200.4, -30], [1203.4, -9], [1205.6, 6], [1208.4, 21], [1211.4, 36], [1215.8, 52], [1219.2, 73]]), vers = (P, o) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * o, p[1] + (b[0] - a[0]) / l * o]; }), A = vers(U, -2.7), B = vers(U, 1.3);
  for (let i = 0; i + 1 < U.length; i++) deck(k, [A[i], A[i + 1], B[i + 1], B[i]], -.4, .66); if (k.hi) for (const [i, a, b] of [[1, .2, .8], [3, .1, .7], [4, .3, .9], [5, .2, .7]]) reling(k, [mix(A[i], A[i + 1], a), mix(A[i], A[i + 1], b)], .66, .9);
  // Sprungturm: Schaft und Plattformen auf 3, 5, 7,5 und 10 m
  { const o = (x, z) => wo([x, z]), kasten = (x0, z0, x1, z1, a, b, f) => { const p = o(x0, z0), q = o(x1, z1); k.set(f ?? 0x96907f); k.box(p[0], a, p[1], q[0], b, q[1]); }, platte = (x0, z0, x1, z1, y, r) => { kasten(x0, z0, x1, z1, y - .16, y, 0xa39d8f); kasten(x0 + .35, z0 + .5, x1 - .35, z1 - .4, y - .42, y - .16, 0x7d7768); if (r) reling(k, r.map(p => o(...p)), y, 1.05); };
    kasten(1228.7, 70.7, 1229.3, 73.3, .5, 9.5); kasten(1230.2, 70.9, 1230.8, 73.3, .5, 9.5); kasten(1229.3, 71.6, 1230.2, 72.2, .5, 9.5, 0x6f6a5e);
    platte(1227.9, 66.8, 1231.4, 75.2, 9.9, [[1228, 66.9], [1228, 75.1], [1231.3, 75.1], [1231.3, 66.9]]); platte(1228.4, 73.2, 1231.2, 76, 7.3, [[1228.5, 73.3], [1228.5, 75.9], [1231.1, 75.9], [1231.1, 73.3]]); platte(1226.8, 69.2, 1232.4, 74.2, 5, [[1226.9, 69.3], [1226.9, 74.1], [1232.3, 74.1], [1232.3, 69.3]]); platte(1228.4, 73.2, 1231.4, 75.8, 2.9, [[1228.5, 73.3], [1228.5, 75.7], [1231.3, 75.7]]);
    if (k.hi) for (const [x, a, b, z0, z1] of [[1228.9, .6, 2.9, 77.2, 75.8], [1230.8, 2.9, 5, 75.4, 74.2], [1228.9, 5, 7.3, 74.1, 73.3], [1230.7, 7.3, 9.9, 75.8, 75.1]]) { const p = o(x, z0), q = o(x, z1); k.set(0xc9ccca); for (const s of [-.28, .28]) k.rod([p[0] + s, a, p[1]], [q[0] + s, b + .6, q[1]], .03, 5); const n = 8; for (let i = 1; i <= n; i++) { const t = i / (n + 1); k.rod([p[0] - .28, a + (b - a) * t, p[1] + (q[1] - p[1]) * t], [p[0] + .28, a + (b - a) * t, p[1] + (q[1] - p[1]) * t], .02, 4); } }
    // einzelnes Sprungbrett östlich des Turms
    kasten(1234.2, 71.2, 1234.6, 71.9, .5, 3); kasten(1233.7, 69.2, 1235.1, 73, 3, 3.12, 0xb9b5aa); kasten(1234.15, 66.4, 1234.65, 69.3, 3.05, 3.11, 0xd8d6cd); reling(k, [[1233.8, 70], [1233.8, 72.9], [1235, 72.9], [1235, 70]].map(p => o(...p)), 3.12, .95); }
  // Anleger am Bootshaus mit Ruderbooten
  for (const P of [[[1243.8, -74.2], [1245.8, -75.6], [1257.6, -59.8], [1259.2, -58], [1257.2, -55.4], [1254.6, -57.6]], [[1260.6, -89], [1262.8, -90.6], [1274, -77.2], [1275.8, -78.2], [1277.6, -75.4], [1274.8, -72.4], [1272.6, -74.6]], [[1241, -72.6], [1262.4, -94.6], [1265, -92], [1243.6, -70.8]]]) deck(k, W(P), .45, .76);
  rand(W([[1245, -74], [1256, -59]])); rand(W([[1262, -89], [1274, -75.5]]));
  [[1267.6, -90, .75, 0xe9e6dc], [1269.2, -87.4, .8, 0xc4552f], [1272.2, -85.4, .7, 0xe9e6dc], [1275.4, -83, .75, 0x3f6f8f], [1262.4, -82.6, .85, 0xb98a4a]].forEach(([x, z, a, f]) => boot(k, ...wo([x, z]), a + (x < 1265 ? PI : 0), f));
  leine(k, W([[1222.2, -46.8], [1246.5, -67.5]])); leine(k, W([[1242.7, 72], [1245.6, 96], [1249, 119]])); for (const p of [[1242.6, -25.4], [1250.2, 8], [1257, 48.5], [1266.6, 92.4], [1289, -49]]) boje(k, ...wo(p));
  { const [x, z] = wo([1221.4, 24.6]); k.set(0xcfd4d4); k.box(x - 1.7, -.1, z - .9, x + 1.7, .26, z + .9); }
} };
const WI = [1428, 20], wi = ([x, z]) => [x - WI[0], z - WI[1]];
V.wooginsel = { ids: [], frei: 1, c: WI, ang: 0, door: [0, 0], foot: rect(-60, -62, 60, 70), build(k) { const W = L => L.map(wi);
  // befestigte Kante der Insel und des Ostufers
  const kante = (P, w = .4, h = .42) => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2]; deck(k, [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], -.4, h, 0xb1ab9c); } };
  kante(W([[1417, -39], [1412.4, -38], [1411.7, -10], [1411.6, 27]])); kante(W([[1411.5, 43.5], [1410.6, 62], [1412.6, 66.5], [1421.6, 71.6], [1433, 76.4], [1443, 79], [1448.6, 77], [1450, 74]])); kante(W([[1450.4, -31.5], [1446, -26], [1444.2, -18], [1444, 4], [1446.4, 12], [1448.6, 20]]), 1, .5);
  deck(k, W([[1411.6, 26.8], [1417, 26.8], [1423.6, 26.8], [1423.6, 37], [1417.4, 37], [1417.4, 31.8], [1411.6, 31.8]]), -.4, .44); deck(k, W([[1408.4, 31.2], [1416, 31.7], [1415.9, 32.7], [1408.3, 32.2]]), .3, .56); deck(k, W([[1423, 29.6], [1432, 29.8], [1440, 28.6], [1440.2, 30.4], [1432, 31.8], [1423, 31.6]]), .1, .47);
  // Rutsche mit Treppe, Edelstahl
  { const [x, z] = wi([1409, 42.2]); for (const s of [-.62, .62]) { const L = [[0, .5], [1.6, .55], [3.2, 1.1], [5.4, 2.1], [7, 2.6], [8.2, 2.65]]; for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]]; k.set(0xc3c8ca); k.face([[x + a[0], a[1], z + s + .52], [x + b[0], b[1], z + s + .52], [x + b[0], b[1], z + s - .52], [x + a[0], a[1], z + s - .52]]); for (const q of [-.55, .55]) { k.set(0xaab0b2); k.quad([x + a[0], a[1] - .06, z + s + q], [x + b[0], b[1] - .06, z + s + q], [x + b[0], b[1] + .32, z + s + q], [x + a[0], a[1] + .32, z + s + q]); } } }
    k.set(0x9da3a5); for (const X of [3.4, 7, 8.3]) for (const s of [-1.1, 1.1]) k.rod([x + X, 0, z + s], [x + X, X > 5 ? 3.5 : 1.2, z + s], .05, 6); k.box(x + 7.9, 2.5, z - 1.15, x + 9, 2.6, z + 1.15); for (let i = 0; i < 9; i++) k.box(x + 9 + i * .27, 2.32 - i * .22, z - .5, x + 9.3 + i * .27, 2.37 - i * .22, z + .5); for (const s of [-.55, .55]) k.rod([x + 9, 3.4, z + s], [x + 11.4, 1.3, z + s], .03, 5); }
  deck(k, W([[1474, 86.4], [1479.2, 80], [1483, 81.2], [1476.6, 90]]), .1, .5, 0xd6d5ce);
  leine(k, W([[1412, -31], [1398, -20], [1381, -5], [1375, 15], [1373.6, 28], [1378, 47], [1390, 63], [1404, 71], [1421, 71.4]]), 1.8);
  // Badefloß aus Holz
  { const [x, z] = wi([1295.5, 75.5]); k.push().move(x, 0, z).rotY(.1); k.set(0x9a6b48); for (let i = 0; i < 12; i++) k.box(-3.5, .26, -3 + i * .5, 3.5, .36, -2.56 + i * .5); k.set(0x4d5560); for (const s of [-2.4, 0, 2.4]) k.box(s - .35, -.2, -2.8, s + .35, .26, 2.8); k.pop(); }
  { const p = wi([1490, -82]), y = k.H(...p); k.set(0x8b8f90); for (const s of [-4.6, 4.6]) k.rod([p[0] + s, y - .2, p[1] + s * .2], [p[0] + s, y + 2.5, p[1] + s * .2], .05, 6); k.set(0xe8e6dd); for (const h of [1.5, 1.75, 2, 2.25, 2.43]) k.rod([p[0] - 4.6, y + h, p[1] - .92], [p[0] + 4.6, y + h, p[1] + .92], h > 2.4 ? .035 : .012, 4); }
} };
// Herrngarten: rundes Becken mit niedrigem Steinrand und Fontäne, 13,6 m breit im Luftbild
V.herrngartenbrunnen = { ids: [], frei: 1, c: [213.4, -347.8], ang: 0, door: [0, 7.5], foot: nr(16, 7.4), build(k) { const n = k.hi ? 56 : 20, y = Math.max(...nr(8, 7).map(p => k.H(...p))); k.set(0xb9b2a2); k.lathe(0, 0, [[7.1, y - .8], [7.1, y + .26], [6.55, y + .28], [6.5, y + .05]], n); wasser(k, 0, 0, 6.55, y + .13, 40); k.set(0x8d877a); k.lathe(0, 0, [[.5, y], [.5, y + .2], [.12, y + .24], [.1, y + .4], [0, y + .4]], 12); strahl(k, 0, 0, y + .35, 2.6, .035); } };
Object.assign(TXT_V, {
  buechnerplatz: ['Georg-Büchner-Platz', 'Neun runde Betonschirme und geschwungene Mauern rahmen den Platz vor dem Staatstheater. Die Bronzescheibe Grande Disco von Arnaldo Pomodoro erinnert an Georg Büchner.'],
  ludwig4: ['Reiterstandbild Ludwig IV.', 'Das Bronzestandbild auf dem Friedensplatz zeigt Großherzog Ludwig IV. zu Pferd.'],
  leibgardisten: ['Leibgardistendenkmal', 'Der verwundete Löwe aus Bronze erinnert an die Gefallenen des Leibgarde Regiments.'],
  bismarckbrunnen: ['Bismarckbrunnen', 'Auf dem Ludwigsplatz steht Otto von Bismarck aus Stein über zwei Brunnenbecken.'],
  alice: ['Alice Denkmal', 'Der Obelisk von Ludwig Habich und Adolf Zeller aus dem Jahr 1902 erinnert an Großherzogin Alice.'],
  dragoner: ['Dragonerdenkmal', 'Zwei Säulen mit Reitern aus Bronze rahmen eine Mauer mit Feuerschale.'],
  merckstele: ['Merck Stele', 'Die Stele im Herrngarten erinnert an den Schriftsteller Johann Heinrich Merck.'],
  niebergall: ['Niebergall Denkmal', 'Das Standbild auf dem Wilhelminenplatz zeigt den Mundartdichter Ernst Elias Niebergall.'],
  liebig: ['Liebig Denkmal', 'Das Denkmal am Luisenplatz erinnert an den in Darmstadt geborenen Chemiker Justus von Liebig.'],
  berserker: ['Berserker', 'Bronzefigur von Waldemar Grzimek aus den Jahren 1976 bis 1979 am Marktplatz.'],
  datterich: ['Datterich Brunnen', 'Die Figuren auf dem Beckenrand stammen aus der Lokalposse Datterich von Ernst Elias Niebergall.'],
  niebergallbrunnen: ['Niebergall Brunnen', 'Pfeiler aus Stein mit Figurenrelief und rundem Becken in der Großen Bachgasse.'],
  stadtkirchbrunnen: ['Löwenbrunnen an der Stadtkirche', 'Ein liegender Löwe wacht über drei Schalen aus rotem Sandstein.'],
  ernstludwigbrunnen: ['Ernst Ludwig Brunnen', 'Gestuftes Becken vor einer halbrunden Reliefmauer unterhalb der Mathildenhöhe.'],
  friedensplatz: ['Friedensplatz', 'Zwischen Schloss und Landesmuseum stehen neun Tröge aus Beton mit Gräsern und jungen Bäumen.'],
  woog: ['Großer Woog, Stege und Sprungturm', 'Naturfreibad mitten in der Stadt. Vom Betonturm springt man aus bis zu zehn Metern.'],
  wooginsel: ['Badeinsel im Großen Woog', 'Liegewiese mit Rutsche, über eine kleine Brücke erreichbar.'],
  herrngartenbrunnen: ['Fontäne im Herrngarten', 'Großes rundes Becken am Weg zum Landesmuseum.'],
  rosarium: ['Rosarium auf der Rosenhöhe', 'Rosenbeete in Rot und Weiß, Laubengänge und der Rosendom, angelegt für Großherzog Ernst Ludwig.'],
  orangerieeiben: ['Orangeriegarten', 'Acht geschnittene Eiben rahmen die Mittelachse vor der Orangerie.'],
  wilhelminenplatz: ['Wilhelminenplatz', 'Wege aus dunklem und hellem Kleinpflaster führen vom Alice Denkmal nach Süden.'],
  kennedyplatz: ['Kennedyplatz', 'Rundes Becken mit Rand aus rotem Sandstein und hoher Fontäne.'],
  vogler: ['Abt Vogler Denkmal', 'Büste des Komponisten Georg Joseph Vogler auf einem Sockel mit Eisengitter.'],
  hartig: ['Hartig Denkmal', 'Der Obelisk im Wald erinnert an den Forstwissenschaftler Georg Ludwig Hartig.'],
  da_buchstaben: ['DA', 'Bepflanzte Buchstaben aus rostigem Stahl mit dem Autokennzeichen der Stadt.'],
  stadtkapelle: ['Ruine der Stadtkapelle', 'Die Mauern der im Krieg zerstörten Kapelle stehen heute als Mahnmal am Kapellplatz.'],
});
// runde Hindernisse x, z, Radius
export const SOLIDS_P = [[213.4, -347.8, 7.1], [1229.8, 72.2, 1.6], [1234.4, 71.5, .5], [1414, 42.2, 2.5], [1418.5, 42.2, 2.2], ...[[143.8, 1666], [153.6, 1665.6], [168.1, 1665.2], [177.4, 1665.4], [145.7, 1728.4], [155, 1728.2], [169.4, 1728], [178.8, 1727.8]].map(p => [...p, 2.1]), [1990.8, -356.8, .5], [2089, -389.1, 2.1], ...PILZE.map(p => [...p, 2.75]), [21.2, 444.5, 1.2], [189.7, -72.4, 1.2], [189.9, -70.6, 1.2], [215.5, -149.2, 1.9], [225.2, 230.8, 5], [55.2, 415.6, 4.2], [-634.4, 293.4, 1], [-632.4, 292.8, 1], [-630.8, 292.3, 1], [-629.2, 291.8, 1], [-627.6, 291.3, 1], [-625.6, 290.6, 1], [65.6, -567.6, .7], [64.6, 469, .8], ...TROEGE.map(p => [...p, 2.35]), [-462.3, 73.4, 3.85], [-463.2, 61.5, .9], [-467, 55.6, .9], [-466.5, 53.6, .9], [-40.6, -181.8, 2], [2446.8, -1998.7, 1.4], [178, 241.6, .7], [179.6, 241.2, .7], [50.4, -40.2, 1.3], [245.5, 15.6, .6], [491.2, 54.3, 2.1], [501.7, 164, .6], [500.5, 164, .95], [349.9, 191.4, 1.9],
  ...KAPELLE.slice(0, -1).flatMap((a, i) => { const b = KAPELLE[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .7); return Array.from({ length: n }, (_, j) => [a[0] + (b[0] - a[0]) * (j + .5) / n, a[1] + (b[1] - a[1]) * (j + .5) / n, .55]); })];
// hier zeichnet street.js die einfachen Mauern nicht: x0, z0, x1, z1
export const WEG_MAUER = [[-66, 426, 41, 500], [519, 288, 556, 318], [-43.5, -181.5, -36.5, -174.5]];
/* <<< PLAETZE2 */
/* >>> MATHILDE */
export { plastik as PLASTIK, strahl as STRAHL };
/* <<< MATHILDE */
