// Wahrzeichen Teil J: Löwentor, Häuser Behrens, Olbrich und Glückert, zwei Wassertürme, zwei Winkelbunker, Spanischer Turm, Südbahnhof, Christuskirche Eberstadt, Kunsthalle, Waldfriedhof.
// Grundrisse aus LoD2, Höhen aus DOM1 und DGM1, Lage aus Luftbild und OSM, Aufriss nach freien Fotos. Stufen: fein (hi), Ferne, sparsam (lite).
import { T, offsetPoly, rect } from './landmarks_kit.js';
const { sin, cos, PI, abs, max, min, hypot, floor, round } = Math;
export const J = {};
const stufen = f => function (k) { const h = k.hi; if (k.lite) k.hi = false; f.call(this, k, k.hi, k.lite); k.hi = h; };
// Streifen fester Breite entlang eines Linienzugs in der Wandebene, auf Gehrung
const streifen = (k, P, b, z0, z1) => { const n = P.length, N = P.map((p, i) => { const a = P[max(0, i-1)], c = P[min(n-1, i+1)], d = (u, v) => { const l = hypot(v[0]-u[0], v[1]-u[1]) || 1; return [-(v[1]-u[1])/l, (v[0]-u[0])/l]; }; const e = d(a, p), f = d(p, c), g = i === 0 ? f : i === n-1 ? e : [e[0]+f[0], e[1]+f[1]], l = hypot(...g) || 1, m = i && i < n-1 ? max(.6, (g[0]*e[0]+g[1]*e[1])/l) : 1; return [g[0]/l/m*b/2, g[1]/l/m*b/2]; });
  const L = P.map((p, i) => [p[0]+N[i][0], p[1]+N[i][1]]), R = P.map((p, i) => [p[0]-N[i][0], p[1]-N[i][1]]); for (let i = 0; i+1 < n; i++) { k.quad([R[i][0],R[i][1],z1],[R[i+1][0],R[i+1][1],z1],[L[i+1][0],L[i+1][1],z1],[L[i][0],L[i][1],z1]); if (k.hi) for (const S of [L, R]) k.quad([S[i][0],S[i][1],z1],[S[i+1][0],S[i+1][1],z1],[S[i+1][0],S[i+1][1],z0],[S[i][0],S[i][1],z0]); } };
const fenster = (k, u0, h0, u1, h1, c, r, z = .05, wc = 0xe9e7df) => { const s = k.state; if (k.hi) { k.set(wc); k.box(u0-.07,h0-.07,0,u1+.07,h1+.07,z-.01,'z'); } k.set(wc, T.WIN, c, r, floor((u0*37+h0*91)&255)); k.quad([u0,h0,z],[u1,h0,z],[u1,h1,z],[u0,h1,z],[[0,0],[1,0],[1,1],[0,1]]); k.restore(s); };
const wandflaeche = (k, w, h0, h1) => k.quad([0,h0,0],[w,h0,0],[w,h1,0],[0,h1,0]);

/* ---------- Löwentor an der Rosenhöhe: sechs Klinkerpfeiler mit Löwen, dazwischen Reliefgitter ---------- */
const TORZ = [-10.9,-6.5,-1.9,2.4,6.9,11];
export const SOLIDS_J = TORZ.flatMap(z => [[1579.3,-429.4+z,.75],[1580.7,-429.4+z,.75]]);
J.loewentor = { ids:[], c:[1580,-429.4], ang:0, door:[-4,0], foot:rect(-1.4,-11.6,1.4,11.7), build:stufen(function (k, hi, lite) {
  const KL = 0x5e3a3c, KL2 = 0x744a44, ST = 0x80857a, H = 7.25;
  const loewe = () => { const b = (x,y,z,a,h,t,n = 10) => { k.push().move(x,y,z).scale(a,h,t); k.ball(0,0,0,1,n); k.pop(); }; // sitzt, Blick nach Westen (minus x), Pranken über der Kante
    k.set(ST); if (lite) { b(.45,.5,0,.75,.58,.48,12); b(-.12,.85,0,.55,.72,.46,12); k.set(0x74796e); b(-.32,1.42,0,.52,.6,.56,12); k.set(ST); b(-.74,1.38,0,.24,.3,.28,8); for (const s of [-1,1]) k.box(-1.05,-.3,s*.27-.14,-.6,.85,s*.27+.14,'yX'); return; }
    b(.45,.5,0,.75,.55,.46,12); b(-.1,.85,0,.55,.7,.44,12); k.set(0x74796e); b(-.32,1.42,0,.5,.58,.54,12); k.set(ST); b(-.72,1.4,0,.24,.32,.3,10);
    for (const s of [-1,1]) { k.rod([-.5,.95,s*.26],[-.86,.1,s*.27],.17,8,.14); b(-.95,-.08,s*.27,.15,.24,.15,8); b(.55,.25,s*.4,.5,.28,.16,8); if (hi) { b(-.88,1.52,s*.12,.05,.05,.05,6); b(-.42,1.93,s*.3,.12,.13,.1,6); for (let i = 0; i < 9; i++) { const a = i/9*PI*2; b(-.5+.06*sin(a*2),1.42+sin(a)*.44,s*.02+cos(a)*.42,.13,.13,.13,6); } } }
    if (hi) { b(-.94,1.25,0,.1,.07,.16,8); k.rod([1.05,.2,.1],[.7,.05,.5],.06,6); } };
  TORZ.forEach((z, i) => { k.push().move(0,0,z); k.set(0x4c3234, T.BRICK); k.box(-1.35,-.6,-.6,1.35,.55,.6,'y'); k.set(KL, hi ? T.BRICKG : T.BRICK); k.box(-1.2,.55,-.5,1.2,H-.3,.5,'yY');
    k.set(KL2, T.BRICK); k.box(-1.28,H-.3,-.56,1.28,H,.56); if (!lite) { k.set(0xa87c5e, T.BRICK); for (const s of [-1,1]) if (hi) for (let y = .6; y < H-.45; y += .32) k.box(-1.27,y,s*.42-.07,-1.19,y+.17,s*.42+.07,'X'); else k.box(-1.25,.55,s*.42-.05,-1.19,H-.3,s*.42+.05,'XyY'); }
    k.push().move(0,H,0); loewe(); k.pop(); k.pop(); });
  // Torflügel mit Relief, die Mitte bleibt für den Weg offen
  const flug = (a, b) => { k.set(0x2e3354, lite ? T.PLAIN : T.BRONZE); k.box(-.09,.12,a,.09,1.85,b); if (!lite) { const n = max(1, round((b-a)/1.15)); for (let i = 0; i < n; i++) { const z0 = a+(b-a)*i/n+.06, z1 = a+(b-a)*(i+1)/n-.06; k.set(0x3f4570); k.box(-.14,.24,z0,-.09,1.73,z1,'X'); if (hi) { k.set(0x545b88); const c = (z0+z1)/2; k.push().move(-.15,.9,c).scale(.07,.42,.3); k.ball(0,0,0,1,8); k.pop(); k.push().move(-.16,1.35,c+.18).scale(.07,.2,.18); k.ball(0,0,0,1,8); k.pop(); k.rod([-.16,.3,c-.3],[-.16,.75,c-.15],.05,5); k.rod([-.16,.3,c+.28],[-.16,.75,c+.12],.05,5); } } } };
  for (const i of [0,1,3,4]) flug(TORZ[i]+.5, TORZ[i+1]-.5);
  k.set(0x4c3234, T.BRICK); k.box(-.3,-.4,-14.2,.3,1.9,-11.4,'y'); k.box(-.3,-.4,11.5,.3,1.9,13.2,'y');
  k.set(0x2b3b63); for (const z of [-2.7,2.4]) for (let i = 0; i < 6; i++) k.cyl(-3.2-i*2.1, z, .06, -.2, .95, hi ? 8 : 5);
})};

/* ---------- Haus Behrens, Alexandraweg 17 ---------- */
J.haus_behrens = { ids:[], c:[1142.5,-326], ang:.253, door:[1.5,-11.5], foot:[[-4.3,-8],[7.3,-8],[7.3,4.3],[5.4,4.3],[5.4,7.4],[-3.2,7.4],[-3.2,4.3],[-4.3,4.3]], build:stufen(function (k, hi, lite) {
  const P = 0xeeebe2, GR = [0x24453a, hi ? T.BRICKG : T.BRICK], BR = [0x6d4234, T.BRICK], ZI = [0x74493a, T.TILE], E = 6.75;
  const bell = (c, s = 1) => { const L = [[-2.95,6.45],[-2.6,6.75],[-2.2,7.35],[-1.75,8.3],[-1.35,9.2],[-.8,9.85],[0,10.25]].map(q => [q[0]*s, 6.45+(q[1]-6.45)*s]); return [...L, ...L.slice(0, -1).reverse().map(q => [-q[0], q[1]])].map(q => [c+q[0], q[1]]); };
  const giebel = (c, s, tief) => { const B = bell(c, s), A = [B[0][0], 6.45], Z = [B.at(-1)[0], 6.45]; k.set(P); k.shape([A, Z, ...B.slice(1, -1).reverse()], .0, .12); k.set(...BR); streifen(k, B.map(q => [c+(q[0]-c)*.965, q[1]-.12]), .34, 0, .22); k.set(...ZI); const O = B.map(q => [c+(q[0]-c)*1.03, q[1]+.06]); for (let i = 0; i+1 < O.length; i++) k.quad([O[i][0],O[i][1],.26],[O[i+1][0],O[i+1][1],.26],[O[i+1][0],O[i+1][1],-tief],[O[i][0],O[i][1],-tief]); };
  // Straßenseite nach Norden, u von links
  k.wall([7.3,-8],[-4.3,-8], w => { k.set(P); wandflaeche(k, w, 0, E); k.set(...BR); k.box(0,-.2,0,w,.35,.14,'z'); if (!lite) k.box(6.4,6.3,0,w,6.95,.3,'z');
    giebel(3.4, 1, 4.6); k.set(...GR);
    for (const s of [-1,1]) { streifen(k, [[3.4+s*1.62,0],[3.4+s*1.62,4.7],[3.4+s*1.5,5.5],[3.4+s*1.05,6.2],[3.4+s*.45,6.75],[3.4+s*.16,7.5],[3.4+s*.13,9.15]], .3, 0, .2); }
    streifen(k, [[.75,0],[.75,6.4]], .45, 0, .16); streifen(k, [[6.25,0],[6.25,7.3]], .55, 0, .3); streifen(k, [[10.75,0],[10.75,6.3]], .5, 0, .25); k.set(...BR); streifen(k, [[.22,0],[.22,6.5]], .4, 0, .22); streifen(k, [[11.35,0],[11.35,6.5]], .45, 0, .3);
    fenster(k, 2.2, .75, 4.6, 2.05, 5, 3, .1); fenster(k, 2.2, 3.75, 4.6, 5.3, 5, 4, .1);
    k.set(...GR); k.box(6.75,3.55,0,10.3,3.75,.22,'z'); k.box(6.75,5.1,0,10.3,5.3,.22,'z'); fenster(k, 6.9, 3.8, 10.15, 5.05, 7, 2, .08); k.set(...GR); if (!lite) for (let i = 0; i < 6; i++) k.box(6.86+i*.64,3.75,0,6.98+i*.64,5.1,.2,'z');
    // Portal, nach innen gestuft
    k.set(0x1c1f22); k.quad([7.3,.3,.03],[9.9,.3,.03],[9.9,2.95,.03],[7.3,2.95,.03]); for (const [i, c] of [[0,BR],[1,GR],[2,BR]].slice(0, lite ? 1 : 3)) { k.set(...c); const d = .34-i*.1, a = 7.0+i*.26, b = 10.2-i*.26; k.box(a,0,0,a+.26,3.2-i*.1,d,'z'); k.box(b-.26,0,0,b,3.2-i*.1,d,'z'); } k.set(...BR); k.box(7,2.95,0,10.2,3.25,.34,'z'); k.set(0x3a2a22); k.box(8.1,.3,0,9.1,2.6,.08,'z'); k.set(0xa9a296); k.box(7.3,-.3,0,9.9,.18,1.1,'z'); k.box(7.5,.18,0,9.7,.32,.7,'z'); });
  // Seiten und Rückseite
  const seite = (a, b, R, g) => k.wall(a, b, w => { k.set(P); wandflaeche(k, w, 0, E); k.set(...BR); k.box(0,-.2,0,w,.35,.12,'z'); k.box(0,6.35,0,w,6.9,.2,'z'); k.set(...GR); for (const u of [.3, w-.3]) streifen(k, [[u,0],[u,6.35]], .4, 0, .14); if (g) { giebel(g, .92, 4.2); k.set(...GR); if (!lite) for (const s of [-1,1]) streifen(k, [[g+s*1.6,0],[g+s*1.6,5.4],[g+s*.9,6.4],[g+s*.15,7.3],[g+s*.12,8.9]], .26, 0, .17); } for (const [u, h, W, H, c, r] of R) fenster(k, u-W/2, h, u+W/2, h+H, c, r); });
  seite([-4.3,-8],[-4.3,4.3], [[2,.9,1.3,1.6,3,3],[2,3.9,1.3,1.5,3,3],[6.2,.9,2.2,1.6,5,3],[6.2,3.9,2.2,1.5,5,3],[10.3,.9,1.1,1.6,2,3],[10.3,3.9,1.1,1.5,2,3]], 6.2);
  seite([7.3,4.3],[7.3,-8], [[2.2,3.9,1.2,1.5,3,3],[9.8,.9,1.2,1.6,3,3],[9.8,3.9,1.2,1.5,3,3]]);
  seite([-4.3,4.3],[7.3,4.3], [[2.2,4.3,1.3,1.7,3,3],[5.8,4.3,2.4,1.7,5,3],[9.4,4.3,1.3,1.7,3,3]]);
  // Erker nach Osten mit gerundetem Kupferdach, Terrasse nach Süden
  k.set(P); k.prism([[7.3,-3.4],[8.7,-2.4],[8.7,.6],[7.3,1.6]], 0, 5.4, false); k.set(0x9a5a45, T.SEAM); k.loft([[7.3,-3.6],[8.95,-2.5],[8.95,.7],[7.3,1.8]], 5.4, [[7.3,-2.6],[7.6,-1.8],[7.6,0],[7.3,.8]], 6.6);
  k.wall([8.7,.6],[8.7,-2.4], w => { fenster(k, .5, .9, 2.5, 2.5, 4, 3); fenster(k, .5, 3.5, 2.5, 5, 4, 3); }); k.set(P); k.prism([[-3.2,4.3],[5.4,4.3],[5.4,7.4],[-3.2,7.4]], -1.5, 4.0); k.wall([-3.2,7.4],[5.4,7.4], w => { for (const u of [1.8,4.3,6.8]) fenster(k, u-.75, .8, u+.75, 2.9, 3, 3); }); k.set(...BR); k.band([[-3.2,4.3],[5.4,4.3],[5.4,7.4],[-3.2,7.4]], 3.9, 4.6, .1);
  // steiles Zeltdach, südlicher Dachteil niedriger
  const D = rect(-4.65,-7.98,7.65,4.65); k.set(...ZI); k.pyramid(D, E+.1, .98, -1.8, 14.7-E-.1); if (hi) { k.set(0x6b3e30); for (const q of D) k.rod([q[0],E+.14,q[1]],[.98,14.72,-1.8],.09,4); }
  k.push().move(-1.1,0,-8); k.pop(); k.wall([7.3,-8],[-4.3,-8], () => { k.dormer(8.4, 7.35, 1.9, .9, -.15, 2.2, { wall:0xf0eee6, roof:ZI, rh:.25 }); });
  k.set(...BR); k.box(-3.3,7,.6,-2.5,12.2,1.4); k.box(5.8,7,1.6,6.6,11.3,2.4); k.set(0x4a3a34); if (hi) { k.box(-3.4,12.2,.5,-2.4,12.4,1.5); k.box(5.7,11.3,1.5,6.7,11.5,2.5); }
})};

/* ---------- Haus Olbrich, Alexandraweg 28 ---------- */
J.haus_olbrich = { ids:[], c:[1249,-381.1], ang:.21, door:[0,8.5], foot:rect(-4.5,-5.7,4.5,5.7), build:stufen(function (k, hi, lite) {
  const P = 0xeeede8, E = 9.75, F = rect(-4.5,-5.7,4.5,5.7);
  const fliesen = (u0, u1) => { if (!hi) { k.set(0x8f9fbd); k.quad([u0,5.2,.04],[u1,5.2,.04],[u1,6.9,.04],[u0,6.9,.04]); if (lite) return; } const n = round((u1-u0)/.34), a = (u1-u0)/n, b = 1.7/5; if (!hi) return; for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const x = u0+i*a, y = 5.2+j*b, v = (i+j)%2; k.set(v ? 0x3a5488 : 0xe6eaee); k.quad([x+.01,y+.01,.05],[x+a-.01,y+.01,.05],[x+a-.01,y+b-.01,.05],[x+.01,y+b-.01,.05]); k.set(v ? 0xe6eaee : 0x3a5488); const c = x+a/2, d = y+b/2, r = .115; k.quad([c-r,d,.06],[c,d-r,.06],[c+r,d,.06],[c,d+r,.06]); } };
  const reihe = (us, h, W, H, c, r) => us.forEach(u => fenster(k, u-W/2, h, u+W/2, h+H, c, r)), simse = w => { k.set(0xd5d3cb); k.box(0,4.35,0,w,4.47,.08,'z'); k.set(0xbdb8ac); k.box(0,-.4,0,w,.5,.06,'z'); };
  k.walls(F, (w, i, a, b) => { k.set(P); wandflaeche(k, w, 0, E); simse(w); const sued = a[1] > 5 && b[1] > 5, nord = a[1] < -5 && b[1] < -5;
    if (sued) { reihe([1.25,2.25,3.25,4.25,5.25], 8.05, .78, 1.1, 2, 2); fliesen(.05,1.0); fenster(k, 1.15, 5.2, 2.95, 6.45, 4, 3); fliesen(3.6,5.4); fenster(k, 5.75, 5.2, 6.65, 6.5, 3, 4); fenster(k, 7.15, 4.75, 8.15, 6.7, 3, 5); fliesen(8.3,8.95); k.set(0xd5d3cb); k.box(6.95,4.6,0,8.35,4.72,.55,'z'); k.set(0xe4e3dd); if (!lite) { k.box(6.95,5.55,.5,8.35,5.6,.55); if (hi) for (let u = 7; u < 8.35; u += .13) k.box(u-.012,4.72,.51,u+.012,5.55,.54,'yY'); } reihe([1.6,4.5], 1.7, 1.2, 1.2, 3, 2); k.set(0x50382c); k.box(6.6,0,0,7.6,2.2,.06,'z'); }
    else { const n = nord ? 3 : 4; reihe(Array.from({ length:n }, (_, q) => w*(q+.5)/n), 8.05, .8, 1.1, 2, 2); reihe(Array.from({ length:n }, (_, q) => w*(q+.5)/n), 5.2, 1, 1.5, 3, 3); reihe([w*.25,w*.75], 1.7, 1, 1.2, 2, 2); if (!nord) { fliesen(.05, w/n/2-.75); fliesen(w-w/n/2+.75, w-.05); } } });
  k.set(0xc9c5ba); const D = offsetPoly(F, .95); k.loft(F, E-.05, D, E); k.loft(D, E, D, E+.14); k.set(0xa9563f, T.TILE); k.roof(-5.45,-6.65,5.45,6.65, E+.14, 3.15, { ax:'z', ov:0, hip:1 }); k.set(0x8a4a3a, T.BRICK); k.box(-.4,11.8,1.4,.4,14,2.1); k.box(-.9,11.2,-4.2,-.3,13,-3.6);
})};

/* ---------- Kleines Haus Glückert, Alexandraweg 25 ---------- */
J.haus_glueckert = { ids:[], c:[1202.3,-345.1], ang:.259, door:[0,-9.5], foot:[[-3.1,-6.6],[3.1,-6.6],[5.3,-4.6],[5.3,6.5],[-5.3,6.5],[-5.3,-4.6]], build:stufen(function (k, hi, lite) {
  const P = 0xe4e3dd, ME = [0xa9ada9, T.SEAM], DU = 0x37302f, E = 7.9, F = this.foot;
  k.walls(F, (w, i, a, b) => { k.set(P); wandflaeche(k, w, 0, E); k.set(0xbcb8ae); k.box(0,-.4,0,w,.6,.05,'z'); const front = a[1] < -6 && b[1] < -6, eck = !front && min(a[1], b[1]) < -6, hof = a[1] > 6 && b[1] > 6;
    if (front) { const u0 = .55, u1 = w-.55; k.set(DU); k.box(u0-.2,4.65,0,u1+.2,4.95,.32,'z'); k.box(u0-.1,7.4,0,u1+.1,7.75,.3,'z'); for (const u of [u0-.05, w/2-.13, u1-.21]) k.box(u,4.95,0,u+.26,7.4,.24,'z'); fenster(k, u0+.28, 5.05, w/2-.2, 7.35, 7, 6, .08); fenster(k, w/2+.2, 5.05, u1-.28, 7.35, 7, 6, .08); if (hi) { k.set(0xe9e7df); for (let u = u0; u < u1; u += .22) k.box(u,7.8,.24,u+.12,8.05,.36); } fenster(k, .5, 1.7, .95, 2.75, 2, 4); fenster(k, w-.95, 1.7, w-.5, 2.75, 2, 4); }
    else if (eck) { const l = a[0] > 0; if (l) { fenster(k, .8, 5.2, 1.15, 6.4, 1, 3); fenster(k, 1.7, 5.2, 2.05, 6.4, 1, 3); k.set(0x5a4030); k.box(1.0,.2,0,1.9,2.4,.05,'z'); } else fenster(k, 1.2, 5.2, 1.6, 6.4, 1, 3); }
    else { const n = hof ? 3 : 4; for (let q = 0; q < n; q++) { const u = w*(q+.5)/n; fenster(k, u-.55, 1.5, u+.55, 3, 3, 3); fenster(k, u-.55, 5, u+.55, 6.5, 3, 3); } } });
  k.set(0x6d706d); k.band(F, E-.05, E+.18, .42); k.set(0xb9bab4); k.flat(offsetPoly(F, .05), E+.17); k.set(0xd8d6ce); k.balustrade([[5.2,0],[5.2,6.4],[-5.2,6.4],[-5.2,0]], E+.17, .75, lite ? 3 : .5, false);
  // Dachgeschoss: Tonne quer zur Straße gesehen, vorn und hinten gerundet
  const prof = t => { const a = PI*t; return [-3.0-cos(a)*2.75, E+.17+min(1, sin(a)*1.12)*3.1 + (t > .2 && t < .8 ? .12 : 0)]; }, n = hi ? 18 : 8, X = 4.75, S = Array.from({ length:n+1 }, (_, i) => prof(i/n)); k.set(...ME); for (let i = 0; i < n; i++) k.quad([X,S[i][1],S[i][0]],[-X,S[i][1],S[i][0]],[-X,S[i+1][1],S[i+1][0]],[X,S[i+1][1],S[i+1][0]]);
  for (const s of [-1,1]) { k.set(P); k.push().move(s*X,0,0).rotY(-PI/2); k.shape(S.map(q => [q[0], q[1]]), s*.0, s*.0-(s > 0 ? .25 : -.25)); if (hi) { k.set(ME[0]); streifen(k, S.map(q => [q[0], q[1]+.06]), .16, s*-.3, s*-.3); } k.pop(); }
  k.wall([5.3,-5.72],[-5.3,-5.72], w => { k.set(P); const c = w/2; const O = Array.from({ length:9 }, (_, i) => { const t = i/8; return [c-2.7+5.4*t, E+2.75+.38*sin(PI*t)]; }); k.shape([[c-2.7,E+.17],[c+2.7,E+.17],...O.slice().reverse()], -1.6, .12); k.set(...ME); streifen(k, O, .16, -.5, .3); fenster(k, c-1.75, E+1.0, c-.75, E+2.35, 5, 5, .17); fenster(k, c+.75, E+1.0, c+1.75, E+2.35, 5, 5, .17); fenster(k, c-.45, E+.25, c+.45, E+2.4, 3, 6, .17); k.set(0xe9e7df); if (!lite) { k.box(c-3.2,E+.95,.75,c+3.2,E+1.0,.8); if (hi) for (let u = c-3.2; u <= c+3.2; u += .2) k.box(u-.012,E+.17,.76,u+.012,E+.95,.79,'yY'); } });
  k.set(0xd8d5cc); k.box(-.45,E+2.8,-2.6,.45,E+4.3,-1.9);
})};

/* ---------- Wasserturm am Hauptbahnhof, Bismarckstraße 179: Sockelhöhe auf der Brückenseite ---------- */
J.wasserturm_hbf = { ids:[], c:[-1498.8,-273.7], ang:0, door:[8.5,8], foot:Array.from({ length:12 }, (_, i) => [cos(-i*PI/6)*6.1, sin(-i*PI/6)*6.1]), build:stufen(function (k, hi, lite) {
  const P = 0xe9dfc3, SCH = [0x3d4650, T.SLATE], n = hi ? 48 : lite ? 28 : 36, b = this.basis ?? 0; void b; const t = y => y-130.6;   // Höhen in m NHN
  k.set(0x4a4744, T.RUBBLE, 7); k.lathe(0, 0, [[6.5,t(123)],[6.4,t(135.6)],[6.15,t(135.9)]], n); k.set(P); k.lathe(0, 0, [[6.1,t(135.9)],[5.75,t(142)],[5.3,t(149)],[5.15,t(153.2)]], n);
  // auskragender Kopf auf Bogenkonsolen
  if (!lite) for (let i = 0; i < 12; i++) { k.push().rotY(i*PI/6+PI/12).move(0,0,5.05); k.set(0xddd0b0); k.box(-.42,t(153.4),-.2,.42,t(154.4),.45); k.box(-.55,t(154.4),-.2,.55,t(155.7),.95); k.pop(); if (hi) { k.push().rotY(i*PI/6).move(0,0,5.17); k.set(0x4b5a63); k.push().move(0,t(154.7),0).scale(.38,.55,.08); k.ball(0,0,0,1,12); k.pop(); k.pop(); } }
  k.set(P); k.lathe(0, 0, [[5.2,t(155.5)],[5.75,t(155.7)],[5.95,t(157)],[6.3,t(157.4)],[6.35,t(158.1)]], 12, { facet:true }); k.lathe(0, 0, [[5.15,t(153.2)],[5.15,t(155.7)]], n);
  k.set(...SCH); k.lathe(0, 0, [[6.75,t(158.0)],[6.1,t(160.3)],[6.0,t(160.4)],[5.6,t(160.4)]], 12, { facet:true }); k.set(0x2a2e33); k.lathe(0, 0, [[5.55,t(160.4)],[5.55,t(161.1)]], 12, { facet:true }); k.set(...SCH); k.lathe(0, 0, [[5.85,t(161.0)],[5.45,t(162.2)],[4.2,t(163.5)],[2.4,t(164)],[0,t(164.2)]], 12, { facet:true });
  if (!lite) for (let i = 0; i < 12; i += 2) { k.push().rotY(i*PI/6+PI/12).move(0,t(161.75),5.15); k.set(0x8fc0b8); k.push().scale(.42,.5,.3); k.ball(0,0,0,1,hi ? 12 : 8); k.pop(); k.set(0x2f3f46); k.box(-.2,-.25,.2,.2,.25,.33); k.pop(); }
  // Fensterschlitze und Treppenerker nach Westen
  k.set(0x3b4448); for (const [a, y] of [[.35,139],[.35,143],[-.5,150],[.9,150],[2.4,141],[2.4,147],[3.6,144]]) { const r = 6.1-(y-135.9)*.055; k.push().rotY(a).move(0,0,r-.05); k.box(-.14,t(y-.8),0,.14,t(y+.8),.07,'z'); k.pop(); }
  k.push().rotY(-PI*.42).move(0,0,5.75); k.set(0x8d6a50, T.ASHLAR, 6, 3); k.box(-1.0,t(140.6),-.6,1.0,t(144),1.1); k.set(0xa9977c); k.loft(rect(-.5,-.6,.5,.4), t(139.2), rect(-1.0,-.6,1.0,1.1), t(140.6)); k.wall([-1,1.1],[1,1.1], () => fenster(k, .45, t(141.6), 1.55, t(143.5), 2, 3, .05, 0xa8452c)); k.set(...SCH); k.pyramid(rect(-1.25,-.7,1.25,1.4), t(144), 0, -.2, 1.5); k.pop();
})};

/* ---------- alter Wasserturm Frankfurter Straße ---------- */
J.wasserturm_frankfurter = { ids:[], c:[47.8,-1653.2], ang:0, door:[8,0], foot:Array.from({ length:8 }, (_, i) => [cos(-i*PI/4+PI/8)*4.5, sin(-i*PI/4+PI/8)*4.5]), build:stufen(function (k, hi, lite) {
  const st = [0xa06c58, T.ASHLAR, 5, 2], BA = 0x9a6a45, HO = 0x5f9896, o = { facet:true, a0:PI/8, a1:PI/8+PI*2 }, L = P => k.lathe(0, 0, P, hi ? 8 : 16, o);
  k.set(...st); L([[4.55,-.5],[4.5,8.1]]); L([[4.4,8.5],[4.35,13.1]]); L([[4.25,13.5],[4.2,16.6]]); k.set(BA); L([[4.5,8.0],[4.72,8.1],[4.72,8.5],[4.4,8.6]]); L([[4.35,13.0],[4.58,13.1],[4.58,13.5],[4.25,13.6]]);
  k.set(HO, T.SEAM); L([[4.25,16.2],[5.35,16.9]]); L([[5.35,16.9],[5.35,18.3]]); L([[5.25,18.4],[5.25,21.7]]); if (!lite) { k.set(0x4f8482); L([[5.3,18.25],[5.45,18.3],[5.45,18.45],[5.25,18.5]]); } k.set(0xb9bdc0, T.SEAM); L([[6.25,21.4],[0,23.5]]); k.set(0x3f4448); L([[5.3,21.5],[6.25,21.38]]);
  for (let i = 0; i < 8; i++) { k.push().rotY(i*PI/4); const a = 4.5*cos(PI/8), b = 5.25*cos(PI/8); k.push().move(0,0,a); if (!(i%2)) for (const y of [i ? 1.2 : 5.4, 5.4, 10.3]) { k.set(0xa8604c); if (hi) { k.push().move(0,0,-.12); k.opening(0, y, .8, 1.7, { arch:1, d:.02, fr:{ c:0xa8604c, w:.18, t:.1 }, cols:2, rows:4 }); k.pop(); } else { k.set(0xe0d8c8, T.WIN, 2, 4, 90); k.quad([-.4,y,.03],[.4,y,.03],[.4,y+1.7,.03],[-.4,y+1.7,.03],[[0,0],[1,0],[1,1],[0,1]]); } } k.pop(); k.push().move(0,0,b); if (!(i%2)) { k.set(0x4b7d7b); k.box(-.7,18.9,0,.7,20.6,.05,'z'); k.set(0xb39a80, T.WIN, 2, 2, 40); k.quad([-.55,19,.07],[.55,19,.07],[.55,20.4,.07],[-.55,20.4,.07],[[0,0],[1,0],[1,1],[0,1]]); } k.pop();
    if (hi) { k.set(0x9c5b48); for (const x of [-1.2,-.4,.4,1.2]) k.box(x-.13,15.2,a-.35,x+.13,15.6,a-.05); k.set(0x6b4a34); for (const x of [-1.4,0,1.4]) k.rod([x,15.0,a-.3],[x*1.15,16.9,b+.05],.07,4); } k.pop(); }
  k.push().rotY(PI/2).move(0,0,4.5*cos(PI/8)); k.set(0xcfc3ae); k.box(-.65,-.2,0,.65,2.3,.05,'z'); k.pop();
})};

/* ---------- Winkelbunker: Spitztürme aus Beton ---------- */
const winkel = (H, r, kr, yk) => stufen(function (k, hi, lite) { const n = hi ? 40 : lite ? 26 : 32, B = [0x8b8272, T.PAVE]; k.set(B[0]); k.lathe(0, 0, [[r,-1],[r*.985,1],[r*.93,yk*.3],[r*.83,yk*.6],[r*.7,yk*.88],[kr-.18,yk]], n); k.set(0x7b7364); k.lathe(0, 0, [[kr-.18,yk-.02],[kr+.08,yk],[kr+.08,yk+.75]], n); k.set(0x857c6b); k.lathe(0, 0, [[kr+.08,yk+.75],[.12,H],[0,H]], n);
  if (hi) { k.set(0x716958); for (let y = 1.4; y < yk-1; y += 1.4) { const t = y/yk, q = r*(1-.02*t-.28*t*t); k.lathe(0, 0, [[q+.02,y],[q+.035,y+.03],[q+.015,y+.07]], n); } k.set(0x2b2924); for (const [a, y] of [[.3,yk*.8],[1.6,yk*.5],[2.9,yk*.7],[4.4,yk*.35],[5.4,yk*.85]]) { const t = y/yk, q = r*(1-.02*t-.28*t*t); k.push().rotY(a).move(0,y,q-.1); k.box(-.16,-.16,0,.16,.16,.16,'z'); k.pop(); } }
  k.set(0x5c5a55); k.push().rotY(this.tor ?? PI).move(0,0,r-.35); k.box(-.75,-.6,0,.75,2.1,.5,'z'); k.pop(); });
const zwoelf = r => Array.from({ length:12 }, (_, i) => [cos(-i*PI/6)*r, sin(-i*PI/6)*r]);
J.winkelbunker_sensfelder = { ids:[], c:[-224,-1712.8], ang:0, door:[0,8], foot:zwoelf(5.6), build:winkel(20.3, 5.6, 3.35, 15.9) };
J.winkelbunker_schenck = { ids:[], c:[-120.2,-1785.8], ang:0, door:[0,-8], tor:0, foot:zwoelf(5.0), build:winkel(18.9, 5.0, 3.45, 14.2) };

/* ---------- Spanischer Turm auf der Rosenhöhe ---------- */
J.spanischer_turm = { ids:[], c:[2297,-446.5], ang:-.075, door:[0,7], foot:rect(-2.6,-2.45,2.6,2.45), build:stufen(function (k, hi, lite) {
  const P = 0xd3bd62, S = 0x9b6a56, DA = [0xb0573f, T.TILE], E = 10.1, G = 14.6;
  const treppe = (c, hw, y0, y1, m) => { const L = [[c-hw,y0]], s = hw/(m+.5), h = (y1-y0)/m; for (let i = 0; i < m; i++) { L.push([c-hw+i*s, y0+(i+1)*h]); L.push([c-hw+(i+1)*s, y0+(i+1)*h]); } const R = L.map(q => [2*c-q[0], q[1]]).reverse(); return [...L, ...R]; };
  const wand = (a, b, giebel) => k.wall(a, b, w => { k.set(P); wandflaeche(k, w, 0, E); const F = (u, y, W, H, c, r) => { k.set(S); if (!lite) k.box(u-W/2-.16,y-.2,0,u+W/2+.16,y+H+.16,.07,'z'); fenster(k, u-W/2, y, u+W/2, y+H, c, r, .11); }; if (giebel) { const T2 = treppe(w/2, w/2, E, G, 5); k.set(P); k.shape(T2, -.32, .02); if (!lite) { k.set(S); for (let i = 1; i+1 < T2.length; i++) { const p = T2[i], q = T2[i+1]; if (Math.abs(p[1]-q[1]) < .01) k.box(min(p[0], q[0])-.05,p[1],-.38,max(p[0], q[0])+.05,p[1]+.09,.08); } } F(w/2, 11, .8, 1.4, 2, 3); } F(w/2, 7.4, 1.0, 1.9, 2, 4); F(w*.3, 2.6, .8, 1.5, 2, 3); F(w*.72, 2.6, .8, 1.5, 2, 3); k.set(S); if (!lite) k.box(0,4.95,0,w,5.1,.06,'z'); });
  wand([-2.6,2.45],[2.6,2.45], 1); wand([2.6,-2.45],[-2.6,-2.45], 1); wand([-2.6,-2.45],[-2.6,2.45], 0); wand([2.6,2.45],[2.6,-2.45], 0); k.set(...DA); k.roof(-2.6,-2.2,2.6,2.2, E, 3.9, { ax:'z', hip:0, ov:.0 });
  // Treppenturm nach Osten und Anbau nach Norden
  k.set(P); k.prism(rect(2.5,-1.1,4.7,1.7), 0, 10.2, false); k.set(...DA); k.roof(2.0,-1.1,4.7,1.7, 10.2, 2.6, { ax:'x', hip:0, ov:.15, gable:[[211,189,98],[0,0,0,0]] }); k.wall([4.7,1.7],[4.7,-1.1], w => { fenster(k, w/2-.4, 6, w/2+.4, 7.4, 2, 3); fenster(k, w/2-.4, 2, w/2+.4, 3.4, 2, 3); });
  k.set(P); k.prism(rect(-1.9,-7.4,4.4,-2.4), 0, 4.8, false); k.set(...DA); k.roof(-1.9,-7.4,4.4,-2.4, 4.8, 2, { ax:'z', hip:0, ov:.25, gable:[[211,189,98],[0,0,0,0]] }); k.wall([4.4,-7.4],[-1.9,-7.4], w => { for (const u of [1.4,3.15,4.9]) fenster(k, u-.45, 1.2, u+.45, 2.8, 2, 3); }); k.wall([-1.9,-7.4],[-1.9,-2.4], () => { fenster(k, 1, 1.2, 2, 2.8, 2, 3); fenster(k, 3, 1.2, 4, 2.8, 2, 3); });
})};

/* ---------- Südbahnhof: Putzbau mit Walmdach, Vorhalle zur Straße, Flügel über dem Gleis ---------- */
J.suedbahnhof = { ids:[], c:[-1038.4,1920], ang:.339, door:[10.5,0], foot:[[-5.7,-7.35],[5.7,-7.35],[5.7,7.35],[-5.7,7.35],[-5.7,5.1],[-24.4,5.1],[-24.4,-5.6],[-5.7,-5.6]], build:stufen(function (k, hi, lite) {
  const P = 0xe9e6dd, S = 0xa8a294, DA = [0xb0664a, T.TILE], LA = 0x7d8a99, E = 7.3, A = 5.7, B = 7.35;
  const laden = (u, y, h, w = 1.05) => { fenster(k, u-w/2, y, u+w/2, y+h, 3, 3); if (!lite) { k.set(LA); for (const s of [-1,1]) k.box(u+s*(w/2+.36)-.27, y-.03, 0, u+s*(w/2+.36)+.27, y+h+.03, .08, 'z'); } };
  const seite = (a, b, unten, oben, f) => k.wall(a, b, w => { k.set(P); wandflaeche(k, w, -.3, E); k.set(S); k.box(0,-.3,0,w,.6,.05,'z'); k.box(0,3.85,0,w,4.0,.07,'z'); for (const u of unten) fenster(k, u-.5, 1.1, u+.5, 2.9, 2, 3); for (const u of oben) laden(u, 4.75, 1.55); f?.(w); });
  seite([A,B],[A,-B], [], [2.1,5.1,7.35,9.6,12.6], () => { k.set(0x4a4a48); k.box(6.4,0,0,8.3,2.7,.05,'z'); for (const u of [2.2,4.6,10.1,12.5]) fenster(k, u-.7, .9, u+.7, 2.8, 3, 3); });
  seite([-A,B],[A,B], [2,4.2,7.6], [2.2,5.7,9.2]); seite([A,-B],[-A,-B], [3,5.7,8.6], [2.2,5.7,9.2]); seite([-A,-B],[-A,B], [], [3,6.2,9,12]);
  // Vorhalle mit gepaarten Pfeilern und Balkon
  k.set(0xcfc9ba); for (let i = 0; i < 5; i++) { const z = -B+.35+i*(2*B-.7)/4; k.box(A+2.35,-.3,z-.32,A+2.95,3.7,z+.32,'y'); if (hi) k.box(A+2.28,-.3,z-.4,A+3.02,.35,z+.4,'Y'); } k.set(0xdad6ca); k.box(A-.05,3.7,-B-.05,A+3.1,4.15,B+.05); k.set(0xb9b5a8); k.box(A,-.3,-B,A+3.1,.1,B,'Y');
  k.set(0x9aa3a6); const g = [[A,B],[A+3,B],[A+3,-B],[A,-B]]; for (let i = 0; i < 3; i++) k.wall(g[i], g[i+1], w => { k.box(0,5.1,-.04,w,5.18,.04); if (hi) for (let u = .07; u < w; u += .13) k.box(u-.018,4.15,-.018,u+.018,5.1,.018,'yY'); else k.quad([0,4.2,0],[w,4.2,0],[w,5.1,0],[0,5.1,0]); });
  // Dach, Uhrengaube mit geschwungenem Rand, Schornsteine
  k.set(0xd8d4c8); k.loft(rect(-A,-B,A,B), E-.25, rect(-A-.6,-B-.6,A+.6,B+.6), E); k.set(...DA); k.roof(-A,-B,A,B, E, 5.8, { ax:'z', ov:.65, hip:.92 });
  k.push().move(5.35,0,0).rotY(PI/2); { const n = hi ? 14 : 6, W = 2.9, y = u => 8.95+1.05*(abs(u) < 1.5 ? .5+.5*cos(u/1.5*PI) : 0), O = Array.from({ length:n+1 }, (_, i) => { const u = W-2*W*i/n; return [u, y(u)]; }); k.set(0xc9c3b2); k.shape([[-W,8.1],[W,8.1],...O], -2.2, 0); k.set(...DA); for (let i = 0; i < n; i++) k.quad([O[i][0]*1.06,O[i][1]+.05,.3],[O[i+1][0]*1.06,O[i+1][1]+.05,.3],[O[i+1][0]*.9,O[i+1][1]+1.1,-3.2],[O[i][0]*.9,O[i][1]+1.1,-3.2]); fenster(k, -2.5, 8.25, -1.35, 8.9, 2, 2); fenster(k, 1.35, 8.25, 2.5, 8.9, 2, 2);
    k.set(0xf2efe6); k.push().move(0,8.98,.04).rotX(PI/2); k.cyl(0, 0, .72, 0, .06, hi ? 24 : 12); k.pop(); k.set(0x23262a); k.box(-.03,8.95,.1,.03,9.5,.13,'z'); k.box(0,8.95,.1,.36,9.01,.13,'z'); } k.pop();
  k.wall([-A,B],[A,B], () => k.dormer(5.7, 8.4, 1.1, 1.05, -1.0, 1.6, { wall:0xe4e0d4, roof:DA, rh:.6 }));
  k.set(0xa8432f, T.BRICK); for (const [x, z, y] of [[-1.2,-4.6,14.1],[-1,1.2,14.6],[-1.6,4.4,13.8]]) k.box(x-.35,10,z-.35,x+.35,y,z+.35,'y');
  // Flügel nach Westen, das Gleis führt darunter hindurch
  k.set(P); k.box(-24.4,-3.4,-5.6,-A,1.3,5.1); k.set(0x8d857a, T.BRICK); k.box(-24.4,-9,-5.6,-20.8,-3.4,5.1,'Y'); k.box(-15.2,-9,-5.6,-A,-3.4,5.1,'Y'); k.wall([-24.4,5.1],[-A,5.1], w => { for (let u = 1.6; u < w-1; u += 2.6) fenster(k, u-.55, -1.6, u+.55, .3, 2, 3); }); k.wall([-A,-5.6],[-24.4,-5.6], w => { for (let u = 1.6; u < w-1; u += 2.6) fenster(k, u-.55, -1.6, u+.55, .3, 2, 3); }); k.set(0x6e4a3c, T.TILE); k.roof(-24.4,-5.6,-A+.3,5.1, 1.3, 5.4, { ax:'x', ov:.45, hip0:.9, hip1:0 });
})};

/* ---------- Christuskirche Eberstadt: gelber Backstein, freistehender Turm mit durchbrochener Glockenstube ---------- */
const KIRCHE_C = [-530,5318], KIRCHE_G = -.21, KIRCHE_W = [[-10.7,-7.95],[-8.15,-7.57],[8.35,-4.95],[12.36,-4.5],[12,-1.4],[12,8.5],[12.2,11.6],[-6.3,14.5],[-10.7,15.15],[-11.9,8.5],[-12.8,3.3]];
J.christuskirche = { ids:[], c:KIRCHE_C, ang:KIRCHE_G, door:[-19,3], foot:[[-17,-.7],[-12.4,-.7],[-10.7,-7.95],[8.35,-4.95],[12.36,-4.5],[12,-1.35],[15.3,.1],[16.7,3.57],[15.3,7],[12,8.5],[12.2,11.6],[-6.3,14.5],[-10.7,15.15],[-11.9,8.5],[-17,7.8]], build:stufen(function (k, hi, lite) {
  const ST = [0xbd9f6b, T.BRICK], WE = 0xece9df, DU = 0x35383a, cz = 3.57, R = 4.93;
  const bogen = (r, n) => Array.from({ length:n+1 }, (_, i) => { const a = -PI/2+PI*i/n; return [11.8+cos(a)*r, cz+sin(a)*r]; }), N = hi ? 20 : lite ? 10 : 12, SCHIFF = [[-8.2,cz-R], ...bogen(R, N), [-8.2,cz+R]];
  k.set(...ST); k.prism(KIRCHE_W, -.4, 8.8, false); k.set(DU); k.prism(offsetPoly(KIRCHE_W, .12), 8.7, 8.95); k.set(...ST); k.prism(SCHIFF, -.4, 9.2, false);
  // weißes Band mit Dreiecksfenstern ringsum
  k.set(WE); k.prism(offsetPoly(SCHIFF, .06), 9.0, 11.4, false); const zacken = w => { const n = max(1, round(w/1.55)), b = w/n; k.set(0x3c464c); for (let i = 0; i < n; i++) { const u = i*b, t = k.hi ? .09 : .08; k.face([[u+.17,9.55,t],[u+b-.17,9.55,t],[u+b/2,11.0,t]]); if (i+1 < n) k.face([[u+b/2+.17,11.1,t],[u+b+(-.0),9.7,t],[u+b*1.5-.17,11.1,t]]); } };
  k.wall([-8.2,cz+R],[11.8,cz+R], zacken); k.wall([11.8,cz-R],[-8.2,cz-R], zacken); k.wall([-8.2,cz-R],[-8.2,cz+R], zacken); const G = bogen(R+.03, 10).reverse(); for (let i = 0; i < 10; i++) k.wall(G[i], G[i+1], w => { k.set(0x3c464c); const d = .13; i%2 ? k.face([[.1,11.0,d],[w/2,9.55,d],[w-.1,11.0,d]]) : k.face([[.1,9.55,d],[w-.1,9.55,d],[w/2,11.0,d]]); });
  k.set(DU); k.prism(offsetPoly(SCHIFF, .4), 11.4, 11.75); k.set(0xb9bdbd, T.SEAM); k.flat(offsetPoly(SCHIFF, .3), 11.78); if (!lite) { k.set(0x8fa3ad, T.SEAM); k.box(2,11.7,1.6,9.5,12.2,3); k.box(2,11.7,4.4,9.5,12.2,5.8); }
  // Betongitter an den Stirnseiten der Seitenflügel
  for (const [a, b] of [[[12.36,-4.5],[12,-1.4]],[[12.1,8.6],[12.2,11.6]]]) k.wall(b, a, w => { k.set(WE); k.box(.35,.6,0,w-.35,8.2,.08,'z'); k.set(0x3b4245); const m = hi ? 9 : 5, h = 7.3/m; for (let i = 0; i < m; i++) for (let j = 0; j < 2; j++) { const u = .5+j*(w-1)/2, y = .75+i*h, W = (w-1)/2; k.face([[u+.1,y+h*.5,.1],[u+W*.35,y+.08,.1],[u+W-.1,y+.08,.1],[u+W-.1,y+h*.5,.1],[u+W*.65,y+h-.08,.1],[u+.1,y+h-.08,.1]]); } });
  // Vorbau im Westen, Gang zum Turm
  k.set(...ST); k.prism([[-17,-.7],[-11.9,-.7],[-11.9,7.8],[-17,7.8]], -.4, 2.9, false); k.set(WE); k.prism([[-17.5,-1.1],[-11.9,-1.1],[-11.9,8.2],[-17.5,8.2]], 2.9, 3.25); k.wall([-17,-.7],[-17,7.8], w => { k.set(0x2f3a40); k.box(1.6,0,0,w-1.6,2.6,.06,'z'); k.set(0x7b5a3a); for (let i = 0; i < 3; i++) k.box(2+i*1.6,0,.06,3.4+i*1.6,2.4,.1,'z'); });
  k.set(WE); k.prism([[-8.6,22.6],[-5.6,22.3],[-6.4,14.6],[-10.2,15.1]], 3.2, 3.55, true, true); k.set(0x8a8a86); for (const p of [[-8.8,20],[-6.2,19.6],[-9.4,17],[-6.6,16.8]]) k.cyl(p[0], p[1], .11, -.4, 3.2, 6);
})};
J.christuskirche_turm = { ids:[], c:[-541.7,5340.45], ang:-.09, door:[0,5], foot:rect(-1.85,-1.85,1.85,1.85), build:stufen(function (k, hi, lite) {
  const ST = [0xba9b67, T.BRICK], WE = 0xe6dcb8, W = 1.75, H = 35.2, Y0 = 24.4, Y1 = 27.2;
  k.set(...ST); k.prism(rect(-W,-W,W,W), -.6, Y0, false); k.set(WE); k.prism(rect(-W-.02,-W-.02,W+.02,W+.02), Y0, Y1); for (const x of [-1,1]) for (const z of [-1,1]) k.box(min(x*(W-.22), x*(W+.1)),-.6,min(z*(W-.22), z*(W+.1)),max(x*(W-.22), x*(W+.1)),H,max(z*(W-.22), z*(W+.1)));
  k.prism(rect(-W-.08,-W-.08,W+.08,W+.08), H-.4, H); k.set(0x4a4a46); k.box(-.05,H,-.05,.05,H+1.6,.05); k.set(0xb8923a); k.box(-.35,H+1.2,-.03,.35,H+1.5,.03);
  k.walls([[-W,-W],[-W,W],[W,W],[W,-W]], w => { const c = w/2, h = (H-.4-Y1)/3; // drei Felder je Seite: Kreuz und Diagonalen aus Beton, dahinter offen
    for (let i = 0; i < 3; i++) { const y = Y1+i*h; k.set(WE); k.box(0,y-.1,-.22,w,y+.1,.04); k.box(c-.1,y,-.2,c+.1,y+h,.02,'yY'); if (!lite) k.box(0,y+h/2-.1,-.2,w,y+h/2+.1,.02); const d = .085; for (const [p, q] of [[[.2,y],[w-.2,y+h]],[[w-.2,y],[.2,y+h]]]) { const l = hypot(q[0]-p[0], q[1]-p[1]), nx = -(q[1]-p[1])/l*d, ny = (q[0]-p[0])/l*d, a = [p[0]+nx,p[1]+ny], b = [p[0]-nx,p[1]-ny], e = [q[0]-nx,q[1]-ny], f = [q[0]+nx,q[1]+ny]; k.quad([b[0],b[1],.0],[e[0],e[1],.0],[f[0],f[1],.0],[a[0],a[1],.0]); if (hi) { k.quad([a[0],a[1],0],[f[0],f[1],0],[f[0],f[1],-.2],[a[0],a[1],-.2]); k.quad([b[0],b[1],-.2],[e[0],e[1],-.2],[e[0],e[1],0],[b[0],b[1],0]); } } }
    k.set(0x8a6d3a); const zy = (Y0+Y1)/2; for (let i = 0; i < 12; i++) { if (!hi && i%3) continue; const a = i*PI/6, r = 1.12; k.box(c+sin(a)*r-.09,zy+cos(a)*r-.09,.02,c+sin(a)*r+.09,zy+cos(a)*r+.09,.07,'z'); } k.set(0x33302a); streifen(k, [[c,zy],[c+.45,zy+.35]], .1, .02, .08); streifen(k, [[c,zy],[c-.25,zy+.95]], .08, .02, .08);
    k.set(0x3a3833); for (let y = 3.5; y < 23; y += 4.6) for (const s of [-1,1]) if (hi) k.box(c+s*.16-.11,y,0,c+s*.16+.11,y+.6,.02,'z'); if (!hi) for (let y = 3.5; y < 23; y += 4.6) k.quad([c-.27,y,.02],[c+.27,y,.02],[c+.27,y+.6,.02],[c-.27,y+.6,.02]); });
  k.set(0x3f4548); k.cyl(0, 0, .55, Y1+1.2, Y1+2.2, 10); if (!lite) k.cyl(0, 0, .45, Y1+4, Y1+4.8, 10);
})};

/* ---------- Kunsthalle: Glaspavillon und altes Rheintor mit drei Bögen ---------- */
J.kunsthalle = { ids:[], c:[-675,85], ang:.213, door:[10,22], foot:rect(-13.3,-4.8,20,15.9), build:stufen(function (k, hi, lite) {
  const W = 0xe9e9e4, X0 = -13.3, X1 = 20, Z0 = -4.8, Z1 = 15.9, H = 6.1, GL = 0x39444a;
  k.set(0x9b9d9a); k.box(X0,-.5,Z0,X1,.12,Z1,'y'); k.set(0xb9bab4); k.box(X0+.8,.1,Z0+.8,X1-.8,5,Z0+6);
  k.walls([[X0,Z0],[X0,Z1],[X1,Z1],[X1,Z0]], (w, i) => { const n = round(w/3.35), b = w/n; k.set(GL, T.GREEN); if (i === 3) { k.set(W); } k.quad([0,.12,-.3],[w,.12,-.3],[w,H-.75,-.3],[0,H-.75,-.3]); k.set(W); k.box(0,H-.75,-.35,w,H,.1); for (let j = 0; j <= n; j++) k.box(max(0,j*b-.09),.1,-.3,min(w,j*b+.09),H-.7,-.05,'yY'); if (i !== 3) { k.box(0,4.15,-.3,w,4.3,-.1); if (hi) for (let j = 0; j < n; j++) k.box((j+.5)*b-.03,.1,-.3,(j+.5)*b+.03,4.2,-.2,'yY'); } });
  k.set(0x85898a); k.flat(rect(X0,Z0,X1,Z1), H); k.set(0x8db0c2, T.SEAM); k.box(-5,H,3,13,H+.5,9); k.roof(-5,3,13,9, H+.5, .7, { ax:'x', ov:0, hip:0, gable:[[190,195,195],[0,0,0,0]] });
  k.set(W); k.box(16.2,-.2,Z1,18.2,3,Z1+1.7);
  k.wall([X1,Z1], [X1,Z0], w => { k.set(W); k.box(0,.1,-.25,w-5.2,H,.02); k.box(w-.6,.1,-.25,w,H,.02); }); // OSTWAND
  k.wall([X0,Z0], [X0,Z1], w => { k.set(W); k.box(w*.35,.1,-.25,w,H,.02); }); // WESTWAND
})};
J.kunsthalle_tor = { ids:[], c:[-651.3,115.35], ang:.213, door:[0,1.6], foot:rect(-5.35,-.6,5.35,0), build:stufen(function (k, hi, lite) {
  const W = 0xeeeeea, RO = 0xe6e6e2, H = 7.9, L = -5.35, D = .6, X = [-2.87,0,2.87].map(x => x-.2), r = 1.26, S = 4.5, n = hi ? 20 : lite ? 8 : 12;
  // Front mit einer Öffnung, oben drei Bögen auf zwei Sandsteinsäulen
  const U = [[-5.35,-.4],[X[0]-r,-.4]]; for (const x of X) for (let i = 0; i <= n; i++) { const a = PI-PI*i/n; U.push([x+cos(a)*r, S+sin(a)*r]); } U.push([X[2]+r,-.4],[5.35,-.4],[5.35,H],[-5.35,H]); k.set(W); k.shape(U, -D, 0);
  if (!lite) for (const z of [0,-D-.06]) for (const x of X) for (let i = 0; i < n; i++) { const a = PI-PI*i/n, b = PI-PI*(i+1)/n, q = (t, R) => [x+cos(t)*R, S+sin(t)*R]; k.set(0xf6f6f2); const A = q(a, r), B = q(b, r), C = q(b, r+.2), F = q(a, r+.2), zz = z ? z : .07; k.quad([A[0],A[1],zz],[B[0],B[1],zz],[C[0],C[1],zz],[F[0],F[1],zz]); if (hi && !z) k.quad([F[0],F[1],.07],[C[0],C[1],.07],[C[0],C[1],0],[F[0],F[1],0]); }
  for (const x of [(X[0]+X[1])/2, (X[1]+X[2])/2]) { k.set(RO); k.lathe(x, -D/2, [[.36,-.3],[.36,.15],[.3,.3],[.29,1.5],[.25,4.05]], hi ? 20 : 10); k.set(0xdededa); k.box(x-.42,4.2,-D/2-.32,x+.42,S,-D/2+.32); if (!lite) for (const s of [-1,1]) for (const z of [-D/2-.28,-D/2+.28]) { k.push().move(x+s*.36,4.18,z).rotX(PI/2); k.cyl(0, 0, .14, -.06, .06, hi ? 12 : 8); k.pop(); } k.box(x-.3,4.0,-D/2-.27,x+.3,4.2,-D/2+.27); }
  k.set(0x3a3c3e); k.box(-5.45,H,-D-.1,5.45,H+.1,.1); k.sign('Kunsthalle', 0, 6.65, .01, .5, { color:'#8a7440', font:'500 46px Georgia,"Times New Roman",serif' });
  // Seitenwand nach Norden mit kleinem Bogenfenster
  k.set(W); k.box(5.35-D,-.4,-4.3,5.35,H,-D); k.set(0x3a3c3e); k.box(5.25-D,H,-4.4,5.45,H+.1,-D); k.wall([5.35,0],[5.35,-4.3], w => { k.set(0x6a6e70); k.shape([[w/2-.45,4.6],[w/2+.45,4.6],...Array.from({ length:7 }, (_, i) => [w/2+cos(i*PI/6)*.45, 4.9+sin(i*PI/6)*.45])], 0, .02); k.set(0x4a4d50); k.box(w/2-.5,0,0,w/2+.5,2.2,.03,'z'); });
})};

/* ---------- Waldfriedhof: zwei Kuppelbauten, Säulengänge im Halbkreis, Tor in der Mitte (August Buxbaum) ---------- */
const WF_C = [-2756.05,275.9], WF_G = .2115, OK = [0xa5835c, T.PLAIN], KS = 0xd3c8a6;
const wfWelt = (x, z) => [WF_C[0]+x*cos(WF_G)+z*sin(WF_G), WF_C[1]-x*sin(WF_G)+z*cos(WF_G)];
const gebaelk = (k, x0, z0, x1, z1, y, h, hi) => { k.set(KS); k.box(x0,y,z0,x1,y+h,z1); if (hi) k.box(x0-.16,y+h*.72,z0-.16,x1+.16,y+h,z1+.16); };
// ein Kuppelbau, Hof liegt bei +x (Westbau) oder −x (Ostbau): s spiegelt x
const kuppelbau = s => stufen(function (k, hi, lite) {
  const Q = (a, b, c, d) => a < c ? rect(a, b, c, d) : rect(c, b, a, d), R = (x0, z0, x1, z1) => s > 0 ? [x0,z0,x1,z1] : [-x1,z0,-x0,z1], n = hi ? 40 : lite ? 16 : 24, bx = (x0, y0, z0, x1, y1, z1, w = '') => { const r = R(x0,z0,x1,z1); k.box(r[0],y0,r[1],r[2],y1,r[3],w); };
  // Unterbau, Rundbau mit Umgang und Brüstung
  k.set(...OK); bx(-13,-.4,-6.3,12.9,6.3,6.3,'yY'); k.lathe(0, 0, [[9.4,-.4],[9.4,6.3]], n); k.set(KS); bx(-13.05,-.4,-6.35,12.95,.8,6.35,'y'); k.lathe(0, 0, [[9.48,-.4],[9.48,.8],[9.4,.8]], n); bx(-13.2,6.3,-6.5,12.9,7.4,6.5); k.lathe(0, 0, [[9.5,6.3],[9.55,7.0],[9.95,7.1],[9.95,7.4],[0,7.5]], n);
  { const B = []; const m = hi ? 18 : 8, a0 = Math.asin(6.4/9.6); for (const [u, v] of [[a0,PI-a0],[PI+a0,2*PI-a0]]) B.push(Array.from({ length:m+1 }, (_, i) => { const a = u+(v-u)*i/m; return [cos(a)*9.5, -sin(a)*9.5]; })); k.set(KS); if (!lite) for (const P of B) k.balustrade(P, 7.4, .95, .42, false); else for (const P of B) for (let i = 0; i+1 < P.length; i++) k.wall(P[i], P[i+1], w => k.quad([0,7.4,0],[w,7.4,0],[w,8.35,0],[0,8.35,0])); for (const [x0, x1] of [[-13,-7.2]]) { const r = R(x0,-6.2,x1,6.2), P = s > 0 ? [[r[2],r[1]],[r[0],r[1]],[r[0],r[3]],[r[2],r[3]]] : [[r[0],r[3]],[r[2],r[3]],[r[2],r[1]],[r[0],r[1]]]; if (!lite) k.balustrade(P, 7.4, .95, .42, false); } }
  // Tambour mit Rundfenstern und Gesims, gestufter Ring, Kupferkuppel
  k.set(...OK); k.lathe(0, 0, [[6.9,7.4],[6.85,12.6]], n); k.set(KS); k.lathe(0, 0, [[6.9,12.6],[7.05,12.75],[7.1,13.0],[7.6,13.15],[7.6,13.45],[6.8,13.6]], n); k.set(...OK); k.lathe(0, 0, [[6.75,13.55],[6.75,14.5],[6.95,14.55],[6.95,14.8],[6.6,14.85],[6.6,15.4]], n);
  const KU = [0x5f7d74, T.SEAM]; k.set(...KU); { const m = hi ? 14 : 7; k.lathe(0, 0, [[7.0,15.3],[6.95,15.6],...Array.from({ length:m+1 }, (_, i) => { const a = PI/2*i/m*.9; return [6.75*cos(a), 15.6+6.7*sin(a)]; })], n); } k.set(0x55685f); k.lathe(0, 0, [[1.5,22.1],[1.55,22.45],[.8,22.6],[.3,23.0],[.24,24.4],[0,25]], hi ? 16 : 8);
  if (hi) { k.set(0x4f6b63); for (let i = 0; i < 32; i++) { const a = i*PI/16; let p; for (let j = 0; j <= 10; j++) { const t = PI/2*j/10*.88, q = [cos(a)*6.78*cos(t), 15.62+6.72*sin(t), sin(a)*6.78*cos(t)]; if (p) k.rod(p, q, .035, 4); p = q; } } }
  for (let i = 0; i < 16; i++) { k.push().rotY((i+.5)*PI/8).move(0,10.6,6.72); if (!lite) { k.set(0xc9b98f); k.push().scale(.58,.78,.2); k.ball(0,0,.3,1,hi ? 16 : 8); k.pop(); } k.set(0x2c3436); k.push().scale(.44,.62,.24); k.ball(0,0,.45,1,hi ? 14 : 8); k.pop(); if (hi) { k.set(0x98764f); for (const x of [-1.15,1.15]) k.box(x-.06,-2.2,-.1,x+.06,1.7,.17,'z'); } k.pop(); }
  // Giebelhalle zum Hof mit sechs Säulen
  const V = 16.4, H = 13.6; k.set(...OK); bx(12.8,-.4,-6.2,13.7,5.2,6.2); k.set(0x2b2a28); bx(13.68,.4,-1.0,13.76,3.9,1.0); k.set(KS); for (const z of [-3.5,3.5]) bx(13.68,1.2,z-.6,13.74,3.6,z+.6); for (let i = 0; i < 6; i++) { const z = -5.6+i*2.24; k.set(KS); k.lathe(s*(V-.65), z, [[.5,.2],[.48,.45],[.42,4.7],[.58,4.95],[.58,5.2]], hi ? 18 : 8); if (hi) k.box(s*(V-.65)-.6,4.98,z-.6,s*(V-.65)+.6,5.2,z+.6); } bx(12.8,5.2,-6.2,V,6.15,6.2); if (hi) bx(12.8,5.95,-6.45,V+.25,6.2,6.45);
  k.set(...OK); k.wall(s > 0 ? [V,6.2] : [-V,-6.2], s > 0 ? [V,-6.2] : [-V,6.2], w => { k.shape([[0,6.15],[w,6.15],[w/2,8.0]], -.4, -.08); k.set(KS); streifen(k, [[-.3,6.25],[w/2,8.15],[w+.3,6.25]], .3, -.4, .12); }); k.set(0x77695a, T.SEAM); { const r = R(9.6,-6.4,V+.1,6.4); k.roof(r[0],r[1],r[2],r[3], 6.2, 2.05, { ax:'x', ov:0, hip:0 }); }
  k.set(0xbab2a2); for (let i = 0; i < 4; i++) bx(V-.2,-.4,-6-i*.3,V+.35*(4-i),.05*(i+1)-.02,6+i*.3,'y');
  // Fenster und Lisenen am Unterbau
  for (const z of [-1,1]) k.wall([-z*13,z*6.3],[z*13,z*6.3], w => { for (const u of [1.7,w-1.7]) { k.set(KS); if (!lite) k.box(u-.85,2,0,u+.85,5,.08,'z'); fenster(k, u-.6, 2.2, u+.6, 4.8, 2, 4, .1); } });
  // Säulengang nach Süden und Torhaus
  const y = 4.35; k.set(...OK); bx(9.1,-.4,6.3,9.45,y,18.5); for (let i = 0; i < 4; i++) { k.set(KS); k.lathe(s*12.05, 7.6+i*3.4, [[.36,-.2],[.34,.1],[.3,4],[.42,4.2],[.42,y]], hi ? 14 : 7); } { const r = R(9.05,6.3,12.45,18.5); gebaelk(k, r[0], r[1], r[2], r[3], y, .55, hi); }
  const r = R(1.8,18.5,12.4,28.8); k.set(...OK); k.prism(rect(...r), -.4, 7.4, false); k.set(KS); const bd = (a, b, o) => { k.box(r[0]-o,a,r[1]-o,r[2]+o,b,r[3]+o); }; bd(-.4, .9, .05); bd(4.5, 5.15, .1); if (hi) bd(5.0, 5.2, .25); k.set(...OK); k.box(r[0]-.02,5.15,r[1]-.02,r[2]+.02,7.3,r[3]+.02,'yY'); k.walls([[r[0],r[1]],[r[0],r[3]],[r[2],r[3]],[r[2],r[1]]], w => { for (const u of [w*.2,w*.5,w*.8]) { fenster(k, u-.6, 1.4, u+.6, 3.6, 2, 3, .12); fenster(k, u-.55, 5.45, u+.55, 6.95, 2, 3, .07); if (!lite) { k.set(0xe4e2d8); for (const q of [-1,1]) k.box(u+q*.95-.33,5.4,.02,u+q*.95+.33,7.0,.1,'z'); } } }); k.set(0x7a4c3c, T.TILE); k.pyramid(rect(...r), 7.35, (r[0]+r[2])/2, (r[1]+r[3])/2, 3.8, .55); k.set(0x6b4236); k.box((r[0]+r[2])/2-.4,10.4,(r[1]+r[3])/2-.4,(r[0]+r[2])/2+.4,11.7,(r[1]+r[3])/2+.4);
});
const wfFuss = s => { const P = [[-13,-6.3],[-9.4,-6.3],[-7,-8.2],[0,-9.6],[7,-8.2],[9.4,-6.3],[16.5,-6.3],[16.5,6.3],[12.4,6.3],[12.4,28.8],[1.8,28.8],[1.8,18.5],[8.9,18.5],[8.9,7],[0,9.6],[-7,8.2],[-9.4,6.3],[-13,6.3]]; return s > 0 ? P : P.map(q => [-q[0], q[1]]).reverse(); };
J.waldfriedhof_west = { ids:[], c:wfWelt(-48.3,0), ang:WF_G, door:[20,0], foot:wfFuss(1), build:kuppelbau(1) };
J.waldfriedhof_ost = { ids:[], c:wfWelt(48.1,0), ang:WF_G, door:[-20,0], foot:wfFuss(-1), build:kuppelbau(-1) };
const WF_IN = [[7.2,-31.1],[10.2,-31],[16.1,-30],[21.7,-28.1],[26.2,-25.5],[30,-22],[32.6,-18.4],[34.4,-14.4],[35.4,-10.9],[35.8,-6.9]], WF_AUS = [[7.2,-34.4],[10.6,-34.3],[17,-33.3],[23.1,-31.1],[28.8,-27.7],[33,-23.8],[36.3,-18.7],[38.1,-13.9],[39,-9.6],[39.3,-6.9]];
J.waldfriedhof_gang = { ids:[], c:WF_C, ang:WF_G, door:[0,-20], foot:[...WF_AUS, ...WF_IN.slice().reverse(), ...WF_IN.map(q => [-q[0], q[1]]), ...WF_AUS.map(q => [-q[0], q[1]]).reverse()], build:stufen(function (k, hi, lite) {
  const y = 4.35, h = .55;
  for (const s of [1,-1]) { const I = WF_IN.map(q => [s*q[0], q[1]]), A = WF_AUS.map(q => [s*q[0], q[1]]);
    for (let i = 0; i+1 < I.length; i++) { const [a, b] = s > 0 ? [i, i+1] : [i+1, i]; // Rückwand, Gebälk, Dach
      k.set(...OK); k.wall(A[a], A[b], w => { k.quad([0,-.4,-.25],[w,-.4,-.25],[w,y,-.25],[0,y,-.25]); }); k.wall(A[b], A[a], w => { k.quad([0,-.4,.05],[w,-.4,.05],[w,y,.05],[0,y,.05]); });
      k.set(KS); k.wall(I[a], I[b], w => { k.box(0,y,-.45,w,y+h,0); if (hi) k.box(0,y+h*.7,-.1,w,y+h,.18); }); k.wall(A[b], A[a], w => k.box(0,y,-.3,w,y+h,.1)); k.set(0x8d8674); k.face([[I[a][0],y+h,I[a][1]],[A[a][0],y+h,A[a][1]],[A[b][0],y+h,A[b][1]],[I[b][0],y+h,I[b][1]]]); }
    // Säulen in gleichem Abstand am inneren Rand
    let L = 0; const seg = []; for (let i = 0; i+1 < I.length; i++) { const l = hypot(I[i+1][0]-I[i][0], I[i+1][1]-I[i][1]); seg.push([L, l, I[i], I[i+1]]); L += l; } const n = round(L/2.9); for (let j = 0; j < n; j++) { const d = (j+.5)*L/n, q = seg.findLast(o => o[0] <= d), t = (d-q[0])/q[1], x = q[2][0]+(q[3][0]-q[2][0])*t, z = q[2][1]+(q[3][1]-q[2][1])*t, r = hypot(x, z), X = x*(1+.22/r), Z = z*(1+.22/r); k.set(KS); k.lathe(X, Z, lite ? [[.32,-.2],[.32,y]] : [[.36,-.2],[.34,.1],[.3,4],[.42,4.2],[.42,y]], hi ? 14 : 8); } }
  // Tor in der Mitte: Pfeiler, Giebel, Stufenaufsatz
  k.set(KS); for (const z of [-30.9,-35.3]) for (const x of [-6.3,-2.4,2.4,6.3]) { const w = abs(x) > 3 ? .95 : .55; k.box(x-w,-.4,z-.5,x+w,5.3,z+.5,'yY'); if (hi) k.box(x-w-.1,4.95,z-.6,x+w+.1,5.3,z+.6); } k.set(...OK); for (const s of [-1,1]) k.box(min(s*5.5, s*7.1),-.4,-34.8,max(s*5.5, s*7.1),5.3,-31.4,'yY'); gebaelk(k, -7.4, -35.9, 7.4, -30.4, 5.3, .9, hi);
  k.set(...OK); k.wall([-7.4,-30.4],[7.4,-30.4], w => { k.shape([[0,6.2],[w,6.2],[w/2,8.3]], -.3, -.05); k.set(KS); streifen(k, [[-.2,6.3],[w/2,8.45],[w+.2,6.3]], .3, -.3, .14); }); k.set(0x77695a, T.SEAM); k.roof(-7.4,-35.9,7.4,-30.5, 6.2, 2.1, { ax:'z', ov:0, hip:0, gable:[[165,131,92],[0,0,0,0]] }); k.set(...OK); k.box(-4,6.2,-35.4,4,9.4,-31.6,'y'); k.box(-3.2,9.4,-35,3.2,10.6,-32,'y'); k.box(-2.3,10.6,-34.7,2.3,11.9,-32.3,'y');
})};

/* Innenstadt J Anfang: Bismarckbrunnen, Kraftwerk der TU, altes Bahnamt. Lage und Höhen aus LoD2, Aufriss nach freien Fotos (geschätzt). Vorgesetzte Fronten, das Haus dahinter bleibt aus LoD2 */
const bogenfenster = (k, u, y, w, h, c, r, wc, rahmen, b, z = .05) => { const s = k.state, A = k.archPts(u, y, w, h, 1, k.hi ? 14 : 7), P = [[u-w/2,y],[u+w/2,y],...A.slice().reverse()]; k.set(wc, T.WIN, c, r, floor((u*37+y*91)&255)); k.face(P.map(q => [q[0],q[1],z]), P.map(q => [(q[0]-u)/w+.5,(q[1]-y)/h])); if (rahmen != null) { k.set(rahmen); streifen(k, [[u-w/2-b/2,y],...k.archPts(u, y, w+b, h+b/2, 1, k.hi ? 14 : 7),[u+w/2+b/2,y]], b, 0, z+.12); } k.restore(s); };

/* ---------- Bismarckbrunnen auf dem Ludwigsplatz ---------- */
J.bismarckbrunnen = { ids:[], c:[226.2,231.2], ang:-1.277, door:[0,6], foot:Array.from({ length:12 }, (_, i) => [cos(-i*PI/6)*4.9, sin(-i*PI/6)*4.9]), build:stufen(function (k, hi, lite) {
  const S = [0x9c9482, T.ASHLAR, 9, 5], D = 0x8b8474, n = hi ? 40 : lite ? 28 : 36;
  k.set(0x8a8478, T.PAVE); k.lathe(0, 0, [[4.9,-.3],[4.9,.14],[3.2,.16]], n); k.set(...S); k.lathe(0, 0, [[3.2,0],[3.12,1.45],[3.3,1.5],[3.34,1.72],[3.26,1.8],[2.86,1.8],[2.8,1.35]], n); k.set(0x2f4a48); k.lathe(0, 0, [[2.85,1.42],[0,1.42]], n);
  for (const s of [-1,1]) { k.set(...S); k.box(s*2.95-.35,0,-.45,s*2.95+.35,2.3,.45,'y'); if (hi) { k.push().move(s*2.95,2.3,0); k.ball(0,0,0,.36,10,.6); k.pop(); } }
  k.set(...S); k.box(-.95,0,-.95,.95,2.5,.95,'y'); k.set(D); k.box(-1.03,2.5,-1.03,1.03,2.72,1.03,'y'); k.set(...S); k.box(-.74,2.72,-.74,.74,4.2,.74,'y'); k.set(D); k.box(-.86,4.2,-.86,.86,4.45,.86); k.set(...S); k.box(-.62,4.45,-.62,.62,5.25,.62,'y'); k.set(D); k.box(-.7,5.25,-.7,.7,5.4,.7,'y');
  // Vorbau mit Bronzetafel und kleiner Schale zum Platz
  k.set(...S); k.box(-.85,0,.95,.85,1.95,3.5,'yz'); k.set(0x3e5f55, T.BRONZE); k.box(-.55,.55,3.5,.55,1.7,3.56,'z'); k.set(...S); if (!lite) { k.lathe(0, 3.6, [[1.5,.14],[1.55,.42],[1.4,.46],[1.25,.3],[0,.28]], hi ? 24 : 16); k.set(D); for (const z of [.74,-.74]) { k.ball(0,3.6,z,.26,10); } for (const x of [.74,-.74]) k.ball(x,3.6,0,.26,10); }
  k.set(0x958c7a); k.figure(0, 5.4, 0, 3.0, 0, { coat:1, armR:[[-.27,1.16,.02],[-.17,1.02,.17]], armL:[[.3,1.13,-.02],[.27,.88,.1]] });
})};

/* ---------- Kraftwerk der Technischen Hochschule, Magdalenenstraße 12 ---------- */
J.kraftwerk_tu = { ids:[], c:[462,-489.5], ang:0, door:[5,-4.8], foot:[[-13.2,-22.9],[18.9,17.6],[18.6,17.9],[-13.5,-22.6]], build:stufen(function (k, hi, lite) {
  const P = 0xefe8d6, S = [0xb39b6b, T.ASHLAR, 9, 4.5], SD = 0xa38c5e, DA = 0x55504a, FE = 0x3b4043, o = q => [q[0]-462, q[1]+489.5];
  k.wall(o([480.9,-471.9]), o([448.8,-512.4]), w => { const M = [6.3,14.95,23.6,32.25,40.9,49.1], hoch = u => { let d = 9; for (const m of M) d = min(d, abs(u-m)); return 8.7+1.95*(.5+.5*cos(PI*min(1, d/4.25))); }, n = hi ? 132 : lite ? 36 : 72, L = Array.from({ length:n+1 }, (_, i) => [w*i/n, hoch(w*i/n)]), FW = 5.0, FY = 2.35, FH = 7.0;
    k.set(P); k.shape([[0,-.6],[w,-.6],...L.slice().reverse()], 0, .22);
    k.set(0x4d4a46); k.box(0,-.6,.2,w,.75,.34,'z');
    M.forEach((m, i) => { const br = i == 5 ? 4.7 : FW;
      if (i == 5) { k.set(0x5b6167, T.SEAM); const A = k.archPts(m, 0, br, 9.3, 1, hi ? 14 : 7); k.face([[m-br/2,.05],[m+br/2,.05],...A.slice().reverse()].map(q => [q[0],q[1],.27])); if (!lite) { k.set(0x3c4146); for (let y = 6.4; y < 8.2; y += hi ? .16 : .4) k.box(m-1.75,y,.27,m+1.75,y+.08,.34,'z'); } }
      else { bogenfenster(k, m, FY, FW, FH, 6, 9, FE, null, 0, .27); k.set(0x6b7072, T.SEAM); k.box(m-FW/2,5.0,.27,m+FW/2,5.95,.33,'z'); if (hi) { k.set(FE); for (const u of [-.85,.85]) k.box(m+u-.07,FY,.27,m+u+.07,8.9,.42,'z'); } k.set(0xb08f52); k.box(m-FW/2-.15,FY-.35,.2,m+FW/2+.15,FY,.45,'z'); k.set(0x2b2f32); k.box(m-.95,0,.2,m+.95,1.95,.27,'z'); }
      if (!lite) { k.set(0xe2dac4); streifen(k, k.archPts(m, FY, br+.36, 7.18, 1, hi ? 18 : 9), .36, .2, .36); } });
    const PF = [.75, ...M.slice(0, -1).map((m, i) => (m+M[i+1])/2), w-.55]; for (const u of PF) { k.set(...S); k.box(max(0, u-.75),.4,.2,min(w, u+.75),8.1,.62,'yz'); k.set(SD); k.box(max(0, u-.92),5.35,.2,min(w, u+.92),5.75,.78,'z'); k.box(max(0, u-.92),7.7,.2,min(w, u+.92),8.05,.86,'z'); if (hi) { k.set(0x8f7a52); k.push().move(u,8.3,.95); k.push().scale(.42,.36,.55); k.ball(0,0,0,1,10); k.pop(); k.push().scale(.24,.2,.8); k.ball(0,-.3,.35,1,8); k.pop(); k.pop(); } }
    k.set(SD); streifen(k, L.map(q => [q[0], q[1]-.12]), .34, .2, .66); k.set(DA, T.SLATE); for (let i = 0; i < n; i++) k.quad([L[i][0],L[i][1]+.08,.78],[L[i+1][0],L[i+1][1]+.08,.78],[L[i+1][0],L[i+1][1]+.3,-2.6],[L[i][0],L[i][1]+.3,-2.6]); });
  // Giebel zum Robert Piloty Gebäude mit rundem Vorbau
  k.wall(o([444.7,-513.6]), o([432,-503.4]), w => { const c = w/2, G = [[8.15,9.3],[7.6,9.6],[6.9,10.5],[6.1,12.2],[5.2,14.1],[4.2,15.6],[3,16.8],[1.6,17.6],[0,17.9]], L = [...G.map(q => [c-q[0], q[1]]), ...G.slice(0, -1).reverse().map(q => [c+q[0], q[1]])];
    k.set(0xf3f1ea); k.shape([[c-8.15,-.8],[c+8.15,-.8],...L.slice().reverse()], -.3, .2); k.set(SD); streifen(k, L.map(q => [q[0], q[1]-.2]), .55, -.4, .62); k.set(0x4a4640); streifen(k, L.map(q => [q[0], q[1]+.14]), .18, -.5, .75);
    k.set(...S); for (const s of [-1,1]) { k.box(c+s*5.3-.55,9.2,.2,c+s*5.3+.55,13.4,.45,'z'); k.box(c+s*7.4-.7,-.8,.2,c+s*7.4+.7,9.3,.5,'z'); }
    // Bogenfenster aus sechs Teilen und Kartusche
    const B = Array.from({ length:hi ? 17 : 9 }, (_, i, a) => { const t = PI*i/((hi ? 17 : 9)-1); return [c-cos(t)*4.1, 10.2+sin(t)*2.9]; }), Fl = [[c-4.1,10.2],[c+4.1,10.2],...B.slice(1, -1).reverse()]; k.set(0xe9e4d6, T.WIN, 12, 4, 77); k.face(Fl.map(q => [q[0],q[1],.26]), Fl.map(q => [(q[0]-c)/8.2+.5,(q[1]-10.2)/2.9])); k.set(SD); streifen(k, B, .6, .2, .5); k.set(...S); for (let i = -2; i <= 2; i++) { const u = i*1.37; k.box(c+u-.16,10.2,.24,c+u+.16,10.2+2.9*sqrt1(u/4.1),.44,'z'); }
    k.set(0xb79a5c); k.push().move(c,15.1,.35); k.push().scale(1.35,1.5,.35); k.ball(0,0,0,1,hi ? 16 : 8); k.pop(); if (!lite) { k.set(0xc7ac72); k.push().scale(.95,.75,.5); k.ball(0,.0,0,1,12); k.pop(); k.set(0xa68a50); k.push().move(0,1.55,.2); k.ball(0,0,0,.42,10); k.pop(); for (const s of [-1,1]) { k.push().move(s*1.15,-.9,.1); k.ball(0,0,0,.45,8); k.pop(); } } k.pop();
    // runder Vorbau
    const n = hi ? 32 : 14, X = 7.65, Z = 7.0, cb = 7.6, E = (r, i) => { const t = PI*(1-i/n); return [cb+cos(t)*(X+r), sin(t)*(Z+r)]; }, ring = (r, y0, y1, r1 = r) => { for (let i = 0; i < n; i++) { const a = E(r, i), b = E(r, i+1), d = E(r1, i+1), e = E(r1, i); k.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[d[0],y1,d[1]],[e[0],y1,e[1]]); } };
    k.set(...S); ring(.12, -.9, .9); k.set(0xf3f1ea); ring(0, .9, 9.0); k.set(SD); for (const [y0, y1, r] of [[5.75,6.15,.22],[8.5,9.0,.4]]) { ring(r, y0, y1); ring(0, y0-.12, y0, r); ring(r, y1, y1+.05, 0); } k.set(0x6a675f); for (let i = 0; i < n; i++) { const a = E(.3, i), b = E(.3, i+1); k.face([[a[0],9.02,a[1]],[b[0],9.02,b[1]],[cb,9.9,.1]]); }
    const an = (t, f) => { const x = cos(t), z = sin(t), nx = x/X, nz = z/Z; k.push().move(cb+x*X,0,z*Z).rotY(Math.atan2(nx, nz)); f(); k.pop(); };
    for (const t of [.2,.4,.6,.8]) an(PI*t, () => { const s = k.hi; if (k.hi) k.hi = true; bogenfenster(k, 0, 1.5, 2.5, 3.4, 3, 3, 0xe9e7df, SD, .42, .12); k.set(SD); k.box(-1.6,1.15,-.1,1.6,1.5,.3); for (const u of [-.42,.42]) k.box(u-.09,1.5,0,u+.09,4.75,.2,'z'); k.set(0xb58d4e); k.box(-1.35,6.45,-.2,1.35,8.15,.12,'z'); for (const u of [-.6,.6]) fenster(k, u-.45, 6.65, u+.45, 8.0, 2, 3, .16); k.hi = s; });
    for (const t of [.09,.3,.5,.7,.91]) an(PI*t, () => { k.set(...S); k.box(-.5,-.6,-.25,.5,8.5,.24); if (!lite) { k.set(0x7f6d4c); k.ball(0,9.35,.1,.5,hi ? 12 : 8,.75); } }); });
})};
function sqrt1(t) { return Math.sqrt(max(0, 1-t*t)); }

/* ---------- Altes Bahnamt, Friedrichstraße: gelber Putz auf rotem Sandstein, zwei hohe Geschosse, weiße Aufstockung ---------- */
J.bahnamt = { ids:[], c:[-680,-130], ang:0, door:[-10,-8], foot:[[-13,-35],[-4,8],[-3.7,7.9],[-12.7,-35.1]], build:stufen(function (k, hi, lite) {
  const G = 0xecd486, G2 = 0xf1dd9c, SO = [0xb26a50, T.ASHLAR, 11, 5], o = q => [q[0]+680, q[1]+130], KH = 12.6, NF = lite ? 0 : 1;
  const flaeche = (a, b, n, mitte, z = .3) => k.wall(o(a), o(b), w => { k.push().move(0,0,z);
    k.set(...SO); k.box(0,-.8,-z,w,1.9,.14); k.set(G2); k.box(0,1.9,-z,w,2.1,.2); 
    const us = Array.from({ length:n }, (_, i) => w*(i+.5)/n), F = { c:G2, w:.22, t:.12 };
    k.set(G, lite ? T.PLAIN : T.ASHLAR, 60, 5.5); k.facade(w, 2.1, 7.0, [{ y:3.0, h:3.0, w:1.45, us, arch:1, cols:2, rows:4, wc:0x5b5f60, fr:F, d:.28 }]);
    k.set(G2); k.box(0,7.0,-.2,w,7.35,.26,'z'); k.set(G); k.facade(w, 7.35, KH-.7, [mitte ? { y:8.3, h:3.3, w:1.6, us, arch:1, cols:2, rows:4, wc:0x5b5f60, fr:F, d:.28 } : { y:8.3, h:2.5, w:1.3, us, arch:0, cols:2, rows:4, wc:0x5b5f60, fr:F, ped:1, pedH:.42, d:.28 }]);
    if (NF) for (const u of us) { k.set(G2); k.box(u-.9,7.35,0,u+.9,7.5,.16,'z'); if (hi) for (let q = -3; q <= 3; q++) k.box(u+q*.22-.06,7.5,0,u+q*.22+.06,8.0,.12,'z'); k.box(u-.9,8.0,0,u+.9,8.14,.2,'z'); }
    if (mitte && NF) for (let i = 0; i <= n; i++) { const u = max(.3, min(w-.3, w*i/n)); k.set(G2); k.box(u-.24,2.1,0,u+.24,6.9,.24,'z'); k.box(u-.22,7.4,0,u+.22,KH-.75,.26,'z'); k.box(u-.3,KH-1.0,0,u+.3,KH-.7,.34,'z'); }
    k.set(G2); k.box(0,KH-.7,-z,w,KH-.42,.18); k.box(-.05,KH-.2,-z,w+.05,KH,.72); if (hi) { k.set(G); for (let u = .25; u < w; u += .5) k.box(u-.1,KH-.42,0,u+.1,KH-.2,.55,'z'); } else { k.set(0xc9b06a); k.box(0,KH-.42,-z,w,KH-.2,.4); }
    if (NF) for (const u of [.32, w-.32]) { k.set(G2); k.box(u-.32,2.1,-z,u+.32,KH-.7,.1,'z'); } k.pop();
    // weiße Aufstockung
    const m = n+(mitte ? 1 : 2); for (const y of [13.9,16.6]) for (let i = 0; i < m; i++) { const u = w*(i+.5)/m; k.set(0x9aa0a2); fenster(k, u-.5, y, u+.5, y+1.35, 1, 2, .05, 0x8f9496); } });
  flaeche([-693.1,-165],[-689.4,-148.2],5,0); flaeche([-689.7,-148.0],[-687.7,-138.8],3,1); flaeche([-687.5,-138.8],[-684.0,-121.8],5,0);
  flaeche([-673.0,-114.8],[-659.0,-117.9],4,0); flaeche([-659.0,-117.7],[-649.8,-119.6],3,1); flaeche([-649.9,-119.8],[-636.0,-122.8],4,0);
})};
SOLIDS_J.push([226.2,231.2,3.4]);
/* ---------- Denkmale der Innenstadt, Runde 4: Lage und Höhen aus LoD2, Aufriss nach freien Fotos (geschätzt). Vorgesetzte Fronten, das Haus dahinter bleibt aus LoD2 ---------- */
// Front vor eine Wand setzen; a und b in Weltmetern, links und rechts von außen gesehen
const vorsatz = (k, c, a, b, z, fn) => k.wall([a[0]-c[0],a[1]-c[1]], [b[0]-c[0],b[1]-c[1]], w => { k.push().move(0,0,z); fn(w); k.pop(); });
const achsen = (w, n, r = 0) => Array.from({ length:n }, (_, i) => r+(w-2*r)*(i+.5)/n);
// Umriss eines geschweiften Giebels, halbe Seite von der Traufe zur Spitze, Breite und Höhe je 1
const SCHWEIF = [[1,0],[1.03,.07],[1,.16],[.93,.235],[.83,.28],[.73,.3],[.73,.335],[.63,.37],[.55,.43],[.5,.51],[.475,.61],[.475,.64],[.43,.64],[.43,.68],[.41,.77],[.35,.84],[.26,.885],[.2,.89],[.2,.925],[.17,.965],[.1,.99],[0,1]];
const giebelLinie = (c, W, y, h, lite) => { const S = lite ? SCHWEIF.filter((_, i) => ![1,6,9,11,13,15,18,20].includes(i)) : SCHWEIF, q = (s, p) => [c+s*p[0]*W, y+p[1]*h]; return [...S.map(p => q(-1, p)), ...S.slice(0, -1).reverse().map(p => q(1, p))]; };
// Schweifgiebel: Scheibe z0..z1, Gesims darauf; steht sie hinter einer Fotofront, bleibt das Foto sichtbar
const schweifgiebel = (k, c, W, y, h, wand, stein, z0, z1, lite, o = {}) => { const L = giebelLinie(c, W, y, h, lite); k.set(wand); k.shape(L.slice().reverse(), z0, z1); k.set(stein); streifen(k, L, o.b ?? .2, z0-.06, z1+.1); if (!lite && !o.ohne) { for (const [t, x] of [[.3,.76],[.64,.5],[.89,.24]]) { k.box(c-x*W,y+t*h-.07,z0,c+x*W,y+t*h+.07,z1+.07,'z'); } } if (k.hi) for (const s of [-1,1]) { k.push().move(c+s*.87*W,y+.13*h,z1).rotX(PI/2); k.lathe(0,0,[[.1*W,.0],[.1*W,.07],[.055*W,.07],[.055*W,.03],[0,.03]],16); k.pop(); } k.push().move(c,y+h,(z0+z1)/2); k.ball(0,.22,0,.24,10); k.pop(); };

/* ---------- Neues Kanzleigebäude am Mathildenplatz ---------- */
J.kanzlei = { ids:[], c:[-28,-121], ang:0, door:[-1.6,-10.5], foot:[[-25.9,-4],[22.7,-14],[26.5,3.9],[-22,14]], build:stufen(function (k, hi, lite) {
  const G = 0xf3e4bd, S = 0xb59488, C = [-28,-121], H = 19.9;
  const seite = (a, b, n, tor) => vorsatz(k, C, a, b, .3, w => { const us = achsen(w, n, .5), F = { c:S, w:.24, t:.13 }, u0 = tor ? us.filter((_, i) => i != n >> 1) : us, m = us[n >> 1];
    k.set(0xa98d80, T.ASHLAR, 14, 3); k.box(0,-1,-.3,w,1.05,.14); k.set(G, lite ? T.PLAIN : T.ASHLAR, 60, 5.5); k.facade(w, 1.05, 5.7, [{ y:2.0, h:2.5, w:1.15, us:u0, arch:1, cols:2, rows:3, wc:0xe8e8e4, fr:F, d:.28 }]);
    k.set(S); k.box(0,5.7,-.3,w,6.0,.2); k.set(G); k.facade(w, 6.0, 10.7, [{ y:6.75, h:2.45, w:1.2, us, cols:2, rows:4, wc:0xe8e8e4, fr:F, d:.28 }]); k.set(S); k.box(0,10.7,-.3,w,10.9,.14);
    k.set(G); k.facade(w, 10.9, 15.4, [{ y:11.6, h:2.3, w:1.2, us, cols:2, rows:4, wc:0xe8e8e4, fr:F, d:.28 }]); k.set(S); k.box(0,15.4,-.3,w,15.58,.12); k.set(G); k.facade(w, 15.58, H, [{ y:16.35, h:1.8, w:1.1, us, cols:2, rows:3, wc:0xe8e8e4, fr:{ c:S, w:.17, t:.08 }, d:.28 }]);
    if (!lite) { k.set(S); for (const u of us) for (const y of [9.42,14.12]) { k.box(u-.85,y,0,u+.85,y+.36,.16,'z'); k.box(u-1.02,y+.36,0,u+1.02,y+.52,.36,'z'); } }
    if (tor) { k.set(S); streifen(k, [[m-1.35,.2],...k.archPts(m,.2,2.7,4.75,1,hi ? 16 : 8),[m+1.35,.2]], .5, 0, .3); k.set(0x5c3526); const A = k.archPts(m,.2,2.3,4.5,1,hi ? 16 : 8); k.face([[m-1.15,.2],[m+1.15,.2],...A.slice().reverse()].map(q => [q[0],q[1],.17])); if (hi) { k.set(0x7a4a34); for (const s of [-.55,.55]) for (const y of [.5,1.6]) k.box(m+s-.4,y,.16,m+s+.4,y+.85,.22,'z'); } k.set(0x9c8278); for (let i = 0; i < 3; i++) k.box(m-2-i*.35,-1,.1,m+2+i*.35,.2-i*.17,.7+i*.35); }
    // weit vorstehende Traufe mit Sparrenköpfen
    k.set(0x6b4a35); if (hi) for (let u = .4; u < w; u += .95) k.box(u-.09,H-.5,-.2,u+.09,H-.22,1.0,'z'); k.set(0x59606a); k.box(-.9,H-.22,-.4,w+.9,H+.02,1.15); });
  seite([-5.6,-134.6], [-53.6,-124.6], 13, 1); seite([-1.8,-117.2], [-5.6,-134.6], 5, 0); seite([-53.6,-124.6], [-49.8,-107.2], 5, 0);
})};

/* ---------- Kaufhaus Henschel am Marktplatz: Sandstein, Arkadenbögen, Pfeiler über zwei Geschosse ---------- */
J.henschel = { ids:[], c:[238,30], ang:0, door:[4,-4], foot:[[-7.3,-10.4],[-.4,.2],[8.8,10],[8.4,10.4],[-.9,.6],[-7.7,-10.1]], build:stufen(function (k, hi, lite) {
  const S = 0xd6cbb6, D = 0xbfb098, C = [238,30], FE = 0xe9e7df;
  const teil = (a, b, n) => vorsatz(k, C, a, b, .3, w => { const A = w/n, us = achsen(w, n), dr = us.flatMap(u => [u-.78,u,u+.78]);
    for (const u of us) { k.set(0x33393b, T.WIN, 3, 2, 60); const P = k.archPts(u,.15,A-.75,4.75,1,hi ? 14 : 7); k.face([[u-A/2+.37,.15],[u+A/2-.37,.15],...P.slice().reverse()].map(q => [q[0],q[1],-.2]), [[u-A/2+.37,.15],[u+A/2-.37,.15],...P.slice().reverse()].map(q => [(q[0]-u)/A+.5,(q[1]-.15)/4.75])); }
    k.set(S); const loch = u => [[u-A/2+.37,-.3],[u+A/2-.37,-.3],...k.archPts(u,-.3,A-.75,5.2,1,hi ? 14 : 7).slice().reverse()], O = [[0,-1]]; for (const u of us) O.push([u-A/2+.37,-1], ...k.archPts(u,-1,A-.75,5.9,1,hi ? 14 : 7), [u+A/2-.37,-1]); O.push([w,-1],[w,5.5],[0,5.5]); k.shape(O, -.28, 0);
    if (!lite) { k.set(D); for (const u of us) streifen(k, k.archPts(u,.15,A-.45,4.9,1,hi ? 14 : 7), .26, 0, .14); }
    k.set(D); k.box(0,5.5,-.3,w,5.85,.2); k.set(S); k.facade(w, 5.85, 13.5, [{ y:6.3, h:2.75, w:.6, us:dr, cols:2, rows:4, wc:FE, d:.28 },{ y:10.1, h:2.6, w:.6, us:dr, cols:2, rows:4, wc:FE, d:.28 }]);
    if (!lite) for (let i = 0; i <= n; i++) { const u = max(.3, min(w-.3, i*A)); k.set(S); k.box(u-.3,-.9,0,u+.3,13.5,.24,'z'); k.set(D); k.box(u-.38,4.3,0,u+.38,4.6,.34,'z'); k.box(u-.38,12.9,0,u+.38,13.3,.34,'z'); }
    if (hi) { k.set(D); for (const u of us) { k.box(u-1.15,9.3,0,u+1.15,9.85,.08,'z'); for (const s of [-.39,.39]) k.box(u+s-.08,6.0,0,u+s+.08,13.2,.12,'z'); } }
    k.set(D); k.box(0,13.5,-.3,w,13.8,.3); k.box(0,13.8,-.3,w,14.0,.5); k.set(S); k.facade(w, 14.0, 18.2, [{ y:14.9, h:2.0, w:.62, us:dr, cols:2, rows:3, wc:FE, d:.28 }]); k.set(D); k.box(0,14.55,0,w,14.75,.14,'z'); k.box(0,18.2,-.4,w,18.5,.45); });
  teil([237.6,30.2], [230.7,19.6], 4); teil([246.8,40.0], [237.6,30.2], 4);
  // Dach: rote Ziegel mit sechs hellen Gauben mit runder Kappe, Schleppdach nach Südwesten, dahinter Schiefer (Luftbild 2025 und freies Foto)
  const P = { a:[233.4,34.0,25.2], b:[237.6,30.2,18.5], c:[246.8,40.0,18.5], d:[239.8,41.4,25.2], e:[238.1,48.2,18.5], f:[231.8,40.8,18.5], g:[229.3,37.8,18.5], h:[219.1,21.0,18.5], i:[227.1,25.2,25.2], j:[230.7,19.6,18.5], l:[229.6,19.2,19.2], m:[227.4,20.2,21.8], n:[235.0,43.1,25.2], o:[238.2,39.6,25.2], p:[235.2,51.1,18.5], q:[228.2,44.2,18.5], r:[232.9,43.4,23.6], s:[215.2,58.4,18.5], w:[221.7,19.2,18.5], x:[223.4,18.2,18.5], y:[224.8,18.8,19.6], z:[226.1,20.9,21.7], t:[216.3,59.6,23.6], u:[220.8,64.4,18.5], v:[235.0,51.0,18.5] };
  const L = (n, o = .07) => { const q = [...n].map(c => P[c]).map(p => [p[0]-C[0],p[2]-1.64,p[1]-C[1]]); let N = [0,0,0]; for (let i = 0; i < q.length; i++) { const u = q[i], v = q[(i+1)%q.length]; N[0] += (u[1]-v[1])*(u[2]+v[2]); N[1] += (u[2]-v[2])*(u[0]+v[0]); N[2] += (u[0]-v[0])*(u[1]+v[1]); } const l = Math.hypot(...N)*Math.sign(N[1]); const r = q.map(p => p.map((c, i) => c+N[i]/l*o)); k.face(N[1] > 0 ? r : r.reverse()); };
  k.set(0x935f4e, T.TILE); L('abd',.32); L('bcd',.32); L('abc',.32); L('acd',.32); L('mljbai',.3); for (const n of ['ced','hwxyzmi','edagf','npv','opn','oef','npq','rsq','rst']) L(n); k.set(0x8b5b4b, T.TILE); L('hgai'); k.set(0x5d6469, T.SLATE, 6, 3); L('rvut'); L('rvq');
  for (const [x, z, a] of [[230.3,22.9,0],[232.9,26.5,0],[235.6,30.0,.5],[238.4,33.4,1],[241.2,36.5,1],[244.0,39.8,1]]) { const r = .578+a*.175; k.push().move(x-C[0],17.9,z-C[1]).rotY(PI/2+r); const f = [[-.95,.5],[.95,.5],[.95,1.75],[.6,2.2],[0,2.4],[-.6,2.2],[-.95,1.75]]; k.set(0xe4e4e0); k.face(f.map(q => [q[0],q[1],1.0])); k.set(0xb9bfc2); for (let i = 1; i < f.length; i++) { const p = f[i], q = f[(i+1)%f.length]; if (i < 6) k.quad([p[0],p[1],1.0],[p[0],p[1],-1.7],[q[0],q[1],-1.7],[q[0],q[1],1.0]); } k.quad([-.95,1.75,1.0],[-.95,1.75,-1.7],[-.95,.5,-1.7],[-.95,.5,1.0]); k.set(0x4a5a62, T.WIN, 2, 1, 60); k.quad([-.6,.75,1.03],[.6,.75,1.03],[.6,1.9,1.03],[-.6,1.9,1.03]); k.pop(); }
})};

/* ---------- Kaufhaus am Ernst Ludwigs Platz, Nordseite: Brüstungen aus grünem Glas über dem Säulengang, im Osten Pfeiler (KartaView 2025) ---------- */
J.kaufhaus_nord = { ids:[], c:[131,-18.8], ang:0, door:[-1,-4], foot:[[-31.2,6.4],[30.9,-7],[31,-6.7],[-31.1,6.7]], build:stufen(function (k, hi, lite) {
  const C = [131,-18.8], G = 0xa9bbb0, R = 0xb6bdb8, P = 0x8a6256, K = 0xbab8b0, O = 16;
  vorsatz(k, C, [161.95,-25.49], [99.83,-12.07], .06, w => { const n = lite ? 8 : 26, a = (w-O)/n;
    k.set(0x8d8b86); k.quad([.9,3.95,-4.7],[56.4,3.95,-4.7],[56.4,3.95,.3],[.9,3.95,.3]); k.set(0xb9b7b0); for (let i = 0; i < 9; i++) k.cyl(3.2+i*6.3, -.55, .27, -.7, 3.96, lite ? 7 : 16, false);
    if (!lite) { k.set(0xfff0d0, T.GOLD); for (let i = 0; i < 9; i++) k.box(6.2+i*6.3-.12,3.9,-2.4,6.2+i*6.3+.12,3.96,-2.16,'Y'); }
    k.set(K); k.box(-.1,3.95,-.1,w,4.45,.42);                                   // Deckenkante über den Säulen
    for (let g = 0; g < 3; g++) { const y = 4.45+g*3.85;
      k.set(G); k.quad([O,y+.15,.1],[w,y+.15,.1],[w,y+1.75,.1],[O,y+1.75,.1]);   // grünes Brüstungsglas
      k.set(0x5d7480, T.CURTAIN, 18, 21); k.quad([O,y+1.75,0],[w,y+1.75,0],[w,y+3.85,0],[O,y+3.85,0]);
      k.set(R); k.box(O,y+1.7,0,w,y+1.82,.18,'z'); k.box(O,y,0,w,y+.15,.18,'z');
      k.set(0x4c5a62, T.CURTAIN, 16, 21); k.quad([0,y+1.2,0],[O,y+1.2,0],[O,y+3.85,0],[0,y+3.85,0]); k.set(P); k.quad([0,y,0],[O,y,0],[O,y+1.2,0],[0,y+1.2,0]); }
    k.set(R); if (!lite) for (let i = 0; i <= n; i++) k.box(O+i*a-.05,4.45,0,O+i*a+.05,16,.2,'z');
    k.set(P); for (let i = 0; i <= 10; i++) k.box(max(0,i*O/10-.28),4.45,0,i*O/10+.28,16,.42,'z');
    k.set(K); k.box(-.1,15.85,-.3,w,16.3,.5); });
})};

/* ---------- Ehemalige Infanteriekaserne, Alexanderstraße 6 und 8: Portal mit drei Bögen aus rotem Sandstein ---------- */
J.kaserne_alex = { ids:[], c:[527.5,-262.5], ang:0, door:[1,3], foot:[[-1.6,-.3],[3,-2],[3.2,-1.6],[-1.4,.1]], build:stufen(function (k, hi, lite) {
  const S = 0xb87f6c, C = [527.5,-262.5]; vorsatz(k, C, [524.3,-262.2], [531.7,-264.8], .5, w => { const us = achsen(w, 3, .25), r = 1.75, O = [[0,-1]]; for (const u of us) O.push([u-r/2,-1], ...k.archPts(u,-1,r,5.0,1,hi ? 14 : 7), [u+r/2,-1]); O.push([w,-1],[w,4.9],[0,4.9]); k.set(S, T.ASHLAR, 8, 5); k.shape(O, -.6, 0); k.set(0x9c6655); k.box(-.1,4.9,-.7,w+.1,5.15,.2); k.set(0x4a3a34); k.quad([.1,-.8,-.5],[w-.1,-.8,-.5],[w-.1,4.4,-.5],[.1,4.4,-.5]); if (!lite) { k.set(0x9c6655); for (const u of us) streifen(k, k.archPts(u,.2,r+.25,3.9,1,hi ? 14 : 7), .2, 0, .08); } k.set(0x9a8a80); k.box(-.2,-1,-.3,w+.2,.12,.8); });
})};

/* ---------- Langes Bäuchen am Friedensplatz: gelber Putzbau mit Bogenfenstern unter dem Mansarddach ---------- */
J.langes_baeuchen = { ids:[], c:[127,-127], ang:0, door:[-6,2], foot:[[-6.4,-13.4],[.2,-14.6],[5.8,13.2],[-.5,14.4]], build:stufen(function (k, hi, lite) {
  const G = 0xf2dcae, S = 0xb0907c, C = [127,-127], H = 4.15; const seite = (a, b, us, tor, e = 0) => vorsatz(k, C, a, b, .24, w => { const m = us(w); k.set(0xb7a08c); k.box(0,-1,-.24,w,.45,.06); k.set(G); k.facade(w, .45, H-.3, [{ y:1.2, h:2.1, w:1.05, us:m, arch:1, cols:2, rows:4, wc:0xefeeea, fr:{ c:S, w:.26, t:.1 }, d:.22 }]);
    if (tor) { const u = w*.5; k.set(S); streifen(k, [[u-.95,.1],...k.archPts(u,.1,1.9,3.5,1,hi ? 14 : 7),[u+.95,.1]], .4, 0, .2); k.set(0xe6e6e0, T.WIN, 2, 4, 40); const A = k.archPts(u,.1,1.6,3.3,1,hi ? 14 : 7), Q = [[u-.8,.1],[u+.8,.1],...A.slice().reverse()]; k.face(Q.map(q => [q[0],q[1],.06]), Q.map(q => [(q[0]-u)/1.6+.5,(q[1]-.1)/3.3])); }
    k.set(S); k.box(0,H-.3,-.24,w,H-.05,.26);
    k.set(0x6d6f74, T.SLATE); k.quad([-.2,H-.08,.5],[w+.2,H-.08,.5],[w+.05,H+.75,.12],[-.05,H+.75,.12]); k.quad([-.05,H+.75,.12],[w+.05,H+.75,.12],[w-.2,6.98,-.22],[.2,6.98,-.22]);
    const g = max(1, round(w/2.7)); if (w > 9) for (const u of achsen(w, g, .5)) { k.set(0x5f6166, T.SLATE); k.box(u-.62,H+.75,-.3,u+.62,H+2.25,.26,'zy'); k.set(0x54565b, T.SLATE); k.box(u-.75,H+2.25,-.5,u+.75,H+2.4,.42); k.push().move(0,0,.26); fenster(k, u-.42, H+.95, u+.42, H+2.1, 2, 2, .04, 0xf0efea); k.pop(); } });
  seite([120.6,-140.4],[126.5,-112.6], w => [3,6.6,10.2,18.2,21.8,25.4], 1); seite([132.8,-113.8],[128.5,-134.4], w => [4.2,8.4,12.6,17.6], 0); seite([126.8,-141.6],[120.6,-140.4], w => [w/2], 0); seite([126.5,-112.6],[132.4,-113.8], w => [w/2], 0);
})};

/* ---------- Alte Vorstadt: geschweifte Giebel an Alexanderstraße und Magdalenenstraße ---------- */
J.vorstadt_alex = { ids:[], c:[610,-272], ang:0, door:[-12,-1.5], foot:[[-41,23.6],[-25,16.3],[-24.9,16.6],[-40.9,23.9]], build:stufen(function (k, hi, lite) {
  const C = [610,-272], W = 0xf3efe4, S = 0xb0806e, B = 151.7;
  // Hausnummer 25 ohne Fotofront: ganze Straßenseite
  vorsatz(k, C, [585.0,-255.7], [569.0,-248.4], .28, w => { const y = 151.4-B; k.push().move(0,y,0); const F = { c:S, w:.17, t:.06 }, un = [1.9,4.7,9.6,12.4,14.6,16.4].map(q => w-q), ob = [1.8,4.3,7,9.8,12.6,15.4].map(q => w-q);
    k.set(0xbf9484); k.box(0,-1,-.28,w,.45,.07); k.set(W); k.facade(w, .45, 7.5, [{ y:1.3, h:1.55, w:1.35, us:un.map(u => w-u), cols:4, rows:3, wc:0xf2f1ec, fr:F, d:.24 },{ y:4.85, h:1.45, w:1.15, us:ob.map(u => w-u), cols:2, rows:3, wc:0xf2f1ec, fr:F, d:.24 }]);
    k.set(0x5a4a44); { const u = 7.6, A = k.archPts(u,-.3,1.9,3.0,1,hi ? 12 : 6); k.face([[u-.95,-.3],[u+.95,-.3],...A.slice().reverse()].map(q => [q[0],q[1],.03])); k.set(S); streifen(k, [[u-1,-.3],...k.archPts(u,-.3,2,3.05,1,hi ? 12 : 6),[u+1,-.3]], .16, 0, .08); }
    k.set(S); k.box(0,7.5,-.28,w,7.8,.16); schweifgiebel(k, 5.5, 5.6, 7.8, 7.5, W, S, -.3, .02, lite); k.push().move(0,0,.02); for (const u of [3.9,7.1]) { k.set(S); k.box(u-.72,8.55,0,u+.72,10.15,.05,'z'); fenster(k, u-.55, 8.7, u+.55, 10.0, 2, 3, .07); } k.set(S); k.box(4.85,11.25,0,6.15,12.6,.05,'z'); fenster(k, 5.05, 11.4, 5.95, 12.45, 2, 2, .07); k.pop(); k.pop(); });
  // übrige Häuser: Fotofront bleibt, der Umriss steht dahinter
  for (const [a, b, base, c, hw, y, h] of [[[599.8,-265.3],[590.6,-258.3],151.7,6,5.8,7.9,7.8],[[613.7,-276],[602.5,-267.4],151.9,6.2,6.35,7.2,6.9],[[627.5,-287],[618.7,-279.9],152.2,5.8,5.8,7.8,6.9],[[641.3,-298],[632.3,-290.8],152.6,5.8,5.85,7.2,7.5]]) vorsatz(k, C, a, b, 0, w => { k.push().move(0,base-B,0); schweifgiebel(k, c, hw, y, h, W, S, -.4, -.03, lite, { ohne:1 }); k.pop(); });
})};
J.vorstadt_magda = { ids:[], c:[541,-430], ang:0, door:[-12,-1], foot:[[-11.1,-8.6],[-5.5,-1.4],[-5.3,-1.6],[-10.9,-8.8]], build:stufen(function (k, hi, lite) {
  const C = [541,-430], B = 146.7; for (const [a, b, base, c, hw, y, h, S] of [[[559.9,-400.3],[565.5,-393.4],147.3,4.3,4.5,7.6,6.2,0xcfc6b8],[[550.1,-412.8],[555.6,-405.8],147.1,4.6,4.5,7.3,6.5,0xa8705e],[[539.9,-425.9],[545.5,-418.7],146.9,4.5,4.6,7.6,6.4,0xcfc6b8],[[529.9,-438.6],[535.5,-431.4],146.7,4.6,4.6,7.7,6.8,0xcfc6b8],[[520.1,-451.2],[525.6,-444.1],146.5,4.6,4.55,7.7,7.1,0xcfc6b8],[[485.8,-494.6],[495.4,-482.5],146.0,8.0,4.4,8.1,7.0,0xd8d4c8]]) vorsatz(k, C, a, b, 0, w => { k.push().move(0,base-B,0); schweifgiebel(k, c, hw, y, h, 0xeeeae0, S, -.4, -.03, lite, { ohne:1 }); k.pop(); });
})};

/* ---------- Pädagog: weißer Renaissancebau mit Volutengiebeln ---------- */
J.paedagog = { ids:[], c:[443,234], ang:0, door:[0,8], foot:[[-10,-7],[11,-4.6],[9.8,5.8],[-11.4,3.5]], build:stufen(function (k, hi, lite) {
  const C = [443,234], S = 0xa57f63, W = 0xf3f1ea, B = .2; for (const [a, b, c, hw] of [[[439.4,227.8],[433.0,227.0],3.2,3.3],[[453.9,229.4],[446.6,228.6],3.4,3.6],[[446.0,239.1],[452.8,239.8],3.4,3.5],[[431.6,237.5],[438.1,238.2],3.2,3.35]]) vorsatz(k, C, a, b, .1, w => { schweifgiebel(k, c, hw, 15.1, 5.7, W, S, -.45, 0, lite); k.set(S); k.box(0,14.9,-.1,w,15.15,.16); k.box(c-.62,16.1,0,c+.62,17.5,.06,'z'); fenster(k, c-.48, 16.22, c+.48, 17.38, 2, 3, .08); });
})};

/* ---------- Torbogen an der Stadtkirche ---------- */
J.kirchbogen = { ids:[], c:[378.3,174.2], ang:0, door:[-3,0], foot:[[-1.3,-3.3],[.3,-3.5],[1.4,3.2],[-.3,3.5]], build:stufen(function (k, hi, lite) {
  const C = [378.3,174.2], R = 0xb0604c, W = 0xf1eee6, D = 1.5; k.wall([377.0-C[0],170.9-C[1]], [378.0-C[0],177.7-C[1]], w => { const c = w/2, r = 5.0, B = k.archPts(c,-.4,r,4.9,1,hi ? 24 : 12), A = k.archPts(c,-.4,r+1.1,5.45,1,hi ? 24 : 12);
    k.set(W); k.shape([[0,-.6],[c-r/2,-.6],...B,[c+r/2,-.6],[w,-.6],[w,5.45],[0,5.45]], -D, 0); k.set(R, T.ASHLAR, 10, 5); for (const [z0, z1] of [[-D-.12,-D+.02],[-.02,.12]]) k.shape([[c-r/2,-.6],...B,[c+r/2,-.6],[c+r/2+.55,-.6],...A.slice().reverse(),[c-r/2-.55,-.6]], z0, z1);
    k.set(0x6d6a66, T.ASHLAR, 2, 1); for (const s of [-1,1]) k.box(c+s*(r/2+.3)-.36,-.6,-D-.16,c+s*(r/2+.3)+.36,.65,.16); k.set(0x9a5240); k.box(-.05,5.45,-D-.15,w+.05,5.7,.15); k.set(0x6b4a3c); k.box(-.05,5.7,-D-.05,w+.05,5.85,.05);
    if (!lite) for (const z of [.12,-D-.24]) { k.set(0x96503f); k.box(c-.75,4.35,z,c+.75,5.55,z+.12); k.set(0xb87060); k.box(c-.32,4.5,z-.05,c+.32,5.3,z+.17); } });
})};

/* ---------- Friedenskirche, Landgraf Philipps Anlage: weißer Nachkriegsbau, Westbau aus Naturstein, schlanker Turm ---------- */
J.friedenskirche = { ids:[], c:[-578,512], ang:0, door:[-12,15.5], foot:[[-13.4,14.3],[-9.2,13.4],[-8.9,14],[-13.2,14.9]], build:stufen(function (k, hi, lite) {
  const C = [-578,512], W = 0xf4f3ef, S = 0xd2c8b4, D = 0x3f3f42, V = (a, b, fn, z = .05) => vorsatz(k, C, a, b, z, fn);
  // Gitterfenster: dunkles Glas hinter hellen Betonstäben
  const gitter = (u0, y0, u1, y1, n, m, c) => { k.set(0x2b3238, T.WIN, n, m, 50); k.quad([u0,y0,.02],[u1,y0,.02],[u1,y1,.02],[u0,y1,.02],[[0,0],[1,0],[1,1],[0,1]]); k.set(c); for (let i = 0; i <= n; i++) { const u = u0+(u1-u0)*i/n; k.box(u-.06,y0,0,u+.06,y1,.14,'z'); } if (!lite) for (let j = 0; j <= m; j++) { const y = y0+(y1-y0)*j/m; k.box(u0,y-.05,0,u1,y+.05,.1,'z'); } };
  V([-588,521.3], [-570.9,517.7], w => { for (const u of [2,3.5,7,8.5,12,13.5]) gitter(u-.5, 2.4, u+.5, 7.9, 2, 7, 0x55565a); });
  V([-567.8,512.1], [-561.8,510.9], w => gitter(1.0, 1.9, w-.9, 9.0, 5, 9, 0xd8d6cf));
  V([-567.8,512.1], [-566.9,516.7], w => { for (let i = 0; i < 5; i++) { const u = .6+i*.88; k.set(0x2f353a); k.quad([u-.28,7.9,.02],[u+.28,7.9,.02],[u+.28,8.6,.02],[u-.28,8.6,.02]); } }, .06);
  V([-561.8,510.9], [-563.5,502.9], w => { k.set(0x2f353a); k.face(Array.from({ length:12 }, (_, i) => [w/2+.32*cos(i*PI/6), 11.4+.32*sin(i*PI/6), .02])); });
  // Westbau: Giebelwand aus hellem Naturstein
  V([-596.5,506.9], [-593.5,520.5], w => { k.set(S, T.ASHLAR, 24, 14); k.shape([[0,-.8],[w,-.8],[w,10.3],[w*.55,13.5],[0,9.7]], -.05, .12); k.push().move(0,0,.12); for (const u of [3.3,4.3,5.3]) { k.set(0x2f353a); k.quad([u-.3,4.4,.02],[u+.3,4.4,.02],[u+.3,9.6,.02],[u-.3,9.6,.02]); } for (let i = 0; i < 5; i++) k.quad([2+i*1.7,1.5,.02],[2.5+i*1.7,1.5,.02],[2.5+i*1.7,2.3,.02],[2+i*1.7,2.3,.02]); k.pop(); }, 0);
  V([-593.5,520.5], [-592.4,520.3], w => { k.set(S, T.ASHLAR, 3, 14); k.box(-.1,-.8,-.05,w+.1,9.6,.1); }, 0);
  V([-591.8,505.9], [-596.5,506.9], w => { k.set(S, T.ASHLAR, 8, 14); k.box(0,-.8,-.05,w+.1,9.5,.1); }, 0);
  // offene Vorhalle: Pfeiler aus Naturstein, dunkler Raum, tiefe Traufe
  for (const [a, b] of [[[-592.4,522.2],[-591.4,526.9]],[[-591.4,526.95],[-587,526]],[[-587,526],[-588,521.3]]]) V(a, b, w => { k.set(0x3b322b); k.quad([.5,-.2,.03],[w-.5,-.2,.03],[w-.5,3.1,.03],[.5,3.1,.03]); k.set(S, T.ASHLAR, 2, 5); k.box(-.1,-.8,-.05,.75,3.2,.16); k.box(w-.75,-.8,-.05,w+.1,3.2,.16); k.set(0x6a5240); k.box(-.4,3.1,-.05,w+.4,3.45,.5); }, 0);
  // Turm: glatter weißer Schaft mit Schlitzen, Glockenstube aus Sichtbeton, flaches Dach
  const P = [[-570.9,517.7],[-570,521.6],[-566,520.8],[-566.9,516.7]]; P.forEach((a, i) => V(a, P[(i+1)%4], w => {
    k.set(0x33363a); for (const [u, y] of [[.27,7.2],[.73,10],[.27,13.2],[.73,16],[.27,19.2],[.73,21.8]]) k.quad([u*w-.1,y,.02],[u*w+.1,y,.02],[u*w+.1,y+.95,.02],[u*w-.1,y+.95,.02]);
    if (i == 1) { k.face(Array.from({ length:14 }, (_, j) => [w/2+.55*cos(j*PI/7), 4.2+.55*sin(j*PI/7), .03])); }
    k.set(0xa3a29c); k.box(-.06,24.2,-.05,w+.06,30.3,.08); k.set(0x4a4b4d); k.box(-.12,24.1,-.05,w+.12,24.3,.14);
    for (const u of [w*.33,w*.67]) { k.set(0x1f2225); k.quad([u-.42,24.7,.1],[u+.42,24.7,.1],[u+.42,30,.1],[u-.42,30,.1]); if (hi) { k.set(0x6e6e6a); for (let y = 25; y < 29.9; y += .5) k.box(u-.42,y,.1,u+.42,y+.1,.14,'z'); } }
    k.set(D); k.box(-.55,30.25,-.6,w+.55,30.55,.6); }, 0));
})};

/* ---------- Eckhaus Rheinstraße: runde Balkone über einem Säulengang ---------- */
J.rhein_ecke = { ids:[], c:[-613,147], ang:0, door:[-1.5,-8.5], foot:[[-6.6,-5.1],[3.4,-7.3],[3.3,-7.8],[-6.7,-5.6]], build:stufen(function (k, hi, lite) {
  const G = 0xe6d0b0, C = [-613,147], n = hi ? 12 : 6; vorsatz(k, C, [-609.6,140.0], [-619.5,142.2], .04, w => {
    const bogen = (r, t) => Array.from({ length:n+1 }, (_, i) => { const s = i/n; return [s*w, t+r*sin(PI*(.12+.76*s))]; }), platte = (r, t, y0, y1) => k.prism([[0,0],...bogen(r, t),[w,0]].map(q => [q[0],q[1]]), y0, y1, true, true);
    k.set(G); platte(1.1, .95, 3.75, 4.35);
    for (let f = 0; f < 6; f++) { const y = 4.35+f*2.78, B = bogen(1.1, .9); if (f) { k.set(0xdcc6a6); platte(1.1, .95, y-.2, y); }
      k.set(0x86a898); for (const h of lite ? [.95] : [.3,.6,.95]) for (let i = 0; i < n; i++) { const a = B[i], b = B[i+1]; k.quad([a[0],y+h-(h > .9 ? .06 : .16),a[1]],[b[0],y+h-(h > .9 ? .06 : .16),b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]]); }
      if (hi) for (const q of B) k.box(q[0]-.02,y,q[1]-.03,q[0]+.02,y+.95,q[1]+.01); }
    k.set(G); k.box(-.5,21.1,-.8,w+.5,21.4,2.0);
    k.set(0xdcc49e); for (let i = 0; i < 5; i++) { const s = .07+.215*i; k.cyl(s*w, .75+.95*sin(PI*(.12+.76*s)), .27, -.6, 3.78, 10, false); } });
})};

/* ---------- Neckarstraße 20: Sockel aus Betonbändern und dunklem Glas, darüber fünf Reihen heller Balkone ---------- */
J.neckar20 = { ids:[], c:[-395,312], ang:0, door:[-6,1], foot:[[-13.6,-29],[.2,36],[-.3,36.1],[-14.1,-28.9]], build:stufen(function (k, hi, lite) {
  const C = [-395,312], B = 0xe9e6de, K = 0xd6d1c6; vorsatz(k, C, [-408.9,283.0], [-394.9,348.2], .05, w => { const n = 12;
    k.set(0x31363a, T.WIN, 36, 1, 40); k.quad([0,-.3,0],[w,-.3,0],[w,3.5,0],[0,3.5,0],[[0,0],[1,0],[1,1],[0,1]]); k.set(K); k.box(0,3.4,-.05,w,5.2,1.0); k.set(0x353a3f, T.WIN, 60, 1, 40); k.quad([0,5.2,.35],[w,5.2,.35],[w,7.9,.35],[0,7.9,.35],[[0,0],[1,0],[1,1],[0,1]]); k.set(K); k.box(0,7.8,-.05,w,9.5,1.0);
    k.set(0xbdb7ab); for (let i = 0; i <= n; i++) { const u = .3+i*(w-.6)/n; k.box(u-.25,-.6,.4,u+.25,3.4,.9); if (hi) k.box(u-.05,5.2,.35,u+.05,7.8,.5); } });
  vorsatz(k, C, [-400.8,278.6], [-388.4,337.6], .03, w => { const n = 16, A = w/n; for (let f = 0; f < 5; f++) { const y = 9.55+f*2.86; k.set(B);
    if (lite) { k.box(0,y-.1,0,w,y+1.0,1.3); continue; }
    for (let i = 0; i < n; i++) { const u = i*A; k.prism([[u+.1,0],[u+.1,.75],[u+.7,1.45],[u+A-.7,1.45],[u+A-.1,.75],[u+A-.1,0]], y-.15, y+1.0, true, true); if (hi) { k.box(u-.07,y+1.0,0,u+.07,y+2.7,.75); } } } });
})};

/* ---------- Verwaltungsbau Hügelstraße: zwei Bandgeschosse über einem offenen Erdgeschoss ---------- */
J.huegel_band = { ids:[], c:[-514,500], ang:0, door:[0,5], foot:[[-16,6.1],[15,-.9],[15.1,-.5],[-15.9,6.5]], build:stufen(function (k, hi, lite) {
  const B = 0xd3cabb; vorsatz(k, [-514,500], [-530.2,505.9], [-499.0,498.9], .03, w => {
    k.set(0x34383a); k.quad([0,-.6,0],[w,-.6,0],[w,3.2,0],[0,3.2,0]); k.set(B); for (const [a, b] of [[3.1,4.5],[6.3,7.8],[9.5,10.75]]) k.box(0,a,-.05,w,b,.45); k.box(-.1,3.1,-.05,.5,10.75,.45); k.box(w-.6,-.6,-.05,w+.1,10.75,.45);
    for (const y of [4.5,7.8]) { k.set(0x5b6268, T.WIN, 26, 1, 70); k.quad([.5,y,.12],[w-.6,y,.12],[w-.6,y+1.8,.12],[.5,y+1.8,.12],[[0,0],[1,0],[1,1],[0,1]]); if (!lite) { k.set(0x3a3d40); for (let i = 1; i < 13; i++) { const u = .5+i*(w-1.1)/13; k.box(u-.05,y,.1,u+.05,y+1.8,.22,'z'); } k.set(0xb9bcbb); for (const i of [2,3,7,10]) { const u = .5+i*(w-1.1)/13; k.box(u+.08,y+.9,.12,u+(w-1.1)/13-.08,y+1.78,.17,'z'); } } }
    k.set(0xa9a294); for (let i = 0; i < 7; i++) { const u = .8+i*(w-2)/6; k.box(u-.18,-.6,.05,u+.18,3.1,.4); } });
})};

/* ---------- Flachbau Adelungstraße: weit vorstehendes Dach über einer Fensterreihe ---------- */
J.adelung_flach = { ids:[], c:[-475,280], ang:0, door:[-8,-3.5], foot:[[-15.8,.8],[-6.4,-1.2],[-6.4,-1.8],[-15.9,.3]], build:stufen(function (k, hi, lite) {
  const C = [-475,280], G = 0xe3e1da, H = 5.3; for (const [a, b] of [[[-490.8,281.0],[-479.9,330.6]],[[-481.6,279.0],[-490.8,281.0]],[[-458.0,277.4],[-481.1,281.4]],[[-452.2,319.6],[-458.0,277.4]]]) vorsatz(k, C, a, b, .06, w => { const n = max(2, round(w/2.6)), us = achsen(w, n, .4);
    k.set(0x77756f); k.box(0,-3,-.1,w,.7,.05); k.set(G); k.quad([0,.7,0],[w,.7,0],[w,H,0],[0,H,0]); for (const u of us) { if (!lite) { k.set(0xc9c4b8); k.box(u-1.02,1.75,0,u+1.02,3.95,.1,'z'); } k.set(0xe4e4e0, T.WIN, 2, 1, 60); k.quad([u-.85,1.9,.12],[u+.85,1.9,.12],[u+.85,3.8,.12],[u-.85,3.8,.12],[[0,0],[1,0],[1,1],[0,1]]); }
    k.set(0xd9d7d0); k.box(-1.0,H-.1,-.3,w+1.0,H+.12,1.25); k.set(0x55585b); k.box(-1.05,H+.12,-.3,w+1.05,H+.3,1.3); });
})};

/* ---------- Runde 6: St. Fidelis, Türmchen Alexanderstraße, Terrassenhaus Elisabethenstraße 45 ---------- */
// Mantel zwischen zwei Umrissen [x,z] mit gleicher Punktzahl, Punkte im Uhrzeigersinn von oben
const mantel = (k, P, y0, Q, y1) => { const n = P.length; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i+1)%n], c = Q[(i+1)%n], d = Q[i]; k.quad([b[0],y0,b[1]], [a[0],y0,a[1]], [d[0],y1,d[1]], [c[0],y1,c[1]]); } };
const kapsel = (P, y) => P.slice().reverse().map(q => [q[0],y,q[1]]);
// wiederholbarer Zufall für Betonreliefs und Pflanzen
const wuerfel = s => () => (s = (s*16807)%2147483647)/2147483647;

/* St. Fidelis, Bismarckstraße: heller Turm aus Beton, 41 m hoch nach DOM1 (LoD2 endet schon am Kranz), Kranz aus vier Blöcken, Kreuz */
J.st_fidelis = { ids:[], c:[-881.1,-198.7], ang:0, door:[-3.6,-3.6], foot:[[-2.9,-1.5],[-2.3,-2.1],[1.5,-2.9],[2.1,-2.5],[2.9,1.5],[2.6,2.1],[-1.4,2.9],[-2,2.6]], build:stufen(function (k, hi, lite) {
  const W = 0xf1f0ec, a = -.204, c = cos(a), s = sin(a), d = (u, v) => [u*c-v*s, u*s+v*c], ring = (r, f) => [[r,-f],[r,f],[f,r],[-f,r],[-r,f],[-r,-f],[-f,-r],[f,-r]].map(q => d(...q));
  const A = ring(3.05,2.2), B = ring(2.45,1.75), O = ring(2.6,1.6), T = ring(2.45,1.2), flaeche = fn => { for (let i = 0; i < 4; i++) { const q = i*PI/2+a; k.push().move(0,0,0).rotY(-q); fn(i); k.pop(); } };
  k.set(W); mantel(k, A, -1, B, 23.6); mantel(k, B, 23.6, O, 26.4); mantel(k, O, 26.4, T, 40.2);
  // Glockenstube: schmale dunkle Schlitze neben den Ecken, Dach mit vier Graten
  k.set(W); { const n = T.length; for (let i = 0; i < n; i++) { const p = T[i], q = T[(i+1)%n]; k.face([[q[0],40.2,q[1]], [p[0],40.2,p[1]], [0,41.6,0]]); } }
  for (let i = 0; i < 4; i++) { const q = i*PI/2+a, e = (r, v, y) => [r*cos(q)-v*sin(q), y, r*sin(q)+v*cos(q)];
    // Kranzblock: nach unten schräg angeschnitten
    k.set(0xeceae5); const r1 = 4.35, f = 1.35, g = 1.0; k.quad(e(r1,f,24.6),e(r1,-f,24.6),e(r1,-f,26.4),e(r1,f,26.4)); k.quad(e(r1,f,26.4),e(r1,-f,26.4),e(2.2,-f,26.4),e(2.2,f,26.4)); k.quad(e(2.2,g,23.3),e(2.2,-g,23.3),e(r1,-f,24.6),e(r1,f,24.6)); for (const t of [-1,1]) { const P = [e(2.2,t*f,26.4),e(r1,t*f,26.4),e(r1,t*f,24.6),e(2.2,t*g,23.3)]; k.quad(...(t > 0 ? P.reverse() : P)); }
    k.set(0x44474b); for (const t of [-1,1]) { const w0 = 1.42, w1 = 1.05, R = y => 2.62-.15*(y-26.4)/13.8, L = y => t*(w0-(w0-w1)*(y-26.4)/13.8), P = [e(R(27.4),L(27.4)+.09,27.4),e(R(27.4),L(27.4)-.09,27.4),e(R(39.6),L(39.6)-.09,39.6),e(R(39.6),L(39.6)+.09,39.6)]; k.quad(...P); }
    if (!lite) { k.set(0x3a3d40); for (let j = 0; j < 7; j++) { const y = 3+j*2.9, v = (j%2 ? .5 : -.5)+(i%2 ? .3 : -.3), r = 3.05-.6*(y+1)/24.6+.02; k.quad(e(r,v+.16,y),e(r,v-.16,y),e(r-.012,v-.16,y+.5),e(r-.012,v+.16,y+.5)); } } }
  k.set(0xd9dbdc); k.box(-.07,41.2,-.07,.07,44.2,.07); { const p = d(.75,0); k.push().rotY(-a); k.box(-.75,43.1,-.06,.75,43.24,.06); k.pop(); }
})};

/* Türmchen an der Alexanderstraße: runder Unterbau aus Sandstein, achteckiges Schieferdach */
J.tuermchen_alex = { ids:[], c:[516.7,-238.9], ang:0, door:[0,-2.2], foot:Array.from({ length:8 }, (_, i) => [1.5*cos(i*PI/4),1.5*sin(i*PI/4)]), build:stufen(function (k, hi, lite) {
  const n = lite ? 10 : hi ? 24 : 16, S = 0xb09a8c, ok = (r, o = PI/8) => Array.from({ length:8 }, (_, i) => [r*cos(i*PI/4+o),r*sin(i*PI/4+o)]);
  k.set(0xa08c80, T.ASHLAR, 18, 5); k.cyl(0,0,1.52,-1.2,1.2,n,false); k.set(0x85756b); k.cyl(0,0,1.62,1.2,1.38,n,true); k.set(S, T.ASHLAR, 18, 5); k.cyl(0,0,1.46,1.38,2.55,n,false); k.set(0xa88c7c); k.cyl(0,0,1.6,2.55,2.72,n,true);
  k.set(0x2c2f31); mantel(k, ok(1.25), 2.72, ok(1.25), 3.5); k.set(0xb49584); for (const q of ok(1.36)) { const a = Math.atan2(q[1], q[0]); k.push().move(q[0],0,q[1]).rotY(-a); k.box(-.2,2.72,-.19,.14,3.5,.19); k.pop(); }
  if (!lite) { k.set(0xd8d6ce); for (let i = 0; i < 8; i++) { const a = i*PI/4+PI/4; k.push().rotY(-a); k.box(1.17,3.06,-.36,1.21,3.1,.36); for (const v of [-.12,.12]) k.box(1.17,2.74,v-.015,1.21,3.5,v+.015); k.pop(); } }
  k.set(0xa48878); mantel(k, ok(1.5), 3.5, ok(1.5), 3.68); const D = [[1.98,3.62],[1.62,4.05],[1.5,4.12],[.1,6.0]]; k.set(0x6a7078, T.SLATE, 6, 3); for (let i = 0; i < 3; i++) mantel(k, ok(D[i][0]), D[i][1], ok(D[i+1][0]), D[i+1][1]); k.set(0x4d5257); k.face(ok(1.98).map(q => [q[0],3.62,q[1]])); k.set(0x9aa3a6); k.cyl(0,0,.13,5.85,6.1,8,true); k.cyl(0,0,.06,6.1,6.32,6,true);
})};

/* Elisabethenstraße 45: Terrassenhaus, nach oben zurückspringend, bepflanzte Brüstungen aus Waschbeton */
J.terrassen45 = { ids:[], c:[-284,328], ang:0, door:[.6,6.8], foot:[[-9.9,8.2],[10.6,3.8],[10.7,4.2],[-9.8,8.6]], build:stufen(function (k, hi, lite) {
  const P = 0xefdfd2, B = 0xa08470, G = 0xa7a69f, C = [-284,328]; vorsatz(k, C, [-293.8,336.4], [-273.3,332.0], 0, w => { const T1 = 13, F = 2.83, Y = 8.05, z = wuerfel(5), teil = w*.3;
    for (let f = 0; f < 3; f++) { const y = Y+f*F, v = -.5-f*1.35; k.set(P); k.box(0,y,-T1,w,y+F,v-.9); k.set(0xc9c4bb); k.box(0,y-.14,-T1,w,y,v);
      // Fensterband mit weißen Rolläden hinter der Brüstung
      k.set(0x4a5055, T.WIN, 10, 1, 50); for (const [u0, u1] of [[1,teil-1.2],[teil+1.2,w*.62],[w*.62+.8,w-1.2]]) { k.set(0x4a5055, T.WIN, max(2, round((u1-u0)/1.3)), 1, 50); k.quad([u0,y+.3,v-.86],[u1,y+.3,v-.86],[u1,y+2.4,v-.86],[u0,y+2.4,v-.86],[[0,0],[1,0],[1,1],[0,1]]); if (!lite) { k.set(0xe4e0d8); k.box(u0,y+1.85,v-.88,u1,y+2.45,v-.8,'z'); } }
      // Pflanztröge, links um ein halbes Geschoss tiefer versetzt
      for (const [u0, u1, dy] of [[0,teil-.3,-.45],[teil+.5,w,0]]) { k.set(B); const a = y-.35+dy, b = y+.75+dy; k.quad([u0,a,v+.28],[u1,a,v+.28],[u1,b,v+.52],[u0,b,v+.52]); k.quad([u0,b,v+.52],[u1,b,v+.52],[u1,b,v-.15],[u0,b,v-.15]); k.quad([u0,a,v-.15],[u1,a,v-.15],[u1,a,v+.28],[u0,a,v+.28]); for (const [u, r] of [[u0,1],[u1,0]]) { const q = [[u,a,v-.15],[u,a,v+.28],[u,b,v+.52],[u,b,v-.15]]; k.quad(...(r ? q : q.reverse())); }
        const n = lite ? 3 : round((u1-u0)/1.15); for (let i = 0; i < n; i++) if (z() < .72) { const u = u0+.5+(u1-u0-1)*z(), r = .25+.4*z(), h = .35+.8*z(), e = lite ? 4 : hi ? 7 : 5, o = z()*6; k.set([0x6f8a45,0x55753a,0x86994f,0x4b6636][(z()*4)|0]); const ri = (R) => Array.from({ length:e }, (_, j) => { const t = R*(.75+.45*z()); return [u+t*cos(o+j*2*PI/e), v+.18+.7*t*sin(o+j*2*PI/e)]; }), A = ri(r*.7), M = ri(r*1.15), O = ri(r*.45); mantel(k, A, b-.1, M, b+h*.45); mantel(k, M, b+h*.45, O, b+h); k.face(kapsel(O, b+h)); } }
      // schräge Betonwangen
      k.set(G); for (const u of [teil-.3,w-.35]) { const S = [[v+.75,y-.5],[v+.75,y+.7],[v-.65,y+F+.4],[v-1.6,y+F+.4],[v-1.6,y-.5]], q = S.map(p => [u+.8,p[1],p[0]]), r = S.map(p => [u,p[1],p[0]]); k.face(q); k.face(r.slice().reverse()); for (let i = 0; i < 3; i++) k.quad(r[i],q[i],q[i+1],r[i+1]); } }
    // Dachgeschoss: grauer Aufbau, Geländer und offener Rahmen
    const y = Y+3*F, v = -4.6; k.set(0xc8c4bb); k.box(0,y-.14,-T1,w,y+.05,v); k.set(0xb6b5b0); k.box(w*.02,y,-T1,w*.3,y+2.3,v-.7); k.set(0x3f464c, T.WIN, 2, 1, 40); k.quad([w*.08,y+.9,v-.66],[w*.22,y+.9,v-.66],[w*.22,y+1.9,v-.66],[w*.08,y+1.9,v-.66],[[0,0],[1,0],[1,1],[0,1]]);
    k.set(0x8f979b); k.box(w*.3,y+1.0,v-.08,w-.3,y+1.06,v); if (!lite) for (let u = w*.3; u < w-.3; u += hi ? .28 : .7) k.box(u,y,v-.06,u+.035,y+1.0,v-.02); for (const u of [w*.42,w*.6,w*.78,w*.94]) { k.box(u,y,v-.1,u+.09,y+2.3,v-.01); k.box(u,y+2.2,v-3.2,u+.09,y+2.3,v); } k.box(w*.42,y+2.2,v-.1,w*.94+.09,y+2.3,v); });
})};

/* Alexanderstraße 2: zurückliegender Eingang im Sockel aus Sichtbeton, Stufen davor */
J.alex2 = { ids:[], c:[452,-240], ang:0, door:[2,2.5], foot:[[-9.8,2.8],[9.6,-2.7],[9.7,-2.3],[-9.7,3.2]], build:stufen(function (k, hi, lite) {
  vorsatz(k, [452,-240], [442.6,-237.1], [461.6,-242.7], .05, w => { const a = 2.4, b = 13.2; k.set(0x2b2f32); k.quad([a,-.2,.02],[b,-.2,.02],[b,3.2,.02],[a,3.2,.02]); k.set(0x59636a, T.WIN, 7, 1, 60); k.quad([a+.3,.45,.04],[b-.3,.45,.04],[b-.3,3.0,.04],[a+.3,3.0,.04],[[0,0],[1,0],[1,1],[0,1]]);
    k.set(0xd2d0c9); k.box(a-.35,-.6,0,a,3.45,.3); k.box(b,-.6,0,b+.35,3.45,.3); k.box(a,3.2,0,b,3.45,.3); k.set(0x8a8a86); for (let i = 0; i < 3; i++) k.box(a,-.8,0,b,.45-i*.15,.45+i*.32);
    k.set(0x8d8270); for (let i = 1; i < 6; i++) { const u = a+i*(b-a)/6; k.box(u-.05,.45,0,u+.05,3.2,.09); } });
})};

/* Runde 7: Kirchen. gitterfeld: Felder aus Betonsteinen, jedes zweite mit hellem Rahmen im Rahmen */
const gitterfeld = (k, u0, y0, u1, y1, n, m, z, hell, dunkel, lite) => { const a = (u1-u0)/n, b = (y1-y0)/m, r = min(a, b)*.09; k.set(hell); k.quad([u0,y0,z],[u1,y0,z],[u1,y1,z],[u0,y1,z]);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = u0+i*a, y = y0+j*b, q = (p, zz, c) => { k.set(c); k.quad([x+p*a,y+p*b,zz],[x+a-p*a,y+p*b,zz],[x+a-p*a,y+b-p*b,zz],[x+p*a,y+b-p*b,zz]); };
    q(r/min(a,b)*1.1, z+.015, dunkel); if ((i+j)%2 && !lite) { q(.24, z+.03, hell); q(.37, z+.045, dunkel); } } };
const bogen = (u, r, y, n) => Array.from({ length:n+1 }, (_, i) => [u+r*cos(PI*i/n), y+r*sin(PI*i/n)]);
const rundfen = (k, u, w, y0, y1, z, c, n) => { const r = w/2; k.face([[u-r,y0,z],[u+r,y0,z],...bogen(u, r, y1-r, n).map(p => [p[0],p[1],z])]); };
const uhr = (k, u, y, r, z, c, lite) => { k.set(c); const s = (a, p, q, b) => { const e = (t, o) => [u+Math.sin(a)*t*r+Math.cos(a)*o*r, y+Math.cos(a)*t*r-Math.sin(a)*o*r, z]; k.quad(e(p,-b),e(p,b),e(q,b),e(q,-b)); k.quad(e(p,b),e(p,-b),e(q,-b),e(q,b)); };
  for (let i = 0; i < 12; i += lite ? 3 : 1) s(i*PI/6, .74, 1, i%3 ? .035 : .055); s(5.3, -.12, .55, .045); s(2.5, -.15, .8, .03); };

/* Heilig Kreuz, Heimstättensiedlung: durchbrochene Ostwand, Faltdach, gefalteter Turm. Turmhöhe 34 m nach der Festschrift der Pfarrei */
J.heilig_kreuz = { ids:[], c:[-1679.5,2470.8], ang:0, door:[3.4,-.4], foot:[[-2.3,-2],[1.2,-2.7],[1,-.2],[2.3,2],[-1.2,2.8],[-1.3,.3]], build:stufen(function (k, hi, lite) {
  const C = [-1679.5,2470.8], P = [[-2.3,-2],[-1.8,-2],[-1.7,-1.7],[.7,-2.3],[.6,-2.6],[1.2,-2.7],[1,-.2],[2.3,2],[-1.2,2.8],[-1.3,2.3],[-1.3,.3],[-2.2,-1.8]], H = [35,35,35,35,35,35,33.4,34.3,34.3,34.2,33.4,34.9], W = 0xf0ede8, TC = 0xc58064;
  for (let i = 0; i < 12; i++) { const j = (i+1)%12, a = P[i], b = P[j]; k.set(i == 2 ? 0xb9b2ab : W); k.quad([b[0],-1,b[1]],[a[0],-1,a[1]],[a[0],H[i],a[1]],[b[0],H[j],b[1]]); }
  k.set(0x3e4446); k.face([0,10,6,5].map(i => [P[i][0],H[i],P[i][1]])); k.face([10,8,7,6].map(i => [P[i][0],H[i],P[i][1]]));
  k.wall([.7,-2.3], [-1.7,-1.7], w => { k.set(0x3b3634); k.quad([.05,27,.01],[w-.05,27,.01],[w-.05,34.7,.01],[.05,34.7,.01]); k.set(0x6d5a50); if (!lite) for (let y = 27.1; y < 34.6; y += hi ? .32 : .64) k.box(.05,y,.01,w-.05,y+.1,.16,'z'); });
  k.wall([2.3,2], [1.2,-2.7], w => { k.push().move(0,0,-.28); uhr(k, 2.35, 24.2, 1.35, 0, 0xb09a5c, lite); if (!lite) { const n = 24; for (let i = 0; i < n; i++) { const a = i*PI/12, b = (i+1)*PI/12, e = (t, r) => [2.35+r*cos(t),24.2+r*sin(t),0]; k.quad(e(a,1.12),e(a,1.17),e(b,1.17),e(b,1.12)); } } k.pop(); });
  k.set(0x23262a); k.box(-.09,33.2,.0,.09,37.4,.18); k.push().move(0,0,.09).rotY(1.35); k.box(-.95,36.1,-.08,.95,36.28,.08); k.pop();
  k.push().move(0,-.75,0); // Fuß des Hauskörpers liegt tiefer als der Boden an der Tür
  // Ostwand der Kirche: linsenförmige Öffnungen im Betongitter, Rahmen und Vorbau in Terrakotta
  vorsatz(k, C, [-1673.7,2520.2], [-1679.0,2496.8], .2, w => { const y1 = 13.1, r = .75; k.set(0xe3d2cb); k.quad([0,-.6,0],[w,-.6,0],[w,y1,0],[0,y1,0]); k.set(TC); k.box(0,-.6,0,r,y1,.16,'z'); k.box(w-r,-.6,0,w,y1,.16,'z'); k.box(0,y1-.85,0,w,y1+.12,.2,'z');
    const n = lite ? 16 : 40, m = lite ? 6 : 14, a = (w-2*r-.3)/n, b = (y1-1.5)/m; k.set(0x3d2f30); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = r+.15+(i+.5)*a, y = .4+(j+.5)*b, p = a*.24, q = b*.36; if (u > 6.3 && u < 15.9 && y < 4.7) continue;
      if (hi) k.face([[u,y-q,.02],[u+p,y-q*.45,.02],[u+p,y+q*.45,.02],[u,y+q,.02],[u-p,y+q*.45,.02],[u-p,y-q*.45,.02]]); else k.quad([u,y-q,.02],[u+p,y,.02],[u,y+q,.02],[u-p,y,.02]); }
    // Vorbau: der geschlossene Block rechts steht so auch im amtlichen Modell
    k.set(TC); k.box(6.6,-.6,-.2,7.5,4.25,2.1,'z'); k.box(12.2,-.6,-.2,15.7,4.25,2.1,'z'); k.box(7.5,3.6,-.2,12.2,4.25,2.1,'z'); k.set(0x4b5457); k.quad([7.5,-.3,2.02],[12.2,-.3,2.02],[12.2,3.6,2.02],[7.5,3.6,2.02]); k.set(0x2f3537); for (const u of [7.5,8.68,9.85,11.02,12.2]) k.box(u-.04,-.3,2.02,u+.04,3.6,2.07,'z'); });
  // Terrakottaband unter dem gefalteten Dach, Backsteinbau an der Nordostecke
  const band = (a, b, ya, yb) => vorsatz(k, C, a, b, .05, w => { k.set(TC); k.quad([0,ya-.6,0],[w,yb-.6,0],[w,yb+.05,0],[0,ya+.05,0]); }); band([-1679.5,2496.9], [-1694.7,2504.5], 13.2, 8.6); band([-1696.0,2504.8], [-1703.7,2505.8], 8.6, 13.2);
  for (const [a, b] of [[[-1680.9,2493.1],[-1684.7,2493.9]],[[-1679.5,2496.9],[-1680.5,2493.0]]]) vorsatz(k, C, a, b, .05, w => { k.set(0xbf8a72, T.BRICK); k.quad([0,-.6,0],[w,-.6,0],[w,4.75,0],[0,4.75,0]); k.set(0x9fc9bb); k.box(-.1,4.75,-.1,w+.1,5.25,.12); });
  vorsatz(k, C, [-1684.7,2493.9], [-1697.3,2496.9], .05, w => { k.set(0x4d5659, T.WIN, 9, 1, 40); k.quad([0,3.4,0],[w,3.4,0],[w,4.6,0],[0,4.6,0]); k.set(0x4a4340); k.quad([0,-.3,0],[w*.45,-.3,0],[w*.45,2.8,0],[0,2.8,0]); k.set(0x9fc9bb); k.box(0,4.75,-.1,w,5.25,.12); }); k.pop();
})};

/* Paul Gerhardt Kirche, Waldkolonie, nach Rundbildern von der Straße (Panoramax, August 2025) */
J.paul_gerhardt = { ids:[], c:[-2246.5,-230.2], ang:0, door:[2.9,-.6], foot:[[2.9,-2.4],[3.1,-2.4],[3.1,2.4],[2.9,2.4]], build:stufen(function (k, hi, lite) {
  k.push().move(0,-1.1,0); // Fuß des Hauskörpers liegt tiefer als der Boden an der Tür
  const C = [-2246.5,-230.2], W = 0xf3f0e6, D = 0x2e2c2b, Q = [[-2243.6,-227.8],[-2248.1,-226.9],[-2249.6,-233.7],[-2245.1,-234.6]].map(p => [p[0]-C[0],p[1]-C[1]]), G = 0x9dbfa9;
  // Kupferdach mit Glockenstuhl und Spitze
  const R = Q.slice().reverse(), m = [(R[0][0]+R[1][0]+R[2][0]+R[3][0])/4, (R[0][1]+R[1][1]+R[2][1]+R[3][1])/4], g = f => R.map(p => [m[0]+(p[0]-m[0])*f, m[1]+(p[1]-m[1])*f]); k.set(0x5b6a60); mantel(k, g(1.07), 20.15, g(1.09), 20.4); k.set(G, T.SEAM, 10, 1); mantel(k, g(1.09), 20.4, g(.45), 21.5); mantel(k, g(.45), 21.5, g(.14), 22.3);
  k.set(0x6b7f74); for (const p of g(.13)) k.box(p[0]-.07,22,p[1]-.07,p[0]+.07,23.5,p[1]+.07); k.set(0x3a4a42); k.cyl(m[0],m[1],.2,22.5,23.1,8,true,.1); k.set(0x74a08b); mantel(k, g(.2), 23.4, g(.01), 27);
  const schall = (u0, u1, y0, y1, w) => { const n = 3, a = (u1-u0)/n; k.set(0xe7e2d5); k.quad([u0-.12,y0-.35,.02],[u1+.12,y0-.35,.02],[u1+.12,y1,.02],[u0-.12,y1,.02]); for (let i = 0; i < n; i++) gitterfeld(k, u0+i*a+.13, y0, u0+(i+1)*a-.13, y1-.1, 1, 8, .03, 0xefe9de, D, lite); k.set(W); for (let i = 0; i <= n; i++) k.box(u0+i*a-.11,y0-.3,0,u0+i*a+.11,y1,.24,'z'); };
  const fen = (u, y, b, h, leer) => { k.set(0xd9d2c4); k.quad([u-b/2-.07,y-.07,.02],[u+b/2+.07,y-.07,.02],[u+b/2+.07,y+h+.07,.02],[u-b/2-.07,y+h+.07,.02]); k.set(D); k.quad([u-b/2,y,.035],[u+b/2,y,.035],[u+b/2,y+h,.035],[u-b/2,y+h,.035]); if (!lite && !leer) { k.set(0xefe9de); k.quad([u-b*.28,y+h*.2,.05],[u+b*.28,y+h*.2,.05],[u+b*.28,y+h*.8,.05],[u-b*.28,y+h*.8,.05]); k.set(D); k.quad([u-b*.12,y+h*.34,.06],[u+b*.12,y+h*.34,.06],[u+b*.12,y+h*.66,.06],[u-b*.12,y+h*.66,.06]); } };
  // Ostseite des Turms mit Portal
  vorsatz(k, C, [-2243.6,-227.8], [-2245.1,-234.6], .04, w => { schall(.7,3.8,15.2,20.1); for (const y of [13.0,10.6]) for (const u of [1.95,2.75]) fen(u,y,.38,.6); fen(2.35,6.6,.95,1.6);
    k.set(0xd8c6b4); for (const u of [1.35,2.35,3.35]) k.face([[u-.32,5,.03],[u+.32,5,.03],...bogen(u,.32,5,lite?4:8).slice(1,-1).map(p => [p[0],p[1],.03])]); k.set(0xddd5c5); k.box(.7,-.4,0,1.05,4.3,.12,'z'); k.box(3.65,-.4,0,4,4.3,.12,'z'); k.box(.7,4.1,0,4,4.4,.14,'z'); k.set(0xd2c9b8); k.quad([1.05,-.3,.02],[3.65,-.3,.02],[3.65,4.1,.02],[1.05,4.1,.02]); k.set(0x7a5138); rundfen(k,2.35,2.2,.6,4.0,.04,0,lite?6:14); k.set(0x5d3c29); k.box(2.33,.6,.04,2.37,4,.06,'z');
    k.set(0xcfc7b6); rundfen(k,5.45,.85,16.2,18.4,.02,0,lite?5:10); k.set(W); k.box(4.65,15.2,0,6.25,16.5,.8,'z'); k.set(0xe5dfd0); k.quad([4.65,14.6,.02],[6.25,14.6,.02],[6.25,15.2,.8],[4.65,15.2,.8]); k.face([[4.65,15.2,.02],[4.65,14.6,.02],[4.65,15.2,.8]]); k.face([[6.25,15.2,.8],[6.25,14.6,.02],[6.25,15.2,.02]]); });
  // Südseite mit Uhr
  vorsatz(k, C, [-2248.1,-226.9], [-2243.6,-227.8], .02, w => { schall(.35,2.5,16.6,20.1); uhr(k,3.5,16.9,.85,.04,0x57595a,lite); k.set(0xe7e2d5); k.box(0,14.9,0,w,15,.05,'z'); });
  // Langhaus: Gitterfenster am Südende, Fensterreihe unter der Traufe
  vorsatz(k, C, [-2244.0,-207.7], [-2248.1,-226.9], .03, w => { gitterfeld(k,.5,.6,4.2,8.2,5,8,.02,0xe6dfd2,0x4a5053,lite); k.set(0xaeb0ae); k.box(4.55,0,0,4.66,8.6,.11,'z'); for (let i = 0; i < 9; i++) fen(6+i*1.5,7.25,.62,.78,i%2); k.set(0x575c5e); for (const u of [7.6,11.6,15.6]) { k.set(0xcfc7b8); k.box(u-.6,1.3,0,u+.6,1.4,.12,'z'); k.set(0x4a5257, T.WIN, 1, 1, 40); k.quad([u-.5,1.4,.02],[u+.5,1.4,.02],[u+.5,2.5,.02],[u-.5,2.5,.02]); } });
  // Südgiebel mit Rundfenster und hellem Ortgang
  vorsatz(k, C, [-2258.3,-204.0], [-2243.6,-207.2], .03, w => { k.set(0xddd7ca); k.face(Array.from({ length:lite?10:22 }, (_, i, n = lite?10:22) => [w/2+.95*cos(2*PI*i/n),11.6+.95*sin(2*PI*i/n),.01])); k.set(0x54585b, T.WIN, 4, 4, 30); k.face(Array.from({ length:lite?10:22 }, (_, i, n = lite?10:22) => [w/2+.8*cos(2*PI*i/n),11.6+.8*sin(2*PI*i/n),.03])); k.set(0xd9d2c3); for (const s of [0,1]) { const a = s ? [w,8.7] : [0,8.7], b = [w/2,15.5]; k.quad(...(s ? [[a[0],a[1]-.3,.2],[a[0],a[1]+.12,.2],[b[0],b[1]+.12,.2],[b[0],b[1]-.3,.2]] : [[a[0],a[1]-.3,.2],[b[0],b[1]-.3,.2],[b[0],b[1]+.12,.2],[a[0],a[1]+.12,.2]])); } }); k.pop();
})};

/* Heilig Geist, Arheilgen, nach einem Bild der Pfarrei (nur Vorlage) */
J.heilig_geist = { ids:[], c:[341.4,-4113.6], ang:0, door:[0,1.5], foot:[[-5.4,-.3],[5.4,-1.6],[5.5,-1.4],[-5.4,-.1]], build:stufen(function (k, hi, lite) {
  k.push().move(0,-.37,0); // Fuß des Hauskörpers liegt tiefer als der Boden an der Tür
  const C = [341.4,-4113.6], W = 0xfbfaf7, S = 0xe9e7e2, G = 0x525c62, n = lite ? 8 : hi ? 20 : 14;
  // Giebel: sechsfach gestufter Rundbogen, darin das hohe Fenster, davor ein Glasdach
  vorsatz(k, C, [335.8,-4113.9], [347,-4115.3], .03, w => { const u = w/2; for (let i = 0; i < 6; i++) { const r = 2.1-i*.24; k.set(i%2 ? 0xe2dfd9 : W); rundfen(k,u,2*r,0,9.7+r,.012*(i+1),0,n); if (!lite && i < 5) { k.set(0xd2cfc8); streifen(k, [[u+r,0],...bogen(u,r,9.7,n),[u-r,0]], .03, .012*(i+1), .012*(i+1)+.03); } } k.set(0x8d979b); rundfen(k,u,1.5,3.1,10.4,.09,0,n); k.set(0x646e73); for (let y = 4.3; y < 10; y += 1.25) k.box(u-.75,y,.09,u+.75,y+.06,.12,'z'); k.box(u-.03,3.1,.09,u+.03,10.35,.12,'z');
    k.set(0x3a3f43); k.quad([u-1.1,-.2,.1],[u+1.1,-.2,.1],[u+1.1,2.6,.1],[u-1.1,2.6,.1]); k.set(0x9aa3a6); k.box(u-2.2,2.85,0,u+2.2,2.97,2.1,'z'); k.set(0x55606a); k.box(u+2.5,1,0,u+3.7,2,.1,'z'); k.set(0xe9e4da); k.quad([u+2.6,1.08,.11],[u+3.6,1.08,.11],[u+3.6,1.92,.11],[u+2.6,1.92,.11]); k.set(0xa9adae); k.cyl(1.2,1.6,.06,-.2,7.6,6);
    k.set(0x5c646b); for (const s of [0,1]) { const a = [s ? w : 0,9.75], b = [u,14.4]; k.quad(...(s ? [[a[0],a[1]-.2,.06],[a[0],a[1]+.08,.06],[b[0],b[1]+.08,.06],[b[0],b[1]-.2,.06]] : [[a[0],a[1]-.2,.06],[b[0],b[1]-.2,.06],[b[0],b[1]+.08,.06],[a[0],a[1]+.08,.06]])); } k.set(W); k.box(u-.4,14.1,-.7,u+.4,14.95,.05); k.set(0x4a4f52); k.box(u-.03,14.9,-.35,u+.03,16.3,-.29); k.box(u-.32,15.7,-.35,u+.32,15.76,-.29); });
  const reihe = (a, b, L) => vorsatz(k, C, a, b, .04, w => { for (const [u, bw, y0, y1] of L(w)) { k.set(S); rundfen(k,u,bw+.2,y0-.1,y1+.1,.005,0,lite?5:9); k.set(G); rundfen(k,u,bw,y0,y1,.02,0,lite?5:9); if (!lite) { k.set(0x8d979b); for (let y = y0+.6; y < y1-.4; y += .62) k.box(u-bw/2,y,.02,u+bw/2,y+.035,.035,'z'); } } });
  const oben = w => achsen(w, 8, 2.2).map(u => [u,.62,6.1,8.6]); reihe([346.8,-4117.4], [343.2,-4147.6], oben); reihe([332.2,-4145.9], [335.6,-4116.1], oben);
  reihe([348.2,-4123.4], [345.4,-4147.9], w => [5,8.5,12,15.5,19,22.5].flatMap(u => [[u-.35,.36,1.9,3.2],[u+.35,.36,1.9,3.2]])); reihe([329.8,-4145.6], [333.4,-4115.9], w => [4,8,12,16,20,24,28].flatMap(u => [[u-.35,.36,1.9,3.2],[u+.35,.36,1.9,3.2]]));
  reihe([352.9,-4118.2], [352.2,-4123.9], w => achsen(w, 3, 1.3).map(u => [u,.62,1.7,3.4])); reihe([342.4,-4147.5], [341.5,-4155.1], w => achsen(w, 2, 2).map(u => [u,.62,5.6,8.6]));
  // Bruchsteinsockel
  for (const [a, b] of [[[352.9,-4118.2],[352.2,-4123.9]],[[348.2,-4123.4],[345.4,-4147.9]],[[329.8,-4145.6],[333.4,-4115.9]]]) vorsatz(k, C, a, b, .02, w => { k.set(0xa08d80, T.RUBBLE); k.box(0,-.6,0,w,.45,.06,'z'); }); k.pop();
})};

/* Raphaelkirche der Christengemeinschaft: Eingang mit schräg aufsteigendem Vordach, schmale Fenster mit gekappten Ecken */
J.raphaelkirche = { ids:[], c:[284,1112], ang:0, door:[2.5,2], foot:[[0,-3],[.4,-3],[1,1],[.6,1]], build:stufen(function (k, hi, lite) {
  k.push().move(0,-.7,0); // Fuß des Hauskörpers liegt tiefer als der Boden an der Tür
  const C = [284,1112], G = 0x7f9094, fenster = (a, b, n, r) => vorsatz(k, C, a, b, .04, w => { for (const u of achsen(w, n, r)) { const p = .26, q = .42, y0 = .9, y1 = 3.35, f = (g, z, c) => { k.set(c); k.face([[u-q-g,y0-g,z],[u+q+g,y0-g,z],[u+p+g,y1-.5,z],[u+p*.55+g,y1+g,z],[u-p*.55-g,y1+g,z],[u-p-g,y1-.5,z]]); }; f(.08,.01,0xffffff); f(0,.03,G); } });
  fenster([282.8,1107.5],[287.7,1107.5],3,.7); fenster([290.6,1103.7],[290,1098.7],3,.7); fenster([284.2,1096.2],[278.8,1097.1],3,.7); fenster([272.8,1098],[274,1108.8],5,1);
  // Eingang an der Ostseite des Vorbaus
  vorsatz(k, C, [284.7,1117.5], [283.4,1109], .04, w => { k.set(0x9f6f70); k.quad([3,-.1,0],[3.7,-.1,0],[3.7,3.4,0],[3,3.4,0]); k.set(0x4a5a6b); k.quad([3.7,-.1,.01],[7.4,-.1,.01],[7.4,3.5,.01],[3.7,3.5,.01]); k.set(0x68777d, T.WIN, 2, 1, 55); k.quad([4.5,2.55,.03],[6.7,2.55,.03],[6.7,3.4,.03],[4.5,3.4,.03]); for (const [a, b] of [[3.8,4.4],[6.8,7.3]]) k.quad([a,.1,.03],[b,.1,.03],[b,3.4,.03],[a,3.4,.03]); for (const [a, b] of [[4.5,5.58],[5.62,6.7]]) { k.set(0xb9bab9); k.quad([a,0,.03],[b,0,.03],[b,2.45,.03],[a,2.45,.03]); k.set(0x5d6b70, T.WIN, 1, 1, 55); k.quad([a+.15,.35,.05],[b-.15,.2,.05],[b-.15,2.2,.05],[a+.15,2.2,.05]); }
    k.set(0xdfe2e2); k.face([[2.9,3.7,.0],[2.9,3.7,.1],[7.9,4.75,3.4],[8.2,4.4,0]]); k.set(0xe8e6e0); k.face([[8.2,4.1,0],[7.9,4.4,3.4],[2.9,3.4,.1],[2.9,3.4,0]]); k.set(0xc3c8c9); k.quad([2.9,3.4,.1],[7.9,4.4,3.4],[7.9,4.75,3.4],[2.9,3.7,.1]); k.quad([7.9,4.4,3.4],[8.2,4.1,0],[8.2,4.4,0],[7.9,4.75,3.4]); k.set(0x9aa0a2); k.cyl(7.7,3.2,.07,-1,4.4,8);
    k.set(0xa39a8e); for (let i = 0; i < 4; i++) k.box(1.6-i*.35,-1,0,8+i*.2,-.1-i*.16,2.4+i*.38,'z'); }); k.pop();
})};

/* Turm der Martinskirche, fehlte im amtlichen Gebäudemodell. Lage und Höhe aus dem Höhenmodell, Ansicht nach Foto */
J.martinsturm = { ids:[], c:[710.4,-796.4], ang:0, door:[-3.4,0], foot:[[-2.5,-2.4],[2.4,-2.9],[2.6,2.4],[-2.4,2.6]], build:stufen(function (k, hi, lite) {
  const S = 0xb07d6c, P = 0xcfc0ac, X = 2.5, Z = 2.35, D = 0x2c2a2a, Y0 = 23.2, Y1 = 29.4;
  k.push().rotY(.16); const seite = (a, b, fn) => k.wall(a, b, w => { k.set(P); k.quad([0,-.6,0],[w,-.6,0],[w,Y0,0],[0,Y0,0]); const n = lite ? 0 : hi ? 34 : 17, h = (Y0+.6)/(n||1); k.set(S, T.ASHLAR, 10, 5); if (!n) { k.box(0,-.6,0,.65,Y0,.05,'z'); k.box(w-.65,-.6,0,w,Y0,.05,'z'); } for (let i = 0; i < n; i++) { const e = i%2 ? .52 : .78; k.box(0,-.6+i*h,0,e,-.6+(i+1)*h,.05,'zyY'); k.box(w-e,-.6+i*h,0,w,-.6+(i+1)*h,.05,'zyY'); } fn(w); });
  const spitz = (u, r, y0, y1, z, c) => { const n = lite ? 3 : 7, h = r*1.6, L = Array.from({ length:n+1 }, (_, i) => { const t = i/n; return [u+r*(1-t*t*.35-t*.65), y1-h+h*Math.sin(t*PI/2)]; }); k.set(c); k.face([[u-r,y0,z],[u+r,y0,z],...L.map(p => [p[0],p[1],z]),...L.slice(0,-1).reverse().map(p => [2*u-p[0],p[1],z])]); };
  const lang = w => { const u = w/2; spitz(u,1.0,14.9,20.3,.03,S); spitz(u,.68,15.2,19.9,.05,D); if (!lite) { k.set(0x5a4640); for (let y = 15.3; y < 19.2; y += hi ? .24 : .48) k.box(u-.6,y,.05,u+.6,y+.07,.12,'z'); } uhr(k,u,17.9,1.25,.16,0xe6d9a8,lite);
    // offene Loggia mit Geländer unter dem Dach
    k.set(S); k.quad([.6,20.6,.03],[w-.6,20.6,.03],[w-.6,Y0,.03],[.6,Y0,.03]); k.set(0x3a3330); k.quad([.8,20.75,.05],[w-.8,20.75,.05],[w-.8,22.9,.05],[.8,22.9,.05]); k.set(0x8b7f78); k.box(.7,20.55,0,w-.7,20.75,.35,'z'); k.set(0x4a4d50); for (const y of [21.1,21.45,21.8]) k.box(.75,y,.28,w-.75,y+.04,.32); for (const u of [.75,w/2,w-.79]) k.box(u,20.75,.28,u+.04,21.84,.32); };
  const giebel = w => { const u = w/2; k.set(P); k.face([[0,Y0,0],[w,Y0,0],[w,Y0+.9,0],[u,Y1-.1,0],[0,Y0+.9,0]]); k.set(S); for (const s of [0,1]) { const a = [s ? w : 0,Y0+.9], b = [u,Y1-.1]; k.quad(...(s ? [[a[0]-.3,a[1],.05],[a[0],a[1],.05],[b[0],b[1],.05],[b[0],b[1]-.55,.05]] : [[a[0],a[1],.05],[a[0]+.3,a[1],.05],[b[0],b[1]-.55,.05],[b[0],b[1],.05]])); } uhr(k,u,24.0,1.2,.06,0xe6d9a8,lite); k.set(S); k.box(u-.22,19.6,0,u+.22,21.6,.04,'z'); k.set(D); k.quad([u-.1,19.7,.05],[u+.1,19.7,.05],[u+.1,21.5,.05],[u-.1,21.5,.05]); for (const e of [-.42,.42]) { spitz(u+e,.34,14.8,17,.03,S); spitz(u+e,.2,15,16.8,.05,D); } };
  seite([-X,Z], [X,Z], lang); seite([X,-Z], [-X,-Z], lang); seite([-X,-Z], [-X,Z], giebel); seite([X,Z], [X,-Z], giebel);
  // Satteldach aus Schiefer, First von West nach Ost, Kupferspitze mit Kreuz und Hahn
  k.set(0x6b737b, T.SLATE, 6, 3); for (const s of [1,-1]) { const L = [[-X-.12,Y0-.15,s*(Z+.28)],[X+.12,Y0-.15,s*(Z+.28)],[X+.12,Y1,0],[-X-.12,Y1,0]]; k.quad(...(s > 0 ? L : [L[1],L[0],L[3],L[2]])); } k.set(0x86aa98); k.cyl(0,0,.16,29.2,30.6,8,true,.09); k.ball(0,30.85,0,.26,10); k.set(0x5f6b66); k.box(-.03,31,-.03,.03,33.6,.03); k.box(-.5,32.4,-.025,.5,32.46,.025); k.set(0xc9a94e); k.box(-.22,33.6,-.02,.22,33.85,.02); k.pop();
})};

/* Raster R017: TU Gebäude an der Landgraf Georg Straße. Betontreppe mit Podest, Terrasse mit Brüstung, Klinkergiebel mit Fensterband, Glasbau daneben. Lage und Höhen aus DGM1 und DOM1, Ansicht nach Fahrradfotos */
J.tu_treppe = { ids:[], c:[462.3,-64.2], ang:.182, door:[5,8], foot:[[1,0],[1,3.1],[14.7,3.1],[14.7,4.6],[27.5,4.6],[27.5,4.1],[14.9,4.1],[14.9,0]], build:stufen(function (k, hi, lite) {
  const B = 0x77756f, D = 0x5b5751, R = 0x98a3aa, P = 1.27, O = 2.66, K = 0xcfc3a4;
  const treppe = (u0, u1, y0, y1, n, z0, z1) => { const a = (u1-u0)/n, h = (y1-y0)/n; if (lite) { k.set(B); k.quad([u0,y0,z1],[u1,y1,z1],[u1,y1,z0],[u0,y0,z0]); k.set(D); k.quad([u0,y0-.25,z1],[u1,y1-.25,z1],[u1,y1,z1],[u0,y0,z1]); return; } for (let i = 0; i < n; i++) { k.set(B); k.box(u0+i*a,y0+(i+1)*h-.17,z0,u0+(i+1)*a+.05,y0+(i+1)*h,z1,'zX'); } };
  treppe(1, 3.6, -.05, P, 8, 0, 3.1); k.set(B); k.box(3.6,P-.2,0,10.5,P,3.1,'z'); treppe(10.5, 14.7, P, O, 8, .3, 3.1);
  // zurückgesetzte Wand unter Podest und Lauf
  k.set(D); k.face([[1.9,-.8,2.3],[14.7,-.5,2.3],[14.7,O-.2,2.3],[10.6,P-.2,2.3],[3.5,P-.2,2.3]]);
  // Terrasse
  k.set(B); k.box(14.7,-.6,4.25,27.5,O,4.55,'zxy'); k.box(14.7,-.6,2.3,14.95,O,4.55,'zy'); k.box(14.6,O-.35,4.3,27.6,O+.78,4.6); k.box(14.6,O-.35,3.1,14.9,O+.78,4.6); k.box(27.3,O-.35,0,27.6,O+.78,4.6);
  k.set(0xa39c92, T.ASHLAR, 8, 8); k.quad([14.7,O,4.4],[27.5,O,4.4],[27.5,O,-14],[14.7,O,-14]);
  // Geländer aus Stahlrohr
  k.set(R); const g = (a, y, b, w) => { const n = Math.max(1, Math.round((b-a)/1.6)), r = lite ? .035 : .025, s = lite ? 4 : 6; for (const h of lite ? [1] : [.35,.68,1]) k.rod([a,y+h,3.02],[b,w+h,3.02],r,s); for (let i = 0; i <= n; i++) { const u = a+(b-a)*i/n, v = y+(w-y)*i/n; k.rod([u,v-.1,3.02],[u,v+1,3.02],r,s); } }; g(1,0,3.6,P); g(3.6,P,10.5,P); g(10.5,P,14.6,O);
  // Giebel aus gelbem Klinker mit Fensterband
  k.push().move(0,0,.05); const Y = 22.35, a = 9.7, b = 12.1; k.set(K, T.BRICK); k.quad([0,-.9,0],[14.32,-.9,0],[14.32,Y,0],[0,Y,0]); k.set(0x8b9697); k.quad([a,P,.02],[b,P,.02],[b,Y-.3,.02],[a,Y-.3,.02]); k.set(0x4d5d6b); k.quad([a,P,.04],[b,P,.04],[b,3.9,.04],[a,3.9,.04]); if (!lite) { k.set(0x6b7a87); for (let y = P+.2; y < 3.8; y += .2) k.quad([a,y,.05],[b,y,.05],[b,y+.08,.06],[a,y+.08,.06]); }
  for (let i = 0; i < 6; i++) { const y = 4.05+i*3.02; k.set(0xc9cfd0); k.quad([a,y-.06,.04],[b,y-.06,.04],[b,y+1.56,.04],[a,y+1.56,.04]); k.set(0x55707e, T.WIN, 2, 1, 60); k.quad([a+.07,y,.06],[b-.07,y,.06],[b-.07,y+1.5,.06],[a+.07,y+1.5,.06]); }
  k.set(0x8d8b86); k.box(-.05,Y-.12,-.3,14.37,Y+.12,.06,'z'); k.set(0xc02a3a); k.quad([.4,P+1.75,.02],[1.0,P+1.75,.02],[1.0,P+2.6,.02],[.4,P+2.6,.02]); k.set(0xeef0ef); k.quad([.4,P+.7,.02],[1.0,P+.7,.02],[1.0,P+1.7,.02],[.4,P+1.7,.02]); k.pop();
  // niedrige Mauer am Rasen
  k.set(B); const M = [[27.6,4.4],[28.3,11.4],[39,13],[53,17]];
  for (let i = 0; i+1 < M.length; i++) { const p = M[i], q = M[i+1]; k.wall([p[0],p[1]], [q[0],q[1]], w => { const n = Math.max(1, Math.round(w/4)); for (let j = 0; j < n; j++) { const f = t => k.H ? k.H(p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t) : 1.2, y = Math.max(f(j/n), f((j+1)/n)); k.box(w*j/n,y-.8,-.12,w*(j+1)/n,y+(i ? .42 : 1.1),.12); } }); }
})};
/* Glasbau westlich davon (dunkles Glas in hellen Rahmen), Verbindungsgang mit Treppe, Hochhaus mit Fensterbändern in gelbem Klinker, flacher Institutsbau dahinter. Ansicht nach freien Fotos, Ostseiten geschätzt */
J.tu_glasbau = { ids:[], c:[430,-82], ang:0, door:[8,12], foot:[[16.6,2],[17,2.4],[.7,13.9],[.4,13.6]], build:stufen(function (k, hi, lite) {
  const y0 = -.5, Y = 9.15, G = 0x223438, R = 0xc8d2d2, C = [430,-82], S = 0x32383c, KL = 0xcfc3a4, W = [[[447.0,-79.6],[446.1,-84.6]],[[430.6,-68.1],[447.0,-79.6]],[[415.5,-71.6],[430.6,-68.1]],[[412.0,-90.8],[415.5,-71.6]],[[424.7,-99.8],[412.0,-90.8]],[[444.1,-95.3],[424.7,-99.8]]];
  for (const [a, b] of W) vorsatz(k, C, a, b, .06, w => { const n = Math.max(2, Math.round(w/2.15)), m = 3; k.set(G, T.WIN, n, m, 40); k.quad([0,y0,0],[w,y0,0],[w,Y,0],[0,Y,0]); k.set(R); const s = (u0,v0,u1,v1) => lite ? k.quad([u0,v0,.05],[u1,v0,.05],[u1,v1,.05],[u0,v1,.05]) : k.box(u0,v0,0,u1,v1,.09,'zyY'); for (let i = 0; i <= n; i++) s(w*i/n-.05,y0,w*i/n+.05,Y); for (let j = 1; j < m; j++) s(0,y0+(Y-y0)*j/m-.05,w,y0+(Y-y0)*j/m+.05); s(0,Y-.3,w,Y+.1); });
  // Gang zum Hochhaus: Stahl und Glas, unten offen
  for (const [a, b, t] of [[[457.0,-92.2],[445.1,-90.0],1],[[446.1,-84.6],[458.0,-86.8],0]]) vorsatz(k, C, a, b, .06, w => { k.set(0x23282b); k.quad([0,-.6,0],[w,-.6,0],[w,2.6,0],[0,2.6,0]); k.set(0x44575e, T.WIN, 6, 1, 40); k.quad([0,3,0],[w,3,0],[w,6,0],[0,6,0]); k.set(S); k.box(0,2.6,0,w,3,lite ? .1 : 1.2,'z'); k.box(0,6,0,w,6.45,lite ? .1 : 1.2,'z'); if (!lite) for (let i = 0; i <= 6; i++) k.box(w*i/6-.06,-.6,0,w*i/6+.06,6,.12,'zyY'); if (t && !lite) { k.set(0x5d5a55); for (let i = 0; i < 9; i++) k.box(4,2.75-i*.29,1.2+i*.32,8.2,2.9-i*.29,1.56+i*.32); k.set(0x9aa3a8); for (const u of [4,8.2]) { k.rod([u,3.9,1.3],[u,1.4,4.2],.03,5); for (const q of [0,.5,1]) k.rod([u,2.9-2.5*q,1.3+2.9*q],[u,3.9-2.5*q,1.3+2.9*q],.03,5); } } });
  // Hochhaus: je Geschoss ein durchgehendes Fensterband
  const band = (a, b, i0) => vorsatz(k, C, a, b, .06, w => { const H = 22.75; k.set(KL, T.BRICK); k.quad([0,-.6,0],[w,-.6,0],[w,H,0],[0,H,0]); const n = Math.round((w-1.8)/1.75); for (let i = i0; i < 7; i++) { const y = 1.6+i*3.1; k.set(0xc3cac9); k.quad([.85,y-.08,.02],[w-.85,y-.08,.02],[w-.85,y+1.72,.02],[.85,y+1.72,.02]); k.set(0x4f6266, T.WIN, n, 1, 60); k.quad([.9,y,.04],[w-.9,y,.04],[w-.9,y+1.65,.04],[.9,y+1.65,.04]); if (hi) { k.set(0xdadcd8); for (let j = 1; j < n; j++) { const u = .9+(w-1.8)*j/n; k.quad([u-.05,y,.06],[u+.05,y,.06],[u+.05,y+1.65,.06],[u-.05,y+1.65,.06]); } } } k.set(0x8d8b86); k.box(0,H-.2,-.2,w,H+.1,.08,'z'); });
  band([449.5,-132.5], [462.3,-64.2], 0); band([476.4,-66.8], [463.6,-135.2], 1);
  vorsatz(k, C, [463.6,-135.2], [449.5,-132.5], .06, w => { k.set(KL, T.BRICK); k.quad([0,-.6,0],[w,-.6,0],[w,22.75,0],[0,22.75,0]); });
  // flacher Bau: zwei Geschosse, Fensterbänder zwischen gelbem Klinker, dunkle Dachkante
  const flach = (a, b, H) => vorsatz(k, C, a, b, .06, w => { const n = Math.max(2, Math.round((w-1.2)/1.8)); k.set(KL, T.BRICK); k.quad([0,1.8,0],[w,1.8,0],[w,H,0],[0,H,0]); for (const y of [H-6.1,H-2.7]) { k.set(0xd8dad6); k.quad([.55,y-.08,.02],[w-.55,y-.08,.02],[w-.55,y+1.9,.02],[.55,y+1.9,.02]); k.set(0x475a62, T.WIN, n, 1, 60); k.quad([.6,y,.04],[w-.6,y,.04],[w-.6,y+1.82,.04],[.6,y+1.82,.04]); } k.set(0x2c3440); k.box(0,H-.65,-.1,w,H+.1,.22,'z'); k.quad([0,H-3.4,.03],[w,H-3.4,.03],[w,H-3.1,.03],[0,H-3.1,.03]); });
  flach([496.6,-70.7], [533.5,-77.8], 10.2); flach([489.2,-68.8], [496.7,-70.2], 10.2); flach([484.5,-93.1], [489.2,-68.8], 10.2);
})};

/* Karolinenplatz 5, Empfangsgebäude der TU: dunkle Metallhaut, verglaste Westseite mit Stützen (nach freiem Rundbild von 2018) */
J.karo5 = { ids:[], c:[360,-220], ang:0, door:[0,12], foot:[[-7.3,10.9],[6.4,8.3],[6.4,8.6],[-7.2,11.2]], build:stufen(function (k, hi, lite) {
  const C = [360,-220], M = 0x3a3b3b, Y = 12.15, haut = (a, b, y0, y1) => vorsatz(k, C, a, b, .06, w => { k.set(M, T.SEAM, 40, 12); k.quad([0,y0,0],[w,y0,0],[w,y1,0],[0,y1,0]); k.set(0x262828); if (!lite) for (let y = y1-1.3; y > y0; y -= 1.3) k.box(0,y,0,w,y+.07,.07,'zy'); k.box(0,y1-.3,0,w,y1+.05,.16,'z'); });
  vorsatz(k, C, [353.0,-209.2], [366.6,-211.9], .06, w => { k.set(0x2f464d, T.WIN, 1, 3, 40); k.quad([0,-1,0],[2.7,-1,0],[2.7,Y,0],[0,Y,0]); });
  haut([355.4,-209.7], [366.6,-211.9], -1, Y); haut([366.6,-211.9], [365.8,-216.0], -1, Y); haut([365.8,-216.0], [373.3,-217.6], -1, Y);
  vorsatz(k, C, [353.0,-209.2], [366.6,-211.9], .16, w => { k.set(0xe9ebea); k.quad([w-3.9,Y-2.1,0],[w-.4,Y-2.1,0],[w-.4,Y-1.1,0],[w-3.9,Y-1.1,0]); k.set(0x3b4a63); for (const [a, b] of [[.35,.12],[.55,.2]]) k.quad([w-2.5,Y-1.1-a-b,.02],[w-.7,Y-1.1-a-b,.02],[w-.7,Y-1.1-a,.02],[w-2.5,Y-1.1-a,.02]); });
  vorsatz(k, C, [349.4,-227.2], [353.0,-209.2], .06, w => { const n = 9; k.set(0x2f464d, T.WIN, n, 3, 40); k.quad([0,-1,0],[w,-1,0],[w,Y-.6,0],[0,Y-.6,0]); k.set(0x23282a); if (!lite) { for (let i = 0; i <= n; i++) k.box(w*i/n-.04,-1,0,w*i/n+.04,Y-.6,.1,'zyY'); for (const y of [3.4,7.2]) k.box(0,y,0,w,y+.08,.1,'z'); } k.box(-.2,Y-.6,-.1,w+.2,Y+.05,1.1); k.set(0xb9bdbd); for (const u of [w-.7,w/2,.7]) k.cyl(u,.85,.14,-1,Y-.6,lite ? 6 : 10); });
  vorsatz(k, C, [373.3,-217.6], [388.0,-220.6], .06, w => { k.set(0x3c5057, T.WIN, 8, 1, 40); k.quad([0,3.9,0],[w,3.9,0],[w,7.4,0],[0,7.4,0]); k.set(M, T.SEAM, 40, 12); k.quad([0,7.4,.03],[w,7.4,.03],[w,10.6,.03],[0,10.6,.03]); if (!lite) { k.set(0x23282a); for (let i = 0; i <= 8; i++) k.box(w*i/8-.04,3.9,0,w*i/8+.04,7.4,.1,'zyY'); } });
  // verglaste Ladenfront unter der Terrasse, dunkles Band darüber
  for (const [a, b, m] of [[[366.7,-211.9],[374.3,-213.5],4],[[374.3,-213.6],[405.8,-220.6],15]]) vorsatz(k, C, a, b, .1, w => { const n = lite ? 1 : m; k.set(0x34474d, T.WIN, m, 1, 40); k.quad([0,-.4,0],[w,-.4,0],[w,3.1,0],[0,3.1,0]); k.set(M); k.box(0,3.1,0,w,4.75,.18,'z'); k.set(0x23282a); if (!lite) for (let i = 0; i <= n; i++) k.box(w*i/n-.04,-.4,0,w*i/n+.04,3.1,.12,'zyY'); });
})};

/* Landgraf Georg Straße 9: heller Putzbau der fünfziger Jahre, dunkles Dachgeschoss mit Fensterreihe, französische Balkone (nach freiem Foto von 2015 und Fahrradfotos von 2025) */
J.lgs9 = { ids:[], c:[462,-20], ang:0, door:[0,-14], foot:[[-5.4,-11.9],[5.2,-12.6],[5.2,-12.3],[-5.4,-11.6]], build:stufen(function (k, hi, lite) {
  const C = [462,-20], P = 0xd6d2c7, D = 0x5c5a58, Y = 17.55, A = 14.6;
  const tuer = (u, y) => { k.set(0xe7e6e1); k.quad([u-.75,y-.05,.02],[u+.75,y-.05,.02],[u+.75,y+2.25,.02],[u-.75,y+2.25,.02]); k.set(0x4a5c66, T.WIN, 2, 1, 60); k.quad([u-.65,y,.04],[u+.65,y,.04],[u+.65,y+2.15,.04],[u-.65,y+2.15,.04]); k.set(0x3c3d3f); if (lite) { k.quad([u-.9,y+.95,.12],[u+.9,y+.95,.12],[u+.9,y+1.02,.12],[u-.9,y+1.02,.12]); return; } k.box(u-.9,y-.12,0,u+.9,y-.04,.42); for (const h of [.08,.95]) k.box(u-.9,y+h,.38,u+.9,y+h+.05,.42); const n = hi ? 13 : 7; for (let i = 0; i <= n; i++) k.box(u-.9+1.8*i/n-.012,y,.39,u-.9+1.8*i/n+.012,y+.95,.41,'yY'); };
  const klein = (u, y, b, h) => { k.set(0xe7e6e1); k.quad([u-b-.07,y-.07,.02],[u+b+.07,y-.07,.02],[u+b+.07,y+h+.07,.02],[u-b-.07,y+h+.07,.02]); k.set(0x4a5c66, T.WIN, 1, 1, 60); k.quad([u-b,y,.04],[u+b,y,.04],[u+b,y+h,.04],[u-b,y+h,.04]); };
  const wand = (a, b, fn, y0) => vorsatz(k, C, a, b, .06, w => { k.set(P); k.quad([0,y0,0],[w,y0,0],[w,Y,0],[0,Y,0]); k.set(D); k.quad([0,A,.012],[w,A,.012],[w,Y,.012],[0,Y,.012]); fn(w); });
  wand([467.4,-32.4], [456.4,-31.7], w => { for (let i = 0; i < 5; i++) { const y = 3.7+i*2.72; klein(w*.3,y+.95,.34,.75); tuer(w*.76,y); } }, 3.3);
  const lang = r => w => { const F = u => r ? w-u : u; for (let i = 0; i < 4; i++) for (const q of [.29,.53,.77]) tuer(F(w*q), 3.7+i*2.72); for (let i = 0; i < 9; i++) klein(F(w*(.3+.078*i)), 15.2, .7, 1.45); };
  wand([456.4,-31.7], [458.2,-7.6], lang(0), 3); wand([469.1,-8.4], [467.4,-32.4], lang(1), 3);
  // flaches Dach mit Überstand
  k.set(0x55575a); k.prism([[-6.5,-12.7],[6.3,-13.5],[8,12.5],[-4.7,13.4]], Y, Y+.28, true, true);
})};

/* Raster R005: langer Hotelbau zwischen Grafenstraße und Adelungstraße. Zurückgesetzte Obergeschosse und drei Lichthöfe, Maße aus Luftbild 2025 und DOM1, Fassade geschätzt */
J.parkhaushotel = { ids:[], c:[-205,153], ang:.2067, door:[0,54.5], foot:[[-17,52.5],[17,52.5],[17,52.2],[-17,52.2]], build:stufen(function (k, hi, lite) {
  const y0 = 9, Y = 14.55, A = [-12.5,-50,12.7,50.2], H = [[-42,-27.4],[-13.8,1],[31,42.4]], W = 0xe3e1da, R = 0xd9d8d2;
  const wand = (p, q, n) => k.wall(p, q, w => { k.set(W); k.quad([0,y0,0],[w,y0,0],[w,Y,0],[0,Y,0]); for (const y of [y0+.75,y0+3.4]) { k.set(0x56666f, T.WIN, n || Math.max(2, Math.round(w/1.7)), 1, 60); k.quad([.5,y,.03],[w-.5,y,.03],[w-.5,y+1.5,.03],[.5,y+1.5,.03],[[0,0],[1,0],[1,1],[0,1]]); if (!lite) { k.set(0x8e2f33); k.quad([.4,y-.16,.03],[w-.4,y-.16,.03],[w-.4,y-.06,.03],[.4,y-.06,.03]); } } });
  const rand = (a, b, c, d, t) => { k.set(R); k.box(a,Y-.1,b,c,Y+.32,b+t); k.box(a,Y-.1,d-t,c,Y+.32,d); k.box(a,Y-.1,b,a+t,Y+.32,d); k.box(c-t,Y-.1,b,c,Y+.32,d); };
  const [a, b, c, d] = A, e = -3.7, f = 3.9, g = 17.2;
  wand([a,d],[c,d]); wand([c,b],[a,b]); wand([a,b],[a,d]); wand([c,d],[c,22.6]); wand([c,22.6],[g,22.6]); wand([g,10],[c,10]); wand([c,10],[c,b]);
  for (const [u, v] of H) { wand([e,u],[f,u]); wand([f,v],[e,v]); wand([f,u],[f,v]); wand([e,v],[e,u]); }
  k.set(0x74787a); const fl = (a, b, c, d) => k.quad([a,Y,d],[c,Y,d],[c,Y,b],[a,Y,b]); fl(a,b,e,d); fl(f,b,c,d); fl(c,10,g,22.6); let z = b; for (const [u, v] of H) { fl(e,z,f,u); z = v; } fl(e,z,f,d);
  rand(a,b,c,d,.4); for (const [u, v] of H) rand(e-.4,u-.4,f+.4,v+.4,.4);
  k.set(0xd8c9bb); k.quad([e,y0+.25,42],[f,y0+.25,42],[f,y0+.25,31.2],[e,y0+.25,31.2]);
  k.set(0xc9cbca); if (!lite) for (const [u, v] of [[-7.5,13.5],[-6.5,14.5],[6.3,14],[6.3,17],[-7,19.5],[-2.6,-22],[5.4,1],[11,-9.4],[11,-7.6],[9.4,45.6],[-2.3,46.6],[8,37.2],[-5,26.4]]) k.box(u-.4,Y,v-.4,u+.4,Y+.55,v+.4,'y');
  // helle Brüstung auf dem umlaufenden Absatz
  k.set(R); for (const [p, q] of [[[-17.1,52.7],[17.2,52.7]],[[17.2,-52.4],[-17.1,-52.4]],[[-17.1,-52.4],[-17.1,52.7]],[[17.2,9.8],[17.2,-52.4]]]) k.wall(p, q, w => k.box(0,y0-.1,-.35,w,y0+.55,.03));
})};

/* Raster R014: Justizgebäude, Front zur Bleichstraße. Lage und Höhe LoD2, Aufriss nach Fahrradfoto (KartaView 2022), oberste Geschosse nach dem Raster darunter, Tiefe des Rasens geschätzt */
J.gericht = { ids:[], c:[-134.8,-129.2], ang:.2107, door:[0,3], foot:[[-43.5,2.3],[43,2.3],[43,.2],[-43.5,.2]], build:stufen(function (k, hi, lite) {
  const L = 43.95, Q = 50.7, n = 16, A = (L+Q)/n, P = 1.35, O = 17, F = 3.42, E = 3.35, W = 0xe4e2dd, R = 0x9c7d77, yb = u => u < 0 ? .1 + (u < -21 ? -.49 + (u+21)*.033 : u*.023) : .1 + u*.009; // Oberkante Rasen folgt dem Gelände
  k.wall([-L,.02],[Q,.02], w => {
    k.set(R); k.quad([0,-1.6,0],[w,-1.6,0],[w,E+.95,0],[0,E+.95,0]); k.set(W); k.quad([0,E+.95,0],[w,E+.95,0],[w,O,0],[0,O,0]);
    for (let f = 0; f < 4; f++) { const y = E+.95+f*F; if (y+1.9 > O) break; k.set(0x5d676b, T.WIN, n*3, 1, 60+f); k.quad([0,y,.02],[w,y,.02],[w,y+1.75,.02],[0,y+1.75,.02],[[0,0],[1,0],[1,1],[0,1]]); if (!lite) { k.set(0x8d8c88); k.box(0,y-.07,.02,w,y,.12); } }
    for (let i = 0; i < n; i++) { const m = (i+.5)*A; k.set(0x3c4448); for (const s of [-1.35,0,1.35]) { const b = yb(m-L)+1.15; k.quad([m+s-.3,b,.03],[m+s+.3,b,.03],[m+s+.3,b+1.75,.03],[m+s-.3,b+1.75,.03]); }
      if (!lite) { k.set(0x875f5a); for (const y of [.75,2.15,3.45]) k.quad([m-A/2,y,.012],[m+A/2,y,.012],[m+A/2,y+.03,.012],[m-A/2,y+.03,.012]); } }
    k.set(W); for (let i = 0; i <= n; i++) { const m = Math.max(P/2, Math.min(w-P/2, i*A)); k.box(m-P/2,-1.6,.0,m+P/2,O,.16); } k.box(0,O-.35,0,w,O+.05,.3);
  });
  // Eingang an der Ecke zum Mathildenplatz: Glas über zwei Geschosse mit rotem Pfeiler auf dunklem Sockel
  const oben = w => { k.set(W); k.quad([0,-1.2,0],[w,-1.2,0],[w,O,0],[0,O,0]); k.set(0x2a3032, T.WIN, Math.round(w/1.5), 4, 71); k.quad([.3,.1,.02],[w-.3,.1,.02],[w-.3,7.2,.02],[.3,7.2,.02],[[0,0],[1,0],[1,1],[0,1]]); k.set(0x5d676b, T.WIN, Math.round(w/1.9), 1, 72); for (let y = E+.95+F; y+1.9 < O; y += F) k.quad([.5,y,.02],[w-.5,y,.02],[w-.5,y+1.75,.02],[.5,y+1.75,.02],[[0,0],[1,0],[1,1],[0,1]]); k.set(0x22282a); for (let m = .3; m < w; m += 1.5) k.box(m-.05,.1,.02,m+.05,7.2,.12); for (const y of [2.6,4.3,7.1]) k.box(.3,y,.02,w-.3,y+.12,.12); };
  k.wall([54.1,-.06],[59.97,-.06], oben); k.wall([59.97,-.06],[59.97,-9], oben);
  k.set(0x55504f); k.box(52.2,-1.2,-1.4,53.5,2.3,-.1,'y'); k.set(R); k.box(52.2,2.3,-1.4,53.5,7.4,-.1); k.set(W); k.box(Q-.2,7.4,-2,54.2,O+.05,-.08); k.set(0x5d676b, T.WIN, 2, 1, 73); for (let y = E+.95+F; y+1.9 < O; y += F) k.quad([Q+.4,y,-.06],[53.7,y,-.06],[53.7,y+1.75,-.06],[Q+.4,y+1.75,-.06],[[0,0],[1,0],[1,1],[0,1]]);
  for (let i = 0; i < 12; i++) { const a = -43.5+i*86.5/12, b = a+86.5/12, h = yb(a), g = yb(b); k.set(0x5c7a38, T.GREEN); k.quad([a,h,2.3],[b,g,2.3],[b,g+.12,.1],[a,h+.12,.1]); k.set(0xc4c0b5); k.quad([a,h-1.1,2.45],[b,g-1.1,2.45],[b,g+.04,2.45],[a,h+.04,2.45]); k.quad([a,h+.04,2.45],[b,g+.04,2.45],[b,g+.04,2.25],[a,h+.04,2.25]); }
  k.set(0x65823c, T.GREEN); for (const [u, v, y] of [[39.8,6.4,0.13],[32.6,6.5,-0.01],[23.5,6.5,-0.07],[7.1,6.5,-0.17],[0.4,6.2,-0.25],[-13.7,6.6,-0.68],[-22.1,6.6,-0.7],[-33.8,6.7,-0.82]]) k.quad([u-2,y+.13,v+.8],[u+2,y+.13,v+.8],[u+2,y+.21,v-.8],[u-2,y+.21,v-.8]); k.set(0xc4c0b5);
  k.quad([43,-1,2.45],[43,-1,.1],[43,yb(43)+.04,.1],[43,yb(43)+.04,2.45]); k.quad([-43.5,-2,.1],[-43.5,-2,2.45],[-43.5,yb(-43.5)+.04,2.45],[-43.5,yb(-43.5)+.04,.1]);
})};

/* Raster R010: Dienstgebäude am Mathildenplatz. Umriss und Höhen LoD2, Nordseite nach Fahrradfotos 09.2023, übrige Seiten im gleichen Muster geschätzt, Glasdach nach Luftbild 06.2025. Der Körper des LoD2 bleibt darunter. */
J.amt_mathildenplatz = { ids:[], c:[-132,-306], ang:0, door:[-16,-20], foot:[[-23.6,-15.5],[-23.5,-15.5],[-23.5,-15.4],[-23.6,-15.4]], build:stufen(function (k, hi, lite) {
  const C = [-132,-306], O = 18.6, M = 12.1, P = 0xc9c5ba, D = 0x33383a, UV = [[0,0],[1,0],[1,1],[0,1]], NW = [-155.6,-321.5], NO = [-116.7,-329.8], SW = [-148.4,-288.2], SO = [-108.9,-296.7];
  const Z = [[1.5,2.3],[5.2,2.1],[8.9,2.1],[12.6,2.1],[15.9,1.7]], MUSTER = ['1101100110111001','1011011011001101','1101110110110011','0110110111011011','1101011011011101'];
  // Steinplatten mit schmalen Fenstern, versetzt von Geschoss zu Geschoss; h(u): Höhe der Wand an der Stelle u, frei: Bereich ohne Fenster im Erdgeschoss
  const front = (a, b, teile, frei, dreh) => vorsatz(k, C, a, b, .05, w => { for (const [u0, u1, h] of teile) { k.set(P); k.quad([u0,-1,0],[u1,-1,0],[u1,h,0],[u0,h,0]); k.set(0xaba596); for (const y of [1.2,4.9,8.6,12.1,15.6]) if (y < h-1) k.quad([u0,y,.008],[u1,y,.008],[u1,y+.05,.008],[u0,y+.05,.008]); if (hi) for (let u = u0+1.95; u < u1-.3; u += 2.44) k.quad([u,0,.008],[u+.035,0,.008],[u+.035,h,.008],[u,h,.008]); }
    const n = Math.floor((w-1.2)/1.22); Z.forEach(([y, h], f) => { for (let i = 0; i < n; i++) { const u = .9+i*1.22; if (MUSTER[f][(i+dreh+f*3)%16] == '0' || u+.8 > w-.5 || !teile.some(t => u > t[0] && u+.8 < t[1] && y+h < t[2]-.4) || f == 0 && frei && u+.9 > frei[0] && u < frei[1]) continue;
      k.set(0x6f6e68); k.quad([u-.05,y-.05,.012],[u+.8,y-.05,.012],[u+.8,y+h+.05,.012],[u-.05,y+h+.05,.012]); k.set(D, T.WIN, 1, 1, 30+(i*7+f*13)%40); k.quad([u,y,.025],[u+.75,y,.025],[u+.75,y+h,.025],[u,y+h,.025], UV); } });
    if (frei) { k.set(0x3a3631); k.quad([frei[0],0,.03],[frei[1],0,.03],[frei[1],3.7,.03],[frei[0],3.7,.03]); k.set(0x47565c, T.CURTAIN, 4, 2); k.quad([frei[0]+.5,.05,.045],[frei[1]-.9,.05,.045],[frei[1]-.9,2.7,.045],[frei[0]+.5,2.7,.045], UV); k.set(0xb9b1a0); if (!lite) for (const [i, y] of [[0,.32],[1,.16]]) k.box(frei[0]-1.5-i*.4,-.4,.02,frei[1]+1.5+i*.4,y,.45+i*.4); }
  });
  front(NO, NW, [[0,17.05,O],[17.05,32,M],[32,39.8,O]], [27.2,31.6], 0);
  front(NW, SW, [[0,34.1,O]], 0, 5); front(SW, SO, [[0,40.4,O]], 0, 9);
  front(SO, NO, [[0,7.2,O],[7.2,20.7,M],[20.7,34,O]], 0, 3);
  // verglaste Einschnitte über dem dritten Geschoss
  const glas = (a, b) => vorsatz(k, C, a, b, .06, w => { k.set(0x6f9396, T.CURTAIN, Math.round(w/1.3), 4); k.quad([0,M,0],[w,M,0],[w,O-.5,0],[0,O-.5,0], UV); k.set(P); k.quad([0,O-.5,0],[w,O-.5,0],[w,O,0],[0,O,0]); });
  glas([-132,-319.1],[-146.4,-316]); glas([-133.4,-326.2],[-132,-319.1]); glas([-146.4,-316],[-148,-323.1]);
  glas([-120.6,-301.8],[-123.4,-314.9]); glas([-123.4,-314.9],[-113.9,-316.9]); glas([-111.1,-303.8],[-120.6,-301.8]);
  // Glasdach über dem Hof
  k.push().move(-136.4-C[0],0,-304.8-C[1]).rotY(.21); k.set(0xb9b7b0); k.box(-7.2,O-.2,-6,7.2,O+.45,6); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = -6.6+i*2.2, z = -5.5+j*2.75; k.set(j == 0 && i < 2 || j == 3 && i || i == 5 ? 0x55717c : 0xdcdfdc); k.quad([x+.08,O+.48,z+2.67],[x+2.12,O+.48,z+2.67],[x+2.12,O+.48,z+.08],[x+.08,O+.48,z+.08]); } k.pop();
})};

/* Raster R062: rotes Eckhaus an der Hügelstraße. Umriss LoD2, Fronten nach Panoramax 08.2025, Motiv der Werbetafel erfunden */
J.huegel_rot = { ids:[], c:[-366,466], ang:0, door:[-8,3], foot:[[-4,6],[-3.9,6],[-3.9,6.1],[-4,6.1]], build:stufen(function (k, hi, lite) {
  const C = [-366,466], UV = [[0,0],[1,0],[1,1],[0,1]], q = (a, y, b, z, h) => k.quad([a,y,h],[b,y,h],[b,z,h],[a,z,h]), glas = (a, y, b, z, h, n, c = 0x5c686e) => { k.set(c, T.WIN, n, 1, 60); k.quad([a,y,h],[b,y,h],[b,z,h],[a,z,h], UV); };
  const fen = (u, y, b, h, n) => { k.set(0xdadbd8); q(u-.08,y-.08,u+b+.08,y+h+.08,.02); glas(u,y,u+b,y+h,.035,n); }, laden = (a, b, n) => { k.set(0x2f3335); q(a,0,b,3.15,.02); glas(a+.1,.25,b-.1,2.95,.035,n,0x7b8a90); k.set(0xb9bbb9); for (let i = 0; i <= n; i += 2) { const u = a+(b-a)*i/n; k.box(u-.14,0,.02,u+.14,3.15,.16); } };
  vorsatz(k, C, [-373,462.4], [-370.5,474.4], .04, w => { laden(.2, w-.2, 8); for (let f = 0; f < 4; f++) for (const u of [.6,3.7]) fen(u, 4.3+f*2.95, 2.2, 1.45, 2);
    k.set(0x26282b); k.box(7.2,4,0,11.3,6.8,.18); k.set(0xb8483f); q(7.35,6.2,11.15,6.65,.2); k.set(0xe4e2dc); q(7.7,4.9,9.9,5.2,.2); q(7.7,5.4,9.3,5.65,.2); });
  vorsatz(k, C, [-370.5,474.4], [-349.5,469.9], .04, w => { laden(.3, 5.2, 4); laden(8, w-.4, 8); for (let f = 0; f < 4; f++) { const y = 3.75+f*2.95; fen(.7, y, 1.5, 2.25, 2); k.set(0x3c3f42); if (!lite) for (const t of [.12,.95]) k.box(.55,y+t,.12,2.35,y+t+.05,.18); if (hi) for (let i = 0; i < 12; i++) k.box(.6+i*.155,y+.12,.14,.62+i*.155,y+.95,.16,'yY');
    for (const u of [4.6,7.2,9.8,12.4,15,17.6]) fen(u, y+.6, 1.15, 1.45, 2); } });
})};

/* Raster R036: Klinikum, Gebäude 6 an der Bleichstraße. Umriss, Lichthöfe und Höhen Luftbild 06.2025 und DOM1, West und Südfront nach Commons Foto 2022, Hof und Ostseiten geschätzt */
J.klinikum6 = { ids:[], c:[-352,-118], ang:.2105, door:[0,31], foot:[[-44.2,-33.4],[43.5,-33.4],[43.5,28.9],[-44.2,28.9],[-44.2,1.2],[-8.9,1.2],[-8.9,-16.3],[-44.2,-16.3]], build:stufen(function (k, hi, lite) {
  const L = 15.7, H = 19.1, T5 = 5.3, W = 0xeeedea, UV = [[0,0],[1,0],[1,1],[0,1]], FL = [[.9,2.7],[4.9,7.3],[8.5,10.9],[12.1,14.5],[15.7,18]];
  const gl = (u0, y0, u1, y1, n, c = 0x5d7078) => { if (!lite) { k.set(0x34393c); k.quad([u0-.1,y0-.1,.025],[u1+.1,y0-.1,.025],[u1+.1,y1+.1,.025],[u0-.1,y1+.1,.025]); } k.set(c, T.WIN, n, 1, 60); k.quad([u0,y0,.045],[u1,y0,.045],[u1,y1,.045],[u0,y1,.045],UV); };
  const wand = (a, b, y0, y1, fn) => k.wall(a, b, w => { k.set(W); k.quad([0,y0,0],[w,y0,0],[w,y1,0],[0,y1,0]); k.set(0xb9bdbd); k.box(-.05,y1,-.4,w+.05,y1+.22,.06); fn && fn(w); });
  // geschätzte Seiten: je Geschoss breite Fensterfelder, versetzt
  const reihe = (y0, y1, m = 0) => w => { FL.forEach(([a, b], f) => { if (a < y0 || b > y1) return; for (let u = 1.2+(f+m)%2*1.3, i = 0; u < w-3; i++) { const l = Math.min([5.6,2.6,4.2][(i+f+m)%3], w-1-u); if (l > 1.2) gl(u, a, u+l, b, Math.max(1, Math.round(l/1.4))); u += l+1.5; } }); };
  // Westfront Bleichstraße: großes Glasfeld über drei Geschosse, links kleine Fenster
  wand([-44.2,1.2],[-44.2,28.9],0,L,w => { for (const y of [5.6,9.2,12.8]) gl(3,y,6.8,y+1.6,3); for (const [a, b] of [[4.5,7.9],[8.2,11.4],[11.7,14.9]]) gl(8.6,a,27,b,11,0x55809a); gl(17,.9,27,2.6,6); if (hi) for (const y of [5.5,9.2,12.7]) { k.set(0xaab4b8); k.box(8.7,y,.1,26.9,y+.05,.14); for (let u = 10.3; u < 26.5; u += 1.68) k.box(u-.03,y-.9,.05,u+.03,y+2.1,.12,'yY'); } });
  // Südfront: Schlitzfenster, verglastes Treppenhaus, Fensterfelder, zweites Glasfeld
  wand([-44.2,28.9],[43.5,28.9],0,L,w => { for (const y of [.6,4.6,8.2,11.8]) gl(10.4,y,11.7,y+2.7,1); gl(14,.4,18.4,14.7,3,0x6d8388); gl(21.6,0,23.4,4.3,1,0x20262a); gl(25,1.4,30,3,4); gl(24.6,5.4,29,7.1,4);
    gl(24.4,8.3,37,11,8); gl(24.4,11.8,37,14.5,8); for (const y of [5.2,8.8,12.4]) gl(39,y,45.6,y+1.6,4); for (const y of [.8,5]) for (const [a, b] of [[32,33.3],[34.6,38],[40,45],[46.6,48]]) gl(a,y,b,y+2.6,Math.max(1,Math.round((b-a)/1.4))); for (const y of [8.4,12]) { gl(48,y,49.3,y+2.5,1); gl(50.5,y,55.5,y+2.5,4); gl(57,y,58.3,y+2.5,1); } gl(50.4,.8,55,3,4);
    gl(61,3.4,66.6,14.8,4,0x6d8388); k.set(0x9db4c4); k.quad([68,4.6,.05],[75,4.6,.05],[75,14.6,.05],[68,14.6,.05]); gl(57.4,1.2,62,3,3); gl(63.4,0,65.4,3.2,1,0x20262a); gl(77,5.6,84.5,7.8,4); gl(77,9.2,82,11,3); gl(77,12.6,84.5,14.4,4); gl(72,1.2,80,3.2,4); });
  wand([43.5,28.9],[43.5,26],0,L); wand([43.5,26],[43.5,-33.4],0,H,reihe(0,H)); wand([43.5,-33.4],[29,-33.4],0,H,reihe(0,H,1)); wand([29,-33.4],[-44.2,-33.4],0,L,reihe(0,L)); wand([-44.2,-33.4],[-44.2,-16.3],0,L,reihe(0,L,1));
  wand([-44.2,-16.3],[-8.9,-16.3],0,L,reihe(0,L)); wand([-8.9,-16.3],[-8.9,1.2],T5,L,reihe(T5-.5,L,1)); wand([-8.9,1.2],[-44.2,1.2],0,L,reihe(0,L)); wand([-21.5,-16.3],[-21.5,1.2],0,T5,w => gl(1,.9,w-1,3.4,8));
  // Lichthöfe: Wände nach innen
  const HO = [[2,-25.4,18.8,1.2,0],[7.2,14.7,24.5,27.4,1],[-22.7,14.1,-7,20.5,0]];
  HO.forEach(([a, b, c, d, z], i) => { const o = z ? H : L, r = reihe(T5-.5, o, i); wand([a,b],[c,b],T5,o,r); wand([c,d],[a,d],T5,i == 1 ? L : L,reihe(T5-.5,L,i+1)); wand([c,b],[c,d],T5,o,r); wand([a,d],[a,b],T5,o,r); k.set(0x9b9890); k.quad([a,T5,d],[c,T5,d],[c,T5,b],[a,T5,b]); });
  k.set(0xa9a69e); k.quad([-21.5,T5,1.2],[-8.9,T5,1.2],[-8.9,T5,-16.3],[-21.5,T5,-16.3]); k.set(0xc9c7c0); k.box(-21.5,T5,-16.3,-21.2,T5+.9,1.2);
  k.set(0x8f8d86); k.box(2,T5,-25.4,8.5,T5+3.4,1.2,'y');
  // Dächer: Kies und Sedum, bräunlich, heller Randstreifen
  const D = [0x5e574b,0x5a4f49,0x625e50], fl = (a, b, c, d, y, f) => { k.set(0x99958c); k.quad([a,y-.02,d],[c,y-.02,d],[c,y-.02,b],[a,y-.02,b]); k.set(D[f]); const r = 1.1; k.quad([a+r,y+.02,d-r],[c-r,y+.02,d-r],[c-r,y+.02,b+r],[a+r,y+.02,b+r]); };
  fl(-44.2,-33.4,2,-16.3,L,1); fl(-8.9,-16.3,2,3,L,1); fl(2,-33.4,29,-25.4,L,1); fl(18.8,-25.4,29,3,L,0); fl(-44.2,1.2,-22.7,28.9,L,0); fl(-22.7,1.2,-8,14.1,L,0); fl(-22.7,20.5,-7,28.9,L,0); fl(-8,27.4,43.5,28.9,L,0); fl(-8,26,7.2,27.4,L,0); fl(24.5,26,43.5,27.4,L,0); fl(-8.9,1.2,2,3,L,1);
  fl(-7.4,3,29,14.7,H,2); fl(29,-33.4,43.5,14.7,H,2); fl(-7.4,14.7,7.2,26,H,2); fl(24.5,14.7,43.5,26,H,2);
  // Versprung zwischen niedrigem und hohem Dach
  wand([29,-33.4],[29,3],L,H,reihe(L-.1,H)); wand([29,3],[-7.4,3],L,H,reihe(L-.1,H,1)); wand([-7.4,3],[-7.4,26],L,H,reihe(L-.1,H)); wand([-7.4,26],[7.2,26],L,H,reihe(L-.1,H)); wand([24.5,26],[43.5,26],L,H,reihe(L-.1,H)); wand([7.2,27.4],[24.5,27.4],L-.5,L);
  // Technik auf den Dächern
  const kl = (a, b, c, d, y, h, f) => { k.set(f); k.box(a,y,b,c,y+h,d,'y'); }; kl(20,-27.6,24,-7,L,2.4,0xd9dad7); kl(24.6,-24,27.6,-12,L,1.6,0xa9acab); kl(3.8,5,14.4,10.6,H,.8,0x7d8386); kl(-5,5,-2.6,8,H,.6,0xc9cbca); if (!lite) for (const [u, v, y] of [[-34,-28,L],[-31,-25,L],[-18,-29,L],[-26.6,24,L],[-29,24,L],[-36,10,L],[20,8,H],[35,-20,H],[35,-6,H],[34,18,H],[38,8,H]]) kl(u-.7,v-.7,u+.7,v+.7,y,.6,0xc9cbca);
})};

/* Raster R121: Bürohaus Eschollbrücker Straße. Umriss LoD2, Höhe DOM1, Front und Balkone nach KartaView Fahrradfotos 10.2024. Tiefe der Balkone geschätzt. Der Baukörper dahinter bleibt aus LoD2. */
J.escholl_buero = { ids:[], c:[-845,1205], ang:0, frei:1, door:[7,9], foot:[[-22.5,18],[-10,17.5],[4.5,-.5],[23,-21],[14.5,-28.5],[-12.4,1]], build:stufen(function (k, hi, lite) {
  const C = [-845,1205], S = [[-868.3,1224],[-855.6,1223.2],[-850.9,1219.5],[-846.8,1215],[-839.8,1205],[-821.2,1184],[-830.9,1175.5]], E = 4.3, F = 3.02, O = 19.3, LA = 0xc79f90, BR = 0x5c503d, OC = 0x7d5e40, UV = [[0,0],[1,0],[1,1],[0,1]];
  const wand = (a, b, fn) => vorsatz(k, C, a, b, .16, fn), q = (a, y, b, z, h) => k.quad([a,y,h],[b,y,h],[b,z,h],[a,z,h]);
  const reihe = (u0, u1, y, h, n) => { k.set(0x56616a, T.WIN, n, 1, 60); k.quad([u0,y,.02],[u1,y,.02],[u1,y+h,.02],[u0,y+h,.02], UV); };
  // Straßenfront: lachsfarbene Brüstungen, durchgehende Fensterbänder, braune Pfosten
  const front = (w, f0) => { const n = Math.max(1, Math.round(w/1.42)), a = w/n; k.set(LA); q(0,E,w,O+.7,0); for (let f = f0; f < 5; f++) { const y = E+f*F; reihe(0,w,y+1.25,1.5,n); k.set(BR); q(0,y+2.76,w,y+3.02,.04); q(0,y+1.13,w,y+1.25,.04);
      if (!lite) for (let i = 0; i < n; i++) { const r = Math.sin(i*12.9+f*78.2+w)*43758.5, t = r-Math.floor(r); if (t < .45) { k.set(t < .2 ? 0xaaa89a : 0x86836f); q(i*a+.1,y+(t < .28 ? 1.3 : 1.95),(i+1)*a-.1,y+2.74,.035); } } }
    k.set(BR); if (lite) for (let i = 0; i <= n; i += 2) q(i*a-.06,E,i*a+.06,O,.05); else for (let i = 0; i <= n; i++) k.box(i*a-.045,E,.02,i*a+.045,O,.13,'yY'); k.box(0,E-.25,-.1,w,E+.08,.1); k.box(-.1,O-.05,-.3,w+.1,O+.75,.16); };
  wand(S[4], S[5], w => { front(w, 0); // Erdgeschoss: vorn offen auf Stützen, hinten Fenster
    k.set(0x2b2723); q(0,-1,13,E,.0); k.set(0xb58f7e); for (const u of [.3,4.4,8.6,12.7]) k.box(u-.22,-1,0,u+.22,E-.25,.1,'yY'); k.set(LA); q(13,-1,w,E,0); reihe(13.2,w-.2,1.5,1.9,Math.round((w-13)/1.42)); if (!lite) { k.set(BR); for (let i = 0; i <= 10; i++) k.box(13.2+i*(w-13.4)/10-.045,1.5,.02,13.2+i*(w-13.4)/10+.045,3.4,.1,'yY'); } });
  wand(S[3], S[4], w => { front(w, 0); k.set(0x2b2723); q(0,-1,w,E,0); k.set(0x3f4a4f, T.WIN, 4, 1, 60); k.quad([.6,.1,.03],[6.2,.1,.03],[6.2,3.2,.03],[.6,3.2,.03], UV); });
  wand(S[5], S[6], w => { k.set(LA); q(0,-1,w,O,0); k.set(0xb78b79); if (!lite) for (let y = E; y < O; y += F) q(0,y,w,y+.05,.01); k.set(BR); k.box(-.1,O-.05,-.3,w+.1,O+.75,.16); });
  // Kopfbau: zurückliegende braune Wand hinter umlaufenden Balkonen
  for (let i = 0; i < 3; i++) wand(S[i], S[i+1], w => { k.set(0x7d6246); q(0,-1,w,O+.7,0); k.set(0x2b2723); q(0,-1,w,E-.6,.01); const n = Math.max(1, Math.floor(w/2.2)); for (let f = 0; f < 5; f++) reihe(w*.12,w*.88,E+f*F+.9,1.85,n); });
  const L = p => [p[0]-C[0],p[1]-C[1]], innen = [S[1],S[2],S[3]].map(L), kr = (t, z) => { const d = [S[4][0]-S[3][0],S[4][1]-S[3][1]], l = Math.hypot(...d); return [S[3][0]+d[0]/l*t+z*.82-C[0], S[3][1]+d[1]/l*t+z*.573-C[1]]; };
  for (let f = 0; f < 6; f++) { const y = E+f*F-.35, t = f ? 2.6 : 6.4, z = f == 5 ? 1.9 : 1.7, h = f == 5 ? .95 : 1.3, P = [innen[0], [-10.2,20], [-4.6,16.2], kr(0,z+.35), kr(t,z), kr(t,0), innen[2], innen[1]]; if (f == 5) P[1] = [-10,20.3]; k.set(OC); k.prism(k.constructor.ccw ? k.constructor.ccw(P) : P, y, y+h, true, true); if (hi) { k.set(0x5e452e); for (let i = 1; i < 4; i++) { const a = P[i], b = P[i+1], m = [(a[0]+b[0])/2,(a[1]+b[1])/2]; k.box(m[0]-.03,y,m[1]-.03,m[0]+.03,y+h,m[1]+.03,'yY'); } } }
})};

/* Raster R063: Werksbauten von Röhm an der Dolivostraße und Kirschenallee. Umriss LoD2, Höhen DOM1 (Brückenbau 21 m, Hochbau 34 m), Fronten nach KartaView Fahrradfotos 10.2024. Rückseiten geschätzt. */
J.roehm = { ids:[], c:[-1010,-600], ang:0, frei:1, door:[12,8], foot:[[2.4,23.9],[-7.3,35],[-37.3,8.4],[-27.5,-2.7]], build:stufen(function (k, hi, lite) {
  const C = [-1010,-600], Z = 0x5c4238, W = 0xe4e3df, CR = 0xc3b685, GR = 0x9ba1a3, UV = [[0,0],[1,0],[1,1],[0,1]];
  const wand = (a, b, fn, z = 0) => vorsatz(k, C, a, b, z, fn), q = (a, y, b, z, h) => k.quad([a,y,h],[b,y,h],[b,z,h],[a,z,h]), L = p => [p[0]-C[0],p[1]-C[1]];
  const gl = (a, y, b, z, h, n, m = 1, c = 0x5d6a72) => { k.set(c, T.WIN, n, m, 60); k.quad([a,y,h],[b,y,h],[b,z,h],[a,z,h], UV); };
  const stein = (w, y0, y1) => { k.set(Z, T.BRICK || 0, 4, 12); q(0,y0,w,y1,0); };
  // Brückenbau: gebogen, vier weiße Fensterbänder über einer offenen Durchfahrt
  const A = [[-1011.8,-584.8],[-1009.5,-587.8],[-1007.3,-590.9],[-1005.3,-594.2],[-1003.6,-597.5],[-1002,-601],[-1000.6,-604.6],[-999.6,-608.2],[-999,-611.7]], I = [[-1013.5,-614.5],[-1014.1,-611.8],[-1015,-609.1],[-1015.9,-606.5],[-1017,-603.9],[-1018.4,-601.4],[-1019.8,-599],[-1021.4,-596.7],[-1023.2,-594.5],[-1025.2,-592.5]], U = 5.5, F = 3.72, O = 21;
  const band = w => { k.set(W); q(0,U,w,O,0); for (let f = 0; f < 4; f++) { const y = U+.7+f*F; gl(0,y+1.05,w,y+3.05,.03,Math.max(1,Math.round(w/1.25))); k.set(0x9a5a48); q(0,y+3.2,w,y+3.36,.035); } k.set(0xcfcdc6); k.box(-.05,O,-.4,w+.05,O+.3,.18); };
  for (const P of [A, I]) for (let i = 0; i+1 < P.length; i++) wand(P[i], P[i+1], band);
  const ring = [...A, ...I].map(L), flach = (y, up) => { for (let i = 0; i < A.length-1; i++) { const a = L(A[i]), b = L(A[i+1]), g = t => { const u = t*(I.length-1), j = Math.min(I.length-2, Math.floor(u)), r = u-j, p = L(I[I.length-1-j]), m = L(I[I.length-2-j]); return [p[0]+(m[0]-p[0])*r, p[1]+(m[1]-p[1])*r]; }, c = g(i/(A.length-1)), d = g((i+1)/(A.length-1)); const v = [[a[0],y,a[1]],[b[0],y,b[1]],[d[0],y,d[1]],[c[0],y,c[1]]]; k.quad(...(up ? v : v.reverse())); } };
  k.set(0x8b8c8a); flach(O+.02, true); k.set(0xd8d4c8); flach(U, false);
  // Vordach und Stützen unter dem Bogen
  for (let i = 0; i+1 < A.length; i++) wand(A[i], A[i+1], w => { k.set(0xdedcd5); k.box(-.05,U-.35,-.2,w+.05,U+.25,1.25); if (!lite) { k.set(0x7c8486); k.box(0,U+1.15,1.12,w,U+1.2,1.17); } });
  k.set(0xd9d5ca); for (const i of [1,3,6]) { const p = L(A[i]); k.cyl(p[0]-.8,p[1]-.5,.32,-1,U,lite ? 6 : 12,false); } for (const i of [2,4,7]) { const p = L(I[i]); k.cyl(p[0]+.8,p[1]+.4,.32,-1,U,lite ? 6 : 12,false); }
  k.set(0x59686e, T.WIN, 12, 1, 60); k.cyl(8.2,-9.4,2.7,-1,U-.4,lite ? 10 : 20,false); k.set(0xc9c6bd); k.cyl(8.2,-9.4,2.8,U-.5,U,lite ? 10 : 20,false);
  // Treppenbau aus Backstein am Südende
  const TR = [[-1007.6,-576.1],[-1010.6,-578.8],[-1008.2,-581.4],[-1011.8,-584.8]];
  wand([-1004.6,-579.6], [-1008.6,-584.2], w => { stein(w,-1,13.4); }); wand([-1002.4,-582], [-1004.6,-579.6], w => stein(w,-1,13.4));
  wand([-1007.6,-576.1], [-1004.4,-579.2], w => stein(w,-1,13.4)); wand([-1004.4,-579.2], [-1009.6,-587.2], w => { stein(w,-1,13.4); for (const y of [1.6,5.2,8.8]) { k.set(0xe6e4dc); q(2.2,y-.1,3.6,y+1.5,.02); gl(2.3,y,3.5,y+1.4,.035,2); } k.set(0xb9b4a8); k.box(-.1,13.4,-.3,w+.1,13.7,.15); });
  k.set(0x85847f); k.face([[...L([-1007.6,-576.1])],[...L([-1004.4,-579.2])],[...L([-1009.6,-587.2])],[...L([-1016,-583.6])]].map(p => [p[0],13.6,p[1]]));
  // Hochbau: Backsteingiebel, Längsseiten mit grauen Pfeilern
  const H = 34, B = [[-1007.6,-576.1],[-1037.5,-602.7],[-1047.3,-591.6],[-1017.3,-565]];
  const giebel = w => { stein(w,-1,H); for (let f = 0; f < 10; f++) { k.set(0xe6e4dc); q(w*.42,1.4+f*3.3,w*.58,3.3+f*3.3,.02); gl(w*.43,1.5+f*3.3,w*.57,3.2+f*3.3,.035,2); } k.set(0xc4c0b4); k.box(-.7,H,-.7,w+.7,H+.35,.8); };
  const lang = w => { const n = 10, a = w/n; k.set(0xc5c8c6); q(0,-1,w,H,0); for (let f = 0; f < 10; f++) { gl(0,1.2+f*3.3,w,3.1+f*3.3,.03,n*3); k.set(0xa9adab); q(0,3.12+f*3.3,w,3.3+f*3.3,.035); } k.set(GR); for (let i = 0; i <= n; i++) lite ? q(i*a-.3,-1,i*a+.3,H,.08) : k.box(i*a-.28,-1,0,i*a+.28,H,.28,'yY'); k.set(0xc4c0b4); k.box(-.7,H,-.7,w+.7,H+.35,.8); };
  wand(B[1], B[0], lang); wand(B[0], B[3], w => giebel(w)); wand(B[3], B[2], lang); wand(B[2], B[1], giebel);
  k.set(0x8b8c8a); k.flat((k.constructor.ccw ? k.constructor.ccw(B.map(L)) : B.map(L)), H+.36); k.set(0xb4b6b3); k.box(-20,H,4,-14,H+2.6,9,'y');
  if (hi) { k.set(0x5b6063); for (let y = 3; y < 33; y += 3.3) k.box(-6,y,33.4,-3.8,y+.12,35.3); }
  // Ostfront Kirschenallee: Backsteinpfeiler, helle Brüstungen, grünes Treppenhaus
  wand([-998.8,-611.6], [-988.2,-666.2], w => { const E = 23.8, n = 13, s0 = 3.4, a = (w-s0-1)/n; stein(w,-1,E); for (const y of [5.4,9.4,13.4,17.4]) { k.set(0xe6e4dc); q(1,y-.1,2.3,y+1.5,.02); gl(1.1,y,2.2,y+1.4,.035,2); }
    for (let i = 0; i < n; i++) { const u = s0+i*a+.42, v = s0+(i+1)*a-.42, gr = i == 6; k.set(gr ? 0xb7bf55 : CR); q(u,-1,v,E-.25,.02); if (gr) gl(u+.15,.5,v-.15,E-.6,.04,4,14,0x98a55a); else for (let f = 0; f < 7; f++) gl(u+.12,1+f*3.3,v-.12,2.85+f*3.3,.04,4); if (!lite && !gr) { k.set(0xb9ab74); q((u+v)/2-.07,-1,(u+v)/2+.07,E-.3,.05); } if (hi) { k.set(Z, T.BRICK || 0, 1, 12); k.box(v,-1,0,v+.84,E-.2,.22,'yY'); } }
    k.set(0xc9c1a8); k.box(-.9,E-.1,-.6,w+.6,E+.3,1.1); }, .16);
  wand([-1013,-614.4], [-998.8,-611.6], w => { stein(w,O-.2,23.8); k.set(0xc9c1a8); k.box(0,23.7,-.5,w+.8,24.1,.9); }, .1);
})};

/* Raster R096: Eckladen Eschollbrücker Straße, Umriss LoD2, Front nach KartaView Fahrradfoto 10.2024. Die Geräte im Fenster sind einfache Kästen, ohne Marke. */
J.eckladen_escholl = { ids:[], c:[-750.3,1131.9], ang:0, frei:1, door:[1.5,1.5], foot:[[6.2,-6.1],[-6.2,6.2],[-8.7,3.8],[4,-8.5]], build:stufen(function (k, hi, lite) {
  const C = [-750.3,1131.9], V = [[-746.3,1123.4],[-744.1,1125.8],[-756.5,1138.1],[-759,1135.7]], UV = [[0,0],[1,0],[1,1],[0,1]];
  const q = (a, y, b, z, h) => k.quad([a,y,h],[b,y,h],[b,z,h],[a,z,h]);
  const front = w => { const n = Math.max(2, Math.round(w/1.75)), a = w/n; k.set(0xdcdad4); q(0,-1,w,3.9,0); k.set(0x4d5a60, T.WIN, n, 1, 60); k.quad([.1,.35,.03],[w-.1,.35,.03],[w-.1,2.75,.03],[.1,2.75,.03], UV);
    if (!lite) for (let i = 0; i < n; i++) { k.set(0x9da3a5); q((i+.18)*a,.4,(i+.46)*a,1.25,.04); q((i+.54)*a,.4,(i+.82)*a,1.25,.04); k.set(0x3a4044); for (const u of [.32,.68]) q((i+u-.07)*a,.62,(i+u+.07)*a,.98,.045); }
    k.set(0xecebe6); if (lite) for (let i = 0; i <= n; i++) q(i*a-.06,.3,i*a+.06,2.8,.05); else for (let i = 0; i <= n; i++) k.box(i*a-.05,.3,0,i*a+.05,2.8,.1,'yY'); k.box(0,.22,0,w,.34,.16);
    // schräge Blechblende
    k.set(0xb7ae93); k.quad([-.75,2.8,.75],[w+.75,2.8,.75],[w+.05,4.25,.05],[-.05,4.25,.05]); k.set(0x8d866f); k.quad([0,2.8,0],[w,2.8,0],[w+.75,2.8,.75],[-.75,2.8,.75]); if (!lite) { k.set(0x9a927a); for (let u = .9; u < w; u += .9) k.quad([u-.02,2.82,.755],[u+.02,2.82,.755],[u+.02,4.23,.07],[u-.02,4.23,.07]); } };
  vorsatz(k, C, V[2], V[1], .12, front); vorsatz(k, C, V[1], V[0], .12, front); vorsatz(k, C, V[3], V[2], .12, front);
})};

/* Raster R016: Eckhaus Bleichstraße, Kasinostraße mit Wandbild. Umriss LoD2, Höhen DOM1, West und Südfront nach Panoramax 08.2025, Ostfront nach Fahrradfoto, Nordfront geschätzt. Das Wandbild ist frei vereinfacht, die Plakate sind erfunden. */
J.kreuz_bleich = { ids:[], c:[-505,-62], ang:0, door:[-5.5,14], foot:[[-8.2,-10.2],[3.1,-12.8],[7.2,5.7],[-4.7,8.1]], build:stufen(function (k, hi, lite) {
  const C = [-505,-62], SW = [-509,-50.8], SO = [-497.2,-53.2], NO = [-501.9,-74.8], NW = [-513.6,-72.2], E = 4.1, O = 18.5, F = 2.76, UV = [[0,0],[1,0],[1,1],[0,1]];
  const R = 0xb2958b, H = 0xd4a698, W = 0xe6e1d6, B = 0xc5c1b7, K = 0x4a413d, G = 0x5f6c72, wand = (a, b, fn) => vorsatz(k, C, a, b, 0, fn);
  const q = (a, y, b, z, h) => k.quad([a,y,h],[b,y,h],[b,z,h],[a,z,h]), glas = (a, y, b, z, h, n, m) => { k.set(G, T.WIN, n, m || 1, 60); k.quad([a,y,h],[b,y,h],[b,z,h],[a,z,h], UV); };
  const band = w => { k.set(W); k.box(0,E,-.1,w,E+.6,.14); };
  // Fensterseite: Bänder zwischen lachsroten Streifen, Treppenhaus mit hohem Glas
  const seite = (A, t, unten) => w => { const s = w/A.reduce((x, y) => x+y, 0); k.set(B); q(0,E+.6,w,O,0); let u = 0;
    A.forEach((b, i) => { b *= s; const m = i == t; for (let f = 0; f < 5; f++) { const y = E+1.3+f*F+(m ? -.35 : 0); glas(u+.16,y,u+b-.16,y+(m ? 2.1 : 1.5),.03,m || b < 1.8 ? 1 : 2); if (!lite) { k.set(0xd6d3cb); k.box(u+.1,y-.08,.02,u+b-.1,y,.11,'z'); } } k.set(H); if (i) q(u-.15,E+.6,u+.15,O,.045); u += b; });
    k.set(H); q(0,E+.6,.3,O,.045); q(w-.3,E+.6,w,O,.045); unten(w, s); band(w); };
  const sockel = (a, b) => { k.set(R); q(a,-1,b,E,0); k.set(K); q(a,-1,b,1.05,.012); };
  wand(NW, SW, seite([2.6,2.6,2.6,2.6,1.7,1.3,2.6,2.6,.6], 4, (w, s) => { sockel(0,w-1.6); for (const u of [3.2,5.4]) { k.set(0x8b999d); q(u-.1,1.35,u+1.9,3.05,.02); glas(u,1.45,u+1.8,2.95,.035,2); } k.set(0x8b999d); q(10.5*s,0,12*s,3.6,.03); glas(10.5*s+.12,.15,12*s-.12,3.5,.045,2,3); }));
  wand(SO, NO, seite([2.7,2.7,2.7,2.7,2.7,2.7,2.7,2.7], -1, w => sockel(0,w)));
  wand(NO, NW, w => { k.set(W); q(0,E,w,O,0); sockel(0,w); band(w); });
  wand(SW, SO, w => { k.set(W); q(0,E,w,O,0); k.set(H); q(0,E+.6,.42,O,.02); q(w-.42,E+.6,w,O,.02); band(w);
    // offene Ecke im Erdgeschoss mit runder Stütze
    const D = 3.4, V = 10.2, Y = 3.35; k.set(R); q(0,Y,w,E,0); q(V,-1,w,Y,0); q(0,-1,V,Y,-D); k.quad([V,-1,-D],[V,-1,0],[V,Y,0],[V,Y,-D]); k.set(0x9a8c84); k.quad([0,Y,-D],[V,Y,-D],[V,Y,0],[0,Y,0]); k.set(K); q(V,-1,w,1.05,.012); q(0,-1,V,1.05,-D+.012); k.set(0xb7b9b8); q(8.4,.1,9.4,2.2,-D+.03);
    k.set(0x8f8a84); k.quad([0,.02,0],[V,.02,0],[V,.02,-D],[0,.02,-D]); k.set(0xe9e7e1); k.cyl(.3,-.3,.2,-.6,Y,lite ? 6 : 12,false);
    if (!lite) { k.set(0x9aa0a2); for (let i = 0; i < 9; i++) k.box(1+i*.75,.05,-D+.35,1.04+i*.75,.8,-D+.95,'yY'); }
    // Wandbild: hellblaue Fläche mit geschwungenen weißen Bahnen, im Umriss eines Landes mit Zipfel oben und unten
    const M = [2.5,9.3], P = (a, b) => [M[0]+a*5.6,M[1]+b*6.4,.03], S = (a, b) => { const t = P(a, b); t[2] = .045; return t; };
    k.set(0x88aec2); k.quad(P(0,0),P(1,0),P(1,.72),P(0,.72)); k.quad(P(.6,.72),P(1,.72),P(.95,1.02),P(.78,1.02)); k.quad(P(.3,-.27),P(.52,-.24),P(.55,0),P(.2,0));
    const bahn = (c, a0, b0, a1, b1, a2, b2, d) => { k.set(c); const n = lite ? 5 : 10; let v; for (let i = 0; i <= n; i++) { const t = i/n, e = 1-t, a = e*e*a0+2*e*t*a1+t*t*a2, b = e*e*b0+2*e*t*b1+t*t*b2, g = d*Math.sin(Math.PI*(.12+.8*t)), l = [S(a-g,b), S(a+g,b)]; if (v) b0 < b2 ? k.quad(v[0],v[1],l[1],l[0]) : k.quad(l[0],l[1],v[1],v[0]); v = l; } };
    bahn(0xdfe9ec,.12,.02,.02,.4,.34,.7,.07); bahn(0xcfdfe5,.34,.02,.62,.3,.4,.7,.08); bahn(0x5d8ba6,.24,.05,.2,.35,.5,.62,.03); bahn(0xe6edee,.62,.03,.95,.3,.66,.7,.08); bahn(0x4f7f9c,.52,.04,.5,.4,.82,.68,.03); bahn(0xdbe6ea,.88,.05,.86,.4,.92,.7,.05); bahn(0xe3ebed,.74,.73,.95,.85,.86,1,.04); bahn(0xd5e2e7,.42,-.24,.28,-.1,.36,0,.05);
    if (!lite) for (const [a, b] of [[.17,.3],[.3,.22],[.44,.3],[.08,.12],[.72,.5],[.84,.28],[.62,.14],[.2,.56]]) bahn(0xc9694f,a,b,a+.05,b+.05,a+.02,b+.12,.013);
  });
  // Dach: Brüstung, vertiefte Fläche, Aufbau in der Mitte
  const U = [SW,SO,NO,NW].map(p => [p[0]-C[0],p[1]-C[1]]), m = [(U[0][0]+U[2][0])/2,(U[0][1]+U[2][1])/2], ein = (f, g) => { const e = [(U[1][0]-U[0][0])/2,(U[1][1]-U[0][1])/2], z = [(U[0][0]-U[3][0])/2,(U[0][1]-U[3][1])/2]; return [[-f,g],[f,g],[f,-g],[-f,-g]].map(([s, t]) => [m[0]+e[0]*s+z[0]*t,m[1]+e[1]*s+z[1]*t]); };
  const a = ein(1,1), b = ein(.93,.965); k.set(0x4b4a48); k.quad(...b.map(p => [p[0],O-.75,p[1]]));
  for (let i = 0; i < 4; i++) { const j = (i+1)%4; k.set(0xe9e7e1); k.quad([a[i][0],O,a[i][1]],[a[j][0],O,a[j][1]],[b[j][0],O,b[j][1]],[b[i][0],O,b[i][1]]); k.quad([b[j][0],O-.75,b[j][1]],[b[i][0],O-.75,b[i][1]],[b[i][0],O,b[i][1]],[b[j][0],O,b[j][1]]); }
  k.set(0x8d9092); const c = ein(.72,.76); for (let i = 0; i < 4; i++) { const j = (i+1)%4; k.quad([c[i][0],O-.8,c[i][1]],[c[j][0],O-.8,c[j][1]],[c[j][0],O+2.4,c[j][1]],[c[i][0],O+2.4,c[i][1]]); } k.set(0x54595c); k.quad(...c.map(p => [p[0],O+2.4,p[1]]));
  // flacher Anbau zur Bleichstraße
  vorsatz(k, C, [-497.2,-53.2], [-477.7,-57.5], .05, w => { k.set(R); q(0,-1,w,3.4,0); k.set(K); q(0,-1,w,1.05,.012); k.set(W); k.box(0,3.4,-.05,w,4.45,.2); for (const u of [3.2,8,12.8,16.6]) { k.set(0xd8d5cc); q(u-.08,1.5,u+1.88,2.98,.015); glas(u,1.58,u+1.8,2.9,.03,2); if (!lite) { k.set(0x34383a); for (let i = 1; i < 8; i++) k.box(u+i*.225-.012,1.58,.05,u+i*.225+.012,2.9,.075,'yY'); } } });
  // Fenster der drei Häuser gegenüber, einzeln nach Foto; r: Rollladen halb oder ganz unten
  const fenster = (p, z, L) => vorsatz(k, C, p, z, .03, () => { for (const [u, y, b, h, n, r] of L) { k.set(0xc9ccca); q(u-.07,y-.07,u+b+.07,y+h+.07,0); if (r < 1) glas(u,y,u+b,y+h,.015,n); if (r) { k.set(0x9a9d9c); q(u,y+h*(1-r),u+b,y+h,.03); } if (!lite) { k.set(0xdedcd4); k.box(u-.12,y-.13,0,u+b+.12,y-.06,.12,'z'); } } });
  const reihe = (Y, U, h) => Y.flatMap((y, f) => U.map(([u, b, n], i) => [u,y,b,h,n,[0,0,.45,1,0,.3,0][(f*3+i*2+(f*i))%7]]));
  fenster([-549.4,-35.2], [-534,-38.5], reihe([4.7,7.7], [[1.2,1.2,2],[4.4,1.2,2],[7.6,1.2,2],[10.6,1.2,2],[13.4,1.2,2]], 1.45));
  fenster([-529.1,-45.6], [-531.2,-60.2], reihe([1.9,4.75,7.6], [[2,2.2,3],[7.6,2,3],[12.6,.8,1]], 1.4));
  fenster([-537.6,-44], [-529.1,-45.6], reihe([1.9,4.75,7.6], [[1.4,1.1,2]], 1.3));
  fenster([-531.2,-60.2], [-532.6,-70.4], reihe([3.5,6,8.5,11], [[1.9,2.1,3],[6.7,2,3]], 1.35));
  vorsatz(k, C, [-531.2,-60.2], [-532.6,-70.4], .03, w => { k.set(0x8b9296); q(1.2,.05,4.6,2.35,0); q(5.6,.05,9,2.35,0); k.set(0x5a6066); q(0,-.6,1,1,0); q(4.75,-.6,5.45,1,0); q(9.15,-.6,w,1,0); });
  // Werbetafeln an den Häusern gegenüber, Motive erfunden
  const tafel = (p, r, u, y, b, h, mo) => vorsatz(k, C, p, r, .05, () => { k.set(0x3a4248); k.box(u-.12,y-.12,0,u+b+.12,y+h+.12,.2); const f = (c, a, d, e, g, z) => { k.set(c); q(u+a*b,y+d*h,u+e*b,y+g*h,.21+z*.006); }; for (const [i, t] of mo.entries()) f(...t, i); });
  tafel([-534,-38.5],[-535.6,-46.5],2.3,5.1,3.6,2.7,[[0x4d8fa6,0,0,1,1],[0x6d9a55,0,0,.62,.4],[0xf0eee8,.55,.4,.96,.92],[0xb8443c,.55,0,1,.4]]);
  tafel([-534,-38.5],[-535.6,-46.5],2.6,2.3,2.4,1.3,[[0xd9a0a8,0,0,1,1],[0xf1e6e4,.08,.15,.5,.4]]);
  tafel([-537.6,-44],[-529.1,-45.6],3.6,5.5,4.2,2.6,[[0xa9d3e6,0,0,1,1],[0x6fa9c6,0,0,1,.28],[0x2b3a45,.2,.45,.8,.58],[0x2b3a45,.14,.64,.86,.76],[0xb13a6a,.8,.72,.96,.96]]);
  tafel([-537.6,-44],[-529.1,-45.6],3.6,2.4,4.2,2.6,[[0xded9ea,0,0,1,1],[0xb9b6dc,0,0,1,.22],[0x2b3a45,.22,.45,.78,.58],[0x2b3a45,.12,.64,.88,.76],[0xb13a6a,.8,.72,.96,.96]]);
})};

/* Raster R022: TU Bau mit zwei Flügeln, Glashof und begrünten Dächern. Lage und Höhen DOM1 und LoD2, Bepflanzung nach Luftbild 06.2025, Aufbau im Süden mit geschätzter Fassade. Die Körper des LoD2 bleiben darunter. */
J.tu_uform = { ids:[], c:[625,-160], ang:.1494, door:[0,26], foot:[[-28,8],[-27.9,8],[-27.9,8.1],[-28,8.1]], build:stufen(function (k, hi, lite) {
  const G = 152.58, h = y => y-G, GR = 0x525a3c, BR = 0x685c4b, W = 0xe9e8e3;
  const fl = (a,b,c,d,y,f,t) => { k.set(f, t||0); k.quad([a,h(y),d],[c,h(y),d],[c,h(y),b],[a,h(y),b]); };
  const rand = (a,b,c,d,y) => { k.set(W); const t = .4, o = h(y)-.3, p = h(y)+.45; k.box(a,o,b,c,p,b+t); k.box(a,o,d-t,c,p,d); k.box(a,o,b,a+t,p,d); k.box(c-t,o,b,c,p,d); };
  // Absatz der Flügel (unten) und die höheren Trakte
  fl(-33,-28.6,-19.2,-21.6,165.32,BR,T.GREEN); fl(-33,-21.6,-28,5.8,165.32,BR,T.GREEN); fl(19.2,-28.6,33,-21.6,165.32,BR,T.GREEN); fl(28.4,-21.6,33,5.8,165.32,BR,T.GREEN);
  fl(-27.4,-21,-19.8,5.6,168.75,GR,T.GREEN); fl(20,-21,27.8,5.6,168.75,GR,T.GREEN); fl(-19.8,0,20,5.6,168.75,GR,T.GREEN);
  rand(-33.4,-29,-18.8,-21.4,165.3); rand(18.8,-29,33.4,-21.4,165.3); rand(-28,-21.4,-19.2,6,168.7); rand(19.4,-21.4,28.2,6,168.7);
  // Mittelbau mit Garten
  fl(-5,-26,12,-10,161.95,GR,T.GREEN); rand(-5.4,-26.4,12.4,-9.4,161.9); if (!lite) { k.set(0xb8b4a8); for (const [a,b,c,d] of [[-.6,-22.4,4,-21.4],[-.6,-21.4,.4,-16],[-.6,-16.6,4.6,-15.6],[4,-24,5,-15.6]]) k.quad([a,h(162),d],[c,h(162),d],[c,h(162),b],[a,h(162),b]); }
  // blaues Glasdach über dem Hof, Oberlicht im Verbinder
  const glas = (a,b,c,d,y0,y1,n,m,f) => { k.set(f, T.CURTAIN, 20, 20); k.quad([a,h(y1),d],[c,h(y1),d],[c,h(y0),b],[a,h(y0),b],[[0,0],[n,0],[n,m],[0,m]]); k.set(0x9fb2bb); if (!lite) for (let i = 0; i <= n; i++) { const u = a+(c-a)*i/n; k.rod([u,h(y0)+.06,b],[u,h(y1)+.06,d],.05,4); } k.box(a,h(y1)-.25,d-.2,c,h(y1)+.15,d); };
  k.set(0x2f5f86); k.quad([-12.4,h(162.5),-1.2],[12.4,h(162.5),-1.2],[12.4,h(160),-7],[-12.4,h(160),-7]); k.set(0x9fb9c8); for (let i = 0; i <= 10; i++) { const u = -12.4+2.48*i; k.rod([u,h(160)+.05,-7],[u,h(162.5)+.05,-1.2],.045,4); }
  k.set(W); k.box(-8.4,h(168.6),.2,8,h(169.8),5.8); k.set(0x6d8c9c); k.quad([-8,h(169.86),5.5],[7.6,h(169.86),5.5],[7.6,h(169.86),.5],[-8,h(169.86),.5]); if (!lite) { k.set(0xdfe3e3); for (let i = 1; i < 7; i++) k.box(-8+i*2.23-.08,h(169.84),.5,-8+i*2.23+.08,h(169.95),5.5,'y'); }
  // oberstes Geschoss im Süden, zurückgesetzt
  const A = [-25.6,7.2,25.4,16.4], y0 = h(168.4), y1 = h(171.75);
  for (const [p,q] of [[[A[0],A[3]],[A[2],A[3]]],[[A[2],A[1]],[A[0],A[1]]],[[A[0],A[1]],[A[0],A[3]]],[[A[2],A[3]],[A[2],A[1]]]]) k.wall(p, q, w => { k.set(0xd9d8d2); k.quad([0,y0,0],[w,y0,0],[w,y1,0],[0,y1,0]); k.set(0x59646a, T.WIN, Math.max(2,Math.round(w/1.6)), 1, 64); k.quad([.5,y0+.9,.03],[w-.5,y0+.9,.03],[w-.5,y1-.6,.03],[.5,y1-.6,.03],[[0,0],[1,0],[1,1],[0,1]]); });
  fl(A[0],A[1],A[2],A[3],171.75,0x86867f); rand(A[0],A[1],A[2],A[3],171.7); fl(-32.8,16.6,32.6,23.4,168.72,0x8d8b84); rand(-33.2,6.4,32.9,23.8,168.65);
  k.set(0xe4e5e2); if (!lite) for (const [u,v] of [[-23.4,15.2],[7.6,9.2],[13.6,9.2],[7.6,13.4],[13.6,13.4],[23.2,15.2]]) k.box(u-.6,h(171.7),v-.6,u+.6,h(172.2),v+.6,'y'); k.set(0x9db9c0); k.box(-10,h(168.6),15.6,-4,h(172.3),18);
})};
/* Innenstadt J Ende */
