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
J.haus_behrens = { ids:[], frei:1, c:[1142.5,-326], ang:.253, door:[1.5,-11.5], foot:[[-4.3,-8],[7.3,-8],[7.3,4.3],[5.4,4.3],[5.4,7.4],[-3.2,7.4],[-3.2,4.3],[-4.3,4.3]], build:stufen(function (k, hi, lite) {
  const P = 0xeeebe2, GR = [0x1d3a33, hi ? T.BRICKG : T.BRICK], BR = [0x513430, T.BRICK], ZI = [0x5a4038, T.TILE], E = 6.75;
  const bell = (c, s = 1) => { const L = [[-2.95,6.45],[-2.72,6.8],[-2.3,7.45],[-1.82,8.3],[-1.3,9.2],[-.8,9.85],[-.36,10.18],[0,10.25]].map(q => [q[0]*s, 6.45+(q[1]-6.45)*s]); return [...L, ...L.slice(0, -1).reverse().map(q => [-q[0], q[1]])].map(q => [c+q[0], q[1]]); };
  const giebel = (c, s, tief) => { const B = bell(c, s), A = [B[0][0], 6.45], Z = [B.at(-1)[0], 6.45]; k.set(P); k.shape([A, Z, ...B.slice(1, -1).reverse()], .0, .12); k.set(...BR); streifen(k, B.map(q => [c+(q[0]-c)*.965, q[1]-.12]), .34, 0, .22); k.set(...ZI); const O = B.map(q => [c+(q[0]-c)*1.03, q[1]+.06]); for (let i = 0; i+1 < O.length; i++) k.quad([O[i][0],O[i][1],.26],[O[i+1][0],O[i+1][1],.26],[O[i+1][0],O[i+1][1],-tief],[O[i][0],O[i][1],-tief]); };
  // Erdgeschoss auf 172,0 m NHN (DOM1, LoD2), der Garten fällt nach Süden um zwei Meter ab
  const Y0 = 172 - k.base, U = 169.6 - 172, AN = [[-3.4,4.3],[6.6,4.3],[6.6,7.4],[-3.4,7.4]]; k.push().move(0,Y0,0); k.set(P); k.prism([[-4.3,-8],[7.3,-8],[7.3,4.3],[-4.3,4.3]].slice().reverse(), U, .02, false); k.set(...BR); k.prism([[-4.42,-8.12],[7.42,-8.12],[7.42,4.42],[-4.42,4.42]].slice().reverse(), U, -.05);
  // Straßenseite nach Norden, u von links
  k.wall([7.3,-8],[-4.3,-8], w => { k.set(P); wandflaeche(k, w, 0, E); k.set(...BR); k.box(0,-.2,0,w,.35,.14,'z'); if (!lite) k.box(6.4,6.3,0,w,6.95,.3,'z');
    giebel(3.4, 1, 4.6); k.set(...GR);
    // Spitzbogen über dem Hallenfenster: senkrechte Stäbe, auskragende Haube mit Tropfen, Mittelstab bis in die Giebelspitze (Fotos Commons)
    for (const s of [-1,1]) { streifen(k, [[3.4+s*1.5,0],[3.4+s*1.5,5.0]], .3, 0, .2); streifen(k, [[3.4+s*1.8,4.6],[3.4+s*1.76,4.95],[3.4+s*1.6,5.45],[3.4+s*1.3,6.0],[3.4+s*.85,6.5],[3.4+s*.42,6.95],[3.4+s*.17,7.6],[3.4+s*.13,9.3]], .27, 0, .3); if (hi) { k.push().move(3.4+s*1.8,4.55,.15).scale(.17,.2,.15); k.ball(0,0,0,1,8); k.pop(); } }
    streifen(k, [[.75,0],[.75,6.4]], .45, 0, .16); streifen(k, [[6.25,0],[6.25,7.3]], .55, 0, .3); streifen(k, [[10.75,0],[10.75,6.3]], .5, 0, .25); k.set(...BR); streifen(k, [[.22,0],[.22,6.5]], .4, 0, .22); streifen(k, [[11.35,0],[11.35,6.5]], .45, 0, .3);
    fenster(k, 2.2, .75, 4.6, 2.05, 5, 3, .1); fenster(k, 2.2, 3.75, 4.6, 5.3, 5, 4, .1);
    // Loggia über dem Eingang: weiße, leicht vorgewölbte Brüstung, Fensterband mit grünen Pfosten
    { const n = hi ? 8 : 3, B = Array.from({ length:n+1 }, (_, i) => { const t = i/n*2-1; return [8.6+t*1.85, .08+(1-t*t)*.42]; }), zug = (y0, y1, d, ...c) => { k.set(...c); for (let i = 0; i < n; i++) { const [a, z0] = B[i], [b, z1] = B[i+1]; k.quad([a,y0,z0+d],[b,y0,z1+d],[b,y1,z1+d],[a,y1,z0+d]); } }, deck = (y, d, um, ...c) => { k.set(...c); const L = [[6.75,y,0],...B.map(([u, z]) => [u,y,z+d]),[10.45,y,0]]; k.face(um ? L.reverse() : L); };
      zug(3.2,3.82,0,P); deck(3.2,0,true,0xd9d6cc); zug(3.82,3.95,.05,...GR); zug(3.95,5.0,-.03,0x2a3238); zug(5.0,5.24,.06,...GR); deck(5.24,.06,false,0x3a3e3c); zug(5.24,5.42,-.05,P); deck(5.42,-.05,false,P); if (!lite) for (let i = 0; i <= n; i++) { const [u, z] = B[i]; k.set(...GR); k.box(u-.07,3.95,z-.12,u+.07,5.0,z+.04,'yY'); if (hi && i < n) { const [v, w1] = B[i+1], m = (u+v)/2, zm = (z+w1)/2; k.set(0xe9e7df); k.box(m-.02,3.97,zm-.05,m+.02,4.98,zm+.0,'yY'); k.box(u+.08,4.6,zm-.06,v-.08,4.64,zm-.005,'z'); } } }
    // Portal in der Nische: Bündel aus grün glasierten Rundstäben, Metalltür mit vergoldetem Ornament, Oberlicht mit Flügelmuster
    k.set(...BR); k.box(6.98,0,0,7.45,3.2,.12,'z'); k.box(9.75,0,0,10.22,3.2,.12,'z'); k.box(7.45,2.85,0,9.75,3.2,.1,'z'); k.set(0xe9e7df); for (const u of [7.1,10.1]) k.box(u-.05,1.5,.12,u+.05,2.7,.15,'z');
    for (const e of [-1,1]) for (let i = 0; i < (hi ? 4 : 1); i++) { const u = 8.6+e*(hi ? .86+i*.19 : 1.12), z = hi ? .2+(i === 1 || i === 2 ? .1 : 0) : .14; k.set(...GR); const A = [[.12,.42]]; if (hi && !lite) for (let j = 0; j < 14; j++) A.push([.095,.43+j*.187],[.125,.43+(j+.85)*.187]); else A.push([.12,3.05]); k.lathe(u, z, hi ? A : [[.36,.42],[.36,3.05]], hi && !lite ? 12 : 8); }
    k.set(...BR); for (const e of [-1,1]) k.box(8.6+e*1.14-.4,-.1,0,8.6+e*1.14+.4,.42,.48,'z'); k.set(0x16342c); for (const e of [-1,1]) k.box(8.6+e*1.14-.42,3.03,0,8.6+e*1.14+.42,3.12,.5);
    k.set(0x1d2a2f); k.box(7.88,.3,0,9.32,2.12,.06,'z'); k.set(0x55605a); k.box(7.88,2.12,0,9.32,2.2,.09,'z'); k.set(0xa9aa92); k.quad([7.88,2.2,.05],[9.32,2.2,.05],[9.32,2.85,.05],[7.88,2.85,.05]);
    if (hi) { k.set(0xb08a52, T.GOLD); k.box(8.58,.32,.06,8.62,2.1,.1,'z'); k.box(8.47,.95,.06,8.73,1.45,.085,'z'); for (let i = 0; i < 4; i++) k.box(7.92,1.93+i*.045,.06,9.28,1.955+i*.045,.08,'z');
      if (!lite) for (const e of [-1,1]) { for (let i = 0; i < 9; i++) { const a = -.15+i*.2; k.rod([8.6+e*.05,1.62-i*.02,.08],[8.6+e*(.05+.36*cos(a)),1.68+.3*sin(a)*(i < 7 ? 1 : .8)-.12,.08],.012,3); } for (let i = 0; i < 3; i++) { let v = null; for (let j = 0; j <= 8; j++) { const t = j/8, p = [8.6+e*(.26+i*.035+.36*t**3+.06*sin(t*PI)),1.38-t*(1.0-i*.05),.08]; if (v) k.rod(v,p,.011,3); v = p; } } }
      k.set(0x2e3a38); for (let i = 1; i < 8; i++) k.box(7.88+i*.18-.008,2.2,.05,7.88+i*.18+.008,2.4,.07,'z'); if (!lite) for (const e of [-1,1]) for (let i = 0; i < 5; i++) k.rod([8.6+e*i*.15,2.4,.07],[8.6+e*(.12+i*.15),2.83-i*.05,.07],.01,3); }
    k.set(0x9a9489); k.box(7.75,.0,0,9.45,.32,.5,'zy'); for (let s = 0; s < 5; s++) k.box(7.3,-2,.5+s*.36,9.9,.16-.17*s,.86+s*.36,'zy'); });
  // Seiten und Rückseite
  const seite = (a, b, R, g) => k.wall(a, b, w => { k.set(P); wandflaeche(k, w, 0, E); k.set(...BR); k.box(0,-.2,0,w,.35,.12,'z'); k.box(0,6.35,0,w,6.9,.2,'z'); k.set(...GR); for (const u of [.3, w-.3]) streifen(k, [[u,0],[u,6.35]], .4, 0, .14); if (g) { giebel(g, .92, 4.2); k.set(...GR); if (!lite) for (const s of [-1,1]) streifen(k, [[g+s*1.6,0],[g+s*1.6,5.4],[g+s*.9,6.4],[g+s*.15,7.3],[g+s*.12,8.9]], .26, 0, .17); } for (const [u, h, W, H, c, r] of R) fenster(k, u-W/2, h, u+W/2, h+H, c, r); });
  seite([-4.3,-8],[-4.3,4.3], [[2,.9,1.3,1.6,3,3],[2,3.9,1.3,1.5,3,3],[6.2,.9,2.2,1.6,5,3],[6.2,3.9,2.2,1.5,5,3],[10.3,.9,1.1,1.6,2,3],[10.3,3.9,1.1,1.5,2,3]], 6.2);
  seite([7.3,4.3],[7.3,-8], [[2.2,3.9,1.2,1.5,3,3],[9.8,.9,1.2,1.6,3,3],[9.8,3.9,1.2,1.5,3,3]]);
  seite([-4.3,4.3],[7.3,4.3], [[2.2,4.3,1.3,1.7,3,3],[5.8,4.3,2.4,1.7,5,3],[9.4,4.3,1.3,1.7,3,3]]);
  // Erker nach Osten mit Dachterrasse und Klinkerbrüstung (Fotos, Luftbild), Terrasse nach Süden
  k.set(P); k.prism([[7.3,-3.4],[8.7,-2.4],[8.7,.6],[7.3,1.6]], U, 5.4, false); k.set(...BR); k.prism([[7.3,-3.5],[8.8,-2.45],[8.8,.65],[7.3,1.7]], U, .3, false); k.flat([[7.3,-3.5],[8.8,-2.45],[8.8,.65],[7.3,1.7]], .3); { const T0 = [[7.3,-3.5],[8.8,-2.45],[8.8,.65],[7.3,1.7]]; k.set(0xa9654e); k.flat(T0, 5.45); k.set(...BR); for (let i = 0; i < 3; i++) k.wall(T0[i+1], T0[i], w => { k.box(0,5.1,-.2,w,5.5,.05,'zY'); k.box(0,6.1,-.22,w,6.28,.06); if (hi) for (let u = .12, n = lite ? .6 : .32; u < w; u += n) k.box(u-.07,5.5,-.17,u+.07,6.1,0,'yY'); else k.box(0,5.5,-.15,w,6.1,0,'z'); }); }
  k.wall([8.7,.6],[8.7,-2.4], w => { fenster(k, .5, .9, 2.5, 2.5, 4, 3); fenster(k, .5, 3.5, 2.5, 5, 4, 3); }); k.set(P); k.prism(AN, U, 4.0); k.wall([-3.4,7.4],[6.6,7.4], w => { for (const u of [1.8,5,8.2]) fenster(k, u-.85, .7, u+.85, 2.9, 4, 3); k.set(...BR); for (const u of [.25,3.4,6.6,w-.25]) k.box(u-.17,U,0,u+.17,3.9,.12,'zY'); }); k.set(...BR); k.band(AN, 3.8, 4.1, .1); k.set(0xb9764f); k.flat([[-3.3,4.35],[6.5,4.35],[6.5,7.3],[-3.3,7.3]], 4.13); if (!lite) { k.set(0xe6e4dc); for (const [a, c] of [[AN[3],AN[2]],[AN[0],AN[3]],[AN[2],AN[1]]]) k.wall(a, c, w => { k.box(0,4.95,-.08,w,5.03,-.02); k.box(0,4.2,-.07,w,4.25,-.03); if (hi) for (let u = .1; u < w; u += .16) k.box(u,4.25,-.065,u+.03,4.95,-.035,'yY'); }); }
  // untere Gartenterrasse über dem Keller, Ziegelbelag, von Wein bewachsen
  { const G = [[-1.2,7.4],[6.7,7.4],[6.5,12.7],[-1.2,12.6]], o = 172.4-172; k.set(0xd9d5ca); k.prism(G, 168.6-172, o); k.set(0x8c4f3e, T.BRICK); k.flat(G.map(q => [q[0], q[1]]), o+.01); k.set(...BR); k.band(G, o-.22, o+.02, .08); k.set(0x3f4a40); if (!lite) for (const [a, c] of [[G[3],G[2]],[G[0],G[3]],[G[2],G[1]]]) k.wall(a, c, w => { k.box(0,o+.88,-.1,w,o+.94,-.04); if (hi) for (let u = .08; u < w; u += .2) k.box(u,o,-.085,u+.03,o+.88,-.055,'yY'); }); k.wall(G[2], G[1], w => { k.set(0x2f3a34); k.box(1,-1.95,0,1.9,-.1,.05,'z'); }); }
  // steiles Zeltdach, südlicher Dachteil niedriger
  const D = rect(-4.65,-7.98,7.65,4.65); k.set(...ZI); k.pyramid(D, E+.1, .98, -1.8, 14.7-E-.1); if (hi) { k.set(0x6b3e30); for (const q of D) k.rod([q[0],E+.14,q[1]],[.98,14.72,-1.8],.09,4); }
  k.push().move(-1.1,0,-8); k.pop(); k.wall([-4.3,4.3],[7.3,4.3], () => { for (const u of [3.3,6.75]) { k.set(0x3a2e2a); const A = [[u-1.05,8.55],[u+1.05,8.55],[u+.75,9.1],[u+.3,9.3],[u-.3,9.3],[u-.75,9.1]]; k.shape(A, -1.9, -.78); k.set(...ZI); streifen(k, [[u-1.25,8.5],[u-.8,9.15],[u-.3,9.38],[u+.3,9.38],[u+.8,9.15],[u+1.25,8.5]], .16, -2.2, -.62); fenster(k, u-.8, 8.62, u+.8, 9.05, 6, 1, -.74); } k.set(...BR); for (const u of [.9,3,5.1,7.1,9.2]) k.box(u-.17,4.1,0,u+.17,6.4,.13,'zY'); }); k.wall([7.3,-8],[-4.3,-8], () => { k.dormer(8.4, 7.35, 1.9, .9, -.15, 2.2, { wall:0xf0eee6, roof:ZI, rh:.25 }); });
  k.set(...BR); k.box(-3.3,7,.6,-2.5,12.2,1.4); k.box(5.8,7,1.6,6.6,11.3,2.4); k.set(0x4a3a34); if (hi) { k.box(-3.4,12.2,.5,-2.4,12.4,1.5); k.box(5.7,11.3,1.5,6.7,11.5,2.5); }
  k.pop();
})};

/* ---------- Haus Olbrich, Alexandraweg 28 ---------- */
J.haus_olbrich = { ids:[], frei:1, c:[1249,-381.1], ang:.21, door:[6.5,1], foot:rect(-5.3,-6.5,5.35,6.5), build:stufen(function (k, hi, lite) {
  // Maße in m NHN: Umriss LoD2, Dach DOM1, Westseite nach Foto entzerrt, übrige Seiten am Stadtmodell gemessen
  const h = y => y-k.base, U = h(169.6), P = 0xeeede8, E = h(181.0), F = this.foot, B0 = h(175.62), B1 = h(177.2);
  const fliesen = (u0, u1) => { k.set(0x9aa9c4); k.box(u0,B0,0,u1,B1,.035,'z'); if (!hi) return; const n = max(1, round((u1-u0)/.316)), a = (u1-u0)/n, b = (B1-B0)/5; for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const x = u0+i*a, y = B0+j*b, v = (i+j)%2; k.set(v ? 0x35508a : 0xe9edf0); k.quad([x+.012,y+.012,.045],[x+a-.012,y+.012,.045],[x+a-.012,y+b-.012,.045],[x+.012,y+b-.012,.045]); k.set(v ? 0xe9edf0 : 0x35508a); const c = x+a/2, d = y+b/2, r = .11; k.quad([c-r,d,.055],[c,d-r,.055],[c+r,d,.055],[c,d+r,.055]); } };
  const f = (u, y0, y1, W, c, r) => fenster(k, u-W/2, h(y0), u+W/2, h(y1), c, r), oben = us => us.forEach(u => f(u,179,180.2,1.15,2,2)), klappe = (u, y0, y1, W) => { k.set(0x3f5f62); if (!lite) for (const s of [-1,1]) k.box(u+s*(W/2+.24)-.2,h(y0),0,u+s*(W/2+.24)+.2,h(y1),.07,'z'); };
  const L0 = h(174.84), L1 = h(177.22), ZL = 2.95, XL = -.65; // Loggia an der Südwestecke: Boden, Decke, Rückwände
  k.walls(F, (w, i, a, b) => { const west = a[0] < -5 && b[0] < -5, sued = a[1] > 6 && b[1] > 6, q = (u0, y0, u1, y1) => k.quad([u0,y0,0],[u1,y0,0],[u1,y1,0],[u0,y1,0]); k.set(P);
    if (west) { q(0,U,9.45,E); q(9.45,U,w,L0); q(9.45,L1,w,E); q(12,L0,w,L1); } else if (sued) { q(4.65,U,w,E); q(0,U,4.65,L0); q(0,L1,4.65,E); q(0,L0,1,L1); } else wandflaeche(k, w, U, E); k.set(0xd8d6ce); k.box(0,h(174.72),0,w,h(174.84),.07,'z');
    if (a[0] < -5 && b[0] < -5) { oben([2.65,4.3,5.9,7.45,9.0]); fliesen(.03,1.85); k.set(P); k.box(2.05,h(175.2),0,5.0,h(177.4),.07,'z'); k.push().move(0,0,.07); for (const u of [2.65,3.52,4.4]) f(u,175.7,177.0,.5,1,2); k.pop(); fliesen(5.15,9.4); f(3.7,172.7,173.75,1.3,3,2); f(8.8,172.7,173.75,1.3,3,2); fliesen(12.05,w-.03); k.set(0xd2d2ce); if (hi) k.rod([5.05,h(170.5),.12],[5.05,h(180.7),.12],.05,6); return; }
    if (a[1] > 6 && b[1] > 6) { const u = x => x+5.3; for (const x of [-1.9,.5,2.95]) f(u(x),179.15,180.2,.95,2,2); fliesen(.03,.97); fliesen(4.7,6.85); f(7.8,175.75,177.15,1.5,3,3); fliesen(8.75,w-.03);
      k.set(0xf1f0ec); if (!lite) { k.box(1,h(175.72),-.12,4.65,h(175.78),-.05); if (hi) for (let v = 1.06; v < 4.65; v += .13) k.box(v,L0,-.1,v+.025,h(175.72),-.07,'yY'); } f(u(-2.65),172.75,173.7,.95,3,2); f(u(1.95),172.75,173.7,1.8,5,2); return; }
    if (a[0] > 5 && b[0] > 5) { const u = v => 6.5-v; f(u(.55),177.95,180.1,.75,2,5); fliesen(.03,u(-6.47)); for (const v of [-2.6,-5]) { f(u(v),179.15,180.2,.95,2,2); f(u(v),175.75,177.1,1.2,3,3); } f(u(3.9),172.75,173.8,1.85,5,2); f(u(-4),173.6,174.5,1.2,3,2);
      k.set(0x4b2f22); k.box(u(1.55),h(172.75),0,u(.25),h(174.75),.07,'z'); k.set(0x2f3a40); k.box(u(1.35),h(173.8),.07,u(.45),h(174.6),.09,'z'); k.set(0xf1f0ec); k.box(u(2.0),h(175.02),0,u(-.2),h(175.18),1.1,'z'); if (!lite) for (const v of [1.9,-.1]) k.rod([u(v),h(174.4),.05],[u(v),h(175.02),1],.035,5); // Haustür mit Vordach und Bogentreppe
      k.set(0xc9c5ba); for (let s = 0; s < 6; s++) k.box(u(2.1+s*.08),U,.05,u(-.3-s*.08),h(172.72-.17*s),1.15+s*.3,'zy'); return; }
    const u = x => 5.35-x; for (const x of [2.7,1.3,-2.6]) f(u(x),178.85,180.1,.9,2,3); f(u(3.25),174.3,176.35,.95,2,4); f(u(-1.2),175.75,177.1,1.3,3,3); fliesen(u(-3.6),w-.03); f(u(-3.4),173.9,174.7,.9,2,2); k.set(0xb9b5aa); k.box(u(3.85),U,0,u(2.65),h(174.25),1,'zy'); for (let s = 1; s < 5; s++) k.box(u(2.65)+(s-1)*.3,U,0,u(2.65)+s*.3,h(174.25-.17*s),1,'zy'); });
  // offene Loggia mit Eckpfeiler, Tür und Freitreppe nach Westen (Foto Commons), Innenwände und Tür abgeleitet
  k.set(P); { const x0 = -5.3, z1 = 6.5; k.quad([x0,L0,ZL],[XL,L0,ZL],[XL,L1,ZL],[x0,L1,ZL]); k.quad([XL,L0,ZL],[XL,L0,z1],[XL,L1,z1],[XL,L1,ZL]); k.quad([XL,L0,z1],[XL,L0,ZL],[XL,L1,ZL],[XL,L1,z1]); k.set(0xb9b4a8); k.quad([x0,L0,z1],[XL,L0,z1],[XL,L0,ZL],[x0,L0,ZL]); k.set(0xe0ddd4); k.quad([x0,L1,ZL],[XL,L1,ZL],[XL,L1,z1],[x0,L1,z1]); k.set(P); k.box(x0+.0,L0,z1-1,x0+1,L1,z1,'yYxZ'); k.set(0x2f3a40); k.box(-3.4,L0,ZL,-2.3,h(176.95),ZL+.05,'z');
    k.push().move(x0,0,0).rotY(-PI/2); /* u nach Süden, z nach Westen */ const v0 = 3.3, v1 = 4.8, n = 14; k.set(0xd2cfc6); for (let s = 0; s < n; s++) k.box(v0,U,.0+s*.28,v1,L0-.02-s*.165,.28+s*.28,'zy'); k.set(P); for (const v of [v0-.12,v1]) { const T = [[v,U,0],[v,U,n*.28],[v,L0-n*.165+.1,n*.28],[v,L0+.1,0]]; k.face(T); k.face(T.slice().reverse()); const R = T.map(p => [p[0]+.12,p[1],p[2]]); k.face(R); k.face(R.slice().reverse()); k.quad(T[3],T[2],R[2],R[3]); k.quad(R[3],R[2],T[2],T[3]); if (!lite) { k.rod([v+.06,L0+.95,0],[v+.06,L0-n*.165+.95,n*.28],.025,4); if (hi) for (let s = 0; s <= n*2; s++) k.rod([v+.06,L0+.05-s*.0825,s*.14],[v+.06,L0+.95-s*.0825,s*.14],.011,3); } } k.pop(); }
  // weit überstehendes, flach geneigtes Walmdach
  const D = offsetPoly(F, .95), y = h(181.3); k.set(0xdcdad3); k.loft(F, E-.02, D, y-.1); k.set(0xc9c5ba); k.loft(D, y-.1, D, y+.05); k.set(0xb4573a, T.TILE); const R = [[-.05,-2.45],[.05,2.3]]; { const [A, B, C, G] = [D[0], D[1], D[2], D[3]].map(q => [q[0], y+.05, q[1]]), r = R.map(q => [q[0], h(184.8), q[1]]); const Z = [A,B,C,G], nah = p => p[2] < 0 ? r[0] : r[1]; for (let i = 0; i < 4; i++) { const a = Z[i], b = Z[(i+1)%4], p = nah(a), q = nah(b), L = p === q ? [a,b,p] : [a,b,q,p], n = (b[0]-a[0])*(p[2]-a[2])-(b[2]-a[2])*(p[0]-a[0]); k.face(n > 0 ? L.slice().reverse() : L); } if (hi) { k.set(0x9c4a32); k.rod(r[0], r[1], .1, 6); for (const q of Z) k.rod(q, nah(q), .09, 5); } }
  k.set(0x8a4a3a, T.BRICK); k.box(-1.25,h(184),1.6,-.6,h(185.75),2.35,'y'); k.set(0x6d6a64); k.box(-1.32,h(185.7),1.53,-.53,h(185.82),2.42); k.set(0x59636a); k.push().move(2.4,h(183.55),3.6); k.rotY(0); k.box(-.45,-.35,-.4,.45,.12,.4); k.pop();
})};

/* ---------- Kleines Haus Glückert, Alexandraweg 25 ---------- */
J.haus_glueckert = { ids:[], frei:1, c:[1202.3,-345.1], ang:.259, door:[0,-9.5], foot:[[-5.3,-6.4],[-1.6,-6.4],[-1.6,-7],[3.6,-7],[3.6,-6.4],[5.3,-6.4],[5.2,7.1],[-1.9,7.1],[-1.9,5.7],[-5.3,5.7]], build:stufen(function (k, hi, lite) {
  // Maße in m NHN: Umriss LoD2, Dachquerschnitt DOM1, Lage der Fenster am Stadtmodell gemessen
  const h = y => y-k.base, U = h(167.8), P = 0xe9e7e0, ME = [0xb4babb, T.SEAM], BL = [0x93a1ab, T.SEAM], DU = 0x37302f, HO = 0x7a5a42, E = h(179.05), F = this.foot;
  k.walls(F, (w, i, a, b) => { k.set(P); wandflaeche(k, w, U, E); k.set(0xcac6bb); k.box(0,U,0,w,h(171.4),.05,'z'); const lage = (u, y, W, H, c, r) => fenster(k, u-W/2, h(y), u+W/2, h(y+H), c, r);
    if (i === 0 || i === 8) return;
    if (a[1] < -6.9 && b[1] < -6.9) { // Straßenseite: großes doppeltes Atelierfenster in dunklem Holz
      k.set(DU); k.box(-.1,h(177.05),0,w+.1,h(177.3),.34,'z'); k.box(-.1,h(178.85),0,w+.1,h(179.1),.34,'z'); for (const u of [0, w/2-.13, w-.26]) k.box(u,h(177.3),0,u+.26,h(178.85),.26,'z'); fenster(k, .3, h(177.35), w/2-.18, h(178.8), 7, 5, .1); fenster(k, w/2+.18, h(177.35), w-.3, h(178.8), 7, 5, .1); lage(.7,173.3,.45,1.05,2,4); lage(w-.7,173.3,.45,1.05,2,4); return; }
    if (a[1] < -6 && b[1] < -6) { if (a[0] > 3) lage(w/2,176.9,.4,1.2,1,3); else { for (const u of [1.2,2.4]) lage(u,176.9,.35,1.2,1,3); k.set(0x5a4030); k.box(1.4,h(172),0,2.35,h(174.2),.06,'z'); k.set(0xb9b5aa); k.box(1.2,U,0,2.55,h(172),.9,'z'); } return; }
    if (a[0] > 5 && b[0] > 5) { const u = v => b[1] > a[1] ? v-a[1] : a[1]-v; for (const v of [-3.7,-.5]) { lage(u(v),177.2,1.4,.95,4,2); lage(u(v),173.4,1.4,1.2,4,3); } lage(u(4),173.4,1.1,1.3,3,3); lage(u(4),177.1,1.1,1,3,2); return; }
    if (a[0] < -5 && b[0] < -5) { const u = v => b[1] > a[1] ? v-a[1] : a[1]-v; lage(u(1),175.2,.75,.8,2,2); lage(u(-3.5),177.1,1.1,1,3,2); lage(u(-3.5),173.4,1.1,1.3,3,3); lage(u(3.6),177.1,1.1,1,3,2); return; }
    if (a[1] > 7 && b[1] > 7) { const u = x => a[0] < b[0] ? x-a[0] : a[0]-x; // Gartenseite
      for (const [x, W, c] of [[.55,.6,2],[1.55,1,3],[2.6,.6,2]]) { lage(x > 9 ? 0 : u(x),173.35,W,1.05,c,2); lage(u(x),174.55,W,.45,c,1); } for (const x of [.5,1.6,2.7]) lage(u(x),177.35,.75,1,2,2); k.set(0xcfccc3); k.box(u(-.1),h(176.95),0,u(3.2),h(177.1),.16,'z'); return; }
    if (a[1] > 5.5 && b[1] > 5.5) { const m = w/2; k.set(HO); lage(m,177,.65,1.15,2,3); k.set(0xd9b9a6); streifen(k, Array.from({ length:9 }, (_, q) => [w*q/8, h(178.35)+.42*sin(PI*q/8)]), .16, 0, .06); fenster(k, m-1.2, h(172.9), m+1.2, h(175.1), 5, 4); return; } });
  // Loggia aus Holz über dem Garten, Terrasse daneben
  k.set(0x8a7866); k.box(-5.3,h(172.45),5.7,-2,h(172.65),9.5); k.box(-5.35,h(175.85),5.7,-1.95,h(176.05),9.75); k.set(HO); for (const x of [-5.2,-3.65,-2.1]) k.box(x-.08,U,9.3,x+.08,h(175.85),9.46,'yY'); for (const y of [172.95,173.55]) k.box(-5.2,h(y),9.33,-2.1,h(y+.08),9.42); if (hi) for (let x = -5.1; x < -2.1; x += .22) k.box(x,h(172.65),9.35,x+.05,h(173.55),9.4,'yY'); k.set(0x6f5a4a); k.quad([-5.25,h(174.85),9.72],[-2,h(174.85),9.72],[-2,h(175.85),9.5],[-5.25,h(175.85),9.5]);
  k.set(0xb4aa99,T.RUBBLE); k.box(-1.9,U,7.1,5.1,h(172.55),9.8,'yYz'); k.set(0xb9b2a4,T.ASHLAR); k.flat([[-1.9,7.1],[5.1,7.1],[5.1,9.8],[-1.9,9.8]],h(172.56)); k.set(0x6b706e); if (!lite) { for (const y of [172.95,173.4]) k.box(-1.9,h(y),9.68,5.1,h(y+.05),9.73); for (let x = -1.85; x < 5.15; x += hi ? .35 : 1.4) k.box(x,h(172.55),9.68,x+.05,h(173.4),9.73,'yY'); }
  k.set(0x5e6d3c,T.GREEN); if (!lite) for (const [x,r] of [[-1.2,.45],[.6,.38],[2.6,.42],[4.4,.5]]) k.ball(x,h(172.8),9.4,r,hi ? 9 : 6);
  // flaches Blechdach nach Süden, gewölbtes Blechdach nach Norden
  k.set(0x8d979c); k.band(F, E-.16, E+.02, .3); k.set(...BL); k.box(-5.5,E+.02,.9,5.45,E+.12,5.8,'y'); k.box(-2.1,E+.02,5.8,5.45,E+.11,7.3,'y'); k.set(0x8d979c); k.box(-1.1,E+.1,5.3,1.9,h(180.05),6.7,'y'); k.set(...BL); k.box(-1.2,h(180.03),5.2,2,h(180.14),6.8);
  const S = [[-6.15,179.3],[-6.05,180.5],[-5.75,181.35],[-5.3,181.9],[-4.7,182.2],[-4,182.45],[-3,182.65],[-2,182.55],[-1,182.25],[-.1,181.8],[.6,181.1],[1.1,180.2],[1.35,179.1]].map(q => [q[0], h(q[1])]), L = hi ? S : S.filter((_, i) => i%2 === 0), X = 5.05;
  k.set(...ME); for (let i = 0; i+1 < L.length; i++) k.quad([X,L[i][1],L[i][0]],[-X,L[i][1],L[i][0]],[-X,L[i+1][1],L[i+1][0]],[X,L[i+1][1],L[i+1][0]]);
  for (const s of [-1,1]) { k.push().move(s*X,0,0).rotY(-PI/2); k.set(P); k.shape(L.map(q => [q[0], q[1]]), -.15, .15); k.set(0xeef0ef); streifen(k, L.map(q => [q[0], q[1]+.05]), .2, -.24, .24); k.pop(); }
  // Straßenseite des Dachs: weiße Mitte mit Fenster, Tür, Fenster und leicht gewölbter Kante, daneben dunkle Blechfelder, Balkon mit weißem Gitter (Fotos Commons, DOM1)
  { const zp = y => { for (let i = 0; i+1 < S.length; i++) if (y <= S[i+1][1]) { const t = (y-S[i][1])/(S[i+1][1]-S[i][1]); return S[i][0]+t*(S[i+1][0]-S[i][0]); } return -5.3; };
    for (const e of [-1,1]) for (let i = 0; i < 3; i++) { const y0 = h(179.95)+i*.55, y1 = y0+.55, a = min(e*2.75,e*4.75), b = max(e*2.75,e*4.75); k.set(0x57544c, T.SEAM); k.quad([b,y0,zp(y0)-.07],[a,y0,zp(y0)-.07],[a,y1,zp(y1)-.07],[b,y1,zp(y1)-.07]); }
    k.set(P); k.quad([5.05,E,-6.22],[-5.05,E,-6.22],[-5.05,h(179.92),-6.2],[5.05,h(179.92),-6.2]); }
  k.wall([5.3,-6.05],[-5.3,-6.05], w => { const c = w/2, O = Array.from({ length:hi ? 11 : 5 }, (_, i, L_, t = i/(hi ? 10 : 4)) => [c-2.65+5.3*t, h(181.45)+.28*sin(PI*t)]); k.set(P); k.shape([[c-2.65,E],[c+2.65,E],...O.slice().reverse()], -1.2, .2); k.set(0xc9ccca); streifen(k, O, .1, -1.6, .42); for (const e of [-1,1]) fenster(k, c+e*1.4-.42, h(180.05), c+e*1.4+.42, h(181), 4, 4, .25); k.set(0xe9e7df); k.box(c-.45,h(179.2),.2,c+.45,h(181.1),.25,'z'); fenster(k, c-.33, h(180.2), c+.33, h(180.98), 3, 2, .28);
    if (!lite) { k.set(0xeceae3); k.box(c-3.2,h(180.0),1.3,c+3.2,h(180.04),1.34); for (const u of [c-3.18,c-1.4,c-.5,c+.5,c+1.4,c+3.16]) k.box(u,h(179.2),1.3,u+.03,h(180),1.33); if (hi) for (let u = c-.47; u < c+.47; u += .1) k.box(u,h(179.2),1.31,u+.015,h(180),1.325,'yY'); k.box(c-3.2,h(179.1),.2,c+3.2,h(179.18),1.36); if (hi) for (let u = c-3.2; u < c+3.2; u += .16) k.box(u,h(178.95),1.32,u+.07,h(179.32),1.44,'yY'); } });
  // Karyatiden aus dunklem Holz an den Enden des Atelierfensters, vereinfacht
  if (hi) k.wall([3.6,-7],[-1.6,-7], w => { k.set(DU); for (const u of [.13,w-.13]) k.lathe(u,.28,[[.13,h(177.3)],[.1,h(177.55)],[.14,h(177.95)],[.09,h(178.2)],[.13,h(178.42)],[.05,h(178.55)],[.085,h(178.68)],[.03,h(178.82)]],lite ? 6 : 10); });
  k.set(0xc9ccca); k.box(.55,h(182.4),-3.1,1.05,h(183.6),-2.6,'y');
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
  const st = [0x7b6458, T.ASHLAR, 5, 2], BA = 0xa99d8c, HO = 0x86705f, o = { facet:true, a0:PI/8, a1:PI/8+PI*2 }, L = P => k.lathe(0, 0, P, hi ? 8 : 16, o);
  k.set(...st); L([[4.55,-.5],[4.5,8.1]]); L([[4.4,8.5],[4.35,13.1]]); L([[4.25,13.5],[4.2,16.6]]); k.set(BA); L([[4.5,8.0],[4.72,8.1],[4.72,8.5],[4.4,8.6]]); L([[4.35,13.0],[4.58,13.1],[4.58,13.5],[4.25,13.6]]);
  k.set(HO, T.SEAM); L([[4.25,16.2],[5.35,16.9]]); L([[5.35,16.9],[5.35,18.3]]); L([[5.25,18.4],[5.25,21.7]]); if (!lite) { k.set(0x6f5c4e); L([[5.3,18.25],[5.45,18.3],[5.45,18.45],[5.25,18.5]]); } k.set(0x6b7069, T.SEAM); L([[6.25,21.4],[0,23.5]]); k.set(0x56685f); L([[6.25,21.32],[6.32,21.36],[6.25,21.52]]); k.set(0x4a423b); L([[5.3,21.5],[6.25,21.38]]);
  for (let i = 0; i < 8; i++) { k.push().rotY(i*PI/4); const a = 4.5*cos(PI/8), b = 5.25*cos(PI/8); k.push().move(0,0,a); if (!(i%2)) for (const y of [i ? 1.2 : 5.4, 5.4, 10.3]) { k.set(0x93594c); if (hi) { k.push().move(0,0,-.12); k.opening(0, y, .8, 1.7, { arch:1, d:.02, fr:{ c:0x93594c, w:.18, t:.1 }, cols:2, rows:4 }); k.pop(); } else { k.set(0xe0d8c8, T.WIN, 2, 4, 90); k.quad([-.4,y,.03],[.4,y,.03],[.4,y+1.7,.03],[-.4,y+1.7,.03],[[0,0],[1,0],[1,1],[0,1]]); } } k.pop(); k.push().move(0,0,b); if (!(i%2)) { k.set(0x725e4f); k.box(-.7,18.9,0,.7,20.6,.05,'z'); k.set(0xb39a80, T.WIN, 2, 2, 40); k.quad([-.55,19,.07],[.55,19,.07],[.55,20.4,.07],[-.55,20.4,.07],[[0,0],[1,0],[1,1],[0,1]]); } k.pop();
    if (hi) { k.set(0x8a584a); for (const x of [-1.2,-.4,.4,1.2]) k.box(x-.13,15.2,a-.35,x+.13,15.6,a-.05); k.set(0x6b4a34); for (const x of [-1.4,0,1.4]) k.rod([x,15.0,a-.3],[x*1.15,16.9,b+.05],.07,4); } k.pop(); }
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
  const P = 0xc0ad8c, S = 0x9c7567, LA = 0x7c8576, AB = 0x5e4e46, DA = [0x874c3c, T.TILE], E = 10.1, G = 14.6;
  const treppe = (c, hw, y0, y1, m) => { const L = [[c-hw,y0]], s = hw/(m+.5), h = (y1-y0)/m; for (let i = 0; i < m; i++) { L.push([c-hw+i*s, y0+(i+1)*h]); L.push([c-hw+(i+1)*s, y0+(i+1)*h]); } const R = L.map(q => [2*c-q[0], q[1]]).reverse(); return [...L, ...R]; };
  const wand = (a, b, giebel) => k.wall(a, b, w => { k.set(P); wandflaeche(k, w, 0, E); const F = (u, y, W, H, c, r, l) => { if (l) { k.set(LA); for (const e of [-1, 1]) k.box(u+e*(W/2+.36)-.2, y-.02, 0, u+e*(W/2+.36)+.2, y+H+.02, .1, 'z'); } k.set(S); k.box(u-W/2-.16,y-.2,0,u+W/2+.16,y+H+.16,.07,'z'); fenster(k, u-W/2, y, u+W/2, y+H, c, r, .11); }; if (giebel > 0) { const T2 = treppe(w/2, w/2, E, G, 5); k.set(P); k.shape(T2, -.32, .02); if (!lite) { k.set(AB); for (let i = 1; i+1 < T2.length; i++) { const p = T2[i], q = T2[i+1]; if (Math.abs(p[1]-q[1]) < .01) k.box(min(p[0], q[0])-.05,p[1],-.38,max(p[0], q[0])+.05,p[1]+.09,.08); } } F(w/2, 11, .8, 1.4, 2, 3); } if (giebel >= 0) { F(w/2, 7.4, 1.0, 1.9, 2, 4, 1); if (giebel < 2) { F(w*.3, 2.6, .8, 1.5, 2, 3, 1); F(w*.72, 2.6, .8, 1.5, 2, 3, 1); } k.set(0xcdbd9f); if (!lite) k.box(0, 6.62, 0, w, 6.95, .04, 'z'); } k.set(S); if (!lite) k.box(0,4.95,0,w,5.1,.06,'z'); });
  wand([-2.6,2.45],[2.6,2.45], 1); wand([2.6,-2.45],[-2.6,-2.45], 2); wand([-2.6,-2.45],[-2.6,2.45], 0); wand([2.6,2.45],[2.6,-2.45], -1); k.set(...DA); k.roof(-2.6,-2.2,2.6,2.2, E, 3.9, { ax:'z', hip:0, ov:.0 });
  // Treppenturm nach Osten und Anbau nach Norden
  k.set(P); k.prism(rect(2.5,-1.1,4.7,1.7), 0, 10.2, false); k.set(...DA); k.roof(2.0,-1.1,4.7,1.7, 10.2, 2.6, { ax:'x', hip:0, ov:.15, gable:[[192,173,140],[0,0,0,0]] }); k.wall([4.7,1.7],[4.7,-1.1], w => { fenster(k, w/2-.4, 6, w/2+.4, 7.4, 2, 3); fenster(k, w/2-.4, 2, w/2+.4, 3.4, 2, 3); });
  k.set(P); k.prism(rect(-1.9,-7.4,4.4,-2.4), 0, 4.8, false); k.set(...DA); k.roof(-1.9,-7.4,4.4,-2.4, 4.8, 2, { ax:'z', hip:0, ov:.25, gable:[[192,173,140],[0,0,0,0]] }); k.wall([4.4,-7.4],[-1.9,-7.4], w => { for (const u of [1.4,3.15,4.9]) fenster(k, u-.45, 1.2, u+.45, 2.8, 2, 3); }); k.wall([-1.9,-7.4],[-1.9,-2.4], () => { fenster(k, 1, 1.2, 2, 2.8, 2, 3); fenster(k, 3, 1.2, 4, 2.8, 2, 3); });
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
  const ST = [0xa3845a, T.BRICK], WE = 0xece9df, DU = 0x35383a, cz = 3.57, R = 4.93;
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
  const ST = [0xa18157, T.BRICK], WE = 0xe6dcb8, W = 1.75, H = 35.2, Y0 = 24.4, Y1 = 27.2;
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
  // Achsen und Höhen am amtlichen 3D Modell abgelesen, Pilaster, Gesimse und Portal vereinfacht. Die Fenster der weißen Aufstockung stehen in den Hausdaten (werkstatt/fassaden_west, R016)
  const G = 0xecd486, G2 = 0xf1dd9c, SO = [0xb26a50, T.ASHLAR, 11, 5], o = q => [q[0]+680, q[1]+130], KH = 13.9, NF = lite ? 0 : 1, F = { c:G2, w:.22, t:.12 };
  const flaeche = (a, b, n, mitte, z = .3) => k.wall(o(a), o(b), w => { k.push().move(0,0,z);
    k.set(...SO); k.box(0,-.8,-z,w,2.3,.14); k.set(G2); k.box(0,2.3,-z,w,2.5,.2);
    const us = Array.from({ length:n }, (_, i) => w*(i+.5)/n);
    k.set(G, lite ? T.PLAIN : T.ASHLAR, 60, 5.5); k.facade(w, 2.5, 7.2, [{ y:3.8, h:2.4, w:1.45, us, arch:1, cols:2, rows:4, wc:0x5b5f60, fr:F, d:.28 }]);
    k.set(G2); k.box(0,7.2,-.2,w,7.55,.26,'z'); k.set(G); k.facade(w, 7.55, KH-.7, [mitte ? { y:9.2, h:2.8, w:1.5, us, arch:1, cols:2, rows:4, wc:0x5b5f60, fr:F, d:.28 } : { y:9.2, h:2.2, w:1.3, us, arch:0, cols:2, rows:4, wc:0x5b5f60, fr:F, ped:1, pedH:.42, d:.28 }]);
    if (NF) for (const u of us) { k.set(G2); k.box(u-.9,8.05,0,u+.9,8.2,.16,'z'); if (hi) for (let q = -3; q <= 3; q++) k.box(u+q*.22-.06,8.2,0,u+q*.22+.06,8.8,.12,'z'); k.box(u-.9,8.8,0,u+.9,8.94,.2,'z'); }
    if (mitte && NF) for (let i = 0; i <= n; i++) { const u = max(.3, min(w-.3, w*i/n)); k.set(G2); k.box(u-.24,2.5,0,u+.24,7.1,.24,'z'); k.box(u-.22,7.6,0,u+.22,KH-.75,.26,'z'); k.box(u-.3,KH-1.0,0,u+.3,KH-.7,.34,'z'); }
    k.set(G2); k.box(0,KH-.7,-z,w,KH-.42,.18); k.box(-.05,KH-.2,-z,w+.05,KH,.72); if (hi) { k.set(G); for (let u = .25; u < w; u += .5) k.box(u-.1,KH-.42,0,u+.1,KH-.2,.55,'z'); } else { k.set(0xc9b06a); k.box(0,KH-.42,-z,w,KH-.2,.4); }
    if (NF) for (const u of [.32, w-.32]) { k.set(G2); k.box(u-.32,2.5,-z,u+.32,KH-.7,.1,'z'); } k.pop(); });
  flaeche([-693.1,-165],[-689.4,-148.2],6,0); flaeche([-689.7,-148.0],[-687.7,-138.8],3,1); flaeche([-687.5,-138.8],[-684.0,-121.8],6,0);
  flaeche([-673.0,-114.8],[-659.0,-117.9],5,0); flaeche([-659.0,-117.7],[-649.8,-119.6],3,1); flaeche([-649.9,-119.8],[-636.0,-122.8],5,0);
  for (const [a, b] of [[[-684.0,-121.8],[-682.7,-119.8]], [[-675.5,-115.0],[-672.9,-114.8]]]) k.wall(o(a), o(b), w => { k.set(...SO); k.box(0,-.8,-.3,w,2.3,.3); k.set(G); k.box(0,2.3,-.3,w,KH-.3,.24); });   // schmale Wandstücke neben dem Portal
  // Portal an der Ecke: Rundbogentor, darüber ein Rundbogenfenster, links und rechts je zwei Säulen übereinander
  k.wall(o([-682.8,-119.9]), o([-675.4,-115.0]), w => { const z = 1.35, m = w/2; k.push().move(0,0,z);
    k.set(...SO); k.box(0,-.8,-z,m-1.35,2.3,.14); k.box(m+1.35,-.8,-z,w,2.3,.14);
    k.set(G, lite ? T.PLAIN : T.ASHLAR, 60, 5.5); k.box(0,-.8,-z,.3,KH-.7,.02); k.box(w-.3,-.8,-z,w,KH-.7,.02);
    k.facade(w, -.8, 7.2, [{ y:.15, h:5.6, w:2.1, us:[m], arch:1, cols:2, rows:5, wc:0x4a3426, fr:{ ...F, w:.3 }, sill:0, d:.26 }]);
    k.set(G); k.facade(w, 7.55, KH-.7, [{ y:8.9, h:3.2, w:1.6, us:[m], arch:1, cols:2, rows:4, wc:0x5b5f60, fr:{ ...F, w:.3 }, d:.26 }]);
    k.set(G2); k.box(-.1,7.2,-z,w+.1,7.55,.26); k.box(-.1,KH-.7,-z,w+.1,KH-.42,.2); k.box(-.1,KH-.42,-z,w+.1,KH-.2,.4); k.box(-.25,KH-.2,-z,w+.25,KH+.06,.72);
    for (const u of [1.7, 7.35]) { k.set(...SO); k.box(u-.85,-.8,0,u+.85,2.3,1.5); k.set(G2); k.box(u-.6,2.3,0,u+.6,KH-.7,.62); k.column(u,.66,2.3,6.7,.74); k.box(u-.85,6.7,0,u+.85,7.2,1.42); k.box(u-.92,7.2,0,u+.92,7.55,1.55); k.box(u-.85,7.55,0,u+.85,8.7,1.45); k.column(u,.66,8.7,KH-.95,.7); k.box(u-.85,KH-.95,0,u+.85,KH-.2,1.42); k.box(u-.95,KH-.2,0,u+.95,KH+.06,1.65); }
    k.pop(); });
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
J.paedagog = { ids:[], c:[443,234], ang:0, door:[0,8], foot:[[-10,-7],[-1.5,-9.9],[3.8,-9.8],[11,-4.6],[9.8,5.8],[-11.4,3.5]], build:stufen(function (k, hi, lite) {
  const C = [443,234], S = 0xa57f63, W = 0xf3f1ea, B = .2; for (const [a, b, c, hw] of [[[439.4,227.8],[433.0,227.0],3.2,3.3],[[453.9,229.4],[446.6,228.6],3.4,3.6],[[446.0,239.1],[452.8,239.8],3.4,3.5],[[431.6,237.5],[438.1,238.2],3.2,3.35]]) vorsatz(k, C, a, b, .1, w => { schweifgiebel(k, c, hw, 15.1, 5.7, W, S, -.45, 0, lite); k.set(S); k.box(0,14.9,-.1,w,15.15,.16); k.box(c-.62,16.1,0,c+.62,17.5,.06,'z'); fenster(k, c-.48, 16.22, c+.48, 17.38, 2, 3, .08); });
  // Treppenturm: Lage und Höhen DOM1 (Haube bis 176,4 m), Aufbau nach Foto Aidexxx und Vorlage
  { const h = y => y-k.base, X = 444.35-C[0], Z = 226.7-C[1], A = PI/8, n = 8, P = r => Array.from({ length:n }, (_, i) => [X+r*cos(A+i*PI/4), Z+r*sin(A+i*PI/4)]), SCH = [0x4a5056, T.SLATE, 6, 3], SA = 0x9b7a62, yS = h(167.7), yT = h(170.9);
    k.set(W); mantel(k, P(2.65), -1.4, P(2.65), yS); k.set(...SCH); mantel(k, P(2.66), yS-.25, P(2.8), yS); mantel(k, P(2.8), yS, P(2.8), yT);
    k.set(...SCH); const H = [[3.05,yT-.12],[2.6,h(172.0)],[1.95,h(173.3)],[1.25,h(174.5)],[.8,h(175.4)],[.62,h(175.9)]]; for (let i = 0; i+1 < H.length; i++) mantel(k, P(H[i][0]), H[i][1], P(H[i+1][0]), H[i+1][1]); k.set(0x3f4448); mantel(k, P(2.8), yT-.12, P(3.05), yT-.12);
    k.set(0x5b5f5e); mantel(k, P(.72), h(175.9), P(.72), h(176.05)); k.face(P(.72).map(q => [q[0],h(176.05),q[1]]).reverse()); if (!lite) for (const q of P(.52)) k.rod([q[0],h(176.05),q[1]], [q[0],h(177.05),q[1]], .06, 4); k.set(0x2f3437); mantel(k, P(.4), h(176.05), P(.4), h(177.05));
    k.set(...SCH); mantel(k, P(.8), h(177.0), P(.55), h(177.4)); mantel(k, P(.55), h(177.4), P(.05), h(177.95)); k.set(0xb79a55); k.rod([X,h(177.9),Z], [X,h(179.9),Z], .035, 5); k.ball(X, h(178.25), Z, .17, 8); k.box(X-.1,h(179.35),Z-.015,X+.5,h(179.7),Z+.015);
    // Fenster mit Sandsteingewänden auf den freien Seiten, versetzt wie die Treppe
    for (let i = 0; i < n; i++) { const a = A+i*PI/4+PI/8, m = 2.65*cos(PI/8), sz = sin(a); if (sz > .3) continue; k.push().move(X+cos(a)*m, 0, Z+sin(a)*m).rotY(PI/2-a); const F = (y, w, H, z) => { k.set(SA); k.box(-w/2-.17,y-.17,0,w/2+.17,y+H+.17,z+.05,'zyYxX'); fenster(k, -w/2, y, w/2, y+H, 1, 3, z+.08); };
      if (i%2) for (const y of [149.9, 153.6, 157.3, 161.0, 164.8]) F(h(y), .7, 1.3, 0); F(h(168.8), .55, .95, .14); if (sz < -.9) { k.set(SA); k.box(-.85,-.6,0,.85,2.45,.12,'zyYxX'); k.set(0x4a3a2c); k.box(-.6,-.3,.1,.6,2.2,.15,'z'); } k.pop(); }
    // Gauben auf der Südseite des Mittelbaus
    for (const [u, v] of [[-3.0,3.1],[-.8,3.35],[1.4,3.6]]) { const y = h(163.9), b = .55, e = 1.15; k.push().move(u,0,v).rotY(-.11); k.set(...SCH); k.box(-b,y-.6,-2.2,b,y+e,0,'yY'); k.set(0xe6e2d8); k.box(-b+.08,y,0,b-.08,y+e-.05,.03,'z'); fenster(k, -b+.16, y+.08, b-.16, y+e-.12, 2, 2, .06); k.set(...SCH); k.face([[-b,y+e,.02],[b,y+e,.02],[0,y+e+.85,.02]]); k.quad([-b-.12,y+e-.12,.15],[0,y+e+.95,.15],[0,y+e+.95,-2.6],[-b-.12,y+e-.12,-2.2].map(q => q)); k.quad([0,y+e+.95,.15],[b+.12,y+e-.12,.15],[b+.12,y+e-.12,-2.2],[0,y+e+.95,-2.6]); k.pop(); }
  }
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
  const C = [-395,312], B = 0xe9e6de; // Sockel zur Straße steht als neckar_fitness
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
  const C = [-1679.5,2470.8], P = [[-2.3,-2],[-1.8,-2],[-1.7,-1.7],[.7,-2.3],[.6,-2.6],[1.2,-2.7],[1,-.2],[2.3,2],[-1.2,2.8],[-1.3,2.3],[-1.3,.3],[-2.2,-1.8]], H = [35,35,35,35,35,35,33.4,34.3,34.3,34.2,33.4,34.9], W = 0xf0ede8, TC = 0xb08b80;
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
  for (const [a, b] of [[[-1680.9,2493.1],[-1684.7,2493.9]],[[-1679.5,2496.9],[-1680.5,2493.0]]]) vorsatz(k, C, a, b, .05, w => { k.set(0x8f685c, T.BRICK); k.quad([0,-.6,0],[w,-.6,0],[w,4.75,0],[0,4.75,0]); k.set(0x9fc9bb); k.box(-.1,4.75,-.1,w+.1,5.25,.12); });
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
J.martinsturm = { ids:[], c:[710.4,-796.4], ang:0, door:[-3.4,0], foot:[[-2.7,-2.7],[2,-3.5],[3,2.6],[-1.9,3.3]], build:stufen(function (k, hi, lite) {
  const S = 0x9a7466, P = 0xb5a494, X = 2.5, Z = 3.1, D = 0x2c2a2a, Y0 = 22.6, Y1 = 29.7;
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
  k.push().move(0,0,.05); const Y = 22.35, a = 6.4, b = 8.6; k.set(K, T.BRICK); k.quad([0,-.9,0],[14.32,-.9,0],[14.32,Y,0],[0,Y,0]); k.set(0x8b9697); k.quad([a,P,.02],[b,P,.02],[b,Y-.3,.02],[a,Y-.3,.02]); k.set(0x4d5d6b); k.quad([a,P,.04],[b,P,.04],[b,3.75,.04],[a,3.75,.04]); if (!lite) { k.set(0x6b7a87); for (let y = P+.2; y < 3.65; y += .2) k.quad([a,y,.05],[b,y,.05],[b,y+.08,.06],[a,y+.08,.06]); }
  for (let i = 0; i < 6; i++) { const y = 3.9+i*3.26; k.set(0xc9cfd0); k.quad([a,y-.06,.04],[b,y-.06,.04],[b,y+1.06,.04],[a,y+1.06,.04]); k.set(0x55707e, T.WIN, 2, 1, 60); k.quad([a+.07,y,.06],[b-.07,y,.06],[b-.07,y+1,.06],[a+.07,y+1,.06]); }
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
  // Nordgiebel: Treppenhausstreifen mit sechs Fenstern in der Mitte, Lage nach dem Stadtmodell
  vorsatz(k, C, [463.6,-135.2], [449.5,-132.5], .06, w => { k.set(KL, T.BRICK); k.quad([0,-.6,0],[w,-.6,0],[w,22.75,0],[0,22.75,0]); const a = w/2-1.05, b = w/2+1.05; k.set(0x8b9697); k.quad([a,1,.02],[b,1,.02],[b,22.4,.02],[a,22.4,.02]); for (let i = 0; i < 6; i++) { const y = 4.4+i*3.24; k.set(0x55707e, T.WIN, 2, 1, 60); k.quad([a+.1,y,.04],[b-.1,y,.04],[b-.1,y+1,.04],[a+.1,y+1,.04]); } });
  // flacher Bau: zwei Geschosse, Fensterbänder zwischen gelbem Klinker, dunkle Dachkante
  const flach = (a, b, H, zu) => vorsatz(k, C, a, b, .06, w => { const n = Math.max(2, Math.round((w-1.2)/1.8)); k.set(KL, T.BRICK); k.quad([0,1.8,0],[w,1.8,0],[w,H,0],[0,H,0]); if (!zu) for (const y of [H-6.1,H-2.7]) { k.set(0xd8dad6); k.quad([.55,y-.08,.02],[w-.55,y-.08,.02],[w-.55,y+1.9,.02],[.55,y+1.9,.02]); k.set(0x475a62, T.WIN, n, 1, 60); k.quad([.6,y,.04],[w-.6,y,.04],[w-.6,y+1.82,.04],[.6,y+1.82,.04]); } k.set(0x2c3440); k.box(0,H-.65,-.1,w,H+.1,.22,'z'); if (!zu) k.quad([0,H-3.4,.03],[w,H-3.4,.03],[w,H-3.1,.03],[0,H-3.1,.03]); });
  flach([496.6,-70.7], [533.5,-77.8], 10.2); flach([489.2,-68.8], [496.7,-70.2], 10.2, 1); flach([484.5,-93.1], [489.2,-68.8], 10.2);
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

/* ---------- Altes Landgericht, Mathildenplatz 13 (Stephan Braden und Eduard Köhler, 1872 bis 1874) ----------
   Umriss und Dach aus LoD2 und DOM1, alle vier Seiten nach Fotos auf Wikimedia Commons (2015), Hofseiten und Fahnenmasten geschätzt.
   x nach Osten, z zum Platz, gedreht um .2145 */
J.landgericht = { ids:[], c:[-72.9,-323.3], ang:.2145, door:[1.86,20.6], frei:1, foot:[[-23.5,19],[-23.5,-15],[-4,-17.6],[7.7,-17.6],[27,-15],[27,19]], build:stufen(function (k, hi, lite) {
  const R = 0x957263, R2 = 0x805f51, AT = 0xa88f82, W = 0xe9e7e1, E = 155 - k.base, DA = [0x59616a, T.SLATE], wc = 0xeceae4, G1 = 6.45, G2 = 9.9;
  const q = (a, b, c, d, z) => k.quad([a,c,z],[b,c,z],[b,d,z],[a,d,z]);
  const q2 = (a, b, c, d, z) => k.quad([a,c,z],[b,c,z],[b,d,z],[a,d,z],[[0,0],[1,0],[1,1],[0,1]]);
  // Pfeiler mit Sockel und Kapitell
  const pfeiler = (u, b, t) => { k.set(R); k.box(u-b/2, 5.95, 0, u+b/2, 13.15, t, 'zyY'); if (lite) return; k.set(R2); k.box(u-b/2-.07, 5.95, 0, u+b/2+.07, 6.35, t+.07, 'z'); k.box(u-b/2-.06, 12.55, 0, u+b/2+.06, 12.72, t+.06, 'z'); k.box(u-b/2-.12, 12.95, 0, u+b/2+.12, 13.15, t+.12, 'z'); if (hi) for (const s of [-1,0,1]) k.box(u+s*b*.33-b*.1, 12.72, t, u+s*b*.33+b*.1, 12.98, t+.1, 'z'); };
  // art: e Eckbau, r Rücklage, m Mittelbau zum Platz, n Mittelbau nach Norden
  const front = (w, art, us, o = {}) => { const ris = art !== 'r', b = art === 'n' ? 1.45 : 1.2, mitte = art === 'm';
    k.set(R, T.ASHLAR, 9, 4); k.facade(w, -1.2, 1.35, mitte ? [] : [{ y:.45, h:.38, w:.6, us:us.flatMap(u => [u-.45,u+.45]).filter(u => !o.tor || abs(u-us[1]) > 1.4), cols:1, rows:1, d:.2, wc:0x3a3230 }]);
    k.facade(w, 1.35, 5.1, mitte ? [] : [{ y:2.05, h:art === 'n' ? 2.75 : 2.4, w:b, us:o.tor ? [us[0],us[2]] : us, arch:o.eckig ? 0 : 1, cols:2, rows:4, d:.28, wc, fr:lite ? null : { c:o.eckig ? 0x6d5a50 : R2, w:.24, t:.06 } }]);
    if (mitte || o.tor) { const T_ = mitte ? us : [us[1]], bt = mitte ? 1.65 : 1.8, h = mitte ? 4.0 : 3.8; for (const u of T_) { const P = k.archPts(u, .12, bt, h, 1, hi ? 14 : 6), V = [[u-bt/2,.12],[u+bt/2,.12],...[...P].reverse()]; k.set(0x2b201c); k.face(V.map(p => [p[0],p[1],.03])); if (!lite) { const O = k.archPts(u, .12, bt+.6, h+.3, 1, 14), n = P.length; k.set(R2); if (hi) for (let i = 0; i+1 < n; i++) { k.quad([P[i][0],P[i][1],.14],[P[i+1][0],P[i+1][1],.14],[O[i+1][0],O[i+1][1],.14],[O[i][0],O[i][1],.14]); k.quad([O[i][0],O[i][1],.14],[O[i+1][0],O[i+1][1],.14],[O[i+1][0],O[i+1][1],0],[O[i][0],O[i][1],0]); } for (const s of [-1,1]) k.box(u+s*(bt/2+.15)-.15, -.3, 0, u+s*(bt/2+.15)+.15, h+.12-bt/2, .14, 'z');
      k.set(0x4a352b); for (const s of [-1,1]) { k.box(u+s*bt/4-bt/4+.1, .2, .03, u+s*bt/4+bt/4-.1, 1.0, .07, 'z'); } k.set(0x6f7f86, T.WIN, 3, 5, 90); for (const s of [-1,1]) q2(u+s*bt/4-bt/4+.12, u+s*bt/4+bt/4-.12, 1.15, 3.0, .05); } }
      if (mitte) { k.set(R2, T.ASHLAR, 14, 2); for (let i = 0; i < 2; i++) k.box(us[0]-1.6, -1, 0, us[2]+1.6, .12-i*.16, .5+i*.4, 'zY'); } }
    if (!lite) { k.set(R2); for (let i = 0; i < 3; i++) for (const [a, c] of mitte ? [[0,us[0]-1.3],[us[2]+1.3,w]] : o.tor ? [[0,us[1]-1.2],[us[1]+1.2,w]] : [[0,w]]) k.box(a, 1.33+i*.2, 0, c, 1.47+i*.2, .07, 'z'); }
    k.set(R2); k.box(ris ? -.1 : 0, 5.1, 0, ris ? w+.1 : w, 5.3, .12, 'z'); k.set(R); k.box(ris ? -.2 : 0, 5.3, 0, ris ? w+.2 : w, 5.55, .26, 'z'); k.quad([0,5.1,0],[w,5.1,0],[w,5.95,0],[0,5.95,0]); if (hi) { k.set(R2); for (let u = .15; u < w; u += .3) k.box(u-.07, 5.2, .1, u+.07, 5.3, .2, 'zyY'); }
    // zwei Hauptgeschosse
    const rot = art === 'n'; k.set(rot ? R : W, rot ? T.ASHLAR : T.PLAIN, 9, 4); k.facade(w, 5.95, 13.15, [{ y:G1, h:2.15, w:b, us, cols:2, rows:4, d:.24, wc }, { y:G2, h:2.1, w:b, us, cols:2, rows:4, d:.24, wc }]);
    if (rot) { k.set(W); for (const u of us) { const c = b/2+.36; for (const [a, e, y0, y1] of [[u-c-.12,u-c+.12,G2-.5,12.5],[u+c-.12,u+c+.12,G2-.5,12.5],[u-c,u+c,G2+2.5,12.6]]) q(a, e, y0, y1, .02); } }
    for (const u of us) for (const [y, h] of [[G1,2.15],[G2,2.1]]) { const f = .26; k.set(R); if (lite) { q(u-b/2-f, u+b/2+f, y-.2, y+h+f, .015); continue; } for (const s of [-1,1]) k.box(u+s*(b/2+f/2)-f/2, y, 0, u+s*(b/2+f/2)+f/2, y+h, .08, 'z'); k.box(u-b/2-f, y+h, 0, u+b/2+f, y+h+f, .08, 'z'); const oben = y === G2; if (!oben || ris) { k.set(R2); k.box(u-b/2-f-.12, y+h+f, 0, u+b/2+f+.12, y+h+f+.14, .22, 'z'); }
      if (oben && ris && art !== 'n') { k.set(R2); k.box(u-b/2-f-.1, y-.2, 0, u+b/2+f+.1, y, .22, 'z'); if (hi) for (const s of [-1,1]) k.box(u+s*(b/2+.05)-.09, y-.48, 0, u+s*(b/2+.05)+.09, y-.2, .15, 'z'); } if (art === 'n' && oben && hi) { k.set(0x2c2f31); for (let i = 0; i <= 8; i++) k.box(u-b/2+i*b/8-.015, y, .1, u-b/2+i*b/8+.015, y+.5, .13, 'yY'); k.box(u-b/2, y+.48, .09, u+b/2, y+.52, .14); } }
    k.set(R2); k.box(0, 5.95, 0, w, 6.3, .07, 'z'); if (!ris) k.box(0, G2-.2, 0, w, G2, .1, 'z');
    if (ris) { const e = .95; pfeiler(e/2+.02, e, .26); pfeiler(w-e/2-.02, e, .26); if (o.zw || mitte || art === 'n') for (const i of [0,1]) pfeiler((us[i]+us[i+1])/2, art === 'n' ? .5 : .42, .16); }
    // Hauptgesims, Attikageschoss mit kleinen Fensterpaaren
    k.set(R2); if (ris) { k.box(-.3, 13.15, 0, w+.3, 13.5, .32, 'z'); if (hi) for (let u = .2; u < w; u += .42) k.box(u-.1, 13.5, .1, u+.1, 13.72, .5, 'zY'); k.set(R); k.box(-.1, 13.5, 0, w+.1, 13.75, .2, 'z'); k.box(-.62, 13.75, 0, w+.62, 14.02, .64, 'z'); } else { k.box(0, 13.15, 0, w, 13.35, .14, 'z'); k.set(R); k.quad([0,13.35,.03],[w,13.35,.03],[w,13.9,.03],[0,13.9,.03]); k.set(R2); k.box(0, 13.85, 0, w, 14.02, .24, 'z'); }
    const kl = us.flatMap(u => [u-.62, u+.62]); k.set(AT, T.ASHLAR, 10, 5); k.quad([0,13.15,0],[w,13.15,0],[w,13.9,0],[0,13.9,0]); k.facade(w, 13.9, E, [{ y:14.35, h:.95, w:.74, us:kl, cols:2, rows:1, d:.16, wc }]); };
  const ax = (a, b, n) => Array.from({ length:n }, (_, i) => a+(b-a)*(i+.5)/n), drei = (w, s) => [w/2-s, w/2, w/2+s], P = [[-23.5,18.97],[-13.17,18.97],[-13.17,18.2],[-4.1,18.2],[-4.1,19.2],[7.8,19.2],[7.8,18.2],[16.9,18.2],[16.9,18.97],[27.05,18.97],[27.05,8],[26.25,8],[26.25,-4.05],[27.05,-4.05],[27.05,-15.08],[17,-15.08],[17,-14.4],[7.7,-14.4],[7.7,-17.6],[-4.05,-17.6],[-4.05,-14.4],[-13.38,-14.4],[-13.38,-15.05],[-23.55,-15.05],[-23.55,-4.05],[-22.55,-4.05],[-22.55,7.9],[-23.5,7.9]];
  // Reihenfolge der Kanten: Platz, Ost, Nord, West
  const S = [['e',2.2],0,['r',2.85],0,['m',3.35],0,['r',2.85],0,['e',2.2],['e',2.75,{ zw:1 }],0,['r',3.6,{ tor:1 }],0,['e',2.75,{ zw:1 }],['e',2.45],0,['r',2.75],0,['n',3.2,{ eckig:1 }],0,['r',2.75],0,['e',2.45],['e',2.75,{ zw:1 }],0,['r',3.6,{ tor:1 }],0,['e',2.75,{ zw:1 }]];
  P.forEach((a, i) => { const b = P[(i+1)%P.length], s = S[i]; k.wall(a, b, w => { if (s) return front(w, s[0], drei(w, s[1]), s[2]); k.set(R, T.ASHLAR, 9, 4); q(0, w, -1.2, 5.95, 0); k.set(w > 2 ? W : R); q(0, w, 5.95, 13.15, 0); k.set(R); q(0, w, 13.15, 13.9, 0); k.set(AT, T.ASHLAR, 10, 5); q(0, w, 13.9, E, 0); if (w > 2) { k.set(R2); k.box(0,5.1,0,w,5.55,.2,'z'); k.box(0,13.15,0,w,14.02,.3,'z'); } }); });
  // Hof: heller Putz mit Sandsteinfenstern
  const H = [[-13.65,-4.3],[17.17,-4.2],[17.17,8.05],[7.7,8],[7.7,.95],[-4,.9],[-4.1,8],[-13.7,8]]; H.forEach((a, i) => k.wall(a, H[(i+1)%H.length], w => { k.set(0xddd8cc); const us = ax(.8, w-.8, max(1, round(w/(lite ? 6 : 3)))); k.facade(w, -1.2, E, [1.6,5.6,9.4,13.2].map((y, j) => ({ y, h:j > 2 ? 1.4 : 2.1, w:1.15, us, cols:2, rows:3, d:.2, wc, fr:hi ? { c:R, w:.18, t:.05 } : null }))); }));
  // Dach: Flächen aus LoD2, auf eine Traufe gebracht, mit Rinne
  const y0 = E+.12, L1 = y0+4.2, L2 = y0+5.4, F = [[[-23.5,18.97],[27.05,18.97],[21.6,13.2,L1],[-18.1,13.15,L1]],[[27.05,18.97],[27.05,-15.08],[21.75,-9.3,L1],[21.6,13.2,L1]],[[27.05,-15.08],[-23.55,-15.05],[-17.75,-9.3,L1],[21.75,-9.3,L1]],[[-23.55,-15.05],[-23.5,18.97],[-18.1,13.15,L1],[-17.75,-9.3,L1]],
    [[17.17,8.05],[-13.7,8],[-18.1,13.15,L1],[21.6,13.2,L1]],[[17.17,-4.2],[17.17,8.05],[21.6,13.2,L1],[21.75,-9.3,L1]],[[-13.65,-4.3],[17.17,-4.2],[21.75,-9.3,L1],[-17.75,-9.3,L1]],[[-13.7,8],[-13.65,-4.3],[-17.75,-9.3,L1],[-18.1,13.15,L1]],
    [[-4.1,19.2],[7.8,19.2],[1.86,13.1,L2]],[[7.8,19.2],[7.7,.95],[1.88,6.86,L2],[1.86,13.1,L2]],[[7.7,.95],[-4,.9],[1.88,6.86,L2]],[[-4,.9],[-4.1,19.2],[1.86,13.1,L2],[1.88,6.86,L2]],
    [[7.7,-17.6],[-4.05,-17.6],[1.82,-12.1,L2+.4]],[[7.75,-4],[7.7,-17.6],[1.82,-12.1,L2+.4],[1.82,-9.7,L2+.4]],[[-4.05,-4.05],[7.75,-4],[1.82,-9.7,L2+.4]],[[-4.05,-17.6],[-4.05,-4.05],[1.82,-9.7,L2+.4],[1.82,-12.1,L2+.4]]];
  k.set(...DA); for (const f of F) { const p = f.map(v => [v[0], v[2] ?? y0, v[1]]); k.face(p); }
  { const O = offsetPoly(P, .38); k.set(0x4a4644); k.loft(P, E-.02, O, E); k.loft(O, E, O, E+.14); k.loft(O, E+.14, P, E+.3); const I = offsetPoly(H, -.25); k.loft(I, E+.12, I, E-.05); }
  // Aufbauten über dem Hof (Luftbild und DOM1), Schornsteine
  k.push().rotY(-.02); k.set(0xd9d8d3); k.box(-12.6, E-1, -3.2, -10.2, E+2.9, 5.2); k.set(0x868d92, T.SEAM); k.box(-15.4, E-.5, 9.6, -11.6, E+2.6, 17); k.pop();
  // drei Fahnenmasten am Platz
  if (k.H) for (const x of [-2.9,1.86,6.6]) { const y = k.H(x, 27.6); k.set(0x8f8b84); k.box(x-.35, y-.4, 27.25, x+.35, y+.18, 27.95); k.set(0x7a6a52, T.METALL, 20, 20); k.cyl(x, 27.6, .07, y, y+10.5, hi ? 10 : 6); }
}) };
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
  const lang = w => { const n = 10, s0 = .5, a = (w-s0*2)/n; stein(w,-1,H); for (let i = 0; i < n; i++) { const u = s0+i*a+.34, v = s0+(i+1)*a-.34; k.set(0xb3b9a6, T.SEAM); q(u,-1,v,H-.3,.02); for (let f = 0; f < 10; f++) gl(u+.1,1.2+f*3.3,v-.1,3.1+f*3.3,.04,3); if (!lite) { k.set(CR); for (const t of [1/3,2/3]) q(u+(v-u)*t-.06,-1,u+(v-u)*t+.06,H-.3,.055); } if (hi) { k.set(Z, T.BRICK || 0, 1, 12); k.box(v,-1,0,v+.68,H-.1,.2,'yY'); } } k.set(0xc4c0b4); k.box(-1,H,-.7,w+1,H+.35,1.3); };
  wand(B[0], B[1], lang); wand(B[3], B[0], giebel); wand(B[2], B[3], lang); wand(B[1], B[2], giebel);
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

/* Raster R047: TU am Kantplatz. Dachfläche des Institutsgebäudes aus LoD2, Glasdach, Innenhof und Oberlichter nach dem Luftbild 06.2025. Ob das Dach Glas oder Blech ist, zeigt das Luftbild nicht sicher (geschätzt). */
J.tu_kantplatz = { ids:[], c:[400,-580], ang:0, frei:1, door:[16,20], foot:[[-20,-14],[-14,-17],[-6,-4],[-12,0]], build:stufen(function (k, hi, lite) {
  const C = [400,-580], h = y => y - k.base, v = (x, y, z) => [x-C[0], h(y), z-C[1]];
  // Fläche auf einer Dachschräge: Traufe a nach b (von außen links nach rechts), First c über a, d über b; s längs, t hangauf, je 0 bis 1
  const dach = (a, b, c, d, up) => (s, t) => { const p = i => (a[i]*(1-s)+b[i]*s)*(1-t) + (c[i]*(1-s)+d[i]*s)*t; return v(p(0), p(1)+up, p(2)); };
  const glas = (P, Q, n, farbe, quer) => { k.set(farbe, T.SEAM); k.quad(P(0,.04), P(1,.04), P(1,.97), P(0,.97)); k.set(0x93a0a5); const st = (s, b) => k.quad(Q(s-b,.04), Q(s+b,.04), Q(s+b,.97), Q(s-b,.97)); if (!lite) for (let i = 0; i <= n; i++) st(Math.min(1, Math.max(0, i/n)), .0016); for (const t of quer) k.quad(Q(0,t-.012), Q(1,t-.012), Q(1,t+.012), Q(0,t+.012)); };
  const F0 = 142.6, NO = [[392,F0+14.8,-541.1],[370.6,F0+14.8,-581.2],[384,F0+19.2,-543.5],[365.4,F0+19.2,-578.4]], SW = [[361.3,F0+14.8,-524.8],[392,F0+14.8,-541.1],[363.6,F0+19.2,-532.8],[384,F0+19.2,-543.5]];
  glas(dach(...NO,.14), dach(...NO,.18), 23, 0x59676e, [.04,.5,.97]); glas(dach(...SW,.14), dach(...SW,.18), 16, 0x66756f, [.04,.97]);
  // zwei große helle Dachfenster am Bau nördlich davon
  const F1 = 142.1, O1 = [[359.2,F1+13.9,-604.5],[348.8,F1+13.9,-625],[349.6,F1+19.3,-605.6],[344,F1+19.3,-616.5]], W1 = [[334.4,F1+13.9,-617.5],[345,F1+13.9,-597.2],[344,F1+19.3,-616.5],[349.6,F1+19.3,-605.6]];
  for (const [D, a, b] of [[O1,.27,.75],[W1,.22,.72]]) { const P = dach(...D,.3), Q = dach(...D,-.1); k.set(0xcfdadf); k.quad(P(a,.2),P(b,.2),P(b,.78),P(a,.78)); k.set(0x9aa3a6); k.quad(Q(a,.2),Q(b,.2),P(b,.2),P(a,.2)); k.quad(Q(b,.78),Q(a,.78),P(a,.78),P(b,.78)); k.quad(Q(b,.2),Q(b,.78),P(b,.78),P(b,.2)); k.quad(Q(a,.78),Q(a,.2),P(a,.2),P(a,.78)); }
  // Bau mit Innenhof: helle Attika, heller Rahmen um den Hof, zwei Felder mit runden Oberlichtern
  const Y = 159.4, L = p => [p[0]-C[0],p[1]-C[1]], A = [[424.6,-611.7],[436.2,-591.3],[429.6,-587.6],[433.4,-581],[407.4,-566.2],[393.8,-590.1],[400.2,-593.8],[396.5,-600.2],[411.8,-608.9],[422.6,-615.2]], H = [[406.5,-594.75],[415.1,-600.6],[423.3,-585.8],[415.1,-580.7]];
  k.set(0xd8d4c8); for (let i = 0; i < A.length; i++) k.wall(L(A[(i+1)%A.length]), L(A[i]), w => k.box(-.02,h(Y-.15),-.5,w+.02,h(Y+.45),.06));
  const band = (P, b, y) => { for (let i = 0; i < P.length; i++) { const a = P[i], e = P[(i+1)%P.length], M = [P.reduce((s,p)=>s+p[0],0)/4, P.reduce((s,p)=>s+p[1],0)/4], o = p => { const d = Math.hypot(p[0]-M[0],p[1]-M[1]); return [p[0]+(p[0]-M[0])/d*b, p[1]+(p[1]-M[1])/d*b]; }; k.face([v(a[0],y,a[1]),v(e[0],y,e[1]),v(...[o(e)[0],y,o(e)[1]]),v(...[o(a)[0],y,o(a)[1]])].reverse()); } };
  k.set(0xcfcabd); band(H, 2.6, Y+.05); k.set(0xe2dfd6); for (let i = 0; i < 4; i++) k.wall(L(H[i]), L(H[(i+1)%4]), w => k.box(0,h(Y),-.35,w,h(Y+.4),0));
  for (const [x, z] of [[406.6,-585.9],[422.9,-595.7]]) { k.push().move(x-C[0], 0, z-C[1]).rotY(.517); k.set(0x4d5742); k.box(-1.55,h(Y),-6.6,1.55,h(Y+.12),6.6); if (hi) { k.set(0xf2f3f0); for (let i = 0; i < 10; i++) for (const u of [-.72,.72]) k.cyl(u,-5.7+i*1.27,.5,h(Y+.12),h(Y+.6),8); } else { k.set(0xe4e6e1); for (const u of [-.72,.72]) k.box(u-.4,h(Y+.12),-6.2,u+.4,h(Y+.45),6.2,'yX'); } k.pop(); }
})};

/* Raster R063: flacher Saal mit gefaltetem weißem Dach zwischen den Bürobauten. Höhen aus DOM1, Umriss aus dem Luftbild 06.2025, Glaswände geschätzt. */
J.faltdach = { ids:[], c:[-781,-565], ang:0, frei:1, door:[3,11], foot:[[6,-14],[10.8,8.4],[-9.6,8],[-11,4.6],[-3.4,.2]], build:stufen(function (k, hi, lite) {
  const v = (x, y, z) => [x+781, y-k.base, z+565], N = [-774.7,136.9,-580.6], O = [-769.2,138.1,-555.7], R = [-785.4,139.9,-564.9], W = [-793.4,136.2,-560.1], S = [-791.7,136.6,-556.2], M = [-780.4,135.8,-555.9], q = (p, d) => v(p[0], p[1]+d, p[2]);
  const oben = [[N,R,O],[R,W,S],[R,S,M],[R,M,O]], hoch = (P, d) => { const a = P[0], b = P[1], c = P[2], n = (b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]), Q = n > 0 ? P : [P[0],P[2],P[1]]; return (d ? Q : Q.slice().reverse()).map(p => q(p, d ? 0 : -.35)); };
  k.set(0xc3c5c2); for (const P of oben) k.face(hoch(P, 1)); k.set(0xd3d2cb); for (const P of oben) k.face(hoch(P, 0));
  const E = [N,R,W,S,M,O], mx = -781, mz = -563; k.set(0xf0f0ec); for (let i = 0; i < 6; i++) { const a = E[i], b = E[(i+1)%6]; k.face([q(a,-.35),q(b,-.35),q(b,0),q(a,0)]); }
  // Glaswand etwas eingerückt
  const ein = p => { const d = Math.hypot(p[0]-mx, p[2]-mz), f = Math.max(0, d-1.3)/d; return [mx+(p[0]-mx)*f, p[1]-.3, mz+(p[2]-mz)*f]; }, I = E.map(ein);
  for (let i = 0; i < 6; i++) { const a = I[i], b = I[(i+1)%6], l = Math.hypot(a[0]-b[0], a[2]-b[2]), n = Math.max(1, Math.round(l/1.6)); k.set(0x566268, T.WIN, n, 1, 60); k.quad(v(a[0],132.4,a[2]), v(b[0],132.4,b[2]), q(b,0), q(a,0), [[0,0],[1,0],[1,1],[0,1]]); }
})};

/* Raster R039: Betriebshof an der Bismarckstraße. Abgestellte Fahrzeuge und Container nach dem Luftbild 06.2025 (Lage, Länge, Farbe), Höhen geschätzt, ohne Schrift. */
J.betriebshof = { ids:[], c:[-778,-153], ang:0, frei:1, door:[6,6], foot:[[-11,-6],[13,-6],[13,5],[-11,5]], build:stufen(function (k, hi, lite) {
  const B = 133.05 - k.base, ROT = 0x74302c, WS = 0xb9b9b4, R = Math.PI, rad = (x, z) => { k.set(0x1d1e1f); for (const s of [-1,1]) { k.push().move(x+s*1.02,B+.48,z).rotZ(R/2); k.lathe(0,0,[[0,-.16],[.48,-.16],[.48,.16],[0,.16]],lite ? 8 : 14); k.pop(); } };
  const stelle = (x, z, a, fn) => { k.push().move(x+778, 0, z+153).rotY(a); fn(); k.pop(); };
  // Vorn ist +z
  const kasten = (c, l, h0 = .15, h1 = 2.75) => { k.set(c, T.SEAM); k.box(-1.22,B+h0,-l/2,1.22,B+h1,l/2); };
  const lkw = (c, kab, l) => { k.set(c, T.SEAM); k.box(-1.24,B+1.05,-l/2,1.24,B+3.35,l/2-2.2); k.set(0x2a2c2e); k.box(-.9,B+.55,-l/2+.2,.9,B+1.05,l/2-.4); k.set(kab); k.box(-1.2,B+.55,l/2-2,1.2,B+2.85,l/2); k.set(0x20282c); k.box(-1.08,B+1.65,l/2-.1,1.08,B+2.55,l/2+.03,'z'); k.box(-1.22,B+1.65,l/2-1.3,1.22,B+2.45,l/2-.35,'xX'); rad(0,l/2-1.1); rad(0,-l/2+1.5); if (l > 8) rad(0,-l/2+2.7); };
  const wagen = (c, l) => { const g = l > 5.3 ? 2.5 : 1.95; k.set(c); k.box(-.95,B+.35,-l/2,.95,B+1.1,l/2); k.box(-.88,B+1.1,-l/2+.05,.88,B+g,l/2-1.15); k.set(0x20282c); k.quad([-.82,B+1.1,l/2-.75],[.82,B+1.1,l/2-.75],[.8,B+g-.1,l/2-1.13],[-.8,B+g-.1,l/2-1.13]); k.box(-.9,B+1.2,-l/2+.4,.9,B+g-.2,l/2-1.3,'xX'); rad(0,l/2-.85); rad(0,-l/2+.9); };
  const a = .197;
  stelle(-787.9,-151.4,a,() => kasten(0x55402f,6.1)); stelle(-784.9,-151.9,a,() => kasten(WS,6.6)); stelle(-782,-152.7,a,() => kasten(ROT,6.8));
  stelle(-778.5,-153.5,a,() => lkw(ROT,0x77797a,6.4)); stelle(-774.7,-154.3,a,() => lkw(WS,ROT,6.9)); stelle(-770.5,-154.9,a,() => kasten(ROT,7)); stelle(-765.9,-155.5,a,() => lkw(ROT,ROT,6.5));
  stelle(-784.3,-161.4,-1.342,() => lkw(WS,ROT,9)); stelle(-775,-163.4,-1.48,() => kasten(0x3a5f86,6.4,.15,2.6));
  for (const [x, z, l] of [[-799.3,-153.8,4.9],[-799.3,-151.1,4.9],[-798.3,-146.8,4.6],[-796.7,-141.7,6]]) stelle(x,z,-1.342,() => wagen(ROT,l));
})};

/* Raster R079: flacher Betonbau am Waldstück Ecke Feldbergstraße. Umriss OSM, Höhe nach KartaView Fahrradfoto 10.2024 geschätzt. Die Wandmalerei ist ein eigenes einfaches Muster, keine Kopie. */
J.trafohaus_feldberg = { ids:[], c:[-758.5,-382], ang:0, frei:1, door:[-4.5,4], foot:[[-.65,6],[-3.5,-4.9],[.7,-5.95],[3.55,4.95]], build:stufen(function (k, hi, lite) {
  const P = [[-.65,6],[-3.5,-4.9],[.7,-5.95],[3.55,4.95]], H = 2.75, q = (a, y, b, z, h) => k.quad([a,y,h],[b,y,h],[b,z,h],[a,z,h]);
  const wand = (a, b, bunt) => k.wall(a, b, w => { k.set(0xb9b7b0); q(0,-.5,w,H,0); k.set(0xcac8c1); k.box(-.12,H-.22,-.3,w+.12,H,.12);
    if (bunt) { k.set(0x26262a); q(.5,.12,w-.5,2.1,.01); q(.9,2.08,w-.9,2.3,.01); const F = [0xb99a2e,0x9c4338,0xb99a2e,0x3a3a40,0x9c4338,0xb99a2e,0x3a3a40,0xb99a2e], s = (w-2)/F.length; F.forEach((c, i) => { k.set(c); k.quad([1+i*s,.35,.02],[1+(i+1)*s-.12,.35,.02],[1+(i+1)*s-.12+(i%2 ? .15 : -.15),1.95,.02],[1+i*s+(i%2 ? .12 : 0),1.95,.02]); if (!lite) { k.set(i%2 ? 0xb99a2e : 0x9c4338); k.quad([1+i*s+.2,.8,.03],[1+(i+1)*s-.45,.7,.03],[1+(i+1)*s-.35,1.05,.03],[1+i*s+.25,1.2,.03]); } }); } });
  wand(P[1], P[0], true); wand(P[0], P[3]); wand(P[3], P[2]); wand(P[2], P[1]);
  k.set(0x8d8c86); k.flat(P, H+.01);
  // Betonmauern am Waldstück, sie umhüllen die vorhandenen Mauerlinien der Kachel (dort bleibt auch der Anstoß)
  const mauer = (L, h) => { for (let i = 0; i+1 < L.length; i++) k.wall([L[i][0]+758.5,L[i][1]+382], [L[i+1][0]+758.5,L[i+1][1]+382], w => { k.set(0x908e87); k.box(-.05,-.5,-.2,w+.05,h,.2); k.set(0x7d7b74); k.box(-.08,h,-.27,w+.08,h+.1,.27); if (!lite) { k.set(0x7f7d76); for (let u = 3; u < w; u += 3) k.box(u-.02,-.1,-.21,u+.02,h,.21,'xXyY'); } }); };
  mauer([[-756.6,-374.8],[-749.8,-372.1],[-714.5,-382.5]], 1.95); mauer([[-779.2,-404.2],[-762,-388.5]], 1);
  // Schaltkasten daneben
  k.set(0x8f9695); k.box(-4.6,-.2,-6.7,-3.9,1.5,-5.3);
})};

/* ---------- Sechzehnte Lieferung: neuere Bauten und Kunst am Bau. Maße aus LoD2, DOM1 und Luftbild 06.2025, Aufriss nach Architekturseiten (nur angesehen), Fenstermaße geschätzt ---------- */
const UV1 = [[0,0],[1,0],[1,1],[0,1]], feld = (k, a, y, b, z, h) => k.quad([a,y,h],[b,y,h],[b,z,h],[a,z,h]), scheibe = (k, a, y, b, z, h, n = 1, m = 1, c = 0x55656c) => { k.set(c, T.WIN, n, m, 60); k.quad([a,y,h],[b,y,h],[b,z,h],[a,z,h],UV1); };
// Vielecke einer Wandkunst: jede Form [Farbe, x,y, x,y, ...] in Metern, jede liegt etwas vor der letzten
const formen = (k, L, h, muster) => L.forEach(([c, ...p], i) => { const q = []; for (let j = 0; j < p.length; j += 2) q.push([p[j],p[j+1]]); k.set(c, muster ?? 0); k.shape(q, h+i*.0012, h+i*.0012); });

/* Raster R013: Evangelisches Studierendenzentrum an der Alexanderstraße, dunkler Backstein mit hellen Bändern */
J.studzentrum = { ids:[], c:[691.5,-304.8], ang:0, door:[-10,-18], foot:[[0,0],[.1,0],[.1,.1],[0,.1]], build:stufen(function (k, hi, lite) {
  const C = [691.5,-304.8], N = [686.1,-325.6], O = [710.5,-295], S = [696.9,-284], W = [672.5,-314.8], h = y => y-k.base, F0 = h(154.4), OB = h(169.9), B = 0x4c3a34, R = 0x2f3436, G = 2.92, E = F0+3.75;
  const seite = (a, b, frei, eg) => vorsatz(k, C, a, b, .05, w => {
    k.set(B, T.BRICK); feld(k,0,F0-1.5,w,OB,0); k.set(0xdcd8cd); for (let i = 0; i < 4; i++) k.box(0,E+i*G-.3,-.05,w,E+i*G-.12,.05,'z'); k.box(-.05,OB,-.4,w+.05,OB+.14,.08);
    const M = 4.1, n = Math.floor((w-frei-1)/M), u0 = frei+(w-frei-n*M)/2;
    for (let f = 0; f < 4; f++) for (let i = 0; i < n; i++) { const u = u0+i*M+(f%2 ? .55 : 0), y = E+f*G+.45; if (u+3.3 > w-.3) continue; k.set(0xd9d3c2); feld(k,u+1.75,y,u+2.65,y+1.75,.02); k.set(R); feld(k,u-.05,y-.05,u+1.75,y+1.8,.025); scheibe(k,u+.03,y+.03,u+1.67,y+1.72,.04,2); if (!lite) { k.set(0x8f8d86); k.box(u-.08,y-.12,0,u+2.7,y-.05,.12,'z'); } }
    if (eg) { const m = Math.max(2, Math.round((w-2.4)/3)); for (let i = 0; i < m; i++) { const u = 1.2+(w-2.4)*i/m+.25, v = 1.2+(w-2.4)*(i+1)/m-.25; k.set(R); feld(k,u,F0,v,F0+3,.02); scheibe(k,u+.08,F0+.1,v-.08,F0+2.92,.035,2,1,0x3f4c51); } } });
  seite(N, W, 6.4, true); seite(O, N, 1, true); seite(W, S, .8, true); seite(S, O, .8, false);
  // Vordach an der Straße und am Eingang der Ostseite, Kreuzgeflecht als einfaches Relief
  vorsatz(k, C, N, W, .06, w => { k.set(0x33383a); k.box(2.5,F0+3.05,0,w-1,F0+3.25,1.3,'z'); k.set(0xd8d6cc); const x = 3.1, y = E+2*G+1.1, s = .5; for (const d of [-1,1]) { k.box(x+d*s*.55-.05,y-1.35,0,x+d*s*.55+.05,y+1.35,.07,'z'); k.box(x-1.35,y+d*s*.55-.05,0,x+1.35,y+d*s*.55+.05,.07,'z'); if (!lite) { k.box(x+d*1.3-.05,y-.6,0,x+d*1.3+.05,y+.6,.07,'z'); k.box(x-.6,y+d*1.3-.05,0,x+.6,y+d*1.3+.05,.07,'z'); k.box(x+d*.85-.05,y-.95,0,x+d*.85+.05,y+.95,.07,'z'); k.box(x-.95,y+d*.85-.05,0,x+.95,y+d*.85+.05,.07,'z'); } } });
  vorsatz(k, C, O, N, .06, w => { k.set(0x33383a); k.box(w-15,F0+3.05,0,w-8.5,F0+3.25,2.6,'z'); });
})};

/* Raster R012: Rheinstraße 65, graues Sockelgeschoss, helle Bänder, gelbe Felder zwischen den Fenstern, gelber Wellblechkörper über dem Eingang */
J.rhein65 = { ids:[], c:[-758,126], ang:0, door:[0,9], foot:[[0,0],[.1,0],[.1,.1],[0,.1]], build:stufen(function (k, hi, lite) {
  const C = [-758,126], h = y => y-k.base, U = h(135.7), O = h(148.3), W = 0xc3c6c8, D = 0x73777a, Y = 0xd8cc8c;
  vorsatz(k, C, [-769.8,132.8], [-736.2,125.8], .06, w => {
    k.set(W); feld(k,0,U+3.6,w,O,0); k.set(D); feld(k,0,U-1,w,U+3.6,0); k.set(0xd3d5d5); k.box(0,U+3.6,-.05,w,U+4.05,.28,'z'); k.box(0,O-.12,-.3,w,O+.1,.12);
    const n = 19, s = w/n; for (const y of [U+5.1,U+8.9]) { k.set(Y); feld(k,.3,y,w-.3,y+2.05,.015); for (let i = 0; i < n; i++) { if (i%5 == 3) continue; k.set(0xe4e4e0); feld(k,i*s+.12,y,(i+1)*s-.2,y+2.05,.025); scheibe(k,i*s+.2,y+.08,(i+1)*s-.28,y+1.97,.035,1); } if (!lite) { k.set(0xdcdcd8); k.box(.3,y-.09,0,w-.3,y-.02,.13,'z'); } }
    for (let i = 0; i < n; i += 2) { k.set(0xd8d8d4); feld(k,i*s+.25,U+1.1,i*s+1.85,U+2.95,.02); scheibe(k,i*s+.33,U+1.18,i*s+1.77,U+2.87,.03,2); }
    k.set(Y, T.SEAM); k.box(-5.4,U+7.7,.0,4.6,O+.05,1.5,'z'); k.set(0xb9ad70); if (!lite) for (let y = U+8; y < O; y += .36) k.box(-5.4,y,1.5,4.6,y+.05,1.54,'zxX'); });
})};

/* Raster R016: Schriftzug am Studentenwohnheim Steubenplatz, aus einfachen Balken */
J.studico = { ids:[], c:[-664,-20], ang:0, door:[0,9], foot:[[2,0],[2.1,0],[2.1,.1],[2,.1]], build:stufen(function (k, hi, lite) {
  vorsatz(k, [-664,-20], [-669.2,-53.1], [-660.4,-11.4], .06, w => { const x = w-3, h = y => y-k.base, Q = { S:[0,3,6,2,5], T:[0,7], U:[1,2,4,5,6], D:[0,1,2,4,5,6], I:[7], C:[0,1,4,6], O:[0,1,2,4,5,6] };
    k.set(0xe4e4e1); k.box(x-.75,h(139.6),0,x+1.45,h(150.6),.05,'z'); k.push().move(0,0,.05); k.set(0x9a7b3a); [...'STUDICO'].forEach((b, i) => { const y = h(148.9)-i*1.28, B = .74, H = .92, d = .1, g = (a, c, e, f) => k.box(x+a,y+c,0,x+e,y+f,.09,'z'); for (const s of (b == 'S' ? [0,1,3,5,6] : Q[b])) [() => g(0,H-d,B,H), () => g(0,H/2,d,H), () => g(B-d,H/2,B,H), () => g(0,H/2-d/2,B,H/2+d/2), () => g(0,0,d,H/2), () => g(B-d,0,B,H/2), () => g(0,0,B,d), () => g(B/2-d/2,0,B/2+d/2,H)][s](); }); k.pop(); });
})};

/* Raster R071: Moller Haus, Südseite: Bühne aus hellem Beton mit großer Öffnung und Treppe aus rostigem Stahl. Höhen DOM1 */
J.moller_buehne = { ids:[], c:[-39.6,570], ang:.2103, frei:1, door:[0,8], foot:[[-8.2,-2.2],[8.2,-2.2],[8.2,2.6],[-8.2,2.6]], build:stufen(function (k, hi, lite) {
  const h = y => y-k.base, G = h(151.6), O = h(158.7), B = 0xcfccc2, a = -8.2, b = 8.2, z = 2.6, r = -2.4, o0 = -6.6, o1 = .7, oy = G+4.9;
  k.set(B); feld(k,a,G-1,o0,O,z); feld(k,o1,G-1,b,O,z); feld(k,o0,oy,o1,O,z); k.quad([b,G-1.5,z],[b,G-1.5,r],[b,O,r],[b,O,z]); k.quad([a,G-3.5,r],[a,G-3.5,z],[a,O,z],[a,O,r]);
  k.set(0xb7b4aa); k.quad([o0,G,z],[o0,G,r+.4],[o0,oy,r+.4],[o0,oy,z]); k.quad([o1,G,r+.4],[o1,G,z],[o1,oy,z],[o1,oy,r+.4]); k.set(0x9d9a91); feld(k,o0,G,o1,oy,r+.4); k.quad([o0,oy,r+.4],[o1,oy,r+.4],[o1,oy,z],[o0,oy,z]); k.set(0x8b877e); k.quad([o0,G+.03,z],[o1,G+.03,z],[o1,G+.03,r+.4],[o0,G+.03,r+.4]); k.set(0x5d6265); feld(k,-2,G,-1,G+2.2,r+.42);
  // Dach: links geschlossen, rechts Terrasse hinter der Brüstung
  k.set(0xd6d5cf); k.quad([a,O-.12,z],[.6,O-.12,z],[.6,O-.12,r],[a,O-.12,r]); k.set(0x9a7e6c); k.quad([.6,O-2.5,z],[b,O-2.5,z],[b,O-2.5,r],[.6,O-2.5,r]); k.set(B); k.quad([.6,O-2.5,r],[.6,O-2.5,z-.2],[.6,O-.1,z-.2],[.6,O-.1,r]); k.box(.6,O-2.5,z-.22,b,O,z-.01,'yZ'); k.box(b-.22,O-2.5,r,b-.01,O,z,'yX');
  // Treppe
  k.set(0x6e3f27); const t = z+1.5, P = [[3.9,G-.3],[8.1,G-.3],[8.1,G+3.7],[7,G+3.7],[3.9,G+1.1]]; k.shape(P, z+.01, t); k.set(0x2b2d2e); feld(k,7,G+3.7,7.7,G+4.9,z+.02);
  if (!lite) { k.set(0xb3b0a6); for (let y = G+1.4; y < O; y += 2.4) for (let u = a+1.2; u < b; u += 1.95) if (!(u > o0-.1 && u < o1+.1 && y < oy)) k.box(u-.04,y-.04,z,u+.04,y+.04,z+.012,'z'); }
  // Obergeschoss des Hauses dahinter: fünf breite Fenster in glatter Wand
  k.set(0xe2e1db); feld(k,-8.3,G-1,7.9,h(161.5),-2.5); for (let i = 0; i < 5; i++) { const u = -6.6+i*2.55; k.set(0x4a4f51); feld(k,u-.07,O+.35,u+2.17,O+1.75,-2.48); scheibe(k,u,O+.42,u+2.1,O+1.68,-2.46,3); }
})};

/* Raster R044: Eckhaus Elisabethenstraße, Dachgeschoss aus grauen Wänden und Zinkblech, zurückgesetzt. Umriss LoD2, Höhe DOM1 (Dach 153,3 m) */
J.eli_eck = { ids:[], c:[-556,425], ang:0, door:[-14,-12], foot:[[-4,0],[-3.9,0],[-3.9,.1],[-4,.1]], build:stufen(function (k, hi, lite) {
  const C = [-556,425], h = y => y-k.base, U = h(150.55), O = h(153.3), P = [[-570.1,412.8],[-562.4,450.8],[-549,448],[-553.5,426.8],[-552.6,423.6],[-517.3,416.2],[-520.1,402.9]], Z = 0xaab2b6, G = 0x858681, S = 1.15;
  for (let i = 0; i < 7; i++) { const a = P[i], b = P[(i+1)%7], v = i == 0 || i == 6;
    vorsatz(k, C, a, b, .02, w => { const z = v ? -S : 0; k.set(Z, T.SEAM); k.box(-.1,U-.25,-.1,w+.1,U+.55,.12,'z'); k.box(-.12,O-.85,z-.1,w+.12,O+.1,.14,'z'); if (v) { k.set(0x8d9092); k.quad([0,O-.85,z],[w,O-.85,z],[w,O-.85,.1],[0,O-.85,.1]); k.set(0x9c9a94); k.quad([0,U+.05,.05],[w,U+.05,.05],[w,U+.05,z],[0,U+.05,z]); }
      k.set(G); feld(k,v ? S*.9 : 0,U,v ? w-S*.9 : w,O-.8,z); const n = Math.max(1, Math.round((w-3)/3.1)); if (w > 5) for (let j = 0; j < n; j++) { const u = 1.8+(w-3.6)*(j+.5)/n, B = j%3 == 1 ? .75 : 1.15, y = U+(j%3 == 1 ? .55 : .1); scheibe(k,u-B/2-(j%3 ? 0 : .5),y,u+B/2,O-.95,z+.02,j%3 ? 1 : 2,1,0x3f4c52); }
      if (v && !lite) { k.set(0xa9adae); k.box(.1,U+1.02,.02,w-.1,U+1.07,.07,'z'); for (let u = .2; u < w; u += .32) k.box(u-.012,U+.5,.03,u+.012,U+1.03,.055,'yYz'); } }); }
  k.set(0x9c958b); k.flat(P.map(p => [p[0]-C[0],p[1]-C[1]]), O+.02);
  // Dachhöfe, Solarflächen und Aufbauten nach dem Luftbild
  const auf = (x, z, b, t, y, c, m) => { k.push().move(x-C[0],0,z-C[1]).rotY(.2); k.set(c, m ?? 0); k.box(-b/2,O,-t/2,b/2,O+y,t/2,'y'); k.pop(); };
  for (const [x, z] of [[-566,417],[-554.6,412.4],[-543.8,410],[-534.4,408.4],[-524.6,406.4],[-562.4,430.6],[-560.2,441]]) { auf(x,z,4.6,4.4,.12,0xb7b4ab); auf(x,z,1.9,2.9,.14,0x23282a); }
  for (const [x, z, t] of [[-555.6,430.6,7],[-563.4,441,7.6],[-565,424.2,2]]) auf(x,z,3.2,t,.3,0x2c3646); auf(-551,411.6,2.2,2.6,2,0xc7c5bd); auf(-565.6,415.4,3,2.6,1.5,0xb4b9bb);
})};

/* Raster R012: drei Rundbänke um die Gleditschien vor der Kunsthalle, Lage und Durchmesser nach Luftbild */
J.rundbaenke = { ids:[], c:[-665,109], ang:0, frei:1, door:[0,6], foot:[[-.1,-.1],[.1,-.1],[.1,.1],[-.1,.1]], build:stufen(function (k, hi, lite) {
  for (const [x, z] of [[-659,104.4],[-671.6,109.1],[-665.2,114]]) { const X = x+665, Z = z-109, y = k.H ? k.H(X,Z) : 0; k.set(0xdedfdb); k.lathe(X,Z,[[1.5,y+.38],[2.35,y+.38],[2.35,y+.47],[1.5,y+.47],[1.5,y+.38]],lite ? 14 : 30); k.set(0x4a4038); k.lathe(X,Z,[[1.42,y+.05],[0,y+.1]],lite ? 10 : 20); k.set(0x44484a); k.lathe(X,Z,[[1.42,y],[1.48,y+.16],[1.42,y+.16]],lite ? 12 : 24); if (!lite) for (let i = 0; i < 8; i++) { const a = i*PI/4; k.cyl(X+1.95*cos(a),Z+1.95*sin(a),.045,y,y+.4,6,false); } }
})};

/* Raster R031: Wandmosaik von 1957 über drei Geschosse. Nur Lage, Größe und Art, die Figuren sind frei erfunden */
J.mosaik_karl = { ids:[], c:[329.1,678.8], ang:0, door:[4,4], foot:[[-.2,0],[-.1,0],[-.1,.1],[-.2,.1]], build:stufen(function (k, hi, lite) {
  const h = y => y-k.base, G = h(156.9);
  vorsatz(k, [329.1,678.8], [330.7,686.4], [329.8,671.1], .04, w => { k.set(0xc9c1ae); feld(k,0,G+4,5.6,G+12.2,0); k.set(0xa9a596, T.MOSAIC); k.box(.55,G+4.4,-.05,5,G+11.9,.05,'z');
    const F = [0x34424a,0x7d4a36,0xb9a15a,0x54707a,0xd6cfb8,0x8a8f86];
    for (let r = 0; r < 3; r++) for (let s = 0; s < 2; s++) { const u = .75+s*2.1, y = G+4.6+r*2.45, c = i => F[(i+r*2+s)%6], L = [[c(5),u,y,u+1.95,y,u+1.95,y+2.25,u,y+2.25],[c(0),u+.35,y+.1,u+1.05,y+.1,u+1.25,y+1.25,u+.75,y+1.6,u+.3,y+1.1],[c(1),u+1.05,y+.1,u+1.6,y+.1,u+1.55,y+1.2,u+1.15,y+1.55,u+.95,y+.9],[c(2),u+.55,y+1.6,u+.95,y+1.6,u+1,y+2,u+.75,y+2.15,u+.5,y+1.95],[c(4),u+1.2,y+1.5,u+1.55,y+1.45,u+1.65,y+1.85,u+1.4,y+2.05,u+1.15,y+1.9],[c(3),u+.3,y+.65,u+1.75,y+1.15,u+1.72,y+1.27,u+.27,y+.78],[c(4),u+.72,y+.2,u+.82,y+.2,u+1.02,y+1.05,u+.94,y+1.08]]; formen(k, L.slice(0, lite ? 5 : 7), .055, T.MOSAIC); } });
})};

/* Raster R075: Fassadenmosaik von 1956 an der Kiesstraße, sechs Felder über zwei Geschosse mit zwei Fenstern. Größe 5,6 mal 5 m, Lage in der Front geschätzt, Formen frei vereinfacht */
J.mosaik_kies = { ids:[], c:[503,512], ang:0, door:[0,-5], foot:[[0,0],[.1,0],[.1,.1],[0,.1]], build:stufen(function (k, hi, lite) {
  const h = y => y-k.base, G = h(161.4);
  vorsatz(k, [503,512], [506.6,509.6], [496.4,511], .04, w => { k.set(0xdedbd2); feld(k,0,G-.6,w,G+10.75,0); k.set(0x9a958a); feld(k,0,G-.6,w,G+.5,.01); const X = .75, Y = G+5; k.set(0xbdb8ac); k.box(X-.12,Y-.12,0,X+5.72,Y+5.12,.1,'z');
    const S = 0xc7a584, D = 0x3c3130, T1 = 0x2f8c94, R = 0xa55039, H = 0xcdbb92, m = (c, ...p) => [c, ...p.map((v, i) => i%2 ? Y+v : X+v)];
    const L = [m(S,0,0,5.6,0,5.6,5,0,5),m(D,0,0,1.2,0,1.75,1.9,.9,2.5,0,2.2),m(D,2,.9,3.2,.2,4.4,.9,4.1,2.2,2.7,2.5,2,1.9),m(D,3.9,2.7,5.6,2.6,5.6,5,4.9,5),m(D,.1,2.8,1,2.9,1.5,5,.4,5),m(H,1.55,.2,1.95,.2,1.8,5,1.5,5),m(H,3.4,2.4,3.75,2.4,3.6,4.9,3.35,4.9),m(R,2.6,4.6,3.1,4.8,3,2.9,4.4,2.6,4.35,2.35,2.6,2.6),m(R,2.9,2.4,3.15,2.4,3.05,1,3.5,.85,3.5,.7,2.7,.75),m(T1,.2,1.95,5.4,2.05,5.4,2.17,.2,2.07),m(T1,4.3,0,4.45,0,5.5,1.9,5.35,1.95),m(T1,2.05,2.6,2.17,2.6,2.3,4.9,2.18,4.9),m(H,4.6,.3,5.4,.2,5.2,1,4.9,1.2)];
    formen(k, lite ? L.slice(0,9) : L, .105, T.MOSAIC); k.set(0xbdb8ac); for (const u of [1.8,3.67]) k.box(X+u-.07,Y,.1,X+u+.07,Y+5,.16,'zyY'); k.box(X,Y+2.43,.1,X+5.6,Y+2.57,.16,'zxX');
    for (const y of [.6,3.3]) { k.set(0xf0efe9); k.box(X+.18,Y+y,.1,X+1.68,Y+y+1.4,.2,'z'); scheibe(k,X+.28,Y+y+.1,X+1.58,Y+y+1.3,.21,2); }
    // Erdgeschoss geschätzt: Haustür und zwei Fenster
    k.set(0x5a4a3e); feld(k,.8,G,1.9,G+2.2,.02); scheibe(k,1,G+1,1.7,G+2,.03); for (const u of [3.4,6.6]) { k.set(0xecebe5); feld(k,u-.08,G+1.1,u+1.68,G+2.6,.02); scheibe(k,u,G+1.18,u+1.6,G+2.52,.03,3); } });
})};

/* Raster R032: Wandbild von 1953 an der Westseite, 10 mal 2 m, vertieftes Putzfeld mit Keramik. Höhe geschätzt, Formen frei vereinfacht */
J.mosaik_soder = { ids:[], c:[577,203.4], ang:0, door:[-4,0], foot:[[.4,0],[.5,0],[.5,.1],[.4,.1]], build:stufen(function (k, hi, lite) {
  const h = y => y-k.base, Y = h(152);
  vorsatz(k, [577,203.4], [576.8,192.6], [577.3,214.2], .03, w => { const X = 8.8; k.set(0xb7b4ad); k.box(X-.18,Y-.18,0,X+10.18,Y+2.18,.1,'z'); k.set(0xa29f97); feld(k,X,Y,X+10,Y+2,.105);
    const B = 0x51719a, G = 0x6f9a80, O = 0x7d6a36, W = 0xd5d3cb, m = (c, x, ...p) => [c, ...p.map((v, i) => i%2 ? Y+v : X+x+v)];
    const mensch = (x, a, b) => [m(W,x,-.06,.1,.75,.1,.62,1.35,.42,1.85,.1,1.8,-.02,1.2),m(a,x,.05,.18,.35,.18,.36,1.2,.12,1.15),m(b,x,.35,.18,.66,.18,.52,1.25,.36,1.2),m(a,x,.14,1.32,.4,1.32,.36,1.75,.16,1.72)];
    const pferd = (x, a, b) => [m(W,x,.05,.1,.4,.1,.5,.7,1.25,.7,1.35,.1,1.7,.1,1.62,1.1,1.95,1.7,1.5,1.72,1.25,1.25,.3,1.2,-.05,.9),m(a,x,.3,.78,1,.78,1,1.14,.36,1.1),m(b,x,1,.78,1.5,.8,1.55,1.1,1.3,1.18,1,1.14),m(a,x,1.36,1.2,1.56,1.12,1.8,1.64,1.52,1.66)];
    const F = [m(0x8f8c85,0,1.6,.1,4,.1,4.3,1.7,1.4,1.8),m(0x8f8c85,0,5.4,.1,9.4,.1,9,1.6,5.8,1.7),...mensch(.5,B,O),...pferd(1.5,O,G),...mensch(3.6,B,G),...mensch(5,G,B),...mensch(6.1,O,B),...pferd(7.2,G,O)]; if (!lite) for (const x of [1.3,4.6,9.3]) F.push(m(W,x,0,.8,.12,1.3,0,1.75,-.12,1.3),m(G,x,0,.92,.06,1.3,0,1.62,-.06,1.3));
    formen(k, F, .108); });
})};

/* Raster R025: Portikus Kasinostraße 37 im Hof, 1905. Zwei Säulen, geschweiftes Dach, Freitreppe. Lage LoD2 und DOM1, Maße nach Aufnahme der Denkmalpflege geschätzt */
J.portikus37 = { ids:[], c:[-528,-346.8], ang:-.18, door:[0,4], foot:[[-1.9,.2],[1.9,.2],[1.9,2.4],[-1.9,2.4]], build:stufen(function (k, hi, lite) {
  const G = -.1, F = 1.35, S = 0xb7ad99, H = F+2.75, seg = lite ? 8 : 16;
  k.set(S); k.box(-1.75,G-.4,0,1.75,F,1.5,'z'); for (let i = 0; i < 7; i++) { const y = F-(i+1)*F/8; k.box(-1.15,G-.4,1.5+i*.3,1.15,y,1.8+i*.3,'zy'); } for (const s of [-1,1]) k.box(s*1.42-.24,G-.4,1.5,s*1.42+.24,F-.35,3.7,'zy');
  for (const s of [-1,1]) { const x = s*1.35; k.box(x-.24,F,.9,x+.24,F+.18,1.38); k.lathe(x,1.14,[[.2,F+.18],[.21,F+.26],[.165,F+.3],[.14,H-.22],[.19,H-.16],[.2,H-.08]],seg); k.box(x-.23,H-.08,.92,x+.23,H,1.36); k.box(x-.15,F,0,x+.15,H,.12,'z'); }
  k.box(-1.7,H,0,1.7,H+.34,1.5,'z'); k.box(-1.82,H+.34,0,1.82,H+.46,1.62,'z');
  // geschweifter Giebel: Bogen in der Mitte, seitlich gerade
  const L = [[-1.82,0],[-1.45,.04],[-1.15,.3],[-.7,.66],[0,.8],[.7,.66],[1.15,.3],[1.45,.04],[1.82,0]].map(p => [p[0],H+.46+p[1]]); k.shape(L, .02, 1.45); k.set(0x59615e); for (let i = 0; i < 8; i++) k.quad([L[i][0],L[i][1]+.05,1.66],[L[i+1][0],L[i+1][1]+.05,1.66],[L[i+1][0],L[i+1][1]+.05,0],[L[i][0],L[i][1]+.05,0]); k.set(0x9d937f); for (let i = 0; i < 8; i++) k.quad([L[i][0],L[i][1]-.06,1.66],[L[i+1][0],L[i+1][1]-.06,1.66],[L[i+1][0],L[i+1][1]+.05,1.66],[L[i][0],L[i][1]+.05,1.66]);
  k.set(0x8f8672); if (!lite) { k.push().move(0,H+.84,1.45).rotX(PI/2); k.lathe(0,0,[[.3,0],[.3,.08],[.2,.1],[0,.12]],14); k.pop(); }
  k.set(0x4a3a2e); feld(k,-.75,F,.75,H-.25,.05); scheibe(k,-.62,F+1,-.06,H-.4,.07,2,3); scheibe(k,.06,F+1,.62,H-.4,.07,2,3); k.set(S); k.box(-.9,F,0,-.75,H-.1,.12,'z'); k.box(.75,F,0,.9,H-.1,.12,'z');
})};

/* Raster R154: Geschäftshaus Eschollbrücker Straße 26: Raster aus weißen Pfeilern mit ockergelben Brüstungen, glatte Endfelder, Vordach, Treppenhaus mit senkrechten Lamellen. Achsen LoD2, Aufriss KartaView 10.2024 */
J.eschol26 = { ids:[], c:[-930,1330], ang:0, door:[-3,-12], foot:[[0,0],[.1,0],[.1,.1],[0,.1]], build:stufen(function (k, hi, lite) {
  const C = [-930,1330], h = y => y-k.base, G = h(131.5), O = h(146.75), U = G+4.35, S = 3.62, Y = 0xcbbd92, W = 0xd4d6d6, D = 0x4a4d50;
  vorsatz(k, C, [-918.3,1320.3], [-948.9,1348.5], .34, w => { const e = 5.5, n = 8, s = (w-2*e)/n;
    for (const [a, b] of [[0,e],[w-e,w]]) { k.set(W); feld(k,a,G-1,b,U,0); k.set(Y); feld(k,a,U,b,O,0); k.set(0x9b9c99); feld(k,a,G-1,b,G+.45,.02); const m = a ? w-1.6 : 3.6; for (let i = 0; i < 4; i++) { const y = i ? U+(i-1)*S+.75 : G+1.1; k.set(W); feld(k,m-.62,y-.1,m+.62,y+2.35,.02); scheibe(k,m-.52,y,m+.52,y+2.25,.03,2); } }
    for (let f = 0; f < 3; f++) { const y = U+f*S; k.set(Y); feld(k,e,y,w-e,y+1.12,0); k.set(W); feld(k,e,y+1.12,w-e,y+S,0); for (let i = 0; i < n; i++) { const x = e+i*s; if (!lite && (i*5+f*3)%7 < 2) { k.set(0xa9adae); feld(k,x+.3,y+1.2,x+s-.3,y+3.12,.03); k.set(0x8b8f91); for (let t = y+1.4; t < y+3.1; t += .24) feld(k,x+.3,t,x+s-.3,t+.03,.035); } else scheibe(k,x+.3,y+1.2,x+s-.3,y+3.12,.03,3); } k.set(W); k.box(e,y-.14,0,w-e,y+.14,.13,'z'); if (!lite) k.box(e,y+1.08,0,w-e,y+1.18,.12,'z'); }
    k.set(W); for (let i = 0; i <= n; i++) k.box(e+i*s-.17,U-.1,0,e+i*s+.17,O,.2,'zY');
    k.set(0xc3c6c6); k.box(e+s,G-.6,-1.5,w-e-s,U-.3,-1.3,'z'); for (let i = 1; i < n-1; i++) { const x = e+i*s; k.set(0x7f8789); feld(k,x+.2,G+.15,x+s-.2,G+3.3,-1.28); scheibe(k,x+.28,G+.45,x+s-.28,G+2.55,-1.26,2); scheibe(k,x+.28,G+2.65,x+s-.28,G+3.2,-1.26,2); }
    k.set(D); k.box(-.7,O,-1.2,w+.7,O+.2,.85); });
  vorsatz(k, C, [-909.6,1329.6], [-918.3,1320.3], .34, w => {
    k.set(Y); feld(k,0,U-.4,4.9,O,0); feld(k,7.7,U,w,O,0); k.set(W); feld(k,7.7,G-1,w,U,0); feld(k,0,G-1,4.9,U-.4,0); k.box(7.7,U-.1,0,w,U+.06,.08,'zY'); k.set(0x9b9c99); feld(k,7.7,G-1,w,G+.45,.02);
    for (let f = 0; f < 3; f++) { const y = U+f*S+1.2; k.set(W); feld(k,.3,y-.12,4.6,y+2.05,.015); scheibe(k,.45,y,4.45,y+1.92,.03,4); } scheibe(k,.5,G+.3,4.4,G+3.1,.03,3);
    k.set(W); feld(k,4.9,G-1,7.7,O,.02); for (let i = 0; i < 3; i++) for (let j = 0; j < (lite ? 5 : 10); j++) { const q = (O-G-1.4)/(lite ? 5 : 10), y = G+.9+j*q; scheibe(k,5.1+i*.88,y,5.62+i*.88,y+q-.22,.03,1); } k.set(0xdcdedd); for (let i = 0; i < 4; i++) k.box(4.85+i*.88,G-.5,0,5.05+i*.88,O,.3,'zxX');
    k.set(D); k.box(-.2,O,-1.2,w+.5,O+.2,.75); k.quad([0,G-1,-.4],[0,G-1,0],[0,O,0],[0,O,-.4]); k.set(Y); k.quad([w,G-1,0],[w,G-1,-.45],[w,O,-.45],[w,O,0]); });
  // Werbestele an der Einfahrt, nur Felder ohne Namen
  k.push().move(-911.4-C[0],0,1311.6-C[1]).rotY(.75); const T = G+.1; k.set(0x3f78a8); k.box(-1.05,T,-.16,1.05,T+6.9,.16); k.set(0xb4b9bb); k.box(-.92,T+.2,-.2,.92,T+6.75,.2); for (let i = 0; i < 7; i++) { k.set([0xc9ccce,0xb3312b,0xd4d7d8,0xb3312b,0x9c3a34,0xc9ccce,0x8f2f2a][i]); k.box(-.84,T+5.85-i*.86,-.23,.84,T+6.55-i*.86,.23); } k.pop();
})};

/* Raster R177: Parkhaus Schöfferstraße: drei offene Parkdecks, Dachdeck hinter hohem Rahmen, Felder aus Holzlatten, Treppenturm aus Beton. Umriss LoD2, Decks DOM1 (142,2 und 140,9 m), Aufriss Panoramax 04.2025 */
J.parkhaus_schoeffer = { ids:[], c:[-857,777], ang:0, door:[33,-8], foot:[[-32.2,-9.8],[25,-21.4],[31.5,10.7],[-26,22.4],[-28.3,10.2]], build:stufen(function (k, hi, lite) {
  const C = [-857,777], h = y => y-k.base, G = h(133.7), A = [-832,755.6], B = [-825.5,787.7], P = [-883,799.4], Q = [-889.2,767.2], HO = 0x7b573f, ST = 0x62686b, BE = 0xbab6a8, mix = (a, b, t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t], L = p => [p[0]-C[0], p[1]-C[1]];
  const platte = (p, y, d, c) => { const q = p.map(L); k.set(c); k.quad(...q.map(v => [v[0],y,v[1]]).reverse()); k.set(0x6f6e69); k.quad(...q.map(v => [v[0],y-d,v[1]])); }, N2 = mix(A,B,.52), S2 = mix(Q,P,.52);
  for (const [p, O] of [[[A,N2,S2,Q], h(142.2)], [[N2,B,P,S2], h(140.9)]]) for (let i = 0; i < 4; i++) { const y = O-i*2.83; if (y > G+.4 || i == 3) platte(p, Math.max(y, G+.06), .3, i ? 0x8d8b84 : 0xc9c8c1); }
  const front = (a, b, o) => vorsatz(k, C, a, b, .05, w => { let q = 7; const z = () => { q = (q*73+41)%101; return q/101; };
    const feldn = (u0, u1, O) => { const X = O+2.95, n = Math.max(2, Math.round((u1-u0)/2.5)), s = (u1-u0)/n; k.set(ST); for (let i = 0; i <= n; i++) k.box(u0+i*s-.08,G-.5,-.22,u0+i*s+.08,X,-.02,'z'); k.box(u0,X-.16,-.24,u1,X,.04);
      for (let i = 0; i < 4; i++) { const y = O-i*2.83; if (y < G-.6) break; k.set(ST); k.box(u0,y-.3,-.2,u1,y,.0,'z'); if (!lite || i < 2) { k.set(0xb9bfc1); for (const t of [.45,.95]) k.box(u0,y+t-.07,-.16,u1,y+t+.07,-.1); }
        for (let j = 0; j < n; j++) for (const e of [0,.5]) { if (z() > (i ? .42 : .6)) continue; const x = u0+(j+e)*s+.1, W = s*.42; k.set(z() > .5 ? HO : 0x6d4e3b); if (lite) { feld(k,x,y+.02,x+W,Math.min(y+2.52,X-.1),.06); continue; } const m = 5; for (let t = 0; t < m; t++) k.box(x+t*W/m,y+.02,.02,x+(t+.62)*W/m,Math.min(y+2.52,X-.1),.1,'z'); } } };
    if (!o) { feldn(0,w,h(142.2)); return; } if (o == 2) { feldn(0,w*.48,h(142.2)); feldn(w*.48,w,h(140.9)); return; }
    const u = 12.4, v = 18.8, X = h(142.2)+3.05; feldn(0,u,h(140.9)); feldn(v,w,h(142.2)); // Straßenseite: Treppenturm
    k.set(BE); k.box(u,G-1,-6,v,X,.12); k.set(0x9d998c); if (!lite) for (const y of [G+3,G+6.1,G+9.2]) k.box(u,y-.02,.12,v,y+.02,.125,'z'); for (const y of [G+3.6,G+6.3,G+9.2]) { k.set(0x24272a); feld(k,v-1.75,y,v-.65,y+1.05,.13); scheibe(k,v-1.6,y+.13,v-.8,y+.92,.14,1); } k.set(0xd5d6d3); feld(k,v-1.55,G,v-.45,G+2.1,.13); k.set(0xa3282a); for (const x of [.2,1.25]) k.box(u+x,G+.55,.12,u+x+.8,G+1.3,.4,'z'); });
  front(B, A, 1); front(A, Q, 0); front(Q, P, 2);
  vorsatz(k, C, P, B, .02, w => { k.set(BE); feld(k,0,G-1,w,h(140.9)+1.1,0); });
  k.set(0xb3afa3); for (const [x, z, y] of [[-841.5,773.5,144.9],[-884,781,145]]) { const q = L([x,z]); k.push().move(q[0],0,q[1]).rotY(.2); k.box(-4.2,h(141),-3.2,4.2,h(y),3.2); k.pop(); }
})};

/* Raster R177: Wohnhäuser Schöfferstraße: helle Lochfassade, Holz und graue Felder wechseln mit den Fenstern, Dachgeschoss dunkel zurückgesetzt. Umriss LoD2, Aufriss Panoramax 04.2025 */
const schoefferFront = (k, C, a, b, G, n, T, lite, flach) => vorsatz(k, C, a, b, .06, w => { const W = 0xdcd7c9, O = G+15.25, S = 3.02, HO = [0x80604a,0x85827b,0x86654c], frei = u => T.every(t => Math.abs(u-t) > 2.9);
  k.set(W); feld(k,0,G-1,w,O,0); const m = Math.round(w/4.9), s = w/m;
  for (let i = 0; i < m; i++) for (let f = 0; f < n; f++) { const u = i*s+.45, y = G+.35+f*S, v = (i+f)%2; if (!frei(u+1.9)) continue; const x = u+(v ? 2.35 : 0), p = u+(v ? 0 : 1.62); k.set(0x34383a); feld(k,x,y,x+1.5,y+2.35,.015); if (f) scheibe(k,x+.08,y+.08,x+1.42,y+2.27,.025,1); k.set(HO[(i*3+f*5)%3]); feld(k,p,y,p+2.25,y+2.35,.02); if (!lite && f) { k.set(0x3c4042); for (const t of [.35,.62,.9]) k.box(x,y+t,.04,x+1.5,y+t+.035,.07); } }
  for (const t of T) { k.set(0x8b8c88); feld(k,t-1.7,G,t+1.7,O-.6,.02); for (let y = G+2.9; y < O-1.5; y += 2.4) scheibe(k,t-1.2,y,t+.5,y+2.2,.035,1); k.set(0x4b5150); k.box(t-1.7,G+2.55,0,t+1.7,G+2.75,1.3); scheibe(k,t-1.4,G+.1,t+1.4,G+2.45,.035,2); }
  if (flach) { k.set(0xb4b2ab); k.box(0,O-.05,-.2,w,O+.3,.05); return; } k.set(0x54524e); feld(k,.3,O,w-.3,O+2.75,-.0); k.set(W); k.box(0,O-.12,-.1,w,O+.12,.1); if (!lite) for (let i = 0; i < m*2; i++) scheibe(k,(i+.25)*s/2,O+.7,(i+.75)*s/2,O+2.3,.02,1); k.set(0x4a4a49); k.box(-.4,O+2.75,-1,w+.4,O+3,.75); });
J.schoefferhaus = { ids:[], c:[-816,842], ang:0, door:[9,0], foot:[[0,0],[.1,0],[.1,.1],[0,.1]], build:stufen(function (k, hi, lite) {
  const C = [-816,842], G = k.base && 133.65-k.base; schoefferFront(k, C, [-807.4,872], [-820,809.4], G, 5, [11.2,33.1,55], lite); schoefferFront(k, C, [-832.8,812], [-821.8,867.3], G, 5, [], 1);
  schoefferFront(k, C, [-892.4,811.6], [-822.6,796.5], G-.2, 5, [14,36,58], 1, 1);
  for (const [a, b, g] of [[[-820,809.4],[-833,812],1],[[-822.6,796.5],[-824.4,788.1],0]]) vorsatz(k, C, a, b, .08, w => { k.set(0xdcd7c9); feld(k,0,G-1,w,G+15.3,0); k.set(0x8a8780); feld(k,w*.35,G+6.3,w*.75,G+12.2,.015); for (let f = 1; f < 5; f++) { k.set(0x34383a); feld(k,w*.42,G+f*3.02+.9,w*.68,G+f*3.02+1.6,.025); } });
})};

/* Raster R026: Eckhaus Hügelstraße 83: umlaufender Balkon vor dem zweiten Obergeschoss, darüber Mansarddach aus rotbraunen Schindeln. Höhen DOM1, Aufriss Panoramax 04.2025 */
J.huegel83 = { ids:[], c:[-443.5,481.3], ang:0, door:[2,14], foot:[[0,0],[.1,0],[.1,.1],[0,.1]], build:stufen(function (k, hi, lite) {
  const h = y => y-k.base, G = h(138.1), U = G+6.75, D = U+2.85, C = [-443.5,481.3], E = [[-452.6,474.6],[-449.1,491.2],[-434.4,488],[-437.9,471.4]], m = [-443.5,481.3], R = (d, y) => E.map(p => { const u = [(p[0]-m[0]), (p[1]-m[1])], l = Math.hypot(...u); return [u[0]*(1+d/l), y, u[1]*(1+d/l)]; });
  const ring = (a, b) => { for (let i = 0; i < 4; i++) { const j = (i+1)%4; k.quad(a[i], a[j], b[j], b[i]); } }, L = 0x9a7a70, W = 0xe6e5e1, M = 0x5f4038;
  k.set(L); ring(R(1.1,U), R(1.1,U+.34)); k.set(0xd8cfc8); k.quad(...R(1.1,U).reverse()); k.set(0xa9a7a1); k.quad(...R(1.1,U+.34)); // Balkonplatte
  k.set(W); ring(R(-.75,U+.3), R(-.75,D)); k.set(L); ring(R(1.0,D-.06), R(1.0,D+.26)); k.set(0xcfc6bf); k.quad(...R(1.0,D-.06).reverse()); k.set(0x7f5f56); ring(R(1.0,D+.26), R(-.2,D+.45));
  k.set(M); ring(R(-.2,D+.4), R(-1.25,D+2.9)); k.set(0x5f4a45); { const o = R(-1.0,D+2.9), a = [-1.2,h(152.9),-3.4], b = [1.0,h(152.9),3.4]; k.quad(o[0],o[1],b,a); k.quad(o[1],o[2],b,b); k.quad(o[2],o[3],a,b); k.quad(o[3],o[0],a,a); }
  for (let i = 0; i < 4; i++) { const a = E[i], b = E[(i+1)%4]; vorsatz(k, C, a, b, 0, w => { // Geländer, Türen, Gauben
    k.set(0x8d9190); k.box(-.55,U+1.28,.62,w+.55,U+1.33,.67); k.box(-.55,U+.5,.62,w+.55,U+.54,.66); if (!lite) for (let x = -.5; x < w+.5; x += .17) k.box(x,U+.5,.63,x+.025,U+1.3,.655);
    const n = 4; for (let j = 0; j < n; j++) { const u = (j+.5)*w/n; k.set(0xf2f1ee); feld(k,u-.75,U+(j%2 ? .4 : 1.2),u+.75,D-.4,-.52); scheibe(k,u-.65,U+(j%2 ? .5 : 1.3),u+.65,D-.5,-.5,2); k.set(M); k.box(u-.8,D+.75,-1.6,u+.8,D+2.55,-.3); k.set(0xe9e6e0); feld(k,u-.68,D+.95,u+.68,D+2.35,-.28); scheibe(k,u-.58,D+1.05,u+.58,D+2.25,-.26,2); } }); }
})};

/* Raster R011: Arkade Landgraf Georg Straße: runde rote Stützen. Lage aus dem Grundriss, Durchmesser und Farbe nach KartaView 09.2025 (geschätzt) */
J.lggstuetzen = { ids:[], c:[501.8,-32], ang:0, door:[0,-2], foot:[[0,0],[.1,0],[.1,.1],[0,.1]], build:stufen(function (k, hi, lite) {
  k.set(0x84504c); for (const [x, z] of [[506.75,-31.55],[501.9,-31.8],[497,-32]]) k.cyl(x-501.8, z+32, .36, -.4, 149.55-k.base, lite ? 10 : 18, false);
})};

/* Holzstraße: Giebel der Goldenen Krone, verputzt ohne Fenster bis auf eines unter dem First (Foto 2016, Commons). Das alte Werbebild am Giebel fehlt bewusst */
J.kronegiebel = { ids:[], c:[385.5,-.9], ang:0, door:[4,-3], foot:[[0,0],[.1,0],[.1,.1],[0,.1]], build:stufen(function (k, hi, lite) {
  const h = y => y-k.base; vorsatz(k, [385.5,-.9], [388,-2.8], [383.1,1], .05, w => { k.set(0xd6d5d0); k.shape([[0,h(140.8)],[w,h(140.8)],[w,h(153.8)],[3.06,h(157.05)],[0,h(153.8)]], 0, .02); k.set(0xd0c08e); k.box(0,h(145.6),0,.55,h(153.7),.05); k.set(0x96584c); k.box(0,h(140.8),0,.6,h(145.6),.06); scheibe(k,w*.42,h(153.2),w*.42+.6,h(154.2),.04,2); });
})};

/* Raster R049 und R096: heller Bau an der Eschollbrücker Straße. Lage LoD2, Höhen, Rücksprung und Vorbauten DOM1 und Luftbild 06.2025, Aufriss nach vier Fahrradfotos (KartaView 10.2024), Fensterteilung daraus abgeleitet */
J.escholl_hotel = { ids:[], c:[-623,1036.4], ang:0, door:[-1,-3], foot:[[0,0],[.1,0],[.1,.1],[0,.1]], build:stufen(function (k, hi, lite) {
  const C = [-623,1036.4], h = y => y-k.base, W = 0xccd9e4, S = 0x8393a8, RA = 0xe9edf0, GL = 0x8ea6b4, O = h(146.15), T0 = 2.35, B = h(136.95), Z = [137.75,140.75,143.75].map(h), H = 1.7, UV = [[0,0],[1,0],[1,1],[0,1]];
  const q = (u0, y0, u1, y1, z) => k.quad([u0,y0,z],[u1,y0,z],[u1,y1,z],[u0,y1,z], UV);
  // Fenstergruppe aus n Flügeln, etwas eingelassen
  const gruppe = (u, y, n, b, H, kampf) => { const w = n*b; k.set(RA); q(u,y,u+w,y+H,.008); k.set(GL, T.WIN, 1, 1, 20+(u*11+y*5)%60); for (let i = 0; i < n; i++) { const a = u+i*b+.07, e = u+(i+1)*b-.07; if (kampf) { q(a,y+.07,e,y+H-.62,.016); q(a,y+H-.52,e,y+H-.07,.016); } else q(a,y+.07,e,y+H-.07,.016); } if (!lite) { k.set(0xc4ccd2); k.box(u-.05,y-.08,0,u+w+.05,y,.09); k.set(0x9aa6b0); q(u-.04,y+H,u+w+.04,y+H+.05,.03); } };
  const reihe = (a, b, L, br = 1.12) => { const s = .32, w = L.reduce((x, n) => x+n*br+s, -s); let u = (a+b-w)/2; for (const n of L) { for (const y of Z) gruppe(u,y,n,br,H); u += n*br+s; } };
  const vorbau = (a, b) => { const z = .55, X = h(149.2), n = 6, s = (b-a-.3)/n, Y = [...Z,h(146.75)]; k.set(W); k.box(a,h(137.15),-T0-.1,b,X,z); k.set(RA); q(a+.08,h(137.3),b-.08,X-.3,z+.01); k.set(0xb7c1c9); k.box(a-.05,X-.12,-T0,b+.05,X+.06,z+.1); k.box(a-.05,h(137.05),0,b+.05,h(137.2),z+.08);
    for (const y of Y) for (let i = 0; i < n; i++) { const u = a+.15+i*s; k.set(0xc2cbd2); q(u+.07,y-.05,u+s-.07,y+1.6,z+.02); k.set(GL, T.WIN, 1, 1, 24+(i*17+y*9)%50); q(u+.13,y,u+s-.13,y+1.55,z+.03); }
    if (!lite) { k.set(0xc8d0d6); for (let i = 0; i <= n; i++) k.box(a+.15+i*s-.03,h(137.3),z,a+.15+i*s+.03,X-.3,z+.07,'z'); for (const y of Y) k.box(a+.1,y-.42,z,b-.1,y-.36,z+.05,'z'); } };
  vorsatz(k, C, [-602.5,1016.4], [-643.8,1056.4], 0, w => {
    k.set(W); q(0,B,w,O,0); q(19.5,-1.2,w,B,0); k.set(S); q(0,-1.2,19.5,B,0); k.set(0x4e5761); q(0,-1.2,19.5,h(133.75),.012); k.set(0xb3bcc4); q(19.5,-1.2,w,h(133.75),.012);
    k.set(W); k.quad([w,-1.2,0],[w,-1.2,-T0],[w,O,-T0],[w,O,0]); k.quad([0,-1.2,-T0],[0,-1.2,0],[0,O,0],[0,O,-T0]); k.set(0x77796f); k.quad([0,O-.12,0],[w,O-.12,0],[w,O-.12,-T0-.2],[0,O-.12,-T0-.2]); k.set(0xe3e8ec); k.box(-.03,O-.15,-.25,w+.03,O+.1,.05); k.box(0,h(149.1),-T0-.15,w,h(149.35),-T0+.1);
    reihe(.1,12.5,[2,3,3,2]); reihe(19.6,37.9,[2,3,3,3,3]); reihe(45.1,w-.2,[3,3,3]); vorbau(12.6,19.4); vorbau(38,45);
    const g = h(134.35); gruppe(.9,g,4,1.05,2.2,1); gruppe(5.8,g,3,1.05,2.2,1); gruppe(13,g,2,.95,2.2,1); for (const [u, n] of [[20.4,4],[25.6,3],[29.6,3],[33.6,3],[38.4,3],[42,2],[45.6,4],[50.4,4]]) gruppe(u,g,n,1.05,2.2,1);
    k.set(0x1f2326); q(16.1,h(133.4),17.4,h(136.1),.02); k.set(0x646f7e); k.box(9.2,h(136.75),0,19.8,h(137.15),1.35); k.set(0x55606e); k.box(9.2,h(137.15),1.25,19.8,h(137.3),1.4);
  });
})};

/* Raster R049: runder Eckbau in drei Stufen mit Flügel. Mitte, Radien und Höhen aus LoD2 und DOM1, Aufriss nach Fahrradfotos (KartaView 10.2024), Stützen und Rückwand im Erdgeschoss geschätzt. Der Hauskörper ist in haeuser.json entfernt */
J.escholl_rotunde = { ids:[], c:[-595.3,1013.3], ang:0, door:[2,-8], foot:[[-5,-.6],[-3.6,-3.6],[0,-5],[3.6,-3.6],[5,.6],[8.8,1.6],[14.3,7.6],[9.8,11.8],[6,8],[-4,3]], build:stufen(function (k, hi, lite) {
  const h = y => y-k.base, W = 0xccd9e4, S = 0x8393a8, RA = 0xe9edf0, GL = 0x8ea6b4, Z = [137.75,140.75,143.75].map(h), U = h(136.1), B = h(137.3), D = PI/180, UV = [[0,0],[1,0],[1,1],[0,1]];
  const p = (r, t, y) => [r*Math.sin(t*D), y, -r*Math.cos(t*D)];
  // Mantelstück von Winkel a (größer, von außen links) bis b
  const mantel = (r, y0, y1, a, b, n) => { for (let i = 0; i < n; i++) { const s = a+(b-a)*i/n, e = a+(b-a)*(i+1)/n; k.quad([...p(r,s,y0)],[...p(r,e,y0)],[...p(r,e,y1)],[...p(r,s,y1)]); } };
  const ring = (r0, r1, y, a, b, n, um) => { for (let i = 0; i < n; i++) { const s = a+(b-a)*i/n, e = a+(b-a)*(i+1)/n, Q = [p(r1,s,y),p(r1,e,y),p(r0,e,y),p(r0,s,y)]; k.quad(...(um ? Q.reverse() : Q)); } };
  const fenster = (r, t, y, H, br) => { const d = br/r/D/2; k.set(RA); mantel(r+.012,y,y+H,t+d,t-d,lite ? 2 : 4); for (const s of [1,-1]) { k.set(GL, T.WIN, 1, 1, 24+(t*3+y*11+s*7+600)%50); const a = s > 0 ? t+d*.95 : t-d*.04, b = s > 0 ? t+d*.04 : t-d*.95; k.quad(p(r+.03,a,y+.07),p(r+.03,b,y+.07),p(r+.03,b,y+H-.07),p(r+.03,a,y+H-.07),UV); } if (!lite) { k.set(0xc4ccd2); mantel(r+.09,y-.07,y,t+d*1.04,t-d*1.04,3); } };
  const n = lite ? 16 : 32, A = 128, E = -138;
  const m = lite ? 24 : 48; k.set(S); k.cyl(0,0,5.32,U,B,m,false); k.set(W); k.cyl(0,0,5.32,B,h(146.7),m,false); k.cyl(0,0,4.25,h(146),h(149.2),m,false); k.cyl(0,0,3.12,h(148.6),h(152.05),m,false);
  k.set(0x8d9096); ring(4.2,5.32,h(146.5),A,E,n); ring(3.1,4.25,h(149.05),A,E,n); k.set(0xe3e8ec); for (const [r, y] of [[5.36,146.6],[4.29,149.1],[3.16,151.95]]) mantel(r,h(y),h(y+.16),A,E,n); ring(5.05,5.36,h(146.76),A,E,n); ring(3.95,4.29,h(149.26),A,E,n); k.set(0x85807c); ring(0,3.16,h(152.05),180,-180,n);
  for (const y of Z) for (let t = 78; t > -112; t -= 28.5) fenster(5.32,t,y,1.7,2.05);
  for (let t = 78; t > -112; t -= 31) fenster(4.25,t,h(147.55),.95,1.7); for (let t = 90; t > -112; t -= 33) fenster(3.12,t,h(149.7),1.35,1.25);
  // Erdgeschoss: zurückgesetzte Wand mit hohen Fenstern, runde Stützen
  k.set(0xb9bdc0); ring(3,5.32,U,A,E,n,1); k.set(S); k.cyl(0,0,3.7,-.9,U,m,false); for (let t = 66; t > -110; t -= 34) { k.set(RA); mantel(3.72,h(133.75),h(135.95),t+13,t-13,3); k.set(0x7f929c, T.WIN, 1, 1, 60); k.quad(p(3.76,t+11.6,h(133.85)),p(3.76,t-11.6,h(133.85)),p(3.76,t-11.6,h(135.85)),p(3.76,t+11.6,h(135.85)),UV); }
  k.set(0xdfe4e8); for (const t of [88,52,16,-20,-56,-92]) { const q = p(4.85,t,0); k.cyl(q[0],q[2],.19,-1,U,lite ? 7 : 14,false); }
  // Flügel nach Osten, unten offen
  const C = [-595.3,1013.3], O = h(146.1), P = [[-590.2,1014.5],[-586.6,1014.7],[-580.8,1020.9],[-585.3,1025.2],[-588.6,1022.2]];
  const flach = (Q, y, um) => { const q = Q.map(e => [e[0]-C[0],y,e[1]-C[1]]); k.face(um ? q : q.reverse()); };
  const gruppe = (u, y, m, b, H) => { k.set(RA); k.quad([u,y,.01],[u+m*b,y,.01],[u+m*b,y+H,.01],[u,y+H,.01]); for (let i = 0; i < m; i++) { k.set(GL, T.WIN, 1, 1, 24+(i*17+u*13+y*7)%50); k.quad([u+i*b+.07,y+.07,.02],[u+(i+1)*b-.07,y+.07,.02],[u+(i+1)*b-.07,y+H-.07,.02],[u+i*b+.07,y+H-.07,.02],UV); } if (!lite) { k.set(0xc4ccd2); k.box(u-.04,y-.07,0,u+m*b+.04,y,.08); } };
  const seite = (a, b, L) => vorsatz(k, C, a, b, 0, w => { k.set(S); k.quad([0,U,0],[w,U,0],[w,B,0],[0,B,0]); k.set(W); k.quad([0,B,0],[w,B,0],[w,O,0],[0,O,0]); for (const [u, m, b] of L) for (const y of Z) gruppe(u,y,m,b,1.7); k.set(0xe3e8ec); k.box(-.02,O-.05,-.2,w+.02,O+.12,.04); });
  seite(P[2],P[1],[[1.3,2,1],[4.6,2,1]]); seite(P[1],P[0],[[.35,2,.85],[2.45,1,.8]]); seite(P[3],P[2],[]); seite(P[4],P[3],[[1.2,2,1]]);
  k.set(0x85807c); flach(P,O); k.set(0xb9bdc0); flach(P,U,1);
  const I = [[-590.4,1016.6],[-587.4,1016.8],[-583.5,1021],[-586.2,1023.6],[-588.6,1022.2]]; for (let i = 0; i < 4; i++) vorsatz(k, C, I[i+1], I[i], 0, w => { k.set(S); k.quad([0,-1,0],[w,-1,0],[w,U,0],[0,U,0]); k.set(0x7f929c, T.CURTAIN, Math.max(1,Math.round(w)), 1); k.quad([.3,h(133.9),.02],[w-.3,h(133.9),.02],[w-.3,U-.2,.02],[.3,U-.2,.02],UV); });
  k.set(0xdfe4e8); for (const [x, z] of [[-586.8,1015.4],[-582,1020.7],[-585.2,1024.2]]) k.cyl(x-C[0],z-C[1],.19,-1,U,lite ? 7 : 14,false);
})};

/* Raster R026: Neckarstraße, Bau mit Fitnessstudio. Umriss und Höhe aus LoD2, Aufriss nach Straßenfotos 08.2025 (Panoramax, wegavision), Teilung geschätzt. Vor dem vorhandenen Hauskörper, ohne Schriftzüge. */
J.neckar_fitness = { ids:[], c:[-402,315], ang:0, door:[-6,0], foot:[[0,0],[.1,0],[.1,.1],[0,.1]], build:stufen(function (k, hi, lite) {
  const C = [-402,315], h = y => y-k.base, y0 = 138.1, M = 0xaaa28f, M2 = 0x8d8676, L = 0x34363a, UV = [[0,0],[1,0],[1,1],[0,1]];
  const q = (u0, a, u1, b, z) => k.quad([u0,h(y0+a),z],[u1,h(y0+a),z],[u1,h(y0+b),z],[u0,h(y0+b),z], UV);
  const front = (a, b, offen) => vorsatz(k, C, a, b, 0, w => {
    const n = Math.max(1, Math.round(w/2.45)), s = w/n;
    k.set(0x2f3235); q(0,-.8,w,4.2,.1); // Rahmen der Glasfront, davor einzelne Scheiben mit Oberlicht
    for (let i = 0; i < n; i++) { if (i%7 == 3) k.set(0xc9c5b8); else k.set(0x5d6567, T.WIN, 1, 1, 22+(i*23)%55); q(i*s+.05,.25,(i+1)*s-.05,2.85,.13); k.set([0x6f7d74,0x7b877f,0x66736c][i%3]); q(i*s+.05,2.95,(i+1)*s-.05,4,.13); }
    k.set(M2); k.quad([0,h(y0+4.2),.1],[w,h(y0+4.2),.1],[w,h(y0+4.2),.7],[0,h(y0+4.2),.7]); // Untersicht des auskragenden Bands
    k.set(M); q(0,4.2,w,5.75,.7); q(0,8.25,w,9.65,.7); k.set(L); q(0,5.75,w,8.25,.62); k.set(0xd2d2cc); q(0,9.55,w,9.7,.72);
    k.set(M); k.quad([0,h(y0+9.7),.72],[w,h(y0+9.7),.72],[w,h(y0+9.7),-.3],[0,h(y0+9.7),-.3]);
    for (const [u, r] of [[0,-1],[w,1]]) { const P = [[u,h(y0+4.2),0],[u,h(y0+4.2),.7],[u,h(y0+9.7),.7],[u,h(y0+9.7),0]]; k.quad(...(r < 0 ? P : P.reverse())); }
    k.set(0x6f7072); const d = lite ? .5 : .25; for (let y = 5.75+d/2; y < 8.2; y += d) q(0,y,w,y+d*.36,.635); // Sonnenlamellen
    k.set(L); for (let i = 1; i < n; i++) if (i%2 == 0 || !lite) q(i*s-.03,5.75,i*s+.03,8.25,.65);
    k.set(M2); for (const y of [4.72,5.23,8.72,9.18]) q(0,y,w,y+.03,.71); // Fugen der Metalltafeln
    if (offen) for (const u of [w*.36,w*.73]) { k.set(0x4d565b, T.WIN, 2, 1, 40); q(u,5.85,u+3.6,8.15,.66); } // zwei Felder mit hochgezogenen Lamellen
  });
  front([-408.9,283],[-394.9,348.2],1); front([-394.9,348.2],[-385.9,346.3]); front([-401,278.7],[-408.9,283]);
  vorsatz(k, C, [-408.9,283], [-394.9,348.2], .7, w => { k.set(0xb3202a); k.box(41.5,h(y0+5.1),.05,42,h(y0+8.9),1.5); k.set(0xe9e6e2); for (const z of [.35,1.1]) k.box(41.46,h(y0+5.7),z,42.04,h(y0+8.3),z+.08); });
})};

/* Raster R079: Lagerplatz an der Stelle der abgerissenen Halle. Lage nach Luftbild 06.2025 (HVBG), Höhen geschätzt. */
J.dolivo_lager = { ids:[], c:[-1000,-310], ang:0, door:[8,4], foot:[[-17.5,-46],[1.5,-44.5],[-.5,-11.5],[-19.5,-13]], build:stufen(function (k, hi, lite) {
  const B = (x, z, l, b, H, w = 0, y = 0) => { k.push().move(x+1000,y,z+310).rotY(w); k.box(-l/2,y ? 0 : -.4,-b/2,l/2,H,b/2); k.pop(); }, z = (i, m) => (i*37+11)%m/m;
  // Becken oder Halle mit grüner Plane
  k.set(0xc9ccc8); B(-1008.7,-338.8,19.4,33.4,1.1,-.07); k.set(0x2a5a5c); B(-1008.7,-338.8,18.6,32.6,1.45,-.07);
  // Holzstapel, vier Reihen mit wechselnder Höhe
  const HO = [0xb08a5c,0xc3a272,0x9c7a52,0xd0c3a6];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const g = r*9+i; if (z(g,7) < .12) continue; k.set(HO[g%4]); B(-1019.4+r*3.1+z(g,5)*.5,-317.2+i*2.7,2.7,1.15+z(g,3)*.5,.8+z(g,8)*1.5,-.06+z(g,9)*.12); if (z(g,4) > .4) { k.set(HO[(g+1)%4]); B(-1019.3+r*3.1,-316+i*2.7,2.5,1,.7+z(g,6),-.05); } }
  k.set(0xe4e3dd); for (const [x, e, l, b, H] of [[-1005.5,-312.5,5.4,8,2.1],[-998.6,-314,2,6.6,1.8]]) B(x,e,l,b,H,-.07);
  // Reihen mit Steinen und Trägern
  const ST = [0x9d9a92,0x84817a,0xb1ada2,0x7b726a];
  for (let r = 0; r < 5; r++) for (let i = 0; i < 8; i++) { const g = r*8+i+50; if (z(g,9) < .15) continue; k.set(ST[g%4]); B(-1002.2+i*2.5,-301.5+r*3.6+(r > 2 ? 3 : 0),2.2,.8+z(g,4),.4+z(g,7)*.8,z(g,5)*.3-.1); }
  // Erdhaufen
  const hauf = (x, e, r, H, c) => { const n = lite ? 8 : 14, X = x+1000, Z = e+310; k.set(c); for (let i = 0; i < n; i++) { const p = (j, f, y) => { const a = j%n/n*2*PI, R = r*f*(.85+.3*z(j%n,7)); return [X+Math.cos(a)*R,y,Z+Math.sin(a)*R]; }; k.quad(p(i+1,1,-.3),p(i,1,-.3),p(i,.55,H*.7),p(i+1,.55,H*.7)); k.quad(p(i+1,.55,H*.7),p(i,.55,H*.7),p(i,.02,H),p(i+1,.02,H)); } };
  hauf(-998.5,-276.5,6.5,2.2,0x7f766b); hauf(-988,-339,5.5,2.4,0x75624f); hauf(-988,-320,2.6,1.3,0x5e5a54);
  // Container, Mulden und Auflieger
  for (let i = 0; i < 5; i++) { k.set([0xe2e0d8,0xb9b6ac,0xd9d3c4,0x9aa3a6,0xe6e4de][i]); B(-1021.8,-355+i*7.4,2.45,6.1,2.55,-.07); }
  k.set(0x6e5046); B(-996,-268.3,7,2.4,1.7,.05); B(-994.4,-328.6,4.4,2,1.4,.3); k.set(0x7a5844); B(-994,-325.4,4.4,2,1.4,.25);
  k.set(0xe9e9e6); B(-1021.5,-274.5,2.5,13.4,2.8,-.06,1.1); k.set(0x2b2c2e); for (const e of [-279,-270.4,-269.2]) B(-1021.3,e,2.3,.95,1,-.06);
  // runde helle Scheibe auf dem Asphalt
  k.set(0xd8d6cf); k.cyl(44,-15,4,-.3,.12,lite ? 16 : 32,true); k.set(0xb9b6ac); k.cyl(44,-15,3.4,-.3,.14,lite ? 16 : 32,true);
})};

/* Raster R012: Hochhaus Rheinstraße Ecke Neckarstraße. Umriss und Höhe aus LoD2, Achsen, Geschosse, Pfeiler und Farben nach freien Straßenfotos (KartaView 09.2025, Panoramax wegavision 08.2025), Südseite und Dachaufbau geschätzt. Der Hauskörper ist in haeuser.json entfernt */
J.neckarturm = { ids:[], c:[-514,138.5], ang:0, door:[-4,-9.5], foot:[[-13.7,-5.8],[10,-10.6],[13.4,5.7],[-9.8,10.6]], build:stufen(function (k, hi, lite) {
  const C = [-514,138.5], h = y => y-k.base, Y = 135.8, O = h(178.6), E = h(Y+4.2), G = h(Y+3.45), S = 0x575c5d, S2 = 0x44494b, RA = 0xe6e7e2, GL = 0xa9bcc4, UV = [[0,0],[1,0],[1,1],[0,1]], g = 3.13;
  const q = (u0, y0, u1, y1, z) => k.quad([u0,y0,z],[u1,y0,z],[u1,y1,z],[u0,y1,z], UV);
  const P = [[-527.7,132.7],[-504,127.9],[-500.6,144.2],[-523.8,149.1]];
  const seite = (a, b, n, oeff, unten, B0 = 136.06, B1 = 136.06) => vorsatz(k, C, a, b, 0, w => { const p = 3.62, r = (w-(n-1)*p)/2;
    k.set(S); q(0,E,w,O,0);
    if (!lite) { k.set(S2); for (let i = 0; i < 12; i++) for (const y of [.42,2.78]) q(0,E+i*g+y,w,E+i*g+y+.025,.006); for (let i = 0; i < n; i++) for (const s of [-1.42,1.42]) q(r+i*p+s-.012,E,r+i*p+s+.012,O,.006); }
    for (let f = 0; f < 12; f++) for (let i = 0; i < n; i++) { const u = r+i*p, y = E+f*g+.48, m = (i*7+f*11+n)%9;
      k.set(RA); q(u-1.36,y,u+1.36,y+2.26,.014); if (!lite) { k.set(0x7c807d); q(u-1.27,y+.09,u+1.27,y+2.17,.022); k.set(RA); q(u-1.21,y+.15,u+1.21,y+2.11,.03); }
      k.set(m < 3 ? 0xb9c2c2 : GL, T.WIN, 1, 1, 24+(i*23+f*17)%55); for (const s of [-1,1]) q(u+(s < 0 ? -1.14 : .03),y+.66,u+(s < 0 ? -.03 : 1.14),y+2.05,.04); k.set(0xb9c6c2); q(u-1.14,y+.2,u+1.14,y+.6,.04);
      if (hi && m < 2) { k.set(0xd5d7d2); for (let j = 0; j < 7; j++) q(u-1.13,y+2-j*.12,u+1.13,y+2.06-j*.12,.047); } } // halb geschlossene Jalousien
    // Erdgeschoss: Pfeiler, dahinter zurückgesetztes Glas
    k.set(S); q(0,G,w,E,0); let u0 = 0; for (const [a, b] of [...oeff,[w,w]]) { q(u0,-1.2,a,G,0); if (a < w) { const t = unten; k.quad([a,-1.2,-t],[a,-1.2,0],[a,G,0],[a,G,-t]); k.quad([b,-1.2,0],[b,-1.2,-t],[b,G,-t],[b,G,0]); k.set(0x8b8c88); k.quad([a,G,-t],[b,G,-t],[b,G,0],[a,G,0]); 
        { const y = u => h(B0+(B1-B0)*u/w); k.set(0x74726c); k.quad([a,y(a),0],[b,y(b),0],[b,y(b)+.05,-t],[a,y(a)+.05,-t]); }
        k.set(0x202426); q(a,-1.2,b,G,-t+.01); const m = Math.max(2,Math.round((b-a)/1.5)), s = (b-a)/m; for (let i = 0; i < m; i++) { k.set(0x56656c, T.WIN, 1, 1, 30+(i*19)%45); q(a+i*s+.05,h(Y+.3),a+(i+1)*s-.05,G-.5,-t+.03); } k.set(S); } u0 = b; }
    k.set(0xd9dad5); k.box(-.03,O-.02,-.35,w+.03,O+.12,.04); });
  seite(P[1],P[0],6,[[2.6,8],[9.6,15.2],[16.8,22.4]],3);
  seite(P[2],P[1],4,[[.5,6.4],[8.1,14.3]],1.6,136.5,136.09);
  seite(P[3],P[2],6,[[2.4,7.6],[9.2,14.4],[16,21.2]],.4,136.5,136.5);
  seite(P[0],P[3],4,[[3.3,10.6],[11.9,15.9]],.3,136.05,136.5);
  // Dach: Kies, heller Rand, zurückgesetzter Technikaufbau (Luftbild 06.2025)
  const M = [-513.6,138.4], n = (p, s, y) => [M[0]+(p[0]-M[0])*s-C[0], y, M[1]+(p[1]-M[1])*s-C[1]];
  k.set(0x9a9a95); k.face(P.map(p => n(p,.985,O-.25)).reverse());
  const A = P.map(p => n(p,.5,0)); k.set(0x8f9391); for (let i = 0; i < 4; i++) { const a = A[(i+1)%4], b = A[i]; k.quad([a[0],O-.3,a[2]],[b[0],O-.3,b[2]],[b[0],O+2.4,b[2]],[a[0],O+2.4,a[2]]); } k.set(0xa9aaa6); k.face(P.map(p => n(p,.5,O+2.4)).reverse());
  if (!lite) { k.set(0x6d7072); k.cyl(1.5,-1,.06,O+2.4,O+7.5,6,true); k.cyl(-2.5,1,.05,O+2.4,O+5.6,6,true); }
  vorsatz(k, C, P[0], P[3], .02, w => { k.set(0x24408f); q(3.4,G-.62,6.9,G-.06,-.02); k.set(0x4c8f86); q(7,G-.62,10.5,G-.06,-.02); if (!lite) { k.sign('Lofty Perücken', 5.15, G-.34, .01, .3, { color:'#f2f2ee' }); k.sign('Ihr Perücken Spezialist', 8.75, G-.34, .01, .2, { color:'#f2f2ee' }); } });
})};

/* Raster R012: Nachbarhaus aus dunklem Granit mit Durchfahrt zum Hof. Umriss und Höhe aus LoD2, Aufriss der Straßenseite nach denselben Fotos, Hofseiten geschätzt. Der Hauskörper ist in haeuser.json entfernt */
J.rhein_granit = { ids:[], c:[-549,148], ang:0, door:[-7,-11.5], foot:[[6.2,-14],[13.3,20.8],[-.4,23.6],[-4.8,2.2],[-7.9,-11.5]], build:stufen(function (k, hi, lite) {
  const C = [-549,148], h = y => y-k.base, Y = 135.95, O = h(150.5), E = h(Y+4.55), G = h(Y+3.5), S = 0x586062, S2 = 0x474e50, RA = 0xdcdfdc, GL = 0x9db0ba, UV = [[0,0],[1,0],[1,1],[0,1]], g = 3.3;
  const q = (u0, y0, u1, y1, z) => k.quad([u0,y0,z],[u1,y0,z],[u1,y1,z],[u0,y1,z], UV);
  const N = [[-542.8,134],[-564,137.8]], P = [N[0],N[1],[-561.2,151.5],[-553.8,150.2],[-549.4,171.6],[-535.7,168.8]];
  // Fensterband: heller Rahmen, dazwischen breite helle Pfosten
  const band = (a, b, n) => { const s = (b-a)/n; for (let f = 0; f < 3; f++) { const y = E+f*g+.62; k.set(RA); q(a,y,b,y+1.85,.012); for (let i = 0; i < n; i++) { k.set((i*5+f*3)%7 < 2 ? 0xa9b4b8 : GL, T.WIN, 1, 1, 22+(i*19+f*29)%55); q(a+i*s+.2,y+.12,a+(i+1)*s-.2,y+1.72,.026); }
    if (!lite) { k.set(0xc6cac8); k.box(a-.05,y-.08,0,b+.05,y,.12); for (let i = 0; i <= n; i++) k.box(a+i*s-.13+(i ? 0 : .13)-(i == n ? .13 : 0),y,0,a+i*s+.13+(i ? 0 : .13)-(i == n ? .13 : 0),y+1.85,.09,'z'); } } };
  const wand = (a, b, unten, fn) => vorsatz(k, C, a, b, 0, w => { k.set(S); q(0,G,w,O,0); if (unten) q(0,-1.2,w,G,0); fn?.(w); k.set(0x8c9191); k.box(-.03,O-.02,-.3,w+.03,O+.1,.04); });
  wand(N[0],N[1],0,w => { const T1 = 2.6, L = 14; band(.7,w-.6,9);
    k.set(S2); if (!lite) for (const y of [E+.3,E+g+.3,E+2*g+.3]) q(0,y,w,y+.025,.006);
    const pf = (a, b, t) => { k.set(S); q(a,-1.2,b,G,0); k.quad([b,-1.2,0],[b,-1.2,-t],[b,G,-t],[b,G,0]); k.quad([a,-1.2,-t],[a,-1.2,0],[a,G,0],[a,G,-t]); };
    pf(0,1.2,T1); pf(5.6,6.6,.9); pf(12.6,14.3,T1); pf(20.1,w,L);
    k.set(0x9a9690); k.quad([0,G,-T1],[14.3,G,-T1],[14.3,G,0],[0,G,0]); k.quad([14.3,G,-L],[20.1,G,-L],[20.1,G,0],[14.3,G,0]);
    k.set(0x1f2325); q(0,-1.2,14.3,G,-T1); for (let i = 0; i < 8; i++) { k.set(0x4f5e66, T.WIN, 1, 1, 30+(i*19)%45); q(1.3+i*1.4,h(Y+.35),2.6+i*1.4,G-.4,-T1+.02); }
    k.set(0x74726c); k.quad([0,h(136.1),0],[14.3,h(136.08),0],[14.3,h(136.18),-T1],[0,h(136.2),-T1]); k.quad([14.3,h(136.08),0],[20.1,h(136.06),0],[20.1,h(136.22),-L],[14.3,h(136.36),-L]);
    k.set(0x4a4f50); k.quad([14.3,-1.2,-L],[14.3,-1.2,-T1],[14.3,G,-T1],[14.3,G,-L]); // Wand der Durchfahrt
    k.set(0x5fb6cf); for (const u of [6.1,13.45,20.9]) q(u-.42,h(Y+.5),u+.42,h(Y+2.3),.012); k.set(0xe4ecec); q(6.75,G-1.05,12.45,G-.12,.01); // blaue Tafeln an den Pfeilern, helles Tuch
    if (!lite) { k.sign('Reparaturen', 9.9, G-.5, .02, .3, { color:'#3a4a52' }); for (const u of [13.45,20.9]) k.sign('P', u, h(Y+1.6), .02, .42, { color:'#ffffff' }); k.sign('Berlitz', 3.4, E+3.05, .06, .5, { color:'#3d55b8' }); k.sign('CARE VISION', 9.2, E+3.05, .06, .42, { color:'#3a93b8' }); }
  });
  wand([-535.7,168.8],N[0],1,w => { band(1,17,8); k.set(0x4f5e66, T.WIN, 3, 1, 40); q(w-14,h(Y+.4),w-4,G-.3,.012); });
  wand([-549.4,171.6],[-535.7,168.8],1,w => band(1,w-1,6)); wand([-553.8,150.2],[-549.4,171.6],1,w => { band(1,w-1,9); k.set(0x4f5e66, T.WIN, 5, 1, 40); q(2,h(Y+.4),w-2,G-.3,.012); });
  wand([-561.2,151.5],[-553.8,150.2],0,w => band(.8,w-.8,3));
  wand(N[1],[-561.2,151.5],0);
  k.set(0x86898a); for (const I of [[0,1,2,3],[0,3,4,5]]) k.face(I.map(i => [P[i][0]-C[0],O-.15,P[i][1]-C[1]]));
})};

/* Raster R012: helles Geschäftshaus Rheinstraße mit drei Fensterbändern, westlicher Teil auf weißen Stützen über dem Gehweg. Umriss und Höhe aus LoD2, Durchfahrt aus dem Kataster, Aufriss nach Fahrradfotos (KartaView 09.2025, Panoramax wegavision 05.2025), Rückseite geschätzt. Der Hauskörper ist in haeuser.json entfernt */
J.rhein_stuetzen = { ids:[], c:[-584,146], ang:0, door:[-4,-6], foot:[[14.7,-6.9],[17,7],[12.6,7.4],[-11.2,11.3],[-13,2.6],[-20.5,4.2],[-21.6,-1],[-13.8,-2.4]], build:stufen(function (k, hi, lite) {
  const C = [-584,146], h = y => y-k.base, Y = 135.95, O = h(150.5), E = h(Y+4.3), G = h(Y+3.65), S = 0xa9a59c, GR = 0x5d6a69, RA = 0xd5dad8, GL = 0x7f97a4, UV = [[0,0],[1,0],[1,1],[0,1]], g = 3.35;
  const q = (u0, y0, u1, y1, z) => k.quad([u0,y0,z],[u1,y0,z],[u1,y1,z],[u0,y1,z], UV);
  const N = [[-564,137.7],[-597.8,143.6],[-598.8,137.7],[-606.7,139.4],[-604.5,150.2],[-597,148.6],[-595.2,157.3],[-571.4,153.4],[-561.2,151.5]];
  // Fensterband: schmale helle Pfosten, dazwischen einzelne graue Felder
  const band = (a, b) => { const n = Math.max(2,Math.round((b-a)/1.12)), s = (b-a)/n; for (let f = 0; f < 3; f++) { const y = E+f*g+.95; k.set(RA); q(a,y,b,y+1.75,.012); for (let i = 0; i < n; i++) { if (i%4 == 3) k.set(0x7c8988); else k.set((i*5+f*3)%7 < 2 ? 0xaab5ba : GL, T.WIN, 1, 1, 22+(i*19+f*29)%55); q(a+i*s+.07,y+.08,a+(i+1)*s-.07,y+1.67,.026); } if (!lite) { k.set(0x8d8f8a); k.box(a-.04,y-.07,0,b+.04,y,.1); } } };
  const wand = (a, b, unten, fn) => vorsatz(k, C, a, b, 0, w => { k.set(S); q(0,E,w,O,0); if (unten) q(0,-1.2,w,E,0); if (!lite) { k.set(0x9d9284); for (let u = 2.9; u < w-1; u += 2.9) q(u,E,u+.02,O,.006); } fn?.(w); k.set(0xc2bcb0); k.box(-.03,O-.02,-.3,w+.03,O+.1,.05); });
  const granit = w => { k.set(GR); q(0,G,w,E,.02); };
  wand(N[0],N[1],0,w => { band(.8,w-.5); granit(w); const L = 14;
    k.set(0xe2e2dd); q(0,-1.2,.9,G,0); q(4.9,-1.2,5.5,G,0); k.set(0xbfbab0); k.quad([.9,-1.2,0],[.9,-1.2,-L],[.9,G,-L],[.9,G,0]); k.quad([4.9,-1.2,-L],[4.9,-1.2,0],[4.9,G,0],[4.9,G,-L]); k.set(0xa9a49a); k.quad([.9,G,-L],[4.9,G,-L],[4.9,G,0],[.9,G,0]);
    k.set(0x74726c); k.quad([.9,h(136.06),0],[4.9,h(136.08),0],[4.9,h(136.3),-L],[.9,h(136.26),-L]); k.quad([5.5,h(136.08),0],[w,h(136.18),0],[w,h(136.2),-.35],[5.5,h(136.1),-.35]);
    k.set(0x1d2427); q(5.5,-1.2,w,G,-.35); k.quad([5.5,G,-.35],[w,G,-.35],[w,G,0],[5.5,G,0]); const n = 9, s = (w-5.5)/n; for (let i = 0; i < n; i++) { const u = 5.5+i*s; for (const t of [0,1]) { k.set(0x5a6d76, T.WIN, 1, 1, 28+(i*19+t*7)%45); q(u+.25+t*(s-.5)/2,h(Y+.45),u+.2+(t+1)*(s-.5)/2,G-.35,-.33); } k.set(0xe2e2dd); k.box(u+s-.16,-1.2,-.35,u+s+.16,G,0,'z'); } });
  wand(N[1],N[2],0,w => { granit(w); });
  wand(N[2],N[3],0,w => { band(.5,w-.4); granit(w); });
  wand(N[3],N[4],0,w => { granit(w); for (let f = 0; f < 3; f++) { k.set(RA); q(2.4,E+f*g+.95,4.8,E+f*g+2.7,.012); k.set(GL, T.WIN, 1, 1, 30+f*13); q(2.5,E+f*g+1.03,4.7,E+f*g+2.62,.026); } });
  wand(N[4],N[5],1); wand(N[5],N[6],1); wand(N[6],N[7],1,w => band(1,w-1)); wand(N[7],[-566.2,152.4],1,w => band(.6,w-.4)); wand([-566.2,152.4],N[8],0,w => band(.5,w-.5));
  // zurückgesetztes Erdgeschoss unter dem westlichen Teil, Decke und runde weiße Stützen
  vorsatz(k, C, N[1], [-605.7,145.3], 0, w => { k.set(0x1d2427); q(0,-1.2,w,G,0); for (let i = 0; i < 4; i++) { k.set(0x5a6d76, T.WIN, 1, 1, 30+i*11); q(.2+i*w/4,h(Y+.4),(i+1)*w/4,G-.3,.02); } });
  vorsatz(k, C, [-605.7,145.3], N[4], 0, w => { k.set(0x1d2427); q(0,-1.2,w,G,0); });
  const D = [N[1],N[2],N[3],[-605.7,145.3]].map(p => [p[0]-C[0],G,p[1]-C[1]]); k.set(0x9b9a96); k.face(D); k.set(0x74726c); k.face(D.map((p, i) => [p[0],h([136.19,136.18,136.14,136.2][i]),p[2]]).reverse()); k.set(0x9b9a96); k.face(D.slice().reverse().map(p => [p[0],G+.02,p[2]]));
  k.set(0xe4e5e2); for (const [x, z] of [[-599.4,138.4],[-602.8,139.1],[-606,139.9]]) k.cyl(x-C[0],z-C[1],.17,-1.2,G,lite ? 7 : 14,false);
  k.set(0x8b8c8a); for (const I of [[0,1,6,7,8],[1,2,3,4,5],[1,5,6]]) k.face(I.map(i => [N[i][0]-C[0],O-.15,N[i][1]-C[1]]));
})};
/* Innenstadt J Ende */

/* >>> JUSTIZ (Paket justiz) */
const UVJ = [[0,0],[1,0],[1,1],[0,1]];
// Wand mit rechteckigen Löchern: L = Reihen { y, h, us:[[a,b]...] }. farbe() setzt den Wandton, scheibe(a,b,reihe,z) zeichnet, was im Loch sitzt, laib: Ton der Leibung. In der Ferne ohne Tiefe
const lochwand = (k, u0, u1, y0, y1, L, d, farbe, laib, bild) => { const q = (a, b, c, e) => { if (c-a > 1e-3 && e-b > 1e-3) k.quad([a,b,0],[c,b,0],[c,e,0],[a,e,0]); };
  farbe(); if (!k.hi) { q(u0, y0, u1, y1); for (const r of L) for (const [a, b] of r.us) bild(a, b, r, .03); return; }
  let y = y0; for (const r of L) { farbe(); q(u0, y, u1, r.y); let a = u0; for (const [s, e] of r.us) { q(a, r.y, s, r.y+r.h); a = e; } q(a, r.y, u1, r.y+r.h); y = r.y+r.h;
    for (const [s, e] of r.us) { k.set(laib); const Y = r.y+r.h; k.quad([s,r.y,-d],[s,r.y,0],[s,Y,0],[s,Y,-d]); k.quad([e,r.y,0],[e,r.y,-d],[e,Y,-d],[e,Y,0]); if (!r.offen) k.quad([s,r.y,0],[e,r.y,0],[e,r.y,-d],[s,r.y,-d]); k.quad([s,Y,-d],[e,Y,-d],[e,Y,0],[s,Y,0]); bild(s, e, r, -d); } }
  farbe(); q(u0, y, u1, y1); };
const zufall = (a, b) => { const s = sin(a*12.9898+b*78.233)*43758.5453; return s-floor(s); };

/* ---------- Altes Amtsgericht, Mathildenplatz 12 ("Neues Gerichtsgebäude", 1903 bis 1905) ----------
   Umriss und Dach aus LoD2 und DOM1. Alle Straßenseiten nach sieben Fotos auf Wikimedia Commons (Aidexxx, 2015), Fensterachsen ausgemessen.
   Ostseite: Achsen gleichmäßig verteilt (geschätzt), ebenso die Höfe. x nach Osten, z nach Süden, gedreht um .216. Höhen über 139,4 */
J.amtsgericht = { ids:[], c:[-5,-336], ang:.216, door:[-28.6,0], frei:1, foot:[[-28,-16.35],[-8,-16.35],[-8,-20],[8.3,-20],[8.3,-16.35],[27.1,-16.35],[27.1,16.5],[-27.1,16.5]], build(k) {
  const hi = k.hi, fein = hi && !k.lite, B = 139.4-k.base, h = y => y+B, R = 0x9b715f, R2 = 0x85604f, BO = 0x8d6555, BA = 0x4b4946, W = 0xe6e3da, AT = 0xd3d6d8, wc = 0xeceae4, wz = () => floor(k.rnd()*255);
  const kasten = (a, b, z0, c, d, z1, s = 'z') => k.box(a, h(b), z0, c, h(d), z1, s), flaeche = (a, b, c, d, z = 0) => k.quad([a,h(b),z],[c,h(b),z],[c,h(d),z],[a,h(d),z]), glas = (a, b, c, d, z, n, m, t = wc) => { k.set(t, T.WIN, n, m, wz()); k.quad([a,h(b),z],[c,h(b),z],[c,h(d),z],[a,h(d),z],UVJ); };
  const putz = () => k.set(W), quader = () => k.set(R, T.ASHLAR, 10, 5), bossen = () => k.set(BO, T.ASHLAR, 11, 5), glatt = () => k.set(R);
  // Flachbogenfenster mit Sandsteinrahmen, Ohren, Schlussstein und Sohlbank
  const rahmen = (u, y, b, H) => { const f = .3, x = b/2; k.set(R); if (!hi) { flaeche(u-x-f, y-.2, u+x+f, y+H+.3, .02); glas(u-x, y, u+x, y+H, .05, 4, 5); return; }
    if (!fein) { flaeche(u-x-f, y-.2, u-x, y+H-.05, .05); flaeche(u+x, y-.2, u+x+f, y+H-.05, .05); flaeche(u-x, y-.2, u+x, y, .05); const D = [[u-x,y+H-.24],[u-x*.5,y+H-.06],[u+x*.5,y+H-.06],[u+x,y+H-.24],[u+x+f,y+H-.05],[u,y+H+.36],[u-x-f,y+H-.05]]; k.shape(D.map(p => [p[0],h(p[1])]), 0, .05); k.set(R2); flaeche(u-.17, y+H-.04, u+.17, y+H+.5, .12); return; }
    kasten(u-x-f, y, 0, u-x, y+H-.3, .08); kasten(u+x, y, 0, u+x+f, y+H-.3, .08); const n = 8, S = i => { const t = -1+2*i/n; return [u+t*x, y+H-.24*t*t]; }, O = i => { const t = -1+2*i/n; return [u+t*(x+f+.08), y+H+.34-.42*t*t]; };
    for (let i = 0; i < n; i++) { const a = S(i), c = S(i+1), e = O(i+1), g = O(i); k.quad([a[0],h(a[1]),.09],[c[0],h(c[1]),.09],[e[0],h(e[1]),.09],[g[0],h(g[1]),.09]); k.quad([g[0],h(g[1]),.09],[e[0],h(e[1]),.09],[e[0],h(e[1]),0],[g[0],h(g[1]),0]); }
    for (const s of [-1,1]) kasten(s < 0 ? u-x-f-.08 : u+x-.02, y+H-.62, 0, s < 0 ? u-x+.02 : u+x+f+.08, y+H-.2, .1);
    k.set(R2); k.shape([[u-.13,h(y+H-.04)],[u+.13,h(y+H-.04)],[u+.21,h(y+H+.56)],[u-.21,h(y+H+.56)]], 0, .19); kasten(u-x-f-.16, y-.2, 0, u+x+f+.16, y, .2); };
  const bogen = (us, y, b, H) => ({ y:h(y), h:H, w:b, us, arch:3, cols:4, rows:5, d:.24, wc, seg:fein ? 8 : 4 });
  // Putzseite: Bossensockel, zwei Reihen Bogenfenster, Band, Fensterpaare zwischen Putzfeldern, Fries
  const seite = (w, us, o = {}) => { const sock = us.filter(u => u !== o.tor).flatMap(u => [u-.62,u+.62]); 
    k.set(BA); kasten(0, -1.6, 0, w, .75, .1, 'zy'); bossen(); k.facade(w, h(.75), h(3.3), [{ y:h(1.05), h:1.45, w:.78, us:sock, cols:2, rows:4, d:.3, wc:0xd9d8d2 }]);
    if (fein) { k.set(0x2a2c2d); for (const u of sock) for (let i = 0; i < 4; i++) k.box(u-.3+i*.2-.012, h(1.05), -.08, u-.3+i*.2+.012, h(2.5), -.05, 'yY'); }
    if (o.tor) { k.set(0x35383b); flaeche(o.tor-.85, 0, o.tor+.85, 2.7, .03); k.set(R2); kasten(o.tor-1.15, 2.7, 0, o.tor+1.15, 3.35, .16); }
    k.set(BO); kasten(0, 3.2, 0, w, 3.34, .06); putz(); k.facade(w, h(3.3), h(12.4), hi ? [bogen(us, 4.45, 1.55, 2.5), bogen(us, 8.75, 1.55, 2.4)] : []); for (const u of us) { rahmen(u, 4.45, 1.55, 2.5); rahmen(u, 8.75, 1.55, 2.4); }
    const paar = us.flatMap(u => [u-.63,u+.63]); putz(); k.facade(w, h(12.4), h(14.75), hi ? [{ y:h(12.85), h:1.75, w:.95, us:paar, cols:3, rows:4, d:.22, wc }] : []); k.set(R); for (const u of us) { if (!hi) { flaeche(u-1.35, 12.6, u+1.35, 14.75, .02); for (const s of [-.63,.63]) glas(u+s-.48, 12.85, u+s+.48, 14.6, .05, 3, 4); k.set(R); continue; } if (!fein) { flaeche(u-1.36, 12.6, u-1.105, 14.75, .05); flaeche(u+1.105, 12.6, u+1.36, 14.75, .05); flaeche(u-.155, 12.6, u+.155, 14.75, .05); continue; } kasten(u-1.36, 12.6, 0, u-1.105, 14.75, .06); kasten(u+1.105, 12.6, 0, u+1.36, 14.75, .06); kasten(u-.155, 12.6, 0, u+.155, 14.75, .06); }
    fries(w); k.set(R2); kasten(0, 12.42, 0, w, 12.66, .14); };
  const fries = w => { glatt(); flaeche(0, 14.75, w, 15.95); k.set(R2); kasten(0, 14.72, 0, w, 14.9, .1); if (fein) kasten(0, 15.3, 0, w, 15.38, .06); kasten(0, 15.55, 0, w, 15.72, .16); kasten(0, 15.72, 0, w, 15.95, .34); };
  // Attika aus hellgrauem Putz mit einem Fensterband, an den Ecken blinde Felder
  const attika = (w, y0, rand = 1.9, z = 0) => { k.push().move(0, 0, z); const n = max(1, round((w-2*rand)/1.1)), us = Array.from({ length:n }, (_, i) => rand+(w-2*rand)*(i+.5)/n); k.set(AT); k.facade(w, h(y0), h(18.8), hi ? [{ y:h(17), h:1.3, w:.62, us, cols:1, rows:1, d:.26, wc:0x9fa5a8 }] : []); if (!hi) for (const u of us) glas(u-.31, 17, u+.31, 18.3, .03, 1, 1, 0x9fa5a8);
    k.set(0xbfc3c6); if (hi) { kasten(0, 18.45, 0, w, 18.56, .05); if (fein) for (const u of us) kasten(u-.4, 16.86, 0, u+.4, 17, .08); if (fein && rand > 1) for (const s of [0,1]) for (const j of [0,1]) { const a = s ? w-.95-j*.8 : .3+j*.8; kasten(a, 16.6, 0, a+.65, 18.2, .03); } } k.pop(); };
  const ecke = (u, y0 = 3.3, y1 = 14.8, b = .86, z = .09) => { k.set(R, T.ASHLAR, 8, 4); kasten(u-b/2, y0, 0, u+b/2, y1, z, 'zyY'); if (fein) for (let y = y0+.21, i = 0; y < y1-.2; y += .42, i++) if (i%2) kasten(u-b/2-.07, y-.19, 0, u+b/2+.07, y+.19, z+.035, 'z'); };
  const fall = (u, y1 = 18.7) => { if (!hi) return; k.set(0x3d3a37); k.cyl(u, .14, .06, h(0), h(y1), fein ? 6 : 4, false); };
  const wand = (a, b, fn) => k.wall(a, b, fn), N = -16.35, S = 16.5, X0 = -27.1, X1 = 27.1;

  // ---------- Süden (Gasse), Mittelteil steht 45 cm vor
  wand([X0,S], [-6.4,S], w => { seite(w, [3.65,8.55,13.4,18.3]); ecke(.43); attika(w, 15.95); fall(w-.25); });
  wand([-6.4,S+.45], [6.4,S+.45], w => { seite(w, [3,6.4,9.8]); ecke(.43); ecke(w-.43); attika(w, 15.95, .6); });
  wand([6.4,S], [X1,S], w => { seite(w, [2.4,7.3,12.15,17.05], { tor:7.3 }); ecke(w-.43); attika(w, 15.95); fall(.25); });
  for (const s of [-1,1]) { k.set(R); const x = s*6.4, P = [[x,h(-1.5),S],[x,h(-1.5),S+.45],[x,h(18.8),S+.45],[x,h(18.8),S]]; k.face(P); }
  // ---------- Osten (Gustav Lorenz Straße), Achsen geschätzt
  wand([X1,S], [X1,N], w => { seite(w, Array.from({ length:7 }, (_, i) => 3.55+i*(w-7.1)/6)); ecke(.43); ecke(w-.43); attika(w, 15.95); fall(1.1); });
  // ---------- Norden: zwei Putzseiten, dazwischen der Vorbau aus Sandstein mit Rundbogenfenstern
  wand([X1,N], [8.3,N], w => { seite(w, [3.7,7.95,12.2,16.55]); ecke(.43); attika(w, 15.95); fall(w-.3); });
  wand([-8,N], [X0,N], w => { seite(w, [2.25,6.5,10.7,15.1]); ecke(w-.43); attika(w, 15.95); fall(.3); });
  const rustika = (a, b, y0, y1, z = .1) => { bossen(); if (!fein) return kasten(a, y0, 0, b, y1, z, 'zyY'); for (let y = y0; y < y1-.1; y += .52) kasten(a, y+.03, 0, b, min(y1, y+.49), z); };
  for (const s of [-1,1]) { const x = s > 0 ? 8.3 : -8, a = [x,-20.05], b = [x,N], f = w => { quader(); flaeche(0, -1.6, w, 16.3); rustika(0, w, 3.3, 7.4, .06); k.set(R2); kasten(0, 7.4, 0, w, 7.65, .16); kasten(0, 15.95, 0, w, 16.3, .22); attika(w, 16.3, .5); }; s > 0 ? wand(b, a, f) : wand(a, b, f); }
  wand([8.3,-20.05], [-8,-20.05], w => { const m = w/2, us = [m-3.7,m,m+3.7]; k.set(BA); kasten(0, -1.6, 0, w, .5, .1, 'zy'); quader(); k.facade(w, h(.5), h(3.6), [{ y:h(1), h:1.1, w:1, us, cols:3, rows:2, d:.3, wc:0xd9d8d2 }]);
    k.facade(w, h(3.6), h(7.4), [{ y:h(4.45), h:2.75, w:2.5, us, arch:1, cols:6, rows:5, d:.34, wc, seg:fein ? 14 : 6, fr:{ c:R2, w:.42, t:.12 } }]);
    rustika(0, 2.3, 1, 7.4); rustika(w-2.3, w, 1, 7.4); if (hi) for (const u of us) { k.set(R2); k.shape([[u-.22,h(7.1)],[u+.22,h(7.1)],[u+.34,h(8.05)],[u-.34,h(8.05)]], 0, .3); }
    const p2 = us.flatMap(u => [u-.72,u+.72]), p3 = us.flatMap(u => [u-1.02,u,u+1.02]); quader(); k.facade(w, h(7.4), h(16.3), [{ y:h(8.75), h:2.3, w:1.08, us:p2, cols:3, rows:4, d:.26, wc }, { y:h(12.85), h:2.15, w:.84, us:p3, cols:2, rows:4, d:.26, wc }]);
    k.set(R2); kasten(0, 7.4, 0, w, 7.65, .2); kasten(0, 8.5, 0, w, 8.68, .1); for (const u of [us[0],us[2]]) { kasten(u-1.75, 11.45, 0, u+1.75, 11.65, .22); kasten(u-1.75, 12.6, 0, u+1.75, 12.78, .14); }
    // geschweifter Erker in der Mitte mit zwei Atlanten
    k.set(R); const er = [[m-1.75,0],[m-1.2,.38],[m,.55],[m+1.2,.38],[m+1.75,0]], bnd = (y0, y1, dz, c) => { k.set(c); for (let i = 0; i+1 < er.length; i++) { const [a, za] = er[i], [b, zb] = er[i+1]; k.quad([a,h(y0),za+dz],[b,h(y0),zb+dz],[b,h(y1),zb+dz],[a,h(y1),za+dz]); k.quad([a,h(y1),za+dz],[b,h(y1),zb+dz],[b,h(y1),0],[a,h(y1),0]); k.quad([a,h(y0),0],[b,h(y0),0],[b,h(y0),zb+dz],[a,h(y0),za+dz]); } };
    bnd(11.45, 11.7, .12, R2); bnd(11.7, 12.6, 0, R); bnd(12.6, 12.8, .12, R2); bnd(15.2, 16.0, 0, R); bnd(16.0, 16.35, .12, R2); if (fein) { k.set(R2); for (const u of [m-.85,m,m+.85]) { k.push().move(u, h(12.15), .5); k.scale(.32,.24,.12); k.ball(0,0,0,1,8); k.pop(); } }
    if (hi) for (const s of [-1,1]) { const u = m+s*1.72; k.set(R2); k.box(u-.3, h(11.0), 0, u+.3, h(12.7), .42); k.set(0x90695a); if (fein) k.figure(u, h(12.7), .32, 2.75, 0, { robe:2 }); else k.cyl(u, .3, .3, h(12.7), h(15.4), 6); k.set(R2); k.box(u-.4, h(15.35), 0, u+.4, h(16.35), .6); }
    for (const s of [0,1]) { const u = s ? w-1.55 : 1.55; k.set(R, T.ASHLAR, 14, 6); kasten(u-.62, 8.2, 0, u+.62, 15.5, .2, 'z'); k.set(R2); kasten(u-.75, 7.65, 0, u+.75, 8.3, .3); kasten(u-.75, 15.45, 0, u+.75, 15.95, .32); if (fein) for (const t of [-.6,.6]) { k.push().move(u+t, h(15.3), .28); k.rotX(PI/2); k.cyl(0, 0, .2, -.12, .12, 10); k.pop(); } }
    k.set(R2); kasten(0, 15.95, 0, w, 16.3, .22); attika(w, 16.3, .5); });
  // Steinbrüstung mit Balustern vor den Kellerfenstern an der Bismarckstraße
  if (k.H) for (const [a, b] of [[9.1,26.6],[-26.3,-8.8]]) { const n = 5, zb = -19.35; for (let i = 0; i < n; i++) { const p = a+(b-a)*i/n, q = a+(b-a)*(i+1)/n, y = k.H((p+q)/2, zb); k.set(0x7b6a5e, T.ASHLAR, 9, 4); k.box(p, y-.6, zb-.2, q, y+.38, zb+.2, 'y'); k.box(p, y+.38, zb-.28, p+.75, y+1.12, zb+.28); k.set(0x857367); k.box(p, y+1.02, zb-.24, q, y+1.2, zb+.24); if (!fein) { k.box(p+.7, y+.38, zb-.07, q, y+1.02, zb+.07, 'yY'); continue; } const m = 8; for (let j = 0; j < m; j++) k.lathe(p+.75+(q-p-.75)*(j+.5)/m, zb, fein ? [[.07,y+.38],[.07,y+.45],[.13,y+.6],[.06,y+.85],[.1,y+1.02]] : [[.09,y+.38],[.09,y+1.02]], fein ? 8 : 4); } }
  // ---------- Westen: Hauptseite zur Kreuzung, Vorbau aus Sandstein mit Säulenportal
  wand([X0,N], [X0,-10.3], w => { seite(w, [3.35]); ecke(.43); attika(w, 15.95); }); wand([X0,10.4], [X0,S], w => { seite(w, [2.65]); ecke(w-.43); attika(w, 15.95); });
  const west = (za, zb, x, us, zs, o = {}) => wand([x,za], [x,zb], w => { k.set(BA); kasten(0, -1.6, 0, w, .9, .1, 'zy'); const hat = (u, y) => !o.zu || !o.zu.some(z => abs(z[0]-u) < .1 && z[1] === y), F = y => us.filter(u => hat(u, y));
    quader(); k.facade(w, h(.9), h(7.4), [{ y:h(1.05), h:1.5, w:.9, us:F(1), cols:2, rows:4, d:.3, wc:0xd9d8d2 }, { y:h(4.4), h:2.05, w:o.b, us:F(4), cols:4, rows:4, d:.3, wc }]);
    if (fein) for (let y = .95, i = 0; y < 7.3; y += .53, i++) { const L = []; let a = 0; for (const u of us) { const zu = (y < 2.55 && y+.5 > 1.05 && F(1).includes(u)) ? .5 : (y < 6.45 && y+.5 > 4.2 && F(4).includes(u)) ? o.b/2+.05 : o.portal && abs(u-o.portal) < .1 && y < 7.2 ? 2.7 : 0; if (zu) { L.push([a,u-zu]); a = u+zu; } } L.push([a,w]); bossen(); for (const [a, b] of L) if (b-a > .1) kasten(a, y+.03, 0, b, y+.5, .09); }
    if (hi) { k.set(0x2a2c2d); for (const u of F(4)) if (fein) { for (let i = 0; i < 7; i++) k.box(u-o.b/2+i*o.b/6-.014, h(4.35), .3, u-o.b/2+i*o.b/6+.014, h(6.5), .33); for (const y of [4.35,5,6.3]) k.box(u-o.b/2-.05, h(y), .02, u+o.b/2+.05, h(y+.04), .34); } k.set(R2); for (const u of F(4)) { kasten(u-o.b/2-.25, 4.12, 0, u+o.b/2+.25, 4.32, .3); } }
    k.set(R2); kasten(0, 7.35, 0, w, 7.68, .22); quader(); k.facade(w, h(7.6), h(16.3), [{ y:h(8.65), h:2.3, w:o.b, us:F(8), cols:4, rows:5, d:.26, wc, fr:{ c:R, w:.2, t:.07 } }, { y:h(12.75), h:2.05, w:o.b, us:F(12), cols:4, rows:5, d:.26, wc, fr:{ c:R, w:.2, t:.07 } }]);
    k.set(R2); kasten(0, 15.95, 0, w, 16.32, .24); attika(w, 16.3, .35); if (o.extra) o.extra(w); });
  west(-10.3, -9.4, -27.35, [], 0, { b:1 }); 
  west(6.9, 10.4, -27.35, [1.4], 0, { b:1.05 }); west(-9.4, -6.35, -27.35, [1.25], 0, { b:1.05, zu:[[1.25,4],[1.25,8]] });
  west(-6.35, 6.9, -28.05, [2.25,6.4,10.65], 0, { b:1.32, portal:6.4, zu:[[6.4,1],[6.4,4]], extra(w) {
    for (const u of [.65,4.3,8.6,12.6]) { k.set(R, T.ASHLAR, 14, 6); kasten(u-.45, 8.4, 0, u+.45, 15.5, .2); k.set(R2); kasten(u-.56, 7.68, 0, u+.56, 8.45, .28); kasten(u-.56, 15.4, 0, u+.56, 15.95, .3); if (fein) for (const t of [-.45,.45]) { k.push().move(u+t, h(15.25), .26); k.rotX(PI/2); k.cyl(0, 0, .19, -.12, .12, 10); k.pop(); } }
    // Dreiecksgiebel über dem ersten, gerade Verdachung über dem zweiten Stock
    for (const u of [2.25,6.4,10.65]) { k.set(R2); if (hi) { for (const s of [-1,1]) kasten(u+s*1.02-.11, 10.9, 0, u+s*1.02+.11, 11.65, .26); kasten(u-1.3, 11.65, 0, u+1.3, 11.82, .42); k.set(R); k.shape([[u-1.15,h(11.82)],[u+1.15,h(11.82)],[u,h(12.4)]], 0, .2); k.set(R2); for (const s of [-1,1]) k.quad(...(s < 0 ? [[u-1.36,h(11.82),.46],[u,h(12.5),.46],[u,h(12.5),0],[u-1.36,h(11.82),0]] : [[u,h(12.5),.46],[u+1.36,h(11.82),.46],[u+1.36,h(11.82),0],[u,h(12.5),0]])); k.shape([[u-1.36,h(11.8)],[u,h(12.36)],[u+1.36,h(11.8)],[u+1.36,h(11.93)],[u,h(12.5)],[u-1.36,h(11.93)]], .3, .46); } else k.shape([[u-1.3,h(11.65)],[u+1.3,h(11.65)],[u,h(12.4)]], 0, .3); k.set(R2); kasten(u-1.15, 15.1, 0, u+1.15, 15.3, .24); }
    // Portal: dunkle Doppeltür im Rundbogen, zwei Pfeiler, zwei Säulen, Segmentgiebel mit Kartusche
    const m = 6.4, y0 = -.6, tb = 1.95; k.set(R); if (hi) { const P = k.archPts(m, h(.35), tb+.05, 3.95, 1, fein ? 16 : 8), Q = k.archPts(m, h(.35), tb+1.05, 4.45, 1, fein ? 16 : 8); k.set(R, T.ASHLAR, 9, 4); for (let i = 0; i+1 < P.length; i++) { k.quad([P[i][0],P[i][1],.34],[P[i+1][0],P[i+1][1],.34],[Q[i+1][0],Q[i+1][1],.34],[Q[i][0],Q[i][1],.34]); k.quad([P[i][0],P[i][1],.02],[P[i+1][0],P[i+1][1],.02],[P[i+1][0],P[i+1][1],.34],[P[i][0],P[i][1],.34]); } for (const s of [-1,1]) k.box(m+s*(tb/2+.27)-.25, h(-.2), 0, m+s*(tb/2+.27)+.25, h(3.33), .34, 'zY'); }
    k.set(0x1f1a18); const D = [[m-tb/2,h(.35)],[m+tb/2,h(.35)],...[...k.archPts(m, h(.35), tb, 3.9, 1, fein ? 16 : 8)].reverse()]; k.face(D.map(p => [p[0],p[1],.16])); if (hi) { k.set(0x352a25); for (const s of [-1,1]) { k.box(m+s*.49-.4, h(.55), .16, m+s*.49+.4, h(1.35), .2, 'z'); k.box(m+s*.49-.4, h(1.55), .16, m+s*.49+.4, h(3.0), .2, 'z'); } k.set(0x4a5558, T.WIN, 5, 2, 40); const F = k.archPts(m, h(3.2), tb-.3, 1.0, 1, 10); k.face([[m-tb/2+.15,h(3.3),.19],[m+tb/2-.15,h(3.3),.19],...F.reverse().map(p => [p[0],p[1],.19])], [[0,0],[1,0],...F.map((p, i) => [1-i/(F.length-1),.9])]); k.set(R2); k.shape([[m-.2,h(4.1)],[m+.2,h(4.1)],[m+.32,h(4.85)],[m-.32,h(4.85)]], .3, .55); }
    k.set(0x6a6762); k.box(m-1.35, h(-.6), 0, m+1.35, h(.12), .95); k.box(m-1.35, h(.12), 0, m+1.35, h(.35), .55);
    for (const s of [-1,1]) { k.set(BA); k.box(m+s*2-.72, h(y0), 0, m+s*2+.72, h(.95), 1.05); k.set(R, T.ASHLAR, 14, 6); k.box(m+s*2.38-.25, h(.95), 0, m+s*2.38+.25, h(4.85), .55); k.set(R2); k.box(m+s*2.38-.32, h(4.72), 0, m+s*2.38+.32, h(4.95), .62); if (hi) { k.set(R); k.column(m+s*1.58, .72, h(.95), h(4.95), .26, { seg:fein ? 16 : 8 }); } else { k.set(R); k.cyl(m+s*1.58, .72, .27, h(.95), h(4.95), 6, false); } }
    k.set(R); k.box(m-2.72, h(4.95), 0, m+2.72, h(5.6), 1.0); k.set(R2); k.box(m-2.85, h(5.1), 0, m+2.85, h(5.2), 1.06); k.box(m-3.05, h(5.6), 0, m+3.05, h(5.85), 1.28);
    // Schweifgiebel: Bogenstück links und rechts, in der Mitte die Kartusche mit Löwenkopf und Krone
    const n = hi ? 8 : 3, G = s => Array.from({ length:n+1 }, (_, i) => { const t = i/n; return [m+s*(3.05-t*1.95), h(5.85+1.3*sin(t*PI/2)**.85)]; });
    for (const s of [-1,1]) { const g = G(s); k.set(R); k.shape(s < 0 ? [...g,[m-1.1,h(5.85)]] : [[m+1.1,h(5.85)],...g.slice().reverse()].reverse(), .1, .72); k.set(R2); for (let i = 0; i < n; i++) { const a = g[i], b = g[i+1]; k.quad([a[0],a[1]+.16,1.2],[b[0],b[1]+.16,1.2],[b[0],b[1]+.16,0],[a[0],a[1]+.16,0]); k.quad([a[0],a[1]-.02,1.2],[b[0],b[1]-.02,1.2],[b[0],b[1]+.16,1.2],[a[0],a[1]+.16,1.2]); } }
    k.set(R); k.box(m-1.1, h(5.85), 0, m+1.1, h(7.0), .8); k.set(R2); k.push().move(m, h(6.72), .85); k.scale(1.12,.88,.22); k.ball(0,0,0,1,fein ? 18 : 8); k.pop(); k.set(0xa07a69); k.push().move(m, h(6.66), 1.0); k.scale(.84,.62,.12); k.ball(0,0,0,1,fein ? 16 : 8); k.pop();
    if (hi) { k.set(0x7d5a4a); k.push().move(m, h(7.42), 1.02); k.scale(.27,.3,.26); k.ball(0,0,0,1,10); k.pop(); k.set(R2); k.box(m-.5, h(7.55), .3, m+.5, h(7.72), 1.0); for (let i = 0; i < 5; i++) k.box(m-.46+i*.2, h(7.72), .5, m-.34+i*.2, h(7.98-.05*abs(i-2)), .75); k.set(0xc9a13f, T.GOLD); if (fein) { k.sign('Neues', m-.12, h(6.86), 1.14, .24, { color:'#d9b04a', font:'italic 500 46px Georgia,"Times New Roman",serif' }); k.sign('Gerichtsgebäude', m, h(6.55), 1.14, .24, { color:'#d9b04a', font:'italic 500 46px Georgia,"Times New Roman",serif' }); } k.set(0xe9e8e2); k.box(m+2.18, h(1.7), .55, m+2.58, h(2.65), .58); } } });
  for (const [x0, x1, z] of [[-27.35,-27.1,-10.3],[-28.05,-27.35,-6.35],[-28.05,-27.35,6.9],[-27.35,-27.1,10.4]]) { quader(); k.quad([x0,h(-1.5),z],[x1,h(-1.5),z],[x1,h(16.3),z],[x0,h(16.3),z]); k.set(AT); k.quad([x0,h(16.3),z],[x1,h(16.3),z],[x1,h(18.8),z],[x0,h(18.8),z]); }
  // ---------- Dach: Schiefer, Flächen nach LoD2, breiter Überstand
  const e = 19.25, O = 25.3, M = 21.6, SCH = [0x4b5157, T.SLATE], F = (...p) => k.face(p.map(q => [q[0],h(q[2] ?? e),q[1]])), A = [[X0-.3,S],[-6.4,S],[-6.4,S+.45],[6.4,S+.45],[6.4,S],[X1,S],[X1,N],[8.3,N],[8.3,-20.05],[-8,-20.05],[-8,N],[X0-.3,N]], U = offsetPoly(A, .95);
  k.set(...SCH); F([X0-.3,N],[X0-.3,S],[-16.5,6.1,O],[-16.5,-6.2,O]); F([X0-.3,S],[8.9,S],[1.7,6.1,O],[-16.5,6.1,O]); F([8.9,N],[X0-.3,N],[-16.5,-6.2,O],[1.7,-6.2,O]); F([8.9,S],[8.9,N],[1.7,-6.2,O],[1.7,6.1,O]);
  F([8.9,S],[X1,S],[21.8,11.4,M],[5.9,11.4,M]); F([5.9,11.4,M],[21.8,11.4,M],[16.85,6.3],[9.2,6.3]); F([X1,S],[X1,N],[21.8,-11.2,M],[21.8,11.4,M]); F([21.8,11.4,M],[21.8,-11.2,M],[16.85,-6.1],[16.85,6.3]); F([X1,N],[8.9,N],[5.9,-11.2,M],[21.8,-11.2,M]); F([21.8,-11.2,M],[5.9,-11.2,M],[9.2,-6.1],[16.85,-6.1]);
  F([8.3,-20.05],[-8,-20.05],[.13,-12.3,23.8]); F([-8,-20.05],[-8,N],[.05,-6.75,23.8],[.13,-12.3,23.8]); F([8.3,N],[8.3,-20.05],[.13,-12.3,23.8],[.05,-6.75,23.8]);
  k.loft(U, h(18.95), A, h(e+.02)); k.set(0x35322f); k.loft(U, h(18.8), U, h(18.97)); k.set(0x8d8f8e); k.loft(A, h(18.76), U, h(18.8));
  // Höfe: im Westen ein helles Glasdach, im Osten ein Lichthof
  const HW = [[-16.5,-6.2],[-16.5,6.1],[1.7,6.1],[1.7,-6.2]], HO = [[9.2,-6.1],[9.2,6.3],[16.85,6.3],[16.85,-6.1]]; k.set(0x5a6066, T.SLATE); for (let i = 0; i < 4; i++) { const b = HW[i], a = HW[(i+1)%4]; k.quad([a[0],h(15.6),a[1]],[b[0],h(15.6),b[1]],[b[0],h(O),b[1]],[a[0],h(O),a[1]]); }
  k.set(0xe4e8ea, T.SEAM); F([-16.5,6.1,16.2],[1.7,6.1,16.2],[1.7,0,20],[-12.5,0,20]); F([1.7,-6.2,16.2],[-16.5,-6.2,16.2],[-12.5,0,20],[1.7,0,20]); F([-16.5,-6.2,16.2],[-16.5,6.1,16.2],[-12.5,0,20]);
  for (let i = 0; i < 4; i++) k.wall(HO[(i+1)%4], HO[i], w => { k.set(0xd8d3c8); const us = Array.from({ length:3 }, (_, j) => w*(j+.5)/3); flaeche(0, 0, w, e); if (hi) for (const y of [4.5,8.8,12.8,16.6]) for (const u of us) { k.set(R); flaeche(u-.75, y-.2, u+.75, y+2, .02); glas(u-.55, y, u+.55, y+1.8, .04, 2, 4); } });
  k.set(...SCH); k.box(-22.6, h(20.5), 1.8, -18.7, h(24.9), 6); k.set(0xc9ccca); k.box(13.4, h(0), -4.4, 16.5, h(23.8), -1.3);
  if (fein) { k.set(0x6b4d41); for (const [x, z] of [[-10,8.5],[-3,-8.8],[12,9.6],[23,-3]]) k.box(x-.45, h(20), z-.35, x+.45, h(25.2), z+.35); }
} };

/* ---------- Neues Justizgebäude, Mathildenplatz 14 und Bleichstraße ----------
   Umriss, Traufen und Firste aus LoD2 und DOM1. Ostfront, Ecke mit Löwenwappen, Treppenturm und Südflügel nach drei Fotos auf Wikimedia Commons, Achsen ausgemessen.
   Hofseiten, Westkopf im Erdgeschoss und Tiefe des Pflanzstreifens geschätzt. x nach Osten, z nach Süden, gedreht um .2107, Höhen in Metern über NHN */
J.justiz_mathildenplatz = { ids:[], c:[-91.8,-214], ang:.2107, frei:1, door:[3,-2], foot:[[0,-74],[0,74],[-103.9,74],[-103.9,50.6],[-81,50.6],[-81,57.5],[-15.9,57.5],[-15.9,-61.2],[-31,-61.2],[-31,-74]], build(k) {
  const hi = k.hi, fein = hi && !k.lite, h = y => y-k.base, U = 143.65, R = 0x9b8581, R2 = 0x7b6562, GE = 0x6f524c, PU = 0xafabab, GL = 0x7f8f97, DU = 0x2c3336, RA = 0x8d9599, G = (x, z) => k.H ? k.H(x, z)+k.base : 139.5, wz = () => floor(k.rnd()*255);
  const q = (a, b, c, d, z = 0) => k.quad([a,h(b),z],[c,h(b),z],[c,h(d),z],[a,h(d),z]), bild = (a, b, c, d, z = 0) => k.quad([a,h(b),z],[c,h(b),z],[c,h(d),z],[a,h(d),z],UVJ), kasten = (a, b, z0, c, d, z1, s = 'z') => k.box(a, h(b), z0, c, h(d), z1, s), W = (a, b, fn) => k.wall(a, b, fn), ho = L => L.map(r => ({ ...r, y:h(r.y) }));
  const stein = () => k.set(R, T.ASHLAR, 9, 6), putz = () => k.set(PU), sims = () => k.set(GE);
  // Rasterglas mit dünnen hellen Sprossen
  const raster = (a, b, c, d, z, n, m, t = GL) => { k.set(t, T.WIN, n+128, m, wz()); bild(a, b, c, d, z); if (!fein) return; k.set(RA); const s = .045; for (let i = 0; i <= n; i++) k.box(a+(c-a)*i/n-s, h(b), z, a+(c-a)*i/n+s, h(d), z+.07, 'zyY'); for (let j = 0; j <= m; j++) k.box(a, h(b+(d-b)*j/m)-s, z, c, h(b+(d-b)*j/m)+s, z+.09, 'zxX'); };
  const bildO = (a, b, r, z) => { if (r.offen) return; const y = r.y+k.base, Y = y+r.h; if (r.n) return raster(a, y, b, Y, z, r.n, r.m, r.t);
    k.set(GL, T.WIN, fein ? 1 : 2+128, fein ? 1 : 2, wz()); bild(a, y, b, Y, z); if (!fein) return; k.set(RA); for (const x of [a+.04,b-.04]) k.box(x-.04, h(y), z, x+.04, h(Y), z+.06, 'zyY'); k.box(a, h(Y-.08), z, b, h(Y), z+.06, 'zxX'); k.box(a, h(y+.62), z, b, h(y+.69), z+.06, 'zxX'); k.box(a+.62, h(y), z, a+.69, h(Y), z+.06, 'zyY'); if (fein) k.box(a, h(y-.03), z, b, h(y+.03), .03, 'zxX'); };
  const loch = (u0, u1, y0, y1, L, d = .3, farbe = stein, laib = R2) => { L = ho(L); lochwand(k, u0, u1, h(y0), h(y1), L, d, farbe, laib, bildO); };
  const Z = [[144.8,1.9],[148.25,1.55],[151.25,1.5]], achs = us => Z.map(([y, H]) => ({ y, h:H, us:us.map(u => [u,u+1.45]) }));
  // Vorkragendes Gesims aus rotbraunem Blech, unten schräg
  const krone = (a, b, y, z = 0, t = .55, H = .42) => { sims(); k.quad([a,h(y-H),z+.04],[b,h(y-H),z+.04],[b,h(y-.1),z+t],[a,h(y-.1),z+t]); k.box(a, h(y-.1), z-.5, b, h(y+.06), z+t, 'z'); };
  // Pfeiler der Arkade: grauer Fuß, darüber Platten wie die Wand
  const pfeiler = (a, b, z, Y = U, t = 1.05, kas = 1) => { const y = min(G(z, 74-a), G(z, 74-b)); k.set(0x606264); k.box(a, h(y-.5), z-t, b, h(y+1.95), z, 'yY'); stein(); k.box(a, h(y+1.95), z-t, b, h(Y), z, 'yY'); if (hi && kas) { k.set(0x9db4b2); const m = (a+b)/2; k.box(m-.21, h(y+.95), z, m+.21, h(y+1.7), z+.05, 'z'); k.set(0xe6e7e2); q(m-.16, y+1, m+.16, y+1.65, z+.055); } };
  const OE = [[1,6.1],[7.1,12.2],[13.2,18.4],[19.4,24.5],[25.3,30.5],[31.35,36.5],[37.3,42.5],[43.4,48.5],[49.3,54.5],[55.3,60.5],[64.4,69.5],[70.4,75.5],[76.4,81.5],[83.5,89.5],[91.4,96.6],[97.5,102.5],[103.5,108.6],[112.3,117.4],[118.3,123.4],[124.4,129.4],[130.4,135],[136,141.1],[142,147]];
  W([0,74], [0,-74], w => {
    loch(0, 7, U, 156.6, [{ y:U, h:3.15, us:[[1,6.1]], offen:1 },{ y:148.4, h:4.3, us:[[1.5,5.7]], n:3, m:3, t:0x5f8096 }], .18); loch(7, 13.1, U, 156.6, achs([7.4,10.4]));
    loch(13.1, 61.5, U, 154.55, achs([13.9,16.9,19.9,22.8,25.8,28.8,31.9,34.9,37.9,40.9,43.95,46.95,49.95,52.95,55.95,59]));
    loch(63.7, 79, U, 154.55, achs([65,68,71,74,77]));
    k.push().move(0, 0, .4); loch(79, 94.5, U, 156.4, achs([80.1,92])); raster(83.8, 145.6, 89.6, 152.9, .06, 6, 6, 0x7f9aa6); sims(); kasten(83.7, 145.45, 0, 89.7, 145.6, .16); kasten(83.7, 152.9, 0, 89.7, 153.05, .16); k.pop();
    loch(94.5, 109.3, U, 154.55, achs([95,98,101,104,107])); loch(111.5, 135.3, U, 154.55, achs([112.9,115.9,118.9,121.9,124.9,128,131]));
    loch(135.3, 142, U, 156.6, achs([136.4,139.4])); loch(142, w, U, 156.6, [{ y:U, h:3.15, us:[[142,147]], offen:1 },{ y:148.3, h:7.4, us:[[143.1,145.9]], n:3, m:7, t:0x8fa6b0 }], .18);
    // senkrechte Glasschlitze mit hellen Platten je Geschoss
    for (const [a, b] of [[61.5,63.7],[109.3,111.5]]) { stein(); q(a, 152.9, b, 154.55); k.set(R2); k.quad([a,h(U),0],[a,h(U),-.7],[a,h(152.9),-.7],[a,h(152.9),0]); k.quad([b,h(U),-.7],[b,h(U),0],[b,h(152.9),0],[b,h(152.9),-.7]); raster(a, U, b, 152.9, -.7, 2, 6, 0x6f858c); k.set(0xc3c6c4); for (const y of [144.25,148,151.1]) kasten(a-.06, y, -.7, b+.06, y+.14, .16); }
    // Kanten zwischen Kopfbauten, Mittelbau und Flügeln
    stein(); for (const [u, y0, y1, z0, z1, s] of [[13.1,154.55,156.6,-5.75,0,1],[135.3,154.55,156.6,-5.9,0,-1],[79,154.55,156.4,-4,.4,-1],[94.5,154.55,156.4,-4,.4,1],[79,U,154.55,0,.4,-1],[94.5,U,154.55,0,.4,1]]) s > 0 ? k.quad([u,h(y0),z1],[u,h(y0),z0],[u,h(y1),z0],[u,h(y1),z1]) : k.quad([u,h(y0),z0],[u,h(y0),z1],[u,h(y1),z1],[u,h(y1),z0]);
    krone(-.55, 13.35, 156.75, 0, .6, .55); krone(135.05, w+.55, 156.75, 0, .6, .55); krone(13.1, 79, 154.7); krone(94.5, 135.3, 154.7); krone(78.75, 94.75, 156.55, .4, .5, .45);
    // Arkade: Pfeiler, Decke mit Leuchten, zurückliegendes Glas über grauem Steinsockel
    let a = 0; for (const [s, e] of [...OE, [w,0]]) { const hoch = a < .1 || s > 147.5, z = a > 78 && a < 94 ? .4 : 0; if (a > 60 && a < 61) { pfeiler(60.5, 61.5, 0); pfeiler(63.7, 64.4, 0, U, 1.05, 0); } else if (a > 108 && a < 109) { pfeiler(108.6, 109.3, 0, U, 1.05, 0); pfeiler(111.5, 112.3, 0); } else pfeiler(a, s, z, U, hoch ? 1 : 1.05, !hoch); a = e; }
    k.set(0xb3b1ac); for (const [s, e, z] of [[7,79,0],[79,94.5,.4],[94.5,141.2,0]]) k.quad([s,h(U),-4],[e,h(U),-4],[e,h(U),z],[s,h(U),z]);
    if (fein) { k.set(0xfff0d0, T.GOLD); for (const [s, e] of OE) if (s > 7 && s < 141) k.box((s+e)/2-.2, h(U-.05), -2.2, (s+e)/2+.2, h(U), -1.8, 'Y'); }
    for (const [s, e] of OE) { const y = G(-4, 74-(s+e)/2), A = max(s-.5, 6.6), E = min(e+.5, 141.6); if (E-A < 1) continue; k.set(0x6b6b69); q(A, y-.5, E, y+1.05, -3.98); k.set(DU, T.WIN, 4+128, 2, wz()); bild(A, y+1.05, E, U, -4); k.set(0xb9b8b3); q(A, y, A+.42, U, -3.95); if (fein) { k.set(0x3b4245); for (let i = 1; i < 4; i++) k.box(A+(E-A)*i/4-.04, h(y+1.05), -4, A+(E-A)*i/4+.04, h(U), -3.93, 'zyY'); } }
    for (const [s, e] of [[60,65],[108,113]]) { const y = G(-4, 74-s); k.set(0x4b4d4e); q(s, y-.5, e, U, -4.02); }
    // Sockel mit Bronzefigur über dem mittleren Glasfeld
    stein(); kasten(85.2, 156.4, -1.3, 87.8, 157.1, .45, ''); k.set(0x4f5f57); if (fein) k.figure(86.5, h(157.1), -.4, 1.75, 0, { robe:1 }); else { const s = hi ? 8 : 5; k.cyl(86.5, -.4, .42, h(157.1), h(157.95), s, false); k.cyl(86.5, -.4, .3, h(157.95), h(158.55), s); k.cyl(86.5, -.4, .15, h(158.55), h(158.9), s); }
  });
  // Beide Ecken: hohe Öffnung über zwei Geschosse, dahinter dunkles Glas und ein weißer Körper mit Wappenwand darüber
  const kopf = (a, b, v0, v1, w0, sued) => W(a, b, w => { const pf = (s, e) => { const y = G((a[0]+b[0])/2, a[1]); k.set(0x606264); k.box(s, h(y-.6), -1, e, h(y+1.95), 0, 'yY'); stein(); k.box(s, h(y+1.95), -1, e, h(U), 0, 'yY'); };
    loch(0, w, U, 156.6, [{ y:U, h:3.15, us:[[v0,v1]], offen:1 }], .18); pf(0, v0); pf(v1, w); krone(-.25, w+.55, 156.75, 0, .6, .55);
    const y = G((a[0]+b[0])/2, a[1]), t = -1.6, s = sued ? .85 : 1.3, e = sued ? w-1.3 : w-.85, S = sued ? e : s, d = sued ? 1 : -1; // Glas zur Straße, weißer Körper zum Platz
    raster(s, y-.2, e, 146.8, t, 4, 7, DU); k.set(0xe3e1da); const p = z => [S,h(z ? 146.8 : 142.7)]; const f = d > 0 ? [[S,h(142.7),t],[S,h(142.7),-6.8],[S,h(146.8),-6.8],[S,h(146.8),t]] : [[S,h(142.7),-6.8],[S,h(142.7),t],[S,h(146.8),t],[S,h(146.8),-6.8]]; k.quad(...f); const I = sued ? e-2.7 : s+2.7; k.quad([min(S,I),h(142.7),-6.9],[max(S,I),h(142.7),-6.9],[max(S,I),h(142.7),t],[min(S,I),h(142.7),t]);
    k.set(0xb3b1ac); k.quad([0,h(146.8),-7],[w,h(146.8),-7],[w,h(146.8),0],[0,h(146.8),0]); });
  kopf([-5.75,74], [0,74], .65, 4.85, 1, true); kopf([0,-74], [-5.9,-74], .9, 5, 1, false);
  // Löwenwappen: Schild, Krone und steigender Löwe als flaches Relief in den Platten
  W([-5.75,74], [0,74], () => { k.push().move(2.85, h(149.1), 0); const D = 0x5d4744, S = [[-1,2.55],[-1,1.25],[-.86,.72],[-.5,.28],[0,0],[.5,.28],[.86,.72],[1,1.25],[1,2.55]]; k.set(D); if (!hi) { k.box(-.95, .5, 0, .95, 2.55, .02, 'z'); k.box(-.9, 2.75, 0, .9, 3.3, .02, 'z'); k.pop(); return; }
    k.set(0x957976); k.face(S.slice(1,-1).concat([[1,2.55],[-1,2.55]]).map(p => [p[0],p[1],.012])); k.set(D); streifen(k, [...S, S[0]], .07, 0, .06);
    const L = [[-.2,.42],[-.02,.62],[.02,.86],[-.28,.8],[-.34,.62],[-.52,.66],[-.46,.96],[-.1,1.08],[-.16,1.3],[-.52,1.22],[-.78,1.3],[-.76,1.46],[-.44,1.44],[-.22,1.54],[-.5,1.74],[-.76,1.72],[-.78,1.9],[-.5,1.95],[-.28,1.88],[-.44,2.06],[-.6,2.14],[-.42,2.36],[-.12,2.42],[.14,2.26],[.24,1.98],[.3,1.6],[.42,1.24],[.56,1.12],[.62,1.4],[.5,1.72],[.6,2.04],[.82,2.18],[.72,1.94],[.72,1.66],[.8,1.36],[.72,1.02],[.5,.9],[.42,.66],[.22,.44]];
    k.shape(L, .02, .07); k.set(0x957976); for (const y of [.98,1.26,1.56,1.84]) { const a = y > 1.7 ? -.02 : -.05; k.quad([a,y,.074],[.3,y+.06,.074],[.28,y+.17,.074],[a,y+.11,.074]); }
    k.set(D); k.box(-.92, 2.74, 0, .92, 2.86, .06, 'z'); for (let i = 0; i < 5; i++) { const x = -.8+i*.4; k.shape([[x-.17,2.86],[x+.17,2.86],[x+.06,3.06],[x+.13,3.22],[x,3.32],[x-.13,3.22],[x-.06,3.06]], 0, .06); } k.pop(); });
  // Rückseiten und Deckel der beiden Kopfbauten
  k.set(0x8b8a87); k.flat([[-5.75,74],[0,74],[0,60.9],[-5.75,60.9]], h(156.6)); k.flat([[-5.9,-61.3],[0,-61.3],[0,-74],[-5.9,-74]], h(156.6)); stein(); W([-5.75,60.9], [-5.75,74], w => q(0, 154.5, w, 156.6)); W([-5.9,-74], [-5.9,-61.3], w => q(0, 154.5, w, 156.6)); W([0,60.9], [-5.75,60.9], w => q(0, 154.5, w, 156.6)); W([-5.9,-61.3], [0,-61.3], w => q(0, 154.5, w, 156.6));
  k.set(0x8b8a87); k.flat([[-4,-5],[.4,-5],[.4,-20.5],[-4,-20.5]], h(156.4)); W([-4,-20.5], [-4,-5], w => { stein(); q(0, 154.5, w, 156.4); });
  // Dach des langen Flügels: schmaler Rücksprung, Fensterband, flaches Blechdach
  k.set(0x9a9995); k.flat([[-1.7,66],[0,66],[0,-68],[-1.7,-68]], h(154.52)); const ME = 0xa9adae;
  W([-1.7,61], [-1.7,-61.3], w => { k.set(0x5f6c72, T.WIN, round(w/1.5), 1, 90); bild(0, 154.5, w, 156.15, 0); }); W([-15.9,-61.2], [-15.9,57.5], w => { putz(); loch(0, w, 138.6, 156.1, [148.25,151.25].map(y => ({ y, h:1.5, us:Array.from({ length:floor(w/3.02) }, (_, i) => [1+i*3.02,2.45+i*3.02]) })), .2, putz, 0xaaa8a4); });
  k.set(ME, T.SEAM); const dach = (x0, z0, x1, z1, e, f, xm, ov = .5) => { k.set(ME, T.SEAM); k.quad([x0-ov,h(e),z0],[x0-ov,h(e),z1],[xm,h(f),z1],[xm,h(f),z0]); k.quad([xm,h(f),z0],[xm,h(f),z1],[x1+ov,h(e),z1],[x1+ov,h(e),z0]); k.set(PU); for (const [z, s] of [[z0,-1],[z1,1]]) { const P = [[x0-ov,h(e),z],[x1+ov,h(e),z],[xm,h(f),z]]; k.face(s > 0 ? P : P.reverse()); } sims(); k.box(x0-ov, h(e-.16), z0, x0-ov+.12, h(e+.03), z1); k.box(x1+ov-.12, h(e-.16), z0, x1+ov, h(e+.03), z1); };
  dach(-16, -61.8, -1.7, 66.7, 156.2, 157.4, -8.7);
  // Nordwestlicher Flügel an der Straße zum Landgericht
  W([-9.3,-73.9], [-31,-73.9], w => { const o = -9.3, a = d => d+o, us = [12.2,14.5,16.8,19,23.5,25.7].map(d => [a(d),a(d)+1.4]); loch(0, w, 137.8, 156.1, [{ y:144.8, h:1.6, us },{ y:148.3, h:1.35, us },{ y:151.2, h:1.5, us }], .26); k.set(DU, T.WIN, 12, 1, 77); bild(.3, 153.9, w-.3, 155.5, .02); k.set(DU, T.WIN, 9, 2, 78); bild(1, G(-20,-74)+.9, w-1, 142.9, .02); krone(0, w+.4, 156.25); });
  W([-31,-73.9], [-31,-61.2], w => { stein(); q(0, 137.6, w, 156.1); krone(-.4, w, 156.25); }); W([-31,-61.2], [-15.9,-61.2], w => { putz(); loch(0, w, 137.6, 156.1, [148.25,151.25].map(y => ({ y, h:1.5, us:[1,4,7,10,13].map(u => [u,u+1.45]) })), .2, putz, 0xaaa8a4); });
  k.set(ME, T.SEAM); { const A = [-31.4,-74.4], B = [-9.3,-74.4], C = [-9.3,-60.8], D = [-31.4,-60.8], M = [-24.5,-67.5], N = [-9.3,-67.5], P = (p, y) => [p[0],h(y),p[1]]; k.face([P(D,156.15),P(C,156.15),P(N,157.4),P(M,157.4)]); k.face([P(B,156.15),P(A,156.15),P(M,157.4),P(N,157.4)]); k.face([P(A,156.15),P(D,156.15),P(M,157.4)]); }
  W([-5.9,-73.2], [-9.3,-73.2], w => raster(0, 138.8, w, 156.2, 0, 3, 11, 0x5d7078));
  // Dunkle Glasfuge zwischen Kopfbau und Treppenturm
  W([-8.9,73], [-5.75,73], w => { raster(0, 139, w, 157, 0, 3, 12, 0x3c474c); sims(); kasten(0, 157, -7, w, 157.2, .3); });
  // ---------- Treppenturm mit Eckverglasung und Glaskrone
  const TX = -16, TX1 = -8.9, TZ0 = 66.7, TZ = 74, eck = [[147.6,150.35],[150.75,153.3],[153.7,156.1],[156.5,159.4]];
  W([TX,TZ], [TX1,TZ], w => { loch(0, w-1.25, 138.5, 159.5, [{ y:148.4, h:1.6 },{ y:151.4, h:1.6 },{ y:154.4, h:1.5 },{ y:156.9, h:2.2 }].map(r => ({ ...r, us:[[2.75,4.2]] })), .28, putz, 0xa9a7a4); putz(); q(w-1.25, 138.5, w, 147.6); k.set(0x9d8a87, T.ASHLAR, 9, 6); q(.05, 138.5, .9, 143.95, .012); });
  W([TX1,TZ], [TX1,TZ0], w => { putz(); q(0, 138.5, w, 147.6); q(1.25, 147.6, w, 159.5); }); W([TX1,TZ0], [TX,TZ0], w => { putz(); q(0, 154, w, 159.5); }); W([TX,TZ0], [TX,TZ], w => { putz(); q(0, 154, w-1.2, 159.5); q(w-1.2, 154, w, 156); raster(w-1.2, 156, w, 159.4, .02, 1, 2, 0x7f9aa6); });
  for (const [y0, y1] of eck) { W([TX1-1.25,TZ], [TX1,TZ], w => raster(0, y0, w, y1, .02, 1, 1, 0x6f93a6)); W([TX1,TZ], [TX1,TZ-1.25], w => raster(0, y0, w, y1, .02, 1, 1, 0x6f93a6)); sims(); k.box(TX1-1.45, h(y0-.36), TZ-1.4, TX1+.28, h(y0+.02), TZ+.28); }
  sims(); k.box(TX-.2, h(159.45), TZ0-.2, TX1+.2, h(159.9), TZ+.2); for (const [a, b] of [[[TX,TZ],[TX1,TZ]],[[TX1,TZ],[TX1,TZ0]],[[TX1,TZ0],[TX,TZ0]],[[TX,TZ0],[TX,TZ]]]) W(a, b, w => raster(0, 159.9, w, 160.95, 0, 5, 1, 0x86a4b0));
  sims(); k.box(TX-.7, h(160.95), TZ0-.7, TX1+.7, h(161.12), TZ+.7); k.set(0x7b706b, T.SEAM); { const a = [TX-.7,h(161.12),TZ0-.7], b = [TX1+.7,h(161.12),TZ0-.7], c = [TX1+.7,h(161.12),TZ+.7], d = [TX-.7,h(161.12),TZ+.7], e = [(TX+TX1)/2,h(161.85),(TZ0+TZ)/2]; k.face([d,c,e]); k.face([c,b,e]); k.face([b,a,e]); k.face([a,d,e]); }
  // ---------- Südflügel an der Bleichstraße: grauer Putz, Fensterbänder mit Jalousien, rote Platten im Erdgeschoss
  const jal = (a, b, r, z) => { if (r.schlitz) { k.set(DU, T.WIN, 1, 1, wz()); return bild(a, r.y+k.base, b, r.y+r.h+k.base, z); } const y = r.y+k.base, Y = y+r.h, n = 4, tief = k.rnd() < .72 ? (k.rnd() < .7 ? 1 : .5) : 0; k.set(0x55646c, T.WIN, n, 1, wz()); bild(a, y, b, Y, z); if (tief) { k.set(0xdfe0dc, T.SEAM); q(a+.05, Y-(Y-y-.12)*tief, b-.05, Y-.04, z+.03); } if (fein) { k.set(0x3a3f42); for (let i = 0; i <= n; i++) k.box(a+(b-a)*i/n-.03, h(y), z, a+(b-a)*i/n+.03, h(Y), z+.07, 'zyY'); k.box(a, h(y), z, b, h(y+.07), z+.08, 'z'); } };
  const wandS = (u0, u1, y0, y1, L, d, f, l) => lochwand(k, u0, u1, h(y0), h(y1), ho(L), d, f, l, jal);
  W([-103.9,73.9], [TX,73.9], w => { const X = i => 5.1+6*i, F = Array.from({ length:14 }, (_, i) => [X(i),X(i)+4.7]).filter((_, i) => i !== 2), rot = () => k.set(R, T.ASHLAR, 9, 6);
    wandS(0, 16.1, 143.95, 155.1, [144.1,147.1,150.1,153.05].map((y, j) => ({ y, h:j > 2 ? 1.2 : 1.25, us:F.slice(0,2) })), .22, putz, 0x9d9b98); wandS(22.9, w, 143.95, 155.1, [144.1,147.1,150.1,153.05].map((y, j) => ({ y, h:j > 2 ? 1.2 : 1.25, us:F.slice(2) })), .22, putz, 0x9d9b98);
    // offene Loggia mit Brüstungen
    putz(); q(16.1, 143.95, 17.1, 155.1); q(21.8, 143.95, 22.9, 155.1); q(17.1, 154.3, 21.8, 155.1); k.set(0x3a4146); q(17.1, 143.95, 21.8, 154.3, -.9); k.set(0xb0aeaa); for (const y of [143.95,147,150,153]) kasten(17.1, y, -.9, 21.8, y+.95, -.1);
    const S = Array.from({ length:15 }, (_, i) => X(i)).filter((_, i) => i > 0).flatMap(x => [.35,1.45,2.55,3.65].map(o => [x+o,x+o+.55])).filter(s => s[1] < w-.3); k.set(0x606264); wandS(4, w, 138, 143.95, [{ y:141.2, h:1.4, us:S, schlitz:1 }], .2, rot, R2); rot(); q(0, 142, 4, 143.95); q(0, 138, .5, 142); q(3.9, 138, 4, 142); k.set(0x2e3234); q(.5, 138, 3.9, 142, -.02);
    k.set(0xc3c0bb); if (hi) for (let i = 0; i < 15; i++) kasten(X(i)-.95, 138, 0, X(i)-.35, 144.0, .05); k.set(0x8f9496); for (const x of [-93.4,-75.5,-57.5,-39.5,-21.6]) k.cyl(x+103.9, .12, .06, h(139), h(154.6), hi ? 6 : 4, false);
    krone(-.5, w, 155.25, 0, .6, .45); });
  W([-103.9,50.6], [-103.9,73.9], w => { const us = [[8.6,12.4],[13.6,17.3],[18.6,22.4]]; wandS(0, w, 138, 155.1, [{ y:140.9, h:1.8, us, schlitz:1 },...[144.1,147.1,150.1,153.05].map(y => ({ y, h:1.25, us }))], .22, putz, 0x9d9b98); raster(3.1, 144, 4.5, 154, .02, 1, 8, 0x55646c); krone(-.4, w+.5, 155.25, 0, .6, .45); });
  const hof = (a, b) => W(a, b, w => wandS(0, w, 138, 155.1, [144.1,147.1,150.1].map(y => ({ y, h:1.25, us:Array.from({ length:max(1, floor((w-1)/6)) }, (_, i) => [1+i*6,min(w-.4, 5.7+i*6)]) })), .18, putz, 0x9d9b98)); hof([-81,50.6], [-103.9,50.6]); hof([-81,57.5], [-81,50.6]); hof([-15.9,57.5], [-81,57.5]);
  // Staffelgeschoss mit Glasband und flachem Blechdach
  k.set(0x9a9995); k.flat([[-103.9,73.9],[-16,73.9],[-16,57.5],[-81,57.5],[-81,50.6],[-103.9,50.6]], h(155.08)); W([-102.5,71.6], [-16,71.6], w => { k.set(0x65757d, T.WIN, round(w/1.5), 1, 91); bild(0, 155.05, w, 157.05); }); W([-16,57.9], [-102.5,57.9], w => { k.set(0x65757d, T.WIN, round(w/1.5), 1, 92); bild(0, 155.05, w, 157.05); }); W([-102.5,57.9], [-102.5,71.6], w => { putz(); q(0, 155.05, w, 157.05); });
  { const a = -103.2, b = -16, z0 = 57.3, z1 = 72.2, y = h(157.1), Y = h(158.8), m = 64.7, c = -96; k.set(ME, T.SEAM); k.quad([a,y,z1],[b,y,z1],[b,Y,m],[c,Y,m]); k.quad([b,y,z0],[a,y,z0],[c,Y,m],[b,Y,m]); k.face([[a,y,z0],[a,y,z1],[c,Y,m]]); sims(); k.box(a, y-.14, z1-.12, b, y+.04, z1); k.box(a, y-.14, z0, a+.12, y+.04, z1); k.set(0xb9bab8); k.quad([a,y-.14,z0],[b,y-.14,z0],[b,y-.14,z1],[a,y-.14,z1]); k.set(PU); k.face([[b,y,z0],[b,Y,m],[b,y,z1]]); }
  // Pflanzstreifen mit heller Einfassung
  { const n = 14, a = -99.3, b = -16.8; for (let i = 0; i < n; i++) { const p = a+(b-a)*i/n, r = a+(b-a)*(i+1)/n, y = max(k.H ? k.H(p, 76.3) : 0, k.H ? k.H(p, 74) : 0)+.42, Y = max(k.H ? k.H(r, 76.3) : 0, k.H ? k.H(r, 74) : 0)+.42; k.set(0x5c7a38, T.GREEN); k.quad([p,y-.06,76.3],[r,Y-.06,76.3],[r,Y+.08,73.95],[p,y+.08,73.95]); k.set(0xc4c0b5); k.quad([p,y-1.1,76.42],[r,Y-1.1,76.42],[r,Y,76.42],[p,y,76.42]); k.quad([p,y,76.42],[r,Y,76.42],[r,Y,76.2],[p,y,76.2]); if (i === n-1) k.quad([r,Y-1.1,76.42],[r,Y-1.1,73.9],[r,Y,73.9],[r,Y,76.42]); if (!i) k.quad([p,y-1.1,73.9],[p,y-1.1,76.42],[p,y,76.42],[p,y,73.9]); } }
} };
/* <<< JUSTIZ */
// Paket nachfotos eingebaut
// Paket letztebauten eingebaut
// Paket farbton eingebaut
// Paket bekannte eingebaut
