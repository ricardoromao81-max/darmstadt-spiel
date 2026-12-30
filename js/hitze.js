// Hitzekarte und Wärmebild: Temperatur von Boden, Dächern und Kronen an klaren Sommertagen, mittags gegen 12:15 Uhr.
// Gemessen: Landsat 8 und 9 (rund 100 m genau) und Tageshöchstwert der Wetterstation Darmstadt. Gerechnet: Verteilung auf einzelne Flächen. Rechenweg: werkstatt/hitze/README.md
// Wird erst beim Einschalten geladen (planen.js, main.js). Aus: aus() gibt Bilder und Raster wieder frei.
import * as THREE from 'three';
const S = 500, KL = ['haus', 'voll', 'teil', 'gruen', 'acker', 'baum', 'wasser'], [HAUS, VOLL, TEIL, GRUEN, ACKER, BAUM, WASSER] = KL.keys();
// Bodennummer im Raster der Stadt zu Klasse, gleiche Zuordnung wie beim Rechnen (werkstatt/hitze/deckung.py)
const ART = [GRUEN, VOLL, VOLL, VOLL, TEIL, GRUEN, BAUM, ACKER, WASSER, GRUEN, GRUEN, TEIL, VOLL, GRUEN, TEIL, GRUEN, VOLL, VOLL], art = v => v == 255 ? HAUS : ART[v & 63] ?? VOLL;
export const BODEN = { trocken: 'Trocken', normal: 'Normal', feucht: 'Feucht' }, VON = 20, BIS = 56;
// Farben wie bei einer Wärmebildkamera, von VON bis BIS Grad gleichmäßig
export const FARBEN = [[14, 12, 58], [70, 18, 122], [150, 30, 125], [212, 62, 82], [243, 122, 40], [252, 193, 60], [255, 250, 205]];
export const farbe = t => { const u = Math.min(.9999, Math.max(0, (t - VON) / (BIS - VON))) * (FARBEN.length - 1), i = u | 0, f = u - i; return FARBEN[i].map((c, k) => Math.round(c + (FARBEN[i + 1][k] - c) * f)); };
const ORTE = [['Arheilgen', 570, -4360], ['Kranichstein', 2570, -3140], ['Innenstadt', 250, -60], ['Bessungen', 150, 1900], ['Eberstadt', -450, 6200]]; // ungefähre Mitte
let daten = null;
const holen = () => daten ||= fetch('data/hitze.json').then(r => { if (!r.ok) throw Error('hitze.json ' + r.status); return r.json(); }).then(async o => {
  const t = atob(o.b), u = new Uint8Array(t.length); for (let i = 0; i < u.length; i++) u[i] = t.charCodeAt(i);
  const D = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = o.nx * o.nz; delete o.b;
  for (let i = 0; i < D.length; i++) if (i % o.nx) D[i] = D[i] + D[i - 1] & 255; // Zeilen stehen als Unterschied zum linken Nachbarn
  [o.a, o.k, o.c, ...o.m] = Array.from({ length: 6 }, (_, i) => D.subarray(i * n, i * n + n)); return o;
}).catch(e => { daten = null; throw e; });

export class Hitze {
  constructor(w) { this.w = w; this.an = false; this.fein = true; this.tx = 30; this.boden = 'normal'; this.neuer = []; }
  // wo: () => [x, z] Mitte des Ausschnitts, stand: () => alles, was sich am Boden geändert haben kann
  async ein(wo, stand = () => '') {
    this.wo = wo; this.stand = stand; if (this.an) return; this.an = true; try { this.d = await holen(); } catch (e) { this.an = false; throw e; } if (!this.an) return;
    const N = this.N = this.w.ctx.spar ? 512 : 1024; this.g = this.w.ctx.spar ? 2 : 1; this.K = new Uint8Array(N * N);
    const T = (a, w, h, f, t) => { const x = new THREE.DataTexture(a, w, h, f, t); x.minFilter = x.magFilter = THREE.LinearFilter; return x; };
    this.tK = T(this.K, N, N, THREE.RedFormat, THREE.UnsignedByteType); this.G = new Uint16Array(this.d.nx * this.d.nz * 2); this.tG = T(this.G, this.d.nx, this.d.nz, THREE.RGFormat, THREE.HalfFloatType); this._material(); this.wetter(); this.sig = null; this.zt = -1e9;
    this.w.post.nach = p => this._bild(p);
  }
  aus() { this.an = false; if (this.w.post.nach) this.w.post.nach = null; this.tK?.dispose(); this.tG?.dispose(); this.mat?.dispose(); this.tK = this.tG = this.mat = this.K = this.G = this.d = null; daten = null; }
  beta(k, i = 1) { return k == VOLL ? 0 : this.d.klassen[this.boden][KL[k]][i]; } // Unterschied zu versiegeltem Boden in Grad, i: 0 und 2 sind die Ränder der Spannweite
  wetter(tx = this.tx, boden = this.boden) { // Tageshöchstwert der Luft und Bodenfeuchte
    this.tx = tx; this.boden = boden; const d = this.d; if (!d) return; const h = THREE.DataUtils.toHalfFloat, n = d.nx * d.nz, r = (d.regen[boden] - 50) / 50, M = d.m[Object.keys(BODEN).indexOf(boden)];
    for (let i = 0; i < n; i++) { const t = d.a[i] / 8 + 20 + (d.k[i] / 127 + .5) * (tx - 30) + (d.c[i] / 32 - 4) * r; this.G[i * 2] = h(t); this.G[i * 2 + 1] = h(t - (M[i] / 15 - 14)); } this.tG.needsUpdate = true; this.sig = null;
  }
  _zelle(x, z, f) { const d = this.d, u = Math.min(d.nx - 1.001, Math.max(0, (x - d.x0) / d.g - .5)), v = Math.min(d.nz - 1.001, Math.max(0, (z - d.z0) / d.g - .5)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * d.nx + i; return (f(k) * (1 - a) + f(k + 1) * a) * (1 - b) + (f(k + d.nx) * (1 - a) + f(k + d.nx + 1) * a) * b; }
  gemessen(x, z) { const h = THREE.DataUtils.fromHalfFloat; return this._zelle(x, z, k => h(this.G[k * 2])); } // so wie der Satellit es sieht
  basis(x, z) { const h = THREE.DataUtils.fromHalfFloat; return this._zelle(x, z, k => h(this.G[k * 2 + 1])); } // versiegelter Boden an dieser Stelle
  grad(x, z) { if (!this.fein) return this.gemessen(x, z); const i = Math.floor((x - this.x0) / this.g), j = Math.floor((z - this.z0) / this.g); return i < 0 || j < 0 || i >= this.N || j >= this.N || this.sig == null ? this.gemessen(x, z) : this.basis(x, z) + this.K[j * this.N + i] / 10 - 18; }
  wert(x, z, v, baum) { const k = art(v), a = baum && k != HAUS ? BAUM : k; return { t: this.basis(x, z) + this.beta(a), n: ['Dach', 'Versiegelter Boden', 'Teilweise durchlässiger Boden', 'Rasen oder Beet', 'Feld', 'Baumkrone', 'Wasser'][a] }; } // eine Stelle, v: Bodennummer
  /* ---------- Karte der Flächen rund um den Blick ---------- */
  _karte(x, z) {
    const { city, mods } = this.w, { N, g, K, d } = this, x0 = this.x0 = Math.round((x - N * g / 2) / g) * g, z0 = this.z0 = Math.round((z - N * g / 2) / g) * g, wert = KL.map((_, k) => Math.round((this.beta(k) + 18) * 10)), W = Uint8Array.from({ length: 256 }, (_, v) => wert[art(v)]), M = d.m[Object.keys(BODEN).indexOf(this.boden)], HS = wert[HAUS];
    for (let cz = Math.floor(z0 / S); cz * S < z0 + N * g; cz++) for (let cx = Math.floor(x0 / S); cx * S < x0 + N * g; cx++) {
      const R = city.live.get(cx + ',' + cz)?.R, i0 = Math.max(0, Math.ceil((cx * S - x0) / g)), i1 = Math.min(N, Math.ceil((cx * S + S - x0) / g)), j0 = Math.max(0, Math.ceil((cz * S - z0) / g)), j1 = Math.min(N, Math.ceil((cz * S + S - z0) / g));
      for (let j = j0; j < j1; j++) { const Z = z0 + j * g - cz * S, zb = Math.min(d.nz - 1, Math.max(0, (z0 + j * g - d.z0) / d.g | 0)) * d.nx; for (let i = i0; i < i1; i++) K[j * N + i] = R ? W[R[Z * S + x0 + i * g - cx * S]] : Math.round((M[zb + Math.min(d.nx - 1, Math.max(0, (x0 + i * g - d.x0) / d.g | 0))] / 15 + 4) * 10); } // Stadtteil nicht geladen: Mittel der Umgebung, also die Messung
    }
    const B = wert[BAUM]; for (const t of mods.flora.treesNear(x, z, N * g * .72)) scheibe(t.x, t.z, t.d / 2, g, x0, z0, N, k => { if (K[k] != HS) K[k] = B; }); this.tK.needsUpdate = true;
  }
  /* ---------- Bild ---------- */
  _material() {
    const p = this.w.post, U = { t: { value: null }, tD: p.tD, nf: p.nf, pr: p.pr, tG: { value: this.tG }, tK: { value: this.tK }, cw: { value: new THREE.Matrix4() }, kO: { value: new THREE.Vector4() }, gO: { value: new THREE.Vector4() }, fe: { value: 1 }, px: { value: new THREE.Vector2() }, F: { value: FARBEN.map(c => new THREE.Vector3(...c).divideScalar(255)) } };
    this.mat = p.M(U, `uniform sampler2D tD,t,tG,tK; uniform vec2 nf,pr,px; uniform mat4 cw; uniform vec4 kO,gO; uniform float fe; uniform vec3 F[${FARBEN.length}];
      float dt(vec2 p){ return textureLod(tD,p,0.).r; } vec3 W(vec2 p){ float z=nf.x*nf.y/(nf.y-dt(p)*(nf.y-nf.x)); return (cw*vec4((p*2.-1.)*pr*z,-z,1.)).xyz; }
      void main(){ if(dt(v)>.999995){ gl_FragColor=vec4(.03,.04,.12,1.); return; }
        vec3 w=W(v),a=W(v+vec2(px.x,0.))-w,b=w-W(v-vec2(px.x,0.)),c=W(v+vec2(0.,px.y))-w,d=w-W(v-vec2(0.,px.y)); vec3 n=normalize(cross(dot(a,a)<dot(b,b)?a:b,dot(c,c)<dot(d,d)?c:d)); if(dot(n,cw[3].xyz-w)<0.) n=-n;
        vec2 q=w.xz-n.xz*.9*step(abs(n.y),.35); // Wände: Farbe vom Dach dahinter, dafür gibt es keine Messung
        vec2 g=textureLod(tG,(q-gO.xy)*gO.zw,0.).rg,u=(q-kO.xy)*kO.zw; float T=g.x; if(fe>.5&&u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.) T=g.y+textureLod(tK,u,0.).r*25.5-18.;
        float s=clamp((T-${VON}.)/${BIS - VON}.,0.,.9999)*${FARBEN.length - 1}.; vec3 col=F[0]; for(int i=0;i<${FARBEN.length - 1};i++) if(s>=float(i)) col=mix(F[i],F[i+1],min(1.,s-float(i)));
        vec3 m=texture2D(t,v).rgb; float l=dot(m,vec3(.25,.65,.1)),h=sqrt(l/(l+.35)); col*=(.72+.38*h)*mix(.72,1.,smoothstep(0.,.5,abs(n.y))); gl_FragColor=vec4(min(col,1.),1.); }`);
  }
  _bild(p) {
    if (!this.mat) return; const [x, z] = this.wo(), c = this.w.city, t = performance.now(), sig = [c.live.size, this.fein, this.stand()].join('|');
    if (this.sig == null || t - this.zt > 700 && (sig != this.sig || Math.hypot(x - this.mx, z - this.mz) > this.N * this.g * .12)) { this.zt = t; this.sig = sig; this.mx = x; this.mz = z; if (this.fein) this._karte(x, z); for (const f of this.neuer) f(); }
    const U = this.mat.uniforms, d = this.d, L = this.N * this.g; U.t.value = p.main.texture; U.cw.value.copy(p.cam.matrixWorld); U.fe.value = +this.fein; U.px.value.set(1 / p.w, 1 / p.h); U.kO.value.set(this.x0, this.z0, 1 / L, 1 / L); U.gO.value.set(d.x0, d.z0, 1 / d.nx / d.g, 1 / d.nz / d.g); p.pass(this.mat, null);
  }
  /* ---------- Vorher und nachher ---------- */
  // K: [x0, z0, x1, z1], vor und nach: Bodennummer an einer Stelle, bv und bn: Bäume [x, z, Durchmesser] heute und geplant. Alles in Feldern von 1 m
  bilanz([x0, z0, x1, z1], vor, nach, bv, bn) {
    x0 = Math.floor(x0); z0 = Math.floor(z0); const nx = Math.ceil(x1) - x0, nz = Math.ceil(z1) - z0; if (nx < 1 || nz < 1 || nx * nz > 4e6) return null;
    const maske = L => { const m = new Uint8Array(nx * nz); for (const [x, z, d] of L) scheibe(x, z, d / 2, 1, x0, z0, nx, k => { m[k] = 1; }, nz); return m; }, V = maske(bv), N = maske(bn), P = new Map(), r = { m2: 0, vor: 0, nach: 0, ab: 0, auf: 0, offen: 0, krone: 0, neuVoll: 0, x: 0, z: 0 };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i, x = x0 + i + .5, z = z0 + j + .5, a0 = vor(x, z), b0 = nach(x, z); if (a0 < 0 || b0 < 0 || a0 === b0 && V[k] === N[k]) continue; const a1 = art(a0), b1 = art(b0), a = a1 != HAUS && V[k] ? BAUM : a1, b = b1 != HAUS && N[k] ? BAUM : b1;
      if (a1 != b1) { if (a1 == VOLL && (b1 == GRUEN || b1 == ACKER)) r.offen++; if (b1 == VOLL && a1 != VOLL && a1 != HAUS) r.neuVoll++; } if (a == b) continue; if (b == BAUM) r.krone++;
      const g = this.basis(x, z); r.m2++; r.vor += g + this.beta(a); r.nach += g + this.beta(b); r.x += x; r.z += z; const q = a * 8 + b; P.set(q, (P.get(q) || 0) + 1);
    }
    if (!r.m2) return r; r.vor /= r.m2; r.nach /= r.m2; r.x /= r.m2; r.z /= r.m2; r.d = r.nach - r.vor;
    // Spannweite je Wechsel aus den Messtagen (10 bis 90 Prozent), bei zwei unsicheren Seiten als Wurzel der Quadrate
    for (const [q, n] of P) { const a = q >> 3, b = q & 7, D = this.beta(b) - this.beta(a), e = (k, i) => Math.abs(this.beta(k, i) - this.beta(k)); r.ab += n * (D - Math.hypot(e(b, 0), e(a, 2))); r.auf += n * (D + Math.hypot(e(b, 2), e(a, 0))); } r.ab /= r.m2; r.auf /= r.m2; r.nah = r.d * Math.min(1, r.m2 / 1e4); return r;
  }
  // Ganze Stadt als Bild, eine Zelle je 30 m, mit Kreuz an der Stelle px, pz
  stadt(c, px, pz) {
    const d = this.d, h = THREE.DataUtils.fromHalfFloat, q = document.createElement('canvas'); q.width = d.nx; q.height = d.nz; const y = q.getContext('2d'), I = y.createImageData(d.nx, d.nz); for (let i = 0; i < d.nx * d.nz; i++) I.data.set([...farbe(h(this.G[i * 2])), 255], i * 4); y.putImageData(I, 0, 0);
    c.width = d.nx * 2; c.height = d.nz * 2; const x = c.getContext('2d'), P = (a, b) => [(a - d.x0) / d.g * 2, (b - d.z0) / d.g * 2]; x.drawImage(q, 0, 0, c.width, c.height); x.font = '600 27px Barlow, Arial'; x.textAlign = 'center'; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = 'rgba(0,0,0,.7)'; x.fillStyle = '#fff';
    for (const [n, a, b] of ORTE) { const [u, v] = P(a, b); x.strokeText(n, u, v); x.fillText(n, u, v); } const [u, v] = P(px, pz); for (const [f, w] of [['#000', 8], ['#fff', 4]]) { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.arc(u, v, 11, 0, 7); x.stroke(); }
  }
}
function scheibe(x, z, r, g, x0, z0, nx, f, nz = nx) { const u = (x - x0) / g, v = (z - z0) / g, q = r / g; for (let j = Math.max(0, Math.floor(v - q)); j <= Math.min(nz - 1, v + q); j++) for (let i = Math.max(0, Math.floor(u - q)); i <= Math.min(nx - 1, u + q); i++) if ((i + .5 - u) ** 2 + (j + .5 - v) ** 2 <= q * q) f(j * nx + i); }
// Farbskala mit Beschriftung in Grad
export function skala() { const d = document.createElement('div'); d.className = 'hiSk'; d.innerHTML = `<i style="background:linear-gradient(90deg,${FARBEN.map(c => `rgb(${c})`).join()})"></i><span>${[20, 29, 38, 47, 56].map(t => `<b>${t}°</b>`).join('')}</span>`; return d; }
