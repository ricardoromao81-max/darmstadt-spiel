// Modelle der wählbaren Fahrzeuge. Wird erst bei der Auswahl geladen. Alles gebaut, ohne eigene Bilder, ohne Marken. Vorne ist -z
import * as THREE from 'three';
import { GB, Blob, clamp, lerp, sstep, Bn, ik, boneM, ANK, WRIST, HIP, SHO, L1, L2, U1, U2 } from './bike.js';
import { streetKit, CARS, carGB, carWheelGB, tint } from './street.js';
const V3 = THREE.Vector3, M4 = THREE.Matrix4, PI = Math.PI, RX = new M4().makeRotationZ(PI / 2), v = (x, y, z) => new V3(x, y, z);
const _a = v(0, 0, 0), _b = v(0, 0, 0), _c = v(0, 0, 0), _m = new M4(), _n = new M4(), _e = new THREE.Euler();

/* ---------- Fahrer in neuer Haltung: Becken [x, y, z], Neigung rx (0 = wie auf dem Rad, größer = aufrechter), Füße als Ballen, Hände als Matrix ---------- */
function haltung(bones, o) {
  const pel = bones[Bn.pelvis].matrix, che = bones[Bn.chest].matrix, hea = bones[Bn.head].matrix;
  pel.makeRotationFromEuler(_e.set(o.rx, 0, o.roll || 0)).setPosition(o.p[0], o.p[1], o.p[2]);
  che.multiplyMatrices(pel, _n.makeRotationFromEuler(_e.set(o.brust || 0, o.dreh || 0, 0)).setPosition(0, 1.2 - HIP[1], 0.22 - HIP[2]));
  hea.multiplyMatrices(che, _n.makeRotationFromEuler(_e.set(-o.rx - (o.brust || 0) + 0.02, (o.blick || 0), -(o.roll || 0) + (o.kopf || 0), 'YXZ')).setPosition(0, 1.565 - 1.2, 0.03 - 0.22));
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1, T = i ? Bn.thL : Bn.thR, H = i ? Bn.haL : Bn.haR, f = o.f[i];
    _m.makeRotationFromEuler(_e.set(f[3] || 0, f[4] || 0, 0)); _a.set(...ANK).applyMatrix4(_m); _a.x += f[0]; _a.y += f[1]; _a.z += f[2]; bones[T + 2].matrix.copy(_m).setPosition(_a);
    _b.set(s * HIP[0], 0, 0).applyMatrix4(pel); const pl = o.knie[i]; ik(_b, _a, L1, L2, pl, _c); boneM(_b, _c, pl, bones[T].matrix); boneM(_c, _a, pl, bones[T + 1].matrix);
    bones[H].matrix.copy(o.h[i]); _a.set(...WRIST).applyMatrix4(o.h[i]); if (o.sch) _b.set(s * o.sch[0], o.sch[1], o.sch[2]); else _b.set(s * SHO[0], SHO[1] - 1.2, SHO[2] - 0.22).applyMatrix4(che);
    const pa = o.arm[i]; ik(_b, _a, U1, U2, pa, _c); boneM(_b, _c, pa, bones[H - 2].matrix); boneM(_c, _a, pa, bones[H - 1].matrix);
  }
  for (const q of bones) q.matrixWorldNeedsUpdate = true;
}
const beide = (x, y, z) => [v(x, y, z), v(-x, y, z)];
// Rad mit Luftreifen und Gussspeichen, Achse x
function rad(r, w, n, speichen, felge) {
  const g = new GB(), T = [], k = w * 0.42; for (let i = 0; i <= 10; i++) { const a = -0.62 * PI + i / 10 * 1.24 * PI; T.push([r - k + Math.cos(a) * k, -Math.sin(a) * w / 2]); }
  g.set('#1b1c1d', 0.92); g.lathe(T, n, RX); const f = r - k * 1.25; g.set(felge, 0.32, 0.7); g.lathe([[f + 0.006, w * 0.4], [f - 0.012, w * 0.36], [f - 0.02, 0], [f - 0.012, -w * 0.36], [f + 0.006, -w * 0.4]], n, RX);
  for (let i = 0; i < speichen; i++) { const a = i / speichen * PI * 2; g.tube([w * 0.14, Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16], [w * 0.2, Math.cos(a + 0.12) * f, Math.sin(a + 0.12) * f], r * 0.07, r * 0.05, 7); g.tube([-w * 0.14, Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16], [-w * 0.2, Math.cos(a + 0.12) * f, Math.sin(a + 0.12) * f], r * 0.07, r * 0.05, 7); }
  g.set('#3a3d40', 0.35, 0.8); g.lathe([[0, w * 0.52], [r * 0.2, w * 0.5], [r * 0.24, w * 0.3], [r * 0.24, -w * 0.3], [r * 0.2, -w * 0.5], [0, -w * 0.52]], Math.min(n, 24), RX);
  g.set('#a9adb0', 0.28, 0.9); g.lathe([[r * 0.28, -w * 0.46], [f * 0.78, -w * 0.46], [f * 0.78, -w * 0.41], [r * 0.28, -w * 0.41]], n, RX); return g;
}
// Schutzblech: Bogen um die x Achse von Winkel a0 bis a1 (0 oben, + nach vorn)
function bogen(g, c, r, w, a0, a1, n, tief = 0.03) {
  const X = [-1, -0.82, -0.4, 0, 0.4, 0.82, 1], Y = [-tief, -tief * 0.3, 0.004, 0.008, 0.004, -tief * 0.3, -tief], k = g.p.length / 3, m = X.length;
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), e = Math.min(1, Math.min(i, n - i) / 2 + 0.72); for (let j = 0; j < m; j++) { const R = r + Y[j], nx = X[j] * 0.9, l = Math.hypot(nx, 1); g.vert(c[0] + X[j] * w * e, c[1] + Math.cos(a) * R, c[2] - Math.sin(a) * R, nx / l, Math.cos(a) / l, -Math.sin(a) / l); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const q = k + i * m + j; g.i.push(q, q + 1, q + m + 1, q, q + m + 1, q + m); }
}
// Griffe, Bremshebel, je Seite. y, z Mitte, x innen bis außen
function griffe(g, y, z, x0, x1) {
  for (const s of [1, -1]) { g.set('#191a1b', 0.85); g.tube([s * x0, y, z], [s * x1, y, z], 0.0166, undefined, 14); g.set('#3b3e40', 0.4, 0.6); g.tube([s * (x0 - 0.008), y, z], [s * x0, y, z], 0.0195, undefined, 14); g.tube([s * x1, y, z], [s * (x1 + 0.006), y, z], 0.0185, undefined, 14);
    g.set('#1d1f20', 0.4, 0.4); g.box(s * (x0 - 0.028), y, z - 0.012, 0.036, 0.03, 0.045, 0.009); g.set('#7d8285', 0.3, 0.8); g.curve([[s * (x0 - 0.02), y - 0.004, z - 0.034], [s * (x0 + 0.02), y - 0.01, z - 0.052], [s * (x0 + 0.075), y - 0.014, z - 0.046], [s * (x1 - 0.005), y - 0.016, z - 0.034]], 0.0052, 7, 16); }
}

/* ---------- E-Bike: Akku, Motor und Anzeige am vorhandenen Rad ---------- */
function ebike(bike, sped) {
  const mk = (g, p) => { const m = new THREE.Mesh(g.build(), bike.mat); m.castShadow = m.receiveShadow = true; p.add(m); return m; }, g = new GB();
  const a = [0, 0.71, -0.262], b = [0, 0.335, 0.03], mx = [0, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], w = Math.atan2(a[1] - b[1], -(a[2] - b[2])), n = [0, Math.cos(w), Math.sin(w)], q = d => [mx[0], mx[1] + n[1] * d, mx[2] + n[2] * d];
  // Der Akku sitzt über dem Unterrohr und nimmt den Platz der Trinkflasche ein
  g.set('#17191b', 0.42, 0.2); g.box(...q(0.052), 0.088, 0.108, 0.40, 0.02, [w, 0, 0]); g.set('#2b2f33', 0.35, 0.4); g.box(...q(0.1), 0.06, 0.018, 0.34, 0.007, [w, 0, 0]);
  g.set('#2fbf7a', 0.4, 0, 6); for (let i = 0; i < 4; i++) { const t = 0.1 + i * 0.016; g.box(0.0445, mx[1] + n[1] * 0.05 + Math.sin(w) * t, mx[2] + n[2] * 0.05 - Math.cos(w) * t, 0.002, 0.005, 0.01, 0, [w, 0, 0]); }
  g.set('#1c1e20', 0.45, 0.35); g.lathe([[0, 0.036], [0.05, 0.036], [0.066, 0.026], [0.07, 0], [0.066, -0.026], [0.05, -0.036], [0, -0.036]], 28, RX.clone().setPosition(0, 0.285, 0.075)); g.box(0, 0.315, 0.05, 0.066, 0.08, 0.1, 0.02, [0.5, 0, 0]);
  if (sped) { g.set('#e9ebe6', 0.5); g.box(0, 0.62, 1.0, 0.13, 0.11, 0.004, 0.002, [-0.2, 0, 0]); g.set('#16181a', 0.6); g.box(0, 0.66, 0.985, 0.03, 0.12, 0.014, 0.003, [-0.2, 0, 0]); for (let i = 0; i < 3; i++) g.box(-0.036 + i * 0.036, 0.6, 1.0045, 0.022, 0.04, 0.003, 0, [-0.2, 0, 0]); } // Versicherungskennzeichen
  const m = mk(g, bike.root), d = new GB(); d.set('#121314', 0.4); d.box(0, 1.045, -0.375, 0.072, 0.012, 0.05, 0.005, [0.55, 0, 0]); d.set('#9fd8c4', 0.2, 0, 1.2); d.box(0, 1.0515, -0.372, 0.056, 0.003, 0.034, 0, [0.55, 0, 0]); const e = mk(d, bike.steer);
  return { teile: [m, e], update() { }, weg() { for (const o of [m, e]) { o.removeFromParent(); o.geometry.dispose(); } } };
}

/* ---------- gemeinsamer Aufbau für Fahrzeuge mit eigenem Modell ---------- */
class Eigen {
  constructor(bike, ctx) {
    this.eigen = true; this.bike = bike; this.ctx = ctx; this.R = new THREE.Group(); bike.root.add(this.R); this.S = new THREE.Group(); this.S.matrixAutoUpdate = false; this.R.add(this.S);
    this.alt = bike.root.children.filter(o => !o.isBone && o !== bike.upper && o !== bike.limbs && o !== this.R); for (const o of this.alt) o.visible = false;
    this.L = bike.lamp; this.lampe = [this.L.position.clone(), this.L.target.position.clone(), this.L.distance, this.L.angle]; this.R.add(this.L, this.L.target); // bleibt immer sichtbar, sonst baut three alle Materialien neu
    this.wa = 0; this.st = 0; this.sw = 1; this.pit = 0; this.t = 0; this.view = ''; this.meshes = [];
  }
  mk(g, p = this.R) { const m = new THREE.Mesh(g.build(), this.bike.mat); m.castShadow = m.receiveShadow = true; p.add(m); this.meshes.push(m); return m; }
  achse(unten, oben) { this.A0 = v(...unten); this.AX = v(...oben).sub(this.A0).normalize(); }
  lenk(w) { this.S.matrix.makeRotationAxis(this.AX, w); _a.copy(this.A0).applyMatrix4(this.S.matrix); this.S.matrix.setPosition(_b.copy(this.A0).sub(_a)); this.S.matrixWorldNeedsUpdate = true; }
  licht(x, y, z, weit, winkel) { this.L.position.set(x, y, z); this.L.target.position.set(x, -0.4, z - (weit > 40 ? 16 : 9)); this.L.distance = weit; this.L.angle = winkel; }
  sicht(vw, ich) { if (vw === this.view) return; this.view = vw; const b = this.bike; b.upper.material = vw === 'first' ? [b.ghost, b.ghost] : [b.body, b.body]; if (ich) ich(vw === 'first'); }
  weg() { const b = this.bike; b.upper.visible = b.limbs.visible = true; b.upper.castShadow = b.limbs.castShadow = true; for (const o of this.alt) o.visible = true; b.steer.add(this.L, this.L.target); this.L.position.copy(this.lampe[0]); this.L.target.position.copy(this.lampe[1]); this.L.distance = this.lampe[2]; this.L.angle = this.lampe[3]; this.R.removeFromParent(); for (const m of this.meshes) { m.geometry.dispose(); m.dispose?.(); } b.view = ''; b.root.position.set(0, 0, 0); b.root.rotation.set(0, 0, 0); }
  basis(dt, s, r) { this.t += dt; const k = q => dt ? 1 - Math.exp(-dt * q) : 1, sp = s.speed || 0; this.wa += sp * dt / r; this.st += ((s.steer || 0) - this.st) * k(12); this.sw += ((Math.abs(sp) < 0.45 ? 1 : 0) - this.sw) * k(6); const a = (sp - (this.v0 ?? sp)) / (dt || 1); this.v0 = sp; this.pit += (clamp(a * 0.02, -0.09, 0.06) - this.pit) * k(4); return sp; }
  // Ich Sicht: Lenker etwas höher und weiter vorn, damit er ins Bild ragt, wie beim Fahrrad
  vor(s, y, z) { const C = this.ctx.camera; let f = 0; if (s.view === 'first') { f = 1; if (C) { C.getWorldDirection(_a); f = sstep(-0.5, -0.24, _a.y); } } this.bike.root.position.set(0, y * f, z * f); return f; }
}

/* ---------- E-Scooter ---------- */
class Scooter extends Eigen {
  constructor(bike, ctx) {
    super(bike, ctx); const D = '#1c1e21', O = '#e07a2f', g = new GB(); this.achse([0, 0.13, -0.50], [0, 1.08, -0.345]); const ax = y => [0, y, lerp(-0.50, -0.345, (y - 0.13) / 0.95)];
    // Trittbrett mit Gummimatte
    const bt = new Blob().cap([-0.045, 0.135, -0.27], [-0.045, 0.135, 0.34], 0.045, 0.045, { s: [1, 0.72, 1], k: 0.03 }).cap([0.045, 0.135, -0.27], [0.045, 0.135, 0.34], 0.045, 0.045, { s: [1, 0.72, 1], k: 0.03 }).cap([0, 0.135, -0.27], [0, 0.17, -0.40], 0.044, 0.034, { k: 0.05 }).cap([0, 0.14, 0.34], [0, 0.135, 0.44], 0.045, 0.03, { k: 0.05 });
    g.set(D, 0.45, 0.45); bt.mesh(g, 0.011); g.set('#2a2c2e', 0.95); g.box(0, 0.169, 0.03, 0.145, 0.008, 0.58, 0.003); g.set('#34373a', 0.95); for (let i = 0; i < 9; i++) g.box((i - 4) * 0.016, 0.1735, 0.03, 0.006, 0.003, 0.54, 0); g.set(O, 0.4, 0.1); for (const s of [1, -1]) g.box(s * 0.0905, 0.137, 0.03, 0.003, 0.012, 0.5, 0.001);
    g.set(D, 0.4, 0.5); for (const s of [1, -1]) g.tube([s * 0.05, 0.13, 0.38], [s * 0.05, 0.118, 0.52], 0.013, 0.011, 8); g.tube([0, 0.16, -0.38], ax(0.24), 0.03, 0.03, 16);
    g.set(D, 0.42, 0.2); bogen(g, [0, 0.118, 0.52], 0.138, 0.036, -1.5, 0.75, 20, 0.02); g.set('#8a1210', 0.3, 0, 5); g.box(0, 0.232, 0.612, 0.05, 0.018, 0.02, 0.005, [-0.7, 0, 0]); g.set('#e8e8e2', 0.5); g.box(0, 0.155, 0.668, 0.055, 0.065, 0.003, 0.001, [-0.25, 0, 0]);
    g.set('#6f7477', 0.4, 0.8); g.curve([[-0.06, 0.1, 0.12], [-0.1, 0.095, 0.2], [-0.105, 0.09, 0.3]], 0.007, 6); this.mk(g);
    // Lenkstange, Gabel, Lenker, Licht
    const l = new GB(); l.set(D, 0.35, 0.55); l.tube(ax(0.2), ax(0.62), 0.024, 0.024, 18); l.tube(ax(0.62), ax(1.085), 0.0195, 0.0195, 18); l.set(O, 0.4, 0.2); l.tube(ax(0.605), ax(0.635), 0.0275, undefined, 18); l.set('#3c4043', 0.35, 0.7); l.tube(ax(0.19), ax(0.235), 0.034, undefined, 18); l.box(0.032, ax(0.27)[1], ax(0.27)[2], 0.018, 0.075, 0.03, 0.006);
    l.set(D, 0.4, 0.5); for (const s of [1, -1]) l.curve([[s * 0.012, 0.23, -0.485], [s * 0.044, 0.215, -0.5], [s * 0.047, 0.118, -0.523]], 0.0125, 8, 14); bogen(l, [0, 0.118, -0.523], 0.137, 0.036, -0.75, 1.0, 16, 0.018);
    l.set('#232527', 0.35, 0.6); l.curve([[-0.13, 1.105, -0.33], [0, 1.1, -0.343], [0.13, 1.105, -0.33]], 0.0145, 10, 20); l.tube([-0.25, 1.105, -0.33], [-0.12, 1.105, -0.33], 0.0135, undefined, 10); l.tube([0.12, 1.105, -0.33], [0.25, 1.105, -0.33], 0.0135, undefined, 10); griffe(l, 1.105, -0.33, 0.165, 0.285);
    l.set('#141516', 0.35); l.box(0, 1.122, -0.34, 0.056, 0.014, 0.085, 0.006, [0.3, 0, 0]); l.set('#bfe8da', 0.2, 0, 1.4); l.box(0, 1.1302, -0.337, 0.038, 0.002, 0.05, 0, [0.3, 0, 0]);
    l.set(D, 0.4, 0.3); l.tube([0, 0.985, -0.362], [0, 0.985, -0.41], 0.024, 0.027, 18); l.set('#f4f2e6', 0.12, 0, 5); l.ball(0, 0.985, -0.411, 0.0245, 1, 1, 0.35, 16); l.set('#101010', 0.55); l.curve([[-0.14, 1.09, -0.36], [-0.07, 1.03, -0.42], [-0.01, 0.9, -0.41], [-0.02, 0.6, -0.445], [-0.025, 0.25, -0.5]], 0.0028, 5, 30); this.mk(l, this.S);
    const wg = rad(0.118, 0.06, 40, 5, '#c9cccd').build(); this.fw = new THREE.Mesh(wg, bike.mat); this.rw = new THREE.Mesh(wg, bike.mat); for (const m of [this.fw, this.rw]) { m.castShadow = m.receiveShadow = true; this.meshes.push(m); } this.fw.position.set(0, 0.118, -0.523); this.rw.position.set(0, 0.118, 0.52); this.S.add(this.fw); this.R.add(this.rw); this.licht(0, 0.985, -0.43, 30, 0.42);
    this.gr = [new M4().makeRotationX(0.12).setPosition(0.232, 1.105, -0.33), new M4().makeRotationX(0.12).setPosition(-0.232, 1.105, -0.33)]; this.h = [new M4(), new M4()]; this.knie = beide(0.12, 0.2, -1); this.arm = beide(0.75, -0.8, 0.35);
  }
  update(dt, s) {
    const sp = this.basis(dt, s, 0.118), sw = this.sw * this.sw * (3 - 2 * this.sw), lean = (s.lean || 0) * (1 - sw), f = this.vor(s, 0.2, -0.36); this.bike.root.rotation.z = -lean + 0.03 * sw; this.fw.rotation.x = this.rw.rotation.x = -this.wa % (PI * 2); this.lenk(-this.st * lerp(0.55, 0.12, sstep(0.5, 6, Math.abs(sp))) - 0.05 * sw);
    for (let i = 0; i < 2; i++) this.h[i].multiplyMatrices(this.S.matrix, this.gr[i]); const br = Math.sin(this.t * 2.1) * 0.004, ich = s.view === 'first';
    // Stand: linker Fuß am Boden, Becken etwas tiefer
    haltung(this.bike.bones, { p: [-0.05 * sw, 1.035 - 0.125 * sw - Math.abs(this.pit) * 0.25, 0.115 + this.pit * 0.7], rx: 0.40 + br, roll: 0.03 * sw, brust: -this.pit * 1.5, dreh: -this.st * 0.08, blick: -this.st * 0.4, kopf: lean * 0.6, f: [[0.036, 0.174, 0.045, 0, -0.18], [lerp(-0.036, -0.185, sw), lerp(0.174, 0.002, sw) + Math.sin(sw * PI) * 0.05, lerp(-0.215, -0.1, sw), 0, 0.12]], h: this.h, knie: this.knie, arm: this.arm, sch: ich ? [0.22, 1.42 - 0.16 * f, 0.1 + 0.2 * f] : null });
    this.sicht(s.view); this.L.intensity = (this.ctx.uniforms?.night?.value || 0) * 60;
  }
}

/* ---------- Motorroller ---------- */
class Roller extends Eigen {
  constructor(bike, ctx) {
    super(bike, ctx); const C = ['#e3dcc8', 0.28, 0.05], D = ['#1d1f21', 0.55, 0.2], q = ctx.quality ? 1 : 1.35, g = new GB(), F = [0, 0.225, -0.665]; this.achse([0, 0.225, -0.64], [0, 1.0, -0.37]);
    // Heck mit bauchigen Seiten
    const h = new Blob().cap([0, 0.60, 0.22], [0, 0.60, 0.74], 0.13, 0.10, { s: [1.15, 1.1, 1], k: 0.05 }).cap([0.105, 0.47, 0.42], [0.09, 0.50, 0.70], 0.125, 0.09, { s: [0.85, 1.1, 1], k: 0.07 }).cap([-0.105, 0.47, 0.42], [-0.09, 0.50, 0.70], 0.125, 0.09, { s: [0.85, 1.1, 1], k: 0.07 }).cap([0, 0.33, 0.17], [0, 0.55, 0.20], 0.12, 0.13, { s: [1.25, 1, 0.75], k: 0.06 }); h.cut = (x, y, z) => 0.335 + 0.05 * sstep(0.35, 0.75, z) - y; h.ck = 0.01; // Radausschnitt
    { const alt = h.cut; h.cut = (x, y, z) => Math.max(alt(x, y, z), Math.abs(x) < 0.085 ? 0.262 - Math.hypot(y - 0.225, z - 0.62) : -1); } g.set(...C); h.mesh(g, 0.0155 * q);
    // Sitzbank
    const b = new Blob().cap([0, 0.755, 0.10], [0, 0.765, 0.36], 0.105, 0.135, { s: [1, 0.45, 1], k: 0.05 }).cap([0, 0.785, 0.44], [0, 0.795, 0.72], 0.13, 0.095, { s: [1, 0.45, 1], k: 0.06 }); g.set('#5b3423', 0.62); b.mesh(g, 0.0135 * q); g.set('#c8b48f', 0.6); for (const s of [1, -1]) g.curve([[s * 0.09, 0.755, 0.05], [s * 0.137, 0.762, 0.33], [s * 0.134, 0.785, 0.48], [s * 0.092, 0.795, 0.77]], 0.004, 5, 24);
    // Trittbrett, Beinschild
    g.set(...C); g.box(0, 0.262, -0.085, 0.35, 0.05, 0.56, 0.022); g.set('#2a2c2e', 0.92); for (const x of [-0.125, -0.085, -0.045, 0.045, 0.085, 0.125]) g.box(x, 0.291, -0.08, 0.018, 0.008, 0.46, 0.003);
    const bs = new Blob().cap([-0.12, 0.33, -0.372], [-0.13, 0.80, -0.452], 0.085, 0.075, { s: [1, 1, 0.30], k: 0.08 }).cap([0.12, 0.33, -0.372], [0.13, 0.80, -0.452], 0.085, 0.075, { s: [1, 1, 0.30], k: 0.08 }).cap([0, 0.34, -0.40], [0, 0.86, -0.468], 0.12, 0.10, { s: [1.1, 1, 0.42], k: 0.08 }).cap([0, 0.42, -0.42], [0, 0.88, -0.455], 0.045, 0.05, { k: 0.05 }); g.set(...C); bs.mesh(g, 0.0125 * q);
    g.set('#c9cccd', 0.22, 0.9); g.curve([[-0.2, 0.31, -0.37], [-0.212, 0.55, -0.412], [-0.207, 0.80, -0.455], [-0.13, 0.885, -0.47], [0, 0.965, -0.482], [0.13, 0.885, -0.47], [0.207, 0.80, -0.455], [0.212, 0.55, -0.412], [0.2, 0.31, -0.37]], 0.0065, 7, 60);
    g.set('#dd8420', 0.25, 0, 5); for (const s of [1, -1]) { g.ball(s * 0.15, 0.735, -0.478, 0.03, 1.1, 0.75, 0.55, 14); g.ball(s * 0.12, 0.585, 0.835, 0.026, 1, 0.75, 0.6, 12); }
    // Antrieb, Auspuff, Ständer, Federbein
    g.set(...D); g.box(-0.1, 0.27, 0.48, 0.1, 0.13, 0.42, 0.04, [0.08, 0, 0]); g.box(0.03, 0.29, 0.36, 0.17, 0.14, 0.2, 0.03); g.set('#8f9498', 0.3, 0.85); g.curve([[0.05, 0.24, 0.32], [0.12, 0.19, 0.38], [0.155, 0.2, 0.46], [0.16, 0.235, 0.54]], 0.016, 9, 20); g.tube([0.16, 0.225, 0.5], [0.172, 0.29, 0.86], 0.045, 0.05, 20); g.set('#3b3e41', 0.4, 0.8); g.tube([0.172, 0.29, 0.86], [0.1725, 0.293, 0.875], 0.05, 0.036, 20); g.set('#121313', 0.8); g.tube([0.1725, 0.293, 0.873], [0.173, 0.295, 0.879], 0.022, undefined, 12); g.set('#b7bbbe', 0.25, 0.9); g.box(0.215, 0.262, 0.68, 0.006, 0.05, 0.2, 0.002, [-0.18, 0, 0]);
    g.set('#c3c7c9', 0.3, 0.8); g.tube([-0.125, 0.27, 0.7], [-0.11, 0.5, 0.66], 0.022, undefined, 10); g.set('#55595c', 0.4, 0.8); g.curve([[-0.1, 0.24, 0.08], [-0.17, 0.12, 0.14], [-0.2, 0.05, 0.2]], 0.009, 7, 10);
    // Rücklicht, Kennzeichen, Haltebügel
    g.set('#c9cccd', 0.22, 0.9); g.lathe([[0.056, 0], [0.056, 0.012], [0.047, 0.016]], 24, new M4().makeRotationX(PI / 2).setPosition(0, 0.63, 0.832)); g.curve([[-0.115, 0.775, 0.62], [-0.125, 0.79, 0.78], [-0.06, 0.80, 0.86], [0.06, 0.80, 0.86], [0.125, 0.79, 0.78], [0.115, 0.775, 0.62]], 0.0095, 8, 40); g.set('#8d1210', 0.25, 0, 5); g.ball(0, 0.63, 0.838, 0.05, 1, 1, 0.42, 20);
    g.set('#1d1f21', 0.6); g.box(0, 0.45, 0.862, 0.2, 0.17, 0.01, 0.004, [-0.28, 0, 0]); g.set('#ecece6', 0.45); g.box(0, 0.452, 0.869, 0.18, 0.15, 0.006, 0.002, [-0.28, 0, 0]); this.mk(g);
    const br = new GB(); br.set('#ff2a18', 0.3, 0, 6); br.ball(0, 0.63, 0.841, 0.05, 1, 1, 0.42, 16); this.brems = this.mk(br); this.brems.castShadow = false;
    // Lenkung: Vorderkotflügel, Gabel, Lenkerkopf, Scheinwerfer, Spiegel
    const l = new GB(); l.set(...C); bogen(l, F, 0.262, 0.075, -0.95, 1.05, 26, 0.05); const kf = new Blob().cap([0, 0.47, -0.62], [0, 0.40, -0.80], 0.075, 0.06, { s: [1, 0.7, 1], k: 0.04 }); kf.cut = (x, y, z) => 0.25 - Math.hypot(y - F[1], z - F[2]); kf.mesh(l, 0.0125 * q); l.set('#b7bbbe', 0.28, 0.85); for (const s of [1, -1]) l.curve([[s * 0.03, 0.52, -0.535], [s * 0.088, 0.47, -0.56], [s * 0.09, 0.225, -0.665]], 0.0155, 9, 16); l.set('#3b3e41', 0.4, 0.7); l.tube([0, 0.45, -0.56], [0, 0.95, -0.388], 0.028, undefined, 14);
    const lk = new Blob().cap([-0.1, 1.0, -0.345], [0.1, 1.0, -0.345], 0.048, 0.048, { k: 0.05 }).cap([0, 1.005, -0.36], [0, 1.0, -0.43], 0.075, 0.074, { k: 0.05 }).cap([-0.2, 1.015, -0.31], [0.2, 1.015, -0.31], 0.027, 0.027, { k: 0.05 }).cap([0, 0.95, -0.40], [0, 0.90, -0.40], 0.05, 0.05, { k: 0.05 }); l.set(...C); lk.mesh(l, 0.0115 * q);
    l.set('#c9cccd', 0.2, 0.95); l.lathe([[0.071, 0], [0.074, 0.012], [0.066, 0.02]], 32, new M4().makeRotationX(-PI / 2).setPosition(0, 1.0, -0.492)); l.set('#f4f2e6', 0.1, 0, 5); l.ball(0, 1.0, -0.497, 0.066, 1, 1, 0.28, 24); l.set('#232527', 0.4, 0.5); l.tube([-0.33, 1.02, -0.3], [-0.19, 1.02, -0.3], 0.013, undefined, 10); l.tube([0.19, 1.02, -0.3], [0.33, 1.02, -0.3], 0.013, undefined, 10); griffe(l, 1.02, -0.3, 0.245, 0.365);
    l.set('#15171a', 0.3); l.lathe([[0, 0.012], [0.052, 0.01], [0.056, 0]], 28, new M4().makeRotationX(0.55).setPosition(0, 1.052, -0.345)); l.set('#e9e6da', 0.4, 0, 0.8); l.lathe([[0, 0.0135], [0.044, 0.0125]], 28, new M4().makeRotationX(0.55).setPosition(0, 1.052, -0.345)); l.set('#c22318', 0.4); l.box(0.012, 1.067, -0.338, 0.036, 0.002, 0.004, 0, [0.55, 0.5, 0]);
    for (const s of [1, -1]) { l.set('#c3c7c9', 0.25, 0.9); l.curve([[s * 0.18, 1.03, -0.31], [s * 0.23, 1.13, -0.33], [s * 0.285, 1.235, -0.33]], 0.0055, 7, 14); const sp = new M4().makeRotationY(s * -0.12).multiply(new M4().makeRotationX(PI / 2 + 0.05)).setPosition(s * 0.29, 1.265, -0.33); l.lathe([[0.052, 0.004], [0.058, 0.003], [0.057, -0.006], [0.044, -0.02], [0.022, -0.028], [0, -0.03]], 26, sp); l.set('#8fa3b3', 0.05, 0.9); l.lathe([[0.053, 0.0035], [0, 0.0038]], 26, sp); } this.mk(l, this.S);
    const wg = rad(0.225, 0.11, 44, 5, '#c9cccd').build(); this.fw = new THREE.Mesh(wg, bike.mat); this.rw = new THREE.Mesh(wg, bike.mat); for (const m of [this.fw, this.rw]) { m.castShadow = m.receiveShadow = true; this.meshes.push(m); } this.fw.position.set(...F); this.rw.position.set(0, 0.225, 0.62); this.S.add(this.fw); this.R.add(this.rw); this.licht(0, 1.0, -0.53, 48, 0.48);
    const he = new Blob().cap([0, 0.028, 0.045], [0, 0.03, -0.03], 0.137, 0.13, { s: [0.93, 1.02, 1.08], k: 0.03 }).cap([0, -0.05, 0.05], [0, -0.05, 0.02], 0.118, 0.118, { s: [0.98, 1, 1.1], k: 0.06 }); he.cut = (x, y, z) => Math.max(-0.105 - 0.02 * sstep(0.05, 0.12, z) - y, Math.min(-0.045 - z, 0.052 - y)); he.ck = 0.012; const hg = new GB(); hg.set('#e3dcc8', 0.22); he.mesh(hg, 0.0125 * q, { color: (x, y, z) => Math.abs(x) < 0.022 && y > 0.03 ? ['#8c2f22', 0.25] : z < -0.03 && Math.abs(y - 0.06) < 0.016 || y < -0.09 ? ['#2a2320', 0.6] : ['#e3dcc8', 0.22] }); this.helm = this.mk(hg); this.helm.matrixAutoUpdate = false; this.hm = new M4().makeRotationX(0.06).setPosition(0, 0.157, -0.042);
    this.gr = [new M4().makeRotationX(0.2).setPosition(0.31, 1.02, -0.3), new M4().makeRotationX(0.2).setPosition(-0.31, 1.02, -0.3)]; this.h = [new M4(), new M4()]; this.knie = beide(0.28, 0.75, -1); this.arm = beide(0.7, -0.8, 0.4);
  }
  update(dt, s) {
    const sp = this.basis(dt, s, 0.225), sw = this.sw * this.sw * (3 - 2 * this.sw), lean = (s.lean || 0) * (1 - sw), f = this.vor(s, 0.12, -0.26); this.bike.root.rotation.z = -lean + 0.05 * sw; this.fw.rotation.x = this.rw.rotation.x = -this.wa % (PI * 2); this.lenk(-this.st * lerp(0.6, 0.06, sstep(0.5, 12, Math.abs(sp))) - 0.08 * sw); this.brems.visible = !!s.braking;
    for (let i = 0; i < 2; i++) this.h[i].multiplyMatrices(this.S.matrix, this.gr[i]); const br = Math.sin(this.t * 2.1) * 0.004, ich = s.view === 'first', zi = Math.sin(this.t * 60) * 0.0012 * (1 - sstep(1, 6, sp)); this.R.position.y = zi;
    haltung(this.bike.bones, { p: [-0.02 * sw, 0.915, 0.33], rx: 0.33 + br - this.pit * 0.5, roll: 0.02 * sw, dreh: -this.st * 0.05, blick: -this.st * 0.35, kopf: lean * 0.65, f: [[0.125, 0.297, -0.255, 0.12, -0.1], [lerp(-0.125, -0.30, sw), lerp(0.297, 0.02, sw), lerp(-0.255, 0.02, sw), lerp(0.12, 0, sw), 0.12]], h: this.h, knie: this.knie, arm: this.arm, sch: ich ? [0.22, 1.24 - 0.1 * f, 0.18 + 0.1 * f] : null }); this.helm.visible = !ich; this.helm.matrix.copy(this.R.matrix).invert().multiply(this.bike.bones[Bn.head].matrix).multiply(this.hm); this.helm.matrixWorldNeedsUpdate = true;
    this.sicht(s.view); this.L.intensity = (this.ctx.uniforms?.night?.value || 0) * 130;
  }
}

/* ---------- Auto: dieselbe Karosserie wie im Verkehr, dazu ein Innenraum für die Ich Sicht ---------- */
class Auto extends Eigen {
  constructor(bike, ctx) {
    super(bike, ctx); const kit = streetKit(ctx), C = this.C = CARS.hatch, z0 = C.L / 2; this.K = new THREE.Group(); this.R.add(this.K);
    const inst = (g, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('iTint', a); const m = new THREE.InstancedMesh(g, kit.mat, n); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; this.K.add(m); this.meshes.push(m); return [m, a]; };
    [this.kar, this.ti] = inst(carGB(C, 0, false).build(), 1); this.kar.setMatrixAt(0, new M4().makeRotationY(PI)); [this.rd, this.tr] = inst(carWheelGB(C, 0).build(), 4); this.farbe = tint('#1f5f8b', 1); for (let i = 0; i < 4; i++) this.tr.setXYZW(i, 1, 1, 1, 1); this.lz = [-(z0 - C.FO), -(z0 - C.FO - C.WB)];
    // Innenraum: Armaturenbrett, Türen, Säulen, Dach, Lenkrad
    const I = this.I = new THREE.Group(); I.visible = false; this.R.add(I); const g = new GB(), D = ['#24272a', 0.85], H = ['#8d8a83', 0.92];
    const db = new Blob().cap([-0.68, 0.84, -0.66], [0.68, 0.84, -0.66], 0.10, 0.10, { s: [1, 0.8, 1.5], k: 0.05 }).cap([-0.66, 0.68, -0.60], [0.66, 0.68, -0.60], 0.12, 0.12, { k: 0.08 }).cap([-0.52, 0.915, -0.56], [-0.20, 0.915, -0.56], 0.05, 0.05, { s: [1, 0.8, 1.6], k: 0.05 }).cap([0, 0.45, -0.52], [0, 0.42, 0.1], 0.11, 0.1, { k: 0.08 }); g.set(...D); db.mesh(g, 0.022);
    g.set('#0c0d0e', 0.25); g.box(-0.36, 0.885, -0.462, 0.30, 0.085, 0.012, 0.01, [-0.35, 0, 0]); g.set('#cfe3ee', 0.3, 0, 0.9); for (const x of [-0.43, -0.29]) g.geo(new THREE.TorusGeometry(0.031, 0.0022, 5, 28, PI * 1.5), new M4().makeRotationX(-0.35).multiply(new M4().makeRotationZ(-PI / 4)).setPosition(x, 0.886, -0.4545)); g.set('#0e1012', 0.2); g.box(0.02, 0.905, -0.50, 0.25, 0.14, 0.014, 0.008, [-0.2, 0, 0]); g.set('#26455a', 0.3, 0, 0.7); g.box(0.02, 0.906, -0.4925, 0.23, 0.12, 0.002, 0, [-0.2, 0, 0]);
    g.set('#111213', 0.8); for (const x of [-0.6, 0.6]) g.lathe([[0.012, 0], [0.034, 0.004], [0.04, 0]], 18, new M4().makeRotationX(PI / 2 - 0.2).setPosition(x, 0.80, -0.488));
    for (const s of [1, -1]) { g.set(...D); g.box(s * 0.80, 0.66, 0.15, 0.09, 0.60, 1.75, 0.03); g.set('#33373b', 0.8); g.box(s * 0.752, 0.74, 0.12, 0.06, 0.06, 0.6, 0.02); g.set(...H); g.tube([s * 0.79, 0.94, -0.88], [s * 0.60, 1.375, -0.12], 0.025, 0.022, 10); g.tube([s * 0.60, 1.375, -0.12], [s * 0.585, 1.40, 0.95], 0.034, undefined, 10); g.set('#2c2f32', 0.85); g.tube([s * 0.775, 0.93, 0.36], [s * 0.6, 1.385, 0.42], 0.045, 0.04, 10); }
    g.set(...H); g.box(0, 1.418, 0.42, 1.18, 0.03, 1.1, 0.012); g.box(0, 1.392, -0.13, 1.18, 0.035, 0.07, 0.014); g.set('#2c2f32', 0.8); for (const x of [-0.36, 0.36]) g.box(x, 1.375, -0.10, 0.34, 0.022, 0.11, 0.008, [0.25, 0, 0]); g.set('#17181a', 0.5); g.box(0, 1.315, -0.165, 0.21, 0.06, 0.022, 0.01, [0.1, 0.18, 0]); g.set('#7d8c96', 0.04, 0.9); g.box(0, 1.315, -0.1525, 0.19, 0.046, 0.002, 0, [0.1, 0.18, 0]);
    { // Motorhaube von innen gesehen, die Karosserie zeigt dort ihre Rückseite
      const Q = [[0.1, 0.735], [0.2, 0.79], [0.4, 0.842], [0.55, 0.875], [0.8, 0.918], [1.05, 0.95], [1.3, 0.965], [1.7, 0.95]], k = g.p.length / 3, n = 16; g.set('#1f5f8b', 0.25, 0.1); Q.forEach(([s, y], j) => { const br = [0.62, 0.68, 0.73, 0.75, 0.76, 0.765, 0.77, 0.77][j]; for (let i = 0; i <= n; i++) { const f = i / n * 2 - 1, a = Math.abs(f); g.vert(f * br, y + 0.012 - 0.05 * a ** 6 + 0.008 * sstep(0.5, 0.62, a) * (1 - sstep(0.66, 0.8, a)), s - z0 + 0.13 * a ** 2.4 * Math.max(0, 1 - s / 1.3), f * a * 0.35, 1, -0.14); } }); for (let j = 0; j < Q.length - 1; j++) for (let i = 0; i < n; i++) { const a = k + j * (n + 1) + i, b = a + n + 1; g.i.push(a, b, b + 1, a, b + 1, a + 1); }
    }
    this.mi = this.mk(g, I); this.mi.castShadow = false; const w = new GB(); w.set('#1a1c1e', 0.75); w.geo(new THREE.TorusGeometry(0.178, 0.0155, 12, 48)); w.set('#2b2e31', 0.6); w.ball(0, -0.008, 0, 0.066, 1.15, 0.85, 0.45, 20); w.set('#3a3e42', 0.45, 0.4); w.box(0.112, 0, 0, 0.11, 0.032, 0.014, 0.006); w.box(-0.112, 0, 0, 0.11, 0.032, 0.014, 0.006); w.box(0, -0.112, 0, 0.036, 0.11, 0.014, 0.006); this.wh = this.mk(w, I); this.wh.castShadow = this.wh.receiveShadow = this.mi.receiveShadow = false; this.wm = new M4().makeRotationX(-0.42).setPosition(-0.36, 0.865, -0.33);
    this.licht(0, 0.68, -z0 - 0.05, 60, 0.55); this.h = [new M4(), new M4()]; this.hg = [1, -1].map(s => new M4().makeRotationZ(s * -1.35).multiply(new M4().makeRotationX(0.75))); this.knie = beide(0.12, 1, -0.4); this.arm = beide(0.6, -1, 0.2);
  }
  update(dt, s) {
    const C = this.C, sp = this.basis(dt, s, C.r), RT = this.bike.root, ich = s.view === 'first', w = -this.st * lerp(0.55, 0.05, sstep(1, 20, Math.abs(sp))); RT.position.set(0, 0, 0); this.R.position.y = 0; RT.rotation.z = clamp((s.lean || 0) * 0.09, -0.03, 0.03); this.K.rotation.x = clamp(this.pit * 0.22, -0.018, 0.014);
    for (let i = 0; i < 4; i++) { const r = i % 2 ? 1 : -1, vo = i < 2; _m.makeRotationY((r > 0 ? 0 : PI) + (vo ? w : 0)); _n.makeRotationX((r > 0 ? -1 : 1) * (this.wa % (PI * 2))); _m.multiply(_n).setPosition(r * (C.W / 2 - 0.115), C.r, this.lz[vo ? 0 : 1]); this.rd.setMatrixAt(i, _m); } this.rd.instanceMatrix.needsUpdate = true;
    this.ti.setXYZW(0, this.farbe[0], this.farbe[1], this.farbe[2], s.braking ? 2 : 1); this.ti.needsUpdate = true;
    this.sicht(s.view, f => { this.I.visible = f; const b = this.bike; b.upper.visible = b.limbs.visible = f; b.limbs.castShadow = b.upper.castShadow = false; });
    if (ich) { const a = clamp(w * 2.6, -1.1, 1.1); this.wh.matrixAutoUpdate = false; this.wh.matrix.copy(this.wm).multiply(_n.makeRotationZ(a)); this.wh.matrixWorldNeedsUpdate = true; for (let i = 0; i < 2; i++) { const r = i ? -1 : 1; this.h[i].copy(this.wh.matrix).multiply(_n.makeTranslation(r * 0.178, 0.03, 0)).multiply(this.hg[i]); }
      haltung(this.bike.bones, { p: [-0.36, 0.50, 0.32], rx: 0.62, f: [[-0.22, 0.2, -0.50, 0.5, 0], [-0.50, 0.2, -0.46, 0.5, 0]], h: this.h, knie: this.knie, arm: this.arm }); }
    this.L.intensity = (this.ctx.uniforms?.night?.value || 0) * 260;
  }
}
export function baue(id, bike, ctx) { return id === 'ebike' || id === 'sped' ? ebike(bike, id === 'sped') : new ({ scooter: Scooter, roller: Roller, auto: Auto })[id](bike, ctx); }
