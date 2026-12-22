// Linienbus nach Fotos: eCitaro der HEAG in Gelb mit schwarzem Fensterband, dazu weiße Regionalbusse. 12 m lang, vorn +z.
import * as THREE from 'three';
import { GB, clamp, lerp, vmat } from './bike.js';
import { Atlas } from './street.js';
const M4 = THREE.Matrix4, S = Math.sin, K = Math.cos, PI = Math.PI, L = 12, W = 1.25, FO = 2.7, WB = 5.9, r = .48;
// Linie und Ziel, die ersten ST fahren gelb (Stadtbus), die übrigen weiß (Regionalbus)
const LIN = [['K', 'TU-Lichtwiese / Mensa'], ['K', 'Kleyerstraße'], ['H', 'Kesselhutweg'], ['H', 'Anne-Frank-Straße'], ['F', 'Oberwaldhaus'], ['F', 'Haasstraße'], ['R', 'Böllenfalltor'], ['R', 'Nordbahnhof'], ['L', 'TU-Lichtwiese / Campus'], ['L', 'Heinheimer Straße'], ['671', 'Hauptbahnhof'], ['672', 'Hauptbahnhof'], ['673', 'Hauptbahnhof'], ['X71', 'Hauptbahnhof']], ST = 10;
const GELB = '#f0a51c', SCHW = '#0d1012', H0 = 296, HZ = 32;
export const buslinie = z => { const i = z < .82 ? z / .82 * ST | 0 : ST + ((z - .82) / .18 * (LIN.length - ST) | 0); return [i, i >= ST ? 1 : 0]; };
export function busBau(ctx) {
  const A = new Atlas(2048, 768), R = {}, glas = (P, q = .05) => { A.st('#39454c', .05, 0, 1); A.poly(P, q); const y = P.map(p => p[1]), a = Math.min(...y), b = Math.max(...y); A.grad(0, a, 0, b, [[0, '#1d2428'], [.45, '#2b353b'], [1, '#4b5a63']], P, q); }, f = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const seite = (y, t) => { const c = A.cell(0, y, 1560, 370, [0, L, .25, 3.1]); A.st(GELB, .24).rect(-1, 0, 20, 4); A.st(SCHW, .07);
    A.poly([[-.1, 1.02], [1.0, 1.02], [L - .55, 1.02], [L - .32, 1.2], [L - .32, 2.62], [L - .5, 2.78], [.62, 2.78], [.2, 2.7], [-.1, 2.6]], .1);
    const sitz = (x, w) => { A.st('#23303c', .5); for (let q = x + .15; q < x + w - .35; q += .78) { A.rr(q, 1.1, .42, .42, .08); A.rr(q + .1, 1.48, .2, .12, .05); } A.st('#d9b13a', .3, 0, .5); A.rect(x + w * .52, 1.1, .025, 1.2); };
    const fe = (x, w) => { glas(f(x, 1.12, w, 1.5)); sitz(x, w); A.a.fillStyle = 'rgba(190,210,220,.16)'; A.a.beginPath(); A.a.moveTo(x + w * .1, 1.12); A.a.lineTo(x + w * .35, 1.12); A.a.lineTo(x + w * .7, 2.62); A.a.lineTo(x + w * .45, 2.62); A.a.fill(); };
    if (t) { fe(1.98, 3.2); fe(6.9, 2.2); fe(9.25, 2.0); for (const x of [.5, 5.35]) { A.st(SCHW, .1).rr(x, .36, 1.36, 2.42, .06); for (const q of [.05, .7]) { glas(f(x + q, .46, .6, 2.2)); A.st('#d8b12c', .3); A.rect(x + q + (q > .5 ? .06 : .5), .95, .03, .8); } A.st('#0b0c0d', .6).rect(x + .665, .4, .03, 2.34); } A.st('#5fc8e8', .3).circ(6.03, 1.35, .05); }
    else { glas([[.25, 1.08], [1.3, 1.08], [1.3, 2.62], [.42, 2.62]]); fe(1.42, 2.4); fe(3.92, 2.4); fe(6.42, 2.4); fe(8.92, 2.3); }
    A.st('#c98611', .3); for (const x of t ? [2.0, 3.55, 6.85, 7.7, 9.55, 10.7] : [1.4, 3.55, 5.2, 6.8, 7.7, 9.55, 10.7]) A.rect(x, .36, .014, .64); A.rect(0, .985, L, .014); A.st('#23272a', .8).rect(0, .25, L, .1);
    for (const x of [FO, FO + WB]) { A.st('#0a0b0c', .95).circ(x, r + .02, .62); }
    A.st('#1b1e20', .35).text('HEAG', t ? 4.95 : 5.1, .72, .24, 'bold', 'center', t ? -1 : 1).text('mobilo', t ? 4.28 : 5.77, .71, .22, 'italic', 'center', t ? -1 : 1); A.st('#2f3335', .4).text('100 % elektrisch', t ? 10.4 : 7.15, .72, .11, 'bold', 'center', t ? -1 : 1);
    if (!t) { A.st('#2b2f31', .7); for (let i = 0; i < 7; i++) A.rect(10.75, .42 + i * .075, .85, .04); } A.st('#ff9a1a', .2, 0, .6); for (const x of [3.6, 6.2, 7.6]) A.rect(x, .4, .09, .035); A.end(); return c; };
  R.r = seite(0, 1); R.l = seite(370, 0);
  const kopf = (x, v) => { const c = A.cell(x, 0, 240, 282, [-W, W, .25, 3.1]); A.st(GELB, .24).rect(-2, 0, 4, 4);
    if (v) { A.st(SCHW, .07); A.poly([[-1.2, .78], [1.2, .78], [1.22, 1.2], [1.14, 2.6], [.98, 2.82], [-.98, 2.82], [-1.14, 2.6], [-1.22, 1.2]], .1); glas([[-1.12, 1.18], [1.12, 1.18], [1.06, 2.42], [-1.06, 2.42]], .12); A.st('#111416', .5); A.rr(-.95, 1.18, .85, .2, .08); A.st('#3b4247', .6); A.rr(.38, 1.2, .42, .62, .1); A.st('#c7a07c', .7).circ(.59, 1.95, .12); A.st('#0a0b0c', .4); A.line([[-.75, 1.2], [.1, 1.52]], .028); A.line([[.15, 1.2], [1.0, 1.52]], .028);
      A.st('#b9bfc2', .2, .7); for (const y of [.88, .96]) { A.rect(-.72, y, .5, .022); A.rect(.22, y, .5, .022); } A.ring(0, .97, .12, .022); A.line([[0, .97], [0, 1.08]], .02); A.line([[0, .97], [-.1, .91]], .02); A.line([[0, .97], [.1, .91]], .02);
      for (const q of [-1, 1]) { A.st('#0b0c0d', .1); A.poly([[q * .74, .72], [q * 1.22, .74], [q * 1.22, .98], [q * .8, .92]], .05); A.st('#f3f7f8', .06, 0, 1); A.circ(q * .9, .83, .062); A.circ(q * 1.07, .85, .055); } A.st('#22262a', .6).rr(-.55, .32, 1.1, .1, .03); }
    else { A.st(SCHW, .08).rr(-1.02, 1.45, 2.04, 1.3, .12); glas(f(-.85, 1.6, 1.7, .78)); A.st('#c98611', .3); A.rect(-1.0, 1.36, 2, .015); A.st('#2a2e30', .7); for (let i = 0; i < 6; i++) A.rect(-.72, .72 + i * .085, 1.44, .045); for (const q of [-1, 1]) for (const [y, k] of [[1.12, '#a11512'], [.94, '#a11512'], [.76, '#c9701a']]) { A.st(k, .12, 0, 1); A.circ(q * 1.06, y, .07); } }
    A.st('#f3f3ef', .4).rr(-.27, .46, .54, .115, .01); A.st('#111', .5); A.text('DA BH 427', 0, .517, .095); A.end(); return c; };
  R.v = kopf(1564, 1); R.h = kopf(1806, 0);
  LIN.forEach(([n, z], i) => { const c = A.cell(1564, H0 + i * HZ, 480, HZ); A.st('#050606', .4).rect(0, 0, 480, HZ); A.st('#f4f6f2', .4, 0, 1); A.text(n, n.length > 1 ? 34 : 18, HZ / 2 - 1, n.length > 1 ? 27 : 31); A.a.font = 'bold 26px Arial'; const m = A.a.measureText(z).width, x0 = n.length > 1 ? 72 : 42; A.text(z, x0, HZ / 2 - 1, 26, 'bold', 'left', Math.min(1.15, (472 - x0) / m)); A.a.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 480; k += 3) A.a.fillRect(k, 0, 1, HZ); A.end(); if (!i) R.z = c; });
  A.done(ctx);
  const mat = vmat(ctx, { atlas: A, inst: true, key: 'bus', vertex: { begin: `if(aMat.w>.5) vMapUv.y-=iTint.x*${(HZ / 768).toFixed(6)};` },
    frag: 'if(vTintA.y>.5&&vMatA.w<.5){ float mx=max(diffuseColor.r,.001), ge=smoothstep(.45,.75,(diffuseColor.r-diffuseColor.b)/mx)*step(.12,mx)*step(.2,diffuseColor.g/mx); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.81,.81)*min(1.,mx*1.15),ge); }' }); mat.shadowSide = THREE.DoubleSide;
  return { geo: form(R).build(), mat };
}
function form(R) {
  const g = new GB(), ring = [], q = .24, bug = y => .1 * clamp((y - 1.05) / 1.7, 0, 1) ** 1.6, uvS = (c, a, y) => [lerp(c[0], c[2], clamp(a, 0, 1)), lerp(c[1], c[3], clamp((y - .25) / 2.85, 0, 1))];
  for (const y of [.3, .62, .8, 1.02, 1.4, 1.8, 2.2, 2.6]) ring.push([W - .03 * clamp((y - 1) / 1.7, 0, 1), y, 1, .02]); for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; ring.push([W - .03 - q + K(a) * q, 2.81 + S(a) * q, K(a), S(a)]); } ring.push([.5, 3.065, 0, 1], [0, 3.075, 0, 1]);
  const RV = .34, RH = .16; const Z = []; for (let i = 0; i <= 4; i++) { const a = PI / 2 - i / 4 * PI / 2; Z.push([-L / 2 + RH * (1 - S(a)), RH * (1 - K(a)), -S(a)]); } for (let i = 1; i < 12; i++) Z.push([-L / 2 + RH + (L - RH - RV) * i / 12, 0, 0]); for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; Z.push([L / 2 - RV * (1 - S(a)), RV * (1 - K(a)), S(a)]); }
  // Seitenwände und Dach aus einer Haut
  for (const s of [1, -1]) { const N = Z.map(([z, d, f]) => ring.map(([x, y, nx, ny]) => { const h = Math.sqrt(Math.max(0, 1 - f * f)), dach = y > 3.0, zz = z - (f > 0 ? bug(y) * f : 0); dach ? g.set('#e7a01c', .35) : g.set('#fff', 1, 0, .8); return g.vert(Math.max(0, x - d * (x / W)) * s, y, zz, nx * s * h, ny * h, f, ...(dach ? [.002, .002] : uvS(s < 0 ? R.r : R.l, (L / 2 - zz) / L, y))); }));
    for (let i = 0; i < N.length - 1; i++) for (let j = 0; j < ring.length - 1; j++) { const a = N[i][j], b = N[i + 1][j], c = N[i + 1][j + 1], d = N[i][j + 1]; s > 0 ? g.i.push(a, c, b, a, d, c) : g.i.push(a, b, c, a, c, d); } }
  // Bug leicht gewölbt, Heck fast eben
  for (const [e, c, k, bo] of [[1, R.v, RV, .09], [-1, R.h, RH, .02]]) { const b = g.p.length / 3, n = 12; for (const [x, y] of ring) for (let i = 0; i <= n; i++) { const f = i / n * 2 - 1, X = Math.max(0, x - k * (x / W)) * f, nx = f * (e > 0 ? .45 : .2), ny = e > 0 && y > 1.05 ? .1 : 0, l = Math.hypot(1, nx, ny); g.set('#fff', 1, 0, 5); g.vert(X, y, e * (L / 2 + bo * (1 - f * f) - (e > 0 ? bug(y) : 0)), nx / l, ny / l, e / l, ...(y > 3 ? [.002, .002] : uvS(c, X * e / 2.5 + .5, y))); }
    for (let j = 0; j < ring.length - 1; j++) for (let i = 0; i < n; i++) { const a = b + j * (n + 1) + i, d = a + 1, u = a + n + 1, v = u + 1; e > 0 ? g.i.push(a, d, v, a, v, u) : g.i.push(a, v, d, a, u, v); } }
  // Zielanzeigen: vorn, rechts neben der Tür, hinten
  g.set('#fff', 1, 0, 6, 1); g.panel(0, 2.6, L / 2 + .012, 1.9, .27, R.z, 0, -.06); g.panel(-W + .012, 2.52, L / 2 - 3.1, 1.6, .2, R.z, -PI / 2); g.panel(0, 2.6, -L / 2 - .025, 1.3, .2, R.z, PI);
  // Unterboden, Dachaufbauten mit Akkus und Klimagerät, Spiegel
  g.set('#121314', .9); g.box(0, .42, -.1, 2.2, .36, 11.1); g.set('#eaa21c', .35, 0); g.box(0, 3.16, .9, 2.0, .3, 6.6, .11); g.set('#c9cdce', .5, .1); g.box(0, 3.2, -3.9, 1.75, .3, 2.3, .09); g.set('#4a4f52', .7); for (const z of [-3.4, -4.4]) g.tube([0, 3.34, z], [0, 3.37, z], .36, undefined, 18); g.set('#d8941a', .4); for (const z of [-1.2, .9, 3]) g.box(0, 3.315, z, 1.7, .02, 1.6, .008);
  g.set('#17191b', .45); for (const s of [1, -1]) { g.curve([[s * 1.0, 2.86, L / 2 - .2], [s * 1.2, 2.84, L / 2 + .18], [s * 1.36, 2.62, L / 2 + .2]], .024, 7, 10); g.box(s * 1.38, 2.28, L / 2 + .18, .2, .52, .11, .045); }
  for (const s of [1, -1]) for (const z of [L / 2 - FO, L / 2 - FO - WB]) { const o = z > 0 ? 1.26 : 1.265, X = new M4().makeRotationZ(-PI / 2); g.set('#161718', .93); g.lathe([[.3, -.02], [.46, -.02], [.48, 0], [.48, .02], [.46, .035], [.3, .035]].map(([a, b]) => [a, b * s]), 28, X.clone().setPosition(s * (o - .01), r, z)); g.set('#b4b9bb', .3, .6); g.geo(new THREE.CircleGeometry(.3, 24), new M4().makeRotationY(s * PI / 2).setPosition(s * (o + .012), r, z)); g.set('#23272a', .6); for (let i = 0; i < 8; i++) { const a = i * PI / 4; g.geo(new THREE.CircleGeometry(.038, 10), new M4().makeRotationY(s * PI / 2).setPosition(s * (o + .016), r + S(a) * .215, z + K(a) * .215)); } g.set('#54585a', .4, .6); g.tube([s * o, r, z], [s * (o + .05), r, z], .12, .1, 16); }
  return g;
}
