// Feines Höhenraster (2 m) für Zellen, in denen das 10 m Raster die Straße verfehlt. Je Zelle 6 mal 6 Abweichungen in 1/50 m, Quelle DGM1 der HVBG
export function feinAt(I, o, f, h) { f *= 5; h *= 5; const i = Math.min(4, f | 0), j = Math.min(4, h | 0), a = f - i, b = h - j, k = o + j * 6 + i, A = I[k], D = I[k + 7]; return (a > b ? A + (I[k + 1] - A) * a + (D - I[k + 1]) * b : A + (I[k + 6] - A) * b + (D - I[k + 6]) * a) / 50; }
export async function feinLaden(T) {
  T.F = new Map(); T.I = new Int16Array(0); T.M = new Map(); T.N = new Int32Array(0);
  try {
    const d = await fetch('data/fein.json').then(r => r.ok ? r.json() : null); if (!d) return; const n = d.k.length, s = atob(d.d), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); const D = new Int16Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), I = new Int16Array(n * 36);
    for (let c = 0, k = 0; c < n; c++) { T.F.set(k += d.k[c], c * 36); for (let i = 0, v = 0; i < 36; i++) I[c * 36 + i] = v += D[i * n + c]; } T.I = I;
    if (d.mk) { const s = atob(d.mk), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); const N = T.N = new Int32Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), L = new Map(); // Boden hinter Stützmauern: je Stück zwei Querschnitte zu drei Punkten x z in 1/20 m, y in 1/50 m
      for (let o = 0; o < N.length; o += 18) { let a = 1e9, c = -1e9, e = 1e9, f = -1e9; for (let i = o; i < o + 18; i += 3) { a = Math.min(a, N[i]); c = Math.max(c, N[i]); e = Math.min(e, N[i + 1]); f = Math.max(f, N[i + 1]); } const z = (v, w) => Math.floor((v / 20 - w) / T.g); for (let j = z(e, T.z0); j <= z(f, T.z0); j++) for (let i = z(a, T.x0); i <= z(c, T.x0); i++) { const k = j * T.nx + i; L.has(k) ? L.get(k).push(o) : L.set(k, [o]); } } T.M = L; }
  } catch (e) { console.error('Feine Höhen', e); }
}
// Höhe des Bodens hinter einer Stützmauer (Paket mauern), sonst h
export function deckAt(T, k, x, z, h) {
  const L = T.M && T.M.get(k); if (!L) return h; const N = T.N; x *= 20; z *= 20;
  for (const o of L) for (let t = 0; t < 4; t++) { const s = t >> 1, a = o + s * 3, b = o + 9 + (s + 1) * 3 - (t & 1 ? 0 : 3), c = t & 1 ? a + 3 : o + 9 + (s + 1) * 3, X = N[a], Z = N[a + 1], ux = N[b] - X, uz = N[b + 1] - Z, vx = N[c] - X, vz = N[c + 1] - Z, D = ux * vz - uz * vx; if (!D) continue; const p = ((x - X) * vz - (z - Z) * vx) / D, q = ((z - Z) * ux - (x - X) * uz) / D; if (p < -.001 || q < -.001 || p + q > 1.001) continue; h = Math.max(h, (N[a + 2] + (N[b + 2] - N[a + 2]) * p + (N[c + 2] - N[a + 2]) * q) / 50); }
  return h;
}
