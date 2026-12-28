// Umsicht der Menschen: Kommt eine Bahn oder ein Auto, bevor ich drüben bin? Dazu Gleise in der Nähe und wie viel zu welcher Stunde los ist.
// Benutzt von leben.js (Plätze), traffic.js und vorfahrt.js (Gehwege) und haltestellen.js
const { max, min, hypot, sin, cos, atan2, abs } = Math, o = {};

/* ---------- Tagesgang ---------- */
// Wege je Stunde in Prozent des Tages, 0 bis 23 Uhr. Summen der Zeitfenster gemessen (Mobilität in Deutschland 2023, Regionalbericht Hessen, Abbildung 21, Montag bis Freitag und Wochenende),
// die Verteilung auf die einzelnen Stunden im Fenster ist geschätzt. Kein Zählwert aus Darmstadt.
const WERK = [.25, .1, .08, .1, .22, 1.5, 4, 7.5, 6.8, 5.2, 5.2, 5.6, 6.2, 7.2, 7.5, 8.3, 8.7, 8.4, 6.9, 4, 2.4, 1.6, .8, .45];
const ENDE = [.5, .25, .15, .1, .1, .4, .8, 1.8, 5, 7, 8.2, 8.5, 8.3, 8.3, 8.3, 8.4, 8, 7.5, 6.5, 4, 2.9, 2.1, 1.1, .8], SPITZE = 8.7;
const werktag = () => { const d = new Date().getDay(); return d === 0 ? 5 : d === 6 ? 4 : 0; };
/** Anteil der Menschen an der vollsten Stunde, 0 bis 1. art: Tag wie im Fahrplan (0 bis 3 Werktag, 4 Samstag, 5 Sonn und Feiertag) */
export function betrieb(h, art = werktag()) { const T = art > 3 ? ENDE : WERK, u = (((h ?? 13) - .5) % 24 + 24) % 24, i = Math.floor(u), f = u - i; return min(1, (T[i] * (1 - f) + T[(i + 1) % 24] * f) / SPITZE); }
/** Plätze und Fußgängerzone: sonntags sind die Läden zu, 0,6 ist geschätzt */
export const platzBetrieb = (h, art = werktag()) => betrieb(h, art) * (art === 5 ? .6 : 1);

/* ---------- Drehen und Gehen ---------- */
const winkel = a => atan2(sin(a), cos(a));
/** Ein Schritt nach vorn: Die Person dreht sich zum Ziel (Winkel w) und geht immer in Blickrichtung, nie rückwärts oder seitlich. p.r Blick, p.v Tempo, soll gewünschtes Tempo. Beim Umkehren ein enger Bogen. */
export function gehe(p, w, soll, dt) {
  const q = winkel(w - p.r), m = p.v < .7 ? 3.6 : 2.6; if (soll > .05 || abs(q) < 1) p.r = winkel(p.r + max(-m * dt, min(m * dt, q * (1 - Math.exp(-dt * 7)))));
  const c = cos(q); if (soll > 0) soll = min(soll, max(.28, soll * c * abs(c))); p.v += (soll - p.v) * (1 - Math.exp(-dt * (soll < p.v ? 6 : 3.5))); if (p.v < .02) p.v = 0; return p.v * dt;
}

/* ---------- Bahn und Autos ---------- */
const strecke = (x, z, X, Z, dx, dz, len) => { const u = X - x, w = Z - z, t = max(0, min(len, u * dx + w * dz)); return [hypot(u - dx * t, w - dz * t), t]; };
/** Fährt in den nächsten t Sekunden eine Bahn über die Strecke von x, z in Richtung dx, dz, oder steht sie darauf? */
export function bahnKommt(bahnen, x, z, dx, dz, len, t) {
  for (const b of bahnen) {
    if (!b.J?.length || abs(b.x - x) > 190 || abs(b.z - z) > 190) continue;
    for (let i = 0; i < b.J.length; i++) { const p = b.J[i], q = b.J[i + 1] || p; for (let k = 0; k < 1; k += .34) if (strecke(x, z, p[0] + (q[0] - p[0]) * k, p[2] + (q[2] - p[2]) * k, dx, dz, len)[0] < 1.8) return true; }
    let D = b.halt > 0 ? .5 * max(0, t - b.halt) ** 2 : b.v * t + (b.v > .3 ? .3 * t * t : 0); if (!(b.halt > 0)) { const h = b.l.halt?.[b.h]; if (h && h[0] > b.s) D = min(D, h[0] - b.s + .5); } // vor der nächsten Haltestelle hält sie
    for (let d = 0; d < D; d += 1.8) { b.l.at(min(b.s + d, b.l.L), o); if (strecke(x, z, o.x, o.z, dx, dz, len)[0] < 1.9) return true; }
  } return false;
}
/** Kommt ein Auto, Bus oder Rad so, dass man ihm auf der Strecke im Weg wäre? v Gehtempo. Wer steht, zählt nur, wenn er genau im Weg steht, wer vor Rot hält, nicht. */
export function autoKommt(listen, x, z, dx, dz, len, v) {
  const t = len / v + 1.5; for (const l of listen) for (const c of l) {
    if (c.dead || !c.T || abs(c.x - x) > 110 || abs(c.z - z) > 110) continue; const h = c.C.L / 2, D = min(c.v * t, (c.rot ?? 1e9) < 1e8 ? max(0, c.rot) : 1e9) + h, br = c.C.W / 2 + .8, hinten = h + (c.g ? 7 : 0);
    if (c.v < .6) { for (let d = -hinten; d <= h; d += 1.2) if (strecke(x, z, c.x + c.hx * d, c.z + c.hz * d, dx, dz, len)[0] < br - .4) return true; continue; }
    for (let d = -h; d < D; d += 1.5) { const s = c.s + d; if (s > c.T.L) break; c.T.at(max(0, s), o); const [q, u] = strecke(x, z, o.x, o.z, dx, dz, len); if (q < br && (d - h) / c.v < u / v + 1.6 && (d + hinten) / c.v > u / v - 1) return true; }
  } return false;
}

/* ---------- Gleise neben Gehwegen ---------- */
/** Abstand zur Mitte des nächsten Gleises, höchstens 9 m. S: Strecke aus tram_strecke.js */
export function gleisAbstand(S, x, z) {
  let b = 9; if (!S?.kachel) return b; const G = 250, k = v => Math.floor(v / G); for (let i = k(x - 9); i <= k(x + 9); i++) for (let j = k(z - 9); j <= k(z + 9); j++) { const c = S.kachel.get(i + ',' + j); if (!c) continue;
    for (const [w, von, bis] of c.w) { const p = w.p; for (let n = von; n < bis; n++) { const a = p[n * 2], e = p[n * 2 + 1], u = p[n * 2 + 2] - a, v = p[n * 2 + 3] - e; if ((x < a - 9 && x < a + u - 9) || (x > a + 9 && x > a + u + 9) || (z < e - 9 && z < e + v - 9) || (z > e + 9 && z > e + v + 9)) continue; const t = max(0, min(1, ((x - a) * u + (z - e) * v) / (u * u + v * v || 1))), d = hypot(a + u * t - x, e + v * t - z); if (d < b) b = d; } } }
  return b;
}
const FREI = 1.55; // so weit von der Gleismitte streift die Bahn niemanden
/** Beginnt vor der Person ein Gleis? Liefert die Länge bis hinter das letzte Gleis, 0 wenn keines kommt, -1 wenn sie schon darauf steht */
export function gleisVor(S, x, z, dx, dz) {
  if (gleisAbstand(S, x, z) < FREI) return -1; if (gleisAbstand(S, x + dx * 1.3, z + dz * 1.3) >= FREI) return 0; let len = 1.3; for (let s = 1.9; s < 18; s += .6) { if (gleisAbstand(S, x + dx * s, z + dz * s) < FREI) len = s + .6; else if (s - len > 2.2) break; } return len;
}
