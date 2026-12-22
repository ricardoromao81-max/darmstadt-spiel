// Bismarckstraßenbrücke über die Bahn: Stahlfachwerk mit zwei Portalen, Bögen über der Straße und Leuchten unter dem Obergurt.
// Gemessen (DOM1 HVBG): Lage beider Träger, Orte der Portale, Höhe der Gurte und der Fahrbahn. Teilung der Felder und Querschnitte geschätzt nach Fotos (Störer und Nieten weggelassen).
const A = [-1504.55, -261.27], L = 163.1, D = [-.99581, -.09142], N = [-D[1], D[0]], TUERME = [47.5, 115.6], SEITEN = [-4.5, 4.9], FELD = 3.4;
const deck = s => 130.87 + .42 * (1 - ((s - L / 2) / (L / 2)) ** 2);
// Oberkante des Obergurts über der Fahrbahn, abhängig vom Abstand zum Portal
const GURT = [[0, 8], [1.6, 7.35], [3.4, 6.5], [6.8, 5.35], [10.2, 4.5], [13.6, 3.85], [17, 3.45], [20.4, 3.3], [99, 3.3]];
const gurt = s => { const u = Math.min(...TUERME.map(t => Math.abs(s - t))); let i = 0; while (GURT[i + 1][0] < u) i++; const [a, b] = [GURT[i], GURT[i + 1]]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); };
const KNOTEN = (() => { const o = [], f = (a, b) => { const n = 2 * Math.round((b - a) / FELD / 2); for (let i = 0; i < n; i++) o.push(a + (b - a) * i / n); }; f(1.2, TUERME[0]); f(TUERME[0], TUERME[1]); f(TUERME[1], L - 1.2); o.push(L - 1.2); return o; })();
const ort = (s, q) => [A[0] + D[0] * s + N[0] * q, A[1] + D[1] * s + N[1] * q];
// Pfosten als Hindernis: x, z, Radius, erst ab dieser Höhe (unter der Brücke steht nichts im Weg)
export const PFOSTEN = SEITEN.flatMap(q => KNOTEN.flatMap((s, i) => i + 1 < KNOTEN.length ? [s, (s + KNOTEN[i + 1]) / 2] : [s]).map(s => [...ort(s, q), .28, 129]));
export class Fachwerk {
  constructor(ctx) { this.ctx = ctx; this.g = null; }
  update(x, z) { const s = this.ctx.scene, d = Math.hypot(x + 1585.8, z + 268.7); if (d < 650 && !this.g) s.add(this.g = this._bau()); else if (d > 800 && this.g) { s.remove(this.g); this.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.g = null; } if (this.li) this.li.color.setScalar(.75 + 2.2 * (this.ctx.uniforms.night?.value || 0)); }
  _bau() {
    const T = this.ctx.THREE, G = new T.Group(), M = [new T.MeshStandardMaterial({ color: 0x77787a, roughness: .62, metalness: .25 }), new T.MeshStandardMaterial({ color: 0x9b968b, roughness: .92 }), this.li = new T.MeshBasicMaterial({ color: 0xffffff }), new T.MeshStandardMaterial({ color: 0x75504a, roughness: .9 }), new T.MeshStandardMaterial({ color: 0xdedcd2, roughness: .8 })], P = M.map(() => []), I = M.map(() => []);
    // Balken von a nach b (s, q, y), b1 in der Trägerebene, b2 quer dazu
    const balken = (m, a, b, b1, b2) => { const w = c => { const o = ort(c[0], c[1]); return new T.Vector3(o[0] + 1585, c[2], o[1] + 268); }, p = w(a), r = w(b), t = r.clone().sub(p).normalize(), quer = Math.abs(a[1] - b[1]) > .5, e2 = quer ? new T.Vector3(D[0], 0, D[1]) : new T.Vector3(N[0], 0, N[1]), e1 = new T.Vector3().crossVectors(t, e2).normalize(); const E = [p, r].map(c => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => c.clone().addScaledVector(e1, u * b1 / 2).addScaledVector(e2, v * b2 / 2))), Q = (...v) => { const k = P[m].length / 3; for (const c of v) P[m].push(c.x, c.y, c.z); I[m].push(k, k + 1, k + 2, k, k + 2, k + 3); }; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; Q(E[0][i], E[0][j], E[1][j], E[1][i]); } Q(E[0][3], E[0][2], E[0][1], E[0][0]); Q(E[1][0], E[1][1], E[1][2], E[1][3]); };
    for (const q of SEITEN) {
      const n = KNOTEN.length, unten = s => deck(s) + .3, turm = s => TUERME.some(t => Math.abs(s - t) < .2);
      for (let i = 0; i < n; i++) { const s = KNOTEN[i], y = deck(s), h = gurt(s), w = turm(s);
        balken(1, [s - .35, q, y + .2], [s + .35, q, y + .2], .5, .62); // Sockel
        if (i && i < n - 1) { if (w) for (const e of [-.42, .42]) balken(0, [s + e, q, unten(s)], [s + e * .55, q, y + h - .1], .3, .42); else balken(0, [s, q, unten(s)], [s, q, y + h - .3], .24, .34); }
        if (i + 1 < n) { const r = KNOTEN[i + 1], y1 = deck(r), h1 = gurt(r);
          const teile = w || turm(r) ? [0, .45, 1] : [0, 1]; for (let k = 0; k + 1 < teile.length; k++) { const a = s + (r - s) * teile[k], b = s + (r - s) * teile[k + 1]; let ya = deck(a) + gurt(a), yb = deck(b) + gurt(b); balken(0, [a, q, ya - .2], [b, q, yb - .2], .4, .5); balken(0, [a, q, ya + .01], [b, q, yb + .01], .05, .66); }
          balken(1, [s, q, y + .1], [r, q, y1 + .1], .34, .46); // Schrammbord
          const auf = i % 2 == 0; balken(0, auf ? [s + .3, q, unten(s)] : [s, q, y + h - .45], auf ? [r, q, y1 + h1 - .45] : [r - .3, q, unten(r)], .34, .32);
          const m = (s + r) / 2, ym = deck(m) + gurt(m) - .47, v = q < 0 ? .12 : -.12; if (i % 2) balken(2, [m - .45, q + v, ym], [m + .45, q + v, ym], .07, .2); } }
      balken(0, [KNOTEN[0], q, unten(0)], [KNOTEN[0], q, deck(0) + gurt(0) - .2], .4, .42); balken(0, [KNOTEN[n - 1], q, unten(L)], [KNOTEN[n - 1], q, deck(L) + gurt(L) - .2], .4, .42);
    }
    // Portale: oberer flacher Bogen, unterer Bogen, dazwischen Stäbe
    for (const s of TUERME) { const y = deck(s), q0 = SEITEN[0], q1 = SEITEN[1], n = 12, ob = t => y + 7.85 - .55 * Math.sin(Math.PI * t), un = t => y + 4.9 + 1.55 * Math.sin(Math.PI * t), Q = t => q0 + (q1 - q0) * t; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; balken(0, [s, Q(a), ob(a)], [s, Q(b), ob(b)], .24, .36); balken(0, [s, Q(a), un(a)], [s, Q(b), un(b)], .24, .36); if (i && i % 2 == 0) balken(0, [s, Q(a), un(a)], [s, Q(a) + .001, ob(a)], .1, .1); } }
    // roter Radstreifen auf der Südseite mit weißer Linie, nach Foto
    for (const [m, a, b, h] of [[3, -4.05, -2.3, .05], [4, -2.3, -2.16, .055]]) for (let s = 0; s < L; s += 5) { const r = Math.min(L, s + 5), k = P[m].length / 3; for (const [u, q] of [[s, a], [r, a], [r, b], [s, b]]) { const o = ort(u, q); P[m].push(o[0] + 1585, deck(u) + h, o[1] + 268); } I[m].push(k, k + 1, k + 2, k, k + 2, k + 3); }
    P.forEach((p, i) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setIndex(I[i]); g.computeVertexNormals(); const m = new T.Mesh(g, M[i]); M[i].side = T.DoubleSide; m.position.set(-1585, 0, -268); m.castShadow = i < 2; m.receiveShadow = i != 2; m.updateMatrix(); m.matrixAutoUpdate = false; G.add(m); });
    return G;
  }
}
