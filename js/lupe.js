// Lupe: sehr feine Bauteile, die nur in der Nähe geladen und danach wieder freigegeben werden. Anleitung: Paket lupe, README.md
// Läuft auf der Seite (Klasse Lupe) und im Worker (Funktion teilNetz). Kein document beim Laden der Datei und beim Bauen
import * as THREE from '../lib/three.core.js';
import { Kit, makeMaterial } from './landmarks_kit.js';
import { FEIN_H } from './hain.js'; /* Einfuhr der Teile */

export const FEIN = { ...FEIN_H, /* Teile */ };

/* ---------- Baukasten mit feinen Bauteilen ---------- */
const V3 = THREE.Vector3;
export class FeinKit extends Kit {
  constructor(stufe) { super(stufe > 0, stufe < 2); this.stufe = stufe; this.res = [0, .042, .02][stufe]; } // res: Raster der Figuren in m bei 1,8 m Größe
  // Fläche, deren Vorderseite in Richtung n zeigt
  _aus(P, n) { const [a, b, c] = P, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; const d = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2]; this.face(d < 0 ? P.slice().reverse() : P); }
  // Quader mit gefasten Kanten (f in m). In Stufe 0 ein einfacher Quader
  fbox(x0, y0, z0, x1, y1, z1, f = .015) {
    if (!this.stufe) return this.box(x0, y0, z0, x1, y1, z1); f = Math.min(f, (x1 - x0) * .45, (y1 - y0) * .45, (z1 - z0) * .45); const A = [[x0, x1], [y0, y1], [z0, z1]], S = [0, 1];
    // Ecke s (0 oder 1 je Achse), Punkt auf der Seite der Achse a
    const p = (s, a) => s.map((q, i) => A[i][q] + (i === a ? 0 : q ? -f : f)), ri = s => s.map(q => q * 2 - 1);
    for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, c = (a + 2) % 3, E = (i, j, k) => { const s = [0, 0, 0]; s[a] = i; s[b] = j; s[c] = k; return s; };
      for (const i of S) { const n = [0, 0, 0]; n[a] = i * 2 - 1; this._aus([E(i, 0, 0), E(i, 1, 0), E(i, 1, 1), E(i, 0, 1)].map(s => p(s, a)), n); }
      for (const j of S) for (const k of S) { const n = [0, 0, 0]; n[b] = j * 2 - 1; n[c] = k * 2 - 1; this._aus([p(E(0, j, k), b), p(E(1, j, k), b), p(E(1, j, k), c), p(E(0, j, k), c)], n); } }
    for (const i of S) for (const j of S) for (const k of S) { const s = [i, j, k]; this._aus([p(s, 0), p(s, 1), p(s, 2)], ri(s)); }
  }
  // Gebogenes Rohr durch die Punkte P, für Schmiedeeisen, Ranken, Geländer. r: Halbmesser oder Funktion von 0 bis 1
  rohr(P, r, seg = 6, o = {}) {
    if (!this.stufe) { for (let i = 0; i + 1 < P.length; i++) this.rod(P[i], P[i + 1], typeof r === 'function' ? r(i / P.length) : r, 3); return; }
    const c = new THREE.CatmullRomCurve3(P.map(q => new V3(...q)), !!o.zu, 'centripetal'), n = Math.max(2, Math.round((o.n ?? (P.length - 1) * 6) * (this.stufe > 1 ? 1 : .5))), F = c.computeFrenetFrames(n, !!o.zu), R = typeof r === 'function' ? r : () => r, b = this.nv; if (this.stufe < 2) seg = Math.max(4, Math.ceil(seg * .7));
    for (let i = 0; i <= n; i++) { const t = i / n, q = c.getPointAt(t), a = F.normals[i], e = F.binormals[i], w = R(t); for (let j = 0; j <= seg; j++) { const g = j / seg * Math.PI * 2, x = Math.cos(g), y = Math.sin(g), N = [a.x * x + e.x * y, a.y * x + e.y * y, a.z * x + e.z * y]; this.vtx(this.tp([q.x + N[0] * w, q.y + N[1] * w, q.z + N[2] * w]), this.tn(N), j / seg, t); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const k = b + i * (seg + 1) + j; this.ix.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1); }
  }
  // Relief in Wandkoordinaten (x 0..w, y 0..h, Tiefe nach +z). tiefe(u, v) in m, farbe(u, v) als Zahl oder weggelassen. nx, ny: Raster in Stufe 2
  relief(w, h, nx, ny, tiefe, farbe) {
    const t = [.12, .5, 1][this.stufe], s = this.state; nx = Math.max(1, Math.round(nx * t)); ny = Math.max(1, Math.round(ny * t)); const b = this.nv, e = .5 / nx, g = .5 / ny;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny; if (farbe) this.set(farbe(u, v), ...s[1]); const N = [-(tiefe(u + e, v) - tiefe(u - e, v)) / (2 * e * w), -(tiefe(u, v + g) - tiefe(u, v - g)) / (2 * g * h), 1], l = Math.hypot(...N); this.vtx(this.tp([u * w, v * h, tiefe(u, v)]), this.tn(N.map(q => q / l)), u * w, v * h); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = b + j * (nx + 1) + i; this.ix.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); } this.restore(s);
  }
  // Mosaik in Wandkoordinaten: nx mal ny einzelne Steine. farbe(u, v) als Zahl, null lässt den Stein weg. Fugen zeichnet der Shader, sie verschwinden in der Ferne ohne Flimmern
  mosaik(w, h, nx, ny, farbe) {
    const t = [.12, .5, 1][this.stufe], s = this.state; nx = Math.max(1, Math.round(nx * t)); ny = Math.max(1, Math.round(ny * t)); const a = w / nx, c = h / ny, z = this.stufe ? .004 : .04;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = farbe((i + .5) / nx, (j + .5) / ny); if (q == null) continue; this.set(q, this.stufe ? 40 : 0); this.quad([i * a, j * c, z], [(i + 1) * a, j * c, z], [(i + 1) * a, (j + 1) * c, z], [i * a, (j + 1) * c, z], [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]); } this.restore(s);
  }
}

/* ---------- Bauen, im Worker oder ersatzweise auf der Seite ---------- */
// Vereinfachtes Netz für die Schatten: dieselben Punkte, aber Dreiecke nur zwischen Zellen der Größe s
function schattenIndex(P, I, s) {
  const Z = new Map(), n = P.length / 3, z = new Uint32Array(n), out = [], q = v => Math.floor(v / s) + 32768; for (let i = 0; i < n; i++) { const k = (q(P[i * 3]) * 65536 + q(P[i * 3 + 1])) * 65536 + q(P[i * 3 + 2]); let a = Z.get(k); if (a === undefined) Z.set(k, a = i); z[i] = a; }
  for (let i = 0; i < I.length; i += 3) { const a = z[I[i]], b = z[I[i + 1]], c = z[I[i + 2]]; if (a !== b && b !== c && a !== c) out.push(a, b, c); } return n > 65535 ? new Uint32Array(out) : new Uint16Array(out);
}
// hoehe: Geländehöhe an einem Ort, L: { x, z, ang, base } Lage des Ursprungs. Ergebnis: [Felder, übertragbare Speicher]
export function teilNetz(hoehe, key, stufe, L) {
  const d = FEIN[key], k = new FeinKit(stufe), c = Math.cos(L.ang), s = Math.sin(L.ang); k.H = (x, z) => { const y = hoehe(L.x + x * c + z * s, L.z - x * s + z * c); return (Number.isFinite(y) ? y : L.base) - L.base; }; d.build(k, stufe);
  const g = k.geometry(), b = g.boundingBox, o = { F: Object.entries(g.attributes).map(([n, q]) => [n, q.array, q.itemSize, q.normalized]), i: g.index.array, s: [...g.boundingSphere.center.toArray(), g.boundingSphere.radius], b: [b.min.toArray(), b.max.toArray()], sch: stufe && g.index.count >= 900 ? schattenIndex(g.attributes.position.array, g.index.array, stufe > 1 ? .035 : .06) : null };
  return [o, [...o.F.map(f => f[1].buffer), o.i.buffer, ...(o.sch ? [o.sch.buffer] : [])]];
}

/* ---------- Laden, Überblenden, Freigeben ---------- */
const NAH = [40, 55, 70], WEIT = [200, 300, 400], MB = [14, 28, 48], EINZEL = [4, 8, 12];                                          // je Grafikstufe: Abstand in m, Speicher aller feinen Teile, Speicher eines Teils
const SPAR = [null, [35, 320, 8, 2], [35, 320, 8, 2], [25, 280, 5, 1.5], [0, 200, 0, 0]], DAUER = .6, RUHE = 20000;     // dieselben Werte für ctx.spar 1 bis 4
const leer = function () { const b = this.array?.buffer; this.array = null; b?.transfer?.(0); };
export class Lupe {
  static SOLIDS = Object.values(FEIN).flatMap(d => d.fest || []);
  constructor(ctx, land) {
    this.ctx = ctx; this.teile = []; this.blenden = []; this.frei = []; this.group = new THREE.Group(); this.group.name = 'lupe'; ctx.scene.add(this.group); this.material = land.material; this.u = land.uniforms; this.n = 0; this.v = 0; this.alt = new V3(); this.belegt = 0;
    if (ctx.mehr) { NAH[2] = 100; WEIT[2] = 600; MB[2] = 96; EINZEL[2] = 16; }
    const s = ctx.spar ? SPAR[ctx.spar] : [NAH, WEIT, MB, EINZEL].map(a => a[ctx.quality] ?? a[1]); [this.nah, this.weit, this.mb, this.einzel] = s; this.stufe = ctx.spar || ctx.quality === 0 ? 1 : 2;
    for (const [key, d] of Object.entries(FEIN)) {
      const o = new THREE.Group(); o.name = key; o.matrixAutoUpdate = false; let L;
      if (d.an) { const it = land.items.find(q => q.key === d.an), g = land.group.children.find(q => q.name === d.an); if (!it || !g) { console.warn('Lupe: kein Wahrzeichen', d.an); continue; } L = { x: it.x, z: it.z, ang: g.rotation.y, base: g.position.y }; }
      else { const y = ctx.heightAt(d.c[0], d.c[1]); L = { x: d.c[0], z: d.c[1], ang: d.ang || 0, base: Number.isFinite(y) ? y : 144 }; }
      o.position.set(L.x, L.base, L.z); o.rotation.y = L.ang; o.updateMatrix(); o.updateMatrixWorld(true); this.group.add(o); const m = new V3(...(d.ort || [0, 0, 0])).applyMatrix4(o.matrixWorld);
      this.teile.push({ key, d, L, o, m, r: d.r ?? 5, fein: null, grob: null, mb: [0, 0], aus: false, D: 1e9 });
    }
    if (this.teile.length) (ctx.feinbau || ctx.baumeister)?.addEventListener('message', ({ data: e }) => { const A = this.auftrag; if (!e.lupe || !A || e.nr !== A.nr) return; this.auftrag = null; if (e.fehler) { console.warn('Lupe', A.t.key, e.fehler); if (e.laden) this.ohneWorker = true; else this.sperre(A.t, A.stufe); return; } this.neu(A.t, A.stufe, e.o); });
  }
  sperre(t, stufe) { if (stufe) t.aus = true; else t.ohneGrob = true; }
  // Fertige Felder als Netz, die Kopie im Hauptspeicher entfällt nach dem Hochladen
  neu(t, stufe, o) {
    const g = new THREE.BufferGeometry(), B = (a, n, w) => { const q = new THREE.BufferAttribute(a, n, w); q.onUpload(leer); return q; }; let by = o.i.byteLength; for (const [n, a, z, w] of o.F) { g.setAttribute(n, B(a, z, w)); by += a.byteLength; } g.setIndex(B(o.i, 1)); g.boundingSphere = new THREE.Sphere(new V3(...o.s.slice(0, 3)), o.s[3]); g.boundingBox = new THREE.Box3(new V3(...o.b[0]), new V3(...o.b[1])); by /= 1048576; t.mb[stufe ? 1 : 0] = by; t.dreiecke = o.i.length / 3;
    if (!o.i.length) { this.sperre(t, stufe); return; }
    if (stufe && by > this.einzel) { console.warn(`Lupe: ${t.key} braucht ${by.toFixed(1)} MB, erlaubt sind ${this.einzel}. Es bleibt bei der groben Fassung`); t.aus = true; return; }
    const m = new THREE.Mesh(g, this.material); m.name = t.key + (stufe ? '_fein' : '_grob'); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.fertig = this.material; t.o.add(m); m.updateMatrixWorld(true);
    if (o.sch) { const l = new THREE.BufferGeometry(); l.setAttribute('position', g.attributes.position); l.setIndex(B(o.sch, 1)); l.boundingSphere = g.boundingSphere; l.boundingBox = g.boundingBox; l.src = g.index; l.pos = g.attributes.position; const S = this.ctx.himmel?.saver?.geo || []; for (const w of S) w.set(g, l); g.addEventListener('dispose', () => { for (const w of S) w.delete(g); l.dispose(); }); } // sonst rechnet sky.js die Vereinfachung im Hauptfaden
    if (stufe) { t.fein = m; this.belegt += by; } else t.grob = m; this.blende(m, 1); if (stufe && t.grob) this.blende(t.grob, -1);
  }
  weg(t, art) { const m = t[art]; if (!m) return; t[art] = null; if (art === 'fein') this.belegt -= t.mb[1]; this.blende(m, -1, () => { t.o.remove(m); m.geometry.dispose(); }); }
  // Weicher Übergang: Punktmuster über DAUER Sekunden, beide Fassungen ergänzen sich Punkt für Punkt. Danach wieder das gemeinsame Material
  blende(m, ri, ende) {
    if (!this.bereit) { m.visible = ri > 0; ende?.(); return; } // Shader noch nicht fertig: ohne Übergang
    let b = this.blenden.find(q => q.m === m); if (!b) { b = { m, t: ri > 0 ? 0 : 1, mat: this.frei.pop() || this.muster() }; this.blenden.push(b); m.material = m.fertig = b.mat; } b.ri = ri; b.ende = ende; m.visible = true; b.mat.stand.value.set(b.t, ri > 0 ? 1 : 0);
  }
  muster() {
    const m = makeMaterial(this.u), v = m.onBeforeCompile, st = { value: new THREE.Vector2() }; m.name = 'lupe_blende'; m.stand = st; m.customProgramCacheKey = () => 'lupe_blende';
    // stand.x: Anteil sichtbar, stand.y: 1 kommt, 0 geht
    m.onBeforeCompile = s => { v(s); s.uniforms.uStand = st; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 uStand;').replace('void main() {', 'void main() { { float n=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))); if(uStand.y>.5?n>=uStand.x:n<1.-uStand.x)discard; }'); }; return m;
  }
  // Shader des Übergangs vorab im Hintergrund übersetzen, sonst fehlte das Teil beim ersten Mal kurz
  waerme(camera) {
    const f = this.teile.find(t => t.fein || t.grob); if (!f) return; const m = this.muster(), q = new THREE.Mesh((f.fein || f.grob).geometry, m); this.warm = q; q.castShadow = q.receiveShadow = true; this.frei.push(m); this.ctx.renderer.compileAsync(q, camera, this.ctx.scene).then(() => { this.bereit = true; }, () => {});
  }
  update(dt, camera) {
    if (!this.teile.length || !camera) return; const p = camera.position;
    for (let i = this.blenden.length - 1; i >= 0; i--) { const b = this.blenden[i]; b.t += b.ri * dt / DAUER; if (b.t > 0 && b.t < 1) { b.mat.stand.value.x = b.t; continue; } this.blenden.splice(i, 1); this.frei.push(b.mat); b.m.material = b.m.fertig = this.material; b.m.visible = b.t >= 1; b.ende?.(); }
    if (dt > 0) this.v += (Math.min(60, p.distanceTo(this.alt) / dt) - this.v) * Math.min(1, dt * 3); this.alt.copy(p); if (++this.n % 6) return; if (!this.warm) this.waerme(camera);
    const F = []; let b = null, bd = 1e9; const soll = (t, d, s) => { if (d < bd) { bd = d; b = [t, s]; } };
    for (const t of this.teile) { const d = t.D = Math.max(0, p.distanceTo(t.m) - t.r), W = Math.min(t.d.weit ?? this.weit, 2 * this.weit) * (this.ctx.reach || 1), N = this.nah * (t.d.nah ?? 1); t.F = false;
      if (d > W * 1.15 + 5) { this.weg(t, 'fein'); this.weg(t, 'grob'); continue; } if (d < W && !t.grob && t.d.grob !== false && !t.ohneGrob) soll(t, d, 0);
      if (N && !t.aus && d < (t.fein ? N * 1.25 + 5 : N)) F.push(t); }
    // Die nächsten zuerst, bis der Speicher verteilt ist. Unbekannte Teile zählen mit einem Drittel des Höchstwerts
    F.sort((a, c) => a.D - c.D); let mb = this.mb; for (const t of F) { const g = t.mb[1] || this.einzel / 3; if (g > mb) continue; mb -= g; t.F = true; }
    for (const t of this.teile) if (t.fein && !t.F) { if (t.grob) this.blende(t.grob, 1); this.weg(t, 'fein'); }
    if (this.v < (this.ctx.spar ? 9 : 16)) for (const t of F) if (t.F && !t.fein && (t.grob || t.d.grob === false || t.ohneGrob) && this.belegt + (t.mb[1] || this.einzel / 3) <= this.mb) { soll(t, t.D, this.stufe); break; }
    if (!b || this.ctx.spar && !this.ctx.los) return; const [t, stufe] = b, A = this.auftrag; if (A && performance.now() - A.t0 < RUHE) return; const w = !this.ohneWorker && (this.ctx.feinbau || this.ctx.baumeister);
    if (w) { this.auftrag = { t, stufe, nr: this.nr = (this.nr || 0) + 1, t0: performance.now() }; w.postMessage({ lupe: [t.key, stufe, t.L], nr: this.nr }); }
    else if (!stufe || this.v < .5) { try { this.neu(t, stufe, teilNetz(this.ctx.heightAt, t.key, stufe, t.L)[0]); } catch (e) { console.warn('Lupe', t.key, e); this.sperre(t, stufe); } } // ohne Worker nur im Stand
  }
  stand() { return { fein: this.teile.filter(t => t.fein).map(t => t.key), grob: this.teile.filter(t => t.grob).length, mb: +this.belegt.toFixed(2), blenden: this.blenden.length }; }
}
