/* Schilderbrücken Anfang */
// Schilderbrücken und große Wegweiser. Lage der Pfosten und Riegel gemessen am Luftbild 06.2025, Schilder und Höhen nach Fotos (KartaView, Panoramax, Commons), auf rund 0,3 m genau.
// p Pfosten, e Ende des Riegels (gleich p: nur Pfosten), z zweiter Pfosten am Ende, h Oberkante Riegel, d Dicke Pfosten und Riegel, f Farbe, n Blickrichtung der Tafeln
// t Tafeln: [Bild, Anfang ab p, Breite, Unterkante, Höhe, Rückseite, Leuchten]
const BRUECKEN = [
  { p: [-93.25, -234.5], e: [-78.2, -238.3], z: 1, h: 6.4, d: [.5, .5], f: 0x9d988d, n: [-.246, -.969], t: [[0, 4, 3.4, 5.2, 2.2, 0, 2], [1, 8.4, 5.9, 5.2, 2.25, 0, 3]] }, // Mathildenplatz
  { p: [-12.5, -146.1], e: [-11.15, -134.9], h: 5.4, d: [.3, .3], f: 0x8f8b80, n: [.9928, -.1197], t: [[2, 1.7, 3.5, 4.4, 1.6, 0, 1], [3, 6.6, 3.5, 4.4, 1.6, 0, 1]] }, // Zeughausstraße
  { p: [-466.3, 2146.7], e: [-467, 2153.9], h: 5.65, d: [.42, .3], f: 0x8d8c86, n: [.9953, .0968], t: [[4, 2.1, 4.7, 4.5, 3.25, 0, 0], [5, 4.3, 2.6, 4.55, 3.2, 1, 0]] }, // Rüdesheimer Straße
  { p: [-553, 1998.7], e: [-546, 1999.9], h: 5.6, d: [.42, .3], f: 0x8d8c86, n: [.169, -.9856], t: [[6, 3.1, 4.2, 4.4, 3.15, 0, 0]] }, // Donnersbergring, Vorderseite abgeleitet
  { p: [-572.6, 2153.3], e: [-572.6, 2153.3], h: 4.7, d: [.27, .2], f: 0x85888a, n: [-.342, .9397], t: [[7, -.72, 1.55, 2.5, 2.25, 0, 0]] }]; // Karlsruher Straße, Ecke Rüdesheimer Straße
const PFEILER = BRUECKEN.flatMap(b => (b.z ? [b.p, b.e] : [b.p]).map(p => [p[0], p[1], b.d[0] / 2 + .06, 0]));
const GELB = '#f2b200', BLAU = '#1f4f9c', WEISS = '#f4f4f0', TINTE = '#16181a', ROT = '#c3202b', BRAUN = '#7a3b26';
// Bildteile, alles in Metern, Ursprung links oben
const STIFT = c => {
  const f = (farbe, x, y, w, h, r = .04) => { c.fillStyle = farbe; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const s = (text, x, y, h, farbe = TINTE, weite = 9, wo = 'left') => { c.fillStyle = farbe; c.textAlign = wo; c.textBaseline = 'middle'; c.font = `500 ${h}px "DIN Alternate","Bahnschrift","Arial Narrow",Arial,sans-serif`; c.fillText(text, x, y, weite); };
  const linie = (punkte, w, farbe = TINTE) => { c.strokeStyle = farbe; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); punkte.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
  const pfeil = (punkte, g = .16, w = .055) => { linie(punkte, w); const [b, a] = [punkte.at(-1), punkte.at(-2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[0] - a[0]) / l, v = (b[1] - a[1]) / l, q = (k, m) => [b[0] - u * k - v * m, b[1] - v * k + u * m]; linie([q(g, g * .8), b, q(g, -g * .8)], w); };
  return { c, f, s, linie, pfeil,
    tafel: (farbe, x, y, w, h) => { f(farbe == GELB ? GELB : WEISS, x, y, w, h, .07); c.strokeStyle = TINTE; c.lineWidth = .035; c.beginPath(); c.roundRect(x + .05, y + .05, w - .1, h - .1, .06); c.stroke(); },
    nr: (n, x, y, h, bahn) => { const w = h * 1.7; f(bahn ? BLAU : GELB, x, y, w, h, h * .2); c.strokeStyle = bahn ? '#fff' : TINTE; c.lineWidth = .025; c.beginPath(); c.roundRect(x + .02, y + .02, w - .04, h - .04, h * .2); c.stroke(); s(n, x + w / 2, y + h * .54, h * .72, bahn ? '#fff' : TINTE, w, 'center'); },
    bahn: (x, y, h) => { c.fillStyle = '#fff'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * h * .06, y); c.lineTo(x + k * h * .2, y); c.lineTo(x + k * h * .5, y + h); c.lineTo(x + k * h * .1, y + h); c.fill(); } c.fillRect(x - h * .5, y + h * .3, h, h * .13); },
    park: (x, y, h) => { f(BLAU, x, y, h, h, h * .12); s('P', x + h / 2, y + h * .54, h * .85, '#fff', h, 'center'); },
    kreuz: (x, y, h) => { f('#fff', x, y, h, h, .01); c.fillStyle = ROT; c.fillRect(x + h * .38, y + h * .15, h * .24, h * .7); c.fillRect(x + h * .15, y + h * .38, h * .7, h * .24); },
    verbot: (x, y, r) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = ROT; c.lineWidth = r * .28; c.beginPath(); c.arc(x, y, r * .86, 0, 7); c.stroke(); c.fillStyle = TINTE; c.fillRect(x - r * .48, y - r * .2, r * .55, r * .36); c.fillRect(x + r * .12, y - r * .1, r * .32, r * .26); },
    bau: (x, y, w, h) => { c.strokeStyle = TINTE; c.lineWidth = .015; c.strokeRect(x, y, w, h); c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w * .34, h * .26, 0, 0, 7); c.stroke(); } };
};
// Maße w, h und Zeichnung je Tafel. "Schätzung": auf keinem Foto lesbar
const BILDER = [
  [3.4, 2.2, k => { k.tafel(GELB, 0, 0, 3.4, 2.2); k.f(BLAU, .95, .14, 1.9, .42); k.bahn(1.2, .2, .3); k.nr('5', 1.55, .2, .3, 1); k.nr('67', 2.2, .2, .3, 1); k.nr('26', .95, .72, .28); k.s('alle Richtungen', 1.52, .87, .27, TINTE, 1.7); k.f(WEISS, .95, 1.15, 2.25, .88); k.park(1.02, 1.24, .32); k.s('Grafenstraße', 1.42, 1.41, .27, TINTE, 1.7); k.kreuz(1.02, 1.65, .3); k.s('Klinikum', 1.42, 1.81, .27); k.pfeil([[.35, 2], [.35, .95], [.45, .8], [.78, .8]], .17, .07); }],
  [5.9, 2.25, k => { k.tafel(GELB, 0, 0, 5.9, 2.25); k.nr('26', 1.5, .16, .3); k.s('Aschaffenburg', 2.2, .33, .32); k.s('Höchst i. Odw.', 2.2, .72, .32); k.f(WEISS, 1.15, 1, 3.6, .5); k.park(1.22, 1.07, .36); k.s('City-Ring-Tunnel', 1.75, 1.27, .34); k.f(WEISS, 1.15, 1.6, 3.6, .45); for (const x of [.6, 5.3]) { k.pfeil([[x, 1], [x, .22]], .18, .07); k.verbot(x, 1.35, .28); k.f('#fff', x - .22, 1.7, .44, .3); k.s('E', x, 1.86, .24, TINTE, 1, 'center'); } }],
  [3.5, 1.6, k => { k.tafel(GELB, 0, 0, 3.5, 1.6); for (const x of [.12, 2]) { k.f(BLAU, x, .1, 1.35, .3); k.bahn(x + .2, .14, .22); k.nr('5', x + .42, .14, .22, 1); k.nr('67', x + .88, .14, .22, 1); } k.f(WEISS, 1.95, .62, 1.4, .34); k.park(2.02, .67, .24); k.pfeil([[.68, 1.48], [.68, 1.02]], .13); k.pfeil([[2.78, 1.5], [2.78, 1.04]], .13); }], // Ziele: Schätzung
  [3.5, 1.6, k => { k.tafel(GELB, 0, 0, 3.5, 1.6); k.f(WEISS, .07, .07, 1.7, 1.46); k.s('City-Ring', .92, .3, .3, TINTE, 1.5, 'center'); k.park(.16, .72, .26); k.f(BLAU, 2, .1, 1.3, .3); k.bahn(2.2, .14, .22); k.nr('5', 2.42, .14, .22, 1); k.nr('67', 2.86, .14, .22, 1); k.verbot(2.3, .8, .15); k.f(WEISS, 2.55, .58, .82, .46); k.pfeil([[.72, 1.45], [.72, 1.1]], .11); k.pfeil([[1, 1.45], [1, 1.25], [1.22, 1.25]], .09); k.pfeil([[2.65, 1.5], [2.65, 1.12]], .13); }],
  [4.7, 3.25, k => { k.tafel(GELB, 0, 0, 4.7, 3.25); k.f(BLAU, 1.45, .17, 1.8, .55); k.nr('5', 1.52, .23, .18, 1); k.nr('67', 1.52, .48, .18, 1); k.bahn(2.13, .27, .34); k.s('Frankfurt', 2.44, .28, .17, '#fff', .76); k.s('Mannheim', 2.44, .45, .17, '#fff', .76); k.s('Köln', 2.44, .62, .17, '#fff'); k.s('Oppenheim', 2.35, .9, .23, TINTE, 2, 'center'); k.s('Gernsheim', 2.35, 1.16, .23, TINTE, 2, 'center'); k.pfeil([[2.42, 3.02], [2.42, 1.34]], .15, .065); k.pfeil([[2.42, 2.78], [3.02, 2.78]], .13, .055); k.pfeil([[2.08, 3.02], [2.08, 2.87], [1.98, 2.78], [1.56, 2.78]], .13, .055); k.f(BLAU, .4, 1.52, 1.65, .23); k.nr('5', .46, 1.55, .17, 1); k.bahn(.95, 1.55, .17); k.s('Heidelberg', 1.14, 1.645, .18, '#fff', .87); k.s('Heidelberg', .4, 1.93, .24, TINTE, 1.4); k.f(WEISS, .4, 2.07, 1.65, .23); k.s('DA-Eberstadt', .46, 2.195, .19, TINTE, 1.5); k.f(BRAUN, .4, 2.36, 1.65, .23); k.s('Bergstraße', .46, 2.485, .19, '#fff'); k.nr('3', 1.12, 2.69, .19); k.f(WEISS, 2.78, 2.05, 1.6, .24); k.f(TINTE, 2.83, 2.09, .2, .16, .02); k.s('Hauptbahnhof', 3.1, 2.18, .19, TINTE, 1.23); k.f(WEISS, 2.78, 2.35, 1.6, .24); k.s('Stadtmitte', 2.84, 2.48, .19); }],
  [2.6, 3.2, k => { k.tafel(WEISS, 0, 0, 2.6, .98); k.bau(.45, .15, .24, .17); k.s('Merck-Stadion', .77, .25, .17, TINTE, 1.05); k.bau(1.9, .15, .22, .15); k.s('Polizeipräsidium', .53, .5, .18, TINTE, 1.5); k.kreuz(.35, .65, .2); k.s('Marienhospital', .62, .76, .18, TINTE, 1.4); k.pfeil([[2.35, .68], [2.35, .3]], .12); k.tafel(GELB, 0, 1, 2.6, 1.2); k.s('Frankfurt', 1.15, 1.19, .22); k.nr('3', .62, 1.53, .18); k.pfeil([[.5, 1.62], [.14, 1.62]], .12); k.f(WEISS, 1, 1.34, 1.45, .77); k.s('Stadtmitte', 1.08, 1.47, .19); k.kreuz(1.08, 1.63, .2); k.s('Klinikum', 1.35, 1.74, .19); k.s('Staatstheater', 1.08, 1.98, .19, TINTE, 1.3); k.tafel(WEISS, 0, 2.22, 2.6, .47); k.s('DA-Eberstadt', .85, 2.46, .2); k.pfeil([[2.1, 2.45], [2.42, 2.45]], .12); k.tafel(WEISS, 0, 2.71, 2.6, .47); k.s('120 m', 1.3, 2.96, .24, TINTE, 2, 'center'); }],
  [4.2, 3.15, k => { k.tafel(GELB, 0, 0, 4.2, 3.15); k.nr('3', 1.1, .2, .24); k.s('Heidelberg', 1.65, .33, .28); k.f(WEISS, 1.3, .56, 1.7, .3); k.s('DA-Eberstadt', 1.4, .72, .23); k.pfeil([[2.1, 2.92], [2.1, 1.05]], .16, .07); k.pfeil([[2.1, 2.66], [2.75, 2.66]], .13, .055); k.f(BLAU, 2.45, 1.45, 1.55, .3); k.bahn(2.65, 1.5, .2); k.nr('5', 2.85, 1.49, .22, 1); k.nr('67', 3.35, 1.49, .22, 1); k.s('Oppenheim', 2.45, 1.95, .24, TINTE, 1.5); k.s('Gernsheim', 2.45, 2.25, .24, TINTE, 1.5); k.pfeil([[2.1, 2.66], [1.45, 2.66]], .13, .055); k.f(WEISS, .2, 1.85, 1.6, .5); k.s('Polizeipräsidium', .27, 1.98, .19, TINTE, 1.45); k.s('Marienhospital', .27, 2.22, .19, TINTE, 1.45); }], // ganze Tafel abgeleitet aus den Wegweisern der gleichen Kreuzung
  [1.55, 2.25, k => { const y = [0, .33, .66]; for (const v of y) { k.tafel(WEISS, 0, v, 1.55, .31); k.pfeil([[.19, v + .25], [.19, v + .08]], .07, .025); } k.s('Stadtmitte', .35, .16, .15); k.s('darmstadtium', .52, .49, .15); k.c.fillStyle = TINTE; k.c.beginPath(); k.c.arc(.42, .485, .05, 0, 7); k.c.fill(); k.bau(.36, .75, .13, .11); k.s('Merck-Stadion', .54, .82, .13, TINTE, .75); k.bau(1.34, .77, .13, .08); k.tafel(GELB, 0, 1, 1.55, .62); k.f(BLAU, .38, 1.06, .78, .17); k.bahn(.5, 1.085, .12); k.nr('5', .64, 1.08, .13, 1); k.nr('67', .9, 1.08, .13, 1); k.s('Oppenheim', .38, 1.33, .15); k.s('Gernsheim', .38, 1.49, .15); k.pfeil([[.31, 1.31], [.13, 1.31]], .08, .03); k.tafel(GELB, 0, 1.63, 1.55, .62); k.s('Frankfurt', .08, 1.78, .15); k.nr('3', 1.02, 1.71, .13); k.f(WEISS, .1, 1.9, .82, .26, .02); k.bau(.13, 1.96, .13, .13); k.s('Merck-', .31, 1.97, .11); k.s('Stadion', .31, 2.09, .11); k.bau(.75, 1.96, .14, .08); k.verbot(1.14, 2.02, .1); k.pfeil([[1.28, 2.02], [1.46, 2.02]], .08, .03); }]];
// Platz im gemeinsamen Bild, 10,6 x 10,6 m: x, y
const PLATZ = [[6, 0], [0, 0], [0, 5.7], [3.6, 5.7], [0, 2.35], [7.2, 5.7], [4.8, 2.35], [9.03, 2.35]], KANTE = 10.6;
class Schilder {
  constructor(ctx) { this.ctx = ctx; this.g = null; }
  update(x, z) {
    let d = 1e9; for (const b of BRUECKEN) d = Math.min(d, Math.hypot(b.p[0] - x, b.p[1] - z));
    if (d < 380 && !this.g) this.ctx.scene.add(this.g = this._bau()); else if (d > 480 && this.g) { this.ctx.scene.remove(this.g); this.g.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); this.g = this.nacht = null; }
    if (this.nacht) this.nacht.emissiveIntensity = .5 * (this.ctx.uniforms.night?.value || 0);
  }
  _bau() {
    const T = this.ctx.THREE, G = new T.Group(), n = this.ctx.spar ? 512 : 1024, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const c = cv.getContext('2d'), k = STIFT(c); c.fillStyle = '#6d7274'; c.fillRect(0, 0, n, n); c.scale(n / KANTE, n / KANTE); BILDER.forEach((b, i) => { c.save(); c.translate(...PLATZ[i]); b[2](k); c.restore(); });
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const P = [], N = [], F = [], I = [], BP = [], BN = [], BU = [], BI = [], farbe = new T.Color(), y1 = [0, 1, 0];
    // Quader: Mitte, drei Achsen, halbe Maße
    const quader = (m, u, v, w, a, b, d, f) => { farbe.set(f); for (const [o, p, q, x, y, z] of [[u, v, w, a, b, d], [v, w, u, b, d, a], [w, u, v, d, a, b]]) for (const s of [1, -1]) { const i = P.length / 3; for (const [e, g] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { for (let j = 0; j < 3; j++) { P.push(m[j] + o[j] * x * s + p[j] * y * e * s + q[j] * z * g); N.push(o[j] * s); } F.push(farbe.r, farbe.g, farbe.b); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); } };
    for (const b of BRUECKEN) {
      const L = Math.hypot(b.e[0] - b.p[0], b.e[1] - b.p[1]), H = this.ctx.heightAt(...b.p), n1 = [b.n[0], 0, b.n[1]], r = [b.n[1], 0, -b.n[0]], u = L ? [(b.e[0] - b.p[0]) / L, 0, (b.e[1] - b.p[1]) / L] : r, q = [-u[2], 0, u[0]], [dp, dr] = b.d, ort = (s, y, v = 0) => [b.p[0] + u[0] * s + n1[0] * v, H + y, b.p[1] + u[2] * s + n1[2] * v], hell = 0xa9adac;
      for (const s of b.z ? [0, L] : [0]) { const h0 = this.ctx.heightAt(b.p[0] + u[0] * s, b.p[1] + u[2] * s) - H - .5; quader(ort(s, (h0 + b.h) / 2), u, y1, q, dp / 2, (b.h - h0) / 2, dp / 2, b.f); }
      if (L) quader(ort(L / 2, b.h - dr / 2), u, y1, q, L / 2 + (b.z ? dp / 2 : 0), dr / 2, dr / 2, b.f);
      for (const [bild, s, w, y, h, hinten, lampen] of b.t) {
        const v = hinten ? -1 : 1, ab = (L ? dr : dp) / 2 + .1, m = ort(s + w / 2, y + h / 2, v * ab), rr = r.map(e => e * v), nn = n1.map(e => e * v);
        quader(m, rr, y1, nn, w / 2, h / 2, .025, 0x565d61);
        for (let i = 0, a = Math.max(2, Math.round(w / 1.1)); i < a; i++) quader(ort(s + w * (i + .5) / a, y + h / 2, v * (ab - .06)), rr, y1, nn, .035, h / 2 - .04, .04, hell); // Halterungen auf der Rückseite
        const o = BP.length / 3, [px, py] = PLATZ[bild]; for (const [e, g] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { BP.push(...m.map((t, j) => t + rr[j] * w * (e - .5) + y1[j] * h * (g - .5) + nn[j] * .03)); BN.push(...nn); BU.push((px + w * e) / KANTE, 1 - (py + h * (1 - g)) / KANTE); } BI.push(o, o + 1, o + 2, o, o + 2, o + 3);
        for (let i = 0; i < lampen; i++) { const x = s + w * (i + .5) / lampen, o1 = y + h + .28; quader(ort(x, o1 - .1, v * (ab + .3)), rr, y1, nn, .02, .02, .35, hell); quader(ort(x, o1, v * (ab + .75)), rr, y1, nn, w / lampen * .36, .05, .08, 0xc4c6c2); quader(ort(x, o1 - .2, v * ab), rr, y1, nn, .02, .14, .02, hell); }
      }
    }
    const netz = (p, no, i, m) => { const g = new T.BufferGeometry(), o = BRUECKEN[0].p; g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(no), 3)); g.setIndex(i); const x = new T.Mesh(g, m); x.frustumCulled = false; x.receiveShadow = true; x.matrixAutoUpdate = false; G.add(x); return x; };
    const a = netz(P, N, I, new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 })); a.geometry.setAttribute('color', new T.BufferAttribute(new Float32Array(F), 3)); a.castShadow = true;
    const t = netz(BP, BN, BI, this.nacht = new T.MeshStandardMaterial({ map: tex, roughness: .55, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0 })); t.geometry.setAttribute('uv', new T.BufferAttribute(new Float32Array(BU), 2));
    return G;
  }
}
/* Schilderbrücken Ende */
// Bismarckstraßenbrücke über die Bahn: Stahlfachwerk mit zwei Portalen, Bögen über der Straße und Leuchten unter dem Obergurt.
// Gemessen (DOM1 HVBG): Lage beider Träger, Orte der Portale, Höhe der Gurte und der Fahrbahn. Teilung der Felder und Querschnitte geschätzt nach Fotos (Störer und Nieten weggelassen).
const A = [-1504.55, -261.27], L = 163.1, D = [-.99581, -.09142], N = [-D[1], D[0]], TUERME = [47.5, 115.6], SEITEN = [-4.5, 4.9], FELD = 3.4;
const deck = s => 130.87 + .42 * (1 - ((s - L / 2) / (L / 2)) ** 2);
// Oberkante des Obergurts über der Fahrbahn, abhängig vom Abstand zum Portal
const GURT = [[0, 8], [1.6, 7.35], [3.4, 6.5], [6.8, 5.35], [10.2, 4.5], [13.6, 3.85], [17, 3.45], [20.4, 3.3], [99, 3.3]];
const gurt = s => { const u = Math.min(...TUERME.map(t => Math.abs(s - t))); let i = 0; while (GURT[i + 1][0] < u) i++; const [a, b] = [GURT[i], GURT[i + 1]]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); };
const KNOTEN = (() => { const o = [], f = (a, b) => { const n = 2 * Math.round((b - a) / FELD / 2); for (let i = 0; i < n; i++) o.push(a + (b - a) * i / n); }; f(1.2, TUERME[0]); f(TUERME[0], TUERME[1]); f(TUERME[1], L - 1.2); o.push(L - 1.2); return o; })();
const ort = (s, q) => [A[0] + D[0] * s + N[0] * q, A[1] + D[1] * s + N[1] * q];
// Pfosten als Hindernis: x, z, Radius, erst ab dieser Höhe (unter der Brücke steht nichts im Weg)
export const PFOSTEN = SEITEN.flatMap(q => KNOTEN.flatMap((s, i) => i + 1 < KNOTEN.length ? [s, (s + KNOTEN[i + 1]) / 2] : [s]).map(s => [...ort(s, q), .28, 129])).concat(PFEILER);
export class Fachwerk {
  constructor(ctx) { this.ctx = ctx; this.g = null; this.sb = new Schilder(ctx); }
  update(x, z) { this.sb.update(x, z); const s = this.ctx.scene, d = Math.hypot(x + 1585.8, z + 268.7); if (d < 650 && !this.g) s.add(this.g = this._bau()); else if (d > 800 && this.g) { s.remove(this.g); this.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.g = null; } if (this.li) this.li.color.setScalar(.75 + 2.2 * (this.ctx.uniforms.night?.value || 0)); }
  _bau() {
    const T = this.ctx.THREE, G = new T.Group(), M = [new T.MeshStandardMaterial({ color: 0x77787a, roughness: .62, metalness: .25 }), new T.MeshStandardMaterial({ color: 0x9b968b, roughness: .92 }), this.li = new T.MeshBasicMaterial({ color: 0xffffff }), new T.MeshStandardMaterial({ color: 0x75504a, roughness: .9 }), new T.MeshStandardMaterial({ color: 0xdedcd2, roughness: .8 })], P = M.map(() => []), I = M.map(() => []);
    // Balken von a nach b (s, q, y), b1 in der Trägerebene, b2 quer dazu
    const balken = (m, a, b, b1, b2) => { const w = c => { const o = ort(c[0], c[1]); return new T.Vector3(o[0] + 1585, c[2], o[1] + 268); }, p = w(a), r = w(b), t = r.clone().sub(p).normalize(), quer = Math.abs(a[1] - b[1]) > .5, e2 = quer ? new T.Vector3(D[0], 0, D[1]) : new T.Vector3(N[0], 0, N[1]), e1 = new T.Vector3().crossVectors(t, e2).normalize(); const E = [p, r].map(c => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => c.clone().addScaledVector(e1, u * b1 / 2).addScaledVector(e2, v * b2 / 2))), Q = (...v) => { const k = P[m].length / 3; for (const c of v) P[m].push(c.x, c.y, c.z); I[m].push(k, k + 1, k + 2, k, k + 2, k + 3); }; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; Q(E[0][i], E[0][j], E[1][j], E[1][i]); } Q(E[0][3], E[0][2], E[0][1], E[0][0]); Q(E[1][0], E[1][1], E[1][2], E[1][3]); };
    for (const q of SEITEN) {
      const n = KNOTEN.length, unten = s => deck(s) + .3, turm = s => TUERME.some(t => Math.abs(s - t) < .2);
      for (let i = 0; i < n; i++) { const s = KNOTEN[i], y = deck(s), h = gurt(s), w = turm(s);
        balken(1, [s - .35, q, y + .2], [s + .35, q, y + .2], .5, .62); // Sockel
        if (i && i < n - 1) { if (w) for (const e of [-.42, .42]) balken(0, [s + e, q, unten(s)], [s + e * .55, q, y + h - .1], .3, .42); else balken(0, [s, q, unten(s)], [s, q, y + h - .3], .24, .34); }
        if (i + 1 < n) { const r = KNOTEN[i + 1], y1 = deck(r), h1 = gurt(r);
          const teile = w || turm(r) ? [0, .45, 1] : [0, 1]; for (let k = 0; k + 1 < teile.length; k++) { const a = s + (r - s) * teile[k], b = s + (r - s) * teile[k + 1]; let ya = deck(a) + gurt(a), yb = deck(b) + gurt(b); balken(0, [a, q, ya - .2], [b, q, yb - .2], .4, .5); balken(0, [a, q, ya + .01], [b, q, yb + .01], .05, .66); }
          balken(1, [s, q, y + .1], [r, q, y1 + .1], .34, .46); // Schrammbord
          const auf = i % 2 == 0; balken(0, auf ? [s + .3, q, unten(s)] : [s, q, y + h - .45], auf ? [r, q, y1 + h1 - .45] : [r - .3, q, unten(r)], .34, .32);
          const m = (s + r) / 2, ym = deck(m) + gurt(m) - .47, v = q < 0 ? .12 : -.12; if (i % 2) balken(2, [m - .45, q + v, ym], [m + .45, q + v, ym], .07, .2); } }
      balken(0, [KNOTEN[0], q, unten(0)], [KNOTEN[0], q, deck(0) + gurt(0) - .2], .4, .42); balken(0, [KNOTEN[n - 1], q, unten(L)], [KNOTEN[n - 1], q, deck(L) + gurt(L) - .2], .4, .42);
    }
    // Portale: oberer flacher Bogen, unterer Bogen, dazwischen Stäbe
    for (const s of TUERME) { const y = deck(s), q0 = SEITEN[0], q1 = SEITEN[1], n = 12, ob = t => y + 7.85 - .55 * Math.sin(Math.PI * t), un = t => y + 4.9 + 1.55 * Math.sin(Math.PI * t), Q = t => q0 + (q1 - q0) * t; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; balken(0, [s, Q(a), ob(a)], [s, Q(b), ob(b)], .24, .36); balken(0, [s, Q(a), un(a)], [s, Q(b), un(b)], .24, .36); if (i && i % 2 == 0) balken(0, [s, Q(a), un(a)], [s, Q(a) + .001, ob(a)], .1, .1); } }
    // roter Radstreifen auf der Südseite mit weißer Linie, nach Foto
    for (const [m, a, b, h] of [[3, -4.05, -2.3, .05], [4, -2.3, -2.16, .055]]) for (let s = 0; s < L; s += 5) { const r = Math.min(L, s + 5), k = P[m].length / 3; for (const [u, q] of [[s, a], [r, a], [r, b], [s, b]]) { const o = ort(u, q); P[m].push(o[0] + 1585, deck(u) + h, o[1] + 268); } I[m].push(k, k + 1, k + 2, k, k + 2, k + 3); }
    P.forEach((p, i) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setIndex(I[i]); g.computeVertexNormals(); const m = new T.Mesh(g, M[i]); M[i].side = T.DoubleSide; m.position.set(-1585, 0, -268); m.castShadow = i < 2; m.receiveShadow = i != 2; m.updateMatrix(); m.matrixAutoUpdate = false; G.add(m); });
    return G;
  }
}
