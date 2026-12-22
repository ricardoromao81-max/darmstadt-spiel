// Feines Höhenraster (2 m) für Zellen, in denen das 10 m Raster die Straße verfehlt. Je Zelle 6 mal 6 Abweichungen in 1/50 m, Quelle DGM1 der HVBG
export function feinAt(I, o, f, h) { f *= 5; h *= 5; const i = Math.min(4, f | 0), j = Math.min(4, h | 0), a = f - i, b = h - j, k = o + j * 6 + i, A = I[k], D = I[k + 7]; return (a > b ? A + (I[k + 1] - A) * a + (D - I[k + 1]) * b : A + (I[k + 6] - A) * b + (D - I[k + 6]) * a) / 50; }
export async function feinLaden(T) {
  T.F = new Map(); T.I = new Int16Array(0);
  try {
    const d = await fetch('data/fein.json').then(r => r.ok ? r.json() : null); if (!d) return; const n = d.k.length, s = atob(d.d), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); const D = new Int16Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), I = new Int16Array(n * 36);
    for (let c = 0, k = 0; c < n; c++) { T.F.set(k += d.k[c], c * 36); for (let i = 0, v = 0; i < 36; i++) I[c * 36 + i] = v += D[i * n + c]; } T.I = I;
  } catch (e) { console.error('Feine Höhen', e); }
}
