// Browser mit Schutz gegen Wiedererkennung verfälschen getImageData. Dann entstehen die Bilderstapel direkt auf der Grafikkarte, ohne die Farben zurückzulesen
import * as THREE from 'three';
let falsch = null;
// Liest der Browser gemalte Farben richtig zurück? Eine oder zwei Stufen Abweichung sieht niemand, dann bleibt alles beim gewohnten Weg
export function verfaelscht() {
  if (falsch !== null) return falsch; const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d', { willReadFrequently: true }), F = i => [i * 37 % 256, i * 91 % 256, i * 151 % 256]; for (let i = 0; i < 64; i++) { x.fillStyle = `rgb(${F(i)})`; x.fillRect(i % 8 * 2, (i >> 3) * 2, 2, 2); }
  let d = 255; try { const p = x.getImageData(0, 0, 16, 16).data; d = 0; for (let y = 0; y < 16; y++) for (let X = 0; X < 16; X++) F((y >> 1) * 8 + (X >> 1)).forEach((v, k) => { d = Math.max(d, Math.abs(p[(y * 16 + X) * 4 + k] - v)); }); } catch { } c.width = c.height = 1; return falsch = d > 12;
}
// Ein Bild, das nur zum Kopieren auf die Grafikkarte kommt
export function quelle(bild, srgb, mitte) { const t = new THREE.Texture(bild); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = !!mitte; t.minFilter = mitte ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.needsUpdate = true; return t; }
// Stapel aus n Bildern W mal H. male(lage, { a, b }, code) füllt eine Lage, code setzt vec4 c aus den Quellen a und b, p ist die Stelle im Bild, uv dieselbe von 0 bis 1
export class Lagen {
  constructor(renderer, W, H, n, srgb, anisotropy = 4) {
    this.r = renderer; this.Z = new THREE.WebGLArrayRenderTarget(W, H, n, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, colorSpace: srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy, depthBuffer: false });
    this.s = new THREE.Scene(); this.k = new THREE.Camera(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s.add(this.q); this.m = new Map(); const t = this.Z.texture, weg = t.dispose; t.dispose = () => { t.dispose = weg; this.Z.dispose(); };
  }
  male(lage, { a, b = null, stapel = null, wert = 0 }, code) {
    let m = this.m.get(code); if (!m) this.m.set(code, m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending, uniforms: { a: { value: null }, b: { value: null }, stapel: { value: null }, lage: { value: 0 }, wert: { value: 0 }, mass: { value: new THREE.Vector2(this.Z.width, this.Z.height) } },
      vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `precision highp sampler2DArray; layout(location=0) out vec4 o; uniform sampler2D a,b; uniform sampler2DArray stapel; uniform float lage,wert; uniform vec2 mass; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec2 uv=gl_FragCoord.xy/mass; vec4 c; ${code} o=c; }` }));
    Object.assign(m.uniforms.a, { value: a }); m.uniforms.b.value = b; m.uniforms.stapel.value = stapel; m.uniforms.lage.value = lage; m.uniforms.wert.value = wert; this.q.material = m;
    const r = this.r, z = r.getRenderTarget(), l = r.getActiveCubeFace(), e = r.getActiveMipmapLevel(), x = r.xr.enabled, sch = r.shadowMap.autoUpdate; r.xr.enabled = false; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.Z, lage); r.render(this.s, this.k); r.setRenderTarget(z, l, e); r.xr.enabled = x; r.shadowMap.autoUpdate = sch;
  }
  fertig() { for (const m of this.m.values()) m.dispose(); this.q.geometry.dispose(); return this.Z.texture; }
}
