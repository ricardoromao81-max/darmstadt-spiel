// Wahrzeichen Teil G: Weißer Turm mit den Kaufhausfassaden daneben, Russische Kapelle, Darmstadtium. Maße aus LoD2 und DOM1, Aussehen nach Fotos.
import { BRUNNEN } from './landmarks_a.js';
import { T, Kit, offsetPoly, circle, rect } from './landmarks_kit.js';
const { sin, cos, PI, max, min, abs, floor, hypot } = Math;
export const G = {};
const SAND = 0x9c5a45, KUPFER = 0x5fa68c, GOLD = 0xe3b04a;
const lokal = (c, a) => (x, z) => { const u = x - c[0], w = z - c[1]; return [u*cos(a) - w*sin(a), u*sin(a) + w*cos(a)]; };

G.weisser_turm = { ids:['8a2c3f16-5a61-41bc-ad00-16002f140e84'], c:[178.7,19.6], ang:-.1094, door:[0,3.4], foot:circle(0,0,3,18), build(k) {
  const R = 3.0, W = 0xe9e6dc, at = (a, r, f) => { k.push().move(cos(a)*r, 0, sin(a)*r).rotY(PI/2 - a); f(); k.pop(); };
  const ring = (y, h, o, c = 0x6b4a3c) => { k.set(c); k.lathe(0,0,[[R,y],[R+o*.6,y+h*.3],[R+o,y+h*.55],[R+o,y+h*.85],[R,y+h]],40); };
  k.set(0xb88674, T.ASHLAR, 11, 5); k.lathe(0,0,[[3.2,-.4],[3.2,2.9],[3.05,3.15]],40);
  k.set(W); k.lathe(0,0,[[3.03,3.1],[R,16],[R,25.6]],44); ring(15.9,.32,.16);
  // rechteckige Fenster mit Sandsteinrahmen und Sprossen
  const fe = (y, w = .72, h = 1.15) => { k.set(SAND); k.box(-w/2-.16,y-.16,-.25,w/2+.16,y+h+.16,.07,'z'); k.set(0xb9b2a4, T.WIN, 2, 3, floor(k.rnd()*255)); k.quad([-w/2,y,.08],[w/2,y,.08],[w/2,y+h,.08],[-w/2,y+h,.08],[[0,0],[1,0],[1,1],[0,1]]); };
  for (let i = 0; i < 4; i++) at(PI/2 + i*PI/2, R, () => { for (const y of [10.2,14.0,18.2,21.7,24.0]) fe(y); if (!i) { k.set(0x4a3626); k.box(-.55,0,0,.55,2.2,.26,'z'); } });
  for (let i = 0; i < 4; i++) at(PI/4 + i*PI/2, R, () => { fe(21.5,.6,1.15); fe(23.9,.6,1.15); });
  // durchbrochene goldene Zifferblätter vor der Wand
  for (let i = 0; i < 4; i++) at(PI/2 + i*PI/2, R, () => { k.set(GOLD, T.GOLD); const y = 23.2, band = (r0, r1, n = 28) => { const a = circle(0,y,r1,n), b = circle(0,y,r0,n); for (let j = 0; j < n; j++) { const m = (j+1)%n; k.quad([b[j][0],b[j][1],.34],[a[j][0],a[j][1],.34],[a[m][0],a[m][1],.34],[b[m][0],b[m][1],.34]); } };
    band(.94,1.08); band(.62,.72); band(.24,.36); if (k.hi) for (let j = 0; j < 12; j++) { k.push().move(0,y,.34).rotZ(j*PI/6); k.box(-.07,.7,-.01,.07,.98,.01); k.box(-.03,.34,-.01,.03,.66,.01); k.shape([[-.1,1.06],[.1,1.06],[0,j%3 ? 1.2 : 1.38]],-.01,.01); k.pop(); }
    k.push().move(0,y,.37).rotZ(1.9); k.box(-.04,-.1,-.01,.04,.55,.01); k.pop(); k.push().move(0,y,.37).rotZ(-.6); k.box(-.03,-.15,-.01,.03,.85,.01); k.pop(); });
  // Glockengeschoss: gemalte Pilaster in Sandsteinrot, dunkle Lamellen
  ring(25.4,.75,.32,0x8a4f3d); k.set(0xddd3c6); k.lathe(0,0,[[2.95,26.1],[2.95,28.4]],40);
  for (let i = 0; i < 8; i++) { at(PI/2 + i*PI/4, 2.95, () => { k.set(SAND); k.box(-.72,26.2,-.3,.72,28.3,.06,'z'); k.set(0x1d1b19); k.box(-.56,26.35,-.2,.56,28.05,.09,'z'); if (k.hi) { k.set(0x34302c); for (let y = 26.5; y < 28; y += .22) k.quad([-.56,y,.17],[.56,y,.17],[.56,y+.13,.09],[-.56,y+.13,.09]); } });
    at(PI/8 + i*PI/4, 2.95, () => { k.set(0xb26f5b); k.box(-.24,26.15,-.2,.24,28.4,.07,'z'); k.set(0xe6ddd0); k.box(-.09,26.3,-.1,.09,28.2,.09,'z'); }); }
  k.set(0x7d4636); k.lathe(0,0,[[2.95,28.2],[3.15,28.45],[3.5,28.65],[3.56,28.85],[3.4,28.95]],44);
  // Kupferkuppel mit Rundgauben und hoher Spitze
  k.set(KUPFER, T.SEAM); const ku = [[3.5,28.86],[3.18,29.0],[3.08,29.6],[2.9,30.3],[2.55,31.1],[2.05,31.8],[1.4,32.35],[.75,32.68],[.72,32.9]]; k.lathe(0,0,ku,32);
  for (let i = 0; i < 4; i++) at(PI/2 + i*PI/2, 2.72, () => { k.set(0x6f4336); k.box(-.52,30.15,-.7,.52,31.05,.34,'z'); k.set(0x9c5a45); k.shape(circle(0,30.85,.46,18),-.7,.36); k.set(0x20201f); k.shape(circle(0,30.8,.3,16),.36,.4); });
  k.set(0x4f9079); k.box(-.55,32.7,-.55,.55,33.0,.55); k.loft(rect(-.42,-.42,.42,.42),33,rect(-.1,-.1,.1,.1),38.2); k.flat(rect(-.1,-.1,.1,.1),38.2);
  k.set(0x3c5a50); at(PI/2 + .42, 3.06, () => k.box(-.06,.2,-.05,.06,28.5,.08)); // Fallrohr
  // Kaufhaus westlich: Sandsteinrippen, hohe schmale Fenster, Vordach
  const L = lokal([178.7,19.6], -.1094), wand = (a, b, f) => { const p = L(...a), q = L(...b), d = hypot(q[0]-p[0], q[1]-p[1]); k.push().move(p[0],0,p[1]).rotY(Math.atan2(-(q[1]-p[1]), q[0]-p[0])); f(d); k.pop(); };
  wand([176.1,39.2],[164.6,-13.9], d => { const RO = 0xb67d68, n = Math.round(d/2.1), s = d/n; k.set(0x2b3236, T.CURTAIN, 30, 40); k.quad([0,-.6,.1],[d,-.6,.1],[d,3.7,.1],[0,3.7,.1]);
    k.set(0xc9c5bb); k.box(0,3.7,-.3,d,4.15,1.9); k.set(RO, T.ASHLAR, 14, 9); k.quad([0,4.15,.2],[d,4.15,.2],[d,13.7,.2],[0,13.7,.2]);
    for (let i = 0; i < n; i++) { const u = (i+.5)*s; for (const [y, h] of [[5.0,3.0],[9.2,3.2]]) { k.set(0x8e8c84, T.WIN, 1, 1, 120 + (i*37)%100); k.quad([u-.38,y,.24],[u+.38,y,.24],[u+.38,y+h,.24],[u-.38,y+h,.24],[[0,0],[1,0],[1,1],[0,1]]); } }
    k.set(0xa97260, T.ASHLAR, 9, 14); for (let i = 0; i <= n; i++) k.box(i*s-.27,4.15,.2,i*s+.27,13.7,.62,'zy'); k.set(0x4a4d50); k.box(-.1,13.7,-1.2,d+.1,14.0,.75); k.set(0x55595e, T.SEAM); k.quad([0,14,-.2],[d,14,-.2],[d,16.7,-3.4],[0,16.7,-3.4]); });
  // Kaufhaus östlich: auskragende hellgrüne Blechtafeln, schräg unterschnitten, darunter Schaufenster
  const gruen = (a, b, aus) => wand(a, b, d => { const HG = 0xb4cdb2; k.set(0x23282b, T.CURTAIN, 26, 42); k.quad([0,-.6,.15],[d,-.6,.15],[d,4.4,.15],[0,4.4,.15]);
    k.set(0x6f7a72, T.SEAM); k.quad([0,4.2,.15],[d,4.2,.15],[d,5.5,aus],[0,5.5,aus]); k.set(HG); k.quad([0,5.5,aus],[d,5.5,aus],[d,8.0,aus+.12],[0,8.0,aus+.12]); k.set(0xc6d8c6, T.ASHLAR, 34, 30); k.quad([0,8.0,aus],[d,8.0,aus],[d,17.6,aus-.25],[0,17.6,aus-.25]); k.set(HG); k.quad([0,17.6,aus-.25],[d,17.6,aus-.25],[d,18.7,aus-1],[0,18.7,aus-1]); k.quad([0,18.7,aus-1],[d,18.7,aus-1],[d,18.7,-.5],[0,18.7,-.5]);
    for (const [u, s] of [[0,-1],[d,1]]) k.face((s < 0 ? x => x : x => x.reverse())([[u,4.2,-.4],[u,4.2,.15],[u,5.5,aus],[u,17.6,aus-.25],[u,18.7,aus-1],[u,18.7,-.4]]));
    if (k.hi) { k.set(0x5d6c62); for (let u = 3.4; u < d-1; u += 3.4) k.box(u-.025,5.5,aus-.3,u+.025,17.6,aus+.015,'yYz'); for (const u of [d*.3,d*.72]) { k.set(0x3a413c); k.box(u-.18,8.3,aus-.3,u+.18,16.6,aus+.03,'z'); k.set(0x5d6c62); } } });
  gruen([190.0,25.8],[193.4,42.0],1.9); gruen([194.4,46.6],[195.8,52.9],1.9); gruen([193.4,42.0],[194.4,46.6],.3); gruen([189.35,21.2],[190.0,25.8],1.2); gruen([191.9,17.6],[189.35,21.2],1.5); gruen([211.8,6.3],[192.6,17.2],1.7);
}};

G.russische_kapelle = { ids:['6120bf25-180d-4396-8b02-f95c8b85835b'], c:[1135.5,-403.2], ang:.2552, door:[-11.5,0], foot:[[-10.7,-3.1],[-5.4,-3],[-5.4,-5],[1.5,-5.1],[1.6,-7.8],[6,-7.8],[6.5,-3.5],[8.7,-1.5],[9,0],[8,2.7],[6,3.7],[5.7,8],[1.1,8.2],[.9,5],[-5.5,4.9],[-5.6,2.8],[-10.7,2.7]], build(k) {
  const ZI = 0xb98650, ST = 0xa39a8a, SD = 0x857d72, DA = 0x79c2a8, GO = 0xd9b248; const zi = () => k.set(ZI, T.BRICK), st = (c = ST) => k.set(c, T.ASHLAR, 9, 5), hi = k.hi;
  const kiel = (u, y, r, z0, z1, h = 1) => { const N = hi ? 14 : 6, p = []; for (let i = 0; i <= N; i++) { const a = PI - PI*i/N, x = cos(a); p.push([u + x*r, y + r*h*(sin(a)*.9 + (1-abs(x))**4*.3)]); } k.shape(p, z0, z1); return p; };
  // Goldspitze: durchbrochene Kante mit Zacken, hängt vor der Traufe
  const spitze = (w, y, z, h = .42) => { k.set(GO, T.GILD); k.box(-z,y,z-.05,w+z,y+h,z,'z'); k.set(GO, T.GOLD); k.box(-z,y+h-.07,z-.06,w+z,y+h,z+.03,'z'); if (hi) { const n = max(2, Math.round((w+2*z)/.3)), s = (w+2*z)/n; for (let i = 0; i < n; i++) k.face([[-z+i*s,y,z],[-z+(i+.5)*s,y-.14,z],[-z+(i+1)*s,y,z]]); } };
  const fenster = (u, y, w, h) => { k.set(SD); k.box(u-w/2-.42,y-.55,0,u+w/2+.42,y-.25,.34,'z'); for (const s of [-1,1]) { k.set(ST); const x = u+s*(w/2+.2); if (hi) { k.lathe(x,.2,[[.17,y-.25],[.11,y-.05],[.11,y+h*.45],[.16,y+h*.5],[.11,y+h*.55],[.11,y+h],[.19,y+h+.12]],8); } else k.box(x-.13,y-.25,0,x+.13,y+h,.28,'z'); }
    k.set(ST); k.box(u-w/2-.45,y+h+.12,0,u+w/2+.45,y+h+.4,.36,'z'); k.set(0xb6ad9c); k.box(u-w/2-.1,y-.25,0,u+w/2+.1,y+h+.12,.05,'z'); const P = [[u-w/2,y],[u+w/2,y],...k.archPts(u,y,w,h,1,8).slice().reverse()]; k.set(0x2b2c30, T.WIN, 5, 9, 200); k.face(P.map(q => [q[0],q[1],.07]), P.map(q => [(q[0]-u)/w+.5,(q[1]-y)/h])); };
  const sockel = (P, h = 2.0) => { st(0x9b9284); k.band(P,-.3,h*.55,.42); k.band(P,h*.55,h*.78,.3); k.band(P,h*.78,h,.16); };
  // Hauptraum: Ziegelflächen, Eckpfeiler, Bogenfries, Majolikaband, Goldkante, flaches türkises Zeltdach
  const M = rect(-5.5,-5.05,4.1,5.1); sockel(M,2.1);
  k.walls(M, (w, i, a, b) => { const ost = a[0] > 4 && b[0] > 4; zi(); k.quad([0,1.9,0],[w,1.9,0],[w,9.0,0],[0,9.0,0]); k.set(SD); k.box(0,3.55,0,w,3.75,.16,'z'); k.box(0,3.75,0,w,4.0,.28,'z'); if (hi) for (let u = .2; u < w; u += .34) k.box(u-.07,3.38,0,u+.07,3.56,.2,'z');
    for (const u of [.85,w-.85]) { st(0xada494); k.box(u-.8,1.9,0,u+.8,3.6,.24,'z'); k.box(u-.62,4,0,u+.62,8.0,.2,'z'); k.set(SD); k.box(u-.85,7.75,0,u+.85,8.15,.36,'z'); k.box(u-.7,5.9,0,u+.7,6.05,.3,'z');
      for (const s of [-1,1]) { k.set(ST); hi ? k.lathe(u+s*.6,.24,[[.2,4],[.13,4.25],[.13,5.85],[.18,5.98],[.13,6.1],[.13,7.5],[.22,7.8]],8) : k.box(u+s*.6-.13,4,0,u+s*.6+.13,7.8,.34,'z'); }
      if (hi) for (let j = 0; j < 5; j++) { k.set(SD); k.box(u-.26,4.3+j*.68,.2,u+.26,4.82+j*.68,.26,'z'); k.set(0xffffff, T.MAJOLICA); k.quad([u-.18,4.38+j*.68,.27],[u+.18,4.38+j*.68,.27],[u+.18,4.74+j*.68,.27],[u-.18,4.74+j*.68,.27]); } }
    if (!ost) fenster(w/2,4.75,1.15,2.7);
    const n = 8; for (let j = 0; j < n; j++) { const u = (j+.5)*w/n, r = w/n/2; k.set(j%2 ? 0x938a7d : ST); kiel(u,8.2,r,.0,.34,1.05); k.set(j%2 ? ZI : 0x746c61, j%2 ? T.BRICK : 0); kiel(u,8.2,r*.6,.34,.36,1); if (j) { k.set(SD); k.box(j*w/n-.14,7.5,0,j*w/n+.14,8.25,.32,'z'); } }
    k.set(0x3fa596, T.MAJOLICA); k.quad([0,8.95,.03],[w,8.95,.03],[w,9.75,.03],[0,9.75,.03]); k.set(0x5d574f); k.box(0,9.7,0,w,10.0,.22,'z'); k.box(0,10.0,0,w,10.25,.5,'z'); if (hi) for (let u = .15; u < w; u += .32) k.box(u-.08,9.75,0,u+.08,10.02,.44,'z');
    spitze(w,10.2,.72); k.set(GO, T.GILD); kiel(w/2,10.5,1.15,.62,.74,.85); k.set(DA, T.SLATE); kiel(w/2,10.45,1.12,-1.6,.62,.85); k.set(0x4a7fa8, T.MOSAIC); k.shape(circle(w/2,9.75,.55,14),.05,.55); k.set(0xcfa070, T.MOSAIC); k.shape(circle(w/2,9.8,.2,10),.55,.58); });
  const E = offsetPoly(M,.72); k.set(DA, T.SEAM); k.loft(E,10.62,rect(-1.9,-.9,.5,.9),12.45); k.flat(rect(-1.9,-.9,.5,.9),12.45);
  // Kreuz mit Kleeblattenden, Strahlen und Ketten
  const kreuz = (x, y, z, h) => { if (k.kreuz) return k.kreuz(x, y, z, h, PI/2, GO); k.push().move(x,y,z).rotY(PI/2); k.set(GO, T.GOLD); const w = h*.028; k.box(-w,0,-w,w,h,w); for (const [yy, l] of [[.62,.26],[.82,.13]]) k.box(-h*l,h*yy-w,-w,h*l,h*yy+w,w); k.push().move(0,h*.36,0).rotZ(-.35); k.box(-h*.14,-w,-w,h*.14,w,w); k.pop();
    if (hi) { for (const [a, b] of [[0,1],[-.26,.62],[.26,.62]]) for (const [p, q] of [[0,.045],[-.045,0],[.045,0],[0,-.045]]) k.ball(a*h+p*h,b*h+q*h,0,h*.035,6); for (let j = 0; j < 4; j++) { k.push().move(0,h*.62,0).rotZ(PI/4+j*PI/2); k.box(-w*.4,0,-w*.4,w*.4,h*.2,w*.4); k.pop(); } for (const s of [-1,1]) for (const t of [-1,1]) { let p = [s*h*.25,h*.6,0]; const e = [s*h*.34,-h*.32,t*h*.3]; for (let j = 1; j <= 4; j++) { const f = j/4, q = [p[0]+(e[0]-p[0])*f, h*.6+(e[1]-h*.6)*f - sin(f*PI)*h*.05, e[2]*f]; k.rod(p,q,h*.007,4); k.ball(q[0],q[1],q[2],h*.022,5); p = q; } } } k.pop(); };
  // Türmchen: achteckiger Ziegelkranz mit Kielbögen, schlanker Hals aus Stein und Majolika, Goldzwiebel
  const turm = (x, z, y, r, h1, r2, h2, R, H, kh) => { k.push().move(x,0,z); const A = circle(0,0,r,8,PI/8); if (h1) { zi(); k.loft(A,y,A,y+h1); k.walls(A, w => { k.set(ST); k.box(-.1,y,0,.1,y+h1*.75,.1,'z'); const p = [[w/2-w*.22,y+.3],[w/2+w*.22,y+.3],...k.archPts(w/2,y+.3,w*.44,h1*.62,1,6).slice().reverse()]; k.set(0x2a4a52, T.MAJOLICA); k.face(p.map(q => [q[0],q[1],.05])); k.set(SD); kiel(w/2,y+h1*.72,w/2,-.1,.16,1); k.set(ZI, T.BRICK); kiel(w/2,y+h1*.72,w*.36,.16,.18,1); }); k.set(0x5d574f); k.lathe(0,0,[[r*1.02,y+h1*.95],[r*.8,y+h1*1.12],[r2*1.05,y+h1*1.25]],16); y += h1*1.15; }
    k.walls(circle(0,0,r2*1.12,8,PI/8), w => { k.set(ST); kiel(w/2,y,w/2,-.15,.12,1.1); }); const y1 = y + h2, B = circle(0,0,r2,8,PI/8); k.set(0x6f675d); k.loft(B,y,B,y1); k.walls(B, (w, i) => { const p = [[w*.24,y+h2*.2],[w*.76,y+h2*.2],...k.archPts(w/2,y+h2*.2,w*.52,h2*.55,1,6).slice().reverse()]; i%2 ? k.set(0x1f2224) : k.set(0x3fa596, T.MAJOLICA); k.face(p.map(q => [q[0],q[1],.05])); k.set(ST); k.box(-.05,y,0,.05,y1-.2,.09,'z'); k.box(0,y+h2*.82,0,w,y+h2*.92,.1,'z'); });
    k.set(GO, T.GOLD); k.lathe(0,0,[[r2,y1-.05],[r2*1.28,y1+.05],[r2*1.12,y1+.22]],20); const t = k.onion(0,0,y1+.12,R,H,hi ? 30 : 12,.66,{rib:hi ? a => 1+.018*cos(a*16) : undefined}); k.ball(0,t,0,R*.1,8); k.pop(); kreuz(x,t,z,kh); };
  turm(-.7,-.1,12.2,1.65,2.0,1.05,2.0,1.5,3.1,2.7);
  // Chorrund im Osten mit Goldkante und kleiner Kuppel
  const AP = []; for (let i = 0; i <= 12; i++) { const a = -PI/2 + PI*i/12; AP.push([5.2+cos(a)*3.6,sin(a)*3.6]); } AP.push([4.0,3.6],[4.0,-3.6]); sockel(AP,2.1);
  k.walls(AP, (w, i, a, b) => { if (a[0] < 4.2 && b[0] < 4.2) return; zi(); k.quad([0,1.9,0],[w,1.9,0],[w,7.3,0],[0,7.3,0]); k.set(SD); k.box(0,3.55,0,w,3.95,.2,'z'); k.set(ST); k.box(-.1,4,0,.1,6.6,.2,'z'); kiel(w/2,6.5,w/2,0,.24,1); if (i%4 === 2) { const p = [[w*.22,4.5],[w*.78,4.5],...k.archPts(w/2,4.5,w*.56,1.8,1,6).slice().reverse()]; k.set(0x26282c, T.WIN, 3, 6, 180); k.face(p.map(q => [q[0],q[1],.06]), p.map(q => [(q[0]/w-.22)/.56,(q[1]-4.5)/1.8])); }
    k.set(0x3fa596, T.MAJOLICA); k.quad([0,7.2,.03],[w,7.2,.03],[w,7.75,.03],[0,7.75,.03]); k.set(0x5d574f); k.box(0,7.75,0,w,8.0,.35,'z'); k.set(GO, T.GILD); k.box(0,7.95,.45,w,8.35,.55,'z'); });
  { const O = offsetPoly(AP,.55); k.set(DA, T.SEAM); for (const [a, b] of Kit.edges(O)) if (a[0] > 4 || b[0] > 4) k.face([[a[0],8.35,a[1]],[b[0],8.35,b[1]],[4.9,10.1,0]]); }
  turm(5.1,-.4,9.5,0,0,.72,1.9,.95,2.1,1.9);
  // Anbau im Norden mit flachem Walmdach
  const N = rect(1.7,-7.8,6.3,-4.9); sockel(N,1.8); k.walls(N, (w, i, a, b) => { if (a[1] > -5 && b[1] > -5) return; zi(); k.quad([0,1.7,0],[w,1.7,0],[w,4.4,0],[0,4.4,0]); k.set(ST); for (const u of [.25,w-.25]) k.box(u-.25,1.7,0,u+.25,4.4,.14,'z'); fenster(w*.5,2.5,.7,1.2); k.set(0x3fa596, T.MAJOLICA); k.quad([0,4.4,.04],[w,4.4,.04],[w,4.9,.04],[0,4.9,.04]); k.set(SD); k.box(0,4.88,0,w,5.05,.25,'z'); spitze(w,5.0,.42,.35); });
  { const O = offsetPoly(N,.42); k.set(DA, T.SEAM); k.loft(O,5.35,rect(3.2,-5.6,4.8,-5.0),6.6); k.flat(rect(3.2,-5.6,4.8,-5.0),6.6); }
  // Glockenturm im Süden: Ziegelsockel mit Portal, offene Glockenstube, Kielbogenkranz, Goldzwiebel
  const Q = rect(1.15,4.9,6.0,8.1); sockel(Q,1.9); k.walls(Q, (w, i, a, b) => { const sued = a[1] > 8 && b[1] > 8; zi(); k.quad([0,1.8,0],[w,1.8,0],[w,6.3,0],[0,6.3,0]); if (sued) { k.set(SD); const y = .6; kiel(w/2,y+2.6,1.05,0,.42,1); k.box(w/2-1.05,y,0,w/2+1.05,y+2.65,.36,'z'); for (const s of [-1,1]) { k.set(ST); k.lathe(w/2+s*.78,.42,[[.2,y],[.12,y+.3],[.17,y+1.2],[.12,y+1.35],[.12,y+2.2],[.2,y+2.5]],8); } k.set(0x4b3322); const p = [[w/2-.52,y],[w/2+.52,y],...k.archPts(w/2,y,1.04,2.7,1,8).slice().reverse()]; k.shape(p,.36,.44); k.set(ST); k.box(w/2-.35,4.6,0,w/2+.35,5.7,.24,'z'); k.set(0xc99a48, T.MOSAIC); k.quad([w/2-.2,4.75,.25],[w/2+.2,4.75,.25],[w/2+.2,5.5,.25],[w/2-.2,5.5,.25]); }
    k.set(SD); k.box(0,6.2,0,w,6.4,.16,'z'); k.set(0xffffff, T.MAJOLICA); k.quad([0,6.4,.03],[w,6.4,.03],[w,6.85,.03],[0,6.85,.03]); k.set(SD); k.box(0,6.85,0,w,7.1,.3,'z'); });
  k.set(DA, T.SEAM); k.flat(offsetPoly(Q,.3),7.1); const GS = rect(1.95,4.95,5.2,8.05); st(); k.walls(GS, w => { const b = w*.42; for (const u of [w*.13,w*.87]) { zi(); k.box(u-w*.13,7.1,-.4,u+w*.13,9.0,0); k.set(SD); k.box(u-w*.15,8.7,-.4,u+w*.15,9.05,.18,'z'); k.set(ST); if (hi) k.lathe(u,.1,[[.2,7.1],[.12,7.4],[.12,8.5],[.2,8.75]],8); }
    const bog = [[0,9.0],[w*.27,9.0],...k.archPts(w/2,8.1,w*.46,1.55,1,10),[w*.73,9.0],[w,9.0],[w,10.2],[0,10.2]]; k.set(ZI, T.BRICK); k.shape(bog,-.4,0); k.set(SD); kiel(w/2,8.75,w*.42,-.05,.0,1); k.box(0,10.0,0,w,10.35,.3,'z'); if (hi) for (let u = .12; u < w; u += .3) k.box(u-.06,9.82,0,u+.06,10.02,.22,'z'); k.set(ST); for (const u of [.25,.75]) kiel(w*u,10.35,w*.25,-.5,.12,1); k.set(DA, T.SEAM); for (const u of [.25,.75]) kiel(w*u,10.42,w*.25,-.9,-.5,1); });
  k.set(0x2a2521); k.box(2.4,7.1,5.4,4.8,7.15,7.6); k.set(0x6b5a34, T.BRONZE); k.lathe(3.58,6.5,[[.55,7.9],[.42,8.15],[.33,8.6],[.2,8.8],[0,8.85]],16);
  { const Z = (r, y0, y1, r1) => { k.set(ST, T.ASHLAR, 7, 4); k.push().move(3.58,0,6.5); k.loft(circle(0,0,r,8,PI/8),y0,circle(0,0,r1,8,PI/8),y1); k.walls(circle(0,0,r*1.02,8,PI/8), w => { k.set(SD); kiel(w/2,y0+(y1-y0)*.45,w/2,-.2,.14,1.1); }); k.pop(); }; Z(1.62,10.2,11.3,1.35); Z(1.25,11.2,12.0,.95); }
  turm(3.58,6.5,11.9,0,0,.7,1.6,1.0,2.2,2.0);
  // Vorhalle im Westen: steiles Satteldach, Mosaikgiebel, gedrehte Säulen
  const V = rect(-10.6,-3.0,-5.4,2.8), yt = 5.45, yf = 10.2; sockel(V,1.9);
  k.walls(V, (w, i, a, b) => { const west = a[0] < -10 && b[0] < -10; if (a[0] > -6 && b[0] > -6) return; st(0xada494);
    if (!west) { k.quad([0,1.8,0],[w,1.8,0],[w,4.9,0],[0,4.9,0]); zi(); for (const u of [w*.3,w*.76]) k.quad([u-.35,2.1,.02],[u+.35,2.1,.02],[u+.35,3.9,.02],[u-.35,3.9,.02]); fenster(w*.53,2.35,.75,1.45); k.set(SD); kiel(w*.53,4.45,.62,0,.3,.9); k.box(0,3.95,0,w,4.2,.16,'z'); k.set(0x3fa596, T.MAJOLICA); k.quad([0,4.85,.04],[w,4.85,.04],[w,5.25,.04],[0,5.25,.04]); spitze(w,5.12,.6);
      // Gaube
      k.push().move(w*.55,0,-.35); st(); k.box(-.45,6.6,-1.2,.45,7.7,.1); k.set(0x24262a); const p = [[-.22,6.8],[.22,6.8],...k.archPts(0,6.8,.44,.75,1,6).slice().reverse()]; k.shape(p,.1,.13); k.set(DA, T.SLATE); k.face([[-.65,7.6,.25],[0,8.6,.25],[0,8.6,-1.6],[-.65,7.6,-1.6]]); k.face([[0,8.6,.25],[.65,7.6,.25],[.65,7.6,-1.6],[0,8.6,-1.6]]); st(SD); k.shape([[-.55,7.65],[.55,7.65],[0,8.45]],.0,.16); k.pop(); }
    else { const m = w/2; k.set(0xb2a999); // Portalwand mit großem Bogen
      const bo = k.archPts(m,1.3,3.5,4.0,1,14); k.shape([[0,.9],[m-1.75,.9],...bo,[m+1.75,.9],[w,.9],[w,5.45],[m,yf-.25],[0,5.45]],-.35,0); k.set(SD); if (hi) for (let j = 0; j < bo.length-1; j++) { const [x0, y0] = bo[j], [x1, y1] = bo[j+1]; k.rod([x0,y0,.06],[x1,y1,.06],.13,6); }
      k.set(0x3a332c); k.box(m-1.95,.9,-2.4,m+1.95,7.4,-2.3); k.set(0x4b3322); k.shape([[m-.85,.9],[m+.85,.9],...k.archPts(m,.9,1.7,2.9,1,8).slice().reverse()],-2.3,-2.2); k.set(ST); k.box(m-1.75,4.15,-.3,m+1.75,4.4,-.05); for (const s of [-1,0,1]) kiel(m+s*1.1,4.35,.55,-.3,-.1,.9);
      for (const s of [-1,1]) { k.set(ST); for (const z of [.15,-1.5]) { k.lathe(m+s*2.2,z,[[.62,.9],[.62,1.5],[.45,1.65],[.5,2.4],[.4,3.6],[.55,3.75],[.6,4.2]],hi ? 24 : 8,{rib:hi ? a => 1+.07*cos(a*8) : undefined}); } k.set(SD); k.box(m+s*2.2-.62,4.15,-.5,m+s*2.2+.62,4.6,.55); }
      k.set(0x8fb2c4, T.MOSAIC); k.shape([[m-1.75,5.75],[m+1.75,5.75],[m+1.5,6.9],[m,9.2],[m-1.5,6.9]],0,.05); k.set(0x9a8a4c, T.MOSAIC); k.shape([[m-1.72,5.77],[m+1.72,5.77],[m+1.6,6.3],[m-1.6,6.25]],.05,.07); k.set(0x1f6f76, T.MOSAIC); k.shape([[m-.36,5.9],[m+.36,5.9],[m+.42,7.1],[m+.2,7.75],[m-.2,7.75],[m-.42,7.1]],.07,.1); k.set(0x9c4634, T.MOSAIC); k.shape([[m-.12,5.95],[m+.2,5.95],[m+.1,7.5],[m-.1,7.5]],.1,.12); k.set(0xe0b548, T.GOLD); k.shape(circle(m,8.0,.3,16),.07,.09); k.set(0xd9aa84); k.shape(circle(m,7.98,.17,12),.09,.12);
      // Ortgang mit Goldspitze
      const l = hypot(m+.7,yf-yt+.95), an = Math.atan2(yf-yt+.95,m+.7); for (const s of [-1,1]) { k.push().move(m,yf+.42,.72).scale(s,1,1).rotZ(-an); k.set(GO, T.GILD); k.box(0,-.62,-.06,l,0,0); k.set(GO, T.GOLD); k.box(0,-.05,-.1,l,.05,.05); if (hi) for (let u = .1; u < l-.3; u += .34) k.face([[u,-.62,0],[u+.17,-.82,0],[u+.34,-.62,0]]); k.pop(); } } });
  { const m = -.1, e = 3.55, y0 = 5.5, y1 = yf+.42; for (const s of [-1,1]) { k.set(DA, T.SLATE); const a = [-11.3,y0,m+s*e], b = [-5.3,y0,m+s*e], c = [-5.3,y1,m], d = [-11.3,y1,m]; s > 0 ? k.quad(a,b,c,d) : k.quad(b,a,d,c); } kreuz(-11.2,y1,m,1.5); }
  st(0x9b9284); for (let i = 0; i < 6; i++) k.box(-12.7+i*.32,-.2,-1.9,-10.4,(i+1)*.16,1.7,'y');
}};

const SCHRAEG = .4017, DC = [464.8,-185.8];
G.darmstadtium = { ids:['24a1c849-7ea1-4a35-8c71-fec7eb598c4e'], c:[464.8,-185.8], ang:.4017, door:[-20,26], foot:[[-60,-28.5],[-69.5,17.4],[-12,17.4],[-7.7,17.7],[6.4,24],[30.7,34.7],[67.6,38],[63,27.2],[73.3,27.2],[54.6,-16.5],[52,-17.9],[48.2,-27.2],[7,-28.4],[-1,-28.4],[-17.5,-29.9],[-40.7,-31.3],[-41.6,-18.5]], build(k) {
  const GL = 0x123f47, GR = 0x6a6664, BE = 0xb9b7b1, hi = k.hi;
  // Körper zwischen unterem und oberem Umriss, jede Kante eine geneigte Glasfläche mit dunklem Rahmen
  const fl = (P) => { let A = 0; P.forEach((a, i) => { const b = P[(i+1)%P.length]; A += a[0]*b[1]-b[0]*a[1]; }); return A; };
  const kasten = (U, O, y0, yo, o = {}) => { const s = fl(O) > 0, n = O.length, h = p => typeof yo === 'function' ? yo(p[0],p[1]) : yo; for (let i = 0; i < n; i++) { if (o.ohne?.includes(i)) continue; const j = (i+1)%n, L = hypot(O[j][0]-O[i][0],O[j][1]-O[i][1]); if (L < .3) continue; const a = [U[i][0],y0,U[i][1]], b = [U[j][0],y0,U[j][1]], c = [O[j][0],h(O[j]),O[j][1]], d = [O[i][0],h(O[i]),O[i][1]];
      const nx = (O[j][1]-O[i][1])/L*(s ? 1 : -1), nz = -(O[j][0]-O[i][0])/L*(s ? 1 : -1), q = (u0, v0, u1, v1, z, uv) => { const g = (u, v) => [0,1,2].map(m => (a[m]*(1-u)+b[m]*u)*(1-v)+(d[m]*(1-u)+c[m]*u)*v + (m ? m === 2 ? nz*z : 0 : nx*z)); s ? k.quad(g(u1,v0),g(u0,v0),g(u0,v1),g(u1,v1),uv && [[uv[0],0],[0,0],[0,uv[1]],[uv[0],uv[1]]]) : k.quad(g(u0,v0),g(u1,v0),g(u1,v1),g(u0,v1),uv && [[0,0],[uv[0],0],[uv[0],uv[1]],[0,uv[1]]]); };
      const H = (h(O[i])+h(O[j]))/2-y0; if (o.platte?.includes(i)) { k.set(0x8d8e8d, T.ASHLAR, 30, 12); q(0,0,1,1,0); k.set(GL, T.CURTAIN, 26, 16); q(.06,.42,.94,.62,.04); q(.06,.76,.94,.9,.04); } else { hi ? k.set(GL, T.CURTAIN, 255, 255) : k.set(GL, T.CURTAIN, 26, 14); q(0,0,1,1,0); if (hi) { const m = max(1,floor(L/2.6)), r = max(1,floor(H/1.4)); for (let t = 0; t < m; t++) for (let v = 0; v < r; v++) { const z = k.rnd(); if (z < .45) { k.set(z < .15 ? 0x0d3036 : z < .3 ? 0x1b5450 : 0x164a53, T.CURTAIN, 255, 255); q(t/m,v/r,(t+1)/m,(v+1)/r,.025); } } } }
      k.set(GR); q(0,1-.45/H,1,1,.1); q(0,0,1,.18/H,.1); if (hi) { q(0,0,.16/L,1,.1); q(1-.16/L,0,1,1,.1); k.set(0x4f5254); const m = floor(L/2.6); for (let t = 1; t < m; t++) q(t/m-.035/L,0,t/m+.035/L,1,.07); const r = floor(H/1.4); for (let t = 1; t < r; t++) q(0,t/r-.025/H,1,t/r+.025/H,.06); } }
    k.set(o.dach ?? 0xc4c8ca, o.gruen ? T.GREEN : T.SEAM); k.flat(O,(x, z) => h([x,z])-.25); };
  // Westflügel und Südriegel: Glaskasten kragt an der Schlossgrabenseite weit aus
  const WO = [[-51.1,-26.3],[-66.4,-32.8],[-77,22.8],[-11,22.4],[-8.4,16.7],[-11.4,7.7],[-57.6,8]], WU = [[-51.6,-25.6],[-65.2,-31.6],[-75.4,21.7],[-12,21.4],[-9.6,16.8],[-11.4,7.7],[-57.6,8]]; kasten(WU,WO,2.6,12.6,{dach:0xb9bab6});
  // Untersicht aus grauem Metall, schräg nach innen, darunter zurückgesetztes Glas
  { const A = WU[1], B = WU[2], C = [-31,21.5], a = [-61.6,-29.6], b = [-71.6,17.8], c = [-31,17.8]; k.set(0x7a7674, T.ASHLAR, 32, 40); k.quad([A[0],2.6,A[1]],[B[0],2.6,B[1]],[b[0],.2,b[1]],[a[0],.2,a[1]]); k.quad([B[0],2.6,B[1]],[C[0],2.6,C[1]],[c[0],2.1,c[1]],[b[0],.2,b[1]]); k.quad([C[0],2.6,C[1]],[-12,2.6,21.4],[-12,2.6,16.8],[c[0],2.6,c[1]]); k.flat([[a[0],a[1]],[b[0],b[1]],[-60,17.8],[-55,-26]],.2);
    k.set(0x1d3a3f, T.CURTAIN, 24, 24); k.quad([-60.2,-6.5,-28.7],[-69.75,-6.5,17.65],[-69.75,.4,17.65],[-60.2,.4,-28.7]); k.quad([-69.75,-6.5,17.65],[-12,-6.5,17.65],[-12,2.7,17.65],[-69.75,2.7,17.65]);
    k.set(BE, T.ASHLAR, 40, 30); // Betonpfeiler, oben breit mit Einschnitt
    const pf = (x, z, w, r) => { k.push().move(x,0,z).rotY(r); k.shape([[-w*.36,-6.5],[w*.36,-6.5],[w*.5,.5],[w*.26,.5],[w*.2,-1.6],[-w*.2,-1.6],[-w*.26,.5],[-w*.5,.5]],-.45,.45); k.pop(); }; pf(-72.0,16.2,6.4,-PI/2-.19); pf(-66.5,18.6,5.2,0); pf(-55,18.4,4.6,0); pf(-65.6,-14,5,-PI/2-.19); }
  // Eingang an der Südseite
  k.set(GR); k.box(-29,2.55,21,-12,2.75,24.6); k.set(0x9aa0a2); for (const x of [-28,-20.5,-13]) k.rod([x,-.6,24.2],[x,2.6,24.2],.09,8); k.sign('darmstadtium',-20.5,2.85,24.62,.95,{color:'#eef2f3',glow:1});
  // Türe in der Westfront über der alten Stadtmauer
  { const p = t => [WU[1][0]+(WU[2][0]-WU[1][0])*t-.9, WU[1][1]+(WU[2][1]-WU[1][1])*t], [x0, z0] = p(.72), [x1, z1] = p(.77); k.set(GR); k.quad([x0,2.6,z0],[x1,2.6,z1],[x1-.4,7.2,z1],[x0-.4,7.2,z0]); k.set(0x15191b); k.quad([x0-.05,2.65,z0+.2],[x1-.05,2.65,z1-.2],[x1-.4,5.8,z1-.2],[x0-.4,5.8,z0+.2]); }
  // Nordflügel, Ostflügel, niedrige Riegel davor
  kasten([[-40.7,-31.3],[-17.5,-29.9],[.7,-22.2],[-7.1,-4.2],[-16.9,-6.1],[-37,-2.8],[-41.6,-18.5]],[[-49.2,-35.9],[-16.8,-33.5],[2.7,-24.8],[-5.8,-5.3],[-14.7,-7.8],[-36,-4.4],[-43.3,-20.8]],-4.6,(x) => 16.4-(x+44)*.06);
  kasten([[54.6,-16.5],[23.7,-10.8],[4.7,-15],[-6.8,10.1],[32.4,27.3],[63,27.2],[73.3,27.2],[55.3,-16.6]],[[52,-17.9],[25.7,-12.2],[6,-17.3],[-5.7,8.8],[34.5,25.6],[67.7,27.2],[78.2,27.4],[57.5,-18]],0,(x) => 14.9+x*.075);
  { const y = x => 14.6+x*.075, S = [[33,-13],[41,-14.2],[36.5,20.5],[28,21.8]]; k.set(0x767c7c, T.SEAM); k.loft(S,16.5,S,19.7); k.flat(S,(x) => y(x)+2.4); }
  kasten([[-7.7,17.7],[6.4,24],[30.7,34.7],[67.6,38],[63,27.2],[32.4,27.3],[-6.8,10.1]],[[-4.4,18.5],[7.5,24.6],[31.6,35],[71,38.1],[65.7,27.2],[34.5,25.6],[-5.7,8.8]],-.6,(x) => x < 24 ? 10.5+x*.012 : 10.8+(x-24)*.145,{gruen:1,dach:0x6f7a45});
  kasten([[4.1,-27.4],[1.8,-24.7],[6,-17.3],[25.7,-12.2],[52,-17.9],[48.2,-27.2]],[[4.1,-27.8],[2.7,-24.8],[6,-17.3],[25.7,-12.2],[52,-17.9],[48.7,-31]],-3,11.4,{platte:[5],gruen:1,dach:0x75804c});
  // Glasdach der Halle und Glastrichter
  k.set(0x2f6672, T.CURTAIN, 20, 20); const Ha = [[-57.6,8],[-11.4,7.7],[-5.7,8.8],[6,-17.3],[2.7,-24.8],[-5.8,-5.3],[-14.7,-7.8],[-36,-4.4],[-43.3,-20.8],[-51.1,-26.3]]; k.flat(Ha,(x, z) => 11.4+z*.05-x*.012);
  k.push().move(-24,0,1.5); k.set(0x6f8f9c, T.CURTAIN, 16, 16); const f = a => 1+.2*cos(a*3+.4); k.lathe(0,0,[[1.2,9],[2,11.6],[3.6,13.4],[4.4,13.8]],30,{rib:f}); k.pop();
  // Rest der alten Stadtmauer: Bruchstein mit Bogennischen, Efeu, davor heller Beton
  k.push().move(-73.8,-3.75,12.0).rotY(-.03); const MA = 0x8b7a68, top = [[0,3.9],[-1.6,4.4],[-3,3.9],[-5.2,4.9],[-7.2,4.5],[-9.2,4.9],[-11,4.7],[-12.6,5.9],[-15.2,6.3],[-15.9,5.8],[-16.1,3.2],[-16.7,1.2],[-17,-.4],[0,-.4]]; k.set(MA, T.RUBBLE, 4); k.shape(top,-.85,-.25); const bo = (u, r, h) => [[u-r,-.35],[u+r,-.35],...k.archPts(u,-.35,r*2,h+.35,1,9).slice().reverse()]; const vo = [[0,3.3],[-3.2,3.4],[-5.6,4.2],[-9.6,4.2],[-11.2,3.3],[-13.2,3.2],[-15.9,2.8],[-16.6,1],[-16.9,-.4],[0,-.4]]; k.set(0x96836f, T.RUBBLE, 4); k.shape(vo,-.25,.75,[bo(-7.7,1.55,3.5),bo(-3.6,1.35,3.0),bo(-.95,.75,2.6)]);
  if (hi) for (let i = 0; i < 80; i++) { const t = k.rnd(), x = i < 56 ? -5.7+(k.rnd()-.5)*1.3 : -9+k.rnd()*4.5, y = i < 56 ? .4+t*4.2 : 4.1+t*.5; k.set([0x44672a,0x557a35,0x3b5a26][i%3], T.LEAF); k.ball(x,y,.65+k.rnd()*.25,.14+k.rnd()*.2,5); } k.pop();
  k.set(BE, T.ASHLAR, 24, 40); k.box(-94.5,-8,7.2,-73.4,-3.75,16.4); k.set(0xd2d0ca); k.box(-93.5,-8,16.4,-76,-3.1,18.6); k.set(0x9fc0bd, T.CURTAIN, 14, 14); k.box(-91.5,-8,1.9,-72.4,-4.55,7.2);
  for (let i = 0; i < 3; i++) { const x = -92.5, z = -4-i*3; k.set(0xc9ccce); k.rod([x,-6,z],[x,2.4,z],.06,8); k.set(0xeaf0f3); k.box(x+.08,-.6,z-.02,x+1.15,2.1,z+.02); }
}};
// Hindernisse vor dem Darmstadtium (Mauer und Betonwanne), Weltkoordinaten
export const SOLIDS_G = [...BRUNNEN.map(b => [b[0], b[1], 6.3])]; for (let x = -92; x < -73; x += 3.2) for (const z of [4.3,9.2,13,16.4]) SOLIDS_G.push([DC[0]+x*cos(SCHRAEG)+z*sin(SCHRAEG), DC[1]-x*sin(SCHRAEG)+z*cos(SCHRAEG), 2.2]);
