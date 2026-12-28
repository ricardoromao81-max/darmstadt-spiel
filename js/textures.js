// Lädt die vorbereiteten Oberflächen (tex/*.webp) in Texturarrays: g Boden, f Fassaden, d Wand- und Dachmaterial
import * as THREE from 'three'; import { Lagen, quelle, verfaelscht } from './lagen.js';
// Meter je Kachel
export const GSCALE = [2.8, 2.6, 1.8, 1.5, 1.6, 2.2, 1.9, 3.6, 6, 3.5, 2.4, 1.6, 2.5, 2.8, 3, 3.1, 5, 5, 4];
const GR = [.95, .88, .82, .72, .93, .96, .96, .97, .05, .97, .95, .9, .84, .95, .85, .95, .93, .9, .85];
const cv = typeof OffscreenCanvas != 'undefined' ? new OffscreenCanvas(4, 4) : document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
async function hole(name, N) { /* gleiche Karten */ if (N > 256 && /^f(13|15|16|17|18|20|22|23)m$/.test(name)) name = 'f8m'; const r = await fetch(`tex/${N <= 256 ? 's/' : N <= 512 ? 'k/' : ''}${name}.webp`); if (!r.ok) throw Error('Textur ' + name + ': ' + r.status); const b = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); return b; }
async function px(name, N) { const b = await hole(name, N); if (cv.width != N) cv.width = cv.height = N; cx.imageSmoothingQuality = 'high'; cx.drawImage(b, 0, 0, N, N); b.close(); return cx.getImageData(0, 0, N, N).data; }
function arr(data, N, n, srgb, renderer) { const t = new THREE.DataArrayTexture(data, N, N, n); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; }; return t; }
async function pool(jobs, k, prog) { let i = 0, d = 0; await Promise.all(Array.from({ length: k }, async () => { while (i < jobs.length) { const j = jobs[i++]; await j(); prog(++d / jobs.length); } })); }
// Scharfe Farben für die sparsame Stufe nachladen, ein Bild nach dem anderen. h: Höhen der Fassaden aus der kleinen Fassung (256), hier auf 512 gemittelt
export async function scharf(renderer, kind, n, h) {
  if (verfaelscht()) { const G = new Lagen(renderer, 512, 512, n, true); for (let l = 0; l < n; l++) { const a = await karte(kind + l + 'c', 512, true); G.male(l, { a, stapel: h || null }, h ? 'c=vec4(texture(a,uv).rgb,textureLod(stapel,vec3(uv,lage),0.).a);' : 'c=vec4(texture(a,uv).rgb,1.);'); ab(a); await new Promise(r => setTimeout(r, 40)); } return G.fertig(); }
  const N = 512, F = N * N * 4, A = new Uint8Array(F * n), W = 256, w = i => i & W - 1;
  for (let l = 0; l < n; l++) {
    const c = await px(kind + l + 'c', N), H = h && h.subarray(l * W * W, (l + 1) * W * W);
    for (let y = 0, i = 3; y < N; y++) { const u = w(y - 1 >> 1) * W, v = w((y - 1 >> 1) + 1) * W, q = y & 1 ? .25 : .75; for (let x = 0; x < N; x++, i += 4) { if (!H) { c[i] = 255; continue; } const a = w(x - 1 >> 1), b = w((x - 1 >> 1) + 1), p = x & 1 ? .25 : .75; c[i] = (H[u + a] * (1 - p) + H[u + b] * p) * (1 - q) + (H[v + a] * (1 - p) + H[v + b] * p) * q; } }
    A.set(c, l * F); await new Promise(r => setTimeout(r, 40));
  }
  const t = arr(A, N, n, true, renderer); t.anisotropy = 4; renderer.initTexture(t); return t;
}
// a: Farbe + Höhe, b: Normale xy + zwei Masken
const karte = async (n, N, srgb) => quelle(await hole(n, N), srgb, true), ab = t => { t.dispose(); t.image.close?.(); };
export async function loadArray(renderer, kind, n, N, prog) {
  if (verfaelscht()) { // ohne Zurücklesen: jede Lage auf der Grafikkarte zusammensetzen
    const f = kind == 'f', A = new Lagen(renderer, N, N, n, true), B = new Lagen(renderer, N, N, n, false, 2); await pool(Array.from({ length: n }, (_, l) => async () => { const [c, m, k] = await Promise.all([karte(kind + l + 'c', N, true), karte(kind + l + 'n', N), f ? karte(kind + l + 'm', N) : null]);
      A.male(l, { a: c, b: m }, f ? 'c=vec4(texture(a,uv).rgb,texture(b,uv).b);' : 'c=vec4(texture(a,uv).rgb,1.);'); B.male(l, { a: m, b: k, wert: kind == 'g' ? GR[l] : 0 }, f ? 'c=vec4(texture(a,uv).rg,texture(b,uv).rg);' : 'c=vec4(texture(a,uv).rg,wert,texture(a,uv).b);'); for (const t of [c, m, k]) t && ab(t); }), N <= 256 ? 2 : 4, prog);
    const o = { map: A.fertig(), nrm: B.fertig() }; if (f && N <= 256) o.h = o.map; return o;
  }
  const A = new Uint8Array(N * N * 4 * n), B = new Uint8Array(N * N * 4 * n), J = [], M = N * N;
  for (let l = 0; l < n; l++) { const o = l * M * 4; J.push(async () => { const c = await px(kind + l + 'c', N); for (let i = 0; i < M * 4; i += 4) { A[o + i] = c[i]; A[o + i + 1] = c[i + 1]; A[o + i + 2] = c[i + 2]; if (kind != 'f') A[o + i + 3] = 255; } c.buffer.transfer?.(0); }); J.push(async () => { const c = await px(kind + l + 'n', N), r = kind == 'g' ? GR[l] * 255 : 0; for (let i = 0; i < M * 4; i += 4) { B[o + i] = c[i]; B[o + i + 1] = c[i + 1]; if (kind == 'f') A[o + i + 3] = c[i + 2]; else { B[o + i + 2] = r; B[o + i + 3] = c[i + 2]; } } c.buffer.transfer?.(0); }); if (kind == 'f') J.push(async () => { const c = await px(kind + l + 'm', N); for (let i = 0; i < M * 4; i += 4) { B[o + i + 2] = c[i]; B[o + i + 3] = c[i + 1]; } c.buffer.transfer?.(0); }); }
  await pool(J, N <= 256 ? 3 : 8, prog); const o = { map: arr(A, N, n, true, renderer), nrm: arr(B, N, n, false, renderer) }; if (N <= 512) { o.map.anisotropy = 4; o.nrm.anisotropy = 2; } if (N <= 256) { if (kind == 'f') { o.h = new Uint8Array(M * n); for (let i = 0; i < o.h.length; i++) o.h[i] = A[i * 4 + 3]; } for (const t of [o.map, o.nrm]) renderer.initTexture(t); A.buffer.transfer?.(0); B.buffer.transfer?.(0); /* liegt jetzt auf der Grafikkarte */ } return o;
}
