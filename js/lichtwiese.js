// Bahnhof TU Lichtwiese: Bahnsteigkante, Geländer und das gebogene Glasdach. Paket werkstatt/lichtwiese, dort steht, was gemessen und was geschätzt ist.
// Weltmeter mit absoluten Höhen. Den Belag zeichnet die Kachel (Feld mk), das Glas hängt leben_moebel.js als durchsichtiges Netz ein.
import { T } from './landmarks_kit.js';
import { steig, stirn, wand, band, quer, versetzt, flaeche, laengs, ort } from './bahnsteige.js';
const D = {"P":[[2603.8,1266.34,180.03],[2609.14,1289.77,180.27],[2614.48,1313.2,180.56],[2617.75,1327.53,180.73],[2618.71,1331.73,180.78],[2619.83,1336.63,180.84],[2624.94,1360.11,181.13],[2629.98,1383.61,181.36]],"s":1,"u":178.59,"B":4.0,"auf":[3,4],"dach":[73.71,91.51],"podest":[[2611.6,1328.6,180.76],[2615.2,1328.6,180.76],[2616.2,1332.4,180.76],[2611.6,1332.4,180.76]]}, hypot = Math.hypot, RIPPE = 0x8b9a98, STAHL = 0xa3a9ab, TRAEGER = 0x4d5456;
// Querschnitt des Dachs nach Foto und DOM1: Abstand hinter der Kante, Höhe über dem Bahnsteig, von unten hinten bis oben über der Kante
const FORM = [[4.0, -.55], [4.3, .74], [4.05, 1.95], [3.3, 3.05], [2.2, 3.75], [.6, 4.05]], FELD = 1.05;
const L = D.P, n = quer(L, 1), S = L.reduce((a, p, i) => [...a, i ? a[i - 1] + hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) : 0], []);
const an = (s, v, y) => { let i = 0; while (i + 2 < S.length && S[i + 1] < s) i++; const t = (s - S[i]) / (S[i + 1] - S[i]), a = L[i], b = L[i + 1]; return [a[0] + (b[0] - a[0]) * t + n[i][0] * v, a[2] + (b[2] - a[2]) * t + y, a[1] + (b[1] - a[1]) * t + n[i][1] * v]; };
const [D0, D1] = D.dach, F = Math.round((D1 - D0) / FELD), sx = i => D0 + (D1 - D0) * i / F;
// Knoten der Zickzackrippen: jede zweite Reihe um ein halbes Feld versetzt
const kn = (i, j, t = 0) => { const [v, y] = FORM[j], a = FORM[Math.max(0, j - 1)], b = FORM[Math.min(FORM.length - 1, j + 1)], l = hypot(b[0] - a[0], b[1] - a[1]); return an(Math.min(D1, Math.max(D0, sx(i + (j % 2 ? .5 : 0)))), v - (b[1] - a[1]) / l * t, y + (b[0] - a[0]) / l * t); };
export function glasLichtwiese() { const Q = []; for (let j = 0; j + 1 < FORM.length; j++) { const m = 3, r = i => D0 + (D1 - D0) * i / m; for (let i = 0; i < m; i++) Q.push([an(r(i), ...FORM[j]), an(r(i + 1), ...FORM[j]), an(r(i + 1), ...FORM[j + 1]), an(r(i), ...FORM[j + 1])]); } return Q; }
const beide = (k, P, N) => { flaeche(k, P, N); flaeche(k, P, N.map(c => -c)); };
function dach(k) { const l = [n[1][1], 0, -n[1][0]]; k.set(RIPPE, T.PLAIN);
  for (let j = 0; j + 1 < FORM.length; j++) for (let i = 0; i <= F; i++) for (const e of [0, 1]) { const a = i, b = j % 2 ? i + e : i - e; if (b < 0 || a > F - j % 2 || b > F - (j + 1) % 2) continue; // Blech, das sich zum nächsten Knoten verjüngt
    const p = kn(a, j, .02), q = kn(b, j + 1, .02), r = kn(b, j + 1, j % 2 ? .3 : .1), s = kn(a, j, j % 2 ? .1 : .3); if (k.hi) beide(k, [p, q, r, s], l); else if (!(i % 2)) beide(k, [p, q, r, s], l); }
  const w = k.hi ? 6 : 3; for (let j = 0; j < FORM.length; j++) k.rod(an(D0, ...FORM[j]), an(D1, ...FORM[j]), j == FORM.length - 1 ? .07 : .035, w); for (const s of [D0, D1]) for (let j = 0; j + 1 < FORM.length; j++) k.rod(an(s, ...FORM[j]), an(s, ...FORM[j + 1]), .045, w);
  k.set(0xf6f4ea, T.LAMP); if (k.hi) for (let i = 1; i < F; i += 3) k.rod(an(sx(i), 1.6, 3.72), an(sx(i + 1), 1.6, 3.72), .04, 4); }
// Geländer mit Gitterfeldern hinter dem Bahnsteig, offen an Treppe und Rampe, im Dach nur Holme
function gelaender(k, s0, s1, gitter) { const w = k.hi ? 6 : 3, v = 3.82, m = Math.max(1, Math.round((s1 - s0) / 2)), at = (i, h) => an(s0 + (s1 - s0) * i / m, v, h); k.set(STAHL, T.PLAIN); for (let i = 0; i <= m; i++) k.rod(at(i, -.1), at(i, 1.1), .03, w);
  const X = [s0, ...S.filter(s => s > s0 + .1 && s < s1 - .1), s1], H = gitter ? k.hi ? [.12, .24, .36, .48, .6, .72, .84, .96, 1.1] : [.3, .7, 1.1] : [.5, .85]; for (const h of H) for (let i = 0; i + 1 < X.length; i++) k.rod(an(X[i], v, h), an(X[i + 1], v, h), h > 1 || !gitter ? .028 : .011, h > 1 ? w : 3); }
const ORT = [2616.5, 1325];
export const E_ = { bahnhof_lichtwiese: ort(ORT, [-18, -62, 16, 62], k => { const [a, b] = D.auf, z = L.length - 1; steig(k, { P: L, s: 1, u: D.u });
  const hinten = versetzt(L, n, D.B), O = [0, z]; for (const i of O) { const A = L[i], C = hinten[i]; stirn(k, ...(i ? [A, C] : [C, A]), A[2], A[2], D.u); }
  for (const [i, j] of [[0, a], [b, z]]) { const P = L.slice(i, j + 1), m = n.slice(i, j); k.set(0x8f8d86, T.STEIN); wand(k, P, m, D.B, i ? D.u - 2.1 : D.u, .06, 1); k.set(0xd9d8d2, T.PLAIN); band(k, P, m, D.B - .2, D.B, .06); }
  k.set(TRAEGER, T.PLAIN); band(k, L.slice(b), n.slice(b), .1, D.B, -.45); // Unterseite über dem Durchgang
  gelaender(k, .1, S[a], 1); gelaender(k, S[b], D0, 1); gelaender(k, D0, D1, 0); gelaender(k, D1, S[z] - .1, 1); dach(k); }) };
export const TXT_L = { bahnhof_lichtwiese: ['Bahnhof TU Lichtwiese', 'Haltepunkt der Odenwaldbahn auf dem Damm, mit gebogenem Glasdach auf Stahlrippen.'] };
