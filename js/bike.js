// Fahrrad mit Fahrer, dazu der gemeinsame Baukasten (Geometrie, Material, SDF Vernetzung) für street.js und traffic.js
import * as THREE from 'three';

const V3 = THREE.Vector3, M4 = THREE.Matrix4;
export const v3 = (x, y, z) => new V3(x, y, z);
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const _c = new THREE.Color(), _v = new V3(), _n = new V3(), _nm = new THREE.Matrix3();

/* ---------- Geometrie Sammler: Position, Normale, Farbe, UV, aMat(rau, metall, leuchten, Tönung) ---------- */
const segs = n => GB.q === 1 ? n : Math.max(3, Math.round(n * GB.q));
// Kasten und Kugel wie in three.js, aber ohne Zwischenobjekte je Punkt
{ const B = THREE.BufferGeometry.prototype, box = B.computeBoundingBox, kugel = B.computeBoundingSphere, roh = g => { const p = g.attributes.position; return p && p.array instanceof Float32Array && !p.isInterleavedBufferAttribute && p.itemSize == 3 && !g.morphAttributes.position ? p : null; };
  const kasten = (p, b) => { const A = p.array, n = p.count * 3; let a = Infinity, c = Infinity, d = Infinity, u = -Infinity, v = -Infinity, w = -Infinity; for (let i = 0; i < n; i += 3) { const x = A[i], y = A[i + 1], z = A[i + 2]; if (x < a) a = x; if (x > u) u = x; if (y < c) c = y; if (y > v) v = y; if (z < d) d = z; if (z > w) w = z; } b.min.set(a, c, d); b.max.set(u, v, w); return b; }, _b = new THREE.Box3();
  B.computeBoundingBox = function () { const p = roh(this); if (!p) return box.call(this); kasten(p, this.boundingBox ||= new THREE.Box3()); };
  B.computeBoundingSphere = function () { const p = roh(this); if (!p) return kugel.call(this); const s = this.boundingSphere ||= new THREE.Sphere(), m = kasten(p, _b).getCenter(s.center), A = p.array, n = p.count * 3, X = m.x, Y = m.y, Z = m.z; let r = 0; for (let i = 0; i < n; i += 3) { const x = A[i] - X, y = A[i + 1] - Y, z = A[i + 2] - Z, q = x * x + y * y + z * z; if (q > r) r = q; } s.radius = Math.sqrt(r); }; }
export class GB {
  static q = 1;
  constructor(skin = false) {
    this.p = []; this.n = []; this.c = []; this.u = []; this.m = []; this.i = []; this.skin = skin; this.si = []; this.sw = [];
    this.M = new M4(); this.bone = 0; this.set('#ffffff');
  }
  // e: 0..1.9 Nachtlicht, 2 rot 3 gelb 4 grün (Ampel), 5 Fahrzeuglicht, 6 immer, 7/8 Fußgänger rot/grün. t: Anteil Instanzfarbe
  set(hex, r = 0.6, me = 0, e = 0, t = 0) { hex.isColor ? _c.copy(hex) : _c.set(hex); this.col = [_c.r, _c.g, _c.b]; this.mt = [r, me, e, t]; return this; }
  at(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
    this.M.compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(s, s, s)); return this;
  }
  id() { this.M.identity(); return this; }
  vert(x, y, z, nx, ny, nz, u = 0.002, v = 0.002, shade = 1) {
    const k = this.p.length / 3;
    _v.set(x, y, z).applyMatrix4(this.M); _n.set(nx, ny, nz).transformDirection(this.M);
    this.p.push(_v.x, _v.y, _v.z); this.n.push(_n.x, _n.y, _n.z);
    this.c.push(this.col[0] * shade, this.col[1] * shade, this.col[2] * shade); this.u.push(u, v); this.m.push(this.mt[0], this.mt[1], this.mt[2], this.mt[3]);
    if (this.skin) { this.si.push(this.bone, 0, 0, 0); this.sw.push(1, 0, 0, 0); }
    return k;
  }
  tri(a, b, c) { this.i.push(a, b, c); return this; }
  geo(g, M) { // beliebige three Geometrie anhängen
    const S = this.M; if (M) this.M = S.clone().multiply(M);
    const P = g.attributes.position, N = g.attributes.normal, b = this.p.length / 3;
    const flip = this.M.determinant() < 0;
    for (let k = 0; k < P.count; k++) this.vert(P.getX(k), P.getY(k), P.getZ(k), N.getX(k), N.getY(k), N.getZ(k));
    const I = g.index ? g.index.array : null, L = I ? I.length : P.count;
    for (let k = 0; k < L; k += 3) { const a = I ? I[k] : k, c = I ? I[k + 1] : k + 1, d = I ? I[k + 2] : k + 2; flip ? this.i.push(b + a, b + d, b + c) : this.i.push(b + a, b + c, b + d); }
    this.M = S; g.dispose(); return this;
  }
  // GB.q: Rundheit. Nahe Fassungen bauen mit mehr, ferne mit weniger Segmenten
  tube(a, b, r0, r1 = r0, seg = 8, open = false) { // a,b als [x,y,z]
    seg = segs(seg);
    const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), L = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.divideScalar(L));
    return this.geo(new THREE.CylinderGeometry(r1, r0, L, seg, 1, open), new M4().compose(A.add(B).multiplyScalar(0.5), q, new V3(1, 1, 1)));
  }
  curve(pts, r, seg = 6, steps = 0, closed = false, tension = 0.5) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p)), closed, 'centripetal', tension);
    return this.geo(new THREE.TubeGeometry(c, GB.q < 1 ? Math.max(pts.length, Math.round((steps || pts.length * 5) * GB.q * 0.8)) : steps || pts.length * 5, r, segs(seg), closed));
  }
  box(x, y, z, w, h, d, b = 0, rot) { // Mitte, Maße, Fase
    const S = this.M; if (rot) this.M = S.clone().multiply(new M4().makeRotationFromEuler(new THREE.Euler(...rot)).setPosition(x, y, z)); else this.M = S.clone().multiply(new M4().makeTranslation(x, y, z));
    const H = [w / 2, h / 2, d / 2], ax = [[1, 2, 0], [2, 0, 1], [0, 1, 2]];
    b = GB.q < 0.7 ? 0 : Math.min(b, H[0], H[1], H[2]);
    for (const [ui, vi, wi] of ax) for (const s of [1, -1]) {
      const U = b ? [-H[ui], -H[ui] + b, H[ui] - b, H[ui]] : [-H[ui], H[ui]], W = b ? [-H[vi], -H[vi] + b, H[vi] - b, H[vi]] : [-H[vi], H[vi]];
      const k0 = this.p.length / 3, n = U.length;
      for (const vv of W) for (const uu of U) {
        const q = [0, 0, 0]; q[ui] = uu; q[vi] = vv; q[wi] = s * H[wi];
        if (b) {
          const c = q.map((a, i) => clamp(a, -H[i] + b, H[i] - b)), o = q.map((a, i) => a - c[i]), l = Math.hypot(...o);
          this.vert(c[0] + o[0] / l * b, c[1] + o[1] / l * b, c[2] + o[2] / l * b, o[0] / l, o[1] / l, o[2] / l);
        } else this.vert(...q, wi === 0 ? s : 0, wi === 1 ? s : 0, wi === 2 ? s : 0);
      }
      for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
        const a = k0 + j * n + i, c = a + 1, e = a + n, f = e + 1;
        s > 0 ? this.i.push(a, c, f, a, f, e) : this.i.push(a, f, c, a, e, f);
      }
    }
    this.M = S; return this;
  }
  lathe(prof, seg = 24, M, a0 = 0, al = Math.PI * 2) { if (GB.q < 0.7 && prof.length > 6) prof = prof.filter((_, i) => i % 2 === 0 || i === prof.length - 1); return this.geo(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), segs(seg), a0, al), M); }
  ball(x, y, z, r, sx = 1, sy = 1, sz = 1, seg = 12) { seg = segs(seg); return this.geo(new THREE.SphereGeometry(r, seg, Math.max(3, seg * 0.7 | 0)), new M4().makeScale(sx, sy, sz).setPosition(x, y, z)); }
  // Bildtafel: Ecken unten links, unten rechts, oben rechts, oben links; cell=[u0,v0,u1,v1]
  quad(P, cell = null, n = 1) {
    const [a, b, c, d] = P, e = _nv1.fromArray(b).sub(_nv2.fromArray(a)), f = _nv3.fromArray(d).sub(_nv2), nn = e.clone().cross(f).normalize();
    const k = this.p.length / 3, C = cell || [0.002, 0.002, 0.002, 0.002];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const s = i / n, t = j / n, q = [0, 1, 2].map(x => lerp(lerp(a[x], b[x], s), lerp(d[x], c[x], s), t));
      this.vert(...q, nn.x, nn.y, nn.z, lerp(C[0], C[2], s), lerp(C[1], C[3], t));
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = k + j * (n + 1) + i; this.i.push(q, q + 1, q + n + 2, q, q + n + 2, q + n + 1); }
    return this;
  }
  panel(x, y, z, w, h, cell, ry = 0, rx = 0) { // senkrechte Tafel, Vorderseite +z, Drehung um y
    const S = this.M; this.M = S.clone().multiply(new M4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).setPosition(x, y, z));
    this.quad([[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0]], cell); this.M = S; return this;
  }
  build() {
    const g = new THREE.BufferGeometry(), A = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s));
    A('position', this.p, 3); g.setAttribute('normal', new THREE.BufferAttribute(Int16Array.from({ length: this.n.length / 3 * 4 }, (_, i) => i % 4 < 3 ? Math.round(Math.max(-1, Math.min(1, this.n[(i >> 2) * 3 + i % 4])) * 32767) : 0), 4, true)); A('color', this.c, 3); A('uv', this.u, 2); A('aMat', this.m, 4);
    if (this.skin) { g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(this.si), 4)); A('skinWeight', this.sw, 4); }
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1));
    g.computeBoundingSphere(); return g;
  }
}
// Wertrauschen für Falten
const hsh = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  const L = (q, w) => lerp(hsh(i, q, w), hsh(i + 1, q, w), a); return lerp(lerp(L(j, k), L(j + 1, k), b), lerp(L(j, k + 1), L(j + 1, k + 1), b), c);
}
const _nv1 = new V3(), _nv2 = new V3(), _nv3 = new V3();

/* ---------- Material: Eckfarben plus aMat, wahlweise Atlas und Instanztönung ---------- */
// opt: atlas {map, mat}, inst (iTint vec4), side, extraVertex {pars, normal, begin}, cloth
export function vmat(ctx, opt = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: opt.side ?? THREE.FrontSide, transparent: !!opt.transparent, opacity: opt.opacity ?? 1, depthWrite: !opt.transparent });
  if (opt.atlas) { m.map = opt.atlas.map; (opt.atlas.nutzer ||= []).push(m); }
  if (ctx.spar && opt.transparent) m.forceSinglePass = true; /* ein Programm statt zwei */
  if (opt.alphaTest) m.alphaTest = opt.alphaTest;
  m.envMapIntensity = opt.env ?? 1;
  const U = ctx.uniforms || {}, night = U.night || { value: 0 }, time = U.time || { value: 0 };
  m.onBeforeCompile = s => {
    s.uniforms.uNight = night; s.uniforms.uTimeS = time; if (opt.atlas) s.uniforms.uMatTex = { value: opt.atlas.mat };
    if (opt.uniforms) Object.assign(s.uniforms, opt.uniforms);
    const ev = opt.vertex || {};
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aMat; varying vec4 vMatA; varying vec4 vTintA; varying vec3 vObj; uniform float uTimeS; ${opt.alter ? 'varying float vAlt;' : ''}
      ${opt.inst ? 'attribute vec4 iTint;' : ''} ${ev.pars || ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n ${ev.normal || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vObj=position; vMatA=aMat; vTintA=${opt.inst ? 'iTint' : 'vec4(1.)'}; ${opt.alter ? 'vAlt=fract(sin(dot(floor(instanceMatrix[3].xz*4.+.5),vec2(12.9898,78.233)))*43758.5453);' : ''} ${ev.begin || ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vMatA; varying vec4 vTintA; varying vec3 vObj; uniform float uNight; uniform float uTimeS; ${opt.alter ? 'varying float vAlt;' : ''} ${opt.fpars || ''} ${opt.atlas ? 'uniform sampler2D uMatTex;' : ''}
      float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
        return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 mTex=${opt.atlas ? 'texture2D(uMatTex,vMapUv).rgb' : 'vec3(1.)'};`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${opt.frag || 'diffuseColor.rgb*=mix(vec3(1.),vTintA.rgb,clamp(vMatA.w*mTex.g*3.5,0.,1.));'} float aRauh=0.; ${opt.alter || ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMatA.x*mTex.r+aRauh,.04,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMatA.y;')
      .replace('#include <emissivemap_fragment>', `{ float k=vMatA.z, e=0., aus=0.;
        if(k>0.){ if(k<1.95) e=k*uNight*3.5;
          else if(k<4.5||k>6.5){ float t=vTintA.w>5.? vTintA.w-10. : fract(uTimeS/46.+vTintA.w); float g=step(t,.42), y=step(.42,t)*step(t,.48)+step(.965,t), r=step(.48,t);
            e= k<2.5? r : k<3.5? y : k<4.5? g : k<7.5? 1.-step(.52,t)*step(t,.86) : step(.52,t)*step(t,.86);
            e=e*(1.6+uNight*2.)*step(vTintA.w,19.); aus=1.-min(e,1.); }
          else if(k<5.5){ float red=step(diffuseColor.g*3.,diffuseColor.r); float w=vTintA.w; e=w<-.5? red*(1.+uNight*2.) : w>2.5? (1.-red)*(.5+uNight*2.6) : w>0.? (uNight*2.6+.12*(1.-red)+red*step(1.5,w)*2.2) : 0.; }
          else e=.9; }
        ${opt.blink ? `if(k>4.5&&k<5.5){ vec3 dc=diffuseColor.rgb; float bw=fract(vTintA.w)*step(1.,vTintA.w), am=${opt.blink}; if(am>.5){ e=0.; if(bw>.1&&(bw>.35||(bw>.25?vObj.x<0.:vObj.x>0.))&&fract(uTimeS*1.5+dot(vTintA.rgb,vec3(3.1,5.7,7.3)))<.52) totalEmissiveRadiance+=vec3(1.,.2,.0)*(1.5+uNight*1.2); } }` : ''}
        totalEmissiveRadiance+=diffuseColor.rgb*e*mTex.b*(k<1.95?vec3(1.,.84,.62):vec3(1.)); diffuseColor.rgb*=1.-.9*aus; }`);
    if (opt.lack) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + opt.lack);
    if (opt.stoff) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + opt.stoff);
    if (opt.cloth) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { // feiner Stoff: Falten und Gewebe als Störung der Normalen, nur auf rauen Teilen
        float w=smoothstep(.7,.85,vMatA.x); vec3 q=vObj*vec3(19.,13.,19.); float e=.08;
        float a=n3(q),b=n3(q+vec3(e,0,0)),c=n3(q+vec3(0,e,0)),d=n3(q+vec3(0,0,e));
        vec3 g=vec3(b-a,c-a,d-a)/e; vec3 q2=q*4.7; a=n3(q2);
        g+=.35*vec3(n3(q2+vec3(e,0,0))-a,n3(q2+vec3(0,e,0))-a,n3(q2+vec3(0,0,e))-a)/e;
        vec3 vg=normalize((viewMatrix*vec4(g+1e-5,0.)).xyz)*length(g); normal=normalize(normal-.16*w*(vg-dot(vg,normal)*normal)); }`);
  };
  m.customProgramCacheKey = () => 'vm' + (opt.key || '') + [!!opt.atlas, !!opt.inst, !!opt.cloth].join();
  return m;
}

/* ---------- Weiche Körper: Kegelstümpfe mit runden Enden, weich verschmolzen, als Netz (surface nets) ---------- */
export class Blob {
  constructor() { this.q = []; this.disp = null; this.cut = null; }
  // a,b Enden, ra,rb Radien, o: {k Verschmelzung, s Streckung [x,y,z], bone, neg}
  cap(a, b, ra, rb = ra, o = {}) {
    const s = o.s || [1, 1, 1], A = [a[0] / s[0], a[1] / s[1], a[2] / s[2]], B = [b[0] / s[0], b[1] / s[1], b[2] / s[2]];
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
    this.q.push({ s, A, d, il: l2 > 1e-9 ? 1 / l2 : 0, ra, dr: rb - ra, k: o.k ?? 0.03, bone: o.bone ?? 0, neg: !!o.neg, m: Math.min(...s), R: Math.max(ra, rb) * Math.max(...s) }); return this;
  }
  one(e, x, y, z) {
    x = x / e.s[0] - e.A[0]; y = y / e.s[1] - e.A[1]; z = z / e.s[2] - e.A[2];
    const d = e.d; let t = (x * d[0] + y * d[1] + z * d[2]) * e.il; t = t < 0 ? 0 : t > 1 ? 1 : t;
    x -= d[0] * t; y -= d[1] * t; z -= d[2] * t;
    return (Math.sqrt(x * x + y * y + z * z) - e.ra - e.dr * t) * e.m;
  }
  f(x, y, z) {
    let D = 1e3; const Q = this.q;
    for (let i = 0; i < Q.length; i++) {
      const e = Q[i]; let d = this.one(e, x, y, z);
      if (e.neg) { d = -d; const h = Math.max(e.k - Math.abs(D - d), 0) / e.k; D = Math.max(D, d) + h * h * e.k * 0.25; }
      else { const h = Math.max(e.k - Math.abs(D - d), 0) / e.k; D = Math.min(D, d) - h * h * e.k * 0.25; }
    }
    if (this.disp && D < 0.08) D += this.disp(x, y, z);
    if (this.cut) { const c = this.cut(x, y, z), K = this.ck || 0.004, h = Math.max(K - Math.abs(D - c), 0) / K; D = Math.max(D, c) + h * h * K * 0.25; }
    return D;
  }
  // adj: Nachbarschaft der Knochen fürs weiche Gewicht; color(x,y,z,d)->hex optional; M Lage beim Ablegen
  mesh(gb, h, o = {}) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const e of this.q) if (!e.neg) for (const t of [0, 1]) for (let a = 0; a < 3; a++) { const c = (e.A[a] + e.d[a] * t) * e.s[a], r = Math.max(e.ra, e.ra + e.dr) * e.s[a] + h * 2 + 0.012; lo[a] = Math.min(lo[a], c - r); hi[a] = Math.max(hi[a], c + r); }
    const n = [0, 1, 2].map(a => Math.ceil((hi[a] - lo[a]) / h) + 1), [nx, ny, nz] = n, F = new Float32Array(nx * ny * nz).fill(1), B = 5, rad = B * h * 0.95 + 0.03;
    const f = (x, y, z) => this.f(x, y, z);
    for (let K = 0; K < nz; K += B) for (let J = 0; J < ny; J += B) for (let I = 0; I < nx; I += B) {
      const c = f(lo[0] + (I + B / 2) * h, lo[1] + (J + B / 2) * h, lo[2] + (K + B / 2) * h), skip = Math.abs(c) > rad;
      for (let k = K; k < Math.min(nz, K + B); k++) for (let j = J; j < Math.min(ny, J + B); j++) for (let i = I; i < Math.min(nx, I + B); i++)
        F[i + nx * (j + ny * k)] = skip ? c : f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
    }
    const id = new Int32Array(nx * ny * nz).fill(-1), S = [1, nx, nx * ny], e = h * 0.6;
    const pos = [];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const o0 = i + nx * (j + ny * k); let c = 0, X = 0, Y = 0, Z = 0, mask = 0;
      for (let v = 0; v < 8; v++) if (F[o0 + (v & 1) + (v >> 1 & 1) * nx + (v >> 2) * S[2]] < 0) mask |= 1 << v;
      if (mask === 0 || mask === 255) continue;
      for (let v = 0; v < 8; v++) for (let a = 0; a < 3; a++) if (!(v >> a & 1)) {
        const w = v | 1 << a; if ((mask >> v & 1) === (mask >> w & 1)) continue;
        const f0 = F[o0 + (v & 1) + (v >> 1 & 1) * nx + (v >> 2) * S[2]], f1 = F[o0 + (w & 1) + (w >> 1 & 1) * nx + (w >> 2) * S[2]], t = f0 / (f0 - f1);
        X += (v & 1) + (a === 0 ? t : 0); Y += (v >> 1 & 1) + (a === 1 ? t : 0); Z += (v >> 2) + (a === 2 ? t : 0); c++;
      }
      X = lo[0] + (i + X / c) * h; Y = lo[1] + (j + Y / c) * h; Z = lo[2] + (k + Z / c) * h;
      let gx = f(X + e, Y - e, Z - e), gy = f(X - e, Y - e, Z + e), gz = f(X - e, Y + e, Z - e), gw = f(X + e, Y + e, Z + e);
      let ax = gx - gy - gz + gw, ay = -gx - gy + gz + gw, az = -gx + gy - gz + gw; const l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l;
      const d = (gx + gy + gz + gw) / 4; X -= ax * d * 0.8; Y -= ay * d * 0.8; Z -= az * d * 0.8;
      const ao = clamp(f(X + ax * 0.04, Y + ay * 0.04, Z + az * 0.04) / 0.04, 0, 1) * 0.45 + 0.55;
      if (o.color) gb.set(...o.color(X, Y, Z, ax, ay, az));
      const idx = id[o0] = gb.vert(X, Y, Z, ax, ay, az, 0.002, 0.002, ao);
      if (o.adj) this.weights(gb, idx, X, Y, Z, o.adj);
      if (o.each) o.each(idx, X, Y, Z);
      pos.push(idx);
    }
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const o0 = i + nx * (j + ny * k), s0 = F[o0] < 0;
      for (let a = 0; a < 3; a++) {
        if (s0 === F[o0 + S[a]] < 0) continue;
        const u = S[(a + 1) % 3], w = S[(a + 2) % 3], p = id[o0], q = id[o0 - u], r = id[o0 - u - w], t = id[o0 - w];
        if (p < 0 || q < 0 || r < 0 || t < 0) continue;
        s0 ? gb.i.push(p, q, r, p, r, t) : gb.i.push(p, r, q, p, t, r);
      }
    }
    return gb;
  }
  weights(gb, idx, x, y, z, adj) {
    const D = {}; let bd = 1e9, bb = 0;
    for (const e of this.q) if (!e.neg) { const d = this.one(e, x, y, z); if (!(e.bone in D) || d < D[e.bone]) D[e.bone] = d; if (d < bd) { bd = d; bb = e.bone; } }
    const L = [[bb, 1]]; let s = 1;
    for (const b of adj[bb] || []) if (b in D) { const w = Math.exp(-(D[b] - bd) / 0.022); if (w > 0.02) { L.push([b, w]); s += w; } }
    L.sort((a, b) => b[1] - a[1]); L.length = Math.min(4, L.length); s = L.reduce((q, a) => q + a[1], 0);
    for (let a = 0; a < 4; a++) { gb.si[idx * 4 + a] = L[a] ? L[a][0] : 0; gb.sw[idx * 4 + a] = L[a] ? L[a][1] / s : 0; }
  }
}

/* ---------- Maße des Rads (m), vorne = -z ---------- */
const WR = 0.351, FA = [0, WR, -0.525], RA = [0, WR, 0.525], BB = [0, 0.28, 0.08], CR = 0.17, PX = 0.135;
const HA = 71 * Math.PI / 180, AX = [0, Math.sin(HA), Math.cos(HA)], A0 = [0, 0.3363, -0.4825]; // Lenkachse
const ax = t => [0, A0[1] + AX[1] * t, A0[2] + AX[2] * t];
const st = t => [0, BB[1] + 0.9563 * t, BB[2] + 0.2924 * t]; // Sitzrohr
const GRIP = [0.285, 1.095, -0.225], GDIR = new V3(0.743, 0, 0.669);
const RX = new M4().makeRotationZ(Math.PI / 2); // Drehkörper auf die x Achse
const PAINT = '#1d4a44', BLK = '#17181a', ALU = '#a9adb0', STEEL = '#8d9194', RUB = '#1b1b1b';
const mir = (p, s) => [p[0] * s, p[1], p[2]];

function wheelGeo(low = 0, lite = false) { // Mitte im Ursprung, Achse x
  const g = new GB(), seg = low > 1 ? 12 : low ? 20 : lite ? 56 : 72;
  g.set('#1c1c1d', 0.92); const T = []; const nT = low > 1 ? 3 : low ? 6 : lite ? 10 : 14;
  for (let i = 0; i <= nT; i++) { const a = -0.72 * Math.PI + i / nT * 1.44 * Math.PI; T.push([0.3295 + Math.cos(a) * 0.0215, -Math.sin(a) * 0.0205]); }
  g.lathe(T, seg, RX);
  if (!low) { // Reflexstreifen und Profil
    for (const s of [1, -1]) { g.set('#b9bcbc', 0.35, 0.1); g.lathe(s > 0 ? [[0.3325, 0.0209], [0.3275, 0.0212]] : [[0.3275, -0.0212], [0.3325, -0.0209]], seg, RX); }
    g.set('#131313', 0.95); if (!lite) for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2; g.box(i % 2 ? 0.0038 : -0.0038, Math.cos(a) * 0.3503, Math.sin(a) * 0.3503, 0.006, 0.0018, 0.013, 0, [a, 0, 0]); }
  }
  g.set('#26282a', 0.38, 0.75); g.lathe([[0.314, 0.0115], [0.304, 0.0125], [0.2945, 0.006], [0.2945, -0.006], [0.304, -0.0125], [0.314, -0.0115]], seg, RX);
  g.set('#c4c8ca', 0.3, 0.85);
  const N = low > 1 ? 8 : low ? 14 : 36;
  for (let i = 0; i < N; i++) {
    const side = i % 2 ? 1 : -1, a = i / N * Math.PI * 2, lead = (i >> 1) % 2 ? 1 : -1, b = a + lead * 1.02;
    g.tube([side * 0.028, Math.cos(b) * 0.023, Math.sin(b) * 0.023], [side * 0.004, Math.cos(a) * 0.296, Math.sin(a) * 0.296], low ? 0.0018 : 0.00125, undefined, 3, true);
  }
  g.set('#2a2c2e', 0.35, 0.7); g.lathe([[0.006, 0.05], [0.0145, 0.05], [0.0145, 0.036], [0.026, 0.031], [0.026, 0.026], [0.0135, 0.018], [0.0135, -0.018], [0.026, -0.026], [0.026, -0.031], [0.0145, -0.036], [0.0145, -0.05], [0.006, -0.05]], low ? 8 : 20, RX);
  g.set('#9a9ea1', 0.28, 0.9); g.lathe([[0.08, -0.0445], [0.08, -0.0465], [0.064, -0.0465], [0.064, -0.0445], [0.08, -0.0445]], low ? 16 : 40, RX);
  if (!low) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.tube([-0.0455, Math.cos(a) * 0.014, Math.sin(a) * 0.014], [-0.0455, Math.cos(a + 0.5) * 0.066, Math.sin(a + 0.5) * 0.066], 0.0025, undefined, 4); }
  if (!low && !lite) { g.set('#c4c8ca', 0.3, 0.85); g.tube([0, 0.302, 0], [0, 0.268, 0], 0.003, undefined, 8); g.set('#151617', 0.6); g.tube([0, 0.279, 0], [0, 0.262, 0], 0.0042, undefined, 8); }
  // Speichenreflektor
  if (!low) { g.set('#c9ccca', 0.3); for (const a of [0.4, 0.4 + Math.PI]) g.box(0, Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.006, 0.03, 0.07, 0.003, [a, 0, 0]); }
  return g;
}
function guard(g, c, a0, a1, seg) { // Schutzblech, Winkel von oben, + nach vorn
  g.set('#141516', 0.42, 0.15); const R = 0.371, X = [-0.028, -0.021, 0, 0.021, 0.028], Y = [-0.011, -0.002, 0.002, -0.002, -0.011], k = g.p.length / 3;
  for (let i = 0; i <= seg; i++) { const a = lerp(a0, a1, i / seg); for (let j = 0; j < 5; j++) { const r = R + Y[j], nx = X[j] * 28, l = Math.hypot(nx, 1); g.vert(c[0] + X[j], c[1] + Math.cos(a) * r, c[2] - Math.sin(a) * r, nx / l, Math.cos(a) / l, -Math.sin(a) / l); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < 4; j++) { const q = k + i * 5 + j; g.i.push(q, q + 1, q + 6, q, q + 6, q + 5); }
  const p = (a, x, r = R) => [c[0] + x, c[1] + Math.cos(a) * r, c[2] - Math.sin(a) * r];
  g.set('#3a3c3e', 0.4, 0.6); const e = Math.abs(a0) > Math.abs(a1) ? a0 : a1; for (const s of [1, -1]) for (const d of [0.12, 0.5]) g.tube([c[0] + s * 0.055, c[1] + 0.012, c[2]], p(e - Math.sign(e) * d, s * 0.029, 0.362), 0.0022, undefined, 4);
}
function frameGeo(low = 0, extra = false) {
  const g = new GB(), S = low > 1 ? 4 : low ? 6 : 14, P = () => g.set(PAINT, 0.3, 0.35);
  P(); const h0 = ax(0.415), h1 = ax(0.60);
  g.tube(h0, h1, 0.0225, 0.0225, S);
  g.tube(ax(0.45), [0, BB[1] + 0.008, BB[2] - 0.012], 0.0215, 0.0195, S); g.tube(ax(0.565), st(0.50), 0.0165, 0.0155, S);
  g.tube(BB, st(0.535), 0.0165, 0.0165, S);
  for (const s of [1, -1]) {
    g.curve([[s * 0.012, st(0.495)[1], st(0.495)[2] + 0.012], [s * 0.034, 0.66, 0.265], [s * 0.06, 0.4, 0.487], [s * 0.062, WR, 0.523]], low ? 0.008 : 0.0078, low ? 4 : 8);
    g.curve([[s * 0.026, BB[1], BB[2] + 0.02], [s * 0.032, 0.292, 0.17], [s * 0.055, 0.325, 0.36], [s * 0.062, WR, 0.523]], 0.0095, low ? 4 : 8);
    g.box(s * 0.062, WR, 0.525, 0.006, 0.035, 0.035, 0.002);
  }
  g.tube([-0.035, BB[1], BB[2]], [0.035, BB[1], BB[2]], 0.022, undefined, S);
  if (!low) { // Zierstreifen
    g.set('#d9d6cc', 0.35); const a = ax(0.45), b = BB; for (const s of [1, -1]) { const q = t => [s * 0.0209, lerp(a[1], b[1], t) + 0.004, lerp(a[2], b[2], t)]; const A = q(0.3), B = q(0.62); g.tube(A, B, 0.0022, 0.0022, 4); }
    g.set('#3a3d40', 0.35, 0.8); g.tube(ax(0.408), ax(0.418), 0.026, undefined, 16); g.tube(ax(0.597), ax(0.61), 0.0255, undefined, 16); g.tube(st(0.52), st(0.545), 0.0195, undefined, 14);
  }
  g.set(BLK, 0.35, 0.6); g.tube(st(0.53), st(0.665), 0.0136, undefined, S);
  // Sattel
  const sy = 0.955, c = new Blob().cap([-0.045, sy, 0.375], [0.045, sy, 0.375], 0.043, 0.043, { s: [1, 0.62, 1], k: 0.05 }).cap([0, sy + 0.004, 0.36], [0, sy + 0.002, 0.165], 0.046, 0.021, { s: [1, 0.62, 1], k: 0.06 }).cap([0, sy + 0.05, 0.40], [0, sy + 0.05, 0.2], 0.018, 0.012, { neg: 1, k: 0.03, s: [1, 1.2, 1] });
  g.set('#1d1b1a', 0.62); c.mesh(g, low > 1 ? 0.034 : low ? 0.02 : 0.0085);
  g.set(STEEL, 0.3, 0.9); for (const s of [1, -1]) g.curve([[s * 0.02, sy - 0.012, 0.19], [s * 0.022, sy - 0.034, 0.24], [s * 0.022, sy - 0.034, 0.32], [s * 0.035, sy - 0.012, 0.38]], 0.0035, 5);
  guard(g, RA, -2.0, 0.62, low ? 8 : 30);
  // Gepäckträger, Rücklicht, Ständer
  g.set('#1e2021', 0.4, 0.5); const ry = 0.752;
  g.curve([[-0.05, ry, 0.33], [-0.055, ry, 0.5], [-0.055, ry, 0.66], [-0.035, ry, 0.70], [0.035, ry, 0.70], [0.055, ry, 0.66], [0.055, ry, 0.5], [0.05, ry, 0.33]], 0.005, low ? 4 : 7, low ? 8 : 40);
  if (!low) for (const z of [0.36, 0.45, 0.54, 0.63]) g.tube([-0.055, ry, z], [0.055, ry, z], 0.004, undefined, 6);
  for (const s of [1, -1]) { g.tube([s * 0.066, WR + 0.02, 0.53], [s * 0.057, ry, 0.45], 0.0045, undefined, 6); g.tube([s * 0.066, WR + 0.02, 0.53], [s * 0.057, ry, 0.62], 0.0045, undefined, 6); g.tube([s * 0.05, ry, 0.34], [s * 0.016, 0.72, 0.232], 0.004, undefined, 5); }
  g.set('#1a1a1a', 0.5); g.box(0, 0.728, 0.703, 0.075, 0.04, 0.016, 0.006); g.set('#a3110f', 0.25, 0, 1.6); g.box(0, 0.728, 0.713, 0.07, 0.034, 0.012, 0.005);
  g.set('#8d1210', 0.3); g.box(0, 0.50, 0.872, 0.034, 0.05, 0.008, 0.003, [-0.41, 0, 0]);
  g.set('#6c7073', 0.4, 0.8); g.curve([[-0.04, 0.33, 0.42], [-0.07, 0.31, 0.5], [-0.085, 0.29, 0.62], [-0.08, 0.285, 0.70]], 0.0075, 6);
  if (!low) {
    // Bremssattel hinten, Schaltwerk, Ritzel, Flasche
    g.set('#202224', 0.35, 0.6); g.box(-0.052, 0.43, 0.505, 0.028, 0.05, 0.03, 0.008);
    for (let i = 0; i < 8; i++) { const r = 0.058 - i * 0.0043; g.set(i % 2 ? '#7d8184' : '#9a9ea1', 0.32, 0.9); g.lathe([[0.016, 0], [r, 0], [r, 0.0018], [0.016, 0.0018]], 28, new M4().makeRotationZ(-Math.PI / 2).setPosition(0.024 + i * 0.0036, WR, 0.525)); }
    g.set('#24272a', 0.35, 0.6); g.box(0.058, 0.295, 0.535, 0.02, 0.05, 0.035, 0.008, [0.4, 0, 0]); g.box(0.054, 0.222, 0.518, 0.004, 0.1, 0.026, 0.002, [0.35, 0, 0]); g.box(0.034, 0.222, 0.518, 0.004, 0.1, 0.026, 0.002, [0.35, 0, 0]);
    for (const p of [[0.258, 0.532], [0.19, 0.505]]) { g.set('#111', 0.5); g.tube([0.038, p[0], p[1]], [0.05, p[0], p[1]], 0.021, undefined, 12); }
    g.set('#2b2e30', 0.4, 0.6); const d = [0, 0.945, 0.327], m = [0, 0.545, -0.115]; // Mitte Unterrohr
    const n = [0, 0.33, 0.05]; const up = t => [0, m[1] + 0.052 + t * 0.735 * 1, m[2] + 0.052 - t * 0.678];
    g.set('#dfe3e2', 0.35); g.tube(up(-0.10), up(0.05), 0.0365, 0.0365, 18); g.set('#dfe3e2', 0.35); g.tube(up(0.05), up(0.075), 0.0365, 0.022, 18); g.set('#1f6f86', 0.4); g.tube(up(0.075), up(0.1), 0.024, 0.02, 16); g.set('#1f6f86', 0.4); g.tube(up(-0.06), up(0.02), 0.0369, 0.0369, 18, true);
    g.set(BLK, 0.4, 0.4); g.curve([up(-0.105), [0.038, up(-0.05)[1], up(-0.05)[2]], [0.036, up(0.02)[1] - 0.02, up(0.02)[2] - 0.022]], 0.0028, 5); g.curve([up(-0.105), [-0.038, up(-0.05)[1], up(-0.05)[2]], [-0.036, up(0.02)[1] - 0.02, up(0.02)[2] - 0.022]], 0.0028, 5);
    // Züge am Unterrohr
    g.set('#101010', 0.6); g.curve([[0.02, 0.77, -0.33], [0.024, 0.66, -0.25], [0.024, 0.4, -0.02], [0.02, 0.262, 0.08], [0.045, 0.29, 0.25], [0.066, 0.31, 0.45], [0.068, 0.30, 0.53]], 0.0024, 5, 40); g.curve([[-0.02, 0.77, -0.33], [-0.024, 0.66, -0.25], [-0.024, 0.4, -0.02], [-0.03, 0.27, 0.08], [-0.045, 0.31, 0.25], [-0.06, 0.38, 0.45], [-0.054, 0.43, 0.49]], 0.0024, 5, 40);
    if (extra) { // Rahmenschloss um das Hinterrad an den Sitzstreben, Federklappe auf dem Träger, Schweißnähte
      const w = 0.70, q = (x, rr) => [x, RA[1] + Math.cos(w) * rr, RA[2] - Math.sin(w) * rr], n = [0, -Math.sin(w), -Math.cos(w)], v = (p, d) => [p[0], p[1] + n[1] * d, p[2] + n[2] * d];
      g.set('#131415', 0.42, 0.25); g.curve([q(-0.052, 0.318), q(-0.054, 0.36), q(-0.042, 0.398), q(0, 0.412), q(0.042, 0.398), q(0.054, 0.36), q(0.052, 0.318)], 0.0105, 10, 36); g.box(...q(0.057, 0.352), 0.026, 0.066, 0.036, 0.008, [w, 0, 0]); g.box(...q(-0.056, 0.338), 0.02, 0.036, 0.03, 0.007, [w, 0, 0]);
      g.set('#9ea2a4', 0.25, 0.9); { const c = q(0.0705, 0.345); g.tube(c, [c[0] + 0.004, c[1], c[2]], 0.0085, undefined, 14); g.set('#1a1b1c', 0.4, 0.3); g.box(c[0] + 0.013, c[1], c[2], 0.02, 0.022, 0.0035, 0.0012); } g.set('#b3b7b8', 0.22, 0.9); g.curve([q(-0.05, 0.32), q(-0.02, 0.318), q(0.02, 0.318), q(0.05, 0.32)], 0.0042, 7, 8);
      g.set('#1c1e1f', 0.4, 0.55); g.curve([[-0.03, ry + 0.006, 0.372], [-0.032, ry + 0.016, 0.45], [-0.03, ry + 0.013, 0.60], [0, ry + 0.012, 0.625], [0.03, ry + 0.013, 0.60], [0.032, ry + 0.016, 0.45], [0.03, ry + 0.006, 0.372]], 0.0036, 6, 34); g.tube([-0.05, ry + 0.006, 0.37], [0.05, ry + 0.006, 0.37], 0.0062, undefined, 8); g.set('#26282a', 0.6); g.box(0, ry + 0.015, 0.605, 0.05, 0.007, 0.034, 0.003);
      P(); for (const [a, b, rr] of [[ax(0.45), [0, BB[1], BB[2]], 0.0245], [ax(0.565), st(0.5), 0.0188]]) { const l = Math.hypot(b[1] - a[1], b[2] - a[2]), d = [0, (b[1] - a[1]) / l, (b[2] - a[2]) / l]; g.tube([0, a[1] + d[1] * 0.021, a[2] + d[2] * 0.021], [0, a[1] + d[1] * 0.026, a[2] + d[2] * 0.026], rr, undefined, 16); }
    }
    // Packtasche links
    g.set('#23434f', 0.72); const T = new Blob().cap([-0.135, 0.47, 0.50], [-0.135, 0.47, 0.66], 0.075, 0.075, { s: [0.85, 1, 1], k: 0.09 }).cap([-0.13, 0.66, 0.49], [-0.13, 0.66, 0.67], 0.062, 0.062, { s: [0.85, 1, 1], k: 0.09 }).cap([-0.135, 0.58, 0.47], [-0.135, 0.58, 0.69], 0.066, 0.066, { s: [0.95, 1, 1], k: 0.09 });
    T.mesh(g, 0.014); g.set('#1a1c1d', 0.7); g.curve([[-0.13, 0.735, 0.455], [-0.128, 0.755, 0.52], [-0.128, 0.755, 0.64], [-0.13, 0.735, 0.705]], 0.017, 8, 14);
    g.set('#c9cdcc', 0.25, 0.1); g.box(-0.2, 0.58, 0.58, 0.004, 0.05, 0.05, 0.002); g.set('#17191a', 0.6); for (const z of [0.5, 0.66]) g.box(-0.193, 0.63, z, 0.01, 0.2, 0.022, 0.004, [0, 0, 0.09]);
  }
  return g;
}
function steerGeo(low = 0) { // im Rahmenraum gebaut, dreht um die Lenkachse
  const g = new GB(), S = low ? 6 : 12;
  g.set(PAINT, 0.3, 0.35);
  for (const s of [1, -1]) g.curve([[s * 0.022, ax(0.40)[1], ax(0.40)[2]], [s * 0.044, ax(0.375)[1], ax(0.375)[2]], [s * 0.049, 0.55, -0.418], [s * 0.05, 0.42, -0.482], [s * 0.05, WR, -0.522]], 0.0125, low ? 5 : 10, low ? 8 : 24);
  g.tube([-0.035, ax(0.395)[1], ax(0.395)[2]], [0.035, ax(0.395)[1], ax(0.395)[2]], 0.017, undefined, S);
  guard(g, FA, -1.75, 0.55, low ? 7 : 26);
  g.set('#26282a', 0.35, 0.6); if (!low) { g.box(-0.052, 0.415, -0.47, 0.026, 0.05, 0.03, 0.008); g.tube(ax(0.605), ax(0.66), 0.0185, undefined, 14); }
  const C = [0, 1.005, -0.352]; g.set('#232527', 0.35, 0.65); g.tube(ax(0.645), C, 0.0165, 0.0165, S); g.tube([-0.025, C[1], C[2]], [0.025, C[1], C[2]], 0.021, undefined, S);
  // Lenker
  g.set('#2a2c2e', 0.32, 0.7);
  const half = [[0.05, 1.005, -0.352], [0.11, 1.025, -0.35], [0.17, 1.07, -0.325], [0.22, 1.09, -0.283], [0.34, 1.098, -0.176]];
  g.curve([...half.slice().reverse().map(p => mir(p, -1)), ...half], 0.0112, low ? 5 : 10, low ? 16 : 60);
  for (const s of [1, -1]) {
    const d = [s * GDIR.x, GDIR.y, GDIR.z], P = t => [s * GRIP[0] + d[0] * t, GRIP[1] + 0.012 * t, GRIP[2] + d[2] * t];
    g.set('#1a1a1a', 0.85); g.tube(P(-0.06), P(0.072), 0.0165, 0.0168, low ? 6 : 16); g.set('#3a3c3e', 0.4, 0.6); g.tube(P(-0.068), P(-0.06), 0.019, undefined, 14); g.tube(P(0.072), P(0.077), 0.0178, undefined, 14);
    if (!low) { // Bremsgriff und Schalthebel
      g.set('#1d1f20', 0.4, 0.4); const c = P(-0.088); g.box(c[0], c[1] - 0.004, c[2] - 0.012, 0.032, 0.026, 0.045, 0.009, [0, -s * 0.8, 0]);
      g.set('#2d2f31', 0.35, 0.7); g.curve([[c[0], c[1] - 0.006, c[2] - 0.035], [c[0] + s * 0.03, c[1] - 0.014, c[2] - 0.042], [c[0] + s * 0.09, c[1] - 0.022, c[2] + 0.002], [c[0] + s * 0.125, c[1] - 0.026, c[2] + 0.03]], 0.0052, 7, 16);
      g.set('#202223', 0.45); g.box(c[0] - s * 0.012, c[1] - 0.026, c[2] + 0.004, 0.04, 0.022, 0.03, 0.008);
      // Züge
      g.set('#101010', 0.55); g.curve([[c[0] - s * 0.004, c[1], c[2] - 0.03], [s * 0.12, 1.065, -0.43], [s * 0.04, 0.97, -0.445], [-s * 0.012, 0.86, -0.375], [-s * 0.022, 0.78, -0.335]], 0.0025, 5, 26);
      if (s < 0) g.curve([[c[0], c[1] - 0.01, c[2] - 0.03], [-0.13, 1.0, -0.43], [-0.05, 0.86, -0.43], [-0.055, 0.68, -0.385], [-0.056, 0.45, -0.47]], 0.0025, 5, 26);
    }
  }
  // Scheinwerfer
  g.set('#17191a', 0.4, 0.2); g.lathe([[0, 0.03], [0.018, 0.028], [0.028, 0.01], [0.031, -0.022], [0.029, -0.026]], low ? 8 : 20, new M4().makeRotationX(Math.PI / 2).setPosition(0, 0.79, -0.42));
  g.set('#f4f2e6', 0.12, 0, 1.9); g.ball(0, 0.79, -0.442, 0.0285, 1, 1, 0.35, low ? 6 : 16); g.set('#222', 0.5); g.tube([0, 0.735, -0.36], [0, 0.775, -0.405], 0.006, undefined, 5);
  if (!low) { g.set('#c8cbcc', 0.18, 0.95); g.lathe([[0, 0.02], [0.012, 0.018], [0.022, 0.009], [0.025, 0]], 20, new M4().makeRotationZ(0.35).setPosition(-0.135, 1.055, -0.35)); }
  return g;
}
function crankGeo(low = 0) { // Mitte Tretlager, rechter Arm nach oben
  const g = new GB(), T = 44, R = 0.0889;
  g.set('#232527', 0.35, 0.75); const x = 0.045;
  for (let k = 0; k < (low ? 1 : 5); k++) { const a = k * Math.PI * 0.4 + 0.3; g.tube([x, 0, 0], [x, Math.cos(a) * 0.07, Math.sin(a) * 0.07], 0.007, 0.005, 5); }
  g.lathe([[0.066, -0.0015], [R - 0.004, -0.0015], [R - 0.004, 0.0015], [0.066, 0.0015], [0.066, -0.0015]], low ? 16 : 44, RX.clone().setPosition(x, 0, 0));
  g.set('#8f9396', 0.3, 0.9); if (!low) for (let i = 0; i < T; i++) { const a = i / T * 6.2832; g.box(x, Math.cos(a) * (R - 0.001), Math.sin(a) * (R - 0.001), 0.002, 0.007, 0.0055, 0, [a, 0, 0]); }
  g.set('#17181a', 0.5); g.lathe([[R + 0.001, 0.004], [R + 0.008, 0.004], [R + 0.008, 0.0065], [R + 0.001, 0.0065]], low ? 16 : 44, RX.clone().setPosition(x + 0.011, 0, 0));
  for (const s of [1, -1]) { g.set('#2c2e31', 0.32, 0.75); g.box(s * 0.076, s * CR / 2, 0, 0.016, CR + 0.034, 0.028, 0.0075); g.set('#a7abad', 0.3, 0.9); g.tube([s * 0.03, 0, 0], [s * 0.086, 0, 0], 0.0125, undefined, 12); g.tube([s * 0.08, s * CR, 0], [s * 0.18, s * CR, 0], 0.0045, undefined, 6); }
  return g;
}
function pedalGeo() {
  const g = new GB(); g.set('#1c1e1f', 0.6, 0.2); for (const z of [-0.036, 0.036]) g.box(0, 0, z, 0.088, 0.017, 0.013, 0.004); for (const x of [-0.04, 0, 0.04]) g.box(x, 0, 0, 0.009, 0.018, 0.068, 0.003);
  g.set('#d08a1e', 0.3, 0, 0.12); for (const z of [-0.0432, 0.0432]) g.box(0, 0, z, 0.05, 0.009, 0.002); return g;
}
// Stehendes Rad (abgestellt), ohne Fahrer
export function parkedBikeGB(low = 1) {
  if (low > 2) { // aus der Ferne: Reifen, Rohre, Sattel, Lenker
    const g = new GB(), T = (r, c) => { for (const s of [1, -1]) { const k = g.p.length / 3, n = 14; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, y = Math.cos(a), z = Math.sin(a); g.vert(c[0] + s * 0.016, c[1] + y * r, c[2] + z * r, s * 0.6, y * 0.8, z * 0.8); g.vert(c[0], c[1] + y * (r - 0.045), c[2] + z * (r - 0.045), s, 0, 0); } for (let i = 0; i < n; i++) { const a = k + i * 2; s > 0 ? g.i.push(a, a + 2, a + 3, a, a + 3, a + 1) : g.i.push(a, a + 3, a + 2, a, a + 1, a + 3); } } };
    g.set('#1c1c1d', 0.9); T(0.35, FA); T(0.35, RA); g.set(PAINT, 0.3, 0.35); const q = (a, b, r) => g.tube(a, b, r, r, 3, true); q(ax(0.5), BB, 0.02); q(ax(0.56), st(0.5), 0.016); q(BB, st(0.56), 0.016); q(st(0.5), RA, 0.011); q(BB, RA, 0.011); q(ax(0.6), FA, 0.017); g.set('#1d1b1a', 0.6); q([0, 0.8, 0.24], [0, 0.95, 0.29], 0.013); g.box(0, 0.96, 0.29, 0.13, 0.04, 0.25); q(ax(0.6), [0, 1.02, -0.35], 0.015); q([-0.31, 1.09, -0.22], [0, 1.03, -0.35], 0.012); q([0.31, 1.09, -0.22], [0, 1.03, -0.35], 0.012); g.box(0, 0.75, 0.52, 0.11, 0.015, 0.36); return g;
  }
  const g = new GB(), A = (gb, M) => { const G = gb.build(), I = G.index.array, b = g.p.length / 3, P = G.attributes.position, N = G.attributes.normal; for (let k = 0; k < P.count; k++) { g.col = [G.attributes.color.getX(k), G.attributes.color.getY(k), G.attributes.color.getZ(k)]; const o = k * 4, m = G.attributes.aMat.array; g.mt = [m[o], m[o + 1], 0, 0]; const S = g.M; g.M = M; g.vert(P.getX(k), P.getY(k), P.getZ(k), N.getX(k), N.getY(k), N.getZ(k)); g.M = S; } for (const i of I) g.i.push(b + i); };
  const T = (x, y, z) => new M4().makeTranslation(x, y, z);
  A(frameGeo(low), new M4()); const W = wheelGeo(low); A(W, T(...FA)); A(W, T(...RA)); A(steerGeo(low), new M4()); A(crankGeo(low), new M4().makeRotationX(1.2).setPosition(...BB)); return g;
}

/* ---------- Fahrer ---------- */
const _hc = new THREE.Color(), _hc2 = new THREE.Color();
const HIP = [0.088, 1.065, 0.262], SHO = [0.178, 1.505, 0.05], L1 = 0.43, L2 = 0.43, U1 = 0.285, U2 = 0.265;
const Bn = { pelvis: 0, chest: 1, head: 2, thR: 3, shR: 4, ftR: 5, thL: 6, shL: 7, ftL: 8, uaR: 9, faR: 10, haR: 11, uaL: 12, faL: 13, haL: 14 };
const ADJ = { 0: [1, 3, 6], 1: [0, 2, 9, 12], 2: [1], 3: [0, 4], 4: [3, 5], 5: [4], 6: [0, 7], 7: [6, 8], 8: [7], 9: [1, 10], 10: [9, 11], 11: [10], 12: [1, 13], 13: [12, 14], 14: [13] };
const _d = new V3(), _q = new V3(), _w = new V3();
function ik(H, A, l1, l2, pole, out) { // Zwei Knochen, Kniepunkt in Richtung pole
  _d.copy(A).sub(H); let L = _d.length(); const D = Math.min(L, (l1 + l2) * 0.9985); _d.divideScalar(L);
  const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  _q.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize(); return out.copy(H).addScaledVector(_d, a).addScaledVector(_q, h);
}
const _x = new V3(), _y = new V3(), _z = new V3();
function boneM(P, Q, pole, out) { // Knochen P->Q, y zeigt zurück zu P, z gegen pole
  _y.copy(P).sub(Q).normalize(); _z.copy(pole).addScaledVector(_y, -pole.dot(_y)).normalize().negate(); _x.crossVectors(_y, _z);
  return out.makeBasis(_x, _y, _z).setPosition(P);
}
const poleLeg = s => new V3(s * 0.1, 0.55, -1), poleArm = s => new V3(s * 0.62, -0.75, 0.42);
function handFrame(s, M) { // Griff: x nach außen, y oben, z nach hinten
  const X = new V3(s * GDIR.x, 0, GDIR.z), Y = new V3(0, 1, 0), Z = new V3(-s * GDIR.z, 0, GDIR.x);
  if (s < 0) X.negate(); return (M || new M4()).makeBasis(X, Y, Z).setPosition(s * GRIP[0], GRIP[1], GRIP[2]);
}
const WRIST = [0, 0.042, 0.082], ANK = [0, 0.1, 0.125]; // Handgelenk im Griffraum, Knöchel relativ zum Ballen

function riderGeos(qs = 1) { // qs vergröbert das Netz auf schwachen Geräten, die Form bleibt rund
  const up = new GB(true), li = new GB(true), B = Bn;
  const bind = []; for (let i = 0; i < 15; i++) bind.push(new M4());
  bind[0].setPosition(0, HIP[1], HIP[2]); bind[1].setPosition(0, 1.2, 0.22); bind[2].setPosition(0, 1.565, 0.03);
  const foot = new V3(0, BB[1] + 0.0205, BB[2] - CR), P = {};
  for (const s of [1, -1]) {
    const H = new V3(s * HIP[0], HIP[1], HIP[2]), rot = new M4().makeRotationX(-0.12), A = new V3(...ANK).applyMatrix4(rot).add(foot); A.x = s * PX; const pl = poleLeg(s), K = ik(H, A, L1, L2, pl, new V3());
    boneM(H, K, pl, bind[s > 0 ? B.thR : B.thL]); boneM(K, A, pl, bind[s > 0 ? B.shR : B.shL]); bind[s > 0 ? B.ftR : B.ftL].copy(rot).setPosition(A);
    const Sh = new V3(s * SHO[0], SHO[1], SHO[2]), hf = handFrame(s, bind[s > 0 ? B.haR : B.haL]), W = new V3(...WRIST).applyMatrix4(hf), pa = poleArm(s), E = ik(Sh, W, U1, U2, pa, new V3());
    boneM(Sh, E, pa, bind[s > 0 ? B.uaR : B.uaL]); boneM(E, W, pa, bind[s > 0 ? B.faR : B.faL]);
    P[s] = { H: H.toArray(), K: K.toArray(), A: A.toArray(), S: Sh.toArray(), E: E.toArray(), W: W.toArray() };
  }
  const mix = (a, b, t) => [0, 1, 2].map(i => lerp(a[i], b[i], t));
  // Hemd mit kurzen Ärmeln
  const shirtC = ['#80564a', 0.9, 0, 0, 1], sh = new Blob();
  sh.cap([0, 0.99, 0.285], [0, 1.16, 0.25], 0.12, 0.117, { s: [1.3, 1, 1], bone: B.pelvis }).cap([0, 1.16, 0.25], [0, 1.31, 0.175], 0.112, 0.114, { s: [1.27, 1, 1], bone: B.pelvis, k: 0.06 })
    .cap([0, 1.29, 0.18], [0, 1.43, 0.09], 0.116, 0.118, { s: [1.34, 1, 1], bone: B.chest, k: 0.07 }).cap([-0.10, 1.40, 0.155], [0.10, 1.40, 0.155], 0.062, 0.062, { bone: B.chest, k: 0.09 })
    .cap([-0.13, 1.492, 0.06], [0.13, 1.492, 0.06], 0.057, 0.057, { bone: B.chest, k: 0.09 }).cap([0, 1.5, 0.07], [0, 1.555, 0.045], 0.075, 0.062, { bone: B.chest, k: 0.05 });
  for (const s of [1, -1]) { const q = P[s], b = s > 0 ? B.uaR : B.uaL; sh.cap([q.S[0] - s * 0.012, q.S[1] - 0.012, q.S[2]], mix(q.S, q.E, 0.66), 0.056, 0.0575, { bone: b, k: 0.06 }); }
  for (const s of [1, -1]) sh.cap([s * 0.07, 1.037, 0.318], [s * 0.075, 1.032, 0.29], 0.106, 0.106, { bone: B.pelvis, k: 0.09 }).cap(P[s].H, mix(P[s].H, P[s].K, 0.3), 0.1, 0.095, { bone: B.pelvis, k: 0.04 });
  const fold = (x, y, z, a, f) => { const w = noise(x * 7, y * 7, z * 7) * 1.6, n = noise(x * 9 + w, y * f * 0.42 + z * 11 + w * 2 + Math.abs(x) * 14, z * 8); return a * 2.4 * (Math.abs(n - 0.5) * 2 - 0.5); };
  sh.disp = (x, y, z) => { // Rücken: Furche an der Wirbelsäule, Schulterblätter, schmalere Taille
    const h = sstep(0.0, 0.1, z - lerp(0.26, 0.05, sstep(1.0, 1.5, y))), ax = Math.abs(x);
    return fold(x, y, z, 0.003 * sstep(1.45, 1.2, y) + 0.0009, 46) + h * (0.007 * Math.exp(-((x / 0.026) ** 2)) * sstep(1.1, 1.2, y) * sstep(1.5, 1.42, y) - 0.006 * Math.exp(-(((ax - 0.085) / 0.04) ** 2) - (((y - 1.405) / 0.055) ** 2))) + 0.011 * Math.exp(-(((y - 1.165) / 0.075) ** 2)) * sstep(0.05, 0.13, ax); };
  const cut0 = (x, y, z) => -(y - 1.043 - (0.38 - z) * 0.36); // Saum
  const armCut = s => { const q = P[s], d = [0, 1, 2].map(i => q.E[i] - q.S[i]), l = Math.hypot(...d), t0 = l * 0.6; return (x, y, z) => ((x - q.S[0]) * d[0] + (y - q.S[1]) * d[1] + (z - q.S[2]) * d[2]) / l - t0; }; const cR = armCut(1), cL = armCut(-1);
  const near = (x, y, z) => { const q = P[x > 0 ? 1 : -1], d = [0, 1, 2].map(i => q.E[i] - q.S[i]), l2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, t = clamp(((x - q.S[0]) * d[0] + (y - q.S[1]) * d[1] + (z - q.S[2]) * d[2]) / l2, 0, 1); return Math.hypot(x - q.S[0] - d[0] * t, y - q.S[1] - d[1] * t, z - q.S[2] - d[2] * t) < 0.085; };
  sh.ck = 0.014; sh.cut = (x, y, z) => Math.max(cut0(x, y, z), near(x, y, z) ? (x > 0 ? cR : cL)(x, y, z) : -1);
  up.set(...shirtC); sh.mesh(up, 0.0115 * qs, { adj: ADJ, color: (x, y, z) => { const q = P[x > 0 ? 1 : -1]; const c = x > 0 ? cR : cL; return near(x, y, z) && c(x, y, z) > -0.014 || cut0(x, y, z) > -0.014 ? ['#6f463b', 0.9, 0, 0, 1] : shirtC; } });
  // Kragen
  up.bone = B.chest; up.set('#6f463b', 0.9, 0, 0, 1); up.geo(new THREE.TorusGeometry(0.062, 0.0075, 8, 28), new M4().makeRotationX(Math.PI / 2 - 0.42).setPosition(0, 1.566, 0.036));
  // Hose
  const tr = new Blob(), J = ['#2f3946', 0.88, 0, 0, 2];
  tr.cap([-0.055, 1.04, 0.268], [0.055, 1.04, 0.268], 0.104, 0.104, { bone: B.pelvis }).cap([0, 1.08, 0.262], [0, 1.1, 0.258], 0.1, 0.09, { s: [1.2, 1, 1], bone: B.pelvis });
  for (const s of [1, -1]) {
    const q = P[s], r = s > 0; tr.cap([s * 0.07, 1.035, 0.316], [s * 0.075, 1.03, 0.30], 0.094, 0.094, { bone: B.pelvis, k: 0.05 }); tr.cap(q.H, q.K, 0.087, 0.0615, { bone: r ? B.thR : B.thL, k: 0.035 });
    tr.cap(q.K, mix(q.K, q.A, 0.42), 0.0605, 0.060, { bone: r ? B.shR : B.shL, k: 0.02 }).cap(mix(q.K, q.A, 0.42), mix(q.K, q.A, 0.93), 0.0595, 0.05, { bone: r ? B.shR : B.shL, k: 0.02 });
  }
  const kn = P[1].K; tr.disp = (x, y, z) => fold(x, y, z, 0.0018 + 0.0035 * Math.exp(-((y - kn[1]) ** 2 + (z - kn[2]) ** 2) / 0.012) + 0.0025 * sstep(0.55, 0.38, y), 62);
  // Saum der Beine
  { const q = P[1], d = [0, q.A[1] - q.K[1], q.A[2] - q.K[2]], l = Math.hypot(...d); tr.cut = (x, y, z) => y < 0.7 ? (d[1] * (y - q.K[1]) + d[2] * (z - q.K[2])) / l - l * 0.9 : -1; }
  tr.mesh(li, 0.0125 * qs, { adj: ADJ, color: (x, y, z) => J });
  // Haut: Unterarme
  const SK = ['#b08c78', 0.62, 0, 0, 3];
  for (const s of [1, -1]) {
    const q = P[s], a = new Blob(), u = s > 0 ? B.uaR : B.uaL, f = s > 0 ? B.faR : B.faL, hb = s > 0 ? B.haR : B.haL;
    a.cap(mix(q.S, q.E, 0.3), q.E, 0.046, 0.0345, { bone: u, k: 0.02 }).cap(q.E, mix(q.E, q.W, 0.4), 0.0345, 0.0385, { bone: f, k: 0.03 }).cap(mix(q.E, q.W, 0.4), q.W, 0.0385, 0.026, { bone: f, k: 0.02 }).cap(q.W, mix(q.E, q.W, 1.12), 0.026, 0.026, { bone: hb, k: 0.02 });
    li.set(...SK); a.mesh(li, 0.0095 * qs, { adj: ADJ });
    if (s < 0) { li.bone = f; li.set('#1c1d1f', 0.5); const w = mix(q.E, q.W, 0.88), w2 = mix(q.E, q.W, 0.93); li.tube(w, w2, 0.0345, 0.0325, 20); li.set('#22282b', 0.15, 0.3); const n = new V3(0, 1, 0); li.geo(new THREE.CylinderGeometry(0.017, 0.017, 0.008, 18), new M4().makeTranslation(w[0] * 0.5 + w2[0] * 0.5, (w[1] + w2[1]) / 2 + 0.034, (w[2] + w2[2]) / 2 + 0.008)); }
    // Hand am Griff
    const h = new Blob(), gr = 0.0165;
    h.cap([-s * 0.012, WRIST[1], WRIST[2]], [-s * 0.022, 0.033, 0.03], 0.0225, 0.017, { k: 0.02, s: [1.25, 0.85, 1] }).cap([s * 0.012, WRIST[1], WRIST[2]], [s * 0.026, 0.031, 0.028], 0.0225, 0.0165, { k: 0.02, s: [1.2, 0.85, 1] });
    for (let i = 0; i < 4; i++) {
      const x = s * (-0.033 + i * 0.0205), r = i === 3 ? 0.0082 : 0.0096, R = gr + r + 0.001, pt = (a, k = 1) => [x, Math.cos(a) * R * k, -Math.sin(a) * R * k], len = i === 3 ? 2.35 : 2.75;
      h.cap([x, 0.032, 0.022], pt(0.35, 1.12), r + 0.002, r + 0.001, { k: 0.009 }).cap(pt(0.35, 1.12), pt(1.35, 1.08), r + 0.001, r, { k: 0.005 }).cap(pt(1.35, 1.08), pt(len), r, r - 0.0012, { k: 0.005 });
    }
    h.cap([-s * 0.036, 0.03, 0.045], [-s * 0.05, 0.006, 0.026], 0.0145, 0.0115, { k: 0.016 }).cap([-s * 0.05, 0.006, 0.026], [-s * 0.047, -0.02, -0.004], 0.0112, 0.009, { k: 0.008 });
    li.bone = hb; li.M = bind[hb].clone(); li.set(...SK); h.mesh(li, 0.0055 * qs, { color: (x, y, z) => { // gerötete Knöchel, dunkle Fugen zwischen den Fingern
      const i = (x * s + 0.033) / 0.0205, q = z < 0.03 && i > -0.6 && i < 3.6 ? Math.abs(i - Math.round(i)) * 2 : 0, rot = Math.max(Math.exp(-(((z - 0.022) / 0.009) ** 2)) * sstep(0.02, 0.04, y), Math.exp(-(((z + 0.017) / 0.008) ** 2)) * sstep(0, 0.02, y)) * (1 - q) * 0.75, d = 1 - 0.32 * sstep(0.62, 1, q);
      _hc.set('#b08c78').lerp(_hc2.set('#a86a58'), rot).multiplyScalar(d); return [_hc, 0.6, 0, 0, 3]; } }); li.id();
  }
  // Schuhe: Ballen im Ursprung, Zehen -z
  for (const s of [1, -1]) {
    const f = s > 0 ? B.ftR : B.ftL, M = bind[f].clone().multiply(new M4().makeTranslation(-ANK[0], -ANK[1], -ANK[2])); li.bone = f; li.M = M;
    const so = new Blob().cap([0, 0.012, 0.155], [0, 0.012, 0.05], 0.031, 0.031, { k: 0.05 }).cap([0, 0.012, 0.05], [-s * 0.002, 0.012, -0.03], 0.031, 0.044, { k: 0.04 }).cap([-s * 0.002, 0.012, -0.03], [-s * 0.012, 0.016, -0.075], 0.044, 0.031, { k: 0.04 });
    so.cut = (x, y, z) => Math.max(y - 0.026, -y - 0.001 + 0.012 * sstep(-0.05, -0.11, z) * -1);
    li.set('#dcdad3', 0.7); so.mesh(li, 0.0075 * qs);
    const uo = new Blob().cap([0, 0.036, 0.15], [0, 0.034, 0.05], 0.0305, 0.031, { k: 0.05 }).cap([0, 0.034, 0.05], [-s * 0.004, 0.030, -0.03], 0.033, 0.0385, { k: 0.04 }).cap([-s * 0.004, 0.028, -0.03], [-s * 0.011, 0.026, -0.074], 0.0385, 0.027, { k: 0.04 }).cap([0, 0.05, 0.06], [0, 0.088, 0.128], 0.029, 0.037, { k: 0.045 }).cap([0, 0.05, 0.155], [0, 0.092, 0.132], 0.03, 0.036, { k: 0.04 });
    uo.cut = (x, y, z) => Math.max(0.02 - y, y - 0.108 + (z - 0.13) * -0.12);
    li.set('#6d675f', 0.8); uo.mesh(li, 0.0075 * qs, { color: (x, y, z) => z < 0.07 && z > -0.02 && Math.abs(x) < 0.011 && y > 0.05 ? ['#c9c4b8', 0.8, 0, 0, 4] : y > 0.098 ? ['#2f2e2d', 0.9, 0, 0, 4] : z > 0.135 && Math.abs(x) < 0.02 ? ['#4d4843', 0.8, 0, 0, 4] : z < -0.06 || y < 0.03 ? ['#5c564f', 0.8, 0, 0, 4] : ['#6d675f', 0.8, 0, 0, 4] });
    li.set('#d8d5cb', 0.7); for (let i = 0; i < 5; i++) { const z = -0.012 + i * 0.0165, y = 0.0665 + i * 0.0062; li.tube([-0.017, y - 0.004, z], [0.017, y - 0.004, z + 0.004], 0.0025, undefined, 4); }
    li.set('#b8b4aa', 0.9); li.tube([0, 0.085, 0.127], [0, 0.17, 0.127 + 0.01], 0.036, 0.0385, 14, true); li.id();
  }
  // Kopf (eigener Raum, Gesicht -z, Mitte Schädel im Ursprung)
  up.bone = B.head; const HM = new M4().makeRotationX(0.06).setPosition(0, 1.722, -0.012); up.M = HM;
  const hd = new Blob().cap([0, 0.018, 0.022], [0, 0.012, -0.022], 0.0835, 0.079, { s: [0.9, 1.08, 1], k: 0.03 }).cap([0, -0.055, -0.05], [0, -0.06, -0.02], 0.049, 0.052, { s: [1.02, 1, 1], k: 0.05 }).cap([0, -0.092, -0.076], [0, -0.092, -0.07], 0.021, 0.024, { k: 0.035 })
    .cap([0, -0.004, -0.098], [0, -0.034, -0.116], 0.0085, 0.0125, { k: 0.018 }).cap([-0.03, 0.012, -0.088], [0.03, 0.012, -0.088], 0.012, 0.012, { k: 0.025 }).cap([-0.03, -0.034, -0.078], [0.03, -0.034, -0.078], 0.018, 0.018, { k: 0.03 })
    .cap([-0.031, -0.009, -0.107], [-0.031, -0.009, -0.107], 0.012, 0.012, { neg: 1, k: 0.02 }).cap([0.031, -0.009, -0.107], [0.031, -0.009, -0.107], 0.012, 0.012, { neg: 1, k: 0.02 })
    .cap([-0.012, -0.069, -0.095], [0.012, -0.069, -0.095], 0.0085, 0.0085, { k: 0.012 }).cap([-0.02, -0.0635, -0.108], [0.02, -0.0635, -0.108], 0.0028, 0.0028, { neg: 1, k: 0.006 });
  for (const s of [1, -1]) hd.cap([s * 0.078, -0.002, 0.008], [s * 0.079, -0.034, 0.0], 0.0145, 0.0095, { s: [0.55, 1, 1], k: 0.01 }).cap([s * 0.089, -0.008, 0.002], [s * 0.089, -0.02, -0.002], 0.0065, 0.004, { neg: 1, k: 0.006 });
  hd.cap([0, -0.05, 0.03], [0, -0.165, 0.055], 0.052, 0.056, { k: 0.03 });
  const HAIR = ['#4a3526', 0.85, 0, 0, 5], BART = ['#957767', 0.7, 0, 0, 3]; up.set(...SK);
  hd.mesh(up, 0.006 * qs, { color: (x, y, z) => { const hair = (z > 0.018 + 0.012 * Math.sin(y * 60) && y > -0.062 - 0.006 * Math.sin(x * 140) && Math.abs(x) < 0.085) || (Math.abs(x) > 0.05 && z > -0.026 && z < 0.02 && y > -0.022); const lip = z < -0.09 && y < -0.055 && y > -0.078 && Math.abs(x) < 0.022; const brow = z < -0.08 && Math.abs(y - 0.012) < 0.005 && Math.abs(Math.abs(x) - 0.032) < 0.017; const bart = z < 0.0 && y < -0.045 && y > -0.125 && (y < -0.078 || Math.abs(x) > 0.024 || y > -0.057 && Math.abs(x) < 0.03); return hair || brow ? HAIR : lip ? ['#a8745f', 0.5, 0, 0, 3] : bart ? BART : SK; } });
  const hr = new Blob().cap([0, 0.01, 0.045], [0, -0.035, 0.052], 0.066, 0.052, { s: [1.12, 1, 0.92], k: 0.03 }); hr.disp = (x, y, z) => 0.0018 * Math.sin(Math.atan2(x, z) * 34 + y * 40); hr.cut = (x, y) => -0.07 - y; up.set(...HAIR); hr.mesh(up, 0.009 * qs);
  // Brille
  up.set('#101417', 0.16, 0); const lens = (sg, n = 18) => { const k = up.p.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= 5; j++) { const a = lerp(-1.12, 1.12, i / n), t = j / 5, c = Math.abs(a) / 1.12, top = 0.0085 - 0.003 * c * c, bot = -0.031 + 0.017 * Math.exp(-((a / 0.2) ** 2)) + 0.02 * c ** 4, y = lerp(bot, top, t), b = Math.sin(t * Math.PI) * 0.0035; up.vert((0.0745 + b) * Math.sin(a), y, -0.0405 - (0.071 + b) * Math.cos(a), Math.sin(a) * sg, (t - 0.5) * 0.5 * sg, -Math.cos(a) * sg); }
    for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const q = k + i * 6 + j; sg < 0 ? up.i.push(q, q + 1, q + 7, q, q + 7, q + 6) : up.i.push(q, q + 7, q + 1, q, q + 6, q + 7); } }; lens(1); lens(-1);
  up.set('#1b1c1e', 0.4); for (const s of [1, -1]) up.curve([[s * 0.067, 0.004, -0.068], [s * 0.076, 0.002, -0.04], [s * 0.081, 0.0, 0.004]], 0.0026, 5, 8);
  // Helm
  const HE = new Blob().cap([0, 0.052, 0.05], [0, 0.044, -0.038], 0.1, 0.093, { s: [0.93, 0.93, 1], k: 0.03 }).cap([0, 0.03, 0.095], [0, 0.03, 0.09], 0.062, 0.062, { s: [1.05, 1, 1], k: 0.06 });
  const outer = new Blob(); outer.q = HE.q.slice(); // Lüftungsschlitze
  for (const [a, w, z0, z1] of [[0, 0.0105, -0.085, 0.085], [0.4, 0.0115, -0.10, 0.01], [0.4, 0.0105, 0.045, 0.13], [0.82, 0.0115, -0.085, 0.0], [0.82, 0.011, 0.035, 0.115], [1.2, 0.0085, -0.06, 0.06]]) for (const s of a ? [1, -1] : [1]) {
    const pt = z => { let r = 0.03; const dx = s * Math.sin(a), dy = Math.cos(a); for (let i = 0; i < 24; i++) r -= outer.f(dx * r, 0.04 + dy * r, z); r -= w * 0.15; return [dx * r, 0.04 + dy * r, z]; };
    HE.cap(pt(z0), pt((z0 + z1) / 2), w, w, { neg: 1, k: 0.006 }).cap(pt((z0 + z1) / 2), pt(z1), w, w * 0.8, { neg: 1, k: 0.006 });
  }
  HE.cut = (x, y, z) => (0.03 + 0.012 * sstep(0.03, -0.1, z) - 0.028 * sstep(0.03, 0.12, z) + 0.016 * Math.exp(-(((z - 0.005) / 0.03) ** 2)) - y) * 0.95;
  up.set('#d8dad6', 0.35); HE.mesh(up, 0.0065 * qs, { color: (x, y, z, nx, ny) => { const d = outer.f(x, y, z); return d < -0.0035 || ny < -0.75 ? ['#1b1c1d', 0.8] : y < 0.034 + 0.02 * Math.abs(z) + 0.012 * sstep(0.03, -0.1, z) ? ['#33383c', 0.4] : ['#dcddd8', 0.3]; } });
  up.set('#1d1e20', 0.75); for (const s of [1, -1]) { up.curve([[s * 0.083, 0.035, -0.035], [s * 0.084, -0.03, -0.012], [s * 0.06, -0.082, -0.025], [s * 0.025, -0.112, -0.05], [0, -0.118, -0.056]], 0.0036, 5, 20); up.curve([[s * 0.08, 0.02, 0.045], [s * 0.086, -0.028, 0.018], [s * 0.078, -0.045, -0.014]], 0.0034, 5, 12); }
  up.set('#8d1210', 0.3, 0, 1); up.box(0, 0.035, 0.158, 0.03, 0.016, 0.008, 0.003); up.id();
  return { upG: up.build(), liG: li.build(), bind, P: P[1] };
}

// Stoff und Haut des Fahrers im Shader: Nähte, Säume, Gewebe, Falten. Rechnet in der Ruhelage (vObj), braucht weder Bilder noch Speicher
const kleidung = P => {
  const n = (...a) => 'vec3(' + a.map(v => v.toFixed(4)).join() + ')', d = (a, b) => { const q = [0, 1, 2].map(i => b[i] - a[i]), l = Math.hypot(...q); return [n(...q.map(v => v / l)), l.toFixed(4)]; }, [AD, AL] = d(P.S, P.E), [OD] = d(P.H, P.K), [UD, UL] = d(P.K, P.A);
  return {
    fpars: `float n3(vec3 x);
      float naht(float d,float b){ float w=max(fwidth(d),1e-5); return (1.-smoothstep(b,b+w,abs(d)))*min(1.,2.5*b/w); }
      float achse(float y){ return y<1.16?mix(.285,.25,(y-.99)/.17):y<1.31?mix(.25,.175,(y-1.16)/.15):mix(.175,.085,clamp((y-1.31)/.12,0.,1.)); }
      float grat(vec3 q){ float a=n3(q); return 1.-abs(a*2.-1.); }
      float falte(vec3 p,float t){ if(t<1.5){ float u=smoothstep(1.36,1.13,p.y), o=1.-u; float w=n3(p*vec3(7.,5.,7.))*1.3; // unten quer gestaucht, oben schräg von der Achsel
          return u*.9*pow(grat(vec3(p.x*6.+w,p.y*25.+p.z*9.+w*1.6,p.z*6.)),3.)+(.16+.2*o)*pow(grat(vec3(p.x*7.+w,(p.y+abs(p.x)*1.1)*11.,p.z*6.+3.)),1.7); }
        float k=exp(-pow(length(p.yz-vec2(%K))/.085,2.)), h=smoothstep(.93,1.03,p.y), s=smoothstep(.5,.36,p.y); return (.12+k+h*.8+s)*pow(grat(vec3(p.x*8.,p.y*31.+p.z*13.+n3(p*8.)*1.6,p.z*7.)),3.); }`.replace('%K', P.K[1].toFixed(4) + ',' + P.K[2].toFixed(4)),
    frag: `float tl=floor(vMatA.w+.5); vec3 vp=vObj, vs=vec3(abs(vp.x),vp.yz); { float gr=n3(vp*13.)-.5; float fw=max(length(fwidth(vp)),1e-6);
      if(tl==1.){ float arm=dot(vs-${n(...P.S)},${AD}), aa=length(vs-${n(...P.S)}-${AD}*arm), am=step(aa,.075)*step(.0,arm), sa=vp.y-1.043-(.38-vp.z)*.36;
        float k=naht(vp.z-achse(vp.y),.0009)*step(.09,vs.x)*step(vp.y,1.4)*(1.-am)+naht(arm-.018-.03*(1.5-vp.y),.0010)*step(aa,.09)*step(.12,vs.x)+naht(vp.z-.052,.0009)*step(1.49,vp.y)*step(.07,vs.x)*step(arm,.018);
        float st=(naht(sa-.020,.0006)+naht(sa-.0245,.0006))*(1.-am)+am*(naht(arm-${AL}*.6+.017,.0006)+naht(arm-${AL}*.6+.021,.0006))+naht(length(vp-vec3(0.,1.557,.04))-.0785,.0006)*step(1.5,vp.y);
        diffuseColor.rgb*=(1.+.16*gr)*(1.-.42*min(k,1.))*(1.-.28*min(st,1.));
        diffuseColor.rgb*=1.+(.16*(h31(floor(vp*1400.))-.5)+.10*sin(vp.x*4200.))*(1.-smoothstep(.0003,.0011,fw)); }
      else if(tl==2.){ float o=step(${n(...P.K)}.y,vp.y); vec3 q=vs-mix(${n(...P.K)},${n(...P.H)},o); vec3 dr=mix(${UD},${OD},o); float sn=dr.y*q.z-dr.z*q.y, lg=dot(q,mix(${UD},vec3(0.),o));
        float k=naht(sn-.006,.0011), st=naht(sn-.0115,.0006)*step(.5,fract(dot(vp,dr)*170.)+smoothstep(.0008,.0016,fw))+naht(lg-${UL}*.9+.02,.0007)*(1.-o);
        float hell=exp(-pow((sn+.055)/.05,2.))*smoothstep(1.02,.86,vp.y)*smoothstep(.3,.6,vp.y); // Oberschenkel und Knie ausgewaschen
        diffuseColor.rgb*=(1.+.30*gr)*(1.-.45*min(k,1.)); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+vec3(.008,.012,.016),hell*(.55+.5*gr));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.155,.055),.62*min(st,1.));
        diffuseColor.rgb*=1.+(.5*(h31(floor(vec3(vp.x*900.+vp.y*900.,vp.y*300.,vp.z*900.)))-.5))*(1.-smoothstep(.0005,.0018,fw)); }
      else if(tl==3.){ float fl=n3(vp*46.), po=h31(floor(vp*1100.)); diffuseColor.rgb*=vec3(1.+.10*gr,1.-.10*gr-.07*fl,1.-.14*gr-.09*fl); diffuseColor.rgb*=1.-.10*step(.72,n3(vp*vec3(210.,120.,210.)))*(1.-smoothstep(.0012,.003,fw))+.05*(po-.5)*(1.-smoothstep(.0004,.0012,fw)); }
      else if(tl==4.) diffuseColor.rgb*=(1.+.35*gr)*(1.+.25*(h31(floor(vp*1200.))-.5)*(1.-smoothstep(.0005,.0015,fw)));
      else if(tl==5.) diffuseColor.rgb*=.72+.6*n3(vec3(vp.x*260.,vp.y*34.,vp.z*150.)); }`,
    stoff: `{ if(tl==1.||tl==2.){ float e=.004, f=falte(vp,tl); vec3 g=vec3(falte(vp+vec3(e,0,0),tl)-f,falte(vp+vec3(0,e,0),tl)-f,falte(vp+vec3(0,0,e),tl)-f)/e*(tl<1.5?.0075:.0055);
        vec3 vg=normalize((viewMatrix*vec4(g+1e-5,0.)).xyz)*length(g); normal=normalize(normal-(vg-dot(vg,normal)*normal)); diffuseColor.rgb*=.86+.22*f; }
      float ra=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.); if(tl==1.||tl==2.) diffuseColor.rgb*=1.+.7*ra; // Flaum am Rand
      else if(tl==3.) diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.25,.92,.82),ra); }`
  };
};

/* ---------- Bike ---------- */
const _m = new M4(), _m2 = new M4(), _A = new V3(), _B = new V3(), _C = new V3(), _E = new V3(), _quat = new THREE.Quaternion(), ONE = new V3(1, 1, 1);
export class Bike {
  constructor(ctx) {
    this.ctx = ctx; this.group = new THREE.Group(); this.group.name = 'bike'; const R = this.root = new THREE.Group(); this.group.add(R);
    this.mat = vmat(ctx, { side: THREE.DoubleSide, key: 'bike2', uniforms: this.anz = { uAnz: { value: new THREE.Vector4(0, .8, 12, 0) } }, fpars: `uniform vec4 uAnz; float seg7(vec2 p,float n){ // eine Ziffer aus sieben Balken, Feld 0..1
        if(n<-.5||p.x<0.||p.x>1.||p.y<0.||p.y>1.) return 0.; int k=int(n+.5); int m=k==0?63:k==1?6:k==2?91:k==3?79:k==4?102:k==5?109:k==6?125:k==7?7:k==8?127:111; vec2 q=vec2(p.x,p.y*2.); float r=0., b=.17, e=.1;
        #define SEG(i,A) if(((m>>i)&1)==1) r=max(r,step(max(abs(A.x)*1.,abs(A.y)),1.));
        SEG(0,((q-vec2(.5,2.-b*.5-.04))/vec2(.5-e,b*.5))) SEG(1,((q-vec2(1.-b*.5,1.5))/vec2(b*.5,.5-e))) SEG(2,((q-vec2(1.-b*.5,.5))/vec2(b*.5,.5-e))) SEG(3,((q-vec2(.5,b*.5+.04))/vec2(.5-e,b*.5))) SEG(4,((q-vec2(b*.5,.5))/vec2(b*.5,.5-e))) SEG(5,((q-vec2(b*.5,1.5))/vec2(b*.5,.5-e))) SEG(6,((q-vec2(.5,1.))/vec2(.5-e,b*.5)))
        return r; }`, frag: `if(vMatA.w>8.5){ vec2 u=vec2(vObj.x/.056+.5,1.-(vObj.z+.3865)/.029), g=(u-vec2(.21,.25))/vec2(.26,.52); vec3 bg=vec3(.012,.018,.022); float v=uAnz.x, z=floor(v/10.), a=0.;
        a=max(seg7(g,z<.5?-1.:z),seg7((u-vec2(.53,.25))/vec2(.26,.52),mod(v,10.))); vec3 c=mix(bg,vec3(.85,.92,.9),a);
        for(int i=0;i<4;i++){ vec2 d=(u-vec2(.335+.11*float(i),.88)); if(abs(d.x)<.045&&abs(d.y)<.045) c=float(i)<uAnz.z?vec3(.04,.55,.16):vec3(.05,.07,.075); }
        vec2 k=(u-vec2(.08,.14)); if(k.x>0.&&k.x<.84&&k.y>-.05&&k.y<.03) c=k.x/.84<uAnz.y?vec3(.05,.60,.18):vec3(.05,.07,.075);
        diffuseColor.rgb=c*.38; } else { float fw=length(fwidth(vObj)), gr=n3(vObj*23.), fe=1.-smoothstep(.0006,.002,fw); // Straßenstaub auf Gummi und Schutzblech, feines Korn im Lack
        float ru=smoothstep(.6,.95,vMatA.x); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.095,.08),ru*(.10+.28*gr*gr)*step(vMatA.z,.01)); diffuseColor.rgb*=1.+.10*(h31(floor(vObj*1500.))-.5)*fe*step(.2,vMatA.y)+.07*(gr-.5); }` }); const kl = { key: 'rider2' }; this.body = vmat(ctx, kl);
    const mk = (gb, p) => { const m = new THREE.Mesh(gb.isBufferGeometry ? gb : gb.build(), this.mat); m.castShadow = m.receiveShadow = true; (p || R).add(m); return m; };
    mk(frameGeo(0, !ctx.spar));
    // Lenkung: Drehpunkt auf der Achse, z' = Achse
    const S = this.steer = new THREE.Group(); R.add(S); this.steerQ = new V3(...AX); this.steerP = new V3(...A0); S.matrixAutoUpdate = false; mk(steerGeo(), S);
    const wg = wheelGeo(0, ctx.quality === 0).build(); this.fw = mk(wg, S); this.fw.position.set(...FA); this.rw = mk(wg); this.rw.position.set(...RA);
    // Speichenflimmern bei Tempo
    this.blurM = new THREE.MeshBasicMaterial({ color: 0x8b9194, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); const bg = new THREE.RingGeometry(0.03, 0.295, 40).rotateY(Math.PI / 2);
    this.blur = [[S, FA], [R, RA]].map(([p, q]) => { const m = new THREE.Mesh(bg, this.blurM); m.position.set(...q); p.add(m); return m; });
    this.crank = mk(crankGeo()); this.crank.position.set(...BB); const pg = pedalGeo().build(); this.ped = [1, -1].map(s => { const m = mk(pg); m.position.x = s * PX; return m; });
    this._chain();
    const { upG, liG, bind, P: RP } = riderGeos(ctx.quality === 0 ? 1.45 : 1); Object.assign(kl, kleidung(RP)); this.bones = bind.map(b => { const o = new THREE.Bone(); o.matrixAutoUpdate = false; o.matrix.copy(b); R.add(o); return o; }); this.bind = bind;
    const sk = new THREE.Skeleton(this.bones, bind.map(b => b.clone().invert()));
    // Oberkörper in zwei Gruppen: Ärmel bleiben in der Ich Sicht
    const I = upG.index.array, si = upG.attributes.skinIndex, sl = [], to = [];
    for (let i = 0; i < I.length; i += 3) { const b = [0, 1, 2].every(k => si.getX(I[i + k]) >= 9); (b ? sl : to).push(I[i], I[i + 1], I[i + 2]); }
    upG.setIndex([...sl, ...to]); upG.addGroup(0, sl.length, 0); upG.addGroup(sl.length, to.length, 1);
    this.ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    const sm = (g, m) => { const o = new THREE.SkinnedMesh(g, m); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; R.add(o); o.bind(sk, new M4()); o.boundingSphere = new THREE.Sphere(new V3(0, 0.9, 0), 1.6); return o; };
    this.upper = sm(upG, [this.body, this.body]); this.limbs = sm(liG, this.body);
    const L = this.lamp = new THREE.SpotLight(0xfff0d8, 0, 32, 0.5, 1, 1.4); L.position.set(0, 0.79, -0.46); L.target.position.set(0, -0.35, -9); S.add(L, L.target);
    this.phi = Math.PI / 2; this.wa = 0; this.stop = 1; this.st = 0; this.lv = 0; this.pit = 0; this.tm = 0; this.lw = 0; this.view = '';
    this.handBind = [bind[Bn.haR], bind[Bn.haL]]; this.update(0, { speed: 0, steer: 0, lean: 0, pedaling: false, cadence: 0, view: 'third' });
  }
  _chain() {
    const P = [], arc = (c, r, a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); P.push(new V3(0, c[0] + Math.cos(a) * r, c[1] - Math.sin(a) * r)); } };
    const q = Math.PI; arc([BB[1], BB[2]], 0.089, -0.12, q + 0.1, 20); arc([0.19, 0.505], 0.0195, q - 0.1, q * 2 - 0.5, 6); arc([0.258, 0.532], 0.0195, 0.9, -0.05 + 0.6, 1); P.pop(); P.push(new V3(0, 0.262, 0.512)); arc([RA[1], RA[2]], 0.041, -q * 0.85, -0.12, 9);
    const c = new THREE.CatmullRomCurve3(P, true, 'centripetal'), L = c.getLength(); this.chN = Math.round(L / 0.0127); this.chL = L; c.arcLengthDivisions = 600; c.updateArcLengths(); this.chP = c.getSpacedPoints(400);
    const g = new GB(); g.set('#a2a19a', 0.35, 0.85); g.box(-0.0033, 0, 0, 0.0014, 0.0085, 0.0118, 0.0007); g.box(0.0033, 0, 0, 0.0014, 0.0085, 0.0118, 0.0007); g.set('#5d5c58', 0.4, 0.8); g.tube([-0.003, 0, 0.0058], [0.003, 0, 0.0058], 0.0036, undefined, 6);
    this.chain = new THREE.InstancedMesh(g.build(), this.mat, this.chN); this.chain.frustumCulled = false; this.chain.position.x = 0.045; this.root.add(this.chain);
  }
  _chainUp() {
    const N = this.chN, off = ((this.phi / (Math.PI * 2) * 44 * 0.0127 / this.chL) % 1 + 1) % 1, P = this.chP, a = this.chain.instanceMatrix.array;
    for (let i = 0; i < N; i++) {
      let t = (1 + i / N + off) % 1 * 400; const k = t | 0; t -= k; const p = P[k], q = P[(k + 1) % 400] || P[0], y = p.y + (q.y - p.y) * t, z = p.z + (q.z - p.z) * t; let dy = q.y - p.y, dz = q.z - p.z; const l = Math.hypot(dy, dz) || 1; dy /= l; dz /= l; const o = i * 16;
      a[o] = 1; a[o + 1] = a[o + 2] = a[o + 3] = a[o + 4] = 0; a[o + 5] = dz; a[o + 6] = -dy; a[o + 7] = a[o + 8] = 0; a[o + 9] = dy; a[o + 10] = dz; a[o + 11] = a[o + 12] = 0; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1;
    }
    this.chain.instanceMatrix.needsUpdate = true;
  }
  update(dt, s) {
    dt = Math.min(dt || 0, 0.1); if (this.fz?.eigen) { this.fz.update(dt, s); return; } this.fz?.anzeige?.(s.speed || 0, s.pedaling); this.tm += dt; const k = r => 1 - Math.exp(-dt * r), sp = s.speed || 0, B = Bn, b = this.bones;
    // Kurbel: treten, sonst sanft in die waagerechte Stellung auslaufen
    if (s.pedaling) this.phi += (s.cadence || sp * 1.15) * dt;
    else if (sp > 0.8 || this.stop > 0.05) { const r = ((Math.PI / 2 - this.phi) % Math.PI + Math.PI) % Math.PI; if (r > 0.01 && r < Math.PI - 0.01) this.phi += Math.min(r * 4 * dt + 0.2 * dt, 3.5 * dt, r); }
    this.wa += sp * dt / WR; this.fw.rotation.x = this.rw.rotation.x = -this.wa % (Math.PI * 2);
    this.blurM.opacity = 0.2 * sstep(4, 10, Math.abs(sp)); this.blur[0].visible = this.blur[1].visible = this.blurM.opacity > 0.01;
    const want = Math.abs(sp) < 0.45 && !s.pedaling ? 1 : 0; this.stop += (want - this.stop) * (dt ? k(want ? 5 : 7) : 1); const sw = this.stop * this.stop * (3 - 2 * this.stop);
    this.st += ((s.steer || 0) - this.st) * (dt ? k(14) : 1); this.lv += ((s.braking ? 1 : 0) - this.lv) * (dt ? k(9) : 1);
    this.pit += (0.10 * sstep(4.5, 9, sp) - 0.05 * this.lv - this.pit) * (dt ? k(2.5) : 1);
    const lean = (s.lean || 0) * (1 - sw), RT = this.root; RT.rotation.z = -lean + 0.125 * sw; // nach rechts positiv
    // Ich Sicht: Lenker und Hände etwas höher und weiter vorn, damit sie ins Bild ragen. Beim Blick nach unten zurück an den echten Platz
    { const C = this.ctx.camera; let f = 0; if (s.view === 'first') { f = 1; if (C) { C.getWorldDirection(_A); f = sstep(-0.5, -0.24, _A.y); } } RT.position.y = 0.21 * f; RT.position.z = -0.36 * f; this.ich = s.view === 'first' ? 1 : 0; this.vor = f; }
    // Lenkeinschlag um die geneigte Achse, bei Tempo kleiner. Größer als in echt (dort bei 25 km/h rund 6 Grad), damit man das Lenken sieht
    const sa = -this.st * lerp(0.62, 0.20, sstep(0.5, 10, Math.abs(sp))) - 0.1 * sw;
    this.steer.matrix.makeRotationAxis(this.steerQ, sa); _A.copy(this.steerP).applyMatrix4(this.steer.matrix); this.steer.matrix.setPosition(_B.copy(this.steerP).sub(_A)); this.steer.matrixWorldNeedsUpdate = true;
    this.crank.rotation.x = -this.phi;
    const ph = this.phi, eff = s.pedaling ? 1 : 0; this.lw += (eff - this.lw) * k(5); const sway = Math.sin(ph) * this.lw;
    // Becken und Brust
    const pel = b[B.pelvis].matrix, che = b[B.chest].matrix, hea = b[B.head].matrix;
    _m.makeRotationZ(sway * 0.022 - 0.04 * sw).setPosition(-0.035 * sw, HIP[1] - 0.018 * sw, HIP[2] - 0.05 * sw); pel.copy(_m);
    const br = Math.sin(this.tm * 2.1) * 0.004;
    _m2.makeRotationFromEuler(_eu.set(-this.pit + br + 0.02 * sw, -this.st * 0.10, -sway * 0.035 - 0.05 * sw + lean * 0.12)).setPosition(0, 1.2 - HIP[1], 0.22 - HIP[2]); che.multiplyMatrices(pel, _m2);
    // Kopf schaut in die Kurve und bleibt aufrecht
    _m2.makeRotationFromEuler(_eu.set(this.pit * 0.9 - br, -this.st * 0.45, lean * 0.6 + sway * 0.02 - 0.06 * sw, 'YXZ')).setPosition(0, 1.565 - 1.2, 0.03 - 0.22); hea.multiplyMatrices(che, _m2);
    for (let i = 0; i < 2; i++) {
      const sd = i ? -1 : 1, a = ph + (i ? Math.PI : 0), py = BB[1] + Math.cos(a) * CR, pz = BB[2] - Math.sin(a) * CR;
      const tilt = -(0.2 - 0.17 * Math.sin(a) - 0.05 * Math.cos(a)); this.ped[i].position.set(sd * PX, py, pz); this.ped[i].rotation.x = i && sw > 0.01 ? tilt * (1 - sw) : tilt;
      _m.makeRotationX(tilt); _A.set(...ANK).applyMatrix4(_m); _A.x = sd * PX; _A.y += py + Math.cos(tilt) * 0.0095; _A.z += pz; let toe = 0, ft = tilt;
      if (i && sw > 0.001) { // linker Fuß am Boden (Punkt aus dem aufrechten Raum in den gekippten)
        ft = lerp(tilt, -0.3, sw); _m2.makeRotationX(-0.3); _C.set(...ANK).applyMatrix4(_m2); const gx = -0.335, gy = _C.y + 0.004, gz = 0.10 + _C.z, c = Math.cos(-RT.rotation.z), n = Math.sin(-RT.rotation.z);
        _C.set(gx * c - gy * n, gx * n + gy * c, gz); _A.lerp(_C, sw); _A.y += Math.sin(sw * Math.PI) * 0.05; _A.x -= Math.sin(sw * Math.PI) * 0.05; toe = -RT.rotation.z * sw;
      }
      _B.set(sd * HIP[0], 0, 0).applyMatrix4(pel); const pl = this._pl || (this._pl = [poleLeg(1), poleLeg(-1)]); ik(_B, _A, L1, L2, pl[i], _C);
      const T = i ? B.thL : B.thR; boneM(_B, _C, pl[i], b[T].matrix); boneM(_C, _A, pl[i], b[T + 1].matrix);
      _m.makeRotationFromEuler(_eu.set(ft, 0, toe)).setPosition(_A); b[T + 2].matrix.copy(_m);
      // Arme
      const H = i ? B.haL : B.haR; b[H].matrix.multiplyMatrices(this.steer.matrix, this.handBind[i]); _A.set(...WRIST).applyMatrix4(b[H].matrix); this.zeig?.(i, _A, b[H].matrix); /* Handzeichen */
      _B.set(sd * SHO[0], SHO[1] - 1.2, SHO[2] - 0.22).applyMatrix4(che); if (this.ich) _B.set(sd * lerp(0.2, 0.235, this.vor), lerp(1.42, 1.17, this.vor), lerp(0.14, 0.27, this.vor)); const pa = this._pa || (this._pa = [poleArm(1), poleArm(-1)]); if (this.ich) (this._pi || (this._pi = [new V3(0.45, -1, 0.1), new V3(-0.45, -1, 0.1)])) && ik(_B, _A, U1, U2, this._pi[i], _C); else ik(_B, _A, U1, U2, pa[i], _C);
      boneM(_B, _C, pa[i], b[H - 2].matrix); boneM(_C, _A, pa[i], b[H - 1].matrix);
    }
    for (const q of b) q.matrixWorldNeedsUpdate = true;
    this._chainUp();
    if (s.view !== this.view) { this.view = s.view; const f = s.view === 'first'; this.upper.material = f ? [this.ghost, this.ghost] : [this.body, this.body]; }
    const N = this.ctx.uniforms?.night?.value || 0; this.lamp.intensity = N * 48 * (0.35 + 0.65 * sstep(0, 1.5, sp));
  }
}
const _eu = new THREE.Euler();
export { Bn, ik, boneM, ANK, WRIST, HIP, SHO, L1, L2, U1, U2 }; // für fahrzeug_modelle.js
/* Paket abrunden */
// paket glanz
