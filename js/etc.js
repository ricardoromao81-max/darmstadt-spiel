// Gepackte Texturen (ETC2) für die sparsame Stufe: ein Achtel des Grafikspeichers. Gepackt wird auf dem Gerät, es gibt keine zusätzlichen Dateien
import * as THREE from 'three'; import { verfaelscht } from './lagen.js';
const frei = a => { try { a?.buffer.transfer?.(0); } catch { } }; // gibt die Daten sofort frei
let w = null, nr = 0, ruhe = 0; const offen = new Map();
export function etcGeht(renderer) { return typeof OffscreenCanvas != 'undefined' && typeof Worker != 'undefined' && renderer.extensions.has('WEBGL_compressed_texture_etc') && !verfaelscht(); /* gepackt wird aus zurückgelesenen Farben */ }
// Bild (Blob) auf w0 mal h0 bringen und packen, liefert alle Verkleinerungen
export const pack = (blob, w0, h0) => sende({ blob, w: w0, h: h0 }).then(d => d.M);
function sende(o, buf = []) {
  clearTimeout(ruhe); // nach zweieinhalb Sekunden ohne Arbeit beenden, das gibt den Speicher frei
  if (!w) { w = new Worker(new URL('./etc.worker.js', import.meta.url), { type: 'module' }); w.onmessage = e => { const o = offen.get(e.data.id); offen.delete(e.data.id); if (o) e.data.fehler ? o[1](Error(e.data.fehler)) : o[0](e.data); if (!offen.size) { clearTimeout(ruhe); ruhe = setTimeout(() => { if (!offen.size && w) { w.terminate(); w = null; } }, 2500); } }; w.onerror = e => { for (const o of offen.values()) o[1](Error(e.message || 'Packen')); offen.clear(); w = null; }; }
  return new Promise((a, b) => { offen.set(++nr, [a, b]); w.postMessage({ id: nr, ...o }, buf); });
}
function fertig(t) { t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.anisotropy = 4; t.onUpdate = () => { for (const m of t.mipmaps) { frei(m.data); m.data = null; } }; t.needsUpdate = true; return t; }
export function flach(M, alpha) { const t = new THREE.CompressedTexture(M, M[0].width, M[0].height, alpha ? THREE.RGBA_ETC2_EAC_Format : THREE.RGB_ETC2_Format); return fertig(t); }
// Stapel aus n Bildern, hole(l) liefert den Blob
export async function stapel(n, N, hole) {
  const L = []; for (let l = 0; l < n; l++) { const M = await pack(await hole(l), N, N); M.forEach((m, i) => { (L[i] ??= { data: new Uint8Array(m.data.length * n), width: m.width, height: m.height }).data.set(m.data, m.data.length * l); frei(m.data); }); }
  const t = new THREE.CompressedArrayTexture(L, N, N, n, THREE.RGB_ETC2_Format); t.wrapS = t.wrapT = THREE.RepeatWrapping; return fertig(t);
}
// Fertige Verkleinerungen [{ data, width, height }] mit Deckkraft packen, Reihenfolge der Zeilen bleibt
export async function stufenRoh(S) { const L = []; for (const s of S) { const roh = s.data.buffer, { M } = await sende({ roh, w: s.width, h: s.height, alpha: true, stufen: 1 }, [roh]); L.push(M[0]); } return flach(L, true); }
// Stapel aus rohen Bildpunkten (RGBA hintereinander), mit Deckkraft
export async function stapelRoh(n, N, data, NH = N) {
  const L = []; for (let l = 0; l < n; l++) { const roh = (typeof data == 'function' ? data(l) : data.slice(l * N * NH * 4, (l + 1) * N * NH * 4)).buffer, { M } = await sende({ roh, w: N, h: NH, alpha: true }, [roh]); M.forEach((m, i) => { (L[i] ??= { data: new Uint8Array(m.data.length * n), width: m.width, height: m.height }).data.set(m.data, m.data.length * l); frei(m.data); }); }
  const t = new THREE.CompressedArrayTexture(L, N, NH, n, THREE.RGBA_ETC2_EAC_Format); t.wrapS = t.wrapT = THREE.RepeatWrapping; return fertig(t);
}
// Großes gemaltes Bild in Streifen zu 256 Zeilen packen, damit nie das ganze Bild unverpackt im Speicher liegt. hole(y) liefert die Bildpunkte ab Zeile y. Steht auf dem Kopf wie flipY
export async function streifen(W, H, hole, alpha) {
  const L = [], R = []; let rw = 0; for (let y = H - 256; y >= 0; y -= 256) { const roh = hole(y).data.buffer, { M, rest } = await sende({ roh, w: W, h: 256, alpha, kopf: true, stufen: 7 }, [roh]); M.forEach((m, i) => (L[i] ??= []).push(m)); R.push(rest.data); rw = rest.width; }
  const eins = (D, w, h) => { const o = new (D[0].constructor)(D.reduce((a, b) => a + b.length, 0)); let p = 0; for (const d of D) { o.set(d, p); p += d.length; frei(d); } return { data: o, width: w, height: h }; };
  // Stufe 7 der Streifen ist 2 Zeilen hoch: ab hier wieder als ein Bild
  const S = L.map(m => eins(m.map(q => q.data), m[0].width, m.reduce((a, b) => a + b.height, 0))), r = eins(R, rw, R.length * 2), roh = r.data.buffer, { M } = await sende({ roh, w: r.width, h: r.height, alpha }, [roh]); return flach([...S, ...M], alpha);
}
// Feste Modelle liegen nach dem Hochladen in der Grafik. Ecken und Eckenliste bleiben hier (Schatten, Hüllen, Treffer), alles andere geht weg.
// Nur Gruppen, die ihre Modelle nach dem Freigeben (dispose) nicht noch einmal zeichnen. Je Aufruf höchstens rund 0,5 MB, damit nichts ruckelt
const FEST = /^(tram|bike|flora|landmarks|street|moebel|leben)$/, gesehen = new WeakSet();
function weg() { const b = this.array.buffer; this.array = new this.array.constructor(0); this.onUploadCallback = nichts; b.transfer?.(0); }
const nichts = () => { };
export function ausduennen(scene) {
  let n = 0; const T = new Map(), L = [];
  for (const g of scene.children) if (FEST.test(g.name)) g.traverse(o => { const q = o.geometry; if (!q || gesehen.has(q)) return; L.push(q); });
  for (const q of L) {
    if (gesehen.has(q)) continue; if (n > 5e5) return true; gesehen.add(q);
    for (const [k, a] of Object.entries(q.attributes)) {
      if (k === 'position' || a.isInstancedBufferAttribute || a.isInterleavedBufferAttribute || a.usage !== THREE.StaticDrawUsage || !(a.array?.byteLength > 2000) || a.array.byteLength !== a.array.buffer.byteLength || Object.hasOwn(a, 'onUploadCallback')) continue;
      n += a.array.byteLength; a.onUpload(weg); a.needsUpdate = true;
    }
  }
  return false;
}
// Merkt sich Zeichenbefehle und malt sie später streifenweise. Kennt nur, was die Schilder brauchen
export class Merker {
  constructor() { this.L = []; this.m = document.createElement('canvas').getContext('2d'); this.fillStyle = '#000'; this.font = '10px Arial'; this.textAlign = 'center'; this.textBaseline = 'middle'; }
  scale() { } beginPath() { } roundRect(...a) { this.w = a; }
  add(o, a, y0, y1) { this.L.push([y0, y1, o, a, this.fillStyle, this.font, this.globalAlpha ?? 1]); }
  fill() { const a = this.w; this.add('rund', a, a[1], a[1] + a[3]); } fillRect(...a) { this.add('fillRect', a, a[1], a[1] + a[3]); } fillText(...a) { this.add('fillText', a, a[2] - 30, a[2] + 30); }
  measureText(t) { if (this.m.font0 != this.font) this.m.font = this.m.font0 = this.font; return this.m.measureText(t); }
  malen(x, W, H, w, h) { x.setTransform(w / W, 0, 0, h / H, 0, 0); this.zeichne(x, -1, H + 1); } // alles auf einmal
  zeichne(x, a, b) { x.textAlign = this.textAlign; x.textBaseline = this.textBaseline; for (const [y0, y1, o, q, f, s, al] of this.L) if (y1 > a && y0 < b) { x.globalAlpha = al; x.fillStyle = f; if (o == 'rund') { x.beginPath(); x.roundRect(...q); x.fill(); } else { if (o == 'fillText') x.font = s; x[o](...q); } } }
  packen(W, H, k) { // W, H in Zeichenmaß, k Verkleinerung
    const w = Math.round(W * k / 4) * 4, h = Math.ceil(H * k / 256 - .01) * 256, c = document.createElement('canvas'); c.width = w; c.height = 256; const x = c.getContext('2d', { willReadFrequently: true });
    return streifen(w, h, y => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, 256); x.setTransform(w / W, 0, 0, h / H, 0, -y); this.zeichne(x, y * H / h - 2, (y + 256) * H / h + 2); return x.getImageData(0, 0, w, 256); }, true).finally(() => { c.width = c.height = 1; });
  }
}
