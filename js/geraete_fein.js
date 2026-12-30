// Kleinteile an Spielgeräten, Gerätehäusern und Sandkästen aus oeffentlich.js (TEILE). street.js legt sie nur in der Nähe dazu, nie in der Handystufe.
// Alles hier ist nach üblicher Bauart geschätzt: Ketten, Schrauben, Griffe, Pfostenkappen, Schuhe, Fugen. Lage und Art der Geräte ändern sich nicht.
import * as THREE from 'three';
const { PI, cos, sin, hypot, round } = Math;
const ZINK = '#a4a9aa', DUNKEL = '#2a2622', HOLZ = '#9a7148', HOLZD = '#6f4f31', ROT = '#b8352b', GELB = '#e0b030', BLAU = '#2f6fa8', GUMMI = '#26292a';
const schraube = (g, x, y, z, a = 'z', r = .014) => { const d = { x: [.012, 0, 0], '-x': [-.012, 0, 0], y: [0, .012, 0], z: [0, 0, .012], '-z': [0, 0, -.012] }[a]; g.set(ZINK, .4, .8); g.tube([x, y, z], [x + d[0], y + d[1], z + d[2]], r, r * .75, 7); };
const schuh = (g, x, z, r = .08) => { g.set('#7d8386', .45, .7); g.tube([x, -.02, z], [x, .16, z], r, r, 10); g.tube([x, -.02, z], [x, .012, z], r * 1.7, r * 1.7, 12); for (const s of [1, -1]) schraube(g, x, .1, z + s * r, s > 0 ? 'z' : '-z', .012); };
const kappe = (g, x, y, z, r = .075, c = GUMMI) => { g.set(c, .6); g.lathe([[r, -.03], [r, .012], [r * .6, .045], [0, .052]], 10, matrix(x, y, z)); };
const kette = (g, a, b, r = .012) => { const l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = round(l / .055), P = t => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t); g.set('#b4babc', .35, .85); for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1.12) / n), u = i % 2 ? [r, 0, 0] : [0, 0, r]; for (const s of [1, -1]) g.tube([p[0] + u[0] * s, p[1], p[2] + u[2] * s], [q[0] + u[0] * s, q[1], q[2] + u[2] * s], .0045, .0045, 4); } };
const griff = (g, a, b, c = ROT) => { g.set(c, .5); g.tube(a, b, .03, .03, 9); g.set(GUMMI, .7); g.tube(a, a.map((v, i) => v + (b[i] - v) * .06), .036, .036, 9).tube(b.map((v, i) => v + (a[i] - v) * .06), b, .036, .036, 9); };
const ring = (g, x, y, z, r, d = .008, n = 14) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI; g.tube([x + cos(a) * r, y, z + sin(a) * r], [x + cos(b) * r, y, z + sin(b) * r], d, d, 4); } };
export const NAHGERAET = {
  oSchaukel(g) {
    for (const x of [-1.9, 1.9]) for (const s of [1, -1]) schuh(g, x, s, .072);
    for (const x of [-1.83, 1.83]) { g.set('#7d8386', .45, .7); g.box(x, 2.43, 0, .16, .2, .22, .02); for (const y of [2.38, 2.48]) for (const s of [1, -1]) schraube(g, x, y, s * .112, s > 0 ? 'z' : '-z'); kappe(g, x > 0 ? 2.0 : -2.0, 2.45, 0, .078); }
    for (const [x, w] of [[-.85, .16], [.85, -.08]]) { for (const s of [.2, -.2]) { g.set('#7d8386', .4, .8); g.tube([x + s, 2.45, 0], [x + s, 2.335, 0], .024, .02, 8); g.tube([x + s - .03, 2.35, 0], [x + s + .03, 2.35, 0], .012, .012, 6); kette(g, [x + s, 2.34, 0], [x + s, 2.4 - cos(w) * 1.88, sin(w) * 1.88]); }
      const y = 2.4 - cos(w) * 1.92, z = sin(w) * 1.92; g.set('#101213', .8); g.box(x, y + .022, z, .44, .006, .16, .002); for (let i = -4; i < 5; i++) g.box(x + i * .045, y + .027, z, .012, .005, .14); for (const s of [.215, -.215]) schraube(g, x + s, y + .02, z, 'y', .016); }
  },
  oNest(g) {
    for (const x of [-1.5, 1.5]) for (const s of [1, -1]) schuh(g, x, s, .066); for (const s of [1.55, -1.55]) kappe(g, s, 2.5, 0, .066);
    const n = 40; g.set('#1e2226', .9); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = a + .07; g.tube([cos(a) * .495, .55, sin(a) * .495], [cos((a + b) / 2) * .55, .61, sin((a + b) / 2) * .55], .007, .007, 3).tube([cos((a + b) / 2) * .55, .61, sin((a + b) / 2) * .55], [cos(b) * .605, .55, sin(b) * .605], .007, .007, 3); }
    for (const [x, z] of [[.4, .4], [-.4, .4], [.4, -.4], [-.4, -.4]]) { g.set(ZINK, .35, .85); ring(g, x, .6, z, .035, .008, 8); g.tube([x > 0 ? .7 : -.7, 2.5, 0], [x > 0 ? .7 : -.7, 2.4, 0], .02, .016, 7); }
    g.set(GUMMI, .9); for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) if (i * i + k * k < 8) g.ball(i * .15, .545, k * .15, .018, 1, .8, 1, 6);
  },
  oRutsche(g) {
    for (const x of [-.45, .45]) for (const z of [-2, -1.1]) { schuh(g, x, z, .064); kappe(g, x, 2.35, z, .06, ROT); for (const y of [1.44, 1.72, 2.16]) schraube(g, x + Math.sign(x) * .05, y, z, x > 0 ? 'x' : '-x'); }
    g.set(HOLZD, .9); for (let i = 1; i < 7; i++) g.box(0, 1.537, -2.05 + i / 7, .98, .003, .012); griff(g, [-.42, 2.1, -1.06], [.42, 2.1, -1.06], GELB);
    g.set(GUMMI, .85); for (let i = 0; i < 5; i++) g.tube([-.32, .295 + i * .28, -2.35 + i * .065], [.32, .295 + i * .28, -2.35 + i * .065], .017, .017, 6);
    g.set('#8c9294', .4, .7); for (const s of [1, -1]) { g.tube([s * .25, .28, 2.05], [s * .25, 0, 2.05], .022, .022, 7); g.tube([s * .25, .85, .5], [s * .25, 0, .5], .022, .022, 7); schraube(g, s * .28, 1.5, -1.02, s > 0 ? 'x' : '-x'); }
  },
  oTurm(g) {
    for (const x of [-.75, .75]) for (const z of [-.75, .75]) { schuh(g, x, z, .075); for (const y of [1.45, 1.62, 2.1]) for (const s of [1, -1]) schraube(g, x, y, z + s * .068, s > 0 ? 'z' : '-z'); }
    g.set(HOLZD, .9); for (let i = 1; i < 11; i++) g.box(-.8 + i * .1455, 1.497, 0, .01, .003, 1.56); // Fugen im Boden
    g.set('#8e2a22', .7); for (const s of [1, -1]) { const w = -s * .62; for (let i = -4; i <= 4; i++) g.box(s * .55 + cos(w) * i * .15 - 0, 3.28 + sin(w) * i * .15 + .027, 0, .012, .008, 1.95, 0, [0, 0, w]); } g.set(HOLZD, .8); g.box(0, 3.69, 0, .16, .05, 2, .01); // Dachbretter und First
    g.set('#c4962a', .7); for (const z of [-.76, .76]) for (let i = 1; i < 10; i++) g.box(-.7 + i * .14, 1.85, z + Math.sign(z) * .016, .008, .6, .003); g.set(HOLZ, .8); for (const z of [-.76, .76]) g.box(0, 2.18, z, 1.44, .06, .08, .012);
    g.set(BLAU, .5); g.tube([-.775, 1.98, .4], [-.79, 1.98, .4], .13, .13, 18); g.set('#dfe6ea', .3); g.tube([-.79, 1.98, .4], [-.796, 1.98, .4], .095, .095, 18); // Bullauge
    for (let i = 0; i < 6; i++) { g.set(HOLZD, .95); g.box(-1.0 - i * .12, 1.327 - i * .24, -.35, .17, .004, .66); for (const z of [-.66, -.04]) schraube(g, -1.0 - i * .12, 1.328 - i * .24, z, 'y', .012); }
    for (const z of [-.7, 0]) { g.set(ZINK, .4, .7); g.tube([-.8, 2.25, z], [-.98, 2.12, z], .018, .018, 7).tube([-.98, 2.12, z], [-1.68, .8, z], .018, .018, 7).tube([-1.68, .8, z], [-1.68, 0, z], .018, .018, 7); }
    griff(g, [.8, 2.3, -.4], [.8, 2.3, .4], GELB); g.set('#8c9294', .4, .7); for (const z of [-.25, .25]) g.tube([3.2, .33, z], [3.2, 0, z], .022, .022, 7).tube([2, .92, z], [2, 0, z], .022, .022, 7);
    g.set(ROT, .7); for (let i = 0; i <= 5; i++) for (let j = 0; j <= 5; j++) g.ball(-.7 + i * .28, .05 + 1.4 * j / 5, 2.1 - 1.3 * j / 5, .024, 1, 1, 1, 6); // Knoten im Kletternetz
  },
  oNetz(g) {
    const E = [[2.6, 0], [0, 2.6], [-2.6, 0], [0, -2.6]]; schuh(g, 0, 0, .1); for (const [x, z] of E) { g.set('#7d8386', .45, .7); g.tube([x, -.02, z], [x, .03, z], .14, .14, 14); g.tube([x, .02, z], [x * .985, .16, z * .985], .034, .03, 8); schraube(g, x, .03, z, 'y', .02); }
    for (let i = 0; i < 4; i++) { const a = E[i], b = E[(i + 1) % 4]; for (let k = 0; k < 7; k++) { const t = .08 + k * .125, s = 1 - t, y = .05 + 3.85 * t; g.set(ROT, .6); g.ball(a[0] * s, y, a[1] * s, .034, 1, 1, 1, 7); g.set(ZINK, .4, .8); const m = 6 - k; for (let q = 1; q < m; q++) g.ball((a[0] + (b[0] - a[0]) * q / m) * s, y, (a[1] + (b[1] - a[1]) * q / m) * s, .02, 1, 1, 1, 6); } }
  },
  oFeder(g) {
    g.set('#7d8386', .45, .7); g.box(0, .012, 0, .34, .024, .34, .006); for (const x of [-.13, .13]) for (const z of [-.13, .13]) schraube(g, x, .024, z, 'y', .018); g.box(0, .385, 0, .22, .02, .22, .004);
    for (const s of [1, -1]) { g.set('#f4f4f0', .4); g.ball(s * .062, .915, .473, .028, 1, 1, .7, 8); g.set('#141617', .3); g.ball(s * .07, .918, .49, .014, 1, 1, .6, 7); g.set(GUMMI, .8); g.tube([s * .14, .86, .18], [s * .215, .86, .18], .026, .026, 8); g.tube([s * .05, .45, .16], [s * .2, .45, .16], .022, .022, 8); g.set(GELB, .5); g.ball(s * .066, .99, .33, .045, .5, 1.1, .8, 7); }
    g.set('#141617', .6); g.box(0, .8, .518, .08, .012, .02, .004);
  },
  oWippe(g) {
    g.set(GUMMI, .95); for (const s of [1, -1]) { g.geo(ringform(.2, .07), matrix(s * 1.5, .02, 0)); } for (const z of [-.2, .2]) for (const x of [-.25, .25]) { g.set('#7d8386', .45, .7); g.tube([x, -.01, z], [x, .012, z], .075, .075, 12); schraube(g, x + .05, .012, z, 'y'); }
    g.set(ZINK, .4, .8); g.tube([0, .55, -.26], [0, .55, .26], .03, .03, 10); for (const s of [1, -1]) { schraube(g, 0, .55, s * .26, s > 0 ? 'z' : '-z', .026); g.set(GUMMI, .8); for (const z of [-.18, .18]) g.tube([s * 1.15, .9 + s * .15, z], [s * 1.15, .97 + s * .15, z], .026, .026, 8); g.tube([s * 1.15, .95 + s * .15, -.12], [s * 1.15, .95 + s * .15, .12], .024, .024, 8); }
  },
  oKaruss(g) {
    g.set('#5f676a', .7, .4); for (let i = 0; i < 26; i++) for (let k = 1; k < 5; k++) if (i % (5 - k) === 0) g.box(cos(i / 26 * 2 * PI) * k * .2, .173, sin(i / 26 * 2 * PI) * k * .2, .07, .006, .014, 0, [0, -i * 1.1, 0]); // Riffelblech
    g.set(GELB, .5); g.lathe([[.34, .84], [.34, .875], [0, .885]], 22); g.set(ZINK, .4, .8); for (let i = 0; i < 4; i++) { const a = i * PI / 2; g.tube([cos(a) * .95, .17, sin(a) * .95], [cos(a) * .95, .185, sin(a) * .95], .06, .06, 12); schraube(g, cos(a) * .95 + .04, .185, sin(a) * .95, 'y', .01); } g.ball(0, .9, 0, .05, 1, .6, 1, 10);
    g.set(HOLZ, .8); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; g.box(cos(a) * .62, .42, sin(a) * .62, .24, .04, .42, .012, [0, -a, 0]); g.set('#8d9294', .45, .7); g.tube([cos(a) * .62, .17, sin(a) * .62], [cos(a) * .62, .4, sin(a) * .62], .022, .022, 7); g.set(HOLZ, .8); }
  },
  oHaus(g) {
    g.set(HOLZD, .9); for (const z of [-.6, .6]) for (let i = 1; i < 6; i++) g.box(0, .05 + i * .1, z + Math.sign(z) * .0205, 1.38, .007, .003); for (let i = 1; i < 6; i++) g.box(-.7215, .05 + i * .1, 0, .003, .007, 1.18);
    g.set('#3c6537', .8); for (const s of [1, -1]) for (let i = -5; i < 6; i++) g.box(i * .15, 1.6 + cos(s * .72) * .028, s * .37 + sin(s * .72) * .028, .01, .006, .94, 0, [s * .72, 0, 0]); g.set(HOLZD, .8); g.box(0, 1.915, 0, 1.78, .04, .12, .01, 0);
    for (const x of [-.7, .7]) for (const z of [-.6, .6]) for (const y of [.12, .58, 1.28]) schraube(g, x, y, z + Math.sign(z) * .046, z > 0 ? 'z' : '-z', .011); g.set(HOLZ, .85); g.box(0, .34, -.38, 1.3, .045, .3, .012); for (const x of [-.55, .55]) g.box(x, .16, -.38, .08, .32, .26); g.set('#caa46c', .7); g.box(0, .79, .66, .5, .02, .1, .004);
  },
  oReck(g) { for (const [x, h] of [[-1.5, 1.3], [0, 1.6], [1.5, 1.6]]) { schuh(g, x, 0, .052); kappe(g, x, h, 0, .046); } for (const [x, y] of [[-1.5, 1.25], [0, 1.25], [0, 1.55], [1.5, 1.55]]) { g.set('#7d8386', .45, .75); g.tube([x, y - .045, 0], [x, y + .045, 0], .054, .054, 12); schraube(g, x, y, .054); } },
  oTisch(g) { g.set('#7f8789', .4, .7); for (let i = -20; i <= 20; i++) g.box(0, .85, i * .038, .024, .11, .006); g.set('#8c8a82', .95); for (const x of [-.8, .8]) g.box(x, .02, 0, .3, .06, 1.2, .01); for (const z of [-.7, .7]) for (const s of [1, -1]) schraube(g, s * .02, .78, z, 'y', .012); g.set('#c9c7bd', .8); for (const z of [-.7635, .7635]) g.box(0, .73, z, 2.7, .05, .002); },
  oSeil(g) { for (const s of [1, -1]) { for (const z of [-1, 1]) schuh(g, s * 10, z, .095); g.set('#7d8386', .45, .7); g.box(s * 10, 3.25, 0, .22, .2, .3, .02); for (const z of [.152, -.152]) schraube(g, s * 10, 3.25, z, z > 0 ? 'z' : '-z', .022); g.set(GUMMI, .8); g.tube([s * 9.4, 3.13 - (s < 0 ? -.03 : .03), 0], [s * 9.1, 3.13 - (s < 0 ? -.01 : .06), 0], .05, .05, 9); } g.set('#c0392b', .5); g.box(-3, 2.82, 0, .24, .16, .06, .015); kette(g, [-3, 2.74, 0], [-3, .9, 0]); },
  oBalken(g) { for (const s of [1, -1]) { g.set('#c79a66', .9); g.tube([s * 1.6, .38, 0], [s * 1.603, .38, 0], .094, .094, 14); g.set(HOLZD, .9); for (const r of [.03, .058, .082]) for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, b = (i + 1) / 14 * 2 * PI; g.tube([s * 1.605, .38 + cos(a) * r, sin(a) * r], [s * 1.605, .38 + cos(b) * r, sin(b) * r], .002, .002, 3); } }
    for (let i = 0; i < 4; i++) { const x = -1.2 + i * .75, y = .25 + (i % 3) * .1, z = 1 + (i % 2) * .3; g.set('#c79a66', .9); g.tube([x, y, z], [x, y + .004, z], .138, .138, 14); g.set(HOLZD, .9); for (const r of [.04, .08, .115]) ring(g, x, y + .006, z, r, .002); } g.set(HOLZD, .95); g.tube([-.9, .479, .01], [.5, .474, -.01], .003, .003, 3); g.tube([-.2, .455, .06], [1.3, .45, .055], .003, .003, 3); },
  // Bretterfugen, Türbeschläge und Regenrinne am Gerätehaus, Maß 1 x 1 in der Fläche
  oSchupp(g) { g.set('#5f4a34', .9); for (const s of [1, -1]) for (let i = 1; i < 16; i++) { g.box(-.5 + i / 16, 1.05, s * .501, .004, 2.08, .002); g.box(s * .501, 1.05, -.5 + i / 16, .002, 2.08, .004); } g.set('#4d3b2a', .85); g.box(0, 1.94, .52, .38, .05, .012); for (const x of [-.18, .18]) g.box(x, .98, .52, .02, 1.88, .012); g.set('#23211f', .5, .6); for (const y of [.42, 1.6]) g.box(-.08, y, .514, .14, .045, .006); g.set('#c9a94a', .35, .8); g.box(.12, .92, .528, .016, .05, .01, .002); },
  // Brettkanten am Sandkasten, Länge 1 entlang x
  oBohle(g) { g.set('#c0925f', .85); g.box(.5, .252, 0, 1, .006, .17); g.set(HOLZD, .95); g.box(.002, .1, 0, .004, .31, .203); for (const z of [-.04, .05]) g.box(.5, .2555, z, .98, .002, .004); },
  // Saum und Naht am Sonnensegel
  oSegel(g) { const n = 12, Y = (u, v) => 2.85 - .9 * (u * 2) * (v * 2) * .5 - .35 * (1 - 4 * u * u) * (1 - 4 * v * v), zug = (a, b) => a * (1 - .16 * (1 - 4 * b * b)), P = (u, v) => [zug(u, v), Y(u, v) + .004, zug(v, u)]; g.set('#d9d7d0', .8, 0, 0, 1); for (const e of [-.5, .5]) for (let i = 0; i < n; i++) { const a = i / n - .5, b = (i + 1) / n - .5; g.tube(P(e, a), P(e, b), .008, .008, 4).tube(P(a, e), P(b, e), .008, .008, 4); } g.set(ZINK, .35, .85); for (const u of [-.49, .49]) for (const v of [-.49, .49]) g.ball(u, Y(u, v), v, .012, 1, 2.6, 1, 7); }
};
function ringform(r, d) { return new THREE.TorusGeometry(r, d, 8, 18); }
function matrix(x, y, z) { return new THREE.Matrix4().makeTranslation(x, y, z); }
