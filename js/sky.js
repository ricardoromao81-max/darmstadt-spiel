// Himmel, Sonne, Wolken, Licht und Nebel nach Uhrzeit und Datum (Darmstadt, 49,87° N, 8,65° O)
import * as THREE from 'three';
const D = Math.PI / 180, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Sonnenstand: Deklination und Zeitgleichung aus dem Tag im Jahr, h ist die Uhrzeit in Darmstadt (Sommerzeit von Ende März bis Ende Oktober)
export function sunDir(h, out, day = 166) {
  const lat = 49.87 * D, B = (day - 81) * 360 / 365 * D, dec = 23.44 * D * Math.sin(B), eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B), tz = day >= 88 && day < 299 ? 2 : 1;
  const H = (h - tz + 8.651 / 15 + eot / 60 - 12) * 15 * D, al = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H)), az = Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(H));
  return out.set(Math.sin(az) * Math.cos(al), Math.sin(al), -Math.cos(az) * Math.cos(al));
}
// Auf- und Untergang der Sonne in Stunden
export function sunTimes(day) { const v = new THREE.Vector3(); let a = null, b = null, o = -1; for (let h = 2; h < 24; h += 1 / 60) { const y = sunDir(h, v, day).y + .0145; if (o < 0 && y >= 0 && a == null) a = h; if (o >= 0 && y < 0) b = h; o = y; } return [a, b]; }
// Vereinfachte Fassung einer Geometrie nur für den Schattenpass: Punkte auf ein Raster ziehen, zusammengefallene und doppelte Dreiecke weglassen
function lite(g, grid) {
  const P = g.attributes.position, A = P?.array, I = g.index?.array; if (!A || !I || P.isInterleavedBufferAttribute || g.morphAttributes.position) return null;
  const st = g.drawRange.start, en = Math.min(I.length, st + (g.drawRange.count === Infinity ? 1e9 : g.drawRange.count)), nt = (en - st) / 3 | 0; if (nt < 60) return null;
  const nv = P.count, k = 1 / grid; let hb = 1024; while (hb < nt * 2) hb *= 2; const M = hb * 2 - 1, H = new Int32Array(M + 1).fill(-1), rep = new Int32Array(nv).fill(-1), qx = v => Math.floor(A[v * 3] * k + .37), qy = v => Math.floor(A[v * 3 + 1] * k + .37), qz = v => Math.floor(A[v * 3 + 2] * k + .37);
  const of = v => { if (rep[v] >= 0) return rep[v]; const x = qx(v), y = qy(v), z = qz(v); let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & M; for (let n = 0; n < 4e3; n++) { const o = H[h]; if (o < 0) { H[h] = v; return rep[v] = v; } if (qx(o) === x && qy(o) === y && qz(o) === z) return rep[v] = o; h = (h + 1) & M; } return rep[v] = v; };
  const seen = new Set(), run = (a, b, out) => { for (let i = a; i + 2 < b; i += 3) { const x = of(I[i]), y = of(I[i + 1]), z = of(I[i + 2]); if (x === y || y === z || x === z) continue; let lo = Math.min(x, y, z), hi = Math.max(x, y, z), key = (lo * 67108864 + hi) * 8 + ((x + y + z - lo - hi) & 7); if (nv < 65536) key = (lo * 65536 + hi) * 65536 + (x + y + z - lo - hi); if (seen.has(key)) continue; seen.add(key); out.push(x, y, z); } };
  const out = [], gr = []; if (g.groups.length) for (const q of g.groups) { const a = out.length; run(Math.max(st, q.start), Math.min(en, q.start + q.count), out); gr.push([a, out.length - a, q.materialIndex]); } else run(st, en, out);
  if (out.length > (en - st) * .8) return null; const r = new THREE.BufferGeometry(); for (const n in g.attributes) r.setAttribute(n, g.attributes[n]); r.setIndex(new THREE.BufferAttribute(nv > 65535 ? new Uint32Array(out) : new Uint16Array(out), 1)); for (const q of gr) r.addGroup(...q);
  if (!g.boundingSphere) g.computeBoundingSphere(); r.boundingSphere = g.boundingSphere; r.boundingBox = g.boundingBox; return r;
}
// Zeichnet Schatten sparsam: je Licht nur Werfer, die dort sichtbar wären, mit vereinfachten Netzen und nur den Exemplaren im Lichtkegel
class ShadowSaver {
  constructor(sky) { this.sky = sky; const sm = sky.ctx.renderer.shadowMap; this.geo = [new WeakMap(), new WeakMap()]; this.prox = [new Map(), new Map()]; this.grp = new THREE.Group(); this.grp.name = 'schatten'; this.grp.matrixAutoUpdate = false; this.grp.visible = false; sky.ctx.scene.add(this.grp); this.undo = []; this.size = new WeakMap(); const orig = sm.render; this.sm = sm;
    sm.render = (lights, scene, cam) => { if (scene !== sky.ctx.scene || !sm.enabled || !sm.autoUpdate && !sm.needsUpdate) return orig.call(sm, lights, scene, cam); for (const L of lights) { const h = L.shadow; if (!h.autoUpdate && !h.needsUpdate) continue; const f = L === sky.far ? 1 : L === sky.sun ? 0 : -1; const si = sky.ctx.sicht; si?.stelle(null); if (f >= 0) this.begin(L, f, scene); orig.call(sm, [L], scene, cam); if (f >= 0) this.end(); si?.stelle(cam, cam === sky.ctx.camera); } }; }
  small(g) { let v = this.size.get(g); if (v === undefined) { if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, a = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z].sort((p, q) => p - q); this.size.set(g, v = a[1]); } return v; }
  // Vereinfachung wird nach und nach gerechnet, höchstens wenige Millisekunden je Bild
  get(g, f, grid) { const m = this.geo[f], o = m.get(g); if (o !== undefined && (!o || o.src === g.index && o.pos === g.attributes.position)) return o; if (this.ms > (f ? 4 : 2)) return null; const t = performance.now(), r = lite(g, grid); this.ms += performance.now() - t; if (r) { r.src = g.index; r.pos = g.attributes.position; g.addEventListener('dispose', () => { m.delete(g); r.dispose(); }); } m.set(g, r); return r; }
  begin(L, f, scene) {
    const S = this.sky, R = f ? S.R2 : S.r, tg = L.target.position, q = S.ctx.quality, U = this.undo, grid = f ? [.5, .4, .32][q] : [.03, .018, .012][q]; this.ms = 0; this.grp.visible = true;
    for (const p of this.prox[1 - f].values()) p.visible = false; for (const p of this.prox[f].values()) p.on = false;
    const walk = o => { if (!o.visible || o === this.grp) return; if (o.isMesh && o.castShadow && o.geometry) { if (!o.customDepthMaterial) this.mesh(o, f, R, tg, grid, U); else if (f && o.isInstancedMesh && this.small(o.geometry) < 1.3) { o.castShadow = false; U.push(o, null); } } for (const c of o.children) walk(c); }; walk(scene);
    for (const [k, p] of this.prox[f]) { p.visible = p.on && p.count > 0; if (!p.on && !k.parent) { this.prox[f].delete(k); this.grp.remove(p); p.dispose(); } }
  }
  mesh(o, f, R, tg, grid, U) {
    const g = o.geometry; if (g.isInstancedBufferGeometry) return;
    if (o.isInstancedMesh) {
      if (f && this.small(g) < 1.3) { o.castShadow = false; U.push(o, null); return; } // Pfosten, Bänke und Räder sind im groben Fernschatten nicht zu sehen
      const n = o.count, A = o.instanceMatrix.array; let p = this.prox[f].get(o); if (!g.boundingSphere) g.computeBoundingSphere(); const e = o.matrixWorld.elements, r = R * 1.42 + g.boundingSphere.radius + 2, lx = this.sky.ldir;
      if (!p || p.instanceMatrix.count < n) { if (p) { this.grp.remove(p); p.dispose(); } p = new THREE.InstancedMesh(g, o.material, Math.max(8, n)); p.instanceMatrix.setUsage(THREE.DynamicDrawUsage); p.castShadow = true; p.frustumCulled = false; p.matrixAutoUpdate = false; p.matrixWorldAutoUpdate = false; this.grp.add(p); this.prox[f].set(o, p); }
      const sc = Math.max(.2, Math.hypot(A[4], A[5], A[6])); p.geometry = this.get(g, f, grid / Math.min(4, sc)) || g; p.material = o.material; p.matrixWorld.copy(o.matrixWorld); p.on = true; const B = p.instanceMatrix.array; let c = 0;
      // Abstand quer zur Lichtrichtung: nur was in den Schattenausschnitt fällt
      const lh = Math.hypot(lx.x, lx.z) || 1, ux = -lx.z / lh, uz = lx.x / lh;
      for (let i = 0; i < n; i++) { const k = i * 16, x = A[k + 12] + e[12] - tg.x, z = A[k + 14] + e[14] - tg.z; if (Math.abs(x * ux + z * uz) > r || x * x + z * z > r * r * 1.7 || !A[k] && !A[k + 5] && !A[k + 2]) continue; for (let j = 0; j < 16; j++) B[c + j] = A[k + j]; c += 16; }
      p.count = c / 16; p.instanceMatrix.clearUpdateRanges(); p.instanceMatrix.addUpdateRange(0, c); p.instanceMatrix.needsUpdate = c > 0; o.castShadow = false; U.push(o, null); return;
    }
    if (f && this.small(g) < .9) { o.castShadow = false; U.push(o, null); return; }
    if ((g.index?.count || 0) < 900 || g.drawRange.count !== Infinity) return; // Stadtkacheln (Teilbereiche) bleiben, Rechnen beim Nachladen würde ruckeln
    const l = this.get(g, f, grid); if (l) { o.geometry = l; U.push(o, g); }
  }
  end() { const U = this.undo; for (let i = 0; i < U.length; i += 2) if (U[i + 1]) U[i].geometry = U[i + 1]; else U[i].castShadow = true; U.length = 0; this.grp.visible = false; }
}
export class SkyLight {
  constructor(ctx) {
    this.ctx = ctx; this.day = 166; const { scene, renderer } = ctx; this.u = { sun: { value: new THREE.Vector3(0, 1, 0) }, top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, hw: { value: new THREE.Color() }, tw: { value: 0 }, night: ctx.uniforms.night, time: ctx.uniforms.time, cl: { value: 1 }, tC: { value: null } };
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, uniforms: this.u, vertexShader: 'varying vec3 d; void main(){d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }', fragmentShader: `varying vec3 d; uniform vec3 sun,top,hor,glow,hw; uniform float night,time,cl,tw; uniform sampler2D tC;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} 
      void main(){ vec3 v=normalize(d); float y=max(v.y,0.); float az=dot(normalize(v.xz+1e-5),normalize(sun.xz+1e-5))*.5+.5; vec3 H=mix(hor,hw,tw*(.12+.88*az*az*az)*exp(-y*mix(2.6,5.5,night))); vec3 c=mix(H,top,pow(1.-pow(1.-y,3.),mix(.62,.60,tw))); c+=vec3(.15,.075,.09)*tw*(1.-az)*exp(-pow((y-.16)/.09,2.))*(1.-night)*.34; float s=max(dot(v,sun),0.); c+=glow*(pow(s,6.)*.32+pow(s,60.)*.5)*(1.-night); c+=vec3(1.,.93,.8)*smoothstep(.99955,.99985,s)*14.*step(0.,sun.y+.03);
      if(v.y>.012&&cl>.5){ vec2 p=v.xz/(v.y+.14)*1.15/9.; vec4 a=texture2D(tC,p+vec2(time*.00042,0.)),e=texture2D(tC,p*3.7+vec2(.31,.17)+time*.0007),z=texture2D(tC,p*vec2(.34,.9)+.4); float k=smoothstep(.02,.34,a.r-(e.b-.42)*.34*(1.-a.r))*smoothstep(.0,.1,a.r); float hi=max(max(hor.r,hor.g),hor.b); vec3 li=vec3(1.)*hi*1.55+glow*.2+hw*tw*az*mix(.7,.3,night),da=mix(H,vec3(dot(H,vec3(.3,.5,.2))),.6)*.62+hi*vec3(.05,.05,.06); float lit=clamp(a.g*1.35-.16+(e.b-.45)*.5,0.,1.)*(1.-.62*smoothstep(.25,.95,a.r-(e.b-.45)*.7)*smoothstep(.05,.3,v.y)); li=mix(li,(glow*1.05+hi*vec3(.62,.56,.60))*(.85+.4*az),tw*.8); da=mix(da,vec3(.40,.44,.56)*hi,tw*.65); vec3 cc=mix(da,li,lit); cc+=glow*pow(s,9.)*(1.-k)*.6; float f=smoothstep(.012,mix(.2,.09,tw),v.y); c=mix(c,hi*vec3(1.05,1.06,1.08),smoothstep(.45,.95,z.b*.7+z.r*.35)*.22*f); c=mix(c,cc,k*.94*f); }
      if(night>.5){ vec2 q=floor(vec2(atan(v.z,v.x)*420.,asin(v.y)*420.)); float r=h(q); c+=step(.9988,r)*(night-.5)*smoothstep(0.,.3,v.y)*vec3(.9,.95,1.); }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); this.dome.frustumCulled = false; this.dome.renderOrder = 50; scene.add(this.dome);
    this.cloudInit();
    this.envScene = new THREE.Scene(); const tc = this.u.tC.value; this.u.tC.value = null; const m2 = m.clone(); this.u.tC.value = tc; m2.uniforms = { ...this.u, cl: { value: 0 } }; m2.depthTest = false; m2.toneMapped = false; this.envScene.add(new THREE.Mesh(this.dome.geometry, m2)); const gd = new THREE.Mesh(new THREE.CircleGeometry(5, 24).rotateX(-Math.PI / 2), this.gm = new THREE.MeshBasicMaterial({ color: 0x6b6a5e, toneMapped: false })); gd.position.y = -.4; this.envScene.add(gd); { const n = 40, p = [], ix = []; let h = .7; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; if (i % 3 == 0) h = .45 + ((i * 37) % 11) / 11 * .85; const k = p.length / 3; for (const [t, y] of [[a, -.5], [b, -.5], [b, h], [a, h]]) p.push(Math.cos(t) * 5, y, Math.sin(t) * 5); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); this.envScene.add(new THREE.Mesh(g, this.gw = new THREE.MeshBasicMaterial({ color: 0x8a8375, side: THREE.DoubleSide, toneMapped: false }))); }
    this.pm = new THREE.PMREMGenerator(renderer);
    const L = this.sun = new THREE.DirectionalLight(0xffffff, 3); L.castShadow = true; scene.add(L, L.target); const F2 = this.far = new THREE.DirectionalLight(0x000000, 1); F2.castShadow = true; F2.shadow.autoUpdate = false; scene.add(F2, F2.target); this.fn = 0; this.shadowSize(ctx.quality); this.hemi = new THREE.HemisphereLight(0xffffff, 0x777766, 1); scene.add(this.hemi); scene.fog = new THREE.Fog(0xcccccc, 200, 1200); this.dir = new THREE.Vector3(); this.t = new THREE.Vector3(); this.saver = new ShadowSaver(this); this.set(11.5);
  }
  // Wolkenkarte: kachelbar vorberechnet (r Dichte, g Besonnung, b feine Struktur), der Himmel liest sie nur noch
  cloudInit() {
    const N = this.ctx.spar ? 512 : [1024, 2048, 2048][this.ctx.quality], T = this.crt = new THREE.WebGLRenderTarget(N, N, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }); T.texture.anisotropy = 4; this.u.tC.value = T.texture;
    this.cm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { sd: { value: new THREE.Vector3() } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 v; uniform vec3 sd;
      vec2 h2(vec2 p){ vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
      float gn(vec2 u,float c){ vec2 p=u*c,i=floor(p),f=p-i,w=f*f*f*(f*(f*6.-15.)+10.); 
        #define G(o) dot(h2(mod(i+o,c)+c*1.7)*2.-1.,f-o)
        return mix(mix(G(vec2(0.)),G(vec2(1.,0.)),w.x),mix(G(vec2(0.,1.)),G(vec2(1.)),w.x),w.y); }
      float wo(vec2 u,float c){ vec2 p=u*c,i=floor(p),f=p-i; float d=1.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y),q=o+h2(mod(i+o,c)+c*3.1)-f; d=min(d,dot(q,q)); } return 1.-sqrt(d); }
      float den(vec2 u){ u+=vec2(gn(u,7.),gn(u+.37,7.))*.035; float b=gn(u,4.)+.55*gn(u+.2,9.)+.3*gn(u,19.); float w=wo(u,14.)*.55+wo(u,29.)*.3+wo(u,61.)*.15; return clamp((b*.95+(w-.5)*.75-.10)*2.1,0.,1.); }
      void main(){ float d=den(v),s=0.; vec2 st=sd.xz/max(length(sd.xz),.05)*mix(.0085,.004,clamp(sd.y,0.,1.)); for(int i=1;i<=5;i++) s+=den(v+st*float(i))*(1.15-float(i)*.12); float fi=wo(v,37.)*.4+wo(v,83.)*.35+(gn(v,150.)*.5+.5)*.25; gl_FragColor=vec4(d,exp(-s*.42)*mix(1.,.62,d*d)+.08,fi,1.); }` });
    this.cs = new THREE.Scene(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); const q = new THREE.Mesh(g, this.cm); q.frustumCulled = false; this.cs.add(q); this.cc = new THREE.Camera(); this.csd = new THREE.Vector3(9, 9, 9);
  }
  clouds(d) { if (this.csd.distanceTo(d) < .09) return; this.csd.copy(d); this.cm.uniforms.sd.value.copy(d); const r = this.ctx.renderer, o = r.getRenderTarget(), su = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.crt); r.render(this.cs, this.cc); r.setRenderTarget(o); r.shadowMap.autoUpdate = su; }
  shadowSize(q) { const L = this.sun, n = this.ctx.spar && this.ctx.spar < 3 ? 1536 : [1024, 2048, 4096][q], r = this.r = [30, 36, 42][q]; L.shadow.mapSize.set(n, n); Object.assign(L.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 520 }); L.shadow.camera.updateProjectionMatrix(); L.shadow.bias = -.00025; L.shadow.normalBias = .06; L.shadow.radius = [1.7, 1.5, 2][q]; if (L.shadow.map) { L.shadow.map.dispose(); L.shadow.map = null; } const F = this.far, R2 = this.R2 = [150, 260, 380][q]; F.shadow.mapSize.set(n / 1.99 | 0, n / 1.99 | 0); if (q) F.shadow.mapSize.set(2048, 2048); Object.assign(F.shadow.camera, { left: -R2, right: R2, top: R2, bottom: -R2, near: 1, far: 1500 }); F.shadow.camera.updateProjectionMatrix(); F.shadow.bias = -.0006; F.shadow.normalBias = .35; F.shadow.radius = 1.4; if (F.shadow.map) { F.shadow.map.dispose(); F.shadow.map = null; } this.fk = null; }
  // soft: beim Zeitraffer nur Farben und Richtung nachführen, das Umgebungslicht in größeren Schritten
  set(h, soft) {
    this.h = h; const s = sunDir(h, this.dir, this.day), y = s.y, day = ss(-.09, .16, y), warm = 1 - ss(.03, .33, y), nt = 1 - ss(-.13, .05, y), C = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t), u = this.u; u.sun.value.copy(s); this.clouds(s); this.ctx.uniforms.night.value = nt; (this.ctx.uniforms.abend ??= { value: 0 }).value = 1 - ss(.0, .17, y);
    u.top.value.copy(C('#0a1226', C('#1f62b4', '#2458a6', warm), day)).multiplyScalar(.35 + .75 * day); { const bl = ss(-.17, -.05, y) * (1 - ss(-.02, .14, y)); u.top.value.r += .022 * bl; u.top.value.g += .06 * bl; u.top.value.b += .17 * bl; } u.hor.value.copy(C('#1a2338', C('#9cc3e2', '#b3bccd', warm * warm), day)).multiplyScalar(.42 + .66 * day); u.glow.value.copy(C('#fff0d4', '#ff9a4a', warm)).multiplyScalar(day * (.5 + warm * .6));
    u.hw.value.copy(C('#8a5a48', '#ff8432', ss(-.1, .06, y))).multiplyScalar(.6 + .75 * day); u.tw.value = warm * ss(-.2, -.03, y); this.haze = nt > .5 ? .2 : .2 + .9 * warm;
    const L = this.sun, moon = y < -.02; L.color.copy(moon ? new THREE.Color('#9fb4dc') : C('#fff2df', '#ff9f55', warm)); L.intensity = moon ? .8 * ss(-.02, -.12, y) : 4.5 * ss(-.015, .13, y); this.ldir = moon ? new THREE.Vector3(.4, .75, .35).normalize() : s.clone(); if (this.ldir.y < .07) this.ldir.setY(.07).normalize();
    this.hemi.color.copy(C('#7c8fbb', '#efe8da', day)); this.hemi.groundColor.copy(C('#55524e', '#b8a688', day)); this.hemi.intensity = 1.7 - .56 * day + 1.6 * ss(.12, .4, y); this.ws = moon ? 0 : .72 * ss(.05, .3, y); const f = this.ctx.scene.fog; f.color.copy(u.hor.value).lerp(u.hw.value, u.tw.value * .16).multiplyScalar(.97); this.gm.color.set('#77756a').multiplyScalar(.05 + .6 * day); this.gw.color.set('#9a917f').multiplyScalar(.05 + .75 * day); this.range();
    if (soft && Math.abs(h - this.eh) < .13) return; this.eh = h; if (this.rt) this.rt.dispose(); this.rt = this.pm.fromScene(this.envScene, 0, .1, 20); this.ctx.scene.environment = this.rt.texture; this.ctx.scene.environmentIntensity = .5;
  }
  range() { const R = [560, 850, 1150][this.ctx.quality] * (this.ctx.reach || 1) * (this.ctx.weit || 1), f = this.ctx.scene.fog; f.near = R * .16; f.far = R * 2.05; }
  sicht0() { return [560, 850, 1150][this.ctx.quality] * (this.ctx.reach || 1) * 2.05; } // Sichtweite am Boden
  // Aus der Höhe (Drohne) größere Schattenfelder bei gleicher Kartengröße, f 1 oder 2
  weite(f) { const k = f / (this.wf || 1); if (k === 1) return; this.wf = f; this.r *= k; this.R2 *= k; for (const [l, r] of [[this.sun, this.r], [this.far, this.R2]]) { Object.assign(l.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); l.shadow.camera.updateProjectionMatrix(); l.shadow.normalBias *= k; } this.fk = null; }
  follow(x, y, z, dx = 0, dz = 0) { { const t = this.ctx.uniforms.time.value; this.far.color.setRGB(-t * 4.2 % 1e5, -t * 1.7 % 1e5, this.ws); } const L = this.sun, half = this.ctx.half; if (half) { L.shadow.autoUpdate = false; if (this.odd = !this.odd) return; L.shadow.needsUpdate = true; } else  L.shadow.autoUpdate = true; const e = 2 * this.r / L.shadow.mapSize.x * 4, X = Math.round((x + dx * this.r * .45) / e) * e, Z = Math.round((z + dz * this.r * .45) / e) * e, Y = Math.round(y / 2) * 2; L.target.position.set(X, Y, Z); L.position.set(X + this.ldir.x * 260, Y + this.ldir.y * 260, Z + this.ldir.z * 260); L.target.updateMatrixWorld(); const F = this.far, S = this.R2 / 8, fx = Math.round((x + dx * this.R2 * .5) / S) * S, fz = Math.round((z + dz * this.R2 * .5) / S) * S, k = fx + ',' + fz + ',' + Math.round(this.h * 40); this.fn++; if (k != this.fk && this.fn > 6 || this.fn > [240, 150, 90][this.ctx.quality]) { this.fk = k; this.fn = 0; F.target.position.set(fx, Y, fz); F.position.set(fx + this.ldir.x * 700, Y + this.ldir.y * 700, fz + this.ldir.z * 700); F.target.updateMatrixWorld(); F.shadow.needsUpdate = true; } }
}
/* Paket taglicht */
