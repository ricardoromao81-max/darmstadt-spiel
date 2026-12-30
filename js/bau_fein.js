// Feine Wände für die Bauten aus bau() und eigen() in oeffentlich.js: Fenster und Türen sitzen als echte Öffnungen in der Wand,
// mit Laibung, Rahmen, Pfosten, Flügeln, Fensterbank, Türblatt und Griff. Dazu Sockelstreifen, Dachrandblech, Rinne und Fallrohr.
// Gilt nur für die nahe Fassung am Rechner (k.hi ohne k.lite). Handystufe und Fernform bleiben, wie sie sind.
// Lage, Größe, Teilung und Farbe der Fenster kommen aus den Aufrissen in oeffentlich.js (Stadtmodell, nur angesehen).
// Geschätzt nach üblicher Bauart: Tiefe der Laibung, Profile, Fensterbänke, Griffe, Klingel und Briefkasten, Fallrohre, Blech am Dachrand.
import { T } from './landmarks_kit.js';
const { max, min, round, hypot } = Math;
export const FEIN = { an: false };
// Einschalten je Bau: umhüllt build, damit auch Helfer ohne Schlüssel wissen, dass fein gebaut wird
export const feinAn = d => { const b = d.build; d.build = function (k) { const v = FEIN.an; FEIN.an = !!k.hi && !k.lite; try { return b.call(this, k); } finally { FEIN.an = v; } }; };

const BLECH = 0xa9b0b3, STAHL = 0xb9bfc1;
const ton = (c, f) => [16, 8, 0].reduce((a, q) => a | min(255, round((c >> q & 255) * f)) << q, 0);
const scheibe = (k, a, b, y0, y1, z, G) => { k.set(G, T.CURTAIN, 252, 60); k.quad([a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z]); };

/* Fenster von a bis b, unten y, Höhe h. zg Ebene der Scheibe, z0 Rückseite des Rahmens. n Felder, r Sprossenzeilen */
export const fenster = (k, a, b, y, h, n, R, G, zg, z0 = zg, r = 1, bank = 1) => {
  const e = min(.07, (b - a) * .12), zf = zg + .06, y1 = y + h, f = (b - a) / n, eng = f < .62, p = eng ? .035 : .05;
  k.set(R); k.box(a, y, z0, a + e, y1, zf, 'zx'); k.box(b - e, y, z0, b, y1, zf, 'zX'); k.box(a + e, y, z0, b - e, y + e, zf, 'zxXy'); k.box(a + e, y1 - e, z0, b - e, y1, zf, 'zxXY');
  if (z0 >= 0) { k.box(a, y, z0, a, y1, zf, 'zXyYZ'); k.box(b, y, z0, b, y1, zf, 'zxyYZ'); k.box(a, y1, z0, b, y1, zf, 'zxXyZ'); }
  for (let i = 1; i < n; i++) k.box(a + i * f - p, y + e, zg, a + i * f + p, y1 - e, zf, 'zyY');
  for (let j = 1; j < r; j++) k.box(a + e, y + h * j / r - .025, zg, b - e, y + h * j / r + .025, zf - .015, 'zxX');
  // Flügelrahmen, etwas zurückgesetzt
  if (!eng && h > .8 && r < 3) for (let i = 0; i < n; i++) { const u0 = a + i * f + (i ? p : e), u1 = a + (i + 1) * f - (i < n - 1 ? p : e), s = .045, q = zg + .03; k.set(ton(R, .94)); k.box(u0, y + e, zg, u0 + s, y1 - e, q, 'zxyY'); k.box(u1 - s, y + e, zg, u1, y1 - e, q, 'zXyY'); k.box(u0 + s, y + e, zg, u1 - s, y + e + s, q, 'zxXy'); k.box(u0 + s, y1 - e - s, zg, u1 - s, y1 - e, q, 'zxXY'); }
  scheibe(k, a + e, b - e, y + e, y1 - e, zg + .004, G);
  if (bank && h < 2.3) { k.set(BLECH); k.box(a - .03, y - .035, min(z0, 0), b + .03, y, max(zf, 0) + .06, 'z'); }
};

/* Tür: Zarge, ein oder zwei Blätter mit Sockelfeld, Scheibe und Stangengriff, davor eine Platte */
export const tuer = (k, a, b, y, h, c, G, zg, z0 = zg, platte = 1) => {
  const e = .07, zf = zg + .07, y1 = y + h, n = b - a > 1.55 ? 2 : 1, f = (b - a - 2 * e) / n, dk = ton(c, .86); k.set(dk); k.box(a, y, z0, a + e, y1, zf, 'zy'); k.box(b - e, y, z0, b, y1, zf, 'zy'); k.box(a + e, y1 - e, z0, b - e, y1, zf, 'zxX');
  for (let i = 0; i < n; i++) { const u0 = a + e + i * f + .008, u1 = u0 + f - .016, s = min(.11, f * .16), q = zg + .045; k.set(c); k.box(u0, y + .01, zg, u0 + s, y1 - e, q, 'zyY'); k.box(u1 - s, y + .01, zg, u1, y1 - e, q, 'zyY'); k.box(u0 + s, y + .01, zg, u1 - s, y + .3, q, 'zxXy'); k.box(u0 + s, y1 - e - .13, zg, u1 - s, y1 - e, q, 'zxXY');
    scheibe(k, u0 + s, u1 - s, y + .3, y1 - e - .13, zg + .02, G);
    const g = n > 1 ? (i ? u0 + s * .5 : u1 - s * .5) : u1 - s * .5; k.set(STAHL, T.METALL, 9, 9); k.box(g - .014, y + .82, q + .035, g + .014, y + 1.42, q + .063, ''); for (const v of [.88, 1.36]) k.box(g - .01, y + v - .01, q, g + .01, y + v + .01, q + .035, 'zZ'); }
  if (platte && y < .5) { k.set(0x8f8e88); k.box(a - .15, y - .5, 0, b + .15, y - .005, .5, 'zy'); k.set(0x34363a); k.box(a + .1, y - .005, .06, b - .1, y + .008, .44, 'zy'); }
};

/* Glasfläche mit echten Pfosten und Riegeln, m und n Rasterweite in dm */
export const glasflaeche = (k, a, b, y0, y1, c, m, n, z) => { const lam = n < 12; lam ? (k.set(c, T.CURTAIN, m, n), k.quad([a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z])) : scheibe(k, a, b, y0, y1, z, c); /* enge Teilung sind Lamellen, die bleiben gemalt */ if (m >= 50) return; const w = b - a, h = y1 - y0, N = min(40, max(1, round(w / (m * .1)))), M = min(12, max(1, round(h / (n * .1)))), zf = z + .05, p = min(.03, w / N * .045), r = min(.03, h / M * .035); k.set(0x7d868a); // enge Raster bekommen dünne Sprossen
  for (let i = 0; i <= N; i++) { const u = a + .03 + (w - .06) * i / N; k.box(u - p, y0, z, u + p, y1, zf, 'zyY'); } for (let j = 0; j <= M; j++) if (!lam || !j || j === M) { const y = y0 + .03 + (h - .06) * j / M; k.box(a, y - r, z, b, y + r, zf - .012, 'z'); } };

/* Rechteck ohne Löcher: waagerechte Streifen, die Öffnungen aussparen */
const flaeche = (k, a, b, y0, y1, z, L) => { L = L.filter(o => o.a < b && o.b > a && o.y < y1 && o.y1 > y0); const Y = [...new Set([y0, y1, ...L.flatMap(o => [o.y, o.y1])])].filter(y => y >= y0 && y <= y1).sort((p, q) => p - q);
  const q = (u, v, s, t) => { if (v - u > 1e-3) k.quad([u - .003, s - .003, z], [v + .003, s - .003, z], [v + .003, t + .003, z], [u - .003, t + .003, z]); }; /* 3 mm Überlappung gegen Haarrisse */ let offen = null, von = y0;
  for (let i = 0; i + 1 < Y.length; i++) { const s = Y[i], t = Y[i + 1]; if (t - s < 1e-4) continue; const H = L.filter(o => o.y < t - 1e-4 && o.y1 > s + 1e-4).sort((p, r) => p.a - r.a), S = []; let u = a; for (const o of H) { if (o.a > u) S.push([u, min(o.a, b)]); u = max(u, o.b); } if (u < b) S.push([u, b]);
    const key = JSON.stringify(S); if (offen && offen.key === key) continue; if (offen) for (const [p, r] of offen.S) q(p, r, von, s); offen = { key, S }; von = s; }
  if (offen) for (const [p, r] of offen.S) q(p, r, von, y1); };
const laibung = (k, o, z0, z1) => { const { a, b, y, y1 } = o; k.quad([a, y, z1], [a, y, z0], [a, y1, z0], [a, y1, z1]); k.quad([b, y, z0], [b, y, z1], [b, y1, z1], [b, y1, z0]); k.quad([a, y1, z0], [b, y1, z0], [b, y1, z1], [a, y1, z1]); k.quad([a, y, z1], [b, y, z1], [b, y, z0], [a, y, z0]); };

/* Eine Wand aus der Liste L der Bauteile. Liefert { loch, m } für haus() */
export const feinwand = (L, { l, e, Y, u0, f, cut, TEIL, GLAS, rand, ziegel, tuerpunkt }) => {
  const S = L.length ? [...L] : [], O = [], vorn = []; // O Öffnungen, vorn alles, was vor der Wand sitzt
  const belegt = S.filter(q => q[0] === 'g' || q[0] === 'l' || q[0] === 'o').map(([t, ...q]) => t === 'o' ? [q[0] - q[2] / 2, q[0] + q[2] / 2, Y(q[1]), Y(q[1] + q[3])] : [q[0], min(q[1], l), Y(q[2]), Y(q[3])]);
  const tupfer = S.flatMap(q => q[0] === 'c' ? [[q[1] - q[3], q[1] + q[3], Y(q[2] - q[3]), Y(q[2] + q[3])]] : q[0] === 'G' ? [[min(...q[1].map(p => p[0])), max(...q[1].map(p => p[0])), Y(min(...q[1].map(p => p[1]))), Y(max(...q[1].map(p => p[1])))]] : []); // gemalte Formen: Fenster davor statt dahinter
  belegt.push(...tupfer);
  const tafeln = S.filter(q => q[0] === 'p' && (q[6] ?? .05) <= .16).map(([, a, b, y0, y1, c, t = .05]) => ({ a: max(0, a), b: min(b, l), y: Y(y0), y1: Y(y1), c: [c].flat(), t })).filter(p => p.b > p.a && p.y1 > p.y);
  const auf = (o, t = .04) => o.a < o.b - .1 && !O.some(p => p.a < o.b + t && p.b > o.a - t && p.y < o.y1 + t && p.y1 > o.y - t) && !belegt.some(([a, b, y0, y1]) => a < o.b && b > o.a && y0 < o.y1 && y1 > o.y);
  const nimm = o => { o.y1 = o.y + o.h; if (o.a > .03 && o.b < l - .03 && o.y > u0 + .02 && o.y1 < e - .05 && auf(o)) O.push(o); else { o.z = max(0, ...tafeln.filter(p => p.a < o.b && p.b > o.a && p.y < o.y1 && p.y1 > o.y).map(p => p.t), ...belegt.filter(([a, b, y0, y1]) => a < o.b && b > o.a && y0 < o.y1 && y1 > o.y).map(() => .1)) + .02; vorn.push(o); } };
  const rest = [];
  for (const q of S) { const [t, ...v] = q;
    if (t === 't') { const [u, y, b, h, c = 0x5f6b70, G = GLAS] = v; nimm({ art: 't', a: u - b / 2 - .08, b: u + b / 2 + .08, y: Y(max(y, .02)), h: h + .08, c, G, d: .2, fuss: y < .5 && !cut }); }
    else if (t === 'b' && v[7] == null) { const [y, h, a, b, n, R = 0xe9ebea, G = GLAS] = v; nimm({ a: max(a, .06), b: min(b, l - .06), y: Y(y), h, n: n || 1, R, G, d: .16, r: 1, bank: y > .35, band: 1 }); }
    else if (t === 'f') { const [y, h, w, us, o = {}] = v; for (const u of us) if (u - w / 2 > .05 && u + w / 2 < l - .05 && Y(y) > u0) nimm({ a: u - w / 2, b: u + w / 2, y: Y(y), h, n: o.cols ?? 2, R: o.wc ?? 0xeef0ef, G: GLAS, d: o.d ?? .16, r: o.rows ?? 1, bank: y > .35 }); }
    else if (t !== 'p' || (v[5] ?? .05) > .16) rest.push(q); }
  // Schmale Leisten, die im Aufriss vor einem Fenster liegen, bleiben davor
  const leisten = tafeln.filter(p => O.some(o => (!o.band || p.t > .06) && p.a < o.b && p.b > o.a && p.y < o.y1 && p.y1 > o.y && ((p.y > o.y + .05 && p.y1 < o.y1 - .05 && p.y1 - p.y < .4) || (p.a > o.a + .05 && p.b < o.b - .05 && p.b - p.a < .4))));
  for (const p of leisten) tafeln.splice(tafeln.indexOf(p), 1);
  return { f,
    loch: (k, w, y0, y1) => { k.set(...f); flaeche(k, 0, w, y0, y1, 0, O); for (const o of O) { const p = tafeln.findLast(p => p.a <= o.a + .01 && p.b >= o.b - .01 && p.y <= o.y + .01 && p.y1 >= o.y1 - .01); k.set(...(p ? p.c : f)); laibung(k, o, -o.d, 0); } },
    m: (k, w, e_, cut_, top) => {
      const oben = u => { if (!(top?.length > 1)) return 1e9; const i = max(0, min(top.length - 2, top.findLastIndex(q => q[0] <= u))), [a, y] = top[i], [b, z] = top[i + 1]; return b > a ? y + (z - y) * (u - a) / (b - a) : max(y, z); };
      const drueber = p => p.y > oben((p.a + min(p.b, w)) / 2) - .05; // Teile ganz über der Wandkrone fallen weg
      for (const p of tafeln) if (!drueber(p)) { k.set(...p.c); flaeche(k, p.a, min(p.b, w), p.y, p.y1, p.t, O); 
        // Kanten der Tafel, an Öffnungen unterbrochen
        const b = min(p.b, w); k.box(p.a, p.y, 0, b, p.y1, p.t, 'zZyY'); for (const [y, s] of [[p.y, 0], [p.y1, 1]]) { let u = p.a; const q = (v, x) => { if (x - v > .01) s ? k.quad([v, y, p.t], [x, y, p.t], [x, y, 0], [v, y, 0]) : k.quad([v, y, 0], [x, y, 0], [x, y, p.t], [v, y, p.t]); }; for (const o of O.filter(o => o.y < y + .01 && o.y1 > y - .01 && o.a < b && o.b > p.a).sort((m, n) => m.a - n.a)) { q(u, min(o.a, b)); u = max(u, o.b); } q(u, b); }
        for (const o of O) { const c = { a: max(o.a, p.a), b: min(o.b, p.b), y: max(o.y, p.y), y1: min(o.y1, p.y1) }; if (c.a < c.b && c.y < c.y1) laibung(k, c, 0, p.t); } }
      for (const p of leisten) if (!drueber(p)) { k.set(...p.c); k.box(p.a, p.y, -.14, min(p.b, w), p.y1, p.t, ''); }
      const zeichne = (o, zg, z0) => { const tief = max(0, ...tafeln.filter(p => p.a < o.b && p.b > o.a && p.y < o.y1 && p.y1 > o.y).map(p => p.t)); if (o.art === 't') tuer(k, o.a, o.b, o.y, o.h, o.c, o.G, zg, z0, o.fuss); else { fenster(k, o.a, o.b, o.y, o.h, o.n, o.R, o.G, zg, z0, o.r, 0); if (o.bank && o.h < 2.3) { k.set(BLECH); k.box(o.a - .03, o.y - .035, zg, o.b + .03, o.y + .004, max(tief, zg + .06) + .05, 'z'); } } };
      for (const o of O) zeichne(o, -o.d, -o.d); 
      for (const o of vorn) { if (o.y1 - .3 > oben((o.a + o.b) / 2)) continue; // ragt über die Wand hinaus
        const g = o.art === 't' && O.find(p => p.a <= o.a + .06 && p.b >= o.b - .06 && p.y <= o.y + .4 && p.y1 >= o.y1 - .4); g ? zeichne(o, -g.d + .08, -g.d + .08) : zeichne(o, o.z, 0); }
      for (const [t, ...q] of rest) if (TEIL[t]) { TEIL[t](k, Y, w, ...q); if (t === 'v') { const [a, b, y, t_] = q; k.set(BLECH); k.box(a - .02, Y(y + .17), 0, b + .02, Y(y + .23), t_ + .03, 'z'); if (b - a > 1.2) { const n = max(1, round((b - a) / 1.8)); k.set(0xfff2dc, T.LAMP); for (let i = 0; i < n; i++) { const u = a + (b - a) * (i + .5) / n; k.box(u - .07, Y(y) - .02, t_ * .5 - .07, u + .07, Y(y), t_ * .5 + .07, 'Y'); } } } }
      const zu = (a, b, y0, y1) => [...O, ...vorn].some(o => o.a < b && o.b > a && o.y < y1 && o.y1 > y0) || belegt.some(q => q[0] < b && q[1] > a && q[2] < y1 && q[3] > y0) || rest.some(q => 'vBhkz'.includes(q[0]) && (q[0] === 'z' ? q[1].some(u => u > a - .3 && u < b + .3) : q[0] === 'h' ? Math.abs(q[1] - (a + b) / 2) < q[3] / 2 + .4 : min(q[1], q[2]) < b && max(q[1], q[2]) > a));
      // Sockelstreifen, an Türen und bodentiefen Fenstern unterbrochen
      if (!cut && w > .5) { const y1 = Y(.14); k.set(ton(f[1] ? 0x9a9890 : f[0], .72)); let u = 0; for (const o of [...O, ...vorn].filter(o => o.y < y1).sort((p, q) => p.a - q.a)) { if (o.a > u + .05) k.box(u, -.6, 0, o.a, y1, .02, 'zy'); u = max(u, o.b); } if (u < w - .05) k.box(u, -.6, 0, w, y1, .02, 'zy'); }
      // Klingel und Briefkasten neben der Haustür
      for (const o of O) if (o.fuss && tuerpunkt) { const p = k.tp([(o.a + o.b) / 2, 0, 0]); if (hypot(p[0] - tuerpunkt[0], p[2] - tuerpunkt[1]) > 2.5) continue; for (const s of [1, -1]) { const u = s > 0 ? o.b + .22 : o.a - .82; if (u < .05 || u + .6 > w - .05 || zu(u, u + .6, o.y + .8, o.y + 1.7)) continue; const z = max(0, ...tafeln.filter(p => p.a < u + .6 && p.b > u && p.y < o.y + 1.7 && p.y1 > o.y + .8).map(p => p.t)); k.set(STAHL, T.METALL, 9, 9); const kl = s > 0 ? u : u + .48, br = s > 0 ? u + .2 : u; k.box(kl, o.y + 1.15, z, kl + .12, o.y + 1.45, z + .02, 'z'); k.set(0x4b5155); k.box(br, o.y + 1.1, z, br + .4, o.y + 1.44, z + .13, 'z'); k.set(0x1f2224); k.box(br + .05, o.y + 1.35, z + .13, br + .35, o.y + 1.375, z + .133, 'z'); break; } break; }
      // Dachrand: folgt der Oberkante der Wand, waagerecht mit Rinne oder Blech, am Giebel als Ortgang entlang der Schräge
      const R = rand; if (!R) return; const ho = R[3] ?? .12, unten = e - R[1], rc = [R[0]].flat(), K = top?.length > 1 ? top.filter((q, i) => !i || q[0] > top[i - 1][0] + .02 || Math.abs(q[1] - top[i - 1][1]) > .02) : [[0, e], [w, e]];
      for (let i = 0; i + 1 < K.length; i++) { let [u, y] = K[i], [v, z] = K[i + 1]; if (v - u < .05) continue; const eben = Math.abs(z - y) < .02 * (v - u) + .02, s = (z - y) / (v - u), a = i ? 0 : .04, b = i + 2 < K.length ? 0 : .04; y -= a * s; z += b * s; u -= a; v += b;
        const hu = eben || !ziegel ? R[1] : min(R[1], .22), D = eben || !ziegel ? R[2] : min(R[2], .3); k.set(...rc);
        if (eben) k.box(u, min(y, z) - hu, 0, v, max(y, z) + ho, D); else k.shape([[u, y - hu], [v, z - hu], [v, z + ho], [u, y + ho]], 0, D);
        if (ziegel) { if (eben && D > .15 && v - u > 1.5) { k.set(BLECH, T.METALL, 20, 9); k.box(u, y - .1, D, v, y + .02, D + .12, 'zY'); k.set(0x4a4f52); k.box(u + .01, y - .02, D + .012, v - .01, y - .015, D + .108, 'zyxXZ'); } }
        else { k.set(ton(rc[0], .84)); if (eben) k.box(u - .02, max(y, z) + ho, -.02, v + .02, max(y, z) + ho + .035, D + .03, 'z'); else k.shape([[u, y + ho], [v, z + ho], [v, z + ho + .035], [u, y + ho + .035]], -.02, D + .03); } }
      // Fallrohr an langen Wänden, wo keine Öffnung im Weg ist
      if (!cut && w > 7 && e > 2.4) for (const u of [.2, w - .2]) { if (zu(u - .12, u + .12, u0, e)) continue; const z = max(0, ...tafeln.filter(p => p.a < u + .1 && p.b > u - .1).map(p => p.t)); k.set(BLECH, T.METALL, 9, 30); k.box(u - .045, -.4, z + .03, u + .045, unten, z + .12, 'yY'); k.set(0x868d90); for (let y = Y(.5); y < unten - .2; y += 1.9) k.box(u - .06, y, z, u + .06, y + .03, z + .13, 'z'); break; } } };
};

/* Für Bauten, die ihre Wände frei zeichnen (L2, eigen, landmarks_*.js): schneidet jede aufgemalte Scheibe (T.CURTAIN) als echte Öffnung aus.
   Zuerst werden alle Flächen einer Wand gesammelt, dann bekommen Wand, Tafeln und Rahmen vor oder in der Ebene der Scheibe ein Loch, die Scheibe sitzt
   TIEF weiter innen, mit Laibung und Sprossen in der bisherigen Teilung. Leisten, die vor der Scheibe stehen, reichen bis zu ihr zurück.
   Lage und Größe ändern sich nicht. Geschätzt: Tiefe der Laibung und Profile. */
const TIEF = .14, U = .003; // U: Überlappung gegen Haarrisse
const inneres = (M, p) => { const x = p[0] - M[12], y = p[1] - M[13], z = p[2] - M[14]; return [M[0] * x + M[1] * y + M[2] * z, M[4] * x + M[5] * y + M[6] * z, M[8] * x + M[9] * y + M[10] * z]; };
const rechteck = P => { if (P.length !== 4) return null; const z = P[0][2]; if (P.some(p => Math.abs(p[2] - z) > .002)) return null; const X = P.map(p => p[0]), Y = P.map(p => p[1]), a = min(...X), b = max(...X), y0 = min(...Y), y1 = max(...Y);
  if (P.some(p => min(p[0] - a, b - p[0]) > .002 || min(p[1] - y0, y1 - p[1]) > .002)) return null; let A = 0; P.forEach((p, i) => { const q = P[(i + 1) % 4]; A += p[0] * q[1] - q[0] * p[1]; }); return A > 1e-5 ? { a, b, y: y0, y1, z } : null; };
const reste = (r, L) => { const Y = [...new Set([r.y, r.y1, ...L.flatMap(o => [o.y, o.y1])])].filter(y => y >= r.y && y <= r.y1).sort((p, q) => p - q), out = []; let vor = null;
  for (let i = 0; i + 1 < Y.length; i++) { const s = Y[i], t = Y[i + 1]; if (t - s < 1e-4) continue; const S = []; let u = r.a; for (const o of L.filter(o => o.y < t - 1e-4 && o.y1 > s + 1e-4).sort((p, q) => p.a - q.a)) { if (o.a > u + 1e-4) S.push([u, min(o.a, r.b)]); u = max(u, o.b); } if (u < r.b - 1e-4) S.push([u, r.b]);
    const key = JSON.stringify(S); if (vor?.key === key) vor.t = t; else { if (vor) out.push(vor); vor = { key, S, s, t }; } }
  if (vor) out.push(vor); return out.flatMap(v => v.S.map(([p, q]) => [p, q, v.s, v.t])); };
export const feinWand = d => { const b = d.build; d.build = function (k) { if (!k.hi || k.lite) return b.call(this, k); const wall = k.wall, face = k.face; let L = null, W;
  k.face = function (P, uv) { if (!L) return face.call(this, P, uv); L.push({ P: P.map(p => inneres(W, this.tp(p))), uv, s: this.state }); };
  k.wall = function (p, q, fn) { if (L) return wall.call(this, p, q, fn); return wall.call(this, p, q, (w, kk) => { const M = this.m.clone(); W = this.m.elements.slice(); L = []; try { fn(w, kk); } finally { const F = L; L = null; const s = this.state; this.push(); this.m.copy(M); this.upd(); wandFein(this, F, w); this.pop(); this.restore(s); } }); };
  try { return b.call(this, k); } finally { delete k.wall; delete k.face; } }; };
const wandFein = (k, F, w) => { const O = []; for (const f of F) if (!(f.r = rechteck(f.P)) && (f.r = rechteck(f.P.slice().reverse()))) f.um = 1; // um: Rückseite eines Quaders
  const eng = (o, p) => p.a < o.b - .004 && p.b > o.a + .004 && p.y < o.y1 - .004 && p.y1 > o.y + .004;
  for (const f of F) { const r = f.r, [t, m, n] = f.s[1]; if (!r || f.um || t !== T.CURTAIN || f.uv || r.b - r.a < .3 || r.y1 - r.y < .3 || r.a < .02 || r.b > w - .02) continue;
    if (O.some(p => eng(r, p))) continue;
    if (F.some(g => g !== f && g.r && !g.um && g.r.z > r.z + .001 && g.r.a < r.a + .01 && g.r.b > r.b - .01 && g.r.y < r.y + .01 && g.r.y1 > r.y1 - .01)) { f.weg = 1; continue; }
    // Schräge oder runde Flächen dahinter lassen sich nicht ausschneiden, dort bleibt die Scheibe aufgesetzt
    if (F.some(g => g !== f && !g.r && g.P.every(p => Math.abs(p[2] - g.P[0][2]) < .002) && g.P[0][2] <= r.z + .005 && g.P[0][2] > r.z - .4 && eng(r, { a: min(...g.P.map(p => p[0])), b: max(...g.P.map(p => p[0])), y: min(...g.P.map(p => p[1])), y1: max(...g.P.map(p => p[1])) }))) continue;
    if (F.some(g => g !== f && g.uv && g.r && g.r.z <= r.z + .005 && eng(r, g.r))) continue;
    const H = F.filter(g => g.r && !g.um && g !== f && !g.o && g.r.z <= r.z + .005 && g.r.z > r.z - .4 && eng(r, g.r)).map(g => g.r.z); if (!H.length) continue; // frei stehendes Glas bleibt
    f.o = { ...r, m, n, c: f.s[0], vor: max(...H), hin: min(...H) }; f.o.zi = min(f.o.vor, f.o.hin + .02) - TIEF; O.push(f.o); }
  for (const f of F) { if (f.weg) continue; k.restore(f.s); if (f.o) { const o = f.o, lam = o.n < 12 || o.m > 249; f.wand = F.find(g => g.r && !g.um && g !== f && !g.o && g.r.z <= o.z + .005 && Math.abs(g.r.z - o.vor) < .003 && eng(o, g.r)); if (f.wand) k.restore(f.wand.s); laibung(k, o, o.vor, o.zi);
      k.restore(f.s); if (lam) k.quad([o.a, o.y, o.zi], [o.b, o.y, o.zi], [o.b, o.y1, o.zi], [o.a, o.y1, o.zi]); else { k.ty = [T.CURTAIN, 252, 60, 0]; k.quad([o.a, o.y, o.zi], [o.b, o.y, o.zi], [o.b, o.y1, o.zi], [o.a, o.y1, o.zi]); sprossen(k, o); } continue; }
    const L = f.r && !f.uv ? O.filter(o => f.r.z <= o.z + .005 && f.r.z > o.zi - .005 && eng(o, f.r)) : [];
    if (L.length) { for (const [a, b, y0, y1] of reste(f.r, L)) { const P = [[a - U, y0 - U, f.r.z], [b + U, y0 - U, f.r.z], [b + U, y1 + U, f.r.z], [a - U, y1 + U, f.r.z]]; k.quad(...f.um ? P.reverse() : P); } continue; }
    // Seiten von Leisten vor der Scheibe bis zur Scheibe verlängern
    let P = f.P; if (!f.r) { const z0 = min(...P.map(p => p[2])), z1 = max(...P.map(p => p[2])); if (z1 - z0 > .01) { const X = P.map(p => p[0]), Y = P.map(p => p[1]), q = { a: min(...X) - .005, b: max(...X) + .005, y: min(...Y) - .005, y1: max(...Y) + .005 }, o = O.find(o => z0 >= o.hin - .01 && z0 <= o.z + .01 && z1 > o.vor + .01 && q.a > o.a - .006 && q.b < o.b + .006 && eng(o, q)); if (o) P = P.map(p => p[2] < z0 + .002 ? [p[0], p[1], o.zi] : p); } }
    k.face(P, f.uv); } };
const sprossen = (k, o) => { const w = o.b - o.a, h = o.y1 - o.y, N = min(40, max(1, round(w / (o.m * .1)))), M = min(12, max(1, round(h / (o.n * .1)))), z = o.zi, zf = z + .05, p = .025, e = .04; k.set(0x4a5054);
  k.box(o.a, o.y, z, o.a + e, o.y1, zf, 'zxyY'); k.box(o.b - e, o.y, z, o.b, o.y1, zf, 'zXyY'); k.box(o.a + e, o.y, z, o.b - e, o.y + e, zf, 'zxXy'); k.box(o.a + e, o.y1 - e, z, o.b - e, o.y1, zf, 'zxXY');
  if (o.m < 50) for (let i = 1; i < N; i++) k.box(o.a + w * i / N - p, o.y + e, z, o.a + w * i / N + p, o.y1 - e, zf, 'zyY'); if (o.n < 50) for (let j = 1; j < M; j++) k.box(o.a + e, o.y + h * j / M - p, z, o.b - e, o.y + h * j / M + p, zf - .012, 'zxX'); };
