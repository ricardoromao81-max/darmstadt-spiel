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
  const P = 0xeeebe2, GR = [0x24453a, hi ? T.BRICKG : T.BRICK], BR = [0x6d4234, T.BRICK], ZI = [0x8a5341, T.TILE], E = 6.75;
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
  const st = [0x78614f, T.BRICK], BA = 0xb3a48e, HO = 0x96694b, o = { facet:true, a0:PI/8, a1:PI/8+PI*2 }, L = P => k.lathe(0, 0, P, hi ? 8 : 16, o);
  k.set(...st); L([[4.55,-.5],[4.5,8.1]]); L([[4.4,8.5],[4.35,13.1]]); L([[4.25,13.5],[4.2,16.6]]); k.set(BA); L([[4.5,8.0],[4.72,8.1],[4.72,8.5],[4.4,8.6]]); L([[4.35,13.0],[4.58,13.1],[4.58,13.5],[4.25,13.6]]);
  k.set(HO, T.SEAM); L([[4.25,16.2],[5.35,16.9]]); L([[5.35,16.9],[5.35,18.3]]); L([[5.25,18.4],[5.25,21.7]]); if (!lite) { k.set(0x7f5539); L([[5.3,18.25],[5.45,18.3],[5.45,18.45],[5.25,18.5]]); } k.set(0x7f858a, T.SEAM); L([[6.25,21.4],[0,23.5]]); k.set(0x57483c); L([[5.3,21.5],[6.25,21.38]]);
  for (let i = 0; i < 8; i++) { k.push().rotY(i*PI/4); const a = 4.5*cos(PI/8), b = 5.25*cos(PI/8); k.push().move(0,0,a); if (!(i%2)) for (const y of [i ? 1.2 : 5.4, 5.4, 10.3]) { k.set(0xa8604c); if (hi) { k.push().move(0,0,-.12); k.opening(0, y, .8, 1.7, { arch:1, d:.02, fr:{ c:0xa8604c, w:.18, t:.1 }, cols:2, rows:4 }); k.pop(); } else { k.set(0xe0d8c8, T.WIN, 2, 4, 90); k.quad([-.4,y,.03],[.4,y,.03],[.4,y+1.7,.03],[-.4,y+1.7,.03],[[0,0],[1,0],[1,1],[0,1]]); } } k.pop(); k.push().move(0,0,b); if (!(i%2)) { k.set(0x5f4431); k.box(-.7,18.9,0,.7,20.6,.05,'z'); k.set(0xb39a80, T.WIN, 2, 2, 40); k.quad([-.55,19,.07],[.55,19,.07],[.55,20.4,.07],[-.55,20.4,.07],[[0,0],[1,0],[1,1],[0,1]]); } k.pop();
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
})};
J.kunsthalle_tor = { ids:[], c:[-651.3,115.35], ang:.213, door:[0,1.6], foot:rect(-5.35,-.6,5.35,0), build:stufen(function (k, hi, lite) {
  const W = 0xeeeeea, RO = 0x9c5d50, H = 7.9, L = -5.35, D = .6, X = [-2.87,0,2.87].map(x => x-.2), r = 1.26, S = 4.5, n = hi ? 20 : lite ? 8 : 12;
  // Front mit einer Öffnung, oben drei Bögen auf zwei Sandsteinsäulen
  const U = [[-5.35,-.4],[X[0]-r,-.4]]; for (const x of X) for (let i = 0; i <= n; i++) { const a = PI-PI*i/n; U.push([x+cos(a)*r, S+sin(a)*r]); } U.push([X[2]+r,-.4],[5.35,-.4],[5.35,H],[-5.35,H]); k.set(W); k.shape(U, -D, 0);
  if (!lite) for (const z of [0,-D-.06]) for (const x of X) for (let i = 0; i < n; i++) { const a = PI-PI*i/n, b = PI-PI*(i+1)/n, q = (t, R) => [x+cos(t)*R, S+sin(t)*R]; k.set(0xf6f6f2); const A = q(a, r), B = q(b, r), C = q(b, r+.2), F = q(a, r+.2), zz = z ? z : .07; k.quad([A[0],A[1],zz],[B[0],B[1],zz],[C[0],C[1],zz],[F[0],F[1],zz]); if (hi && !z) k.quad([F[0],F[1],.07],[C[0],C[1],.07],[C[0],C[1],0],[F[0],F[1],0]); }
  for (const x of [(X[0]+X[1])/2, (X[1]+X[2])/2]) { k.set(RO); k.lathe(x, -D/2, [[.36,-.3],[.36,.15],[.3,.3],[.29,1.5],[.25,4.05]], hi ? 20 : 10); k.set(0x8d5247); k.box(x-.42,4.2,-D/2-.32,x+.42,S,-D/2+.32); if (!lite) for (const s of [-1,1]) for (const z of [-D/2-.28,-D/2+.28]) { k.push().move(x+s*.36,4.18,z).rotX(PI/2); k.cyl(0, 0, .14, -.06, .06, hi ? 12 : 8); k.pop(); } k.box(x-.3,4.0,-D/2-.27,x+.3,4.2,-D/2+.27); }
  k.set(0x3a3c3e); k.box(-5.45,H,-D-.1,5.45,H+.1,.1); k.sign('Kunsthalle', 0, 6.65, .01, .5, { color:'#8a7440', font:'500 46px Georgia,"Times New Roman",serif' });
  // Seitenwand nach Norden mit kleinem Bogenfenster
  k.set(W); k.box(5.35-D,-.4,-4.3,5.35,H,-D); k.set(0x3a3c3e); k.box(5.25-D,H,-4.4,5.45,H+.1,-D); k.wall([5.35,0],[5.35,-4.3], w => { k.set(0x6a6e70); k.shape([[w/2-.45,4.6],[w/2+.45,4.6],...Array.from({ length:7 }, (_, i) => [w/2+cos(i*PI/6)*.45, 4.9+sin(i*PI/6)*.45])], 0, .02); k.set(0x4a4d50); k.box(w/2-.5,0,0,w/2+.5,2.2,.03,'z'); });
  // Gittertore zwischen den Säulen
  k.set(0x55595c); const x0 = X[0]-r, x1 = X[2]+r; k.box(x0,.25,-D/2-.03,x1,.31,-D/2+.03); k.box(x0,2.5,-D/2-.03,x1,2.56,-D/2+.03); if (hi) for (let x = x0+.08; x < x1; x += .15) k.box(x-.012,0,-D/2-.012,x+.012,2.95,-D/2+.012,'yY'); else for (let x = x0+.2; x < x1; x += lite ? 1.0 : .4) k.box(x-.02,0,-D/2-.02,x+.02,2.95,-D/2+.02,'yYzZ');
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
