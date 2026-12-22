// Geschäfte mit eigener Fassade: HiFi-Profis (Grafenstraße 29) und Kiosk am Weißen Turm. Nach Fotos nachgebaut, nur Namen und Farben, keine Logos.
import { T, circle } from './landmarks_kit.js';
export const H = {};
export const SOLIDS_H = [[183.4, -6, 1.75]];
const FETT = '900 46px "Barlow","Arial Black",Arial,sans-serif', GLAS = 0x34454f, STEIN = 0x3f4043, WEISS = 0xeeeeea, GELB = '#f2c500';

// Lokal: x entlang der Front (nach Norden), z zur Straße, Mitte der Hausfront als Nullpunkt
H.hifi_profis = { ids: [], c: [-143.15, 128.95], ang: 1.768, door: [0, 1.6], foot: [[-5.9, -.05], [5.9, -.05], [5.9, .12], [-5.9, .12]], build(k) {
  const L = -5.88, R = 5.88, A = -2.5, B = 2.75, Y0 = 3.32, OBEN = 15.35;
  const stein = () => k.set(STEIN, T.ASHLAR, 12, 6), glas = (x0, y0, x1, y1, z) => { k.set(GLAS, T.CURTAIN, 255, 255); k.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]); };
  const fenster = (x0, y0, x1, y1, z, n, quer) => { glas(x0, y0, x1, y1, z + .02); k.set(WEISS); const b = .05; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; k.box(x - b, y0, z, x + b, y1, z + .09); } for (const y of [y0, y1, ...(quer ? [quer] : [])]) k.box(x0 - b, y - b, z, x1 + b, y + b, z + .1); };
  // Erdgeschoss: Pfeiler und Sturz aus dunklem Stein, Hauseingang links. Die Schaufenster setzt die Ladenzeile davor.
  stein(); for (const [a, b] of [[L, -5.62], [-4.2, -4.02], [-2.56, -2.24], [2.58, 2.82], [5.74, R]]) k.box(a, -.4, -.05, b, Y0, .16);
  stein(); k.box(L, Y0, -.05, R, 3.8, .17); k.box(-5.62, 2.55, -.05, -4.2, Y0, .16);
  k.set(0x17181a); k.quad([-5.62, 0, .07], [-4.2, 0, .07], [-4.2, 2.55, .07], [-5.62, 2.55, .07]); k.set(WEISS); k.box(-4.96, 0, .07, -4.88, 2.55, .12); k.sign('29', -4.91, 2.72, .15, .22, { color: '#e8e8e8' });
  // Obergeschosse links und rechts vom Erker, etwas vor der alten Hauswand
  k.push().move(0, 0, .14);
  const N = 4, h = (OBEN - 3.8) / N;
  for (const [a, b, n] of [[L, A, 3], [B, R, 2]]) for (let i = 0; i < N; i++) { const y = 3.8 + i * h; stein(); k.box(a, y + h - .62, -.05, b, y + h, .12); stein(); k.box(a, y, -.05, a + .12, y + h, .12); k.box(b - .12, y, -.05, b, y + h, .12); fenster(a + .17, y + .06, b - .17, y + h - .66, .02, n, y + 1.05);
    if (!i) { k.set(0x55636b); k.box(a + .22, y + .12, .03, b - .22, y + 1.0, .085); const s = n == 3 ? .39 : .34; k.sign('HIFI-PROFIS', (a + b) / 2, y + .3, .13, s, { color: GELB, font: FETT, glow: 1 }); } }
  // Runder Glaserker ab dem ersten Stock
  const s = 1.2, w = (B - A) / 2, r = (w * w + s * s) / (2 * s), m = (A + B) / 2, a0 = Math.asin(w / r), n = k.hi ? 6 : 4, P = []; for (let i = 0; i <= n; i++) { const t = -a0 + 2 * a0 * i / n; P.push([m + Math.sin(t) * r, s - r + Math.cos(t) * r]); }
  k.set(0xd9d8d3); k.flat(P, Y0 + .02); stein(); k.flat(P, 16.4); k.set(0xc9c8c4); k.box(A, Y0 - .02, .1, B, Y0 + .03, .3);
  for (let i = 0; i < n; i++) k.wall(P[i], P[i + 1], b => { stein(); k.quad([0, Y0, 0], [b, Y0, 0], [b, 3.8, 0], [0, 3.8, 0]); for (let j = 0; j < N; j++) { const y = 3.8 + j * h; stein(); k.quad([0, y + h - .62, 0], [b, y + h - .62, 0], [b, y + h, 0], [0, y + h, 0]); fenster(.03, y + .06, b - .03, y + h - .66, -.04, 1, y + 1.05); if (!j) { k.set(0xb9c6ca); k.quad([.08, y + .12, .03], [b - .08, y + .12, .03], [b - .08, y + 1.0, .03], [.08, y + 1.0, .03]); } } stein(); k.quad([0, OBEN, 0], [b, OBEN, 0], [b, 16.4, 0], [0, 16.4, 0]); });
  k.set(0xe8e8e4); k.box(L - .02, OBEN - .02, -.2, R + .02, OBEN + .1, .2); k.pop();
} };

// Rundkiosk mit weißem Dach, z zeigt nach Süden zum Platz
H.kiosk_weisser_turm = { ids: [], c: [183.4, -6], ang: -.35, door: [0, 2.6], foot: circle(0, 0, 1.6, 12), build(k) {
  const R = 1.62, n = 12, P = circle(0, 0, R, n), W = Math.PI * 2 / n;
  k.set(0x5a2e2a); k.lathe(0, 0, [[R + .03, -.3], [R + .03, .14]], 24);
  for (let i = 0; i < n; i++) { const a = i * W, b = a + W, p = t => [Math.sin(t) * R, Math.cos(t) * R]; k.wall(p(a), p(b), l => { k.set(0xf0efea); k.box(0, .1, -.1, l, .98, 0); if (k.hi) { k.set(0x55565a); for (let x = .06; x < l; x += .12) k.box(x, .16, 0, x + .025, .92, .012); } k.set(0xf0efea); k.box(0, .98, -.05, l, 1.06, .1); const zu = i >= 5 && i <= 8;
      if (zu) { k.set([0x3e9b45, 0xe9e7e0, 0x2f5f9e, 0xe9e7e0][i - 5]); k.quad([.05, 1.06, .01], [l - .05, 1.06, .01], [l - .05, 2.05, .01], [.05, 2.05, .01]); } else { k.set(GLAS, T.CURTAIN, 255, 255); k.quad([0, 1.06, -.02], [l, 1.06, -.02], [l, 2.05, -.02], [0, 2.05, -.02]); }
      k.set(0xf0efea); k.box(0, 1.06, -.05, .05, 2.45, .04); k.box(l - .05, 1.06, -.05, l, 2.45, .04); k.set(zu ? 0xf0efea : 0xffd400); k.quad([.05, 2.08, .02], [l - .05, 2.08, .02], [l - .05, 2.42, .02], [.05, 2.42, .02]); if (!zu && i % 2 == 0) k.sign('LOTTO', l / 2, 2.15, .03, .17, { color: '#d2001a', font: FETT }); }); }
  k.set(0xf3f2ee); k.lathe(0, 0, [[0, 2.45], [2.55, 2.5], [2.62, 2.56], [2.62, 2.72]], 32); k.set(0x3a3b3d); k.lathe(0, 0, [[2.62, 2.72], [2.6, 2.78], [0, 2.86]], 32);
  k.push().move(0, 0, 1.75); k.set(0xf6f5f1); k.box(-1.7, 2.82, -.08, 1.1, 3.4, .08); k.sign('PRESSE', -.3, 2.95, .09, .32, { color: '#c3141e', font: FETT, glow: 1 }); k.set(0xe7e9ea); k.box(1.2, 2.82, -.08, 1.95, 3.75, .08); k.set(0x2468a8); k.shape(circle(1.575, 3.42, .23, 18), .08, .12); k.sign('AM WEISSEN TURM', 1.575, 2.95, .09, .07, { color: '#222222' }); k.pop();
  k.set(0x2f5f9e); k.box(-2.75, 0, .5, -2.25, 1.7, 1.0); k.set(0xe8e6df); k.box(-2.7, .35, 1.0, -2.3, 1.45, 1.02); // Zeitungsständer
} };
