// Minikarte aus den Umrissen der Kacheln. umriss() läuft im Worker, zeichne() auf der Seite.
// Die Umrisse werden für die Umgebung in der Auflösung des Bildschirms gezeichnet, häppchenweise neu, sobald man weiterkommt.
const S = 500, Q = 20, FEIN = 32; // Kachel in m, Schritte je m in den Daten, Schritte je m in der Karte
// Zeichenklassen von unten nach oben: 0 Grün, 1 Wald, 2 Acker, 3 Sand, 4 Kies und Erde, 5 Wasser, 6 Gehweg, 7 Platz, 8 Straße, 9 Gebäude
const FARBE = ['#c3dba4', '#a5c98b', '#e3dbb0', '#efe3b8', '#ddd0b4', '#8dc3e6', '#dcd9d2', '#ebdcc6', '#ffffff', '#c39c86'], GRUND = '#eee9df', RAND = '#a9826e', GLEIS = '#8b8f99';
//            Bodenarten aus city.js: 0  1  2  3  4  5  6  7  8  9  10 11 12  13 14 15 16 17
const KLASSE = [0, 8, 6, 7, 4, 4, 1, 2, 5, 3, 0, 4, -1, 0, 7, 0, 8, 8];

function flaeche(r) { let a = 0; for (let i = 0, n = r.length; i < n; i += 2) { const j = (i + 2) % n; a += r[i] * r[j + 1] - r[j] * r[i + 1]; } return a / 2; }
// Punkte weglassen, die weniger als tol neben der Linie liegen (Douglas Peucker)
function glatt(r, tol) {
  const n = r.length / 2; if (n < 5) return r; const an = new Uint8Array(n), t2 = tol * tol; let m = 0, md = -1; an[0] = 1;
  for (let i = 1; i < n; i++) { const d = (r[i * 2] - r[0]) ** 2 + (r[i * 2 + 1] - r[1]) ** 2; if (d > md) { md = d; m = i; } } an[m] = 1;
  const st = [[0, m], [m, n]]; while (st.length) {
    const [a, b] = st.pop(), e = b % n, ax = r[a * 2], ay = r[a * 2 + 1], dx = r[e * 2] - ax, dy = r[e * 2 + 1] - ay, l = dx * dx + dy * dy || 1; let g = t2, k = -1;
    for (let i = a + 1; i < b; i++) { const px = r[i * 2] - ax, py = r[i * 2 + 1] - ay, t = Math.max(0, Math.min(1, (px * dx + py * dy) / l)), d = (px - t * dx) ** 2 + (py - t * dy) ** 2; if (d > g) { g = d; k = i; } }
    if (k > 0) { an[k] = 1; st.push([a, k], [k, b]); }
  }
  const o = []; for (let i = 0; i < n; i++) if (an[i]) o.push(r[i * 2], r[i * 2 + 1]); return o;
}
/** Umrisse einer Kachel: k Klasse (16 dazu: Loch der Fläche davor), a erster Punkt, b Rahmen je Ring, p Punkte in 1/32 m ab der Kachelecke */
export function umriss(d) {
  const L = FARBE.map(() => []);
  const ring = (k, r, loch, tol, min) => { const a = flaeche(r); if (Math.abs(a) < min) return false; const s = glatt(r, tol); if (s.length < 6) return false; if (a < 0 !== loch) { for (let i = 0, j = s.length - 2; i < j; i += 2, j -= 2) { [s[i], s[j]] = [s[j], s[i]]; [s[i + 1], s[j + 1]] = [s[j + 1], s[i + 1]]; } } s.loch = loch; L[k].push(s); return true; };
  for (const g of d.g) { const k = KLASSE[g[0]] ?? -1; if (k < 0) continue; for (let i = 2; i < g.length; i++) g[i].forEach((r, j) => ring(k, r.map(v => v / Q), j > 0, .3, 4)); }
  for (const b of d.b) { if (b.s == 15 || b.u) continue; if (b.F) for (const f of b.F) ring(9, f.flatMap(i => [(b.x + b.v[i * 3]) / 10, (b.z + b.v[i * 3 + 1]) / 10]), false, .4, 6); else if (!b.b) b.r.forEach((r, j) => ring(9, r.map(v => v / Q), j > 0, .4, 6)); }
  for (const r of d.xb || []) ring(9, r.map(v => v / Q), false, .3, 6);
  let n = 0, m = 0; for (const l of L) for (const r of l) { n++; m += r.length; }
  const k = new Uint8Array(n), a = new Uint32Array(n + 1), b = new Int16Array(n * 4), p = new Int16Array(m); let i = 0, o = 0;
  const gz = v => Math.max(-32000, Math.min(32000, Math.round(v * FEIN)));
  L.forEach((l, c) => { for (const r of l) { k[i] = c | (r.loch ? 16 : 0); a[i] = o; let x0 = 32767, z0 = 32767, x1 = -32768, z1 = -32768; for (let j = 0; j < r.length; j += 2) { const x = p[o++] = gz(r[j]), z = p[o++] = gz(r[j + 1]); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } b.set([x0, z0, x1, z1], i * 4); i++; } }); a[n] = o;
  return { k, a, b, p };
}

const PORTION = 1200; // Punkte je Schritt, damit kein Bild der Fahrt darauf wartet
/** Zeichnet alles im Umkreis r (m) um x, z. Die Zeichenfläche steht schon in Metern der Welt, px ist die Größe eines Bildpunkts in m */
function* male(g, live, x, z, r, px) {
  const T = []; for (const c of live.values()) if (c.karte && c.cx * S < x + r + 60 && c.cx * S + S > x - r - 60 && c.cz * S < z + r + 60 && c.cz * S + S > z - r - 60) T.push([c, 0]);
  let viel = 0; g.lineJoin = 'round'; g.lineCap = 'round';
  const linie = p => { for (let i = 0; i + 5 < p.length; i += 3) { if (Math.max(p[i], p[i + 3]) < x - r || Math.min(p[i], p[i + 3]) > x + r || Math.max(p[i + 2], p[i + 5]) < z - r || Math.min(p[i + 2], p[i + 5]) > z + r) continue; g.moveTo(p[i], p[i + 2]); g.lineTo(p[i + 3], p[i + 5]); } };
  const wege = (gut, breite) => { for (const [c] of T) for (const n of c.nav) if (gut(n)) { g.beginPath(); linie(n.pts); g.lineWidth = breite(n); g.stroke(); } };
  for (let f = 0; f < FARBE.length; f++) {
    if (f == 9) { g.strokeStyle = GLEIS; g.beginPath(); for (const [c] of T) for (const n of c.nav) if (n.c == 'T' && !n.el) linie(n.pts); g.lineWidth = Math.max(.7, 1.1 * px); g.stroke(); }
    let n = 0; const fuelle = () => { if (n) { g.fillStyle = FARBE[f]; g.fill(); if (px < 1 || f > 5) { g.strokeStyle = f == 9 ? RAND : FARBE[f]; g.lineWidth = f == 9 ? .7 * px : .6 * px; g.stroke(); } } n = 0; g.beginPath(); }; fuelle(); // der feine Rand schließt die Fugen zwischen Nachbarflächen
    for (const t of T) {
      const c = t[0], K = c.karte, k = K.k, b = K.b, p = K.p, ox = c.cx * S, oz = c.cz * S, X0 = (x - r - ox) * FEIN, X1 = (x + r - ox) * FEIN, Z0 = (z - r - oz) * FEIN, Z1 = (z + r - oz) * FEIN, MX = (x - ox) * FEIN, MZ = (z - oz) * FEIN, RR = (r * FEIN) ** 2, MIN = 2.5 * px * FEIN; let i = t[1];
      for (; i < k.length && (k[i] & 15) == f; i++) { const q = i * 4; if (b[q] > X1 || b[q + 2] < X0 || b[q + 1] > Z1 || b[q + 3] < Z0 || b[q + 2] - b[q] < MIN && b[q + 3] - b[q + 1] < MIN) continue; const ex = Math.max(b[q] - MX, 0, MX - b[q + 2]), ez = Math.max(b[q + 1] - MZ, 0, MZ - b[q + 3]); if (ex * ex + ez * ez > RR) continue; n++; const e = K.a[i + 1]; let j = K.a[i]; g.moveTo(ox + p[j] / FEIN, oz + p[j + 1] / FEIN); for (j += 2; j < e; j += 2) g.lineTo(ox + p[j] / FEIN, oz + p[j + 1] / FEIN); g.closePath(); if ((viel += (e - K.a[i]) / 2) > PORTION && !(k[i + 1] & 16)) { viel = 0; fuelle(); yield; } }
      t[1] = i;
    }
    fuelle();
  }
  const hoch = n => n.el && n.c != 'T'; g.lineCap = 'butt'; g.strokeStyle = '#a9a59b'; wege(hoch, n => n.w + 2.4 * px); g.strokeStyle = FARBE[8]; wege(hoch, n => n.w); // Brücken liegen über allem
}
/** Hält die Umgebung fertig gezeichnet bereit (Norden oben) und dreht sie nur noch. bild() erwartet eine Zeichenfläche in Metern der Welt */
export class Karte {
  constructor() { this.vorn = null; this.frei = null; this.neu = null; }
  bild(g, live, x, z, r, px) {
    let stand = 0; for (const c of live.values()) if (c.karte) stand += c.cx * 7 + c.cz * 131 + 1009; const V = this.vorn, weg = V ? Math.hypot(x - V.x, z - V.z) : 1e9, R = r * 1.28, m = px / 1.2, passt = V && weg + r < V.r * 1.02 && px < V.px * 1.5;
    if (!this.neu && (!passt || weg > r * .1 || stand != V.stand || px < V.px * .87 || px > V.px * 1.15)) {
      const n = Math.ceil(2 * R / m), cv = this.frei || document.createElement('canvas'); this.frei = null; if (Math.abs(cv.width - n) > 2) cv.width = cv.height = n;
      const t = cv.getContext('2d'), k = cv.width / (2 * R); t.setTransform(1, 0, 0, 1, 0, 0); t.fillStyle = GRUND; t.fillRect(0, 0, n + 2, n + 2); t.setTransform(k, 0, 0, k, (R - x) * k, (R - z) * k); this.neu = { cv, x, z, r: R, px, stand, lauf: male(t, live, x, z, R, 1 / k) };
    }
    const N = this.neu; if (N) { let fertig; do fertig = N.lauf.next().done; while (!fertig && !passt); if (fertig) { N.lauf = null; this.frei = V?.cv || null; this.vorn = N; this.neu = null; } }
    const F = this.vorn; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(F.cv, F.x - F.r, F.z - F.r, 2 * F.r, 2 * F.r); return !!this.neu;
  }
}
export { GRUND };
