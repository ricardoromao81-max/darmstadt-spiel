// Fußgängerzone Wilhelminenstraße: runde Pflasterbeete mit Rasen und Reling, Sitzbänke, Kaffeetische mit Pflanzkästen, Verkehrszeichen
import { T, circle } from './landmarks_kit.js';
export const F = {};
// x, z, Höhe gegen den Bezugspunkt (aus DGM1), Halbachse längs, Halbachse quer. Dieselbe Liste liegt in pipeline/beete.json
export const BEETE = [[-11.5,82,-.12,2.9,2.2],[-8.5,97,-.18,2.9,2.2],[-4.5,118,-.24,2.9,2.2],[.3,136,-.14,3.9,2.5],[9,179,0,3.9,2.5],[4.8,196,.16,2.9,2.2],[9,231,.73,2.9,2.2],[25.3,257.5,1.28,3.9,2.5],[33.5,289.5,2.14,3.9,2.5],[38.5,317,3.8,2.9,2.2],[44.5,345.5,5.69,2.9,2.2]];
const C0 = [9,179], ANG = .2175, cs = Math.cos(ANG), sn = Math.sin(ANG), loc = (x, z) => { const a = x - C0[0], b = z - C0[1]; return [a*cs - b*sn, a*sn + b*cs]; };
F.wilhelminenstrasse = { ids:[], c:C0, ang:ANG, door:[3.4,0], foot:circle(0,0,2,10), build(k) {
  for (const [x, z, dy, a, b] of BEETE) { const [lx, lz] = loc(x, z), hi = k.hi;
    k.push().move(lx, dy, lz).scale(b, 1, a); const seg = hi ? 36 : 14;
    // Pflaster schwingt vom Boden in die Höhe, oben Rasen
    k.set(0x8d7263, T.ASHLAR, 1, 1); k.lathe(0, 0, [[1.34,-.5],[1.34,-.02],[1.2,.07],[1.06,.22],[.96,.45],[.9,.74],[.84,.86],[.78,.88]], seg);
    k.set(0x4a5d30, T.GREEN); k.lathe(0, 0, [[.78,.86],[.5,.93],[0,.96]], seg);
    k.pop(); k.push().move(lx, dy, lz);
    if (hi) { k.set(0x2f3a36, T.BRONZE); let p = null; const n = 28; for (let i = 0; i <= n; i++) { const t = i/n*Math.PI*2, q = [Math.cos(t)*b*.8, 1.06, Math.sin(t)*a*.8]; if (p) k.rod(p, q, .02, 5); if (i % 2) k.rod([q[0],.82,q[2]], q, .014, 4); p = q; } }
    // Bank aus dunklem Drahtgeflecht, angelehnt zur Straßenmitte hin
    const s = lx > 0 ? -1 : 1; k.push().move(s*(b + .55), 0, a*.25); k.set(0x26302d, T.BRONZE); const w = 1.05;
    k.box(-.24,.42,-w,.24,.46,w); k.push().move(-s*.25,.44,0).rotZ(s*.16); k.box(-.02,0,-w,.02,.44,w); k.pop(); for (const e of [-w+.15, w-.15]) k.box(-.2,-.1,e-.02,.2,.42,e+.02); k.pop();
    k.pop(); }
  // Zeichen "Verbot für Radfahrer" am südlichen Eingang der Zone, wie auf den Fotos
  const tafel = (x, z, y) => { const [lx, lz] = loc(x, z); k.push().move(lx, y, lz); k.set(0x59605f); k.rod([0,-.3,0],[0,2.9,0],.035,8); for (const s of [1,-1]) { k.set(0xc3242b); k.shape(circle(0,2.6,.31,24), s > 0 ? .03 : -.05, s > 0 ? .05 : -.03); k.set(0xf4f4f1); k.shape(circle(0,2.6,.24,24), s > 0 ? .04 : -.06, s > 0 ? .06 : -.04); k.set(0x1d1f20); const e = s > 0 ? .066 : -.066; for (const u of [-.1,.1]) { let p = null; for (let i = 0; i <= 12; i++) { const t = i/12*Math.PI*2, q = [u+Math.cos(t)*.06, 2.55+Math.sin(t)*.06, e]; if (p) k.rod(p, q, .008, 4); p = q; } } for (const [m, n] of [[[-.1,2.55],[-.04,2.65]],[[-.04,2.65],[.07,2.65]],[[-.04,2.65],[0,2.55]],[[0,2.55],[.07,2.65]],[[.1,2.55],[.06,2.69]]]) k.rod([m[0],m[1],e],[n[0],n[1],e],.008,4); } k.pop(); };
  tafel(27.3, 283, 1.9); tafel(37.2, 281.5, 1.9);
  // Holzkästen mit Sträuchern vor den Lokalen (Braustüb'l, Jamy's)
  for (const [x, z, y] of [[37.6,344,5.35],[38.6,349,5.75],[36.2,338,4.75],[39.5,353,6.05],[3.7,206,.25],[4.4,209.4,.3],[2.9,202.6,.2]]) { const [lx, lz] = loc(x, z); k.push().move(lx, y, lz); k.set(0x9a7650); k.box(-.32,-.3,-.65,.32,.5,.65); k.set(0x476a2b, T.LEAF); for (let i = 0; i < 7; i++) { const u = -.5+i*.17; k.ball((i%2-.5)*.2, .8+(i*37%10)*.045, u, .26+(i*53%7)*.02, 7, 1.25); } k.pop(); }
}};
export const SOLIDS = BEETE.flatMap(([x,z,,a,b]) => a > 3 ? [[x+sn*1.4,z+cs*1.4,b*1.12],[x,z,b*1.15],[x-sn*1.4,z-cs*1.4,b*1.12]] : [[x+sn*.5,z+cs*.5,b*1.15],[x-sn*.5,z-cs*.5,b*1.15]]);
/* Paket abrunden */
