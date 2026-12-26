// Fahrzeugauswahl: Werte je Fahrzeug, Regeln für Kraftfahrzeuge, Autoweg über das Straßennetz, Auswahlfeld.
// Die Modelle liegen in fahrzeug_modelle.js und werden erst geladen, wenn man etwas anderes als das Fahrrad wählt.
import { NET, SIGNALS, signalRed } from './street.js'; import { REG, NEU27 } from './regeln.js'; import { verboten as abVerbot, einstieg } from './vorfahrt.js';
const klemm = (v, a, b) => Math.min(b, Math.max(a, v)), h = Math.hypot;
/* p1, p2 Leistung in W (p2 mit Umschalt oder Pedal nach oben), v1, v2 Tempo dazu in m/s, m Masse in kg, f größte Zugkraft, b Bremskraft in N, cw Luftwiderstand
   dreh größte Drehrate, quer Querbeschleunigung in der Kurve, tempo Ziel des Autopiloten, kfz nur auf Straßen für Autos, tritt mit Pedalen, hilf Motorhilfe in W bis hilfv
   r, hl Kreis und halbe Länge für die anderen, frei halber Platzbedarf, auge Ich Sicht [Höhe, zurück, rechts], kam Verfolger [Abstand, Höhe, weit weg, Höhe] */
export const ART = {
  rad: { id: 'rad', name: 'Fahrrad', text: 'Gemütlich durch die Stadt', kmh: 'etwa 30 km/h', p1: 300, p2: 620, v1: 99, v2: 99, m: 95, f: 190, b: 430, cw: .32, vmax: 19, rueck: 1.4, dreh: 1.75, quer: 7.2, frei: .45, tritt: 1, auge: [1.66, .14, 0], kam: [4.3, 1.95, 11, 5.2] },
  fuss: { id: 'fuss', name: 'Zu Fuß', text: 'Gehen, laufen und rennen', kmh: 'bis 19 km/h', fuss: 1, r: .35, m: 75, frei: .3, vmax: 5.4, rueck: 1.1, auge: [1.66, -.1, 0], auge0: [1.66, -.1, 0], kam: [3.3, 1.8, 9, 4.6] },
  ebike: { id: 'ebike', name: 'E-Bike', wer: 'das E-Bike', text: 'Es gelten die Regeln fürs Rad', kmh: 'Motor bis 25 km/h', p1: 260, p2: 560, v1: 99, v2: 99, hilf: 560, hilfv: 6.94, m: 108, f: 250, b: 520, cw: .32, vmax: 19, rueck: 1.4, dreh: 1.75, quer: 7.2, tempo: 7.2, frei: .45, tritt: 1, auge: [1.66, .14, 0], kam: [4.3, 1.95, 11, 5.2] },
  sped: { id: 'sped', name: 'S-Pedelec', wer: 'das S-Pedelec', text: 'Mit Kennzeichen, nur auf der Straße', kmh: 'bis 45 km/h', p1: 950, p2: 1500, v1: 9.8, v2: 12.6, m: 112, f: 260, b: 560, cw: .32, vmax: 14, rueck: 1.4, dreh: 1.75, quer: 7.2, tempo: 10, frei: .45, tritt: 1, kfz: 1, pkt: [-.5, .5], breit: .3, auge: [1.66, .14, 0], kam: [4.3, 1.95, 11, 5.2] },
  scooter: { id: 'scooter', name: 'E-Scooter', wer: 'der E-Scooter', text: 'Radwege und Straßen, keine Gehwege', kmh: 'bis 20 km/h', p1: 520, p2: 700, v1: 5.65, v2: 5.65, m: 95, f: 200, b: 430, cw: .4, vmax: 12, rueck: 1.2, dreh: 1.9, quer: 6.5, tempo: 5.4, frei: .45, auge: [1.74, .06, 0], kam: [4.1, 2.05, 11, 5.2] },
  roller: { id: 'roller', name: 'Motorroller', wer: 'der Motorroller', text: 'Nur auf Straßen, mit Tempolimit', kmh: 'bis 80 km/h', p1: 7500, p2: 9500, v1: 14.2, v2: 22.4, m: 210, f: 620, b: 1500, cw: .45, vmax: 23, rueck: 1.2, dreh: 1.5, quer: 6.2, tempo: 12.5, frei: .6, kfz: 1, pkt: [-.55, .55], breit: .3, r: .8, hupe: 1, auge: [1.52, -.02, 0], kam: [4.6, 2, 12, 5.4] },
  auto: { id: 'auto', name: 'Auto', wer: 'das Auto', text: 'Nur auf Straßen, mit Tempolimit', kmh: 'bis 100 km/h', p1: 45000, p2: 75000, v1: 14.2, v2: 27.9, m: 1300, f: 4300, b: 9500, cw: .42, vmax: 28, rueck: 3, dreh: 1.2, quer: 6, wende: .19, rad: 2.62, tempo: 13, frei: 1.02, kfz: 1, pkt: [-1.25, 0, 1.25], breit: .7, eck: [.82, 2.02], r: 1, hl: 1.3, hupe: 1, auge: [1.25, .12, -.36], kam: [6.3, 2.35, 14, 6.2] },
  drohne: { id: 'drohne', name: 'Drohne', text: 'Frei über die Stadt fliegen', kmh: 'bis 120 m hoch', flug: 1, m: 2, frei: .5, vmax: 25, rueck: 8, auge: [0, 0, 0], kam: [2.5, .4, 9, 4] }
};
/* ---------- Wo Kraftfahrzeuge fahren dürfen: Straßen für Autos aus OSM, keine Fußgängerzonen, Bustrassen und Gehwege ---------- */
const BELAG = new Set([1, 2, 3, 4, 11, 12]), verboten = e => e.zu || (e.ab || e.ks) && REG.fz?.id == 'sped', auto = (e, x, z) => e.f & 1 && !verboten(e) && !(e.f & 32 && NET.inPed(x, z));
export function erlaubt(x, z, raw, breit = .7) { // Punkt in der Fahrzeugmitte
  let ok = false, nah = false; NET.weg(x, z, 11, (s, d) => { const e = s[4]; if (ok || !auto(e, x, z)) return; if (d < Math.max(e.w / 2 - breit, 1, (e.fm || 0) + .8) /* die feine Spur liegt an Engstellen weiter außen */) ok = true; else if (d < e.w / 2 + 3) nah = true; });
  if (ok || !nah || NET.inPed(x, z)) return ok; const b = breit; for (const [a, c] of [[0, 0], [b, 0], [-b, 0], [0, b], [0, -b]]) if (!BELAG.has(raw(x + a, z + c))) return false; return true; // Kreuzungen und Buchten neben der Linie
}
const spurbreite = (e, dir) => { const zwei = (e.g & 3) == 3 || !(e.g & 3); return e.q ? klemm(e.q[dir > 0 ? 1 : 4] / 10, -6, 6) : zwei ? (e.w < 4.4 ? 0 : Math.min(e.w / 4, 1.9)) : e.w >= 6.4 ? e.w / 4 : 0; };
// Lage der Spur t Meter nach Beginn der Kante in Fahrtrichtung: am Anfang und Ende weicht sie von der Mitte ab, wie bei den anderen Autos (traffic.js, lage)
const spurlage = (e, dir, t) => { const g = NET.fein(e, dir, t); if (g !== undefined) return g; if (!e.q) return spurbreite(e, dir); const Q = dir > 0 ? e.q.slice(0, 3) : e.q.slice(3), r = Math.min(18, e.L / 2), k = v => { v = klemm(v / r, 0, 1); return v * v * (3 - 2 * v); }; return klemm((t < r ? Q[0] + (Q[1] - Q[0]) * k(t) : Q[2] + (Q[1] - Q[2]) * k(e.L - t)) / 10, -6, 6); };
const darf = (e, dir) => e.ein ? e.ein == dir : (e.gp || e.g) & 3 ? (e.gp || e.g) & (dir > 0 ? 1 : 2) : 1;
// Tunnel (data/tunnel.json) an das Autonetz hängen. Die Kanten stehen nur an den Knoten (n.t), nicht in NET.E, weil die anderen Autos keine Tunnel fahren.
// Richtungen aus OSM: der Citytunnel ist Einbahn von Rheinstraße und Wilhelminenstraße nach Süden, nur das Stück zur Hügelstraße West geht in beide Richtungen
const CITY = [1, 1, -1, 1, 0, 1, -1, -1]; let TK = [], unten = false;
export function tunnelNetz(L, drin) {
  unten = !!drin; if (TK.length || !L?.length || !NET.ready) return; const K = new Map();
  const knoten = (x, z) => { for (const n of NET.node.values()) if (h(n.x - x, n.z - z) < .6 && n.e.some(([e]) => e.f & 1)) return n; const k = Math.round(x) + ',' + Math.round(z); let n = K.get(k); if (!n) K.set(k, n = { x, z, k, e: [] }); return n; };
  for (const t of L) if (!t.rad) t.k.forEach((k, i) => { const c = t.n == 'Citytunnel', P = new Float32Array(k.length / 3 * 2); for (let j = 0; j < k.length / 3; j++) { P[2 * j] = k[3 * j]; P[2 * j + 1] = k[3 * j + 2]; } let l = 0; for (let j = 2; j < P.length; j += 2) l += h(P[j] - P[j - 2], P[j + 1] - P[j - 1]); const n0 = knoten(P[0], P[1]), n1 = knoten(P[P.length - 2], P[P.length - 1]), nah = [...n0.e, ...n1.e].map(q => q[0].v).filter(v => v > 0), ein = c ? CITY[i] : 0; TK.push({ i: -1, f: 1, g: 0, w: ein ? 6 : t.w, v: c ? 30 : nah.length ? Math.min(...nah) : 50, P, L: l, ein, n0, n1, tu: 1 }); });
  for (const e of TK) { (e.n0.t ||= []).push([e, 0]); (e.n1.t ||= []).push([e, 1]); }
}
// Hauptnetz: weg = Knoten, von denen man dorthin kommt, hin = Knoten, die man von dort erreicht. Einbahnstraßen ohne Ausweg und abgehängte Parkplätze fallen heraus
const TEILE = new Map();
function hauptnetz() {
  const k = NET.plan * 1e6 + NET.E.length + TK.length + (REG.fz?.id == 'sped' ? 's' : ''); let T = TEILE.get(k); if (T) return T; const V = new Map(), R = new Map(), ad = (M, a, b) => { const l = M.get(a); if (l) l.push(b); else M.set(a, [b]); };
  for (const e of [...NET.E, ...TK]) if (e.f & 1 && !e.teil && !(e.f & 32) && !verboten(e) && !amRand(e)) for (const d of [1, -1]) if (darf(e, d)) { const a = d > 0 ? e.n0 : e.n1, b = d > 0 ? e.n1 : e.n0; ad(V, a, b); ad(R, b, a); }
  const lauf = (M, s) => { const S = new Set([s]), Q = [s]; while (Q.length) for (const n of M.get(Q.pop()) || []) if (!S.has(n)) { S.add(n); Q.push(n); } return S; }, N = [...V.keys()]; T = { weg: new Set(), hin: new Set() }; let g = -1;
  for (let i = 0; i < 12 && N.length; i++) { const s = N[Math.floor((i + .5) / 12 * N.length)], hin = lauf(V, s), weg = lauf(R, s), l = Math.min(hin.size, weg.size); if (l > g) { g = l; T = { weg, hin }; } if (g > N.length * .6) break; }
  if (TEILE.size > 3) TEILE.clear(); TEILE.set(k, T); return T;
}
const raus = (e, d) => darf(e, d) && hauptnetz().weg.has(d > 0 ? e.n1 : e.n0), rein = (e, d) => raus(e, d) && hauptnetz().hin.has(d > 0 ? e.n0 : e.n1);
function naechste(x, z, yaw, neben = 14, sack = 6, geht = raus) { // nächste Straße für Autos: Kante, Punkt, Strecke auf der Kante
  let b = null, m = 1e9; for (const e of unten && geht != rein ? TK : NET.E) { if (!(e.f & 1) || e.teil || e.f & 32 || e.L < 6 || verboten(e)) continue; const P = e.P; if (h(P[0] - x, P[1] - z) > e.L + Math.min(m, 3000)) continue; let c = 0; for (let i = 0; i + 3 < P.length; i += 2) { const dx = P[i + 2] - P[i], dz = P[i + 3] - P[i + 1], l = h(dx, dz) || 1e-6, t = klemm(((x - P[i]) * dx + (z - P[i + 1]) * dz) / l / l, 0, 1), X = P[i] + dx * t, Z = P[i + 1] + dz * t, d = h(X - x, Z - z) + (e.f & 4 ? neben : 0) + (e.g & 3 ? 0 : sack); if (d < m && (geht(e, 1) || geht(e, -1))) { m = d; b = { e, s: c + l * t, x: X, z: Z, ux: dx / l, uz: dz / l }; } c += l; } }
  if (b) { const vor = -Math.sin(yaw) * b.ux - Math.cos(yaw) * b.uz >= 0 ? 1 : -1; b.dir = geht(b.e, vor) ? vor : -vor; } return b;
}
const auf = (e, s) => { const P = e.P; let i = 0, c = 0, l; while ((l = h(P[i + 2] - P[i], P[i + 3] - P[i + 1])) + c < s && i < P.length - 4) { c += l; i += 2; } const t = klemm((s - c) / (l || 1), 0, 1), ux = (P[i + 2] - P[i]) / (l || 1), uz = (P[i + 3] - P[i + 1]) / (l || 1); return { x: P[i] + (P[i + 2] - P[i]) * t, z: P[i + 1] + (P[i + 3] - P[i + 1]) * t, ux, uz }; };
// Freier Platz auf der rechten Spur der nächsten Autostraße. frei(x, z, yaw) prüft Häuser und Hindernisse
// weit: Sackgassen meiden (beim Umsteigen und nach einem Sprung)
export function startplatz(x, z, yaw, frei, weit) {
  const n = naechste(x, z, yaw, weit ? 40 : 14, weit ? 60 : 6, weit ? raus : darf); if (!n) return null; const { e, dir } = n, o = spurbreite(e, dir); let erst = null;
  for (let k = 0; k < 40; k++) { const s = n.s + (k % 2 ? 1 : -1) * (k + 1 >> 1) * 2.5; if (k && (s < 3 || s > e.L - 3)) continue; const p = auf(e, klemm(s, 0, e.L)), w = Math.atan2(-p.ux * dir, -p.uz * dir), q = [p.x - p.uz * dir * o, p.z + p.ux * dir * o, w]; erst ||= q; if (frei(...q)) return q; } return erst;
}
// Rand der Karte, dahinter ist kein Gelände geladen
const aussen = (x, z) => x < -4466 || x > 4966 || z < -5966 || z > 8466, amRand = e => { if (e.rd === undefined) { e.rd = false; for (let i = 0; i < e.P.length; i += 2) if (aussen(e.P[i], e.P[i + 1])) e.rd = true; } return e.rd; };
// Liegt das Stück einer Kante von Länge a bis b außerhalb der Karte?
const stueck = (e, a, b) => { for (let i = 0; i <= 20; i++) { const p = auf(e, a + (b - a) * i / 20); if (aussen(p.x, p.z)) return true; } return false; };
const auch = (N, x, z, geht) => { const d0 = h(N.x - x, N.z - z), R = []; if (unten) return R; for (const e of NET.E) { if (e == N.e || !(e.f & 1) || e.teil || e.f & 36 || !(e.g & 3) || e.L < 6 || verboten(e)) continue; const P = e.P; if (h(P[0] - x, P[1] - z) > e.L + d0 + 80 || !geht(e, 1) && !geht(e, -1)) continue; let c = 0, m = d0 + 80, b = null; for (let i = 0; i + 3 < P.length; i += 2) { const dx = P[i + 2] - P[i], dz = P[i + 3] - P[i + 1], l = h(dx, dz) || 1e-6, t = klemm(((x - P[i]) * dx + (z - P[i + 1]) * dz) / l / l, 0, 1), d = h(P[i] + dx * t - x, P[i + 1] + dz * t - z); if (d < m) { m = d; b = { e, s: c + l * t, mehr: 30 + Math.max(0, d - d0) * .8 }; } c += l; } if (b) R.push(b); } return R.sort((a, b) => a.mehr - b.mehr).slice(0, 5); }; // Straßen neben der nächsten, mehr = Aufschlag in Sekunden für den Fußweg hinüber
/* ---------- Weg für Kraftfahrzeuge: Einbahnstraßen, keine Fußgängerzonen, schnelle Straßen bevorzugt ---------- */
const AN = (e, end) => { const P = e.P, n = P.length, i = end ? n - 2 : 0; let j = end ? n - 4 : 2; while (j > 1 && j < n - 3 && h(P[j] - P[i], P[j + 1] - P[i + 1]) < 8) j += end ? -2 : 2; return Math.atan2(P[j] - P[i], P[i + 1] - P[j + 1]); }, KNICK = (a, da, b, db) => { const w = (AN(b, db < 0) - AN(a, da > 0)) * 180 / Math.PI - 180; return ((w + 180) % 360 + 360) % 360 - 180; }; // Winkel von Kante a nach b in Grad, rechts positiv
export function kfzWeg(x, z, X, Z, yaw, ohne, wahl) { // ohne: findet sich kein Weg mit allen Abbiegeverboten, gelten sie nicht
  const A = naechste(x, z, yaw, 4), B = naechste(X, Z, 0, 4, 6, rein); if (!A || !B || aussen(X, Z)) return null; const ZB = new Map([[B.e, { s: B.s, mehr: 0 }], ...auch(B, X, Z, rein).map(q => [q.e, q])]), ZA = new Map([[A.e, { s: A.s, mehr: 0 }], ...(h(A.x - x, A.z - z) > 15 ? auch(A, x, z, raus) : []).map(q => [q.e, q])]); const schnell = REG.fz?.id == 'auto' ? .5 : .8, kost = (e, l) => l / klemm(REG.tempo(e), 10, 60) * (e.anl ? 4 : 1) * (e.sperrig ? 3 : 1) * (e.f & 4 ? 2.5 : 1) * (e.g & 3 ? 1 : 2) * 3.6 * (wahl == 'kurz' ? klemm(REG.tempo(e), 10, 60) / 45 : wahl == 'sicher' ? REG.tempo(e) > 50 ? 1 + 1.6 * schnell : REG.tempo(e) > 30 ? 1 + schnell : 1 : 1), biegt = (a, da, b, db, n) => { if (!wahl || wahl == 'kurz' || n.e.length < 3) return 0; const w = KNICK(a, da, b, db), B = Math.abs(w); return B < 35 ? 0 : wahl == 'sicher' ? w < 0 ? 16 : 6 : w < 0 ? 6 : 3; }, D = new Map(), Q = [], ziel = {}; abVerbot({}, A.e, A.e.n0, A.e); const ab = new Map(), arm = (n, e) => { /* Knoten mit Abbiegeverbot: ein Zustand je Straße, aus der man kommt */ if (!n.abv || ohne) return n; let M = ab.get(n), o; if (!M) ab.set(n, M = new Map()); if (!(o = M.get(e))) M.set(e, o = { x: n.x, z: n.z, e: n.e, t: n.t, abv: n.abv }); return o; };
  const up = q => { let i = Q.push(q) - 1; while (i) { const p = i - 1 >> 1; if (Q[p][0] <= Q[i][0]) break; [Q[p], Q[i]] = [Q[i], Q[p]]; i = p; } }, pop = () => { const r = Q[0], l = Q.pop(); if (Q.length) { Q[0] = l; let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= Q.length) break; if (c + 1 < Q.length && Q[c + 1][0] < Q[c][0]) c++; if (Q[i][0] <= Q[c][0]) break; [Q[c], Q[i]] = [Q[i], Q[c]]; i = c; } } return r; };
  const setz = (n, g, von, e, dir) => { n = arm(n, e); const o = D.get(n); if (o && o.g <= g) return; D.set(n, { g, von, e, dir }); up([g + (n == ziel ? 0 : h(n.x - B.x, n.z - B.z) / 16.7), n, g]); };
  for (const [e, q] of ZA) for (const dir of [1, -1]) if (darf(e, dir)) { setz(dir > 0 ? e.n1 : e.n0, kost(e, dir > 0 ? e.L - q.s : q.s) + (dir == A.dir || e != A.e ? 0 : 12) + q.mehr, null, e, dir); const b = ZB.get(e); if (b && (b.s - q.s) * dir > 1) setz(ziel, kost(e, Math.abs(b.s - q.s)) + q.mehr + b.mehr, null, e, dir); }
  const direkt = A.e == B.e && Math.abs(A.s - B.s) > 1 && darf(A.e, Math.sign(B.s - A.s)) ? Math.sign(B.s - A.s) : 0;
  if (!direkt) while (Q.length) { const [, n, g] = pop(); if (n == ziel) break; const st = D.get(n); if (st.g < g) continue; for (const [e, end] of n.t ? [...n.e, ...n.t] : n.e) { if (!(e.f & 1) || e.f & 32 || verboten(e) || amRand(e) && !ZB.has(e) || !ohne && abVerbot({}, st.e, n, e)) continue; const dir = end ? -1 : 1; if (!darf(e, dir)) continue; const um = e == st.e && n.e.length > 1 ? 25 : biegt(st.e, st.dir, e, dir, n); const zb = ZB.get(e); if (zb && !(amRand(e) && stueck(e, dir > 0 ? 0 : e.L, zb.s))) setz(ziel, g + um + kost(e, dir > 0 ? zb.s : e.L - zb.s) + zb.mehr, n, e, dir); if (!amRand(e)) setz(dir > 0 ? e.n1 : e.n0, g + um + kost(e, e.L), n, e, dir); } }
  if (!direkt && !D.has(ziel)) return ohne ? null : kfzWeg(x, z, X, Z, yaw, 1, wahl); const K = []; if (direkt) K.push([A.e, direkt, A.s, B.s]); else { let n = ziel; while (n) { const q = D.get(n), a = q.von ? (q.dir > 0 ? 0 : q.e.L) : ZA.get(q.e).s, b = n == ziel ? ZB.get(q.e).s : q.dir > 0 ? q.e.L : 0; K.push([q.e, q.dir, a, b]); n = q.von; } K.reverse(); }
  if (K.length > 1 && K[0][0] == K[1][0] && K[0][1] != K[1][1]) { K[1][2] = K[0][2]; K.shift(); }
  const pts = []; let c = 0; const put = (x, z, o, v) => { const l = pts[pts.length - 1]; if (l) { const d = h(x - l[0], z - l[1]); if (d < .4) return; c += d; } pts.push([x, z, c, 0, o, v]); };
  const kn = []; let vorK = null; for (const [e, dir, a, b] of K) { if (vorK) { const n = dir > 0 ? e.n0 : e.n1, w = KNICK(vorK[0], vorK[1], e, dir); let ger = 999, wg = 0; for (const [q, end] of n.t ? [...n.e, ...n.t] : n.e) if (q != e && q != vorK[0] && q.f & 1 && !(q.f & 32) && !(q.f & 4 && q.L < 25)) { wg++; const g = KNICK(vorK[0], vorK[1], q, end ? -1 : 1); if (Math.abs(g) < Math.abs(ger)) ger = g; } kn.push({ s: c, w, ger, wg, a: vorK[0], b: e, n }); } vorK = [e, dir]; const v = klemm(REG.tempo(e, dir), 10, 60) / 3.6, n = Math.max(1, Math.ceil(Math.abs(b - a) / (e.fl ? 2 : 6))); for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n, p = auf(e, t); put(p.x, p.z, spurlage(e, dir, dir > 0 ? t : e.L - t), v); } }
  return pts.length > 1 && !pts.some(p => aussen(p[0], p[1])) ? { pts, len: c, kfz: 1, kn } : null;
}
// Weg für E-Bike, S-Pedelec und E-Scooter: Regeln je Kante auf die Kosten des Wegenetzes legen. Das neue Netz (Paket durchfahrten) kennt Kosten je Richtung, das alte nur eine Länge
export function radWeg(router, x, z, X, Z, kost) {
  if (router.kosten) { const alt = router.kosten; router.kosten = function (k, hin, art) { return alt.call(this, k, hin, art) * kost(this.e[k], hin); }; try { return router.route(x, z, X, Z); } finally { delete router.kosten; } }
  const L = router.e.map(e => e[2]); router.e.forEach(e => { e[2] *= Math.min(kost(e, true), kost(e, false)); }); try { return router.route(x, z, X, Z); } finally { router.e.forEach((e, i) => { e[2] = L[i]; }); }
}
/* ---------- Fahrt: Bewegung der Kraftfahrzeuge und Tempogrenzen ---------- */
export class Fahrt {
  // w: { P, city, solids, movers, blocked, thud, toast, spar }
  constructor(w) { this.w = w; this.aus = 0; this.meld = 0; this.klemmt = 0; }
  haus(x, z, yaw) { const { P, blocked, city } = this.w, E = P.fz.eck; if (!E) return blocked(x, z); if (city.onBridge) return false; const s = Math.sin(yaw), c = Math.cos(yaw); for (const a of [-E[1], 0, E[1]]) for (const b of [-E[0], E[0]]) if (city.rawP(P, x - s * a + c * b, z - c * a - s * b) == 255) return true; return false; }
  ort(x, z, yaw) { const { P, city } = this.w, s = Math.sin(yaw), c = Math.cos(yaw), raw = (a, b) => city.rawP(P, a, b); for (const a of P.fz.pkt) if (!city.inRoehre(P, x - s * a, z - c * a) && !erlaubt(x - s * a, z - c * a, raw, P.fz.breit)) return false; return true; }
  passt(x, z, yaw, eng = 0, rand = false) { const { P, solids, city } = this.w; if (this.haus(x, z, yaw) || !rand && city.rawP(P, x, z) >= 0 && !this.ort(x, z, yaw)) return false; const s = Math.sin(yaw), c = Math.cos(yaw); for (const o of [...solids(3 + h(x - P.x, z - P.z)).filter(o => !eng || o.r >= .5), ...this.w.movers()]) for (const a of P.fz.pkt) if (h(x - s * a - o.x, z - c * a - o.z) < o.r + P.fz.frei - eng) return false; return true; }
  // neue Lage. yaw0: Richtung vor dem Lenken. An Häusern und am Rand der Straße entlanggleiten
  weg(dt, yaw0) {
    const { P, city, solids, thud } = this.w, F = P.fz, a = F.rad ? F.rad / 2 : 0;
    if (P.v < 0 && F.pkt.length > 1) { const s = Math.sin(P.yaw), c = Math.cos(P.yaw); for (const o of this.w.movers()) { if (o.r < .5) continue; const u = o.x - P.x, w = o.z - P.z, l = u * s + w * c, frei = l - F.pkt.at(-1) - o.r - F.frei - .6; if (l > 0 && frei < 6 && Math.abs(u * c - w * s) < o.r + F.frei - .1) P.v = Math.max(P.v, -Math.sqrt(4 * Math.max(0, frei))); } } // rückwärts vor dem Hintermann halten
    let nx = P.x - Math.sin(P.yaw) * P.v * dt - (Math.sin(P.yaw) - Math.sin(yaw0)) * a, nz = P.z - Math.cos(P.yaw) * P.v * dt - (Math.cos(P.yaw) - Math.cos(yaw0)) * a;
    { const T = city.T, r = 36, u = nx - P.x, w = nz - P.z; if (nx < T.x0 + r && u < 0 || nx > T.x0 + (T.nx - 1) * T.g - r && u > 0 || nz < T.z0 + r && w < 0 || nz > T.z0 + (T.nz - 1) * T.g - r && w > 0) { P.v = 0; P.yaw = yaw0; this.aus = 0; this.sag('Hier endet die Karte. Bitte umdrehen.'); return [P.x, P.z]; } }
    city.ride(P.x, P.z, P.y); const gut0 = this.ort(P.x, P.z, yaw0), haus0 = this.haus(P.x, P.z, yaw0), ok = (x, z, w) => (haus0 ? city.rawP(P, x, z) != 255 || city.rawP(P, P.x, P.z) == 255 || city.onBridge : !this.haus(x, z, w)) && (!gut0 || this.ort(x, z, w));
    // rückwärts über einen schmalen Spalt im Raster hinweg, damit man sich immer befreien kann
    const spalt = () => { const d = h(nx - P.x, nz - P.z); if (d < 1e-4 || P.v > 0) return false; const u = (nx - P.x) / d, w = (nz - P.z) / d; return !this.haus(nx, nz, P.yaw) && [1.2, 1.5].every(q => city.rawP(P, P.x + u * q, P.z + w * q) < 64 && this.ort(P.x + u * q, P.z + w * q, P.yaw) && !this.haus(P.x + u * q, P.z + w * q, P.yaw)); };
    if (P.v < 0 && !ok(nx, nz, P.yaw) && !spalt()) { P.yaw = yaw0; nx = P.x - Math.sin(yaw0) * P.v * dt; nz = P.z - Math.cos(yaw0) * P.v * dt; } // eingeschlagen geht es nicht zurück: gerade versuchen
    if (!ok(nx, nz, P.yaw) && !spalt()) {
      const amHaus = !haus0 && this.haus(nx, nz, P.yaw), l = Math.abs(P.v) * dt, w0 = Math.atan2(nx - P.x, nz - P.z), v0 = P.v; let f = null; for (const g of [0, .1, .25, .45, .7, 1, 1.3]) { for (const s of [1, -1]) { const x = P.x + Math.sin(w0 + s * g) * l * Math.cos(g), z = P.z + Math.cos(w0 + s * g) * l * Math.cos(g), y = P.yaw + klemm(s * g, -1.6 * dt, 1.6 * dt) * (P.v < 0 ? 0 : 1); for (const w of g ? [y, yaw0] : [yaw0]) if (ok(x, z, w)) { f = [x, z, w, g]; break; } if (f) break; } if (f) break; }
      if (f) { [nx, nz, P.yaw] = f; P.v *= 1 - Math.min(.5, f[3] * 1.6 * dt * (amHaus ? 3 : 2)); } else { nx = P.x; nz = P.z; P.yaw = yaw0; if (v0 > 3 && amHaus) thud(v0); P.v = Math.abs(v0) > 2 ? -v0 * .12 : 0; }
      if (!amHaus && gut0 && (!f || f[3] > .4)) this.sag(F.id == 'auto' ? 'Hier dürfen keine Autos fahren.' : `Hier darf ${F.wer} nicht fahren.`);
    }
    const s = Math.sin(P.yaw), c = Math.cos(P.yaw), fest = this.klemmt > 1.5 ? solids(4.6).filter(o => o.r >= .5) : solids(4.6); /* klemmt an einem Pfosten: nach kurzer Zeit vorbei lassen */ for (const o of [...fest, ...this.w.movers()]) for (const q of F.pkt) {
      const u = nx - s * q - o.x, w = nz - c * q - o.z, r = o.r + F.frei - .1, d = h(u, w); if (d >= r || d < 1e-4) continue;
      const quer = -u * c + w * s, laengs = u * s + w * c, not = Math.sqrt(Math.max(0, r * r - laengs * laengs)) - Math.abs(quer); // seitlich gestreift: ausweichen statt stehen bleiben
      if (Math.abs(quer) > .38 * r) { const g = -Math.sign(quer) * Math.min(not, 3 * dt), X = nx + c * g, Z = nz - s * g; if (ok(X, Z, P.yaw)) { nx = X; nz = Z; P.v *= 1 - Math.min(.3, not * .35); continue; } if (not < .16) { P.v *= 1 - 2 * dt; continue; } }
      const X = nx + u / d * (r - d), Z = nz + w / d * (r - d), hit = (u * s + w * c) / d * Math.sign(P.v || 1); if (ok(X, Z, P.yaw)) { nx = X; nz = Z; } else { nx = P.x; nz = P.z; P.yaw = yaw0; }
      if (hit > .35) { if (Math.abs(P.v) > 2.5) thud(P.v); P.v *= 1 - Math.min(.95, hit * 9 * dt + (Math.abs(P.v) > 2 ? .55 : 0)); }
    }
    if (Math.abs(P.v) > .3 && h(nx - P.x, nz - P.z) < .3 * Math.abs(P.v) * dt) { this.klemmt += dt; P.v *= 1 - 4 * dt; } else if (this.klemmt) this.klemmt = Math.max(0, this.klemmt - (this.klemmt > 1.5 ? .4 : 2) * dt);
    if (gut0 || city.rawP(P, P.x, P.z) < 0) this.aus = 0; else if ((this.aus += dt) > .7) { this.aus = 0; const Z = this.zr; this.zr = Z && h(Z.x - P.x, Z.z - P.z) < 12 ? { x: Z.x, z: Z.z, n: Z.n + 1 } : { x: P.x, z: P.z, n: 1 }; this.w.zurueck(); return [P.x, P.z]; } return [nx, nz];
  }
  sag(t) { const n = performance.now(); if (n < this.meld) return; this.meld = n + 9000; this.w.toast(t); }
  // Höchsttempo: die Stadt muss vor dem Fahrzeug schon geladen sein, vor Menschen bremsen Kraftfahrzeuge von selbst
  grenze(v) {
    const { P, city, spar } = this.w, F = P.fz; if (F.id == 'rad' || v < 1) return v; const sx = -Math.sin(P.yaw), sz = -Math.cos(P.yaw); let g = F.kfz && spar > 1 ? 15.3 : 99, d = 260;
    for (let q = 20; q < 260; q += 20) { const k = Math.floor((P.x + sx * q) / 500) + ',' + Math.floor((P.z + sz * q) / 500), c = city.live.get(k); if (c ? c.stage < 2 : city.bad.get(k) !== Infinity) { d = q; break; } } if (d < 260) { g = Math.min(g, Math.max(2.5, Math.sqrt(7 * Math.max(0, d - 25)))); if (g < 6 && v > g) this.sag('Der nächste Stadtteil wird geladen.'); }
    if (F.kfz) for (const m of this.w.movers()) { if (m.r > .5) continue; const u = m.x - P.x, w = m.z - P.z, f = u * sx + w * sz - (F.hl || 0) - 1.1; if (f > -.5 && f < 4 + v * v / 9 && Math.abs(u * sz - w * sx) < m.r + F.frei + .15) g = Math.min(g, Math.sqrt(9 * Math.max(0, f - .6))); } return g;
  }
  // Verkehrsregeln: Höchsttempo hier in m/s. Kraftfahrzeuge halten das Tempolimit, E-Scooter werden auf Gehwegen und in Fußgängerzonen geschoben,
  // für Fahrrad und E-Bike gibt es nur Hinweise (abschaltbar). Zweimal hintereinander dasselbe Ergebnis, damit Kreuzungen nicht flackern
  regel(dt) {
    const { P, city, an } = this.w, F = P.fz; REG.stunde = P.hour; if (!REG.ready || F.id == 'rad' && !an()) { this.schild = this.vz = 0; return 99; } this.vorfahrt(dt); if ((this.rt = (this.rt || 0) - dt) > 0) return this.max ?? 99; this.rt = .2;
    const R = REG.hier(P.x, P.z, P.yaw, P.hour, city.rawP(P, P.x, P.z)), roll = F.id == 'scooter', rad = F.id == 'rad' || F.id == 'ebike', gegen = R.falsch && P.v > .5 && !(rad && R.radFrei); let v = 99, s = 0, t = '', nur = true; if (R.weg == 'strasse' && an() && this.abgebogen(R.e, rad)) this.hinweis('Abbiegeverbot: so darf man hier nicht abbiegen.', 20000);
    if (F.kfz) { if (R.weg == 'strasse') { const l = REG.tempo(R.e, R.dir), g = R.e.f & 4 && l == 10; v = (g ? 20 : l == 8 ? 7 : l) / 3.6; s = g ? 0 : l == 8 ? 7 : l; if (gegen) { v = 1.6; t = 'Einbahnstraße, falsche Richtung. Bitte umdrehen.'; nur = false; } } else if (R.weg) return this.max ?? 99; }
    else if (gegen) t = 'Einbahnstraße, Gegenrichtung ist nicht erlaubt.';
    else if (R.weg == 'fuss' || R.weg == 'frei' && roll && !NEU27()) { t = roll ? 'E-Scooter dürfen hier nicht fahren, du schiebst.' : 'Radfahren ist hier nicht erlaubt, bitte schieben.'; if (roll) { v = 1.5; nur = false; } }
    else if (R.weg == 'frei') { t = 'Radverkehr frei: bitte Schritttempo, Fußgänger haben Vorrang.'; if (roll) v = 1.95; }
    if (!t && R.e?.anl && (F.kfz || R.e.anl == 2) && !this.w.nah(150)) t = 'Nur für Anlieger frei, keine Durchfahrt.';
    const k = v.toFixed(1) + t; if (k != this.rk) { this.rk = k; return this.max ?? 99; } this.max = v; this.schild = s; if (!t) { if (Math.abs(P.v) > 1) this.rm = ''; } else if (t != this.rm && Math.abs(P.v) > .5 && (!nur || an()) && this.hinweis(t, rad ? 45000 : 12000)) this.rm = t; return v;
  }
  // Verbotenes Abbiegen: Straße vor und nach der Kreuzung vergleichen, jeweils ab 9 m vom Knoten
  abgebogen(e, rad) {
    const { P } = this.w, sx = -Math.sin(P.yaw), sz = -Math.cos(P.yaw), A = this.arm; if (P.v < .8) return false; let neu = false;
    for (const n of [e.n0, e.n1]) { const u = n.x - P.x, w = n.z - P.z, d = h(u, w); if (d < 9 && d < e.L - 1 || d > 45) continue; const c = (u * sx + w * sz) / (d || 1); if (c > .5) neu = neu || { n, e, d }; else if (c < -.5 && A?.n == n && A.e != e) { this.arm = null; return abVerbot({ rad }, A.e, n, e); } }
    if (neu && (!A || neu.n != A.n || neu.e == A.e)) { if (!A || h(A.n.x - P.x, A.n.z - P.z) > 25 || neu.n == A.n) this.arm = neu; } else if (A && h(A.n.x - P.x, A.n.z - P.z) > 60) this.arm = null; return false;
  }
  // Hinweis zeigen, höchstens alle 6 Sekunden einer und derselbe erst nach einer Pause wieder
  hinweis(t, pause) { const n = performance.now(), M = this.hw ||= new Map(); if (n < (this.rn || 0) || n < (M.get(t) || 0)) return false; this.rn = n + 6000; M.set(t, n + pause); this.w.toast(t); return true; }
  // Querverkehr, der an der nächsten Kreuzung Vorrang hat. Rechts vor Links: nur was von rechts kommt
  quer(o) { const { P, autos } = this.w, sx = -Math.sin(P.yaw), sz = -Math.cos(P.yaw), d = o.art == 3 ? 0 : 6, x = o.x + o.dx * d, z = o.z + o.dz * d; return autos().some(a => { const u = x - a.x, w = z - a.z, l = h(u, w); if (l > 30 || !(a.v > .5) || l / a.v > 3.5 || u * a.hx + w * a.hz < 0 || Math.abs(a.hx * sx + a.hz * sz) > .75) return false; return o.art != 3 || a.hx * -sz + a.hz * sx < -.5; }); }
  // rote Ampel voraus: Abstand bis zur Haltlinie
  rot(weit, hinter = 0) { if (this.w.city.imTunnel(this.w.P)) return null; const { P, zeit } = this.w, sx = -Math.sin(P.yaw), sz = -Math.cos(P.yaw), T = zeit(); let m = weit, b = null; for (const l of SIGNALS.values()) for (const q of l) { if (q.fuss) continue; /* gemessen bis zur Haltlinie, wo sie bekannt ist */ const u = (q[5] ?? q[0]) - P.x, w = (q[6] ?? q[1]) - P.z, f = u * sx + w * sz - (P.fz.hl || 0); if (f > -hinter && f < m && Math.abs(u * sz - w * sx) < (q.length > 5 ? 5.5 : 4.5) && q[2] * sx + q[3] * sz < -.7) { m = f; b = q; } } return b && { q: b, f: m, rot: signalRed(b[4], T) || /* am Bahnübergang schon bei Gelb, wenn der Weg zum Anhalten reicht */ !!b[7] && signalRed(b[4], T + 3) && P.v * P.v / 8 < m }; }
  // Vorfahrt, Stopp und Ampel beobachten: Zeichen für die Anzeige (vz 1 bis 3) und Hinweise
  vorfahrt(dt) {
    if ((this.vt = (this.vt || 0) - dt) > 0) return; this.vt = .1; if (this.w.city.imTunnel(this.w.P)) { this.vz = 0; this.letzt = this.ampel = null; return; } const { P, an } = this.w, S = REG.vor(P.x, P.z, P.yaw, 35), A = this.rot(14), o = S?.o; if (Math.abs(P.v) < .4 && o?.art == 2 && S.f < 12) this.stand = o;
    if (an() && P.v > .8) {
      const l = this.letzt; if (l && l.o != o && l.o.art == 2 && l.f < 4 && this.stand != l.o && h(l.o.x - P.x, l.o.z - P.z) < 8) this.hinweis('Stoppschild: hier musst du anhalten.', 8000);
      if (S && o.art != 2 && S.f < 14 && P.v > 2 && this.quer(o)) this.hinweis(o.art == 1 ? 'Vorfahrt achten: Querverkehr hat Vorrang.' : 'Rechts vor Links: von rechts kommt ein Fahrzeug.', 8000);
      const a = this.ampel; if (a && a.rot && a.f < 3 && A?.q != a.q && h((a.q[5] ?? a.q[0]) - P.x, (a.q[6] ?? a.q[1]) - P.z) < 8) this.hinweis(a.q[7] ? 'Bahnübergang schließt: vor der Haltlinie warten.' : 'Rote Ampel: hier musst du anhalten.', 8000);
      if (P.v > 2.2) { const e = einstieg(this.w.bahnen?.() || [], P.x, P.z, -Math.sin(P.yaw), -Math.cos(P.yaw), P.fz.hl || 0); if (e !== null && e < 3) this.hinweis('Straßenbahn hält: Fahrgäste steigen über die Spur ein. Bitte warten.', 8000); }
    }
    this.letzt = S; this.ampel = A; this.vz = o ? o.art : 0;
  }
  /* Autopilot */
  // Tempo, mit dem Kraftfahrzeuge an Ampel, Stoppschild und Vorfahrt richtig ankommen
  // Halt vor dem geschlossenen Bahnübergang, gilt auch für Räder. Steht das Fahrzeug, bleibt es stehen und wird nicht weitergesetzt
  gleis() { const A = this.rot(45, 1.2); if (!A?.rot || !A.q[7]) return 99; const { P } = this.w; if (A.f < 2.4 && Math.abs(P.v) < .6) { P.v = P.stuck = 0; this.vorbei = null; return 0; } if (P.v < .5 && A.f < 12) P.stuck = 0; return Math.sqrt(4.4 * Math.max(0, A.f - 1.6)); }
  // Rote Ampel für Räder: Wo schneidet der Weg voraus eine Haltlinie? Gilt auch auf dem Radweg neben der Fahrbahn (§ 37 StVO)
  rotRad(at, X) {
    const { P, zeit, city } = this.w; if (city.imTunnel(P)) return null; const T = zeit(); let R = null, b = null, m = 36;
    for (const l of SIGNALS.values()) for (const q of l) {
      const x = q[5] ?? q[0], z = q[6] ?? q[1]; if (q.fuss || q[7] || Math.abs(x - P.x) > 45 || Math.abs(z - P.z) > 45) continue; const u = -q[2], w = -q[3]; if (!R) { R = []; for (let s = 0; s < 36; s += 1.5) R.push(at(X + s)); }
      for (let i = 1, d = (x - R[0][0]) * u + (z - R[0][1]) * w; i < R.length && i * 1.5 - 1.5 < m; i++) { const p = R[i], o = R[i - 1], e = (x - p[0]) * u + (z - p[1]) * w; if (d > 0 && e <= 0 && d - e > .9) { const t = d / (d - e), r = (o[0] + (p[0] - o[0]) * t - x) * -w + (o[1] + (p[1] - o[1]) * t - z) * u; if (r > -5 && r < 7.5) { m = (i - 1 + t) * 1.5; b = q; } break; } d = e; }
    }
    return b && { q: b, f: m, rot: signalRed(b[4], T) && P.v * P.v / 6 < m };
  }
  halt(A = this.rot(45)) {
    const { P } = this.w, hl = P.fz.hl || 0, bis = d => Math.sqrt(4.4 * Math.max(0, d)); if (A?.rot && A.f < 45) { if (P.v < .5 && A.f < (P.fz.kfz ? 12 : 30)) P.stuck = 0; /* auch in der Schlange vor Rot */ return bis(A.f - 1.6); }
    const S = REG.ready && !this.w.city.imTunnel(P) && REG.vor(P.x, P.z, P.yaw, 40); if (!S) { this.warte = 0; return 99; } const { o } = S, f = S.f - hl - (o.art == 3 ? 6 : 1);
    if (o.art == 2 && this.stand != o) return Math.max(bis(f), f > .3 ? .8 : 0); if (f < 12 && f > -1.5 && this.quer(o) && (this.warte || 0) < 8) { if (P.v < .5) this.warte = (this.warte || 0) + 1 / 60; return bis(f); } return Math.hypot(o.art == 3 ? 6 : 4.2, bis(f));
  }
  // Festgefahren: erst im Schritttempo am Hindernis vorbei, sonst weiter vorn an freier Stelle fortsetzen. Hinter anderen Autos warten
  raus(at, X, dt) {
    const { P } = this.w; if (!P.fz.kfz) { if (P.stuck < 7 || P.stuck < 12 && P.v > .4 || P.stuck < 15 && this.w.movers().some(m => m.r < .5 && h(m.x - P.x, m.z - P.z) < 2.2) || P.stuck < 75 && this.bahnVorn() || P.stuck < 45 && this.davor() || P.stuck < 24 && this.w.autos().some(a => h(a.x - P.x, a.z - P.z) < 8)) return null; const c = this.w.city, zu = c.imTunnel(P) ? p => c.raw(...p) == 255 : p => this.w.blocked(...p); for (const o of P.stuck > 16 ? [0, 1.5, -1.5, 3, -3, 5, -5] : [0]) for (let s = o ? 2 : 7; s < 40; s += 3) { const p = at(X + s, o); if (!zu(p) && !this.w.movers().some(m => h(m.x - p[0], m.z - p[1]) < m.r + 1)) return [...p, P.yaw]; } P.stuck -= 3; return null; } const R = this.w.weg_(); if (!R) return this.vorbei = null;
    const sx = -Math.sin(P.yaw), sz = -Math.cos(P.yaw), stau = this.w.autos().some(a => { const u = a.x - P.x, w = a.z - P.z, f = u * sx + w * sz; return f > 0 && f < 11 && Math.abs(-u * sz + w * sx) < 1.8 && a.hx * sx + a.hz * sz > -.5; }) || this.w.movers().some(m => m.r == 1.25 && (m.x - P.x) * sx + (m.z - P.z) * sz > 0 && h(m.x - P.x, m.z - P.z) < 9 && Math.abs(-(m.x - P.x) * sz + (m.z - P.z) * sx) < 2.4) /* Bahn */, L = s => this.linie(R, s);
    if (P.stuck > (stau ? 40 : 4) && !this.vorbei && !(Math.abs(X - (this.nix ?? -99)) < 9)) for (const rand of P.stuck > 6 ? [false, true] : [false]) for (const o of this.vorbei ? [] : [0, -.5, .4, -1, -1.6, .9, -2.3, -3]) { let frei = true; for (let s = 1; s < 9 && frei; s += 1) { const p = at(X + s, L(X + s) + o), q = at(X + s + 1.5, L(X + s + 1.5) + o); frei = this.passt(p[0], p[1], Math.atan2(p[0] - q[0], p[1] - q[1]), .3, rand); } if (frei) { this.vorbei = { o, bis: X + 8, t: 0 }; break; } }
    if (!this.vorbei && P.stuck > 8 && !(Math.abs(X - (this.engX ?? -99)) < 12) && !this.w.movers().some(m => m.r > .5 && h(m.x - P.x, m.z - P.z) < 8)) this.vorbei = { o: 0, bis: X + 9, t: 0, eng: 1 }, this.engX = X;
    const V = this.vorbei; if (V) { V.t += dt; const O = s => V.eng ? 0 : L(s) + V.o, p = at(X + 1.5, O(X + 1.5)), q = at(X + 4, O(X + 4)), u = p[0] - P.x, w = p[1] - P.z, l = h(u, w) || 1, k = Math.min(1, 1.5 * dt / l), a = Math.atan2(p[0] - q[0], p[1] - q[1]) - P.yaw, y = P.yaw + klemm(Math.atan2(Math.sin(a), Math.cos(a)), -.7 * dt, .7 * dt), x = P.x + u * k, z = P.z + w * k; P.dl = V.eng ? 0 : V.o; P.v = 0; if (X > V.bis || V.t > 14 || X < V.bis - 14) { this.vorbei = null; P.stuck = V.t > 14 ? 9 : 0; if (V.t > 14) this.nix = X; } else if (this.passt(x, z, y, .45) || V.zu > .6 && this.passt(x, z, y, .45, true) || V.eng && this.w.city.rawP(P, x, z) != 255 && !this.w.movers().some(m => m.r > .5 ? h(m.x - x, m.z - z) < m.r + 2.6 : Math.abs((m.x - x) * sx + (m.z - z) * sz) < (P.fz.hl || .3) + 1 && Math.abs((m.x - x) * sz - (m.z - z) * sx) < 1.05)) { this.aus = -5; P.x = x; P.z = z; P.yaw = y; P.stuck = 5; } else if ((V.zu = (V.zu || 0) + dt) > 3) { this.vorbei = null; this.nix = X; } return null; }
    const kreis = this.zr?.n > 1; if (kreis) this.zr = null; /* zweimal an derselben Stelle zurückgesetzt: dort kommt das Fahrzeug nicht durch */ if (!kreis && P.stuck < (stau ? 75 : this.w.autos().some(a => { const u = a.x - P.x, w = a.z - P.z, f = u * sx + w * sz; return f > 0 && f < 13 && Math.abs(-u * sz + w * sx) < 3; }) ? 30 : 14)) return null; /* Gegenverkehr setzt gerade zurück */ for (let s = 7; s < 45; s += 3) for (const o of [this.spur(this.w.weg_(), X + s), .4, 0]) { const p = at(X + s, o), q = at(X + s + 2, o), y = Math.atan2(p[0] - q[0], p[1] - q[1]); if (this.passt(p[0], p[1], y)) return [...p, y]; } P.stuck -= 3; return null;
  }
  // Der Weg führt nach hinten: anhalten und auf der Stelle drehen, dabei auf die eigene Spur rücken
  wende(dt, at, X, e) {
    const { P, city } = this.w, Z = this.wz; let D = this.dreh; if (!D) { if (Math.abs(e) < 1.9 || Z?.n > 1 && Z.R == this.w.weg_() && h(Z.x - P.x, Z.z - P.z) < 30 && this.zeit < Z.t + 25) return false; /* hier schon zweimal gedreht: nicht im Kreis */ D = this.dreh = { t: 0 }; }
    D.t += dt; this.vorbei = null; P.stuck = P.steer = this.aus = 0; if (P.v > .5 && D.x == null) { const v = Math.max(0, P.v - 7 * dt), x = P.x - Math.sin(P.yaw) * v * dt, z = P.z - Math.cos(P.yaw) * v * dt; P.v = v; if (this.haus(x, z, P.yaw) || this.w.movers().some(m => h(m.x - x, m.z - z) < m.r + 1.4)) P.v = 0; else { P.x = x; P.z = z; P.y = city.ride(x, z, P.y); } return .1; } P.v = 0;
    if (D.x == null) { let s = X; for (let q = X; q < X + 9; q += 1.5) { const p = at(q), r = at(q + 1.4); if (Math.cos(Math.atan2(p[0] - r[0], p[1] - r[1]) - P.yaw) < -.3) { s = q + 1; break; } } const p = at(s), q = at(s + 4); D.x = p[0]; D.z = p[1]; D.y = Math.atan2(p[0] - q[0], p[1] - q[1]); D.s = s + 1; } /* Ziel einmal festlegen, sonst wandert es beim Drehen mit */
    const u = D.x - P.x, w = D.z - P.z, l = h(u, w), a = Math.atan2(Math.sin(D.y - P.yaw), Math.cos(D.y - P.yaw)), k = Math.min(1, 2.5 * dt / (l || 1)), x = P.x + u * k, z = P.z + w * k; P.yaw += klemm(a, -1.7 * dt, 1.7 * dt); const zu = city.rawP(P, x, z) == 255; if (!zu) { P.x = x; P.z = z; P.y = city.ride(x, z, P.y); }
    if (Math.abs(a) < .08 && (l < .5 || zu) || l > 14 || D.t > 9) { this.dreh = null; this.wz = { n: Z && Z.R == this.w.weg_() && h(Z.x - P.x, Z.z - P.z) < 30 && this.zeit < Z.t + 25 ? Z.n + 1 : 1, x: P.x, z: P.z, t: this.zeit, R: this.w.weg_() }; return l < 14 ? D.s : 0; } return .1;
  }
  // Steht oder fährt eine Straßenbahn vor oder neben dem Rad?
  bahnVorn() { const { P } = this.w, sx = -Math.sin(P.yaw), sz = -Math.cos(P.yaw); return this.w.movers().some(m => m.r == 1.25 && (m.x - P.x) * sx + (m.z - P.z) * sz > -1.5 && h(m.x - P.x, m.z - P.z) < 9); }
  // Steht oder fährt gleich vor dem Rad ein Auto oder Bus in gleicher Richtung?
  davor() { const { P, autos } = this.w, sx = -Math.sin(P.yaw), sz = -Math.cos(P.yaw); return autos().some(a => { const u = a.x - P.x, w = a.z - P.z, f = u * sx + w * sz - a.C.L / 2; return f > -a.C.L && f < 6 && Math.abs(-u * sz + w * sx) < 2.6 && a.hx * sx + a.hz * sz > .4; }); }
  // Gegenverkehr in den nächsten 45 m oder ein Fahrzeug voraus: Rad bleibt rechts
  rechts(gegen) { const { P, autos } = this.w, sx = -Math.sin(P.yaw), sz = -Math.cos(P.yaw); return autos().some(a => { const u = a.x - P.x, w = a.z - P.z, f = u * sx + w * sz, c = a.hx * sx + a.hz * sz; return Math.abs(-u * sz + w * sx) < 7 && (c < -.3 && f > -4 && f < 45 && (a.v > .3 || gegen && f < 14) || !gegen && c > .4 && f > 0 && f < 14); }); }
  // Spur des Autos an der Stelle s des Weges, Sprünge zwischen zwei Straßenstücken über rund 8 m verteilt. Enge Stellen (feine Lage) bleiben, wie sie sind
  linie(r, s) { const p = r.pts; if (!r.sl) r.sl = p.map((q, i) => { if (p[i - 1] && q[2] - p[i - 1][2] < 2.5 || p[i + 1] && p[i + 1][2] - q[2] < 2.5) return q[4]; let a = 0, b = 0; for (let j = i; j >= 0 && q[2] - p[j][2] < 8; j--) { const g = 9 - (q[2] - p[j][2]); a += g * p[j][4]; b += g; } for (let j = i + 1; j < p.length && p[j][2] - q[2] < 8; j++) { const g = 9 - (p[j][2] - q[2]); a += g * p[j][4]; b += g; } return a / b; });
    let a = 0, b = p.length - 1; while (b - a > 1) { const m = a + b >> 1; if (p[m][2] <= s) a = m; else b = m; } return r.sl[a] + (r.sl[b] - r.sl[a]) * klemm((s - p[a][2]) / (p[b][2] - p[a][2] || 1), 0, 1); }
  spur(r, X) { if (!r.kfz) { for (const p of r.pts) if (p[3] && p[2] > X - 14 && p[2] < X + 4) return 0; return .9; } /* wo geschoben wird, in der Mitte bleiben, Treppen sind schmal */ let i = 0; while (i < r.pts.length - 1 && r.pts[i][2] < X) i++; return r.pts[i][4]; }
  tempo(r, X) { // so schnell, dass die nächsten Kurven passen
    const { P } = this.w, F = P.fz, p = r.pts; let v = F.tempo, i = 0; while (i < p.length - 2 && p[i + 1][2] < X) i++; if (r.kfz) v = Math.min(v, p[i][5]); const von = i, W = k => Math.atan2(p[k + 1][0] - p[k][0], p[k + 1][1] - p[k][1]);
    for (let k = von; k < p.length - 2 && p[k][2] < X + 45; k++) { let j = k + 1; while (j < p.length - 2 && p[j][2] < p[k][2] + 7) j++; const a = W(k), b = W(j), w = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))); if (w < .12) continue; const R = Math.max(4, p[j][2] - p[k][2]) / w, kv = Math.max(2.8, Math.sqrt((F.kfz ? 2.6 : 3.2) * R)), d = Math.max(0, p[k][2] - X - 3); v = Math.min(v, Math.sqrt(kv * kv + 2 * 2.6 * d)); }
    return v;
  }
}
/* ---------- Auswahl ---------- */
const BILD = { // Seitenansichten, vorn ist links
  fuss: '<circle cx="22" cy="4.500" r="2.600"/><path d="M23 9l1.500 8M23 9.500l-5 3-1.500 4M23.500 10l4.500 4 3.500-.5M24.500 17l-4 4-.5 5.500M24.500 17l4 4.500 4 4"/>',
  rad: '<circle cx="11" cy="20" r="6.5"/><circle cx="37" cy="20" r="6.5"/><path d="M11 20l6-12h13l7 12M17 11l7 9h-1l7-10M24 20h13M14 5h5l-2 5M27 6.5h6"/>',
  ebike: '<circle cx="11" cy="20" r="6.5"/><circle cx="37" cy="20" r="6.5"/><path d="M11 20l6-12h13l7 12M24 20h13M24 20l6-10M14 5h5l-2 5M27 6.5h6"/><path d="M18.5 11.5l5 7" stroke-width="5"/><path d="M42 2l-3 5h4l-3 5"/>',
  sped: '<circle cx="11" cy="20" r="6.5"/><circle cx="37" cy="20" r="6.5"/><path d="M11 20l6-12h13l7 12M24 20h13M24 20l6-10M14 5h5l-2 5M27 6.5h6"/><path d="M18.5 11.5l5 7" stroke-width="5"/><path d="M41 8h6v6h-6z"/>',
  scooter: '<circle cx="11" cy="23" r="3.5"/><circle cx="38" cy="23" r="3.5"/><path d="M11 23l4-20M12 3h7M13.5 19.5l3 2.5h18M34 18.5q6-1 7.500 3"/>',
  roller: '<circle cx="10" cy="21.500" r="5"/><circle cx="37" cy="21.500" r="5"/><path d="M10 21l5-17M12 4h7M14 8q4 5 4 12h9q1-7 6-8h10l1 6M26 9.500h17"/>',
  auto: '<circle cx="12" cy="21" r="4.500"/><circle cx="36" cy="21" r="4.500"/><path d="M7 21H3v-6q1-3 9-4 5-6 10-6h9q7 0 11 7 3 1 3 4v5h-4M17 21h14M13 11.500h27M26 5v6.500"/>',
  drohne: '<path d="M3 7h14M31 7h14M10 7v5l8 3M38 7v5l-8 3M17 13h14l3 5H14zM15 18l-3 6M33 18l3 6"/><circle cx="24" cy="21.500" r="2.500"/>'
};
export const bild = id => `<svg viewBox="0 0 48 28" aria-hidden="true">${BILD[id]}</svg>`;
export function auswahl(ziel, nimm) { ziel.replaceChildren(...Object.values(ART).map(F => { const b = document.createElement('button'); b.dataset.fz = F.id; b.innerHTML = `${bild(F.id)}<span><b>${F.name}</b><i>${F.kmh}</i><em>${F.text}</em></span>`; b.onclick = () => nimm(F.id); return b; })); }
/* ---------- Anzeige neben dem Tempo: Limit oder Vorfahrtzeichen ---------- */
const DREI = '<path d="M16 28L2.5 4.5h27z" fill="#fff" stroke="#c1121c" stroke-width="4" stroke-linejoin="round"/>', ZEICHEN = ['', DREI, '<path d="M10.2 2h11.6L30 10.2v11.6L21.8 30H10.2L2 21.8V10.2z" fill="#c1121c" stroke="#fff"/><text x="16" y="19.6" text-anchor="middle" font-size="9.5" font-weight="700" font-family="system-ui,sans-serif" style="fill:#fff;stroke:none">STOP</text>', '<path d="M16 4L2.5 27.5h27z" fill="#fff" stroke="#c1121c" stroke-width="3.6" stroke-linejoin="round"/><path d="M12.5 15l7 9M19.5 15l-7 9" stroke="#111" stroke-width="2.6"/>'], NAME = ['', 'Vorfahrt achten', 'Stoppschild', 'Rechts vor Links'];
export function anzeige(t, limit, vz) { const k = vz ? 'v' + vz : limit || 0; if (t.k === k) return; t.k = k; t.hidden = !k; t.className = vz ? 'vz' : ''; if (vz) t.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${ZEICHEN[vz]}</svg>`; else t.textContent = limit || ''; t.setAttribute('role', 'img'); t.setAttribute('aria-label', vz ? NAME[vz] : 'Tempolimit ' + limit); }
