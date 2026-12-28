// Ferne Stadt: Häuser und Bäume bis zum Ende der Sicht, bevor ihre Kachel geladen ist. So taucht beim Laden nichts mehr aus dem Nichts auf.
// Daten: data/fern.json (pipeline/fern_daten.py), abgeleitet aus denselben Häusern und Bäumen wie die Kacheln
import * as THREE from 'three'; import { FERNE, BOGEN } from './post.js'; import { etcGeht, streifen } from './etc.js';
const S = 500;
// Auswahl der Bäume wie im Worker, damit dieselben Bäume stehen bleiben, wenn die Kachel kommt
function hs(a, b, c = 0) { let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 77, 0xC2B2AE35) ^ Math.imul(c + 13, 0x27D4EB2F); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); return ((h ^ h >>> 15) >>> 0) / 4294967296; }
export class Ferne {
  constructor(ctx, city, flora) { this.ctx = ctx; ctx.uniforms.dunst ||= { value: 4500 }; this.city = city; this.flora = flora; this.K = new Map(); this.an = new Map(); this.frei = []; this.neu = []; this.t = 0; this.x = this.z = 1e9; this.maske = new THREE.DataTexture(new Uint8Array(1600), 40, 40, THREE.RedFormat); this.maske.needsUpdate = true; this.group = new THREE.Group(); this.group.name = 'ferne'; ctx.scene.add(this.group); this._form(); }
  async laden() {
    try {
      const d = await fetch(this.ctx.spar ? 'data/fern_s.json' : 'data/fern.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }), k = d.k; let txt = d.d, p = 0, w = 0, nh = 0, nb = 0; d.d = null; if (d.b) { this._boden(d.b).catch(e => console.warn('Ferner Boden', e.message)); d.b = null; } if (d.h) { this.hz = new Horizont(this.ctx, d.h, this.city); d.h = null; } for (let i = 0; i < k.length; i += 5) { nh += k[i + 2]; nb += k[i + 3]; }
      // In Portionen von 48 KB entpacken und gleich an die endgültige Stelle schreiben, damit der Speicher auf dem Handy keine Spitze bekommt
      const D = new Uint8Array(d.n ? nb * 6 + nh * 15 + d.n[0] * 6 + d.n[1] : nh * 16 + nb * 6), L = new ReadableStream({ pull(c) { const s = atob(txt.slice(p, p += 65536)), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); c.enqueue(u); if (p >= txt.length) { txt = ''; c.close(); } } }, { highWaterMark: 0 }).pipeThrough(new DecompressionStream('gzip')).getReader();
      for (let r; !(r = await L.read()).done; w += r.value.length) D.set(r.value, w); if (w != D.length) throw Error('unvollständig');
      this.D = D; this.nh = nh; this.nb = nb; this.oB = d.n ? 0 : nh * 16; this.echt = d.n; let h = 0, t = 0; for (let i = 0; i < k.length; i += 5) { const key = k[i] + ',' + k[i + 1]; this.K.set(key, { key, cx: k[i], cz: k[i + 1], h, n: k[i + 2], t, m: k[i + 3], g: k[i + 4] }); h += k[i + 2]; t += k[i + 3]; }
      if (d.n) { let e = 0, b = 0, i = 0; for (const q of this.K.values()) { q.e = e; q.b = b; e += d.g[i++]; b += d.g[i++]; } } // Anfang der Ecken und Flächen je Kachel
      this.L = [...this.K.values()]; if (!d.n && this.ctx.spar && this.ctx.spar < 4) this.weite = new Weite(this); if (d.w) { this._wahrzeichen(d.w); d.w = null; }
    } catch (e) { console.warn('Ferne Stadt nicht geladen', e.message); }
  }
  _form() { // ein Haus: vier Wände, zwei Giebel, zwei Dachflächen. x längs, z quer, y: 0 Boden, 1 Traufe, 2 First. Zahl w: Wandart
    const p = [], n = [], q = (N, ...v) => { const [a, b, c] = v, e = b.map((x, i) => x - a[i]), f = c.map((x, i) => x - a[i]); if ((e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2] < 0) v.reverse(); for (const i of v.length == 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) { p.push(...v[i]); n.push(...N); } };
    for (const s of [1, -1]) { q([0, 0, s], [-s, 0, s], [s, 0, s], [s, 1, s], [-s, 1, s]); q([s, 0, 0], [s, 0, s], [s, 0, -s], [s, 1, -s], [s, 1, s]); q([s, 0, 0], [s, 1, s], [s, 1, -s], [s, 2, 0]); q([0, 1, s], [-s, 1, s], [s, 1, s], [s, 2, 0], [-s, 2, 0]); }
    this.pos = new THREE.Float32BufferAttribute(p, 3); this.nor = new THREE.Float32BufferAttribute(n, 3);
    const M = (echt, geht) => { const m = new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0 }); m.name = (echt ? 'ferne_echt' : 'ferne') + (geht ? '_geht' : ''); if (geht) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -40; m.userData.rest = { value: 1 }; } // geht: löst sich Punkt für Punkt vor den echten Häusern auf
      m.customProgramCacheKey = () => m.name; if (echt) m.defines.ECHT = ''; m.onBeforeCompile = s => {
      s.uniforms.uNight = this.ctx.uniforms.night; if (geht) { s.uniforms.uRest = m.userData.rest; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRest;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=uRest) discard;'); }
      if (echt) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 iC; attribute vec2 iU; varying vec3 vC; varying vec3 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vC=iC.rgb; vF=vec3(iU*vec2(.014,.03),iC.a);'); // Achsen und Geschosse in Hundertsteln
      else s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 iA; attribute vec4 iB; attribute vec3 iW; attribute vec3 iD; varying vec3 vC; varying vec3 vF;')
        .replace('#include <beginnormal_vertex>', `float ca=cos(iA.w),sa=sin(iA.w); vec3 nl=normal; if(normal.y>.5) nl=normalize(vec3(0.,iB.y,normal.z*iB.w)); vec3 objectNormal=vec3(nl.x*ca-nl.z*sa,nl.y,nl.x*sa+nl.z*ca);`)
        .replace('#include <begin_vertex>', `vec3 pl=vec3(position.x*iB.x,position.y<.5?-4.:position.y<1.5?iB.z:iB.z+iB.w,position.z*iB.y); vC=normal.y>.5?iD:iW; vF=vec3(normal.x!=0.?pl.z:pl.x,pl.y,normal.y>.5?0.:1.); vec3 transformed=vec3(pl.x*ca-pl.z*sa,pl.y,pl.x*sa+pl.z*ca)+iA.xyz;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC; varying vec3 vF; uniform float uNight; float gW;')
        .replace('#include <color_fragment>', `gW=0.; { vec3 c=vC*vC; float tl=dot(c,vec3(.3,.59,.11)); c=mix(vec3(tl),c,.8)*pow(max(tl,.001),.25)*(vF.z>.25?.87:.52); /* Farbkurve wie tint in city.js, Faktoren gemessen gegen die echte Kachel */ if(vF.z>.75){ vec2 g=vF.xy/vec2(1.4,3.),w=fwidth(g),f=abs(fract(g)-.5); 
#ifdef ECHT
const float hb=.2,mw=.2;
#else
const float hb=.27,mw=.27;
#endif
float a=smoothstep(hb+w.x,hb-w.x,f.x)*smoothstep(.25+w.y,.25-w.y,f.y)*step(0.,vF.y); float k=clamp(max(w.x,w.y)*1.4-.3,0.,1.); vec2 z=floor(g)+floor(vC.xy*97.); float an=step(.62,fract(sin(dot(z,vec2(12.9,78.2)))*43758.5)); c*=1.-.8*mix(a,mw,k); gW=mix(a*an,.1,k); } diffuseColor.rgb=c; }`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gW*uNight*vec3(1.,.66,.32)*.42;'); // nachts leuchten so viele Fenster wie in der Nähe
    }; return m; };
    this.mat = M(false); this.matE = M(true);
    // Schatten der fernen Häuser in der iPhone Stufe: Er steht schon, wenn die Kachel kommt, und springt nicht erst mit ihr herein
    const t = this.tiefe = new THREE.MeshDepthMaterial(); t.customProgramCacheKey = () => 'ferne_tiefe'; t.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 iA; attribute vec4 iB;')
      .replace('#include <begin_vertex>', `float ca=cos(iA.w),sa=sin(iA.w); vec3 pl=vec3(position.x*iB.x,position.y<.5?-4.:position.y<1.5?iB.z:iB.z+iB.w,position.z*iB.y); vec3 transformed=vec3(pl.x*ca-pl.z*sa,pl.y,pl.x*sa+pl.z*ca)+iA.xyz;`); };
    this.matG = Array.from({ length: 4 }, () => M(!this.ctx.spar, true)); this.geht = [];
  }
  _haeuser(k) {
    const n = k.n; if (!n) return null; const D = this.D, N = this.nh, u = (i, s) => D[N * s + i] | D[N * (s + 1) + i] << 8, m = this._feld(n), g = m.geometry, [A, B, W, R] = ['iA', 'iB', 'iW', 'iD'].map(a => g.attributes[a].array), ox = k.cx * S, oz = k.cz * S, box = new THREE.Box3(), v = new THREE.Vector3(), R0 = this.weg?.get(k.key);
    const f = (T, o, c) => { T[o] = Math.sqrt(this._lin(c >> 11, 31)) * 255; T[o + 1] = Math.sqrt(this._lin(c >> 5 & 63, 63)) * 255; T[o + 2] = Math.sqrt(this._lin(c & 31, 31)) * 255; };
    for (let j = 0, o = 0; j < n; j++, o += 4) {
      const i = k.h + j, x = ox + u(i, 0) / 10, z = oz + u(i, 2) / 10, y = this.city.terrain(x, z), tr = u(i, 8) / 10, fi = D[N * 10 + i] / 10; A[o] = x; A[o + 1] = y; A[o + 2] = z; A[o + 3] = D[N * 11 + i] / 256 * Math.PI; B[o] = u(i, 4) / 10; B[o + 1] = u(i, 6) / 10; B[o + 2] = tr; B[o + 3] = fi; if (R0 && this._weg(R0, x, z)) B.fill(0, o, o + 4); f(W, o, u(i, 12)); f(R, o, u(i, 14));
      const r = Math.hypot(B[o], B[o + 1]); box.expandByPoint(v.set(x - r, y - 4, z - r)); box.expandByPoint(v.set(x + r, y + tr + fi, z + r));
    }
    for (const a of ['iA', 'iB', 'iW', 'iD']) g.attributes[a].needsUpdate = true;
    g.instanceCount = n; g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); this.group.add(m); return m;
  }
  // Sparsam gibt es feste Felder für je 700 Häuser, die reihum neu gefüllt werden: beim Fahren entsteht kein neuer Speicher
  _feld(n) {
    const fest = this.ctx.spar && n <= 700; if (fest && this.frei.length) return this.frei.pop();
    const g = new THREE.InstancedBufferGeometry(), N = fest ? 700 : n, I = (T, s, nm) => new THREE.InstancedBufferAttribute(new T(N * 4), 4, nm); g.setAttribute('position', this.pos); g.setAttribute('normal', this.nor); g.setAttribute('iA', I(Float32Array)); g.setAttribute('iB', I(Float32Array)); g.setAttribute('iW', I(Uint8Array, 4, true)); g.setAttribute('iD', I(Uint8Array, 4, true));
    const m = new THREE.Mesh(g, this.mat); m.castShadow = true; m.customDepthMaterial = this.tiefe; m.matrixAutoUpdate = false; m.userData.fest = fest; return m;
  }
  // Rechnerstufen: echte Dachform und echte Wände aus dem amtlichen Gebäudemodell, eine Geometrie je Kachel in dm
  _echt(k) {
    const n = k.n; if (!n) return null; const D = this.D, H = this.nh, [NE] = this.echt, oK = this.nb * 6, oZ = oK + H * 5, oE = oZ + H * 10, oN = oE + NE * 6, w = (o, N, s, i) => D[o + N * 2 * s + i] | D[o + N * (2 * s + 1) + i] << 8, zz = v => v >> 1 ^ -(v & 1);
    let e = k.e, b = oN + k.b, nv = 0, ni = 0; { let q = b; for (let j = 0; j < n; j++) { const i = k.h + j; for (let f = D[oK + H + i]; f--;) { const m = D[q]; nv += m; ni += (m - 2) * 3; q += m + 1; } const W = D[oK + H * 2 + i]; nv += W * 4; ni += W * 6; q += W * 3; } }
    const P = new Int16Array(nv * 4), N = new Int8Array(nv * 4), C = new Uint8Array(nv * 4), U = new Uint16Array(nv * 2), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), ox = k.cx * S, oz = k.cz * S, y0 = this.city.terrain(ox + S / 2, oz + S / 2), c = [0, 0, 0], R0 = this.weg?.get(k.key), X = [], Y = [], Z = [], pt = []; let v = 0, t = 0;
    const farbe = q => { c[0] = Math.sqrt(this._lin(q >> 11, 31)) * 255; c[1] = Math.sqrt(this._lin(q >> 5 & 63, 63)) * 255; c[2] = Math.sqrt(this._lin(q & 31, 31)) * 255; };
    const ecke = (x, y, z, a, nx, ny, nz, u, h) => { const o = v * 4; P[o] = x; P[o + 1] = y; P[o + 2] = z; N[o] = nx * 127; N[o + 1] = ny * 127; N[o + 2] = nz * 127; C[o] = c[0]; C[o + 1] = c[1]; C[o + 2] = c[2]; C[o + 3] = a; U[v * 2] = u; U[v * 2 + 1] = h; v++; };
    for (let j = 0; j < n; j++) {
      const i = k.h + j, ne = D[oK + i], nf = D[oK + H + i], nw = D[oK + H * 2 + i], fl = D[oK + H * 3 + i], s = D[oK + H * 4 + i], hx = zz(w(oZ, H, 0, i)), hz = zz(w(oZ, H, 1, i)), y = w(oZ, H, 4, i); let p = 0, top = 1e9;
      const by = Math.round(((y ? y / 10 : this.city.terrain(ox + hx / 10, oz + hz / 10)) - y0) * 10);
      for (let a = 0; a < ne; a++, e++) { X[a] = hx + zz(w(oE, NE, 0, e)); Z[a] = hz + zz(w(oE, NE, 1, e)); p += zz(w(oE, NE, 2, e)); Y[a] = p; if (p < top) top = p; }
      if (R0) { let mx = 0, mz = 0; for (let a = 0; a < ne; a++) { mx += X[a]; mz += Z[a]; } if (this._weg(R0, ox + mx / ne / 10, oz + mz / ne / 10)) for (let a = 0; a < ne; a++) { X[a] = hx; Z[a] = hz; } } // alle Ecken auf einen Punkt: Flächen verschwinden
      farbe(w(oZ, H, 3, i));
      for (let f = 0; f < nf; f++) {
        const m = D[b++]; let nx = 0, ny = 0, nz = 0; for (let a = 0; a < m; a++) { const g = D[b + a], h = D[b + (a + 1) % m]; nx -= (Y[g] - Y[h]) * (Z[g] + Z[h]); ny -= (Z[g] - Z[h]) * (X[g] + X[h]); nz -= (X[g] - X[h]) * (Y[g] + Y[h]); }
        const l = Math.hypot(nx, ny, nz) || 1, o = v, um = ny < 0 ? -1 : 1; nx *= um / l; ny *= um / l; nz *= um / l; for (let a = 0; a < m; a++) { const g = D[b + a]; ecke(X[g], by + Y[g], Z[g], 0, nx, ny, nz, 0, 0); if (m > 3) (pt[a] ||= new THREE.Vector2()).set(X[g], Z[g]); }
        if (m == 3) { I[t++] = o; I[t++] = o + 2; I[t++] = o + 1; } else { pt.length = m; const T = THREE.ShapeUtils.triangulateShape(pt, []); for (let q = 0; q < m - 2; q++) { const d = T[q] || [0, 0, 0]; const [q0, q1, q2] = d.map(a => pt[a]), auf = (q1.x - q0.x) * (q2.y - q0.y) < (q2.x - q0.x) * (q1.y - q0.y); I[t++] = o + d[0]; I[t++] = o + d[auf ? 1 : 2]; I[t++] = o + d[auf ? 2 : 1]; } } b += m;
      }
      farbe(w(oZ, H, 2, i)); const fh = Math.max(20, top / Math.max(1, fl)), bay = s == 12 ? 40 : 28; // Geschosse und Achsen wie im Worker, dann sitzen die Fenster an derselben Stelle
      let y1 = 0, u0 = 0, k1 = 0, a = 0; const F = q => Math.max(0, q / fh * 100);
      for (let f = 0; f < nw; f++) {
        const h0 = D[b++], g = D[b++], h = D[b++], dx = X[h] - X[g], dz = Z[h] - Z[g], l = Math.hypot(dx, dz) || 1, nx = dz / l, nz = -dx / l, o = v;
        if (h0 < 255) { let L = l; for (let q = b; f + 1 + (q - b) / 3 < nw && D[q] == 255; q += 3) L += Math.hypot(X[D[q + 2]] - X[D[q + 1]], Z[D[q + 2]] - Z[D[q + 1]]); y1 = h0 * 2 || -40; u0 = 0; k1 = Math.max(1, Math.round(L / bay)) * 100 / L; a = L < 17 || s == 6 || s == 15 ? 90 : 255; } const u = u0 + l * k1;
        ecke(X[g], by + y1, Z[g], a, nx, 0, nz, u0, F(y1)); ecke(X[h], by + y1, Z[h], a, nx, 0, nz, u, F(y1)); ecke(X[h], by + Y[h], Z[h], a, nx, 0, nz, u, F(Y[h])); ecke(X[g], by + Y[g], Z[g], a, nx, 0, nz, u0, F(Y[g])); u0 = u;
        I[t++] = o; I[t++] = o + 2; I[t++] = o + 1; I[t++] = o; I[t++] = o + 3; I[t++] = o + 2;
      }
    }
    const g = new THREE.BufferGeometry(), A = (a, s, nm) => { const q = new THREE.BufferAttribute(a, s, nm); q.onUpload(function () { this.array = null; }); return q; }; g.setAttribute('position', new THREE.BufferAttribute(P, 4)); g.setAttribute('normal', A(N, 4, true)); g.setAttribute('iC', A(C, 4, true)); g.setAttribute('iU', A(U, 2)); g.setIndex(A(I, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); g.attributes.position.onUpload(function () { this.array = null; });
    const m = new THREE.Mesh(g, this.matE); m.position.set(ox, y0, oz); m.scale.setScalar(.1); m.updateMatrix(); m.matrixAutoUpdate = false; this.group.add(m); return m;
  }
  // Abgerissene Häuser (Modus Planen) auch in der Ferne weglassen. M: Map Kachel => Liste von Umrissen [x, z, x, z, …] in Metern, null: heutige Stadt
  abriss(M) {
    const alt = this.weg; this.weg = M?.size ? M : null; this.weite?.abriss(new Set([...(alt?.keys() || []), ...(M?.keys() || [])])); for (const key of new Set([...(alt?.keys() || []), ...(M?.keys() || [])])) { const a = this.an.get(key); if (!a?.h || JSON.stringify(alt?.get(key)) == JSON.stringify(M?.get(key))) continue; this._fort(a.h); a.h = this.echt ? this._echt(a.k) : this._haeuser(a.k); }
  }
  _weg(R, x, z) { // Mitte im Umriss oder nah an dessen Mitte
    return R.some(r => { let d = false, mx = 0, mz = 0; const n = r.length; for (let i = 0, j = n - 2; i < n; j = i, i += 2) { mx += r[i]; mz += r[i + 1]; if ((r[i + 1] > z) != (r[j + 1] > z) && x < (r[j] - r[i]) * (z - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) d = !d; } return d || Math.hypot(mx * 2 / n - x, mz * 2 / n - z) < 2; });
  }
  _lin(v, m) { v /= m; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }
  _baeume(k) {
    if (!k.m || !this.flora) return null; const D = this.D, N = this.nb, O = this.oB, W = this.ctx.spar ? this.T ||= new Float32Array(700 * 7) : null, cap = this.ctx.spar ? 1e9 : [1700, 3200, this.ctx.mehr ? 9000 : 5200][this.ctx.quality] /* fern_s.json ist schon ausgedünnt */, keep = k.g > cap ? cap / k.g : 1, T = W && W.length >= Math.min(k.m, k.g) * 7 ? W : new Float32Array(k.m * 7), H = this.ctx.heightAt; let n = 0;
    for (let j = 0; j < k.m; j++) {
      const i = O + k.t + j, a = D[i] | D[i + N] << 8 | D[i + N * 2] << 16, b = D[i + N * 3] | D[i + N * 4] << 8 | D[i + N * 5] << 16, x = a & 8191, z = a >> 13 | (b & 3) << 11, h = b >> 2 & 1023, w = b >> 12 & 255, art = b >> 20 & 15; if (keep < 1 && hs(x, z, 5) > keep) continue;
      const o = n++ * 7, X = x / 10 + k.cx * S, Z = z / 10 + k.cz * S; T[o] = X; T[o + 1] = H(X, Z) - .05; T[o + 2] = Z; T[o + 3] = h / 10; T[o + 4] = w / 10; T[o + 5] = art; T[o + 6] = hs(x, z);
    }
    return n ? this.flora.fernAn(k.cx * S, k.cz * S, T, n) : null;
  }
  // Beim Einbau der echten Kachel: Häuser gehen mit den Häusern, Bäume mit den Bäumen, immer im selben Bild
  ohneHaus(key) { const a = this.an.get(key); if (a?.h) { const m = this.sofort ? null : this.matG.pop(); if (m) { m.userData.rest.value = 1; a.h.material = m; this.geht.push({ h: a.h, t: performance.now(), N: this._ein(key, m) }); } else this._fort(a.h); a.h = null; } }
  // iPhone Stufe: Die echten Häuser der Kachel erscheinen genau dort, wo sich die fernen auflösen. Eigener Shader nur für diese 1,4 s, damit die Wände sonst ohne discard zeichnen
  _ein(key, m) {
    const b = this.city.mBuild, N = []; if (!this.warm) return N; const w = m.userData.bau ||= this._bau(m.userData.rest); this.city.live.get(key)?.grp.traverse(o => { if (o.material === b) { o.material = w; N.push(o); } }); return N;
  }
  _bau(rest) { // erbt alles vom Material der Häuser, auch spätere Änderungen
    const b = this.city.mBuild, m = Object.create(b, { id: { value: 1e6 + (this.nBau = (this.nBau || 0) + 1) } }); m.uuid = THREE.MathUtils.generateUUID(); m.wieBau = true; m.customProgramCacheKey = () => b.customProgramCacheKey() + 'ein';
    m.onBeforeCompile = (s, r) => { b.onBeforeCompile(s, r); s.uniforms.uRest = rest; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRest;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<uRest) discard;'); }; return m;
  }
  _warm() { // Shader im Hintergrund übersetzen, bis dahin wechselt die Kachel wie bisher
    const b = this.city.mBuild; let q = null; for (const c of this.city.live.values()) c.grp.traverse(o => { if (o.material === b) q ||= o; }); if (!q) return; this.warm = 0; const s = this.ctx.scene, vor = s.onBeforeRender, o = new THREE.Mesh(q.geometry, this.matG[0].userData.bau ||= this._bau(this.matG[0].userData.rest)); o.castShadow = q.castShadow; o.receiveShadow = q.receiveShadow;
    s.onBeforeRender = (r, sc, cam, ziel) => { vor(r, sc, cam, ziel); if (cam !== this.ctx.camera || sc.overrideMaterial) return; s.onBeforeRender = vor; r.compileAsync(o, cam, s).then(() => { this.warm = 1; }, () => {}); };
  }
  _fort(h) { this.group.remove(h); if (h.userData.fest) this.frei.push(h); else h.geometry.dispose(); }
  _gehen() { for (let i = this.geht.length; i--;) { const q = this.geht[i], m = q.h.material, k = (performance.now() - q.t) / 1400; if (k < 1) { m.userData.rest.value = 1 - k; continue; } this.geht.splice(i, 1); for (const n of q.N) if (n.material === m.userData.bau) n.material = this.city.mBuild; q.h.material = this.ctx.spar ? this.mat : this.matE; this.matG.push(m); this._fort(q.h); } }
  // Sparsame Stufe: alle Wahrzeichen als kleine Form (zusammen unter 1 MB), sichtbar, solange der richtige Bau nicht geladen ist
  _wahrzeichen(d) {
    const s = atob(d.d), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(b => {
      const D = new Uint8Array(b), L = d.l; let nv = 0, ni = 0; for (let i = 0; i < L.length; i += 3) { nv += L[i + 1]; ni += L[i + 2]; } const P = new Int16Array(nv * 4), C = new Uint8Array(nv * 4), H = []; { let v = 0, o = 0, h = null; for (let i = 0; i < L.length; i += 3) { if (!h || v + L[i + 1] - h.v > 65535) H.push(h = { v, o, n: 0, m: 0 }); v += L[i + 1]; o += L[i + 2]; h.n = v - h.v; h.m = o - h.o; } } // Hefte zu höchstens 65535 Ecken: kurze Nummern brauchen halb so viel Speicher
      for (let i = 0; i < nv; i++) { for (let j = 0; j < 3; j++) { P[i * 4 + j] = D[nv * 2 * j + i] | D[nv * (2 * j + 1) + i] << 8; } for (let j = 0; j < 4; j++) C[i * 4 + j] = D[nv * (6 + j) + i]; }
      const A = (a, n) => { const q = new THREE.BufferAttribute(a, 4, n); q.onUpload(function () { this.array = null; }); return q; }, m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .9, flatShading: true }); m.name = 'ferne_wahrzeichen'; m.customProgramCacheKey = () => m.name;
      m.onBeforeCompile = s => { s.uniforms.uNight = this.ctx.uniforms.night; s.vertexShader = s.vertexShader.replace('#include <color_vertex>', 'vColor=vec4(color.rgb*color.rgb,color.a);'); s.uniforms.uDw = this.ctx.uniforms.dunst; s.fragmentShader = 'uniform float uDw;\n#define DUNSTWEIT max(fogFar,uDw)\n' + s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vColor.a*uNight*vec3(1.,.66,.32)*.12;'); };
      for (const h of H) { h.I = new Uint16Array(h.m); h.p = A(P.slice(h.v * 4, (h.v + h.n) * 4), false); h.c = A(C.slice(h.v * 4, (h.v + h.n) * 4), true); h.x = A(h.I, false); h.x.itemSize = 1; h.x.count = h.m; }
      this.W = []; let H0 = 0; const T = new Map(this.city.mods.land.items.map(i => [i.key, i])); for (let i = 0, v = 0, o = 0; i < L.length; i += 3) { while (H[H0 + 1] && v >= H[H0 + 1].v) H0++; const hf = H[H0], I = hf.I, o0 = hf.o; const it = T.get(L[i]); if (it) { let r = 0, y = 0; for (let k = v * 4; k < (v + L[i + 1]) * 4; k += 4) { r = Math.max(r, Math.hypot(P[k], P[k + 1], P[k + 2])); y = Math.max(y, P[k + 1]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', hf.p); g.setAttribute('color', hf.c); g.setIndex(hf.x); g.setDrawRange(o - o0, L[i + 2]); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), r); g.boundingBox = new THREE.Box3(new THREE.Vector3(-r, -r, -r), new THREE.Vector3(r, r, r)); const h = new THREE.Mesh(g, m); h.castShadow = true; h.name = 'fern_' + it.key; h.userData.hoch = y > 700; // Türme ab 35 m ragen auch jenseits der Sichtweite aus dem Dunst
        h.position.set(it.x, it.base, it.z); h.scale.setScalar(.05); h.updateMatrix(); h.matrixAutoUpdate = false; h.visible = false; this.group.add(h); this.W.push([it, h]); } for (let k = o; k < o + L[i + 2]; k++) I[k - o0] = (k > o ? I[k - 1 - o0] : v - hf.v) + ((D[nv * 10 + k] | D[nv * 10 + ni + k] << 8) << 16 >> 16); v += L[i + 1]; o += L[i + 2]; }
    }).catch(e => console.warn('Ferne Wahrzeichen', e.message));
  }
  // Wechsel der Bäume über 1,2 s: Wer schon in der Ferne stand, bleibt stehen und bekommt nur seine Breite, die übrigen wachsen aus dem Boden
  _merke(key, a) {
    if (this.sofort || this.city.dist(a.k.cx, a.k.cz, this.x, this.z) < 150) return; const { P, Q } = this.flora, M = new Map();
    for (let q = a.b.o * 4, e = q + a.b.n * 4; q < e; q += 4) M.set(Math.round(P[q] * 10) * 262144 + Math.round(P[q + 2] * 10), [P[q + 3], Q[q]]); this.neu.push({ key, M, t: performance.now() });
  }
  _wachsen() {
    for (let i = this.neu.length; i--;) {
      const j = this.neu[i], f = this.flora, c = f.chunks.get(j.key), s = c?.sets[0]; if (!s) { this.neu.splice(i, 1); continue; } const { P, Q } = f, o = s.o * 4;
      if (!j.Z) { const Z = j.Z = new Float32Array(s.n * 4); for (let k = 0; k < Z.length; k += 4) { const q = o + k, v = j.M.get(Math.round(P[q] * 10) * 262144 + Math.round(P[q + 2] * 10)); Z[k] = v ? v[0] : P[q + 3] * .05; Z[k + 1] = P[q + 3]; Z[k + 2] = v ? v[1] : Q[q]; Z[k + 3] = Q[q]; } j.M = null; }
      let u = Math.min(1, (performance.now() - j.t) / 1200); const Z = j.Z; if (u == 1) this.neu.splice(i, 1); u = u * u * (3 - 2 * u); for (let k = 0; k < Z.length; k += 4) { P[o + k + 3] = Z[k] + (Z[k + 1] - Z[k]) * u; Q[o + k] = Z[k + 2] + (Z[k + 3] - Z[k + 2]) * u; } f._touch(s.o, s.n); if (u == 1) f._bk.dirty = true;
    }
  }
  ohneBaum(key) { const a = this.an.get(key); if (a?.b) { this._merke(key, a); this.flora.fernAus(a.b); a.b = null; } this.an.delete(key); }
  zeig(key) { const k = this.K.get(key); if (!k || this.an.has(key)) return; this.an.set(key, { k, h: this.echt ? this._echt(k) : this._haeuser(k), b: this._baeume(k) }); }
  // Ferner Boden in den Farben, die city.js in der Nähe zeichnet, statt im Luftbild. Am Rechner bleibt dessen feine Zeichnung schwach erhalten
  // Neues Bodenbild in 1,5 s über das Luftbild legen. Läuft mit den Bildern weiter, siehe update
  _blende(m, t) { m.userData.uB.value = t; return new Promise(fertig => { this.bl = { u: m.userData.uA, t: performance.now(), fertig }; }); }
  async _boden(txt) {
    const s = atob(txt), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); const m = this.boden, W = 912, H = 1392, b = await createImageBitmap(new Blob([u], { type: 'image/webp' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), spar = this.ctx.spar, c = document.createElement('canvas'); let t;
    const packe = async (bild, W, H) => { c.width = W; c.height = 256; const q = c.getContext('2d', { willReadFrequently: true }); const t = await streifen(W, H, y => { q.setTransform(1, 0, 0, 1, 0, 0); q.fillRect(0, 0, W, 256); q.drawImage(bild, 0, -y, W, H); return q.getImageData(0, 0, W, 256); }, false); t.anisotropy = 8; return t; };
    if (spar) { if (!etcGeht(this.ctx.renderer)) return b.close(); t = await packe(b, W, 1536); /* Höhe nur in Vielfachen von 256 */ const a = m.map; await this._blende(m, t); m.map = t; m.color.setScalar(1); m.userData.uA.value = 0; m.userData.uB.value = null; // das Luftbild braucht dann nur noch der nahe Boden: ebenfalls gepackt, ein Achtel des Speichers
      this.city.ortho.value = await packe(a.image, 792, 1280); a.dispose(); a.image.src = ''; a.image = null; }
    else { c.width = W; c.height = H; c.getContext('2d').drawImage(b, 0, 0); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.onUpdate = () => { c.width = c.height = 1; }; await this._blende(m, t); }
    b.close(); if (spar) c.width = c.height = 1;
  }
  // Geladene Kacheln: dort zeichnet die grobe ferne Landschaft nicht, sonst ragt sie in Senken durch den echten Boden
  _maske() {
    const M = this.maske.image.data; let neu = false; for (const c of this.city.live.values()) { const i = (c.cz + 20) * 40 + c.cx + 20; if (M[i] < 128) neu = true; M[i] |= 129; }
    for (let i = 0; i < 1600; i++) if (M[i] & 1) M[i] = 128; else if (M[i]) { M[i] = 0; neu = true; } if (neu) this.maske.needsUpdate = true;
  }
  // Läuft nach mods.land.update, damit im Bild des Wechsels nie beide Formen fehlen
  // Vom Boden aus ragen Türme bis 4,5 km aus dem Dunst. Von oben sieht man ihren Fuß, dort enden sie im selben Dunst wie die Häuser, sonst schweben sie
  land(x, z) {
    const U = this.ctx.uniforms.dunst, k = Math.min(1, Math.max(0, (this.ctx.camera.position.y - this.city.terrain(x, z) - 15) / 25)); U.value = this.weite?.k === 1 ? WEIT : 4500 + (this.ctx.scene.fog.far - 4500) * k * k * (3 - 2 * k); // mit der weiten Stadt steht überall etwas darunter
    if (this.W) for (const [it, h] of this.W) h.visible = !it.aus && !it.far && !it.near && (it.x - x) * (it.x - x) + (it.z - z) * (it.z - z) < (h.userData.hoch ? 4500 : this.ctx.scene.fog.far + it.r) ** 2; }
  update(x, z) {
    this._maske(); if (this.bl) { const b = this.bl, k = Math.min(1, (performance.now() - b.t) / 1500); b.u.value = k * k * (3 - 2 * k); if (k === 1) { this.bl = null; b.fertig(); } } if (this.neu.length) this._wachsen();
    if (!this.D) return; this.weite?.update(x, z); if (this.warm === undefined && this.ctx.spar) this._warm(); if (this.geht.length) this._gehen();
    const c = this.city, L = this.L, sofort = !this.ctx.spar && (this.eilt || Math.hypot(x - this.x, z - this.z) > 150), t0 = performance.now(); this.eilt = false; this.x = x; this.z = z; // nach einem Sprung so viel wie in 8 ms je Bild geht
    if (!sofort && ++this.t < (this.ctx.spar ? 12 : 3)) return; this.t = 0; // ohne Zwischenobjekte, sonst wächst der Speicher bis zum nächsten Aufräumen
    const we = this.weite?.k === 1, R = this.ctx.scene.fog.far * (we ? .9 : 1) + (we ? 0 : 30); /* mit der weiten Stadt reichen weniger ferne Kacheln, das spart Speicher */ let b = null, bd = R, alt = null; for (let i = 0; i < L.length; i++) { const k = L[i], d = c.dist(k.cx, k.cz, x, z), da = this.an.has(k.key); if (da) { if (d > R + (we ? 70 : 120) && !c.live.has(k.key)) alt = k; } else if (d < bd && !c.live.has(k.key)) { if (sofort) { if (performance.now() - t0 < 8) this.zeig(k.key); else this.eilt = true; } else { bd = d; b = k; } } }
    if (alt) { this.ohneHaus(alt.key); this.ohneBaum(alt.key); } if (b) this.zeig(b.key);
  }
}
// Weite Stadt: alle Häuser und Kronendächer hinter den fernen Kacheln als sehr einfache Körper, bis 5,5 km. Je Haus dieselben Maße und Farben wie in Ferne,
// deshalb fällt der Tausch nicht auf. Eine kleine Karte (40 x 40) sagt je Kachel, ob dort schon etwas Genaueres steht. Fehlt es noch, steht hier wenigstens der Körper
const WEIT = 5500, ZELLE = 4, FEIN = 80; // Zelle in Kacheln, kleinste Grundfläche in m²
export class Weite {
  constructor(f) {
    this.f = f; const c = f.ctx; this.da = new THREE.DataTexture(new Uint8Array(1600), 40, 40, THREE.RedFormat); this.da.needsUpdate = true; this.wk = c.uniforms.weitK ||= { value: 1e9 }; this.k = 0; this.Z = new Map(); for (const k of f.K.values()) { const z = Math.floor((k.cx + 20) / ZELLE) + ',' + Math.floor((k.cz + 20) / ZELLE); let q = this.Z.get(z); if (!q) this.Z.set(z, q = { K: [], N: [] }); q.K.push(k); }
    const m = this.mat = new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0 }); m.name = 'weite'; m.customProgramCacheKey = () => 'weite'; m.onBeforeCompile = s => { s.uniforms.uDa = { value: this.da }; s.uniforms.uWK = this.wk; s.uniforms.uNight = c.uniforms.night;
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 iA; attribute vec4 iB; attribute vec4 iW; attribute vec4 iD; varying vec3 vC; varying float vW; uniform sampler2D uDa; uniform float uWK;`)
        .replace('#include <beginnormal_vertex>', `float an=iA.w/10000.,ca=cos(an),sa=sin(an),baum=step(.5,iW.a); vec3 nl=normal; if(baum<.5&&normal.y>.5) nl=normalize(vec3(0.,iB.y*2.,normal.z*iB.w)); vec3 objectNormal=vec3(nl.x*ca-nl.z*sa,nl.y,nl.x*sa+nl.z*ca);`)
        .replace('#include <begin_vertex>', `vec3 o=iA.xyz*vec3(.25,.1,.25),zu=o-cameraPosition; float d=length(zu.xz),weg=texelFetch(uDa,ivec2(clamp(floor(o.xz/500.)+20.,0.,39.)),0).r;
          float h=baum>.5?max(1.-weg,smoothstep(.84,.98,d/uWK)):step(weg,.5); if(d<150.) h=0.; vec2 q=iB.xy*.5; vec3 pl=baum>.5?vec3(position.x*q.x,position.y*iB.z*.25,position.z*q.x):vec3(position.x*q.x,position.y<.5?-4.:position.y<1.5?iB.z*.25:iB.z*.25+iB.w*.1,position.z*q.y); if(iD.a>.5) pl.y*=3.;
          float hk=clamp(-zu.y/max(length(zu),1.),0.,1.); vC=(baum<.5&&normal.y>.5)?iD.rgb:iW.rgb; if(baum>.5) vC*=sqrt(mix(vec3(1.),vec3(.5,.58,.72),smoothstep(45.,160.,-zu.y)*smoothstep(.2,.8,hk))*mix(.55,1.,position.y)); vW=baum>.5?2.:normal.y>.5?0.:1.;
          vec3 transformed=vec3(pl.x*ca-pl.z*sa,pl.y*h,pl.x*sa+pl.z*ca)*vec3(h>0.?1.:0.)+o;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC; varying float vW; uniform float uNight;').replace('#include <color_fragment>', `{ vec3 c=vC*vC; if(vW<1.5){ float tl=dot(c,vec3(.3,.59,.11)); c=mix(vec3(tl),c,.8)*pow(max(tl,.001),.25)*(vW<.5?.52:.87*.84); } diffuseColor.rgb=c; }`).replace('#include <emissivemap_fragment>', 'if(vW>.5&&vW<1.5) totalEmissiveRadiance+=uNight*vec3(1.,.66,.32)*.042;'); };
    // Kronendach: flache Kuppel mit vier Seiten
    const p = [], n = [], R = [[1, 0], [0, 1], [-1, 0], [0, -1]], v = (a, y, r) => { p.push(a[0] * r, y, a[1] * r); const l = Math.hypot(r * .8, .7); n.push(a[0] * r * .8 / l, .7 / l, a[1] * r * .8 / l); };
    for (let i = 0; i < 4; i++) { const a = R[i], b = R[(i + 1) % 4]; v(a, 0, 1); v(a, .72, .82); v(b, 0, 1); v(b, 0, 1); v(a, .72, .82); v(b, .72, .82); v(a, .72, .82); v([0, 0], 1, 0); v(b, .72, .82); } this.kp = new THREE.Float32BufferAttribute(p, 3); this.kn = new THREE.Float32BufferAttribute(n, 3);
    this.group = new THREE.Group(); this.group.name = 'weite'; c.scene.add(this.group); this.fertig = this._alle();
  }
  async _alle() { for (const z of this.Z.values()) { this._zelle(z); await new Promise(r => setTimeout(r, 20)); } this.t0 = performance.now(); }
  _netz(pos, nor, n) { const g = new THREE.InstancedBufferGeometry(), A = (T, s, norm) => { const a = new THREE.InstancedBufferAttribute(new T(n * s), s, norm); a.onUpload(function () { this.array = null; }); return a; }; g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('iA', A(Int16Array, 4, false)); g.setAttribute('iB', A(Uint8Array, 4, false)); g.setAttribute('iW', A(Uint8Array, 4, true)); g.setAttribute('iD', A(Uint8Array, 4, true)); g.instanceCount = n; return g; }
  _zelle(z) {
    for (const m of z.N) { this.group.remove(m); m.geometry.dispose(); } z.N.length = 0; const f = this.f, D = f.D, N = f.nh, T = f.city, u = (i, s) => D[N * s + i] | D[N * (s + 1) + i] << 8, L = [], B = new Map(), O = f.oB, nb = f.nb, by = v => Math.max(0, Math.min(255, Math.round(v)));
    for (const k of z.K) {
      const R0 = f.weg?.get(k.key); for (let i = k.h; i < k.h + k.n; i++) { if (u(i, 4) * u(i, 6) / 25 < FEIN) continue; if (R0 && f._weg(R0, k.cx * S + u(i, 0) / 10, k.cz * S + u(i, 2) / 10)) continue; L.push([k, i, u(i, 4) * u(i, 6) * (u(i, 8) > 250 ? 9 : 1)]); }
      for (let j = k.t; j < k.t + k.m; j++) { const i = O + j, a = D[i] | D[i + nb] << 8 | D[i + nb * 2] << 16, b = D[i + nb * 3] | D[i + nb * 4] << 8 | D[i + nb * 5] << 16, x = (a & 8191) / 10 + k.cx * S, y = (a >> 13 | (b & 3) << 11) / 10 + k.cz * S, h = (b >> 2 & 1023) / 10, w = (b >> 12 & 255) / 10, q = Math.floor(x / 50) * 4096 + Math.floor(y / 50); let e = B.get(q); if (!e) B.set(q, e = [0, 0, 0, 0]); const s = w * w; e[0] += s; e[1] += s * x; e[2] += s * y; e[3] += s * h; }
    }
    const box = new THREE.Box3(), pt = new THREE.Vector3(), zeig = (g, n) => { g.boundingBox = box.clone(); g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(g, this.mat); m.matrixAutoUpdate = false; m.visible = false; m.userData.n = n; this.group.add(m); z.N.push(m); };
    const F = (A, o, c) => { A[o] = Math.sqrt(f._lin(c >> 11, 31)) * 255; A[o + 1] = Math.sqrt(f._lin(c >> 5 & 63, 63)) * 255; A[o + 2] = Math.sqrt(f._lin(c & 31, 31)) * 255; }, n = L.length; L.sort((a, b) => b[2] - a[2]); // Großes und Hohes zuerst, in der Ferne reicht der vordere Teil der Liste
    if (n) { const g = this._netz(f.pos, f.nor, n), [A, E, W, R] = ['iA', 'iB', 'iW', 'iD'].map(a => g.attributes[a].array); for (let j = 0, o = 0; j < n; j++, o += 4) { const [k, i] = L[j], x = k.cx * S + u(i, 0) / 10, y = k.cz * S + u(i, 2) / 10, t = T.terrain(x, y), tr = u(i, 8) / 10, fi = D[N * 10 + i] / 10, hoch = tr > 60; A[o] = Math.round(x * 4); A[o + 1] = Math.round(t * 10); A[o + 2] = Math.round(y * 4); A[o + 3] = D[N * 11 + i] / 256 * Math.PI * 10000; E[o] = by(u(i, 4) / 5); E[o + 1] = by(u(i, 6) / 5); E[o + 2] = by(tr * (hoch ? 4 / 3 : 4)); E[o + 3] = by(fi * (hoch ? 10 / 3 : 10)); F(W, o, u(i, 12)); F(R, o, u(i, 14)); W[o + 3] = 0; R[o + 3] = hoch ? 255 : 0; box.expandByPoint(pt.set(x - 60, t - 4, y - 60)); box.expandByPoint(pt.set(x + 60, t + tr + fi, y + 60)); } zeig(g, n); }
    const C = [...B.values()].filter(e => e[0] * .78 > 450).sort((a, b) => b[0] - a[0]); if (C.length) { const g = this._netz(this.kp, this.kn, C.length), [A, E, W] = ['iA', 'iB', 'iW'].map(a => g.attributes[a].array); C.forEach((e, j) => { const o = j * 4, x = e[1] / e[0], y = e[2] / e[0], t = T.terrain(x, y), r = Math.min(37, Math.sqrt(e[0] * .78 / Math.PI) * 1.25), h = e[3] / e[0], v = hs(x | 0, y | 0); A[o] = Math.round(x * 4); A[o + 1] = Math.round((t - 1) * 10); A[o + 2] = Math.round(y * 4); A[o + 3] = v * 15700; E[o] = by(r * 2); E[o + 2] = by(h * 4); const l = .85 + .3 * hs(y | 0, x | 0, 3); W[o] = 54 * l; W[o + 1] = 68 * l; W[o + 2] = 41 * l; W[o + 3] = 255; box.expandByPoint(pt.set(x - 40, t - 4, y - 40)); box.expandByPoint(pt.set(x + 40, t + h, y + 40)); }); zeig(g, C.length); }
    z.box = box;
  }
  abriss(keys) { for (const z of this.Z.values()) if (z.K.some(k => keys.has(k.key))) this._zelle(z); }
  update(x, z) {
    const c = this.f.ctx, F = c.scene.fog.far, D = this.da.image.data; if (!this.t0) return; const po = c.camera.position, tief = .3 + .7 * Math.max(0, Math.min(1, (po.y - this.f.city.terrain(x, z) - 6) / 40)); const k = this.k = Math.min(1, (performance.now() - this.t0) / 3000), s = k * k * (3 - 2 * k); FERNE.an[2] = F + (WEIT - F) * s; this.wk.value = F;
    let neu = false; for (let i = 0; i < 1600; i++) D[i] &= 254; const da = (a, b) => { const i = (b + 20) * 40 + a + 20; if (D[i] < 128) neu = true; D[i] = 255; }; for (const a of this.f.an.values()) da(a.k.cx, a.k.cz); for (const a of this.f.city.live.values()) da(a.cx, a.cz); for (let i = 0; i < 1600; i++) if (D[i] === 254) { D[i] = 0; neu = true; } if (neu) this.da.needsUpdate = true;
    for (const q of this.Z.values()) { const b = q.box; if (!b) continue; const dx = Math.max(b.min.x - x, 0, x - b.max.x), dz = Math.max(b.min.z - z, 0, z - b.max.z), v = dx * dx + dz * dz < WEIT * WEIT && (Math.max(Math.abs(b.min.x - x), Math.abs(b.max.x - x)) ** 2 + Math.max(Math.abs(b.min.z - z), Math.abs(b.max.z - z)) ** 2 > (F * .84) ** 2 || q.K.some(k => !D[(k.cz + 20) * 40 + k.cx + 20])); if (!v) { for (const m of q.N) m.visible = false; continue; } const d = Math.sqrt(dx * dx + dz * dz), an = Math.max(.35, Math.min(1, 1 - (d - 1200) / 3000)) * (1 - (1 - tief) * Math.max(0, Math.min(1, (d - 300) / 900))); /* am Boden verdecken die nahen Häuser das meiste */ for (const m of q.N) { m.visible = true; m.geometry.instanceCount = Math.ceil(m.userData.n * an); } }
  }
}
// Blick in die Weite: Odenwald, Bergstraße, Rheinebene und Taunus aus dem amtlichen Höhenmodell (DGM200, 72 km im Umkreis), Wald und Orte aus Satellitendaten.
// Ein Kreisnetz um die Kamera liest die Höhen im Vertex Shader und liegt immer hinter allem anderen. Dasselbe Bild als schmaler Streifen (FERNE.hr)
// ist das Ziel des Dunstes: was am Ende der Sicht verschwindet, geht genau in die Landschaft dahinter über.
export class Horizont {
  constructor(ctx, d, city) { this.ctx = ctx; this.city = city; this.an = 0; this.x = 1e9; this.fertig = this._laden(d); }
  async _laden(d) {
    const s = atob(d.d), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); const D = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); let o = 0;
    const T = d.s.map(([n]) => { const N = n * n, A = new Uint8Array(N * 4); for (let z = 0, i = 0; z < n; z++) for (let x = 0, h = 0; x < n; x++, i++) { const v = D[o + i] | D[o + N + i] << 8, b = D[o + N * 2 + i]; h += v >> 1 ^ -(v & 1); A[i * 4] = h & 255; A[i * 4 + 1] = h >> 8; A[i * 4 + 2] = (b & 15) * 17; A[i * 4 + 3] = (b >> 4) * 17; } o += N * 3; const t = new THREE.DataTexture(A, n, n); t.onUpdate = () => { t.image.data = null; }; t.needsUpdate = true; return t; });
    const klein = this.ctx.spar || !this.ctx.quality, na = klein ? 480 : 900, nr = klein ? 64 : 84, P = new Uint16Array((na + 1) * (nr + 1) * 2), I = new (P.length > 131070 ? Uint32Array : Uint16Array)(na * nr * 6); let p = 0, k = 0;
    for (let r = 0; r <= nr; r++) for (let a = 0; a <= na; a++) { P[p++] = a / na * 65535; P[p++] = r / nr * 65535; }
    for (let r = nr; r--;) for (let a = 0; a < na; a++) { const v = r * (na + 1) + a, w = v + na + 1; I[k++] = v; I[k++] = w; I[k++] = v + 1; I[k++] = v + 1; I[k++] = w; I[k++] = w + 1; } // von hinten nach vorn, das Nähere deckt das Fernere
    const g = new THREE.BufferGeometry(); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); const frei = b => { b.onUpload(function () { this.array = null; }); return b; }; g.setAttribute('position', frei(new THREE.BufferAttribute(P, 2, true))); g.setIndex(frei(new THREE.BufferAttribute(I, 1)));
    const F = FERNE, U = { tA: { value: T[0] }, tB: { value: T[1] }, gr: { value: new THREE.Vector4(d.s[0][0], d.s[0][1], d.s[1][0], d.s[1][1]) }, r0: { value: 300 }, wa: { value: 300 }, an: { value: 0 }, licht: { value: new THREE.Vector3() }, amb: { value: new THREE.Vector3() }, night: this.ctx.uniforms.night, ks: { value: 1 }, fSun: { value: F.sun }, fHor: { value: F.hor }, fWarm: { value: F.warm }, fGlow: { value: F.glow }, fP: { value: F.p } };
    const RAU = `float z(vec2 p){ p=fract(p*vec2(.1234,.3456)+.17); p+=dot(p,p+45.32); return fract(p.x*p.y); } float r(vec2 p){ vec2 i=floor(p),f=p-i; f*=f*(3.-2.*f); return mix(mix(z(i),z(i+vec2(1.,0.)),f.x),mix(z(i+vec2(0.,1.)),z(i+1.),f.x),f.y); }`;
    const M = streifen => new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthWrite: false, depthTest: !streifen, toneMapped: !streifen, uniforms: U, defines: streifen ? { STREIFEN: '' } : {}, vertexShader: `uniform sampler2D tA,tB; uniform vec4 gr; uniform float r0,wa; varying vec3 vR,vN; varying vec2 vB,vX;
      ${RAU}
      vec4 lies(sampler2D t,vec2 p,float n,float g,out vec2 st){ vec2 q=clamp(p/g+(n-1.)*.5,0.,n-1.001),f=fract(q); ivec2 i=ivec2(q); vec4 a=texelFetch(t,i,0),b=texelFetch(t,i+ivec2(1,0),0),c=texelFetch(t,i+ivec2(0,1),0),d=texelFetch(t,i+ivec2(1,1),0); vec4 h=(vec4(a.r,b.r,c.r,d.r)+256.*vec4(a.g,b.g,c.g,d.g))*127.5;
        st=vec2(mix(h.y-h.x,h.w-h.z,f.y),mix(h.z-h.x,h.w-h.y,f.x))/g; return vec4(mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y),mix(mix(a.ba,b.ba,f.x),mix(c.ba,d.ba,f.x),f.y),0.); }
      vec4 ort(vec2 p,out vec2 s){ vec4 h=lies(tB,p,gr.z,gr.w,s); float k=smoothstep(23800.,21500.,max(abs(p.x),abs(p.y))); if(k>0.){ vec2 s2; h=mix(h,lies(tA,p,gr.x,gr.y,s2),k); s=mix(s,s2,k); } return h; }
      void main(){ float w=position.x*6.28318531,L=r0*pow(7e4/r0,pow(position.y,.85)); vec2 d=vec2(cos(w),sin(w)),p=d*L+cameraPosition.xz,s; vec4 h=ort(p,s); if(L>2500.){ vec2 t; for(float i=-1.;i<2.;i+=2.) h.x=max(h.x,ort(p+d*L*.028*i,t).x); } // Kuppen zwischen zwei Ringen nicht verlieren, sonst wandern die Gipfel beim Fahren
        vB=h.yz; vX=p; vN=vec3(-s.x,1.,-s.y); vR=vec3(d.x*L,h.x+smoothstep(.35,.75,h.y)*(12.+12.*r(p/27.))*smoothstep(wa,wa*1.6,L)-2.*smoothstep(1500.,300.,L)-L*L*6.8e-8-cameraPosition.y,d.y*L); // Baumkronen, Erdkrümmung mit Lichtbrechung
      #ifdef STREIFEN
        gl_Position=vec4(position.x*2.-1.,sign(vR.y)*sqrt(abs(atan(vR.y,L))*${(1 / BOGEN).toFixed(3)}),0.,1.); // feinste Zeilen am Horizont
      #else
        gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*vR,1.)).xyww;
      #endif
      }`, fragmentShader: `uniform vec3 licht,amb,fSun,fHor,fWarm,fGlow; uniform vec4 fP; uniform float an,night; varying vec3 vR,vN; varying vec2 vB,vX;
      ${RAU}
      void main(){ float L=length(vR); vec3 d=vR/L; float fw=max(fwidth(vX.x),fwidth(vX.y)),fein=1./(1.+fw/60.),n=r(vX/90.),wo=r(vX/2300.+7.); vec2 q=mat2(.8,.6,-.6,.8)*vX/vec2(170.,310.); float fl=mix(.5,z(floor(q)),1./(1.+fw/120.));
        float wa=smoothstep(.2,.7,vB.x+(n-.5)*.5*fein),st=smoothstep(.12,.6,vB.y+(n-.5)*.3*fein); vec3 c=mix(vec3(.105,.15,.05),vec3(.25,.23,.11),fl*fl); c=mix(c,mix(vec3(.07,.105,.045),vec3(.27,.21,.17),mix(.5,r(vX/35.),fein)),st); c=mix(c,vec3(.036,.066,.024)*(1.+(n-.5)*.7*fein),wa);
        c*=licht*max(0.,dot(normalize(vN),fSun))*mix(.55,1.,smoothstep(.3,.6,wo))+amb; 
      #ifdef STREIFEN
        c+=vec3(1.,.62,.28)*night*st*.014;
      #else
        c+=vec3(1.,.62,.28)*night*st*(.012+2.*step(.9,z(floor(vX/28.)))*smoothstep(6.,2.,length(fract(vX/28.)-.5)*28.)*fein*fein); // einzelne Lampen, weiter weg nur noch Schimmer
      #endif
       ;
        float az=dot(normalize(d.xz),normalize(fSun.xz+1e-5))*.5+.5; vec3 H=mix(fHor,fWarm,fP.x*(.12+.88*az*az*az))+fGlow*pow(max(dot(d,fSun),0.),6.)*.32; float a=d.y*fP.z*L,k=abs(a)<.01?1.:(1.-exp(-clamp(a,-6.,30.)))/a; vec3 e=exp(-(min(L,2e3)+max(L-2e3,0.)*.4)*fP.y*fP.w*k*vec3(.8,1.,1.3))*an; // Dunst wie in post.js, ab 2 km dünner: klare Fernsicht wie an einem guten Tag
        gl_FragColor=vec4(c*e+H*(1.-e),1.);
      #ifndef STREIFEN
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      #endif
      }` });
    const m = this.mesh = new THREE.Mesh(g, M(false)); m.name = 'horizont'; m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = 51; this.ctx.scene.add(m); this.U = U; // nach dem Himmel (50), Tiefe ganz hinten
    const s2 = new THREE.Mesh(g, M(true)); s2.frustumCulled = false; this.szene = new THREE.Scene(); this.szene.add(s2); this.rt = F.hr; this.rt.setSize(klein ? 1024 : 2048, klein ? 48 : 96);
  }
  // je Bild: Licht nachführen, Streifen neu zeichnen, sobald sich Ort oder Licht merklich geändert haben
  folge(cam, sky) {
    if (!this.rt) return; const p = cam.position, U = this.U, L = sky.sun, h = sky.hemi, t = performance.now(), dt = Math.min(100, t - (this.t || t)); this.t = t; const neu = this.an < 1; this.an = Math.min(1, this.an + dt / 2500); U.an.value = this.an * this.an * (3 - 2 * this.an);
    if (!neu && sky.h === this.h && Math.hypot(p.x - this.x, (p.y - this.y) * 4, p.z - this.z) < 2) return; this.h = sky.h; this.x = p.x; this.y = p.y; this.z = p.z; { const T = this.city.T, f = this.ctx.scene.fog.far, e = Math.min(p.x - T.x0, p.z - T.z0, T.x0 + (T.nx - 1) * T.g - p.x, T.z0 + (T.nz - 1) * T.g - p.z); U.wa.value = f * .5; U.r0.value = Math.max(40, Math.min(f * .5, e * .8)); } // am Rand des Modells rückt die Landschaft heran
    const i = L.intensity / Math.PI, a = h.intensity / Math.PI * .85; U.licht.value.set(L.color.r * i, L.color.g * i, L.color.b * i); U.amb.value.set(h.color.r * a, h.color.g * a, h.color.b * a);
    const r = this.ctx.renderer, o = r.getRenderTarget(), su = r.shadowMap.autoUpdate, ac = r.autoClear, al = r.getClearAlpha(), c = r.getClearColor(this.c ||= new THREE.Color()); r.shadowMap.autoUpdate = false; r.autoClear = true; r.setClearColor(0, 0); r.setRenderTarget(this.rt); r.render(this.szene, cam); r.setRenderTarget(o); r.setClearColor(c, al); r.autoClear = ac; r.shadowMap.autoUpdate = su; FERNE.ho[0] = 1;
  }
}
