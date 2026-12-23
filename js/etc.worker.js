// Packt Bilder in ETC2 (RGB, 4 Bit je Bildpunkt), ein Achtel des Speichers von RGBA. Läuft nebenher und stört die Fahrt nicht
const TAB = new Int16Array([2, 8, 5, 17, 9, 29, 13, 42, 18, 60, 24, 80, 33, 106, 47, 183]), k8 = v => v < 0 ? 0 : v > 255 ? 255 : v;
const R = new Float32Array(16), G = new Float32Array(16), B = new Float32Array(16), P = new Float32Array(8), I = new Uint8Array(8), BI = new Uint8Array(8), idx = new Uint8Array(16), best = new Uint8Array(16);
// Bildpunkte (zählen spaltenweise) der beiden Hälften, ohne und mit Drehung
const TEIL = [[[0, 1, 2, 3, 4, 5, 6, 7], [8, 9, 10, 11, 12, 13, 14, 15]], [[0, 1, 4, 5, 8, 9, 12, 13], [2, 3, 6, 7, 10, 11, 14, 15]]];
let tab = 0; // gewählte Tabelle der letzten Hälfte
function haelfte(T, r, g, b) {
  let fest = 0; for (let i = 0; i < 8; i++) { const j = T[i], x = R[j] - r, y = G[j] - g, z = B[j] - b, p = (x + y + z) / 3; P[i] = p; fest += x * x + y * y + z * z - 3 * p * p; }
  let bE = 1e12; for (let t = 0; t < 8; t++) { const a = TAB[t * 2], c = TAB[t * 2 + 1], m = (a + c) / 2; let e = 0; for (let i = 0; i < 8 && e < bE; i++) { const p = P[i], n = p < 0, q = n ? -p : p, gr = q > m, d = q - (gr ? c : a); e += d * d; I[i] = (n ? 2 : 0) | (gr ? 1 : 0); } if (e < bE) { bE = e; tab = t; BI.set(I); } }
  for (let i = 0; i < 8; i++) idx[T[i]] = BI[i]; return fest + 3 * bE;
}
function block(out, o) {
  let bE = 1e12, h0 = 0, h1 = 0, h2 = 0, h3 = 0;
  for (let f = 0; f < 2; f++) {
    const m = [0, 0, 0, 0, 0, 0]; for (let s = 0; s < 2; s++) { const T = TEIL[f][s]; for (let i = 0; i < 8; i++) { const j = T[i]; m[s * 3] += R[j]; m[s * 3 + 1] += G[j]; m[s * 3 + 2] += B[j]; } } for (let i = 0; i < 6; i++) m[i] /= 8;
    const q = m.map(v => Math.round(v * 31 / 255)); let diff = true; for (let i = 0; i < 3; i++) { const d = q[i + 3] - q[i]; if (d < -4 || d > 3) diff = false; }
    const v = diff ? q.map(x => x << 3 | x >> 2) : m.map(x => Math.round(x / 17) * 17); let e = haelfte(TEIL[f][0], v[0], v[1], v[2]); const t0 = tab; if (e >= bE) continue; e += haelfte(TEIL[f][1], v[3], v[4], v[5]); if (e >= bE) continue; bE = e; best.set(idx);
    if (diff) { h0 = q[0] << 3 | (q[3] - q[0]) & 7; h1 = q[1] << 3 | (q[4] - q[1]) & 7; h2 = q[2] << 3 | (q[5] - q[2]) & 7; } else { h0 = v[0] / 17 << 4 | v[3] / 17; h1 = v[1] / 17 << 4 | v[4] / 17; h2 = v[2] / 17 << 4 | v[5] / 17; }
    h3 = t0 << 5 | tab << 2 | (diff ? 2 : 0) | f;
  }
  let hi = 0, lo = 0; for (let i = 0; i < 16; i++) { hi |= (best[i] >> 1) << i; lo |= (best[i] & 1) << i; }
  out[o] = h0; out[o + 1] = h1; out[o + 2] = h2; out[o + 3] = h3; out[o + 4] = hi >> 8; out[o + 5] = hi & 255; out[o + 6] = lo >> 8; out[o + 7] = lo & 255;
}
// Deckkraft (EAC): Grundwert, Faktor und Tabelle je Block, 3 Bit je Bildpunkt
const AT = [[2, 5, 8, 14], [2, 6, 9, 12], [1, 4, 7, 12], [1, 3, 5, 12], [2, 5, 7, 11], [2, 6, 8, 10], [3, 6, 7, 10], [2, 4, 7, 10], [1, 5, 7, 9], [1, 4, 7, 9], [1, 3, 7, 9], [1, 4, 6, 9], [2, 3, 6, 9], [0, 1, 2, 9], [3, 5, 7, 8], [2, 4, 6, 8]].map((a, t) => t == 13 ? [-1, -2, -3, -10, 0, 1, 2, 9] : [...a.map(v => -v - 1), ...a]);
const A = new Uint8Array(16), AI = new Uint8Array(16), AB = new Uint8Array(16);
function deck(out, o) {
  let lo = 255, hi = 0; for (const a of A) { if (a < lo) lo = a; if (a > hi) hi = a; }
  let bE = 1e12, bb = lo, bm = 1, bt = 13; if (lo == hi) { AB.fill(4); bE = 0; }
  else for (let t = 0; t < 16 && bE > 0; t++) { const T = AT[t], sp = T[7] - T[3]; const m0 = Math.max(1, Math.min(15, Math.round((hi - lo) / sp))); for (const m of m0 < 15 ? [m0, m0 + 1] : [m0]) { const b = k8(Math.round((lo + hi) / 2 - (T[7] + T[3]) / 2 * m)); let e = 0; for (let i = 0; i < 16 && e < bE; i++) { let q = 1e9; for (let k = 0; k < 8; k++) { const d = Math.abs(k8(b + T[k] * m) - A[i]); if (d < q) { q = d; AI[i] = k; } } e += q * q; } if (e < bE) { bE = e; bb = b; bm = m; bt = t; AB.set(AI); } } }
  out[o] = bb; out[o + 1] = bm << 4 | bt; let v = 0, n = 0, p = o + 2; for (let i = 0; i < 16; i++) { v = v << 3 | AB[i]; n += 3; while (n >= 8) { n -= 8; out[p++] = v >> n & 255; } }
}
export function packen(d, w, h, alpha) {
  if (alpha) { const W = w + 3 >> 2, H = h + 3 >> 2, out = new Uint8Array(W * H * 16); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const p = (Math.min(h - 1, y * 4 + j) * w + Math.min(w - 1, x * 4 + i)) * 4, k = i * 4 + j; R[k] = d[p]; G[k] = d[p + 1]; B[k] = d[p + 2]; A[k] = d[p + 3]; } const o = (y * W + x) * 16; deck(out, o); block(out, o + 8); } return out; }
  const W = w + 3 >> 2, H = h + 3 >> 2, out = new Uint8Array(W * H * 8);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const p = (Math.min(h - 1, y * 4 + j) * w + Math.min(w - 1, x * 4 + i)) * 4, k = i * 4 + j; R[k] = d[p]; G[k] = d[p + 1]; B[k] = d[p + 2]; } block(out, (y * W + x) * 8); }
  return out;
}
const frei = a => { try { a?.buffer.transfer?.(0); } catch { } }; // gibt die Daten sofort frei
// nächste Verkleinerung, je vier Bildpunkte gemittelt
function halb(d, w, h) { const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), o = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const x0 = Math.min(w - 1, x * 2), x1 = Math.min(w - 1, x * 2 + 1), y0 = Math.min(h - 1, y * 2) * w, y1 = Math.min(h - 1, y * 2 + 1) * w, q = (y * W + x) * 4; for (let c = 0; c < 4; c++) o[q + c] = d[(y0 + x0) * 4 + c] + d[(y0 + x1) * 4 + c] + d[(y1 + x0) * 4 + c] + d[(y1 + x1) * 4 + c] + 2 >> 2; } frei(d); return [o, W, H]; }
let cv = null, cx = null;
if (self.document === undefined) self.onmessage = async e => {
  const { id, blob, w, h, roh, kopf, alpha, stufen = 99, ab = 0 } = e.data; try {
    if (roh) { // fertige Bildpunkte. kopf: Zeilen umdrehen, stufen: so viele Verkleinerungen, dann den Rest unverpackt zurück, ab: erste gepackte Stufe
      let d = new Uint8ClampedArray(roh), W = w, H = h; if (kopf) { const z = new Uint8ClampedArray(d.length), l = w * 4; for (let y = 0; y < h; y++) z.set(d.subarray(y * l, y * l + l), (h - 1 - y) * l); frei(d); d = z; }
      const M = []; for (let s = 0; ; s++) { if (s == stufen) { self.postMessage({ id, M, rest: { data: d, width: W, height: H } }, [...M.map(m => m.data.buffer), d.buffer]); return; } if (s >= ab) M.push({ data: packen(d, W, H, alpha), width: W, height: H }); if (W == 1 && H == 1) break; [d, W, H] = halb(d, W, H); }
      self.postMessage({ id, M }, M.map(m => m.data.buffer)); return;
    }
    const b = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); cv ??= new OffscreenCanvas(w, h); if (cv.width != w || cv.height != h) { cv.width = w; cv.height = h; } cx ??= cv.getContext('2d', { willReadFrequently: true }); cx.imageSmoothingQuality = 'high'; cx.drawImage(b, 0, 0, w, h); b.close();
    let d = cx.getImageData(0, 0, w, h).data, W = w, H = h; cv.width = cv.height = 4; const M = []; for (;;) { M.push({ data: packen(d, W, H), width: W, height: H }); if (W == 1 && H == 1) break; [d, W, H] = halb(d, W, H); }
    self.postMessage({ id, M }, M.map(m => m.data.buffer));
  } catch (err) { self.postMessage({ id, fehler: String(err && err.message || err) }); }
};
