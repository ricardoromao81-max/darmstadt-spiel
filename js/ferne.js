// Ferne Stadt: Häuser und Bäume bis zum Ende der Sicht, bevor ihre Kachel geladen ist. So taucht beim Laden nichts mehr aus dem Nichts auf.
// Daten: data/fern.json (pipeline/fern_daten.py), abgeleitet aus denselben Häusern und Bäumen wie die Kacheln
import * as THREE from 'three';
const S = 500;
// Auswahl der Bäume wie im Worker, damit dieselben Bäume stehen bleiben, wenn die Kachel kommt
function hs(a, b, c = 0) { let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 77, 0xC2B2AE35) ^ Math.imul(c + 13, 0x27D4EB2F); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); return ((h ^ h >>> 15) >>> 0) / 4294967296; }
export class Ferne {
  constructor(ctx, city, flora) { this.ctx = ctx; this.city = city; this.flora = flora; this.K = new Map(); this.an = new Map(); this.frei = []; this.t = 0; this.x = this.z = 1e9; this.group = new THREE.Group(); this.group.name = 'ferne'; ctx.scene.add(this.group); this._form(); }
  async laden() {
    try {
      const d = await fetch(this.ctx.spar ? 'data/fern_s.json' : 'data/fern.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }), k = d.k; let txt = d.d, p = 0, w = 0, nh = 0, nb = 0; d.d = null; for (let i = 0; i < k.length; i += 5) { nh += k[i + 2]; nb += k[i + 3]; }
      // In Portionen von 48 KB entpacken und gleich an die endgültige Stelle schreiben, damit der Speicher auf dem Handy keine Spitze bekommt
      const D = new Uint8Array(nh * 16 + nb * 6), L = new ReadableStream({ pull(c) { const s = atob(txt.slice(p, p += 65536)), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); c.enqueue(u); if (p >= txt.length) { txt = ''; c.close(); } } }, { highWaterMark: 0 }).pipeThrough(new DecompressionStream('gzip')).getReader();
      for (let r; !(r = await L.read()).done; w += r.value.length) D.set(r.value, w); if (w != D.length) throw Error('unvollständig');
      this.D = D; this.nh = nh; this.nb = nb; this.oB = nh * 16; let h = 0, t = 0; for (let i = 0; i < k.length; i += 5) { const key = k[i] + ',' + k[i + 1]; this.K.set(key, { key, cx: k[i], cz: k[i + 1], h, n: k[i + 2], t, m: k[i + 3], g: k[i + 4] }); h += k[i + 2]; t += k[i + 3]; }
      this.L = [...this.K.values()];
    } catch (e) { console.warn('Ferne Stadt nicht geladen', e.message); }
  }
  _form() { // ein Haus: vier Wände, zwei Giebel, zwei Dachflächen. x längs, z quer, y: 0 Boden, 1 Traufe, 2 First. Zahl w: Wandart
    const p = [], n = [], q = (N, ...v) => { const [a, b, c] = v, e = b.map((x, i) => x - a[i]), f = c.map((x, i) => x - a[i]); if ((e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2] < 0) v.reverse(); for (const i of v.length == 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) { p.push(...v[i]); n.push(...N); } };
    for (const s of [1, -1]) { q([0, 0, s], [-s, 0, s], [s, 0, s], [s, 1, s], [-s, 1, s]); q([s, 0, 0], [s, 0, s], [s, 0, -s], [s, 1, -s], [s, 1, s]); q([s, 0, 0], [s, 1, s], [s, 1, -s], [s, 2, 0]); q([0, 1, s], [-s, 1, s], [s, 1, s], [s, 2, 0], [-s, 2, 0]); }
    this.pos = new THREE.Float32BufferAttribute(p, 3); this.nor = new THREE.Float32BufferAttribute(n, 3);
    const m = this.mat = new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0 }); m.name = 'ferne';
    m.onBeforeCompile = s => {
      s.uniforms.uNight = this.ctx.uniforms.night;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 iA; attribute vec4 iB; attribute vec3 iW; attribute vec3 iD; varying vec3 vC; varying vec3 vF;')
        .replace('#include <beginnormal_vertex>', `float ca=cos(iA.w),sa=sin(iA.w); vec3 nl=normal; if(normal.y>.5) nl=normalize(vec3(0.,iB.y,normal.z*iB.w)); vec3 objectNormal=vec3(nl.x*ca-nl.z*sa,nl.y,nl.x*sa+nl.z*ca);`)
        .replace('#include <begin_vertex>', `vec3 pl=vec3(position.x*iB.x,position.y<.5?-4.:position.y<1.5?iB.z:iB.z+iB.w,position.z*iB.y); vC=normal.y>.5?iD:iW; vF=vec3(normal.x!=0.?pl.z:pl.x,pl.y,normal.y>.5?0.:1.); vec3 transformed=vec3(pl.x*ca-pl.z*sa,pl.y,pl.x*sa+pl.z*ca)+iA.xyz;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC; varying vec3 vF; uniform float uNight; float gW;')
        .replace('#include <color_fragment>', `gW=0.; { vec3 c=vC*vC; float tl=dot(c,vec3(.3,.59,.11)); c=mix(vec3(tl),c,.8)*pow(max(tl,.001),.25)*(vF.z>.5?.87:.52); /* Farbkurve wie tint in city.js, Faktoren gemessen gegen die echte Kachel */ if(vF.z>.5){ vec2 g=vF.xy/vec2(1.4,3.),w=fwidth(g),f=abs(fract(g)-.5); float a=smoothstep(.27+w.x,.27-w.x,f.x)*smoothstep(.25+w.y,.25-w.y,f.y)*step(0.,vF.y); float k=clamp(max(w.x,w.y)*1.4-.3,0.,1.); vec2 z=floor(g)+floor(vC.xy*97.); float an=step(.62,fract(sin(dot(z,vec2(12.9,78.2)))*43758.5)); c*=1.-.8*mix(a,.27,k); gW=mix(a*an,.1,k); } diffuseColor.rgb=c; }`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gW*uNight*vec3(1.,.66,.32)*.42;'); // nachts leuchten so viele Fenster wie in der Nähe
    };
  }
  _haeuser(k) {
    const n = k.n; if (!n) return null; const D = this.D, N = this.nh, u = (i, s) => D[N * s + i] | D[N * (s + 1) + i] << 8, m = this._feld(n), g = m.geometry, [A, B, W, R] = ['iA', 'iB', 'iW', 'iD'].map(a => g.attributes[a].array), ox = k.cx * S, oz = k.cz * S, box = new THREE.Box3(), v = new THREE.Vector3();
    const f = (T, o, c) => { T[o] = Math.sqrt(this._lin(c >> 11, 31)) * 255; T[o + 1] = Math.sqrt(this._lin(c >> 5 & 63, 63)) * 255; T[o + 2] = Math.sqrt(this._lin(c & 31, 31)) * 255; };
    for (let j = 0, o = 0; j < n; j++, o += 4) {
      const i = k.h + j, x = ox + u(i, 0) / 10, z = oz + u(i, 2) / 10, y = this.city.terrain(x, z), tr = u(i, 8) / 10, fi = D[N * 10 + i] / 10; A[o] = x; A[o + 1] = y; A[o + 2] = z; A[o + 3] = D[N * 11 + i] / 256 * Math.PI; B[o] = u(i, 4) / 10; B[o + 1] = u(i, 6) / 10; B[o + 2] = tr; B[o + 3] = fi; f(W, o, u(i, 12)); f(R, o, u(i, 14));
      const r = Math.hypot(B[o], B[o + 1]); box.expandByPoint(v.set(x - r, y - 4, z - r)); box.expandByPoint(v.set(x + r, y + tr + fi, z + r));
    }
    for (const a of ['iA', 'iB', 'iW', 'iD']) g.attributes[a].needsUpdate = true;
    g.instanceCount = n; g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); this.group.add(m); return m;
  }
  // Sparsam gibt es feste Felder für je 650 Häuser, die reihum neu gefüllt werden: beim Fahren entsteht kein neuer Speicher
  _feld(n) {
    const fest = this.ctx.spar && n <= 650; if (fest && this.frei.length) return this.frei.pop();
    const g = new THREE.InstancedBufferGeometry(), N = fest ? 650 : n, I = (T, s, nm) => new THREE.InstancedBufferAttribute(new T(N * 4), 4, nm); g.setAttribute('position', this.pos); g.setAttribute('normal', this.nor); g.setAttribute('iA', I(Float32Array)); g.setAttribute('iB', I(Float32Array)); g.setAttribute('iW', I(Uint8Array, 4, true)); g.setAttribute('iD', I(Uint8Array, 4, true));
    const m = new THREE.Mesh(g, this.mat); m.matrixAutoUpdate = false; m.userData.fest = fest; return m;
  }
  _lin(v, m) { v /= m; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }
  _baeume(k) {
    if (!k.m || !this.flora) return null; const D = this.D, N = this.nb, O = this.oB, W = this.ctx.spar ? this.T ||= new Float32Array(400 * 7) : null, cap = this.ctx.spar ? 1e9 : [1700, 3200, 5200][this.ctx.quality] /* fern_s.json ist schon ausgedünnt */, keep = k.g > cap ? cap / k.g : 1, T = W && W.length >= Math.min(k.m, k.g) * 7 ? W : new Float32Array(k.m * 7), H = this.ctx.heightAt; let n = 0;
    for (let j = 0; j < k.m; j++) {
      const i = O + k.t + j, a = D[i] | D[i + N] << 8 | D[i + N * 2] << 16, b = D[i + N * 3] | D[i + N * 4] << 8 | D[i + N * 5] << 16, x = a & 8191, z = a >> 13 | (b & 3) << 11, h = b >> 2 & 1023, w = b >> 12 & 255, art = b >> 20 & 15; if (keep < 1 && hs(x, z, 5) > keep) continue;
      const o = n++ * 7, X = x / 10 + k.cx * S, Z = z / 10 + k.cz * S; T[o] = X; T[o + 1] = H(X, Z) - .05; T[o + 2] = Z; T[o + 3] = h / 10; T[o + 4] = w / 10; T[o + 5] = art; T[o + 6] = hs(x, z);
    }
    return n ? this.flora.fernAn(k.cx * S, k.cz * S, T, n) : null;
  }
  // Beim Einbau der echten Kachel: Häuser gehen mit den Häusern, Bäume mit den Bäumen, immer im selben Bild
  ohneHaus(key) { const a = this.an.get(key); if (a?.h) { this.group.remove(a.h); if (a.h.userData.fest) this.frei.push(a.h); else a.h.geometry.dispose(); a.h = null; } }
  ohneBaum(key) { const a = this.an.get(key); if (a?.b) { this.flora.fernAus(a.b); a.b = null; } this.an.delete(key); }
  zeig(key) { const k = this.K.get(key); if (!k || this.an.has(key)) return; this.an.set(key, { k, h: this._haeuser(k), b: this._baeume(k) }); }
  update(x, z) {
    if (!this.D) return; const c = this.city, L = this.L, sofort = !this.ctx.spar && Math.hypot(x - this.x, z - this.z) > 150; this.x = x; this.z = z; // nach einem Sprung alles auf einmal
    if (!sofort && ++this.t < (this.ctx.spar ? 12 : 3)) return; this.t = 0; // ohne Zwischenobjekte, sonst wächst der Speicher bis zum nächsten Aufräumen
    const R = this.ctx.scene.fog.far + 30; let b = null, bd = R, alt = null; for (let i = 0; i < L.length; i++) { const k = L[i], d = c.dist(k.cx, k.cz, x, z), da = this.an.has(k.key); if (da) { if (d > R + 120 && !c.live.has(k.key)) alt = k; } else if (d < bd && !c.live.has(k.key)) { if (sofort) this.zeig(k.key); else { bd = d; b = k; } } }
    if (alt) { this.ohneHaus(alt.key); this.ohneBaum(alt.key); } if (b) this.zeig(b.key);
  }
}
