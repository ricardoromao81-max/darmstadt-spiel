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
export function packen(d, w, h) {
  const W = w + 3 >> 2, H = h + 3 >> 2, out = new Uint8Array(W * H * 8);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const p = (Math.min(h - 1, y * 4 + j) * w + Math.min(w - 1, x * 4 + i)) * 4, k = i * 4 + j; R[k] = d[p]; G[k] = d[p + 1]; B[k] = d[p + 2]; } block(out, (y * W + x) * 8); }
  return out;
}
// nächste Verkleinerung, je vier Bildpunkte gemittelt
function halb(d, w, h) { const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), o = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const x0 = Math.min(w - 1, x * 2), x1 = Math.min(w - 1, x * 2 + 1), y0 = Math.min(h - 1, y * 2) * w, y1 = Math.min(h - 1, y * 2 + 1) * w, q = (y * W + x) * 4; for (let c = 0; c < 3; c++) o[q + c] = d[(y0 + x0) * 4 + c] + d[(y0 + x1) * 4 + c] + d[(y1 + x0) * 4 + c] + d[(y1 + x1) * 4 + c] + 2 >> 2; o[q + 3] = 255; } return [o, W, H]; }
let cv = null, cx = null;
if (self.document === undefined) self.onmessage = async e => {
  const { id, blob, w, h } = e.data; try {
    const b = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); cv ??= new OffscreenCanvas(w, h); if (cv.width != w || cv.height != h) { cv.width = w; cv.height = h; } cx ??= cv.getContext('2d', { willReadFrequently: true }); cx.imageSmoothingQuality = 'high'; cx.drawImage(b, 0, 0, w, h); b.close();
    let d = cx.getImageData(0, 0, w, h).data, W = w, H = h; cv.width = cv.height = 4; const M = []; for (;;) { M.push({ data: packen(d, W, H), width: W, height: H }); if (W == 1 && H == 1) break; [d, W, H] = halb(d, W, H); }
    self.postMessage({ id, M }, M.map(m => m.data.buffer));
  } catch (err) { self.postMessage({ id, fehler: String(err && err.message || err) }); }
};
