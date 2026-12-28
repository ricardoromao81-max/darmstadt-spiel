// Nordbad: Hallenbad von 2021 und Freibad von 2023. Paket werkstatt/nordbad, dort steht, was gemessen und was geschätzt ist.
// Gebäudemaß in Metern: u nach Osten, v nach Süden, Nullpunkt Nordwestecke der Halle, y = 0 ist die Platte am Eingang (139,80 m über dem Meer)
import { T, rect } from './landmarks_kit.js';
const C0 = [847.7, -1738], ANG = -.1415, PLATTE = 139.8, DECK = -.03, TRAUF = 4.1, NIEDRIG = 5.35, HOCH = 8.75;
const HOLZ = [0xb7aa9c, T.ASHLAR, 1, 255], WARM = [0xc9a378, T.ASHLAR, 1, 255], GLAS = [0x4a5a60, T.CURTAIN, 255, 255], RAHMEN = 0x2b3033, STEIN = [0xb0a89b, T.PAVE], BETON = [0xc4c1b8, T.STEIN], DACH = 0xa3a7a7, BLECH = 0xb9bdbd, SOLAR = [0x1d2634, T.METALL, 17, 10], GRAU = [0x8b8378, T.ASHLAR, 2, 255], STAHL = 0xc9cfd1, SCHIRM = 0xefe8d3;
const welt = (u, v) => [C0[0] + u * Math.cos(ANG) + v * Math.sin(ANG), C0[1] - u * Math.sin(ANG) + v * Math.cos(ANG)];
const bau = (c, foot, door, f) => ({ ids: [], frei: 1, c: welt(...c), ang: ANG, door: [door[0] - c[0], door[1] - c[1]], foot: foot.map(p => [p[0] - c[0], p[1] - c[1]]), build(k) { const H = (u, v) => k.H(u - c[0], v - c[1]) + k.base - PLATTE; k.push().move(-c[0], PLATTE - k.base, -c[1]); f(k, H, k.hi && !k.lite); k.pop(); } });
const feld = (k, x0, y0, x1, y1, z = 0) => k.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
const holz = (k, x0, y0, x1, y1, z = 0) => { k.set(...HOLZ); feld(k, x0, y0, x1, y1, z); };
// Glaswand von x0 bis x1: Scheiben alle s Meter, Riegel auf den Höhen q
function glas(k, x0, x1, y0, y1, s, q = [], z = -.12) {
  k.set(...GLAS); feld(k, x0, y0, x1, y1, z); k.set(RAHMEN);
  const n = Math.max(1, Math.round((x1 - x0) / s)), nah = k.hi && !k.lite, m = nah ? 1 : k.hi ? 2 : 6, b = nah ? .035 : k.hi ? .05 : .08;
  for (let i = 0; i <= n; i += m) { const x = x0 + (x1 - x0) * i / n; nah ? k.box(x - b, y0, z, x + b, y1, z + .14, 'zyY') : feld(k, x - b, y0, x + b, y1, z + .02); }
  for (const y of [y0 + .05, y1 - .05, ...q]) nah ? k.box(x0, y - .05, z, x1, y + .05, z + .1, 'zxX') : feld(k, x0, y - .06, x1, y + .06, z + .02);
}
const kante = (k, a, b, y) => k.wall(a, b, w => { k.set(BLECH); k.box(-.05, y - .06, -.35, w + .05, y + .1, .05); }); // Blechabdeckung am Dachrand
const pfeil = (k, x, y, h, z) => { k.shape([[x, y + h], [x + h * .82, y + h * .62], [x + h * .2, y]], z, z); k.set(...HOLZ); k.shape([[x + h * .19, y + h * .8], [x + h * .55, y + h * .62], [x + h * .27, y + h * .3]], z + .012, z + .012); };
const quader = (k, u0, y0, v0, u1, y1, v1, skip = 'y') => k.box(u0, y0, v0, u1, y1, v1, skip);
const solar = (k, L, y) => { k.set(...SOLAR); for (const [a, b, c, d] of L) quader(k, a, y, b, c, y + .2, d); };
const leuchte = (k, u, v, y) => { k.set(0x5d6265); k.cyl(u, v, .06, y, y + 5.4, 8, false); k.cyl(u, v, .36, y + 5.4, y + 5.5, 12); };
const rohr = (k, P, r = .025) => { for (let i = 0; i + 1 < P.length; i++) k.rod(P[i], P[i + 1], r, k.hi && !k.lite ? 6 : 4); };

function halle(k, H, fein) {
  const f = k.hi;
  // Hohe Halle
  k.wall([62, 0], [0, 0], w => { k.set(...BETON); feld(k, 0, -2, w, 0); holz(k, 0, 0, 1.6, HOCH); holz(k, w - 1.6, 0, w, HOCH); holz(k, 1.6, 7.35, w - 1.6, HOCH); glas(k, 1.6, w - 1.6, 0, 7.35, 2.4, [TRAUF]); });
  k.wall([62, 58], [62, 0], w => { k.set(...BETON); feld(k, 0, -.6, w, 0); glas(k, 0, w - .1, 0, TRAUF, 1.6); holz(k, 0, TRAUF, w, HOCH); });
  k.wall([62, 71], [62, 58], w => { k.set(...BETON); feld(k, 0, -.6, w, 0); glas(k, 0, w, 0, TRAUF, 1.6); holz(k, 0, TRAUF, w, 5.5); });
  k.wall([62, 92.5], [62, 71], w => { k.set(...BETON); feld(k, 0, -.6, w, 0); glas(k, .1, w, 0, TRAUF, 1.6); holz(k, 0, TRAUF, w, HOCH); });
  k.wall([15, 92.5], [62, 92.5], w => { k.set(...BETON); feld(k, 0, -.6, w, 0); glas(k, 0, 13.6, 0, TRAUF, 1.35); holz(k, 0, TRAUF, 13.6, HOCH); glas(k, 13.6, 45.9, 0, 7.6, 2.69, [4.2]); holz(k, 13.6, 7.6, 45.9, HOCH); holz(k, 45.9, 0, w, HOCH); });
  k.wall([0, 0], [0, 32], w => { k.set(...BETON); feld(k, 0, -1.2, w, 0); glas(k, .1, w, 0, TRAUF, 1.25); holz(k, 0, TRAUF, w, HOCH); k.sign('NORD', 29.3, 5.6, .05, 1.4, { color: '#f2f1ec' }); if (fein) { k.set(0x33383a); for (const x of [6, 16, 26]) k.box(x - .3, 7.6, 0, x + .3, 7.75, .35); } });
  for (const [a, b] of [[[0, 32], [15, 32]], [[15, 32], [15, 92.5]]]) k.wall(a, b, w => holz(k, 0, NIEDRIG, w, HOCH));
  k.set(DACH); k.flat([[0, 0], [62, 0], [62, 58], [35, 58], [35, 71], [62, 71], [62, 92.5], [15, 92.5], [15, 32], [0, 32]], HOCH - .02);
  // Rücksprung im Dach, nach Osten offen, mit Oberlichtern
  k.set(0x989c9c); k.flat(rect(35, 58, 62, 71), 5.48); for (const [a, b] of [[[62, 71], [35, 71]], [[35, 71], [35, 58]], [[35, 58], [62, 58]]]) k.wall(a, b, w => { holz(k, 0, 5.4, w, 5.9); glas(k, 0, w, 5.9, 8.1, 2.4); holz(k, 0, 8.1, w, HOCH); });
  for (const [a, b] of [[[62, 0], [0, 0]], [[62, 58], [62, 0]], [[62, 92.5], [62, 71]], [[15, 92.5], [62, 92.5]], [[0, 0], [0, 32]], [[0, 32], [15, 32]], [[15, 32], [15, 92.5]]]) kante(k, a, b, HOCH);
  // Technik auf dem Dach, Solarfelder, Lichtkuppeln
  k.set(0xb4b8b8, T.SEAM); for (const [a, b, c, d] of [[18, 47, 20, 77.5], [20, 47, 29.5, 51], [20, 60.5, 29.5, 64.5], [20, 73.5, 29.5, 77.5]]) quader(k, a, HOCH, b, c, 11.4, d);
  solar(k, [[3.2, 5.2, 16.8, 28.8], [16.8, 8.7, 20.8, 28.8], [23.7, 8.7, 41, 12.2], [42, 8.7, 59.5, 12.2]], HOCH + .05); k.set(0xe2e4e2); for (const u of [20.5, 31.5, 43]) quader(k, u - .8, HOCH, 5, u + .8, HOCH + .5, 6.6);
  // Niedriger Westflügel, Vordach und Kiosk unter einem Dach, dahinter die Umkleiden im Freien
  k.wall([0, 32], [0, 94.6], w => { k.set(...BETON); feld(k, 0, -.6, w, 0); glas(k, 0, w, 0, TRAUF, 1.25); k.set(0xf2f1ec); pfeil(k, w - 5.5, 2.1, .85, -.02); k.sign('NORD', w - 2.5, 1.75, .02, 1.2, { color: '#f2f1ec' }); });
  k.wall([0, 32], [0, 137], w => { holz(k, 0, TRAUF, w, NIEDRIG); if (fein) { k.set(0x33383a); for (let x = 4; x < w; x += 9.6) k.box(x - .22, 4.75, 0, x + .22, 4.87, .3); } });
  k.set(DACH); k.flat(rect(0, 32, 15, 92.5), NIEDRIG - .02); k.flat(rect(0, 92.5, 15, 137), NIEDRIG - .02); k.flat(rect(0, 137, 4, 172.5), NIEDRIG - .02);
  k.wall([15, 137], [15, 92.5], w => holz(k, 0, TRAUF, w, NIEDRIG)); k.wall([4, 137], [15, 137], w => holz(k, 0, TRAUF, w, NIEDRIG)); k.set(...WARM); k.quad([0, TRAUF, 92.5], [15, TRAUF, 92.5], [15, TRAUF, 137], [0, TRAUF, 137]);
  for (const [a, b] of [[[0, 32], [0, 172.5]], [[15, 137], [15, 92.5]], [[4, 137], [15, 137]], [[4, 172.5], [4, 137]], [[0, 172.5], [4, 172.5]]]) kante(k, a, b, NIEDRIG);
  solar(k, [[.3, 93.5, 4.6, 120], [5.2, 93.5, 9.5, 120], [10.3, 93.5, 13.8, 120], [9, 121, 14, 137], [.4, 137.6, 3.4, 172]], NIEDRIG + .05);
  if (fein) { k.set(0x2d3032); for (const u of [2.6, 7.6, 12.6]) for (let v = 97; v < 120; v += 3.6) k.box(u - .12, TRAUF - .16, v - .12, u + .12, TRAUF, v + .12, 'Y'); }
  k.set(0x33383a); for (const u of [5.3, 10.5]) for (const v of [105.4, 112.5]) k.cyl(u, v, .13, -.1, TRAUF, 12, false);
  // Eingang: Glaswand mit Schriftzug, Betonrahmen mit zwei Glastüren
  k.wall([0, 94.6], [15, 94.6], () => { glas(k, 0, 4.3, 0, TRAUF, 1.43); glas(k, 9.5, 15, 0, TRAUF, 1.37); k.sign('BAD', 2.15, 1.75, .02, 1.2, { color: '#f2f1ec' }); });
  k.set(...BETON); quader(k, 4.3, -.1, 94.6, 4.65, 3.2, 98.1); quader(k, 9.15, -.1, 94.6, 9.5, 3.2, 98.1); quader(k, 4.3, 2.85, 94.6, 9.5, 3.2, 98.1, ''); k.wall([4.65, 97.5], [9.15, 97.5], w => glas(k, 0, w, 0, 2.85, 1.1, [2.2], 0)); k.wall([4.3, 94.6], [9.5, 94.6], w => glas(k, 0, w, 3.2, TRAUF, 1.3));
  // Kiosk und Aufsicht
  k.wall([13.2, 120.1], [0, 120.1], w => { holz(k, 0, -.1, w, TRAUF); if (f) { glas(k, 1, 3.4, 1, 2.5, 1.2, [], .03); k.set(0x4a4e50, T.SEAM); feld(k, 6, 3.1, 7.6, 3.5, .03); feld(k, 9, 3.1, 10.6, 3.5, .03); } });
  k.wall([0, 120.1], [0, 137], w => { holz(k, 0, -.6, w, TRAUF); const D = { color: '#3f4345' }; k.set(0x3f4345); pfeil(k, 1.1, 3.35, .75, .03); k.sign('NORD', 3.4, 3.05, .04, .72, D); k.sign('BAD', 3.05, 2.3, .04, .72, D); k.sign('Darmstadt', 3.2, 1.95, .04, .3, D); });
  k.wall([13.2, 137], [13.2, 120.1], w => { holz(k, 0, -.2, w, TRAUF); glas(k, 2, 6.4, 1, 2.6, 1.47, [], .03); glas(k, 9, 15, 1, 2.6, 1.5, [], .03); k.sign('AUFSICHT', 4.2, 2.75, .05, .32, { color: '#3f4345' }); k.sign('KIOSK', 12, 2.75, .05, .32, { color: '#3f4345' }); });
  k.wall([4, 137], [13.2, 137], w => holz(k, 0, -.2, w, TRAUF));
  k.wall([0, 137], [0, 172.5], w => holz(k, 0, -.9, w, NIEDRIG)); k.wall([0, 172.5], [4, 172.5], w => holz(k, 0, -.9, w, NIEDRIG)); k.wall([4, 172.5], [4, 137], w => { holz(k, 0, -.4, w, NIEDRIG); k.set(0xc7cac9); for (const v of [143, 155, 167]) feld(k, 172.5 - v - .55, -.05, 172.5 - v + .55, 2.1, .03); });
  // Stabzaun mit Tor und Drehkreuzen unter dem Vordach
  k.set(0x2b2f31); const zaun = (a, b, u) => { rohr(k, [[u, .1, a], [u, .1, b]], .02); rohr(k, [[u, 2.15, a], [u, 2.15, b]], .02); const s = fein ? .13 : f ? .3 : 1.5; for (let v = a; v <= b; v += s) fein ? k.box(u - .01, 0, v - .01, u + .01, 2.2, v + .01, 'yY') : k.quad([u, 0, v - .015], [u, 0, v + .015], [u, 2.2, v + .015], [u, 2.2, v - .015]); }; zaun(94.7, 105.6, 11); zaun(109.8, 120, 11);
  if (f) { k.set(0x9aa0a2); for (const v of [106, 107.3, 108.6, 109.7]) { k.box(11.2, -.1, v - .12, 12.4, .95, v + .12); } for (const v of [106.65, 107.95, 109.15]) rohr(k, [[11.8, .85, v - .5], [11.8, .85, v + .5]], .02); }
  // Platte, Sims an der Westseite, Freitreppe, Rampe am Kiosk
  k.set(...STEIN); k.flat([[-2.1, 94.4], [0, 94.4], [0, 94.6], [15, 94.6], [15, 120.1], [0, 120.1], [0, 121.4], [-2.1, 121.4]], u => .01 + DECK * Math.max(0, u) / 15); k.set(...BETON); quader(k, -2.5, -.5, -.3, 0, .02, 94.4);
  const n = 6, h = .147, t = 3.2 / n, va = 94.5, vb = 121; for (let i = 0; i < n; i++) { const u = -5.3 + i * t, y = -.88 + (i + 1) * h; k.set(0x8f897f); k.quad([u, y - h - .02, va], [u, y - h - .02, vb], [u, y, vb], [u, y, va]); k.set(0xaaa398); k.quad([u, y, va], [u, y, vb], [u + t, y, vb], [u + t, y, va]); if (f) { k.set(0x6b665e); k.quad([u + .02, y + .004, va], [u + .02, y + .004, vb], [u + .06, y + .004, vb], [u + .06, y + .004, va]); } }
  k.set(...BETON); for (const v of [va - .3, vb]) { k.push().move(0, 0, v); k.shape([[-5.6, -1.3], [-2.1, -1.3], [-2.1, .06], [-5.6, -.75]], 0, .3); k.pop(); }
  k.set(0x8f9699); for (const v of [va + .25, 108.4, vb - .25]) { rohr(k, [[-5.5, -.95, v], [-5.5, .02, v], [-2, .92, v], [-2, 0, v]]); if (f) rohr(k, [[-3.75, -.5, v], [-3.75, .47, v]], .02); }
  k.set(0x3b3d3e); k.quad([-10.5, H(-10.5, 108.4) + .09, 108.7], [-5.6, H(-5.6, 108.4) + .09, 108.7], [-5.6, H(-5.6, 108.4) + .09, 108.1], [-10.5, H(-10.5, 108.4) + .09, 108.1]);
  const ry = v => .01 - .5 * Math.min(1, Math.max(0, (v - 121.4) / 19.6)); k.set(...STEIN); k.flat(rect(-2.8, 121.4, 0, 141), (u, v) => ry(v)); k.set(...BETON); k.wall([-3.1, 121.4], [-3.1, 141], w => { k.face([[0, -1.2, 0], [w, -1.2, 0], [w, ry(141) + .28, 0], [0, .29, 0]]); k.face([[0, .29, 0], [w, ry(141) + .28, 0], [w, ry(141) + .28, -.3], [0, .29, -.3]]); k.face([[w, -1.2, -.3], [0, -1.2, -.3], [0, .29, -.3], [w, ry(141) + .28, -.3]]); }); quader(k, -3.1, -1.2, 141, 0, ry(141) + .28, 141.3);
  leuchte(k, -6.2, 104, H(-6.2, 104)); leuchte(k, -6.2, 112.2, H(-6.2, 112.2)); leuchte(k, -5.2, 146, H(-5.2, 146));
}

// Belag, der dem Gelände folgt
function belag(k, H, u0, v0, u1, v1, s) { k.set(...STEIN); const a = Math.max(1, Math.round((u1 - u0) / s)), b = Math.max(1, Math.round((v1 - v0) / s)), p = (i, j) => { const u = u0 + (u1 - u0) * i / a, v = v0 + (v1 - v0) * j / b; return [u, H(u, v) + .06, v]; }; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) k.quad(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j)); }
const ANLAGE = [46, 135];
function anlage(k, H, fein) {
  const f = k.hi;
  // Pflaster: ein Stück mit Aussparungen für Wiesen, Becken und Rasenstücke am Schuppen
  const WIESE = rect(20.3, 99, 71.2, 114.7), KLEIN = [45.3, 120.5, 71.8, 137], GROSS = [20.2, 139.8, 72, 165.7], RASEN = [rect(7, 144, 14.5, 154), rect(7, 156, 14.5, 166), rect(7, 168, 14.5, 172)];
  k.set(...STEIN); k.flat([[15, 92.5], [76.4, 92.5], [76.4, 170], [15, 170], [15, 172.5], [4, 172.5], [4, 137], [13.2, 137], [13.2, 120.1], [15, 120.1]], DECK, [WIESE, rect(...KLEIN), rect(...GROSS), ...RASEN]);
  belag(k, H, -11.4, 92.6, -5.35, 122, fein ? 2 : 6); belag(k, H, 76.4, 116, 83.5, 119, 3); belag(k, H, 76.4, 137.5, 83.5, 140, 3); belag(k, H, 83.5, 116, 85, 140, 3); k.set(...STEIN); k.flat([[84, 120], [92, 120.5], [99, 122], [105, 126], [106, 130], [100, 133.5], [92, 134.5], [84, 135]], u => .11 + (u - 84) * .011); // Boden dort eben, siehe einbau.py
  // Becken mit Rand aus Edelstahl, das Wasser steht fast bis zur Oberkante
  const becken = ([a, b, c, d], [e, g, h, i], farbe) => { const o = .4, y = DECK - .05; k.set(0xe4e6e4); k.loft(rect(a, b, c, d), y, rect(a, b, c, d), o); k.flat(rect(a, b, c, d), o, [rect(e, g, h, i)]); k.set(STAHL, T.METALL, 20, 10); k.loft(rect(e, g, h, i), 0, rect(e, g, h, i), o); k.set(farbe, T.KACHEL, 25, 0, 5); k.flat(rect(e, g, h, i), .31); };
  becken(KLEIN, [46.2, 121.7, 71, 136], 0x7fc9d6); becken(GROSS, [21.1, 140.7, 71, 165], 0x3fa9c6);
  k.set(0x1c5f86); for (let i = 0; i < 10; i++) { const v = 140.7 + 2.43 * (i + .5); k.quad([23, .32, v + .13], [69, .32, v + .13], [69, .32, v - .13], [23, .32, v - .13]); for (const u of [20.65, 71.5]) { k.set(0xe9eae6); k.box(u - .28, .4, v - .26, u + .28, .85, v + .26, 'y'); k.set(0x2d6ea8); k.box(u - .3, .85, v - .28, u + .3, .9, v + .28); k.set(0x1c5f86); } }
  const leiter = (u, v, s) => { k.set(STAHL, T.METALL, 20, 20); for (const e of [-.35, .35]) rohr(k, [[u + e, DECK, v - s * .55], [u + e, 1.25, v - s * .3], [u + e, 1.25, v + s * .25], [u + e, .3, v + s * .5]], .024); }; if (f) { for (const u of [48, 58.5, 69]) leiter(u, 121.3, 1); for (const u of [26, 46, 66]) { leiter(u, 140.3, 1); leiter(u, 165.3, -1); } }
  k.set(STAHL, T.METALL, 20, 20); for (const u of [57, 60]) for (let i = 0; i < 2; i++) quader(k, u - .7, DECK, 119.7 + i * .4, u + .7, .1 + i * .15, 120.5);
  // Tribüne aus Holz am großen Becken, Podeste auf dem Deck
  k.set(...GRAU); for (let i = 0; i < 4; i++) quader(k, 20.2, DECK - .1, 166.5 + i * .87, 62, .35 + i * .38, 170);
  for (const [a, b, c, d] of [[27.5, 120.5, 35.5, 122.8], [35.8, 120.5, 41, 122.8], [31.5, 125.4, 36.3, 127.5], [36.6, 125.4, 41.5, 127.5], [28.2, 129.6, 32.2, 131.9], [32.5, 129.6, 36.9, 131.9], [22.5, 134.5, 26, 136.8], [26.3, 134.5, 34.7, 136.8], [75.2, 142.7, 78.8, 146.3]]) { k.set(0x55504a); quader(k, a + .1, DECK, b + .1, c - .1, .2, d - .1, 'yY'); k.set(...GRAU); k.box(a, .18, b, c, .3, d); }
  k.set(...GRAU); for (let i = 0; i < 3; i++) quader(k, 37 + i * .55, DECK, 132.5 + i * .55, 41.5 - i * .55, .28 + i * .24, 137 - i * .55);
  // Schirme, vier mal vier Meter
  for (const [u, v, x] of [[22.7, 121.8], [28.7, 121.9], [38.5, 121.9], [26.8, 126.3], [24.2, 130.8], [33, 130.5], [39.2, 134.7], [27.3, 135.6], [77, 144.5], [7.5, 139.5], [45.5, 122.7, 1]]) { const h = x ? 1.8 : 2, y = 2.75; k.set(0x8d8f8e); k.cyl(u, v, .04, DECK, y + .5, 6, false); k.set(x ? 0x2f4468 : SCHIRM); const E = [[u - h, v - h], [u - h, v + h], [u + h, v + h], [u + h, v - h]]; E.forEach((p, i) => { const q = E[(i + 1) % 4]; k.face([[p[0], y, p[1]], [q[0], y, q[1]], [u, y + .65, v]]); }); }
  // Bänke am Rand der Wiese
  if (fein) { for (const u of [25, 36, 47.5, 59, 68]) { k.set(...GRAU); k.box(u - .9, .38, 115.3, u + .9, .45, 115.8); k.set(0x54585a); for (const e of [-.7, .7]) k.box(u + e - .04, DECK, 115.35, u + e + .04, .38, 115.75, 'yY'); } }
  // Wasserspielplatz mit Sonnensegel
  for (const [u, v, r] of [[90.5, 127.5, 4.2], [99.3, 127.7, 4]]) { const y = H(u, v), P = r => Array.from({ length: f ? 20 : 10 }, (_, i, n = f ? 20 : 10) => [u + Math.cos(i / n * 6.2832) * r, v + Math.sin(i / n * 6.2832) * r]); k.set(0xe4e6e4); k.prism(P(r), y - .4, y + .16); k.set(0x9fdbe2, T.KACHEL, 60, 0, 8); k.flat(P(r - .35), y + .18); }
  const S = [[93.5, 120.5, 4.6], [100, 134, 3.2], [85, 132.5, 4.4], [85, 125, 3]], g = H(92, 128), m = f ? 6 : 3, sp = (s, t) => { const q = [(1 - s) * (1 - t), s * (1 - t), s * t, (1 - s) * t], b = 1 - .18 * (4 * s * (1 - s) + 4 * t * (1 - t)) / 2, x = i => q.reduce((a, w, j) => a + w * S[j][i], 0); return [91 + (x(0) - 91) * b, g + x(2) - .5 * s * (1 - s) * t * (1 - t) * 8, 128 + (x(1) - 128) * b]; }; k.set(0xe9ebe9); for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) k.quad(sp(i / m, j / m), sp((i + 1) / m, j / m), sp((i + 1) / m, (j + 1) / m), sp(i / m, (j + 1) / m));
  k.set(0x9aa0a2); for (const [u, v, h] of S) k.rod([u + (u - 91) * .06, H(u, v) - .2, v + (v - 128) * .06], [u, g + h + .05, v], .07, 8);
}
export const E_ = {
  nordbad: { heavy: 1, ...bau([31, 86], [[-5.6, -.3], [62, -.3], [62, 92.5], [15, 92.5], [15, 137], [4, 137], [4, 172.5], [-5.6, 172.5]], [8, 108], halle) },
  nordbad_becken: bau(ANLAGE, rect(4, 92.5, 106, 172.5), [40, 118], anlage),
};
export const TXT_N = {
  nordbad: ['Nordbad', 'Hallenbad von 2021 mit fünf Becken hinter hohen Glaswänden und einem Band aus Holzlatten. Das große Vordach am Eingang verbindet es seit 2023 mit dem Freibad.'],
  nordbad_becken: ['Freibad im Nordbad', 'Das 50 Meter Becken hat zehn Bahnen. Daneben liegen das Nichtschwimmerbecken, Holzpodeste unter Schirmen und ein Wasserspielplatz. Seit dem Umbau wieder offen ab Mai 2023.'],
};
