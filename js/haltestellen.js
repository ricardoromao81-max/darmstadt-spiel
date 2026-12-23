// Haltestellen Luisenplatz, Hauptbahnhof und Schloss: Säulen, farbige Glashäuschen, Bussteige, Automaten, Uhren, wartende und einsteigende Menschen.
// Lage und Umrisse: OpenStreetMap, am Luftbild DOP20 geprüft. Aussehen nach Fotos auf Wikimedia Commons (siehe Quellen in index.html). Höhen aus den Fotos geschätzt.
import { STUEHLE, FEST } from './leben_moebel.js';
import { LEUTE } from './leben_parks.js';
const S = Math.sin, K = Math.cos, PI = Math.PI, zz = n => { const s = S(n * 91.7 + 4.1) * 43758.5453; return s - Math.floor(s); };

/* ---------- Lage ---------- */
// Luisenplatz: Säule je Platz [x, z, Nummer, Bahnsteig in tram.json oder -1, Automat daneben], Vorderseite in Fahrtrichtung
const SAEULE = [[25.85, 11.05, 1, 38, 1], [16.15, -18.6, 2, 57, 1], [23.75, -28.45, 3, 72, 1], [1.3, -15.65, 4, 104, 1], [-20.6, -14.9, 5, 89, 0], [-18.6, 8.3, 6, 52, 0]];
const UHR = [[11.48, 3.64, .6], [10.57, -31.86, .2]];
// Hauptbahnhof: [x, z, Drehung, Tiefe, Länge, Glasfarbe, Farbe des Zeichens, Nummer, Bahn, Bahnsteig in tram.json oder -1, Ende mit der hohen Tafel]
const GR = ['#43a516', '#2a7212'], GN = ['#2a9a4c', '#175c2c'], GG = ['#a8c80c', '#6b2f12'], TK = ['#14a883', '#0b4f40'], BL = ['#1a9ae0', '#123f8f'];
const KASTEN = [[-1400.36, 46.37, .06, 5.5, 6.7, GR, 1, 1, 37, -1], [-1405.16, -7.57, .05, 5.5, 6.6, GG, 2, 0, -1, 1], [-1429.17, -4.99, PI + .05, 5.5, 6.75, GN, 3, 1, 0, -1], [-1424.27, 48.75, PI + .09, 5.5, 6.5, BL, 4, 0, -1, 1], [-1420.33, 92.46, PI + .087, 5.4, 6.9, GG, 0, 0, -1, 1],
  [-1423.4, 117.22, .087, 2.7, 6.8, TK, 0, 0, -1, 0], [-1410.88, 115.89, PI + .105, 2.8, 6.75, TK, 0, 0, -1, 0], [-1422.02, 131.64, .05, 2.65, 7, BL, 0, 0, -1, 0], [-1404.82, 130.24, PI + .105, 2.75, 6.75, BL, 0, 0, -1, 0]];
// Bussteige am Hauptbahnhof und AIR am Luisenplatz: Mast am Kopf des Steigs [x, z, Drehung, Nummer]
const STEIG = [[-1410.01, 101.47, 2.83, 11], [-1399.76, 120.89, .4, 12], [-1388.25, 142.77, .39, 13], [-1377.05, 161.91, .4, 14], [-1392.75, 172.98, 1.66, 15], [-1414.3, 175.11, 1.68, 16], [-1424.67, 152.98, .087, 17], [-1427.89, 112.48, .087, 19], [-1429.63, 91.14, .087, 20], [-1410.14, -14.74, .087, 2], [-1418.35, 57.34, .087, 4], [-1321.5, 34.2, .1, 5], [-50.85, 10.6, 1.8, 7], [-56.9, .59, 1.8, 8]];
// Schloss: fehlende Wartehallen an den Steigen 3 und 4, Automaten in den Hallen 1 und 2, Bahnzeichen am Kopf der Hallen
const HALLE = [[336.3, -24.61, .244, 11.3, 1.96], [333.3, -8.24, .244 - PI, 11.34, 1.84]], AUTOMAT = [[267, 5.75, -2.99 + PI], [256.95, -8.2, .15]], ZEICHEN = [[262.9, -8.4], [272.8, 5.1], [342.2, -25.7], [327.3, -6.3]];
const AN = { 39: [274.6, 3.2], 51: [250.6, -6.1] }, HEAD = '#1a3c98';
const hier = (x, z) => Math.abs(x) < 72 && Math.abs(z) < 52 || x > 236 && x < 356 && z > -32 && z < 14 || x > -1445 && x < -1315 && z > -35 && z < 180;
// Schilder, Hallen und Automaten aus den allgemeinen Daten weichen dort, wo dieses Paket die echten aufstellt
export const haltWeg = (x, z, t) => (t === 7 || t === 8 || t === 9) && hier(x, z);
export function haltVor(D) { // vor dem Aufbau der Strecke: Stelen und runde Hallen aus der Automatik ersetzen
  D.u = D.u.filter(u => !(Math.abs(u[0]) < 72 && Math.abs(u[1]) < 52 || u[0] > -1445 && u[0] < -1385 && u[1] > -20 && u[1] < 60)); D.u.push(...HALLE);
  for (const [x, z, , h] of SAEULE) if (D.h[h]) { D.h[h][6] = 0; D.h[h][7] = [x, z]; } for (const k of KASTEN) if (k[8] >= 0) { const h = D.h[k[8]]; h[6] = 0; h[7] = anz(k); } for (const h in AN) { D.h[h][6] = 0; D.h[h][7] = AN[h]; }
  for (const h of [...SAEULE.map(s => s[3]), ...KASTEN.map(k => k[8]), 39, 51]) if (h >= 0 && D.h[h]) D.h[h].ohne = 1;
}
const lok = (k, x, z) => [k[0] + K(k[2]) * x + S(k[2]) * z, k[1] - S(k[2]) * x + K(k[2]) * z], anz = k => lok(k, -k[3] / 2 + 1, k[9] * (k[4] / 2 - .5)), BANK = k => -(k[9] || 1) * k[4] * .02;

/* ---------- Zeichen im Bildatlas ---------- */
export function haltAtlas(voll, A, U) { // Platznummern weiß auf Blau und dunkel auf Weiß
  U.platz = []; U.platzD = []; for (let i = 0; i <= 20; i++) { const [x, y] = [256 + (i % 4) * 64, 806 + (i / 4 | 0) * 18]; U.platz.push(voll([x, y, 64, 18], (w, h) => { A.st(HEAD, .3); A.rect(0, 0, w, h); A.st('#ffffff', .3); if (i) A.text(i === 17 ? 'Platz 17/18' : 'Platz ' + i, w / 2, h / 2 - .5, i === 17 ? 11 : 14, 'bold', 'center'); })); }
  for (let i = 1; i <= 4; i++) U.platzD[i] = voll([256 + (i - 1) * 64, 918, 64, 18], (w, h) => { A.st('#ffffff', .4); A.rect(0, 0, w, h); A.st('#33383a', .4); A.text('Platz ' + i, w / 2, h / 2 - .5, 14, 'bold', 'center'); });
  U.uhr = voll([256, 938, 62, 62], (w, h) => { A.st('#f7f8f6', .3, 0, .5); A.rect(0, 0, w, h); A.st('#15181a', .4); for (let i = 0; i < 12; i++) { const a = i * PI / 6, r = i % 3 ? 25 : 22; A.line([[31 + S(a) * r, 31 + K(a) * r], [31 + S(a) * 28, 31 + K(a) * 28]], i % 3 ? 1.6 : 3); } A.line([[31, 31], [31 + S(1.05) * 15, 31 + K(1.05) * 15]], 3.4); A.line([[31, 31], [31 + S(.2) * 23, 31 + K(.2) * 23]], 2.4); });
}

/* ---------- Bauteile ---------- */
function automat(F, U) { // Fahrkartenautomat: türkis, blauer Kopf, grauer Sockel
  F.set('#8b8f8f', .6, .2).box(0, .22, 0, .72, .44, .6, .02).set('#35a5a6', .4).box(0, 1.03, 0, .74, 1.2, .62, .03).set('#1d3fae', .35).box(0, 1.7, 0, .78, .16, .66, .03).set('#1b2226', .15, 0, 1.2).panel(-.06, 1.36, .316, .34, .24, null).set('#d5dadb', .4, .3).panel(.22, 1.3, .316, .13, .34, null).panel(-.05, .82, .316, .4, .16, null).set('#ffffff', .4).panel(0, 1.7, .335, .5, .1, U.logo); }
function saeule(F, U, nr) { // graue Säule 3,4 m, blaues Feld mit Platz, H und Name, darunter Abfahrten und Plan, vorn und hinten gleich
  const ni = U.luisen; F.set('#8f9493', .5, .4).box(0, .1, 0, .86, .2, .66, .01).set('#b9bdbc', .38, .45).box(0, 1.78, 0, .92, 3.2, .72, .05); for (const e of [0, PI]) { const d = .365, s = e ? -1 : 1, p = (y, w, h, c, q = 0) => F.panel(0, y, s * (d + q), w, h, c, e); F.set(HEAD, .3); p(2.9, .66, .82, null); F.set('#ffffff', .35, 0, .4); p(2.93, .52, .52, U.h, .004); p(3.23, .5, .13, U.platz[nr], .004); F.set('#ffffff', .35); p(2.57, .6, .075, U.name[ni], .004); F.set('#15181a', .3); p(2.08, .74, .7, null); F.set('#ffffff', .25, 0, 6); p(2.12, .7, .5, U.dfi, .005); F.set('#ffffff', .25, 0, 1); p(1.15, .6, .85, U.plan, .004); }
  for (const e of [1, -1]) F.set('#ffffff', .3, 0, .8).panel(.465 * e, 1.5, 0, .5, 1.1, U.plan, e * PI / 2); }
function uhr(F, U) { F.set('#7f8a90', .45, .4).tube([0, 0, 0], [0, 4.7, 0], .06, .05, 10).tube([0, 4.2, 0], [.5, 4.2, 0], .025, .025, 7).set('#33383a', .4).tube([.72, 4.2, -.08], [.72, 4.2, .08], .36, .36, 24); for (const e of [0, PI]) F.set('#ffffff', .3, 0, .6).panel(.72, 4.2, e ? -.085 : .085, .48, .48, U.uhr, e); }
function fahrzeug(F, c, bahn, y, d, s) { // rundes Zeichen mit Bus oder Bahn auf einer Fläche mit Blick nach +z
  F.set(c, .4).tube([0, y, d - .01], [0, y, d + .012], .56 * s, .56 * s, 28); const q = d + .016, w = (x, a, W, H, f) => F.set(f, .4, 0, .3).panel(x * s, y + a * s, q + (f === c ? .004 : 0), W * s, H * s, null), hell = '#e9efe2'; w(0, .06, .72, bahn ? .4 : .36, hell); for (const x of [-.25, -.085, .08, .245]) w(x, .12, .12, .14, c); for (const x of bahn ? [-.24, -.12, .12, .24] : [-.2, .2]) F.set(hell, .4).tube([x * s, y - .15 * s, q - .002], [x * s, y - .15 * s, q + .004], .06 * s, .06 * s, 12); }
function kasten(F, U, k) { // Glashäuschen am Hauptbahnhof: Dach 3,25 m, an einem Ende eine 6 m hohe Tafel aus farbigem Glas (Höhen aus dem Laserscan DOM1), zur Fahrbahn offen
  const [, , , w, l, [c, dk], nr, bahn, h, e] = k, W = w / 2, L = l / 2, v = e ? .8 : .1, x0 = -W + v, G = '#a3a8a8', M = F.M.clone(), an = (x, z, r, f) => { F.M = M.clone().multiply(new M.constructor().makeRotationY(r).setPosition(x, 0, z)); f(); F.M = M.clone(); };
  const wand = (x, z, r, b, y0, y1, doppelt) => { for (const q of doppelt ? [0, PI] : [0]) an(x, z, r + q, () => { const n = Math.max(1, Math.round(b / 1.4)); F.set(c, .14, .1, .45).panel(0, (y0 + y1) / 2, .02, b, y1 - y0, null); F.set('#24302c', .4, .2); for (let i = 1; i < n; i++) F.panel(-b / 2 + b * i / n, (y0 + y1) / 2, .025, .02, y1 - y0, null); F.set('#e4e8e6', .3, .5); for (let i = 1; i < n; i++) for (const y of [y0 + .25, y1 - .25]) F.panel(-b / 2 + b * i / n, y, .028, .05, .05, null); }); };
  const s = e || 1, ende = s > 0 ? 0 : PI, zT = s * L, zF = -s * L; F.set(G, .5, .25).box((x0 + W) / 2, 3.02, 0, W - x0, .46, l, .01).box(W - .15, 1.4, zF + s * .15, .3, 2.8, .3).box(x0 + .1, 1.4, zF + s * .1, .2, 2.8, .2);
  wand(W - .06, 0, PI / 2, l - .1, .05, 2.8, 1); wand((x0 + W) / 2, zF - s * .015, ende + PI, W - x0, .05, 3.25); wand((x0 + W) / 2, zF + s * .05, ende, W - x0 - .3, .05, 2.8); wand((x0 + W) / 2, zT - s * .06, ende, W - x0 - .1, .05, 2.8, 1); F.set('#8d9291', .5, .4).tube([x0 + .12, 0, zT - s * .3], [x0 + .12, 2.8, zT - s * .3], .06, .06, 9);
  if (e) { const X1 = W - .35, m = (-W + X1) / 2, b = X1 + W, y0 = 2.78, y1 = 6.05, zm = zT - s * .5; F.set(G, .5, .25).box(m, y1 - .05, zm, b, .1, 1, .01).box(m, y0 + .05, zm, b, .1, 1, .01); for (const x of [-W + .06, X1 - .06]) F.box(x, (y0 + y1) / 2, zm, .12, y1 - y0, 1, .01); wand(m, zT, ende, b - .16, y0 + .08, y1 - .08); wand(m, zT - s, ende + PI, b - .16, y0 + .08, y1 - .08);
    for (const [z, q] of [[zT, ende], [zT - s, ende + PI]]) an(X1 - .95, z, q, () => { fahrzeug(F, dk, bahn, 5.05, .04, 1.05); F.set('#dfe8cf', .4).panel(0, 4.68, .062, .34, .1, U.platzD[nr] || null); });
    if (h >= 0) for (const [z, q] of [[zT, ende], [zT - s, ende + PI]]) an(-W + 1, z, q, () => { F.set('#15181a', .35, .2).box(0, 3.72, .05, 1.3, .64, .1, .02).set('#ffffff', .25, 0, 6).panel(0, 3.72, .106, 1.2, .525, U.dfi); }); }
  else an(0, zT, ende, () => fahrzeug(F, dk, bahn, 1.95, 0, .7));
  const B = BANK(k), q = W - .5; F.set('#7c8180', .5, .5); for (const z of [B - 1, B + 1]) F.box(q, .21, z, .34, .42, .06); F.set('#8a5f3c', .65); for (let i = 0; i < 4; i++) F.box(q - .17 + i * .115, .45, B, .09, .045, 2.5, .01); F.set('#ffffff', .3, 0, .8).panel(W - .1, 1.5, zF + s * 1.1, .9, 1.25, U.plan, -PI / 2);
  if (e && nr) { an(W - .5, zT - s * .75, -PI / 2, () => automat(F, U)); F.set('#c4281a', .4).box(W - .3, 1.4, zT - s * 1.5, .5, 2.7, .12, .01); } F.set('#70767a', .5, .4).tube([x0 + .05, 0, zF - s * .5], [x0 + .05, .85, zF - s * .5], .19, .2, 12); }
function mast(F, U, nr) { // Haltestellenmast am Bussteig: Rohr, blaues Schild mit H und Platz, Fahrplankasten
  F.set('#8d9294', .4, .5).tube([0, 0, 0], [0, 3.05, 0], .035, .035, 9).set(HEAD, .3).box(0, 2.72, 0, .62, .78, .09, .02).set('#8d9294', .4, .4).box(0, 1.55, 0, .5, .72, .09, .01); for (const e of [0, PI]) { const s = e ? -1 : 1; F.set('#ffffff', .35).panel(0, 2.78, .049 * s, .5, .5, U.h, e).panel(0, 2.42, .049 * s, .46, .13, U.platz[nr], e).set('#ffffff', .3, 0, .5).panel(0, 1.55, .049 * s, .44, .64, U.plan, e); } }
const zeichen = F => { F.set('#8d9294', .4, .5).tube([0, 0, 0], [0, 3.6, 0], .045, .04, 9); const M = F.M; for (const e of [0, PI]) { F.M = M.clone().multiply(new M.constructor().makeRotationY(e + PI / 2)); fahrzeug(F, '#e06a10', 1, 3.3, .05, .75); } F.M = M; };
const tafel = (F, U) => { // Abfahrtsanzeiger am Schloss: blau gefasst, Lautsprecher am Mast
  F.set('#8d9294', .4, .5).tube([0, 0, 0], [0, 3.9, 0], .06, .05, 10).set('#1b3f92', .35, .2).box(0, 3.35, .0, 1.4, .72, .22, .03).set('#c9cdcd', .5).box(0, 3.95, 0, .22, .16, .2, .03); for (const e of [0, PI]) F.set('#ffffff', .25, 0, 6).panel(0, 3.35, e ? -.114 : .114, 1.2, .525, U.dfi, e); };

export function haltBau(T, k, F, Gl) { // alles in dieser Kachel der Strecke
  const [ox, oz] = T._o, da = (x, z) => Math.floor(x / 250) === Math.floor(k.cx / 250) && Math.floor(z / 250) === Math.floor(k.cz / 250), U = T.U, B = (x, z) => T.belag(x, z) === 1 ? .1 : 0, an = (x, z, ry) => F.at(x - ox, T.grund(x, z) + B(x, z), z - oz, 0, ry), D = T.D; U.luisen ??= D.n.indexOf('Luisenplatz');
  for (const [x, z, nr, h, a] of SAEULE) if (da(x, z)) { const ry = D.h[h][2]; an(x, z, ry); saeule(F, U, nr); if (a) { an(x + K(ry) * .95, z - S(ry) * .95, ry); automat(F, U); } }
  for (const [x, z, r] of UHR) if (da(x, z)) { an(x, z, r); uhr(F, U); } for (const q of KASTEN) if (da(q[0], q[1])) { an(q[0], q[1], q[2]); kasten(F, U, q); } for (const [x, z, r, n] of STEIG) if (da(x, z)) { an(x, z, r); mast(F, U, n); }
  for (const [x, z, r] of AUTOMAT) if (da(x, z)) { an(x, z, r); automat(F, U); } for (const [x, z] of ZEICHEN) if (da(x, z)) { an(x, z, .2); zeichen(F); } for (const h in AN) { const [x, z] = AN[h]; if (da(x, z)) { an(x, z, D.h[h][2]); tafel(F, U); } } F.id(); }

/* ---------- Menschen ---------- */
for (const [x, z] of SAEULE) FEST.push([x, z, .6]); for (const [x, z, r, l, w] of [...HALLE, [266.71, 5.25, -2.99, 11.3, 1.9], [257.13, -7.91, .15, 11.3, 1.9]]) for (let o = -l / 2; o < l / 2 + .1; o += l / 10) FEST.push([x + K(r) * o - S(r) * w * .45, z - S(r) * o - K(r) * w * .45, .45]);
for (const [x, z] of [...UHR, ...STEIG, ...ZEICHEN, ...Object.values(AN)]) FEST.push([x, z, .15]);
for (const k of KASTEN) { const [x, z, r, w, l] = k, B = BANK(k); for (let o = -l / 2 + .3; o < l / 2; o += (l - .6) / 7) FEST.push([...lok(k, w / 2 - .3, o), .5]); for (const e of [-1, 1]) for (let o = -w / 2 + 1.2; o < w / 2; o += .8) FEST.push([...lok(k, o, e * (l / 2 - .1)), .35]); for (const o of [-.9, -.2, .7]) if (zz(x + o * 7) < .75) STUEHLE.push([...lok(k, w / 2 - .52, B + o), r - PI / 2, 'sitzen']); }
const STEHT = ['stehen', 'handy', 'stehen', 'reden', 'handy'];
// Wartende je Steig: von, bis, Anzahl, Blick quer zum Steig (Richtung zur Fahrbahn)
const WARTE = [[[29.8, 7.8], [43.6, -0.4], 9, 3.68], [[24.8, -10.3], [37.8, -9.2], 7, 3.06], [[19.3, -32.2], [18.9, -40.1], 6, -1.53], [[-6.1, -15.0], [4.7, -25.5], 8, 3.91], [[-21.6, -16.0], [-33.8, -9.3], 6, 0.5], [[-26.2, 6.0], [-39.0, 3.7], 8, -0.18],
  [[246, -5], [280, -10.3], 9, .15], [[243, 7.8], [279, 2.3], 9, PI + .15], [[304, -16.5], [347, -26.6], 6, .24], [[307, -1.4], [350, -11.9], 6, PI + .24],
  [[-1403.4, 40], [-1404, 57], 6, -PI / 2], [[-1425.4, 2], [-1426.3, -26], 7, PI / 2], [[-1408.9, -2.5], [-1410, -16], 4, -PI / 2], [[-1419.7, 45], [-1418.4, 59], 5, PI / 2], [[-1413.2, 89], [-1409, 103], 3, 1.2], [[-1404, 109], [-1398.4, 122.8], 3, 1.2], [[-1394, 130], [-1388.6, 143], 3, 1.2], [[-1383, 149.5], [-1377.2, 163], 3, 1.2], [[-1428, 110], [-1427.2, 122.6], 3, -PI / 2], [[-1429.8, 89.5], [-1429, 101], 3, -PI / 2]];
WARTE.forEach(([a, b, n, r], j) => { for (let i = 0; i < n; i++) { const q = j * 17 + i * 3.7, t = (i + .2 + zz(q) * .6) / n, o = zz(q + 1) * 1.3 - .3, x = a[0] + (b[0] - a[0]) * t - S(r) * o, z = a[1] + (b[1] - a[1]) * t - K(r) * o; if (SAEULE.some(s => Math.hypot(s[0] - x, s[1] - z) < 1.1) || UHR.some(s => Math.hypot(s[0] - x, s[1] - z) < .6)) continue; LEUTE.push([x, z, r + (zz(q + 2) - .5) * 1.5, STEHT[i * 7 % 5], 0, 1]); } });

// Ein und aussteigen: hält eine Bahn oder ein Bus mit offenen Türen, gehen Wartende hinein, andere kommen heraus
export function einsteigen(L, dt, P) {
  const W = L.weg ||= new Map(); L.eint = (L.eint || 0) - dt; if (L.eint > 0) return; L.eint = .4; const T = L.mods.traffic, V = []; if (!T || P.luft > 25) return; const g = {};
  for (const z of T.bahn?.nah || []) if (z.tuer > .6 && z.halt > 4 && z.d < 90) { const o = []; for (const d of [4.5, 11, 18.5, 25]) { z.l.at(z.s - d, g); const x = g.x, y = g.z; z.l.at(z.s - d + .8, g); const l = Math.hypot(g.x - x, g.z - y) || 1; o.push([x, y, (g.x - x) / l, (g.z - y) / l]); } V.push([z, o]); }
  for (const a of T.A?.bus || []) if (a.hw > 4 && a.v < .1 && Math.hypot(a.x - P.x, a.z - P.z) < 90) V.push([a, [[a.x + a.hx * 4.4, a.z + a.hz * 4.4, a.hx, a.hz], [a.x - a.hx * .6, a.z - a.hz * .6, a.hx, a.hz]]]);
  for (const [e, t] of W) if (L.t > t) { // nach einer Weile kommt jemand Neues zu Fuß an den leeren Platz
    if (Math.hypot(e[0] - P.x, e[1] - P.z) > 80) { W.delete(e); continue; } for (let i = 0; i < 6; i++) { const w = Math.random() * PI * 2, d = 12 + Math.random() * 12, x = e[0] + S(w) * d, y = e[1] + K(w) * d; if (L.feld(x, y) !== 1 || !L.frei(x, y, e[0], e[1])) continue; W.set(e, L.t + 45); L.A.push({ x, z: y, r: w + PI, v: 1, vm: 1.1 + Math.random() * .4, ph: Math.random(), p: L.wer(0), l: .86 + Math.random() * .22, sc: 1, u: 0, an: .01, b: -1, X: e[0], Z: e[1], tuer: 3, e, leer: 0, d: 20 }); break; } break; }
  for (const [z, D] of V) { const m = z.halt ?? z.hw, neu = z.eh !== (z.h ?? z.hi); if (neu) { z.eh = z.h ?? z.hi; z.aus = 0; } const tuer = (d, a) => [d[0] - d[3] * 1.15 * a, d[1] + d[2] * 1.15 * a]; let n = 0;
    for (let i = L.fest.length - 1; i >= 0 && n < 2; i--) { const f = L.fest[i]; if (!f.w || m < 5) continue; let b = null, bd = 9; for (const d of D) { const q = Math.hypot(f.x - d[0], f.z - d[1]); if (q < bd && q > 1) { bd = q; b = d; } } if (!b || bd / 1.3 > m - 1) continue; const s = Math.sign(-(f.x - b[0]) * b[3] + (f.z - b[1]) * b[2]) || 1, [X, Z] = tuer(b, s); L.fest.splice(i, 1); W.set(f.w, L.t + 70 + zz(f.x) * 60); L.A.push({ x: f.x, z: f.z, r: f.r, v: .3, vm: 1.25 + zz(f.z) * .3, ph: f.t, p: f.p, l: f.l, sc: f.sc, u: 0, an: 1, b: -1, X, Z, tuer: 1, leer: 0, d: bd }); z.sv = s; n++; }
    if (z.sv && z.aus < 5 && Math.random() < .6) { z.aus++; const d = D[Math.random() * D.length | 0], [x, y] = tuer(d, z.sv), w = 3 + Math.random() * 3, o = (Math.random() - .5) * 5; L.A.push({ x, z: y, r: Math.atan2(-d[3] * z.sv, d[2] * z.sv), v: .8, vm: 1.2 + Math.random() * .4, ph: Math.random(), p: L.wer(.1), l: .86 + Math.random() * .22, sc: 1, u: 0, an: 1, b: -1, X: x - d[3] * z.sv * w + d[2] * o, Z: y + d[2] * z.sv * w + d[3] * o, tuer: 2, leer: 0, d: 20 }); } }
}
export function zurTuer(L, a, dt) { // gerader Weg zur Tür oder von ihr weg, danach verschwindet die Person im Wagen oder geht ihren Weg
  const dx = a.X - a.x, dz = a.Z - a.z, d = Math.hypot(dx, dz); if (d < .25) { if (a.tuer === 1) a.leer = 99; else if (a.tuer === 3) { a.leer = 99; L.weg.delete(a.e); L.fest.push({ x: a.x, z: a.z, y: L.boden(a.x, a.z), r: a.e[2], h: a.e[3], p: a.p, t: a.ph, l: a.l, sc: 1, w: a.e }); } else { a.tuer = 0; L.ziel(a); } return; } const w = Math.atan2(dx, dz), q = Math.atan2(S(w - a.r), K(w - a.r)); a.r += q * Math.min(1, dt * 7); a.v += (Math.min(a.vm, .5 + d) - a.v) * Math.min(1, dt * 4); const s = Math.min(d, a.v * dt); a.x += dx / d * s; a.z += dz / d * s; return s; }
