// Modus Üben: Verkehrsübungen für Kinder. Wird erst beim Öffnen geladen, speichert nichts und ruft nichts aus dem Netz ab.
// Ablauf der Übungen nach dem Leitfaden zur Radfahrausbildung (Rheinland Pfalz) und der StVO, Orte und Herkunft siehe WO.
import * as THREE from 'three';
import { SIGNALS, signalRed, CARS, tint } from './street.js';

const $ = i => document.getElementById(i), PI = Math.PI, clamp = THREE.MathUtils.clamp, hyp = Math.hypot;
export const winkel = a => Math.atan2(Math.sin(a), Math.cos(a));
const V_MAX = 5; // m/s, Übungstempo rund 18 km/h
const KASTEN = { L: 5.93, W: 2.02, H: 2.52, FO: 1, WB: 3.64, r: .345 }, MUELL = { L: 9.6, W: 2.5, H: 3.45, FO: 1.4, WB: 4.9, r: .5 };

/* ---------- Linien ---------- */
export class Linie { // Punkte [x,z], q ist der Abstand quer dazu, rechts positiv
  constructor(P) { this.P = P; this.S = [0]; for (let i = 1; i < P.length; i++) this.S.push(this.S[i - 1] + hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); this.L = this.S[P.length - 1]; }
  bei(s, q = 0) {
    let i = 0; while (i < this.P.length - 2 && this.S[i + 1] < s) i++;
    const a = this.P[i], b = this.P[i + 1], l = this.S[i + 1] - this.S[i] || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, t = s - this.S[i];
    return { x: a[0] + dx * t - dz * q, z: a[1] + dz * t + dx * q, dx, dz };
  }
  ort(x, z) {
    let o = null, d0 = 1e9;
    for (let i = 0; i < this.P.length - 1; i++) {
      const a = this.P[i], b = this.P[i + 1], l = this.S[i + 1] - this.S[i] || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, u = x - a[0], w = z - a[1];
      const t = u * dx + w * dz, c = clamp(t, 0, l), d = hyp(u - dx * c, w - dz * c), frei = i === 0 && t < 0 || i === this.P.length - 2 && t > l ? t : c;
      if (d < d0) { d0 = d; o = { s: this.S[i] + frei, q: -u * dz + w * dx, d }; }
    }
    return o;
  }
}
export const rund = (P, r = 5) => { // Ecken eines Weges ausrunden
  const O = [P[0]];
  for (let i = 1; i < P.length - 1; i++) {
    const [a, b, c] = [P[i - 1], P[i], P[i + 1]], la = hyp(a[0] - b[0], a[1] - b[1]), lc = hyp(c[0] - b[0], c[1] - b[1]), k = Math.min(r, la * .49, lc * .49);
    const p = [b[0] + (a[0] - b[0]) / la * k, b[1] + (a[1] - b[1]) / la * k], q = [b[0] + (c[0] - b[0]) / lc * k, b[1] + (c[1] - b[1]) / lc * k];
    for (let j = 0; j <= 8; j++) { const t = j / 8, u = 1 - t; O.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]); }
  }
  O.push(P[P.length - 1]); return O;
};
const mal = P => [...P].reverse();

/* ---------- Orte ----------
   Achsen aus dem Straßennetz (OpenStreetMap), Ränder misst quer() im Raster der Simulation. So passen die Übungen auch nach einem Umbau der Fahrbahn. */
const PRAELAT = [[166, 1894.5], [167, 1964.5], [167.9, 2022.3], [168.5, 2155]];
// Traubenweg nach Westen, Rabenaustraße von Norden (Einbahnstraße in die Kreuzung hinein) und von Süden, Mitte (-2191.3, -65.8)
const TRAUBEN = [[-2048.9, -59.6], [-2119.4, -62.7], [-2146.9, -63.8], [-2191.3, -65.8], [-2274.7, -70.4], [-2357.1, -74.2]], RABEN_N = [[-2221.6, -205.1], [-2205.3, -130.2], [-2195.7, -86.1], [-2191.6, -67], [-2191.9, -58], [-2187.1, -33.2], [-2178.8, 6.4]], RABEN_S = [[-2176.2, 5.8], [-2184.5, -33.7], [-2188.6, -56], [-2191.3, -67.6], [-2274.8, -72.1], [-2357.2, -75.9]];
// Haifischzähne (Zeichen 342) dort, gemessen: Mitte einer Dreiergruppe, Breite, Richtung der Spitzen. Lage aus Luftbild und Fotos von 2025
const ZAEHNE = [[-2197.15, -70.8, 2.5, 0, -1], [-2193, -70.8, 2.8, 0, -1], [-2183.25, -65.8, 3.5, 1, 0], [-2191.35, -59.6, 2.5, 0, 1], [-2188.4, -59.6, 2.8, 0, 1]];
const LANDSKRON = [[228.4, 2153.4], [168.5, 2155], [121.8, 2155.4], [110.4, 2155.6], [52.5, 2157.1], [37.6, 2157.8], [-26, 2158.7]];
// Kreisverkehr Klappacher Straße und Jahnstraße, Arme zur Mitte hin. Pankratiusstraße nach Süden, Liebfrauenstraße nach Osten
const KREIS = [258.1, 1460.2], JAHN_W = [[156.6, 1475.3], [243.5, 1462.2], [251.9, 1461]], JAHN_O = [[349, 1474.5], [272.3, 1462.3], [264.3, 1461]], PANKRAT = [[613.1, -1121.2], [605.9, -1087.9], [602.8, -1074.8], [591.5, -1032.4], [590.8, -1028.6], [582.1, -981.7]], LIEB = [[437.8, -1032.1], [590.8, -1028.6], [646.3, -1025.1], [659.1, -1025]];
// Maulbeerallee von Westen über die Bahn
const MAULBEER = [[1049, -2774], [1063, -2772], [1080, -2767], [1092, -2761], [1101, -2753], [1107, -2748], [1110, -2745], [1113, -2743], [1116, -2741], [1119, -2741], [1124, -2742], [1130, -2747], [1139, -2756]];
const bogen = (r, a, b) => Array.from({ length: 9 }, (_, i) => { const w = (a + (b - a) * i / 8) * PI / 180; return [KREIS[0] + r * Math.cos(w), KREIS[1] + r * Math.sin(w)]; }); // Grad: 180 Westen, 90 Süden, 0 Osten, 270 Norden. Gefahren wird abwärts
const WO = {
  kreis: 'Kreisverkehr Klappacher Straße und Jahnstraße in Bessungen. Lage und Zebrastreifen am Luftbild geprüft. Im Luftbild liegen an allen vier Zufahrten Wartelinien, wer hineinfährt, muss also warten. Die Schilder Vorfahrt gewähren und Kreisverkehr sind daraus abgeleitet, ihr genauer Standort ist geschätzt.',
  stopp: 'Kreuzung Pankratiusstraße und Liebfrauenstraße im Martinsviertel. Stoppschild aus OpenStreetMap, die durchgezogene Haltlinie ist am Luftbild geprüft. Die Pankratiusstraße ist eine Fahrradstraße.',
  praelat: 'Prälat Diehl Straße in Bessungen. Lage und Breite aus Karte und Luftbild. Tempo 30 Zone aus OpenStreetMap. Geparkte Autos sind in der Übung ausgeblendet.',
  trauben: 'Kreuzung Traubenweg und Rabenaustraße in der Waldkolonie. Hier liegen Haifischzähne auf der Fahrbahn, die auf Rechts vor Links hinweisen. Sie sind im Luftbild und auf Straßenfotos von 2025 zu sehen, Vorfahrtschilder nicht. Beide Straßen gehören zur Tempo 30 Zone. Geparkte Autos sind in der Übung ausgeblendet.',
  land: 'Kreuzung Prälat Diehl Straße und Landskronstraße in Bessungen. Vorfahrtschilder aus OpenStreetMap. Das Schild Vorfahrtstraße ist auf Straßenfotos von 2025 zu sehen, die Randlinie im Luftbild.',
  bahnweg: 'Fußweg über die Bahn am Schreberweg in Kranichstein. Der Übergang und beide Gleise sind am Luftbild geprüft, die volle Schranke steht in OpenStreetMap. Lichtzeichen und die Stelle zum Warten sind abgeleitet. Schließzeiten und Züge dieser Übung sind angenommen.',
  bahnrad: 'Bahnübergang Maulbeerallee mit Halbschranken. Lage aus OpenStreetMap, Haltlinien und Schranken am Luftbild geprüft. Schließzeiten und Züge dieser Übung sind angenommen, in Wirklichkeit dauert das Warten oft länger.',
  ampel: 'Landskronstraße an der Kreuzung mit der Ludwigshöhstraße in Bessungen. Standort der Ampel aus Karte und Luftbild. Die Zeiten für Rot und Grün sind angenommen.',
};

/* ---------- Fahrzeuge, die nach Plan fahren und immer rechtzeitig halten ---------- */
class Wagen {
  constructor(u, linie, s, o = {}) {
    this.u = u; this.w = linie; this.s = s; this.q = o.q || 0; this.k = o.k || 'hatch'; this.C = o.C || CARS[this.k] || CARS.estate; if (!o.C && !CARS[this.k]) this.k = 'estate';
    this.c = tint(o.farbe || '#23405f'); this.v = 0; this.soll = 0; this.nach = null; this.halt = null; this.roll = 0; this.p = 0; this.bl = o.bl || 0; this.str = 0; this.fest = !!o.fest; this.setz();
  }
  setz() {
    const o = this.w.bei(this.s, this.q), h = this.w.bei(this.s - this.C.WB / 2, this.q), g = this.w.bei(this.s + this.C.WB / 2, this.q), H = this.u.m.ctx.heightAt, dx = g.x - h.x, dz = g.z - h.z, l = hyp(dx, dz) || 1;
    this.x = (g.x + h.x) / 2; this.z = (g.z + h.z) / 2; this.hx = dx / l; this.hz = dz / l; const yh = H(h.x, h.z), yg = H(g.x, g.z); this.y = (yh + yg) / 2; this.p = -Math.atan2(yg - yh, l); this.str = clamp(winkel(Math.atan2(o.dx, o.dz) - Math.atan2(this.hx, this.hz)), -.5, .5);
  }
  los(v = 8.3) { this.soll = v; }
  bis(s) { return s - (this.s + this.C.L / 2); } // freier Weg bis zu einer Stelle
  zeit(s) { const d = this.bis(s); return this.soll < .1 && this.v < .1 ? 99 : d < 0 ? this.s - this.C.L / 2 > s ? 99 : 0 : d / Math.max(this.v, this.soll * .8, 1); }
  vorbei(s) { return this.s - this.C.L / 2 > s; }
  update(dt) {
    if (this.fest) return;
    const P = this.u.m.w.P, vor = (P.x - this.x) * this.hx + (P.z - this.z) * this.hz - this.C.L / 2, seit = Math.abs((P.x - this.x) * this.hz - (P.z - this.z) * this.hx); let v = this.soll;
    if (!this.ueber && vor > -this.C.L * .6 && vor < 30 && seit < this.C.W / 2 + .75) v = Math.min(v, Math.sqrt(2 * 3.4 * Math.max(0, vor - 2.2))); // nie in das Kind hinein
    if (this.halt != null) v = Math.min(v, Math.sqrt(2 * 2.4 * Math.max(0, this.bis(this.halt) - .3)));
    for (const a of this.u.autos) if (a !== this && a.w === this.w && a.s > this.s) v = Math.min(v, Math.sqrt(2 * 3 * Math.max(0, a.s - this.s - (a.C.L + this.C.L) / 2 - 1.8)));
    const alt = this.v; this.v += clamp(v - this.v, -7 * dt, 1.9 * dt); if (this.v < .05 && v < .05) this.v = 0; this.br = this.v < alt - .4 * dt || !this.v && this.soll > 0 ? 1 : 0; this.nk = clamp((this.v - alt) / Math.max(dt, .001), -4, 2);
    this.s += this.v * dt; this.roll += this.v * dt; if (this.v) this.setz();
    this.aus = clamp((this.s - this.w.L) / 8, 0, .99); if (this.s > this.w.L + 8) this.weg = true;
  }
  kreise() { const n = Math.ceil(this.C.L / 1.9), r = this.C.W / 2 + .05, O = []; for (let i = 0; i < n; i++) { const d = n > 1 ? (i / (n - 1) - .5) * (this.C.L - 2 * r) : 0; O.push({ x: this.x + this.hx * d, z: this.z + this.hz * d, r }); } return O; }
}

/* ---------- Menschen, die nach Plan gehen ---------- */
class Mensch {
  constructor(u, L, s, q, o = {}) { this.u = u; this.w = L; this.s = s; this.q = q; this.v = this.soll = 0; this.tempo = o.v || 1.25; this.kind = !!o.kind; this._p = o.p; this._l = 1; this.setz(); }
  setz() { const p = this.w.bei(this.s, this.q); this.x = p.x; this.z = p.z; this.hx = p.dx; this.hz = p.dz; this.y = this.u.m.w.mods.leben.boden(p.x, p.z); }
  update(dt) { this.v += clamp(this.soll - this.v, -4 * dt, 2 * dt); this.s += this.v * dt; if (this.s > this.w.L) this.soll = this.v = 0; this.setz(); }
}

/* ---------- Züge und Schranken, die nach Plan der Übung fahren ----------
   Nutzt die Eisenbahn der Simulation (js/zug.js) mit eigener Uhr und ein oder zwei eigenen Fahrten. ende() gibt alles so zurück, wie es war. */
class Bahnplan {
  constructor(u, nr, zuege = 1) {
    const z = this.z = u.m.ctx.zug, b = this.b = z.B[nr]; this.m = u.m; this.F = z.F; this.t = 0; this.T = []; this.auf = 1e9;
    const V = this._fahrten(z, b, zuege); V.forEach(([f, s], i) => { const L = f.a.n * f.a.L / 2, an = z._wann(f, s - L), T = 21 + i * 10; this.T.push([T, T + z._wann(f, s + L + 4) - an]); V[i] = { ...f, m: 1, t0: T - an }; });
    this.plan = V; z.F = []; b.Z = []; b.zu = false; b.seit = null; b.w1 = [0, 0]; b.R.ab = 1e9; b.R.bis = -1; z.da = 0; z.ge = 1; z.rast = 0; z.setz(true); z.t = 0;
    z._takt = dt => { if (this.m.halt) { if (b.seit != null) b.seit += dt; if (b.R.ab < 1e8) b.R.ab += dt; if (b.zu) b.w1 = [...b.w1]; } else this.t += dt; z.t = this.t; return false; };
  }
  _fahrten(z, b, n) { // je Richtung eine Fahrt, die hier zügig durchfährt
    const O = [], weg = new Map(); for (const f of z.F) {
      if (O.length === n) break; let o = weg.get(f.w); if (!o) { const da = z.weg[f.w], W = z._weg(f.w), p = W.p; let d = 9; o = { s: null }; for (let i = 0; i + 3 < p.length; i += 2) { const ux = p[i + 2] - p[i], uz = p[i + 3] - p[i + 1], l2 = ux * ux + uz * uz || 1, c = clamp(((b.x - p[i]) * ux + (b.z - p[i + 1]) * uz) / l2, 0, 1), q = hyp(p[i] + ux * c - b.x, p[i + 1] + uz * c - b.z); if (q < d) { d = q; const l = Math.sqrt(l2); o = { s: W.s[i >> 1] + l * c, dx: ux / l, dz: uz / l }; } } weg.set(f.w, o); if (!da) delete z.weg[f.w]; }
      if (o.s == null || o.s < f.S[0][0] + 700 || o.s > f.S[f.S.length - 1][0] - 300 || f.a.n > 5 || O.some(q => q[2].dx * o.dx + q[2].dz * o.dz > 0)) continue; const t = z._wann(f, o.s) - z._wann(f, o.s - 100); if (t < 7.5) O.push([f, o.s, o]);
    } return O.map(q => q.slice(0, 2));
  }
  los() { if (this.ab != null) return; this.ab = this.t; for (const f of this.plan) f.t0 += this.t; this.z.F = this.plan; this.z.tT = 0; this.auf = this.t + (this.T.at(-1)?.[1] ?? 24) + 2; this.b.Z = [[this.t, this.auf]]; this.z.uT = 0; } // Gelb, nach 3 s Rot, nach 9 s senkt sich die Schranke
  get zu() { return this.ab != null && this.t < this.auf; }
  get rot() { return this.zu && this.t > this.ab + 3; }
  get offen() { return !this.zu && Math.max(...this.b.w1) < .02; } // Licht aus und Schranke ganz oben
  get durch() { return this.ab == null ? 0 : this.T.filter(q => this.t > this.ab + q[1]).length; }
  foto() { const b = this.b, T = this.z.uhr(); return { t: this.t, ab: this.ab, auf: this.auf, f: this.plan.map(f => f.t0), an: this.z.F.length > 0, Z: b.Z, zu: b.zu, seit: b.seit == null ? null : b.seit - T, w1: [...b.w1], R: b.R.ab < 1e8 ? b.R.ab - T : null, bis: b.R.bis > 1e8 }; }
  zurueck(o) { const b = this.b, z = this.z, T = z.uhr(); this.t = z.t = o.t; this.ab = o.ab; this.auf = o.auf; this.plan.forEach((f, i) => f.t0 = o.f[i]); z.F = o.an ? this.plan : []; z.zuege = []; z.tT = z.uT = 0; b.Z = o.Z; b.zu = o.zu; b.seit = o.seit == null ? null : o.seit + T; b.w1 = [...o.w1]; b.R.ab = o.R == null ? 1e9 : o.R + T; b.R.bis = o.bis ? 1e9 : o.zu ? 1e9 : T; }
  ende() { const { z, b } = this; delete z._takt; z.F = this.F; z.t = z.H = null; z.da = undefined; b.Z = []; b.zu = false; b.w1 = [0, 0]; b.R.ab = 1e9; b.R.bis = -1; z.uT = 0; z.setz(this.m.ctx.an?.verkehr !== false); }
}

/* ---------- Übungen ----------
   schritte: Text für die Liste, tipp: was gefehlt hat. tick läuft je Bild, bot fährt die Übung richtig vor (auch für die Prüfung). */
const vorn = u => u.s + (u.fuss ? .2 : .85);
const UEB = [
  {
    id: 'strasse', name: 'Über die Straße', kurz: 'Zu Fuß sicher auf die andere Seite', fz: 'fuss', wo: 'praelat', tasten: ['links', 'rechts'],
    text: 'Geh bis zum gelben Kreis am Bordstein und bleib dort stehen. Schau nach links, nach rechts und noch einmal nach links. Wenn kein Auto kommt, geh geradeaus und zügig hinüber.',
    schritte: [['Am Bordstein stehen bleiben', 'Bleib immer am Bordstein stehen, auch wenn die Straße leer aussieht.'], ['Nach links, rechts und wieder links schauen', 'Schau links, rechts und noch einmal links. Von links kommt das erste Auto.'], ['Warten, bis kein Auto mehr kommt', 'Geh erst los, wenn beide Richtungen frei sind.'], ['Geradeaus und zügig hinübergehen', 'Geh auf dem kürzesten Weg, ohne zu trödeln und ohne zu rennen.']],
    start(u) {
      const z = 2060, m = u.quer(new Linie(PRAELAT), 1190 - 1024.5); u.z0 = z; u.xW = m.x - m.rechts; u.xO = m.x + m.links; // Blick nach Süden: rechts ist Westen
      u.ziel(u.xW - .75, z); u.steh(u.xW - 1.15, z - 11, PI); u.achse = new Linie([[u.xW, z], [u.xO, z]]);
      const S = new Linie(PRAELAT), N = new Linie(mal(PRAELAT)); u.a = u.wagen(S, 60, { q: 1.4, k: 'estate', farbe: '#8c2420' }); u.b = u.wagen(N, 0, { q: 1.4, k: 'hatch', farbe: '#d9dad8' }); u.sa = S.ort(m.x, z).s; u.sb = N.ort(m.x, z).s; u.b.s = u.sb - 85; u.a.s = u.sa - 62; u.a.setz(); u.b.setz();
      u.sag('Geh zum gelben Kreis am Bordstein.');
    },
    tick(u, dt) {
      const P = u.P, rand = P.x > u.xW + .1, da = hyp(P.x - (u.xW - .75), P.z - u.z0);
      if (u.ph === 0) {
        if (rand) return u.stopp('Bleib zuerst am Bordstein stehen und schau. Lauf nie direkt auf die Straße.');
        if (da < 1.3 && u.v < .15) { if ((u.w += dt) > .5) { u.ok(0); u.ph = 1; u.ziel(); u.a.los(); u.b.los(); u.sag('Gut. Jetzt nach links, nach rechts und wieder nach links schauen.'); } } else u.w = 0;
      } else if (u.ph === 1) {
        const B = u.blicke.map(b => b.art).join(''), folge = /l.*r.*l$/.test(B), t = Math.min(u.a.zeit(u.sa - 1), u.b.zeit(u.sb - 1));
        if (folge) u.ok(1); if (t > 90) u.frei ??= u.zeit;
        u.sag(!u.hat(1) ? 'Schau nach links, nach rechts und wieder nach links.' : t < 90 ? 'Da kommt ein Auto. Warte, bis es vorbei ist.' : Math.max(u.seit('l'), u.seit('r')) > u.zeit - u.frei ? 'Vorbei. Schau noch einmal nach links und rechts.' : 'Alles frei. Geh geradeaus hinüber.');
        if (rand) {
          if (t < 6) return u.stopp('Halt! Da kommt ein Auto. Warte am Bordstein, bis es vorbei ist.');
          if (!u.blicke.length) return u.stopp('Halt! Schau erst nach links, nach rechts und wieder nach links.');
          u.ok(2); u.ph = 2; u.t0 = u.zeit; u.zs = P.z; u.sag('Geradeaus weiter, nicht trödeln.');
        }
      } else if (P.x > u.xO + .1) { if (Math.abs(P.z - u.zs) < 2.2 && u.zeit - u.t0 < 9) u.ok(3); u.fertig('Du bist sicher drüben.'); }
      else if (P.x < u.xW - .3) { u.ph = 1; }
    },
    bot(u) {
      if (u.ph === 0) return { punkt: [u.xW - .75, u.z0], v: hyp(u.P.x - u.xW + .75, u.P.z - u.z0) < .7 ? 0 : 1.6 };
      if (u.ph === 1) { u.nach(.6, 'l1', () => u.blick('l')); u.nach(2.2, 'r1', () => u.blick('r')); u.nach(3.8, 'l2', () => u.blick('l')); if (u.frei) { u.danach(u.frei, 1, 'l3', () => u.blick('l')); u.danach(u.frei, 2.6, 'r3', () => u.blick('r')); u.danach(u.frei, 4.2, 'l4', () => u.blick('l')); } return { punkt: [u.xO + 2, u.z0], v: u.frei && u.zeit > u.frei + 5.8 ? 1.7 : 0 }; }
      return { punkt: [u.xO + 2, u.z0], v: 1.7 };
    },
  },
  {
    id: 'zebra', name: 'Am Zebrastreifen', kurz: 'Zu Fuß, erst wenn Autos stehen', fz: 'fuss', wo: 'kreis', ort: [234, 1462], tasten: ['links', 'rechts'],
    text: 'Am Zebrastreifen müssen Autos dich hinüberlassen. Manche sehen dich aber nicht. Bleib am gelben Kreis stehen und schau. Geh erst, wenn alle Autos wirklich stehen.',
    schritte: [['Am Zebrastreifen stehen bleiben', 'Bleib immer zuerst am Bordstein stehen, auch am Zebrastreifen.'], ['Nach links, rechts und wieder links schauen', 'Schau in beide Richtungen und den Menschen im Auto ins Gesicht.'], ['Warten, bis die Autos wirklich stehen', 'Langsam ist nicht genug. Die Räder müssen stillstehen.'], ['Auf dem Zebrastreifen geradeaus hinüber', 'Geh zügig, ohne zu rennen, und bleib auf den weißen Streifen.']],
    start(u) {
      const W = new Linie(JAHN_W), s = W.ort(243.5, 1462.2).s, m = u.quer(W, s - 9), a = W.bei(s, -m.links), b = W.bei(s, m.rechts); u.achse = new Linie([[a.x, a.z], [b.x, b.z]]); u.br = u.achse.L; const p = W.bei(s - 11, -m.links - 1.1), q = W.bei(s, -m.links - .75); u.z0 = [q.x, q.z]; u.ziel(...u.z0); u.steh(p.x, p.z, Math.atan2(p.x - q.x, p.z - q.z));
      const O = new Linie(rund([[255.4, 1428], [255.6, 1448], ...bogen(6.4, 262, 205), ...[6, 16, 40, 90].map(d => { const o = W.bei(s - d + 3, -1.6); return [o.x, o.z]; })], 2)); u.kW = s; u.kO = O.ort(...Object.values(W.bei(s, -1.6)).slice(0, 2)).s;
      u.a = u.wagen(W, s - 46, { q: 1.6, k: 'suv', farbe: '#1d2c45' }); u.c = u.wagen(W, s - 68, { q: 1.6, k: 'hatch', farbe: '#d9dad8' }); u.b = u.wagen(O, Math.max(4, u.kO - 34), { q: 0, k: 'estate', farbe: '#8c2420' }); u.c.halt = s - 3.4; u.b.halt = u.kO - 3.4; u.sag('Geh zum gelben Kreis am Zebrastreifen.');
    },
    tick(u, dt) {
      const P = u.P, drauf = u.s > .15 && u.s < u.br - .1, da = hyp(P.x - u.z0[0], P.z - u.z0[1]), steht = u.a.vorbei(u.kW + 2.5) && [u.b, u.c].every(a => a.soll && a.v < .1);
      if (u.ph === 0) {
        if (drauf) return u.stopp('Halt! Bleib zuerst am Bordstein stehen, auch am Zebrastreifen.');
        if (da < 1.3 && u.v < .15) { if ((u.w += dt) > .5) { u.ok(0); u.ph = 1; u.ziel(); u.a.los(7); u.c.los(6.5); u.b.los(5); u.sag('Gut. Jetzt nach links, nach rechts und wieder nach links schauen.'); } } else u.w = 0;
      } else if (u.ph === 1) {
        if (/l.*r.*l$/.test(u.blicke.map(b => b.art).join(''))) u.ok(1); if (steht) u.frei ??= u.zeit;
        u.sag(!u.hat(1) ? 'Schau nach links, nach rechts und wieder nach links.' : !u.a.vorbei(u.kW) ? 'Vorsicht, dieses Auto hält nicht. Bleib stehen.' : !steht ? 'Die nächsten Autos bremsen. Warte, bis sie wirklich stehen.' : Math.max(u.seit('l'), u.seit('r')) > u.zeit - u.frei ? 'Alle stehen. Schau noch einmal nach links und rechts.' : 'Jetzt geh geradeaus hinüber.');
        if (drauf) {
          if (!steht) return u.stopp('Halt! Die Autos stehen noch nicht. Warte am Bordstein, bis alle wirklich angehalten haben.');
          if (!u.blicke.length) return u.stopp('Halt! Schau erst nach links, nach rechts und wieder nach links.');
          u.ok(2); u.ph = 2; u.t0 = u.zeit; u.qm = 0; u.sag('Geradeaus weiter auf den weißen Streifen.');
        }
      } else { u.qm = Math.max(u.qm, Math.abs(u.q)); if (u.s > u.br - .1) { if (u.qm < 2.3 && u.zeit - u.t0 < 9) u.ok(3); u.b.halt = u.c.halt = null; u.fertig('Du bist sicher drüben. Ein kurzes Winken als Danke freut alle.'); } else if (u.s < -.3) u.ph = 1; }
    },
    bot(u) {
      const o = u.achse.bei(u.br + 2), z = [o.x, o.z]; if (u.ph === 0) return { punkt: u.z0, v: hyp(u.P.x - u.z0[0], u.P.z - u.z0[1]) < .7 ? 0 : 1.6 };
      if (u.ph === 1) { u.nach(.5, 'l1', () => u.blick('l')); u.nach(1.9, 'r1', () => u.blick('r')); u.nach(3.3, 'l2', () => u.blick('l')); if (u.frei) { u.danach(u.frei, .6, 'l3', () => u.blick('l')); u.danach(u.frei, 2, 'r3', () => u.blick('r')); u.danach(u.frei, 3.4, 'l4', () => u.blick('l')); } return { punkt: z, v: u.frei && u.zeit > u.frei + 5 && u.tat.has('l4') && u.seit('l') > .9 ? 1.7 : 0 }; } return { punkt: z, v: 1.7 };
    },
  },
  {
    id: 'bahnfuss', name: 'Bahnübergang zu Fuß', kurz: 'Bei Rot warten, bis alles frei ist', fz: 'fuss', wo: 'bahnweg', ort: [678, -2238], tasten: ['links', 'rechts'], zug: true,
    text: 'Züge haben immer Vorrang und brauchen sehr lange zum Bremsen. Leuchtet das Licht gelb oder rot, bleib am gelben Kreis stehen, auch wenn die Schranke noch offen ist. Warte, bis das Licht aus und die Schranke ganz oben ist. Schau nach links und rechts und geh dann zügig hinüber.',
    schritte: [['Bei Gelb und Rot vor der Schranke stehen bleiben', 'Sobald das Licht leuchtet, bleibst du stehen, auch wenn die Schranke noch oben ist.'], ['Warten, bis das Licht aus und die Schranke ganz oben ist', 'Nach dem ersten Zug kann noch einer kommen. Kriech nie unter der Schranke durch.'], ['Nach links und rechts schauen', 'Schau auch bei offener Schranke immer in beide Richtungen und horch.'], ['Zügig hinübergehen', 'Bleib nie auf den Gleisen stehen und lauf nicht an den Gleisen entlang.']],
    start(u) {
      const b = (u.bahn = new Bahnplan(u, 16, 2)).b, [a, c] = b.s, L = u.achse = new Linie([[a[0] - a[2] * -14, a[1] + a[3] * 14], [a[0], a[1]], [c[0], c[1]], [c[0] + c[2] * 8, c[1] + c[3] * 8]]); u.sH = L.S[1]; u.sD = L.S[2]; u.z0 = L.bei(u.sH - .5); u.ziel(u.z0.x, u.z0.z); const p = L.bei(u.sH - 13); u.steh(p.x, p.z, Math.atan2(-p.dx, -p.dz)); u.sag('Geh auf den Bahnübergang zu.');
    },
    tick(u, dt) {
      const B = u.bahn, d = u.sH - u.s, da = hyp(u.P.x - u.z0.x, u.P.z - u.z0.z);
      if (u.ph < 2) {
        if (d < 8.5) B.los(); if (d < -.5 && B.zu) return u.stopp(B.durch ? 'Halt! Das Licht ist noch rot. Es kommt noch ein Zug.' : B.rot ? 'Halt! Bei Rot darfst du nicht über die Gleise, auch wenn die Schranke noch offen ist. Ein Zug kommt.' : 'Halt! Bei Gelb bleibst du schon stehen. Gleich wird es rot, und ein Zug kommt.');
        if (B.zu && da < 1.6 && u.v < .15) { if ((u.w += dt) > .4) { u.ok(0); if (!u.ph) { u.ph = 1; u.ziel(); } } } else u.w = 0; if (B.offen && B.durch && d > -.5) { u.ok(1); u.frei ??= u.zeit; }
        const l = u.zeit - (u.frei ?? 1e9), gesehen = u.frei != null && u.seit('l') < l && u.seit('r') < l; if (gesehen) u.ok(2);
        u.sag(B.ab == null ? 'Geh auf den Bahnübergang zu.' : B.zu ? !u.hat(0) ? B.rot ? 'Rot! Bleib am gelben Kreis stehen.' : 'Das Licht ist gelb. Bleib am gelben Kreis stehen.' : B.durch ? 'Ein Zug ist durch. Das Licht ist noch rot, warte weiter.' : B.b.w1[0] < .5 ? 'Gut. Die Schranke schließt sich. Bleib stehen.' : 'Ein Zug kommt. Warte hinter der Schranke.' : !B.offen ? 'Warte, bis die Schranke ganz oben ist.' : !gesehen ? 'Das Licht ist aus. Schau nach links und nach rechts.' : 'Alles frei. Geh zügig hinüber.');
        if (d < -.5 && !B.zu) { if (u.frei != null && !gesehen) return u.stopp('Halt! Schau erst nach links und nach rechts, auch wenn die Schranke offen ist.'); u.ph = 2; u.ziel(); u.t0 = u.zeit; u.steht = 0; u.sag('Zügig weiter, nicht auf den Gleisen stehen bleiben.'); }
      } else { if (u.v < .2) u.steht += dt; if (u.s > u.sD + 1.2) { if (u.steht < 1.5 && u.zeit - u.t0 < 20) u.ok(3); u.fertig('Du bist sicher über die Gleise gekommen.'); } else if (u.s < u.sH - 1) u.ph = 1; }
    },
    bot(u) {
      const o = u.achse.bei(u.sD + 5), z = [o.x, o.z]; if (u.ph === 0) return { punkt: [u.z0.x, u.z0.z], v: hyp(u.P.x - u.z0.x, u.P.z - u.z0.z) < .7 ? 0 : 1.6 };
      if (u.frei) { u.danach(u.frei, .5, 'l', () => u.blick('l')); u.danach(u.frei, 1.9, 'r', () => u.blick('r')); } return { punkt: z, v: u.ph === 2 || u.hat(2) && u.seit('r') > 1 ? 1.7 : 0 };
    },
  },
  {
    id: 'losfahren', name: 'Losfahren', kurz: 'Vom Straßenrand sicher starten', fz: 'rad', wo: 'praelat', tasten: ['schulter', 'handL'],
    text: 'Du stehst mit dem Rad am rechten Rand. Schau über die linke Schulter nach hinten. Ist frei, gib Handzeichen nach links und fahr zügig los. Bleib dann rechts.',
    schritte: [['Über die linke Schulter schauen', 'Schau vor jedem Losfahren über die linke Schulter nach hinten.'], ['Autos vorbeilassen', 'Wer losfährt, muss alle anderen vorbeilassen.'], ['Handzeichen nach links geben', 'Zeig mit dem linken Arm, dass du losfahren willst.'], ['Losfahren und rechts bleiben', 'Fahr geradeaus und halte rund einen Meter Abstand vom Rand.']],
    start(u) {
      const L = u.achse = new Linie(PRAELAT); u.s0 = 42; const m = u.quer(L, u.s0 + 6); u.rand = m.rechts; u.steh2(u.s0, m.rechts - .42); u.a = u.wagen(L, u.s0 - 40, { q: -.7, k: 'suv', farbe: '#d9dad8' }); u.a.los(7); u.a.weit = true;
      u.sag('Schau zuerst über die linke Schulter nach hinten.');
    },
    tick(u) {
      const t = u.a.zeit(u.s - 1), b = u.letzter('s'), weg = u.s - u.s0, da = u.a.vorbei(u.s0 + 1);
      if (u.ph === 0) {
        if (da) u.frei ??= u.zeit; if (b) u.ok(0); if (da && b) u.ok(1); if (u.handSeit(-1) < 8 && b) u.ok(2);
        u.sag(!b ? 'Schau zuerst über die linke Schulter nach hinten.' : !da ? 'Von hinten kommt ein Auto. Lass es vorbei.' : b.t < u.frei ? 'Vorbei. Schau noch einmal nach hinten.' : u.handSeit(-1) > 8 ? 'Frei! Gib Handzeichen nach links.' : 'Jetzt zügig losfahren.');
        if (weg > .7) {
          if (!b) return u.stopp('Halt! Schau erst über die linke Schulter nach hinten.');
          if (!da && t < 8) return u.stopp('Halt! Von hinten kommt ein Auto. Lass es zuerst vorbeifahren.');
          u.ph = 1; u.qmax = -9; u.sag('Gut. Beide Hände an den Lenker und rechts bleiben.');
        }
      } else { if (weg > 10) u.qmin = Math.min(u.qmin ?? 9, u.q); if (weg > 32) { if (u.qmin > .3) u.ok(3); u.fertig('Du bist sicher losgefahren.'); } }
    },
    bot(u) { u.nach(1, 'a', () => u.blick('s')); if (u.frei) { u.danach(u.frei, .8, 'b', () => u.blick('s')); u.danach(u.frei, 2.6, 'c', () => u.hand(-1)); } return { q: u.rand - 1, v: u.frei && u.zeit > u.frei + 3.4 ? 4 : 0 }; },
  },
  {
    id: 'anhalten', name: 'Anhalten', kurz: 'Sicher am Straßenrand halten', fz: 'rad', wo: 'praelat', ort: [166, 1920], tasten: ['handR'],
    text: 'Du möchtest am rechten Rand anhalten. Zeig zuerst mit dem rechten Arm, dass du nach rechts willst. Nimm dann beide Hände an den Lenker und bremse sanft. Halte am gelben Kreis.',
    schritte: [['Handzeichen nach rechts geben', 'Zeig früh, was du vorhast. Dann bremst niemand überrascht hinter dir.'], ['Rechtzeitig langsamer werden', 'Bremse früh und sanft mit beiden Händen am Lenker.'], ['Dicht am rechten Rand halten', 'Halte so dicht am Bordstein, dass du zum Gehweg hin absteigen kannst.'], ['Am gelben Kreis stehen', 'Such dir die Stelle vorher aus und halte genau dort.']],
    start(u) { const L = u.achse = new Linie(PRAELAT); u.sZ = 78; const m = u.quer(L, u.sZ); u.rand = m.rechts; u.steh2(u.sZ - 48, u.rand - 1); u.ziel(...u.punkt(u.sZ, u.rand - .6)); u.sag('Fahr los und bleib rechts.'); },
    tick(u, dt) {
      const d = u.sZ - u.s, h = u.handSeit(1); if (d < 30 && h < 9) u.ok(0); if (d < 9 && d > 5) u.v9 = Math.min(u.v9 ?? 9, u.v); if (d < 5 && u.v9 < 3.4) u.ok(1);
      u.sag(d > 26 ? 'Bleib rechts. Am gelben Kreis willst du anhalten.' : !u.hat(0) ? 'Gib Handzeichen nach rechts.' : d > 9 ? 'Beide Hände an den Lenker und sanft bremsen.' : d > 1.2 ? 'Fahr langsam dicht an den rechten Rand.' : 'Anhalten!');
      if (d < -3) return u.stopp('Du bist am gelben Kreis vorbei. Bremse beim nächsten Mal etwas früher.');
      if (d < 6 && u.v < .12) { if ((u.w += dt) > .6) { if (u.q > u.rand - 1.15) u.ok(2); if (Math.abs(d) < 1.8) u.ok(3); if (Math.abs(d) < 1.8 || u.w > 5) u.fertig('Du hast sicher angehalten. Steig immer zum Gehweg hin ab.'); else u.sag('Fahr noch ein kleines Stück bis zum gelben Kreis.'); } } else u.w = 0;
    },
    bot(u) { const d = u.sZ - u.s; if (d < 24) u.einmal('h', () => u.hand(1)); return { q: u.rand - (d < 14 ? .6 : 1), v: Math.min(4, Math.sqrt(2 * .7 * Math.max(0, d - .5))) }; },
  },
  {
    id: 'ampel', name: 'An der Ampel', kurz: 'Bei Rot halten, bei Grün schauen', fz: 'rad', wo: 'ampel', tasten: ['links', 'rechts'],
    text: 'Fahr rechts auf die Ampel zu. Bei Rot hältst du vor der weißen Haltelinie. Wird es Grün, schau nach links und rechts. Fahr dann geradeaus weiter.',
    schritte: [['Rechts auf die Ampel zufahren', 'Bleib rechts, mit rund einem Meter Abstand vom Rand.'], ['Bei Rot vor der Haltelinie halten', 'Halte vor der Linie an, nicht darauf und nicht dahinter.'], ['Bei Grün nach links und rechts schauen', 'Auch bei Grün gilt: erst schauen, ob alle anderen halten. Achte auf Fahrzeuge neben dir, die rechts abbiegen.'], ['Geradeaus über die Kreuzung', 'Fahr zügig und gerade hinüber.']],
    start(u) { ampelStrecke(u); u.phase(.5); u.steh2(u.sH - 44, u.rand - 1); u.sag('Fahr los und schau auf die Ampel.'); },
    tick(u) {
      const rot = u.rot(), d = u.sH - vorn(u); if (d > 3 && d < 30) u.qmin = Math.min(u.qmin ?? 9, u.q);
      if (u.ph === 0) {
        u.sag(!rot ? 'Es ist Grün. Nach links und rechts schauen und weiterfahren.' : d > 14 ? 'Die Ampel ist rot. Fahr rechts und rolle langsam heran.' : d > 5 ? 'Bremsen und vor der weißen Linie halten.' : u.v > .2 ? 'Anhalten!' : 'Gut. Warte auf Grün.');
        if (rot && d < 5 && u.v < .15) { u.ok(1); u.stand = true; } if (!rot && u.stand) u.gruen ??= u.zeit;
        if (d < -.4) {
          if (rot) return u.stopp('Halt! Die Ampel ist rot. Du musst vor der Haltelinie stehen bleiben.');
          if (u.qmin > u.rand - 2.6) u.ok(0); if (u.seit('l') < 8 && u.seit('r') < 8) u.ok(2); u.ph = 1; u.sag('Geradeaus und rechts bleiben.');
        }
      } else if (u.s > u.sH + 32) { if (Math.abs(u.q - u.rand + 1.4) < 2.2) u.ok(3); u.fertig('Gut gemacht an der Ampel.'); }
    },
    bot(u) { const d = u.sH - vorn(u); if (u.gruen) { u.danach(u.gruen, .3, 'l', () => u.blick('l')); u.danach(u.gruen, 1.7, 'r', () => u.blick('r')); } return { q: u.rand - 1, v: u.ph ? 4.2 : u.gruen ? u.zeit > u.gruen + 3 ? 4 : 0 : Math.min(4, Math.sqrt(2 * 1 * Math.max(0, d - 1))) }; },
  },
  {
    id: 'bahnrad', name: 'Bahnübergang', kurz: 'Mit dem Rad, nie um die Schranke', fz: 'rad', wo: 'bahnrad', ort: [1080, -2767], tasten: ['links', 'rechts'], zug: true,
    text: 'Das Andreaskreuz sagt dir: Züge haben Vorrang. Fahr langsam heran. Bei Gelb oder Rot hältst du vor dem Andreaskreuz an. Die Schranke geht nur über die halbe Straße, fahr trotzdem nie um sie herum. Ist das Licht aus und die Schranke oben, schau nach links und rechts und fahr hinüber.',
    schritte: [['Langsam an den Bahnübergang heranfahren', 'Werde früh langsamer, damit du jederzeit anhalten kannst.'], ['Vor dem Andreaskreuz stehen bleiben', 'Halte bei Gelb und Rot vor dem Kreuz, auch wenn die Schranke noch oben ist.'], ['Warten, bis das Licht aus und die Schranke ganz oben ist', 'Fahr nie um die halbe Schranke herum. Ein Zug kann nicht rechtzeitig anhalten.'], ['Nach links und rechts schauen', 'Schau auch bei offener Schranke immer in beide Richtungen.'], ['Zügig über die Gleise fahren', 'Fahr erst los, wenn drüben Platz für dich ist. Halte nie auf den Gleisen an.']],
    start(u) {
      const b = (u.bahn = new Bahnplan(u, 4, 1)).b, L = u.achse = new Linie(MAULBEER); u.sH = L.ort(b.s[0][0], b.s[0][1]).s; u.sD = L.ort(b.s[1][0], b.s[1][1]).s; u.rand = u.quer(L, u.sH - 14).rechts;
      const G = new Linie(mal(MAULBEER)), s = G.ort(b.s[1][0], b.s[1][1]).s; u.a = u.wagen(G, 2, { q: 1.5, k: 'hatch', farbe: '#d9dad8' }); u.a.halt = s - .4; u.steh2(u.sH - 42, u.rand - 1); u.sag('Fahr los. Vorne ist ein Bahnübergang.');
    },
    tick(u, dt) {
      const B = u.bahn, d = u.sH - vorn(u); if (d > 5 && d < 9) u.v9 = Math.min(u.v9 ?? 9, u.v);
      if (u.ph === 0) {
        if (d < 24) { B.los(); u.a.los(6); } if (d < 5 && u.v9 < 3.9) u.ok(0); if (B.zu && d < 5 && u.v < .15) u.ok(1); if (B.offen && B.durch && d > -.4) { u.ok(2); u.frei ??= u.zeit; u.a.halt = null; }
        const l = u.zeit - (u.frei ?? 1e9), gesehen = u.frei != null && u.seit('l') < l && u.seit('r') < l; if (gesehen) u.ok(3);
        u.sag(B.ab == null ? 'Vorne ist ein Bahnübergang. Fahr rechts und werde langsamer.' : B.zu ? !u.hat(1) ? d > 5 ? B.rot ? 'Rot! Bremsen und vor dem Andreaskreuz halten.' : 'Das Licht ist gelb. Bremsen!' : 'Anhalten!' : B.durch ? 'Der Zug ist durch. Das Licht ist noch rot, warte weiter.' : 'Gut. Bleib hinter der Schranke, fahr nie um sie herum.' : !B.offen ? 'Warte, bis die Schranke ganz oben ist.' : !gesehen ? 'Das Licht ist aus. Schau nach links und nach rechts.' : 'Alles frei. Fahr zügig hinüber.');
        if (d < -.4) {
          if (B.zu) return u.stopp(B.b.w1[0] > .4 ? 'Halt! Fahr nie um die Schranke herum. Der Zug kann nicht mehr rechtzeitig anhalten.' : B.rot ? 'Halt! Das Licht ist rot. Du musst vor dem Andreaskreuz warten, auch wenn die Schranke noch oben ist.' : 'Halt! Bei Gelb hältst du schon an, denn gleich kommt ein Zug.');
          if (!gesehen) return u.stopp('Halt! Schau erst nach links und nach rechts, auch wenn die Schranke offen ist.'); u.ph = 1; u.steht = 0; u.sag('Zügig weiter und rechts bleiben.');
        }
      } else { if (u.v < .3 && u.s < u.sD) u.steht += dt; if (u.s > u.sD + 5) { if (u.steht < 1.5) u.ok(4); u.fertig('Du bist sicher über den Bahnübergang gefahren.'); } }
    },
    bot(u) { const d = u.sH - vorn(u); if (u.frei) { u.danach(u.frei, .4, 'l', () => u.blick('l')); u.danach(u.frei, 1.8, 'r', () => u.blick('r')); } return { q: u.rand - 1, v: u.ph ? 3.6 : u.frei ? u.hat(3) && u.seit('r') > 1 ? 3.6 : 0 : Math.min(3.8, Math.sqrt(2 * .8 * Math.max(0, d - 1))) }; },
  },
  {
    id: 'hindernis', name: 'Vorbeifahren', kurz: 'Um ein Hindernis herum', fz: 'rad', wo: 'praelat', tasten: ['schulter', 'handL', 'handR'],
    text: 'Vor dir steht ein Lieferwagen. Schau nach hinten und gib Handzeichen links. Lass die Autos von vorne durch und schau dann noch einmal nach hinten. Fahr mit Abstand vorbei und wieder nach rechts.',
    schritte: [['Nach hinten schauen', 'Schau über die linke Schulter, bevor du nach links fährst.'], ['Handzeichen nach links geben', 'Zeig den anderen, dass du ausscheren willst.'], ['Gegenverkehr durchlassen', 'Das Hindernis steht auf deiner Seite, also wartest du.'], ['Mit Abstand vorbeifahren', 'Halte mindestens einen Meter Abstand, eine Autotür kann plötzlich aufgehen.'], ['Handzeichen rechts und wieder einordnen', 'Zeig nach rechts und fahr zurück auf deine Seite.']],
    start(u) {
      const L = u.achse = new Linie(PRAELAT); u.sW = L.ort(168.2, 2092).s; const m = u.quer(L, u.sW); u.rand = m.rechts; u.links = m.links; u.w1 = u.wagen(L, u.sW, { q: m.rechts - 1.06, k: 'kasten', C: KASTEN, farbe: '#e9eae8', fest: true }); u.w1.bl = .3; u.sH = u.sW - KASTEN.L / 2 - 1.2;
      const N = new Linie(mal(PRAELAT)); u.b = u.wagen(N, 0, { q: m.links - 1.5, k: 'hatch', farbe: '#6e1719' }); u.konf = N.ort(...u.xz(u.sW)).s; u.b.s = u.konf - 48; u.b.setz(); u.steh2(u.sW - 42, m.rechts - 1);
      u.wq = m.rechts - 2.07; /* linke Seite des Lieferwagens */ u.sag('Fahr los. Vorne steht ein Lieferwagen.');
    },
    tick(u, dt) {
      const d = u.sH - vorn(u), aus = u.q < u.rand - 1.9, da = u.b.vorbei(u.konf + 5), t = u.b.zeit(u.konf - 5), b = u.seit('s');
      if (d < 16 && !u.b.soll) u.b.los(7);
      if (u.ph === 0) {
        if (b < 9) u.ok(0); if (u.handSeit(-1) < 9) u.ok(1); if (da) u.frei ??= u.zeit;
        u.sag(d > 22 ? 'Vorne steht ein Lieferwagen. Fahr langsam heran.' : b > 9 && !u.hat(0) ? 'Schau über die linke Schulter nach hinten.' : !u.hat(1) ? 'Gib Handzeichen nach links.' : !da ? 'Es kommt ein Auto entgegen. Warte hinter dem Lieferwagen.' : u.letzter('s').t < u.frei ? 'Frei. Schau noch einmal nach hinten.' : 'Handzeichen links und mit mindestens einem Meter Abstand vorbei.');
        if (aus && d < 14 && !u.blicke.length) return u.stopp('Halt! Schau über die linke Schulter, bevor du nach links fährst.');
        if (d < 4 && aus && !da && t < 9) return u.stopp('Halt! Es kommt ein Auto entgegen. Es darf zuerst fahren, weil das Hindernis auf deiner Seite steht.');
        if (d < -2) { if (da) u.ok(2); u.ph = 1; u.amin = 9; u.sag('Abstand halten.'); }
      } else if (u.ph === 1) {
        if (Math.abs(u.s - u.sW) < KASTEN.L / 2) u.amin = Math.min(u.amin, u.wq - u.q - .3); if (u.s > u.sW) { u.sag('Handzeichen nach rechts und wieder rechts einordnen.'); if (u.handSeit(1) < 6) u.hr = true; }
        if (u.s > u.sW + 20) { if (u.amin > .55 && u.amin < 8) u.ok(3); if (u.hr && u.q > u.rand - 2) u.ok(4); u.fertig('Du bist sicher vorbeigekommen.'); }
      }
    },
    bot(u) {
      const d = u.sH - vorn(u); if (d < 13) { u.nach(0, 'a', () => u.blick('s')); u.nach(1.5, 'b', () => u.hand(-1)); } if (u.frei && u.ph === 0) { u.danach(u.frei, .3, 'c', () => u.blick('s')); u.danach(u.frei, 1.6, 'd', () => u.hand(-1)); }
      if (u.ph === 1 && u.s > u.sW + 1) u.einmal('e', () => u.hand(1)); const los = u.frei && u.zeit > u.frei + 2.4;
      return { q: u.s > u.sW + 5.2 ? u.rand - 1 : los && d < 6 ? u.wq - 1.3 : u.rand - 1.05, v: los || u.ph ? 3.2 : Math.min(3.6, Math.sqrt(2 * .9 * Math.max(0, d - 3.4))) };
    },
  },
  {
    id: 'rechts', name: 'Rechts vor Links', kurz: 'Kreuzung ohne Schilder', fz: 'rad', wo: 'trauben', ort: [-2165, -64], tasten: ['links', 'rechts'],
    text: 'An der nächsten Kreuzung stehen keine Schilder. Auf der Straße liegen weiße Dreiecke, die Haifischzähne. Sie erinnern dich: Wer von rechts kommt, darf zuerst fahren. Werde langsam und schau nach rechts und links.',
    schritte: [['Vor der Kreuzung langsam werden', 'Fahr so langsam heran, dass du jederzeit halten kannst.'], ['Nach links und nach rechts schauen', 'Schau in beide Straßen, bevor du fährst.'], ['Richtig entscheiden, wer zuerst fährt', 'Wer von rechts kommt, hat Vorfahrt. Wer von links kommt, muss warten. Schau aber, ob er es wirklich tut.'], ['Zügig über die Kreuzung', 'Ist frei, fahr gerade und ohne Trödeln hinüber.']],
    start(u) {
      const L = u.achse = new Linie(TRAUBEN); u.sK = L.ort(-2191.3, -65.8).s; const m = u.quer(L, u.sK - 22); u.rand = Math.min(m.rechts, 3.5); u.sH = L.ort(-2182.4, -65.4).s; u.m.zaehne(ZAEHNE);
      u.vonR = u.nr % 2 === 0; const D = new Linie(u.vonR ? RABEN_N : rund(RABEN_S, 5)); u.konf = D.ort(-2191.3, -65.8).s; u.a = u.wagen(D, u.konf - 46, { k: u.vonR ? 'hatch' : 'estate', farbe: u.vonR ? '#8c2420' : '#1d2c45', bl: u.vonR ? 0 : 1 }); if (!u.vonR) u.a.halt = D.ort(-2189, -58.5).s; u.steh2(u.sH - 34, u.rand - 1); u.sag('Fahr los bis zur Kreuzung.');
    },
    tick(u) {
      const d = u.sH - vorn(u); if (d < 15 && !u.a.soll) u.a.los(7.5); if (d < 7 && d > -.5) u.vmin = Math.min(u.vmin ?? 9, u.v);
      const da = !u.vonR || u.a.vorbei(u.konf + 1); if (da && u.vonR) u.frei ??= u.zeit; const g = u.seit('l') < 9 && u.seit('r') < 9; if (g) u.ok(1);
      if (u.ph === 0) {
        u.sag(d > 15 ? 'Siehst du die weißen Haifischzähne? Gleich kommt eine Kreuzung ohne Schilder.' : u.v > 3.2 ? 'Langsamer werden.' : !u.hat(1) ? 'Schau nach rechts und nach links.' : u.vonR ? !da ? 'Das Auto kommt von rechts. Es darf zuerst fahren.' : 'Jetzt ist frei. Fahr hinüber.' : u.a.v > 1.5 ? 'Das Auto kommt von links. Schau, ob es wirklich hält.' : 'Das Auto wartet auf dich. Du darfst fahren.');
        if (d < -.7) {
          if (u.vonR && !da) return u.stopp('Halt! Das Auto kommt von rechts und darf zuerst fahren.');
          if (!u.blicke.length) return u.stopp('Halt! Schau erst nach rechts und nach links.');
          if ((u.vmin ?? 9) < 3) u.ok(0); u.ok(2); u.ph = 1; u.t0 = u.zeit; u.sag('Zügig hinüber.');
        }
      } else if (u.s > u.sK + 14) { if (u.zeit - u.t0 < 11) u.ok(3); u.fertig(u.vonR ? 'Von rechts darf zuerst fahren, das hast du beachtet. Beim nächsten Mal kommt das Auto von der anderen Seite.' : 'Du kamst von rechts und durftest zuerst fahren. Gut, dass du trotzdem geschaut hast.'); }
    },
    bot(u) { const d = u.sH - vorn(u); if (d < 5) { u.nach(0, 'r', () => u.blick('r')); u.nach(1.5, 'l', () => u.blick('l')); u.nach(3, 'r2', () => u.blick('r')); } const los = u.vonR ? u.frei : u.a.v < .1 && u.a.soll && u.hat(1); return { q: u.rand - 1, v: los || u.ph ? 4 : Math.min(3.6, Math.sqrt(2 * .8 * Math.max(0, d - .4))) }; },
  },
  {
    id: 'vorfahrt', name: 'Vorfahrt gewähren', kurz: 'Rechts in die Vorfahrtstraße', fz: 'rad', wo: 'land', tasten: ['links', 'rechts', 'handR'],
    text: 'Das Dreieck mit rotem Rand heißt: Vorfahrt gewähren. Gib Handzeichen nach rechts und werde langsam. Lass alle Autos vorbei. Bieg dann in engem Bogen rechts ab.',
    schritte: [['Handzeichen nach rechts geben', 'Zeig rechtzeitig vor der Kreuzung, wohin du willst.'], ['Vor der Kreuzung langsam werden', 'Fahr so heran, dass du sicher anhalten kannst.'], ['Nach links und rechts schauen', 'Schau links, rechts und noch einmal links.'], ['Autos vorbeilassen', 'Beim Schild Vorfahrt gewähren wartest du, bis frei ist.'], ['Eng abbiegen und rechts bleiben', 'Fahr einen engen Bogen und bleib am rechten Rand.']],
    start(u) {
      const L = u.achse = new Linie(PRAELAT), W = new Linie(LANDSKRON); u.W = W; const m = u.quer(L, L.ort(168.4, 2125).s); u.rand = m.rechts; const l = land(u); u.zN = l.zN; u.sH = L.ort(168.4, l.zN - 1.6).s; u.sH = haltLinie(u, L, u.sH - 5, u.sH + 3, [7, 9]) ?? u.sH; u.steh2(u.sH - 36, m.rechts - 1);
      u.konf = W.ort(168.5, 2155).s; u.a = u.wagen(W, u.konf - 56, { q: l.qW, k: 'suv', farbe: '#1d2c45' }); u.b = u.wagen(W, u.konf - 72, { q: l.qW, k: 'hatch', farbe: '#d9dad8' });
      u.weg = new Linie(rund([[168.4 - m.rechts + 1, l.zN - 45], [168.5 - m.rechts + 1, l.zN + 1.1], [130, l.zN + 1.25]], 4)); u.sag('Fahr los bis zum Schild.');
    },
    tick(u) {
      const d = u.sH - vorn(u); if (d < 14 && !u.a.soll) { u.a.los(7.5); u.b.los(7.5); } if (d < 30 && u.handSeit(1) < 9) u.ok(0); if (d < 6 && d > -.6) u.vmin = Math.min(u.vmin ?? 9, u.v);
      const da = u.b.vorbei(u.konf + 5); if (da) u.frei ??= u.zeit; if (d < 12 && u.seit('l') < 9 && u.seit('r') < 9) u.ok(2);
      if (u.ph === 0) {
        u.sag(d > 20 ? 'Siehst du das Dreieck mit rotem Rand? Vorfahrt gewähren.' : !u.hat(0) ? 'Gib Handzeichen nach rechts.' : !u.hat(2) ? 'Langsam heranfahren, nach links und rechts schauen.' : !da ? 'Von links kommen Autos. Lass sie vorbei.' : u.seit('l') > u.zeit - u.frei ? 'Vorbei. Schau noch einmal nach links.' : 'Frei. Bieg in engem Bogen nach rechts ab.');
        if (d < -1.2) {
          if (!da) return u.stopp('Halt! Hier haben andere Vorfahrt. Lass die Autos vorbei.');
          if (!u.blicke.length) return u.stopp('Halt! Schau erst nach links und nach rechts.');
          u.ok(3); if ((u.vmin ?? 9) < 2.8) u.ok(1); u.ph = 1; u.qm = 0; u.sag('Enger Bogen und rechts bleiben.');
        }
      } else { u.qm = Math.max(u.qm, u.P.z - u.zN); if (u.P.x < 146) { if (u.qm < 3.4) u.ok(4); u.fertig('Du hast die Vorfahrt beachtet.'); } }
    },
    bot(u) { const d = u.sH - vorn(u); if (d < 22) u.einmal('h', () => u.hand(1)); if (d < 5) { u.nach(0, 'l', () => u.blick('l')); u.nach(1.5, 'r', () => u.blick('r')); } if (u.frei) u.danach(u.frei, .3, 'l2', () => u.blick('l')); return { weg: u.weg, v: u.ph ? 3 : u.frei && u.zeit > u.frei + 1.7 ? 2.6 : Math.min(3.6, Math.sqrt(2 * .8 * Math.max(0, d - .4))) }; },
  },
  {
    id: 'stopp', name: 'Stoppschild', kurz: 'Immer ganz anhalten', fz: 'rad', wo: 'stopp', ort: [601, -1066], tasten: ['links', 'rechts'],
    text: 'Das achteckige rote Schild heißt: Halt! Du musst an der weißen Linie ganz anhalten und einen Fuß auf den Boden stellen, auch wenn niemand kommt. Schau links, rechts und wieder links. Fahr erst, wenn frei ist.',
    schritte: [['An der weißen Linie ganz anhalten', 'Langsam rollen reicht nicht. Die Räder stehen still und ein Fuß ist am Boden.'], ['Nach links, rechts und wieder links schauen', 'Schau immer in beide Richtungen und zum Schluss noch einmal nach links.'], ['Alle Autos vorbeilassen', 'Beim Stoppschild haben die anderen Vorfahrt.'], ['Zügig geradeaus hinüber', 'Ist frei, fahr gerade hinüber und bleib rechts.']],
    start(u) {
      const L = u.achse = new Linie(PANKRAT), W = new Linie(LIEB), O = new Linie(mal(LIEB)); u.sK = L.ort(590.8, -1028.6).s; const m = u.quer(L, u.sK - 16); u.rand = m.rechts; u.sH = haltLinie(u, L, u.sK - 14, u.sK - 1) ?? u.sK - 4.4; u.steh2(u.sH - 36, u.rand - 1);
      const k = W.ort(590.8, -1028.6).s, g = O.ort(590.8, -1028.6).s, r = u.quer(W, k - 14), l = u.quer(O, g - 14); u.a = u.wagen(O, g - 50, { q: l.rechts - 1.7, k: 'hatch', farbe: '#8c2420' }); u.b = u.wagen(W, k - 66, { q: r.rechts - 1.7, k: 'estate', farbe: '#d9dad8' }); u.ka = g; u.kb = k; u.sag('Fahr los bis zum Stoppschild.');
    },
    tick(u, dt) {
      const d = u.sH - vorn(u); if (d < 12 && !u.a.soll) { u.a.los(7.5); u.b.los(7.5); } const da = u.a.vorbei(u.ka + 4) && u.b.vorbei(u.kb + 4); if (da) u.frei ??= u.zeit;
      if (u.ph === 0) {
        if (d < 2.6 && d > -.9 && u.v < .1) { if ((u.w += dt) > .6) u.ok(0); } else if (u.v > .3) u.w = 0; if (u.hat(0) && /l.*r.*l$/.test(u.blicke.map(b => b.art).join(''))) u.ok(1);
        u.sag(d > 14 ? 'Siehst du das rote Schild mit acht Ecken? Du musst gleich ganz anhalten.' : !u.hat(0) ? d > 2.6 ? 'Bremsen und an der weißen Linie halten.' : 'Ganz anhalten!' : !u.hat(1) ? 'Gut. Schau nach links, nach rechts und wieder nach links.' : !da ? 'Da kommen Autos. Lass sie vorbei.' : u.seit('l') > u.zeit - u.frei ? 'Vorbei. Schau noch einmal nach links.' : 'Frei. Fahr zügig geradeaus hinüber.');
        if (d < -1) {
          if (!u.hat(0)) return u.stopp('Halt! Am Stoppschild musst du immer ganz anhalten, auch wenn niemand kommt.');
          if (!da) return u.stopp('Halt! Die Autos haben hier Vorfahrt. Lass sie zuerst vorbeifahren.');
          if (!u.blicke.length) return u.stopp('Halt! Schau erst nach links, nach rechts und wieder nach links.');
          u.ok(2); u.ph = 1; u.t0 = u.zeit; u.sag('Zügig hinüber und rechts bleiben.');
        }
      } else if (u.s > u.sK + 12) { if (u.zeit - u.t0 < 11) u.ok(3); u.fertig('Du hast am Stoppschild richtig angehalten.'); }
    },
    bot(u) { const d = u.sH - vorn(u); if (u.hat(0)) { u.nach(.3, 'l', () => u.blick('l')); u.nach(1.6, 'r', () => u.blick('r')); u.nach(2.9, 'l2', () => u.blick('l')); } if (u.frei && u.hat(1)) u.danach(u.frei, .3, 'l3', () => u.blick('l')); const los = u.frei && u.hat(1) && u.zeit > Math.max(u.frei, u.letzter('l').t) + 1.8; return { q: u.rand - 1, v: u.ph ? 4 : los ? 3.4 : Math.min(3.8, Math.sqrt(2 * .8 * Math.max(0, d - .7))) }; },
  },
  {
    id: 'winkel', name: 'Toter Winkel', kurz: 'Hinter großen Fahrzeugen warten', fz: 'rad', wo: 'ampel', tasten: ['links', 'rechts'],
    text: u => `Vor der Ampel steht ein ${u.gross} und blinkt nach rechts. Neben ihm sieht dich niemand. Das heißt toter Winkel. Bleib dahinter, bis er abgebogen ist.`,
    schritte: [['Mit Abstand dahinter anhalten', 'Bleib hinter dem großen Fahrzeug, nie daneben.'], ['Nicht rechts vorbeifahren', 'Rechts daneben sieht dich niemand, auch wenn dort Platz ist.'], ['Warten, bis es abgebogen ist', 'Die Hinterräder laufen in der Kurve enger als die Vorderräder.'], ['Schauen und weiterfahren', 'Schau nach links und rechts und fahr dann geradeaus.']],
    start(u) {
      ampelStrecke(u); u.phase(.46); const C = u.m.ctx.spar || !u.m.w.traffic.nutz?.muell ? KASTEN : MUELL, l = land(u, 90), S = u.achse.bei(u.sH), B = new Linie(rund([u.punkt(u.sH - 60, l.qW), u.punkt(u.sH + 21.5, l.qW), [46.2, 2137], [39, 2107]], 9));
      u.w1 = u.wagen(B, 60 - C.L / 2 - .6, { k: C === MUELL ? 'muell' : 'kasten', C, farbe: C === MUELL ? '#ffffff' : '#e9eae8', bl: .3 }); u.hinten = u.sH - .6 - C.L; u.steh2(u.hinten - 34, u.rand - 1); u.ok(1, true); u.sag('Fahr los. An der Ampel steht ein großes Fahrzeug.');
    },
    tick(u) {
      const rot = u.rot(), d = u.hinten - vorn(u); if (!rot && !u.w1.soll) u.gr ??= u.zeit; if (u.gr && u.zeit > u.gr + 1.2) u.w1.los(4.2); const weg = u.w1.s > 60 + 27; if (weg) u.frei ??= u.zeit;
      if (u.ph === 0) {
        u.sag(d > 14 ? 'Das große Fahrzeug blinkt nach rechts. Fahr langsam heran.' : !u.hat(0) ? 'Halte mit Abstand dahinter an.' : !weg ? rot ? 'Gut. Bleib dahinter und warte.' : 'Es biegt ab. Warte, bis es ganz weg ist.' : rot ? 'Frei, aber die Ampel ist wieder rot. Warte vor der Linie auf Grün.' : 'Jetzt schauen und geradeaus weiterfahren.');
        if (d > .6 && d < 9 && u.v < .15) u.ok(0);
        if (d < -.5 && !weg) { u.nein(1); return u.stopp(`Halt! Neben dem ${u.gross} sieht dich niemand. Beim Abbiegen kommt er dir ganz nah. Bleib immer dahinter.`); }
        if (vorn(u) > u.sH + .4) { if (rot) return u.stopp('Halt! Die Ampel ist rot. Warte vor der Haltelinie.'); if (weg) u.ok(2); if (u.seit('l') < 9 && u.seit('r') < 9) u.ok(3); u.ph = 1; u.sag('Geradeaus und rechts bleiben.'); }
      } else if (u.s > u.sH + 30) u.fertig('Du bist aus dem toten Winkel weggeblieben.');
    },
    bot(u) { const d = u.hinten - vorn(u), h = u.sH - vorn(u); if (u.frei) { u.danach(u.frei, .2, 'l', () => u.blick('l')); u.danach(u.frei, 1.6, 'r', () => u.blick('r')); } return { q: u.rand - 1, v: u.ph ? 4.2 : u.frei ? u.zeit < u.frei + 2.9 ? 0 : u.rot() ? Math.sqrt(2 * Math.max(0, h - .8)) : 4 : Math.min(3.8, Math.sqrt(2 * .9 * Math.max(0, d - 2))) }; },
  },
  {
    id: 'zebrarad', name: 'Menschen vorlassen', kurz: 'Mit dem Rad am Zebrastreifen', fz: 'rad', wo: 'kreis', ort: [306, 1467.6], tasten: ['links', 'rechts'], leute: true,
    text: 'Vor dir ist ein Zebrastreifen. Wer dort hinüber will, darf zuerst gehen. Werde langsam und schau nach links und rechts. Halte davor an und warte, bis alle drüben sind. Willst du selbst hinüber, steig ab und schieb.',
    schritte: [['Langsam heranfahren', 'Fahr so langsam, dass du jederzeit anhalten kannst.'], ['Nach links und rechts schauen', 'Schau auf beide Gehwege. Will niemand hinüber, darfst du langsam weiterfahren.'], ['Vor dem Zebrastreifen anhalten', 'Halte mit Abstand vor den weißen Streifen.'], ['Warten, bis alle drüben sind', 'Klingle nicht und dräng nicht. Fahr erst, wenn der Streifen frei ist.']],
    start(u) {
      const L = u.achse = new Linie(JAHN_O); u.sZ = L.ort(272.3, 1462.3).s; const m = u.quer(L, u.sZ - 9); for (const k of ['rechts', 'links']) m[k] = Math.min(m[k], 3.1); /* der Gehweg ist hier lückenhaft erfasst, die Karte nennt 6 m Fahrbahn */ u.rand = m.rechts; u.sH = u.sZ - 3.2; u.steh2(u.sH - 34, u.rand - 1); const a = L.bei(u.sZ + .2, m.rechts + 1.5), b = L.bei(u.sZ + .2, -m.links - 2.2), Q = new Linie(u.nr % 2 ? [[b.x, b.z], [a.x, a.z]] : [[a.x, a.z], [b.x, b.z]]); u.bM = m.rechts + m.links + (u.nr % 2 ? 2.4 : 1.7); /* einmal von rechts, einmal von links */
      u.leute = [new Mensch(u, Q, 0, -.45), new Mensch(u, Q, -.15, .5, { kind: true })]; u.sag('Fahr los. Vorne ist ein Zebrastreifen.');
    },
    tick(u) {
      const d = u.sH - vorn(u), M = u.leute, weg = M.every(a => a.s > u.bM); if (d < 7 && d > .2) u.vmin = Math.min(u.vmin ?? 9, u.v); if (d < 14 && u.seit('l') < 9 && u.seit('r') < 9) u.ok(1); if (d < 5 && u.vmin < 2.6) u.ok(0);
      if (d < 7 && u.v < .15) { u.ok(2); u.los ??= u.zeit; } if (u.los && u.zeit > u.los + .9) for (const a of M) a.soll = a.tempo; if (weg) u.frei ??= u.zeit;
      if (u.ph === 0) {
        u.sag(d > 16 ? 'Vorne ist ein Zebrastreifen. Fahr langsam heran.' : !u.hat(1) ? 'Schau nach links und rechts. Will jemand hinüber?' : !u.hat(2) ? 'Eine Frau und ein Kind wollen hinüber. Halte vor den weißen Streifen.' : !weg ? 'Gut. Warte, bis beide drüben sind.' : 'Der Zebrastreifen ist frei. Fahr weiter.');
        if (d < -.8) { if (!weg) return u.stopp('Halt! Hier wollen Menschen über den Zebrastreifen. Sie dürfen zuerst gehen.'); u.ok(3); u.ph = 1; u.sag('Rechts bleiben.'); }
      } else if (u.s > u.sZ + 2.6) u.fertig('Alle sind sicher drüben, weil du gewartet hast.');
    },
    bot(u) { const d = u.sH - vorn(u); if (d < 12) { u.nach(0, 'l', () => u.blick('l')); u.nach(1.3, 'r', () => u.blick('r')); } return { q: u.rand - 1, v: u.ph ? 3 : u.frei && u.zeit > u.frei + .8 ? 2.6 : Math.min(3.6, Math.sqrt(2 * .7 * Math.max(0, d - .7))) }; },
  },
  {
    id: 'kreis', name: 'Kreisverkehr', kurz: 'Hinein, herum und hinaus', fz: 'rad', wo: 'kreis', ort: [214, 1467], tasten: ['links', 'rechts', 'handR'],
    text: 'Das Dreieck und das blaue Schild mit den Pfeilen im Kreis heißen: Wer im Kreis fährt, hat Vorfahrt. Schau nach links und warte, bis frei ist. Fahr ohne Handzeichen hinein. Zeig vor der zweiten Ausfahrt nach rechts. Ist dir zu viel los, steig ab und schieb über die Zebrastreifen.',
    schritte: [['Vor dem Kreis langsam werden und links schauen', 'Im Kreis kommen alle von links. Achte vorher auf Menschen am Zebrastreifen.'], ['Autos im Kreis vorbeilassen', 'Warte vor dem Kreis, bis eine große Lücke kommt.'], ['Ohne Handzeichen hineinfahren', 'Beim Hineinfahren zeigst du nichts an. Fahr im Kreis nicht ganz am Rand, dann sieht man dich besser.'], ['Vor der Ausfahrt nach rechts zeigen', 'Gib das Handzeichen nach der ersten Ausfahrt, dann wissen alle, wo du hinauswillst.'], ['Beim Hinausfahren auf Menschen achten', 'Schau nach rechts. Menschen am Zebrastreifen dürfen zuerst gehen.']],
    start(u) {
      const W = new Linie(JAHN_W), O = new Linie(mal(JAHN_O)), s = W.ort(243.5, 1462.2).s, m = u.quer(W, s - 12), o = O.ort(272.3, 1462.3).s, k = { rechts: Math.min(3.1, u.quer(O, o + 9).rechts) }, P = (L, s, q) => { const p = L.bei(s, q); return [p.x, p.z]; }; u.rand = m.rechts;
      u.achse = u.weg = new Linie(rund([P(W, s - 60, m.rechts - 1), P(W, s - 6, m.rechts - 1), P(W, s + 3.2, 1.9), ...bogen(6.2, 142, 30), P(O, o + 1, k.rechts - 1.4), P(O, o + 10, k.rechts - 1), P(O, o + 40, k.rechts - 1)], 2.5)); u.sH = u.weg.ort(250, 1463.8).s; u.s1 = u.weg.ort(...bogen(6.2, 78, 78)[0]).s; u.sA = u.weg.ort(...bogen(6.2, 30, 30)[0]).s; u.sE = u.weg.ort(272.3, 1464.5).s; u.steh2(u.sH - 38, 0);
      const S = u.w1 = new Linie(rund([[255.2, 1412], [255.6, 1447], ...bogen(6, 262, 108), [260, 1474], [261.4, 1492], [261.9, 1504]], 2)); u.konf = S.ort(...bogen(6, 172, 172)[0]).s; u.a = u.wagen(S, u.konf - 36, { k: 'hatch', farbe: '#d9dad8' }); u.b = u.wagen(S, u.konf - 47, { k: 'estate', farbe: '#23405f' }); u.sag('Fahr los bis zum Kreisverkehr.');
    },
    tick(u) {
      const d = u.sH - vorn(u); if (d < 13 && !u.a.soll) { u.a.los(5); u.b.los(5); } if (d < 7 && d > -.5) u.vmin = Math.min(u.vmin ?? 9, u.v); const da = u.b.vorbei(u.konf + 4); if (da) u.frei ??= u.zeit; if (d < 12 && u.seit('l') < 9 && (u.vmin ?? 9) < 2.8) u.ok(0);
      if (u.ph === 0) {
        u.sag(d > 16 ? 'Vorne ist ein Kreisverkehr. Werde langsam.' : u.seit('l') > 9 && !u.hat(0) ? 'Schau nach links in den Kreis.' : !da ? 'Autos im Kreis haben Vorfahrt. Warte vor dem Kreis.' : u.seit('l') > u.zeit - u.frei ? 'Vorbei. Schau noch einmal nach links.' : 'Frei. Fahr ohne Handzeichen in den Kreis.');
        if (d < -1) {
          if (!da) return u.stopp('Halt! Wer im Kreis fährt, hat Vorfahrt. Lass die Autos zuerst vorbei.');
          if (!u.blicke.length) return u.stopp('Halt! Schau erst nach links in den Kreis.');
          u.ok(1); if (!u.m.arm) u.ok(2); u.ph = 1; u.sag('Fahr in der Mitte der Spur. Die erste Ausfahrt lässt du aus.');
        }
      } else {
        if (u.s > u.s1 - 2.5) { if (u.s < u.sA + 2.5 && u.handSeit(1) < 3) u.ok(3); if (u.seit('r') < 5) u.ok(4); u.sag(u.s > u.sE + 2 ? 'Rechts bleiben.' : !u.hat(3) && u.s < u.sA + 1 ? 'Jetzt Handzeichen nach rechts.' : !u.hat(4) ? 'Schau nach rechts zum Zebrastreifen.' : 'Hier geht es hinaus.'); }
        if (u.ab > 6 || u.s > u.s1 + 4 && u.P.x < 250) return u.stopp('Hier geht es nicht weiter. Nimm die zweite Ausfahrt, am ersten Arm fährst du vorbei.'); if (u.s > u.sE + 14) u.fertig('Du bist sicher durch den Kreisverkehr gekommen.');
      }
    },
    bot(u) { const d = u.sH - vorn(u); if (d < 5) u.nach(0, 'l', () => u.blick('l')); if (u.frei) u.danach(u.frei, .3, 'l2', () => u.blick('l')); if (u.ph && u.s > u.s1 - 2) { u.einmal('h', () => u.hand(1)); if (u.s > u.s1 + 2.5) u.einmal('r', () => u.blick('r')); } return { weg: u.weg, v: u.ph ? 2.8 : u.frei && u.zeit > u.frei + 1.7 ? 2.6 : Math.min(3.6, Math.sqrt(2 * .8 * Math.max(0, d - .4))) }; },
  },
  {
    id: 'links', name: 'Links abbiegen', kurz: 'Die schwerste Übung', fz: 'rad', wo: 'land', tasten: ['schulter', 'handL'],
    text: 'Du willst links in die Prälat Diehl Straße. Schau nach hinten und gib Handzeichen links. Fahr dann zur Mitte. Lass die Autos von vorne durch. Schau noch einmal nach hinten. Bieg in weitem Bogen ab. Ist viel los, steig lieber ab und schieb hinüber.',
    schritte: [['Nach hinten schauen', 'Schau über die linke Schulter, bevor du zur Mitte fährst.'], ['Handzeichen nach links geben', 'Zeig früh, dass du abbiegen willst.'], ['Zur Mitte einordnen', 'Fahr rechts neben die Mittellinie, nicht darüber.'], ['Gegenverkehr durchlassen', 'Wer geradeaus entgegenkommt, darf zuerst fahren.'], ['Noch einmal nach hinten schauen', 'Direkt vor dem Abbiegen noch ein Blick über die Schulter.'], ['In weitem Bogen abbiegen', 'Fahr in einem weiten Bogen. Bleib dann rechts. Achte auf Menschen, die hinübergehen.']],
    start(u) {
      const O = new Linie(mal(LANDSKRON)), W = new Linie(LANDSKRON), l = land(u); u.zM = l.zM; const mitte = O.ort(150, l.zM).q; u.mitte = mitte; u.achse = O; u.sK = O.ort(168.5, 2155).s; u.r = mitte + 2.05; u.steh2(u.sK - 76, u.r); const m = u.quer(new Linie(PRAELAT), 235); u.xM = m.x + (m.links - m.rechts) / 2; u.pl = m;
      u.h = u.wagen(O, u.sK - 112, { q: mitte - .6, k: 'estate', farbe: '#4e5357' }); u.h.los(8.3); u.h.frueh = true; u.kW = W.ort(170, 2155).s; u.a = u.wagen(W, u.kW - 58, { q: l.qW, k: 'hatch', farbe: '#8c2420' }); u.b = u.wagen(W, 0, { q: l.qW, k: 'van', farbe: '#d9dad8' }); u.b.s = -14; u.b.setz(); u.sag('Fahr los und schau bald nach hinten.');
      const x = u.xM + m.links * .5 + .1; u.weg = new Linie(rund([u.punkt(u.sK - 40, mitte + .75), u.punkt(u.sK - 5.5, mitte + .75), [x - .3, l.zM - 3.6], [x, l.zN - 26]], 4.2)); u.warte = u.sK - 7.2;
    },
    tick(u) {
      const d = u.warte - vorn(u), da = u.b.vorbei(u.kW + 6), z = u.P.z, hin = u.h.vorbei(u.s + 3); if (d < 14 && !u.a.soll) { u.a.los(8); u.b.los(8); }
      const b = u.letzter('s'), naehe = u.q < u.mitte + 1.5; if (da) u.frei ??= u.zeit;
      if (u.ph === 0) {
        if (b) u.ok(0); if (u.handSeit(-1) < 9 && b) u.ok(1);
        u.sag(!b ? 'Schau über die linke Schulter nach hinten.' : !hin ? 'Von hinten kommt ein Auto. Lass es vorbei.' : !u.hat(1) ? 'Gib Handzeichen nach links.' : 'Ordne dich zur Mitte ein.');
        if (naehe && d > -4) { if (!b) return u.stopp('Halt! Schau über die linke Schulter, bevor du nach links fährst.'); if (!hin && u.h.zeit(u.s) < 5) return u.stopp('Halt! Von hinten kommt ein Auto. Lass es zuerst vorbeifahren.'); if (hin) u.ph = 1; }
        if (vorn(u) > u.sK - 1) return u.stopp('Du bist an der Kreuzung vorbei. Ordne dich beim nächsten Mal früher zur Mitte ein.', 45);
      } else if (u.ph === 1) {
        if (d < 12 && u.q > u.mitte - .1 && u.q < u.mitte + 1.4) u.ok(2); if (da && b.t > u.frei - 1) u.ok(4);
        u.sag(d > 5 ? 'Bleib rechts neben der Mittellinie und fahr bis zur Kreuzung.' : !da ? 'Es kommen Autos entgegen. Lass sie durch.' : !u.hat(4) ? 'Frei. Schau noch einmal nach hinten.' : 'Bieg in weitem Bogen nach links ab.');
        if (u.q < u.mitte - .5 && u.s > u.sK - 22) { if (!da && Math.min(u.a.soll ? u.a.zeit(u.kW - 6) : 99, u.b.zeit(u.kW - 6)) < 7) return u.stopp('Halt! Die Autos von vorne dürfen zuerst fahren. Warte in der Mitte.'); if (da) u.ok(3); u.ph = 2; u.sag('Weiter Bogen, dann rechts bleiben.'); }
        if (vorn(u) > u.sK + 8) return u.stopp('Hier geht es links in die Prälat Diehl Straße. Versuch es noch einmal.', 45);
      } else if (z < u.zM - 14) { if (u.P.x > u.xM - .3) u.ok(5); u.fertig('Das war die schwerste Übung. Stark!'); }
    },
    bot(u) {
      if (u.zeit > 1.2) u.einmal('a', () => u.blick('s')); if (u.h.vorbei(u.s + 6)) { u.einmal('b', () => u.blick('s')); u.tb ??= u.zeit; if (u.zeit > u.tb + 1.4) u.einmal('c', () => u.hand(-1)); } if (u.frei) { u.danach(u.frei, .3, 'd', () => u.blick('s')); u.danach(u.frei, 1.6, 'e', () => u.hand(-1)); }
      const d = u.warte - vorn(u), los = u.ph === 2 || u.frei && u.zeit > u.frei + 2.4, ein = u.tb && u.zeit > u.tb + 2.2; return los || u.s > u.sK - 34 && ein ? { weg: u.weg, v: los ? 3 : Math.min(3.8, Math.sqrt(2 * .9 * Math.max(0, d - .4))) } : { q: ein ? u.mitte + .75 : u.r, v: 3.6 };
    },
  },
];
function* striche(u, arten) { // gezeichnete Linien der Fahrbahn: Mittellinien 0 und 1, Haltlinien 8
  for (const k of u.m.w.traffic.strasse?.kachel?.values() || []) for (const l of k.l) if (arten.includes(l.art)) for (let i = 0; i + 3 < l.P.length; i += 2) yield l.P.slice(i, i + 4);
}
function land(u, x = 145) { // Landskronstraße: Nordrand, Mittellinie und Spur nach Westen (q zur Achse LANDSKRON)
  const W = new Linie(LANDSKRON), s = W.ort(x, 2155).s, m = u.quer(W, s), o = W.bei(s, m.rechts); let zM = W.bei(s, m.rechts - 5.1).z, d = 2.5;
  for (const [a, b, c, e] of striche(u, [0, 1])) if ((a - x) * (c - x) <= 0 && a !== c) { const z = b + (e - b) * (x - a) / (c - a); if (Math.abs(z - o.z - 4.6) < d) { d = Math.abs(z - o.z - 4.6); zM = z; } }
  return { zN: o.z, zM, qW: W.ort(x, (o.z + zM) / 2 + .1).q };
}
function haltLinie(u, L, von, bis, arten = [8]) { // gezeichnete Haltlinie quer zur Fahrt, vordere Kante
  let r = null; for (const [a, b, c, d] of striche(u, arten)) { const o = L.ort((a + c) / 2, (b + d) / 2), p = L.bei(o.s), l = hyp(c - a, d - b) || 1; if (o.s > von && o.s < bis && Math.abs(o.q) < 4 && Math.abs(((c - a) * p.dx + (d - b) * p.dz) / l) < .5 && (r == null || o.s < r)) r = o.s; } return r == null ? r : r - .3;
}
function ampelStrecke(u) {
  const L = u.achse = new Linie(LANDSKRON), m = u.quer(L, L.ort(92, 2156).s); u.rand = m.rechts; let b = null, d = 144;
  for (const l of SIGNALS.values()) for (const a of l) { const q = (a[0] - 72) ** 2 + (a[1] - 2151.5) ** 2; if (a[2] > .8 && a[4] < 100 && q < d) { d = q; b = a; } }
  u.sig = b || [71.9, 2151.5, 1, 0, .5]; let x = u.sig[0] + 2.7; d = 64; for (const [a, b, c, e] of striche(u, [8])) { const q = (a + c) / 2 - u.sig[0], w = (b + e) / 2 - u.sig[1]; if (q > -2 && q * q + w * w < d && Math.abs(a - c) < 1) { d = q * q + w * w; x = (a + c) / 2; } } u.sH = L.ort(x, 2155).s - .35; u.gross = u.m.ctx.spar || !u.m.w.traffic.nutz?.muell ? 'Lieferwagen' : 'Müllwagen';
}

/* ---------- Ein Durchgang ---------- */
export class Lauf {
  constructor(m, U, nr, vor) { this.m = m; this.U = U; this.nr = nr; this.vor = vor; this.P = m.w.P; this.fuss = U.fz === 'fuss'; this.autos = []; this.leute = []; this.blicke = []; this.haende = []; this.zeit = 0; this.ph = 0; this.w = 0; this.b0 = {}; this.bn = 0; this.gut = U.schritte.map(() => false); this.tat = new Set(); this.q = this.s = this.v = 0; this.haltN = 0; U.start(this); this.miss(); }
  miss() { const o = this.achse.ort(this.P.x, this.P.z); this.s = o.s; this.q = o.q; this.ab = o.d; this.v = Math.abs(this.P.v); }
  xz(s, q = 0) { const p = this.achse.bei(s, q); return [p.x, p.z]; }
  punkt(s, q) { return this.xz(s, q); }
  quer(L, s) { // Fahrbahnrand links und rechts der Linie, Mittelwert aus mehreren Schnitten, damit Bäume von Einfahrten nicht stören
    const R = [], Q = [], raw = this.m.w.city, o = L.bei(s);
    for (let i = -4; i <= 4; i++) { const p = L.bei(s + i * .8), w = (v, d) => { for (let e = .5; e < 9; e += .1) if (raw.raw(p.x - p.dz * v * e, p.z + p.dx * v * e) >= 64) return d.push(e); }; w(1, R); w(-1, Q); }
    const mitte = (a, v) => a.length ? a.sort((x, y) => x - y)[a.length >> 1] : v; return { x: o.x, z: o.z, rechts: mitte(R, 3), links: mitte(Q, 3) };
  }
  wagen(L, s, o) { const a = new Wagen(this, L, s, o); this.autos.push(a); return a; }
  steh(x, z, yaw) { this.platz = [x, z, yaw]; }
  steh2(s, q) { const p = this.achse.bei(s, q); this.steh(p.x, p.z, Math.atan2(-p.dx, -p.dz)); }
  ziel(x, z) { this.kreis = x == null ? null : [x, z]; }
  phase(p) { const t = this.m.ctx.uniforms.time, w = this.sig[4]; t.value += ((p - (t.value / 46 + w)) % 1 + 1) % 1 * 46; }
  rot() { return signalRed(this.sig[4], this.m.ctx.uniforms.time.value); }
  sag(t) { this.m.sag(t); }
  hat(i) { return this.gut[i] === true; }
  ok(i, still) { if (this.gut[i] || this.gut[i] === null) return; this.gut[i] = true; if (!still) this.m.punkte(i); }
  nein(i) { this.gut[i] = null; }
  blick(art) { this.m.blick(art); } hand(v) { this.m.hand(v); }
  letzter(a) { return this.blicke.findLast(b => b.art === a); }
  seit(a) { const b = this.letzter(a); return b ? this.zeit - b.t : 99; }
  handSeit(v) { const h = this.haende.findLast(h => h.v === v); return h ? this.zeit - h.t : 99; }
  einmal(k, f) { if (!this.tat.has(k)) { this.tat.add(k); f(); } }
  // Vormachen: k einmal ausführen, t Sekunden nach dem ersten Aufruf in diesem Abschnitt oder nach dem Zeitpunkt ab, nie zwei Blicke zugleich
  nach(t, k, f) { this.danach(this.b0[this.ph] ??= this.zeit, t, k, f); }
  danach(ab, t, k, f) { if (this.tat.has(k) || this.zeit < ab + t || this.zeit < this.bn) return; this.tat.add(k); this.bn = this.zeit + 1.2; f(); }
  stopp(t, weit) { this.m.stopp(t, weit); } fertig(t) { this.m.fertig(t); }
}

/* ---------- Oberfläche ---------- */
const CSS = `
body.ueb :is(#fpl,#bMap,#bTime,#bFz,#bWe,#bFoto,#mini,#street,#sight,#trip,#toast,#namen,#timeP,#speed,.planB,.uebB){display:none!important}
body.uebK :is(#pad,#rest,#tools){display:none!important}
#ueb{position:absolute;inset:0;pointer-events:none;font-family:Barlow,Arial,sans-serif;color:var(--ink)}#ueb button{pointer-events:auto;touch-action:manipulation}
#uBar{position:absolute;top:max(10px,var(--st));left:max(12px,var(--sl));width:min(430px,46cqw);background:rgba(255,255,255,.95);border-radius:9px;box-shadow:0 3px 16px rgba(0,0,0,.28);padding:9px 14px 10px}
#uBar p{margin:0;font:600 20px/1.22 "Barlow Condensed",Arial,sans-serif;min-height:2.44em}#uBar div{display:flex;align-items:center;gap:8px;margin-top:6px}#uBar .p{width:13px;height:13px;border-radius:50%;border:2px solid var(--blue);box-sizing:border-box}#uBar .p.an{background:var(--blue)}#uBar .lob{font:600 17px/1 "Barlow Condensed",Arial;color:#1c7a3d}#uBar button{margin-left:auto;padding:5px 11px;font-size:14px;min-height:40px;background:#e6ebf4;color:var(--ink)}
.uT{position:absolute;display:grid;justify-items:center;align-content:center;gap:1px;width:98px;height:64px;padding:4px 2px;border-radius:12px;background:rgba(255,255,255,.93);color:var(--ink);font:600 14px/1.05 Barlow,Arial;box-shadow:0 2px 10px rgba(0,0,0,.28);touch-action:none!important}.uT svg{width:30px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.uT.an{background:#ffd23e}.uT kbd{display:none}
#uTl{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);display:flex;gap:10px}#uTl .uT{position:static}
body:not(.touch) .uT{height:74px}body:not(.touch) .uT kbd{display:block;font:600 12px/1 Barlow,Arial;opacity:.65}
.touch #uTl{left:calc(max(12px,var(--sl)) + 140px);right:calc(max(12px,var(--sr)) + 212px);transform:none;justify-content:center;bottom:max(12px,var(--sb))}
#uKarte{position:absolute;inset:max(10px,var(--st)) max(12px,var(--sr)) max(10px,var(--sb)) max(12px,var(--sl));margin:auto;width:fit-content;height:fit-content;max-width:min(860px,calc(100cqw - max(12px,var(--sl)) - max(12px,var(--sr))));max-height:calc(100cqh - 20px);overflow:auto;pointer-events:auto;background:var(--paper);border-radius:12px;box-shadow:0 10px 50px rgba(0,0,0,.45);padding:18px 22px;box-sizing:border-box;-webkit-user-select:none;user-select:none}
#uKarte.unten{margin:auto auto 0;max-width:min(640px,calc(100cqw - 24px))}#uKarte h2{font-size:28px;margin:0 0 6px}#uKarte p{font-size:17px;line-height:1.42;margin:0 0 12px;max-width:62ch}#uKarte p.k{font-size:14.5px;opacity:.85}
#uKarte .kopf{display:flex;align-items:center;gap:12px;justify-content:space-between}#uL{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin:4px 0 12px}#uL button{display:grid;grid-template-columns:auto minmax(0,1fr);gap:1px 9px;align-items:center;align-content:center;text-align:left;padding:10px 11px;background:#fff;color:var(--ink);border:2px solid #d5dcea;border-radius:9px;min-height:74px}#uL button:hover{border-color:var(--blue)}#uL i{grid-row:1/3;font:600 25px/1 "Barlow Condensed",Arial;color:var(--blue);min-width:16px;font-style:normal}#uL b{font:600 19px/1.1 "Barlow Condensed",Arial}#uL span{font-size:13.5px;line-height:1.2;font-weight:400}#uL b,#uL span{min-width:0;overflow-wrap:break-word}
#uKarte .reihe{display:flex;flex-wrap:wrap;gap:9px;align-items:center}#uKarte .reihe button{min-height:44px;padding:9px 16px}#uKarte .main{background:var(--blue);color:#fff}#uKarte ul{list-style:none;margin:0 0 12px;padding:0;display:grid;gap:5px}#uKarte li{display:grid;grid-template-columns:24px 1fr;gap:8px;font-size:16.5px;line-height:1.3}#uKarte li small{display:block;font-size:14.5px;opacity:.85}#uKarte li svg{width:22px;height:22px}.uS{color:#d99a00;letter-spacing:2px;font-size:30px;line-height:1}#uL .wB{grid-column:1/-1;background:#ffd23e;border-color:#e3b51f;min-height:52px}#uL .wB i{color:var(--ink)}#uL .uS{font-size:15px;letter-spacing:0;font-weight:600}
@container (min-width:960px) or ((min-width:801px) and (max-height:560px)){#uL{grid-template-columns:repeat(5,minmax(0,1fr))}#uL .wB{grid-column:span 2}}@container(max-width:700px){#uL{grid-template-columns:repeat(2,minmax(0,1fr))}#uBar{width:min(430px,52cqw)}}@container(max-width:480px){#uL{grid-template-columns:minmax(0,1fr);gap:7px}#uL button{min-height:56px;padding:7px 12px}#uL i{min-width:28px}}@container(max-width:320px){#uKarte h2{font-size:20px}#uKarte .kopf button{padding:9px 11px}}
@container(max-height:560px){#uKarte{padding:11px 16px}#uKarte h2{font-size:23px;margin-bottom:3px}#uKarte p{font-size:15.5px;line-height:1.34;margin-bottom:8px}#uKarte p.k{font-size:13.5px}#uL{gap:7px;margin-bottom:8px}#uL button{min-height:56px;padding:5px 8px;gap:1px 8px}#uL i{font-size:22px;min-width:20px}#uL b{font-size:16px}#uL span{font-size:12.5px}#uL .wB{min-height:44px}#uKarte li{font-size:15px;gap:6px}#uKarte li small{font-size:13.5px}#uKarte ul{gap:3px;margin-bottom:9px}#uBar p{font-size:17.5px}#uBar{padding:6px 11px 7px}}
`;
const BILD = {
  links: '<path d="M10 5l-6 7 6 7M4 12h16"/>', rechts: '<path d="M14 5l6 7-6 7M20 12H4"/>', schulter: '<path d="M19 20v-6a7 7 0 0 0-14 0M1.500 10.500L5 14l3.500-3.500"/><circle cx="19" cy="4" r="1.200"/>',
  handL: '<circle cx="15" cy="5" r="2.600"/><path d="M15 10v10M15 11H2M5 8l-3 3 3 3M15 12l5 5"/>', handR: '<circle cx="9" cy="5" r="2.600"/><path d="M9 10v10M9 11h13M19 8l3 3-3 3M9 12l-5 5"/>',
};
const TASTEN = { links: ['Links schauen', 'Digit1', '1'], rechts: ['Rechts schauen', 'Digit2', '2'], schulter: ['Schulterblick', 'KeyG', 'G'], handL: ['Arm links', 'KeyQ', 'Q'], handR: ['Arm rechts', 'KeyE', 'E'] };
export const el = (t, x, o, k) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (k) e.className = k; o?.append(e); return e; };
const JA = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c7a3d" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13l5 5L20 6"/></svg>', NEIN = '<svg viewBox="0 0 24 24" fill="none" stroke="#c26a00" stroke-width="3" stroke-linecap="round"><path d="M12 5v9M12 19v.1"/></svg>';

const FEST = new Set(['C', 'U', 'P', 'm']); // gehören nicht zum Stand einer Übung
const foto = o => { const r = {}; for (const k of Object.keys(o)) { const v = o[k]; r[k] = Array.isArray(v) ? v.slice() : v instanceof Set ? new Set(v) : !FEST.has(k) && v?.constructor === Object ? { ...v } : v; } return r; };
const zurueck = (o, f) => { for (const k of Object.keys(o)) if (!(k in f)) delete o[k]; Object.assign(o, foto(f)); };

export class Ueben {
  constructor(w) {
    this.w = w; this.ctx = w.ctx; this.an = false; this.sterne = {}; this.nr = {}; this.arm = 0; this.armS = 0; this.lesen = false; this.taste = e => this.druck(e); this.api = { UEB, start: (id, vor) => this.uebung(UEB.find(u => u.id === id), vor) };
  }
  /* ---------- Auf und zu ---------- */
  async auf() {
    if (this.an || this.oeffnet) return; this.oeffnet = true; const { P, traffic, ctx } = this.w;
    if (!this.dom) { const s = el('style', CSS, document.head); this.dom = el('div'); this.dom.id = 'ueb'; this.css = s; }
    this.w.panel(null); this.w.begin(); this.w.clearRoute(); this.vorher = { x: P.x, z: P.z, yaw: P.yaw, view: P.view, fz: P.fz.id, h: P.hour };
    const S = this.w.store, set = S.set; this.setAlt = Object.hasOwn(S, 'set') ? set : null; S.set = (k, v) => { if (!['pos', 'fz', 'boden'].includes(k)) set.call(S, k, v); }; // Ort und Fahrzeug aus dem Modus nie ablegen, auch nicht den Schulweg
    document.body.classList.add('ueb'); $('app').append(this.dom); this.an = true; this.oeffnet = false; if (P.hour < 7.5 || P.hour > 19) this.w.setH(11);
    this.zurueck = ctx.kurz?.({ verkehr: false, menschen: false, park: false }); const liste = () => this.lauf?.autos || [];
    Object.defineProperty(traffic, 'wart', { configurable: true, get: () => liste().filter(a => !a.weg), set() { } }); const alt = traffic.movers; this.movAlt = Object.hasOwn(traffic, 'movers') ? alt : null; traffic.movers = () => [...alt.call(traffic).filter(o => !o.ueb), ...liste().filter(a => a.C.L > 5.5 && !a.weg).flatMap(a => a.kreise())];
    addEventListener('keydown', this.taste); this.horch ||= () => this.neuStimme?.(); try { speechSynthesis.addEventListener('voiceschanged', this.horch); } catch { } this.w.bike.zeig = (i, A, M) => this.armZeig(i, A, M); this.menue();
  }
  async zu(ort = true) {
    if (!this.an) return; const { P, traffic } = this.w, v = this.vorher; this.beende(); this.menschen(false); this.an = false; delete traffic.wart; traffic.wart = []; if (this.movAlt) traffic.movers = this.movAlt; else delete traffic.movers; removeEventListener('keydown', this.taste); try { speechSynthesis.removeEventListener('voiceschanged', this.horch); } catch { } this.neuStimme = null; this.w.bike.zeig = null; this.arm = this.armS = 0;
    document.body.classList.remove('ueb', 'uebK'); this.dom.replaceChildren(); this.dom.remove(); this.ring?.removeFromParent(); this.ring?.geometry.dispose(); this.ring?.material.dispose(); this.ring = null; this.zurueck?.(); this.still(); this.weg?.vergiss(); if (P.hour !== v.h) this.w.setH(v.h);
    if (ort) { await this.w.fahrzeug(v.fz, true); P.view = v.view; await this.w.jump(v.x, v.z, v.yaw, true); }
    if (!this.an && this.setAlt) { this.w.store.set = this.setAlt; this.setAlt = null; }
  }
  beende() { const { joy, keys } = this.w; this.lauf?.bahn?.ende(); this.lauf = null; this.merk = []; this.stelle = null; this.rede = ''; if (this.weiss) { this.weiss.removeFromParent(); this.weiss.geometry.dispose(); this.weiss.material.dispose(); this.weiss = null; } this.sieht = null; this.arm = 0; if (this.bot) { joy.on = false; joy.x = joy.y = 0; this.bot = false; } for (const k in keys) keys[k] = false; if (this.altV) { this.w.P.view = this.altV; this.altV = null; } }
  /* ---------- Karten ---------- */
  karte(unten) { this.dom.replaceChildren(); document.body.classList.add('uebK'); const k = el('div', null, this.dom); k.id = 'uKarte'; if (unten) k.className = 'unten'; k.setAttribute('role', 'dialog'); return k; }
  knopf(o, t, f, main) { const b = el('button', t, o, main ? 'main' : ''); b.onclick = () => { b.blur(); f(); }; return b; }
  menue() {
    this.vonWeg = false; this.beende(); this.weg?.frei(); this.halt = true; const k = this.karte(), h = el('div', null, k, 'kopf'); el('h2', 'Üben im Straßenverkehr', h); this.knopf(h, 'Beenden', () => this.zu());
    el('p', 'Alle Straßen gibt es wirklich in Darmstadt. Übe danach mit Erwachsenen draußen, die Simulation ersetzt das nicht.', k).style.maxWidth = 'none';
    const L = el('div', null, k); L.id = 'uL'; UEB.forEach((U, i) => { const b = el('button', null, L); el('i', i + 1, b); el('b', U.name.replace(/(Bahn|Zebra|Stopp|Kreis|Vorbei)(?=[a-zü]{4})/, '$1\u00ad'), b); const n = this.sterne[U.id]; el('span', n ? '★'.repeat(n) + '☆'.repeat(3 - n) : U.kurz, b, n ? 'uS' : ''); if (n) b.setAttribute('aria-label', `${U.name}, ${n} von 3 Sternen`); b.onclick = () => this.uebung(U); });
    const w = el('button', null, L, 'wB'); el('i', UEB.length + 1, w); el('b', 'Dein Schulweg', w); el('span', 'Schule und Start selbst wählen und den ganzen Weg üben', w); w.onclick = () => this.schulweg();
    const r = el('div', null, k, 'reihe'); this.vorlesen(r, 'Vorlesen ist an.'); this.knopf(r, 'Für Eltern und Lehrkräfte', () => this.eltern());
  }
  raus() { return this.vonWeg ? ['Zurück zum Schulweg', () => { this.vonWeg = false; this.beende(); this.schulweg(); }] : ['Alle Übungen', () => this.menue()]; } // von einer Stelle des Schulwegs gekommen
  async schulweg() {
    this.menschen(false); try { if (!this.weg) { const M = await import('./schulweg.js'); this.css.textContent += M.SCHULWEG_CSS; this.weg = new M.Schulweg(this); } if (this.an) await this.weg.auf(); } catch (e) { console.error('Schulweg', e); if (!this.an) return; const k = this.karte(true); el('h2', 'Dein Schulweg', k); el('p', 'Der Schulweg ließ sich nicht laden. Bitte noch einmal versuchen.', k); this.knopf(k, 'Alle Übungen', () => this.menue()); }
  }
  eltern() {
    const k = this.karte(), h = el('div', null, k, 'kopf'); el('h2', 'Für Eltern und Lehrkräfte', h); this.knopf(h, 'Zurück', () => this.menue());
    el('p', 'Die Übungen folgen den Abläufen der Radfahrausbildung in der Grundschule. Sie trainieren Reihenfolge und Blickverhalten. Gleichgewicht, Bremsen und echter Verkehr lassen sich nur draußen lernen, mit Helm und zusammen mit Erwachsenen.', k);
    el('p', 'Kinder bis acht Jahre müssen, bis zehn Jahre dürfen auf dem Gehweg fahren und steigen zum Überqueren der Fahrbahn ab (StVO § 2). Die Übungen auf der Fahrbahn richten sich an Kinder in der Radfahrausbildung, meist in der vierten Klasse. Manche Schulen lehren vor dem Rechtsabbiegen und Anhalten zusätzlich den Blick über die linke Schulter. Kreisverkehre und das Linksabbiegen an vollen Straßen meiden Kinder besser oder schieben.', k);
    el('p', 'Es gibt keinen Unfall und keine Zeitvorgabe. Bei einem gefährlichen Fehler hält die Übung an, erklärt den Grund und wiederholt nur diese Stelle. Vorlesen nutzt allein Stimmen, die auf dem Gerät liegen. Die Sterne bleiben nur bis zum Schließen der Seite erhalten. Es werden keine Daten von Kindern erhoben, gespeichert oder verschickt.', k);
    el('p', 'Bei „Dein Schulweg“ bleiben Schule, Start und Weg nur im geöffneten Modus und sind nach „Beenden“ gelöscht. Der Weg folgt der Karte und ist nicht unbedingt der sicherste. Vor dem Losgehen zeigt die Karte nummerierte Stellen, an denen das Kind aufpassen soll, und die passende Übung dazu. An jeder Stelle steht, ob sie geprüft, aus der Karte übernommen oder nur geschätzt ist. Darunter gibt es eine Übersicht zum Ausdrucken, ohne Startadresse und ohne die ersten Meter des Weges. Radunfälle stammen aus dem Unfallatlas 2016 bis 2025 (Statistische Ämter des Bundes und der Länder, dl-de/by-2-0), nicht jeder Unfall wird gemeldet. Nicht jede Ausfahrt und Gefahr steht in der Karte. Sperrungen, Schülerlotsen und Baustellen fehlen. Geht den echten Weg mehrmals gemeinsam zur Schulzeit und fragt die Schule nach einem Schulwegplan.', k);
    el('p', 'Kinder müssen bis zum 8. Geburtstag auf dem Gehweg fahren und dürfen es bis zum 10. Geburtstag. Auf dem Gehweg steigen sie ab, bevor sie eine Fahrbahn überqueren (§ 2 Absatz 5 StVO).', k);
    el('h3', 'Was echt ist und was angenommen', k); for (const t of new Set(UEB.map(u => WO[u.wo]))) el('p', t, k, 'k'); el('p', 'Die Autos in den Übungen fahren nach festem Plan. Sie zeigen nicht, wie viel dort wirklich los ist.', k, 'k');
    el('h3', 'Quellen', k); const q = el('p', 'Leitfaden zur Radfahrausbildung (Rheinland Pfalz), Kurzleitfaden Radfahrausbildung (Berlin), Sicher auf dem Fahrrad (Niedersachsen), Radfahren ab 10 Jahren (Deutsche Verkehrswacht), Sicherheit am Bahnübergang (Deutsche Bahn), Straßenverkehrsordnung §§ 2, 5, 6, 8, 8a, 9, 10, 19, 25, 26, 37, 41. Die Übungen sind nicht von einer Behörde oder Verkehrswacht geprüft.', k, 'k'); q.style.marginBottom = 0;
  }
  async fahrzeug(id) {
    const { P } = this.w; if (P.fz.id !== id) await this.w.fahrzeug(id, true); if (P.fz.id === id) return true; if (this.an) this.menue(); return false;
  }
  // Menschen am Zebrastreifen: Figuren aus leben.js nur für diese Übung laden, danach wieder freigeben
  async menschen(an) {
    const l = this.w.mods.leben; if (!l?._lade) return true; if (!an) { if (!this.leuteAn) return true; this.leuteAn = false; delete l.update; l.leer(); l.kette = (l.kette || Promise.resolve()).then(() => { if (this.ctx.an.menschen === false && !this.leuteAn) l.raus(); }); return true; }
    this.leuteAn = true; l.kette = (l.kette || Promise.resolve()).then(() => l.bereit || !this.leuteAn ? 0 : l._lade()).catch(e => console.warn('Menschen nicht geladen', e)); await l.kette; if (!this.leuteAn) return true; if (!l.bereit) { this.leuteAn = false; const k = this.karte(true); el('h2', 'Nicht geladen', k); el('p', 'Die Menschen am Zebrastreifen ließen sich nicht laden. Bitte noch einmal versuchen.', k); this.knopf(k, 'Alle Übungen', () => this.menue()); return false; }
    l.update = (dt, cam, P) => { l.t += Math.min(dt, .1); l.A.length = 0; l.fest = []; l.gast = this.lauf?.leute || []; for (const a of l.gast) a._p ??= a.kind ? l.kinder[0] : l.gross.find(i => /female/i.test(l.P[i].name)) ?? l.gross[0]; l.zeig(cam, P); }; return true;
  }
  async uebung(U, vor = false) {
    this.beende(); this.halt = true; this.merk = []; this.stelle = null; const nr = this.lad = (this.lad || 0) + 1, { P } = this.w; const k = this.karte(true); el('h2', U.name, k); el('p', 'Wird vorbereitet', k);
    if (!await this.fahrzeug(U.fz) || nr !== this.lad || !this.an) return;
    if (!await this.menschen(!!U.leute) || nr !== this.lad || !this.an) return;
    if (U.zug && !this.ctx.zug) { for (let i = 0; i < 80 && !this.ctx.zug; i++) { await new Promise(r => setTimeout(r, 100)); if (nr !== this.lad || !this.an) return; } if (!this.ctx.zug) { k.replaceChildren(); el('h2', 'Nicht geladen', k); el('p', 'Die Züge ließen sich nicht laden. Bitte noch einmal versuchen.', k); this.knopf(k, ...this.raus()); return; } }
    const mitte = U.ort || (U.wo === 'ampel' ? [90, 2154] : U.id === 'losfahren' ? [165, 1940] : U.id === 'links' ? [100, 2158] : [165.5, 2070]); await this.w.jump(...mitte, PI, true); if (nr !== this.lad || !this.an) return;
    this.lauf = new Lauf(this, U, this.nr[U.id] || 0, vor); this.w.place(...this.lauf.platz); if (P.view === 'far') P.view = 'third'; this.w.cam.set = false; const txt = typeof U.text === 'function' ? U.text(this.lauf) : U.text; if (vor) { this.los(true); return; }
    k.replaceChildren(); const h = el('div', null, k, 'kopf'); el('h2', U.name, h); this.knopf(h, ...this.raus()); el('p', txt, k); const r = el('div', null, k, 'reihe'); this.knopf(r, 'Los geht es', () => this.los(false), true).focus({ preventScroll: true }); this.knopf(r, 'Erst vormachen', () => this.los(true)); this.vorlesen(r, txt); this.sprich(txt);
  }
  los(vor) {
    const u = this.lauf, U = u.U; u.vor = this.bot = vor; this.halt = false; this.still(); this.dom.replaceChildren(); document.body.classList.remove('uebK'); const b = el('div', null, this.dom); b.id = 'uBar'; b.setAttribute('aria-live', 'polite'); this.zeile = el('p', '', b); const p = el('div', null, b); this.pkt = U.schritte.map(() => el('span', null, p, 'p')); this.lobE = el('span', '', p, 'lob'); this.lobT = 0; U.leiste?.(b, p); this.knopf(p, vor ? 'Selbst üben' : 'Abbrechen', () => vor ? U.nochmal ? U.nochmal() : this.stelle ? this.abStelle(false) : this.uebung(U) : U.zurueck ? U.zurueck() : this.menue());
    const T = el('div', null, this.dom); T.id = 'uTl'; if (U.tasten.length > 4) T.className = 'f5'; this.kn = {}; for (const t of U.tasten) { const n = el('button', null, T, 'uT'); n.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${BILD[t]}</svg>`; el('span', TASTEN[t][0], n); el('kbd', 'Taste ' + TASTEN[t][2], n); n.addEventListener('pointerdown', e => { e.preventDefault(); if (!this.bot) this.tu(t); }); n.onclick = e => { if (!e.detail && !this.bot) this.tu(t); n.blur(); }; this.kn[t] = n; }
    this.letzt = ''; if (this.text) { const t = this.text; this.text = ''; this.sag(t); } this.punkte();
  }
  sag(t) { if (t === this.text) return; this.text = t; if (this.zeile && !this.halt) { this.zeile.textContent = (this.bot ? 'Vormachen: ' : '') + t; this.rede = t; this.redeT = .35; } } // erst vorlesen, wenn der Hinweis stehen bleibt
  punkte(neu) { this.pkt?.forEach((p, i) => p.classList.toggle('an', this.lauf?.gut[i] === true)); if (neu != null && !this.bot && this.lobE) { this.lobE.textContent = 'Gut!'; this.lobT = 1.6; } }
  // Alle paar Meter den Stand merken, damit nach einem Fehler nur die schwierige Stelle noch einmal kommt. Liegt nur im Arbeitsspeicher, bis die Übung endet
  merken(u, P) { const M = this.merk, l = M[M.length - 1]; if (l && hyp(P.x - l.x, P.z - l.z) < (u.fuss ? .5 : 2)) return; M.push({ x: P.x, z: P.z, yaw: P.yaw, v: P.v, zeit: this.ctx.uniforms.time.value, u: foto(u), A: u.autos.map(foto), M: u.leute.map(foto), B: u.bahn?.foto() }); if (M.length > 160) M.shift(); }
  abStelle(vor) {
    const u = this.lauf, o = this.stelle, { P } = this.w; if (!u || !o) return; zurueck(u, o.u); u.autos.forEach((a, i) => zurueck(a, o.A[i])); u.leute.forEach((a, i) => zurueck(a, o.M[i])); u.bahn?.zurueck(o.B); for (const a of u.autos) a.setz(); for (const a of u.leute) a.setz();
    if (u.sig) this.ctx.uniforms.time.value += ((o.zeit - this.ctx.uniforms.time.value) % 46 + 46) % 46; this.sieht = null; this.arm = 0; if (this.altV) { P.view = this.altV; this.altV = null; } this.w.cam.yaw = 0; this.hx = this.hz = this.hy = null; this.merk = []; this.w.place(o.x, o.z, o.yaw); P.v = Math.min(o.v, 2); this.w.cam.set = false; this.text = 'Noch einmal ab hier.'; this.los(vor);
  }
  stopp(t, weit) {
    const u = this.lauf; if (!u || this.halt) return; this.halt = true; this.fehl = (this.fehl || 0) + 1; const { P } = this.w; P.v = 0; for (const a of u.autos) a.soll = a.v = 0; const U = u.U; this.bot = false; this.w.joy.on = false; this.zeile = null;
    weit ||= u.fuss ? 1.6 : 20; this.stelle = this.merk.findLast(o => hyp(o.x - P.x, o.z - P.z) >= weit) || this.merk[0]; const oft = this.fehl > 1, kann = U.schritte.filter((_, i) => u.gut[i] === true).map(x => x[0]); // was schon geklappt hat, steht immer dabei
    const k = this.karte(true); el('h2', oft ? 'Fast! Das üben wir noch einmal' : 'Kurz anhalten', k); el('p', t, k); if (kann.length) { const L = el('ul', null, k); const l = el('li', null, L); l.innerHTML = JA; el('div', 'Das klappt schon: ' + kann.join(', '), l); } else el('p', oft ? 'Schau dir an, wie es geht. Danach bist du wieder dran.' : 'Fehler gehören zum Üben. Hier passiert dir nichts.', k);
    const r = el('div', null, k, 'reihe'), S = [['Diese Stelle noch einmal', () => this.abStelle(false)], ['Zeig es mir', () => this.abStelle(true)]]; if (oft) S.reverse(); S.forEach(([a, f], i) => { const b = this.knopf(r, a, f, !i); if (!i) b.focus({ preventScroll: true }); }); this.knopf(r, 'Von vorn', () => this.uebung(U)); this.knopf(r, ...this.raus()); this.sprich(t + (kann.length ? ' Das klappt schon: ' + kann.join(', ') + '.' : '')); this.letzt = 'stopp';
  }
  fertig(t) {
    const u = this.lauf; if (!u || this.halt) return; this.halt = true; const U = u.U, vor = this.bot; this.w.P.v = 0; this.zeile = null; if (vor) { this.w.joy.on = false; this.bot = false; } const offen = u.gut.filter(g => g !== true).length, n = offen ? offen > 2 ? 1 : 2 : 3, i = UEB.indexOf(U); this.erg = { id: U.id, n, gut: u.gut.map(g => g === true), vor, stopps: this.fehl || 0 }; this.letzt = 'fertig';
    const dran = !vor && this.fehl > 0; if (!vor) { this.sterne[U.id] = Math.max(n, this.sterne[U.id] || 0); this.nr[U.id] = (this.nr[U.id] || 0) + 1; this.fehl = 0; }
    const k = this.karte(); el('h2', vor ? 'So geht es' : dran ? 'Drangeblieben und geschafft' : offen ? 'Geschafft' : 'Alles richtig', k); if (!vor) { const s = el('div', '★'.repeat(n) + '☆'.repeat(3 - n), k, 'uS'); s.setAttribute('aria-label', `${n} von 3 Sternen`); s.style.margin = '2px 0 8px'; } el('p', vor ? 'Das sind die Schritte. Jetzt bist du dran.' : t, k);
    const L = el('ul', null, k); U.schritte.forEach(([a, tipp], j) => { const g = u.gut[j] === true, l = el('li', null, L); l.innerHTML = g ? JA : NEIN; const d = el('div', a, l); if (!g) el('small', tipp, d); });
    const r = el('div', null, k, 'reihe'), W = UEB[i + 1]; if (vor) { if (this.stelle) this.knopf(r, 'Jetzt du an dieser Stelle', () => this.abStelle(false), true).focus({ preventScroll: true }); const b = this.knopf(r, this.stelle ? 'Ganze Übung' : 'Selbst üben', () => this.uebung(U), !this.stelle); if (!this.stelle) b.focus({ preventScroll: true }); } else { if (W && !this.vonWeg) this.knopf(r, 'Weiter: ' + W.name, () => this.uebung(W), true).focus({ preventScroll: true }); this.knopf(r, 'Noch einmal', () => this.uebung(U)); } this.knopf(r, ...this.raus(), this.vonWeg && !vor); this.sprich(vor ? 'So geht es. Jetzt bist du dran.' : t);
  }
  /* ---------- Schauen und Zeigen ---------- */
  druck(e) { if (e.repeat || this.halt || this.bot || !this.lauf || this.w.pause()) return; for (const t of this.lauf.U.tasten) if (TASTEN[t][1] === e.code) { this.tu(t); return; } }
  tu(t) { if (this.halt || !this.lauf) return; if (t === 'handL' || t === 'handR') { const v = t === 'handL' ? -1 : 1; this.hand(this.arm === v ? 0 : v); } else this.blick({ links: 'l', rechts: 'r', schulter: 's' }[t]); }
  blick(art) { if (this.sieht || !this.lauf) return; const { P, cam } = this.w; this.sieht = { art, t: 0, y: cam.yaw }; this.altV = P.view; P.view = 'first'; this.kn?.[{ l: 'links', r: 'rechts', s: 'schulter' }[art]]?.classList.add('an'); }
  hand(v) { this.arm = v; this.armT = 0; if (v) this.lauf.haende.push({ v, t: this.lauf.zeit }); this.kn?.handL?.classList.toggle('an', v < 0); this.kn?.handR?.classList.toggle('an', v > 0); }
  schau(dt) {
    const g = this.sieht, { P, cam } = this.w; if (!g) return; g.t += dt; const W = { l: 1.35, r: -1.35, s: 2.45 }[g.art], AN = .3, D = 1.15; if (this.lauf?.fuss) P.v = 0;
    const k = g.t < AN ? g.t / AN : g.t < D - AN ? 1 : (D - g.t) / AN, e = clamp(k, 0, 1); cam.yaw = W * e * e * (3 - 2 * e); cam.pitch = 0; cam.idle = 0; if (g.t >= AN && !g.da) { g.da = true; this.lauf?.blicke.push({ art: g.art, t: this.lauf.zeit }); }
    if (g.t >= D) { cam.yaw = 0; P.view = this.altV; this.altV = null; cam.set = false; this.sieht = null; for (const b of ['links', 'rechts', 'schulter']) this.kn?.[b]?.classList.remove('an'); }
  }
  armZeig(i, A, M) { // Handgelenk und Hand vom Lenker zur ausgestreckten Seite führen, i 0 rechts, 1 links
    const k0 = i ? Math.max(0, -this.armS) : Math.max(0, this.armS); if (k0 < .01) return; const k = k0 * k0 * (3 - 2 * k0), s = i ? -1 : 1, ich = this.w.P.view === 'first', T = this.T ||= { p: new THREE.Vector3(), q: new THREE.Quaternion(), r: new THREE.Quaternion(), m: new THREE.Matrix4(), o: new THREE.Vector3(), g: new THREE.Vector3(1, 1, 1), x: new THREE.Vector3(), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3() };
    T.z.set(-s, 0, 0); T.x.crossVectors(T.y, T.z); T.m.makeBasis(T.x, T.y, T.z); T.r.setFromRotationMatrix(T.m); T.o.set(ich ? s * .66 : s * .71, ich ? 1.3 : 1.47, ich ? -.12 : -.02).sub(T.p.set(0, .042, .082).applyQuaternion(T.r)); T.p.setFromMatrixPosition(M).lerp(T.o, k); T.q.setFromRotationMatrix(M).slerp(T.r, k); M.compose(T.p, T.q, T.g); A.set(0, .042, .082).applyMatrix4(M);
  }
  /* ---------- Vorlesen, nur mit einer Stimme, die auf dem Gerät liegt ---------- */
  stimme() { try { return speechSynthesis.getVoices().find(v => v.localService && /^de/i.test(v.lang)) || null; } catch { return null; } }
  sprich(t) { this.rede = ''; if (!this.lesen) return; const v = this.stimme(); if (!v) return; try { speechSynthesis.cancel(); const s = new SpeechSynthesisUtterance(t); s.voice = v; s.lang = 'de-DE'; s.rate = .95; speechSynthesis.speak(s); } catch { } }
  vorlesen(o, t) { // Schalter auf Menü und Startkarte. Manche Browser melden ihre Stimmen erst später, dann erscheint er nach
    const b = this.knopf(o, '', () => { this.lesen = !this.lesen; zeig(); if (this.lesen) this.sprich(t); else this.still(); }), zeig = () => { b.hidden = !this.stimme(); b.textContent = this.lesen ? 'Vorlesen ist an' : 'Vorlesen ist aus'; b.setAttribute('aria-pressed', this.lesen); }; zeig(); this.neuStimme = () => { if (b.isConnected) zeig(); };
  }
  still() { try { speechSynthesis.cancel(); } catch { } }
  /* ---------- Je Bild, vor dem Fahren ---------- */
  update(dt) {
    if (!this.an) return; const { P, joy } = this.w; if (this.w.pause()) return; const u = this.lauf;
    if (u && (P.fz.id !== u.U.fz || hyp(P.x - u.platz[0], P.z - u.platz[1]) > 260)) { this.zu(false); return; } // übers Menü woanders hingesprungen
    if (this.rede && (this.redeT -= dt) <= 0) { const t = this.rede; this.rede = ''; this.sprich(t); } this.armT = (this.armT || 0) + dt; if (this.arm && this.armT > 4) this.hand(0); this.armS += clamp(this.arm - this.armS, -dt * 3.2, dt * 3.2);
    if (this.halt) { P.v = 0; if (u) { P.x = this.hx ?? P.x; P.z = this.hz ?? P.z; P.yaw = this.hy ?? P.yaw; } return; }
    this.hx = P.x; this.hz = P.z; this.hy = P.yaw; if (!u) return; this.hx = this.hz = this.hy = null; u.zeit += dt; if (!u.fuss) P.v = Math.min(P.v, V_MAX); u.miss();
    this.schau(dt); for (const a of u.autos) a.update(dt); for (const a of u.leute || []) a.update(dt); u.U.tick(u, dt); this.zeigRing(u, dt); if (this.lobT > 0 && (this.lobT -= dt) <= 0) this.lobE.textContent = ''; if (!this.halt) this.merken(u, P); if (this.halt) { this.hx = P.x; this.hz = P.z; this.hy = P.yaw; return; }
    if (this.bot) this.fahr(u, joy, P);
  }
  zaehne(G) { // Haifischzähne, je Gruppe drei Dreiecke, nur solange die Übung läuft
    if (this.weiss) return; const da = [...this.w.traffic.strasse?.kachel?.values() || []].flatMap(k => k.l).filter(l => l.art === 10); // liegen sie schon in strasse.json (schulumfeld3 Teil 8), nicht doppelt zeichnen
    G = G.filter(([x, z]) => !da.some(l => l.P.some((v, i) => !(i & 1) && hyp(v - x, l.P[i + 1] - z) < 6))); if (!G.length) return; const V = [], H = (x, z) => V.push(x, this.w.city.ride(x, z, this.w.P.y) + .02, z);
    for (const [x, z, b, dx, dz] of G) for (let i = 0; i < 3; i++) { const e = b / 3, m = (i - 1) * e, h = e * .42, p = (a, q) => [x + dx * a - dz * q, z + dz * a + dx * q]; H(...p(.55, m)); H(...p(-.55, m - h)); H(...p(-.55, m + h)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(V.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); this.weiss = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#e4e4df', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.weiss.receiveShadow = true; this.w.scene.add(this.weiss);
  }
  zeigRing(u, dt) {
    const k = u.kreis; if (!k) { if (this.ring) this.ring.visible = false; return; } if (!this.ring) { this.ring = new THREE.Mesh(new THREE.RingGeometry(.55, .78, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ffc400', transparent: true, opacity: .9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.ring.renderOrder = 4; this.w.scene.add(this.ring); }
    this.ring.visible = true; this.ring.position.set(k[0], this.w.city.ride(k[0], k[1], this.w.P.y) + .05, k[1]); this.ring.scale.setScalar(1 + .08 * Math.sin(u.zeit * 4));
  }
  fahr(u, joy, P) { // Vormachen: lenkt über dasselbe Lenkfeld wie die Finger
    const B = u.U.bot(u); joy.on = true; joy.id = 'vor'; if (u.fuss) { const g = Math.atan2(-(B.punkt[0] - P.x), -(B.punkt[1] - P.z)), r = winkel(g - P.yaw - this.w.cam.yaw), m = B.v ? .74 : 0; joy.x = -Math.sin(r) * m; joy.y = -Math.cos(r) * m; return; }
    const L = B.weg || u.achse, o = L.ort(P.x, P.z), g = L.bei(o.s + 2.4 + P.v * .55, B.q || 0), e = winkel(Math.atan2(-(g.x - P.x), -(g.z - P.z)) - P.yaw), st = clamp(-e * 2.4, -1, 1); joy.x = P.v < .05 ? 0 : Math.sign(st) * ((Math.abs(st) / 1.12) ** .74 + .07); joy.y = B.v < .15 ? P.v > .12 ? .8 : 0 : P.v < B.v - .1 ? -.7 : P.v > B.v + .35 ? .8 : 0;
  }
}
