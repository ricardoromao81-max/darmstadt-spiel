// Straßenbahn: Zuglauf auf den echten Linien, Wagen, Türen, Zielanzeigen. Strecke und Haltestellen in tram_strecke.js, Form in tram_modell.js.
import * as THREE from 'three';
import { clamp, lerp, vmat } from './bike.js';
import { Atlas } from './street.js';
import { bauTram, TYP } from './tram_modell.js';
import { Strecke } from './tram_strecke.js'; import { haltAtlas, haltVor, haltWeg, inHalle } from './haltestellen.js';
import { Bahn } from './bahn.js'; 
// Vor dem Bau der Stadt geladen, damit dort keine zweiten Haltestellen entstehen
const DATEN = await fetch('data/tram.json').then(r => r.json()).catch(e => (console.warn('Straßenbahn', e.message), null));
const V3 = THREE.Vector3, M4 = THREE.Matrix4, PI = Math.PI;

/* ---------- Bildatlas: Ziele, Haltestellennamen, Nummern, Schilder ---------- */
function atlas(ctx, D) {
  const A = new Atlas(1024, 1024), U = { name: [] }, voll = ([x, y, w, h], f) => { const u = A.cell(x, y, w, h, [0, w, 0, h]); f(w, h); A.end(); return u; };
  const passt = (s, x, y, size, max, font = 'bold', al = 'left') => { A.a.font = `${font} 100px Arial, Helvetica, sans-serif`; const w = A.a.measureText(s).width * size / 100; A.text(s, x, y, size, font, al, Math.min(1, max / w)); };
  D.l.forEach(([nr, ziel], i) => { for (const b of [0, 1]) { const u = voll([b * 256, i * 36, 256, 36], (w, h) => {
    A.st('#08090a', .15); A.rect(0, 0, w, h); if (b) { A.st('#ffa21c', .4, 0, 1); A.text(nr, 24, 17, 31, 'bold', 'center', .9); passt(ziel, 50, 17, 27, 200, 'bold'); }
    else { A.st('#1f56d8', .4, 0, 1); A.rect(3, 3, 44, 30); A.st('#fff', .4, 0, 1); A.text(nr, 25, 17, 28); passt(ziel, 54, 17, 27, 196, 'bold'); }
    A.a.fillStyle = 'rgba(0,0,0,.28)'; for (let k = 0; k < w; k += 3) A.a.fillRect(k, 0, 1, h); for (let k = 0; k < h; k += 3) A.a.fillRect(0, k, w, 1); }); if (!i) U[b ? 'zielB' : 'zielA'] = u; } });
  D.n.forEach((n, i) => { const k = i < 51 ? [512, i * 20] : [((i - 51) / 14 | 0) * 256, 722 + (i - 51) % 14 * 20]; U.name.push(voll([...k, 256, 20], (w, h) => { A.st('#1b2a52', .35); A.rect(0, 0, w, h); A.st('#f2f4f6', .35, 0, .3); passt(n, w / 2, 9.5, 17, 244, 'bold', 'center'); /* Name weiß auf Blau */ })); });
  const R = 768; U.innen = voll([R, 0, 256, 256], (w, h) => { // Blick durch die offene Tür
    A.st('#8f9291', .6, 0, .5); A.rect(0, 0, w, h); A.st('#4b4f52', .7, 0, .5); A.rect(0, 0, w, 40); A.st('#f0ece0', .5, 0, 1); A.rect(0, 226, w, 30); A.st('#20292f', .1, 0, .4); A.rect(18, 104, 220, 96); A.st('#39464e', .1, 0, .4); A.rect(18, 150, 220, 50); A.st('#c9cbc9', .5, 0, .6); A.rect(122, 100, 12, 104);
    for (const x of [30, 150]) { A.st('#1f3f86', .8, 0, .7); A.rr(x, 38, 72, 34, 8); A.rr(x, 66, 32, 72, 9); A.rr(x + 40, 66, 32, 72, 9); } A.st('#f3b21b', .35, 0, .9); A.rect(76, 40, 6, 190); A.rect(188, 40, 6, 190); A.rect(0, 206, w, 5); });
  U.pikto = voll([R, 256, 128, 76], (w, h) => { A.st('#0c0e10', .3); A.rect(0, 0, w, h); A.st('#2f66c4', .4); A.circ(32, 46, 22); A.st('#fff', .4); A.circ(32, 56, 4.5); A.line([[31, 50], [31, 40], [42, 40], [46, 30]], 4); A.ring(30, 36, 10, 3.5); A.st('#d6231f', .4); A.ring(96, 46, 20, 5); A.line([[82, 60], [110, 32]], 5); A.st('#fff', .4); A.rect(12, 6, 40, 5); A.rect(76, 6, 40, 5); });
  U.logo = voll([R + 128, 256, 128, 24], (w, h) => { A.st('#eeede9', .3); A.rect(0, 0, w, h); A.st('#e2541a', .3); A.poly([[4, 5], [16, 5], [22, 19], [10, 19]]); A.st('#123a94', .3); passt('HEAG mobilo', 27, 11.5, 18, 98); });
  U.logoW = voll([R + 128, 280, 128, 34], (w, h) => { A.st('#11151b', .2); A.rect(0, 0, w, h); A.st('#fff', .3); passt('HEAG', 30, 23, 18, 60); passt('mobilo', 30, 8, 18, 70, 'normal'); A.st('#f2a900', .3); A.poly([[6, 5], [16, 5], [24, 29], [14, 29]]); });
  U.stadler = voll([R + 128, 314, 128, 18], (w, h) => { A.st('#f2a900', .3); A.rect(0, 0, w, h); A.st('#3a3422', .4); A.text('STADLER', w / 2, 8.5, 15, 'bold', 'center', 1.35); });
  for (let i = 0; i < 8; i++) { const a = voll([R, 332 + i * 20, 64, 20], (w, h) => { A.st('#11151b', .2); A.rect(0, 0, w, h); A.st('#fff', .3); A.text(String(22101 + i), 32, 9.5, 19); }), b = voll([R + 64, 332 + i * 20, 64, 20], (w, h) => { A.st('#e9e8e4', .3); A.rect(0, 0, w, h); A.st('#1b2b57', .3); A.text('07' + (76 + i), 32, 9.5, 19); }); if (!i) { U.n15 = a; U.n14 = b; } }
  U.h = voll([R + 128, 332, 128, 128], (w, h) => { A.st('#1a3c98', .3); A.rect(0, 0, w, h); A.st('#0a8a3c', .4); A.circ(64, 64, 62); A.st('#ffd500', .4); A.circ(64, 64, 55); A.st('#0a8a3c', .4); A.ring(64, 64, 52, 5); A.each(c => { c.fillRect(38, 34, 13, 60); c.fillRect(77, 34, 13, 60); c.fillRect(48, 58, 32, 12); }); });
  U.plan = voll([R + 128, 460, 128, 180], (w, h) => { A.st('#f6f6f3', .3, 0, .6); A.rect(0, 0, w, h); A.st('#1c3f9e', .3, 0, .6); A.rect(0, h - 22, w, 22); A.st('#fff', .3, 0, .8); passt('Fahrplan', 8, h - 11, 15, 90); A.st('#444', .5); for (let y = 12; y < h - 30; y += 7) for (let x = 8; x < 118; x += 12) if ((x * 7 + y * 13) % 5) A.rect(x, y, 8, 3); A.st('#e2541a', .5); A.line([[10, 60], [60, 96], [118, 84]], 2); A.st('#1c3f9e', .5); A.line([[14, 120], [64, 90], [112, 40]], 2); });
  U.dfi = voll([R, 640, 256, 112], (w, h) => { A.st('#101214', .2); A.rect(0, 0, w, h); A.st('#ffa21c', .4, 0, 1); [['3', 'Lichtenbergschule', '2'], ['9', 'Griesheim', '4'], ['2', 'TU Lichtwiese', '7'], ['8', 'Alsbach', '9']].forEach(([a, b, c], i) => { const y = 95 - i * 26; A.text(a, 16, y, 19); passt(b, 34, y, 19, 170); A.text(c + ' min', 250, y, 17, 'bold', 'right', .9); }); });
  U.muster = voll([R, 752, 256, 128], (w, h) => { A.st('#2a8f92', .5); A.rect(0, 0, w, h); A.st('#1c5f63', .5); for (let y = 4; y < h; y += 8) for (let x = 4 + (y / 8 & 1) * 4; x < w; x += 8) A.circ(x, y, 2.5); });
  U.taktil = voll([R, 880, 256, 64], (w, h) => { A.st('#e9e6df', .8); A.rect(0, 0, w, h); A.st('#bdb8ae', .8); for (let y = 4; y < h; y += 8) A.rect(0, y, w, 3); });
  haltAtlas(voll, A, U); U.a = A.done(ctx); return U;
}

/* ---------- Strecke einer Linie: Punkte alle paar Meter mit Tempo ---------- */
class Linie {
  constructor(D, li, r) { // r: Weg einer Fahrt nach Fahrplan, der Vorlauf ist dort schon dabei
    const l = r || D.l[li]; [this.nr, this.ziel] = l; const X = [], Z = [], H = [], ab = [0, 0];
    // Vorlauf: die letzten 60 m der ankommenden Linie und die Wendeschleife, damit der ganze Zug auf Gleis steht
    const vi = r ? -1 : D.s.findIndex(q => q.some(e => e[0] === li)), vor = vi < 0 ? [] : [...D.l[vi][2], 0, ...D.s[vi].find(e => e[0] === li)[1]];
    for (const id of [...vor, null, ...l[2]]) { if (!id) { ab[id === 0 ? 0 : 1] = Math.max(0, X.length - 1); if (id === 0) { let i = X.length - 1, d = 0; while (i > 0 && d < 60) { d += Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]); i--; } X.splice(0, i); Z.splice(0, i); H.splice(0, i); ab[0] = X.length - 1; } continue; }
      const w = D.w[Math.abs(id) - 1], n = w.p.length / 2, r = id < 0; for (let i = 0; i < n; i++) { const k = r ? n - 1 - i : i, x = w.p[k * 2], z = w.p[k * 2 + 1], m = X.length; if (m && Math.hypot(x - X[m - 1], z - Z[m - 1]) < .02) continue; X.push(x); Z.push(z); H.push(w.h ? w.h[k] : 0); } }
    const n = X.length, S = new Float64Array(n), V = new Float32Array(n).fill(13.9); for (let i = 1; i < n; i++) S[i] = S[i - 1] + Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]);
    for (let i = 0, a = 0, b = 0; i < n; i++) { while (S[i] - S[a] > 7) a++; while (b < n - 1 && S[b] - S[i] < 7) b++; if (a === i || b === i) continue; let t = Math.atan2(X[b] - X[i], Z[b] - Z[i]) - Math.atan2(X[i] - X[a], Z[i] - Z[a]); t = Math.abs(Math.atan2(Math.sin(t), Math.cos(t))); const R = (S[b] - S[a]) / 2 / Math.max(t, 1e-4); V[i] = clamp(Math.sqrt(.75 * R), 3.6, 13.9); if (Math.hypot(X[i], Z[i]) < 330) V[i] = Math.min(V[i], 6.2); }
    this.X = X; this.Z = Z; this.H = H; this.S = S; this.V = V; this.L = S[n - 1]; this.n = n; this.an = S[ab[0]]; this.halt = l[3].map(([s, h]) => [s + S[ab[1]], h]); this.weiter = r ? [] : D.s[li].map(e => e[0]); if (r) this.an = r[4];
  }
  idx(s) { let a = 0, b = this.n - 1; while (b - a > 1) { const m = a + b >> 1; if (this.S[m] <= s) a = m; else b = m; } return a; }
  at(s, o) { const i = this.idx(s), d = this.S[i + 1] - this.S[i] || 1, t = (s - this.S[i]) / d; o.x = lerp(this.X[i], this.X[i + 1], t); o.z = lerp(this.Z[i], this.Z[i + 1], t); o.h = lerp(this.H[i], this.H[i + 1], clamp(t, 0, 1)); return o; }
  tempo(s) { return this.V[this.idx(s)]; }
}

const o = {}, _a = new V3(), _b = new V3(), _f = new V3(), _r = new V3(), _u = new V3(), _m = new M4(), _t = new M4(), WEIT = [260, 380, 480], NAH = [42, 70, 95], ZAHL = [2, 3, 4], UP = new V3(0, 1, 0);

const _Q = [], fern = (u, w, r) => u * u + w * w >= r * r; function belegt(Q, x, z) { for (let i = 0; i < Q.length; i += 3) { const u = Q[i] - x, w = Q[i + 1] - z; if (u * u + w * w < Q[i + 2] * Q[i + 2]) return true; } return false; }
export class Tram {
  constructor(ctx) {
    this.ctx = ctx; this.group = new THREE.Group(); this.group.name = 'tram'; ctx.scene.add(this.group); this.nah = []; this.zug = []; this.frei = { ST15: [], ST14: [] }; this.bereit = false;
    if (DATEN) this._start(DATEN);
  }
  _start(D) {
    haltVor(D); // echte Säulen, Hallen und Anzeigen statt der Automatik
    for (const [i, [p, f, h]] of D.w.entries()) { const q = new Float32Array(p.length); let x = 0, z = 0; for (let k = 0; k < p.length; k += 2) { q[k] = (x += p[k]) / 100; q[k + 1] = (z += p[k + 1]) / 100; } D.w[i] = { p: q, f, h: h ? h.map(v => v / 100) : null }; }
    this.D = D; this.U = atlas(this.ctx, D); this.lin = D.l.map((l, i) => new Linie(D, i)); this.strecke = new Strecke(this.ctx, D, this.U, this.group); this.eisen = new Bahn(this.ctx, this.strecke);
    // Züge auf allen Linien verteilt, je Richtung etwa alle 9 Minuten, ST15 fährt etwa jede dritte Fahrt
    this.ctx.tramNah = this._doppelt.bind(this); this.lin.forEach((l, li) => { const n = Math.max(2, Math.round(l.L / 3000)); for (let i = 0; i < n; i++) this.zug.push({ l, li, s: (i + .5 + (li * .618 % 1 - .5) * .8) / n * l.L, v: 0, halt: 0, typ: (li + i) % 5 < 2 ? 'ST15' : 'ST14', nr: (li * 3 + i) % 8, tuer: 0, steht: 0, kriech: 0, J: [], fut: [], x: 0, z: 0, hx: 0, hz: 1 }); });
    for (const t of ['ST15', 'ST14']) this.frei[t].push(this._netz(t)); // beim Laden bauen, damit es unterwegs nicht hakt
    for (const z of this.zug) { z.s = Math.max(z.s, TYP[z.typ].L + 1); this._naechst(z); } this.bereit = true;
  }
  _doppelt(x, z, t) { // Bank (1), Haltestellenschild (7), Wartehalle (8), Mast (22) der Stadt, die hier schon gebaut sind
    const D = DATEN, d = (a, r) => Math.abs(a[0] - x) < r && Math.abs(a[1] - z) < r; if (haltWeg(x, z, t)) return true; if (t === 1) return D.u.some(u => inHalle(u, x, z)); if (t === 8) return D.u.some(u => d(u, 7)); if (t === 7) return D.h.some(h => d(h, 14) || h[6] && d(h[6], 8)); return t === 22 && D.m.some(m => d(m, 4));
  }
  _naechst(z) { const H = z.l.halt; z.h = 0; while (z.h < H.length && H[z.h][0] < z.s + 2) z.h++; }
  _netz(typ) { // ein Zug aus dem Vorrat
    const v = this.frei[typ].pop(); if (v) return v; const F = TYP[typ], n = F.mod.length;
    if (!this.geo) this.geo = {}; const G = this.geo[typ] ||= [1, 0].map(k => { const g = bauTram(F, { ...this.U, ziel: F.rot ? this.U.zielB : this.U.zielA }, k).build(); return g; });
    const zeile = { value: new THREE.Vector2() }, mat = vmat(this.ctx, { atlas: this.U.a, key: 'bahn', uniforms: { uZeile: zeile, uFp: this.ctx.zeilen.bild }, vertex: { pars: 'uniform vec2 uZeile;', begin: 'if(aMat.w>1.5) vMapUv.y-=aMat.w>2.5?uZeile.y:uZeile.x>9.?0.:uZeile.x;' }, fpars: 'uniform sampler2D uFp; uniform vec2 uZeile;', frag: '{ float i=floor(uZeile.x-9.5); vec2 q=(vec2(mod(vMapUv.x*1024.,256.),(1.-vMapUv.y)*1024.*.88889)+vec2(0.,i*32.))/512.; vec3 z=texture2D(uFp,vec2(q.x,1.-q.y)).rgb; if(uZeile.x>9.&&vMatA.w>1.5&&vMatA.w<2.5){ diffuseColor.rgb=z; mTex=vec3(.3,0.,1.); } }' }); mat.shadowSide = THREE.DoubleSide;
    const B = [], I = []; for (let i = 0; i < n * 3; i++) { const b = new THREE.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; B.push(b); const m = F.mod[i < n ? i : (i - n) >> 1]; I.push(new M4().makeTranslation(0, 0, (m.a + m.b) / 2)); }
    const sk = new THREE.Skeleton(B, I), gr = new THREE.Group(), N = G.map((g, k) => { const m = new THREE.SkinnedMesh(g, mat); m.bindMode = 'detached'; m.bind(sk, new M4()); m.boundingSphere = new THREE.Sphere(new V3(), F.L / 2 + 4); m.castShadow = true; m.receiveShadow = !!k === false; m.visible = false; gr.add(m); return m; }); this.group.add(gr); return { typ, F, zeile, B, sk, gr, N };
  }
  hoehe(x, z, h) { // Schienenoberkante
    const y = (this.ctx.heightAt?.(x, z) || 0) + h; if (h > .3) return y + .16; const r = this.strecke.belag(x, z); return y + (r === 2 ? .13 : r === 1 ? .108 : r === 3 ? .045 : .012);
  }
  _punkt(z, s, v) { z.l.at(s, o); return v.set(o.x, this.hoehe(o.x, o.z, o.h), o.z); }
  _gelenk(z) { // Wagenteile auf das Gleis setzen
    const N = z.netz, F = N.F, n = F.mod.length, M = z.M ||= F.mod.map(() => new M4()), mitte = i => (F.mod[i].b + F.mod[i + 1].a) / 2; let ref = N.gr.position; this._punkt(z, z.s - F.L / 2, _a); if (z.y != null) { const k = z.neu ? 1 : .15; _a.y = lerp(z.y, _a.y, k); } z.y = _a.y; ref.copy(_a);
    const setz = (i, A, sa, Bp, sb) => { _f.copy(A).sub(Bp).normalize(); _r.crossVectors(UP, _f).normalize(); _u.crossVectors(_f, _r); const m = F.mod[i], c = (m.a + m.b) / 2, t = (c - sa) / (sb - sa); M[i].makeBasis(_r, _u, _f).setPosition(lerp(A.x, Bp.x, t) - ref.x, lerp(A.y, Bp.y, t) - ref.y, lerp(A.z, Bp.z, t) - ref.z); };
    const an = (i, s, v) => { const m = F.mod[i]; return v.set(0, 0, (m.a + m.b) / 2 - s).applyMatrix4(M[i]).add(ref); }; const p = this._pa ||= [new V3(), new V3()];
    if (F.rot) { const P = [2.6, mitte(0), mitte(1), F.L - 2.6]; for (let i = 0; i < 3; i++) setz(i, this._punkt(z, z.s - P[i], p[0]), P[i], this._punkt(z, z.s - P[i + 1], p[1]), P[i + 1]); }
    else { for (const i of [0, 2, 4]) { const [a, b] = F.mod[i].dg; setz(i, this._punkt(z, z.s - a, p[0]), a, this._punkt(z, z.s - b, p[1]), b); } for (const i of [1, 3]) setz(i, an(i - 1, mitte(i - 1), p[0]), mitte(i - 1), an(i + 1, mitte(i), p[1]), mitte(i)); }
    const B = N.B, q = z.tuer * z.tuer * (3 - 2 * z.tuer), raus = -Math.min(1, q * 6) * .05; for (let i = 0; i < n; i++) { B[i].matrixWorld.copy(M[i]); const w = F.rot ? .64 : .79; for (const e of [0, 1]) B[n + i * 2 + e].matrixWorld.copy(M[i]).multiply(_t.makeTranslation(raus, 0, (e ? -1 : 1) * w * q)); }
    const J = z.J; let k = 0; for (let i = 0; i < n; i++) { const m = F.mod[i]; for (let s = m.a + 1.1; s < m.b; s += 2.1) { const j = J[k] ||= [0, 0, 0]; an(i, s, _b); j[0] = _b.x; j[1] = _b.y; j[2] = _b.z; k++; } } J.length = k; an(0, 0, _b); z.x = _b.x; z.z = _b.z; const e = M[0].elements; z.hx = e[8]; z.hz = e[10];
  }
  _frei(z, P, look, O) { // freies Gleis voraus in Metern, O: Hindernisse aus traffic.js als [x, z, r, Besitzer, Art]
    const Q = _Q; Q.length = 0; for (let i = 0; i < O.length; i++) { const e = O[i], a = e[3]; if (e[4] || a.J || fern(e[0] - z.x, e[1] - z.z, look + 4)) continue; const x = e[0], y = e[1], r = e[2]; if (a.T && !(a.f && a.hw > 0 && z.steht < 150) && z.steht > (a.f ? 90 : 8) && P && Math.hypot(x - P.x, y - P.z) > (z.steht > 30 ? 14 : 30) && this._imWeg(z, a)) { a.dead = 1; continue; } if (a.ph >= 0 && z.steht > 4 && this._imWeg(z, a)) { z.kriech = 3; continue; } Q.push(x, y, r + 1.3); }
    for (const t of this.nah) if (t !== z && (t.hx * z.hx + t.hz * z.hz > .7 ? (t.x - z.x) * z.hx + (t.z - z.z) * z.hz > 0 : z.steht < 14)) for (const j of t.J) if (!fern(j[0] - z.x, j[2] - z.z, look + 3)) Q.push(j[0], j[2], 2.05); if (!Q.length) return look;
    for (let d = .8; d < look; d += 1.2) { if (z.s + d > z.l.L) break; z.l.at(z.s + d, o); if (belegt(Q, o.x, o.z)) return d; } return look;
  }
  fest() { // Masten und Schilder in der Nähe als feste Hindernisse
    const L = [], n = (x, z, r) => { if (Math.abs(x - this.cx) < 14 && Math.abs(z - this.cz) < 14) L.push({ x, z, r }); }; if (this.bereit) for (const k of this.strecke.kachel.values()) { if (Math.abs(k.cx - this.cx) > 150 || Math.abs(k.cz - this.cz) > 150) continue; for (const m of k.m) n(m[0], m[1], .16); for (const h of k.h) { if (h[6]) n(...h[6], .3); if (h[7]) n(...h[7], .1); } } return L;
  }
  _imWeg(z, a) { for (let d = 0; d < 9; d += 1.5) { z.l.at(Math.min(z.s + d, z.l.L), o); if (Math.hypot(a.x - o.x, a.z - o.z) < 3) return true; } return false; } // Auto steht fest auf dem Gleis
  _fahr(z, dt, P, O) {
    const l = z.l, H = l.halt; if (z.halt > 0) { z.halt -= dt; z.v = 0; if (z.f && z.netz && z.h === 1 && z.halt > 20) this._tausch(z); const auf = z.halt > 3.2 && z.halt < z.hd - 1; z.tuer = clamp(z.tuer + (auf ? dt : -dt) / 1.7, 0, 1); if (z.halt <= 0) { z.tuer = 0; if (z.h >= H.length) { z.f ? this._planWende(z) : this._wende(z); return; } } return; }
    const b = 1.05, brems = d => Math.sqrt(2 * b * Math.max(0, d)); let w = l.tempo(z.s), look = 6 + z.v * z.v / (2 * b) + z.v; for (let d = 4; d < look; d += 4) w = Math.min(w, Math.hypot(l.tempo(Math.min(z.s + d, l.L)), brems(d)));
    const dh = z.h < H.length ? H[z.h][0] - z.s : l.L - z.s; if (z.pause) { if (!z.f || z.s > z.pause + 9 || this.fp.bis(z.f, 0) < (z.l.W[0] - z.pause) / 5.5 + 12 || this.nah.some(y => y !== z && y.steht > 6 && Math.hypot(y.x - z.x, y.z - z.z) < 75)) z.pause = 0; else w = Math.min(w, brems(z.pause - z.s)); } if (!z.netz && this.ctx.hoch && dh < look) w = Math.min(w, brems(dh)); const vor = z.netz && z.f ? this.fp.warte(z) : 0; if (vor) w = Math.min(w, brems(vor - z.s)); if (z.netz) { if (dh < look) w = Math.min(w, brems(dh)); const g = this._frei(z, P, Math.max(14, look + 4), O) - 2.6; if (g < look) w = Math.min(w, Math.sqrt(Math.max(0, g) * 3)); if ((z.kriech -= dt) > 0) w = Math.min(w, .9); z.steht = z.v < .1 && !vor ? z.steht + dt : z.kriech > 0 ? z.steht : z.steht * .98; } // Steht jemand auf dem Gleis: langsam weiter, Fußgänger weichen aus
    z.v = Math.max(0, z.v + clamp((w - z.v) * 1.4, z.netz ? -3 : -1.3, .95) * dt); z.s = Math.min(z.s + z.v * dt, l.L); if (dh < .35 || dh < 1.2 && z.v < .3) { z.h++; z.halt = z.hd = z.h >= H.length ? 14 : z.f ? Math.max(15, Math.min(900, this.fp.bis(z.f, z.h - 1))) : 15 + (z.nr * 7 + z.h * 3) % 6; z.v = 0; }
  }
  _wende(z) { // Endhaltestelle: über die Schleife weiter als nächste Linie, das neue Ziel steht dann in der Anzeige
    const W = z.l.weiter; if (!W.length) { this._weg(z); z.li ^= 1; z.l = this.lin[z.li]; z.s = TYP[z.typ].L + 1; } else { z.li = W[(z.nr + (this.zeit | 0)) % W.length]; z.l = this.lin[z.li]; z.s = z.l.an; if (z.netz) this._schild(z); }
    z.v = 0; z.tuer = 0; z.halt = 0; this._naechst(z);
  }
  form(t) { return TYP[t]; }
  /* ---------- nach Fahrplan (fahrplan.js): ungesehen gibt die Uhr die Stelle vor, in Sichtweite fährt der Zug selbst und wartet am Halt auf die Abfahrtszeit ---------- */
  plan(fp) { if (!this.bereit || !fp === !this.fp) return; for (const z of [...this.nah]) this._weg(z); this.warm = false; if (fp) { this.zugO = this.zug; this.zug = []; this.linP ||= new Map(); this.pa = null; } else { this.zug = this.zugO; this.zugO = null; } this.fp = fp; }
  planNeu() { if (!this.fp) return; for (const z of [...this.nah]) this._weg(z); this.zug = []; this.warm = false; this.pa = null; }
  _planLinie(i, L) { let l = this.linP.get(i); if (!l) { const [, nr, z, , m, an, w, h] = L; this.linP.set(i, l = new Linie(this.D, 0, [nr, this.fp.ziele[z], w, m.map((q, k) => [q / 10, h[k]]), an / 10])); l.W = l.halt.map(q => q[0]); } return l; }
  _planTakt() {
    const fp = this.fp, ende = (z, j) => j.i === z.f.m.n - 1 && j.rest === 0; if (fp.akt && fp.akt !== this.pa) { this.pa = fp.akt; const da = new Set(this.zug.map(z => z.f.id)); for (const f of fp.akt) if (!f.L[0] && !da.has(f.id) && !fp.weg.has(f.id) && !this._kommt(f) && f.t0 - fp.t < (f.L[3][0] < 0 ? 0 : fp.durch.has(f.L[7][0]) ? 25 : 999)) { const l = this._planLinie(f.m.l, f.L), q = f.id * .618034 % 1, z = { f, l, li: 0, s: 0, v: 0, halt: 0, hd: 0, h: 0, typ: q < .36 ? 'ST15' : 'ST14', nr: q * 97 % 8 | 0, tuer: 0, steht: 0, kriech: 0, J: [], fut: [], x: 0, z: 0, hx: 0, hz: 1 }; if (!ende(z, fp.jetzt(f, l.W))) this.zug.push(z); } }
    for (let i = this.zug.length - 1; i >= 0; i--) { const z = this.zug[i]; if (z.netz) continue; const j = fp.jetzt(z.f, z.l.W); if (ende(z, j)) { this.zug.splice(i, 1); continue; } z.s = j.s; z.v = j.v; z.h = j.i + (j.rest >= 0 ? 1 : 0); z.halt = Math.max(0, j.rest); z.hd = z.halt + 2; z.tuer = z.halt > 5 ? 1 : 0; }
  }
  _tausch(z) { // Bahn z wartet am Bahnsteig auf den Beginn ihrer Fahrt, hinter ihr kommt eine, die vorher abfährt. Vorbei kann sie nicht, also tauschen beide die Fahrten
    const fp = this.fp, h = z.f.L[7][0]; for (const y of this.nah) { if (y === z || y.halt > 0 || !y.h || y.f.L[7][y.h] !== h || y.h >= y.f.m.n - 1) continue; const d = y.l.halt[y.h][0] - y.s; if (d > 235 || d < 20 || fp.bis(y.f, y.h) > fp.bis(z.f, 0) - 30) continue; const f = z.f, l = z.l, i = y.h;
      z.f = y.f; z.l = y.l; z.s = y.l.halt[i][0]; z.h = i + 1; z.halt = z.hd = Math.max(8, fp.bis(z.f, i)); y.f = f; y.l = this._naht(z.l, i, l); y.h = 0; y.pause = 0; this._schild(z); this._schild(y); return; } }
  _naht(a, i, b) { // Weg der Linie a bis zu ihrem Halt i, ab dort weiter auf Linie b
    const l = Object.assign(Object.create(Linie.prototype), b), s = a.halt[i][0], s0 = b.halt[0][0], A = []; for (let k = 0; k < a.n && a.S[k] < s - .1; k++) A.push([a.X[k], a.Z[k], a.H[k], a.S[k], a.V[k]]); for (let k = 0; k < b.n; k++) if (b.S[k] > s0 + .1) A.push([b.X[k], b.Z[k], b.H[k], b.S[k] - s0 + s, b.V[k]]);
    ['X', 'Z', 'H', 'S', 'V'].forEach((q, j) => { l[q] = A.map(e => e[j]); }); l.n = A.length; l.L = l.S[l.n - 1]; l.halt = b.halt.map(([q, h]) => [q - s0 + s, h]); l.W = l.halt.map(q => q[0]); l.an = 0; l.naht = true; return l; }
  _kommt(f) { const k = this.fp.schl(f); return this.fp.erbe.has(k) && this.nah.some(z => !(z.wart > 0) && this.fp.erbt.get(this.fp.schl(z.f)) === k); } // die ankommende Bahn übernimmt diese Fahrt gleich selbst
  _planWende(z) { // Endhaltestelle: nächste Fahrt nach Plan übernehmen, sonst stehen bleiben, bis niemand mehr hinsieht
    const fp = this.fp, n = z.f.m.n - 1, weg = () => { this._weg(z); this.zug.splice(this.zug.indexOf(z), 1); }; if (z.f.L[3][n] < 0) return weg();
    let ab; const g = fp.folge(z.f, g => { if (this.zug.some(y => y !== z && y.netz && y.f.id === g.id)) return false; const l = this._planLinie(g.m.l, g.L), q = z.l.at(z.s, {}), da = s => { const p = l.at(s, {}), a = l.at(s - 6, {}); return Math.hypot(p.x - q.x, p.z - q.z) < 14 && (p.x - a.x) * z.hx + (p.z - a.z) * z.hz > 3; }; ab = da(l.W[0]) ? l.W[0] : l.an; /* schon am Bahnsteig der Abfahrt, sonst über die Schleife dorthin */ const hier = ab === l.W[0] && da(ab); if (hier && fp.durch.has(g.L[7][0]) && fp.bis(g, 0) > 150) return false; return hier || fp.bis(g, 0) > 5 && da(ab); });
    if (g) { const i = this.zug.findIndex(y => y !== z && y.f.id === g.id); if (i >= 0) this.zug.splice(i, 1); fp.weg.add(g.id); z.f = g; z.l = this._planLinie(g.m.l, g.L); z.s = ab; z.v = 0; z.h = 0; z.wart = 0; z.pause = z.l.W[0] - ab > 250 ? ab + 85 : 0; z.halt = 0; if (z.l.W[0] < z.s + 2) { z.h = 1; z.halt = z.hd = Math.max(8, fp.bis(g, 0)); } if (z.netz) this._schild(z); return; }
    z.halt = 5; z.hd = 0; z.wart = (z.wart || 0) + 5; if (z.wart > 40 && z.d > 75 || z.wart > (this.nah.some(y => y !== z && y.steht > 20 && Math.hypot(y.x - z.x, y.z - z.z) < 70) ? 150 : 400)) weg();
  }
  _schild(z) { if (z.f) { z.platz = this.fp.zeile(z.l.nr, z.l.ziel, z.netz.F.rot ? 'B' : 'A'); this.fp.weg.add(z.f.id); z.netz.zeile.value.set(10 + z.platz, z.nr * 20 / 1024); return; } z.netz.zeile.value.set(z.li * 36 / 1024, z.nr * 20 / 1024); }
  _weg(z) { if (!z.netz) return; for (const m of z.netz.N) m.visible = false; this.frei[z.typ].push(z.netz); z.netz = null; z.J.length = 0; z.y = null; const i = this.nah.indexOf(z); if (i >= 0) this.nah.splice(i, 1); }
  leer() { // Verkehr ausgeschaltet: Züge wegräumen, Grafikspeicher frei
    for (const z of [...this.nah]) this._weg(z); this.warm = false; for (const k in this.frei) for (const n of this.frei[k]) { if (!this.ctx.spar) { for (const m of n.N) m.geometry.dispose(); n.sk.dispose(); } }
  }
  update(dt, cam, P, O = []) {
    if (!this.bereit) return; this.zeit = (this.zeit || 0) + dt; const Q = this.ctx.quality ?? 2, C = cam.position; this.strecke.update(cam, Q, dt); this.eisen.update(cam, Q, dt); if (this.ctx.an?.verkehr === false) return;
    if (this.fp) this._planTakt(); else for (const z of this.zug) { if (z.netz) continue; this._fahr(z, dt, null, O);  }
    for (const z of [...this.nah]) this._fahr(z, dt, P, O);
    // Welche Züge sind zu sehen: die nächsten zuerst
    const K = []; for (const z of this.zug) { const F = TYP[z.typ]; z.l.at(z.s - F.L / 2, o); z.d = Math.hypot(o.x - C.x, o.z - C.z); const ja = this.fp && z.f?.id === this.fp.wunsch; /* hier fährt die Person mit */ if (ja) z.d = -1; if (z.d < WEIT[Q] + (z.netz ? 30 : 0)) K.push(z); } K.sort((a, b) => a.d - b.d); const soll = new Set(K.slice(0, ZAHL[Q])); for (const z of [...this.nah]) if (!soll.has(z) && (z.d > 110 || !K.includes(z))) this._weg(z);
    for (const z of soll) if (!z.netz && this.nah.length < ZAHL[Q] + 1) { // nicht vor den Augen erscheinen, außer beim Start
      if (this.warm && z.d < 130 && z.d >= 0) continue; let eng = false; const F = TYP[z.typ]; for (let s = z.s + 3; s > z.s - F.L - 3 && !eng; s -= 3) { z.l.at(clamp(s, 0, z.l.L), o); for (const t of this.nah) for (const j of t.J) if (Math.hypot(j[0] - o.x, j[2] - o.z) < 2.2) { eng = true; break; } if (P && z.d >= 0 && Math.hypot(P.x - o.x, P.z - o.z) < 4) eng = true; if (!eng && this.warm && z.d >= 0 && (z.voll || 0) < 10 && O.some(q => q[3]?.S && (q[0] - o.x) ** 2 + (q[1] - o.z) ** 2 < 5.5)) { eng = true; z.voll = (z.voll || 0) + dt; } /* nicht in ein Auto hinein, das gerade über das Gleis fährt */ } if (eng) continue; z.voll = 0;
      if (this.warm && this.neuT === this.zeit) continue; this.neuT = this.zeit; z.netz = this._netz(z.typ); this._schild(z); z.neu = 1; z.steht = 0; this.nah.push(z); }
    this.cx = C.x; this.cz = C.z; if (this.nah.length || this.zeit > 3) this.warm = true;
    for (const z of this.nah) { this._gelenk(z); z.neu = 0; const V = z.fut; V.length = 0; if (z.v > .3) for (let d = 2; d < 8 + z.v * 3; d += 2) { z.l.at(Math.min(z.s + d, z.l.L), o); V.push([o.x, o.z]); } const N = z.netz; N.gr.updateMatrixWorld(true); const d = Math.min(...z.J.map(j => Math.hypot(j[0] - C.x, j[2] - C.z))), nah = d < NAH[Q] * (N.N[0].visible ? 1.12 : 1); N.N[0].visible = nah; N.N[1].visible = !nah; N.sk.boneTexture && (N.sk.boneTexture.needsUpdate = true); }
  }
}
