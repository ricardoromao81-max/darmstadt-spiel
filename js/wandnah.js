// Fotofronten in der Nähe in voller Schärfe (nur iPhone Stufe). Die großen Blätter je Kachel bleiben klein, davor stehen die nächsten Wände als eigene, gepackte Bilder. Paket wandnah
const NAH = 45, WEG = 62, PUNKTE = 2e6, ANZAHL = 14, SCHNELL = 10; // m, m, Bildpunkte aller Wände zusammen (rund 1,3 MB gepackt), Zeichenaufrufe, m/s
export class WandNah {
  constructor(city) { this.city = city; this.da = new Map(); this.liste = new Map(); this.plan = fetch('data/wand.json').then(r => r.ok ? r.json() : {}).then(j => { this.J = j; }).catch(() => { this.J = {}; }); }
  // Wände einer Kachel mit Lage: Mitte, halbe Länge, Richtung, Blickseite
  waende(key) {
    let L = this.liste.get(key); if (L) return L; L = []; const D = this.city.photo?.[key] || [], J = this.J[key] || [], [kx, kz] = key.split(',').map(k => k * 500);
    D.forEach((d, i) => d.w.forEach((w, j) => { const q = J[i]?.[j]; if (!q) return; let a = 1e9, b = -1e9; for (const f of w.slice(8)) for (let k = 0; k < f.length; k += 2) { a = Math.min(a, f[k] / 100); b = Math.max(b, f[k] / 100); } const m = (a + b) / 2; L.push({ id: `${key.replace(',', '_')}_${i}_${j}`, key, d, w, j, q, x: kx + w[0] + w[2] * m, z: kz + w[1] + w[3] * m, h: (b - a) / 2, ux: w[2], uz: w[3] }); }));
    this.liste.set(key, L); return L;
  }
  update(x, z, v) {
    const C = this.city; if (!this.J || !C.ctx.los) return; for (const k of this.liste.keys()) if (!C.live.has(k)) this.liste.delete(k);
    const K = []; for (const [key, c] of C.live) { if (C.dist(c.cx, c.cz, x, z) > WEG || !C.photo?.[key] || C.mods.plan?.fotos(key)) continue; for (const o of this.waende(key)) { const dx = x - o.x, dz = z - o.z, l = dx * o.ux + dz * o.uz, n = dx * o.uz - dz * o.ux; if (n < -1) continue; const s = Math.hypot(Math.max(0, Math.abs(l) - o.h), n); if (s < (this.da.has(o.id) ? WEG : NAH)) K.push([s - (this.da.has(o.id) ? 6 : 0), o, c]); } }
    K.sort((a, b) => a[0] - b[0]); const soll = new Set(); let p = 0; for (const [, o] of K) { const n = o.q[2] * o.q[3]; if (soll.size >= ANZAHL) break; if (p + n > PUNKTE) continue; p += n; soll.add(o.id); }
    for (const [id, q] of this.da) if (!soll.has(id) || !q.parent) { this.da.delete(id); this.frei(q); }
    if (v > SCHNELL || this.laden) return; const n = K.find(([, o]) => soll.has(o.id) && !this.da.has(o.id)); if (!n) return; const [, o, c] = n, [x0, y0, W, H] = o.q, [Sw, Sh] = o.d.s, w = o.w.slice(); w.g = o.w.g;
    w[4] = (w[4] * Sw - x0) / W; w[6] *= Sw / W; w[5] = (w[5] * Sh - y0) / H; w[7] *= Sh / H; this.laden = true;
    const q = C._photo(o.key, { f: 'wand/' + o.id + '.webp', s: [W, H], w: [w], l: [o.d.l?.[o.j] || [182, 182, 182]] }, c.grp, c.loch, () => { this.laden = false; }); q.updateMatrixWorld(true); this.da.set(o.id, q);
  }
  frei(q) { q.parent?.remove(q); q.geometry.dispose(); q.material.userData.t?.dispose(); q.material.dispose(); }
}
