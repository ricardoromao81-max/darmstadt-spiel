// Bauen im Raster (Modus Planen): die ganze Stadt in Quadrate geteilt, Felder antippen oder langziehen.
// Das Gitter liegt nur als Bild über dem Boden, es ändert nichts an der Stadt. Geladen wird die Datei mit planen.js.
import * as THREE from 'three';
export const GRUND = 12 * Math.PI / 180; // Hauptrichtung der Straßen in der Innenstadt: 60 Prozent der Meter im Umkreis von 800 m liegen höchstens 4 Grad daneben (verkehr.json)
const N = 96; // Höhen des Geländes unter dem Gitter

export function schneid(P, a, w, s) { // Vieleck an einer Gitterlinie abschneiden, a: Achse, behalten wird s * (p - w) >= 0
  const o = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], d = s * (p[a] - w), e = s * (q[a] - w); if (d >= 0) o.push(p); if (d >= 0 != e >= 0) { const t = d / (d - e); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return o;
}
const flaeche = r => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return Math.abs(a / 2); };
const kasten = r => [Math.min(...r.map(p => p[0])), Math.min(...r.map(p => p[1])), Math.max(...r.map(p => p[0])), Math.max(...r.map(p => p[1]))];
const zufall = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); }; // je Stelle immer gleich

export class Raster {
  constructor(w) { this.w = w; this.g = 5; this.stelle(); this.sel = null; this.an = false; this.heiss = null; }
  stelle(w = GRUND, x = 0, z = 0) { this.r = w; this.x = x; this.z = z; this.c = Math.cos(w); this.s = Math.sin(w); }
  /* ---------- Rechnen: Welt [x, z] in Gitter [u, v] und zurück, in Metern ---------- */
  hin(x, z) { x -= this.x; z -= this.z; return [x * this.c - z * this.s, x * this.s + z * this.c]; }
  her(u, v) { return [this.x + u * this.c + v * this.s, this.z - u * this.s + v * this.c]; }
  feld(x, z) { return this.hin(x, z).map(e => Math.floor(e / this.g)); }
  // Felder zwischen zwei Ecken, R: [i0, j0, i1, j1] einschließlich, höchstens 60 je Richtung
  bereich([a, b], [c, d]) { const k = (p, q) => p + Math.max(-59, Math.min(59, q - p)); c = k(a, c); d = k(b, d); return [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)]; }
  rand(R) { const g = this.g; return [R[0] * g, R[1] * g, (R[2] + 1) * g, (R[3] + 1) * g]; }
  vieleck([a, b, c, d]) { return [[a, b], [c, b], [c, d], [a, d]].map(p => this.her(...p)); }
  // Vieleck ohne den Bereich B (Gittermaße). null: nicht berührt, sonst die Reste
  ohne(P, B) {
    const Q = P.map(p => this.hin(...p)), k = kasten(Q); if (k[2] <= B[0] + .01 || k[0] >= B[2] - .01 || k[3] <= B[1] + .01 || k[1] >= B[3] - .01) return null; const m = schneid(schneid(Q, 0, B[0], 1), 0, B[2], -1), i = schneid(schneid(m, 1, B[1], 1), 1, B[3], -1); if (i.length < 3 || flaeche(i) < .05) return null;
    return [schneid(Q, 0, B[0], -1), schneid(Q, 0, B[2], 1), schneid(m, 1, B[1], -1), schneid(m, 1, B[3], 1)].filter(q => q.length > 2 && flaeche(q) > .3).map(q => q.map(p => this.her(...p)));
  }
  eck(P) { if (P.length != 4) return null; const Q = P.map(p => this.hin(...p)), k = kasten(Q); return Q.every(p => (Math.abs(p[0] - k[0]) < .02 || Math.abs(p[0] - k[2]) < .02) && (Math.abs(p[1] - k[1]) < .02 || Math.abs(p[1] - k[3]) < .02)) ? k : null; } // Rechteck im Gitter?
  plus(A, B) { const e = (p, q) => Math.abs(p - q) < .02; return e(A[1], B[1]) && e(A[3], B[3]) && (e(A[2], B[0]) || e(A[0], B[2])) || e(A[0], B[0]) && e(A[2], B[2]) && (e(A[3], B[1]) || e(A[1], B[3])) ? [Math.min(A[0], B[0]), Math.min(A[1], B[1]), Math.max(A[2], B[2]), Math.max(A[3], B[3])] : null; } // zwei Rechtecke, die zusammen eins ergeben
  // Stellen für Bäume mit Abstand ab, gleichmäßig verteilt und leicht versetzt. Dieselben Felder ergeben immer dieselben Stellen
  stellen(B, ab, max = 200) {
    const b = B[2] - B[0], h = B[3] - B[1]; let nx = Math.max(1, Math.round(b / ab)), nz = Math.max(1, Math.round(h / ab)); if (nx * nz > max) { const f = Math.sqrt(max / nx / nz); nx = Math.max(1, Math.floor(nx * f)); nz = Math.max(1, Math.floor(nz * f)); } const L = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const p = Math.round(B[0]) + i, q = Math.round(B[1]) + j, e = k => nx * nz > 1 ? (zufall(p, q, k) - .5) * .3 : 0; L.push([...this.her(B[0] + (i + .5 + e(1)) * b / nx, B[1] + (j + .5 + e(2)) * h / nz), zufall(p, q, 3)]); } return L;
  }
  /* ---------- Bild ---------- */
  // sel: { R: Felder, f: Farbe, k: Deckkraft }
  zeig(an) { if (an == this.an) return; this.an = an; if (!an) this.sel = null; const p = this.w.post; if (!p) return; if (an && !this.mat) this._material(p); }
  weg() { this.zeig(false); this.mat?.dispose(); this.tH?.dispose(); this.mat = this.tH = null; }
  _material(p) {
    this.H = new Uint16Array(N * N); this.tH = new THREE.DataTexture(this.H, N, N, THREE.RedFormat, THREE.HalfFloatType); this.tH.minFilter = this.tH.magFilter = THREE.LinearFilter; this.ho = null;
    this.mat = p.M({ tD: p.tD, nf: p.nf, pr: p.pr, cw: { value: new THREE.Matrix4() }, tH: { value: this.tH }, hO: { value: new THREE.Vector4() }, o: { value: new THREE.Vector4() }, g: { value: 5 }, B: { value: new THREE.Vector4() }, F: { value: new THREE.Vector4() }, li: { value: 0 } }, `uniform sampler2D tD,tH; uniform vec2 nf,pr; uniform mat4 cw; uniform vec4 hO,o,B,F; uniform float g,li;
      void main(){ float d=textureLod(tD,v,0.).r,z=nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); vec3 w=(cw*vec4((v*2.-1.)*pr*z,-z,1.)).xyz; vec2 e=w.xz-o.xy,q=vec2(e.x*o.z-e.y*o.w,e.x*o.w+e.y*o.z),px=clamp(fwidth(q),vec2(.004),vec2(li*2.5));
        vec2 h=(w.xz-hO.xy)*hO.z; if(d>.99999||h.x<0.||h.y<0.||h.x>1.||h.y>1.) discard; float bo=1.-smoothstep(.7,1.2,abs(w.y-hO.w-textureLod(tH,h,0.).r)); // nur der Boden, nicht Dächer und Kronen
        vec2 a=abs(fract(q/g-.5)-.5)*g/px; float l=min(a.x,a.y),dicht=smoothstep(5.,14.,g/max(px.x,px.y)); vec4 c=vec4(vec3(1.-smoothstep(.7,1.5,l)*.9),bo*dicht*max(.32*(1.-smoothstep(.5,1.3,l)),.16*(1.-smoothstep(1.,2.6,l))));
        if(F.a>0.){ vec2 s=min(q-B.xy,B.zw-q); float in1=min(s.x,s.y),r=abs(in1)/max(px.x,px.y); if(in1>0.) c=mix(vec4(F.rgb,F.a*mix(.35,1.,bo)),vec4(1.),.55*bo*dicht*(1.-smoothstep(.5,1.3,l))); float ra=(1.-smoothstep(1.4,2.4,r))*mix(.45,1.,bo); c=mix(c,vec4(1.),ra); }
        if(c.a<.004) discard; gl_FragColor=c; }`); this.mat.transparent = true;
  }
  // K: Blick { x, z, h }, danach kommen die Hilfen (Umrisse, Bäume in der Vorschau) über das Wärmebild, das sie sonst einfärbt
  bild(p, K, hilf, waerme) {
    if (this.an && this.mat) {
      const L = K.h * 3.4, c = this.w.city, U = this.mat.uniforms, a = this.ho; if (!a || Math.hypot(a.x - K.x, a.z - K.z) > L * .06 || Math.abs(a.L / L - 1) > .12) { const x0 = K.x - L / 2, z0 = K.z - L / 2, y = c.terrain(K.x, K.z), h = THREE.DataUtils.toHalfFloat; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) this.H[j * N + i] = h(c.terrain(x0 + (i + .5) / N * L, z0 + (j + .5) / N * L) - y); this.tH.needsUpdate = true; this.ho = { x: K.x, z: K.z, L }; U.hO.value.set(x0, z0, 1 / L, y); }
      U.cw.value.copy(p.cam.matrixWorld); U.o.value.set(this.x, this.z, this.c, this.s); U.g.value = this.g; U.li.value = K.h / p.h * 1.3; const s = this.sel; if (s) { U.B.value.set(...this.rand(s.R)); const f = new THREE.Color(s.f); f.getRGB(f, THREE.SRGBColorSpace); U.F.value.set(f.r, f.g, f.b, s.k ?? .5); } else U.F.value.w = 0; p.pass(this.mat, null);
    }
    if (waerme && hilf.children.length) { p.r.setRenderTarget(null); p.r.render(hilf, p.cam); }
  }
}
