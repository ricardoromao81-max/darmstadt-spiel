// Flora: Bäume (nah, mittel, fern), Hecken, Büsche, Gras, Farne, Waldboden.
// Alles prozedural: Texturen per Canvas, Geometrie im Code, Fernbilder aus den eigenen Nahmodellen.
import * as THREE from 'three'; import { etcGeht, stapelRoh } from './etc.js'; import { Lagen, quelle, verfaelscht } from './lagen.js'; import { NET } from './street.js';

/* ------------------------------------------------------------------ Hilfen */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mix = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rngOf(s) { // mulberry32
  let a = s >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hash2(i, j, k) { // schneller Zellenhash 0..1
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296;
}
function vnoise(x, z, s) {
  const i = Math.floor(x), j = Math.floor(z); let u = x - i, v = z - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return mix(mix(hash2(i, j, s), hash2(i + 1, j, s), u), mix(hash2(i, j + 1, s), hash2(i + 1, j + 1, s), u), v);
}

/* ---------------------------------------------------------------- Ebenen */
// Reihenfolge im Texturarray: Zweige, Laubballen, Rinden, Bodenpflanzen
const LEAF = ['linden', 'maple', 'plane', 'chestnut', 'oak', 'birch', 'poplar', 'fruit', 'spruce', 'pine', 'beech', 'robinia', 'shrub'];
const NL = LEAF.length;
const BARK = ['linden', 'maple', 'plane', 'chestnut', 'oak', 'birch', 'poplar', 'fruit', 'spruce', 'pine', 'beech', 'robinia'];
const L_BARK = 2 * NL, L_EXTRA = L_BARK + BARK.length;
const EXTRA = ['tuft', 'tall', 'daisy', 'butter', 'poppy', 'nettle', 'parsley', 'fern', 'litter', 'wheat', 'hedge', 'seedling', 'lawn'];
const LX = {}; EXTRA.forEach((n, i) => { LX[n] = L_EXTRA + i; });
const N_LAYERS = L_EXTRA + EXTRA.length;

const LEAFCOL = { linden: '#587a33', maple: '#4b722f', plane: '#5f7f3d', chestnut: '#3f642a', oak: '#4a682d', birch: '#698a42', poplar: '#54753a', fruit: '#54763a', spruce: '#2c472f', pine: '#466347', beech: '#48702d', robinia: '#5f8447', shrub: '#567b37' };
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const css = (c, k = 1, dr = 0, a = 1) => `rgba(${clamp(c[0] * k + dr, 0, 255) | 0},${clamp(c[1] * k + dr * .5, 0, 255) | 0},${clamp(c[2] * k - dr * .3, 0, 255) | 0},${a})`;

/* ------------------------------------------------------- Blattformen (Länge 1 nach -y) */
function outline(g, w, n = 22) { // symmetrische Kontur aus Breitenprofil
  g.moveTo(0, 0);
  for (let i = 1; i <= n; i++) g.lineTo(w(i / n), -i / n);
  for (let i = n - 1; i >= 1; i--) g.lineTo(-w(i / n), -i / n);
  g.closePath();
}
function palmate(g, tips, notch) { // gelappte Blätter: Spitzen [Winkel, Länge]
  g.moveTo(0, 0);
  const pts = [];
  for (let i = 0; i < tips.length; i++) {
    const [a, l] = tips[i];
    if (i) { const b = (tips[i - 1][0] + a) / 2, m = Math.min(tips[i - 1][1], l) * notch; pts.push([b, m]); }
    pts.push([a - .17, l * .72], [a - .06, l * .8], [a, l], [a + .06, l * .8], [a + .17, l * .72]);
  }
  for (const [a, l] of pts) g.lineTo(Math.sin(a) * l * .72, -.18 - Math.cos(a) * l * .8);
  g.closePath();
}
const SHAPE = {
  linden: g => outline(g, t => .47 * Math.pow(Math.sin(Math.PI * Math.pow(t, .55)), .8) * (1 - .25 * t)),
  maple: g => palmate(g, [[-1.95, .55], [-1, .92], [0, 1], [1, .92], [1.95, .55]], .5),
  plane: g => palmate(g, [[-1.8, .6], [-.85, .95], [0, 1], [.85, .95], [1.8, .6]], .66),
  oak: g => outline(g, t => (.07 + .3 * Math.pow(Math.sin(Math.PI * Math.pow(t, 1.25)), .8)) * (1 + .32 * Math.sin(t * 26)), 40),
  birch: g => outline(g, t => t < .3 ? .38 * Math.sin(t / .3 * 1.57) : .38 * (1 - (t - .3) / .7) * (1 + .1 * Math.sin(t * 60)), 26),
  poplar: g => outline(g, t => t < .25 ? .46 * Math.sin(t / .25 * 1.57) : .46 * Math.pow(1 - (t - .25) / .75, .9)),
  fruit: g => outline(g, t => .3 * Math.sin(Math.PI * Math.pow(t, .85))),
  beech: g => outline(g, t => .33 * Math.pow(Math.sin(Math.PI * Math.pow(t, .85)), .85) * (1 + .05 * Math.sin(t * 45)), 28),
  shrub: g => outline(g, t => .29 * Math.sin(Math.PI * Math.pow(t, .9))),
  leaflet: g => outline(g, t => .135 * Math.pow(Math.sin(Math.PI * Math.pow(t, 1.7)), .8)),
  oval: g => outline(g, t => .27 * Math.pow(Math.sin(Math.PI * t), .7)),
};
function oneLeaf(g, shape, x, y, a, s, col, k, dr) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  g.beginPath(); SHAPE[shape](g);
  const gr = g.createLinearGradient(-.4, 0, .4, -.3);
  gr.addColorStop(0, css(col, k * 1.1, dr)); gr.addColorStop(.49, css(col, k * 1.02, dr)); gr.addColorStop(.52, css(col, k * .84, dr)); gr.addColorStop(1, css(col, k * .92, dr));
  g.fillStyle = gr; g.fill();
  g.strokeStyle = css(col, k * 1.22, 10, .5); g.lineWidth = .03; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -.92); g.stroke();
  g.strokeStyle = css(col, k * 1.14, 6, .28); g.lineWidth = .02; g.beginPath();
  for (let i = 1; i < 6; i++) { const yy = -.12 - i * .12; g.moveTo(0, yy); g.lineTo(.26, yy - .14); g.moveTo(0, yy); g.lineTo(-.26, yy - .14); }
  g.stroke(); g.restore();
}
function shadowBlob(g, x, y, r, a) { // Schatten nur auf vorhandenes Laub
  g.globalCompositeOperation = 'source-atop';
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(8,16,4,${a})`); gr.addColorStop(1, 'rgba(8,16,4,0)');
  g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalCompositeOperation = 'source-over';
}
function drawSpray(g, S, name, rng, wood = '#5b4a35') {
  const col = hex(LEAFCOL[name]);
  g.lineCap = 'round';
  if (name === 'spruce') { // flacher Fichtenwedel mit hängenden Nadelzweigen
    const needles = (x0, y0, x1, y1, len) => {
      const n = Math.hypot(x1 - x0, y1 - y0) / (S * .0036), k0 = .62 + rng() * .5, a = Math.atan2(y1 - y0, x1 - x0);
      g.strokeStyle = '#4b3826'; g.lineWidth = S * .006; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      for (let i = 0; i < n; i++) {
        const t = i / n, x = mix(x0, x1, t), y = mix(y0, y1, t), l = len * (1 - t * .35);
        g.lineWidth = S * .0042;
        for (const s of [-1, 1]) { const b = a + s * (.35 + rng() * .9), ll = l * (.6 + rng() * .6); g.strokeStyle = css(col, k0 * (.7 + rng() * .6) + t * .25, t > .8 ? 14 : 0); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * ll, y + Math.sin(b) * ll); g.stroke(); }
      }
    };
    for (let i = 0; i < 13; i++) {
      const t = i / 13, y = S * (.98 - t * .86), L = S * .47 * Math.pow(1 - t, .7) + S * .05;
      for (const s of [-1, 1]) {
        const a = .55 + rng() * .25, x1 = S / 2 + s * L * Math.cos(a - .15), y1 = y - L * Math.sin(a) * .6;
        needles(S / 2, y, x1, y1, S * .024);
        for (const q of [.4, .68]) needles(mix(S / 2, x1, q), mix(y, y1, q), mix(S / 2, x1, q) + s * L * .22, mix(y, y1, q) - L * .3, S * .021);
      }
    }
    needles(S / 2, S, S / 2, S * .06, S * .035); return;
  }
  if (name === 'pine') { // Kiefer: Nadelbüschel an Zweigenden
    const tufts = [];
    g.strokeStyle = '#7a5334';
    for (let i = 0; i < 24; i++) {
      const a = (i / 23 - .5) * 2.6 + (rng() - .5) * .2, l = S * (.2 + rng() * .52), y0 = S * (.99 - rng() * .3);
      const x = S / 2 + Math.sin(a) * l * .8, y = Math.max(S * .15, y0 - Math.cos(a) * l * .95);
      g.lineWidth = S * .007; g.beginPath(); g.moveTo(S / 2, y0); g.quadraticCurveTo(S / 2 + (x - S / 2) * .4, y + (y0 - y) * .3, x, y); g.stroke(); tufts.push([x, y, a]);
    }
    for (const [x, y, a] of tufts) for (let i = 0; i < 105; i++) {
      const b = a + (rng() - .5) * 3.5, l = S * (.08 + rng() * .07), k = .5 + rng() * .85;
      g.strokeStyle = css(col, k, rng() * 10); g.lineWidth = S * .0052; g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.sin(b) * l * .6, y - Math.cos(b) * l * .6, x + Math.sin(b + .15) * l, y - Math.cos(b + .15) * l); g.stroke();
    }
    return;
  }
  const SZ = { linden: .1, maple: .125, plane: .15, chestnut: .2, oak: .115, birch: .07, poplar: .085, fruit: .1, beech: .088, robinia: .24, shrub: .09 }[name];
  const NUM = { linden: 138, maple: 106, plane: 74, chestnut: 40, oak: 128, birch: 170, poplar: 155, fruit: 130, beech: 172, robinia: 40, shrub: 165 }[name];
  const LAUBFEIN = S < 256 ? 0 : 1, gz = LAUBFEIN ? .58 : 1, gn = LAUBFEIN ? NUM * 2.5 | 0 : NUM;
  // Zweiggerüst
  const tw = [[S * .5, S, S * (.5 + (rng() - .5) * .1), S * .2]];
  for (let i = 0; i < 8; i++) {
    const s = i & 1 ? 1 : -1, y = S * (.92 - i * .085), a = .8 + rng() * .4, L = S * (.52 - i * .03) * (.85 + rng() * .3);
    tw.push([S * .5, y, S * .5 + s * Math.sin(a) * L, y - Math.cos(a) * L]);
  }
  if (LAUBFEIN) for (const t of tw.slice(1)) for (const q of [.35, .62, .85]) { const dx = t[2] - t[0], dy = t[3] - t[1], b = (rng() < .5 ? -1 : 1) * (.5 + rng() * .5), l = .3 + rng() * .16, x = t[0] + dx * q, y = t[1] + dy * q; tw.push([x, y, x + (dx * Math.cos(b) - dy * Math.sin(b)) * l, y + (dx * Math.sin(b) + dy * Math.cos(b)) * l]); }
  g.strokeStyle = wood;
  tw.forEach((t, i) => { g.lineWidth = S * (i > 8 ? .004 : i ? .007 : .013); g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[2], t[3]); g.stroke(); });
  for (let i = 0; i < gn; i++) {
    const t = tw[i % tw.length], q = .14 + .89 * rng(), dir = Math.atan2(t[2] - t[0], -(t[3] - t[1]));
    let x = mix(t[0], t[2], q), y = mix(t[1], t[3], q);
    const s = S * SZ * gz * (.62 + rng() * .62), a = dir + (rng() < .5 ? -1 : 1) * (.35 + rng() * .85) * (q > .92 ? .3 : 1);
    const m = s * .95; // im Bild halten
    const ex = x + Math.sin(a) * s, ey = y - Math.cos(a) * s;
    if (ex < m * .15) x += m * .15 - ex; if (ex > S - m * .15) x -= ex - S + m * .15; if (ey < 4) y += 4 - ey;
    const f = i / gn, k = (LAUBFEIN ? .4 + .68 * f : .5 + .6 * f) * (.74 + rng() * .52) * (rng() < .06 ? 1.22 : 1), dr = (rng() - .35) * (LAUBFEIN ? 30 : 22);
    if (i % 3 === 0) shadowBlob(g, x + Math.sin(a) * s * .5, y - Math.cos(a) * s * .5 + s * .12, s * .75, .4);
    if (name === 'chestnut') { for (const b of [-2, 2, -1.25, 1.25, -.6, .6, 0]) oneLeaf(g, 'leaflet', x, y, a + b * .82, s * (1 - Math.abs(b) * .18), col, k * (.93 + rng() * .14), dr); }
    else if (name === 'robinia') {
      g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = css(col, 1.1, 10); g.lineWidth = S * .004; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s); g.stroke();
      for (let j = 1; j < 9; j++) for (const sd of [-1, 1]) oneLeaf(g, 'oval', 0, -s * j / 9, sd * 1.25, s * .27, col, k * (.9 + rng() * .2), dr);
      oneLeaf(g, 'oval', 0, -s, 0, s * .27, col, k, dr); g.restore();
    } else oneLeaf(g, name, x, y, a, s, col, k, dr);
  }
}
function drawClump(g, S, spray, rng) { // lockere Laubgruppe: dichter Kern, außen einzelne Zweige mit Lücken
  const N = 30;
  for (let i = 0; i < N; i++) {
    const f = i / N, a = i * 2.39996 + rng() * .9, outer = i < 17, r = S * (outer ? .2 + .13 * rng() : .15 * Math.sqrt(rng()));
    const s = S * (outer ? .3 + rng() * .12 : .34 + rng() * .1);
    g.save(); g.translate(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r); g.rotate(a + Math.PI / 2 + (rng() - .5) * 1.1);
    g.drawImage(spray, -s / 2, outer ? -s * .62 : -s * .45, s, s); g.restore();
    if (i % 5 === 4 && f < .85) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(14,26,6,.07)'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'source-over'; }
  }
}

/* ------------------------------------------------------------------ Rinde */
let _N = null; // kachelbares Rauschen 512², 3 Felder
function noiseTiles() {
  if (_N) return _N;
  const M = 512, out = [];
  for (let f = 0; f < 3; f++) {
    const a = new Float32Array(M * M); let amp = .5, tot = 0;
    for (let c = f === 2 ? 32 : 8, o = 0; o < 5 && c <= 256; o++, c *= 2) {
      const r = rngOf(77 + f * 31 + o), g = new Float32Array(c * c); for (let i = 0; i < g.length; i++) g[i] = r();
      const st = M / c;
      for (let y = 0; y < M; y++) {
        const gy = y / st, j = gy | 0; let v = gy - j; v = v * v * (3 - 2 * v); const j0 = j * c, j1 = ((j + 1) % c) * c;
        for (let x = 0; x < M; x++) {
          const gx = x / st, i = gx | 0; let u = gx - i; u = u * u * (3 - 2 * u); const i1 = (i + 1) % c;
          a[y * M + x] += amp * mix(mix(g[j0 + i], g[j0 + i1], u), mix(g[j1 + i], g[j1 + i1], u), v);
        }
      }
      tot += amp; amp *= .55;
    }
    for (let i = 0; i < a.length; i++) a[i] = clamp((a[i] / tot - .5) * 1.9 + .5, 0, 1);
    out.push(a);
  }
  return (_N = out);
}
function worley(seed, cx, cy) { // kachelbare Platten: Abstand F2-F1 und Zellwert
  const r = rngOf(seed), px = [], py = [], v = [];
  for (let i = 0; i < cx * cy; i++) { px.push(r()); py.push(r()); v.push(r()); }
  const res = [0, 0];
  return (u, w) => {
    const X = u * cx, Y = w * cy, i = Math.floor(X), j = Math.floor(Y); let a = 9, b = 9, id = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const q = ((j + dj + cy) % cy) * cx + (i + di + cx) % cx, dx = i + di + px[q] - X, dy = j + dj + py[q] - Y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < a) { b = a; a = d; id = q; } else if (d < b) b = d;
    }
    res[0] = b - a; res[1] = v[id]; return res;
  };
}
function barkPixels(name, S, out, off) { // rgb = Farbe, a = Höhe
  const [n0, n1, n2] = noiseTiles(), M = 511, q = 512 / S;
  const sm = (a, x, y) => a[((y & M) << 9) + (x & M)];
  const cells = { plane: worley(5, 6, 4), chestnut: worley(9, 11, 4), spruce: worley(3, 16, 7), pine: worley(8, 9, 3) }[name];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X = x * q | 0, Y = y * q | 0, big = sm(n0, X, Y), fine = sm(n2, X, Y), w = (sm(n0, X, Y + 90) - .5);
    let h, r, g, b;
    // Längsrisse: Rauschen in y gestreckt, seitlich verbogen
    const ridge = (fx, fy, wob) => { const v = sm(n1, X * fx + w * wob | 0, Y * fy | 0); return 1 - Math.abs(v * 2 - 1); };
    if (name === 'birch') {
      const l = sm(n1, X | 0, Y * 7 | 0), dark = sstep(.68, .76, l) * sstep(.35, .6, big), rough = sstep(.72, .85, sm(n0, X + 200, Y + 40));
      h = .7 - dark * .5 - rough * .3 + fine * .15; const k = .86 + fine * .16;
      r = 222 * k; g = 216 * k; b = 202 * k; const d = clamp(dark + rough * .8, 0, 1); r = mix(r, 52, d); g = mix(g, 46, d); b = mix(b, 40, d);
    } else if (name === 'plane') {
      const c = cells(x / S + w * .3 + (fine - .5) * .05, y / S + (sm(n1, X, Y) - .5) * .3), e = sstep(0, .05, c[0]), k = .8 + fine * .22 + (big - .5) * .25, v = c[1];
      const C = v < .24 ? [184, 178, 150] : v < .56 ? [158, 154, 124] : v < .84 ? [140, 135, 112] : [118, 112, 94];
      h = .3 + (1 - v) * .1 + e * .1 + v * .4; r = C[0] * k; g = C[1] * k; b = C[2] * k; const d = 1 - (1 - e) * .13; r *= d; g *= d; b *= d;
    } else if (name === 'chestnut' || name === 'spruce' || name === 'pine') {
      const c = cells(x / S + w * .1, y / S + (sm(n1, X, Y) - .5) * .08), e = sstep(.02, name === 'pine' ? .3 : .22, c[0]), k = (.66 + fine * .42 + c[1] * .12) * (.68 + .32 * e);
      const C = name === 'pine' ? [128, 104, 86] : name === 'spruce' ? [122, 97, 78] : [118, 104, 88];
      h = e * .75 + fine * .25; r = C[0] * k; g = C[1] * k; b = C[2] * k;
    } else if (name === 'beech') {
      const st = sm(n1, X, Y * 5 | 0); h = .5 + st * .12 + fine * .1; const k = .82 + fine * .12 + (big - .5) * .35 + (st - .5) * .14;
      r = 138 * k; g = 137 * k; b = 126 * k; const moss = sstep(.6, .85, sm(n0, X + 130, Y + 300)) * .4; r = mix(r, 92, moss); g = mix(g, 104, moss); b = mix(b, 66, moss);
    } else if (name === 'fruit') {
      const st = sm(n1, X, Y * 6 | 0), l = sstep(.66, .8, st); h = .6 - l * .3 + fine * .2; const k = .72 + fine * .3 + big * .15 - l * .22; r = 112 * k; g = 92 * k; b = 80 * k;
    } else {
      const P = { linden: [3, 1, 70, 2.2, 112, 104, 92], maple: [3, 1, 50, 2, 118, 108, 94], oak: [2, 1, 130, 1.25, 112, 100, 86], poplar: [2, 1, 170, 1.4, 118, 112, 98], robinia: [2, 1, 220, 1.1, 116, 100, 80] }[name];
      const rr = Math.pow(1 - ridge(P[0], P[1], P[2]), P[3] * .6), deep = 1 - Math.pow(ridge(P[0], P[1], P[2]), 5 / P[3]);
      h = clamp(deep * .8 + rr * .1 + fine * .15, 0, 1); const k = (.36 + deep * .5 + fine * .34) * (.9 + big * .2);
      r = P[4] * k; g = P[5] * k; b = P[6] * k; const moss = sstep(.62, .85, sm(n0, X + 90, Y + 210)) * .3; r = mix(r, 84, moss); g = mix(g, 92, moss); b = mix(b, 60, moss);
    }
    const o = off + (y * S + x) * 4; out[o] = clamp(r, 0, 255); out[o + 1] = clamp(g, 0, 255); out[o + 2] = clamp(b, 0, 255); out[o + 3] = clamp(h, 0, 1) * 255;
  }
}

/* --------------------------------------------------------- Bodenpflanzen */
function blade(g, x, y, h, lean, w, c) {
  g.fillStyle = c; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .6 + lean * .3, y - h * .6, x + lean, y - h); g.quadraticCurveTo(x + w * .9 + lean * .3, y - h * .55, x + w, y); g.closePath(); g.fill();
}
function drawExtra(g, S, name, rng, sprays) {
  const grass = [100, 128, 58], rnd = (a, b) => a + rng() * (b - a);
  const tuft = (n, hMin, hMax, spread = .4, c = grass) => {
    for (let i = 0; i < n; i++) { const f = i / n, o = rnd(-1, 1), x = S * (.5 + o * spread * .95), h = S * rnd(hMin, hMax) * (1 - .62 * o * o); const gr = g.createLinearGradient(0, S, 0, S - h), k = .6 + f * .45; gr.addColorStop(0, css(c, k * .78)); gr.addColorStop(.6, css(c, k)); gr.addColorStop(1, css(c, k * 1.18, 16)); blade(g, x, S, h, rnd(-.22, .22) * S * (h / S + .2), S * rnd(.006, .013), gr); }
  };
  const stem = (x, h, lean, c = '#6c8a45', w = .006) => { g.strokeStyle = c; g.lineWidth = S * w; g.beginPath(); g.moveTo(x, S); g.quadraticCurveTo(x, S - h * .6, x + lean, S - h); g.stroke(); return [x + lean, S - h]; };
  if (name === 'tuft') tuft(95, .3, .92);
  else if (name === 'lawn') { for (let i = 0; i < 260; i++) { const f = i / 260, x = rng() * S, h = S * rnd(.35, .95) * (1 - .25 * f), k = .46 + .32 * f, ln = rnd(-.09, .09) * S, w = S * rnd(.007, .013), c = css(grass, k * rnd(.85, 1.15), rnd(-6, 22)); for (const d of [-S, 0, S]) blade(g, x + d, S, h, ln, w, c); } }
  else if (name === 'tall') {
    tuft(60, .3, .75);
    for (let i = 0; i < 16; i++) { const h = S * rnd(.65, .96), [x, y] = stem(S * rnd(.15, .85), h, rnd(-.1, .1) * S, '#93935c', .005); for (let j = 0; j < 26; j++) { g.fillStyle = css([158, 142, 98], rnd(.75, 1.15)); g.beginPath(); g.ellipse(x + rnd(-.014, .014) * S, y + j * S * .0058, S * .0045, S * .012, rnd(-.6, .6), 0, TAU); g.fill(); } }
  } else if (name === 'daisy' || name === 'butter' || name === 'poppy') {
    tuft(name === 'poppy' ? 40 : 55, .2, .55);
    for (let i = 0; i < (name === 'poppy' ? 7 : 13); i++) {
      const [x, y] = stem(S * rnd(.12, .88), S * rnd(.5, .9), rnd(-.06, .06) * S), r = S * (name === 'daisy' ? .036 : name === 'butter' ? .027 : .055), sq = rnd(.45, .85);
      g.save(); g.translate(x, y); g.scale(1, sq);
      if (name === 'daisy') { for (let k = 0; k < 13; k++) { g.rotate(TAU / 13); g.fillStyle = k & 1 ? '#efece2' : '#dcd9cf'; g.beginPath(); g.ellipse(0, -r * .7, r * .2, r * .5, 0, 0, TAU); g.fill(); } g.fillStyle = '#d5a42a'; g.beginPath(); g.arc(0, 0, r * .38, 0, TAU); g.fill(); }
      else { const blue = name === 'poppy' && i % 3 === 2, C = blue ? [70, 88, 170] : name === 'butter' ? [222, 186, 38] : [196, 48, 30]; for (let k = 0; k < 5; k++) { g.rotate(TAU / 5); g.fillStyle = css(C, .82 + .08 * k); g.beginPath(); g.ellipse(0, -r * .55, r * .5, r * .6, 0, 0, TAU); g.fill(); } g.fillStyle = name === 'butter' ? '#b98f1c' : '#2a2320'; g.beginPath(); g.arc(0, 0, r * .25, 0, TAU); g.fill(); }
      g.restore();
    }
  } else if (name === 'nettle') {
    const c = [70, 104, 48];
    for (let i = 0; i < 9; i++) { const x0 = S * (.14 + i * .09), h = S * rnd(.55, .93), ln = rnd(-.06, .06) * S; stem(x0, h, ln, '#4d6a35', .008); for (let j = 0; j < 9; j++) { const t = .2 + j * .09, x = x0 + ln * t * t, y = S - h * t, s = S * .13 * (1.15 - t * .6); for (const d of [-1, 1]) oneLeaf(g, 'birch', x, y, d * rnd(1.2, 1.9), s, c, rnd(.65, 1.15), rnd(-4, 10)); } }
  } else if (name === 'parsley') {
    tuft(34, .2, .5, .4, [86, 122, 56]);
    for (let i = 0; i < 6; i++) { const [x, y] = stem(S * rnd(.2, .8), S * rnd(.62, .86), rnd(-.05, .05) * S, '#7b9450', .008); for (let k = 0; k < 11; k++) { const a = (k / 10 - .5) * 2, X = x + Math.sin(a) * S * .1, Y = y - Math.cos(a) * S * .05; g.strokeStyle = '#7b9450'; g.lineWidth = S * .003; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); for (let q = 0; q < 16; q++) { g.fillStyle = css([226, 226, 212], rnd(.8, 1.05)); g.beginPath(); g.arc(X + rnd(-.022, .022) * S, Y + rnd(-.012, .008) * S, S * .0055, 0, TAU); g.fill(); } } }
  } else if (name === 'fern') { // ein Wedel, Basis unten
    const c = [84, 122, 50];
    g.strokeStyle = '#6d7a3c'; g.lineWidth = S * .01; g.beginPath(); g.moveTo(S / 2, S); g.lineTo(S / 2, S * .02); g.stroke();
    for (let i = 0; i < 30; i++) { const t = i / 30, y = S * (.93 - t * .9), L = S * .47 * Math.pow(Math.sin(Math.PI * Math.min(1, .22 + t * .8)), .9) + S * .012; for (const s of [-1, 1]) { const n = 13, k0 = rnd(.75, 1.12); g.fillStyle = css(c, k0 * .85); g.beginPath(); g.moveTo(S / 2, y - S * .012); g.lineTo(S / 2 + s * L, y - L * .3); g.lineTo(S / 2, y + S * .012); g.fill(); for (let j = 0; j < n; j++) { const q = j / n, px = S / 2 + s * L * q, py = y - L * q * .3, ll = S * .028 * (1 - q * .75) + 1; g.fillStyle = css(c, k0 * (j & 1 ? .9 : 1.05), 6 * q); g.beginPath(); g.ellipse(px, py - ll * .5, ll * .36, ll * .8, s * .35, 0, TAU); g.ellipse(px, py + ll * .5, ll * .36, ll * .8, -s * .35, 0, TAU); g.fill(); } } }
  } else if (name === 'litter') {
    const C = [[104, 92, 62], [122, 106, 74], [86, 76, 52], [128, 116, 80], [96, 98, 58]];
    for (let i = 0; i < 150; i++) { const a = rng() * TAU, r = S * .43 * Math.sqrt(rng()); if (i % 2) shadowBlob(g, S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r, S * .06, .5); oneLeaf(g, ['beech', 'oak', 'beech', 'linden'][i & 3], S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r, rng() * TAU, S * rnd(.06, .1), C[i % 5], rnd(.6, 1.05), 0); }
    g.strokeStyle = '#5a4632'; g.lineWidth = S * .008; for (let i = 0; i < 4; i++) { const x = S * rnd(.25, .7), y = S * rnd(.25, .7); g.beginPath(); g.moveTo(x, y); g.lineTo(x + S * rnd(-.2, .2), y + S * rnd(-.2, .2)); g.stroke(); }
  } else if (name === 'wheat') {
    const c = [118, 138, 74]; tuft(70, .45, .82, .46, c);
    for (let i = 0; i < 26; i++) { const [x, y] = stem(S * rnd(.06, .94), S * rnd(.68, .9), rnd(-.04, .04) * S, '#98a05c'); for (let j = 0; j < 9; j++) for (const s of [-1, 1]) { g.fillStyle = css([160, 160, 92], rnd(.8, 1.1)); g.beginPath(); g.ellipse(x + s * S * .006, y - j * S * .0088, S * .0055, S * .011, s * .4, 0, TAU); g.fill(); } }
  } else if (name === 'hedge') { // kachelbar, deckend
    g.fillStyle = '#1b2a12'; g.fillRect(0, 0, S, S); const c = [78, 108, 48];
    for (let i = 0; i < 900; i++) { const x = rng() * S, y = rng() * S, s = S * rnd(.05, .085), a = rng() * TAU, k = .42 + .62 * i / 900 + rnd(-.1, .1), dr = rnd(-6, 12); for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -s && x + dx < S + s && y + dy > -s && y + dy < S + s) oneLeaf(g, 'shrub', x + dx, y + dy, a, s, c, k, dr); }
  } else if (name === 'seedling') {
    for (let i = 0; i < 5; i++) { const s = S * rnd(.36, .46), q = [-.62, .6, -.3, .32, 0][i], l = s * [.85, .8, 1.15, 1.05, 1.5][i] / (s / S * 2.4); g.save(); g.translate(S * .5, S); g.rotate(q * .8); g.drawImage(sprays[i % 2 ? 10 : 1], -s / 2, -l - s * .45, s, s); g.strokeStyle = '#5b4a35'; g.lineWidth = S * .009; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l + s * .3); g.stroke(); g.restore(); }
  }
}
// Mittlere Farbe je Laubballen, gemessen bei 256 Punkten. Nur für Browser, die gemalte Farben nicht zurückgeben. Neu messen: werkstatt/fehler/farbschutz
const MITTEL = [[65, 87, 33], [56, 81, 31], [70, 91, 41], [51, 76, 28], [55, 74, 29], [74, 90, 41], [62, 82, 38], [60, 80, 36], [41, 64, 37], [63, 83, 53], [55, 80, 30], [69, 92, 45], [62, 83, 34]];
function buildTextures(renderer, S) {
  const G = verfaelscht() ? new Lagen(renderer, S, S, N_LAYERS, true, Math.min(4, renderer.capabilities.getMaxAnisotropy())) : null, data = new Uint8Array(S * S * 4 * (G ? 1 : N_LAYERS)), avg = [], opt = { willReadFrequently: true };
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  const tmp = mk(), tg = tmp.getContext('2d', opt);
  const store = (c2d, layer) => {
    if (G) { const a = quelle(c2d.canvas, true, true); a.premultiplyAlpha = true; G.male(layer, { a }, 'c=texelFetch(a,p,0); if(c.a<.157){ vec4 m=textureLod(a,vec2(.5),12.); c.rgb=m.rgb/max(m.a,.001); }else c.rgb/=c.a;'); a.dispose(); avg[layer] = MITTEL[layer - NL]; return; } // Farbsaum wie unten
    const d = c2d.getImageData(0, 0, S, S).data; let r = 0, g = 0, b = 0, n = 1;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    r /= n; g /= n; b /= n; avg[layer] = [r, g, b];
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 40) { d[i] = r; d[i + 1] = g; d[i + 2] = b; } // Farbsaum vermeiden
    data.set(d, layer * S * S * 4);
  };
  const sprays = [];
  LEAF.forEach((n, i) => {
    const c = mk(), g = c.getContext('2d', opt); drawSpray(g, S, n, rngOf(100 + i), n === 'birch' ? '#6b4a3a' : undefined); store(g, i); sprays.push(c);
    tg.clearRect(0, 0, S, S); drawClump(tg, S, c, rngOf(200 + i)); store(tg, NL + i);
  });
  BARK.forEach((n, i) => { barkPixels(n, S, data, G ? 0 : (L_BARK + i) * S * S * 4); if (G) { const a = new THREE.DataTexture(data, S, S); a.colorSpace = THREE.SRGBColorSpace; a.needsUpdate = true; G.male(L_BARK + i, { a }, 'c=texelFetch(a,p,0);'); a.dispose(); } });
  EXTRA.forEach((n, i) => { tg.clearRect(0, 0, S, S); drawExtra(tg, S, n, rngOf(300 + i), sprays); store(tg, L_EXTRA + i); });
  _N = null; if (G) return { tex: G.fertig(), avg };
  const t = new THREE.DataArrayTexture(data, S, S, N_LAYERS);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true;
  return { tex: t, avg };
}

/* ------------------------------------------------------------- Baummodelle */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
class Builder {
  constructor() { this.p = []; this.n = []; this.u = []; this.d = []; this.i = []; }
  get nv() { return this.p.length / 3; }
  v(p, n, u, v, l, ao, fl, r) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.u.push(u, v); this.d.push(l, ao, fl, r); return this.nv - 1; }
  tube(pts, rad, sides, layer, fl0, fl1, ao0 = 1, ao1 = .6, flare = 0) {
    const T = V(), N = V(), B = V(), P = V(), Q = V(), n = pts.length; let prev = -1, len = 0;
    const rep = Math.max(1, Math.round(rad[0] * TAU / 1.1));
    N.set(1, 0, 0);
    for (let k = 0; k < n; k++) {
      T.subVectors(pts[Math.min(k + 1, n - 1)], pts[Math.max(k - 1, 0)]).normalize();
      N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < .01) N.set(0, 0, 1).addScaledVector(T, -T.z); N.normalize(); B.crossVectors(T, N);
      if (k) len += pts[k].distanceTo(pts[k - 1]);
      const f = k / (n - 1), base = this.nv;
      for (let s = 0; s <= sides; s++) {
        const a = s / sides * TAU; let r = rad[k]; if (flare) { const w = Math.pow(.5 + .5 * Math.sin(a * 5 + 1.3 * Math.sin(a * 2 + 1)), 1.6); r *= 1 + flare * Math.exp(-Math.max(0, pts[k].y) * 5.5) * (.18 + .95 * w) + .22 * flare * Math.exp(-Math.max(0, pts[k].y) * 1.6) * w + .035 * Math.sin(a * 3 + pts[k].y * 1.7); }
        Q.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); P.copy(pts[k]).addScaledVector(Q, r);
        this.v(P, Q, s / sides * rep, len / 1.1, layer, mix(ao0, ao1, f), mix(fl0, fl1, f), .5);
      }
      if (prev >= 0) for (let s = 0; s < sides; s++) { const a = prev + s, b = base + s; this.i.push(a, a + 1, b, b, a + 1, b + 1); }
      prev = base;
    }
  }
  card(base, up, right, w, h, layer, nf, ao, fl, r, drop = 0) { // Blattkarte, Ansatz unten in der Mitte
    const P = V(), n = V(), k = this.nv;
    for (let c = 0; c < 4; c++) {
      const s = c & 1 ? 1 : -1, t = c >> 1;
      P.copy(base).addScaledVector(right, s * w * .5).addScaledVector(up, t * h); P.y -= drop * t; nf(P, n);
      this.v(P, n, c & 1, 1 - t, layer, ao(P), fl * (.75 + .25 * t), r);
    }
    this.i.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
  }
}
// Gepflegte Gärten mit kurzem Rasen (Weltmeter): Orangerie Bessungen, Schlosshof Kranichstein
const RASEN = [[[129.1,-726.1],[249.5,-791.4],[313.9,-672.8],[193.5,-607.5]], [[98, 1636], [222, 1636], [222, 1828], [98, 1828]], [[3284, -2992], [3318, -3064], [3362, -3064], [3338, -2992]], [[1497, 1404], [1552, 1406], [1564, 1410], [1553, 1470], [1540, 1540], [1534, 1570], [1470, 1562], [1489, 1455]]];
const imHain = (a, b, c, d) => { const x = (a + c) / 2, z = (b + d) / 2, t = (x - 1035.3) * .955 - (z + 443.5) * .296, n = (x - 1035.3) * .296 + (z + 443.5) * .955; return Math.abs(n) < 5.5 && t > -8 && t < 86 || x > 1008 && x < 1023 && z > -440 && z < -401; }; // Efeuwände und Nischen im Platanenhain stehen in hain.js
const vorBild = (x, z) => [[1018.6, -419.6], [1099.5, -426.3], [1091.3, -457], [1016.7, -435.6], [1026, -405.4], [1058, -448.6]].some(q => Math.hypot(q[0] - x, q[1] - z) < 3); // vor Reliefs und Brunnen steht keine Platane
// Gemähte Parks, Schmuckplätze und Friedhöfe (Umrisse aus OSM): kein Wildgras, auch nicht am Wasser und am Wegrand
const PARK = [[[-54,454],[13,440],[20,472],[-47,486]],[[-61,-146],[-9,-157],[-39,-302],[-91,-291]],[[144,-880],[139,-840],[150,-838],[171,-857],[192,-869],[192,-876]],[[100,1891],[166,1891],[231,1887],[223,1642],[96,1645]],[[-662,233],[-622,411],[-583,405],[-624,225]],[[260,963],[239,1010],[240,1011],[232,1044],[235,1093],[267,1089],[276,1090],[285,1092],[333,1120],[356,1128],[372,1130],[379,1135],[419,1090],[410,1082],[395,1098],[394,1097],[395,1089],[387,1036],[369,1025],[377,1012],[340,984],[331,1001],[306,982]],[[809,1091],[823,1016],[793,1010],[778,1084]],[[-358,6867],[-392,7156],[-393,7180],[-385,7228],[-313,7285],[-25,7316],[-42,7138],[-152,7029],[-180,7034],[-238,6991],[-231,6933],[-282,6875]],[[-74,-4519],[-91,-4521],[-94,-4494],[-109,-4496],[-106,-4529],[-264,-4547],[-270,-4456],[-267,-4420],[-220,-4420],[-220,-4386],[-264,-4384],[-259,-4331],[-163,-4329],[36,-4357],[28,-4497],[30,-4537],[-71,-4546]],[[286,-1026],[283,-945],[340,-941],[346,-1027],[289,-1031]],[[-303,-552],[-286,-667],[-350,-671],[-356,-662],[-317,-548]],[[516,225],[484,299],[546,326],[590,224]],[[627,1757],[667,1738],[727,1730],[726,1578],[720,1573],[691,1574],[690,1594],[624,1600]],[[44,410],[60,490],[80,487],[64,406],[61,403],[53,402],[45,406]],[[-345,490],[-354,500],[-356,514],[-341,581],[-259,563],[-278,475]],[[616,1099],[627,1143],[631,1143],[633,1151],[623,1154],[626,1164],[679,1147],[685,1143],[680,1087]],[[300,-355],[316,-265],[334,-267],[320,-344]],[[1304,-800],[1333,-762],[1355,-720],[1380,-733],[1358,-777],[1327,-818]],[[1607,-1122],[1633,-1143],[1616,-1166],[1594,-1157]],[[283,-14],[280,-30],[232,-19],[217,-84],[227,-87],[224,-107],[217,-106],[213,-115],[221,-118],[224,-113],[252,-150],[247,-153],[251,-162],[259,-159],[258,-154],[267,-153],[277,-152],[278,-156],[287,-156],[288,-152],[308,-153],[309,-158],[316,-158],[317,-149],[312,-148],[328,-94],[330,-94],[342,-44],[292,-31],[296,-17],[334,-27],[355,-45],[358,-52],[360,-66],[341,-163],[337,-173],[326,-182],[280,-181],[266,-182],[254,-186],[242,-185],[232,-178],[199,-134],[194,-123],[195,-113],[212,-33],[217,-23],[224,-16],[230,-11],[240,-8]],[[-2791,301],[-2796,273],[-2791,257],[-2778,247],[-2758,241],[-2739,242],[-2725,250],[-2720,261],[-2714,285],[-2719,287],[-2716,297],[-2505,251],[-2535,114],[-2524,47],[-2523,-30],[-2534,-107],[-2552,-163],[-2580,-213],[-2617,-258],[-2662,-294],[-2714,-321],[-2770,-337],[-2827,-342],[-2885,-336],[-2940,-318],[-2991,-290],[-3035,-253],[-3072,-207],[-3098,-156],[-3114,-100],[-3119,-42],[-3113,15],[-3091,90],[-3059,161],[-3027,209],[-2995,357],[-2785,313],[-2786,301]],[[-1189,1323],[-1165,1396],[-1093,1407],[-996,1322],[-971,1345],[-881,1260],[-972,1168],[-984,1144],[-1019,1164],[-1000,1198],[-1159,1284],[-1151,1300]],[[1032,761],[1015,770],[1191,1154],[1466,1033],[1277,616],[1041,723],[1020,734]],[[-1324,206],[-1338,64],[-1393,69],[-1392,88],[-1386,105],[-1329,207]],[[129,-783],[102,-793],[-33,-820],[-44,-651],[-37,-647],[-32,-641],[-33,-604],[-49,-593],[-54,-513],[-53,-446],[24,-405],[21,-396],[30,-352],[43,-354],[45,-351],[50,-353],[91,-287],[68,-271],[78,-258],[64,-248],[57,-246],[70,-191],[75,-193],[69,-227],[75,-237],[85,-238],[97,-231],[107,-247],[108,-278],[195,-295],[195,-306],[209,-309],[209,-312],[300,-333],[296,-361],[289,-365],[353,-392],[301,-489],[251,-464],[243,-477],[245,-479],[221,-521],[222,-523],[180,-599],[196,-607],[133,-731]],[[128,-784],[131,-731],[195,-606],[321,-670],[291,-708],[243,-682],[197,-767],[155,-798]],[[1950,-409],[1949,-379],[1958,-338],[1972,-306],[1976,-286],[1984,-276],[1997,-273],[2007,-273],[2008,-266],[2047,-267],[2048,-274],[2075,-274],[2074,-302],[2100,-304],[2097,-411],[2037,-409],[2033,-405],[2028,-409]],[[1017,91],[1048,90],[1068,105],[1080,108],[1095,118],[1183,115],[1154,-52],[1144,-59],[1135,-59],[897,6],[896,54],[969,56],[976,71],[976,84],[981,101],[991,108],[1011,106],[1012,96]],[[24,1267],[19,1265],[-105,1252],[-262,1247],[-270,1265],[-279,1426],[-286,1459],[-287,1482],[-269,1483],[-268,1489],[-260,1489],[-258,1453],[-151,1438],[-150,1486],[-120,1485],[-121,1438],[-100,1439],[-67,1434],[-44,1427],[-43,1432],[-19,1436],[-16,1418],[-11,1417],[-10,1402],[16,1409],[30,1375],[5,1366],[-1,1353]],[[330,1638],[418,1630],[423,1650],[429,1752],[341,1760],[335,1758],[277,1747],[276,1732],[335,1730],[331,1650]],[[1462,-150],[1492,-143],[1530,-80],[1560,-20],[1570,20],[1500,60],[1440,60],[1443,-10],[1466,-48],[1456,-110]],[[1408,-45],[1420,-45],[1448,75],[1420,85],[1406,66]]].map(P => [Math.min(...P.map(q => q[0])), Math.min(...P.map(q => q[1])), Math.max(...P.map(q => q[0])), Math.max(...P.map(q => q[1])), P]), park = (x, z) => PARK.some(q => x > q[0] && x < q[2] && z > q[1] && z < q[3] && inPoly(q[4], x, z));
const HOF = [[3298, -3002], [3318, -3062], [3354, -3062], [3326, -3002]]; // kleine Hofbäume in Kranichstein
const inPoly = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const imGleis = (x, z) => { let h = false; NET.at(NET.rail, x, z, 2.7, () => { h = true; }); return h; };
import { sportrasen, imSandkasten } from './oeffentlich.js';
const gepflegt = (x, z) => sportrasen(x, z) || RASEN.some(P => inPoly(P, x, z)) || imGleis(x, z); // Rasengleis wird kurz gehalten
export const MODELS = [
  { n: 'Linde', leaf: 0, bark: 0, H: 16, D: 10, base: .22, tm: .33, a: 2.2, b: 1.5, irr: .5, blobs: 48, R: 1.5, cs: 1.2, limbs: 7, rise: 1.1, leader: .8 },
  { n: 'Ahorn', leaf: 1, bark: 1, H: 14, D: 11, base: .28, tm: .44, a: 2, b: 1.9, irr: .75, blobs: 44, R: 1.55, cs: 1.25, limbs: 6, rise: .8 },
  { n: 'Platane', leaf: 2, bark: 2, H: 20, D: 15, base: .27, tm: .52, a: 1.7, b: 2.1, irr: .95, blobs: 48, R: 1.85, cs: 1.5, limbs: 6, rise: .95, trunk: .44, wig: .1, open: 1 },
  { n: 'Kastanie', leaf: 3, bark: 3, H: 17, D: 13, base: .17, tm: .38, a: 2.8, b: 1.9, irr: .4, blobs: 52, R: 1.8, cs: 1.5, limbs: 6, rise: .5, trunk: .4 },
  { n: 'Eiche', leaf: 4, bark: 4, H: 18, D: 16, base: .28, tm: .48, a: 2, b: 2.2, blobs: 46, R: 1.98, cs: 1.5, limbs: 7, rise: .4, trunk: .46, wig: .16, open: 1 },
  { n: 'Birke', leaf: 5, bark: 5, H: 17, D: 7.5, base: .2, tm: .32, a: 2, b: 1.35, blobs: 44, R: 1.07, cs: 1.35, limbs: 8, rise: 1.3, droop: .95, trunk: .17, leader: .93 },
  { n: 'Pappel', leaf: 6, bark: 6, H: 24, D: 4.6, base: .05, tm: .34, a: 2.2, b: 1.45, irr: .35, blobs: 54, R: 0.95, cs: 1.25, limbs: 12, rise: 2.6, trunk: .34, leader: .93 },
  { n: 'Obstbaum', leaf: 7, bark: 7, H: 5.5, D: 5.2, base: .26, tm: .45, a: 2, b: 2.2, blobs: 30, R: 0.86, cs: .78, limbs: 5, rise: .6, trunk: .13, wig: .12, cards: 760 },
  { n: 'Fichte', leaf: 8, bark: 8, H: 22, D: 7, conifer: 1, trunk: .24 },
  { n: 'Kiefer', leaf: 9, bark: 9, H: 20, D: 8, base: .5, tm: .58, a: 1.5, b: 2.6, irr: 1.25, lagen: 5, blobs: 30, R: 1.3, flat: .36, cs: 1.15, limbs: 10, rise: .12, trunk: .27, wig: .16, leader: .95, open: 1 },
  { n: 'Buche (Wald)', leaf: 10, bark: 10, H: 26, D: 9.5, base: .42, tm: .5, a: 1.9, b: 1.9, blobs: 44, R: 1.50, cs: 1.45, limbs: 8, rise: 1.25, trunk: .3 },
  { n: 'Robinie', leaf: 11, bark: 11, H: 15, D: 9, base: .4, tm: .55, a: 1.6, b: 1.7, blobs: 27, R: 1.15, flat: .42, cs: 1.2, limbs: 9, rise: .95, wig: .13, open: 1, trunk: .2, cards: 700 },
  { n: 'Busch', leaf: 12, bark: 7, H: 2.2, D: 2.6, base: 0, tm: .4, a: 3, b: 2, blobs: 15, R: 0.55, cs: .6, limbs: 6, rise: 1, shrub: 1, cards: 300 },
  { n: 'Laubbaum (Wald)', leaf: 1, bark: 0, H: 24, D: 8.5, base: .42, tm: .48, a: 1.9, b: 1.8, blobs: 41, R: 1.42, cs: 1.45, limbs: 7, rise: 1.3, trunk: .27 },
  { n: 'Eiche (Wald)', leaf: 4, bark: 4, H: 24, D: 9.5, base: .44, tm: .55, a: 1.9, b: 2.1, blobs: 38, R: 1.50, cs: 1.45, limbs: 7, rise: .8, trunk: .32, wig: .13, open: 1 },
  { n: 'Buche (Rand)', leaf: 10, bark: 10, H: 22, D: 13, base: .07, tm: .36, a: 3, b: 2, irr: .38, blobs: 58, R: 1.85, cs: 1.5, limbs: 9, rise: .8, trunk: .4 },
];
const A2C_BLEND = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }; // Deckung nur für MSAA, Bildalpha bleibt 1
const NM = MODELS.length, SHRUB = 12;

function buildModel(c, seed, q0 = 2) {
  const rng = rngOf(seed), rs = () => rng() * 2 - 1, near = new Builder(), mid = new Builder();
  const { H, D } = c, bark = L_BARK + c.bark, spray = c.leaf, clump = NL + c.leaf, Y = V(0, 1, 0);
  const tr = c.trunk || H * .019, tmp = V();
  if (c.conifer) { // Fichte: Astquirle mit hängenden Wedeln
    const pts = [], rad = []; for (let k = 0; k <= 6; k++) { const t = k / 6; pts.push(V(rs() * .04, H * .985 * t, rs() * .04)); rad.push(tr * (1 - t * .96)); }
    near.tube(pts, rad, 12, bark, 0, .4, 1, .6, .5); mid.tube([pts[0], pts[3], pts[6]], [tr * 1.05, rad[3], .02], 5, bark, 0, .4);
    const nf0 = (P, n) => { n.set(P.x, D * .22 + (P.y > H * .93 ? 1 : 0), P.z).normalize(); };
    const whorl = (B, levels, per, fine) => {
      for (let l = 0; l < levels; l++) {
        const t = Math.pow(l / levels, .92), y = H * (.15 + .82 * t), L = (D / 2) * Math.pow(1 - t, .82) * 1.06 + .22, m = Math.max(4, Math.round(per * (1 - t * .45)));
        for (let k = 0; k < m; k++) {
          const a = k / m * TAU + l * 2.4 + rs() * .22, ll = L * (.8 + rng() * .32), el = mix(-.42, .75, Math.pow(t, 1.5)) + rs() * .08;
          const dir = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)), side = V(-Math.sin(a), 0, Math.cos(a)), o = V(0, y, 0), r = rng();
          const ao = P => clamp(.22 + .85 * Math.hypot(P.x, P.z) / L, 0, 1) * mix(.72, 1, t), w = Math.max(Math.min(ll * .95, 2.3) * (fine ? 1 : 1.35), fine ? .5 : 1);
          B.card(o, dir, side, w, ll, spray, nf0, ao, .7, r, ll * .07);
          if (fine) { const u2 = V().crossVectors(side, dir), s2 = side.clone().multiplyScalar(.55).addScaledVector(u2, .85).normalize(); B.card(tmp.copy(o).addScaledVector(dir, ll * .15).clone(), dir, s2, w * .8, ll * .82, spray, nf0, P => ao(P) * .86, .7, rng(), ll * .13); }
          else if (k % 2 === 0) B.card(o, dir, Y.clone().addScaledVector(dir, -dir.y).normalize(), w * .55, ll * .95, spray, nf0, P => ao(P) * .85, .7, r);
        }
      }
    };
    whorl(near, 26, 8, true); whorl(mid, 18, 5, false);
    for (const B of [near, mid]) for (const a of [0, 1.57]) B.card(V(0, H * .945, 0), Y, V(Math.cos(a), 0, Math.sin(a)), .7, H * .055, spray, nf0, () => 1, .7, .6);
    return finish(near, mid, c);
  }
  const y0 = H * c.base, ch = H - y0, Rm = D / 2, flat = c.flat || .82, ph = rng() * 9;
  const env = (t) => t < c.tm ? mix(c.shrub ? .75 : .3, 1, Math.pow(Math.max(0, 1 - Math.pow((c.tm - t) / c.tm, c.a)), 1 / c.a)) : Math.pow(Math.max(0, 1 - Math.pow((t - c.tm) / (1 - c.tm), c.b)), 1 / c.b);
  // Laubballen: dichte Verteilung an der Kronenhülle
  const blobs = [], cc = V(0, y0 + ch * c.tm * 1.05, 0);
  let tries = 0, md = c.R * 1.3;
  while (blobs.length < c.blobs && tries++ < 6000) {
    if (tries % 350 === 0) md *= .93;
    const t0 = .03 + rng() * .95, t = c.lagen ? clamp((Math.floor(t0 * c.lagen) + .5 + rs() * .3) / c.lagen, .06, .96) : t0, a = rng() * TAU, R = c.R * (.62 + .62 * Math.pow(rng(), 1.3)) * mix(1, .8, t);
    const irr = 1 + (c.irr ?? 1) * (.22 * Math.sin(a * 2 + ph + t * 3) + .21 * Math.sin(a * 3 - ph * 2 + t * 8) + .07 * Math.sin(a * 5 + ph * 3 - t * 13)), inner = rng() < .16;
    const rr = Math.max(0, env(t) * Rm * irr - R * .72) * (inner ? .35 : .76 + rng() * .32), y = clamp(y0 + t * ch, c.shrub ? R * .5 : y0 + R * .3, H - R * flat * .95);
    const p = V(Math.cos(a) * rr, y, Math.sin(a) * rr); let ok = true;
    for (const b of blobs) if (Math.hypot(p.x - b.p.x, (p.y - b.p.y) * 1.2, p.z - b.p.z) < md) { ok = false; break; }
    if (ok) blobs.push({ p, R, r: rng() });
  }
  // Stamm
  const top = c.shrub ? .1 : (c.leader || .72), wig = c.wig || .05, yT = y0 + ch * top, trunkAt = (y) => V(Math.sin(y * .55 + ph) * wig * y * .09, y, Math.cos(y * .43 + ph * 2) * wig * y * .09);
  const rT = (y) => tr * Math.pow(clamp(1 - y / (yT * 1.04), 0, 1), .75) * (y > y0 ? .85 : 1) + .015;
  if (!c.shrub) {
    const pts = [], rad = [], K = 10; for (let k = 0; k <= K; k++) { const y = yT * (k === 1 ? .035 : k / K); pts.push(trunkAt(y)); rad.push(rT(y)); }
    const pn = [], rn = []; for (const y of [-.12, .06, .16, .32, .6, 1.1, ...Array.from({ length: 8 }, (_, k) => mix(1.1, yT, Math.pow((k + 1) / 8, 1.1)))]) { pn.push(trunkAt(Math.max(0, y)).setY(y)); rn.push(rT(Math.max(0, y))); }
    near.tube(pn, rn, q0 ? 16 : 10, bark, 0, .3, 1, .45, 1.05); mid.tube([pts[0], pts[1], pts[4], pts[K]], [tr * 1.45, tr * 1.1, rad[4], .03], 6, bark, 0, .3, 1, .45);
  }
  // Leitäste: Ballen nach Richtung gruppieren
  const bez = (a, b, d, t) => V().copy(a).multiplyScalar((1 - t) * (1 - t)).addScaledVector(b, 2 * t * (1 - t)).addScaledVector(d, t * t);
  const groups = Array.from({ length: c.limbs }, () => []);
  blobs.forEach(b => { const lv = clamp((b.p.y - y0) / ch, 0, .999); b.g = (c.leader ? Math.floor(lv * c.limbs) : Math.floor(((Math.atan2(b.p.z, b.p.x) / TAU + 1) % 1) * c.limbs)); groups[b.g].push(b); });
  groups.forEach((gr, gi) => {
    if (!gr.length) return;
    gr.sort((a, b) => Math.hypot(b.p.x, b.p.z) + b.p.y * .4 - Math.hypot(a.p.x, a.p.z) - a.p.y * .4);
    const tip = gr[0], hd = Math.hypot(tip.p.x, tip.p.z), ys = c.shrub ? 0 : clamp(tip.p.y - hd * c.rise - .4, y0 * (c.shrub ? 1 : .92), yT * .93) + (c.leader ? 0 : gi % 3 * ch * .035);
    const s = c.shrub ? V(rs() * .18, 0, rs() * .18) : trunkAt(ys), e = V().lerpVectors(s, tip.p, .92), m = V((s.x + e.x) * .5 + rs() * wig * hd, c.rise > 1 ? mix(s.y, e.y, .42) : mix(s.y, e.y, .72), (s.z + e.z) * .5 + rs() * wig * hd);
    const r0 = c.shrub ? .028 : Math.max(.03, rT(ys) * (c.leader ? .42 : .56)), pts = [], rad = [], K = 6;
    for (let k = 0; k <= K; k++) { const t = k / K, q = bez(s, m, e, t); if (k && k < K) { q.x += rs() * wig * .8 * r0 * 5; q.y += rs() * wig * r0 * 5; q.z += rs() * wig * .8 * r0 * 5; } pts.push(q); rad.push(mix(r0, r0 * .2, Math.pow(t, .8))); }
    near.tube(pts, rad, q0 ? 8 : 5, bark, .1, .6, .75, .5); if (hd > Rm * .25 || c.shrub) mid.tube([pts[0], pts[3], pts[K]], [r0 * 1.1, rad[3], .02], 3, bark, .1, .6, .7, .5);
    for (let q = 1; q < gr.length; q++) { // Seitenäste
      const b = gr[q]; let best = 1, bd = 1e9; for (let k = 1; k < K; k++) { const w = pts[k].distanceTo(b.p) + Math.max(0, pts[k].y - b.p.y) * 1.2; if (w < bd) { bd = w; best = k; } }
      const S0 = pts[best], E = V().lerpVectors(S0, b.p, .95), Mi = V().lerpVectors(S0, E, .5); Mi.y += bd * .1; Mi.x += rs() * .12 * bd; Mi.z += rs() * .12 * bd; const rr = Math.min(rad[best] * .7, .02 + bd * .018);
      near.tube([S0, bez(S0, Mi, E, .35), bez(S0, Mi, E, .7), E], [rr, rr * .75, rr * .5, rr * .25], 3, bark, .25, .65, .6, .45);
    }
  });
  // Laub
  const total = (c.cards || 1240) * (q0 ? 1 : .56) | 0, sumR = blobs.reduce((s, b) => s + b.R * b.R, 0), dr = c.droop || 0, nrm = V();
  const depth = (P) => { const t = clamp((P.y - y0) / ch, 0, 1), e = env(t) * Rm + .3, q = Math.hypot(P.x, P.z) / e; return clamp(Math.max(q, sstep(c.tm, 1, t)), 0, 1.1); };
  const shade = (b) => (P) => clamp((.4 + .6 * Math.pow(depth(P), 1.5)) * (.87 + .13 * clamp((P.y - b.p.y) / (b.R * flat) * .8 + .5, 0, 1)) * (.86 + .14 * clamp((P.y - y0) / ch * 1.6, 0, 1)), .2, 1);
  const jit = V(); // Streuung je Zweig, sonst wirkt die Krone wie aus Kugeln
  const nfOf = (b, k) => (P, n) => { n.subVectors(P, b.p).multiplyScalar(k / b.R); nrm.subVectors(P, cc); nrm.y *= .8; nrm.normalize(); n.addScaledVector(nrm, .8); n.y += .22; n.x += jit.x; n.y += jit.y; n.z += jit.z; n.normalize(); };
  const dirv = V(), up = V(), rt = V(), pn = V();
  for (const b of blobs) {
    const luft = c.shrub ? 1 : b.r < .16 ? .35 : .82 + .3 * b.r, n = Math.round(total * b.R * b.R / sumR * luft), nf = nfOf(b, .3), sh = shade(b);
    nrm.subVectors(b.p, cc).normalize(); const out = nrm.clone();
    for (let i = 0; i < n; i++) {
      for (let q = 0; q < 8; q++) { dirv.set(rs(), rs(), rs()); if (dirv.lengthSq() > 1 || dirv.lengthSq() < .05) continue; dirv.normalize(); if (dirv.dot(out) + dirv.y * .35 > -.35 + rng() * .3) break; }
      const lng = rng() < .2, cs = c.cs * (q0 ? 1 : 1.26) * (.72 + rng() * .5), rr = b.R * (lng ? 1.02 + rng() * .28 : .4 + .62 * Math.sqrt(rng()));  jit.set(rs() * .42, rs() * .35, rs() * .42); const P = V(b.p.x + dirv.x * rr, b.p.y + dirv.y * rr * flat, b.p.z + dirv.z * rr);
      up.copy(dirv); up.x += rs() * .8; up.y += rs() * .6 + .12 - dr * 1.7; up.z += rs() * .8; up.normalize();
      if (rng() < .5) { pn.copy(dirv); pn.y += .55; } else pn.set(rs(), rs() * .6 + .4, rs()); // halb Schuppen, halb abstehend
      pn.addScaledVector(up, -pn.dot(up)); if (pn.lengthSq() < .02) pn.set(1, 0, 0).addScaledVector(up, -up.x); pn.normalize(); rt.crossVectors(up, pn).normalize();
      P.addScaledVector(up, -cs * .35); near.card(P, up, rt, cs, cs * (1 + dr * .35), spray, nf, sh, .75 + .25 * rng(), clamp(.12 + b.r * .24 + rng() * .56, 0, 1));
    }
    // innerer Ballen macht die Krone dicht; mittlere Stufe: wenige große Ballen
    const cross = (B, k, count, ao) => { for (let i = 0; i < count; i++) { const a = b.r * 6 + i / count * Math.PI, w = b.R * k, U = V(Math.cos(a + 1) * .35 * (i & 1 ? 1 : -1), 1, Math.sin(a + 1) * .35).normalize(), Rr = V(Math.cos(a), 0, Math.sin(a)); Rr.addScaledVector(U, -Rr.dot(U)).normalize(); const hh = w * mix(flat, 1, .4) * (1 + dr * .25); B.card(V().copy(b.p).addScaledVector(U, -hh * .5), U, Rr, w, hh, clump, nfOf(b, .1), P => sh(P) * ao, .7, clamp(b.r * .24 + .38 + rs() * .3, 0, 1)); } };
    jit.set(0, 0, 0); if (c.shrub || rng() < (c.open ? .12 : .3)) cross(near, 1.5, 2, .62);
    jit.set(rs() * .25, rs() * .2, rs() * .25); cross(mid, luft < .5 ? 1.7 : 2.95, 2, .97);
    const w = b.R * (luft < .5 ? 1.6 : 2.8); if (q0 || rng() < .6) mid.card(V(b.p.x, b.p.y + b.R * .22, b.p.z - w / 2), V(0, .12, 1).normalize(), V(1, 0, 0), w, w, clump, nfOf(b, .1), P => sh(P), .7, .35 + b.r * .3);
  }
  return finish(near, mid, c);
}
function finish(near, mid, c) {
  const mk = (B) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2)); g.setAttribute('aData', new THREE.Float32BufferAttribute(B.d, 4)); g.setIndex(B.i); return g; };
  let w = 0, h = 0, lo = 0; for (let i = 0; i < near.p.length; i += 3) { w = Math.max(w, Math.hypot(near.p[i], near.p[i + 2])); h = Math.max(h, near.p[i + 1]); lo = Math.min(lo, near.p[i + 1]); }
  const lb = []; for (const B of [near, mid]) for (let i = 0; i < B.p.length / 3; i++) if (B.d[i * 4] < L_BARK - .5) lb.push(B.p[i * 3 + 1]); lb.sort((a, b) => a - b); // Unterkante des Laubs
  return { near: mk(near), mid: mk(mid), w, h, lb: Math.max(.05, lb[lb.length * .004 | 0] || .05), tn: near.i.length / 3, tm: mid.i.length / 3, c };
}

/* --------------------------------------------------------------- Shader */
const G_COMMON = /* glsl */`
float fIgn(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715)))); }`;
const V_TREE_PARS = /* glsl */`
attribute vec4 aData; attribute vec4 iPos; attribute vec4 iPar; uniform vec4 uImp[${NM}];
uniform float uTime, uWind; uniform vec4 uBand;
varying vec2 vUvT; varying vec4 vD; varying vec3 vTint; varying vec2 vFade; varying float vDens;
vec3 fRotY(vec3 v, float s, float c){ return vec3(c*v.x+s*v.z, v.y, c*v.z-s*v.x); }
vec3 fTint(float s){ float a=fract(s*7.31), b=fract(s*13.7); if(s>=1.0) return vec3(0.95,0.36,0.62)*(0.86+0.28*b); vec3 t=mix(vec3(0.86,0.95,0.86),vec3(1.14,1.05,0.92),a); return t*(0.86+0.28*b); }
vec3 fTree(out float sn, out float cs){
  sn=sin(iPar.y); cs=cos(iPar.y);
  vec3 p=vec3(position.x*iPar.x, position.y*iPos.w, position.z*iPar.x);
  float li=floor(iPar.y/6.2831853); if(li>0.5){ vec4 im=uImp[int(iPar.w)]; float L=li>2.5?3.25:li>1.5?4.5:2.5, b=im.z*iPos.w, h=im.y*iPos.w; if(b<L&&h>L+1.0){ float hb=(h-L)/(h-b), k0=max(b*0.8,1.15*iPos.w), k1=max(b,1.35*iPos.w); if(aData.x<${(L_BARK - .5).toFixed(1)}) p.y=p.y<b?p.y+L-b:L+(p.y-b)*hb; else if(p.y>k0) p.y=p.y<k1?mix(k0,L+(k1-b)*hb,(p.y-k0)/(k1-k0)):L+(p.y-b)*hb; } } // Lichtraum über Straße und Weg, Laub wird nur verschoben, nicht gestreckt
  float yy=p.y, sd=iPar.z*6.283;
  p.xz+=vec2(sin(sd),cos(sd))*yy*0.035+vec2(sin(yy*0.35+sd*3.0),cos(yy*0.3+sd*5.0))*0.02*yy;
  p=fRotY(p,sn,cs);
  float ph=dot(iPos.xz,vec2(0.06,0.045)), gust=0.55+0.45*sin(uTime*0.55-ph*1.6+sin(uTime*0.21)*2.0);
  float amp=uWind*gust*yy*yy*0.0011/(1.0+yy*0.03);
  p.xz+=vec2(0.86,0.5)*amp*(0.6+0.4*sin(uTime*1.35+ph*9.0+sd));
  float fl=aData.z; float q=dot(position,vec3(0.7,0.5,0.9))+sd;
  p+=vec3(sin(uTime*1.7+q),0.6*sin(uTime*2.1+q*1.3),cos(uTime*1.5+q*0.8))*fl*uWind*0.085*gust*min(1.0,yy*0.3);
  if(aData.x<${(L_BARK - .5).toFixed(1)}) p+=vec3(sin(uTime*6.3+aData.w*40.0+uv.x*2.0),cos(uTime*7.1+aData.w*31.0+uv.y*2.0),sin(uTime*5.2+aData.w*57.0))*uWind*0.022;
  return p; }`;
const F_PARS = /* glsl */`
precision highp sampler2DArray;
uniform sampler2DArray uTex; uniform float uTexS;
varying vec2 vUvT; varying vec4 vD; varying vec3 vTint; varying vec2 vFade; varying float vDens;
float gLeaf, gAO;
${G_COMMON}
vec3 fDes(vec3 c){ return mix(vec3(dot(c,vec3(0.3,0.6,0.1))),c,0.52)*vec3(0.80,0.79,0.72); }
vec4 fTex(){ vec4 t=texture(uTex, vec3(vUvT, floor(vD.x+0.5))); if(vD.x<25.5||vD.x>37.5&&(vD.x<39.5||vD.x>42.5&&vD.x<43.5||vD.x>44.5&&vD.x<45.5||vD.x>46.5)) t.rgb=fDes(t.rgb); return t; }
float fEdge(vec3 vp){ vec3 n=cross(dFdx(vp),dFdy(vp)); float l=length(n); return l>1e-12?smoothstep(0.04,0.3,abs(dot(n/l,normalize(vp)))):1.0; }
float fSharp(float a){ vec2 dx=dFdx(vUvT)*uTexS, dy=dFdy(vUvT)*uTexS; float l=max(0.0,0.5*log2(max(dot(dx,dx),dot(dy,dy)))); return a*(1.0+l*0.13); }`;
const F_LIGHT = /* glsl */`
void RE_Direct_Leaf( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  float nl=dot(geometryNormal,directLight.direction);
  float w=mix(saturate(nl), saturate((nl+0.3)/1.3), gLeaf);
  vec3 lc=directLight.color; lc=mix(lc,vec3(dot(lc,vec3(.3,.55,.15)))*vec3(1.04,1.03,.86),gLeaf*.55); vec3 c=lc*BRDF_Lambert(material.diffuseColor); // Laub bleibt in der Abendsonne grün
  float vl=saturate(dot(-geometryViewDir,directLight.direction));
  float back=gLeaf*(0.34*saturate(0.45-nl)+1.05*vl*vl*vl*(0.30+0.70*gAO));   // Licht durch die Blätter
  vec3 durch=lc*BRDF_Lambert(mix(material.diffuseColor,sqrt(material.diffuseColor)*0.42,0.5))*vec3(1.02,1.10,0.42); // satter und gelber als das Blatt von vorn
  vec3 h=normalize(directLight.direction+geometryViewDir);
  float nh=saturate(dot(geometryNormal,h)), fr=pow(1.0-saturate(dot(geometryViewDir,h)),4.0), sp=gLeaf*gAO*(0.013*pow(nh,14.0)+(0.020+0.16*fr)*pow(nh,38.0)); // Wachsschicht: breiter Schimmer und kleine helle Blattspiegel
  reflectedLight.directDiffuse+=c*w*mix(0.10+0.98*gAO,1.0,0.08)+durch*back*0.8+directLight.color*sp;
}
#undef RE_Direct
#define RE_Direct RE_Direct_Leaf`;
const F_NORMAL = /* glsl */`vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;`;

/* >>> DACHBAEUME */
// Bäume auf Dächern und Terrassen. Ort [x, z] und Drehung des Hauses, Höhe des Bodens wie beim Wahrzeichen am Punkt tuer.
// Je Pflanze: längs, zur Straße, Höhe über dem Eingang, Baumhöhe, Kronenbreite, Art (8 Fichte, 9 Kiefer, 12 Busch). Standorte und Größen an Bildern abgelesen, geschätzt
const DACHBAEUME = { '0,-1': [{ c: [57.6, -172.2], ang: 1.7849, tuer: [4, .6], P: [
  [2.6, -8, 18.6, 7.4, 5.4, 9], [6.6, -11.6, 18.6, 6, 4.8, 9], [2, -11.8, 18.6, 4.2, 4.4, 9], [6.4, -5.6, 18.6, 5.2, 4.2, 9],
  [10, -.9, 14.2, 9, 6.4, 9], [6.8, -1.9, 14.2, 7.4, 5, 9], [4.4, -.3, 14.2, 5.4, 3.4, 8], [8.4, .1, 14.2, 5, 3, 8], [8.6, -3.4, 14.2, 8.4, 5.2, 9], [4, -9.6, 18.6, 5.4, 4.6, 9], [3.4, -3.4, 14.2, 6.6, 4.6, 9], [1.4, -14, 18.6, 3.4, 3.6, 9],
  [10.9, 5.6, 5.75, 7, 3, 8], [9.4, 4.8, 5.75, 5, 2.6, 8], [6.9, 5, 5.75, 5.2, 2.6, 8], [4.7, 4.2, 5.75, 3.6, 2.4, 8],
  [1.9, 1.8, 8.1, 1.5, 3, 12], [4.4, 2.6, 8.1, 1.8, 2.4, 12], [9.6, 2.4, 8, 2.2, 3, 12], [7, 2.7, 8.1, 1.6, 2.2, 12], [5.2, 2, 10.6, 1.4, 2, 12], [8.8, 2, 10.6, 1.6, 2.2, 12],
  [2.4, 5.4, 6.1, 1.7, 2.6, 12], [5.8, 6, 6.1, 1.6, 2.4, 12], [8.2, 5.9, 6.1, 1.9, 2.6, 12], [10.6, 3, 6.1, 2.4, 2.8, 12], [3.2, 3, 6.1, 1.6, 2.6, 12],
  [4, .3, 14.2, 3.2, 3.2, 12], [7.4, .3, 14.2, 4.2, 3.6, 12], [7.4, -3.2, 14.2, 4.6, 4, 12], [10.4, -3.4, 14.2, 4.4, 4, 12], [5.6, -3, 14.2, 4.8, 3.6, 12], [3.4, -5.4, 18.8, 2.6, 3.4, 12], [6.4, -5.2, 18.8, 2.4, 3.2, 12], [5, -.8, 14.2, 3.4, 3.4, 12], [9.6, -.9, 14.2, 3.2, 3.4, 12], [2.8, .2, 14.3, 1.7, 2.4, 12], [5.8, .6, 14, 2.6, 3, 12], [7.6, .7, 13.6, 2.4, 3, 12], [10.8, .4, 14, 2, 2.4, 12], [1.2, -13.4, 18.8, 2.4, 3.2, 12], [1, -9.6, 18.8, 2.2, 3, 12], [1.2, -6, 18.8, 2.4, 3, 12], [9.4, -5.2, 18.8, 2, 2.6, 12], [9.6, -12.8, 18.8, 2, 3, 12], [2.4, -15.3, 15, 1.3, 2, 12], [6, -15.3, 15, 1.1, 1.8, 12], [9.4, -15.3, 15, 1.4, 2, 12]] }] };
const dachbaeume = (f, ch, key) => { for (const h of DACHBAEUME[key] || []) { const c = Math.cos(h.ang), s = Math.sin(h.ang), W = (u, w) => [h.c[0] + u * c + w * s, h.c[1] - u * s + w * c], y = f.ctx.heightAt(...W(...h.tuer)); if (!Number.isFinite(y)) continue;
  const A = new Float32Array(h.P.flatMap(([u, w, o, H, D, art], i) => { const [x, z] = W(u, w); return [x, y + o, z, H, D, art, (i * .381966 + .13) % 1]; })); f._putSet(ch, A, h.P.length, false); ch.sets[ch.sets.length - 1].dach = true; } };
/* <<< DACHBAEUME */
export class Flora {
  constructor(ctx) {
    this.ctx = ctx; const r = ctx.renderer; this.quality = ctx.quality ?? 2;
    const t0 = performance.now();
    this.group = new THREE.Group(); this.group.name = 'flora'; this.group.matrixAutoUpdate = false; ctx.scene.add(this.group);
    this.a2c = this.quality > 0; // das Bildziel in post.js ist dort vierfach abgetastet
    const gp = ctx.atlasVoll && etcGeht(r); this.S = ctx.spar > 1 && !gp ? 128 : this.quality === 0 ? 256 : 512;
    const T = buildTextures(r, this.S); this.tex = T.tex; const roh = gp && T.tex.image.data; this.tex.onUpdate = t => { t.image.data = null; }; if (gp) new Promise(r => setTimeout(r, 5000)).then(() => stapelRoh(N_LAYERS, this.S, roh)).then(t => { t.anisotropy = T.tex.anisotropy; const alt = this.tex; this.tex = this.u.uTex.value = t; alt.dispose(); }).catch(e => console.warn('Laub', e.message)); this.avg = T.avg;
    this.models = MODELS.map((c, i) => buildModel(c, 1000 + i * 17, this.quality));
    const U = ctx.uniforms || {};
    this.u = {
      uTex: { value: this.tex }, uTexS: { value: this.S }, uTime: U.time || { value: 0 }, uWind: U.wind || { value: .4 },
      uSchP: { value: new THREE.Vector4(0, 0, 22, 0) }, uNearBand: { value: new THREE.Vector4(-2, -1, 50, 60) }, uMidBand: { value: new THREE.Vector4(50, 60, 150, 175) }, uFarBand: { value: new THREE.Vector4(150, 175, 1e6, 2e6) },
      uVegC: { value: new THREE.Vector3() }, uImp: { value: this.models.map(m => new THREE.Vector4(m.w * 1.02, m.h * 1.015, m.lb, 0)) }, uAlb: { value: null }, uNrm: { value: null },
    };
    this.chunks = new Map(); this.jobs = [];
    this._bakeImpostors(); this._freeMsaa(this.rt);
    this._initTrees(); this._initHedges(); this._initVeg();
    this.setQuality(this.quality);
    this._bk = { phase: 0, list: [], idx: 0, x: 1e9, z: 1e9, dirty: true, nCount: 0 };
    this._pool = []; this._out = []; this._last = new THREE.Vector3(1e9, 0, 0); this._fw = new THREE.Vector3();
    this.initMs = performance.now() - t0;
  }

  /* ---- Material ---- */
  _treeMaterial(kind) { // 'near' | 'mid' | 'far'
    const u = this.u, far = kind === 'far', a2c = this.a2c;
    const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, alphaToCoverage: a2c, ...(a2c ? A2C_BLEND : {}) }); m.name = 'flora_' + kind;
    m.customProgramCacheKey = () => 'flora_' + kind + a2c;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uTex: u.uTex, uTexS: u.uTexS, uTime: u.uTime, uWind: u.uWind, uBand: u[{ near: 'uNearBand', mid: 'uMidBand', far: 'uFarBand' }[kind]], uImp: u.uImp, uAlb: u.uAlb, uNrm: u.uNrm, uLod: this.ctx.lod ||= { value: new THREE.Vector4() }, uWK: this.ctx.uniforms.weitK ||= { value: 1e9 } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uLod; uniform float uWK;');
      const lodV = (t, ...w) => String.raw(t, ...w).replace('distance(cameraPosition.xz,iPos.xz)', 'distance(mix(cameraPosition.xz,uLod.xy,uLod.z),iPos.xz)').replace('cameraPosition.y-iPos.y-14.0)', 'cameraPosition.y-iPos.y-14.0)*(1.0-uLod.z)');
      const fadeV = lodV`{ float d=distance(cameraPosition.xz,iPos.xz), hh=max(0.0,cameraPosition.y-iPos.y-14.0), e=d+hh*3.0; vFade=vec2(smoothstep(uBand.x,uBand.y,${far ? "d" : "e"}),1.0-smoothstep(uBand.z,uBand.w,${kind === "near" ? "e" : "d"})); }`;
      if (far) {
        s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${V_TREE_PARS}\nfloat luftK(vec3 b){ vec3 t=cameraPosition-b; return smoothstep(45.0,160.0,t.y)*smoothstep(0.2,0.8,t.y/max(length(t),1.0)); } vec3 luftF(vec3 b){ return mix(vec3(1.0),vec3(0.50,0.58,0.72),luftK(b)); }\nvarying vec3 vRt; varying vec3 vFw; varying float vFlip;`)
          .replace('#include <beginnormal_vertex>', `vec3 toC=cameraPosition-(iPos.xyz+vec3(0.0,6.0,0.0)); vec2 hd=normalize(toC.xz+vec2(1e-4,0.0)); vec3 fw=vec3(hd.x,0.0,hd.y), rt=vec3(hd.y,0.0,-hd.x); vec3 objectNormal=fw;`)
          .replace('#include <begin_vertex>', `${fadeV}
            int mi=int(iPar.w); vec4 im=uImp[mi]; vDens=fract(iPar.w); float sd=iPar.z;
            float pit=clamp(toC.y/max(length(toC),1.0),0.0,1.0); vec3 upv=normalize(vec3(0.0,1.0,0.0)-fw*pit*0.85);
            float H=im.y*iPos.w*(1.0-smoothstep(0.86,1.0,length(toC.xz)/uWK)); vec3 transformed=iPos.xyz+rt*position.x*2.0*im.x*iPar.x+upv*uv.y*H; // am Ende der Einzelbäume übernehmen die Kronendächer der weiten Stadt (ferne.js)
            float sw=uWind*uv.y*uv.y*H*0.012*sin(uTime*1.2+dot(iPos.xz,vec2(0.06,0.045))*9.0); transformed.xz+=vec2(0.86,0.5)*sw;
            vFlip=fract(sd*37.0)<0.5?-1.0:1.0; float view=floor(fract(sd*17.3)*4.0); float cell=float(mi)*4.0+view;
            vec2 cu=vec2(vFlip>0.0?uv.x:1.0-uv.x, uv.y); cu=mix(vec2(0.004),vec2(0.996),cu);
            vUvT=(vec2(mod(cell,8.0),floor(cell/8.0))+cu)/8.0; vRt=(viewMatrix*vec4(rt,0.0)).xyz; vFw=(viewMatrix*vec4(fw,0.0)).xyz;
            vTint=fTint(sd)*luftF(iPos.xyz); vD=vec4(0.0,1.0,uv.y,0.5);`)
          .replace('#include <project_vertex>', `#include <project_vertex>\n if(vFade.x<=0.0||iPos.w<=0.0||(mi==12&&length(toC)>450.0)) gl_Position=vec4(2.0,2.0,2.0,1.0);`);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${F_PARS}\nuniform sampler2D uAlb, uNrm; varying vec3 vRt; varying vec3 vFw; varying float vFlip; vec4 gN; float fB=0.0;`)
          .replace('#include <map_fragment>', `vec4 tx=texture2D(uAlb,vUvT); vec2 dx=dFdx(vUvT)*2048.0; float lod=max(0.0,log2(length(dx)+1e-4)); tx.a*=1.0+0.1*lod; { vec2 dq=vUvT*8.0*4.6; float leafy=step(0.3,texture2D(uNrm,vUvT).a); vec4 dt=texture(uTex,vec3(dq,0.0)),du=texture(uTex,vec3(dq.yx*0.47+0.3,1.0)); float m=dt.a*0.6+du.a*0.4; tx.a-=leafy*(0.62-m)*${this.ctx.spar ? '0.40' : '0.55'}*smoothstep(1.0,0.55,tx.a);${this.ctx.spar ? ' { float gr=clamp(-log2(length(dx)*0.25+1e-4)*0.6,0.0,1.0); if(gr>0.0&&leafy>0.5){ float f=texture(uTex,vec3(dq*2.9+0.17,1.0)).a*0.5+texture(uTex,vec3(dq.yx*2.1+0.6,0.0)).a*0.5; tx.a+=(f-0.52)*1.1*gr*smoothstep(0.02,0.3,tx.a)*smoothstep(1.0,0.75,tx.a); tx.rgb*=mix(1.0,0.66+0.6*f,gr); } }' : ''} tx.rgb*=mix(1.0,0.72+0.5*m,leafy*0.5); fB=leafy*(m-0.45); }
            gN=texture2D(uNrm,vUvT); gLeaf=step(0.3,gN.a)*0.9; gAO=clamp((gN.a-0.35)/0.65,0.0,1.0); gAO=clamp((gAO-0.5)*1.5+0.5+fB*0.7,0.0,1.0); if(gLeaf<0.1) gAO=0.6;
            diffuseColor.rgb=tx.rgb*tx.rgb*mix(vec3(0.62),vTint*vec3(0.52,0.53,0.545),gLeaf); diffuseColor.a=tx.a; gAO*=mix(1.0,smoothstep(-0.1,0.95,vD.z),vDens*0.7);`)
          .replace('#include <alphatest_fragment>', this._alphaGLSL(.42))
          .replace('#include <normal_fragment_begin>', `vec3 bn=gN.xyz*2.0-1.0; bn.x*=vFlip; vec3 upV=(viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz; vec3 normal=normalize(vRt*bn.x+upV*bn.y+vFw*bn.z); vec3 nonPerturbedNormal=normal;`);
      } else {
        s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${V_TREE_PARS}\nfloat luftK(vec3 b){ vec3 t=cameraPosition-b; return smoothstep(45.0,160.0,t.y)*smoothstep(0.2,0.8,t.y/max(length(t),1.0)); } vec3 luftF(vec3 b){ return mix(vec3(1.0),vec3(0.50,0.58,0.72),luftK(b)); }`)
          .replace('#include <beginnormal_vertex>', `float sn,cs; vec3 tp=fTree(sn,cs); vec3 objectNormal=normalize(fRotY(vec3(normal.x/iPar.x,normal.y/iPos.w,normal.z/iPar.x),sn,cs));`)
          .replace('#include <begin_vertex>', `${fadeV} vec3 transformed=iPos.xyz+tp; vUvT=uv; vD=aData; if(aData.x>${(L_BARK - .5).toFixed(1)}) vUvT.y=vUvT.y*iPos.w/iPar.x+(iPar.y>6.2831853?(tp.y-position.y*iPos.w)/(1.1*iPar.x):0.0); vDens=fract(iPar.w)*(1.0-smoothstep(0.2,0.95,tp.y/(uImpH*iPos.w)));
            vTint=aData.x<${(L_BARK - .5).toFixed(1)}?luftF(iPos.xyz)*fTint(iPar.z)*mix(vec3(0.76,0.88,0.84),vec3(1.20,1.12,0.90),aData.w*0.55+0.45*aData.y)*mix(vec3(1.0),vec3(1.07,1.02,0.86),step(0.86,fract(aData.w*17.3+iPar.z*3.1))):vec3(1.05+0.35*fract(iPar.z*5.0))*(abs(aData.x-${(L_BARK + 9).toFixed(1)})<0.5?mix(vec3(0.86,0.84,0.86),vec3(1.62,1.02,0.66),smoothstep(0.28,0.55,position.y/20.0)):vec3(1.0));`)
          .replace('#include <project_vertex>', `#include <project_vertex>\n if(vFade.x<=0.0||vFade.y<=0.0) gl_Position=vec4(2.0,2.0,2.0,1.0);`)
          .replace('uniform vec4 uBand;', 'uniform vec4 uBand; const float uImpH=20.0;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${F_PARS}`)
          .replace('#include <map_fragment>', `vec4 tx=fTex(); gLeaf=step(vD.x,${(L_BARK - .5).toFixed(1)}); gAO=vD.y*(1.0-0.3*vDens); ${kind === 'mid' ? `if(vD.x>${NL - 1}.5&&gLeaf>0.5){ vec4 sp=texture(uTex,vec3(vUvT*1.9+vD.w*3.0,floor(vD.x+0.5)-${NL}.0)); float ed=smoothstep(0.2,0.42,length(vUvT-0.5)); tx.a*=mix(1.0,smoothstep(0.15,0.55,sp.a),ed); tx.rgb*=mix(1.0,0.78+0.34*sp.a,0.7); }` : ''} diffuseColor.rgb=tx.rgb*vTint${kind === 'mid' ? '*mix(1.0,1.22,gLeaf)' : ''}; diffuseColor.a=mix(1.0,fSharp(tx.a)*fEdge(vViewPosition),gLeaf);
            ${this.a2c ? 'float nf=1.0; if(vViewPosition.z<5.0){ nf=gLeaf>0.5?min(smoothstep(0.9,3.2,vViewPosition.z),max(smoothstep(4.0,5.0,vViewPosition.z),smoothstep(0.7,1.6,length(vViewPosition.xy-vec2(0.0,0.1*vViewPosition.z))))):1.0; if(gLeaf<0.5&&smoothstep(2.6,4.2,vViewPosition.z)<fIgn(gl_FragCoord.xy)) discard; }' : 'if(vViewPosition.z<5.0&&(gLeaf>0.5?min(smoothstep(0.9,3.0,vViewPosition.z),max(smoothstep(4.0,5.0,vViewPosition.z),smoothstep(0.7,1.6,length(vViewPosition.xy-vec2(0.0,0.1*vViewPosition.z))))):smoothstep(2.6,4.2,vViewPosition.z))<fIgn(gl_FragCoord.xy)) discard;'}`)
          .replace('#include <alphatest_fragment>', this._alphaGLSL(kind === 'mid' ? .42 : .45) + (this.a2c ? 'diffuseColor.a*=nf; if(diffuseColor.a<0.03) discard;' : ''))
          .replace('#include <normal_fragment_begin>', F_NORMAL + `
            if(gLeaf>0.5){ float hb=dot(tx.rgb,vec3(2.2)), wk=smoothstep(38.0,7.0,vViewPosition.z)*step(0.6,tx.a); vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition), R1=cross(py,normal), R2=cross(normal,px); float det=dot(px,R1); vec3 gr=sign(det)*(clamp(dFdx(hb),-0.3,0.3)*R1+clamp(dFdy(hb),-0.3,0.3)*R2)*0.05*wk; normal=normalize(max(abs(det),1e-9)*normal-gr); }` + (kind === 'near' ? `
            if(gLeaf<0.5){ float ep=1.5/uTexS, ly=floor(vD.x+0.5), hu=(texture(uTex,vec3(vUvT+vec2(ep,0.0),ly)).a-tx.a)/ep, hv=(texture(uTex,vec3(vUvT+vec2(0.0,ep),ly)).a-tx.a)/ep; vec2 ux=dFdx(vUvT), uy=dFdy(vUvT); float hx=hu*ux.x+hv*ux.y, hy=hu*uy.x+hv*uy.y; vec3 px=dFdx(-vViewPosition), py=dFdy(-vViewPosition); vec3 R1=cross(py,normal), R2=cross(normal,px); float det=dot(px,R1);
              vec3 gr=sign(det)*(hx*R1+hy*R2)*0.045; normal=normalize(max(abs(det),1e-9)*normal-gr); }` : ''));
      }
      this._lightGLSL(s);
    };
    return m;
  }
  _alphaGLSL(t) { // Alphatest, weiche Kanten bei MSAA, Überblendung der Stufen per Rasterrauschen
    return `{ float ig=fIgn(gl_FragCoord.xy); if(vFade.x<=ig||1.0-vFade.y>ig) discard; }
      ${this.a2c ? `diffuseColor.a=clamp((diffuseColor.a-${t})/max(fwidth(diffuseColor.a),1e-3)+0.5,0.0,1.0); if(diffuseColor.a<0.02) discard;` : `if(diffuseColor.a<${t}) discard; diffuseColor.a=1.0;`}`;
  }
  _lightGLSL(s, sc = 1) {
    s.fragmentShader = s.fragmentShader.replace('#include <lights_lambert_pars_fragment>', `#include <lights_lambert_pars_fragment>\n${F_LIGHT}`)
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=mix(gAO,1.0,0.54-0.28*step(.8,gLeaf));
      #if NUM_DIR_LIGHTS > 0
        reflectedLight.indirectDiffuse+=gLeaf*${sc.toFixed(2)}*directionalLights[0].color*BRDF_Lambert(diffuseColor.rgb)*vec3(0.92,1.03,0.76)*(0.03+0.21*gAO)*(0.6+0.4*saturate(dot(normal,directionalLights[0].direction)+0.4)); // Streulicht im Laub
      #endif`);
  }
  _fernSchatten(ab = 46) { // Bäume jenseits der genauen Schatten: Fernbild quer zum Licht, hinter die Krone gerückt
    const u = this.u, m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }), R = ab.toFixed(1); m.customProgramCacheKey = () => 'flora_fernschatten' + R;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uImp: u.uImp, uAlb: u.uAlb, uVegC: u.uVegC, uSchP: u.uSchP });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 iPos, iPar; uniform vec4 uImp[${this.models.length}]; uniform vec3 uVegC; uniform vec4 uSchP; varying float vS; varying vec2 vUvT;`)
        .replace('#include <begin_vertex>', `vS=${ab ? '0.' : 'uSchP.w<.5?1.-smoothstep(uSchP.z-3.,uSchP.z+1.,distance(iPos.xz,uSchP.xy)):0.'}; vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), li=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); int mi=int(iPar.w); vec4 im=uImp[mi]; vec3 up=normalize(vec3(0.0,1.0,0.0)-vec3(li.x,0.0,li.z)*0.8);
          vec3 transformed=iPos.xyz+rt*position.x*2.0*im.x*iPar.x+up*uv.y*im.y*iPos.w-li*im.x*iPar.x*0.35; float cell=float(mi)*4.0+floor(fract(iPar.z*17.3)*4.0); vUvT=(vec2(mod(cell,8.0),floor(cell/8.0))+mix(vec2(0.004),vec2(0.996),uv))/8.0;`)
        .replace('#include <project_vertex>', `#include <project_vertex>\n if(iPos.w<=0.0||mi==12||distance(iPos.xz,uVegC.xz)<${R}) gl_Position=vec4(2.0,2.0,2.0,1.0);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uAlb; varying float vS; varying vec2 vUvT;`).replace('#include <map_fragment>', `if(vS>fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))||texture2D(uAlb,vUvT).a<0.45) discard;`);
    };
    return m;
  }
  _depthMaterial() {
    const u = this.u, m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); // Volle Krone und flaches Bild lösen sich im genauen Schatten über vier Meter ab (vS), sonst springt der Schatten
    m.customProgramCacheKey = () => 'flora_depth';
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uTex: u.uTex, uTime: u.uTime, uWind: u.uWind, uImp: u.uImp, uSchP: u.uSchP });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform vec4 uSchP; varying float vS;\n${V_TREE_PARS}`)
        .replace('#include <project_vertex>', `#include <project_vertex>\n vS=projectionMatrix[0][0]>1./60.&&uSchP.w<.5&&int(iPar.w)!=${SHRUB}?1.-smoothstep(uSchP.z-3.,uSchP.z+1.,distance(iPos.xz,uSchP.xy)):1.; if(aData.x<${(L_BARK - .5).toFixed(1)}){ mvPosition.z-=min(0.8,0.055*iPos.w*20.0); gl_Position=projectionMatrix*mvPosition; }`)
        .replace('#include <begin_vertex>', `float sn,cs; vec3 transformed=iPos.xyz+fTree(sn,cs); vUvT=uv; vD=aData; vTint=vec3(1.0); vFade=vec2(1.0); vDens=0.0;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nprecision highp sampler2DArray; uniform sampler2DArray uTex; varying vec2 vUvT; varying vec4 vD; varying float vS;`)
        .replace('#include <map_fragment>', `if(vS<=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))) discard; if(vD.x<${(L_BARK - .5).toFixed(1)}){ float ly=floor(vD.x+0.5); if(texture(uTex,vec3(vUvT,ly)).a<0.45) discard; if(ly>${NL - 1}.5){ vec2 q=vUvT*1.9+vD.w*7.0; if(texture(uTex,vec3(q,ly-${NL}.0)).a<0.4&&texture(uTex,vec3(q.yx*1.3+0.4,ly-${NL}.0)).a<0.4) discard; } }`);
    };
    return m;
  }

  /* ---- Fernbilder aus den Nahmodellen ---- */
  // Das Bild steht fertig in der Textur, die Kantenglättungspuffer werden nicht mehr gebraucht
  _freeMsaa(rt) {
    const r = this.ctx.renderer, p = rt && r.properties.get(rt), gl = r.getContext(); if (!p) return;
    for (const b of p.__webglColorRenderbuffer || []) gl.deleteRenderbuffer(b); if (p.__webglDepthRenderbuffer) gl.deleteRenderbuffer(p.__webglDepthRenderbuffer);
    p.__webglColorRenderbuffer = []; p.__webglDepthRenderbuffer = null; r.resetState();
  }
  _bakeImpostors() {
    const r = this.ctx.renderer, SZ = this.ctx.spar ? 512 : this.quality === 0 ? 1024 : 2048;
    const rt = new THREE.WebGLRenderTarget(SZ, SZ, { count: 2, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
    rt.textures.forEach(t => { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 2; });
    const scene = new THREE.Scene(), cam = new THREE.Camera(), trash = [];
    const cellGL = `vec2 cellPos(vec2 q){ float c=iCell; return (vec2(mod(c,8.0),floor(c/8.0))+q)/4.0-1.0; }`;
    const bg = new THREE.PlaneGeometry(1, 1);
    const mBg = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { uCol: { value: new THREE.Vector3() }, iCellU: { value: 0 } },
      vertexShader: `uniform float iCellU; void main(){ float c=iCellU; gl_Position=vec4(2.0*uv.x-1.0,(c+uv.y)/${(NM / 2).toFixed(1)}*2.0-1.0,0.0,1.0); }`,
      fragmentShader: `layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; uniform vec3 uCol; void main(){ o0=vec4(sqrt(uCol),0.0); o1=vec4(0.5,0.6,0.9,0.8); }` });
    const col = new THREE.Color();
    this.models.forEach((m, i) => {
      if (i % 2 === 0) { // Hintergrundstreifen je Atlaszeile (zwei Modelle)
        const mt = mBg.clone(), a = this.avg[NL + m.c.leaf]; col.setRGB(a[0] / 255, a[1] / 255, a[2] / 255, THREE.SRGBColorSpace);
        mt.uniforms.uCol.value.set(col.r, col.g, col.b); mt.uniforms.iCellU.value = i / 2; const me = new THREE.Mesh(bg, mt); me.frustumCulled = false; me.renderOrder = -1; scene.add(me); trash.push(mt);
      }
      const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'uv', 'aData']) g.setAttribute(k, m.near.attributes[k]); g.setIndex(m.near.index);
      g.setAttribute('iCell', new THREE.InstancedBufferAttribute(new Float32Array([0, 1, 2, 3].map(v => i * 4 + v)), 1)); g.instanceCount = 4;
      const mt = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { uTex: this.u.uTex, uE: { value: new THREE.Vector2(m.w * 1.02, m.h * 1.015) } },
        vertexShader: `in vec4 aData; in float iCell; uniform vec2 uE; out vec2 vU; out vec4 vD; out vec3 vN; ${cellGL}
          void main(){ float a=mod(iCell,4.0)*0.7854+0.3, s=sin(a), c=cos(a); vec3 p=vec3(c*position.x+s*position.z,position.y,c*position.z-s*position.x); vN=vec3(c*normal.x+s*normal.z,normal.y,c*normal.z-s*normal.x);
          vU=uv; vD=aData; gl_Position=vec4(cellPos(clamp(vec2(p.x/uE.x*0.5+0.5,p.y/uE.y),0.0,1.0)),-p.z/uE.x*0.5,1.0); }`,
        fragmentShader: `precision highp sampler2DArray; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; uniform sampler2DArray uTex; in vec2 vU; in vec4 vD; in vec3 vN;
          void main(){ vec4 t=texture(uTex,vec3(vU,floor(vD.x+0.5))); bool leaf=vD.x<${(L_BARK - .5).toFixed(1)}; if(leaf&&t.a<0.4) discard;
          vec3 c=t.rgb; if(leaf) c=mix(vec3(dot(c,vec3(0.3,0.6,0.1))),c,0.55)*vec3(0.90,0.885,0.82)*mix(vec3(0.80,0.90,0.86),vec3(1.16,1.10,0.95),vD.w*0.55+0.45*vD.y);
          o0=vec4(sqrt(clamp(c,0.0,1.0)),1.0); o1=vec4(normalize(vN)*0.5+0.5, leaf?0.35+0.65*vD.y:0.0); }` });
      const me = new THREE.Mesh(g, mt); me.frustumCulled = false; scene.add(me); trash.push(mt, g);
    });
    const old = r.getRenderTarget(), ac = r.autoClear, sm = r.shadowMap.autoUpdate, xr = r.xr.enabled; r.autoClear = true; r.shadowMap.autoUpdate = false; r.xr.enabled = false;
    r.setRenderTarget(rt); r.clear(); r.render(scene, cam); r.setRenderTarget(old); r.autoClear = ac; r.shadowMap.autoUpdate = sm; r.xr.enabled = xr;
    trash.forEach(t => t.dispose()); mBg.dispose(); bg.dispose();
    this.rt = rt; this.u.uAlb.value = rt.textures[0]; this.u.uNrm.value = rt.textures[1];
  }

  /* ---- Baumstufen ---- */
  _initTrees() {
    this.CN = 420; this.CM = this.ctx.spar ? 1200 : 3200; this.SHADOW_R = [72, 88, 100][this.quality]; this.SHADOW_N = [58, 72, 84][this.quality]; 
    const mn = this._treeMaterial('near'), mm = this._treeMaterial('mid'), mf = this._treeMaterial('far'), md = this._depthMaterial(); this.mats = [mn, mm, mf, md];
    const inst = (g, n, usage) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(usage); b.setUsage(usage); g.setAttribute('iPos', a); g.setAttribute('iPar', b); };
    const mesh = (g, m, o) => { const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.matrixAutoUpdate = false; me.renderOrder = o; me.visible = false; this.group.add(me); return me; };
    this.lod = this.models.map((m) => {
      inst(m.near, this.CN, THREE.DynamicDrawUsage); inst(m.mid, this.CM, THREE.DynamicDrawUsage);
      const a = mesh(m.near, mn, 0), b = mesh(m.mid, mm, 1), L = { near: a, mid: b, nN: 0, nS: 0, nM: 0, cS: 0, cAll: 0, cN: 0, cP: 0 };
      a.receiveShadow = b.receiveShadow = true; b.castShadow = true; b.customDepthMaterial = md;
      // Schatten wirft nur die mittlere Stufe, und nur die Bäume im Schattenbereich (vorn im Puffer)
      b.onBeforeShadow = (r, o, c, sc) => { m.mid.instanceCount = sc.right < 60 ? L.cP : L.cS; }; b.onAfterShadow = () => { m.mid.instanceCount = L.cAll; };
      return L;
    });
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.5, 1, 0, .5, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); g.setIndex([0, 1, 2, 2, 1, 3]);
    this.farGeo = g; this.far = mesh(g, mf, 2); if (this.ctx.spar < 4) { const f = this.far; f.castShadow = true; f.customDepthMaterial = this._fernSchatten(); f.onBeforeShadow = (r, o, c, sc) => { g.instanceCount = sc.right < 60 ? 0 : this.high; }; f.onAfterShadow = () => { g.instanceCount = this.high; }; } { const n = this.ctx.spar ? 32768 : 65536; this._farAlloc(n); this.free = [[0, n]]; }
    this.high = 0;
    // Flache Schattenbäume (Paket baumschatten): im genauen Schatten jenseits von SHADOW_P Metern ein Bild je Baum statt der ganzen Krone
    this.SHADOW_P = 22; const fs = this.flach = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'uv']) fs.setAttribute(k, g.attributes[k]); fs.setIndex(g.index); inst(fs, 1024, THREE.DynamicDrawUsage); fs.instanceCount = 0;
    const fm = this.flachM = mesh(fs, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 2); fm.name = 'baumschatten'; fm.castShadow = true; fm.customDepthMaterial = this._fernSchatten(0);
    fm.onBeforeShadow = (r, o, c, sc) => { fs.instanceCount = sc.right < 60 ? this._fn : 0; }; fm.onAfterShadow = () => { fs.instanceCount = 0; };
  }
  // Ordnet die ersten n Bäume nach Abstand, die nächsten zuerst
  _ordne(p, q, n, x, z) {
    if (n < 2) return; if (!this._os || this._os.k.length < n) this._os = { k: new Float64Array(n + 64), p: new Float32Array((n + 64) * 4), q: new Float32Array((n + 64) * 4) };
    const S = this._os, k = S.k.subarray(0, n);
    for (let i = 0; i < n; i++) { const a = p[i * 4] - x, b = p[i * 4 + 2] - z; k[i] = Math.floor((a * a + b * b) * 16) * 8192 + i; }
    k.sort(); S.p.set(p.subarray(0, n * 4)); S.q.set(q.subarray(0, n * 4));
    for (let i = 0; i < n; i++) { const j = k[i] % 8192 * 4, o = i * 4; for (let e = 0; e < 4; e++) { p[o + e] = S.p[j + e]; q[o + e] = S.q[j + e]; } }
  }
  // Zählt die Bäume mit voller Krone im genauen Schatten und legt die übrigen als flache Bilder ab. Sträucher behalten ihre Form
  _flach(p, q, n, x, z) {
    const g = this.flach.attributes, P = g.iPos.array, Q = g.iPar.array;
    if (!n || (q[3] | 0) === SHRUB) return n; const P1 = (this.SHADOW_P + 4) ** 2, P0 = (this.SHADOW_P - 6) ** 2; let v = 0, w = 0; while (v < n) { const d = (p[v * 4] - x) ** 2 + (p[v * 4 + 2] - z) ** 2; if (d >= P1) break; if (d < P0) w++; v++; } // dazwischen beides, 3 m Vorrat bis zum nächsten Ordnen
    if (this._fn + n - w > 1024) { this._eng = 1; return n; }
    for (let i = w; i < n; i++) { const o = i * 4, u = this._fn++ * 4; for (let e = 0; e < 4; e++) { P[u + e] = p[o + e]; Q[u + e] = q[o + e]; } }
    return v;
  }
  _flachAb() { const n = this._fn, g = this.flach.attributes; this.flachM.visible = n > 0; this._up(g.iPos, n); this._up(g.iPar, n); }
  _farAlloc(cap) {
    const g = this.farGeo, P = new Float32Array(cap * 4), Q = new Float32Array(cap * 4);
    if (this.P) { P.set(this.P); Q.set(this.Q); g.dispose(); this.free.push([this.cap, cap - this.cap]); }
    this.P = P; this.Q = Q; this.cap = cap;
    this.aP = new THREE.InstancedBufferAttribute(P, 4); this.aQ = new THREE.InstancedBufferAttribute(Q, 4); this.aP.setUsage(THREE.DynamicDrawUsage); this.aQ.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iPos', this.aP); g.setAttribute('iPar', this.aQ);
  }
  _alloc(n) {
    for (let t = 0; t < 2; t++) {
      for (let i = 0; i < this.free.length; i++) { const f = this.free[i]; if (f[1] >= n) { const o = f[0]; f[0] += n; f[1] -= n; if (!f[1]) this.free.splice(i, 1); this.high = Math.max(this.high, o + n); return o; } }
      this._farAlloc(Math.max(this.cap * 2, this.cap + n));
    }
    return -1;
  }
  _release(o, n) {
    this.P.fill(0, o * 4, (o + n) * 4); this._touch(o, n);
    this.free.push([o, n]); this.free.sort((a, b) => a[0] - b[0]);
    for (let i = this.free.length - 1; i > 0; i--) { const a = this.free[i - 1], b = this.free[i]; if (a[0] + a[1] === b[0]) { a[1] += b[1]; this.free.splice(i, 1); } }
    const l = this.free[this.free.length - 1]; if (l && l[0] + l[1] === this.cap) this.high = Math.min(this.high, l[0]);
  }
  _touch(o, n) { for (const a of [this.aP, this.aQ]) { a.addUpdateRange(o * 4, n * 4); a.needsUpdate = true; } }

  // Satz Bäume (Stride 7) nach 25 m Zellen sortiert ablegen
  _putSet(ch, src, n, dens) {
    const o = this._alloc(n), cs = new Uint32Array(401), cell = this._cellTmp && this._cellTmp.length >= n ? this._cellTmp : (this._cellTmp = new Uint16Array(Math.max(n, 8192)));
    for (let i = 0; i < n; i++) { const c = clamp((src[i * 7] - ch.x0) / 25 | 0, 0, 19) + 20 * clamp((src[i * 7 + 2] - ch.z0) / 25 | 0, 0, 19); cell[i] = c; cs[c + 1]++; }
    for (let c = 0; c < 400; c++) cs[c + 1] += cs[c];
    const at = cs.slice(), P = this.P, Q = this.Q;
    if (dens) ch.dens = cs;
    for (let i = 0; i < n; i++) {
      const k = i * 7, q = (o + at[cell[i]]++) * 4, kd = src[k + 5] & 15, sd = src[k + 6]; let li = src[k + 5] >> 4, H = src[k + 3], D = src[k + 4];
      let m = kd; const asp = H / Math.max(D, .5);
      if (kd < 12) { if (kd === 4) m = asp > 1.75 ? 14 : 4; else if (kd === 0 || kd === 1 || kd === 3) m = asp > 2.2 ? 13 : kd; else if (kd === 10) m = asp < 1.75 ? 15 : 10; }
      // Art 15 in den Kacheln heißt rotlaubig (Blutbuche und ähnliche, Paket baumpflege): Startwert ab 1, fTint färbt dann rot
      const hain = kd !== SHRUB && src[k] > 1008 && src[k] < 1136 && src[k + 2] > -468 && src[k + 2] < -402; if (hain) { m = 2; H = 5.6 + sd * .6; D = 8.6; li = 3; if (vorBild(src[k], src[k + 2])) H = D = 0; } if (kd !== SHRUB && inPoly(HOF, src[k], src[k + 2])) { m = 0; H = 4.6 + sd * .8; D = 3.4; } // Platanenhain: niedrig geschnittene Platanen mit breitem Dach. Hof Kranichstein: kleine Bäume
      const c = MODELS[m] || MODELS[m = 0], sy = H ? Math.max(.05, H / c.H) : 0, sx = clamp(D / c.D, sy * (H < 7.5 ? .3 : .62), sy * (hain ? 1.95 : 1.5));
      const cc = cell[i], x = cc % 20, z = cc / 20 | 0; let s = 0, w = 0; // Dichte aus Nachbarzellen: Waldinneres wird dunkler
      const DC = ch.dens; for (let j = -1; j <= 1; j++) for (let l = -1; l <= 1; l++) { const X = x + l, Z = z + j; if (X < 0 || Z < 0 || X > 19 || Z > 19) continue; const e = Z * 20 + X; s += DC[e + 1] - DC[e]; w++; }
      P[q] = src[k]; P[q + 1] = src[k + 1] - .05; P[q + 2] = src[k + 2]; P[q + 3] = sy; Q[q] = sx; Q[q + 1] = sd * 97.3 % TAU + li * TAU; Q[q + 2] = kd === 15 ? 1 + sd : sd; Q[q + 3] = m + clamp(s / w / 11, 0, 1) * .94 + .01;
    }
    this._touch(o, n); ch.sets.push({ o, n, cs });
  }
  addChunk(key, data) {
    if (this.chunks.has(key)) this.removeChunk(key);
    const [cx, cz] = key.split(',').map(Number), ch = { key, x0: cx * 500, z0: cz * 500, sets: [], hedges: null, hs: null, dens: null, extra: [], dead: false };
    this.chunks.set(key, ch);
    const T = data.trees || new Float32Array(0), S = data.shrubs || new Float32Array(0), nt = T.length / 7 | 0, ns = S.length / 5 | 0;
    if (nt) this._putSet(ch, T, nt, true); else ch.dens = new Uint32Array(401);
    if (ns) { const a = new Float32Array(ns * 7); for (let i = 0; i < ns; i++) { const s = S[i * 5 + 3] || 1.2, k = i * 7, e = S[i * 5 + 4]; a[k] = S[i * 5]; a[k + 1] = S[i * 5 + 1]; a[k + 2] = S[i * 5 + 2]; a[k + 3] = s; a[k + 4] = s * (1 + .35 * e); a[k + 5] = SHRUB; a[k + 6] = e; } this._putSet(ch, a, ns, false); }
    dachbaeume(this, ch, key);
    if (nt > 20) this.jobs.push({ ch, i: 0 });
    // Hecken: ein Kasten je Teilstück (höchstens 8 m)
    if (data.hedges && data.hedges.length) {
      const h = []; for (const l of data.hedges) for (let i = 0; i + 5 < l.length; i += 3) { const L = Math.hypot(l[i + 3] - l[i], l[i + 5] - l[i + 2]); if (L < .15 || imHain(l[i], l[i + 2], l[i + 3], l[i + 5])) continue; const n = Math.ceil(L / 8); for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n; h.push(mix(l[i], l[i + 3], a), mix(l[i + 1], l[i + 4], a), mix(l[i + 2], l[i + 5], a), mix(l[i], l[i + 3], b), mix(l[i + 1], l[i + 4], b), mix(l[i + 2], l[i + 5], b), l.hoch || 1); } }
      ch.hedges = new Float32Array(h); this._hedgeDirty = true;
    }
    this._bk.dirty = true;
    const L = this._last; if (L.x > ch.x0 - 60 && L.x < ch.x0 + 560 && L.z > ch.z0 - 60 && L.z < ch.z0 + 560) this.refreshGround(); // Boden dort neu bewerten
  }
  fernAn(x0, z0, T, n) { const ch = { x0, z0, sets: [], dens: null }; this._putSet(ch, T, n, true); return ch.sets[0]; }
  fernAus(s) { this._release(s.o, s.n); }
  removeChunk(key) {
    const ch = this.chunks.get(key); if (!ch) return; ch.dead = true; this.chunks.delete(key);
    for (const s of ch.sets) this._release(s.o, s.n);
    this.jobs = this.jobs.filter(j => j.ch !== ch); if (ch.hedges) this._hedgeDirty = true; this._bk.dirty = true;
  }
  // Waldrand und Unterholz: in Häppchen, weil surfaceAt teuer sein kann
  _edgeJob(ms) {
    const j = this.jobs[0]; if (!j) return; const t0 = performance.now(), ch = j.ch, set = ch.sets[0], sf = this.ctx.surfaceAt, ha = this.ctx.heightAt; if (j.o === undefined) j.o = set.o;
    const P = this.P, Q = this.Q, X = ch.extra; let ranged = false;
    const frei = (x, z, r) => { for (let w = 0; w < 8; w++) for (const u of [r * .5, r]) { const s = sf(x + Math.cos(w * .7854) * u, z + Math.sin(w * .7854) * u); if (s !== 'forest' && s !== 'grass') return false; } return true; }; // Strauch in ganzer Breite, nicht nur die Mitte
    while (j.i < set.n) {
      if ((j.i & 15) === 0 && performance.now() - t0 > ms) break;
      const q = (set.o + j.i++) * 4, x = P[q], z = P[q + 2], sd = Q[q + 2], D = Q[q] * MODELS[Q[q + 3] | 0].D; if (sf(x, z) !== 'forest') continue;
      const a0 = sd * 50; let edge = 0;
      for (let k = 0; k < 4; k++) {
        const a = a0 + k * 1.5708, r = 7.5, s = sf(x + Math.cos(a) * r, z + Math.sin(a) * r); if (s === 'forest' || sf(x + Math.cos(a) * 14, z + Math.sin(a) * 14) === 'forest') continue; edge++;
        if (X.length > 9000) continue;
        for (let e = 0; e < 3; e++) { // Strauchmantel zum Freien hin
          const b = a + (hash2(j.i, k, e) - .5) * 1.7, rr = 2.2 + hash2(j.i, k, e + 9) * 4.2, xx = x + Math.cos(b) * rr, zz = z + Math.sin(b) * rr, ss = sf(xx, zz); if (ss !== 'forest' && ss !== 'grass') continue;
          const h = 1 + hash2(j.i, k, e + 20) * 2.4 * (e ? .7 : 1.1), ra = h * (.6 + .3 * hash2(j.i, k, 31)) + .3; if (!frei(xx, zz, ra)) continue;
          X.push(xx, ha(xx, zz), zz, h, h * (1.05 + .5 * hash2(j.i, k, 31)), SHRUB, hash2(j.i, k, e + 40));
        }
      }
      if (edge && (Q[q + 3] | 0) !== 8 && (Q[q + 3] | 0) !== 9) { // Randbäume sind bis unten belaubt
        const m = Q[q + 3] | 0, nm = m === 14 ? 4 : m === 13 ? 1 : m === 10 ? 15 : m; if (nm !== m) { const H = P[q + 3] * MODELS[m].H, sy = H / MODELS[nm].H; P[q + 3] = sy; Q[q] = clamp(D / MODELS[nm].D, sy * (H < 7.5 ? .3 : .62), sy * 1.5); Q[q + 3] = nm + Q[q + 3] % 1 * .4; ranged = true; }
      } else if (!edge && hash2(j.i, 3, 77) < .13 && X.length < 9000) { // Jungwuchs im Innern
        const a = sd * 80, xx = x + Math.cos(a) * 3, zz = z + Math.sin(a) * 3; if (sf(xx, zz) === 'forest') { const h = 1.1 + hash2(j.i, 5, 5) * 2.6; // nur Sträucher, kein erfundener Baum
          if (frei(xx, zz, h * .8 + .3)) X.push(xx, ha(xx, zz), zz, h * .7, h * .95, SHRUB, hash2(j.i, 7, 7)); }
      }
    }
    if (ranged) { this._touch(set.o, set.n); this._bk.dirty = true; }
    if (j.i >= set.n) { this.jobs.shift(); if (X.length) this._putSet(ch, new Float32Array(X), X.length / 7, false); ch.extra = []; this._bk.dirty = true; }
  }

  /* ---- Stufenzuteilung in Scheiben ---- */
  _rebucket(cam, full) {
    const b = this._bk;
    if (b.phase === 0) {
      if (!b.dirty && Math.hypot(cam.x - b.x, cam.z - b.z, (cam.y - b.y) * (cam.y < b.y ? 1 : .3)) < 3) return; b.y = cam.y;
      b.phase = 1; b.dirty = false; b.x = cam.x; b.z = cam.z; b.idx = 0; b.list.length = 0; b.nCount = 0; b.mCount = 0;
      b.r1 = Math.max(this.rN, this.rNt) + 6; b.r2 = this.rM * 1.0 + 9; b.r0 = 0;
      for (const L of this.lod) { L.nN = L.nS = L.nM = L.nK = 0; }
      for (const ch of this.chunks.values()) {
        const dx = Math.max(ch.x0 - b.x, 0, b.x - ch.x0 - 500), dz = Math.max(ch.z0 - b.z, 0, b.z - ch.z0 - 500); if (dx * dx + dz * dz > b.r2 * b.r2) continue;
        for (const s of ch.sets) b.list.push(ch, s);
      }
    }
    const CN = this.CN, CM = this.CM, P = this.P, Q = this.Q, r1 = b.r1 * b.r1, r2 = b.r2 * b.r2, rs = this.SHADOW_R * this.SHADOW_R, rn = this.rN * this.rN, rk = this.SHADOW_N * this.SHADOW_N; let work = 0;
    while (b.idx < b.list.length) {
      const ch = b.list[b.idx], s = b.list[b.idx + 1]; b.idx += 2; if (ch.dead) continue;
      const x0 = clamp(Math.floor((b.x - b.r2 - ch.x0) / 25), 0, 19), x1 = clamp(Math.floor((b.x + b.r2 - ch.x0) / 25), 0, 19), z0 = clamp(Math.floor((b.z - b.r2 - ch.z0) / 25), 0, 19), z1 = clamp(Math.floor((b.z + b.r2 - ch.z0) / 25), 0, 19);
      for (let z = z0; z <= z1; z++) for (let i = s.o + s.cs[z * 20 + x0], e = s.o + s.cs[z * 20 + x1 + 1]; i < e; i++) {
        const q = i * 4, dx = P[q] - b.x, dz = P[q + 2] - b.z, d = dx * dx + dz * dz; if (d > r2) continue; work++;
        const L = this.lod[Q[q + 3] | 0];
        const hh = Math.max(0, cam.y - P[q + 1] - 14); if (hh ? (Math.sqrt(d) + hh * 3) ** 2 < r1 : d < r1) { b.nCount++; if (L.nN < CN) this._copy(L.near.geometry, L.nN++, q); }
        b.mCount++; if (L.nS + L.nM >= CM) continue;
        if (d < rs) { const i = L.nS++; if (d < rk) { const j = L.nK++; if (j < i) this._move(L.mid.geometry, i, j); this._copy(L.mid.geometry, j, q); } else this._copy(L.mid.geometry, i, q); } else this._copy(L.mid.geometry, CM - ++L.nM, q); // hinten ablegen
      }
      if (!full && work > 700) return;
    }
    this._fn = this._eng = 0;
    for (const L of this.lod) { // Übergabe an die GPU
      const gn = L.near.geometry, gm = L.mid.geometry, a = gm.attributes.iPos, c = gm.attributes.iPar, n = L.nS + L.nM;
      a.array.copyWithin(L.nS * 4, (CM - L.nM) * 4, CM * 4); c.array.copyWithin(L.nS * 4, (CM - L.nM) * 4, CM * 4);
      this._ordne(a.array, c.array, L.nK, b.x, b.z);
      gn.instanceCount = L.nN; L.near.visible = L.nN > 0; L.cS = L.nS; L.cN = L.nK; L.cP = this._flach(a.array, c.array, L.nK, b.x, b.z); L.cAll = n; gm.instanceCount = n; L.mid.visible = n > 0;
      this._up(gn.attributes.iPos, L.nN); this._up(gn.attributes.iPar, L.nN); this._up(a, n); this._up(c, n);
    }
    this._flachAb(); this.u.uSchP.value.w = this._eng;
    b.phase = 0;
    // Radien an die Dichte anpassen: im Wald enger, in der Stadt weiter
    const f = Math.sqrt(this.capN / Math.max(b.nCount, 1)), g = Math.sqrt(this.capM / Math.max(b.mCount, 1));
    this.rNt = clamp(this.rN * clamp(f, .6, 1.25), 14, this.maxN); this.rMt = clamp(this.rM * clamp(g, .6, 1.25), 55, this.maxM);
    if (Math.abs(this.rNt - this.rN) > 2) b.dirty = true;
    this._hedgeNear(b.x, b.z);
  }
  _up(a, n) { if (!n) return; a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; }
  _move(g, i, j) { for (const k of ['iPos', 'iPar']) { const a = g.attributes[k].array; a.copyWithin(i * 4, j * 4, j * 4 + 4); } }
  _copy(g, i, q) { const a = g.attributes.iPos.array, b = g.attributes.iPar.array, P = this.P, Q = this.Q; i *= 4; a[i] = P[q]; a[i + 1] = P[q + 1]; a[i + 2] = P[q + 2]; a[i + 3] = P[q + 3]; b[i] = Q[q]; b[i + 1] = Q[q + 1]; b[i + 2] = Q[q + 2]; b[i + 3] = Q[q + 3]; }
  _bands() {
    const n = this.rN, m = this.rM; this.u.uNearBand.value.set(-2, -1, n * .9, n); this.u.uMidBand.value.set(n * .9, n, m * .86, m); this.u.uFarBand.value.set(m * .86, m, 1e6, 2e6);
  }

  /* ---- Hecken ---- */
  _vegMaterial(kind) { // 'blade' | 'card' | 'flat' | 'hedge' | 'fringe'
    const u = this.u, m = new THREE.MeshLambertMaterial({ side: kind === 'hedge' ? THREE.FrontSide : THREE.DoubleSide, ...(this.a2c && kind !== 'hedge' && kind !== 'blade' ? { alphaToCoverage: true, ...A2C_BLEND } : {}) });
    if (kind === 'flat') { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4; }
    m.name = 'flora_' + kind; m.customProgramCacheKey = () => 'flora_v_' + kind + this.a2c;
    m.onBeforeCompile = (s) => {
      const uR = this.vegR; Object.assign(s.uniforms, { uTex: u.uTex, uTexS: u.uTexS, uTime: u.uTime, uWind: u.uWind, uVegC: u.uVegC, uR: uR[kind] });
      const pars = `attribute vec4 aData; attribute vec4 iPos; attribute vec4 iPar; uniform float uTime,uWind; uniform vec3 uVegC; uniform vec2 uR; varying vec2 vUvT; varying vec4 vD; varying vec3 vTint; varying vec2 vFade; varying float vDens;`;
      let nrm, pos;
      if (kind === 'hedge') { // iPos = Anfang, iPar = Ende; Kasten 1,2 x 0,6 m mal iPos.w, oben leicht schmaler
        nrm = `vec2 hd=iPar.xz-iPos.xz; float hl=max(length(hd),0.01); hd/=hl; vec3 objectNormal=vec3(hd.x*normal.x-hd.y*normal.z,normal.y,hd.y*normal.x+hd.x*normal.z);`;
        pos = `float wv=0.93+0.07*sin(dot(mix(iPos.xz,iPar.xz,position.x),vec2(1.7,2.3))); vec3 transformed=mix(iPos.xyz,iPar.xyz,position.x); transformed.xz+=vec2(-hd.y,hd.x)*position.z*0.56*mix(0.6,1.0,iPos.w)*(1.0-0.1*position.y); transformed.xz-=hd*(0.5-position.x)*0.3; transformed.y+=position.y*1.16*iPos.w*wv-0.05;
          vec3 wp=transformed; vUvT=vec2(abs(normal.x)>0.5?position.z*0.95:dot(wp.xz,hd)*1.5,(position.y*1.16+(0.52-abs(position.z))*0.56)*iPos.w*1.5); vD=vec4(${LX.hedge}.0,mix(0.45,1.0,position.y),0.0,0.5); vTint=vec3(1.17,1.23,0.90)*(0.86+0.2*fract(sin(iPos.x*0.01)*43.0)); vFade=vec2(1.0); vDens=0.0;`;
      } else {
        const flat = kind === 'flat';
        nrm = `float sn=sin(iPar.x), cs=cos(iPar.x); vec3 objectNormal=normalize(${flat ? 'vec3(iPar.z,1.0,iPar.w)' : kind === 'fringe' ? 'vec3(cs*normal.x+sn*normal.z,normal.y,cs*normal.z-sn*normal.x)' : `mix(vec3(cs*normal.x+sn*normal.z,0.3,cs*normal.z-sn*normal.x),vec3(0.0,1.0,0.0),0.72)`});`;
        pos = `float d=distance(iPos.xz,uVegC.xz); float gk=1.0-smoothstep(uR.x,uR.y,d+fract(iPar.x*3.7)*uR.y*0.18); vec3 p=position*iPos.w*(gk>0.0?mix(0.35,1.0,gk):0.0);${kind === 'card' ? ' p.xz*=1.0+iPar.w; if(iPar.y>' + (LX.lawn - .5) + ') { float ld=smoothstep(5.0,11.0,distance(iPos.xz,cameraPosition.xz)); p*=ld<0.25?0.0:ld; }' : kind === 'blade' ? ' p.xz+=uv*iPar.w;' : ''}
          p=vec3(cs*p.x+sn*p.z,p.y,cs*p.z-sn*p.x); float hh=${flat ? '0.0' : 'aData.z*aData.z'};
          ${flat ? 'p.y=-(p.x*iPar.z+p.z*iPar.w)/1.0;' : kind === 'fringe' ? `p+=vec3(sin(uTime*2.3+position.x*9.0+iPos.x),cos(uTime*2.0+position.y*8.0),0.0)*0.012*uWind; p.y+=position.x*iPar.w;` : `float g=sin(uTime*1.9-dot(iPos.xz,vec2(0.35,0.22)))*0.5+0.5; p.xz+=(vec2(0.86,0.5)*(0.12+0.3*g)*uWind+vec2(sin(uTime*4.1+iPar.x*9.0),cos(uTime*3.7+iPar.x*7.0))*0.05*uWind)*hh*iPos.w*${kind === 'blade' ? '1.6' : '1.0'};`}
          vec3 transformed=iPos.xyz+p; vUvT=uv; vD=aData; ${kind === 'blade' ? '' : `if(aData.x<0.0) vD.x=iPar.y; if(vD.x>${LX.lawn}.0-0.5){ vUvT.x*=(1.0+iPar.w)*0.6; vUvT.x+=fract(iPar.x*3.3); vD.y=mix(0.7,1.0,aData.y); }`}
          float a=fract(iPar.x*5.1); vTint=mix(vec3(0.84,0.94,0.84),vec3(1.16,1.06,0.92),a)*${kind === 'fringe' ? 'vec3(1.05,1.0,0.86)' : kind === 'blade' ? 'mix(vec3(0.82,0.92,0.82),vec3(1.25,1.12,0.95),iPar.z)' : flat ? 'vec3(0.9)' : 'mix(vec3(0.85),vec3(1.12),iPar.z)'}; ${kind === 'card' ? 'if(vD.x>' + LX.lawn + '.0-0.5) vTint*=vec3(1.95,2.1,1.45);' : ''} vFade=vec2(gk>0.0?1.0:0.0,1.0); vDens=0.0;`;
      }
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${pars}`).replace('#include <beginnormal_vertex>', nrm).replace('#include <begin_vertex>', pos)
        .replace('#include <project_vertex>', `#include <project_vertex>\n if(vFade.x<=0.0||iPos.w==0.0&&${kind === 'hedge' ? 'false' : 'true'}) gl_Position=vec4(2.0,2.0,2.0,1.0);`);
      const map = kind === 'blade' ? `float h=vD.z; gLeaf=0.85; gAO=mix(0.5,1.0,h); diffuseColor.rgb=mix(vec3(0.085,0.12,0.035),mix(vec3(0.15,0.205,0.065),vec3(0.24,0.27,0.105),vD.w*h),0.25+0.75*h)*vTint;`
        : kind === 'hedge' ? `vec4 tx=fTex(); gLeaf=0.7; gAO=vD.y*mix(0.6,1.0,dot(tx.rgb,vec3(4.0))); diffuseColor.rgb=tx.rgb*vTint;`
        : `vec4 tx=fTex(); gLeaf=${kind === 'flat' ? '0.0' : `vD.x>${LX.lawn}.0-0.5?0.15:1.0`}; gAO=vD.y; diffuseColor.rgb=tx.rgb*vTint; diffuseColor.a=fSharp(tx.a);`;
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${F_PARS}`).replace('#include <map_fragment>', map + ' diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.8)*vec3(1.03,.97,1.);').replace('#include <alphatest_fragment>', kind === 'hedge' || kind === 'blade' ? '' : this._alphaGLSL(.42)).replace('#include <normal_fragment_begin>', F_NORMAL);
      this._lightGLSL(s, kind === 'hedge' || kind === 'fringe' ? 1 : .5);
    };
    this.mats.push(m); return m;
  }
  _instMesh(B, mat, n, usage = THREE.DynamicDrawUsage) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2)); g.setAttribute('aData', new THREE.Float32BufferAttribute(B.d, 4)); g.setIndex(B.i);
    for (const k of ['iPos', 'iPar']) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(usage); g.setAttribute(k, a); }
    g.instanceCount = 0; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.receiveShadow = true; m.visible = false; this.group.add(m); return m;
  }
  _initHedges() {
    this.vegR = { blade: { value: new THREE.Vector2(8, 14) }, card: { value: new THREE.Vector2(26, 38) }, flat: { value: new THREE.Vector2(16, 22) }, hedge: { value: new THREE.Vector2(1, 2) }, fringe: { value: new THREE.Vector2(26, 42) } };
    const B = new Builder(), box = (n, a, b, c, d) => { const k = B.nv; for (const p of [a, b, c, d]) B.v(V(...p), V(...n), 0, 0, 0, 1, 0, 0); B.i.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    const pr = [[.5, 0], [.52, .45], [.5, .8], [.43, .94], [.28, 1.02], [0, 1.05], [-.28, 1.02], [-.43, .94], [-.5, .8], [-.52, .45], [-.5, 0]];
    for (let i = 0; i + 1 < pr.length; i++) { const k = B.nv; for (const j of [i, i + 1]) { const a = pr[Math.max(0, j - 1)], b = pr[Math.min(pr.length - 1, j + 1)], N = V(0, a[0] - b[0], b[1] - a[1]).normalize(); for (const x of [0, 1]) B.v(V(x, pr[j][1], pr[j][0]), N, 0, 0, 0, 1, 0, 0); } B.i.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
    for (const x of [0, 1]) { const N = V(x ? 1 : -1, 0, 0), k = B.nv; for (const q of pr) B.v(V(x, q[1], q[0]), N, 0, 0, 0, 1, 0, 0); for (let i = 1; i + 1 < pr.length; i++) x ? B.i.push(k, k + i + 1, k + i) : B.i.push(k, k + i, k + i + 1); }
    this.hedge = this._instMesh(B, this._vegMaterial('hedge'), 1); this.hedge.castShadow = false;
    const F = new Builder(), r = rngOf(9), rs = () => r() * 2 - 1, up = V(), rt = V(), pn = V();
    for (let i = 0; i < 46; i++) { // Laubkarten auf der Heckenoberfläche, 1 m Stück entlang x
      const x = rs() * .52, q = i % 23, top = q < 8, side = q & 1 ? 1 : -1, P = top ? V(x, 1.08, rs() * .25) : V(x, .1 + r() * .95, side * .27), n = top ? V(0, 1, 0) : V(0, .25, side);
      up.set(rs(), rs() * .6 + .55, rs()).addScaledVector(n, .8).normalize(); pn.copy(n).add(V(rs() * .5, rs() * .5, rs() * .5)); pn.addScaledVector(up, -pn.dot(up)).normalize(); rt.crossVectors(up, pn).normalize();
      const s = .3 + r() * .12; P.addScaledVector(up, -s * .55); F.card(P, up, rt, s, s, 12, (p, o) => o.copy(n).add(V(0, .3, 0)).normalize(), p => clamp(.3 + .7 * p.y, .25, 1), .6, r());
    }
    this.fringe = this._instMesh(F, this._vegMaterial('fringe'), 700);
  }
  _hedgeRebuild() {
    this._hedgeDirty = false; let n = 0; for (const c of this.chunks.values()) if (c.hedges) n += c.hedges.length / 7;
    const g = this.hedge.geometry;
    if (n > g.attributes.iPos.count) { g.dispose(); const cap = Math.ceil(n * 1.4) + 64; for (const k of ['iPos', 'iPar']) { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } }
    const A = g.attributes.iPos.array, B = g.attributes.iPar.array; let i = 0;
    for (const c of this.chunks.values()) if (c.hedges) { const h = c.hedges; for (let k = 0; k < h.length; k += 7, i += 4) { A[i] = h[k]; A[i + 1] = h[k + 1]; A[i + 2] = h[k + 2]; A[i + 3] = h[k + 6]; B[i] = h[k + 3]; B[i + 1] = h[k + 4]; B[i + 2] = h[k + 5]; B[i + 3] = 1; } }
    this._up(g.attributes.iPos, n); this._up(g.attributes.iPar, n); g.instanceCount = n; this.hedge.visible = n > 0; this._bk.dirty = true;
  }
  _hedgeNear(x, z) {
    const g = this.fringe.geometry, A = g.attributes.iPos.array, B = g.attributes.iPar.array, R = this.vegR.fringe.value.y + 6; let n = 0;
    for (const c of this.chunks.values()) {
      if (!c.hedges || x < c.x0 - R || x > c.x0 + 500 + R || z < c.z0 - R || z > c.z0 + 500 + R) continue; const h = c.hedges;
      for (let k = 0; k < h.length; k += 7) {
        const mx = (h[k] + h[k + 3]) / 2 - x, mz = (h[k + 2] + h[k + 5]) / 2 - z; if (mx * mx + mz * mz > (R + 4) * (R + 4)) continue;
        const dx = h[k + 3] - h[k], dy = h[k + 4] - h[k + 1], dz = h[k + 5] - h[k + 2], L = Math.hypot(dx, dz), w = h[k + 6], m = Math.max(1, Math.round(L / w)), rot = Math.atan2(-dz, dx);
        for (let i = 0; i < m && n < 700; i++) { const t = (i + .5) / m, o = n++ * 4, f = hash2(k, i, 3) < .5 ? Math.PI : 0; A[o] = h[k] + dx * t; A[o + 1] = h[k + 1] + dy * t - .03; A[o + 2] = h[k + 2] + dz * t; A[o + 3] = w; B[o] = rot + f; B[o + 1] = 12; B[o + 2] = .5; B[o + 3] = (f ? -1 : 1) * dy / Math.max(L, .1); }
      }
    }
    this._up(g.attributes.iPos, n); this._up(g.attributes.iPar, n); g.instanceCount = n; this.fringe.visible = n > 0;
  }

  /* ---- Gras, Blumen, Farne, Laub: mitlaufende Ringfelder ---- */
  _initVeg() {
    const r = rngOf(4242), rs = () => r() * 2 - 1, UP = V(0, 1, 0);
    // echte Halme, je Büschel 5
    const A = new Builder();
    for (let b = 0; b < 5; b++) {
      const a = r() * TAU, dx = Math.cos(a), dz = Math.sin(a), ox = rs(), oz = rs(), h = .65 + r() * .5, ln = .12 + r() * .42, w = .04 + r() * .022, k = A.nv, n = V(-dz, .2, dx), q = r();
      for (const [t, ww, cv] of [[0, 1, 0], [.5, .85, .28], [1, .12, 1]]) for (const s of (t < 1 ? [-1, 1] : [0])) A.v(V(dx * ln * cv + s * w * ww * -dz, h * t * (1 - .12 * cv), dz * ln * cv + s * w * ww * dx), n, ox, oz, 0, 1, t, q);
      A.i.push(k, k + 1, k + 2, k + 2, k + 1, k + 3, k + 2, k + 3, k + 4);
    }
    // gekreuzte Karten (Höhe 1)
    const C = new Builder();
    for (let k = 0; k < 2; k++) { const a = k * 1.65, rt = V(Math.cos(a), 0, Math.sin(a)), q = C.nv; for (const [s, t] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) C.v(V(rt.x * s * .55 + rt.z * .1 * t, t, rt.z * s * .55), V(-rt.z, .3, rt.x), s * .5 + .5, 1 - t * .985, -1, t ? 1 : .6, t, .5); C.i.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); }
    // Farn: Trichter aus gebogenen Wedeln
    const F = new Builder();
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU + rs() * .25, L = .85 + r() * .35, w = .2 + r() * .05, d = V(Math.cos(a), 0, Math.sin(a)), s = V(-d.z, 0, d.x), lift = .75 + r() * .35, q = F.nv, rv = r();
      for (let j = 0; j <= 3; j++) { const t = j / 3, out = L * (t * .55 + t * t * .4), y = lift * L * (t * 1.25 - t * t * .85); for (const e of [-1, 1]) F.v(V(d.x * out + s.x * e * w, y - Math.abs(e) * .02, d.z * out + s.z * e * w), V(d.x * .5, 1, d.z * .5), e * .5 + .5, 1 - t * .98, LX.fern, mix(.35, 1, t), t * .6, rv); if (j) F.i.push(q + j * 2 - 2, q + j * 2 - 1, q + j * 2, q + j * 2, q + j * 2 - 1, q + j * 2 + 1); }
    }
    const G = new Builder(); for (const [x, z] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]) G.v(V(x, 0, z), UP, x + .5, z + .5, LX.litter, .85, 0, .5); G.i.push(0, 2, 1, 1, 2, 3);
    const mc = this._vegMaterial('card');
    const ring = (B, mat, cell, N, k, fill) => { const m = this._instMesh(B, mat, N * N * k); const K = new Int32Array(N * N * 2).fill(1 << 30); return { m, cell, N, k, fill, K, busy: true, uR: this.vegR[mat.name.slice(6)].value, P: { array: new Float32Array(N * N * k * 4) }, Q: { array: new Float32Array(N * N * k * 4) }, gP: m.geometry.attributes.iPos, gQ: m.geometry.attributes.iPar, cx: 1e9, cz: 1e9 }; };
    const sa = this.ctx.surfaceAt, sf = (x, z) => imSandkasten(x, z) ? 'none' : sa(x, z), ha = this.ctx.heightAt;
    const set = (R, o, x, y, z, s, a, b, c, d) => { const p = R.P.array, q = R.Q.array; o *= 4; p[o] = x; p[o + 1] = y; p[o + 2] = z; p[o + 3] = s; q[o] = a; q[o + 1] = b; q[o + 2] = c; q[o + 3] = d; };
    const calm = this._calm = new Map(), wild = (x, z) => { // 0 = gepflegt (Haus oder Platz in der Nähe), 1 = darf verwildern
      x += (hash2(x * 9 | 0, z * 9 | 0, 71) - .5) * 5; z += (hash2(x * 9 | 0, z * 9 | 0, 72) - .5) * 5; const i = Math.floor(x / 5), j = Math.floor(z / 5), k = i * 40000 + j; let v = calm.get(k); if (v !== undefined) return v; v = park(x, z) ? 0 : 1; const X = (i + .5) * 5, Z = (j + .5) * 5;
      for (let a = 0; a < 8 && v; a++) for (const r of [4, 11, 20]) { const s = sf(X + Math.cos(a * .785) * r, Z + Math.sin(a * .785) * r); if (s === 'building' || r < 12 && (s === 'paving' || s === 'asphalt')) { v = 0; break; } } if (calm.size > 6000) calm.clear(); calm.set(k, v); return v; };
    const saum = new Map(), rain = (x, z) => { // 0 = kein Straßenrand, 1 = hohes Gras am Straßenrand
      if (this.ctx.spar) return 0; if (imGleis(x, z)) return 0; const i = Math.floor(x), j = Math.floor(z), k = i * 40000 + j; let v = saum.get(k), ufer = 0; if (v !== undefined) return v; v = 0; const X = i + .5, Z = j + .5; if (park(X, Z)) { saum.set(k, 0); return 0; }
      nah: for (const [r, w] of [[1, .7], [2, 1], [3.2, .75], [4.4, .45]]) for (let a = 0; a < 8; a++) { const s = sf(X + Math.cos(a * .785) * r, Z + Math.sin(a * .785) * r); if (s === 'paving' || s === 'building') { v = 0; break nah; } if (s === 'water') { v = .95; ufer = 1; break nah; } if (s === 'asphalt' && !v) v = w; }
      if (v) for (let a = 0; a < 8 && v; a++) for (const r of [8, 13]) if (sf(X + Math.cos(a * .785) * r, Z + Math.sin(a * .785) * r) === 'building') { v = 0; break; }
      if (v) v *= ufer ? .45 + .55 * vnoise(x * .4, z * .4, 66) : sstep(.16, .4, vnoise(x * .028, z * .028, 63)); if (saum.size > 9000) saum.clear(); saum.set(k, v); return v; }; this._saum = saum;
    const meadow = (x, z) => { if (sportrasen(x, z)) return 0; const s = rain(x, z); return s > .05 ? Math.max(s * (.78 + .55 * vnoise(x * .5, z * .5, 64)), wiese(x, z)) : wiese(x, z); };
    const wiese = (x, z) => { if (gepflegt(x, z)) return 0; const m = sstep(.6, .86, vnoise(x * .045, z * .045, 11) + (vnoise(x * .3, z * .3, 12) - .5) * .12); return m > 0 ? m * wild(x, z) : 0; }; // Wiese oder gemähter Rasen
    const pfade = this._pfade = new Map(), pfad = (x, z) => { // Wald: 1 = direkt am Weg, 0 = kein Weg in der Nähe
      if (this.ctx.spar) return 0; const i = Math.floor(x), j = Math.floor(z), k = i * 40000 + j; let v = pfade.get(k); if (v !== undefined) return v; v = 0;
      nah: for (const [r, w] of [[1, 1], [2, .75], [3.2, .4]]) for (let a = 0; a < 8; a++) { const s = sf(i + .5 + Math.cos(a * .785) * r, j + .5 + Math.sin(a * .785) * r); if (s === 'gravel' || s === 'paving' || s === 'asphalt' || s === 'dirt') { v = w; break nah; } }
      if (v) v *= .35 + .9 * vnoise(x * .11, z * .11, 65); if (pfade.size > 9000) pfade.clear(); pfade.set(k, v); return v; };
    const nearRing = (R, i, j, o) => {
      for (let n = 0; n < R.k; n++) {
        const x = (i + hash2(i, j, n)) * R.cell, z = (j + hash2(i, j, n + 50)) * R.cell, h = hash2(i, j, n + 100), s = sf(x, z); let sc = 0;
        if (s === 'grass') sc = mix(.085, .36, meadow(x, z)) * (.7 + .6 * h); else if (s === 'forest') { const g = pfad(x, z); sc = h < .2 ? .2 + h : hash2(i, j, n + 150) < g ? .14 + .2 * h : 0; } else if (s === 'field') sc = .5 + .25 * h; else if (s === 'dirt' || s === 'gravel') sc = h < .05 && !(x > 1000 && x < 1236 && z > -478 && z < -318) ? .16 : 0; // Plätze der Mathildenhöhe sind gepflegt
        set(R, o + n, x, sc ? ha(x, z) - .015 : 0, z, sc, h * 61, 0, vnoise(x * .21, z * .21, 5), s === 'grass' ? .22 : .14);
      }
      /* Unkraut */ { let n = 0; this.ctx.unkraut?.(i, j, (x, z) => { while (n < R.k && R.P.array[(o + n) * 4 + 3]) n++; if (n < R.k) { const h = hash2(x * 100 | 0, z * 100 | 0, 77); set(R, o + n, x, ha(x, z) + (this.ctx.raw(x, z) >= 64 ? .09 : -.01), z, .1 + .26 * h * h, h * 61, 0, .25 + .45 * h, .07); n++; } }); }
    };
    const cardRing = (R, i, j, o) => {
      for (let n = 0; n < R.k; n++) {
        const x = (i + hash2(i, j, n + 200)) * R.cell, z = (j + hash2(i, j, n + 250)) * R.cell, h = hash2(i, j, n + 300), t = hash2(i, j, n + 350), s = sf(x, z); let sc = 0, l = LX.tuft;
        if (s === 'grass') { const m = meadow(x, z), fl = vnoise(x * .12, z * .12, 21); sc = mix(.1, .46, m) * (.75 + .6 * h); l = LX.lawn; if (m > .3) { l = t < .3 ? LX.tall : t < .78 ? LX.tuft : fl > .6 ? LX.daisy : fl > .4 ? LX.butter : t > .97 ? LX.poppy : t > .9 ? LX.parsley : LX.tuft; if (l === LX.tall) sc *= 1.25; if (l === LX.parsley) sc *= 1.5; } else if (this.quality === 0) sc = 0; else if (t < .05 && fl > .6 && wild(x, z)) { l = LX.daisy; sc *= .85; } }
        else if (s === 'forest') { const w = vnoise(x * .1, z * .1, 31); if (h < .16 + w * .25) { l = t < .5 ? LX.seedling : t < .72 && w > .5 ? LX.nettle : LX.tuft; sc = l === LX.tuft ? .32 : .4 + .5 * hash2(i, j, n + 400); } else if (h - .16 < pfad(x, z) * .8) { l = t < .62 ? LX.tuft : t < .8 ? LX.seedling : t < .92 ? LX.tall : LX.nettle; sc = .2 + .22 * hash2(i, j, n + 400); } }
        else if (s === 'field') { sc = .7 + .16 * h; l = t > .985 ? LX.poppy : LX.wheat; }
        set(R, o + n, x, sc ? ha(x, z) - .02 : 0, z, sc, h * 37, l, vnoise(x * .17, z * .17, 7), l === LX.lawn ? 3.4 : 0);
      }
    };
    const fernRing = (R, i, j, o) => { for (let n = 0; n < R.k; n++) { const x = (i + hash2(i, j, n + 500)) * R.cell, z = (j + hash2(i, j, n + 520)) * R.cell, h = hash2(i, j, n + 540); let sc = 0; if (vnoise(x * .07, z * .07, 41) > .5 && h < .75 && sf(x, z) === 'forest') sc = .5 + h * .7; set(R, o + n, x, sc ? ha(x, z) - .03 : 0, z, sc, h * 41, LX.fern, h, 0); } };
    const litterRing = (R, i, j, o) => { for (let n = 0; n < R.k; n++) { const x = (i + hash2(i, j, n + 600)) * R.cell, z = (j + hash2(i, j, n + 620)) * R.cell, h = hash2(i, j, n + 640); let sc = 0, y = 0, a = 0, b = 0; if (h < .85 && sf(x, z) === 'forest') { sc = 1.1 + h * .9; const e = .5; y = ha(x, z); a = (ha(x - e, z) - ha(x + e, z)) / (2 * e); b = (ha(x, z - e) - ha(x, z + e)) / (2 * e); y += .025 + n * .008; } set(R, o + n, x, y, z, sc, h * 53, LX.litter, a, b); } };
    this.rings = [ring(A, this._vegMaterial('blade'), 1, 25, 20, nearRing), ring(C, mc, 2, 38, 12, cardRing), ring(F, mc, 3, 25, 2, fernRing), ring(G, this._vegMaterial('flat'), 1.5, 30, 2, litterRing)];
  }
  _veg(cam, budget) {
    for (const R of this.rings) {
      if (!R.on) { R.m.visible = false; continue; } R.m.visible = R.m.geometry.instanceCount > 0;
      const cx = Math.floor(this.u.uVegC.value.x / R.cell), cz = Math.floor(this.u.uVegC.value.z / R.cell), N = R.N, h = N >> 1;
      if (cx === R.cx && cz === R.cz && !R.busy) continue; R.cx = cx; R.cz = cz; R.busy = false; let done = 0, lo = 1e9, hi = -1; const lim = Math.max(4, budget / R.k | 0);
      for (let j = 0; j < N && !R.busy; j++) {
        const wj = cz - h + j, mj = ((wj % N) + N) % N;
        for (let i = 0; i < N; i++) {
          const wi = cx - h + i, s = mj * N + ((wi % N) + N) % N; if (R.K[s * 2] === wi && R.K[s * 2 + 1] === wj) continue;
          if (done >= lim) { R.busy = true; break; } R.K[s * 2] = wi; R.K[s * 2 + 1] = wj; R.fill(R, wi, wj, s * R.k); done++; if (s < lo) lo = s; if (s > hi) hi = s;
        }
      }
      const p = R.P.array, q = R.Q.array, a = R.gP.array, b = R.gQ.array, X = (cx + .5) * R.cell, Z = (cz + .5) * R.cell, r2 = (R.uR.y + R.cell * 1.6) ** 2; let n = 0; // nur Pflanzen, die es gibt und die in Sichtweite stehen
      for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const dx = p[i] - X, dz = p[i + 2] - Z; if (dx * dx + dz * dz > r2) continue; for (let j = 0; j < 4; j++) { a[n + j] = p[i + j]; b[n + j] = q[i + j]; } n += 4; }
      this._up(R.gP, n / 4); this._up(R.gQ, n / 4); R.m.geometry.instanceCount = n / 4; R.m.visible = n > 0;
    }
  }
  refreshGround() { this._calm.clear(); this._saum.clear(); this._pfade.clear(); for (const R of this.rings) { R.K.fill(1 << 30); R.busy = true; } } // falls Gelände nachgeladen wurde

  /* ---- Takt ---- */
  update(dt, camera) {
    const e = camera.matrixWorld.elements, L = this._last, p = this._cam || (this._cam = new THREE.Vector3()); p.set(e[12], e[13], e[14]); { const s = this.u.uSchP.value; s.x = p.x; s.y = p.z; s.z = this.SHADOW_P; }
    const jump = Math.hypot(p.x - L.x, p.z - L.z) > 25; L.copy(p);
    if (this._hedgeDirty) this._hedgeRebuild();
    if (!jump) this._edgeJob(1.2);
    // Mittelpunkt der Bodenpflanzen etwas nach vorn, geglättet
    const l = Math.hypot(e[8], e[10]) || 1, c = this.u.uVegC.value, k = jump ? 1 : 1 - Math.exp(-dt * 3); c.set(mix(c.x, p.x - e[8] / l * 7, k), p.y, mix(c.z, p.z - e[10] / l * 7, k)); if (Math.hypot(c.x - p.x, c.z - p.z) > 12) c.set(p.x, p.y, p.z);
    if (jump) { const t0 = performance.now(); while (this.jobs.length && performance.now() - t0 < 60) this._edgeJob(30); for (let i = 0; i < 7; i++) { this._bk.phase = 0; this._bk.dirty = true; this.rN = this.rNt; this.rM = this.rMt; this._rebucket(p, true); } this.rN = Math.min(this.rN, this.rNt); this.rM = this.rMt; this._bk.dirty = false; }
    else { const s = dt * 7; this.rN += clamp(this.rNt - this.rN, -s * 2, s); this.rM += clamp(this.rMt - this.rM, -s * 3, s * 2); this._rebucket(p, false); }
    this._veg(p, jump ? 1e9 : 260); this._bands();
    this.farGeo.instanceCount = this.high; this.far.visible = this.high > 0;
  }
  setQuality(q) {
    this.quality = q; this.maxN = [30, 55, 68][q]; this.maxM = [85, 150, 190][q]; this.capN = [34, 95, 125][q]; this.capM = [330, 900, 1250][q];
    if (this.ctx.mehr) { this.maxN = 76; }
    this.rN = this.rNt = Math.min(this.rN || 45, this.maxN); this.rM = this.rMt = Math.min(this.rM || 140, this.maxM);
    this.rings[0].on = q > 0; this.rings[1].on = true; this.rings[2].on = true; this.rings[3].on = q > 0;
    this.vegR.blade.value.set(q > 1 ? 8 : 6, q > 1 ? 12 : 10); this.vegR.card.value.set(q ? 26 : 16, q ? 37 : 26);
    if (this._bk) this._bk.dirty = true;
  }
  // Ergebnis ist wiederverwendet: nur bis zum nächsten Aufruf gültig
  treesNear(x, z, r) {
    const out = this._out; out.length = 0;
    for (const ch of this.chunks.values()) {
      if (x < ch.x0 - r || x > ch.x0 + 500 + r || z < ch.z0 - r || z > ch.z0 + 500 + r) continue;
      const a = clamp(Math.floor((x - r - ch.x0) / 25), 0, 19), b = clamp(Math.floor((x + r - ch.x0) / 25), 0, 19), c = clamp(Math.floor((z - r - ch.z0) / 25), 0, 19), d = clamp(Math.floor((z + r - ch.z0) / 25), 0, 19);
      for (const s of ch.sets) if (!s.dach) for (let j = c; j <= d; j++) for (let i = s.o + s.cs[j * 20 + a], e = s.o + s.cs[j * 20 + b + 1]; i < e; i++) {
        const q = i * 4, m = this.Q[q + 3] | 0; if (m === SHRUB) continue; const dx = this.P[q] - x, dz = this.P[q + 2] - z, cf = MODELS[m], tr = (cf.trunk || cf.H * .019) * this.Q[q] * 1.15;
        if (dx * dx + dz * dz > (r + tr) * (r + tr) || this.P[q + 3] * cf.H < 3) continue; const n = out.length, o = this._pool[n] || (this._pool[n] = { x: 0, z: 0, r: 0 }); o.x = this.P[q]; o.z = this.P[q + 2]; o.r = tr; o.y = this.P[q + 1]; o.h = this.P[q + 3] * cf.H; o.d = this.Q[q] * cf.D; o.u = cf.base ?? .08; o.k = cf.conifer; out.push(o);
      }
    }
    return out;
  }
  dispose() { this.ctx.scene.remove(this.group); this.group.traverse(o => o.geometry && o.geometry.dispose()); this.mats.forEach(m => m.dispose()); this.tex.dispose(); this.rt.dispose(); }
}
/* Paket taglicht */
/* Paket alterung */
/* Paket feinton */
