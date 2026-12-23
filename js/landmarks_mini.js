// Baukasten der iPhone Stufe: gleiche Bauten, aber kleine Teile entfallen und Rundungen werden gröber.
// Wird nur für die Fernfassung bei ctx.spar benutzt. Der normale Kit bleibt unberührt, am Rechner ändert sich nichts.
import { Kit, T } from './landmarks_kit.js';
const { min, max, ceil, hypot, abs } = Math;
const FLAECHE = .22;   // m²: kleinere Seitenflächen entfallen einzeln, Teile unter TEIL entfallen ganz
let TEIL = .55;
// Bauten, deren normale Fernfassung über 3.000 Dreiecken liegt; Zahl: ab welcher Größe in m² ein Teil bleibt. Alle anderen behalten den normalen Kit.
export const MINI = { paulusplatz:.5, brauereiturm:.5, darz:.3, rosenhoehe_tor:.3, johannesplatz:.3, prinz_georg_palais:.3, kavaliershaus_jagdhof:.3, bismarck51:.3, michaelskirche:.4, pretlacksches_gartenhaus:.3, kasino89:.3, jugendherberge:.3, schloss:1.1, landesmuseum:1.1, waldspirale:.55, jagdschloss_kranichstein:.55, russische_kapelle:.55, ausstellungsgebaeude:.7, altes_rathaus:.3, kollegiengebaeude:.7, hauptbahnhof:.55, ludwigsmonument:.4,
  johanneskirche:.55, hochzeitsturm:.45, weisser_turm:.4, st_elisabeth:.55, ludwigskirche:.4, wilhelminenstrasse:.3, stadtkirche:.45, ernst_ludwig_haus:.4 };
// Linienzug vereinfachen (Douglas Peucker), Enden bleiben
const duenn = (P, tol) => { if (P.length < 3) return P; const a = P[0], b = P[P.length-1], dx = b[0]-a[0], dy = b[1]-a[1], L = hypot(dx, dy); let m = 0, k = 0;
  for (let i = 1; i < P.length-1; i++) { const d = L > 1e-6 ? abs((P[i][0]-a[0])*dy - (P[i][1]-a[1])*dx)/L : hypot(P[i][0]-a[0], P[i][1]-a[1]); if (d > m) { m = d; k = i; } }
  return m <= tol ? [a, b] : [...duenn(P.slice(0, k+1), tol).slice(0, -1), ...duenn(P.slice(k), tol)]; };
const ring = (P, tol) => { if (P.length < 5) return P; let k = 0, m = -1; P.forEach((q, i) => { const d = hypot(q[0]-P[0][0], q[1]-P[0][1]); if (d > m) { m = d; k = i; } }); const Q = [...duenn(P.slice(0, k+1), tol).slice(0, -1), ...duenn([...P.slice(k), P[0]], tol).slice(0, -1)]; return Q.length > 2 ? Q : P; };

export class KitMini extends Kit {
  constructor(name) { super(false, true); TEIL = MINI[name] ?? .55; }
  get sx() { const e = this.e; return [hypot(e[0],e[1],e[2]), hypot(e[4],e[5],e[6]), hypot(e[8],e[9],e[10])]; }
  box(x0, y0, z0, x1, y1, z1, skip = '') { const s = this.sx, a = abs(x1-x0)*s[0], b = abs(y1-y0)*s[1], c = abs(z1-z0)*s[2]; if (max(a*b, b*c, a*c) < TEIL) return;
    if (a*b < FLAECHE) skip += 'zZ'; if (b*c < FLAECHE) skip += 'xX'; if (a*c < FLAECHE) skip += 'yY'; if (c < .3 && a > 2) skip += 'y'; super.box(x0, y0, z0, x1, y1, z1, skip); }
  lathe(cx, cz, prof, seg, o = {}) { if (this.stab) { const [, [r], [r1, L]] = prof, P = t => [[t,-t],[t,t],[-t,t],[-t,-t]].map(q => [q[0]*.8, q[1]*.8]); return super.loft(P(r), 0, P(r1), L); }
    const s = this.sx, R = max(...prof.map(q => abs(q[0])))*max(s[0], s[2]), H = (max(...prof.map(q => q[1]))-min(...prof.map(q => q[1])))*s[1]; if (R*2*max(H, R) < min(TEIL*.6, .16)) return;
    if (o.facet) return super.lathe(cx, cz, prof, seg, o); if (o.rillen) return super.lathe(cx, cz, duenn(prof, .06), seg, o); const voll = ((o.a1 ?? 6.283)-(o.a0 ?? 0))/6.283, n = min(ceil(seg*.5), max(2, ceil((R < .6 ? 6 : R < 1.5 ? 8 : R < 4 ? 10 : R < 7 ? 14 : 20)*voll)));
    super.lathe(cx, cz, duenn(prof, max(.035, R*(R > 4 ? .012 : .045))/max(.01, s[1])), n*2-1, o.rib ? { ...o, rib:null } : o); }   // der Kit halbiert die Teilung in der Fernfassung
  ball(x, y, z, r, seg = 10, sy = 1) { const p = []; for (let i = 0; i <= 3; i++) { const a = -Math.PI/2+Math.PI*i/3; p.push([Math.cos(a)*r, y+Math.sin(a)*r*sy]); } const s = this.sx; if (r*r*4*max(...s)**2 < .12) return; super.lathe(x, z, p, 11); }
  rod(a, b, r, seg = 6, r1 = r) { const L = hypot(b[0]-a[0], b[1]-a[1], b[2]-a[2])*max(...this.sx); if (L*r*2 < .08) return; this.stab = 1; super.rod(a, b, r, 4, r1); this.stab = 0; }
  shape(pts, z0, z1, holes = []) { const X = pts.map(q => q[0]), Y = pts.map(q => q[1]), s = this.sx, a = (max(...X)-min(...X))*s[0], b = (max(...Y)-min(...Y))*s[1], c = abs(z1-z0)*s[2]; if (max(a*b, b*c, a*c) < TEIL) return;
    this.klein = c < 1.2; super.shape(ring(pts, .06), c < .25 ? z1 : z0, z1, holes.map(h => ring(h, .06))); this.klein = false; }
  quad(a, b, c, d, uv) { if (this.klein && hypot(b[0]-a[0], b[1]-a[1], b[2]-a[2])*hypot(d[0]-a[0], d[1]-a[1], d[2]-a[2])*max(...this.sx)**2 < FLAECHE) return; super.quad(a, b, c, d, uv); }
  archPts(u, y, w, h, type, n) { return super.archPts(u, y, w, h, type, min(n, w < 1.4 && type !== 3 ? 3 : 4)); }
  cross(cx, y, cz, h, ang = 0) { const w = h*.05, f = (a, b, c, d) => super.box(a, b, -w*.6, c, d, w*.6, 'yY'); this.push().move(cx, y, cz).rotY(ang); f(-w, 0, w, h); f(-h*.27, h*.6, h*.27, h*.6+2*w); f(-h*.14, h*.8, h*.14, h*.8+2*w); this.pop(); }
  kreuz(x, y, z, h, ang, farbe) { this.set(farbe, T.GOLD); this.cross(x, y, z, h, ang); }   // Russische Kapelle
  tree(x, y, z, h, r) { const s = this.state; this.set(0x4f6b2c, T.LEAF); this.ball(x, y+h*.62, z, r, 7, .95); this.restore(s); }
  // Figuren: Netz auf ein grobes Raster zusammenziehen
  figure(x, y, z, h, ang = 0, o = {}) { const b = this.nv, i0 = this.ix.length; super.figure(x, y, z, h, ang, o); const g = h*max(...this.sx)*(h > 4 ? .06 : .085), M = new Map(), neu = [], p = this.p.slice(b*3), n = this.n.slice(b*3), t = this.t.slice(b*2), I = this.ix.slice(i0); let N = 0;
    this.nv = b; for (const [A, w] of [[this.p,3],[this.n,3],[this.t,2],[this.c,4],[this.mt,4]]) A.length = b*w; this.ix.length = i0; const S = [];
    for (let i = 0; i < p.length/3; i++) { const k = [0,1,2].map(q => Math.round(p[i*3+q]/g)).join(); let q = M.get(k); if (q === undefined) { q = N++; M.set(k, q); S.push([0,0,0,0,0,0,0,0,0]); } const e = S[q]; for (let j = 0; j < 3; j++) { e[j] += p[i*3+j]; e[j+3] += n[i*3+j]; } e[6] += t[i*2]; e[7] += t[i*2+1]; e[8]++; neu.push(q); }
    for (const e of S) { const l = hypot(e[3], e[4], e[5]) || 1; this.vtx([e[0]/e[8], e[1]/e[8], e[2]/e[8]], [e[3]/l, e[4]/l, e[5]/l], e[6]/e[8], e[7]/e[8]); }
    const da = new Set(); for (let i = 0; i < I.length; i += 3) { const [a, c, d] = [neu[I[i]-b], neu[I[i+1]-b], neu[I[i+2]-b]]; if (a === c || c === d || a === d) continue; const k = [a,c,d].sort((u, v) => u-v).join(); if (da.has(k)) continue; da.add(k); this.ix.push(a+b, c+b, d+b); } }
}
