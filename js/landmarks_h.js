// Wahrzeichen Teil H: Kollegiengebäude am Luisenplatz (Regierungspräsidium). Grundriss und Höhen aus LoD2, Aufriss nach Fotos.
import { A } from './landmarks_a.js';
import { T, offsetPoly, rect } from './landmarks_kit.js';
const { sin, cos, PI, abs, hypot } = Math;
export const H = {};
const SAND = 0x94604f, SAND2 = 0x7f5144, PUTZ = 0xf1eee4, LADEN = 0x1e3b2d, SCHIEFER = 0x454b54;

H.kollegiengebaeude = { ids:['DEHE06120001nA5A'], c:[-17.05,-71.6], ang:.2145, door:[0,9.8], foot:[[-24.45,-8.95],[24.45,-8.95],[24.45,8.95],[8.15,8.95],[8.15,9.65],[-8.15,9.65],[-8.15,8.95],[-24.45,8.95]], build(k) {
  const E = 13.7, M = 17.45, X = 24.4, Z = 8.95, fr = { c:SAND, w:.17, t:.07 }, hi = k.hi;
  // Fensterladen mit Rahmen und Lamellen, offen neben dem Fenster
  const laden = (u, y, w, h) => { for (const s of [-1, 1]) { const x = u + s*(w/2 + .5); k.set(LADEN); k.box(x-.3, y, 0, x+.3, y+h, .07, 'z'); if (hi && !k.lite) { k.set(0x16291f); for (const [a, b] of [[y+.12, y+h*.47], [y+h*.53, y+h-.12]]) k.box(x-.21, a, .06, x+.21, b, .078, 'z'); } } };
  const quader = (u, w = .95) => { k.set(SAND2); k.box(u-w/2, .6, 0, u+w/2, E, .1, 'z'); if (hi) { k.set(SAND); for (let y = .7; y < E-.4; y += .62) k.box(u-w/2-.02, y, 0, u+w/2+.02, y+.54, .15, 'z'); } };
  const reihe = (w, us) => [{ y:1.55, h:2.35, w:1.25, us, cols:2, rows:4, fr, d:.22 }, { y:6.15, h:2.45, w:1.25, us, cols:2, rows:4, fr, d:.22 }, { y:10.55, h:2.2, w:1.25, us, cols:2, rows:4, fr, d:.22 }];
  const flaeche = (w, us, ecken) => { k.set(PUTZ); const R = reihe(w, us); k.facade(w, 0, E, R); for (const r of R) for (const u of us) laden(u, r.y, r.w, r.h); k.set(SAND2); k.box(0, 0, 0, w, .75, .12, 'z'); k.set(SAND); for (const y of [4.75, 9.45]) k.box(0, y, 0, w, y+.28, .1, 'z'); for (const u of ecken) quader(u); };
  const ax = (a, b, n) => Array.from({ length:n }, (_, i) => a + (b-a)*(i+.5)/n), L = 16.25;
  k.wall([-X, Z], [-X+L, Z], w => flaeche(w, ax(1.1, w-.2, 5), [.5])); k.wall([X-L, Z], [X, Z], w => flaeche(w, ax(.2, w-1.1, 5), [w-.5]));
  k.wall([X, Z], [X, -Z], w => flaeche(w, ax(1, w-1, 5), [.5, w-.5])); k.wall([-X, -Z], [-X, Z], w => flaeche(w, ax(1, w-1, 5), [.5, w-.5])); k.wall([X, -Z], [-X, -Z], w => flaeche(w, ax(1, w-1, 14), [.5, w-.5]));
  // Mittelteil: fünf Achsen, Bogenfenster, Pilaster aus rotem Sandstein, Brüstung mit Wappen
  const m = X - L, V = Z + .7;
  k.wall([-m, V], [m, V], w => { const us = ax(1.0, w-1.0, 5), g = us[1]-us[0]; k.set(PUTZ);
    k.facade(w, 0, E, [{ y:1.2, h:2.85, w:1.45, us:us.filter((_, i) => i !== 2), arch:3, cols:2, rows:4, fr, d:.25 }, { y:5.7, h:3.05, w:1.45, us, arch:1, cols:2, rows:5, fr, d:.25 }, { y:10.35, h:2.4, w:1.3, us, arch:3, cols:2, rows:4, fr, d:.22 }]);
    us.forEach((u, i) => { if (i !== 2) laden(u, 1.2, 1.45, 2.5); laden(u, 5.7, 1.45, 2.4); laden(u, 10.35, 1.3, 2.2); });
    k.set(SAND2); k.box(0, 0, 0, w, .75, .14, 'z'); k.set(SAND); for (const y of [4.75, 9.45]) k.box(0, y, 0, w, y+.3, .14, 'z');
    for (const u of [.5, w-.5]) quader(u, 1);
    for (let i = 0; i < 4; i++) { const u = us[i] + g/2; k.set(SAND); k.box(u-.32, .75, 0, u+.32, E-.5, .16, 'z'); k.set(SAND2); k.box(u-.42, .75, 0, u+.42, 1.25, .24, 'z'); k.box(u-.42, 5.05, 0, u+.42, 5.5, .24, 'z'); k.box(u-.44, E-1.15, 0, u+.44, E-.75, .26, 'z'); k.box(u-.38, E-1.35, 0, u+.38, E-1.2, .22, 'z'); }
    // Portal
    const c = w/2; k.set(SAND2); k.box(c-1.5, 0, 0, c-.95, 3.9, .42, 'z'); k.box(c+.95, 0, 0, c+1.5, 3.9, .42, 'z'); k.box(c-1.7, 3.9, 0, c+1.7, 4.35, .6, 'z'); k.set(0x4a2f1e); k.box(c-.95, 0, 0, c+.95, 2.9, .06, 'z'); k.set(0x382213); for (const s of [-1, 1]) k.box(c+s*.47-.32, .3, .05, c+s*.47+.32, 2.6, .1, 'z'); k.set(PUTZ, T.WIN, 4, 1, 60); k.quad([c-.95, 2.95, .07], [c+.95, 2.95, .07], [c+.95, 3.85, .07], [c-.95, 3.85, .07], [[0,0],[1,0],[1,1],[0,1]]);
    // Gesims und Balustrade
    k.set(SAND); k.box(-.15, E-.5, -.7, w+.15, E-.1, .3); k.box(-.35, E-.1, -.7, w+.35, E+.3, .55); k.push().move(0, 0, .15); k.balustrade([[.1, 0], [c-1.3, 0]], E+.3, 1.15, .42, false); k.balustrade([[c+1.3, 0], [w-.1, 0]], E+.3, 1.15, .42, false); k.pop();
    // Wappenaufsatz mit Voluten und Krone
    k.set(SAND2); k.box(c-1.3, E+.3, -.15, c+1.3, E+1.55, .4); const P = []; for (let i = 0; i <= 16; i++) { const t = -1 + i/8; P.push([c + t*1.25, E+1.55 + 1.5*(1-t*t)**.7 + .12*cos(t*9)]); } k.shape([[c-1.25, E+1.5], ...P, [c+1.25, E+1.5]].filter((q, i, a) => !i || hypot(q[0]-a[i-1][0], q[1]-a[i-1][1]) > .02), 0, .4);
    k.set(SAND); k.push().move(c, E+1.6, .4).scale(.72, .95, .28); k.ball(0, 0, 0, 1, 14); k.pop(); k.push().move(c, E+2.75, .25); k.lathe(0, 0, [[.34, 0], [.42, .3], [.3, .42], [.36, .55], [.12, .95], [0, 1.0]], 12); k.pop(); });
  for (const s of [-1, 1]) k.wall(s > 0 ? [m, V] : [-m, Z], s > 0 ? [m, Z] : [-m, V], w => { k.set(SAND); k.quad([0,0,0],[w,0,0],[w,E,0],[0,E,0]); });
  // Hauptgesims
  const R = rect(-X, -Z, X, Z); k.set(SAND); k.band(R, E-.42, E, .12, .28); k.set(0x6d7378); k.loft(offsetPoly(R, .42), E, offsetPoly(R, .42), E+.14); k.loft(offsetPoly(R, .42), E+.14, offsetPoly(R, .15), E+.2);
  // Mansarddach: unten geschwungen und steil, darüber flaches Walmdach
  k.set(SCHIEFER, T.SLATE); const pr = [[.3,E+.1],[-.05,E+.45],[-.28,E+1.1],[-.42,E+2.1],[-.55,M-.15]]; for (let i = 0; i < pr.length-1; i++) k.loft(offsetPoly(R, pr[i][0]), pr[i][1], offsetPoly(R, pr[i+1][0]), pr[i+1][1]);
  k.set(0x5a6067); k.loft(offsetPoly(R, -.55), M-.15, offsetPoly(R, -.2), M-.1); k.loft(offsetPoly(R, -.2), M-.1, offsetPoly(R, -.2), M+.05); k.set(SCHIEFER, T.SLATE); k.roof(-X+.2, -Z+.2, X-.2, Z-.2, M+.05, 6.4, { ov:0, hip:1.0 });
  // Mansardfenster mit Segmentbogen und Läden
  const gaube = (u, w = 1.15) => { const y = E+.85, h = 1.95; k.set(0x7d848b); const a = k.archPts(u, y-.12, w+.5, h+.42, 3, hi ? 8 : 4); k.shape([[u-w/2-.25, y-.12], [u+w/2+.25, y-.12], ...a.slice().reverse()], -1.0, .02); k.set(PUTZ, T.WIN, 2, 4, 40); const b = k.archPts(u, y, w, h, 3, hi ? 8 : 4), q = [[u-w/2, y], [u+w/2, y], ...b.slice().reverse()]; k.face(q.map(p => [p[0], p[1], .04]), q.map(p => [(p[0]-u+w/2)/w, (p[1]-y)/h]));
    if (hi) { k.set(0xe9e6dc); k.box(u-w/2-.07, y, 0, u-w/2, y+h-.1, .08, 'z'); k.box(u+w/2, y, 0, u+w/2+.07, y+h-.1, .08, 'z'); } k.set(LADEN); for (const s of [-1, 1]) { const x = u + s*(w/2+.37); k.box(x-.26, y, -.5, x+.26, y+h-.25, .1, 'z'); } };
  const seite = (a, b, us) => k.wall(a, b, w => { k.push().move(0, 0, -.12); for (const u of us(w)) gaube(u); k.pop(); });
  seite([-X, Z], [X, Z], () => [...ax(1.1, L-.2, 5), ...ax(L+1, 2*X-L-1, 5).filter((_, i) => i !== 2), ...ax(2*X-L+.2, 2*X-1.1, 5)]); seite([X, Z], [X, -Z], w => ax(1, w-1, 5)); seite([-X, -Z], [-X, Z], w => ax(1, w-1, 5)); seite([X, -Z], [-X, -Z], w => ax(1, w-1, 12));
  // kleine Rundgauben, Firstknauf
  for (const s of [1, -1]) for (const x of [-15.5, -8.2, 0, 8.2, 15.5]) { k.push().move(x, M+1.75, s*(Z-2.35)); if (s < 0) k.rotY(PI); k.set(0x767d84); k.shape(k.archPts(0, 0, .8, .95, 1, 10).concat([[.4, -.3], [-.4, -.3]]).reverse(), -1.2, .3); k.set(PUTZ, T.WIN, 1, 1, 30); k.quad([-.24, .15, .32], [.24, .15, .32], [.24, .68, .32], [-.24, .68, .32], [[0,0],[1,0],[1,1],[0,1]]); k.pop(); }
  k.set(0x8b9299); k.lathe(0, 0, [[.12, M+6.4], [.2, M+6.7], [.05, M+7], [.03, M+8]], 8);
}};

// Runde Schirmdächer der Haltestellen rund um das Denkmal: Mittelpfeiler, dunkler Ring, helles Kegeldach mit Lichtkuppel
export const SCHIRME = [[-44.5,-10], [-26.8,1.6], [14,-14.6], [33,9.4]];
const mon = A.ludwigsmonument;
H.ludwigsmonument = { ...mon, build(k) { mon.build.call(this, k); const c = cos(mon.ang), s = sin(mon.ang);
  for (const [X, Z] of SCHIRME) { const u = X - mon.c[0], w = Z - mon.c[1]; k.push().move(u*c - w*s, 0, u*s + w*c);
    k.set(0x2b3340); k.box(-.3, -.5, -.3, .3, 2.75, .3, 'y'); if (k.hi) for (let i = 0; i < 4; i++) { k.push().rotY(i*PI/2); k.shape([[.3, 1.7], [1.5, 2.72], [.3, 2.72]], -.04, .04); k.pop(); }
    k.set(0x39424c); k.lathe(0, 0, [[0, 2.7], [2.2, 2.7], [2.32, 2.76], [2.32, 2.94], [2.2, 3]], 32); k.set(0x9fae9f, T.SEAM); k.lathe(0, 0, [[2.2, 3], [.55, 3.75]], 32); k.set(0xe9eceb); k.lathe(0, 0, [[.55, 3.75], [.52, 3.95], [.36, 4.14], [0, 4.22]], 18);
    k.set(0x7a4a3a); k.lathe(0, 0, [[1.05, .42], [1.05, .5], [.35, .5]], 24); k.set(0x59606a); k.lathe(0, 0, [[.9, -.4], [.9, .42]], 24); k.pop(); } } };
