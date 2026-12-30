// Vorfahrt für Autos und Busse: Ampeln, Vorfahrt achten, Stopp, Rechts vor Links, Gegenverkehr beim Linksabbiegen, Zebrastreifen.
// Schilder und Zebrastreifen aus OpenStreetMap (vorfahrt_daten.js), ohne Schild gilt der Rang der Straße, sonst Rechts vor Links.
import { NET, SIGNALS, signalRed, fussAmpel } from './street.js';
import { autoKommt, bahnKommt, gleisVor } from './umsicht.js';
import { ZEICHEN, ZEBRA, EINSTIEG, ABBIEGEN } from './vorfahrt_daten.js';
const _p = {}, GELB = 0.06 * 46;
// Zustand eines Astes an einer Kreuzung: Schild (0 keines, 1 achten, 2 Stopp), Rang der Straße, Richtung zur Kreuzung hin
function ast(N, e) {
  if (N.vrV !== NET.ver) { N.vr = null; N.vrV = NET.ver; } const M = N.vr ||= new Map(); let r = M.get(e.i); if (r) return r; const P = e.P, n = P.length, vor = e.n0 !== N, g = (i, k) => P[vor ? n - 2 - 2 * i + k : 2 * i + k]; let i = 1; while (i < n / 2 - 1 && Math.hypot(g(i, 0) - N.x, g(i, 1) - N.z) < 9) i++;
  let dx = N.x - g(i, 0), dz = N.z - g(i, 1); const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; let s = 0;
  let hl = null, plan = 0; for (const zq of NET.schilder?.length ? [...ZEICHEN, ...NET.schilder] : ZEICHEN) { const zx = zq[1] / 10 - N.x, zz = zq[2] / 10 - N.z; if (zx > 27 || zx < -27 || zz > 27 || zz < -27) continue; const [art, X, Z, u, v, hx, hz] = zq; const neu = art > 9; /* Schild aus einem Plan: 11 achten, 12 Stopp, 13 Vorfahrt */ if (art === 3 || !neu && NET.schildWeg?.some(q => Math.hypot(q[0] - X / 10, q[1] - Z / 10) < 1.5)) continue; const x = X / 10 - N.x, z = Z / 10 - N.z, d = -(x * dx + z * dz); if (d > 25 || d < -3 || Math.abs(-x * dz + z * dx) > 7 || (u * dx + v * dz) < 60) continue; if (neu) { plan = Math.max(plan, art); continue; } s = Math.max(s, art); if (hx !== undefined) hl = [hx / 10, hz / 10]; }
  if (plan) { s = plan === 13 ? 0 : plan - 10; hl = null; } /* geht einem heutigen Schild am selben Arm vor */ M.set(e.i, r = { s, hl, r: plan === 13 ? 3 : e.f & 4 ? 0 : (e.vz ? e.vp : e.v) >= 45 ? 2 : 1, dx, dz }); return r;
}
// Abbiegeverbote: je Knoten N.abv = [von, nach, nur, frei]. Bliebe von einem Arm aus kein Weg übrig, gilt dort keines
function verbote() {
  NET.abb = 1; for (const [x, z, ux, uz, vx, vz, nur, frei] of ABBIEGEN) { const N = NET.node.get(NET.key(x / 10, z / 10)); if (!N) continue; const arm = (u, w) => { let b = 85, k = null; for (const [e] of N.e) { const o = ast(N, e), c = u * o.dx + w * o.dz; if (c > b) { b = c; k = e.stamm || e; } } return k; }, f = arm(ux, uz), t = arm(-vx, -vz); if (f && t && f !== t) (N.abv ||= []).push([f, t, nur, frei]); }
  for (const N of NET.node.values()) if (N.abv) N.abv = N.abv.filter(q => N.e.some(([e, end]) => (e.stamm || e) !== q[0] && e.g & (end ? 2 : 1) && !N.abv.some(p => p[0] === q[0] && (p[2] ? p[1] !== (e.stamm || e) : p[1] === (e.stamm || e)))));
}
export function verboten(a, von, N, nach) {
  if (!NET.abb && NET.ready) verbote(); if (!N.abv) return false; const f = von.stamm || von, t = nach.stamm || nach; return N.abv.some(q => q[0] === f && (q[2] ? q[1] !== t : q[1] === t) && !(a.bus && q[3] & 1) && !(a.rad && q[3] & 2));
}
// Zebrastreifen auf einer Straße, einmal je Straße gesucht
const zebra = e => e.zb ||= ZEBRA.map(q => [q[0] / 10, q[1] / 10]).filter(([x, z]) => { let d = 9; const P = e.P; for (let i = 0; i + 3 < P.length; i += 2) { const a = P[i + 2] - P[i], b = P[i + 3] - P[i + 1], t = Math.max(0, Math.min(1, ((x - P[i]) * a + (z - P[i + 1]) * b) / (a * a + b * b || 1))); d = Math.min(d, Math.hypot(P[i] + a * t - x, P[i + 1] + b * t - z)); } return d < 1.5; });
// Lage eines Punktes auf der eigenen Spur: [Weg, Abstand quer, Richtung], quer rechts positiv
function lage(T, von, bis, x, z) { let b = 1e9, r = null; for (let s = von; s < bis; s += 2) { T.at(Math.min(s, T.L), _p); const u = x - _p.x, q = z - _p.z, d = u * u + q * q; if (d < b) { b = d; r = [s + u * _p.dx + q * _p.dz, -u * _p.dz + q * _p.dx, _p.dx, _p.dz]; } } return r; }
// wie lage, in Kurven nachgebessert, damit die Haltlinie nicht springt
const genau = (T, von, bis, x, z) => { const r = lage(T, von, bis, x, z); if (r) for (let i = 0; i < 4; i++) { T.at(Math.min(Math.max(r[0], 0), T.L), _p); const u = x - _p.x, q = z - _p.z; r[0] = Math.max(von, Math.min(bis, r[0] + .8 * (u * _p.dx + q * _p.dz))); r[1] = -u * _p.dz + q * _p.dx; r[2] = _p.dx; r[3] = _p.dz; } return r; };
function ampeln(a, front, look) {
  const alt = a.sig || [], R = 30 + look, O = a.sig = []; for (const l of SIGNALS.values()) for (const p of l) { if (p.fuss || NET.kreise?.some(K => Math.hypot(p[0] - K.x, p[1] - K.z) < K.R + 8) || Math.abs(p[0] - a.x) > R || Math.abs(p[1] - a.z) > R) continue; const o = lage(a.T, a.s, a.s + front + look + 12, p[0], p[1]); if (!o || o[1] > 9.5 || o[1] < -5) continue; /* wer am Mast schon abbiegt, kam trotzdem auf die Ampel zu */ const zu = (s, m) => { for (const v of [6, 11]) { a.T.at(Math.max(a.s, s - v), _p); if (p[2] * _p.dx + p[3] * _p.dz < m) return true; } return false; }; if (p[2] * o[2] + p[3] * o[3] > -0.7 && !zu(o[0], -.8)) continue; let s = o[0]; /* an der Haltlinie halten, wo sie bekannt ist */ const h = p.length > 5 && genau(a.T, Math.max(0, a.s - 6), a.s + front + look + 12, p[5], p[6]); if (h) { /* wer hinter der Linie einbiegt, für den gilt die Ampel nicht */ if (Math.abs(h[1]) > 8 || Math.abs(h[0] - s) > 34 || p[2] * h[2] + p[3] * h[3] > -.5 && !zu(h[0], -.8)) continue; s = h[0] + .3; } if (s < a.s + front - 1.4) continue;
    if (!h) for (const q of a.S) if (q.node && s > q.c0 - 1 && s < q.c1 + 6) s = q.c0; O.push(alt.find(k => k.p === p) || { p, s, w: p[4] }); O[O.length - 1].s = s; O[O.length - 1].c = p[2] * o[2] + p[3] * o[3]; for (const q of a.S) if (p[4] < 100 && o[0] > q.c0 - 35 && o[0] < q.c1 + 6) q.amp = true; }
  // zwei Ampeln verschiedener Gruppen an derselben Stelle: es gilt die, die der Fahrtrichtung am besten zugewandt ist
  for (let i = O.length - 1; i >= 0; i--) { const e = O[i]; if (e.w < 100 && O.some(k => k !== e && k.w < 100 && k.w !== e.w && k.c < e.c && Math.abs(k.s - e.s) < (k.p.length > 5 && e.p.length > 5 && k.p[5] !== e.p[5] ? 3 : 9))) O.splice(i, 1); }
}
// Wo sich zwei Wege über die Kreuzung berühren, ab Stelle von auf dem Weg B: [erste, letzte Stelle auf A, erste, letzte Stelle auf B], sonst null
const treffen = (A, q, B, r, von = 0) => { const L = [], bis = r.c1 + 3; for (let s = Math.max(r.c0 - 1, von); s < bis; s += 1.4) { B.at(Math.min(s, B.L), _p); L.push(_p.x, _p.z, s); } let o = null; for (let s = q.c0 - 1; s < q.c1 + 3; s += 1.4) { A.at(Math.min(s, A.L), _p); for (let i = 0; i < L.length; i += 3) if ((L[i] - _p.x) ** 2 + (L[i + 1] - _p.z) ** 2 < 5.8) { const t = L[i + 2]; if (!o) o = [s, s, t, t]; else { o[1] = s; if (t < o[2]) o[2] = t; if (t > o[3]) o[3] = t; } } } return o; };
// Muss A (auf q, von Ast ia) auf B warten? links: biegt links ab
const muss = (q, ia, la, ib, lb) => { const c = ia.dx * ib.dx + ia.dz * ib.dz; if (!q.amp) { if (!!ia.s !== !!ib.s) return !!ia.s; if (ia.r !== ib.r && !ia.s) return ia.r < ib.r; } if (c < -0.7) return la && !lb; return ib.dx * ia.dz - ib.dz * ia.dx > 0; };
const links = (q, p) => { const a = p.l.d1, b = q.l.d0; return a[0] * b[1] - a[1] * b[0] < -0.5; };
const zeit = (D, v) => (Math.sqrt(v * v + 3 * Math.max(0, D)) - v) / 1.5;
// Punkt in einer geplanten Radfurt
const inFurt = (F, x, z) => F.some(({ p }) => { let h = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) h = !h; return h; });
/** Wer abbiegt, lässt Räder vor, die daneben oder entgegen geradeaus fahren (§ 9 StVO). Auf einer geplanten Radfurt gilt das für alle, die sie queren. */
function raeder(V, a, P, q, p, kopf, lim) {
  if (q.c0 - kopf > 14 || q.c1 + 5 < kopf) return; const d0 = p.l.d1, d1 = q.l.d0, dreht = Math.abs(d0[0] * d1[1] - d0[1] * d1[0]) > .5; if (V.furtL !== V.pw) { V.furtL = V.pw; V.furten = (V.pw || []).filter(f => f.art === 'furt' && f.p); }
  const F = V.furten || []; if ((!dreht || q.K) && !F.length) return; const T = a.T, L = [];
  const pruef = (b, v, wo) => {
    if (Math.abs(b.x - a.x) > 45 || Math.abs(b.z - a.z) > 45) return; if (!L.length) for (let s = Math.max(q.c0 - 2, kopf); s < q.c1 + 6; s += 1) { T.at(Math.min(s, T.L), _p); L.push([s, _p.x, _p.z, _p.dx, _p.dz]); }
    for (let t = 0; t < 5.2; t += .4) { const [x, z, hx, hz] = wo(t); for (const [s, X, Z, u, w] of L) { if ((X - x) ** 2 + (Z - z) ** 2 > 4 || Math.abs(hx * w - hz * u) < .5) continue; if (!(dreht && !q.K && Math.abs(hx * d0[0] + hz * d0[1]) > .7) && !inFurt(F, X, Z)) return;
      const f = s - 2.2 - kopf; if (f < .2 || a.v * a.v / 9 > f || zeit(s + 1 - kopf + a.C.L, a.v) < t - 1) return; lim(f - .2); a.radvor = b; return; } }
  };
  a.radvor = null; for (const b of V.A.car) if (b.rad && b !== a && !b.dead && b.v > 1) { const o = {}; pruef(b, b.v, t => { b.T.at(Math.min(b.s + b.v * t, b.T.L), o); return [o.x, o.z, o.dx, o.dz]; }); }
  if (P.v > 1 && !P.fz?.kfz && !P.fz?.flug && !P.fz?.fuss) { const hx = -Math.sin(P.yaw), hz = -Math.cos(P.yaw); pruef(P, P.v, t => [P.x + hx * P.v * t, P.z + hz * P.v * t, hx, hz]); }
}
/** Kreisverkehr: Wer darin fährt, hat Vorrang. true: an der Wartelinie stehen bleiben */
function kreisVoll(a, P, q, alle) {
  const K = q.K, T = a.T, L = []; for (let s = q.c0; s < Math.min(q.c0 + 10, q.c1 + 1); s += 1.3) { T.at(Math.min(s, T.L), _p); L.push(_p.x, _p.z); } const nah = (x, z, d) => { for (let i = 0; i < L.length; i += 2) if ((L[i] - x) ** 2 + (L[i + 1] - z) ** 2 < d) return true; return false; }; let n = 0;
  for (const l of alle) for (const b of l) { if (b === a || b.dead || Math.abs(b.x - K.x) > 60 || Math.abs(b.z - K.z) > 60) continue; const r = b.S.find(r => r.node === q.node); if (!r || !r.drin) continue; const h = b.C.L / 2 + (b.g ? 8 : 0); if (b.s - h > r.c1) continue; n++; const bis = Math.min(r.c1 + 1, b.s + b.C.L / 2 + 2 + Math.max(b.v, b.stuck > 3 ? 0 : 2) * 2.4); for (let s = Math.max(b.s - h, r.c0 - 1); s < bis; s += 1.3) { b.T.at(Math.min(s, b.T.L), _p); if (nah(_p.x, _p.z, 6.2)) return true; } }
  if (n >= Math.max(2, Math.floor(6.28 * K.r / 8))) return true; /* der Kreis bleibt beweglich */
  if (!(P.luft > 3) && !P.fz?.fuss && Math.hypot(P.x - K.x, P.z - K.z) < K.R + .5) { const w = Math.atan2(K.z - P.z, P.x - K.x), steht = Math.abs(P.v || 0) < .3, v = Math.max(1.5, Math.abs(P.v || 0)), r = Math.max(2, Math.hypot(P.x - K.x, P.z - K.z)); for (let t = 0; t < (steht ? .1 : 2.6); t += .3) if (nah(K.x + Math.cos(w + v * t / r) * r, K.z - Math.sin(w + v * t / r) * r, 5)) return true; } return false;
}
/** Hält links daneben eine Straßenbahn und steigen Fahrgäste über die eigene Spur ein (§ 20 Absatz 2 StVO)? Liefert den Abstand bis zum Ende der Bahn, negativ daneben, sonst null */
export function einstieg(bahnen, x, z, hx, hz, front) {
  for (const t of bahnen) { const n = t.J?.length; if (!(t.halt > 0) || !n || Math.hypot(t.x - x, t.z - z) > 90 || !EINSTIEG.some(q => Math.hypot(q[0] - t.x, q[1] - t.z) < 45)) continue; let m = null, b = 1e9; for (const j of t.J) { const q = (j[0] - x) ** 2 + (j[2] - z) ** 2; if (q < b) { b = q; m = j; } }
    const k = t.J[Math.max(0, t.J.indexOf(m) - 1)], l = t.J[Math.min(n - 1, t.J.indexOf(m) + 1)], u = k[0] - l[0], w = k[2] - l[2], L = Math.hypot(u, w) || 1; if ((u * hx + w * hz) / L < .8) continue; const c = (-(x - m[0]) * w + (z - m[2]) * u) / L; if (c < 1.6 || c > 5.5 || (t.x - x) * hx + (t.z - z) * hz < -front) continue; return (t.J[n - 1][0] - x) * hx + (t.J[n - 1][2] - z) * hz - 1.2 - front; }
  return null;
}
/** Bremst über lim(Strecke, Tempo am Ende). Liefert true, solange das Fahrzeug vor Rot steht. */
export function vorfahrt(V, a, dt, P, look, lim, uhr) {
  const T = a.T, C = a.C, front = C.L / 2, kopf = a.s + front; if ((a.sigT = (a.sigT || 0) - dt) <= 0 || a.sigN !== a.S.length) { a.sigT = 0.4; a.sigN = a.S.length; ampeln(a, front, look); }
  a.rot = 1e9; for (const g of a.sig) { const f = g.s - kopf; if (f < (g.hielt ? -2 : -0.5)) continue; if (!signalRed(g.w, uhr)) { g.los = g.hielt = false; continue; } if (g.los) { if (f > 1.5 && a.v * a.v / 6 < f - 2 || f > .3 && a.v * a.v / 9 < f - .3 && signalRed(g.w, uhr - GELB)) g.los = false; else continue; } if (!signalRed(g.w, uhr - GELB) && a.v * a.v / 6 > f - 0.6) { g.los = true; continue; } g.hielt = true; /* wer vor Rot hält, rollt nicht mehr langsam darüber */ a.rot = Math.min(a.rot, f); } if (a.rot < look + 4) lim(a.rot - 1);
  // Bahnübergang: erst darüber fahren, wenn dahinter Platz ist (§ 19 Absatz 4 StVO)
  for (const g of a.sig) { const p = g.p, f = g.s - kopf; if (!p[7] || f < 0 || f > look || a.v * a.v / 9 > f + .5) continue; for (const l of [V.A.car, V.A.bus]) for (const k of l) { if (k === a || k.dead || k.v > 1.5 || k.hx * p[2] + k.hz * p[3] > -.5) continue; const u = k.x - p[5], w = k.z - p[6], s = -u * p[2] - w * p[3] - k.C.L / 2; if (s > -1 && s < p[7] + C.L + 1.5 && Math.abs(u * p[3] - w * p[2]) < 2.2) { lim(Math.max(0, f - 1)); a.wartet = null; break; } } }
  const alle = [V.A.car, V.A.bus]; a.wartet = null;
  for (let i = 0; i < a.S.length; i++) {
    const q = a.S[i]; if (q.c0 - kopf > look) break;
    // Zebrastreifen: warten, wenn jemand geht oder gehen will
    for (const [x, z] of q.e.zp ? [...zebra(q.e), ...q.e.zp] : zebra(q.e)) { q.zs ||= new Map(); let o = q.zs.get(x); if (!o) q.zs.set(x, o = lage(T, q.c0, q.s1, x, z)); if (!o) continue; const f = o[0] - 2.4 - kopf; if (f < -0.6 || f > look) continue; const b = q.e.w / 2;
      for (const m of V.geher || V.A.walk) { const u = m.x - x, w = m.z - z, l = u * o[2] + w * o[3], c = -u * o[3] + w * o[2], h = -m.hx * o[3] + m.hz * o[2]; if (Math.abs(l) > 2.4 || Math.abs(c) > b + 1.8 || Math.abs(h) < 0.5) continue; const mein = -o[1]; if ((mein - c) * h < -1.7 || Math.abs(c) > b && c * h > 0) continue; if (a.v * a.v / 9 > f + 0.5) continue; lim(f - 0.4); a.zebra = 1; break; }
      // stockt der Verkehr dahinter, vor dem Streifen warten (§ 26 Absatz 2 StVO)
      if (a.v * a.v / 9 <= f + .5) stau: for (const l of alle) for (const k of l) { if (k === a || k.dead || k.v > 1.5 || k.hx * o[2] + k.hz * o[3] < .5) continue; const u = k.x - x, w = k.z - z, s = u * o[2] + w * o[3] - k.C.L / 2; if (s < -2 || s > C.L + 3.6 || Math.abs(w * o[2] - u * o[3] + o[1]) > 1.6) continue; lim(Math.max(0, f - .4)); break stau; } }
    if (!q.node || !i) continue; const p = a.S[i - 1], N = q.l.N0; if (a.s - (a.g ? 12.2 : front) > q.c1 + 0.5) { q.node = null; continue; }
    // Beim Abbiegen haben Fußgänger Vorrang, die die Straße überqueren
    if (q.c1 - kopf < 16 && q.c1 + 4 > kopf) { const u0 = p.l.d1, w0 = q.l.d0; if (Math.abs(u0[0] * w0[1] - u0[1] * w0[0]) > .5) { T.at(Math.min(q.c1 + 3, T.L), _p); const X = _p.x, Z = _p.z, u1 = _p.dx, w1 = _p.dz, b = q.e.w / 2 + 1; for (const m of V.geher || V.A.walk) { if (!(m.v > .4)) continue; const u = m.x - X, w = m.z - Z, l = u * u1 + w * w1, c = -u * w1 + w * u1, h = -m.hx * w1 + m.hz * u1; if (Math.abs(l) > 4.5 || Math.abs(c) > b + 1.5 || Math.abs(h) < .7 || c * h > 1.6) continue; const f = q.c1 + 3 + l - 1.6 - kopf; if (f < .2 || a.v * a.v / 9 > f) continue; lim(f - .2); break; } } }
    raeder(V, a, P, q, p, kopf, lim);
    const d = q.c0 - kopf; if (q.drin) continue; if (d < -0.6) { q.drin = true; continue; } if (a.rot < d + 7) break;
    if (q.K) { if (d > 0) lim(d, 4.2); if (d < a.v * a.v / 3.6 + 6) { if (kreisVoll(a, P, q, alle)) { if (a.v * a.v / 9 < d + .4) { lim(d - .6); a.wartet = q.node; break; } } if (d < a.v * a.v / 7 + .4) q.drin = true; } else break; continue; }
    const ia = ast(N, p.e), la = links(q, p); let warten = false, ruhig = 99; q.wz = a.v < 0.3 && d < 4 ? (q.wz || 0) + dt : 0;
    if (!q.amp) { if (ia.s === 2 && !q.halt && ia.hl) { /* zuerst an der Haltlinie stehen, dann bis zur Sichtlinie */ q.hs ??= (lage(T, Math.max(0, a.s), q.c0 + 4, ia.hl[0], ia.hl[1]) || [q.c0])[0]; const f = q.hs - kopf; if (f < -1.5) q.halt = true; else { if ((f < 1.6 || d < 1.1) && a.v < .2) /* Linie erst hinter dem Beginn der Kreuzung: davor halten zählt auch */ q.hz = (q.hz || 0) + dt; if (q.hz > .8) q.halt = true; else { warten = true; lim(f - .4); } } } else if (ia.s === 2 && !q.halt) { if (d < 2.4 && a.v < 0.2) q.hz = (q.hz || 0) + dt; if (q.hz > 0.8) q.halt = true; else warten = true; } let rv = false; for (const [e] of N.e) { if (e === p.e || !(e.g & 3)) continue; const ib = ast(N, e); if (muss(q, ia, la, ib, false) && (ib.dx * ia.dx + ib.dz * ia.dz > -0.7)) rv = true; } if (rv) ruhig = ia.s ? 3.4 : 5; if (d > 0) lim(d, ruhig); }
    if (!warten && d < a.v * a.v / 3.6 + 9) {
      const D = Math.max(0, d) + q.c1 - q.c0 + C.L + (a.g ? 7.2 : 1), tc = zeit(D, a.v);
      for (const l of alle) { for (const b of l) { if (b === a || b.dead || Math.abs(b.x - a.x) > 90 || Math.abs(b.z - a.z) > 90) continue; const j = b.S.findIndex(r => r.node === q.node); if (j < 1) continue; const r = b.S[j], pb = b.S[j - 1]; if (pb.e === p.e && pb.dir === p.dir) continue;
        if (r.drin) { if (q.wz > 6 && b.v < 0.3 && (b.stuck > 5 || b.rueck > 0)) continue; /* der andere steckt selbst fest */ const heck = b.s - b.C.L / 2 - (b.g ? 8 : 0), o = treffen(T, q, b.T, r, b.bus ? 0 : heck); /* was schon hinter dem anderen liegt, ist frei */ if (o && !(b.v > 2 && !a.bus && !b.bus && (o[3] + 1 - heck) / b.v < zeit(o[0] - kopf - 1.5, a.v))) { warten = true; break; } continue; } const db = r.c0 - b.s - b.C.L / 2; if (b.rot < db + 7) continue; const ib = ast(N, pb.e); if (!muss(q, ia, la, ib, links(r, pb))) continue;
        if (b.v < 0.3 && (db > 6 || q.wz > 2.5 && r.wz > 0 && q.wz > r.wz)) continue; if (b.v < .3 && !b.wartet && b.stuck > 4 && q.wz > 4) continue; /* der Bevorrechtigte steht nur, weil wir ihm im Weg sind */ if (!q.amp && ib.s === 2 && !r.halt) continue; if (db / Math.max(b.v, 3) > tc + 0.7) continue; const o = treffen(T, q, b.T, r); if (!o) continue; /* die Lücke reicht, wenn man vor dem anderen über die gemeinsame Stelle kommt. Beim Einfädeln muss er danach noch folgen können */ const ein = o[1] > q.c1 + 1, k = pb.l.d1, m = r.l.d0, biegt = Math.abs(k[0] * m[1] - k[1] * m[0]) > .6; /* wer abbiegt, wird vorher langsam. Nach langem Warten genügt eine knappere Lücke */ if ((o[2] - b.s - b.C.L / 2) / Math.max(biegt ? Math.min(b.v, 4) : b.v, 3) > zeit((ein ? o[0] : o[1]) - kopf + C.L + (a.g ? 7.2 : 1), a.v) + (ein ? biegt ? 1.3 : 2 : 1) - Math.min(.5, (q.wz || 0) / 20) + (a.bus || b.bus ? 1 : 0)) continue; warten = true; break; } if (warten) break; }
      // Fahrzeug der Person: gleiche Regeln, Richtung aus der Fahrt geschätzt
      if (!warten && !q.amp && P.v > 1 && !P.fz?.flug && !P.fz?.fuss && q.wz < 12) { const u = N.x - P.x, w = N.z - P.z, dp = Math.hypot(u, w), hx = -Math.sin(P.yaw), hz = -Math.cos(P.yaw); if (dp < 34 && dp > 2 && (u * hx + w * hz) / dp > 0.85 && dp / P.v < tc + 1.2) { let ib = null, g = 0.75; for (const [e] of N.e) { const o = ast(N, e), c = o.dx * hx + o.dz * hz; if (c > g) { g = c; ib = o; } } if (ib && ib !== ia && muss(q, ia, la, ib, false)) warten = true; } }
      // Kreuzung frei halten, wenn dahinter kein Platz ist
      if (!warten && d > 0) for (const l of alle) for (const b of l) { if (b === a || b.v > 0.8 || Math.abs(b.x - a.x) > 50 || Math.abs(b.z - a.z) > 50) continue; for (const o of b.g ? [b, b.g] : [b]) for (let s = q.c1; s < q.c1 + C.L + (a.g ? 7.2 : 1); s += 1.5) { T.at(Math.min(s, T.L), _p); const u = o.x - _p.x, w = o.z - _p.z; if (Math.abs(u * o.hx + w * o.hz) < o.C.L / 2 && Math.abs(-u * o.hz + w * o.hx) < 1.5 && !(q.wz > 8 && o.hx * _p.dx + o.hz * _p.dz < .6)) { warten = true; break; } } }
    }
    if (warten && a.v * a.v / 9 < d + 0.4) { lim(d - 0.6); a.wartet = q.node; break; } if (d < a.v * a.v / 7 + 0.4) q.drin = true;
  }
  return a.rot < look + 4;
}
/** Fußgänger: warten am Fahrbahnrand, solange die Autos Grün haben (a.ampel) oder ein Auto oder eine Bahn kommt, bevor sie drüben wären (a.wart), und weichen zur Seite aus, statt auf der Fahrbahn entlangzulaufen. */
export function fuss(a, dt, uhr, raw, V) {
  if ((a.fT = (a.fT ?? Math.random() * 0.3) - dt) <= 0) {
    a.fT = 0.3; a.ampel = a.wart = false; a.weg = null; const X = a.x + a.dx * 1.3, Z = a.z + a.dz * 1.3; let e = null, b = 9, drin = false, L = null, lb = 9;
    NET.weg(a.x, a.z, 9, (s, d, t) => { const E = s[4]; if (!(E.g & 15) || E.f & 36) return; const u = s[2] - s[0], w = s[3] - s[1], l = Math.hypot(u, w) || 1; if (d < E.w / 2 + 0.2) drin = true; if (d < E.w / 2 + 0.3 && d - E.w / 2 < lb && Math.abs(-a.dx * w + a.dz * u) / l < 0.35) { lb = d - E.w / 2; L = [s, u / l, w / l, d, t]; } if (d - E.w / 2 < b) { b = d - E.w / 2; e = [s, u / l, w / l, d, t]; } });
    if (L) e = L; /* längs auf einer Fahrbahn geht vor */
    if (e) { const [s, u, w, d, t] = e, quer = Math.abs(-a.dx * w + a.dz * u), h = s[4].w / 2;
      if (d < h + 0.3 && quer < 0.6) { const x = a.x - lerp(s[0], s[2], t), z = a.z - lerp(s[1], s[3], t), l = Math.hypot(x, z) || 1, X0 = a.bx ?? a.x, Z0 = a.bz ?? a.z, B = (X0 - lerp(s[0], s[2], t)) * x / l + (Z0 - lerp(s[1], s[3], t)) * z / l; /* so weit, dass der ganze Mensch neben der Fahrbahn geht, aber nicht ins Haus */ let n = Math.min(5, Math.max(1.9, h + 0.7 - B)); while (n > 1.9 && raw && (raw(X0 + x / l * n, Z0 + z / l * n) === 255 || raw(X0 + x / l * (n + 0.5), Z0 + z / l * (n + 0.5)) === 255)) n = Math.max(1.9, n - 0.4); a.weg = [x / l * n * 0.9, z / l * n * 0.9]; }
      else if (!drin && quer >= 0.6) { const v = Math.abs(-(X - s[0]) * w + (Z - s[1]) * u); if (v < h + 0.3 && v < d) { let g = 14, p = null; for (const l of SIGNALS.values()) for (const q of l) { const m = q[4] < 100 || fussAmpel(q[4]) ? Math.hypot(q[0] - X, q[1] - Z) : 99; if (m < g && Math.abs(q[2] * u + q[3] * w) > 0.7) { g = m; p = q; } } if (p && (!signalRed(p[4], uhr - GELB) || !signalRed(p[4], uhr + s[4].w / 1.3))) a.ampel = true;
        if (V && v < d) { const len = (d + h) / quer + .5, t = len / a.vm; a.wart = autoKommt([V.A.car, V.A.bus], a.x, a.z, a.dx, a.dz, len, a.vm) || bahnKommt(V.A.tram, a.x, a.z, a.dx, a.dz, len, t + 1.5); } } } }
    // Gleise: vorher stehen bleiben, darauf nie. Von der Fahrbahn aus nur noch, wenn die Bahn gleich da ist
    a.drin = drin && !L; a.gl = false; if (V?.A.tram.length) { const g = gleisVor(V.bahn?.strecke, a.x, a.z, a.dx, a.dz); a.gl = g < 0; if (g > 0 && !a.wart) a.wart = bahnKommt(V.A.tram, a.x, a.z, a.dx, a.dz, g, drin ? Math.min(3, g / a.vm) : g / a.vm + 1.5); }
  }
  if (a.weg) { a.cx = (a.cx || 0) + a.weg[0] * dt; a.cz = (a.cz || 0) + a.weg[1] * dt; }
}
const lerp = (a, b, t) => a + (b - a) * t;
