// Modelle der wählbaren Fahrzeuge. Wird erst bei der Auswahl geladen. Alles gebaut, ohne eigene Bilder, ohne Marken. Vorne ist -z
import * as THREE from 'three';
import { GB, Blob, clamp, lerp, sstep, Bn, ik, boneM, ANK, WRIST, HIP, SHO, L1, L2, U1, U2 } from './bike.js';
import { NET, streetKit, CARS, carGB, carWheelGB, tint } from './street.js'; import { stick, wert } from './steuerung.js'; import { HEBEN } from './durch.js';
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

// Schrift auf kleinen Schildern: jede Ziffer oder jeder Buchstabe aus Strichen (Segmente a bis g, dazu k und m schräg), Mitte x, y, z, Neigung rx
const SEG = { D: 'abcdef', A: 'abcefg', 5: 'acdfg', 8: 'abcdefg', 2: 'abdeg', 7: 'abc', R: 'abefgk', H: 'bcefg', B: 'abcdefg', 1: 'bc', 4: 'bcfg' };
function schrift(g, t, x, y, z, h, rx, farbe = '#131416') {
  const w = h * 0.52, d = h * 0.15, n = t.length, M = g.M; g.M = M.clone().multiply(new M4().makeRotationX(rx).setPosition(x, y, z)); g.set(farbe, 0.5);
  for (let i = 0; i < n; i++) { const s = SEG[t[i]]; if (!s) continue; const X = (i - (n - 1) / 2) * w * 1.42, q = (a, b, u, v) => g.box(X + a, b, 0, u, v, 0.0012); for (const c of s) c === 'a' ? q(0, h / 2 - d / 2, w, d) : c === 'g' ? q(0, 0, w, d) : c === 'd' ? q(0, -h / 2 + d / 2, w, d) : c === 'b' ? q(w / 2 - d / 2, h / 4, d, h / 2) : c === 'c' ? q(w / 2 - d / 2, -h / 4, d, h / 2) : c === 'f' ? q(-w / 2 + d / 2, h / 4, d, h / 2) : c === 'e' ? q(-w / 2 + d / 2, -h / 4, d, h / 2) : g.box(X + w * 0.15, -h / 4, 0, d, h * 0.52, 0.0012, 0, [0, 0, 0.5]); }
  g.M = M;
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
  const m = mk(g, bike.root), d = new GB(); d.set('#121314', 0.4); d.box(0, 1.045, -0.375, 0.072, 0.012, 0.05, 0.005, [0.55, 0, 0]); d.set('#9fd8c4', 0.16, 0, 6, 9); d.box(0, 1.0515, -0.372, 0.056, 0.003, 0.034, 0, [0.55, 0, 0]); const e = mk(d, bike.steer);
  return { teile: [m, e], update() { }, anzeige(sp, tritt) { const a = bike.anz.uAnz.value; a.x = Math.round(Math.abs(sp) * 3.6); a.y = Math.max(.15, .86 - bike.wa * .351 / 6e4); a.z = tritt ? sped ? 4 : 2 : 0; }, weg() { for (const o of [m, e]) { o.removeFromParent(); o.geometry.dispose(); } } };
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
    g.set(D, 0.42, 0.2); bogen(g, [0, 0.118, 0.52], 0.138, 0.036, -1.5, 0.75, 20, 0.02); g.set('#8a1210', 0.3, 0, 5); g.box(0, 0.232, 0.612, 0.05, 0.018, 0.02, 0.005, [-0.7, 0, 0]); g.set('#e8e8e2', 0.5); g.box(0, 0.155, 0.668, 0.055, 0.065, 0.003, 0.001, [-0.25, 0, 0]); if (!ctx.spar) { schrift(g, '482', 0, 0.168, 0.6666, 0.019, -0.25, '#17336b'); schrift(g, 'DAH', 0, 0.143, 0.673, 0.019, -0.25, '#17336b'); }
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
    const sp = this.basis(dt, s, 0.118), sw = this.sw * this.sw * (3 - 2 * this.sw), lean = (s.lean || 0) * (1 - sw), f = this.vor(s, 0.26, -0.44); this.bike.root.rotation.z = -lean + 0.03 * sw; this.fw.rotation.x = this.rw.rotation.x = -this.wa % (PI * 2); this.lenk(-this.st * lerp(0.55, 0.24, sstep(0.5, 7, Math.abs(sp))) - 0.05 * sw);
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
    g.set('#1d1f21', 0.6); g.box(0, 0.45, 0.862, 0.2, 0.17, 0.01, 0.004, [-0.28, 0, 0]); g.set('#ecece6', 0.45); g.box(0, 0.452, 0.869, 0.18, 0.15, 0.006, 0.002, [-0.28, 0, 0]); if (!ctx.spar) { g.set('#1c46a0', 0.4); g.box(-0.08, 0.485, 0.8635, 0.016, 0.066, 0.002, 0, [-0.28, 0, 0]); schrift(g, 'DA', 0.004, 0.486, 0.8628, 0.046, -0.28); schrift(g, 'R 52', 0, 0.42, 0.8815, 0.046, -0.28); g.set('#3f7fb5', 0.4); g.box(0.058, 0.484, 0.8635, 0.017, 0.017, 0.002, 0, [-0.28, 0, 0]); } this.mk(g);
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
    const sp = this.basis(dt, s, 0.225), sw = this.sw * this.sw * (3 - 2 * this.sw), lean = (s.lean || 0) * (1 - sw), f = this.vor(s, 0.17, -0.32); this.bike.root.rotation.z = -lean + 0.05 * sw; this.fw.rotation.x = this.rw.rotation.x = -this.wa % (PI * 2); this.lenk(-this.st * lerp(0.6, 0.14, sstep(0.5, 16, Math.abs(sp))) - 0.08 * sw); this.brems.visible = !!s.braking;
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
    const C = this.C, sp = this.basis(dt, s, C.r), RT = this.bike.root, ich = s.view === 'first', w = -this.st * lerp(0.55, 0.12, sstep(1, 22, Math.abs(sp))); RT.position.set(0, 0, 0); this.R.position.y = 0; RT.rotation.z = clamp((s.lean || 0) * 0.09, -0.03, 0.03); this.K.rotation.x = clamp(this.pit * 0.22, -0.018, 0.014);
    for (let i = 0; i < 4; i++) { const r = i % 2 ? 1 : -1, vo = i < 2; _m.makeRotationY((r > 0 ? 0 : PI) + (vo ? w : 0)); _n.makeRotationX((r > 0 ? -1 : 1) * (this.wa % (PI * 2))); _m.multiply(_n).setPosition(r * (C.W / 2 - 0.115), C.r, this.lz[vo ? 0 : 1]); this.rd.setMatrixAt(i, _m); } this.rd.instanceMatrix.needsUpdate = true;
    this.ti.setXYZW(0, this.farbe[0], this.farbe[1], this.farbe[2], s.braking ? 2 : 1); this.ti.needsUpdate = true;
    this.sicht(s.view, f => { this.I.visible = f; const b = this.bike; b.upper.visible = b.limbs.visible = f; b.limbs.castShadow = b.upper.castShadow = false; });
    if (ich) { const a = clamp(w * 2.6, -1.1, 1.1); this.wh.matrixAutoUpdate = false; this.wh.matrix.copy(this.wm).multiply(_n.makeRotationZ(a)); this.wh.matrixWorldNeedsUpdate = true; for (let i = 0; i < 2; i++) { const r = i ? -1 : 1; this.h[i].copy(this.wh.matrix).multiply(_n.makeTranslation(r * 0.178, 0.03, 0)).multiply(this.hg[i]); }
      haltung(this.bike.bones, { p: [-0.36, 0.50, 0.32], rx: 0.62, f: [[-0.22, 0.2, -0.50, 0.5, 0], [-0.50, 0.2, -0.46, 0.5, 0]], h: this.h, knie: this.knie, arm: this.arm }); }
    this.L.intensity = (this.ctx.uniforms?.night?.value || 0) * 260;
  }
}
export function baue(id, bike, ctx) { if (id === 'fuss') return new Fuss(bike, ctx); return id === 'ebike' || id === 'sped' ? ebike(bike, id === 'sped') : new ({ scooter: Scooter, roller: Roller, auto: Auto, drohne: Drohne })[id](bike, ctx); }

/* ---------- Zu Fuß: Figur, Gang aus echten Bewegungsaufnahmen, Steuerung (Paket zufuss) ----------
   data/fuss.json: sieben Gangarten und zwei Sprünge (CMU Bewegungsdaten), Stehen und zwei Personen (Microsoft Rocketbox), erst bei der Wahl geladen */
import { SIGNALS, signalRed } from './street.js';
let FD = null, FT = null; const FN = 22, F_L = [14, 15, 16, 17], F_R = [18, 19, 20, 21];
export function fussDaten() {
  return FT ||= (async () => {
    const t = atob(await (await fetch('data/fuss.json')).json()), u = new Uint8Array(t.length); for (let i = 0; i < u.length; i++) u[i] = t.charCodeAt(i);
    const b = await new Response(new window.Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), K = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n;
    for (const g of [...K.gang, K.steh, ...K.sprung]) { const N = g.n || K.np; g.N = N; g.Q = new Int16Array(b, o + g.q, N * FN * 4); g.R = new Float32Array(b, o + g.r, N * 3); }
    for (const p of K.pers) { p.V = new DataView(b, o + p.v, p.n * 24); p.I = new Uint16Array(b, o + p.i, p.ni); p.B = new window.Blob([new Uint8Array(b, o + p.bild, p.nb)], { type: 'image/webp' }); }
    return FD = K;
  })().catch(e => { FT = null; throw e; });
}
// Drehungen als [x, y, z, w] in flachen Feldern
function qmul(o, i, a, j, b, k) { const x = a[j], y = a[j + 1], z = a[j + 2], w = a[j + 3], X = b[k], Y = b[k + 1], Z = b[k + 2], W = b[k + 3]; o[i] = w * X + x * W + y * Z - z * Y; o[i + 1] = w * Y - x * Z + y * W + z * X; o[i + 2] = w * Z + x * Y - y * X + z * W; o[i + 3] = w * W - x * X - y * Y - z * Z; }
function qvec(o, q, i, x, y, z) { const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], u = 2 * (b * z - c * y), v_ = 2 * (c * x - a * z), t = 2 * (a * y - b * x); o[0] = x + w * u + b * t - c * v_; o[1] = y + w * v_ + c * u - a * t; o[2] = z + w * t + a * v_ - b * u; return o; }
function qzu(o, a, b) { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0], l = Math.hypot(...a) * Math.hypot(...b), w = l + a[0] * b[0] + a[1] * b[1] + a[2] * b[2], n = Math.hypot(x, y, z, w) || 1; o[0] = x / n; o[1] = y / n; o[2] = z / n; o[3] = w / n; }
const q1 = [0, 0, 0, 1], q2 = [0, 0, 0, 1], q3 = [0, 0, 0, 1], p1 = [0, 0, 0], p2 = [0, 0, 0], p3 = [0, 0, 0];
const achse = (o, x, y, z, w) => { const s = Math.sin(w / 2); o[0] = x * s; o[1] = y * s; o[2] = z * s; o[3] = Math.cos(w / 2); return o; }, winkel = a => Math.atan2(Math.sin(a), Math.cos(a));

/* Haltung der Figur aus Tempo, Drehung und Boden. Modell schaut nach +z, +x ist links. Kennt nur Zahlen, keine Szene */
class Gang {
  constructor(person) {
    const p = this.p = FD.pers[person], R = this.H = p.ruhe, m = FD.pers[0].ruhe, bein = r => r[14][1] - r[16][1]; this.k = bein(R) / bein(m); this.par = FD.par;
    this.L = new Float32Array(FN * 4); this.D = new Float32Array(FN * 4); this.X = Array.from({ length: FN }, () => [0, 0, 0]); this.r = [0, 0, 0]; this.off = R.map((r, i) => i ? r.map((q, a) => q - R[this.par[i]][a]) : [0, 0, 0]);
    this.ph = 0.1; this.t = 0; this.v = 0; this.w = 0; this.nei = 0; this.rol = 0; this.blick = 0; this.hoch = 0; this.sink = this.sinkv = 0; this.schub = [0, 0]; this.dy = 0; this.auftritt = 0; this.om = 0; this.ruhe = 0; this.va0 = 0; this.heb = person ? 0.007 : 0; /* ihre Schuhe sind kürzer, beim Auftritt läge die Ferse sonst im Boden */  this.halt = false;
    this.F = [F_L, F_R].map((j, i) => ({ j, i, c: [0, 0], dr: 0, w: null, fest: 1, s: null, h: 0, n: 0, l: 0, alt: 1, kt: true }));
    this.pose(0); this.fk(); this.dy = (R[16][1] - this.X[16][1] + R[20][1] - this.X[20][1]) / 2; for (const f of this.F) f.r = Math.hypot(...this.off[f.j[1]]) + Math.hypot(...this.off[f.j[2]]);
  }
  misch(g, u, w) { // Bild u (0 bis 1) einer Aufnahme mit Gewicht w dazugeben
    const N = g.N, f = u * N, i = Math.floor(f) % N, j = (i + 1) % N, b = f - Math.floor(f), a = 1 - b, Q = g.Q, L = this.L, I = i * FN * 4, J = j * FN * 4;
    for (let k = 0; k < FN * 4; k += 4) { let d = 0; for (let e = 0; e < 4; e++) d += Q[I + k + e] * Q[J + k + e]; const s = d < 0 ? -1 : 1, q = q3; let x = 0; for (let e = 0; e < 4; e++) { q[e] = (Q[I + k + e] * a + Q[J + k + e] * b * s) / 32767; x += q[e] * L[k + e]; } const z = x < 0 ? -w : w; for (let e = 0; e < 4; e++) L[k + e] += q[e] * z; }
    for (let e = 0; e < 3; e++) this.r[e] += (g.R[i * 3 + e] * a + g.R[j * 3 + e] * b) * w * this.k;
  }
  gangart(v) { // [untere Gangart, Anteil der oberen, Gewicht gegen Stehen, Schrittzyklus in Metern, Standanteil]
    const G = FD.gang, n = G.length - 1; if (v < G[0].v) { const w = Math.pow(v / G[0].v, 0.6); return [0, 0, w, Math.max(0.25, G[0].L * w), G[0].d]; }
    let i = 0; while (i < n - 1 && v > G[i + 1].v) i++; const t = clamp((v - G[i].v) / (G[i + 1].v - G[i].v), 0, 1), q = Math.max(1, v / G[n].v) ** 0.8; return [i, t, 1, lerp(G[i].L, G[i + 1].L, t) * q, lerp(G[i].d, G[i + 1].d, t)];
  }
  pose(v) {
    const G = FD.gang, [i, t, w, L, d] = this.gangart(v); this.L.fill(0); this.r[0] = this.r[1] = this.r[2] = 0; this.w = w; this.d = d; this.zyk = L * this.k;
    if (w < 1) this.misch(FD.steh, (this.t / FD.steh.T) % 1, 1 - w); if (w > 0) { if (t < 1) this.misch(G[i], this.ph, w * (1 - t)); if (t > 0) this.misch(G[i + 1], this.ph, w * t); }
    for (let k = 0; k < FN * 4; k += 4) { const l = Math.hypot(this.L[k], this.L[k + 1], this.L[k + 2], this.L[k + 3]) || 1; for (let e = 0; e < 4; e++) this.L[k + e] /= l; } this.r[1] += this.dy + this.heb * w * clamp(2.6 - v, 0, 1); if (this.sp) this.sprungPose();
  }
  // Springen: ab Tempo 0,8 m/s aus dem Lauf mit einem Bein, sonst aus dem Stand mit beiden. Liefert die Sprunghöhe
  springe(v, hub) {
    if (this.sp) return false; const lauf = v > 0.8, S = FD.sprung[lauf ? 1 : 0], m = lauf && (this.ph + 0.04) % 1 >= 0.5; /* gespiegelt, wenn gerade das rechte Bein trägt */
    this.sp = { S, lauf, m, t: lauf ? S.ab - 3 : 4, T: 2 * Math.sqrt(2 * hub / G9), auf: 0, luft: false, ab: false, nach: -1 }; for (const f of this.F) f.s = null; return true;
  }
  // Gewicht und Bild der Aufnahme weiterzählen. Den Flug selbst (P.y) rechnet die Steuerung
  sprungZeit(dt, va) {
    const q = this.sp, S = q.S; q.auf = Math.min(1, q.auf + dt / (q.lauf ? 0.1 : 0.16)); if (q.luft) { q.t = Math.min(S.an - 0.6, q.t + dt * (S.an - S.ab) / q.T); return; }
    if (q.nach < 0) { q.t += dt * S.f * (q.lauf ? 1 : 1.35); if (q.t >= S.ab) { q.t = S.ab; q.ab = true; } return; }
    q.nach += dt; if (q.t < S.an) q.t = Math.min(S.an, q.t + dt * S.f * 3); else q.t = Math.min(S.n - 1.001, q.t + dt * S.f * (q.lauf ? 1 + va * 0.06 : 1 + va * 0.5)); const d = q.lauf ? 0.3 : lerp(0.5, 0.4, clamp(va, 0, 1)); if (q.nach > d) this.sp = null; else q.aus = 1 - sstep(q.lauf ? 0.05 : d * 0.4, d, q.nach);
  }
  gelandet(v) { const q = this.sp; if (!q) return; q.luft = false; q.nach = 0; q.aus = 1; if (v > 0.8) this.ph = ((q.m ? 0.92 : 0.42) - v * 0.28 / this.zyk + 2) % 1; for (const f of this.F) { f.w = null; f.hw = undefined; f.neu = undefined; } }
  sprungPose() {
    const q = this.sp, S = q.S, w = sstep(0, 1, q.auf) * (q.aus ?? 1), i = Math.min(S.n - 2, Math.floor(q.t)), b = clamp(q.t - i, 0, 1), a = 1 - b, I = i * FN * 4, J = I + FN * 4, L = this.L, Q = S.Q;
    for (let k = 0; k < FN; k++) { const o = (q.m ? TAUSCH[k] : k) * 4, n = k * 4; let d = 0, x = 0, l = 0; for (let e = 0; e < 4; e++) d += Q[I + o + e] * Q[J + o + e]; for (let e = 0; e < 4; e++) { q3[e] = (Q[I + o + e] * a + Q[J + o + e] * b * (d < 0 ? -1 : 1)) / 32767 * (q.m && (e === 1 || e === 2) ? -1 : 1); x += q3[e] * L[n + e]; } const g = q.lauf && k > 5 && k < 14 ? w * 0.65 : w; /* im Lauf rudern die Arme weniger weit */ for (let e = 0; e < 4; e++) { L[n + e] = L[n + e] * (1 - g) + q3[e] * (x < 0 ? -g : g); l += L[n + e] ** 2; } l = Math.sqrt(l) || 1; for (let e = 0; e < 4; e++) L[n + e] /= l; }
    for (let e = 0; e < 3; e++) { const z = (S.R[i * 3 + e] * a + S.R[(i + 1) * 3 + e] * b) * this.k * (q.m && !e ? -1 : 1) + (e === 1 ? this.dy : 0); this.r[e] = lerp(this.r[e], z, w); }
  }
  fk(ab = 0) { const { D, L, X, par, off } = this; if (!ab) { for (let e = 0; e < 4; e++) D[e] = L[e]; for (let e = 0; e < 3; e++) X[0][e] = this.r[e]; ab = 1; } for (let k = ab; k < FN; k++) { const a = par[k]; qmul(D, k * 4, D, a * 4, L, k * 4); qvec(p1, D, a * 4, ...off[k]); for (let e = 0; e < 3; e++) X[k][e] = X[a][e] + p1[e]; } }
  welt(k, q) { qmul(p5, 0, q, 0, this.D, k * 4); for (let e = 0; e < 4; e++) this.D[k * 4 + e] = p5[e]; }
  // o: { v Tempo, yaw, x, y, z, boden(x, z) = Höhe unter einem Punkt, blick, hoch, steig, a Beschleunigung }
  schritt(dt, o) {
    const kk = q => 1 - Math.exp(-dt * q), { F, H, X, D } = this, s = Math.sin(o.yaw), c = Math.cos(o.yaw), raus = (x, z) => [o.x - c * x - s * z, o.z + s * x - c * z], rein = (x, z) => [-c * x + s * z, -s * x - c * z]; // rein: Richtung aus der Welt ins Modell
    const vr = Math.abs(o.v) < 0.03 ? 0 : o.v, va = Math.abs(vr), da = this.yaw == null ? 0 : winkel(o.yaw - this.yaw); this.yaw = o.yaw; this.t += dt; this.v += (va - this.v) * kk(12); if (this.v < 0.002 && !va) this.v = 0; this.om += ((dt ? da / dt : 0) - this.om) * kk(8);
    if (this.w < 0.12 && va > 0.05 && !this.los) { this.ph = F[0].c[0] * -s - F[0].c[1] * c > F[1].c[0] * -s - F[1].c[1] * c ? 0.6 : 0.1; this.los = true; } else if (!va) this.los = false; // los geht es mit dem Fuß, der weiter hinten steht
    if (this.ox != null && Math.hypot(o.x - this.ox, o.z - this.oz) > 0.8 + va * dt) for (const f of F) { f.w = f.s = null; f.c = [0, 0]; f.dr = 0; f.neu = undefined; } this.ox = o.x; this.oz = o.z; // versetzt
    if (this.sp && dt) this.sprungZeit(dt, va); const sp = this.sp, luft = !!sp?.luft; this.pose(this.v); this.ph = (this.ph + vr * dt / this.zyk * (1 + 0.02 * Math.sin(this.t * 0.83) + 0.015 * Math.sin(this.t * 2.1 + 1)) + 1) % 1; /* kein Schritt ist genau wie der andere */ this.fk();
    // Füße: Zielpunkte aus der Aufnahme, dazu die Haftung am Boden
    this.halt = this.w < 0.85 && va < this.va0 + 1e-6 && (this.halt || va < this.va0); this.va0 = va; // beim Anhalten bleibt stehen, was aufgesetzt hat
    const steht = this.w < 0.3, frei = F.some(f => f.s);
    for (const f of F) {
      const [, , A, Z] = f.j, ph = (this.ph - f.i * 0.5 + 1) % 1; qvec(p1, D, A * 4, 0, -H[A][1], -0.06); qvec(p2, D, A * 4, H[Z][0] - H[A][0], -H[A][1], H[Z][2] - H[A][2]); const fe = [X[A][0] + p1[0], X[A][1] + p1[1], X[A][2] + p1[2]], ba = [X[A][0] + p2[0], X[A][1] + p2[1], X[A][2] + p2[2]];
      const kt = sp ? !luft && (sp.nach < 0 ? !sp.lauf || (f.i === 1) === sp.m : !sp.lauf || sp.nach < 0.32 / Math.max(1.2, va) || ph > 0.01 && ph < this.d - 0.03) : !f.s && (this.w > 0.3 ? ph > 0.01 && ph < this.d - 0.03 || this.halt && (f.kt || Math.min(fe[1], ba[1]) < 0.012) : Math.min(fe[1], ba[1]) < 0.03), vorn = clamp((fe[1] - ba[1]) / 0.05 + 0.5, 0, 1), punkt = t => { const x = lerp(fe[0], ba[0], t) - X[A][0], z = lerp(fe[2], ba[2], t) - X[A][2], C = Math.cos(f.dr), S = Math.sin(f.dr); return raus(X[A][0] + x * C + z * S, X[A][2] - x * S + z * C); };
      if (kt && !f.kt && this.w > 0.3 && !(sp && sp.nach < 0.1)) this.auftritt = f.i + 1; f.kt = kt; f.fest += ((kt ? 1 : 0) - f.fest) * kk(kt ? 30 : 18);
      if (kt && f.w && dt) { f.dr -= da; const n = punkt(f.vo); f.c[0] -= n[0] - f.w[0]; f.c[1] -= n[1] - f.w[1]; } // um so viel ist der Fuß seit dem letzten Bild gerutscht
      else if (f.s) { f.s.t += dt / f.s.d; const e = clamp(f.s.t, 0, 1), q = 1 - e * e * (3 - 2 * e); f.c[0] = f.s.c[0] * q; f.c[1] = f.s.c[1] * q; f.dr = f.s.r * q + (1 - q) * clamp(this.om * 0.14, -0.45, 0.45); if (f.s.t >= 1) { f.s = null; this.auftritt = f.i + 1; } }
      else { const q = Math.exp(-dt * 11 / Math.max(0.5, 1.3 - this.v * 0.15)); f.c[0] *= q; f.c[1] *= q; f.dr *= q; }
      const l = Math.hypot(...f.c), g = va > 4 ? 0.5 : 0.4; if (l > g) { f.c[0] *= g / l; f.c[1] *= g / l; } f.dr = clamp(f.dr, -0.9, 0.9); f.vo = vorn; f.w = punkt(vorn); f.fe = fe; f.ba = ba;
    }
    if (!sp && !steht && !frei && dt && va < 2) for (const f of F) if (f.kt && Math.hypot(...f.c) > 0.3) { f.s = { t: 0, d: 0.3, c: [...f.c], r: f.dr }; break; } // zu weit zurück oder voraus: kurz nachsetzen statt rutschen
    if (!sp && steht && !frei && dt) { let b = null, m = 1; for (const f of F) { const q = Math.max(Math.hypot(...f.c) / 0.075, Math.abs(f.dr) / 0.3); if (q > m && f.kt) { m = q; b = f; } } if (b) b.s = { t: 0, d: clamp(0.42 - Math.abs(this.om) * 0.09, 0.16, 0.42), c: [...b.c], r: b.dr }; }
    // Boden unter Ferse und Ballen, im Schwung schon ein Stück voraus, damit der Fuß über die Stufe kommt
    const br = this.halt ? 1 : clamp((this.v - va) / 0.15, 0, 1); /* beim Bremsen stehen die Beine weit auseinander, das Becken muss schneller hinunter */
    let tief = 0, rest = 0; for (const f of F) {
      const [T, C, A, Z] = f.j, ca = Math.cos(f.dr), sa = Math.sin(f.dr), m = rein(...f.c), dreh = (x, z) => [X[A][0] + (x - X[A][0]) * ca + (z - X[A][2]) * sa + m[0], X[A][2] - (x - X[A][0]) * sa + (z - X[A][2]) * ca + m[1]], fe = raus(...dreh(f.fe[0], f.fe[2])), ba = raus(...dreh(f.ba[0], f.ba[2]));
      const hf = o.boden(...fe) - o.y, hb = o.boden(...ba) - o.y; let h = (hf + hb) / 2, kante = false; if (Math.abs(hf - hb) > 0.05) { const m = o.boden((fe[0] + ba[0]) / 2, (fe[1] + ba[1]) / 2) - o.y; kante = Math.min(Math.abs(m - hf), Math.abs(m - hb)) < 0.015; if (kante) h = Math.max(hf, hb); } /* Stufe oder Bordstein: flach auf der oberen Fläche */ if (!f.kt && va > 0.2) { const w = 0.3 * Math.sign(vr); h = Math.max(h, o.boden(ba[0] - s * w, ba[1] - c * w) - o.y); } h = luft ? o.y : clamp(h, -0.5, 0.5) + o.y; if (f.neu === undefined || luft) { f.hw = h; f.hv = 0; f.neu = 1; } feder(f, 'hw', 'hv', h, f.kt ? (h > f.hw ? 60 : 34) : h > f.hw ? 32 : 24, dt); f.h = clamp(f.hw - o.y, -0.6, 0.6); /* Höhe des Fußes in der Welt, der Fuß am Boden bewegt sich nicht mit, wenn der Körper steigt */
      const u = Math.min(f.fe[1], f.ba[1]), nah = 1 - clamp((u - 0.02) / 0.12, 0, 1); f.n += ((kante || luft ? 0 : clamp(Math.atan2(hb - hf, 0.21), -0.45, 0.45)) * nah - f.n) * kk(16);
      const e = f.s ? Math.sin(Math.PI * clamp(f.s.t, 0, 1)) * clamp(Math.hypot(...f.s.c) * 0.5 + Math.abs(f.s.r) * 0.08, 0.025, 0.07) : 0; f.z = [X[A][0] + m[0], X[A][1] + f.h + e - (u > 0 ? u * f.fest : luft ? 0 : u), X[A][2] + m[1]]; f.e = e;
    }
    // Oberkörper: Neigung beim Beschleunigen, am Hang und in Kurven, Becken über den Füßen
    const kipp = lerp(0.045, 0.24, sstep(1.5, 5, va)); /* gehend legt sich niemand in die Kurve, nur rennend */
    this.nei += (clamp((o.a || 0) * 0.028 * Math.sign(vr || 1) + (o.steig || 0) * 0.3, -0.12, 0.16) - this.nei) * kk(5); this.rol += (-Math.tanh(vr * this.om / 9.81 * 0.85 / kipp) * kipp - this.rol) * kk(5);
    this.ruhe = sp || va || this.w > 0.1 || Math.abs(this.om) > 0.1 ? 0 : Math.min(1, this.ruhe + dt * 0.4); const ruhe = this.ruhe;
    const M = rein((F[0].c[0] + F[1].c[0]) / 2, (F[0].c[1] + F[1].c[1]) / 2); for (let e = 0; e < 2; e++) this.schub[e] += (M[e] * (1 - this.w * 0.7) + this.last(e) * ruhe - this.schub[e]) * kk(ruhe > 0.5 ? 2.2 : 6);
    achse(q1, 1, 0, 0, this.nei); achse(q2, 0, 0, 1, this.rol); qmul(p5, 0, q2, 0, q1, 0); for (let e = 0; e < 4; e++) q1[e] = p5[e]; qvec(p1, q1, 0, X[0][0], X[0][1], X[0][2]); this.welt(0, q1); for (let e = 0; e < 4; e++) this.L[e] = D[e];
    this.r[0] = p1[0] + this.schub[0]; this.r[1] = p1[1]; this.r[2] = p1[2] + this.schub[1]; this.fk();
    for (const f of F) { const h = X[f.j[0]], q = Math.hypot(f.z[0] - h[0], f.z[2] - h[2]), l = f.r * 0.9975; const t = lerp(-1, h[1] - (f.z[1] + Math.sqrt(Math.max(0.05, l * l - q * q))), f.s ? 1 : clamp(f.fest * 1.6, 0, 1) * (1 - 0.4 * clamp(va - 2, 0, 1) * sstep(0.55, 0.95, ((this.ph - f.i * 0.5 + 1) % 1) / this.d))); /* nur ein Fuß am Boden zieht das Becken herunter, sonst rennt die Figur in der Hocke */ f.sn = clamp((f.fe[1] - f.ba[1]) / 0.21, 0, 0.9); f.luft = Math.min(0.11, (0.92 - f.sn) * 0.21) * clamp(2.2 - va * 0.6, 0.4, 1); /* so weit kann die Ferse noch hoch */ tief = Math.max(tief, t); rest = Math.max(rest, t - f.luft); }
    tief = clamp(tief, 0, 0.45); tief = Math.max(clamp(rest + 0.003, 0, 0.45), tief * tief / (tief + 0.03)); feder(this, 'sink', 'sinkv', tief, tief > this.sink ? 22 + Math.max(0, va - 2) * 8 + 70 * br : 10 + clamp(va - 2, 0, 1) * 8, dt); this.r[1] -= this.sink; for (const f of F) { const h = X[f.j[0]], q = Math.hypot(f.z[0] - h[0], f.z[2] - h[2]), l = f.r * 0.996, e = f.ea = lerp(f.ea || 0, clamp(h[1] - this.sink - f.z[1] - Math.sqrt(Math.max(0.05, l * l - q * q)), 0, f.luft), kk(28 + 150 * br)), a = Math.asin(Math.min(0.95, f.sn + e / 0.21)) - Math.asin(f.sn), u = f.ba[0] - f.fe[0], w = f.ba[2] - f.fe[2], m = (Math.sqrt(1 - f.sn * f.sn) - Math.sqrt(1 - Math.min(0.95, f.sn + e / 0.21) ** 2)) * 0.21 / (Math.hypot(u, w) || 1), C = Math.cos(f.dr), S = Math.sin(f.dr); f.z[1] += e; f.z[0] += (u * C + w * S) * m; f.z[2] += (w * C - u * S) * m; f.ab = a; } /* das Becken senkt sich weich, den Rest macht die Ferse: sie hebt ab, der Ballen bleibt unten */
    // Kopf und Brust schauen mit der Kamera, sonst in die Kurve
    let bl = o.blick || 0; if (Math.abs(bl) > 2.3) bl = 0; bl = clamp(bl, -1.15, 1.15) + clamp(this.om * 0.1 + (o.vor || 0) * 0.45, -0.7, 0.7) + this.umsicht() * ruhe + this.w * (0.05 * Math.sin(this.t * 0.47) + 0.03 * Math.sin(this.t * 1.13 + 2)); this.blick += (clamp(bl, -1.2, 1.2) - this.blick) * kk(ruhe > 0.5 ? 3 : 6); this.hoch += (clamp(o.hoch || 0, -0.5, 0.6) - this.hoch) * kk(5); this.fk();
    for (const [k, a, b] of [[3, 0.2, 0], [4, 0.3, 0.3], [5, 0.4, 0.6]]) { achse(q1, 0, 1, 0, this.blick * a); qmul(q2, 0, D, k * 4, achse(p6, 1, 0, 0, this.hoch * b), 0); qmul(D, k * 4, q1, 0, q2, 0); const e = this.par[k] * 4; p6[0] = -D[e]; p6[1] = -D[e + 1]; p6[2] = -D[e + 2]; p6[3] = D[e + 3]; qmul(this.L, k * 4, p6, 0, D, k * 4); this.fk(k + 1); }
    for (const f of F) this.bein(f);
  }
  // Stehen: Gewicht wandert langsam von einem Bein aufs andere und ein wenig vor und zurück, ohne feste Wiederholung
  last(e) { const t = this.t; return e ? 0.012 * Math.sin(t * 0.61) + 0.006 * Math.sin(t * 1.43 + 2) : 0.034 * Math.tanh(2.2 * Math.sin(t * 0.29) + 0.9 * Math.sin(t * 0.173 + 1)); }
  // ab und zu ein Blick zur Seite, wenn die Person länger steht
  umsicht() { const t = this.t * 0.23, n = Math.floor(t), u = t - n, z = Math.sin(n * 127.1) * 43758.5, q = z - Math.floor(z); return q < 0.45 ? 0 : (q - 0.72) * 2.6 * sstep(0, 0.2, u) * (1 - sstep(0.7, 0.95, u)); }
  bein(f) { // Bein so beugen, dass der Knöchel am Zielpunkt steht. Das Knie bleibt in seiner Ebene
    const { X, D, H } = this, [T, C, A, Z] = f.j, h = X[T], k = X[C], a = X[A], z = f.z, l1 = Math.hypot(...this.off[C]), l2 = Math.hypot(...this.off[A]); achse(q1, 0, 1, 0, f.dr); this.welt(A, q1); qvec(p1, D, T * 4, 0, 0, 1);
    const u = [z[0] - h[0], z[1] - h[1], z[2] - h[2]]; let d = Math.hypot(...u); const m1 = (l1 + l2) * 0.9985, w1 = 0.007, d1 = d > m1 - w1 ? m1 - w1 * Math.exp((m1 - w1 - d) / w1) : Math.max(0.3, d); /* kurz vor der Streckung weich, sonst schnappt das Knie */ for (let e = 0; e < 3; e++) u[e] /= d; d = d1; const w = [k[0] - h[0], k[1] - h[1], k[2] - h[2]], b = [a[0] - k[0], a[1] - k[1], a[2] - k[2]];
    const p = [w[0] + p1[0] * 0.35, w[1] + p1[1] * 0.35, w[2] + p1[2] * 0.35]; achse(q2, 0, 1, 0, f.dr * 0.5); qvec(p, q2, 0, ...p); let q = p[0] * u[0] + p[1] * u[1] + p[2] * u[2]; for (let e = 0; e < 3; e++) p[e] -= u[e] * q; const n = Math.hypot(...p) || 1, x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    for (let e = 0; e < 3; e++) { k[e] = h[e] + u[e] * x + p[e] / n * y; a[e] = h[e] + u[e] * d; } qzu(q1, w, [k[0] - h[0], k[1] - h[1], k[2] - h[2]]); this.welt(T, q1); qzu(q1, b, [a[0] - k[0], a[1] - k[1], a[2] - k[2]]); this.welt(C, q1);
    qvec(p2, D, A * 4, 1, 0, 0); const m = Math.hypot(...p2); achse(q1, p2[0] / m, p2[1] / m, p2[2] / m, -f.n + (f.ab || 0)); this.welt(A, q1); const e = this.off[Z]; qvec(p3, D, A * 4, ...e); for (let i = 0; i < 3; i++) X[Z][i] = a[i] + p3[i]; qmul(p6, 0, D, A * 4, this.L, Z * 4); for (let i = 0; i < 4; i++) D[Z * 4 + i] = p6[i];
  }
}
const TAUSCH = [0, 1, 2, 3, 4, 5, 10, 11, 12, 13, 6, 7, 8, 9, 18, 19, 20, 21, 14, 15, 16, 17], G9 = 9.81; // links und rechts vertauscht
const p5 = [0, 0, 0, 1], p6 = [0, 0, 0, 1];

// weich zum Ziel ohne Überschwingen, auch die Geschwindigkeit bleibt stetig
const feder = (o, x, v, ziel, w, dt) => { for (let n = Math.ceil(dt * 60) || 0, d = dt / n; n > 0; n--) { const e = Math.exp(-w * d), a = o[x] - ziel, b = o[v] + w * a; o[x] = ziel + (a + b * d) * e; o[v] = (o[v] - w * b * d) * e; } };
const feder2 = (f, P, z, dt) => { const o = { y: P.y, v: f.vy || 0 }; if (Math.abs(z - o.y) > 1.2) { o.y = z; o.v = 0; } feder(o, 'y', 'v', z, 14, dt); P.y = o.y; f.vy = o.v; };

class Fuss extends Eigen {
  constructor(bike, ctx) {
    super(bike, ctx); this.R.rotation.y = PI; bike.upper.visible = bike.limbs.visible = false; bike.root.position.set(0, 0, 0); bike.root.rotation.set(0, 0, 0); this.licht(0.15, 1.15, 0.25, 26, 0.6); this.L.target.position.set(0.1, 0, 7); this.wer = -1; this.k = 1; this.nimm(+(localStorage.getItem('fussP') || 0));
  }
  nimm(n) { // Person wählen: 0 Mann, 1 Frau
    n = n === 1 ? 1 : 0; if (n === this.wer) return; this.wer = n; try { localStorage.setItem('fussP', n); } catch { } const alt = this.g, p = FD.pers[n], N = p.n, V = p.V, P = new Float32Array(N * 3), O = new Int8Array(N * 4), U = new Uint16Array(N * 2), J = new Uint8Array(N * 4), W = new Uint8Array(N * 4); this.g = new Gang(n); if (alt) { this.g.ph = alt.ph; this.g.v = alt.v; }
    for (let i = 0; i < N; i++) { const o = i * 24; for (let e = 0; e < 3; e++) { P[i * 3 + e] = V.getInt16(o + e * 2, true) / 16000; O[i * 4 + e] = V.getInt8(o + 8 + e); } U[i * 2] = V.getUint16(o + 12, true); U[i * 2 + 1] = V.getUint16(o + 14, true); for (let e = 0; e < 4; e++) { J[i * 4 + e] = V.getUint8(o + 16 + e); W[i * 4 + e] = V.getUint8(o + 20 + e); } }
    const kopf = i => { let q = 0; for (let e = 0; e < 4; e++) if (J[i * 4 + e] === 5 || J[i * 4 + e] === 4) q += W[i * 4 + e]; return q > 90; }, A = [], B = []; for (let i = 0; i < p.ni; i += 3) (kopf(p.I[i]) || kopf(p.I[i + 1]) || kopf(p.I[i + 2]) ? B : A).push(p.I[i], p.I[i + 1], p.I[i + 2]);
    const g = new THREE.BufferGeometry(), at = (n, a, s, m) => g.setAttribute(n, new THREE.BufferAttribute(a, s, m)); at('position', P, 3); at('normal', O, 4, true); at('uv', U, 2, true); at('skinIndex', J, 4); at('skinWeight', W, 4, true); g.setIndex(new THREE.BufferAttribute(new Uint16Array([...A, ...B]), 1)); g.boundingSphere = new THREE.Sphere(new V3(0, 0.9, 0), 1.6); this.rumpf = A.length; this.alles = p.ni;
    if (!this.m) { // Kopf in der Ich Sicht ausblenden, im Schatten bleibt er
      this.mat = new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0, alphaTest: 0.45, side: THREE.DoubleSide }); const b = Array.from({ length: FN }, () => { const o = new THREE.Bone(); o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false; return o; });
      this.sk = new THREE.Skeleton(b, b.map(() => new M4())); const m = this.m = new THREE.SkinnedMesh(g, this.mat); m.bindMode = 'detached'; m.bind(this.sk, new M4()); m.boundingSphere = new THREE.Sphere(new V3(0, 0.9, 0), 1.6); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.visible = false; m.onBeforeShadow = () => m.geometry.setDrawRange(0, this.alles); m.onAfterShadow = () => m.geometry.setDrawRange(0, this.ich ? this.rumpf : this.alles); this.R.add(m); this.meshes.push(m);
    } else { this.m.geometry.dispose(); this.m.geometry = g; } this.bild(p, n);
  }
  async bild(p, n) {
    const w = this.ctx.spar ? 512 : 1024, b = await createImageBitmap(p.B, { resizeWidth: w, resizeHeight: w * 1.5, resizeQuality: 'high' }); if (this.aus || n !== this.wer) { b.close(); return; }
    const t = new THREE.Texture(b); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; t.onUpdate = () => { b.close(); t.onUpdate = null; }; this.mat.map?.dispose(); if (!this.mat.map) this.mat.needsUpdate = true; this.mat.map = t; this.m.visible = true;
  }
  update(dt, s) {
    const P = this.P; if (!P) return; const RT = this.bike.root; RT.position.set(0, 0, 0); RT.rotation.set(0, 0, 0); this.ich = P.view === 'first'; this.m.geometry.setDrawRange(0, this.ich ? this.rumpf : this.alles);
    const g = this.g; g.schritt(dt, { v: P.v * this.k, yaw: P.yaw, x: P.x, y: P.y, z: P.z, boden: this.boden, blick: this.ich ? 0 : P.blick, hoch: this.ich ? 0 : P.blickH, steig: P.steig, a: P.beschl, vor: this.ich ? 0 : P.vorhat }); const H = g.H, B = this.sk.bones;
    for (let k = 0; k < FN; k++) { const i = k * 4, x = g.D[i], y = g.D[i + 1], z = g.D[i + 2], w = g.D[i + 3], e = B[k].matrixWorld.elements, h = H[k], X = g.X[k]; e[0] = 1 - 2 * (y * y + z * z); e[1] = 2 * (x * y + z * w); e[2] = 2 * (x * z - y * w); e[4] = 2 * (x * y - z * w); e[5] = 1 - 2 * (x * x + z * z); e[6] = 2 * (y * z + x * w); e[8] = 2 * (x * z + y * w); e[9] = 2 * (y * z - x * w); e[10] = 1 - 2 * (x * x + y * y); for (let a = 0; a < 3; a++) e[12 + a] = X[a] - e[a] * h[0] - e[4 + a] * h[1] - e[8 + a] * h[2]; }
    this.L.intensity = (this.ctx.uniforms?.night?.value || 0) * 60; if (g.auftritt) { this.tritt?.(g.auftritt - 1); g.auftritt = 0; }
  }
  // Höhe des Körpers: gemittelt über gut einen Schritt vor und hinter der Person, h(d) = Boden d Meter voraus
  hoehe(dt, h) {
    if (this.flug(dt, h)) return; const P = this.P, m = h(0), vor = clamp(P.v * 0.14, -0.5, 0.7); let s = 0, w = 0; for (let i = -4; i < 5; i++) { const g = 5 - Math.abs(i), d = i * 0.15 + vor, q = d ? h(d) : m; if (Math.abs(q - m) < 0.22 + Math.abs(d) * 0.9) { s += q * g; w += g; } } const z = w ? s / w : m;
    if (m < P.y - 0.7) { P.y = Math.max(m, P.y - 6 * dt); this.vy = 0; } else feder2(this, P, z, dt);
  }
  // Absprung, Flugbahn mit Schwerkraft und Landung
  flug(dt, h) {
    const g = this.g, q = g.sp, P = this.P; if (!q) return false; if (q.ab) { q.ab = false; q.luft = true; this.fy = G9 * q.T / 2; this.vy = 0; } if (!q.luft) return false;
    P.y += this.fy * dt - G9 * dt * dt / 2; this.fy -= G9 * dt; const m = h(0); if (P.y > m) return true; P.y = m; if (this.fy > 0) return true; g.gelandet(Math.abs(P.v)); this.vy = 0; this.plumps?.(); return true;
  }
  weg() { this.aus = true; super.weg(); this.sk.dispose(); this.mat.map?.dispose(); this.mat.dispose(); }
}

/* Steuerung zu Fuß: Laufrichtung nach der Kamera, Tempo weich, eigene Hindernisse und Wegführung */
export class ZuFuss {
  // w: { P, cam, city, keys, joy, pad, solids, movers, toast, selbst, stopp, ton, art }
  constructor(w) { this.w = w; this.lauf = 0; this.steckt = 0; this.wart = 0; this.seite = 0; import('./raster.js').then(m => { this.gaenge = m.GAENGE?.flatMap(([, ...p]) => p.slice(1).map((b, i) => [...p[i], ...b])); }).catch(() => {}); }
  start(figur) {
    const { P, city, ton } = this.w; this.f = figur; figur.P = P; P.pit = P.lean = 0; P.pedal = P.brake = false; P.gas = 0; P.blick = P.blickH = P.steig = P.beschl = 0; this.steckt = 0;
    figur.boden = (x, z) => { const b = city.onBridge, h = this.schacht(() => city.ride(x, z, P.y + 0.35)); city.onBridge = b; return h < P.y - 0.9 || h > P.y + 1.2 ? P.y : Math.max(h, this.stufe(x, z, h)); }; figur.tritt = () => ton.schritt(P.surf, Math.abs(P.v)); if (this.zu(P.x, P.z)) this.frei(); figur.plumps = () => ton.schritt(P.surf, 4.5); this.knopf(true); this.hop = 0;
  }
  // Knopf Springen am Handy (Platz der Bremse) und die Zeilen in der Hilfe. Per Programm, damit index.html unberührt bleibt
  knopf(an) {
    let b = document.getElementById('bHop'); if (!b && an) {
      const pad = document.getElementById('pad'); if (!pad) return; b = document.createElement('button'); b.id = 'bHop'; b.setAttribute('aria-label', 'Springen'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20h14M12 16V4M7 9l5-5 5 5"/></svg>Springen'; 
      const los = () => { this.hk = false; b.style.background = ''; }; b.addEventListener('pointerdown', e => { e.preventDefault(); this.hk = true; this.hop = 0.5; b.style.background = 'rgba(28,69,135,.75)'; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture']) b.addEventListener(n, los); pad.append(b);
      for (const d of document.querySelectorAll('details')) if (d.querySelector('summary')?.textContent === 'Zu Fuß') for (const [k, t, x] of [['.nurT', 'Springen', 'antippen, auch beim Gehen und Rennen']]) { const l = d.querySelector('dl' + k); if (l) { const a = document.createElement('dt'), c = document.createElement('dd'); a.textContent = t; c.textContent = x; l.append(a, c); } }
    }
    if (b) { b.style.display = an ? '' : 'none'; if (!an) this.hk = false; }
  }
  // Springen: einmal je Druck, ein etwas zu früher Druck zählt noch bei der Landung
  sprung(dt) {
    const { P, keys } = this.w, g = this.f?.g, d = !!(keys.Space || this.hk || stick.Space > .5); if (d && !this.hd) { this.hop = 0.5; } this.hd = d; if (!g) return; this.hop -= dt;
    if (this.hop > 0 && !g.sp && P.surf !== 'water' && P.v > -0.3 && g.springe(P.v, P.v > 0.8 ? 0.36 + Math.min(0.1, P.v * 0.02) : 0.36)) this.hop = 0;
  }
  // Oberkante der gebauten Treppenstufe (Paket wege, street.js) an einem Punkt, sonst h. Der Boden darunter ist nur eine Rampe
  stufe(x, z, h) {
    const { P, street } = this.w; if (!street?.ch) return h;
    if (!this.st || Math.abs(P.x - this.sx) > 1.5 || Math.abs(P.z - this.sy) > 1.5 || street.ch.size !== this.sn) { this.sx = P.x; this.sy = P.z; this.sn = street.ch.size; this.st = []; for (const c of street.ch.values()) { const L = c.L.stufe; if (!L || Math.abs(c.x - x) > 300 || Math.abs(c.z - z) > 300) continue; for (let i = 0; i < L.length; i += 16) { const w = Math.hypot(L[i + 6], L[i + 8]) / 2 + 3; if (Math.abs(L[i + 9] - P.x) < w && Math.abs(L[i + 11] - P.z) < w) this.st.push([L[i], L[i + 2], L[i + 6], L[i + 8], L[i + 9], L[i + 10], L[i + 11]]); } } }
    for (const s of this.st) { const u = x - s[4], v = z - s[6]; if (s[5] > h && s[5] < h + 0.6 && Math.abs(u * s[0] + v * s[1]) <= (s[0] * s[0] + s[1] * s[1]) / 2 && Math.abs(u * s[2] + v * s[3]) <= (s[2] * s[2] + s[3] * s[3]) / 2) h = s[5]; } return h;
  }
  ende() { const { P, art } = this.w; P.blick = P.steig = P.beschl = 0; art.auge = [...art.auge0]; if (this.f?.g) this.f.g.sp = null; this.knopf(false); this.f = null; }
  // In begehbaren Gängen (GAENGE in raster.js, Paket ladennah) stehen die Wände schräg zum Raster: 2,5 m neben der Mitte, davor bleibt Platz für die Schultern
  wand(x, z) { const G = this.gaenge; if (!G) return false; let q = false; for (const [a, b, c, d] of G) { const u = c - a, v = d - b, t = ((x - a) * u + (z - b) * v) / (u * u + v * v), e = Math.hypot(x - a - u * clamp(t, 0, 1), z - b - v * clamp(t, 0, 1)); if (e < 2.2) return false; if (e < 4 && t > 0 && t < 1) q = true; } return q && this.w.city.raw(x, z) >= 128; }
  zu(x, z) { const { P, city } = this.w; if (city.onBridge && P.y - city.terrain(x, z) > 1.2) return false; /* am Brückenende stehen wieder Häuser im Weg */ if (this.wand(x, z)) return true; for (const [a, b] of [[0, 0], [0.24, 0], [-0.24, 0], [0, 0.24], [0, -0.24]]) if (city.rawP(P, x + a, z + b) === 255) return true; return false; }
  frei() { const { P, city } = this.w; for (let r = 0.5; r < 40; r += 0.5) for (let i = 0; i < 16; i++) { const a = i * PI / 8, x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r; if (!this.zu(x, z) && city.rawP(P, x, z) >= 0 && city.surface(x, z) !== 'water') { P.x = x; P.z = z; P.y = city.ride(x, z, P.y); return; } } }
  // gewünschte Richtung (Welt) und Tempo aus Tasten, Stick oder Steuergerät
  wunsch() {
    const { P, cam, keys: k, joy, pad } = this.w; let x = 0, y = 0, m = 0, r = k.ShiftLeft || k.ShiftRight; if (k.KeyW || k.ArrowUp) y++; if (k.KeyS || k.ArrowDown) y--; if (k.KeyA || k.ArrowLeft) x--; if (k.KeyD || k.ArrowRight) x++; if (x || y) m = 0.5;
    if (joy.on) { const l = Math.hypot(joy.x, joy.y); if (l > 0.14) { x = joy.x; y = -joy.y; m = clamp((l - 0.14) / 0.8, 0, 1); } } if (!m) { const a = stick.KeyD - stick.KeyA, b = stick.KeyW - stick.KeyS; if (a || b) { x = a; y = b; m = Math.min(1, Math.hypot(a, b)); } } r ||= stick.ShiftLeft > 0.3;
    r ||= pad.th || pad.fest; if (r && !m && (pad.th || pad.fest)) { y = 1; m = 1; } // der Knopf allein läuft geradeaus
    return { m, r, x, y, w: Math.atan2(-x, y), tempo: !m ? 0 : r ? 5.3 : m <= 0.6 ? 0.55 + m * 1.8 : 1.63 + (m - 0.6) / 0.4 * 1.75 };
  }
  // Wer auf einer Treppe zur Unterführung springt, bleibt in der Flugzeit im Schacht, auch wenn die Stufen darunter schnell abfallen. Sonst gilt die Decke darüber als Boden
  schacht(tu) {
    const { P, city } = this.w, T = city.tunnel; if (!T?.t) return tu(); const im = !!city.imTunnel(P); this.tu = this.f?.g.sp?.luft ? this.tu || im : im; if (!this.tu || !this.f?.g.sp) return tu();
    const L = T.t.map(o => o.t).filter(t => t.ks), S = L.map(t => t.s); for (const t of L) t.s = 9; if (city.tuM) city.tuM.x = NaN; try { return tu(); } finally { L.forEach((t, i) => { t.s = S[i]; }); }
  }
  // Höhe an einer Stelle. An Tunneleinfahrten steht zwischen Rampe und Röhre stellenweise ein wenige Zentimeter schmaler Streifen Gelände, der zählt nicht als Wand
  spalt(x, z, u, w) { const { P, city } = this.w, h = city.ride(x, z, P.y + 0.1); if (h - P.y < 0.45) return h; const b = city.onBridge, q = city.ride(x + u * 0.15, z + w * 0.15, P.y + 0.1); if (q < h - 0.4) return q; city.onBridge = b; return h; }
  geh(dt, auto, route) { this.schacht(() => this.gang(dt, auto, route)); }
  gang(dt, auto, route) {
    const { P, cam, city, solids, movers } = this.w, W = this.wunsch(), ich = P.view === 'first'; if (auto && W.m && !this.w.pad.fest) { this.w.selbst(false); auto = false; } let soll = W.tempo, dreh = 0, rate = 0, z = null; const v0 = P.v, y0 = P.yaw; cam.idle = 0; this.sprung(dt); const flug = !!this.f?.g.sp?.luft;
    if (auto && route) { z = this.folge(dt, route); if (!z) return; soll = Math.min(this.w.pad.fest || this.w.keys.ShiftLeft ? 5 : 1.5, z.v); dreh = winkel(z.w - P.yaw); }
    else if (W.m) { if (ich) { dreh = 0; if (Math.abs(W.x) > 0.12) rate = -W.x * 2.1; if (Math.abs(W.y) < 0.2) soll = 0; else if (W.y < 0) soll = -Math.min(1.1, soll); } else dreh = winkel(cam.yaw + W.w); }
    // drehen: im Stand flink, im Lauf in der Kurve. Bei großen Winkeln erst langsamer werden
    const v = Math.abs(P.v), md = Math.min(5, 7.5 / Math.max(0.6, v * 0.75)); if (!rate) rate = clamp(dreh * 6, -md, md); this.rate = (this.rate || 0) + (rate - (this.rate || 0)) * (1 - Math.exp(-dt * 11)); const dy = this.rate * dt * (flug ? 0.35 : 1); P.yaw += dy; if (!ich || auto) { cam.yaw -= dy; } else if (v > 0.2) { const k = cam.yaw * (1 - Math.exp(-dt * 6)); P.yaw += k; cam.yaw -= k; } // in der Ich Sicht geht es dorthin, wohin man schaut
    if (Math.abs(dreh) > 0.9) soll *= clamp(1.75 - Math.abs(dreh) * 0.75, 0.12, 1); const st = P.steig || 0; soll *= 1 - clamp(Math.abs(st) - 0.06, 0, 0.5) * (st > 0 ? 1.1 : 0.7);
    // Kamera zieht sanft hinter die Figur, außer man geht auf sie zu oder schaut sich um
    this.um = this.w.zieht?.() ? 1.2 : Math.max(0, (this.um || 0) - dt); if (!ich && v > 0.4 && !this.um) { const c = winkel(cam.yaw), a = Math.abs(c); if (auto || a < 2.2) cam.yaw = c * Math.exp(-dt * (auto ? 1.1 : 0.55 + v * 0.08)); }
    if (P.surf === 'water') soll = clamp(soll, -0.8, 0.8); const hoch = Math.abs(soll) > v, a = hoch ? (v < 1.4 ? 2.6 : 2.1) : v > 2.5 ? 5 : 3.6; { const q = flug ? 0.25 : 1; P.v += clamp(soll - P.v, -a * dt * q, a * dt * q); } if (!soll && Math.abs(P.v) < 0.04) P.v = 0;
    // Weg mit Hindernissen: gleiten statt hängen
    const X0 = P.x, Z0 = P.z, l = P.v * dt; let nx = X0 - Math.sin(P.yaw) * l, nz = Z0 - Math.cos(P.yaw) * l; city.ride(P.x, P.z, P.y); const onB = city.onBridge, drin = this.zu(X0, Z0) || onB && P.y - city.ride(X0, Z0, P.y) > 0.8, nass = (x, y) => !onB && !auto && P.surf !== 'water' && city.surface(x, y) === 'water', steil = (x, y) => { if (auto) return false; const u = x - X0, w = y - Z0, d = Math.hypot(u, w); if (d < 1e-5) return false; const h = this.spalt(x + u / d * 0.42, y + w / d * 0.42, u / d, w / d), h0 = this.spalt(x, y, u / d, w / d); city.onBridge = onB; return h - P.y > (flug ? 0.5 : 0.85) || h0 - P.y > (flug ? 0.15 : 0.45); }, /* Stützmauern und Böschungskanten steigt niemand hoch */ sturz = (x, y) => { if (!flug || !this.tu) return false; const a = city.tunnel.at(X0, Z0), q = city.tunnel.at(x, y); return !!(a?.tr && q && !q.tr && P.y + 1.6 > q.y + q.h); }, /* im Sprung gegen den Sturz der Unterführung */ zu = (x, y) => this.zu(x, y) || sturz(x, y) || nass(x, y) || steil(x, y) || onB && P.y - city.ride(x, y, P.y) > 0.8;
    if (l && !drin && zu(nx, nz)) { let gut = false; const a0 = Math.atan2(nx - X0, nz - Z0), L = Math.abs(l); for (const d of [0.25, -0.25, 0.55, -0.55, 0.9, -0.9, 1.25, -1.25, 1.5, -1.5]) { const q = L * Math.cos(d), x = X0 + Math.sin(a0 + d) * q, y = Z0 + Math.cos(a0 + d) * q; if (!zu(x, y)) { nx = x; nz = y; gut = true; break; } } if (!gut) { nx = X0; nz = Z0; } }
    city.onBridge = onB; const S = solids(1.8).concat(movers()), r0 = 0.26; if (this.f?.g.sp && !drin && !auto) { const s = -Math.sin(P.yaw), c = -Math.cos(P.yaw), q = Math.min(0.02, dt * 1.2); if (this.zu(nx + s * 0.3, nz + c * 0.3) && !zu(nx - s * q, nz - c * q)) { nx -= s * q; nz -= c * q; } } /* beim Springen etwas Abstand zur Wand, sonst steckt der Kopf darin */ for (const o of S) { const u = nx - o.x, w = nz - o.z, r = o.r + r0 - (o.r < 0.5 ? 0.06 : 0), d = Math.hypot(u, w); if (d < r && d > 1e-4) { const x = o.x + u / d * r, y = o.z + w / d * r, q = Math.min(1, 6 * dt / Math.max(1e-3, r - d)); const X = lerp(nx, x, Math.max(q, 0.3)), Y = lerp(nz, y, Math.max(q, 0.3)); if (!zu(X, Y)) { nx = X; nz = Y; } } }
    const T = city.T; nx = clamp(nx, T.x0 + 30, T.x0 + (T.nx - 1) * T.g - 30); nz = clamp(nz, T.z0 + 30, T.z0 + (T.nz - 1) * T.g - 30); const weg = Math.hypot(nx - X0, nz - Z0); if (l && weg < Math.abs(l) * 0.7) P.v = Math.sign(P.v) * Math.max(weg / dt, Math.abs(P.v) - 9 * dt); if (this.f && dt) { const k = l ? Math.min(1, weg / Math.abs(l)) : 1; this.f.k += (k - this.f.k) * (1 - Math.exp(-dt * 12)); } /* die Beine laufen nur so schnell, wie es wirklich vorangeht */ P.x = nx; P.z = nz; P.dist += weg;
    // Höhe: die Figur folgt dem Boden weich, die Füße tasten selbst
    const vz = Math.sign(P.v || 1), h = this.spalt(nx, nz, -Math.sin(P.yaw) * vz, -Math.cos(P.yaw) * vz), bN = city.onBridge; this.stufe(nx, nz, h); this.f?.hoehe(dt, d => { if (!d) return this.stufe(nx, nz, h); const x = nx - Math.sin(P.yaw) * d, z = nz - Math.cos(P.yaw) * d; return this.stufe(x, z, city.ride(x, z, P.y + 0.1 + Math.abs(d) * 0.5)); }); city.onBridge = bN; /* auf Treppen trägt die Stufe, nicht die Rampe darunter */ const sx = -Math.sin(P.yaw) * 0.45, sz = -Math.cos(P.yaw) * 0.45, g = (city.ride(nx + sx, nz + sz, P.y + 0.45) - city.ride(nx - sx, nz - sz, P.y + 0.45)) / 0.9; city.onBridge = bN; if (!this.f) P.y = lerp(P.y, h, 1 - Math.exp(-dt * 11));
    P.steig = lerp(P.steig || 0, clamp(g * Math.sign(P.v || 1), -0.8, 0.8), 1 - Math.exp(-dt * 6)); P.beschl = dt ? lerp(P.beschl || 0, clamp((P.v - v0) / dt, -6, 6), 1 - Math.exp(-dt * 10)) : 0; P.surf = city.imTunnel(P) ? 'asphalt' : city.surface(P.x, P.z); P.pit = 0; P.lean = 0; P.steer = 0; P.cad = 0; P.blick = winkel(cam.yaw); P.vorhat = dreh; P.blickH = cam.pitch * 0.5;
    if (this.f && ich) { const G = this.f.g, A = this.w.art.auge, k = 1 - Math.exp(-dt * 10), H = G.H[5][1] + 0.09; this.ab = lerp(this.ab || 0, G.r[1] - G.H[0][1], k); A[0] = H + clamp(this.ab, -0.35, 0.05) * 0.8; A[1] = -0.1; A[2] = lerp(A[2], G.r[0] * -0.4, k); }
  }
  // Kamera: vor Hindernissen sofort heran, danach nur langsam wieder zurück, damit sie an engen Stellen nicht pumpt
  naehe(d, dt) { d = Math.max(1.15, d); const a = this.kd ?? d; this.kz = d < a ? 0.5 : Math.max(0, (this.kz || 0) - dt); return this.kd = d < a ? d : this.kz ? a : a + (d - a) * (1 - Math.exp(-dt * 1.8)); }
  bahn(x, z) { return this.w.city.raw(x, z) === 1; } // 1 ist die Straße, 12 sind Höfe und Wege aus Asphalt
  // Führt der Weg längs auf der Fahrbahn, daneben den Gehweg suchen. Liefert den Abstand zur Mitte, rechts positiv
  // Mauern und Zäune im Umkreis, die der Person im Weg stehen
  // Letzter Versuch, einmal je Hänger: Umweg im Umkreis von 40 m, auch um lange Zäune und von einer Brücke hinunter. Die Höhe wird von Zelle zu Zelle mitgeführt
  weit(mitte, X, len) {
    const { P, city } = this.w, D = 0.5, N = 80, B = 2 * N + 1, onB = city.onBridge, y0 = P.y, K = new Float32Array(B * B).fill(1e9), Y = new Float32Array(B * B), her = new Int32Array(B * B).fill(-1), sperr = new Uint8Array(B * B);
    const ort = i => [P.x + (i % B - N) * D, P.z + (Math.floor(i / B) - N) * D], in_ = v => v >= 0 && v < B;
    const kreis = (x, z, r) => { const u = (x - P.x) / D + N, w = (z - P.z) / D + N, q = r / D; for (let b = Math.ceil(w - q); b <= w + q; b++) for (let a = Math.ceil(u - q); a <= u + q; a++) if (in_(a) && in_(b) && (a - u) ** 2 + (b - w) ** 2 < q * q) sperr[b * B + a] = 1; };
    for (const o of this.w.solids(42)) kreis(o.x, o.z, o.r + 0.22); for (const m of this.zaun(42, true)) { const l = Math.hypot(m[2] - m[0], m[3] - m[1]), n = Math.max(1, Math.ceil(l / 0.2)); for (let i = 0; i <= n; i++) kreis(lerp(m[0], m[2], i / n), lerp(m[1], m[3], i / n), 0.4); }
    const ziele = new Set(); for (let s = X + 2; s < Math.min(X + 60, len); s += 0.5) { const m = mitte(s), a = Math.round((m[0] - P.x) / D) + N, b = Math.round((m[1] - P.z) / D) + N; if (in_(a) && in_(b)) ziele.add(b * B + a); }
    const S = N * B + N, F = [[S]]; K[S] = 0; Y[S] = y0; let fund = -1; // Fächer nach Entfernung statt sortierter Liste
    for (let f = 0; f < F.length && fund < 0; f++) for (let e = 0; F[f] && e < F[f].length; e++) {
      const c = F[f][e]; if (Math.floor(K[c] * 2) < f) continue; const cx = c % B, cy = (c - cx) / B, y = Y[c], w = c === S ? 3 : 1; if (c !== S && ziele.has(c)) { const [x, z] = ort(c); if (Math.abs(y - city.terrain(x, z)) < 0.8) { fund = c; break; } }
      for (let u = -w; u <= w; u++) for (let v = -w; v <= w; v++) { const a = cx + u, b = cy + v, i = b * B + a, k = K[c] + Math.hypot(u, v); if (!u && !v || !in_(a) || !in_(b) || sperr[i] || k > K[i] - 1e-4) continue; if (w > 1) { const n = Math.max(Math.abs(u), Math.abs(v)); let q = 0; for (let j = 1; j < n; j++) q += sperr[(cy + Math.round(v * j / n)) * B + cx + Math.round(u * j / n)]; if (q && n > 1 && !(n === 2 && Math.hypot(u, v) < 2.1 && !this.zaun(2).length)) continue; } const [x, z] = ort(i), h = city.ride(x, z, y + 0.2); if (Math.abs(h - y) > 0.45 * Math.hypot(u, v)) continue; P.y = y; const zu = this.zu(x, z); P.y = y0; if (zu) { sperr[i] = h > city.terrain(x, z) + 0.8 ? 0 : 1; continue; } K[i] = k; Y[i] = h; her[i] = c; (F[Math.floor(k * 2)] ||= []).push(i); }
    }
    city.onBridge = onB; if (fund < 0) return false; const W = []; for (let i = fund, l = 0, r = 0; i !== S; i = her[i]) { const q = her[i] - i; if (q !== r || l > 5) { W.unshift([...ort(i), 5]); l = 0; r = q; } l++; }
    this.zw = [...W[0].slice(0, 2), 5, W.slice(1).map(q => q.slice(0, 2))]; this.lang = 8 + K[fund] * D * 1.6; return true;
  }
  zaun(r, fern) {
    const { P, street, city } = this.w, o = []; if (city.imTunnel(P)) return o; for (const c of street?.ch?.values() || []) { if (Math.abs(c.x - P.x) > 256 + r || Math.abs(c.z - P.z) > 256 + r) continue; for (const m of c.mur || []) if (Math.min(m[0], m[2]) < P.x + r && Math.max(m[0], m[2]) > P.x - r && Math.min(m[1], m[3]) < P.z + r && Math.max(m[1], m[3]) > P.z - r && (fern ? city.terrain((m[0] + m[2]) / 2, (m[1] + m[3]) / 2) : P.y) < Math.max(m[4], m[5]) - 0.2) o.push(m); } return o;
  }
  // Straßenseite vorausplanen: alle 4 m messen, wo links und rechts ein Gehweg beginnt, und die Seite nehmen, auf der über rund 130 m am wenigsten Fahrbahn und Queren nötig ist
  seiteWahl(mitte, X, len) {
    const { P, city } = this.w, H = (x, z) => city.terrain(x, z), S = this.sta, i0 = Math.max(0, Math.floor((X + 2) / 4)), i1 = Math.min(Math.floor((len - 0.5) / 4), i0 + 32); let neu = 0;
    for (let i = i0; i <= i1 && neu < 9; i++) {
      if (S.has(i)) continue; const p = mitte(i * 4), r = [0, 0, 0, 0]; if (city.raw(p[0], p[1]) < 0) break; neu++; S.set(i, r); if (!this.bahn(p[0], p[1])) continue; const h = H(p[0], p[1]);
      for (const k of [0, 1]) { const m = k ? -1 : 1, ort = o => [p[0] - p[3] * o * m, p[1] + p[2] * o * m]; r[k] = 99; let l = 0; for (let o = 0.5; o < 13; o += 0.5) { const [x, z] = ort(o); if (this.zu(x, z)) break; if (this.bahn(x, z)) { l = o; continue; } const [a, b] = ort(o + 0.35); if (city.raw(x, z) >= 0 && !this.bahn(a, b) && !this.zu(a, b) && Math.abs(H(x, z) - h) < 1) { r[k] = o; break; } } r[k + 2] = Math.max(0, l - 0.5); }
    }
    const quer = r => 8 + Math.min(14, r[0] + r[1] > 60 ? 10 : r[0] + r[1]), I = []; for (let i = i0; i <= i1 && S.has(i); i++) I.push(S.get(i)); if (!I.length) return this.plan || 0;
    const p = mitte(len - 0.5), q = this.R.ziel, t = q && i0 + I.length > i1 && i1 * 4 + 4 >= len - 0.5 ? -(q[0] - p[0]) * p[3] + (q[1] - p[1]) * p[2] : 0; let A = t > 2 ? 0 : t < -2 ? quer(I[I.length - 1]) : 0, B = t < -2 ? 0 : t > 2 ? quer(I[I.length - 1]) : 0, w = 0; // von hinten: Kosten rechts und links, am Ende auf der Seite des Ziels
    for (let i = I.length - 1; i >= 0; i--) { const r = I[i], frei = !r[0] && !r[1], c = frei ? 0 : quer(r), a = (r[0] > 60 ? 4 : 0) + A, b = (r[1] > 60 ? 4 : 0) + B; A = Math.min(a, b + c); B = Math.min(b, a + c); if (!i) w = this.plan > 0 ? (b + c < a - 0.5 ? -1 : 1) : this.plan < 0 ? (a + c < b - 0.5 ? 1 : -1) : a <= b ? 1 : -1; }
    return w;
  }
  neben(mitte, X, len) {
    const H = (x, z) => this.w.city.terrain(x, z), tu = this.w.city.imTunnel(this.w.P) ? null : this.w.city.tunnel, faellt = o => { if (tu?.at) for (let s = 0; s < 13; s++) { const [x, z] = da(s, o), q = tu.at(x, z, 0.6); if (q && H(x, z) < q.y + (q.s || 2.6) + 0.05) return true; } return false; }, /* neben der Straße in die Unterführung darunter */ Z = this.zaun(18), quer = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1]; for (const m of Z) { const ux = m[2] - m[0], uz = m[3] - m[1], k = dx * uz - dz * ux; if (Math.abs(k) < 1e-6) continue; const ax = m[0] - a[0], az = m[1] - a[1], t = (ax * uz - az * ux) / k, s = (ax * dz - az * dx) / k; if (t > 0 && t < 1 && s >= 0 && s <= 1) return true; } return false; }, da = (s, o) => { const p = mitte(X + s); return [p[0] - p[3] * o, p[1] + p[2] * o]; }, gesperrt = o => Z.length && [1, 4, 7, 10].some(s => s < 10 && quer(da(s, o), da(s + 3, o)) || quer(da(s, o - 0.34), da(s, o + 0.34))) || Z.length && [4, 7, 10].some(s => quer(da(s, 0), da(s, o))) && !(quer(da(1, 0), da(1, o)) && Math.sign(this.sz) === Math.sign(o)); /* nicht hinter eine Mauer geraten, die sich zwischen Weg und Gehweg schiebt */
    let n = 0; for (let s = -4; s <= 20; s += 4) { const p = mitte(X + s); if (this.bahn(p[0], p[1])) n++; } if (n < 6) { this.plan = 0; return 0; } if (len - X < 4) return this.sz;
    const plan = this.plan = this.seiteWahl(mitte, X, len); let best = 0, k = 1e9, zaun = false; for (const m of plan ? [plan, -plan] : [1, -1]) { if (plan && m !== plan && (best || !zaun)) break; for (let o = 1; o < 14; o += 0.5) {
      const c = o + (plan ? 0 : this.sz ? (Math.sign(this.sz) === m ? 0 : 8) : m < 0 ? 1.5 : 0); if (c >= k) break; let f = 0, eng = 0;
      for (const s of [1, 4, 7, 10]) { const p = mitte(X + s); let q = Math.abs(H(p[0] - p[3] * o * m, p[1] + p[2] * o * m) - H(p[0], p[1])) > 1 ? 1 : 0; /* nicht in den Einschnitt einer Unterführung hinab */ for (const e of [o, o + 0.6]) { const x = p[0] - p[3] * e * m, z = p[1] + p[2] * e * m; if (this.w.city.raw(x, z) < 0 || this.bahn(x, z) || this.zu(x, z)) q = 1; } for (let e = 0.5; e < o && !q; e += 0.5) if (this.zu(p[0] - p[3] * e * m, p[1] + p[2] * e * m)) q = 1; if (!q) f++; else { const e = o + 0.3, x = p[0] - p[3] * e * m, z = p[1] + p[2] * e * m; let r = Math.abs(H(x, z) - H(p[0], p[1])) > 1 || this.w.city.raw(x, z) < 0 || this.bahn(x, z) || this.zu(x, z); for (let e = 0.5; e < o && !r; e += 0.5) r = this.zu(p[0] - p[3] * e * m, p[1] + p[2] * e * m); if (!r) eng++; } }
      const sperr = () => { const q = gesperrt((o + 0.35) * m) || faellt((o + 0.35) * m); zaun ||= q; return q; }; // Zaun quer über den Streifen
      if (f >= 3 && !sperr()) { let r = 0; for (const s of [1, 4, 7, 10]) { const p = mitte(X + s), e = o + 1.15, x = p[0] - p[3] * e * m, z = p[1] + p[2] * e * m; if (!this.bahn(x, z) && !this.zu(x, z) && Math.abs(H(x, z) - H(p[0], p[1])) < 1) r++; } k = c; best = (o + (r > 2 && !gesperrt((o + 0.75) * m) ? 0.75 : 0.4)) * m; /* wo Platz ist, Abstand zum Bordstein */ } else if (f + eng >= 3 && c + 2.5 < k && !sperr()) { k = c + 2.5; best = (o + 0.3) * m; } /* schmaler Gehweg, nur 1 m bis zur Hauswand */
    } }
    if (!best && plan && !zaun) { let e = 99; for (const s of [2, 6, 10]) { const r = this.sta.get(Math.floor((X + s) / 4)); if (r && (r[0] || r[1])) e = Math.min(e, r[plan > 0 ? 2 : 3]); } if (e < 99) return Math.max(0.5, e) * plan; } // Lücke im Gehweg: am Fahrbahnrand weiter statt zweimal queren
    return best || (n > 6 && !(this.sz && (gesperrt(this.sz) || faellt(this.sz))) ? this.sz || 0 : 0); // an Einmündungen auf der gewählten Seite bleiben
  }
  // Rote Ampel: am Fahrbahnrand warten, bis die Autos lange genug Rot haben, um hinüber zu kommen
  rot(dt, at, X) {
    const { P, city, zeit } = this.w; if (city.imTunnel(P) || city.onBridge) return false; const bahn = (x, z) => this.bahn(x, z);
    if (bahn(P.x, P.z)) { this.gw = 0; return false; } let s = 0, p = null; for (; s < 1.7; s += 0.3) { p = at(X + s); if (bahn(p[0], p[1])) break; } if (s >= 1.7) return false;
    let b = 0; while (b < 24 && (q => bahn(q[0], q[1]))(at(X + s + b))) b += 0.6; if (b < 2.4) return false; let g = 15, a = null;
    for (const l of SIGNALS.values()) for (const q of l) { const m = q[4] < 100 ? Math.hypot(q[0] - p[0], q[1] - p[1]) : 99; if (m < g && Math.abs(q[2] * p[2] + q[3] * p[3]) < 0.7) { g = m; a = q; } }
    if (!a) return false; const t = zeit(), v = this.w.keys.ShiftLeft || this.w.pad.fest ? 4 : 1.4, frei = signalRed(a[4], t - 1) && signalRed(a[4], t + Math.min(13, (b + s) / v)); if (frei) { this.gw = 0; return false; } return (this.gw = (this.gw || 0) + dt) < 70;
  }
  // dem gefundenen Weg folgen, Autos vorbeilassen, um Menschen und Pfosten herum
  folge(dt, R) {
    const { P, movers, solids, city } = this.w, p = R.pts; if (this.R !== R) { this.R = R; this.i = 0; this.steckt = this.mal = this.zn = 0; this.fest = null; this.sz = this.sv = this.nt = this.wart = this.um = 0; this.zw = null; this.sta = new Map(); this.plan = 0; let d = 1e9; for (let i = 0; i < p.length; i++) { const e = Math.hypot(p[i][0] - P.x, p[i][1] - P.z); if (e < d) { d = e; this.i = Math.max(0, i - 1); } } this.best = -1; { const a = p[this.i], c = p[Math.min(p.length - 1, this.i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, q = (-(P.x - a[0]) * (c[1] - a[1]) + (P.z - a[1]) * (c[0] - a[0])) / l; if (Math.abs(q) > 1 && Math.abs(q) < 9 && !this.bahn(P.x, P.z) && this.bahn((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)) { this.sv = this.sz = q; this.plan = Math.sign(q); } } /* auf dem Gehweg losgehen, nicht erst zur Fahrbahnmitte */ }
    let b = 1e9, X = 0; { const i0 = this.i, q = []; for (let i = i0; i < Math.min(p.length - 1, i0 + 12); i++) { const a = p[i], c = p[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz) || 1; let e = 1e9, x = 0; for (const o of this.sv ? [0, this.sv] : [0]) { const u = P.x + dz / L * o, w = P.z - dx / L * o, t = clamp(((u - a[0]) * dx + (w - a[1]) * dz) / (L * L), 0, 1), d = Math.hypot(a[0] + dx * t - u, a[1] + dz * t - w) + (i - i0) * 0.05; if (d < e) { e = d; x = a[2] + t * (c[2] - a[2]); } } q.push([e, i, x]); if (e < b) { b = e; this.i = i; X = x; } }
      for (const [e, i, x] of q) if (i > this.i && e < Math.min(b + 0.4, 1) && x - X < 2 + 2.5 * Math.abs(this.sv)) { this.i = i; X = x; } } // an Innenecken gleich auf das nächste Stück, sonst liegt das Ziel hinter der Person und sie dreht sich im Kreis
    const mitte = s => { let i = this.i; while (i < p.length - 2 && p[i + 1][2] < s) i++; const a = p[i], c = p[i + 1], t = clamp((s - a[2]) / (c[2] - a[2] || 1), 0, 1), l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [lerp(a[0], c[0], t), lerp(a[1], c[1], t), (c[0] - a[0]) / l, (c[1] - a[1]) / l]; }, at = s => { const p = mitte(s); return [p[0] - p[3] * this.sv, p[1] + p[2] * this.sv, p[2], p[3]]; };
    if ((this.nt -= dt) <= 0) { this.nt = 0.4; this.sz = this.neben(mitte, X, R.len); } { const q = dt * (0.6 + Math.abs(P.v) * (this.sz * this.sv < 0 ? 0.9 : 0.5)); this.sv += clamp(this.sz - this.sv, -q, q); }
    if (R.len - X < 1.6) { this.w.stopp(R); return null; } if (X > this.best + 0.4) { this.best = X; this.steckt = 0; } else this.steckt += dt;
    if (this.steckt < 0.05) this.frist = 9; if (!this.zw) this.lang = 0; else if ((this.lang -= dt) > 0) this.steckt = Math.min(this.steckt, 8); if (this.steckt > (this.zw ? 18 : this.frist || 9)) { this.zw = null; this.frist = 9; /* ein Umweg darf zu Ende gehen */ this.mal = this.fest && Math.hypot(P.x - this.fest[0], P.z - this.fest[1]) < 9 ? this.mal + 1 : 0; this.fest = [P.x, P.z]; const O = solids(16); for (let s = X + 1 + 2 * this.mal; s < X + 13 + 2 * this.mal; s += 0.5) { const q = mitte(s); if (!this.zu(q[0], q[1]) && !O.some(o => Math.hypot(o.x - q[0], o.z - q[1]) < o.r + 0.24)) { P.x = q[0]; P.z = q[1]; P.y = city.ride(P.x, P.z, city.imTunnel(P) ? city.terrain(P.x, P.z) : P.y); break; } } this.steckt = 3; this.best = X; this.sv = this.sz = 0; this.nt = 5; } // festgelaufen: auf den Weg zurück
    let v = 9, nv = 1e9; this.um -= dt; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); for (const m of movers()) { const u = m.x - P.x, w = m.z - P.z, f = u * fx + w * fz, q = Math.abs(u * fz - w * fx); if (m.r > 0.5 && f > 0 && f < 3.2 + m.r && q < m.r + 0.5 && this.steckt < 6 && this.um <= 0) { v = 0; nv = Math.min(nv, f); } }
    if (v) this.wart = 0; else { if (!(Math.abs(nv - this.nv) < 0.2)) { this.nv = nv; this.wart = 0; } if ((this.wart += dt) > 1.5) this.um = 6; } // steht der Wagen, geht es um ihn herum
    this.w.stand(this.i); if (v && this.rot(dt, at, X)) { v = 0; this.steckt = 0; } const onB = city.onBridge, zu = (x, z) => { if (this.zu(x, z)) return true; if (!onB) return false; const h = city.ride(x, z, P.y); city.onBridge = onB; return P.y - h > 0.8; }, sicht = q => { const l = Math.hypot(q[0] - P.x, q[1] - P.z), n = Math.ceil(l / 0.4); for (let i = 1; i <= n; i++) if (zu(lerp(P.x, q[0], i / n), lerp(P.z, q[1], i / n))) return false; return true; }; const da = s => { const g = at(s); if (!zu(g[0], g[1])) return g; for (let o = 0.3; o < 3.4; o += 0.3) for (const m of [1, -1]) { const x = g[0] - g[3] * o * m, z = g[1] + g[2] * o * m; if (!zu(x, z) && sicht([x, z])) return [x, z, g[2], g[3]]; } return g; }; /* Wegpunkt liegt im Haus: daneben vorbei */ let vo = 1.3 + Math.abs(P.v) * 0.7, g = da(X + vo); while (vo > 0.3 && !sicht(g)) g = da(X + (vo -= 0.5)); if (vo <= 0.3 && this.sv && !sicht(g)) { this.sz = 0; this.nt = 4; } // nicht durch Hausecken abkürzen
    // festgelaufen zwischen Pfosten, Bänken oder Rädern: einen freien Umweg suchen, notfalls über einen Zwischenpunkt seitlich oder zurück
    if (this.zw && ((this.zw[2] -= dt) < 0 || Math.hypot(P.x - this.zw[0], P.z - this.zw[1]) < 0.42)) { const n = this.zw[2] < 0 && this.lang > 0 ? null : this.zw[3]; this.zw = n?.length ? [...n[0], 5, n.slice(1)] : null; if (!this.zw) { this.frist = Math.min(21, Math.max(9, this.steckt + 4)); if (this.steckt > 4) { this.sz = this.sv = 0; this.nt = 4; } } }
    if (!v || this.steckt < 0.05) this.zw = this.steckt < 0.05 && this.zw ? this.zw : null; else if (!this.zw && this.steckt > 1.6 && (this.zs = (this.zs || 0) - dt) <= 0) {
      this.zs = 0.5; this.zn = (this.zn || 0) + 1; if (this.zn === 5) { if (this.weit(mitte, X, R.len)) return { w: P.yaw, v: 0 }; this.frist = Math.min(this.frist, this.steckt + 1.5); /* kein Ausweg im Umkreis: nicht lange warten */ } const W0 = this.zn > 2 ? 16 : 9, O = solids(W0).concat(movers().filter(m => Math.hypot(m.x - P.x, m.z - P.z) < W0)), Z = this.zaun(W0), /* erst nah suchen, dann weiter */ nah = (m, x, z) => { const ux = m[2] - m[0], uz = m[3] - m[1], t = clamp(((x - m[0]) * ux + (z - m[1]) * uz) / (ux * ux + uz * uz || 1), 0, 1); return Math.hypot(m[0] + ux * t - x, m[1] + uz * t - z); }, klar = (a, b, c, d) => { const l = Math.hypot(c - a, d - b), n = Math.ceil(l / 0.3); for (let i = 1; i <= n; i++) { const x = lerp(a, c, i / n), z = lerp(b, d, i / n); if (zu(x, z)) return false; for (const o of O) { const e = Math.hypot(o.x - x, o.z - z), e0 = Math.hypot(o.x - a, o.z - b); if (e < o.r + 0.21 && e < e0 + 0.02 - 0.04 * (e0 < o.r + 0.24)) return false; } for (const m of Z) { const e = nah(m, x, z); if (e < 0.39 && e < nah(m, a, b) + 0.02) return false; } } return true; };
      const D = 0.45, N = this.zn > 2 ? 36 : 20, B = 2 * N + 1, K = new Float32Array(B * B).fill(1e9), her = new Int32Array(B * B).fill(-1), frei = new Int8Array(B * B), ort = i => [P.x + (i % B - N) * D, P.z + (Math.floor(i / B) - N) * D], ist = i => { if (!frei[i]) { const [x, z] = ort(i); frei[i] = !zu(x, z) && !O.some(o => Math.hypot(o.x - x, o.z - z) < o.r + 0.22) && !Z.some(m => nah(m, x, z) < 0.39) ? 1 : 2; } return frei[i] === 1; };
      const ziele = new Set(); for (const q of [3, 4, 5, 6, 7, 8]) { const m = mitte(X + q + Math.min(6, (this.zn - 1) * 1.5)); /* half der letzte Umweg nicht, weiter vorn ansetzen */ for (const e of [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.6, -2.6]) { const o = this.sv + e, u = Math.round((m[0] - m[3] * o - P.x) / D) + N, y = Math.round((m[1] + m[2] * o - P.z) / D) + N; if (u >= 0 && y >= 0 && u < B && y < B) ziele.add(y * B + u); } }
      const S = N * B + N, auf = [S]; K[S] = 0; let fund = -1; while (auf.length && fund < 0) { let n = 0; for (let i = 1; i < auf.length; i++) if (K[auf[i]] < K[auf[n]]) n = i; const c = auf[n]; auf[n] = auf[auf.length - 1]; auf.pop(); if (ziele.has(c) && c !== S) { fund = c; break; } const cx = c % B, cy = (c - cx) / B; const w = c === S ? 3 : 1; /* vom Standort aus weiter greifen, falls die Person schon in einer Hecke steht */ for (let u = -w; u <= w; u++) for (let y = -w; y <= w; y++) { const a = cx + u, b = cy + y, i = b * B + a; if ((!u && !y) || a < 0 || b < 0 || a >= B || b >= B || !ist(i) || c === S && !klar(P.x, P.z, ...ort(i))) continue; const k = K[c] + Math.hypot(u, y); if (k < K[i] - 1e-4) { if (K[i] > 1e8) auf.push(i); K[i] = k; her[i] = c; } } }
      if (fund >= 0) { const W = []; for (let i = fund; i !== S; i = her[i]) W.unshift(ort(i)); const w = []; let a = [P.x, P.z], i = 0; while (i < W.length) { let j = W.length - 1; while (j > i && !klar(...a, ...W[j])) j--; w.push(a = W[j]); i = j + 1; } this.zw = [...w[0], 5, w.slice(1)]; }
    }
    if (this.zw) { g = this.zw; v = Math.min(v, 0.8 + Math.hypot(P.x - g[0], P.z - g[1]) * 0.8); }
    let w = Math.atan2(P.x - g[0], P.z - g[1]); // seitlich ausweichen
    let aus = 0, nah = 2.6; for (const o of solids(3).concat(movers())) { const u = o.x - P.x, y = o.z - P.z, sx = -Math.sin(w), sz = -Math.cos(w), f = u * sx + y * sz, q = -u * sz + y * sx, r = o.r + 0.4; if (f > 0 && f < nah && Math.abs(q) < r && (o.r <= 0.5 || this.steckt > 1.5 || this.um > 0)) { nah = f; let s = Math.abs(q) < 0.05 ? this.seite || 1 : -Math.sign(q) || 1; const e = o.r + 0.3; const eng = s => [0, 0.8, 1.6].some(l => zu(o.x - sz * s * e + sx * l, o.z + sx * s * e + sz * l)); if (eng(s) && !eng(-s)) s = -s; /* nicht zwischen Hecke und Hauswand */ this.seite = s; aus = s * Math.atan2(r - Math.abs(q) * 0.5, Math.max(0.6, f)); } }
    if (this.zw) aus = 0; this.aus = lerp(this.aus || 0, aus, 1 - Math.exp(-dt * 6)); w -= this.aus; if (R.len - X < 4) v = Math.min(v, 0.5 + (R.len - X) * 0.3); return { w, v };
  }
}
/* ---------- Ende Zu Fuß ---------- */

/* ---------- Drohne: Modell, Flug und Kamera ---------- */
class Drohne extends Eigen {
  constructor(bike, ctx) {
    super(bike, ctx); bike.upper.visible = bike.limbs.visible = false; bike.root.position.set(0, 0, 0); const H = ['#c9ccce', 0.42, 0.1], D = ['#26292c', 0.55, 0.2], g = new GB();
    const k = new Blob().cap([0, 0.105, -0.13], [0, 0.11, 0.13], 0.062, 0.058, { s: [1.05, 0.72, 1], k: 0.03 }).cap([0, 0.118, -0.05], [0, 0.128, 0.1], 0.05, 0.05, { s: [1.05, 0.8, 1], k: 0.04 }); g.set(...H); k.mesh(g, 0.011);
    g.set(...D); g.box(0, 0.155, 0.05, 0.062, 0.03, 0.15, 0.01); g.box(0, 0.108, -0.186, 0.07, 0.03, 0.02, 0.008); g.set('#0c0d0e', 0.12); for (const s of [1, -1]) g.ball(s * 0.024, 0.11, -0.196, 0.0095, 1, 1, 0.5, 12); g.set('#9fd8ff', 0.3, 0, 3); g.box(0, 0.166, 0.128, 0.03, 0.005, 0.004, 0.001);
    this.N = []; for (const [x, z] of [[0.27, -0.23], [-0.27, -0.23], [0.24, 0.24], [-0.24, 0.24]]) { // Ausleger, Motoren, Füße, Lichter: vorn rot, hinten grün
      const s = Math.sign(x), y = z < 0 ? 0.125 : 0.15; g.set(...H); g.tube([s * 0.045, 0.11, z * 0.42], [x, y - 0.015, z], 0.02, 0.0145, 12); g.set(...D); g.tube([x, y - 0.035, z], [x, y + 0.02, z], 0.021, 0.0205, 16); g.tube([x, y - 0.03, z], [x, 0.004, z + 0.01], 0.0105, 0.007, 8); g.set(z < 0 ? '#ff3a2c' : '#39e07a', 0.3, 0, 5); g.ball(x, y - 0.043, z, 0.0095, 1, 0.7, 1, 10); this.N.push([x, y + 0.03, z, s * Math.sign(z)]);
    }
    g.set(...D); g.box(0, 0.068, -0.135, 0.02, 0.03, 0.02, 0.005); g.box(0, 0.045, -0.15, 0.05, 0.042, 0.045, 0.012); g.set('#08090a', 0.08); g.tube([0, 0.045, -0.172], [0, 0.045, -0.18], 0.0155, 0.0155, 18); this.mk(g);
    const p = new GB(); p.set('#303437', 0.5); for (const s of [1, -1]) { p.box(s * 0.062, 0, 0, 0.115, 0.003, 0.02, 0.001, [s * 0.2, 0, 0]); } p.set('#8b9094', 0.4, 0.6); p.tube([0, -0.006, 0], [0, 0.008, 0], 0.011, 0.009, 10); const pg = p.build();
    this.ps = this.N.map(n => { const m = new THREE.Mesh(pg, bike.mat); m.position.set(n[0], n[1], n[2]); this.R.add(m); this.meshes.push(m); return m; });
    // Schleier der drehenden Rotoren
    this.sm = new THREE.MeshBasicMaterial({ color: 0x2c3033, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }); const sg = new THREE.CircleGeometry(0.12, 28).rotateX(-PI / 2); for (const n of this.N) { const m = new THREE.Mesh(sg, this.sm); m.position.set(n[0], n[1] + 0.002, n[2]); this.R.add(m); this.meshes.push(m); }
    this.licht(0, 0.05, -0.2, 45, 0.5); this.L.target.position.set(0, -9, -14); this.dr = 0; this.ro = 0;
  }
  update(dt, s) {
    this.t += dt; const P = this.P, an = !P || P.view === 'third'; this.R.visible = an; this.L.visible = true; this.ro += (-(s.lean || 0) - this.ro) * (1 - Math.exp(-dt * 8)); const RT = this.bike.root, rt = P?.rotor ?? 1, w = rt > 0.99 ? 1 : 0; RT.rotation.set(0, 0, this.ro); RT.position.set(Math.sin(this.t * 0.9) * 0.02 * w, Math.sin(this.t * 1.7) * 0.025 * w, 0);
    this.dr += dt * 47 * rt; this.sm.opacity = 0.16 * rt * rt; for (let i = 0; i < 4; i++) this.ps[i].rotation.y = this.dr * this.N[i][3] + i; this.L.intensity = (this.ctx.uniforms?.night?.value || 0) * 150;
  }
  weg() { super.weg(); this.sm.dispose(); }
}
// Verkehr, der nur aus der Luft zu sehen ist: Autos und Busse jenseits der gerechneten (js/traffic.js) und alle Bahnen, für die kein ganzer Zug gebaut ist
const LACK = ['#e9eaea', '#e9eaea', '#b9bdc1', '#8a8f94', '#54585d', '#1d1f22', '#1d1f22', '#1d3557', '#7d1a1a', '#c9c2b0'].map(c => new THREE.Color(c)), GELB = new THREE.Color('#e8a200'), WEISS = new THREE.Color('#dfe0de'), KLEID = ['#2b3346', '#7b8794', '#c9c4b8', '#8c2f2f', '#3f5f8a', '#2f4a3a', '#e3e0d8', '#1f1f22', '#b8863b'].map(c => new THREE.Color(c));
function kasten(L) { // [Mitte y, z, Breite, Höhe, Länge, Farbe]
  const p = [], n = [], c = [], I = []; for (const [y, z, b, h, l, f] of L) { const g = new THREE.BoxGeometry(b, h, l), k = p.length / 3, F = new THREE.Color(f), a = g.attributes; for (let i = 0; i < a.position.count; i++) { p.push(a.position.getX(i), a.position.getY(i) + y, a.position.getZ(i) + z); n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); c.push(F.r, F.g, F.b); } for (const i of g.index.array) I.push(i + k); g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(I); return g;
}
class Fernverkehr {
  constructor(w) {
    this.w = w; const { ctx } = w; this.N = ctx.spar ? 70 : [110, 160, 200][ctx.quality]; this.A = []; this.E = null; this.g = new THREE.Group(); this.g.name = 'fernverkehr'; ctx.scene.add(this.g); this.m = new THREE.MeshLambertMaterial({ vertexColors: true }); this.lm = new THREE.MeshBasicMaterial({ vertexColors: true });
    const inst = (g, m, n, farbe) => { const q = new THREE.InstancedMesh(g, m, n); q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (farbe) q.setColorAt(0, WEISS); q.frustumCulled = false; q.count = 0; this.g.add(q); return q; };
    this.auto = inst(kasten([[0.62, 0, 1.78, 0.8, 4.3, '#ffffff'], [1.22, -0.25, 1.5, 0.46, 2.3, '#30363c'], [1.46, -0.3, 1.36, 0.06, 1.6, '#ffffff']]), this.m, this.N, 1); this.licht = inst(kasten([[0.7, 2.2, 1.5, 0.3, 0.1, '#fff1cf'], [0.8, -2.2, 1.5, 0.25, 0.1, '#ff2a18']]), this.lm, this.N);
    this.bahn = inst(kasten([[0.95, 0, 2.38, 1.3, 1, '#ffffff'], [2.05, 0, 2.34, 0.95, 0.985, '#2b3036'], [2.75, 0, 2.38, 0.5, 1, '#ffffff'], [3.15, 0, 1.5, 0.3, 0.6, '#8f9497']]), this.m, 150, 1);
  }
  // Wo die Menschen aus js/leben.js fehlen (iPhone Stufe), beleben einfache Figuren die Plätze, nur aus der Höhe
  leute(dt, nacht) {
    const { P, ctx, city, leben, bahn } = this.w; if (!leben?.orte || leben.bereit || ctx.an?.menschen === false) { if (this.m1) this.m1.count = 0; return; }
    if (!this.m1) { this.m1 = new THREE.InstancedMesh(kasten([[0.42, 0, 0.3, 0.84, 0.2, '#3a3f4a'], [1.12, 0, 0.44, 0.6, 0.26, '#ffffff'], [1.6, 0, 0.2, 0.26, 0.22, '#b98a6a']]), this.m, 150); this.m1.setColorAt(0, WEISS); this.m1.frustumCulled = false; this.g.add(this.m1); this.L = []; }
    if (!this.V || Math.hypot(P.x - this.vx, P.z - this.vz) > 60) { this.vx = P.x; this.vz = P.z; this.V = leben.orte.flatMap(o => o.voll || []).filter(v => Math.hypot(v[0] - P.x, v[1] - P.z) < 380 + v[2]); this.vs = this.V.reduce((s, v) => s + v[3] * v[2] ** 1.3, 0); }
    const soll = Math.min(150, this.vs / 12) * (1 - 0.7 * nacht), frei = (x, z) => { const q = city.raw(x, z); return q >= 0 && q !== 255; }, punkt = v => { const w = Math.random() * PI * 2, d = v[2] * Math.sqrt(Math.random()); return [v[0] + Math.sin(w) * d, v[1] + Math.cos(w) * d]; };
    for (let k = 0; k < 4 && this.L.length < soll; k++) { let q = Math.random() * this.vs, v = null; for (v of this.V) if ((q -= v[3] * v[2] ** 1.3) < 0) break; if (!v) break; const [x, z] = punkt(v); if (frei(x, z)) this.L.push({ v, x, z, X: x, Z: z, t: Math.random() * 6, g: 0, w: 1.1 + Math.random() * 0.5, h: 0.92 + Math.random() * 0.12, r: Math.random() * 6, c: KLEID[Math.random() * KLEID.length | 0] }); }
    let n = 0; for (let i = this.L.length - 1; i >= 0; i--) { const a = this.L[i], d = Math.hypot(a.x - P.x, a.z - P.z), aus = d > 420 + a.v[2] || i > soll + 5; a.g = clamp(a.g + (aus ? -dt : dt), 0, 1); if (aus && !a.g) { this.L.splice(i, 1); continue; }
      const u = a.X - a.x, w = a.Z - a.z, l = Math.hypot(u, w); if (l < 0.4) { if ((a.t -= dt) < 0) { [a.X, a.Z] = punkt(a.v); a.t = Math.random() < 0.4 ? 4 + Math.random() * 15 : 0; } } else { const s = a.w * dt / l, x = a.x + u * s, z = a.z + w * s; if (!frei(x, z)) { a.X = a.x; a.Z = a.z; } else if (!bahn.nah.some(t => t.J.some(j => (j[0] - x) ** 2 + (j[2] - z) ** 2 < 12))) { a.x = x; a.z = z; a.r = Math.atan2(u, w); } }
      const g = Math.max(0.01, a.g * this.st) * a.h, s = Math.sin(a.r) * g, c = Math.cos(a.r) * g; _m.set(c, 0, s, a.x, 0, g, 0, city.terrain(a.x, a.z) + 0.05, -s, 0, c, a.z, 0, 0, 0, 1); this.m1.setMatrixAt(n, _m); this.m1.setColorAt(n++, a.c); if (n >= 150) break; }
    this.m1.count = n; this.m1.instanceMatrix.needsUpdate = this.m1.instanceColor.needsUpdate = true;
  }
  weg() { this.w.ctx.scene.remove(this.g); for (const q of [this.auto, this.licht, this.bahn, this.m1]) if (q) { q.geometry.dispose(); q.dispose(); } this.m.dispose(); this.lm.dispose(); }
  kanten(P, a, b) { // Straßen im Ring, große öfter befahren
    this.ex = P.x; this.ez = P.z; let sum = 0; this.E = []; for (const e of NET.E) { if (!(e.g & 3) || e.L < 12) continue; const i = e.P.length >> 2 << 1, d = Math.hypot(e.P[i] - P.x, e.P[i + 1] - P.z); if (d < a - 40 || d > b) continue; sum += e.L * (e.v >= 50 ? 3 : e.v >= 30 ? 0.8 : 0.2); this.E.push([e, sum]); } this.sum = sum;
  }
  neu(a, wo) { // Platz auf einer Straße suchen
    let e = null; const r = Math.random() * this.sum; for (const q of this.E) if (q[1] >= r) { e = q[0]; break; } if (!e) { a.e = null; return; } a.e = e; a.r = (e.g & 1) && (!(e.g & 2) || Math.random() < 0.5) ? 1 : -1; a.s = wo * e.L; a.i = 0; a.v = e.v / 3.6 * 0.8; a.an = 0; a.bus = (e.g & 12) && Math.random() < 0.07; a.c = a.bus ? WEISS : LACK[Math.random() * LACK.length | 0];
  }
  ort(a) { const P = a.e.P; let s = a.r > 0 ? a.s : a.e.L - a.s, i = 0; for (; i + 3 < P.length; i += 2) { const l = Math.hypot(P[i + 2] - P[i], P[i + 3] - P[i + 1]); if (s <= l || i + 5 >= P.length) { const t = Math.min(1, s / (l || 1)), o = (a.e.g & 3) === 3 ? Math.min(a.e.w / 4, 2.6) : 0; a.hx = (P[i + 2] - P[i]) / (l || 1) * a.r; a.hz = (P[i + 3] - P[i + 1]) / (l || 1) * a.r; a.x = P[i] + (P[i + 2] - P[i]) * t - a.hz * o; a.z = P[i + 1] + (P[i + 3] - P[i + 1]) * t + a.hx * o; return; } s -= l; } }
  weiter(a) { const k = a.r > 0 ? a.e.n1 : a.e.n0; let b = -0.6, B = null; for (const [e, ende] of k.e) { if (e === a.e || !(e.g & (ende ? 2 : 1))) continue; const P = e.P, n = P.length, x = ende ? P[n - 4] - P[n - 2] : P[2] - P[0], z = ende ? P[n - 3] - P[n - 1] : P[3] - P[1], c = (x * a.hx + z * a.hz) / (Math.hypot(x, z) || 1) + Math.random() * 0.9 + e.w * 0.04; if (c > b) { b = c; B = [e, ende ? -1 : 1]; } } if (!B) return false; a.s = Math.max(0, a.s - a.e.L); [a.e, a.r] = B; return true; }
  update(dt, stufe_) {
    const { P, ctx, city, bahn, innen } = this.w; this.st = clamp((this.st || 0) + (stufe_ ? dt : -dt) * 0.9, 0, 1); this.g.visible = this.st > 0; if (!this.st || !NET.ready) return;
    const a0 = innen(), b0 = Math.max(a0 + 150, Math.min(ctx.scene.fog.far * 0.75, ctx.spar ? 1000 : 1700)); if (!this.E || Math.hypot(P.x - this.ex, P.z - this.ez) > 120) this.kanten(P, a0, b0); if (this.E.length) while (this.A.length < this.N) { const a = {}; this.neu(a, Math.random()); this.A.push(a); }
    this.leute(dt, ctx.uniforms.night.value); const vorn = new Map(); for (const a of this.A) if (a.e) { const k = a.e.i * 2 + (a.r > 0 ? 1 : 0), l = vorn.get(k); if (l) l.push(a.s); else vorn.set(k, [a.s]); }
    const da = ctx.an?.verkehr !== false; let n = 0; const nacht = ctx.uniforms.night.value; for (const a of da ? this.A : []) {
      if (!a.e) { this.neu(a, Math.random()); continue; } let w = Math.min(a.e.v, 60) / 3.6 * 0.85; const rest = a.e.L - a.s; if (rest < 18) w = Math.min(w, 6); for (const s of vorn.get(a.e.i * 2 + (a.r > 0 ? 1 : 0)) || []) if (s > a.s && s - a.s < 14) w = Math.min(w, Math.max(0, s - a.s - 7) * 0.8);
      a.v += clamp(w - a.v, -4 * dt, 1.6 * dt); a.s += a.v * dt; if (a.s >= a.e.L && !this.weiter(a)) { a.e = null; continue; } this.ort(a); const d = Math.hypot(a.x - P.x, a.z - P.z); if (d < a0 - 30 || d > b0 + 60) { a.e = null; continue; } a.an = Math.min(1, a.an + dt * 0.8);
      const g = Math.max(0.01, Math.min(a.an, this.st, (d - a0 + 30) / 40, (b0 + 60 - d) / 80)), q = a.bus ? [1.4, 1.85, 2.75] : [1, 1, 1]; _m.set(a.hz * g * q[0], 0, a.hx * g * q[2], a.x, 0, g * q[1], 0, city.terrain(a.x, a.z) + 0.05, -a.hx * g * q[0], 0, a.hz * g * q[2], a.z, 0, 0, 0, 1); this.auto.setMatrixAt(n, _m); this.licht.setMatrixAt(n, _m); this.auto.setColorAt(n++, a.c);
    }
    this.auto.count = n; this.licht.count = nacht > 0.4 ? n : 0; this.auto.instanceMatrix.needsUpdate = this.licht.instanceMatrix.needsUpdate = this.auto.instanceColor.needsUpdate = true;
    n = 0; const o = {}, u = {}; for (const z of da && bahn.zug || []) { if (z.netz) continue; z.l.at(z.s, o); const d = Math.hypot(o.x - P.x, o.z - P.z); if (d > b0 * 1.1) continue; const F = bahn.form(z.typ), g = Math.min(this.st, Math.max(0.01, Math.min(1, (b0 * 1.1 - d) / 100))); for (const q of F.mod) { if (n >= 150) break; z.l.at(Math.max(0, z.s - q.a), o); z.l.at(Math.max(0, z.s - q.b), u); const x = o.x - u.x, w = o.z - u.z, l = Math.hypot(x, w); if (l < 0.5) continue; const X = (o.x + u.x) / 2, Z = (o.z + u.z) / 2, k = g / l; _m.set(w * k, 0, x * g, X, 0, g, 0, city.terrain(X, Z) + (o.h + u.h) / 2 + 0.05, -x * k, 0, w * g, Z, 0, 0, 0, 1); this.bahn.setMatrixAt(n, _m); this.bahn.setColorAt(n++, z.typ === 'ST15' ? GELB : WEISS); } }
    this.bahn.count = n; this.bahn.instanceMatrix.needsUpdate = this.bahn.instanceColor.needsUpdate = true;
  }
}
const HOCH = 120, stufe = (a, b, x) => sstep(a, b, x), _d = v(0, 0, 0), _o = v(0, 0, 0);
// Flug über dem Höhenfeld aus Gelände, Dächern (Raster 2 m aus dem Worker) und Wahrzeichen
// Namen beim Überflug: [Name, x, z, Art]. Art 0 Stadtteil, 1 Viertel, 2 Platz, Park oder Gelände. Punkte aus OpenStreetMap (place=suburb, quarter, Mitte der Flächen)
const ORTE = [['Arheilgen', 219, -4288, 0], ['Kranichstein', 2412, -2641, 0], ['Bessungen', 177, 1563, 0], ['Eberstadt', -540, 6230, 0], ['Innenstadt', 60, 60, 0],
  ['Johannesviertel', -303, -634, 1], ['Martinsviertel', 620, -880, 1], ['Bürgerparkviertel', 883, -1361, 1], ['Komponistenviertel', 1864, -1277, 1], ['Mollerstadt', -233, 133, 1], ['Mornewegviertel', -966, -29, 1], ['Pallaswiesenviertel', -737, -879, 1], ['Waldkolonie', -2319, -825, 1], ['Verlegerviertel', -887, 907, 1], ['Kapellplatzviertel', 605, 215, 1], ['Woogsviertel', 1258, 318, 1], ['Edelsteinviertel', 1992, 9, 1], ['Paulusviertel', 664, 1187, 1], ['Postsiedlung', -845, 1691, 1], ['Heimstättensiedlung', -1649, 2627, 1], ['Lincoln Siedlung', -525, 2866, 1], ['Ludwigshöhe', 99, 2352, 1], ['Villenkolonie', -267, 4413, 1], ['Kirchtannensiedlung', -731, 7479, 1],
  ['Luisenplatz', 10, -30, 2], ['Mathildenplatz', -50, -224, 2], ['Riegerplatz', 707, -877, 2], ['Herrngarten', 106, -523, 2], ['Prinz Georg Garten', 205, -697, 2], ['Bürgerpark Nord', 1123, -1861, 2], ['Nordbad', 873, -1688, 2], ['Rosenhöhe', 1954, -386, 2], ['Großer Woog', 1344, 8, 2], ['Botanischer Garten', 1975, 379, 2], ['Vivarium', 2329, 744, 2], ['Alter Friedhof', 1235, 886, 2], ['TU Lichtwiese', 2119, 1270, 2], ['Hochschulstadion', 1439, 1479, 2], ['Stadion am Böllenfalltor', 1525, 1677, 2], ['Orangeriegarten', 163, 1767, 2], ['Prinz Emil Garten', -139, 1351, 2], ['Klinikum', -368, -178, 2], ['ESOC', -2070, 114, 2], ['Waldfriedhof', -2814, -2, 2], ['Steinbrücker Teich', 3493, -2003, 2]];
// Wahrzeichen mit Namen aus der Ferne und solche, die nur aus der Nähe beschriftet werden. Kleine Tore, Kioske und Hausteile bleiben ohne Namen
const GROSS = new Set(['ludwigsmonument', 'hochzeitsturm', 'schloss', 'waldspirale', 'landesmuseum', 'staatstheater', 'stadtkirche', 'ludwigskirche', 'hauptbahnhof', 'orangerie', 'johanneskirche', 'pauluskirche', 'jagdschloss_kranichstein', 'ludwigsturm', 'st_elisabeth', 'darmstadtium', 'russische_kapelle', 'weisser_turm', 'jugendstilbad', 'luisencenter', 'tu_hauptgebaeude', 'christuskirche']), KLEIN = new Set(['hifi_profis', 'ernst_ludwig_haus', 'altes_rathaus', 'marktplatz', 'kollegiengebaeude', 'loewenbrunnen', 'hinkelsturm', 'loewentor', 'wasserturm_hbf', 'wasserturm_frankfurter', 'spanischer_turm', 'suedbahnhof', 'kunsthalle', 'ausstellungsgebaeude']);
class Namen {
  constructor(w, flug) {
    this.w = w; this.flug = flug; this.t = 0; this.n = 0; this.K = []; this.E = document.getElementById('namen'); const T = new Map((w.land.items || []).map(i => [i.key, i]));
    for (const l of w.orte) { const g = GROSS.has(l.key); if (g || KLEIN.has(l.key)) this.K.push({ name: l.name.split(' (')[0], x: l.x, z: l.z, art: 3, weit: g ? 1100 : 280, rang: g ? /^(hochz|ludwigsm|schloss|waldsp|hauptb)/.test(l.key) ? 4 : 3 : 1, it: T.get(l.key) }); }
    for (const [name, x, z, art] of ORTE) this.K.push({ name, x, z, art, weit: [4200, 1300, 1000][art], rang: [5, 2, 2.5][art] });
  }
  hoehe(k) { // Spitze des Wahrzeichens, sonst knapp über Dächern und Bäumen
    const g = this.w.city.terrain(k.x, k.z), m = k.it?.far || k.it?.near; if (!m) return g + (k.it ? 26 : [60, 40, 14][k.art]); if (k.m !== m) { k.m = m; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); k.top = _o.copy(m.geometry.boundingBox.max).applyMatrix4(m.matrixWorld).y; } return Math.max(g + 4, k.top + 1.5);
  }
  frei(k, c) { // steht ein Haus dazwischen? Zählt nur, wo die Dächer geladen sind
    const dx = k.x - c.x, dy = k.y - c.y, dz = k.z - c.z, L = Math.hypot(dx, dz), e = Math.min(L, 420), r = L - (k.it?.r || 25) - 8; for (let s = 8; s < e && s < r; s += 9) if (this.flug.decke(c.x + dx * s / L, c.z + dz * s / L) > c.y + dy * s / L + 0.5) return false; return true;
  }
  punkt(k, B) { _o.set(k.x, k.y, k.z).project(this.w.ctx.camera); if (_o.z > 1 || _o.z < -1) return false; k.px = (_o.x + 1) / 2 * B[0]; k.py = (1 - _o.y) / 2 * B[1]; return true; }
  // welche Namen: wichtige zuerst, keine Überdeckung untereinander und mit der Anzeige
  waehle(B) {
    const { P, ctx, rect } = this.w, c = ctx.camera.position, F = ctx.scene.fog?.far || 2000, mal = Math.min(1, 0.35 + P.luft / 70), L = []; if (this.n++ % 4 == 0) this.H = ['mini', 'speed', 'street', 'sight', 'tools', 'trip', 'bGo', 'bBr', 'neben', 'timeP', 'toast'].map(i => document.getElementById(i)).filter(e => e && !e.hidden && e.offsetWidth).map(e => { const r = rect(e); return [r.left - 4, r.top - 4, r.left + r.width + 4, r.top + r.height + 4]; });
    for (const k of this.K) { const d = Math.hypot(k.x - c.x, k.z - c.z); k.w = -1; if (k.it && !k.it.near && !k.it.far || k.art < 2 && P.luft < 22 || d > k.weit * (k.art ? mal : 1) * (k.an ? 1.08 : 1) || d > F * (k.art ? 0.92 : 1.25) || d < (k.art < 2 ? 160 : 14)) continue; k.y = this.hoehe(k); if (!this.punkt(k, B) || k.px < 30 || k.px > B[0] - 30 || k.py < 34 || k.py > B[1] - 12) continue; k.w = k.rang * (1 - d / (k.weit * 1.3)) + (k.an ? 0.5 : 0); L.push(k); }
    L.sort((a, b) => b.w - a.w); const U = [...(this.H || [])], max = ctx.spar ? 7 : 12, neu = new Set();
    for (const k of L) { if (neu.size >= max) break; this.bau(k); const h = k.art < 2 ? 24 : 32, q = [k.px - k.b / 2 - 5, k.py - h, k.px + k.b / 2 + 5, k.py + 2]; if (q[0] < 2 || q[2] > B[0] - 2 || U.some(u => q[0] < u[2] && u[0] < q[2] && q[1] < u[3] && u[1] < q[3]) || k.art > 1 && !this.frei(k, c)) continue; U.push(q); neu.add(k); }
    for (const k of this.K) { const an = neu.has(k); if (an && !k.an) { k.an = true; k.aus = 0; k.el.hidden = false; k.el.offsetWidth; k.el.style.opacity = 1; } else if (!an && k.an) { k.an = false; k.aus = 0.35; k.el.style.opacity = 0; } }
  }
  bau(k) { if (k.el) return; const e = k.el = document.createElement('span'); e.className = 'n' + k.art; e.textContent = k.name; e.style.opacity = 0; this.E.append(e); k.b = e.offsetWidth; e.hidden = true; }
  update(dt) {
    const { P, ctx, groesse, namen } = this.w; if (!namen() || P.luft < 5) { this.weg(); return; } const B = groesse(); ctx.camera.updateMatrixWorld(); this.da = true; if ((this.t -= dt) < 0) { this.t = 0.3; this.waehle(B); }
    for (const k of this.K) { if (!k.an && !(k.aus > 0)) continue; if (!k.an && (k.aus -= dt) <= 0 || !this.punkt(k, B)) { k.an = false; k.aus = 0; k.el.style.opacity = 0; k.el.hidden = true; continue; } k.el.style.transform = `translate(${(k.px - k.b / 2).toFixed(1)}px,${k.py.toFixed(1)}px) translateY(-100%)`; }
  }
  weg() { if (!this.da) return; this.da = false; this.t = 0; for (const k of this.K) if (k.el) { k.an = false; k.aus = 0; k.el.style.opacity = 0; k.el.hidden = true; } }
  nah() { // Name für ein Foto: was vorn im Bild liegt, sonst das Nächste
    const { P } = this.w, s = -Math.sin(P.yaw), c = -Math.cos(P.yaw); let b = 'Darmstadt', m = 1e9; for (const k of this.K) { const u = k.x - P.x, w = k.z - P.z, L = Math.hypot(u, w), vorn = L < 450 && (u * s + w * c) / (L || 1) > 0.93, d = L * [1.6, 1.1, 0.8, 0.6][k.art] / (k.art > 1 ? k.rang / 3 : 1) * (vorn ? 0.45 : 1); if (d < m) { m = d; b = k.name; } } return b;
  }
}
const RING = [1, Math.SQRT1_2, 0, -Math.SQRT1_2, -1, -Math.SQRT1_2, 0, Math.SQRT1_2, 1, Math.SQRT1_2]; // Kosinus in Achteldrehungen, zwei Plätze weiter steht der Sinus mit umgekehrtem Vorzeichen
export class Flug {
  // w: { P, cam, city, land, ctx, sky, keys, joy, pad, fahrt, solids, movers, toast, thud, selbst, stopp }
  constructor(w) { this.w = w; this.v = [0, 0, 0]; this.n = 0; this.off = v(0, 0, 0); this.lm = 0; this.K = []; this.rot = 1; this.steht = false; this.nz = 0; this.namen = new Namen(w, this); w.innen(); }
  start(boden) { // aus dem Stand abheben
    const { P, pad, ctx } = this.w; if (boden) this.raus(); this.v = [0, 0, 0]; this.n = this.nz = 0; this.steht = !!boden; this.rot = P.rotor = boden ? 0 : 1; P.vorn = 0; this.neu = true; { const q = boden && this.gang(P.x, P.z, P.y + 0.1); this.auf = q ? Math.min(P.y + 1.4, q[1] - 0.3) : boden ? P.y + 14 : 0; } pad.flug = true; P.luft = 0; P.pit = 0; P.surf = 'luft'; ctx.weit = 1;
  }
  raus() { // steht man in einer Durchfahrt oder unter einem Dach, daneben unter freiem Himmel starten
    for (let i = 0; i < 4; i++) this.wahrzeichen();
    const { P } = this.w, zu = (x, z) => this.rund(x, z) > this.w.city.terrain(x, z) + 1.5; if (!zu(P.x, P.z) || this.gang(P.x, P.z, P.y + 0.1) && this.rund(P.x, P.z, P.y + 0.1) < P.y + 0.5) return; for (let r = 2; r <= 40; r += 2) for (let i = 0; i < 16; i++) { const a = P.yaw + i * Math.PI / 8, x = P.x - Math.sin(a) * r, z = P.z - Math.cos(a) * r; if (!zu(x, z)) { P.x = x; P.z = z; P.y = this.w.city.terrain(x, z) + 0.1; this.neu = true; return; } }
  }
  ende() { const { P, pad, ctx, sky } = this.w; this.namen.weg(); ctx.hoch = false; ctx.luft = 0; this.fv?.weg(); this.fv = null; pad.flug = false; P.luft = P.vorn = 0; P.pit = 0; P.surf = 'asphalt'; ctx.weit = 1; sky.range(); sky.weite(1); this._nah(0.12); this.auf = 0; for (const it of this.w.land.items || []) it.hr = null; }
  _nah(n) { const c = this.w.ctx.camera; if (c.near !== n) { c.near = n; c.updateProjectionMatrix(); } } // weiter vorn abschneiden, sonst flimmern ferne Flächen aus der Höhe
  // Darf die Drohne hier unter etwas hindurch? [Boden, Decke] in Tunneln, Durchfahrten und unter Brückenhäusern, sonst null. y ist die Höhe der Drohne, h das Dach darüber.
  // Offen ist, was auch zu Fuß offen ist (Raster ab 128), vor den Öffnungen 1,6 m mehr, weil das Dachraster dort auf 2 m gerundet ist
  gang(x, z, y, h = this.dach(x, z)) {
    const { city } = this.w, G = city.terrain(x, z); if (y < G + 5) { const T = city.tunnel, t = T?.at(x, z, 0.1); if (t && y < t.y + t.h - 0.1 && (G > t.y + 0.5 || h > G + 2)) return [t.y, t.y + t.h - 0.1];
      if (!t && y < G - 0.3 && T?.vor(x, z)) for (const o of T.t) for (const p of o.t.p) if (Math.abs((x - p[0]) * p[2] + (z - p[1]) * p[3]) < 2 && Math.abs((z - p[1]) * p[2] - (x - p[0]) * p[3]) < p[4] / 2) return [p[5], G + 5]; } // dicht vor dem Mund ist das Gelände im Raster noch zu hoch
    if (h < G + 2.9 || y > G + 8) return null; const r = city.raw(x, z); if (r === 255 || r < 0) return null; if (r < 128) { let nah = false; for (let i = 0; i < 8 && !nah; i++) { const q = city.raw(x + RING[i] * 1.6, z + RING[i + 2] * 1.6); nah = q > 127 && q < 255 || !!city.tunnel?.at(x + RING[i] * 1.6, z + RING[i + 2] * 1.6, 0.1); } if (!nah) { const u = this.vordach(x, z, G); return u && y < u ? [G, u] : null; } }
    let L = 2.75; for (const q of HEBEN) if ((q[0] - x) ** 2 + (q[1] - z) ** 2 < 200) L = q[2] - 0.2; return y < G + L ? [G, G + L] : null;
  }
  // Unterkante eines freien Dachs an einem Wahrzeichen (Bahnsteig, Vordach), 0 wenn darunter etwas steht. Das grobe Dachraster der Kachel zählt hier nicht: Wo man gehen kann, steht kein Haus, und vor dem Carree deckt es die Vordächer mit ab
  vordach(x, z, G) {
    let u = 1e9; for (const it of this.w.land.items || []) { const r = it.hr; if (!r) continue; const i = Math.floor(x - r.x), j = Math.floor(z - r.z), k = j * r.n + i; if (i < 0 || j < 0 || i >= r.n || j >= r.n || r.h[k] < G + 0.6) continue; u = Math.min(u, r.y + r.u[k] / 4); } return u < 1e8 && u > G + 2.5 ? u - 0.3 : 0;
  }
  // höchster fester Punkt über (x, z). Mit y: was die Drohne in dieser Höhe unter sich hat, in einer Durchfahrt also deren Boden
  decke(x, z, y) { const h = this.dach(x, z), q = y === undefined ? null : this.gang(x, z, y, h); return q ? q[0] : h; }
  dach(x, z) {
    const { city, land } = this.w; let h = city.terrain(x, z); const X = Math.floor(x / 500), Z = Math.floor(z / 500), c = city.live.get(X + ',' + Z), D = c?.dach;
    if (D) { const q = D.h[Math.min(249, (z - Z * 500) / 2 | 0) * 250 + Math.min(249, (x - X * 500) / 2 | 0)]; if (q) h = Math.max(h, D.y + q / 2); }
    for (const it of land.items || []) { const r = it.hr; if (!r) continue; const i = Math.floor(x - r.x), j = Math.floor(z - r.z); if (i >= 0 && j >= 0 && i < r.n && j < r.n) h = Math.max(h, r.h[j * r.n + i]); } return h;
  }
  rund(x, z, y) { const r = y === undefined ? 0.5 : 0.4; let h = this.decke(x, z, y); for (let i = 0; i < 8; i += 2) h = Math.max(h, this.decke(x + RING[i] * r, z + RING[i + 2] * r, y)); return h; }
  // Höhenraster eines Wahrzeichens in Weltkoordinaten, 1 m, erst in der Nähe gerechnet, höchstens eines je Bild
  wahrzeichen() {
    const { P, land } = this.w; let fertig = false; for (const it of land.items || []) {
      const m = it.far || it.near, d = Math.hypot(it.x - P.x, it.z - P.z) - it.r; if (it.hr && (d > 260 || it.hr.g !== m?.geometry)) it.hr = null; if (fertig || it.hr || !m || d > 180) continue; fertig = true;
      const g = m.geometry, p = g.attributes.position, I = g.index?.array, e = m.matrixWorld.elements, A = p?.array; if (!A?.length) continue; const N = p.count, W = new Float32Array(N * 3); let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
      for (let i = 0; i < N; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), X = W[i * 3] = e[0] * a + e[4] * b + e[8] * c + e[12], Z = W[i * 3 + 2] = e[2] * a + e[6] * b + e[10] * c + e[14]; y0 = Math.min(y0, W[i * 3 + 1] = e[1] * a + e[5] * b + e[9] * c + e[13]); x0 = Math.min(x0, X); x1 = Math.max(x1, X); z0 = Math.min(z0, Z); z1 = Math.max(z1, Z); }
      x0 = Math.floor(x0); z0 = Math.floor(z0); const n = Math.min(400, Math.ceil(Math.max(x1 - x0, z1 - z0)) + 1), h = new Float32Array(n * n).fill(-1e9), u = new Uint8Array(n * n).fill(255); /* tiefster Punkt in Viertelmetern über y0 */ dachfeld(W, I, N, x0, z0, n, (i, j, y) => { const k = j * n + i; if (y > h[k]) h[k] = y; const q = Math.floor((y - y0) * 4); if (q < u[k]) u[k] = q; }); it.hr = { g, x: x0, y: y0, z: z0, n, h, u };
    }
  }
  // Baumkronen in der Nähe merken: x, z, Boden, Höhe, halbe Breite, Beginn der Krone, Nadelbaum
  kronen() {
    const { P, flora } = this.w, K = this.K; K.length = 0; for (const t of flora?.treesNear(P.x, P.z, 14) || []) if (t.h > 4 && P.y < t.y + t.h + 5) K.push([t.x, t.z, t.y, t.h, t.d * 0.42, t.u, t.k]);
  }
  // halbe Breite einer Krone in der Höhe y, 0 darüber und darunter
  breit(k, y) { const h = (y - k[2]) / k[3]; if (h < k[5] || h > 1) return 0; if (k[6]) return k[4] * (1 - h) * 1.1; const m = (1 + k[5]) / 2, q = (h - m) / (1 - m); return k[4] * Math.sqrt(1 - q * q); }
  laub(x, y, z) { for (const k of this.K) { const b = this.breit(k, y); if (b && (x - k[0]) ** 2 + (z - k[1]) ** 2 < b * b) return true; } return false; }
  // Wischen oder Maus dreht und neigt, die Neigung läuft weich nach. Doppelt tippen stellt die Kamera gerade
  zieh(dx, dy) { const { P } = this.w; P.yaw -= dx * 0.0045; this.neig(dy * 0.0045); if (Math.abs(dx) + Math.abs(dy) > 3) this.tz = 0; }
  neig(d) { const g = this.grund(); this.nz = clamp(this.nz + d, -0.6 - g, 1.5 - g); }
  grund() { return lerp(0.1, 0.36, stufe(3, 70, this.w.P.luft || 0)); }
  tipp() { const t = performance.now(); if (t - (this.tz || 0) < 320) { this.nz = 0; this.tz = 0; } else this.tz = t; }
  // an einen Aussichtspunkt setzen: Höhe über dem Boden, Kamera auf das Ziel geneigt
  hin(h, neigung) { const { P, city } = this.w; P.y = Math.max(city.terrain(P.x, P.z) + h, this.rund(P.x, P.z) + 12); P.luft = h; this.v = [0, 0, 0]; this.auf = 0; this.steht = false; this.rot = P.rotor = 1; this.nz = this.n = neigung - this.grund(); this.neu = true; }
  frei() { const { P } = this.w; this.v = [0, 0, 0]; P.y = Math.max(P.y, this.rund(P.x, P.z) + 12); }
  weg(x, z, name) { const { P } = this.w, L = Math.hypot(x - P.x, z - P.z), n = Math.max(1, Math.ceil(L / 10)), pts = []; for (let i = 0; i <= n; i++) pts.push([P.x + (x - P.x) * i / n, P.z + (z - P.z) * i / n, L * i / n]); return { pts, len: L, name, ziel: [x, z], flug: 1 }; }
  eingabe(auto, route) {
    const { keys: k, joy, pad, P } = this.w; let vor = (k.KeyW ? 1 : 0) - (k.KeyS ? 1 : 0), dreh = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0), seit = (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0), hoch = (k.ArrowUp || k.KeyE || k.Space ? 1 : 0) - (k.ArrowDown || k.KeyQ ? 1 : 0), schnell = !!(k.ShiftLeft || k.ShiftRight); const tot = (a, w) => Math.sign(a) * Math.max(0, Math.abs(a) - w) / (1 - w);
    if (joy.on) { dreh = Math.sign(joy.x) * Math.abs(tot(joy.x, 0.12)) ** 1.5; vor = clamp(-tot(joy.y, 0.12) * 1.15, -1, 1); schnell = joy.y < -0.9; } if (pad.th) { hoch = 1; schnell ||= pad.sprint; } if (pad.br) hoch = -1;
    dreh ||= stick.KeyD - stick.KeyA; hoch ||= stick.ArrowUp - stick.ArrowDown; seit ||= stick.ArrowRight - stick.ArrowLeft; vor ||= stick.KeyW - stick.KeyS; schnell ||= stick.ShiftLeft > 0.5;
    if (vor || dreh || seit || hoch) { this.auf = 0; if (auto) this.w.selbst(false); return { vor, dreh, seit, hoch, schnell }; }
    if (auto && route && this.gang(P.x, P.z, P.y)) { this.w.selbst(false); this.w.fahrt.sag('Bitte erst ins Freie fliegen, dann geht es von selbst zum Ziel.'); return { vor: 0, dreh: 0, seit: 0, hoch: 0, schnell: false }; }
    if (auto && route) { // Flug zum Ziel: über alles auf der Strecke hinweg, erst steigen, dann fliegen
      const [x, z] = route.ziel, u = x - P.x, w = z - P.z, d = Math.hypot(u, w), e = Math.atan2(-u, -w) - P.yaw, f = Math.atan2(Math.sin(e), Math.cos(e)); let nah = -1e9, weit = this.w.city.terrain(P.x, P.z) + 27; for (let s = 0; s <= Math.min(d, 90); s += 3) { const h = this.decke(P.x + u / (d || 1) * s, P.z + w / (d || 1) * s); weit = Math.max(weit, h); if (s < 36) nah = Math.max(nah, h); }
      return { dreh: clamp(-f * 1.6, -1, 1), vor: Math.abs(f) > 0.5 || nah + 2 > P.y ? 0 : clamp(d / 30, 0.12, 1), seit: 0, hoch: clamp((Math.min(weit + 16, this.w.city.terrain(P.x, P.z) + HOCH - 2) - P.y) * 0.3, -0.7, 1), schnell: d > 160 };
    }
    if (this.auf) { if (P.y > this.auf - 0.4) this.auf = 0; else return { vor: 0, dreh: 0, seit: 0, hoch: clamp((this.auf - P.y) * 0.35, 0, 1), schnell: false }; } return { vor: 0, dreh: 0, seit: 0, hoch: 0, schnell: false };
  }
  flieg(dt, auto, route) {
    const { P, city, ctx, sky, fahrt, thud, toast } = this.w, E = this.eingabe(auto, route), V = this.v; this.wahrzeichen(); this.kronen(); fahrt.schild = fahrt.vz = 0;
    const hb = P.y - this.rund(P.x, P.z, P.y) - 0.03; if (this.steht && hb > 0.3) { this.steht = false; this.rot = 1; }
    if (this.steht) { // am Boden oder auf einem Dach: Rotoren laufen erst an, nach der Landung aus
      const los = E.hoch > 0 || E.vor || E.seit; this.rot = clamp(this.rot + (los ? dt / 0.9 : -dt / 1.8), 0, 1); E.vor = E.seit = E.dreh = 0; E.hoch = 0; if (los && this.rot === 1) { this.steht = false; V[2] = 0.2; } else V[0] = V[1] = V[2] = 0;
    } P.rotor = this.rot; const imLaub = this.laub(P.x, P.y + 0.12, P.z);
    // Unten langsamer, damit man in Straßen und Höfen gut steuern kann. Bis 40 km/h sofort, wer voll ausgelenkt bleibt, kommt ab 30 m Höhe auf 100 km/h, mit Schneller ohne Warten. Die kleinste Grafikstufe hat keine ferne Stadt und bleibt langsamer
    const voll = Math.max(Math.abs(E.vor), Math.abs(E.seit)) > 0.95, L = Math.max(0, P.luft); this.lang = E.schnell ? 2.5 : clamp((this.lang || 0) + (voll ? dt : -4 * dt), 0, 2.5); const max = lerp(Math.min(11, 4 + L * 0.6), Math.min(ctx.spar > 3 ? 16 : 27.8, 4 + L * 0.8), stufe(0.7, 2.5, this.lang)); let zv = E.vor * (E.vor < 0 ? 0.7 : 1) * max; if (zv > 1) zv = Math.min(zv, fahrt.grenze(Math.max(1, zv))); let zs = E.seit * max * 0.7; const zg = Math.hypot(zv, zs); if (zg > max) { zv *= max / zg; zs *= max / zg; } const zh0 = E.hoch * (E.schnell ? 8 : 4.5) * (E.hoch < 0 && P.luft < 6 ? 0.45 : 1), zh1 = !this.steht && !E.hoch && (E.vor || E.seit) && hb < 1.2 ? (1.25 - hb) * 1.6 : zh0, zh = clamp(Math.max(zh1, -hb * 0.9 - 0.22), imLaub ? -1.6 : -99, imLaub ? 1.6 : 99), k = 1 - Math.exp(-dt * 1.9), a0 = zv - V[0], a1 = zs - V[1]; V[0] += a0 * k; V[1] += a1 * k; V[2] += (zh - V[2]) * (1 - Math.exp(-dt * 3.2));
    P.steer += (E.dreh - P.steer) * (1 - Math.exp(-dt * 6)); P.yaw -= P.steer * 1.35 * dt; const kn = 1 - Math.exp(-dt * 5); P.pit += (clamp(-V[0] * 0.012 - a0 * 0.018, -0.42, 0.3) - P.pit) * kn; P.lean += (clamp(V[1] * 0.02 + a1 * 0.02 + P.steer * V[0] * 0.014, -0.45, 0.45) - P.lean) * kn;
    const s = Math.sin(P.yaw), c = Math.cos(P.yaw), T = city.T, x1 = T.x0 + (T.nx - 1) * T.g - 36, z1 = T.z0 + (T.nz - 1) * T.g - 36; let nx = P.x + (-s * V[0] + c * V[1]) * dt, nz = P.z + (-c * V[0] - s * V[1]) * dt; if (nx < T.x0 + 36 || nx > x1 || nz < T.z0 + 36 || nz > z1) { nx = clamp(nx, T.x0 + 36, x1); nz = clamp(nz, T.z0 + 36, z1); V[0] *= 1 - Math.min(1, dt * 6); fahrt.sag('Hier endet die Karte. Bitte umdrehen.'); }
    if (P.luft < 4) for (const o of [...this.w.solids(1.2), ...(city.imTunnel(P) ? [] : this.w.movers())]) { const u = nx - o.x, w = nz - o.z, d = Math.hypot(u, w), r = o.r + 0.45; if (d < r && d > 1e-4) { nx = o.x + u / d * r; nz = o.z + w / d * r; V[0] *= 1 - Math.min(0.9, dt * 6); } }
    // Kronen halten von der Seite auf. Von oben und unten geht es langsam hindurch, damit niemand unter einem Blätterdach festsitzt
    for (const q of this.K) { const b = this.breit(q, P.y + 0.12); if (!b) continue; const u = nx - q[0], w = nz - q[1], d = Math.hypot(u, w); if (d >= b || d < 1e-4) continue; const a = Math.hypot(P.x - q[0], P.z - q[1]), z = Math.min(b, Math.max(a, d) + 0.7 * dt); nx = q[0] + u / d * z; nz = q[1] + w / d * z; const l = a - d; if (l > 0) { if (l / dt > 4 && a >= b - 0.1) thud(l / dt * 0.25); V[0] *= 1 - Math.min(0.9, dt * 7); V[1] *= 1 - Math.min(0.9, dt * 7); } }
    // Wände: entlanggleiten, sonst stehen bleiben. Kleine Stufen hebt die Drohne von selbst
    const y = P.y + 0.9, zu = (a, b) => this.rund(a, b, P.y) + 0.2 > y, drin = zu(P.x, P.z);
    // knapp zu hoch vor einer Durchfahrt oder auf einer Rampe nach unten: von selbst etwas sinken und langsamer werden. Wer über einen Tunnel hinwegfliegt, bleibt oben
    if (V[0] > 0.5 && E.hoch <= 0 && !drin) { const a = P.x - s * 1.6, e = P.z - c * 1.6; if (!this.gang(a, e, P.y)) { const mund = this.gang(P.x, P.z, P.y) || city.tunnel?.vor(P.x, P.z), G = city.terrain(a, e); for (let t = 0.4; t < 1.9; t += 0.4) if ((mund || P.y - t > G) && this.gang(a, e, P.y - t)) { V[2] = Math.min(V[2], -2); V[0] = Math.min(V[0], 1.5); break; } } }
    if (!drin && zu(nx, nz)) { const v0 = Math.hypot(V[0], V[1]); const ux = nx - P.x, uz = nz - P.z; nx = P.x; nz = P.z; for (const w of [0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.45, -1.45]) { const C = Math.cos(w), S = Math.sin(w), a = P.x + (ux * C - uz * S) * C, e = P.z + (ux * S + uz * C) * C; if (!zu(a, e)) { nx = a; nz = e; break; } } if (nx === P.x && nz === P.z) { const U = Math.hypot(ux, uz) || 1, a = ux / U, e = uz / U; for (const i of [0.5, -0.5]) if (!zu(P.x - e * i, P.z + a * i) && !zu(P.x - e * i + a * 0.5, P.z + a * i + e * 0.5)) { const q = Math.sign(i) * 0.6 * dt, l = -0.2 * dt; if (!zu(P.x - e * q + a * l, P.z + a * q + e * l)) { nx += a * l - e * q; nz += a * q + e * l; } break; } } /* an einer Kante hängen geblieben: zur freien Seite rücken */ const l = Math.hypot(nx - P.x, nz - P.z) / (v0 * dt || 1); if (v0 > 3 && l < 0.6) thud(v0 * 0.6); const m = Math.max(0.1, l) ** (dt * 4); V[0] *= m; V[1] *= m; if (!l) V[0] = V[1] = 0; }
    if (drin && P.y < city.terrain(P.x, P.z) - 0.5 && !this.gang(nx, nz, P.y)) { nx = P.x; nz = P.z; } // nie seitlich aus der Röhre
    if (drin && city.raw(nx, nz) === 255 && city.raw(P.x, P.z) !== 255 && this.dach(nx, nz) > P.y + 0.6) { nx = P.x; nz = P.z; V[0] *= 0.5; V[1] *= 0.5; } // an einer Kante nach oben geschoben: nicht dabei in die Hauswand hinein
    P.dist += Math.hypot(nx - P.x, nz - P.z); P.x = nx; P.z = nz; const q = this.gang(nx, nz, P.y), b = this.rund(nx, nz, P.y) + 0.03, g = q ? q[0] : city.terrain(nx, nz), o = g + HOCH; P.y += V[2] * dt; if (P.y < g) P.y = g; /* nie unter dem Boden */ if (q && P.y > q[1] - 0.5) { P.y = Math.max(g, q[1] - 0.5); V[2] = Math.min(0, V[2]); } if (P.y < b) { P.y = b - P.y > 1.5 ? P.y + Math.min(b - P.y, 14 * dt) : b; V[2] = Math.max(0, V[2]); } if (P.y > o) { P.y += (o - P.y) * Math.min(1, dt * 3); if (E.hoch > 0) { V[2] = Math.min(0, V[2]); fahrt.sag('Höher als 120 m über dem Boden darf eine Drohne normalerweise nicht fliegen.'); } }
    P.luft = Math.max(0, P.y - g); ctx.luft = P.luft; ctx.hoch = P.luft > (ctx.hoch ? 8 : 13); if (ctx.hoch) this.fv ||= new Fernverkehr(this.w); this.fv?.update(dt, ctx.hoch); P.v = V[0]; P.tempo = Math.hypot(V[0], V[1]); if (!this.steht && P.y < b + 0.04 && E.hoch < 0) { this.steht = true; V[0] = V[1] = V[2] = 0; } P.gas = this.rot * clamp(0.35 + Math.abs(V[2]) * 0.09 + P.tempo * 0.02, 0, 1); P.pedal = P.brake = false; P.surf = 'luft'; P.cad = 0;
    // Aus der Höhe reicht der Blick weiter: ferne Häuser und Bäume (js/ferne.js) und die Schatten wachsen mit
    const R = sky.sicht0(), Z = ctx.spar ? [0, 1150, 1150, 1100, 0][ctx.spar] : [2400, 3000, 3600][ctx.quality], w = 1 + Math.max(0, Z / R - 1) * stufe(5, 45, P.luft); if (Math.abs(w - ctx.weit) > 0.004) { ctx.weit += (w - ctx.weit) * Math.min(1, dt * 1.5); sky.range(); } if (P.luft > 14) sky.weite(2); else if (P.luft < 9) sky.weite(1); this._nah(P.luft > 12 ? 0.6 : P.luft < 9 ? 0.12 : ctx.camera.near);
  }
  kamera(dt) { const d = wert('PageDown') - wert('PageUp'); if (d) this.neig(d * dt * 0.9); if (wert('Home') > 0.5) this.nz = 0; this.n += (this.nz - this.n) * (1 - Math.exp(-dt * 11)); this._kamera(dt); this.namen.update(dt); }
  // Platz für die Kamera in Höhe y? In Durchfahrten zählt die Höhe der Drohne, die Kamera bleibt dort unter der Decke
  klar(y, x, z) { const p = this.w.P.y; for (const [a, b] of [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) { const h = this.dach(x + a, z + b); if (h + 0.2 > y && h > this.w.city.terrain(x + a, z + b) + 1.2 && !this.gang(x + a, z + b, p, h)) return false; } return true; }
  _kamera(dt) {
    const { P, ctx, city } = this.w, f = ctx.camera, s = Math.sin(P.yaw), c = Math.cos(P.yaw), w = clamp(this.grund() + this.n, -0.6, 1.5);
    P.vorn = P.view === 'far' ? 0 : Math.min(100, Math.max(0, P.luft - 8) / Math.tan(Math.max(0.25, w + 0.22)));
    if (P.view === 'far') { f.position.set(P.x, P.y - 0.05, P.z); f.up.set(-s, 0, -c); f.lookAt(P.x, P.y - 10, P.z); f.up.set(0, 1, 0); this.neu = true; return; } // senkrecht nach unten, wie ein Luftbild
    _d.set(-s * Math.cos(w), -Math.sin(w), -c * Math.cos(w)); if (P.view === 'first') { f.position.set(P.x - s * 0.2, P.y + 0.05, P.z - c * 0.2); const q = -P.lean * 0.35; f.up.set(-c * q, 1, s * q).normalize(); _o.copy(f.position).add(_d); f.lookAt(_o); f.up.set(0, 1, 0); this.neu = true; return; }
    let d = 2.5 + P.tempo * 0.03 || 2.5; for (; d > 0.9; d -= 0.2) { const x = P.x - _d.x * d, z = P.z - _d.z * d; if (this.klar(P.y + 0.42 - _d.y * d, x, z) && !this.laub(x, P.y + 0.42 - _d.y * d, z)) break; } _o.set(-_d.x * d, 0.42 - _d.y * d, -_d.z * d); if (this.neu) { this.off.copy(_o); this.neu = false; } else this.off.lerp(_o, 1 - Math.exp(-dt * 9));
    // Beim Drehen läuft die Kamera nach und käme dabei in Wände. Dann sofort so weit heran, bis alles bis zur Drohne frei ist
    let n = 0; for (let i = 1; i <= 8; i++) { if (!this.klar(P.y + this.off.y * i / 8, P.x + this.off.x * i / 8, P.z + this.off.z * i / 8)) break; n = i; } if (n < 8) { this.off.multiplyScalar(n / 8); if (n < 2) this.off.set(-_d.x * 0.35, 0.16, -_d.z * 0.35); }
    f.position.set(P.x + this.off.x, P.y + this.off.y, P.z + this.off.z); { const q = this.gang(f.position.x, f.position.z, P.y); f.position.y = Math.max(f.position.y, (q ? q[0] : city.terrain(f.position.x, f.position.z)) + 0.3); if (q) f.position.y = Math.min(f.position.y, q[1] - 0.12); } _o.copy(f.position).addScaledVector(_d, 10); f.lookAt(_o);
  }
}
// Dreiecke auf ein Raster von 1 m setzen: nimm(i, j, Höhe) für jede Zelle, die eine Fläche oder Ecke berührt
function dachfeld(W, I, N, x0, z0, n, nimm) {
  const m = I ? I.length : N, q = (x, z, y) => { const i = Math.floor(x - x0), j = Math.floor(z - z0); if (i >= 0 && j >= 0 && i < n && j < n) nimm(i, j, y); };
  for (let t = 0; t < m; t += 3) {
    const a = (I ? I[t] : t) * 3, b = (I ? I[t + 1] : t + 1) * 3, c = (I ? I[t + 2] : t + 2) * 3, ax = W[a], az = W[a + 2], bx = W[b] - ax, bz = W[b + 2] - az, cx = W[c] - ax, cz = W[c + 2] - az, y = W[a + 1], D = bx * cz - bz * cx; q(ax, az, y); q(W[b], W[b + 2], W[b + 1]); q(W[c], W[c + 2], W[c + 1]); if (Math.abs(D) < 0.02) continue;
    const i1 = Math.min(n - 1, Math.floor(Math.max(ax, W[b], W[c]) - x0)), j1 = Math.min(n - 1, Math.floor(Math.max(az, W[b + 2], W[c + 2]) - z0)); for (let j = Math.max(0, Math.floor(Math.min(az, W[b + 2], W[c + 2]) - z0)); j <= j1; j++) for (let i = Math.max(0, Math.floor(Math.min(ax, W[b], W[c]) - x0)); i <= i1; i++) { const X = x0 + i + 0.5 - ax, Z = z0 + j + 0.5 - az, u = (X * cz - Z * cx) / D, w = (bx * Z - bz * X) / D; if (u < 0 || w < 0 || u + w > 1) continue; nimm(i, j, y + u * (W[b + 1] - y) + w * (W[c + 1] - y)); }
  }
}
