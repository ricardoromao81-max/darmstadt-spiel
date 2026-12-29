// Möbel der Plätze: Schirme, Tische, Stühle, Biertische, Blumenkästen, Fahnen
// Standorte im Luftbild DOP20 (HVBG) gemessen, Aussehen nach Fotos vom Luisenplatz und Marktplatz
import * as THREE from 'three';
import { GB, vmat } from './bike.js';
import { SITZ } from './leben_pose.js'; import { SCHIRME_C, TISCHE_C, glasflaechen } from './carree.js'; import { glasLichtwiese } from './lichtwiese.js';
const S = Math.sin, K = Math.cos, PI = Math.PI, zz = n => { const s = S(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- Bauteile ---------- */
export const BAU = {
  stuhl(g) { // Armlehnstuhl aus dunklem Geflecht
    g.set('#5a4c40', .8); g.box(0, .445, .01, .46, .05, .46, .02); const n = 7, P = []; for (let i = 0; i <= n; i++) { const a = (i / n - .5) * 2.5; P.push([S(a) * .25, .02 + K(a) * -.25]); }
    for (let i = 0; i < n; i++) { const [a, b] = P[i], [c, d] = P[i + 1], h = q => .66 + .2 * Math.max(0, K(((q) / n - .5) * 2.5)) ** 2, t = 1.06; g.quad([[c, .45, d], [a, .45, b], [a * t, h(i), b * t], [c * t, h(i + 1), d * t]]); g.quad([[a, .45, b], [c, .45, d], [c * t, h(i + 1), d * t], [a * t, h(i), b * t]]); }
    g.curve(P.map(([a, b], i) => [a * 1.06, .66 + .2 * Math.max(0, K((i / n - .5) * 2.5)) ** 2, b * 1.06]), .016, 6, 14); g.set('#8f9698', .35, .8); for (const s of [1, -1]) for (const z of [.19, -.17]) g.tube([s * .2, .43, z], [s * .215, 0, z * 1.12], .012, undefined, 6);
  },
  stuhlF(g) { g.set('#5a4c40', .8); g.box(0, .44, .01, .46, .05, .46); g.box(0, .64, -.22, .44, .4, .03); for (const s of [1, -1]) { g.box(s * .23, .55, -.02, .03, .2, .4); g.box(s * .2, .21, 0, .02, .42, .36); } },
  tisch(g) { g.set('#54585a', .4, .7); g.lathe([[.25, 0], [.25, .015], [.05, .04], [.028, .1], [.028, .7], [.1, .72]], 14); g.set('#d9d4c8', .4); g.box(0, .735, 0, .72, .03, .72, .012); g.set('#f2efe8', .3); g.tube([.17, .75, .12], [.17, .82, .12], .035, .04, 10); g.tube([-.16, .75, -.14], [-.16, .81, -.14], .04, .045, 10); g.set('#4a2b18', .2); g.tube([.17, .818, .12], [.17, .823, .12], .036, undefined, 10); g.set('#a9342c', .5); g.box(-.05, .775, .2, .1, .05, .06, .008); },
  tischF(g) { g.set('#54585a', .4, .7); g.tube([0, 0, 0], [0, .72, 0], .035, undefined, 5); g.set('#d9d4c8', .4); g.box(0, .735, 0, .72, .03, .72); },
  bier(g) { // Biergarten vor dem Ratskeller: Holztisch 2,2 m mit zwei Bänken, längs x
    const la = (y, z, w, n, c) => { for (let i = 0; i < n; i++) { g.set(i % 2 ? c : '#8a6238', .7); g.box(0, y, z + (i - (n - 1) / 2) * w, 2.2, .035, w - .012, .008); } }; la(.755, 0, .118, 6, '#956b3e'); for (const s of [1, -1]) la(SITZ - .018, s * .66, .13, 2, '#956b3e');
    g.set('#2f3a34', .5, .4); for (const x of [-.85, .85]) { for (const s of [1, -1]) { g.box(x, .37, s * .24, .045, .74, .045); g.box(x, .21, s * .57, .04, .43, .04); g.box(x, .21, s * .75, .04, .43, .04); } g.box(x, .72, 0, .045, .04, .62); g.box(x, .09, 0, .045, .04, 1.6); }
  },
  schirm(g) { // Großschirm 4 x 4 m, helle Bahnen, Kurbelmast und Betonfuß
    g.set('#9a9c98', .9); g.box(0, .05, 0, .9, .1, .9, .02); g.set('#c9ccca', .35, .7); g.tube([0, .1, 0], [0, 3.42, 0], .038, undefined, 10); const h = 1.99, y0 = 2.52, y1 = 3.4, E = [[-h, h], [h, h], [h, -h], [-h, -h]];
    for (let i = 0; i < 4; i++) { const a = E[i], b = E[(i + 1) % 4], n = 5, m = 5, p = (u, v, d = 0) => { const x = (a[0] + (b[0] - a[0]) * u) * v, z = (a[1] + (b[1] - a[1]) * u) * v, sag = .1 * v * (1 - v) * 4 * (.35 + .65 * S(PI * u)); return [x, y1 + (y0 - y1) * v - sag - d, z]; };
      for (const u of [0, 1]) { g.set('#c9ccca', .4, .6); const q = p(u, .98, .04); g.tube([0, y1 - .06, 0], q, .011, undefined, 5); g.tube([0, 2.3, 0], p(u, .5, .05), .01, undefined, 5); }
      for (let j = 0; j < m; j++) for (let k = 0; k < n; k++) { const u0 = k / n, u1 = (k + 1) / n, v0 = Math.max(.02, j / m), v1 = (j + 1) / m; g.set('#ffffff', .9, 0, 0, 1); g.quad([p(u0, v1), p(u1, v1), p(u1, v0), p(u0, v0)]); g.set('#d8d3c6', .9, 0, 0, 1); g.quad([p(u1, v1, .008), p(u0, v1, .008), p(u0, v0, .008), p(u1, v0, .008)]); }
      for (let k = 0; k < n; k++) { const q = p(k / n, 1), w = p((k + 1) / n, 1), l = .22; g.set('#ffffff', .9, 0, 0, 1); g.quad([[q[0], q[1] - l, q[2]], [w[0], w[1] - l, w[2]], w, q]); g.set('#e4dfd3', .9, 0, 0, 1); g.quad([[w[0] * .997, w[1] - l, w[2] * .997], [q[0] * .997, q[1] - l, q[2] * .997], q, w]); } }
  },
  bierF(g) { g.set('#90683b', .7); g.box(0, .755, 0, 2.2, .035, .7); for (const s of [1, -1]) g.box(0, SITZ - .018, s * .66, 2.2, .035, .25); g.set('#2f3a34', .5, .4); for (const x of [-.85, .85]) { g.box(x, .37, 0, .045, .74, .5); g.box(x, .09, 0, .045, .04, 1.6); } },
  schirmF(g) { // Großschirm von weitem: Mast, Dach, Volant
    g.set('#9a9c98', .9); g.box(0, .05, 0, .9, .1, .9); g.set('#c9ccca', .35, .7); g.tube([0, .1, 0], [0, 3.4, 0], .04, undefined, 5); const h = 1.99, E = [[-h, h], [h, h], [h, -h], [-h, -h]], o = .02, q = (e, f, y) => [e[0] * f, y, e[1] * f];
    for (let i = 0; i < 4; i++) { const a = E[i], b = E[(i + 1) % 4]; g.set('#ffffff', .9, 0, 0, 1); g.quad([q(a, 1, 2.52), q(b, 1, 2.52), q(b, o, 3.39), q(a, o, 3.39)]); g.quad([q(a, 1, 2.3), q(b, 1, 2.3), q(b, 1, 2.52), q(a, 1, 2.52)]); g.set('#d8d3c6', .9, 0, 0, 1); g.quad([q(b, 1, 2.512), q(a, 1, 2.512), q(a, o, 3.38), q(b, o, 3.38)]); g.quad([q(b, .997, 2.3), q(a, .997, 2.3), q(a, .997, 2.52), q(b, .997, 2.52)]); }
  },
  kasten(g) { // Blumenkasten aus Holz
    for (let i = 0; i < 3; i++) { g.set(i % 2 ? '#6d4630' : '#7a5036', .8); g.box(0, .12 + i * .145, 0, 1.5, .135, .55, .012); } g.set('#3b2a1d', 1); g.box(0, .5, 0, 1.4, .04, .46); for (let i = 0; i < 16; i++) { const x = -.64 + (i % 8) * .183, z = (i > 7 ? .11 : -.11), r = .11 + zz(i) * .045; g.set(['#4a6b2c', '#5b7c35', '#3f5e28'][i % 3], .9); g.geo(new THREE.IcosahedronGeometry(r, 1).translate(x, .55 + zz(i + 9) * .05, z)); g.set(['#c23a4b', '#d86a8a', '#e8e2ea', '#b32d38'][i % 4], .7); for (let k = 0; k < 4; k++) g.geo(new THREE.OctahedronGeometry(.036, 0).translate(x + (zz(i * 7 + k) - .5) * .19, .63 + zz(i * 5 + k) * .08, z + (zz(i * 3 + k) - .5) * .19)); }
  },
  fmast(g) { g.set('#d5d8d8', .35, .6); g.tube([0, 0, 0], [0, 11.6, 0], .065, .035, 10); g.ball(0, 11.64, 0, .07, 1, 1, 1, 10); g.set('#8b8f8e', .8); g.tube([0, 0, 0], [0, .12, 0], .17, .15, 14); }
};
// Sichtweite je Stufe 0, 1, 2 und nähere Fassung
export const SICHT = { stuhl: [8, 24, 34], stuhlF: [70, 110, 150], tisch: [10, 34, 45], tischF: [80, 130, 170], bier: [9, 30, 45], bierF: [90, 130, 180], schirm: [11, 60, 90], schirmF: [320, 400, 500], kasten: [30, 110, 150], fmast: [400, 500, 600], fahne: [400, 500, 600] };
export const VOR = { stuhlF: 'stuhl', tischF: 'tisch', bierF: 'bier', schirmF: 'schirm' };

/* ---------- Standorte ---------- */
export const STUEHLE = []; // [x, z, Richtung, Haltungsgruppe] Sitzplätze für leben.js, Blick +z gedreht
export const FEST = []; // [x, z, Radius] Hindernisse
export const FREI = []; // [x, z, Radius] hier entfallen die allgemeinen Kaffeetische aus OSM
const O = {};
export const put = (k, x, z, r = 0, tint = [1, 1, 1, 0], s = 1) => { (O[k] ||= []).push([x, z, r, tint, s]); };
const WEISS = [.93, .92, .88, 0], NATUR = [.86, .8, .66, 0];
export function tischgruppe(x, z, r, n = 4) { put('tisch', x, z, r); FEST.push([x, z, .55]); for (let i = 0; i < n; i++) { const a = r + i * PI * 2 / n + (zz(x * 3 + z + i) - .5) * .25, d = .66 + zz(x + z * 5 + i) * .1, X = x + S(a) * d, Z = z + K(a) * d; put('stuhl', X, Z, a + PI); STUEHLE.push([X, Z, a + PI, 'tasse']); } }
export function schirm(x, z, r, t = WEISS) { put('schirm', x, z, r, t); FEST.push([x, z, .5]); }
// Raster: Ecke c, Achsen u und v, Schirme i x j im Abstand a, b
export function raster(c, w, ni, nj, a, b, f) { const u = [K(w), S(w)], v = [-S(w), K(w)]; for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) f(c[0] + u[0] * (i + .5) * a + v[0] * (j + .5) * b, c[1] + u[1] * (i + .5) * a + v[1] * (j + .5) * b, i, j, u, v); }
// Luisenplatz Ost: neun weiße Schirme, je vier Tische
raster([42.3, 4.8], -.262, 3, 3, 4.15, 4.6, (x, z, i, j, u, v) => { schirm(x, z, .262); for (const [p, q] of [[-1, -1.1], [1, -1.1], [-1, 1.1], [1, 1.1]]) tischgruppe(x + u[0] * p * 1.02 + v[0] * q, z + u[1] * p * 1.02 + v[1] * q, .262 + (p + q > 0 ? PI / 4 : 0), 3 + (zz(x + p) > .5)); }); FREI.push([49, 11, 11]);
// Luisenplatz vor dem Luisencenter: Tische ohne Schirm
// Biergarten am Oberwaldhaus (Paket oberwald)
STUEHLE.push(...[[3301.65,-1922.89,1.99],[3302.1,-1921.88,1.99],[3302.96,-1923.47,-1.15],[3303.41,-1922.47,-1.15],[3303.75,-1923.82,1.99],[3304.2,-1922.82,1.99],[3305.06,-1924.41,-1.15],[3305.51,-1923.41,-1.15],[3305.25,-1917.09,1.99],[3305.7,-1916.08,1.99],[3306.56,-1917.67,-1.15],[3307.01,-1916.67,-1.15],[3307.35,-1918.02,1.99],[3307.8,-1917.02,1.99],[3308.66,-1918.61,-1.15],[3309.11,-1917.61,-1.15],[3311.25,-1926.39,1.99],[3311.7,-1925.38,1.99],[3312.56,-1926.97,-1.15],[3313.01,-1925.97,-1.15],[3313.35,-1927.32,1.99],[3313.8,-1926.32,1.99],[3314.66,-1927.91,-1.15],[3315.11,-1926.91,-1.15],[3313.35,-1916.69,1.99],[3313.8,-1915.68,1.99],[3314.66,-1917.27,-1.15],[3315.11,-1916.27,-1.15],[3315.45,-1917.62,1.99],[3315.9,-1916.62,1.99],[3316.76,-1918.21,-1.15],[3317.21,-1917.21,-1.15],[3318.25,-1929.09,1.99],[3318.7,-1928.08,1.99],[3319.56,-1929.67,-1.15],[3320.01,-1928.67,-1.15],[3320.35,-1930.02,1.99],[3320.8,-1929.02,1.99],[3321.66,-1930.61,-1.15],[3322.11,-1929.61,-1.15],[3318.25,-1922.39,1.99],[3318.7,-1921.38,1.99],[3319.56,-1922.97,-1.15],[3320.01,-1921.97,-1.15],[3320.35,-1923.32,1.99],[3320.8,-1922.32,1.99],[3321.66,-1923.91,-1.15],[3322.11,-1922.91,-1.15],[3322.75,-1922.09,1.99],[3323.2,-1921.08,1.99],[3324.06,-1922.67,-1.15],[3324.51,-1921.67,-1.15],[3324.85,-1923.02,1.99],[3325.3,-1922.02,1.99],[3326.16,-1923.61,-1.15],[3326.61,-1922.61,-1.15],[3318.35,-1917.59,1.99],[3318.8,-1916.58,1.99],[3319.66,-1918.17,-1.15],[3320.11,-1917.17,-1.15],[3320.45,-1918.52,1.99],[3320.9,-1917.52,1.99],[3321.76,-1919.11,-1.15],[3322.21,-1918.11,-1.15]].map((q, i) => [...q, i % 3 ? 'tasse' : 'plaudern'])); FEST.push(...[[3302.26,-1923.27],[3302.84,-1921.99],[3304.36,-1924.21],[3304.94,-1922.93],[3305.86,-1917.47],[3306.44,-1916.19],[3307.96,-1918.41],[3308.54,-1917.13],[3311.86,-1926.77],[3312.44,-1925.49],[3313.96,-1927.71],[3314.54,-1926.43],[3313.96,-1917.07],[3314.54,-1915.79],[3316.06,-1918.01],[3316.64,-1916.73],[3318.86,-1929.47],[3319.44,-1928.19],[3320.96,-1930.41],[3321.54,-1929.13],[3318.86,-1922.77],[3319.44,-1921.49],[3320.96,-1923.71],[3321.54,-1922.43],[3323.36,-1922.47],[3323.94,-1921.19],[3325.46,-1923.41],[3326.04,-1922.13],[3318.96,-1917.97],[3319.54,-1916.69],[3321.06,-1918.91],[3321.64,-1917.63]].map(q => [...q, .7]));
raster([30.2, 34.8], -.12, 4, 4, 2.35, 2.35, (x, z, i, j) => tischgruppe(x, z, zz(i * 5 + j) * 1.5, 2 + (zz(i + j * 7) > .4) * 2)); FREI.push([35, 39, 8]);
// Marktplatz, Ratskeller: zwölf weiße Schirme über Biertischen, Blumenkästen zum Platz hin
raster([325.8, 59.8], .757, 3, 4, 4.1, 4.15, (x, z, i, j, u, v) => { if (i == 2 && j > 2) return; schirm(x, z, -.757); for (const s of [-1, 1]) { const X = x + u[0] * s * 1.02, Z = z + u[1] * s * 1.02, r = Math.atan2(-v[1], v[0]); put('bier', X, Z, r); FEST.push([X + v[0] * .65, Z + v[1] * .65, .8], [X - v[0] * .65, Z - v[1] * .65, .8]); for (const q of [-1, 1]) for (const p of [-.7, 0, .7]) STUEHLE.push([X + S(r) * q * .66 + K(r) * p, Z + K(r) * q * .66 - S(r) * p, r + (q > 0 ? PI : 0), 'tasse']); } if (!i) { put('kasten', x - u[0] * 2.55, z - u[1] * 2.55, r90(v)); FEST.push([x - u[0] * 2.55, z - u[1] * 2.55, .65]); } }); FREI.push([326, 69, 11]);
function r90(v) { return Math.atan2(-v[1], v[0]); }
// Marktplatz Ost: Reihe vor den Lokalen
for (let i = 0; i < 6; i++) { const x = 324.4 + i * .68, z = 27.6 + i * 4.15; schirm(x, z, .16, i % 3 == 1 ? NATUR : WEISS); for (const [p, q] of [[-1.05, -1], [.95, -1], [-.95, 1.05], [1.05, 1.05]]) tischgruppe(x + p, z + q, .2 + p, 3); } FREI.push([326, 38, 13]);
// Ludwigsplatz: Reihen am Ostrand
for (let i = 0; i < 4; i++) tischgruppe(244.6 + i * .45, 230.8 + i * 2.2, i * .7, 3); for (let i = 0; i < 4; i++) { const x = 244.6 + i * 4.1, z = 242.1 - i * .12; schirm(x, z, .03, NATUR); for (const p of [-1, 1]) tischgruppe(x + p, z + p * .35, p + i, 4); } FREI.push([250, 238, 11]);
// Carree: Schirme nach dem Luftbild, Tische dazu geschätzt (Paket carree)
for (const [x, z, r, t, s] of SCHIRME_C) { put('schirm', x, z, r, t, s); FEST.push([x, z, .5]); } for (const [x, z, n] of TISCHE_C) tischgruppe(x, z, zz(x + z) * 1.5, n); FREI.push([120, 70, 26]);
// Fahnen auf der Haltestelleninsel im Westen des Luisenplatzes (Standort aus zwei Fotos geschätzt)
for (let i = 0; i < 5; i++) { const x = -41.2 + i * 2.6, z = 4.2 - i * 1.05; put('fmast', x, z); put('fahne', x, z, 0, [i / 5, 0, 0, 0]); FEST.push([x, z, .2]); }

/* ---------- Anzeige ---------- */
export class Moebel {
  constructor(ctx, boden) {
    this.ctx = ctx; this.g = new THREE.Group(); this.g.name = 'moebel'; ctx.scene.add(this.g); this.x = 1e9; this.z = 1e9; this.M = {}; this.glasdach(); const mat = vmat(ctx, { inst: true, key: 'ausl' }), Q = this.q = ctx.quality ?? 1;
    for (const f in VOR) O[f] = O[VOR[f]]; const m4 = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    for (const k in O) {
      const L = O[k], geo = k == 'fahne' ? tuch() : (() => { const g = new GB(); BAU[k](g); return g.build(); })(), m = new THREE.InstancedMesh(geo, k == 'fahne' ? fahnenstoff(ctx) : mat, L.length), t = new THREE.InstancedBufferAttribute(new Float32Array(L.length * 4), 4); geo.setAttribute('iTint', t); m.name = k; m.frustumCulled = false; m.castShadow = Q ? !(k in VOR) || k == 'schirmF' : k == 'schirm' || k == 'schirmF'; m.receiveShadow = true; m.count = 0; m.visible = false; this.g.add(m);
      this.M[k] = { m, t, r: SICHT[k][Q], nah: VOR[k] ? SICHT[VOR[k]][Q] : 0, L: L.map(([x, z, r, c, s]) => ({ x, z, c, M: m4.compose(p.set(x, boden(x, z), z), q.setFromEuler(e.set(0, r, 0)), one.setScalar(s)).clone() })) };
    }
  }
  glasdach() { // Glas über den Stahlrippen im Carree: ein Netz, durchsichtig, ohne Schatten
    for (const [F, farbe, opacity] of [[glasflaechen(), 0xc4d6d6, .26], [glasLichtwiese(), 0x4fa8a2, .4]]) { const P = [], I = []; for (const q of F) { const k = P.length / 3; for (const p of q) P.push(...p); I.push(k, k + 1, k + 2, k, k + 2, k + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: farbe, roughness: .12, metalness: .1, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false })); m.name = 'glasdach'; m.matrixAutoUpdate = false; this.g.add(m); }
  }
  hoehen(boden) { for (const k in this.M) for (const o of this.M[k].L) o.M.elements[13] = boden(o.x, o.z); this.x = 1e9; }
  update(x, z) {
    this.seit ??= this.ctx.los ? performance.now() : -1e4; const auf = Math.min(1, (performance.now() - this.seit) / 1200), ks = auf * (2 - auf); if (this.auf === 1 && (x - this.x) ** 2 + (z - this.z) ** 2 < 6) return; this.auf = auf; this.x = x; this.z = z; // am Handy kommen die Möbel erst nach dem Losfahren: aus dem Boden wachsen
    for (const k in this.M) { const o = this.M[k]; let n = 0; for (const i of o.L) { const u = i.x - x, w = i.z - z, d = u * u + w * w; if (d > o.r * o.r || o.nah && d <= o.nah * o.nah) continue; o.m.setMatrixAt(n, i.M); if (ks < 1) for (let e = n * 16, j = 0; j < 11; j++) o.m.instanceMatrix.array[e + j] *= ks; o.t.array.set(i.c, n * 4); n++; } o.m.count = n; o.m.visible = n > 0; o.m.instanceMatrix.needsUpdate = o.t.needsUpdate = true; }
  }
}
function tuch() { const g = new THREE.PlaneGeometry(1.5, 3.8, 10, 14).translate(.79, 9.55, 0); return g; }
function fahnenstoff(ctx) { // rotes Tuch am senkrechten Mast, weht mit Zeit und Wind
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85, side: THREE.DoubleSide }); m.onBeforeCompile = s => {
    s.uniforms.uT = ctx.uniforms.time; s.uniforms.uW = ctx.uniforms.wind; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 iTint; varying float vWs; uniform float uT,uW; vec3 weh(vec3 p){ float u=(p.x-.04)/1.5,v=(p.y-7.65)/3.8,t=uT*(1.6+uW*2.4)+iTint.x*17.; float a=(.1+.26*uW)*u; float w=sin(u*5.2-t*1.9+v*2.1)*a+sin(u*9.-t*2.7-v*3.4)*a*.35; float h=1.-(1.-uW)*.55*u; float d=.35+.12*sin(t*.31+iTint.x*9.); float x=.04+u*1.5*h; return vec3(x*cos(d)-w*sin(d),p.y-u*u*(.9-.55*uW)-.08*sin(t+u*3.)*u,x*sin(d)+w*cos(d)); }`)
      .replace('#include <beginnormal_vertex>', 'vec3 fA=weh(position),fB=weh(position+vec3(.05,0.,0.)),fC=weh(position+vec3(0.,.05,0.)); vec3 objectNormal=normalize(cross(fB-fA,fC-fA));').replace('#include <begin_vertex>', 'vec3 transformed=fA; vWs=iTint.w;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWs;').replace('#include <color_fragment>', 'diffuseColor.rgb=mix(vec3(.45,.016,.03),vec3(.8),vWs);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*.06;');
  }; return m;
}
