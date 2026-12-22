// Gepackte Texturen (ETC2) für die sparsame Stufe: ein Achtel des Grafikspeichers. Gepackt wird auf dem Gerät, es gibt keine zusätzlichen Dateien
import * as THREE from 'three';
let w = null, nr = 0; const offen = new Map();
export function etcGeht(renderer) { return typeof OffscreenCanvas != 'undefined' && typeof Worker != 'undefined' && renderer.extensions.has('WEBGL_compressed_texture_etc'); }
// Bild (Blob) auf w0 mal h0 bringen und packen, liefert alle Verkleinerungen
export function pack(blob, w0, h0) {
  if (!w) { w = new Worker(new URL('./etc.worker.js', import.meta.url), { type: 'module' }); w.onmessage = e => { const o = offen.get(e.data.id); offen.delete(e.data.id); if (o) e.data.fehler ? o[1](Error(e.data.fehler)) : o[0](e.data.M); }; w.onerror = e => { for (const o of offen.values()) o[1](Error(e.message || 'Packen')); offen.clear(); w = null; }; }
  return new Promise((a, b) => { offen.set(++nr, [a, b]); w.postMessage({ id: nr, blob, w: w0, h: h0 }); });
}
function fertig(t) { t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.anisotropy = 4; t.onUpdate = () => { for (const m of t.mipmaps) m.data = null; }; t.needsUpdate = true; return t; }
export function flach(M) { const t = new THREE.CompressedTexture(M, M[0].width, M[0].height, THREE.RGB_ETC2_Format); return fertig(t); }
// Stapel aus n Bildern, hole(l) liefert den Blob
export async function stapel(n, N, hole) {
  const L = []; for (let l = 0; l < n; l++) { const M = await pack(await hole(l), N, N); M.forEach((m, i) => { (L[i] ??= { data: new Uint8Array(m.data.length * n), width: m.width, height: m.height }).data.set(m.data, m.data.length * l); }); }
  const t = new THREE.CompressedArrayTexture(L, N, N, n, THREE.RGB_ETC2_Format); t.wrapS = t.wrapT = THREE.RepeatWrapping; return fertig(t);
}
