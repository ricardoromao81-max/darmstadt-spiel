// Verkehrsregeln je Ort (StVO, eKFV), gerechnet aus OpenStreetMap. Lädt mit dem ersten anderen Fahrzeug, fürs Fahrrad erst nach dem Losfahren.
// data/regeln.json: Arten siehe regeln_bau.py. Tempolimits stehen in verkehr.json.
import { NET } from './street.js';
const Z = 40, klemm = (v, a, b) => Math.min(b, Math.max(a, v));
// Ab 1. März 2027 gilt "Radverkehr frei" auch für E-Scooter (StVO § 39 Absatz 7a, BGBl. 2026 I Nr. 32)
export const NEU27 = () => Date.now() >= Date.UTC(2027, 1, 28, 23);
export const REG = {
  fz: null, ready: false, p: null, stunde: 12,
  lade() {
    return this.p ||= Promise.all([fetch('data/regeln.json').then(r => { if (!r.ok) throw Error('regeln.json ' + r.status); return r.json(); }), NET.fetch()]).then(([d]) => {
      let n = 0; for (const w of d.w) n += (w.length - 3) / 2; const A = this.a = new Uint8Array(n), S = this.s = new Float32Array(n * 4); let i = 0, x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
      for (const w of d.w) { let x = w[1] / d.s, z = w[2] / d.s; for (let k = 3; k < w.length; k += 2) { const X = x + w[k] / d.s, Y = z + w[k + 1] / d.s; A[i] = w[0]; S.set([x, z, X, Y], i++ * 4); x0 = Math.min(x0, x, X); x1 = Math.max(x1, x, X); z0 = Math.min(z0, z, Y); z1 = Math.max(z1, z, Y); x = X; z = Y; } }
      // Raster in flachen Feldern, das spart Speicher auf dem Handy
      const X0 = this.x0 = Math.floor(x0 / Z), Z0 = this.z0 = Math.floor(z0 / Z), B = this.b = Math.floor(x1 / Z) - X0 + 1, H = this.h = Math.floor(z1 / Z) - Z0 + 1, G = this.g = new Uint32Array(B * H + 1), je = f => { for (let i = 0; i < n; i++) { const k = i * 4, a1 = Math.floor(Math.max(S[k], S[k + 2]) / Z) - X0, b1 = Math.floor(Math.max(S[k + 1], S[k + 3]) / Z) - Z0; for (let a = Math.floor(Math.min(S[k], S[k + 2]) / Z) - X0; a <= a1; a++) for (let b = Math.floor(Math.min(S[k + 1], S[k + 3]) / Z) - Z0; b <= b1; b++) f(b * B + a, i); } };
      je(q => G[q + 1]++); for (let q = 0; q < B * H; q++) G[q + 1] += G[q]; const L = this.l = new Uint32Array(G[B * H]), E = G.slice(); je((q, i) => { L[E[q]++] = i; });
      this.t = d.t; this.v = new Map(); for (const v of d.v) { const o = { art: v[0], x: v[1] / d.s, z: v[2] / d.s, dx: v[3] / 100, dz: v[4] / 100 }, q = Math.floor(o.x / Z) * 10007 + Math.floor(o.z / Z), l = this.v.get(q); l ? l.push(o) : this.v.set(q, [o]); }
      for (const e of NET.E) if (e.f & 1) this.kante(e); this.ready = true;
    }).catch(e => { this.p = null; throw e; });
  },
  // alle Stücke im Umkreis: f(Art, Abstand, Richtung x, Richtung z)
  um(x, z, r, f) { const { a: A, s: S, g, l: I, b: B } = this, seen = new Set(), a0 = Math.max(0, Math.floor((x - r) / Z) - this.x0), a1 = Math.min(B - 1, Math.floor((x + r) / Z) - this.x0), b0 = Math.max(0, Math.floor((z - r) / Z) - this.z0), b1 = Math.min(this.h - 1, Math.floor((z + r) / Z) - this.z0); for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) for (let q = g[b * B + a], e = g[b * B + a + 1]; q < e; q++) { const i = I[q]; if (seen.has(i)) continue; seen.add(i); const k = i * 4, u = S[k + 2] - S[k], w = S[k + 3] - S[k + 1], l = u * u + w * w || 1e-6, t = klemm(((x - S[k]) * u + (z - S[k + 1]) * w) / l, 0, 1), d = Math.hypot(S[k] + u * t - x, S[k + 1] + w * t - z), L = Math.sqrt(l); if (d < r) f(A[i], d, u / L, w / L); } },
  // an der Straßenkante vermerken: ein Einbahnrichtung (1 mit, -1 gegen die Zeichenrichtung), ab Autobahn, ks Kraftfahrstraße, anl Anlieger frei (1 nur Kfz, 2 alle), zt Limit nach Uhrzeit
  kante(e) { const P = e.P, i = Math.floor((P.length / 2 - 1) / 2) * 2, u = P[i + 2] - P[i], w = P[i + 3] - P[i + 1], l = Math.hypot(u, w) || 1; let m = .8; this.um((P[i] + P[i + 2]) / 2, (P[i + 1] + P[i + 3]) / 2, .8, (a, d, x, z) => { const c = (u * x + w * z) / l; if (Math.abs(c) < .9) return; if (a == 20 || a == 21) e.anl = a - 19; else if (a == 22) e.ks = true; else if (a > 29) e.zt = this.t[a - 30]; if (a < 4 || a > 6 || d >= m) return; m = d; e.ein = Math.sign(c); e.ab = a == 6; }); },
  // Tempolimit in km/h zur Uhrzeit in der Simulation
  tempo(e) { const z = e.zt, h = this.stunde; return z && (z[1] < z[2] ? h >= z[1] && h < z[2] : h >= z[1] || h < z[2]) ? z[0] : e.v; },
  // nächstes Vorfahrtzeichen voraus: { o, f Abstand } bis r Meter. Rechts vor Links gilt an der Kreuzungsmitte
  vor(x, z, yaw, r) { const sx = -Math.sin(yaw), sz = -Math.cos(yaw); let b = null, m = r; for (let i = Math.floor((x - r) / Z); i <= Math.floor((x + r) / Z); i++) for (let j = Math.floor((z - r) / Z); j <= Math.floor((z + r) / Z); j++) for (const o of this.v.get(i * 10007 + j) || []) { const u = o.x - x, w = o.z - z, f = u * sx + w * sz; if (f < 0 || f >= m || Math.abs(u * sz - w * sx) > (o.art == 3 ? 4 : 6) || o.art < 3 && o.dx * sx + o.dz * sz < .7) continue; m = f; b = { o, f }; } return b; },
  // Was gilt hier? { weg: 'strasse' | 'rad' | 'frei' | 'fuss' | '', e: Straße, falsch: gegen die Einbahnstraße, radFrei: für Räder gegen die Richtung offen }
  hier(x, z, yaw, stunde, raw) {
    const zone = NET.inPed(x, z), sx = -Math.sin(yaw), sz = -Math.cos(yaw); let e = null, m = 1; NET.at(NET.seg, x, z, 9, (s, d) => { const k = s[4]; if (!(k.f & 1) || k.f & 32) return; const q = d / (k.w / 2 + .2); if (q < m) { m = q; e = k; } });
    if (e && !zone) { let q = 3.5, falsch = false, radFrei = false; this.um(x, z, 3.5, (a, d, u, w) => { if (a < 4 || a > 6 || d > q) return; q = d; falsch = u * sx + w * sz < -.75; radFrei = a == 4; }); return { weg: 'strasse', e, falsch, radFrei }; }
    let b = -1, D = zone ? 25 : 2.6, rad = 9; this.um(x, z, 25, (a, d) => { if (a == 0) rad = Math.min(rad, d); if (a == 0 || a > 3 && a < 10 || a > 19) return; const q = a > 9 && !zone ? d / 2 : d; if (q < D) { D = q; b = a % 10; } });
    if (rad < 1.8 && !zone && rad <= D) return { weg: 'rad' }; if (b < 0) { if (zone || rad > 3 && raw >= 64 && raw < 128) b = 2; else return { weg: '' }; } if (b == 3) b = stunde >= 20 || stunde < 9 ? 1 : 2; return { weg: b == 1 ? 'frei' : 'fuss' };
  },
  // Aufschlag auf die Weglänge für E-Bike und E-Scooter: verbotene Wege und falsche Richtungen möglichst meiden
  kost(id, stunde, router) {
    const M = new Map(), roll = id == 'scooter' && !NEU27(); return (e, vor) => { let q = M.get(e); if (!q) { const L = router.linie(e), i = L.length - 1 >> 1, a = L[i], b = L[i + 1], x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, yaw = Math.atan2(a[0] - b[0], a[1] - b[1]), R = this.hier(x, z, yaw, stunde, 0), g = R.weg == 'fuss' ? 5 : R.weg == 'frei' ? roll ? 5 : 1.4 : 1; let H = 0, r = 0; if (R.weg == 'strasse') { H = R.falsch; const G = this.hier(x, z, yaw + Math.PI, stunde, 0); r = G.falsch; if (R.radFrei && id == 'ebike') H = r = 0; } const n = R.e?.anl == 2 ? 3 : 1; M.set(e, q = [g * n * (H ? 4 : 1), g * n * (r ? 4 : 1)]); } return q[vor ? 0 : 1]; };
  }
};
