// Poststraße 5 bis 17 am Hauptbahnhof: ehemaliges Miele Haus (1928), Hotel zur Post und Bahnhofshotel (beide 1912), alle von Markwort und Seibert.
// Umrisse, Traufen und Firste aus LoD2, Lage der Fenster aus dem Stadtmodell abgelesen, Gliederung nach freien Fotos. Was geschätzt ist, steht in werkstatt/poststrasse/README.md
// Gemeinsames Maßsystem: Ursprung (-1403,-73), z entlang der Poststraße nach Süden, x nach hinten. Höhen über dem Hausfuß
import { T } from './landmarks_kit.js';
import { fenster } from './bau_fein.js';
const { PI, sin, cos, abs, round } = Math, W = .08483, UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
const STEIN = 0xa89a84, HELL = 0xb6a990, DUNKEL = 0x857a69, WEISS = 0xeae9e4, PUTZ = 0xb1b9ac, ZIEGEL = 0x9d6448, HAENGE = 0x8f6a55, BRAUN = 0x5f4f45, SCHIEFER = 0x53565b, GLAS = 0x27302f, ZINK = 0x8f9596;
// Werkzeuge für ein Haus mit Fußhöhe f
export const bank = (k, f) => {
  const hi = k.hi, fein = hi && !k.lite, B = f - k.base, h = y => y + B, zf = () => Math.floor(k.rnd() * 255);
  const kasten = (a, b, z0, c, d, z1, s = 'z') => k.box(a, h(b), z0, c, h(d), z1, s), feld = (a, b, c, d, z = 0) => k.quad([a, h(b), z], [c, h(b), z], [c, h(d), z], [a, h(d), z]);
  const quader = (c = STEIN) => k.set(c, T.ASHLAR, 11, 5);
  // Wand mit echten Öffnungen. R: { y, h, w, us, n Flügel, r Zeilen, d Laibung, rahmen Farbe, b Rahmenbreite, bank, giebel, wc }
  const wand = (w, y0, y1, farbe, R) => { farbe();
    k.facade(w, h(y0), h(y1), R.map(r => ({ y: h(r.y), h: r.h, w: r.w, us: r.us, cols: r.n ?? 2, rows: r.r ?? 4, d: r.d ?? .22, wc: r.wc ?? WEISS, arch: r.arch, seg: fein ? 14 : 6, ...(fein && !r.arch && !r.glatt ? { fill: [GLAS, T.CURTAIN, 252, 60] } : {}) })));
    for (const r of R) for (const u of r.us) { const a = u - r.w / 2, c = u + r.w / 2, b = r.b ?? .2, o = r.y + r.h;
      if (fein && !r.arch && !r.glatt) fenster(k, a, c, h(r.y), r.h, r.n ?? 2, r.wc ?? WEISS, GLAS, -(r.d ?? .22) + .02, -(r.d ?? .22) + .02, r.r ?? 4, 0);
      if (r.rahmen && !r.arch) { k.set(r.rahmen); if (fein) { kasten(a - b, r.y, 0, a, o, .05); kasten(c, r.y, 0, c + b, o, .05); kasten(a - b, o, 0, c + b, o + b, .06); } else { const z = hi ? .03 : .015; feld(a - b, r.y, a, o, z); feld(c, r.y, c + b, o, z); feld(a - b, o, c + b, o + b, z); } }
      if (r.bank !== 0 && hi) { k.set(r.bank ?? r.rahmen ?? DUNKEL); kasten(a - b - .06, r.y - .15, 0, c + b + .06, r.y, .17); }
      if (r.giebel && hi) { const g = r.w / 2 + b + .22, y = o + b + .16, n = fein ? 8 : 4, P = Array.from({ length: n + 1 }, (_, i) => { const t = -1 + 2 * i / n; return [u + t * g, y + .12 + .42 * (1 - t * t)]; }); k.set(r.rahmen); kasten(u - g, y - .02, 0, u + g, y + .12, .24); k.face([[u + g, h(y + .12), .08], ...P.slice(1, -1).reverse().map(p => [p[0], h(p[1]), .08]), [u - g, h(y + .12), .08]].reverse());
        for (let i = 0; i < n; i++) { const [p, q] = [P[i], P[i + 1]]; k.quad([p[0], h(p[1]), .24], [q[0], h(q[1]), .24], [q[0], h(q[1] + .13), .24], [p[0], h(p[1] + .13), .24]); k.quad([p[0], h(p[1] + .13), .24], [q[0], h(q[1] + .13), .24], [q[0], h(q[1] + .13), 0], [p[0], h(p[1] + .13), 0]); } } } };
  // Fugen der Bogensteine und Kante des Bogens
  const bogenfugen = (u, y, w, H, c, ring = .3, stein = STEIN) => { if (!hi) return; const r = w / 2, m = y + H - r, n = fein ? 12 : 6, p = (a, q, z, t = 0) => [u + cos(a) * q - sin(a) * t, h(m + sin(a) * q + cos(a) * t), z]; k.set(stein); for (let i = 0; i < n; i++) { const a = PI * i / n, b = PI * (i + 1) / n; k.quad(p(a, r - .01, .02), p(a, r + ring, .02), p(b, r + ring, .02), p(b, r - .01, .02)); }
    if (fein) { k.set(c); for (let i = 1; i < 12; i++) { const a = PI * i / 12; k.quad(p(a, r, .03, -.012), p(a, r + ring, .03, -.012), p(a, r + ring, .03, .012), p(a, r, .03, .012)); } for (let i = 0; i < 12; i++) { const a = PI * i / 12, b = PI * (i + 1) / 12; k.quad(p(a, r + ring - .02, .03), p(a, r + ring, .03), p(b, r + ring, .03), p(b, r + ring - .02, .03)); } } };
  const rohr = (u, y0, y1, z = 0) => { if (!hi) return; k.set(ZINK, T.METALL, 9, 30); kasten(u - .05, y0, z + .02, u + .05, y1, z + .13, 'yY'); if (fein) { k.set(0x7d8385); for (let y = y0 + 1.2; y < y1; y += 2.2) kasten(u - .07, y, z, u + .07, y + .04, z + .14); } };
  const dach = (c, ...P) => { k.set(c, c === SCHIEFER ? T.SLATE : T.TILE); k.face(P.map(p => [p[0], h(p[1]), p[2]])); };
  const schlot = (x, z, y0, y1) => { k.set(0x8a5b49, T.BRICK); k.box(x - .45, h(y0), z - .35, x + .45, h(y1), z + .35, 'y'); if (hi) { k.set(0x9b958b); k.box(x - .53, h(y1), z - .43, x + .53, h(y1 + .14), z + .43); } };
  // Kleine Gaube in Wandkoordinaten: weiß gerahmt, flacher Giebel
  const gaube = (u, y, z0, b, H, t, dachfarbe, o = {}) => k.dormer(u, h(y), b, H, z0, t, { wall: WEISS, wc: WEISS, roof: dachfarbe, rh: .22, ...o });
  return { hi, fein, h, kasten, feld, quader, wand, bogenfugen, rohr, dach, schlot, gaube, zf };
};

const P = {}; export { P as POST };
/* ---------- Ehemaliges Miele Haus, Poststraße 7 bis 13 ---------- */
P.miele_haus = { ids: [], c: [-1403, -73], ang: W, door: [-8.2, -.2], foot: [[-6.75, -29.6], [5.55, -29.7], [5.55, -15.4], [7.9, -15.4], [7.9, 14.9], [5.7, 14.9], [5.7, 29.25], [-6.05, 29.25], [-6.05, 19.5], [-6.85, 19.5], [-6.85, -19.9], [-6.75, -19.9]], build(k) {
  const { hi, fein, h, kasten, feld, quader, wand, bogenfugen, rohr, dach, schlot, gaube } = bank(k, 130.05), putz = () => k.set(PUTZ), X = -6.7, ZD = [HAENGE, T.TILE], RS = 0x8b8374;
  const oben = [[6.55, 2.15], [10.15, 2.15]].map(([y, H]) => ({ y, h: H, w: 1.25, n: 2, r: 4, rahmen: RS, bank: 0x79715f }));
  const eg = (w, L, tore = []) => { quader(); wand(w, -1.2, 5.05, quader, [...(L.length ? [{ y: .45, h: 3.45, w: 2.45, us: L, arch: 1, n: 4, r: 6, d: hi ? .6 : .2, bank: 0, wc: 0x5a5f5e }] : [])]); for (const u of L) bogenfugen(u, .45, 2.45, 3.45, 0x6d6455);
    k.set(DUNKEL); kasten(0, -1.2, 0, w, .42, .09); k.set(HELL); kasten(0, 5.0, 0, w, 5.25, .22); kasten(0, 5.25, 0, w, 5.5, .4); for (const [u, b, H, c, art] of tore) tor(u, b, H, c, art); };
  const tor = (u, b, H, c, art) => { k.set(0x1f2122); feld(u - b / 2, 0, u + b / 2, H, .1); if (!hi) return; k.set(HELL); kasten(u - b / 2 - .22, 0, 0, u - b / 2, H, .2); kasten(u + b / 2, 0, 0, u + b / 2 + .22, H, .2); kasten(u - b / 2 - .22, H, 0, u + b / 2 + .22, H + .3, .22);
    if (art) { const n = 4; k.set(c); for (let i = 0; i < n; i++) { const a = u - b / 2 + b * i / n; kasten(a + .02, .05, .1, a + b / n - .02, H - .04, .15); if (fein) { k.set(0x9a9384); for (let j = 1; j < 5; j++) kasten(a + .1, j * H / 5 - .02, .15, a + b / n - .1, j * H / 5 + .02, .165); k.set(c); } } } };
  // Seitenteile: Putz bis zum Gesims, darüber ein Geschoss mit Ziegeln verkleidet
  const seite = (w, us, L, tore, gz) => { eg(w, L, tore); wand(w, 5.5, 12.7, putz, us.length ? oben.map(r => ({ ...r, us })) : []); k.set(HELL); kasten(0, 12.6, 0, w, 12.78, .18); kasten(0, 12.78, 0, w, 12.95, .38);
    k.set(...ZD); k.quad([0, h(12.95), .16], [w, h(12.95), .16], [w, h(15.3), -.1], [0, h(15.3), -.1]);
    for (const u of us) { k.set(WEISS); kasten(u - .8, 13.35, -.2, u + .8, 15.05, .2, hi ? 'z' : 'zyY'); k.set(WEISS, T.WIN, 2, 3, 90 + round(u * 37) % 120); k.quad([u - .64, h(13.5), .215], [u + .64, h(13.5), .215], [u + .64, h(14.92), .215], [u - .64, h(14.92), .215], UV); if (hi) { k.set(0xd9d8d2); kasten(u - .88, 13.27, 0, u + .88, 13.37, .3); } }
    k.set(ZINK, T.METALL, 20, 9); kasten(0, 15.26, -.15, w, 15.42, .34); for (const u of gz) gaube(u, 16.35, -.35, 1.15, .72, 1.3, ZD); };
  k.wall([-6, -29.72], [-6, -19.9], w => { seite(w, [1.75, 4.9, 8.05], [1.95, 5.0, 8.1], [], [1.75, 4.9, 8.05]); rohr(w - .15, .4, 15.2, .1); });
  k.wall([X, -19.9], [X, -15.6], w => { seite(w, [2.75], [], [[2.65, 2.9, 3.3, 0x4a4d4b, 1]], [2.75]); });
  k.wall([X, 14.6], [X, 19.5], w => { seite(w, [2.05], [], [[2.25, 2.8, 2.9, 0xb0a894, 1]], [2.05]); });
  k.wall([-6, 19.5], [-6, 29.3], w => { seite(w, [1.85, 4.95, 8.05], [1.9, 5.0, 8.1], [], [1.85, 4.95, 8.05]); rohr(.15, .4, 15.2, .1); });
  for (const s of [-1, 1]) { const z = s * 19.7 - .2; quader(); k.box(X, h(-1.2), z - .06, -6, h(5.1), z + .06, 'xX'); putz(); k.box(X, h(5.1), z - .06, -6, h(12.9), z + .06, 'xX'); k.set(...ZD); k.box(X, h(12.9), z - .06, -6, h(15.3), z + .06, 'xX'); }
  // Mittelteil, 15 cm vor den Seiten, mit Staffelgiebel und drei runden Fenstern
  k.wall([X - .15, -15.6], [X - .15, 14.6], w => { const us = Array.from({ length: 9 }, (_, i) => 3 + i * 3.095), M = us.slice(3, 6), m = us[4], A = [...us.slice(0, 3), ...us.slice(6)];
    eg(w, us); wand(w, 5.5, 16, putz, [...oben.map(r => ({ ...r, us })), { y: 13.95, h: 1.3, w: 1.25, us: A, n: 2, r: 3, rahmen: RS, bank: 0x79715f }]);
    // Felder zwischen den Fenstern der drei mittleren Achsen, Sohlbänke unter den runden Fenstern
    for (const u of M) { k.set(0x8d8073); kasten(u - .72, 9.0, 0, u + .72, 9.98, .05); k.set(RS); kasten(u - .8, 12.98, 0, u + .8, 13.12, .13);
      const n = fein ? 24 : hi ? 14 : 8, K = r => Array.from({ length: n }, (_, i) => [u + cos(2 * PI * i / n) * r, h(14.42) + sin(2 * PI * i / n) * r]), a = K(.66), b = K(.86), t = hi ? .1 : .03; k.set(RS); for (let i = 0; i < n; i++) { const j = (i + 1) % n; k.quad([...a[i], t], [...b[i], t], [...b[j], t], [...a[j], t]); if (hi) { k.quad([...b[i], t], [...b[i], 0], [...b[j], 0], [...b[j], t]); k.quad([...a[j], t], [...a[j], .02], [...a[i], .02], [...a[i], t]); } }
      k.set(GLAS, T.CURTAIN, 252, 60); k.face(a.map(p => [...p, .02])); if (hi) { k.set(WEISS); kasten(u - .025, 13.78, .02, u + .025, 15.06, .06); kasten(u - .64, 14.4, .02, u + .64, 14.45, .06); if (fein) for (const s of [-1, 1]) { kasten(u + s * .33 - .018, 13.87, .02, u + s * .33 + .018, 14.97, .05); kasten(u - .56, 14.42 + s * .32 - .018, .02, u + .56, 14.42 + s * .32 + .018, .05); } } }
    if (hi) { k.set(RS); for (const s of [0, 1]) kasten(s ? w - 1.1 : -.04, 13.1, 0, s ? w + .04 : 1.1, 13.28, .16); }
    // Staffelgiebel mit Abdeckplatten, oben der Fuß des alten Fahnenmasts
    putz(); const G = [[0, 16], [w, 16], [w, 16.12], [m + 5.25, 16.12], [m + 5.25, 16.95], [m + 3.6, 16.95], [m + 3.6, 17.75], [m - 3.6, 17.75], [m - 3.6, 16.95], [m - 5.25, 16.95], [m - 5.25, 16.12], [0, 16.12]]; k.shape(G.map(p => [p[0], h(p[1])]), -.35, 0);
    k.set(HELL); for (const [a, c, y] of [[-.05, m - 5.25, 16.12], [m + 5.25, w + .05, 16.12], [m - 5.4, m - 3.6, 16.95], [m + 3.6, m + 5.4, 16.95], [m - 3.75, m + 3.75, 17.75]]) kasten(a, y, -.42, c, y + .14, .12, '');
    k.set(RS); kasten(m - .3, 17.3, -.3, m + .3, 18.55, .16, ''); if (hi) { k.set(HELL); kasten(m - .4, 18.5, -.42, m + .4, 18.66, .26, ''); k.lathe(m, -.07, [[.2, h(18.66)], [.3, h(18.9)], [.32, h(19.1)], [.16, h(19.25)], [.24, h(19.38)], [0, h(19.42)]], fein ? 14 : 8); }
    for (const s of [0, 1]) { putz(); const x = s ? w : 0; k.quad(...[[x, h(5.5), 0], [x, h(5.5), -.2], [x, h(16.1), -.35], [x, h(16.1), 0]][s ? 'slice' : 'reverse']()); }
    for (const u of [us[1], us[2], us[6], us[7]]) gaube(u, 16.7, -1.1, 1.15, .72, 1.3, ZD); rohr(.12, 5.6, 13); });
  // Rückseite: verputzte Seiten, dazwischen Ziegel mit zwei Treppenhäusern. Treppenhausfenster geschätzt
  const hof = [[6.5, 2.1], [10, 2.1]].map(([y, H]) => ({ y, h: H, w: 1.3, n: 2, r: 4, bank: 0x79715f })), HE = [0x7a6357, T.BRICK];
  const hs = (w, us) => { wand(w, -1.2, 5.2, quader, [{ y: 1.9, h: 2.5, w: 1.15, us, n: 2, r: 4, bank: HELL }]); wand(w, 5.2, 15.4, putz, [...hof.map(r => ({ ...r, us })), { y: 13.7, h: 1.25, w: 1.25, us, n: 2, r: 3, bank: 0x79715f }]); k.set(HELL); kasten(0, 5.1, 0, w, 5.28, .12); k.set(ZINK, T.METALL, 20, 9); kasten(0, 15.1, 0, w, 15.28, .4); rohr(w - .2, 0, 15.1); };
  k.wall([5.55, -15.4], [5.52, -29.74], w => hs(w, [1.75, 5.35, 8.95, 12.5])); k.wall([5.74, 29.29], [5.66, 14.93], w => hs(w, [1.7, 5.3, 8.9, 12.5]));
  k.wall([7.16, 10.24], [7.14, -10.83], w => { const us = Array.from({ length: 7 }, (_, i) => 1.25 + i * 3.1); wand(w, -1.2, 15.4, () => k.set(...HE), [{ y: 1.8, h: 2.6, w: .95, us: Array.from({ length: 13 }, (_, i) => 1.25 + i * 1.545), n: 2, r: 4, bank: HELL }, ...[[6.4, 2.1], [10, 2.1], [13.7, 1.2]].map(([y, H]) => ({ y, h: H, w: 1.3, us, n: 2, r: 4, bank: HELL }))]); k.set(0xb7ad9d); kasten(0, -1.2, 0, w, 1.5, .06); k.set(ZINK, T.METALL, 20, 9); kasten(0, 15.1, 0, w, 15.28, .4); });
  for (const [a, b] of [[14.92, 10.24], [-10.83, -15.41]]) { const x = 7.85; k.wall([x, a], [x, b], w => { wand(w, -1.2, 15, () => k.set(...HE), hi ? [{ y: .1, h: 2.3, w: 1.2, us: [w / 2], n: 1, r: 1, bank: 0, wc: 0x55594f }, ...[3.6, 6.9, 10.2].map(y => ({ y, h: 2.6, w: 1.7, us: [w / 2], n: 3, r: 5, bank: HELL }))] : []); }); k.set(...HE); for (const z of [a, b]) k.quad([5.6, h(-1.2), z], [x, h(-1.2), z], [x, h(15), z], [5.6, h(15), z]); dach(ZIEGEL, [x + .3, 14.72, a + .1], [x + .3, 14.72, b - .1], [5.5, 16.95, b - .1], [5.5, 16.95, a + .1]); }
  // Dach: durchgehender First, zum Hof in der Mitte flacher
  const F = 22.1, N = -29.73, S = 29.3; dach(ZIEGEL, [.1, F, N], [-6.35, 15.02, N], [-6.35, 15.02, -19.9], [.1, F, -19.9]); dach(ZIEGEL, [.1, F, -19.9], [-6.4, 15, -19.9], [-6.4, 15, 19.5], [.1, F, 19.5]); dach(ZIEGEL, [.1, F, 19.5], [-6.35, 15.02, 19.5], [-6.35, 15.02, S], [.1, F, S]);
  dach(ZIEGEL, [.1, F, -15.4], [5.95, 14.95, -15.4], [5.95, 14.95, N], [.1, F, N]); dach(ZIEGEL, [.1, F, S], [6.05, 14.95, S], [6.05, 14.95, 14.9], [.1, F, 14.9]); dach(ZIEGEL, [.1, F, 14.9], [7.55, 15.05, 14.9], [7.55, 15.05, -15.4], [.1, F, -15.4]);
  k.set(0xb9b3a6); for (const z of [-15.4, 14.9]) k.face([[.1, h(F), z], [5.6, h(16.8), z], [5.6, h(15.3), z]]); for (const z of [N + .02, S - .02]) k.face([[.1, h(F - .05), z], [5.6, h(15.3), z], [-6, h(15.3), z]]);
  if (hi) { k.set(0x8f5338); k.box(-.05, h(F - .06), N, .25, h(F + .1), S, 'y'); } for (const [x, z] of [[1, -26.5], [-.6, -10.8], [1.2, 3], [.9, 21.5]]) schlot(x, z, 20.8, 23.4);
  k.wall([7.35, 14.2], [7.35, -14.7], w => { for (let i = 0; i < 9; i++) gaube(1.9 + i * 3.1, 16.3, -1.2, 1.5, 1.05, 1.7, ZD); });
} };

/* ---------- Gemeinsame Teile der beiden Hotels von 1912: Bogengeschoss, Pfeilergeschosse, Säulengang mit Balkon, Mansarde, Rundgiebel ---------- */
const hotel = (k, f, C) => { const B = bank(k, f), { hi, fein, h, kasten, wand, bogenfugen, gaube } = B, { SD, BD, ST, SH, SF } = C, glatt = () => k.set(C.putz ?? ST);
  // Bogenfenster im Erdgeschoss: weiße Rahmen, graue Brüstung, darüber Glas im Bogen
  const laden = (u, tuer) => { if (!hi) return; const z = -.3; k.set(0x5e6263); kasten(u - 1.4, .15, z, u + 1.4, .95, z + .06); k.set(WEISS); for (const y of [.15, .95, 3.05]) kasten(u - 1.42, y, z, u + 1.42, y + .11, z + .1); for (const s of [-1.36, -.46, .46, 1.36]) kasten(u + s - .05, .2, z, u + s + .05, 3.1, z + .1); if (tuer) { k.set(WEISS); kasten(u - .42, .2, z + .02, u + .42, 1.1, z + .09); } };
  const eg = (w, L, tueren = [L.length - 1]) => { wand(w, -1.3, 5.1, () => k.set(C.eg, T.ASHLAR, 12, 5), [{ y: .1, h: 4.2, w: 2.85, us: L, arch: 1, d: hi ? .32 : .1, bank: 0, n: 3, r: 2, wc: 0x8d9290 }]); for (const [i, u] of L.entries()) { laden(u, tueren.includes(i)); bogenfugen(u, .1, 2.85, 4.2, 0x786c57, .5, C.eg); if (hi) { k.set(SH); k.shape([[u - .18, h(4.2)], [u + .18, h(4.2)], [u + .27, h(4.95)], [u - .27, h(4.95)]], 0, .12); } }
    k.set(0x5d564b); let a = 0; for (const u of [...L, 99]) { const b = Math.min(w, u - 1.43); if (b > a) kasten(a, -1.3, 0, b, .7, .06); a = u + 1.43; } k.set(SH); kasten(0, 5.0, 0, w, 5.22, .16); };
  // Obergeschosse mit Wandpfeilern, Relieffeldern und Segmentgiebeln
  const og = (w, L, pf, tuer) => { const f = { w: 1.3, us: L, n: 2, rahmen: SF, bank: SH, b: .2 }; wand(w, 5.2, 12.95, glatt, [{ ...f, y: tuer ? 5.55 : 6.4, h: tuer ? 2.95 : 2.15, r: 2, ...(tuer ? { bank: 0 } : {}) }, { ...f, y: 10.05, h: 2.0, r: 2, giebel: 1 }]);
    for (const u of L) { k.set(SH); kasten(u - .72, 8.95, 0, u + .72, 9.75, .07); if (hi) { k.set(SF); if (fein) { k.push().move(u, h(9.35), .08); k.scale(.3, .24, .05); k.ball(0, 0, 0, 1, 8); k.pop(); } else kasten(u - .25, 9.17, .07, u + .25, 9.53, .11); } }
    for (const u of pf) { k.set(SH); kasten(u - .36, 5.4, 0, u + .36, 12.0, .14); if (!hi) continue; k.set(SF); kasten(u - .43, 5.4, 0, u + .43, 5.75, .19); kasten(u - .43, 11.75, 0, u + .43, 12.15, .2); if (fein) { k.set(C.rille); for (const s of [-.2, 0, .2]) kasten(u + s - .045, 5.95, .14, u + s + .045, 11.55, .155); } }
    k.set(SH); kasten(0, 12.15, 0, w, 12.5, .2); kasten(0, 12.5, 0, w, 12.75, .42); if (fein) { k.set(SF); for (let u = .2; u < w; u += .42) kasten(u, 12.28, .2, u + .2, 12.5, .34); } k.set(ZINK, T.METALL, 20, 9); kasten(0, 12.75, 0, w, 12.95, .62); };
  const mansarde = (a, b, ea = 0, eb = 0, z = .45) => { k.set(...SD); k.quad([a - ea * z, h(12.93), z], [b + eb * z, h(12.93), z], [b - eb * 1.1, h(15.9), -1.1], [a + ea * 1.1, h(15.9), -1.1]); }, rundgaube = u => { gaube(u, 13.35, .05, 1.45, 1.75, 1.5, SD, { round: 1, rh: .42 }); if (hi) { k.set(WEISS); kasten(u - .85, 15.05, -.3, u + .85, 15.17, .16); kasten(u - .8, 13.25, 0, u + .8, 13.37, .18); } };
  // Säulengang mit Balkon, zwischen den Säulen von und bis steht er weiter vor
  const saeulengang = (w, ax, von, bis, tief) => {
    const t = i => i >= von && i <= bis ? tief : .85; for (const [i, u] of ax.entries()) { const z = t(i); k.set(0x5d564b); kasten(u - .4, -1.3, z - .4, u + .4, .85, z + .4, ''); k.set(SH); if (fein) { k.lathe(u, z, [[.36, h(.85)], [.36, h(1.0)], [.3, h(1.08)], [.27, h(4.0)], [.3, h(4.06)], [.37, h(4.2)]], 18); k.set(SF); for (let j = 0; j < 14; j++) { const a = 2 * PI * j / 14; k.push().move(u + cos(a) * .285, 0, z + sin(a) * .285).rotY(-a); k.box(-.012, h(1.15), -.02, .012, h(3.9), .02, 'yYx'); k.pop(); } k.set(SH); } else k.cyl(u, z, .29, h(.85), h(4.2), hi ? 10 : 6, false); kasten(u - .4, 4.18, z - .4, u + .4, 4.35, z + .4, ''); }
    const platte = (a, b, z) => { k.set(C.eg); kasten(a, 4.35, 0, b, 5.05, z + .33, ''); k.set(SH); kasten(a - .06, 5.05, 0, b + .06, 5.3, z + .46, ''); }; if (von) platte(-.05, ax[von] - .37, .85); platte(ax[von] - .39, ax[bis] + .4, tief); if (bis < ax.length - 1) platte(ax[bis] + .38, w + .05, .85);
    const gitter = (a, b, z) => { k.set(SH); if (!hi) { kasten(a, 6.12, z - .1, b, 6.28, z + .1); return; } kasten(a, 6.12, z - .12, b, 6.28, z + .12, ''); kasten(a, 5.3, z - .1, b, 5.42, z + .1, ''); const n = round((b - a) / (fein ? .22 : .42)); for (let i = 0; i < n; i++) { const u = a + (b - a) * (i + .5) / n; if (fein) k.lathe(u, z, [[.045, h(5.42)], [.075, h(5.6)], [.04, h(5.85)], [.06, h(6.12)]], 6); else k.box(u - .07, h(5.42), z - .07, u + .07, h(6.12), z + .07, 'yY'); } };
    for (let i = 0; i < ax.length - 1; i++) { const z = Math.min(t(i), t(i + 1)) === .85 && Math.max(t(i), t(i + 1)) > 1 ? .85 : t(i); gitter(ax[i] + .28, ax[i + 1] - .28, z + .1); }
    for (const [i, u] of ax.entries()) { const z = t(i) + .1; k.set(SH); kasten(u - .3, 5.3, z - .3, u + .3, 6.4, z + .3, ''); if (hi && (i < von || i > bis)) { k.set(SF); k.ball(u, h(6.62), z, .26, fein ? 10 : 6, .9); k.ball(u, h(6.98), z, .16, fein ? 8 : 5); } }
    k.set(SH); for (const u of [ax[von], ax[bis]]) { k.box(u - .1, h(6.12), .95, u + .1, h(6.28), tief - .15, 'z'); if (hi) for (let j = 0; j < (tief - 1.15) / .2; j++) k.box(u - .055, h(5.3), 1.1 + j * .2, u + .055, h(6.12), 1.21 + j * .2, 'yY'); } };
  // Geschoss mit Volutenpfeilern über dem Hauptgesims, darüber der flache Rundgiebel
  const rundgiebel = (a0, a1, us, ax, hoch, fenster) => {
    const m = (a0 + a1) / 2; k.push().move(a0, 0, -.05); wand(a1 - a0, 12.9, 16, glatt, [{ y: 13.8, h: 1.5, w: 1.25, us: us.map(u => u - a0), n: 2, r: 2, rahmen: SF, bank: SH }]); k.pop(); for (const u of ax) { k.set(SH); if (hi) k.shape([[u - .5, h(12.95)], [u + .5, h(12.95)], [u + .42, h(13.9)], [u + .26, h(14.6)], [u + .3, h(15.75)], [u - .3, h(15.75)], [u - .26, h(14.6)], [u - .42, h(13.9)]], -.05, .16); else kasten(u - .35, 12.95, -.05, u + .35, 15.75, .1); }
    k.set(SH); kasten(a0 - .1, 15.75, -.1, a1 + .1, 16.0, .24); kasten(a0 - .2, 16.0, -.1, a1 + .2, 16.18, .42);
    const n = fein ? 22 : hi ? 12 : 6, H = hoch, b = (a1 - a0) / 2, R = (b * b + H * H) / (2 * H), g = Math.asin(b / R), bg = (r, i) => { const a = -g + 2 * g * i / n; return [m + sin(a) * r, h(16.15 + H - R) + cos(a) * r]; }, I = Array.from({ length: n + 1 }, (_, i) => bg(R, i)), O = Array.from({ length: n + 1 }, (_, i) => bg(R + .36, i));
    k.set(C.putz ?? 0xc3b495); k.face([...I.map(p => [...p, 0])].reverse()); for (let i = 0; i < n; i++) { k.set(SH); k.quad([...I[i], .36], [...I[i + 1], .36], [...O[i + 1], .36], [...O[i], .36]); k.quad([...I[i], 0], [...I[i + 1], 0], [...I[i + 1], .36], [...I[i], .36]); k.set(ZINK, T.METALL, 20, 9); k.quad([...O[i], .4], [...O[i + 1], .4], [...O[i + 1], -4.3], [...O[i], -4.3]); }
    for (const [d, y, b, rund] of fenster) { const u = m + d; if (rund) { const N = fein ? 18 : 10, K = q => Array.from({ length: N }, (_, i) => [u + cos(2 * PI * i / N) * q, h(y) + sin(2 * PI * i / N) * q]), A = K(b), B = K(b + .16); k.set(SF); for (let i = 0; i < N; i++) { const j = (i + 1) % N; k.quad([...A[i], .06], [...B[i], .06], [...B[j], .06], [...A[j], .06]); } k.set(GLAS, T.CURTAIN, 252, 60); k.face(A.map(p => [...p, .03])); if (hi) { k.set(WEISS); kasten(u - b, y - .03, .03, u + b, y + .03, .07); kasten(u - .03, y - b, .03, u + .03, y + b, .07); } continue; }
      if (!hi) continue; k.set(SF); kasten(u - b / 2 - .25, y - .13, 0, u + b / 2 + .25, y + 1.3, .1); k.set(WEISS, T.WIN, 2, 3, 120); k.quad([u - b / 2, h(y), .115], [u + b / 2, h(y), .115], [u + b / 2, h(y + 1.1), .115], [u - b / 2, h(y + 1.1), .115], UV); k.set(SH); kasten(u - b / 2 - .3, y - .2, 0, u + b / 2 + .3, y - .08, .2); }
    for (const x of [a0, a1]) { k.set(ST); k.quad([x, h(12.9), -.05], [x, h(12.9), -1.6], [x, h(16.1), -1.6], [x, h(16.1), -.05]); } };
  return { ...B, eg, og, mansarde, rundgaube, saeulengang, rundgiebel };
};
/* ---------- Ehemaliges Hotel zur Post, Poststraße 5 ---------- */
P.hotel_zur_post = { ids: [], c: [-1405.72, -116.73], ang: W, door: [-10, .1], foot: [[-6.7, -57.75], [9.13, -57.83], [9.13, -46.8], [5.55, -46.6], [5.55, -29.85], [-6.7, -29.75]].map(p => [p[0] - 1, p[1] + 43.8]), build(k) {
  const C = { SD: [SCHIEFER, T.SLATE], BD: [BRAUN, T.TILE], ST: 0xb0a084, SH: 0xc0b195, SF: 0x94866e, eg: 0xb0a084, rille: 0xa3947a }, { h, kasten, wand, rohr, dach, schlot, gaube, eg, og, mansarde, rundgaube, saeulengang, rundgiebel } = hotel(k, 129.78, C), { SD, BD } = C; k.push().move(-1, 0, 43.8);
  const us = [2.2, 6.1, 10.1, 14, 17.9, 21.75, 25.6], ax = [.36, 4.15, 8.05, 12.05, 15.95, 19.8, 23.7, 27.64];
  k.wall([-6.7, -57.75], [-6.7, -29.74], w => { eg(w, us); og(w, us, ax, 1);
    saeulengang(w, ax, 2, 5, 1.75);
    mansarde(0, 7.9, 1); mansarde(20, w); for (const u of [us[0], us[1], us[5], us[6]]) rundgaube(u); gaube(5, 16.6, -2.1, 1.1, 1.0, 1.4, BD); gaube(23.6, 16.6, -2.1, 1.1, 1.0, 1.4, BD); rohr(.12, .7, 12.7, .16); rohr(w - .1, .7, 12.7, .16);
    rundgiebel(7.75, 20.25, us.slice(2, 5), ax.slice(2, 6), 2.75, [[0, 16.75, 1]]); });
  // Nordseite zur Straßenbiegung, ohne Säulengang
  const LN = [2.05, 5.9, 9.75, 13.6]; k.wall([9.13, -57.83], [-6.7, -57.75], w => { eg(w, LN); og(w, LN, [.36, 3.95, 7.8, 11.7, w - .36]); mansarde(0, w, 0, 1); for (const u of LN) rundgaube(u); for (const u of [3.9, 7.8, 11.7]) gaube(u, 16.55, -2.0, 1.05, .95, 1.3, BD); rohr(w - .1, .7, 12.7, .16); });
  // Hofseiten, geschätzt: heller Putz mit einfachen Fenstern
  const hof = (w, L) => { wand(w, -1.3, 13, () => k.set(0xc6bfb0), [1.6, 6.4, 10.05].map(y => ({ y, h: 1.9, w: 1.15, us: L, n: 2, r: 3, bank: 0x8c8574 }))); mansarde(0, w, 0, 0, .1); k.set(ZINK, T.METALL, 20, 9); kasten(0, 12.8, 0, w, 12.95, .3); for (const u of L) gaube(u, 13.5, -.35, 1.3, 1.4, 1.4, SD); };
  k.wall([5.55, -29.85], [5.55, -46.7], w => hof(w, [2.4, 6.2, 10, 13.8])); k.wall([5.55, -46.75], [9.13, -46.8], w => hof(w, []));
  // Dach über dem Mansardknick: Walmdach mit angesetztem Flügel nach Osten
  const y = 15.88, F = 23.3, w = -5.6, o = 4.45, n = -56.7, s = -30.85, e = 9.13, q = -47.9; dach(BRAUN, [w, y, n], [w, y, s], [-.55, F, -36.2], [-.55, F, -51.2]); dach(BRAUN, [e, y, n], [w, y, n], [-.55, F, -51.2], [e, F, -51.2]); dach(BRAUN, [w, y, s], [o, y, s], [-.55, F, -36.2]); dach(BRAUN, [o, y, s], [o, y, q], [-.55, F, -51.2], [-.55, F, -36.2]); dach(BRAUN, [o, y, q], [e, y, q], [e, F, -51.2], [-.55, F, -51.2]);
  dach(SCHIEFER, [-6.7, 12.95, -29.75], [5.55, 12.95, -29.75], [o, y, s], [w, y, s]); k.set(0xb9b3a6); k.face([[e, h(12.9), n - 1], [e, h(12.9), q + 1], [e, h(y), q], [e, h(F), -51.2], [e, h(y), n]]); schlot(2.2, -33.4, 19, 23.6); k.pop();
} };

/* ---------- Ehemaliges Bahnhofshotel, Poststraße 17 am Platz vor dem Bahnhof ---------- */
P.bahnhofshotel = { ids: [], c: [-1385, -20], ang: W, door: [0, 12], foot: [[-7.25, 29.35], [5.7, 29.35], [5.75, 44.85], [40.7, 44.72], [40.8, 57.3], [-7.25, 58.05]].map(p => [p[0] - 13.44, p[1] - 54.34]), build(k) {
  const C = { SD: [0x4d4845, T.TILE], BD: [0x4d4845, T.TILE], ST: 0xa5977c, SH: 0xb5a88d, SF: 0x94866e, eg: 0xa99b80, rille: 0x968970, putz: 0xcbc09c }, { h, kasten, wand, rohr, dach, schlot, gaube, eg, og, mansarde, rundgaube, saeulengang, rundgiebel } = hotel(k, 130.05, C), { SD, BD } = C; k.push().move(-13.44, 0, -54.34);
  const klein = L => { for (const u of L) gaube(u, 16.6, -2.1, 1.1, 1.0, 1.4, BD); };
  // Platzseite nach Süden: je vier Achsen, in der Mitte tiefer Säulengang und Rundgiebel
  k.wall([-7.25, 58.05], [40.8, 57.3], w => { const us = [2.95, 6.85, 10.75, 14.55, 18.5, 22.3, 26.2, 30.1, 34.25, 38.05, 41.9, 45.75], ax = [.4, 4.9, 8.8, 12.65, 16.45, 20.4, 24.25, 28.15, 32.2, 36.15, 40, 43.8, w - .4]; eg(w, us, [2, 5, 6, 8]); og(w, us, ax, 1); saeulengang(w, ax, 4, 8, 3.2);
    mansarde(0, 16.2, 1); mansarde(32.4, w, 0, 1); for (const u of [...us.slice(0, 4), ...us.slice(8)]) rundgaube(u); klein([4.9, 8.8, 12.6, 36.1, 40, 43.8]); for (const u of [.12, 16.1, 32.5, w - .12]) rohr(u, .7, 12.7, .16); rundgiebel(16.15, 32.45, us.slice(4, 8), ax.slice(4, 9), 3.6, [[-2, 17.1, 1.2], [2, 17.1, 1.2], [-5, 17.35, .42, 1], [5, 17.35, .42, 1]]); });
  // Poststraße nach Westen
  k.wall([-7.25, 29.35], [-7.25, 58.05], w => { const us = [2.3, 6.05, 10.05, 14, 17.85, 21.8, 25.7], ax = [.4, 4.15, 8, 12.05, 15.95, 19.9, 23.75, w - .4]; eg(w, us, [5]); og(w, us, ax, 1); saeulengang(w, ax, 2, 5, 3); mansarde(0, w, 0, 1); us.forEach(rundgaube); klein([8, 15.9, 21]); rohr(.12, .7, 12.7, .16); });
  // Ostseite ohne Säulengang
  k.wall([40.8, 57.3], [40.7, 44.72], w => { const us = [2.6, 6.35, 10.3]; eg(w, us, []); og(w, us, [.36, 4.45, 8.3, w - .36]); mansarde(0, w, 1); us.forEach(rundgaube); klein([4.45, 8.3]); rohr(.12, .7, 12.7, .16); });
  // Hofseiten: Fenster abgelesen, Balkone und Treppenhaus vereinfacht
  const HF = 0xc2bdb0, hof = (w, S, g = []) => { for (const [a, b, R] of S) { k.push().move(a, 0, 0); wand(b - a, -1.2, 13, () => k.set(HF), R.map(([L, y, H, c]) => ({ y, h: H, w: c, us: L.map(u => u - a), n: 2, r: 3, bank: 0x8c8574 }))); k.pop(); } mansarde(0, w, 0, 0, .1); k.set(ZINK, T.METALL, 20, 9); kasten(0, 12.8, 0, w, 12.95, .3); for (const u of g) gaube(u, 13.5, -.35, 1.3, 1.4, 1.4, SD); };
  const drei = L => [[L, 1.5, 1.6, 1.1], [L, 6.4, 1.6, 1.1], [L, 10, 1.6, 1.1]];
  k.wall([5.75, 44.85], [5.72, 29.35], w => { hof(w, [[0, 6.6, drei([2.3, 5.3])], [6.6, 10, [[[8.3], 1.6, 1.6, 1.1], [[8.3], 5.2, 2.3, 1], [[8.3], 8.5, 2.3, 1]]], [10, w, drei([11.6])]], [2.3, 5.3, 8.3, 11.6]); for (const y of [5, 8.3]) { k.set(0x8b8478); kasten(6.5, y, 0, 10.1, y + .18, 1.3, ''); k.set(0x4a4d4f); kasten(6.5, y + 1.05, 1.24, 10.1, y + 1.12, 1.3, ''); for (let u = 6.55; u < 10.1; u += .44) kasten(u, y + .18, 1.25, u + .04, y + 1.06, 1.29, 'yY'); } });
  const tuer = (a, b, m) => [a, b, [[[m], .1, 2.3, 1.1], [[m], 6.6, 1.7, 1.05], [[m], 10.1, 1.7, 1.05]]], nurOben = (a, b, m) => [a, b, [[[m], 1.6, 1.6, 1.05], [[m], 10.1, 1.7, 1.05]]];
  k.wall([40.7, 44.72], [28.4, 44.77], w => hof(w, [tuer(0, 3.65, 2.45), nurOben(3.65, 6.05, 4.85), tuer(6.05, 8.45, 7.25), nurOben(8.45, w, 9.65)], [2.45, 4.85, 7.25, 9.65]));
  k.wall([28.4, 44.77], [19.05, 44.8], w => hof(w, [[0, w, drei([1.8, 4.9, 7.8])]], [1.8, 4.9, 7.8])); k.wall([13, 44.83], [5.75, 44.85], w => hof(w, [[0, w, drei([1.8, 4.9])]], [1.8, 4.9]));
  // Treppenhaus am Hof
  k.wall([19.05, 42.5], [13, 42.5], w => wand(w, -1.2, 16, () => k.set(HF), [[2.5, 2.1], [6.3, 2.5], [11.8, 1.5]].map(([y, H]) => ({ y, h: H, w: 1.5, us: [3], n: 3, r: 4, bank: 0x8c8574 })))); k.set(HF); k.box(13, h(-1.2), 42.52, 13.04, h(16), 46.4, 'yY'); k.box(19.01, h(-1.2), 42.52, 19.05, h(16), 46.4, 'yY'); dach(0x4d4845, [12.8, 16, 42.2], [16, 19.8, 42.2], [16, 19.8, 49.5], [12.8, 16, 46.3]); dach(0x4d4845, [16, 19.8, 42.2], [19.25, 16, 42.2], [19.25, 16, 46.3], [16, 19.8, 49.5]); k.set(HF); k.face([[19.05, h(16), 42.5], [13, h(16), 42.5], [16, h(19.7), 42.5]]);
  // Dach über dem Mansardknick: Winkel mit Walm nach Norden, Westen und Osten
  const y = 15.88, F = 23.3, D = 0x4d4845, w = -6.15, o = 4.65, s = 56.9, e = 39.7, n = 45.95; dach(D, [w, y, 30.45], [w, y, s], [-.4, F, 50.7], [-.4, F, 35.6]); dach(D, [w, y, s], [e, y, s - .7], [34, F, 50.9], [-.4, F, 50.7]); dach(D, [e, y, s - .7], [e, y, n - .15], [34, F, 50.9]); dach(D, [e, y, n - .15], [o, y, n], [-.4, F, 50.7], [34, F, 50.9]); dach(D, [o, y, n], [o, y, 30.45], [-.4, F, 35.6], [-.4, F, 50.7]); dach(D, [o, y, 30.45], [w, y, 30.45], [-.4, F, 35.6]); dach(D, [w, y, 30.45], [o, y, 30.45], [5.72, 12.95, 29.35], [-7.25, 12.95, 29.35]);
  schlot(33.4, 50.8, 21, 24.6); schlot(24.5, 50.8, 21, 24.4); schlot(3, 41, 19, 24); k.pop();
} };
export const TXT_PO = { miele_haus: ['Ehemaliges Miele Haus', '1928 nach Plänen von Markwort und Seibert als Verkaufshaus gebaut. Umriss, Dach und Fenster gemessen, Einzelheiten nach Fotos, Hofseite teils geschätzt.'], hotel_zur_post: ['Ehemaliges Hotel zur Post', '1912 von Markwort und Seibert erbaut, mit Säulengang, Balkon und Rundgiebel. Umriss, Dach und Fenster gemessen, Schmuck nach Fotos, Hofseite geschätzt.'], bahnhofshotel: ['Ehemaliges Bahnhofshotel', '1912 von Markwort und Seibert erbaut, mit Säulengang, Balkon und Rundgiebel zum Platz. Umriss, Dach und Fenster gemessen, Schmuck nach Fotos, Höfe vereinfacht.'] };
