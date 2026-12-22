// Haltungen für die Menschen (leben.js): 13 Gelenke, alles in Weltachsen der Ruhelage, vorn +z, links +x.
// Vorlage für Gang und Stand: darmstadt3d/werkzeug/modelle/gang.mjs
import { RAD } from './leben_rad.js';
import { Matrix4, Quaternion, Vector3 } from 'three';
export const GELENK = ['Pelvis', 'Spine1', 'Head', 'L UpperArm', 'L Forearm', 'R UpperArm', 'R Forearm', 'L Thigh', 'L Calf', 'L Foot', 'R Thigh', 'R Calf', 'R Foot'];
const ELTER = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 8, 0, 10, 11], NJ = 13, PI2 = Math.PI * 2;
// n Bilder je Haltung, t Dauer in Sekunden (gehen: je Schrittzyklus). Erstes Bild wird am Ende wiederholt, damit die Textur weich überblendet
export const HALTUNG = { gehen: { n: 24, t: 1.05 }, stehen: { n: 8, t: 4 }, sitzen: { n: 12, t: 7 }, handy: { n: 8, t: 6 }, reden: { n: 16, t: 5 }, tasse: { n: 16, t: 9 }, lagern: { n: 8, t: 8 }, radeln: { n: 16, t: 1 } };
{ let o = 0; for (const h of Object.values(HALTUNG)) { h.o = o; o += h.n + 1; } HALTUNG.zeilen = o; Object.defineProperty(HALTUNG, 'zeilen', { enumerable: false }); }
export const SITZ = .46; // Höhe der Sitzfläche
const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), q = (a, w) => new Quaternion().setFromAxisAngle(a, w * Math.PI / 180), { sin, cos, max, min } = Math;
const glatt = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// J: Gelenkorte [[x, y, z] * 13]. Liefert je Gelenk eine Drehung und die Verschiebung des Beckens
function haltung(art, t, J) {
  const o = [], s = sin(PI2 * t), c = cos(PI2 * t), arm = i => Math.atan2(Math.abs(J[i + 1][0] - J[i][0]), J[i][1] - J[i + 1][1]) * 180 / Math.PI, runter = i => q(Z, -Math.sign(J[i][0]) * (arm(i) - 9)); let dy = 0, dz = 0;
  // Unterarm: Beugung b im System des hängenden Arms, dazu die Handfläche zum Körper gedreht (Ruhelage zeigt nach vorn)
  const beuge = (i, b, dreh = 58) => { const L = runter(i - 1), a = new Vector3(J[i][0] - J[i - 1][0], J[i][1] - J[i - 1][1], J[i][2] - J[i - 1][2]).normalize(); return L.clone().invert().multiply(b).multiply(L).multiply(q(a, dreh * Math.sign(J[i][0]))); };
  if (art == 'gehen') for (const k of [0, 1]) {
    const ph = PI2 * (t + (k ? .5 : 0)), h = sin(ph), a = k ? 5 : 3, b = k ? 10 : 7; o[b] = q(X, -24 * h - 4); o[b + 1] = q(X, 8 + 48 * max(0, cos(ph + .35)) ** 2); o[b + 2] = q(X, (h > .3 ? -8 : h < -.5 ? 14 : 0) * Math.abs(h)); o[a] = q(X, 19 * h + 4).multiply(runter(a)); o[a + 1] = beuge(a + 1, q(X, -13 - 9 * max(0, -h))); o[1] = q(Y, 5 * s).multiply(q(X, 2)); dy = -.02 + .014 * cos(2 * PI2 * t);
  } else { o[1] = q(X, .8 * s); for (const a of [3, 5]) { o[a] = runter(a); o[a + 1] = beuge(a + 1, q(X, -9)); } }
  if (art == 'stehen') { o[2] = q(Y, 14 * s); o[7] = q(Z, 2.5); o[10] = q(Z, -2.5); }
  if (art == 'handy') { o[5] = q(X, -24).multiply(runter(5)); o[6] = beuge(6, q(Y, 34).multiply(q(X, -80)), 10); o[2] = q(X, 24 + 2 * s); o[3] = q(X, 4).multiply(runter(3)); }
  if (art == 'reden') { const g = max(0, sin(PI2 * t * 2)) * glatt(0, .15, t) * glatt(.62, .45, t), w = max(0, s * -1) ** 2; o[5] = q(X, -12 - 22 * g).multiply(runter(5)); o[6] = beuge(6, q(Y, 26).multiply(q(X, -52 - 38 * g)), 40); o[4] = beuge(4, q(Y, -24).multiply(q(X, -34 - 40 * w)), 45); o[2] = q(Y, 9 * c).multiply(q(X, 3 * sin(PI2 * t * 3))); o[1] = q(Y, 4 * s); }
  if (art == 'sitzen' || art == 'tasse') {
    dy = SITZ + .085 - J[7][1]; for (const b of [7, 10]) { const e = b == 7 ? 1 : -1, ob = J[b][1] - J[b + 1][1], un = J[b + 1][1] - J[b + 2][1], w = Math.asin(min(.35, max(-.2, (un + J[b + 2][1] - SITZ - .085) / ob))) * 180 / Math.PI; o[b] = q(Y, e * 7).multiply(q(X, -90 - w)); o[b + 1] = q(X, 88 + w + e * 5); o[b + 2] = q(X, 2 - e * 5); }
    o[1] = q(X, 4 + s); o[2] = q(Y, 22 * s * Math.abs(s)).multiply(q(X, -3)); for (const a of [3, 5]) { const e = a == 3 ? -1 : 1; o[a] = q(X, -26).multiply(runter(a)); o[a + 1] = beuge(a + 1, q(Y, e * 24).multiply(q(X, -56)), 95); }
    if (art == 'tasse') { const h = glatt(.3, .42, t) * glatt(.68, .56, t); o[5] = q(X, -26 - 16 * h).multiply(runter(5)); o[6] = beuge(6, q(Y, 24 + 10 * h).multiply(q(X, -56 - 66 * h)), 95 - 40 * h); o[2] = q(Y, 12 * s * (1 - h)).multiply(q(X, -4 * h)); }
  }
  if (art == 'lagern') { // auf der Decke: Beine angewinkelt, Hände hinten aufgestützt
    dy = .1 - J[7][1]; for (const b of [7, 10]) { const e = b == 7 ? 1 : -1; o[b] = q(Y, e * 9).multiply(q(X, -118 - e * 9)); o[b + 1] = q(X, 72 + e * 26); o[b + 2] = q(X, 16); } o[1] = q(X, -16 + s); o[2] = q(Y, 20 * s).multiply(q(X, 12)); for (const a of [3, 5]) { o[a] = q(X, 42).multiply(runter(a)); o[a + 1] = beuge(a + 1, q(X, -6), 20); }
  }
  if (art == 'radeln') { // Hüfte über dem Sattel, Füße auf den Pedalen, Hände am Lenker
    const hy = RAD.sattel + .07, hz = RAD.sz + .03, G = 180 / Math.PI, lehn = 17, knick = (l1, l2, y, z) => { const d = min(l1 + l2 - .004, Math.hypot(y, z)); return [Math.atan2(z, -y) * G, Math.acos(min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))) * G, 180 - Math.acos(max(-1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))) * G]; }, len = i => Math.hypot(J[i + 1][0] - J[i][0], J[i + 1][1] - J[i][1], J[i + 1][2] - J[i][2]);
    dy = hy - J[7][1]; dz = hz - J[7][2]; for (const b of [7, 10]) { const w = PI2 * (t + (b == 7 ? 0 : .5)), py = RAD.tret[0] + cos(w) * RAD.kurbel + .1, pz = RAD.tret[1] + sin(w) * RAD.kurbel - .07, [a, i, k] = knick(len(b), len(b + 1), py - hy, pz - hz); o[b] = q(X, -(a + i)); o[b + 1] = q(X, k); o[b + 2] = q(X, a + i - k + 8 + 8 * sin(w)); }
    o[1] = q(X, lehn); o[2] = q(X, -lehn + 4); for (const a of [3, 5]) { const c1 = cos(lehn / G), s1 = sin(lehn / G), ry = J[a][1] - J[1][1], rz = J[a][2] - J[1][2], sy = J[1][1] + dy + ry * c1 - rz * s1, sz = J[1][2] + dz + ry * s1 + rz * c1, [w, i, k] = knick(len(a), .29, RAD.griff[0] + .04 - sy, .19 - sz); o[a] = q(X, -(w - i) - lehn).multiply(runter(a)); o[a + 1] = beuge(a + 1, q(X, -k), 75); }
  }
  return [o, dy, dz];
}
const T = new Matrix4(), E = new Quaternion(), one = new Vector3(1, 1, 1), v = new Vector3();
// 13 Matrizen (Ruhelage nach Haltung), Reihenfolge wie GELENK
export function knochen(art, t, J) {
  const [o, dy, dz] = haltung(art, t, J), M = []; for (let i = 0; i < NJ; i++) { const j = J[i], r = o[i] || E, m = new Matrix4().compose(v.set(j[0], j[1], j[2]), r, one).multiply(T.makeTranslation(-j[0], -j[1], -j[2])); if (i) m.premultiply(M[ELTER[i]]); else m.premultiply(T.makeTranslation(0, dy, dz)); M.push(m); } return M;
}
// Alle Haltungen einer Person als Texturblock: je Bild eine Zeile mit 39 Texeln (drei Matrixzeilen je Gelenk)
export function schreibe(ziel, zeile0, J) {
  for (const [art, h] of Object.entries(HALTUNG)) for (let i = 0; i <= h.n; i++) { const M = knochen(art, (i % h.n) / h.n, J); let k = (zeile0 + h.o + i) * NJ * 12; for (const m of M) { const e = m.elements; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) ziel[k++] = e[c * 4 + r]; } }
}
