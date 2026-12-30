// Radfahrende: fahren die Radrunden aus leben_wege.js hin und her, bremsen für Menschen, Bahn und Spieler
import * as THREE from 'three';
import { GB, vmat } from './bike.js';
const { sin, cos, max, min, hypot, atan2 } = Math, PI = Math.PI, CAP = 16, ZAHL = [4, 8, 12], rnd = Math.random;
const FARBE = [[.05, .06, .07, 1], [.35, .04, .05, 1], [.05, .14, .32, 1], [.45, .47, .48, 1], [.04, .2, .13, 1], [.55, .5, .4, 1]];
export const RAD = { sattel: .94, sz: -.2, tret: [.29, .02], kurbel: .165, griff: [.99, .4] }; // Maße für leben_pose.js, vorn +z
function fahrrad(g, fern) {
  const n = fern ? 10 : 26, R = .335, A = [0, .29, .02], H = [0, .34, -.5], V = [0, .34, .56], O = [0, .8, .3], U = [0, .66, .36], Sa = [0, .72, -.13], r = (a, b, w, q = 7) => g.tube(a, b, w, undefined, fern ? 4 : q);
  for (const [, y, z] of [H, V]) { g.set('#17191a', .85); g.geo(new THREE.TorusGeometry(R, .02, fern ? 3 : 6, n).rotateY(PI / 2).translate(0, y, z)); if (!fern) { g.set('#a9adae', .3, .8); g.geo(new THREE.TorusGeometry(R - .025, .01, 4, n).rotateY(PI / 2).translate(0, y, z)); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; g.tube([0, y, z], [0, y + sin(a) * (R - .03), z + cos(a) * (R - .03)], .0022, undefined, 3); } } }
  g.set('#ffffff', .4, .2, 0, 1); r(A, U, .02); r(A, Sa, .017); r(Sa, O, .017); r(A, [.05, H[1], H[2]], .011); r([0, .68, -.14], [.05, H[1], H[2]], .009); r(O, [.05, V[1], V[2]], .014); if (!fern) { r(A, [-.05, H[1], H[2]], .011); r([0, .68, -.14], [-.05, H[1], H[2]], .009); r(O, [-.05, V[1], V[2]], .014); }
  g.set('#8b8f90', .35, .7); r(Sa, [0, RAD.sattel - .05, RAD.sz + .02], .013); r(O, [0, .97, .27], .014); g.set('#1b1c1d', .7); g.ball(0, RAD.sattel - .02, RAD.sz - .03, .1, .85, .4, 1.25, fern ? 5 : 9);
  g.curve([[-.28, RAD.griff[0], .2], [-.24, RAD.griff[0] + .01, .3], [0, .98, .3], [.24, RAD.griff[0] + .01, .3], [.28, RAD.griff[0], .2]], .013, fern ? 3 : 6, fern ? 4 : 14);
  if (!fern) { g.set('#2a2c2d', .5, .5); g.geo(new THREE.CylinderGeometry(.09, .09, .012, 18).rotateZ(PI / 2).translate(.06, A[1], A[2])); g.set('#1f2122', .6); for (const z of [H[2], V[2]]) g.geo(new THREE.TorusGeometry(R + .035, .018, 4, 16, PI * .8).rotateY(PI / 2).rotateX(z < 0 ? -.45 : .1).scale(1.6, 1, 1).translate(0, .34, z)); g.box(0, .74, -.55, .13, .02, .34); g.set('#f4f1e2', .2, 0, 1.5); g.ball(0, .86, .42, .035, 1, 1, 1, 7); g.set('#b01c1c', .3, 0, 1.2); g.box(0, .7, -.73, .05, .04, .02); g.set('#2f3335', .8); g.box(.14, .6, -.56, .1, .28, .3, .03); g.box(-.14, .6, -.56, .1, .28, .3, .03); }
}
export class Radler {
  constructor(ctx, gruppe) {
    this.Q = ctx.quality ?? 1; this.L = []; this.wege = []; const mat = vmat(ctx, { inst: true, key: 'radl', vertex: { // iTint.w: Lenkeinschlag nach rechts. Gabel und Vorderrad drehen ganz, der Lenker halb, damit die Hände am Griff bleiben
      pars: 'vec3 lenk(vec3 v,float a){ vec3 u=vec3(0.,.9604,-.2788); return v*cos(a)+cross(u,v)*sin(a)+u*dot(u,v)*(1.-cos(a)); } float einschlag(vec3 p){ return length(p.yz-vec2(.34,.56))<.42||p.y>.6&&p.z>.24||p.y>.93&&p.z>.1?-iTint.w*(p.y>.93?.5:1.):0.; }',
      normal: 'objectNormal=lenk(objectNormal,einschlag(position));', begin: 'transformed=lenk(position-vec3(0.,.66,.36),einschlag(position))+vec3(0.,.66,.36);' } }); this.m = [0, 1].map(f => { const g = new GB(); fahrrad(g, f); const geo = g.build(), t = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4); t.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('iTint', t); const m = new THREE.InstancedMesh(geo, mat, CAP); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.count = 0; m.visible = false; m.userData.t = t; m.name = 'radler' + f; gruppe.add(m); return m; });
  }
  setze(wege, gross) { // Wege als [x, z, x, z, ...]
    this.wege = wege.map(p => { const s = [0]; for (let i = 2; i < p.length; i += 2) s.push(s[s.length - 1] + hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1])); return { p, s, L: s[s.length - 1] }; }); this.L = []; const ges = this.wege.reduce((a, w) => a + w.L, 0); if (!ges) return;
    const n = min(ZAHL[this.Q], Math.ceil(ges / 45)); for (let i = 0; i < n; i++) { let u = (i + .3 + rnd() * .4) / n * ges, w = this.wege[0]; for (w of this.wege) { if (u < w.L) break; u -= w.L; } this.L.push({ w, s: min(u, w.L), d: i % 2 ? 1 : -1, v: 0, vm: 3.3 + rnd() * 1.5, ph: rnd(), p: gross[rnd() * gross.length | 0], c: FARBE[rnd() * 6 | 0], l: .86 + rnd() * .22, i: 0, r: null }); }
  }
  ort(w, s) { const S = w.s; let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; S[m] > s ? b = m : a = m; } const f = min(1, max(0, (s - S[a]) / (S[b] - S[a] || 1))), p = w.p; return [p[a * 2] + (p[b * 2] - p[a * 2]) * f, p[a * 2 + 1] + (p[b * 2 + 1] - p[a * 2 + 1]) * f]; }
  // im Weg: [x, z, Radius] der Menschen und des Spielers. bahn: Fahrzeuge
  update(dt, menschen, bahn, P, frei = () => true) {
    for (const a of this.L) {
      const w = a.w; let q = this.ort(w, a.s), t = this.ort(w, min(w.L, max(0, a.s + a.d * 2.2))), dx = t[0] - q[0], dz = t[1] - q[1], l = hypot(dx, dz); if (l < .3) { a.d = -a.d; a.v = min(a.v, .8); continue; } dx /= l; dz /= l; let want = a.vm, aus = 0;
      const X = a.x ?? q[0], Z = a.z ?? q[1], pr = (x, z, br, weit) => { const u = x - X, v = z - Z, vor = u * dx + v * dz, quer = -u * dz + v * dx; if (vor < .2 || vor > weit || Math.abs(quer) > br) return; want = min(want, max(0, (vor - 1.2) * .55)); aus -= (quer >= 0 ? 1 : -1) * .8 * (1 - vor / weit); };
      for (const m of menschen) pr(m.x, m.z, .85, 5); if (!(P.luft > 3)) pr(P.x, P.z, 1.1, 7); for (const m of bahn) { const u = m.x - X, v = m.z - Z; if (u * u + v * v < 100 && u * dx + v * dz > 0 && Math.abs(-u * dz + v * dx) < 3) want = 0; } for (const b of this.L) if (b !== a && b.x != null && b.d == a.d) pr(b.x, b.z, .7, 5);
      if (want < .4) { a.wart = (a.wart || 0) + dt; if (a.wart > 5) want = .9; } else a.wart = max(0, (a.wart || 0) - dt * .5);
      a.v += (want - a.v) * (1 - Math.exp(-dt * (want < a.v ? 4 : 1.2))); a.s += a.d * a.v * dt * (a.r == null ? 1 : max(0, cos(atan2(dx, dz) - a.r))); /* am Ende erst wenden, nicht rückwärts rollen */ if (a.s <= 0 || a.s >= w.L) { a.s = min(w.L, max(0, a.s)); a.d = -a.d; } a.i += (max(-.9, min(.9, aus)) - a.i) * (1 - Math.exp(-dt * 2.5));
      q = this.ort(w, a.s); let o = .75 + a.i; const ok = o => frei(q[0] - dz * o, q[1] + dx * o); if (!ok(o + .35 * (o < 0 ? -1 : 1))) { for (const n of [.4, 1.2, 0, -.4, 1.7, -.9, 2.2, -1.5]) if (ok(n)) { o = n; break; } a.i = o - .75; } const nx = q[0] - dz * o, nz = q[1] + dx * o, k = 1 - Math.exp(-dt * 5); if (a.x == null) { a.x = nx; a.z = nz; } a.x += (nx - a.x) * k; a.z += (nz - a.z) * k; if (!frei(a.x, a.z)) { a.x += (nx - a.x) * .15; a.z += (nz - a.z) * .15; } const r = atan2(dx, dz); if (a.r == null) a.r = r; const dr = atan2(sin(r - a.r), cos(r - a.r)), g = max(-2.2 * dt, min(2.2 * dt, dr)); a.r += g; a.str = (a.str || 0) + (max(-.35, min(.35, -g / max(dt, .001) * 1.6 / max(a.v, 1.2))) - (a.str || 0)) * (1 - Math.exp(-dt * 6)); a.n = (a.n || 0) + (-g / max(dt, .001) * a.v * .05 - (a.n || 0)) * (1 - Math.exp(-dt * 4)); a.ph = (a.ph + a.v * dt / 5.2) % 1;
    }
  }
  zeig(boden, c, setz, nah, weit, dazu = []) {
    for (const m of this.m) m.count = 0; for (const a of dazu.length ? this.L.concat(dazu) : this.L) { if (a.x == null) continue; const y = boden(a.x, a.z), d = hypot(a.x - c.x, a.z - c.z); if (d > weit) continue; const vx = sin(a.r), vz = cos(a.r), hn = boden(a.x + vx * .55, a.z + vz * .55) - boden(a.x - vx * .55, a.z - vz * .55), m = this.m[d < nah ? 0 : 1], n = m.count; if (n >= CAP) continue; m.count++; const o = m.instanceMatrix.array, k = n * 16;
      const st = hn / 1.1; o[k] = vz; o[k + 1] = 0; o[k + 2] = -vx; o[k + 3] = 0; o[k + 4] = 0; o[k + 5] = 1; o[k + 6] = 0; o[k + 7] = 0; o[k + 8] = vx; o[k + 9] = st; o[k + 10] = vz; o[k + 11] = 0; o[k + 12] = a.x; o[k + 13] = y; o[k + 14] = a.z; o[k + 15] = 1; m.userData.t.array.set(a.c, n * 4); m.userData.t.array[n * 4 + 3] = max(-.35, min(.35, a.str || 0)); setz(a.p, a.x, y, a.z, a.r, 'radeln', a.ph, 1, a.l); }
    for (const m of this.m) { m.visible = m.count > 0; if (m.count) { m.instanceMatrix.needsUpdate = true; m.userData.t.needsUpdate = true; } }
  }
}
