// Oberwaldhaus und Steinbrücker Teich: Spielplatz, Bootsverleih, Steg, Minigolf, Ponyhütte, Zelte am Forsthaus, Biergarten.
// Paket werkstatt/oberwald, dort steht, was gemessen und was geschätzt ist. Alle Lagen in Weltmetern (x Ost, z Süd), Höhen über dem Boden
import { T } from './landmarks_kit.js';
const { abs, cos, sin, PI, atan2, hypot, max, min, round } = Math;
const ROB = 0xab9170, ROBD = 0x85705a, GRAUHOLZ = 0xa79c8b, BRETT = [0xb69a75, T.ASHLAR, 1, 255], BRAUN = [0x5f4d3e, T.ASHLAR, 1, 255], SEIL = 0x3a3f45, ROT = 0xd2492f, STAHL = [0xc4c9cc, T.METALL, 20, 10], WEISS = 0xf3f1ea, ZROT = 0xc9443c, STEIN = [0xbcae97, T.STEIN], BETON = [0xc3c0b8, T.STEIN];
const LICHT = 0xf6f3ea, giebel = (k, ...a) => { const s = k.state; k.set(...a); const r = k.state; k.restore(s); return r; }; // Material für Giebelflächen
const bau = (c, foot, door, f, o = {}) => ({ ids: [], frei: 1, c, ang: 0, door: [door[0] - c[0], door[1] - c[1]], foot: foot.map(p => [p[0] - c[0], p[1] - c[1]]), ...o, build(k) { const H = (x, z) => k.H(x - c[0], z - c[1]); k.push().move(-c[0], 0, -c[1]); f(k, H, k.hi && !k.lite); k.pop(); } });
const eck = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const bei = (k, x, y, z, a, f) => { k.push().move(x, y, z).rotY(a); f(k); k.pop(); };
const richt = (a, b) => atan2(-(b[1] - a[1]), b[0] - a[0]);
const n6 = (k, a, b = 4) => k.hi ? (k.lite ? min(a, 5) : a) : min(b, 4);
// Rundholz. In der einfachen Fassung zwei gekreuzte Streifen statt einer Röhre
const stange = (k, a, b, r, r1 = r) => { if (k.hi) return k.rod(a, b, r, n6(k, 7), r1); const d = b.map((v, i) => v - a[i]), l = hypot(...d) || 1, steil = abs(d[1]) > .8 * l, p = steil ? [1, 0, 0] : [-d[2] / hypot(d[0], d[2]), 0, d[0] / hypot(d[0], d[2])], q = steil ? [0, 0, 1] : [0, 1, 0]; for (const v of [p, q]) { const o = (P, s, R) => P.map((c, i) => c + v[i] * s * R); k.quad(o(a, -1, r), o(b, -1, r1), o(b, 1, r1), o(a, 1, r)); } };
const zug = (k, P, r) => { for (let i = 0; i + 1 < P.length; i++) stange(k, P[i], P[i + 1], r); };
const kreis = (x, z, r, n, a0 = 0) => Array.from({ length: n }, (_, i) => [x + cos(a0 + i / n * 2 * PI) * r, z + sin(a0 + i / n * 2 * PI) * r]);
// Netz aus Seilen zwischen vier Eckpunkten
function netz(k, A, B, C, D, n, m, r = .012) { if (!k.hi) { n = 2; m = 2; r = .03; } else if (k.lite) { n = max(2, round(n / 2)); m = max(2, round(m / 2)); r *= 1.6; } const L = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t); k.set(SEIL); for (let i = 0; i <= n; i++) k.rod(L(A, B, i / n), L(D, C, i / n), r, 3, r, false); for (let j = 0; j <= m; j++) k.rod(L(A, D, j / m), L(B, C, j / m), r, 3, r, false); }
// Tisch mit zwei Bänken, Länge l entlang x
function tisch(k, fein, l = 2, farbe = GRAUHOLZ, lehne) { if (lehne && k.hi) { k.set(farbe); for (const s of [-1, 1]) { for (const y of fein ? [.62, .8] : [.68]) k.box(-l / 2, y, s * .93 - .02, l / 2, y + (fein ? .11 : .26), s * .93 + .02, ''); for (const x of [-l * .42, l * .42]) k.box(x - .03, 0, s * .9 - .03, x + .03, .9, s * .9 + .03, 'y'); } } k.set(farbe); k.box(-l / 2, .7, -.36, l / 2, .76, .36); for (const s of [-1, 1]) k.box(-l / 2, .42, s * .72 - .14, l / 2, .47, s * .72 + .14); if (k.hi) for (const x of [-l * .36, l * .36]) { if (fein) { k.box(x - .04, .36, -.8, x + .04, .42, .8, ''); for (const s of [-1, 1]) stange(k, [x, 0, s * .62], [x, .7, s * .2], .035); } else { k.box(x - .05, 0, -.07, x + .05, .7, .07, 'yY'); k.box(x - .04, .36, -.8, x + .04, .42, .8, 'xX'); for (const s of [-1, 1]) k.box(x - .04, 0, s * .66 - .05, x + .04, .4, s * .66 + .05, 'yY'); } } }
function schirm(k, r, y, h, farbe, lampen) { k.set(0x4a4744); k.cyl(0, 0, .035, 0, y + h, 6, false); k.set(farbe); const E = [[-r, -r], [-r, r], [r, r], [r, -r]]; E.forEach((p, i) => { const q = E[(i + 1) % 4]; k.face([[p[0], y, p[1]], [q[0], y, q[1]], [0, y + h, 0]]); if (k.hi) k.face([[p[0], y - .2, p[1]], [q[0], y - .2, q[1]], [q[0], y, q[1]], [p[0], y, p[1]]]); }); if (lampen) { k.set(LICHT); for (const x of [-.95, .95]) k.cyl(x, 0, .33, y + h * .52, y + h * .52 + .12, 10); } }
// Schaukel: Balken auf schrägen Böcken, S = Sitze als Anteil der Länge
function schaukel(k, H, a, b, h, boecke, S, seil = h - .5, r = .08, steil) {
  const w = hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / w, uz = (b[1] - a[1]) / w, y = max(H(...a), H(...b)) + h, p = (t, q, Y) => [a[0] + ux * w * t - uz * q, Y, a[1] + uz * w * t + ux * q];
  k.set(ROB); stange(k, p(-.03, 0, y), p(1.03, 0, y), r); for (const t of boecke) for (const s of [-1, 1]) { const f = p(t, s * h * (steil ? .1 : .33), 0); stange(k, [f[0], H(f[0], f[2]) - .1, f[2]], p(t, s * .03, y + .04), r, r * .85); }
  if (k.hi) for (const t of S) { const Y = y - seil, d = .24 / w; k.set(0x7d8286); for (const s of [-1, 1]) k.rod(p(t + s * d, 0, y), p(t + s * d, 0, Y), k.lite ? .018 : .011, 3, k.lite ? .018 : .011, false); k.set(0x26282a); const q = p(t, 0, Y); bei(k, q[0], q[1], q[2], richt(a, b), () => k.box(-.24, -.03, -.09, .24, .02, .09)); }
}

// ------------------------------------------------------------ Spielplatz
function fisch(k, l) { // geschnitzter Karpfen aus einem Stamm, Nase bei +x, Bauch auf y = 0
  k.set(0x86765f); const n = k.hi ? 7 : 4, s = k.hi ? (k.lite ? 7 : 10) : 5, R = t => .30 * sin(PI * min(1, t * .86 + .12)) ** .72, pr = []; for (let i = 0; i <= n; i++) { const t = i / n; pr.push([max(.05, R(t)) * l * .62, (t - .5) * l]); }
  k.push().move(0, l * .19, 0).rotZ(-PI / 2).scale(1, 1, .72); k.lathe(0, 0, [[0, pr[0][1]], ...pr, [0, pr[n][1]]], s); k.pop();
  k.set(0x75664f); const y = l * .19; k.shape([[-l * .46, y - .03], [-l * .72, y + l * .2], [-l * .62, y], [-l * .7, y - l * .15]], -.035, .035); k.shape([[l * .1, y + l * .17], [-.02 * l, y + l * .3], [-l * .25, y + l * .2], [-l * .28, y + l * .1]], -.03, .03);
  if (k.hi && !k.lite) { k.set(0x2a241d); for (const q of [-1, 1]) k.ball(l * .34, y + .05 * l, q * l * .115, .025 * l, 6); }
}
function dach(k, x0, z0, x1, z1, y, h, ov = .3) { k.roof(x0, z0, x1, z1, y, h, { ov, hip: 0, gable: giebel(k, ...BRETT) }); }
function spielplatz(k, H, fein) {
  const f = k.hi;
  // Lange Schaukelreihe
  schaukel(k, H, [3489.6, -1820], [3488.4, -1810.2], 2.7, [0, .333, .667, 1], [.1, .23, .44, .56, .77, .9], 2.15, .1, 1);
  // Kante aus Sandstein zwischen Sand und Weg, nach dem Luftbild
  k.set(...STEIN); const kante = (P, b, h) => { for (let i = 0; i + 1 < P.length; i++) { const [p, q] = [P[i], P[i + 1]], l = hypot(q[0] - p[0], q[1] - p[1]), n = fein ? max(1, round(l / 1.1)) : 1, a = richt(p, q); for (let j = 0; j < n; j++) { const t = (j + .5) / n, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t; bei(k, x, H(x, z), z, a, () => k.box(-l / n / 2 + (fein ? .025 : 0), -.2, -b / 2, l / n / 2 - (fein ? .025 : 0), h + (fein ? (j * 7 % 3) * .02 : 0), b / 2, 'y')); } } };
  kante([[3491.4, -1822.3], [3494.7, -1821.2], [3495.2, -1816.2], [3497.4, -1812.7], [3500.4, -1810.1], [3504.5, -1808.2], [3508.4, -1806.6]], .42, .34); kante([[3495.6, -1821.2], [3499.6, -1821.5], [3502.6, -1822.4]], .3, .22); kante([[3482, -1823], [3486.2, -1823.4], [3489.4, -1822.9], [3490.2, -1821]], .25, .2);
  // Holzfische
  for (const [x, z, a, l] of [[3493, -1817.2, 1.2, 2.5], [3494.6, -1812.6, .9, 1.8]]) bei(k, x, H(x, z) - .02, z, a, () => fisch(k, l));
  // Wippe und Federtiere
  { const x = 3482.7, z = -1819.4, y = H(x, z); bei(k, x, y, z, 1.1, () => { k.set(ROBD); k.cyl(0, 0, .13, -.1, .48, 7); k.set(ROB); k.push().move(0, .52, 0).rotZ(.13); stange(k, [-1.7, 0, 0], [1.7, 0, 0], .1); if (f) { k.set(0x55595c); for (const s of [-1.35, 1.35]) stange(k, [s, .3, -.22], [s, .3, .22], .02); } k.pop(); }); }
  // Wasserspiel: Pumpe, Wasserrad, Rinnen in Stufen, unterfahrbarer Tisch
  const Y = H(3504, -1818), rinne = (a, b, ya, yb) => { const l = hypot(b[0] - a[0], b[1] - a[1]); bei(k, a[0], Y + ya, a[1], richt(a, b), () => { k.push().rotZ(atan2(yb - ya, l)); k.set(ROB); k.box(0, -.08, -.2, l, 0, .2); for (const s of [-1, 1]) k.box(0, 0, s * .2 - .035, l, .13, s * .2 + .035, 'y'); k.set(0x7fa9b4, T.METALL, 40, 0); k.quad([.02, .05, .16], [l, .05, .16], [l, .05, -.16], [.02, .05, -.16]); k.pop(); k.set(ROBD); if (f) for (const t of [.15, .85]) for (const s of [-.17, .17]) stange(k, [l * t, -ya - .25, s * 1.3], [l * t, (yb - ya) * t - .05, s], .055); }); };
  rinne([3508.4, -1821.6], [3506, -1820.3], 1.05, .95); rinne([3505.8, -1820.2], [3504, -1818.4], .86, .74); rinne([3503.9, -1818.2], [3502.2, -1817.6], .7, .64);
  { k.set(0x2f5f8f); k.cyl(3508.8, -1821.9, .09, Y, Y + 1.55, 8); k.set(...STAHL); stange(k, [3508.8, Y + 1.45, -1821.9], [3509.6, Y + 1.72, -1822.3], .025); stange(k, [3508.8, Y + 1.25, -1821.9], [3508.35, Y + 1.16, -1821.62], .035); }
  bei(k, 3505.9, Y, -1820.25, richt([3508.4, -1821.6], [3506, -1820.3]), () => { k.set(ROBD); for (const s of [-.42, .42]) stange(k, [0, -.1, s], [0, 1.55, s], .07); stange(k, [0, 1.32, -.46], [0, 1.32, .46], .035); const n = f ? 8 : 4; for (let i = 0; i < n; i++) { k.push().move(0, 1.32, 0).rotZ(i / n * 2 * PI); k.set(ROB); k.box(-.02, 0, -.2, .02, .46, .2, 'y'); k.pop(); } if (f) { k.set(ROBD); for (const s of [-.21, .21]) for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, b = (i + 1) / 12 * 2 * PI; k.rod([cos(a) * .42, 1.32 + sin(a) * .42, s], [cos(b) * .42, 1.32 + sin(b) * .42, s], .022, 4, .022, false); } } });
  bei(k, 3501.2, Y, -1817.3, .3, () => { k.set(...STAHL); k.box(-.95, .72, -.6, .95, .78, .6); k.box(-.95, .78, -.6, .95, .88, -.55); k.box(-.95, .78, .55, .95, .88, .6); k.box(-.95, .78, -.55, -.9, .88, .55); k.set(0x7fa9b4, T.METALL, 40, 0); k.quad([-.9, .83, .55], [.95, .83, .55], [.95, .83, -.55], [-.9, .83, -.55]); k.set(0x8a9093); for (const x of [-.85, .85]) for (const z of [-.5, .5]) k.cyl(x, z, .04, -.1, .72, 6, false); });
  // Spielhaus mit rotem Dach, Brücke und Türmchen
  { const x = 3498.8, z = -1801, y = min(H(x, z), H(3499.8, -1805.2)), P = .95; bei(k, x, y, z, 1.32, () => {
    k.set(0xd8702f); for (const [a, b, h] of [[-1.15, -.95, 3], [1.15, -.95, 3], [1.15, .95, 3], [-1.15, .95, 3]]) stange(k, [a, -.3, b], [a * 1.02, h, b * 1.02], .1, .085); k.set(0x7d6f5f, T.ASHLAR, 1, 255); k.box(-1.15, P - .08, -.95, 1.15, P, .95); for (const [a, b] of [[[1.15, -.95], [-1.15, -.95]], [[-1.15, -.95], [-1.15, .95]], [[-1.15, .95], [1.15, .95]]]) k.wall(a, b, w => { k.box(.05, P, -.03, w - .05, P + .78, .03, 'y'); if (f) k.box(.05, P + 1.55, -.03, w - .05, P + 1.95, .03, ''); });
    k.set(0xd9643c, T.ASHLAR, 1, 255); dach(k, -1.15, -.95, 1.15, .95, 2.75, 1.25, .35);
    k.set(...STAHL); if (f) { const S = [[-1.2, P + .02], [-1.5, P + .02], [-2.9, .28], [-3.4, .22]]; for (let i = 0; i < 3; i++) { const [a, b] = [S[i], S[i + 1]]; k.quad([b[0], b[1], -.24], [b[0], b[1], .24], [a[0], a[1], .24], [a[0], a[1], -.24]); for (const s of [-.25, .25]) k.quad([b[0], b[1], s], [a[0], a[1], s], [a[0], a[1] + .16, s], [b[0], b[1] + .16, s]); } }
    // Hängebrücke zum zweiten Turm
    k.set(ROB); const n = fein ? 12 : 4; for (let i = 0; i < n; i++) { const t = (i + .5) / n, X = 1.2 + 2 * t, Yb = P - .05 + 4 * .16 * t * (t - 1); k.box(X - 1 / n * .85, Yb - .05, -.5, X + 1 / n * .85, Yb, .5); } k.set(SEIL); for (const s of [-.55, .55]) { k.rod([1.15, P + .85, s], [2.2, P + .72, s], .02, 4); k.rod([2.2, P + .72, s], [3.25, P + .85, s], .02, 4); }
    k.set(0x3a6a9c); for (const [a, b] of [[3.25, -.75], [4.75, -.75], [4.75, .75], [3.25, .75]]) stange(k, [a, -.3, b], [a, 2.75, b], .09, .08); k.set(0x7d6f5f, T.ASHLAR, 1, 255); k.box(3.2, P - .08, -.8, 4.8, P, .8); k.wall([3.25, .75], [4.75, .75], w => k.box(.05, P, -.03, w - .05, P + .72, .03, 'y')); k.set(0xe0743a, T.ASHLAR, 1, 255); k.pyramid(eck(3.25, -.75, 4.75, .75), 2.65, 4, 0, .95, .28);
    if (f) { k.set(0x3f6f9e); for (const y0 of [.3, .62]) k.box(4.72, y0, -.6, 4.95, y0 + .06, .6); k.set(ROB); for (const s of [-.6, .6]) stange(k, [5.2, -.2, s], [4.75, 1.9, s], .05); }
  }); }
  // Rutschenturm aus Robinienholz am Hang mit alter Röhrenrutsche
  { const x = 3526, z = -1793.6, y = H(x, z) - .05, a = -.25, hang = H(3531.5, -1794.8) - y; bei(k, x, y, z, a, () => {
    const E = [[-1.6, -1.4], [1.6, -1.4], [1.9, .2], [1.2, 1.6], [-1.3, 1.6], [-1.9, .2]], h = [5.6, 5.3, 5.7, 5.2, 5.5, 5.1], P1 = 1.7, P2 = 3.3; k.set(ROB); E.forEach((p, i) => { stange(k, [p[0] * 1.08, -.4, p[1] * 1.08], [p[0] * .97, h[i], p[1] * .97], .13, .1); });
    for (const q of [P1, P2]) { k.set(...BRETT); k.prism(E, q - .1, q, true, true); }
    E.forEach((p, i) => { const q = E[(i + 1) % 6]; for (const [Y0, zu] of [[P1, [2]], [P2, [0]]]) { if (zu.includes(i)) continue; k.wall(q, p, w => { if (!f) { k.set(...BRETT); k.quad([0, Y0, 0], [w, Y0, 0], [w, Y0 + 1, 0], [0, Y0 + 1, 0]); return; } k.set(ROB); const n = fein ? max(4, round(w / .2)) : max(3, round(w / .5)); for (let j = 0; j < n; j++) { const u = (j + .5) * w / n, b = w / n * .42; k.box(u - b, Y0 - .05, -.03, u + b, Y0 + .95 + (j * 5 % 3) * .05, .02, fein ? 'y' : 'yz'); } }); } });
    k.set(0x9c8260, T.SLATE); E.forEach((p, i) => { const q = E[(i + 1) % 6]; k.face([[q[0] * 1.22, 5, q[1] * 1.22], [p[0] * 1.22, 5, p[1] * 1.22], [.15, 7.05, -.1]]); });
    k.set(ROB); if (f) for (let i = 0; i < 6; i++) stange(k, [E[i][0], 5.02, E[i][1]], [E[(i + 1) % 6][0], 5.02, E[(i + 1) % 6][1]], .07);
    // Röhre: vom oberen Boden in einem Bogen nach Nordwesten in den Sand
    const R = [[-.3, P2 + .55, -1.2], [-.7, P2 + .45, -2.1], [-1.5, 2.95, -3], [-2.4, 2.1, -3.9], [-3.1, 1.25, -5], [-3.4, .75, -6], [-3.5, .62, -6.7]], ns = f ? (k.lite ? 8 : 12) : 6; k.set(0xb9bfc2, T.METALL, 30, 0); for (let i = 0; i + 1 < R.length; i++) { k.rod(R[i], R[i + 1], .42, ns, .42, false); if (f && i + 2 < R.length) k.ball(...R[i + 1], .42, ns); }
    k.set(ROBD); if (f) for (const i of [2, 4]) stange(k, [R[i][0], -.3, R[i][2]], [R[i][0], R[i][1] - .4, R[i][2]], .08);
    // Rampe vom Hang auf den mittleren Boden
    k.set(ROB); const x0 = 1.8, x1 = 6.2, n = fein ? 16 : f ? 6 : 1; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + (fein ? .9 : 1)) / n, yy = t => P1 + (hang + .08 - P1) * t; k.quad([x0 + (x1 - x0) * t0, yy(t0), .9], [x0 + (x1 - x0) * t1, yy(t1), .9], [x0 + (x1 - x0) * t1, yy(t1), -.4], [x0 + (x1 - x0) * t0, yy(t0), -.4]); } for (const s of [-.45, .95]) { stange(k, [x0, P1 + .95, s], [x1, hang + 1, s], .055); stange(k, [x0, P1 - .06, s], [x1, hang, s], .07); if (f) for (const t of [.33, .66, 1]) stange(k, [x0 + (x1 - x0) * t, P1 + (hang - P1) * t - .7, s], [x0 + (x1 - x0) * t, P1 + (hang + 1 - P1) * t + .05, s], .065); }
    // Kletterrampe mit Griffen und Netz
    k.set(...BRETT); k.quad([-1.1, 0, 3.7], [1, 0, 3.7], [1, P1, 1.6], [-1.1, P1, 1.6]); if (f) { k.set(ROBD); for (let i = 1; i < 6; i++) { const t = i / 6; stange(k, [-1, P1 * t + .03, 3.7 - 2.1 * t], [.9, P1 * t + .03, 3.7 - 2.1 * t], .035); } }
    netz(k, [-4.3, .1, -1.2], [-4.3, .1, 1.3], [-1.9, P1, .9], [-1.75, P1, -.7], 8, 9, .014); k.set(ROB); for (const s of [-1.3, 1.4]) stange(k, [-4.3, -.3, s], [-4.4, .7, s], .08);
  }); }
  // Balancierstrecke nach Westen: Balken, Pfosten, Seil, Kletterbogen
  { const S = [[3520.6, -1792.4], [3518.6, -1793.6], [3516.2, -1792.1], [3514, -1793.4], [3511.6, -1792.2]]; k.set(ROB); S.forEach(([x, z], i) => { const y = H(x, z); stange(k, [x, y - .3, z], [x, y + (i % 2 ? 1.9 : .75), z], .1, .09); }); for (let i = 0; i < 4; i++) { const [a, b] = [S[i], S[i + 1]], ya = H(...a), yb = H(...b); if (i % 2) { k.set(SEIL); k.rod([a[0], ya + .42, a[1]], [b[0], yb + .42, b[1]], .025, 5); k.rod([a[0], ya + 1.75, a[1]], [b[0], yb + .7, b[1]], .02, 5); } else { k.set(ROB); stange(k, [a[0], ya + .5, a[1]], [b[0], yb + .5, b[1]], .11); } }
    k.set(ROB); for (const [x, z, h] of [[3510.4, -1790.9, .3], [3509.6, -1790.2, .45], [3508.7, -1789.9, .35], [3507.9, -1789.2, .5], [3507, -1789.3, .3]]) { const y = H(x, z); k.cyl(x, z, .17, y - .2, y + h, 8); } }
  netz(k, [3503, H(3503, -1793) + .1, -1793.4], [3505.2, H(3505, -1793) + .1, -1791.6], [3505.2, H(3505, -1793) + 2.1, -1791.6], [3503, H(3503, -1793) + 2.1, -1793.4], 7, 7, .014); k.set(ROB); for (const [x, z] of [[3503, -1793.4], [3505.2, -1791.6]]) stange(k, [x, H(x, z) - .3, z], [x, H(x, z) + 2.45, z], .1);
  // Schaukel an langen Seilen auf dem Hügel
  schaukel(k, H, [3532, -1812.4], [3536.8, -1814.6], 3.9, [0, 1], [.3, .7], 3.35, .11);
  // Liegen, Tische
  for (const [x, z, a] of [[3495.7, -1832.7, .1], [3505.3, -1833.4, .05], [3511.5, -1831.5, PI / 2 - .1]]) for (const s of a < 1 ? [0] : [0]) bei(k, x, H(x, z), z, a + PI / 2, () => tisch(k, fein, 2.3));
  for (const [x, z, a] of [[3499, -1842.7, .9], [3498.8, -1848.8, 1.1]]) bei(k, x, H(x, z), z, a, () => { k.set(ROB); const L = [[-.95, .28], [-.35, .34], [.25, .28], [.95, .82]]; for (let i = 0; i < 3; i++) { const [p, q] = [L[i], L[i + 1]]; k.quad([p[0], p[1], .55], [q[0], q[1], .55], [q[0], q[1], -.55], [p[0], p[1], -.55]); if (f) for (const s of [-.55, .55]) k.quad([p[0], p[1] - .07, s], [q[0], q[1] - .07, s], [q[0], q[1], s], [p[0], p[1], s]); } k.set(ROBD); for (const s of [-.45, .45]) { k.box(-.7, 0, s - .05, -.6, .3, s + .05); k.box(.35, 0, s - .05, .45, .36, s + .05); } });
}

// ------------------------------------------------------------ Boote. Nase bei +x, y = 0 ist der Wasserspiegel
const rumpf = (l, b, n) => { const P = []; for (let i = 0; i <= n; i++) { const t = i / n; P.push([l * (t - .5), b / 2 * (t < .15 ? .72 + 1.87 * t : t < .55 ? 1 : cos((t - .55) / .45 * PI / 2) ** .7)]); } return [...P, ...P.slice(0, -1).reverse().map(p => [p[0], -p[1]])]; };
function ruderboot(k, fein, plane) {
  const n = k.hi ? (k.lite ? 6 : 9) : 4, A = rumpf(3.9, 1.4, n), I = A.map(p => [p[0] * .94, p[1] * .88]), B = A.map(p => [p[0] * .86, p[1] * .7]); k.set(plane ? 0x5f7f98 : WEISS); k.loft(B, -.12, A, .42);
  if (plane) { k.set(0x7f9fb5); const M = A.map(p => [p[0] * .8, p[1] * .12]); k.loft(A, .42, M, .7); k.flat(M, .7); return; }
  k.set(0x9b6b41); k.flat(A, .425, [I]); k.set(0xb08a5e); k.loft(I, .1, I, .42); k.flat(I, .1); k.set(0xb8442f); for (const x of [-1.25, -.15, .85]) k.box(x - .14, .27, -.58, x + .14, .32, .58); if (k.hi) { k.set(0xe3b23a); for (const s of [-1, 1]) { stange(k, [-1.1, .46, s * .42], [1.1, .46, s * .56], .025); k.box(1.05, .45, s * .58 - .08, 1.6, .47, s * .58 + .08); } }
}
function tretboot(k, fein, plane) {
  k.set(plane ? 0xb9c4cb : WEISS); for (const s of [-1, 1]) { const P = rumpf(2.9, .5, k.hi ? 5 : 3).map(p => [p[0], p[1] + s * .5]); k.loft(P.map(p => [p[0] * .93, (p[1] - s * .5) * .7 + s * .5]), -.1, P, .32); k.flat(P, .32); } k.box(-1.1, .24, -.5, .95, .34, .5);
  if (plane) { k.set(0x6f93ad); k.loft(eck(-1.25, -.75, 1.05, .75), .32, eck(-.6, -.45, .4, .45), .85); k.flat(eck(-.6, -.45, .4, .45), .85); return; }
  k.set(0xe9e7df); for (const s of [-.36, .36]) { k.box(-.75, .34, s - .26, -.2, .52, s + .26); k.box(-.95, .34, s - .26, -.75, .98, s + .26); } k.set(0x2c6d9c); k.box(.35, .34, -.45, .6, .62, .45); k.set(0x33383a); if (fein) stange(k, [.45, .6, 0], [.25, .85, 0], .02);
}
function boote(k, H, fein) {
  const f = k.hi, W = H(3480, -1955) + .03, U = H(3464, -1941) + .0;
  // Anleger: Holzdeck über der Kante, dahinter befestigter Platz (Boden in der Kachel)
  const D = [[3459.2, -1946.4], [3466, -1950], [3474.6, -1942.4], [3472.6, -1940.4], [3466.4, -1945.4], [3460.4, -1944.4]], y = W + .4; k.set(0xa5937b, T.ASHLAR, 1, 255); k.prism(D, y - .12, y, true, true); k.set(ROBD); if (f) for (const [x, z] of [[3459.5, -1946.3], [3462.6, -1948], [3465.9, -1949.7], [3468.8, -1947.3], [3471.6, -1944.9], [3474.3, -1942.5]]) k.cyl(x, z, .1, W - .5, y + .75, 7);
  k.set(...STEIN); const kai = (a, b) => k.wall(a, b, w => k.box(0, W - .5, -.35, w, max(y - .02, U), 0, 'y')); kai([3447.6, -1951], [3459.2, -1945.6]);
  // Bude mit Pultdach und Schild. Aussehen geschätzt, Lage nach OSM Punkt
  bei(k, 3471.2, H(3471.2, -1940), -1940, PI - .55, () => { k.set(...BRAUN); k.walls(eck(-1.6, -1.1, 1.6, 1.1), (w, i) => { k.quad([0, -.2, 0], [w, -.2, 0], [w, 2.15, 0], [0, 2.15, 0]); }); k.set(0x4a4d4f, T.SEAM); k.quad([-1.9, 2.15, 1.4], [1.9, 2.15, 1.4], [1.9, 2.55, -1.5], [-1.9, 2.55, -1.5]); k.quad([-1.9, 2.08, -1.5], [1.9, 2.08, -1.5], [1.9, 2.55, -1.5], [-1.9, 2.55, -1.5]); k.push().rotY(PI); k.set(0x2b2a28); k.quad([-1.1, .95, 1.13], [.5, .95, 1.13], [.5, 1.95, 1.13], [-1.1, 1.95, 1.13]); k.set(ROB); k.box(-1.25, .88, 1.1, .65, .94, 1.42); k.set(WEISS); k.box(-1.15, 2.6, .95, 1.15, 3.05, 1); k.sign('Bootsverleih', 0, 2.68, 1.02, .28, { color: '#1f4f7a' }); k.pop(); });
  for (const [x, z, a] of [[3454.2, -1952.4, -1.0], [3457.6, -1950.2, -.1], [3459.4, -1948.9, -.32]]) bei(k, x, W, z, a, () => ruderboot(k, fein)); for (const [x, z, a] of [[3463.4, -1950.9, .25], [3465.4, -1953, -.5], [3467.6, -1951.3, -.6], [3471.5, -1948.2, -.35]]) bei(k, x, W, z, a, () => tretboot(k, fein));
  [[3478.2, -1941.7, .3, 1], [3480.6, -1940.6, .5, 0], [3483.4, -1940, .2, 1], [3479.9, -1937.8, .6, 0], [3485.9, -1938.2, .4, 1], [3482.9, -1936.8, .55, 0], [3486.9, -1935.4, .3, 1], [3484.8, -1934, .6, 0]].forEach(([x, z, a, t]) => bei(k, x, W, z, a + 1.9, () => t ? tretboot(k, fein, 1) : ruderboot(k, fein, 1)));
  if (f) for (const [x, z, a] of [[3463.8, -1946.2, .7], [3468.2, -1945, .7]]) bei(k, x, y, z, a, () => tisch(k, fein, 1.8));
}
function steg(k, H, fein) {
  const f = k.hi, W = H(3550, -1880) + .03, a = [3531.2, -1857.2], b = [3535.2, -1863.8], w = hypot(b[0] - a[0], b[1] - a[1]), y = max(H(...a) + .1, W + .55);
  bei(k, a[0], y, a[1], richt(a, b), () => { k.set(0xa5937b, T.ASHLAR, 1, 255); const P = [[0, -1.1], [w * .55, -1.5], [w * .8, -1.15], [w, 0], [w * .8, 1.15], [w * .55, 1.5], [0, 1.1]]; k.prism(P, -.14, 0, true, true); k.set(ROB); const G = [P[0], P[1], P[2], P[3], P[4], P[5], P[6]]; G.forEach(p => stange(k, [p[0], -1.4, p[1]], [p[0], 1.08, p[1]], .075)); for (let i = 0; i < 6; i++) for (const h of f ? [.35, .7, 1.05] : [1.05]) stange(k, [G[i][0], h, G[i][1]], [G[i + 1][0], h, G[i + 1][1]], h > 1 ? .055 : .03); stange(k, [w, -.4, 0], [w + 1.5, 1.35, 0], .09, .05); });
  // Schwimmende Holzsperre in der Südwestecke
  k.set(GRAUHOLZ); const S = [[3538.5, -1862], [3543, -1864], [3546.5, -1867], [3549.5, -1869], [3553, -1871.8], [3557, -1872.6], [3561.5, -1872.2]], S2 = [[3564, -1871.8], [3570, -1872.4], [3576, -1872.6]]; for (const L of [S, S2]) for (let i = 0; i + 1 < L.length; i++) { const [p, q] = [L[i], L[i + 1]], l = hypot(q[0] - p[0], q[1] - p[1]) - .25; bei(k, p[0], W, p[1], richt(p, q), () => stange(k, [0, 0, 0], [l, 0, 0], .13)); }
}

// ------------------------------------------------------------ Minigolf
export const ZAUN = [[3487, -1913.2], [3489.6, -1905], [3491.8, -1896], [3493.4, -1888], [3494.6, -1880.5], [3489, -1872], [3479, -1869], [3468, -1860.5], [3456.5, -1851.8], [3447, -1859.5], [3439, -1867], [3426, -1882], [3431, -1893], [3436, -1901], [3441.6, -1911], [3448, -1921.5], [3457, -1924.6], [3466, -1926.4], [3474, -1919]];
export const BAHNEN = [ // x, z, Richtung, Hindernis
  [3449.5, -1897.5, 1.0, 0], [3453, -1905.3, .75, 1], [3459.4, -1901.5, .2, 2], [3466.3, -1902.4, -.15, 3], [3473.4, -1899.6, -.5, 4], [3474.6, -1892.4, .9, 5], [3465.2, -1884.9, -.55, 6], [3474.2, -1883.1, -.75, 7], [3460.2, -1891.2, .9, 8], [3445.6, -1890.6, .9, 9],
  [3440.6, -1884.8, 1.25, 10], [3450.4, -1882.6, .5, 11], [3458.6, -1879.6, .15, 3], [3467.8, -1876.4, -.3, 0], [3460.4, -1869.6, .5, 5], [3451.4, -1872.8, .3, 1], [3443.4, -1875.6, .8, 7], [3452.4, -1862.4, .7, 4]];
function minigolf(k, H, fein) {
  const f = k.hi;
  BAHNEN.forEach(([x, z, a, art], nr) => { const y = max(H(x, z), H(x + cos(a) * 2.6, z - sin(a) * 2.6), H(x - cos(a) * 2.6, z + sin(a) * 2.6)) + .1; bei(k, x, y, z, a, () => {
    k.set(...BETON); k.box(-3.1, -.5, -.5, 2.2, 0, .5, 'y'); const Z = kreis(2.6, 0, .72, f ? 10 : 6); k.prism(Z, -.5, .002); if (!f) return;
    k.set(0x8b8f8e); for (const s of [-1, 1]) k.box(-3.1, 0, s * .47 - .03, 2, .09, s * .47 + .03, 'y'); k.box(-3.14, 0, -.5, -3.08, .09, .5, 'y'); if (fein) for (let i = 0; i < 10; i++) { const p = Z[i], q = Z[(i + 1) % 10]; if (p[0] < 2.25 || q[0] < 2.25) continue; k.wall(p, q, w => k.box(0, 0, -.03, w, .09, .03, 'y')); } k.set(0x1e1f20); k.flat(kreis(2.6, 0, .07, 8), .008); k.set(WEISS); k.box(-2.5, .001, -.42, -2.46, .007, .42, 'yxXzZ');
    const F = [0x3f6fa0, 0xb8453a, 0xd6a53a][nr % 3]; k.set(F); const O = { 1: () => { for (const s of [-1, 1]) k.box(-.1, 0, s * .29 - .16, .1, .35, s * .29 + .16, 'y'); }, 2: () => { k.shape([[-.7, 0], [.7, 0], [0, .22]], -.44, .44); }, 3: () => { for (const s of [-1, 0, 1]) k.lathe(-.7 + (s + 1) * .7, s * .2, [[.13, 0], [0, .28]], 6); }, 4: () => { k.box(-.2, 0, -.44, .2, .5, -.12, 'y'); k.box(-.2, 0, .12, .2, .5, .44, 'y'); k.box(-.25, .3, -.44, .25, .55, .44); k.roof(-.25, -.44, .25, .44, .55, .3, { ov: .06, hip: 0, gable: giebel(k, ...[F, 0]) }); }, 5: () => { for (const [u, v] of [[-1, .2], [-.4, -.2], [.2, .2], [.8, -.2]]) k.box(u - .04, 0, v - .24, u + .04, .1, v + .24, 'y'); }, 6: () => { k.rod([-.6, .16, 0], [.8, .16, 0], .16, 8, .16, false); }, 7: () => { for (let i = 0; i < 3; i++) k.push().move(-1 + i * .9, 0, 0).shape([[-.3, 0], [.3, 0], [0, .1]], -.44, .44), k.pop(); }, 8: () => { k.push().rotY(.6); k.box(-.45, 0, -.05, .45, .12, .05, 'y'); k.pop(); }, 9: () => { k.cyl(.2, 0, .25, 0, .12, 8); }, 10: () => { k.shape([[-.2, 0], [1.2, 0], [1.2, .32]], -.44, .44); }, 11: () => { k.box(-.06, 0, -.44, .06, .4, -.1, 'y'); k.box(-.06, 0, .1, .06, .4, .44, 'y'); k.box(-.06, .28, -.44, .06, .42, .44); } }; O[art]?.();
    k.set(0x55504a); k.cyl(-3, .85, .035, -.4, .75, 5, false); k.set(WEISS); k.box(-3.14, .68, .82, -2.86, .92, .86); if (fein) k.sign(String(nr + 1), -3, .71, .87, .17, { color: '#22384f' });
  }); });
  // Zaun aus waagerechten Brettern, an der Ostseite höher
  const m = ZAUN.length; for (let i = 0; i < m; i++) { const p = ZAUN[i], q = ZAUN[(i + 1) % m]; if (i === m - 1) continue; const hoch = i < 4, h = hoch ? 1.85 : 1.05, l = hypot(q[0] - p[0], q[1] - p[1]), n = max(1, round(l / (fein ? 2.2 : 4.5))), a = richt(p, q); for (let j = 0; j < n; j++) { const t0 = j / n, t1 = (j + 1) / n, P = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], A = P(t0), B = P(t1), ya = H(...A), yb = H(...B); k.set(0x7c5a3f); if (f) bei(k, A[0], ya, A[1], a, () => k.box(-.05, -.2, -.05, .05, h + .05, .05, 'y')); const br = hoch ? (f ? [[.05, .6], [.64, 1.2], [1.24, 1.8]] : [[0, 1.8]]) : f ? [[.35, .5], [.82, .97]] : [[.4, .95]]; k.set(hoch ? 0x72503a : 0xa97c4c); for (const [u, v] of br) { k.quad([A[0], ya + u, A[1]], [B[0], yb + u, B[1]], [B[0], yb + v, B[1]], [A[0], ya + v, A[1]]); } } }
  // Kasse: Vordach, Tisch und Schirm vor den Hütten, Tafel am Eingang
  { const x = 3480.5, z = -1919.5, y = H(x, z); bei(k, x, y, z, -.95, () => { k.set(ROBD); for (const s of [-1.05, 1.05]) k.box(s - .05, -.2, -.05, s + .05, 2.1, .05); k.set(0x2e5a44); k.box(-1, 1.15, -.04, 1, 2, .04); k.sign('Minigolf', 0, 1.42, .05, .36, { color: '#f4efdc' }); k.push().rotY(PI); k.sign('Minigolf', 0, 1.42, .05, .36, { color: '#f4efdc' }); k.pop(); }); }
  for (const [x, z, s] of [[3483.6, -1897, 1], [3487.8, -1895], [3483.4, -1893.4], [3480.8, -1902.6, 1]]) bei(k, x, H(x, z), z, .3, () => { tisch(k, fein, 1.7, 0x9a7a55); if (s) schirm(k, 1.4, 2.2, .5, 0xe9dfc8); });
}

// ------------------------------------------------------------ Ponyhütte: offener Unterstand mit Pultdach, geschlossener Teil im Süden
function pony(k, H, fein) {
  const f = k.hi, A = [3384.8, -1820.2], B = [3394.2, -1804.2], l = hypot(B[0] - A[0], B[1] - A[1]), y = (H(...A) + H(...B)) / 2;
  bei(k, A[0], y, A[1], richt(A, B), () => { // x entlang der Hütte nach Südosten, -z ist die offene Seite im Nordosten
    const b = 3.3, zu = l - 4.2, DH = 0x4c3626; k.set(...BRAUN); k.wall([0, 0], [l, 0], w => k.quad([0, -.6, 0], [zu, -.6, 0], [zu, 2.35, 0], [0, 2.35, 0])); k.wall([0, -b], [0, 0], w => k.face([[0, -.6, 0], [w, -.6, 0], [w, 2.35, 0], [0, 2.95, 0]]));
    k.set(0x9a8a76); k.wall([zu, 0], [l, 0], w => k.quad([0, -.6, 0], [w, -.6, 0], [w, 2.35, 0], [0, 2.35, 0])); k.wall([l, 0], [l, -b], w => { k.face([[0, -.6, 0], [w, -.6, 0], [w, 2.95, 0], [0, 2.35, 0]]); }); k.wall([l, -b], [zu, -b], w => { k.quad([0, -.6, 0], [w, -.6, 0], [w, 2.95, 0], [0, 2.95, 0]); k.set(0x5a3d2a, T.ASHLAR, 1, 255); k.quad([.6, -.05, .03], [1.6, -.05, .03], [1.6, 2, .03], [.6, 2, .03]); k.set(DH); k.box(2.3, 1, 0, 3.5, 2, .06); k.set(0xe8e4da, T.WIN, 2, 2, 40); k.quad([2.4, 1.1, .07], [3.4, 1.1, .07], [3.4, 1.9, .07], [2.4, 1.9, .07], [[0, 0], [1, 0], [1, 1], [0, 1]]); }); k.set(0x948470); k.wall([zu, -b], [zu, 0], w => k.face([[0, -.6, 0], [w, -.6, 0], [w, 2.35, 0], [0, 2.95, 0]]));
    k.set(DH); const n = 5; for (let i = 0; i <= n; i++) { const x = .1 + (zu - .2) * i / n; k.box(x - .09, -.5, -b, x + .09, 2.9, -b + .18, 'yY'); if (f) for (const s of [-1, 1]) { if (!i && s < 0 || i === n && s > 0) continue; stange(k, [x, 2.15, -b + .09], [x + s * .7, 2.85, -b + .09], .06); } } k.box(0, 2.82, -b, l, 3, -b + .16);
    k.set(0xd8b98a, T.ASHLAR, 1, 255); k.quad([-.4, 2.32, .5], [-.4, 3.1, -b - .8], [l + .4, 3.1, -b - .8], [l + .4, 2.32, .5]); k.set(0x6e6a64, T.SEAM); k.quad([-.4, 2.42, .5], [l + .4, 2.42, .5], [l + .4, 3.2, -b - .8], [-.4, 3.2, -b - .8]); k.set(DH); k.quad([l + .4, 3.04, -b - .81], [-.4, 3.04, -b - .81], [-.4, 3.22, -b - .81], [l + .4, 3.22, -b - .81]); for (const x of [-.4, l + .4]) k.quad([x, 2.3, .5], [x, 3.08, -b - .8], [x, 3.22, -b - .8], [x, 2.44, .5]); k.quad([-.4, 2.3, .5], [l + .4, 2.3, .5], [l + .4, 2.44, .5], [-.4, 2.44, .5]);
    // Heuraufe, Boxenwände, Anbindebalken davor
    k.set(ROBD); for (const x of [zu / 3, zu * 2 / 3]) k.box(x - .03, -.3, -b + .3, x + .03, 1.2, -.1, 'y'); k.set(GRAUHOLZ); const w = zu + .6, m = 6; for (let i = 0; i <= m; i++) { const x = w * i / m; k.box(x - .08, -.6, -b - 3.1, x + .08, 1.15, -b - 2.94, 'y'); } for (const h of f ? [.55, 1.05] : [1.05]) k.box(-.1, h - .07, -b - 3.08, w + .1, h + .07, -b - 2.96);
    k.push().move(zu / 2, 3.24, -b - .86).rotY(PI); k.set(0x5b4330); k.box(-1.5, -.02, -.02, 1.5, .5, .03); k.sign('Ponyreiten', 0, .08, .05, .34, { color: '#f0e6cf' }); k.pop();
  });
}

// ------------------------------------------------------------ Zelte am Forsthaus
function rundzelt(k, x, z, y, r, h, hs, n, farben) { // Dach leicht durchhängend, gestreifte Bahnen, Volant und Wand
  const S = k.hi && !k.lite ? [[1, 0], [.72, .2], [.42, .5], [.18, .8], [.05, 1]] : k.hi ? [[1, 0], [.5, .42], [.05, 1]] : [[1, 0], [.05, 1]], p = (a, q) => [x + cos(a) * r * q[0], y + h + (hs - h) * q[1], z + sin(a) * r * q[0]];
  for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI; k.set(farben[i % farben.length]); for (let j = 0; j + 1 < S.length; j++) k.quad(p(b, S[j]), p(a, S[j]), p(a, S[j + 1]), p(b, S[j + 1])); const A = p(a, S[0]), B = p(b, S[0]), M = p((a + b) / 2, [1.02, 0]); k.face([B, A, [A[0], A[1] - .28, A[2]], [M[0], A[1] - .5, M[2]], [B[0], A[1] - .28, B[2]]]); const q = .985, C = [x + (A[0] - x) * q, y - .3, z + (A[2] - z) * q], D = [x + (B[0] - x) * q, y - .3, z + (B[2] - z) * q]; k.quad(D, C, [C[0], y + h, C[2]], [D[0], y + h, D[2]]); }
  k.set(0xb03a34); k.cyl(x, z, r * .055, y + hs - .1, y + hs + .35, 8); if (k.hi) { k.set(0x8b8f91); k.cyl(x, z, .05, y + hs, y + hs + 1.7, 5, false); k.set(ZROT); k.shape([[x, y + hs + 1.65], [x, y + hs + 1.15], [x + .9, y + hs + 1.4]], z, z); }
}
function zirkus(k, H, fein) {
  const f = k.hi, y = H(3138.3, -1937.7); rundzelt(k, 3138.3, -1937.7, y, 10.2, 3, 7.2, f && !k.lite ? 32 : f ? 24 : 16, k.hi && !k.lite ? [WEISS, ZROT] : [WEISS, ZROT]);
  if (fein) { k.set(0x8b8f91); for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * 2 * PI, x = 3138.3 + cos(a) * 12, z = -1937.7 + sin(a) * 12; k.rod([3138.3 + cos(a) * 10.2, y + 3, -1937.7 + sin(a) * 10.2], [x, H(x, z), z], .015, 3, .015, false); } }
  // Vorzelt mit Sattel, halb weiß, halb rot
  { const A = [3147.4, -1940.9], B = [3156, -1937.8], C = [3153.6, -1931], D = [3147.4, -1930.6], Y = H(3152, -1935), h = 2.4, g = 3.6, M = (p, q, t = .5) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], E = M(D, A), F = M(C, B), T3 = (p, yy) => [p[0], Y + yy, p[1]]; for (const [t0, t1, c] of [[0, .5, WEISS], [.5, 1, ZROT]]) { k.set(c); const a0 = M(A, B, t0), a1 = M(A, B, t1), d0 = M(D, C, t0), d1 = M(D, C, t1), e0 = M(E, F, t0), e1 = M(E, F, t1); k.quad(T3(a1, h), T3(a0, h), T3(e0, g), T3(e1, g)); k.quad(T3(d0, h), T3(d1, h), T3(e1, g), T3(e0, g)); k.quad(T3(a1, -.3), T3(a0, -.3), T3(a0, h), T3(a1, h)); k.quad(T3(d0, -.3), T3(d1, -.3), T3(d1, h), T3(d0, h)); } k.set(ZROT); k.face([T3(C, -.3), T3(M(C, B, .28), -.3), T3(M(C, B, .28), h), T3(F, g), T3(C, h)]); k.face([T3(M(C, B, .72), -.3), T3(B, -.3), T3(B, h), T3(F, g), T3(M(C, B, .72), h)]); }
  // Drei Pagodenzelte
  for (const [x, z] of [[3121.3, -1921.5], [3124.8, -1916.8], [3129.5, -1920.2]]) bei(k, x, H(x, z), z, .63, () => { const r = 2.85, E = [[-r, -r], [-r, r], [r, r], [r, -r]]; k.set(0x9aa0a2); for (const p of E) k.cyl(p[0] * .97, p[1] * .97, .05, -.2, 2.4, 5, false); E.forEach((p, i) => { const q = E[(i + 1) % 4], L = (t, s, yy) => [(p[0] + (q[0] - p[0]) * t) * s, yy, (p[1] + (q[1] - p[1]) * t) * s], n = 6; for (let j = 0; j < n; j++) { k.set(j % 2 ? ZROT : WEISS); const a = j / n, b = (j + 1) / n; k.quad(L(a, 1, 2.4), L(b, 1, 2.4), L(b, .42, 3.05), L(a, .42, 3.05)); k.face([L(a, .42, 3.05), L(b, .42, 3.05), [0, 4.5, 0]]); k.quad(L(a, 1, 2.05), L(b, 1, 2.05), L(b, 1, 2.4), L(a, 1, 2.4)); } }); });
  // Weißes ovales Zelt
  { const x = 3114.9, z = -1948.4, Y = H(x, z), n = f ? 18 : 10, P = kreis(0, 0, 1, n), a = .5, E = (s, h) => P.map(([u, v]) => { const X = u * 6.4 * s, Z = v * 4.9 * s; return [x + X * cos(a) + Z * sin(a), Y + h, z - X * sin(a) + Z * cos(a)]; }), R = [E(1, -.3), E(1, 2.3), E(.72, 3.1), E(.3, 3.75)]; k.set(0xf4f3ee); for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const q = (i + 1) % n; k.quad(R[j][q], R[j][i], R[j + 1][i], R[j + 1][q]); } k.face(R[3].slice().reverse()); }
  // Weißes Zelt im Norden, Wohnwagen, Feuerstelle
  bei(k, 3133.5, H(3133.5, -1953.4), -1953.4, -.05, () => { k.set(0xf1f0eb); k.box(-3, -.3, -2.7, 3, 2.2, 2.7, 'yY'); k.roof(-3, -2.7, 3, 2.7, 2.2, 1.1, { ov: .1, hip: 0, gable: giebel(k, ...[0xf1f0eb, 0]), ax: 'x' }); });
  bei(k, 3093.8, H(3093.8, -1935), -1935, -.95, () => { k.set(0xeceae4); k.box(-2.4, .45, -1.05, 2.4, 2.6, 1.05); k.set(0x3a4248); for (const s of [-1.06, 1.06]) k.quad([-1.6, 1.45, s], [-.4, 1.45, s], [-.4, 2.1, s], [-1.6, 2.1, s]); k.set(0x26282a); for (const s of [-1, 1]) bei(k, 0, .33, s * .95, 0, () => k.rod([0, 0, -.1], [0, 0, .1], .33, 10)); k.set(0x777b7d); k.box(2.4, .42, -.05, 3.6, .5, .05); });
  { const x = 3118.2, z = -1931, Y = H(x, z); k.set(...STEIN); for (let i = 0; i < (f ? 11 : 5); i++) { const a = i / (f ? 11 : 5) * 2 * PI; bei(k, x + cos(a) * .95, Y, z + sin(a) * .95, -a, () => k.box(-.2, -.1, -.24, .2, .24, .24, 'y')); } k.set(0x2c2724); k.flat(kreis(x, z, .8, 8), Y + .05); k.set(ROB); for (const a of [.4, 1.6, 2.8, 4, 5.2]) { const X = x + cos(a) * 3, Z = z + sin(a) * 3; bei(k, X, H(X, Z) + .22, Z, -a + PI / 2, () => stange(k, [-.9, 0, 0], [.9, 0, 0], .2)); } }
}
// Reitplatz: Viereck aus liegenden Balken, Unterstände, Zaun am Rand
export const PLATZ = [[3061, -1886.4], [3072.2, -1875.8], [3061.2, -1865.6], [3050.4, -1876.6]];
export const KOPPEL = [[3057.5, -1860.5], [3046.5, -1858.2], [3038.5, -1862.8], [3044.5, -1871], [3039.5, -1877.5], [3033.5, -1884.5], [3028.5, -1891.5], [3031.5, -1900.5], [3037, -1901.5]];
function reitplatz(k, H, fein) {
  const f = k.hi; k.set(0x8d7657); PLATZ.forEach((p, i) => { const q = PLATZ[(i + 1) % 4], l = hypot(q[0] - p[0], q[1] - p[1]), n = max(1, round(l / 3)); for (let j = 0; j < n; j++) { if (i === 0 && j === n - 2) continue; const P = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], a = P((j + .04) / n), b = P((j + .96) / n); stange(k, [a[0], H(...a) + .11, a[1]], [b[0], H(...b) + .11, b[1]], .11); } });
  for (const [x, z, a, s] of [[3051, -1893.7, .75, 1], [3066.3, -1897.6, .75, 1]]) bei(k, x, H(x, z), z, a, () => { const w = 2.05, t = 1.75; k.set(...BRAUN); k.wall([w, -t], [-w, -t], v => k.quad([0, -.3, 0], [v, -.3, 0], [v, 1.95, 0], [0, 1.95, 0])); k.wall([-w, -t], [-w, t], v => k.quad([0, -.3, 0], [v, -.3, 0], [v, 1.95, 0], [0, 1.95, 0])); k.wall([w, t], [w, -t], v => k.quad([0, -.3, 0], [v, -.3, 0], [v, 1.95, 0], [0, 1.95, 0])); k.set(0x5d4531); for (const s2 of [-w, 0, w]) k.box(s2 - .07, -.3, t - .14, s2 + .07, 1.95, t, 'yY'); k.set(0xa83a34, T.SEAM); k.roof(-w, -t, w, t, 1.95, .75, { ov: .35, hip: 0, gable: giebel(k, ...BRAUN), ax: 'x' }); });
  bei(k, 3082.5, H(3082.5, -1879.2), -1879.2, -.82, () => { k.set(0xf1f0eb); k.box(-3.6, -.3, -2.4, 3.6, 2.1, 2.4, 'yY'); k.roof(-3.6, -2.4, 3.6, 2.4, 2.1, .8, { ov: .08, hip: 0, gable: giebel(k, ...[0xf1f0eb, 0]), ax: 'x' }); });
  { const x = 3040, z = -1891.5; k.set(0x3a3d3f, T.METALL, 80, 0); k.lathe(x, z, [[1.15, H(x, z) - .05], [1.2, H(x, z) + .55], [1.08, H(x, z) + .55], [1.05, H(x, z) + .1]], 12); k.set(0xb79f5c); k.lathe(x, z, [[1.02, H(x, z) + .25], [.6, H(x, z) + .6], [0, H(x, z) + .72]], 8); }
  k.set(GRAUHOLZ); for (let i = 0; i + 1 < KOPPEL.length; i++) { const p = KOPPEL[i], q = KOPPEL[i + 1], l = hypot(q[0] - p[0], q[1] - p[1]), n = max(1, round(l / 2.8)); for (let j = 0; j < n; j++) { const P = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], a = P(j / n), b = P((j + 1) / n); stange(k, [a[0], H(...a) - .3, a[1]], [a[0], H(...a) + 1.25, a[1]], .07); for (const h of f ? [.6, 1.1] : [1.1]) stange(k, [a[0], H(...a) + h, a[1]], [b[0], H(...b) + h, b[1]], .05); } }
}

// ------------------------------------------------------------ Biergarten am Oberwaldhaus
export const SCHIRME = [[3303.6, -1923.1, 1], [3305.6, -1922.9, 1], [3307.2, -1917.3, 1], [3313.2, -1926.6, 1], [3315.3, -1916.9, 1], [3320.2, -1929.3, 1], [3320.2, -1922.6, 1], [3324.7, -1922.3, 0], [3320.3, -1917.8, 0]];
function biergarten(k, H, fein) {
  const f = k.hi;
  bei(k, 3309, H(3309, -1932.6), -1932.6, 0, () => { const n = 8, r = 3.75, P = kreis(0, 0, r, n, PI / 8); k.set(0x5b5f61); for (const p of P) k.cyl(p[0] * .95, p[1] * .95, .07, -.3, 2.45, 6, false); k.set(0x8d9193, T.SEAM); P.forEach((p, i) => { const q = P[(i + 1) % n]; k.face([[q[0], 2.4, q[1]], [p[0], 2.4, p[1]], [0, 4.5, 0]]); }); k.set(0x6e7274); P.forEach((p, i) => { const q = P[(i + 1) % n]; k.quad([q[0], 2.15, q[1]], [p[0], 2.15, p[1]], [p[0], 2.4, p[1]], [q[0], 2.4, q[1]]); }); k.lathe(0, 0, [[.14, 4.4], [.1, 4.75], [0, 4.8]], 6); k.set(...BRAUN); k.lathe(0, 0, [[1.7, 0], [1.7, 1.05], [1.45, 1.05]], 10, { facet: 1 }); k.set(0xcdbb9b); k.flat(kreis(0, 0, 1.8, 10), 1.07); });
  bei(k, 3316.9, H(3316.9, -1936.1), -1936.1, .42, () => { const a = 4.4, b = 3; k.set(0xf6f5f1); k.roof(-a, -b, a, b, 2.4, 1.3, { ov: .1, hip: 0, gable: giebel(k, ...[0xf6f5f1, 0]), ax: 'x' }); k.wall([a, -b], [-a, -b], w => { k.quad([0, 0, 0], [w, 0, 0], [w, 2.4, 0], [0, 2.4, 0]); if (f) { k.set(0xcfe0e6, T.CURTAIN, 200, 255); for (let i = 0; i < 4; i++) { const u = w / 4 * (i + .5); k.quad([u - .75, .9, .02], [u + .75, .9, .02], [u + .75, 2, .02], [u - .75, 2, .02]); } } }); k.set(0xb9bdbe); for (const x of [-a, -a / 3, a / 3, a]) k.cyl(x, b, .05, -.2, 2.4, 5, false); for (const x of [-2.9, 0, 2.9]) for (const z of [-1.4, 1.1]) bei(k, x, 0, z, PI / 2, () => tisch(k, fein, 1.9, 0x74604c)); });
  SCHIRME.forEach(([x, z, s], i) => bei(k, x, H(x, z), z, .42, () => { schirm(k, s ? (i < 2 ? 1.5 : 2.05) : 1.85, 2.35, .6, s ? 0x2f3032 : 0xe8b64c, s); if (i === 1) return; for (const t of f ? [-1.15, 1.15] : [0]) bei(k, t, 0, 0, PI / 2, () => tisch(k, fein, 2.3, 0x6a5542, 1)); }));
  // Pflanzkübel als Abgrenzung
  if (f) for (const [x, z] of [[3311.6, -1921.6], [3311.2, -1924.2], [3317.6, -1925.6], [3298.9, -1926.4], [3324.2, -1927.2]]) bei(k, x, H(x, z), z, .42, () => { k.set(...BRAUN); k.box(-.7, -.05, -.25, .7, .5, .25, 'y'); k.set(0x47663a, T.LEAF); k.box(-.66, .5, -.24, .66, 1, .24, 'y'); });
  // Zwei rosa Schirme im Westgarten, einer auf der Terrasse
  for (const [x, z, y = 0] of [[3305.4, -1878.6], [3305.6, -1873.4], [3329.5, -1910.2, .58]]) bei(k, x, H(x, z) + y, z, .5, () => schirm(k, 1.75, 2.3, .55, 0xc56a72));
}
export const E_ = {
  ow_spielplatz: bau([3510, -1806], eck(3480, -1824, 3538, -1784), [3502, -1826], spielplatz),
  ow_boote: bau([3468, -1945], eck(3447, -1955, 3490, -1933), [3462, -1940], boote),
  ow_steg: bau([3536, -1862], eck(3531, -1866, 3537, -1857), [3530, -1855], steg),
  ow_minigolf: bau([3462, -1888], ZAUN, [3481, -1921], minigolf),
  ow_pony: bau([3390, -1812], [[3384.8, -1820.2], [3387.7, -1821.9], [3397, -1805.9], [3394.2, -1804.2]], [3396, -1815], pony),
  ow_zirkus: bau([3133, -1936], eck(3108, -1957, 3157, -1913), [3110, -1935], zirkus),
  ow_reitplatz: bau([3060, -1880], PLATZ, [3070, -1890], reitplatz),
  ow_biergarten: bau([3312, -1926], [[3298, -1928], [3321, -1942], [3328, -1922], [3303, -1912]], [3301, -1930], biergarten),
};
export const TXT_OW = {
  ow_spielplatz: ['Spielplatz am Steinbrücker Teich', 'Großer Waldspielplatz mit Schaukeln, Wasserspiel und Rutschenturm. Nach dem Umbau seit Juni 2026 wieder ganz offen. Sandflächen und ältere Geräte nach dem Luftbild von 2025, der neue Turm nach der Beschreibung der Stadt, Form geschätzt.'],
  ow_boote: ['Bootsverleih am Steinbrücker Teich', 'Hier leiht man Ruderboote und Tretboote. Lage von Anleger und Booten nach dem Luftbild von 2025, die Bude ist geschätzt.'],
  ow_steg: ['Aussichtssteg am Steinbrücker Teich', 'Holzsteg im Stil eines Schiffs mit Blick über den Teich zu den Enten und Gänsen. Einzelheiten geschätzt.'],
  ow_minigolf: ['Minigolf am Steinbrücker Teich', 'Bahnen zwischen alten Bäumen. Gelände, Zaun und Hütten nach Karte, Luftbild und Laserscan, die Lage der einzelnen Bahnen ist geschätzt.'],
  ow_pony: ['Ponyreiten am Oberwaldhaus', 'Offener Holzunterstand für die Ponys, gut 18 Meter lang, nach amtlichem Umriss und Fotos.'],
  ow_zirkus: ['Zelte am Forsthaus Fasanerie', 'Rot und weiß gestreiftes Zirkuszelt mit Vorzelt und Pagoden, Lage und Größe nach dem Luftbild von 2025, Höhen teils geschätzt.'],
  ow_reitplatz: ['Reitplatz am Forsthaus Fasanerie', 'Sandplatz mit Balken und Unterständen für die Pferde, nach dem Luftbild von 2025.'],
  ow_biergarten: ['Biergarten am Oberwaldhaus', 'Kiesgarten mit schweren Holztischen, großen Schirmen, Pagode und Festzelt, nach Luftbild 2025 und Fotos.'],
};
