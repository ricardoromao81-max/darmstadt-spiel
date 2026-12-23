// Minikarte aus den Umrissen der Kacheln, große Karte aus data/karte.json. umriss() läuft im Worker, der Rest auf der Seite.
// Die Umrisse werden für die Umgebung in der Auflösung des Bildschirms gezeichnet, häppchenweise neu, sobald man weiterkommt.
const S = 500, Q = 20, FEIN = 32, HAUS = 11; // Kachel in m, Schritte je m in den Daten, Schritte je m in der Minikarte
// Zeichenklassen von unten nach oben: 0 Grün, 1 Wald, 2 Acker, 3 Sand, 4 Kies und Erde, 5 Wasser, 6 Gehweg, 7 Platz, 8 Straße, 9 Hauptstraße, 10 Gleis, 11 Gebäude (9 und 10 nur in der großen Karte)
const FARBE = ['#c3dba4', '#a5c98b', '#e3dbb0', '#efe3b8', '#ddd0b4', '#8dc3e6', '#dcd9d2', '#ebdcc6', '#ffffff', '#fbdf98', '#8b8f99', '#c39c86'], GRUND = '#eee9df', RAND = '#a9826e', GLEIS = FARBE[10];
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
/** Umrisse einer Kachel: k Klasse (16 dazu: Loch der Fläche davor), a erster Punkt, b Rahmen je Ring, p Punkte ab der Kachelecke, f Schritte je m */
export function umriss(d) {
  const L = FARBE.map(() => []);
  const ring = (k, r, loch, tol, min) => { const a = flaeche(r); if (Math.abs(a) < min) return false; const s = glatt(r, tol); if (s.length < 6) return false; if (a < 0 !== loch) { for (let i = 0, j = s.length - 2; i < j; i += 2, j -= 2) { [s[i], s[j]] = [s[j], s[i]]; [s[i + 1], s[j + 1]] = [s[j + 1], s[i + 1]]; } } s.loch = loch; L[k].push(s); return true; };
  for (const g of d.g) { const k = KLASSE[g[0]] ?? -1; if (k < 0) continue; for (let i = 2; i < g.length; i++) g[i].forEach((r, j) => ring(k, r.map(v => v / Q), j > 0, .3, 4)); }
  for (const b of d.b) { if (b.s == 15 || b.u) continue; if (b.F) for (const f of b.F) ring(HAUS, f.flatMap(i => [(b.x + b.v[i * 3]) / 10, (b.z + b.v[i * 3 + 1]) / 10]), false, .4, 6); else if (!b.b) b.r.forEach((r, j) => ring(HAUS, r.map(v => v / Q), j > 0, .4, 6)); }
  for (const r of d.xb || []) ring(HAUS, r.map(v => v / Q), false, .3, 6);
  let n = 0, m = 0; for (const l of L) for (const r of l) { n++; m += r.length; }
  const k = new Uint8Array(n), a = new Uint32Array(n + 1), b = new Int16Array(n * 4), p = new Int16Array(m); let i = 0, o = 0;
  const gz = v => Math.max(-32000, Math.min(32000, Math.round(v * FEIN)));
  L.forEach((l, c) => { for (const r of l) { k[i] = c | (r.loch ? 16 : 0); a[i] = o; let x0 = 32767, z0 = 32767, x1 = -32768, z1 = -32768; for (let j = 0; j < r.length; j += 2) { const x = p[o++] = gz(r[j]), z = p[o++] = gz(r[j + 1]); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } b.set([x0, z0, x1, z1], i * 4); i++; } }); a[n] = o;
  return { k, a, b, p, f: FEIN };
}

const PORTION = 1200; // Punkte je Schritt, damit kein Bild der Fahrt darauf wartet
/** Zeichnet alles im Rechteck mit den halben Seiten r und h (m) um x, z, ohne h im Umkreis r. Die Zeichenfläche steht schon in Metern der Welt, px ist die Größe eines Bildpunkts in m */
function* male(g, live, x, z, r, px, h = 0, portion = PORTION) {
  const kreis = !h; h ||= r;
  const T = []; for (const c of live.values()) if (c.karte && c.cx * S < x + r + 60 && c.cx * S + S > x - r - 60 && c.cz * S < z + h + 60 && c.cz * S + S > z - h - 60) T.push([c, 0]);
  let viel = 0; g.lineJoin = 'round'; g.lineCap = 'round';
  const linie = p => { for (let i = 0; i + 5 < p.length; i += 3) { if (Math.max(p[i], p[i + 3]) < x - r || Math.min(p[i], p[i + 3]) > x + r || Math.max(p[i + 2], p[i + 5]) < z - h || Math.min(p[i + 2], p[i + 5]) > z + h) continue; g.moveTo(p[i], p[i + 2]); g.lineTo(p[i + 3], p[i + 5]); } };
  const wege = (gut, breite) => { for (const [c] of T) for (const n of c.nav) if (gut(n)) { g.beginPath(); linie(n.pts); g.lineWidth = breite(n); g.stroke(); } };
  for (let f = 0; f < FARBE.length; f++) {
    if (f == HAUS) { g.strokeStyle = GLEIS; g.beginPath(); for (const [c] of T) for (const n of c.nav) if (n.c == 'T' && !n.el) linie(n.pts); g.lineWidth = Math.max(.7, 1.1 * px); g.stroke(); }
    let n = 0; const fuelle = () => { if (n) { g.fillStyle = FARBE[f]; g.fill(); if (px < 1 || f > 5 && px < 6) { g.strokeStyle = f == HAUS ? RAND : FARBE[f]; g.lineWidth = f == HAUS ? .7 * px : .6 * px; g.stroke(); } } n = 0; g.beginPath(); }; fuelle(); // der feine Rand schließt die Fugen zwischen Nachbarflächen
    for (const t of T) {
      const c = t[0], K = c.karte, F = K.f, k = K.k, b = K.b, p = K.p, ox = c.cx * S, oz = c.cz * S, X0 = (x - r - ox) * F, X1 = (x + r - ox) * F, Z0 = (z - h - oz) * F, Z1 = (z + h - oz) * F, MX = (x - ox) * F, MZ = (z - oz) * F, RR = (r * F) ** 2, MIN = 2.5 * px * F; let i = t[1];
      for (; i < k.length && (k[i] & 15) == f; i++) { const q = i * 4; if (b[q] > X1 || b[q + 2] < X0 || b[q + 1] > Z1 || b[q + 3] < Z0 || b[q + 2] - b[q] < MIN && b[q + 3] - b[q + 1] < MIN) continue; const ex = Math.max(b[q] - MX, 0, MX - b[q + 2]), ez = Math.max(b[q + 1] - MZ, 0, MZ - b[q + 3]); if (kreis && ex * ex + ez * ez > RR) continue; n++; const e = K.a[i + 1]; let j = K.a[i]; g.moveTo(ox + p[j] / F, oz + p[j + 1] / F); for (j += 2; j < e; j += 2) g.lineTo(ox + p[j] / F, oz + p[j + 1] / F); g.closePath(); if ((viel += (e - K.a[i]) / 2) > portion && !(k[i + 1] & 16)) { viel = 0; fuelle(); yield; } }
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
// Gerade Straßenstücke mit Namen aus dem Wegenetz, längste zuerst: [x0, z0, x1, z1, Name]
function zuege(R) {
  const an = new Map(), J = []; for (const e of R.e) { if (!(e[3] >= 0) || !R.names[e[3]]) continue; const q = { a: e[0], b: e[1], n: e[3] }; J.push(q); for (const k of [e[0], e[1]]) { const s = k + '_' + e[3]; (an.get(s) || an.set(s, []).get(s)).push(q); } }
  const X = k => R.n[k * 2], Z = k => R.n[k * 2 + 1], o = [];
  for (const q of J) { // von jeder Kante aus nach beiden Seiten geradeaus weiter
    if (q.weg) continue; q.weg = true; let a = q.a, b = q.b; const dx = X(b) - X(a), dz = Z(b) - Z(a), l = Math.hypot(dx, dz); if (l < 4) continue; const ux = dx / l, uz = dz / l;
    const weiter = (k, r) => { for (;;) { let f = null; for (const e of an.get(k + '_' + q.n)) { if (e.weg) continue; const m = e.a == k ? e.b : e.a, x = X(m) - X(k), z = Z(m) - Z(k), n = Math.hypot(x, z) || 1; if ((x * ux + z * uz) * r / n > .985) { f = [e, m]; break; } } if (!f) return k; f[0].weg = true; k = f[1]; } };
    b = weiter(b, 1); a = weiter(a, -1); const L = Math.hypot(X(b) - X(a), Z(b) - Z(a)); if (L > 45) o.push([X(a), Z(a), X(b), Z(b), R.names[q.n], L]);
  }
  return o.sort((a, b) => b[5] - a[5]);
}
/** Große Karte: ganze Stadt aus data/karte.json, beim Schieben und Zoomen steht das alte Bild, bis das neue in Portionen fertig ist */
export class Stadtkarte {
  constructor(neu) { this.zeig = neu; this.vorn = this.lauf = this.K = null; } // zeig: zeichnet die Karte noch einmal
  async laden() {
    if (this.K || this.holt) return; this.holt = true;
    try {
      const u = await fetch('data/karte.json'); if (!u.ok) throw Error(u.status); const t = atob(await u.json()), G = new Uint8Array(t.length); for (let i = 0; i < G.length; i++) G[i] = t.charCodeAt(i); // Base64 wie data/r_*.json
      const B = await new Response(new Blob([G]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), [, nk, nr, np] = new Uint32Array(B, 0, 4), kopf = new Int16Array(B, 16, nk * 3); let o = 16 + nk * 6;
      const k = new Uint8Array(B, o, nr); o += nr; const V = new DataView(B), a = new Uint32Array(nr + 1), b = new Int16Array(nr * 4), p = new Int16Array(np * 2), ox = o + nr * 2, oz = ox + np * 2;
      for (let i = 0, j = 0; i < nr; i++) { let x = 0, z = 0, x0 = 32767, z0 = 32767, x1 = -32768, z1 = -32768; a[i] = j * 2; for (const e = j + V.getUint16(o + i * 2, true); j < e; j++) { p[j * 2] = x += V.getInt16(ox + j * 2, true); p[j * 2 + 1] = z += V.getInt16(oz + j * 2, true); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } b[i * 4] = x0; b[i * 4 + 1] = z0; b[i * 4 + 2] = x1; b[i * 4 + 3] = z1; a[i + 1] = j * 2; }
      const K = new Map(); for (let i = 0, r = 0; i < nk; i++) { const n = kopf[i * 3 + 2]; K.set(i, { cx: kopf[i * 3], cz: kopf[i * 3 + 1], nav: [], karte: { k: k.slice(r, r + n), a: a.subarray(r, r + n + 1), b: b.subarray(r * 4, (r + n) * 4), p, f: 2 } }); r += n; } this.K = K;
    } catch (e) { console.warn('Karte', e); } this.holt = false; if (this.K) this.zeig();
  }
  /** W, H Größe in Bildpunkten, x, z Mitte, s Bildpunkte je m */
  bild(g, W, H, x, z, s) {
    const V = this.vorn; g.fillStyle = GRUND; g.fillRect(0, 0, W, H); const los = F => { const k = s / F.s, w = F.cv.width * k, h = F.cv.height * k; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(F.cv, Math.round(W / 2 + (F.x - x) * s - w / 2), Math.round(H / 2 + (F.z - z) * s - h / 2), w, h); }; if (V) los(V); else if (this.lauf) los(this.lauf);
    if (!this.K || this.lauf || V && V.s == s && V.W == W && V.H == H && Math.abs(V.x - x) * s < W * .06 && Math.abs(V.z - z) * s < H * .06) return;
    const cv = document.createElement('canvas'), w = cv.width = Math.ceil(W * 1.2), h = cv.height = Math.ceil(H * 1.2), t = cv.getContext('2d'); t.fillStyle = GRUND; t.fillRect(0, 0, w, h); t.setTransform(s, 0, 0, s, w / 2 - x * s, h / 2 - z * s);
    const L = this.lauf = { cv, x, z, s, W, H }, m = male(t, this.K, x, z, w / 2 / s, 1 / s, h / 2 / s, 9000), weiter = () => { if (this.lauf !== L) return; if (m.next().done) { if (this.vorn) this.vorn.cv.width = this.vorn.cv.height = 0; this.vorn = L; this.lauf = null; } else requestAnimationFrame(weiter); if (!this.lauf || !this.vorn) this.zeig(); }; requestAnimationFrame(weiter);
  }
  /** Straßennamen entlang der Straße. R ist das Wegenetz, belegt sind schon vergebene Rechtecke [x, y, b, h], d Bildpunkte je Punkt */
  namen(g, R, W, H, x, z, s, d, belegt) {
    if (!R.n || s / d < .35) return; const L = this.zuege ||= zuege(R), mal = new Map(), gr = 11.5 * d; g.font = `600 ${gr}px Barlow,Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (const [x0, z0, x1, z1, name] of L) {
      let ax = (x0 - x) * s + W / 2, ay = (z0 - z) * s + H / 2, bx = (x1 - x) * s + W / 2, by = (z1 - z) * s + H / 2, u = 0, v = 1; const dx = bx - ax, dy = by - ay; let raus = false; // auf den Ausschnitt kürzen
      for (const [q, w] of [[-dx, ax - 8 * d], [dx, W - 8 * d - ax], [-dy, ay - 8 * d], [dy, H - 8 * d - ay]]) { if (!q) { if (w < 0) raus = true; continue; } const t = w / q; if (q < 0) u = Math.max(u, t); else v = Math.min(v, t); } if (raus || u >= v) continue;
      const lang = Math.hypot(dx, dy) * (v - u), b = g.measureText(name).width; if (lang < b + 6 * d) continue; const m = (u + v) / 2, mx = ax + dx * m, my = ay + dy * m, da = mal.get(name) || []; if (da.some(p => Math.hypot(p[0] - mx, p[1] - my) < 420 * d)) continue;
      const l = Math.hypot(dx, dy), k = dx < 0 ? -1 : 1, c = dx / l * k, e = dy / l * k, n = Math.max(1, Math.ceil(b / gr)), K = []; for (let i = 0; i <= n; i++) { const o = (i / n - .5) * b; K.push([mx + c * o - gr * .6, my + e * o - gr * .6, gr * 1.2, gr * 1.2]); }
      if (K.some(q => belegt.some(r => q[0] < r[0] + r[2] && r[0] < q[0] + q[2] && q[1] < r[1] + r[3] && r[1] < q[1] + q[3]))) continue; belegt.push(...K); da.push([mx, my]); mal.set(name, da);
      g.save(); g.translate(mx, my); g.rotate(Math.atan2(e, c)); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3 * d; g.strokeText(name, 0, 0); g.fillStyle = '#54504a'; g.fillText(name, 0, 0); g.restore();
    }
    g.textAlign = 'start';
  }
  /** Karte zu: Bilder freigeben, mit alles auch die Umrisse */
  frei(alles) { for (const c of [this.vorn?.cv, this.lauf?.cv]) if (c) c.width = c.height = 0; this.vorn = this.lauf = null; if (alles) this.K = this.zuege = null; }
}
export { GRUND };
