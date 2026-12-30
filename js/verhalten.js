// Verhalten von Verkehr und Menschen: Temperament, Ziele, Ausweichen, Rücksicht. Läuft ganz im Browser, kein Dienst im Netz.
// Benutzt von traffic.js (Autos, Räder, Gehwege), vorfahrt.js (Lücken) und leben.js (Plätze). Alle Werte sind geschätzt, nichts davon ist in Darmstadt gezählt.
const { min, max, hypot, sin, cos, atan2, abs, sign } = Math, rnd = Math.random;
const glocke = () => (rnd() + rnd() + rnd()) / 1.5 - 1; // -1 bis 1, meist nahe 0

/* ---------- Temperament ---------- */
/** Fahrweise, bleibt einem Fahrzeug für immer. tempo: Anteil am üblichen Tempo (nie über dem Limit), ab: Abstand in Sekunden, an: Beschleunigung, re: Reaktion beim Losfahren in Sekunden, lu: so viel mehr Lücke braucht jemand, nett: lässt Leute am Rand hinüber */
export function fahrer(a) {
  const e = a.bus || a.breit ? glocke() * .4 - .2 : glocke(); // -1 gemütlich, 1 flott
  return { e, tempo: min(1.06, 1 + e * .1), ab: 1.35 - e * .35, an: 1 + e * .25, re: a.rad ? .3 + rnd() * .4 : .7 - e * .25 + rnd() * .4, lu: -e * .4, nett: !a.bus && rnd() < .65 - e * .25 };
}
/** Wer zu Fuß unterwegs ist: Tempo in m/s, wie oft jemand stehen bleibt (je Sekunde), wie lange jemand vor der Straße schaut. los: wie viel gerade los ist, zu Stoßzeiten haben es mehr Leute eilig */
export function gaenger(los = .5) {
  const q = rnd(), eil = .1 + .16 * los; if (q < eil) return { art: 'eilig', vm: 1.6 + rnd() * .3, halt: 0, schau: .25 };
  if (q > .9) return { art: 'alt', vm: .72 + rnd() * .22, halt: .008, schau: 1.3 }; if (q > .66) return { art: 'bummeln', vm: .88 + rnd() * .22, halt: .022, schau: .8 };
  return { art: 'normal', vm: 1.18 + rnd() * .3, halt: .004, schau: .55 };
}

/* ---------- Ziele ---------- */
/** Fernes Ziel in Metern um die eigene Stelle. Danach wählt man an jeder Ecke den Weg, statt zu würfeln */
export const fernziel = (x, z, von, bis) => { const w = rnd() * 6.283, d = von + rnd() * (bis - von); return [x + sin(w) * d, z + cos(w) * d]; };
/** -1 bis 1: führt die Richtung dx, dz von x, z aus zum Ziel? */
export function hin(Z, x, z, dx, dz) { const u = Z[0] - x, w = Z[1] - z, l = hypot(u, w) || 1; return (u * dx + w * dz) / l; }

/* ---------- Ausweichen ---------- */
const N = { seit: 0, langsam: 1 };
export const ausNeu = () => { N.seit = 0; N.langsam = 1; return N; };
/** Vorausschauend: Wo sind wir uns in den nächsten 3 s am nächsten? u, w: Lage des anderen, p, q: sein Tempo, dx, dz: eigene Richtung, v: eigenes Tempo, r: Platzbedarf. Frontal weichen beide nach rechts aus. Sammelt in ausNeu(): seit rechts positiv */
export function aus(u, w, p, q, dx, dz, v, r = .8) {
  const vorn = u * dx + w * dz; if (vorn < -.15) return; const P = p - dx * v, Q = q - dz * v, vv = P * P + Q * Q, t = vv < .01 ? 0 : max(0, -(u * P + w * Q) / vv); if (t > 3) return;
  const X = u + P * t, Z = w + Q * t, D = hypot(X, Z); if (D > r) return; const s = -X * dz + Z * dx, k = (1 - D / r * .7) * (1 - t / 3.4);
  N.seit += (abs(s) < .22 ? 1 : -sign(s)) * k * 1.3; if (t < .9 && D < .5 && vorn > .1) N.langsam = min(N.langsam, .35 + t * .6);
}
/** Kommt die Person mit Rad, Roller oder Auto auf einen zu? Liefert die Seite weg von ihrer Bahn als Richtung [x, z, Sekunden bis dahin] oder null. Je schneller sie ist, desto früher */
const F = [0, 0, 0];
export function platzDa(P, x, z, r = .9) {
  const v = P.v || 0; if (abs(v) < 1.8 || P.luft > 3) return null; const hx = -sin(P.yaw) * sign(v), hz = -cos(P.yaw) * sign(v), u = x - P.x, w = z - P.z, f = u * hx + w * hz; if (f < 0 || f > abs(v) * 2.4 + 1.5) return null;
  const s = -u * hz + w * hx, b = (P.fz?.r || .5) + r; if (abs(s) > b) return null; const m = s >= 0 ? 1 : -1; F[0] = -hz * m; F[1] = hx * m; F[2] = f / abs(v); return F;
}
/** Beim Warten am Straßenrand abwechselnd nach links und rechts schauen */
export const schaut = (t, ph) => .55 * max(-1, min(1, 2.2 * sin(t * 1.25 + ph * 6.3)));

/* ---------- Rücksicht am Steuer ---------- */
/** Leute am Fahrbahnrand: dichter Verkehr oder Wohnstraße, jemand wartet schon länger, dann hält eine freundliche Person an. Liefert den Abstand bis zum Halt oder null. Sonst vom Gas, wenn jemand dicht am Rand geht (a.sacht) */
export function ruecksicht(a, leute, front, look, ro) {
  a.sacht = 0; let best = null; if (a.dank && a.dkT > 9) { a.dank = null; a.nettBis = 25; } /* wer nicht geht, hält den Verkehr nicht ewig auf */
  for (const m of leute) {
    const u = m.x - a.x, w = m.z - a.z, f = u * a.hx + w * a.hz - front; if (f < .5 || f > max(18, look)) continue; const q = -u * a.hz + w * a.hx, s = abs(q - ro), h = -m.hx * a.hz + m.hz * a.hx; // q: rechts positiv, h: geht nach rechts
    if (s < a.C.W / 2 + 1.3 && f > 3 && (!a.sacht || f < a.sacht)) a.sacht = f;
    if (!a.ch.nett || a.rad || !(m.wz > (a.v < 3 ? .8 : 1.6)) || !m.wart || m.ampel || q * h > 0 || abs(h) < .6 || abs(q) > 6.5 || f < 3 || a.v * a.v / 5 > f - 2.6 || a.v > 9 || a.nettBis > 0) continue;
    if (best === null || f < best) { best = f; a.dank = m; a.dkT = 0; }
  }
  if (a.dank) { const m = a.dank, u = m.x - a.x, w = m.z - a.z, f = u * a.hx + w * a.hz - front, q = -u * a.hz + w * a.hx, h = -m.hx * a.hz + m.hz * a.hx; if (f < .3 || q * h > 0 && abs(q) > a.C.W / 2 + .7 || abs(q) > 8) { a.dank = null; return null; } return max(0, f - 2.6); }
  return null;
}
