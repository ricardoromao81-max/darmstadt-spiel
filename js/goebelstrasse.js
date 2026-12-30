// Riemenschneiderhaus, Goebelstraße 32 (1929): achteckiger Ziegelbau mit Eckfensterbändern
// Umriss und Höhe aus LoD2, Fenster aus dem Stadtmodell abgelesen, Dach aus dem Luftbild, Gliederung nach einem freien Foto. Was geschätzt ist, steht in werkstatt/goebelstrasse/README.md
// Maßsystem: Hausmitte, x zur Straße nach Osten, z nach Süden, Höhen über dem Hausfuß (129,6 m)
import { T, offsetPoly } from './landmarks_kit.js';
import { bank } from './poststrasse.js';
import { fenster } from './bau_fein.js';
const { PI, sin, cos, tan, abs, min } = Math, F0 = 129.6, UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
const ZIEGEL = 0x57423b, STEIN = 0xa09a8c, WEISS = 0xe9e8e3, GLAS = 0x27302f, ZINK = 0x7c8485, HOLZ = 0x70452f, FUGE = 0xb39b83;
const F = {}; export { F as GOEBEL };
const A = 5.82, C = 4.1, ACHT = [[A, -C], [A, C], [C, A], [-C, A], [-A, C], [-A, -C], [-C, -A], [C, -A]];
F.riemenschneiderhaus = { ids: [], c: [-1379.3, -227.8], ang: -.0975, door: [A + .6, 0], foot: offsetPoly(ACHT, -.25), build(k) {
  const B = bank(k, F0), { hi, fein, h, kasten, feld, wand, schlot, rohr, zf } = B, Z = () => k.set(ZIEGEL, T.BRICK), S = () => k.set(STEIN);
  const UNTEN = 7.4, OBEN = 7.9, ATT = 9.95, TOP = 10.45, OG = offsetPoly(ACHT, -.15);
  // Fenster bündig in der Fassade: Scheibe, weißer Rahmen, Sprossen
  const fen = (a, c, y, H, n, r, z = 0) => { if (fein) { k.set(GLAS, T.CURTAIN, 252, 60); feld(a, y, c, y + H, z + .012); fenster(k, a, c, h(y), H, n, WEISS, GLAS, z + .015, z, r, 0); } else { k.set(WEISS, T.WIN, n, r, zf()); k.quad([a, h(y), z + .02], [c, h(y), z + .02], [c, h(y + H), z + .02], [a, h(y + H), z + .02], UV); } };
  // Steinplatte mit Fenstern darin: L Liste [a, c, Flügel, Zeilen]
  const platte = (a, c, y0, y1, w0, w1, L) => { const t = hi ? .08 : .04; S(); if (!hi) feld(a, y0, c, y1, .01); else { kasten(a, y0, 0, c, w0, t); kasten(a, w1, 0, c, y1, t); let x = a; for (const [p, q] of L) { if (p > x + .01) kasten(x, w0, 0, p, w1, t); x = q; } if (c > x + .01) kasten(x, w0, 0, c, w1, t); kasten(a, y0 - .07, 0, c, y0 + .03, .13); kasten(a, y1 - .03, 0, c, y1 + .05, .13); } for (const [p, q, n, r] of L) fen(p, q, w0, w1 - w0, n, r); };
  const rund = (u, y, R, r) => { const n = fein ? 32 : hi ? 16 : 10, K = q => Array.from({ length: n }, (_, i) => [u + cos(2 * PI * i / n) * q, h(y) + sin(2 * PI * i / n) * q]); S(); hi ? k.shape(K(R), 0, .09, [K(r)]) : k.shape(K(R), .02, .02); k.set(WEISS); k.shape(K(r + .01), hi ? .02 : .03, hi ? .02 : .03); k.set(GLAS, T.CURTAIN, 252, 60);
    const m = n / 2, halb = s => Array.from({ length: m + 1 }, (_, i) => { return [u + s * .035 + s * abs(cos(PI / 2 - PI * i / m)) * (r - .1), h(y) + sin(PI / 2 - PI * i / m) * (r - .06)]; }); for (const s of [-1, 1]) k.shape(halb(s), .045, .045); };
  const fallrohr = (u, wu, wo) => { rohr(u, -1, UNTEN, 0); if (hi) { k.set(ZINK); kasten(u - .05, UNTEN - .05, .02, u + .05, OBEN + .02, .26); } };

  const seite = (i, fn, oben) => { const b = (i + 1) % 8; k.wall(ACHT[b], ACHT[i], w => fn(w)); k.wall(OG[b], OG[i], w => { Z(); feld(0, OBEN - .12, w, ATT + .02); oben(w); }); };
  const ecken = w => { platte(0, 1.38, 5.1, 6.7, 5.27, 6.55, [[.36, .92, 1, 4]]); platte(w - 1.38, w, 5.1, 6.7, 5.27, 6.55, [[w - .92, w - .36, 1, 4]]); }, eckenOben = w => { fen(.0, .84, 8.7, 1.08, 1, 3); fen(w - .84, w, 8.7, 1.08, 1, 3); if (hi) { S(); for (const [a, c] of [[0, .88], [w - .88, w]]) kasten(a, 8.6, 0, c, 8.7, .1); } };
  // 0 Osten mit Haustür
  seite(0, w => { const u = w / 2 + .05; wand(w, -1.5, UNTEN, Z, [{ y: .28, h: 2.47, w: 1.1, us: [u], arch: 1, d: .34, n: 1, r: 1, wc: HOLZ, bank: 0 }]); ecken(w);
    platte(u - .63, u + .63, 3.88, 5.18, 3.98, 5.06, [[u - .52, u - .09, 1, 3], [u + .09, u + .52, 1, 3]]); S(); if (hi) kasten(u - .06, 3.78, 0, u + .06, 5.27, .17);
    const m = 2.2, N = fein ? 20 : hi ? 10 : 6, bog = (r, y0) => [[u + r, h(y0)], ...Array.from({ length: N + 1 }, (_, i) => [u + cos(PI * i / N) * r, h(m) + sin(PI * i / N) * r]), [u - r, h(y0)]];
    if (!hi) { k.set(HOLZ); k.shape(bog(.55, .28), .03, .03); return; }
    // Gewände aus Stein als Bogenband
    S(); { const a = bog(.55, -.6), b = bog(.76, -.6); for (let i = 0; i < a.length - 1; i++) { const [p, q, r, s] = [a[i], a[i + 1], b[i + 1], b[i]]; k.quad([p[0], p[1], .1], [s[0], s[1], .1], [r[0], r[1], .1], [q[0], q[1], .1]); k.quad([s[0], s[1], .1], [s[0], s[1], 0], [r[0], r[1], 0], [r[0], r[1], .1]); k.quad([p[0], p[1], -.01], [p[0], p[1], .1], [q[0], q[1], .1], [q[0], q[1], -.01]); } }
    kasten(u - .56, -.6, -.02, u + .56, .28, .1);
    // Türblatt mit Bogenscheibe, Sockelbrett, Griff
    k.set(HOLZ); k.shape(bog(.55, .28), -.32, -.32); k.set(0x57341f); kasten(u - .42, .42, -.32, u + .42, 1.32, -.295); k.set(0x7a4d35); kasten(u - .37, .48, -.3, u + .37, 1.27, -.285); k.set(0x59645e, T.CURTAIN, 252, 60); k.shape(bog(.4, 1.45), -.3, -.3); k.set(0xc9b37a, T.METALL, 9, 30); kasten(u - .5, 1.05, -.32, u - .45, 1.33, -.25); kasten(u - .5, 1.24, -.25, u - .38, 1.27, -.23);
    // Steinleisten neben der Tür, dazwischen stehende Ziegel, links und rechts ein Schild
    for (const s of [-1, 1]) { const p = min(u + s * .76, u + s * 2.05), q = p + 1.29; S(); kasten(p, 1.72, 0, q, 1.8, .09); kasten(p, 2.12, 0, q, 2.2, .09); kasten(s < 0 ? p : q - .07, 1.8, 0, s < 0 ? p + .07 : q, 2.12, .09); if (s > 0) { k.set(WEISS); kasten(p + .1, 1.83, 0, p + .62, 2.09, .05); kasten(p + .78, 1.88, 0, p + 1.05, 2.05, .04); } if (fein) { k.set(FUGE); for (let x = p + .12; x < q - .08; x += .105) if (s < 0 || x > p + 1.08) feld(x, 1.8, x + .013, 2.12, .012); } }
    // Ziegelfächer über dem Bogen, läuft oben in das Doppelfenster aus
    if (fein) { k.set(FUGE); const G = i => { const a = PI * i / 30, c = cos(a), s = sin(a), hals = (3.8 - m) / Math.max(s, .01); let r = 1.33; if (abs(c) * hals < .62) r = hals; else if (abs(c) < .75) r = 1.33 + .1 * (1 - abs(c)); return [c, s, r]; }; for (let i = 1; i < 30; i++) { const [c, s, r] = G(i), t = .007; k.quad([u + c * .77 + s * t, h(m + s * .77 - c * t), .012], [u + c * r + s * t, h(m + s * r - c * t), .012], [u + c * r - s * t, h(m + s * r + c * t), .012], [u + c * .77 - s * t, h(m + s * .77 + c * t), .012]); } }
    // Halbrunde Stufe
    k.set(0x8f897c); k.lathe(u, 0, [[1.32, h(-.5)], [1.32, h(.2)], [0, h(.2)]], fein ? 28 : 14); kasten(u - .62, .19, 0, u + .62, .28, .34);
  }, w => { eckenOben(w); rund(w / 2, 9.25, .57, .4); });
  // 2 Süden, 6 Norden, 4 Westen
  const klein = (w, d, y, H, b = .56) => ({ y, h: H, w: b, us: [w - d], n: 1, r: 3, d: .12, bank: STEIN });
  seite(2, w => { wand(w, -1.5, UNTEN, Z, [klein(w, 4.05, 2.1, 1.15), klein(w, 4.05, 5.15, 1.25)]); ecken(w); for (const d of [1.9, 6.35]) fallrohr(w - d); }, w => { eckenOben(w); rund(w / 2, 9.2, .46, .38); for (const d of [1.85, 6.3]) rohr(w - d, OBEN, 9.8, 0); });
  seite(6, w => { wand(w, -1.5, UNTEN, Z, [klein(w, 4.1, 2.4, 1.15)]); ecken(w); for (const d of [1.8, 6.4]) fallrohr(w - d); }, w => { eckenOben(w); rund(w / 2, 9.3, .46, .38); for (const d of [1.75, 6.35]) rohr(w - d, OBEN, 9.8, 0); });
  seite(4, w => { const u = w - 3.98; wand(w, -1.5, UNTEN, Z, [{ y: .85, h: .5, w: 1.2, us: [u], n: 2, r: 1, d: .12, bank: STEIN }]); ecken(w); platte(u - .74, u + .74, 1.92, 3.42, 2.04, 3.28, [[u - .6, u - .06, 1, 3], [u + .06, u + .6, 1, 3]]); platte(u - .8, u + .8, 5.05, 6.5, 5.17, 6.36, [[u - .66, u + .66, 3, 3]]); }, w => { eckenOben(w); const u = w - 3.95; fen(u - .8, u + .8, 8.7, 1.08, 4, 3); if (hi) { S(); kasten(u - .84, 8.6, 0, u + .84, 8.7, .1); } });
  // Schräge Ecken: unten ein breites Fenster, darüber Steinband, oben Fenster über die ganze Breite
  for (const i of [1, 3, 5, 7]) seite(i, w => { wand(w, -1.5, UNTEN, Z, [{ y: 2.08, h: 1.38, w: 1.5, us: [w / 2], n: 3, r: 3, d: .12, bank: STEIN }]); platte(0, w, 5.1, 6.7, 5.27, 6.55, [[w / 2 - .8, w / 2 + .8, 3, 4]]); if (i === 7 && hi) { k.set(0x2f2b28); kasten(w / 2 - .28, .2, 0, w / 2 + .28, .5, .012); S(); kasten(w / 2 - .34, .5, 0, w / 2 + .34, .56, .05); } }, w => { fen(0, w, 8.7, 1.08, 3, 3); if (hi) { S(); kasten(0, 8.6, 0, w, 8.7, .1); } });
  // Gesims mit schräger Abdeckung, Attika und Dach
  S(); const vor = offsetPoly(ACHT, .14); if (hi) { k.loft(ACHT, h(UNTEN - .06), vor, h(UNTEN - .02)); k.loft(vor, h(UNTEN - .02), vor, h(UNTEN + .16)); } else k.loft(ACHT, h(UNTEN - .02), vor, h(UNTEN + .16)); k.set(0xaaa69a); k.loft(vor, h(UNTEN + .16), OG, h(OBEN));
  S(); const at = offsetPoly(OG, .07), inn = offsetPoly(OG, -.28); if (hi) { k.loft(OG, h(ATT - .02), at, h(ATT)); k.loft(at, h(ATT), at, h(TOP)); k.loft(at, h(TOP), inn, h(TOP)); } else k.loft(at, h(ATT), at, h(TOP)); k.set(0x8b9088); k.flat(hi ? inn : at, h(hi ? TOP - .03 : TOP));
  schlot(1.38, 3.9, 10.3, 11.5); if (hi) { k.set(0x5f7a6d); k.lathe(.14, 0, [[.3, h(10.4)], [.3, h(10.85)], [.46, h(10.86)], [.4, h(11.02)], [.2, h(11.16)], [.06, h(11.2)], [.05, h(11.4)], [0, h(11.42)]], fein ? 16 : 9); k.set(0xc4c8c6); k.box(1.95, h(10.4), .3, 2.8, h(10.68), 1.15, 'y'); k.set(0xdfe5e6); k.box(2, h(10.68), .35, 2.75, h(10.76), 1.1, 'y'); }
} };
export const TXT_GO = { riemenschneiderhaus: ['Riemenschneiderhaus', 'Achteckiger Ziegelbau von 1929, Goebelstraße 32. Umriss, Höhe und Fenster gemessen, Haustür und Steinteile nach einem Foto.'] };
