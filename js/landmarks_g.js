// Wahrzeichen Teil G: Weißer Turm mit den Kaufhausfassaden daneben, Russische Kapelle. Das Darmstadtium steht in darmstadtium.js. Maße aus LoD2 und DOM1, Aussehen nach Fotos.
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
  wand([176.1,39.2],[164.6,-13.9], d => { const RO = 0xb67d68, n = Math.round(d/2.1), s = d/n; k.set(0x2b3236, T.CURTAIN, 30, 40); for (const [a, b] of [[0,34.2],[41.1,d]]) k.quad([a,-.6,.1],[b,-.6,.1],[b,3.7,.1],[a,3.7,.1]); // Lücke: Çıtır Lahmacun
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
  const ZI = 0xa87846, ST = 0x918a7e, SD = 0x6e685e, DA = 0x79c2a8, GO = 0xd9b248; const zi = () => k.set(ZI, T.BRICK), st = (c = ST) => k.set(c, T.ASHLAR, 9, 5), hi = k.hi;
  const kiel = (u, y, r, z0, z1, h = 1) => { const N = hi ? 14 : 6, p = []; for (let i = 0; i <= N; i++) { const a = PI - PI*i/N, x = cos(a); p.push([u + x*r, y + r*h*(sin(a)*.9 + (1-abs(x))**4*.3)]); } k.shape(p, z0, z1); return p; };
  // Goldspitze: durchbrochene Kante mit Zacken, hängt vor der Traufe
  const spitze = (w, y, z, h = .42) => { k.set(GO, T.GILD); k.box(-z,y,z-.05,w+z,y+h,z,'z'); k.set(GO, T.GOLD); k.box(-z,y+h-.07,z-.06,w+z,y+h,z+.03,'z'); if (hi) { const n = max(2, Math.round((w+2*z)/.3)), s = (w+2*z)/n; for (let i = 0; i < n; i++) k.face([[-z+i*s,y,z],[-z+(i+.5)*s,y-.14,z],[-z+(i+1)*s,y,z]]); } };
  const fenster = (u, y, w, h) => { k.set(SD); k.box(u-w/2-.42,y-.55,0,u+w/2+.42,y-.25,.34,'z'); for (const s of [-1,1]) { k.set(ST); const x = u+s*(w/2+.2); if (hi) { k.lathe(x,.2,[[.17,y-.25],[.11,y-.05],[.11,y+h*.45],[.16,y+h*.5],[.11,y+h*.55],[.11,y+h],[.19,y+h+.12]],8); } else k.box(x-.13,y-.25,0,x+.13,y+h,.28,'z'); }
    k.set(ST); k.box(u-w/2-.45,y+h+.12,0,u+w/2+.45,y+h+.4,.36,'z'); k.set(0xb6ad9c); k.box(u-w/2-.1,y-.25,0,u+w/2+.1,y+h+.12,.05,'z'); const P = [[u-w/2,y],[u+w/2,y],...k.archPts(u,y,w,h,1,8).slice().reverse()]; k.set(0x2b2c30, T.WIN, 5, 9, 200); k.face(P.map(q => [q[0],q[1],.07]), P.map(q => [(q[0]-u)/w+.5,(q[1]-y)/h])); };
  const sockel = (P, h = 2.0) => { st(0x8d8375); k.band(P,-.3,h*.55,.42); k.band(P,h*.55,h*.78,.3); k.band(P,h*.78,h,.16); };
  // Hauptraum: Ziegelflächen, Eckpfeiler, Bogenfries, Majolikaband, Goldkante, flaches türkises Zeltdach
  const M = rect(-5.5,-5.05,4.1,5.1); sockel(M,2.1);
  k.walls(M, (w, i, a, b) => { const ost = a[0] > 4 && b[0] > 4; zi(); k.quad([0,1.9,0],[w,1.9,0],[w,9.0,0],[0,9.0,0]); k.set(SD); k.box(0,3.55,0,w,3.75,.16,'z'); k.box(0,3.75,0,w,4.0,.28,'z'); if (hi) for (let u = .2; u < w; u += .34) k.box(u-.07,3.38,0,u+.07,3.56,.2,'z');
    for (const u of [.85,w-.85]) { st(0x9c9385); k.box(u-.8,1.9,0,u+.8,3.6,.24,'z'); k.box(u-.62,4,0,u+.62,8.0,.2,'z'); k.set(SD); k.box(u-.85,7.75,0,u+.85,8.15,.36,'z'); k.box(u-.7,5.9,0,u+.7,6.05,.3,'z');
      for (const s of [-1,1]) { k.set(ST); hi ? k.lathe(u+s*.6,.24,[[.2,4],[.13,4.25],[.13,5.85],[.18,5.98],[.13,6.1],[.13,7.5],[.22,7.8]],8) : k.box(u+s*.6-.13,4,0,u+s*.6+.13,7.8,.34,'z'); }
      if (hi) for (let j = 0; j < 5; j++) { k.set(SD); k.box(u-.26,4.3+j*.68,.2,u+.26,4.82+j*.68,.26,'z'); k.set(0xffffff, T.MAJOLICA); k.quad([u-.18,4.38+j*.68,.27],[u+.18,4.38+j*.68,.27],[u+.18,4.74+j*.68,.27],[u-.18,4.74+j*.68,.27]); } }
    if (!ost) fenster(w/2,4.75,1.15,2.7);
    const n = 8; for (let j = 0; j < n; j++) { const u = (j+.5)*w/n, r = w/n/2; k.set(j%2 ? 0x938a7d : ST); kiel(u,8.2,r,.0,.34,1.05); k.set(j%2 ? ZI : 0x746c61, j%2 ? T.BRICK : 0); kiel(u,8.2,r*.6,.34,.36,1); if (j) { k.set(SD); k.box(j*w/n-.14,7.5,0,j*w/n+.14,8.25,.32,'z'); } }
    k.set(0x3fa596, T.MAJOLICA); k.quad([0,8.95,.03],[w,8.95,.03],[w,9.75,.03],[0,9.75,.03]); k.set(0x5d574f); k.box(0,9.7,0,w,10.0,.22,'z'); k.box(0,10.0,0,w,10.25,.5,'z'); if (hi) for (let u = .15; u < w; u += .32) k.box(u-.08,9.75,0,u+.08,10.02,.44,'z');
    spitze(w,10.2,.72); k.set(GO, T.GILD); kiel(w/2,10.5,1.15,.62,.74,.85); k.set(DA, T.SLATE); kiel(w/2,10.45,1.12,-1.6,.62,.85); k.set(0x4a7fa8, T.MOSAIC); k.shape(circle(w/2,9.75,.55,14),.05,.55); k.set(0xcfa070, T.MOSAIC); k.shape(circle(w/2,9.8,.2,10),.55,.58); });
  const E = offsetPoly(M,.72); k.set(DA, T.SEAM); k.loft(E,10.44,rect(-1.9,-.9,.5,.9),12.25); k.flat(rect(-1.9,-.9,.5,.9),12.25); // Höhen nach DOM1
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
  k.walls(AP, (w, i, a, b) => { if (a[0] < 4.2 && b[0] < 4.2) return; zi(); k.quad([0,1.9,0],[w,1.9,0],[w,7.7,0],[0,7.7,0]); k.set(SD); k.box(0,3.55,0,w,3.95,.2,'z'); k.set(ST); k.box(-.1,4,0,.1,7.0,.2,'z'); kiel(w/2,6.9,w/2,0,.24,1); if (i%4 === 2) { const p = [[w*.22,4.5],[w*.78,4.5],...k.archPts(w/2,4.5,w*.56,1.8,1,6).slice().reverse()]; k.set(0x26282c, T.WIN, 3, 6, 180); k.face(p.map(q => [q[0],q[1],.06]), p.map(q => [(q[0]/w-.22)/.56,(q[1]-4.5)/1.8])); }
    k.set(0x3fa596, T.MAJOLICA); k.quad([0,7.6,.03],[w,7.6,.03],[w,8.15,.03],[0,8.15,.03]); k.set(0x5d574f); k.box(0,8.15,0,w,8.4,.35,'z'); k.set(GO, T.GILD); k.box(0,8.35,.45,w,8.75,.55,'z'); });
  { const O = offsetPoly(AP,.55); k.set(DA, T.SEAM); for (const [a, b] of Kit.edges(O)) if (a[0] > 4 || b[0] > 4) k.face([[a[0],8.75,a[1]],[b[0],8.75,b[1]],[4.9,10.3,0]]); }
  turm(5.05,.1,9.8,0,0,.72,2.2,.95,2.3,1.9);
  // Anbau im Norden mit flachem Walmdach
  const N = rect(1.7,-7.8,6.3,-4.9); sockel(N,1.8); k.walls(N, (w, i, a, b) => { if (a[1] > -5 && b[1] > -5) return; zi(); k.quad([0,1.7,0],[w,1.7,0],[w,4.4,0],[0,4.4,0]); k.set(ST); for (const u of [.25,w-.25]) k.box(u-.25,1.7,0,u+.25,4.4,.14,'z'); fenster(w*.5,2.5,.7,1.2); k.set(0x3fa596, T.MAJOLICA); k.quad([0,4.4,.04],[w,4.4,.04],[w,4.9,.04],[0,4.9,.04]); k.set(SD); k.box(0,4.88,0,w,5.05,.25,'z'); spitze(w,5.0,.42,.35); });
  { const O = offsetPoly(N,.42); k.set(DA, T.SEAM); k.loft(O,5.35,rect(3.2,-5.6,4.8,-5.0),6.6); k.flat(rect(3.2,-5.6,4.8,-5.0),6.6); }
  // Glockenturm im Süden: Ziegelsockel mit Portal, offene Glockenstube, Kielbogenkranz, Goldzwiebel
  k.push().scale(1,.89,1); const Q = rect(1.15,4.9,6.0,8.3); sockel(Q,1.9); k.walls(Q, (w, i, a, b) => { const sued = a[1] > 8 && b[1] > 8; zi(); k.quad([0,1.8,0],[w,1.8,0],[w,6.3,0],[0,6.3,0]); if (sued) { k.set(SD); const y = .6; kiel(w/2,y+2.6,1.05,0,.42,1); k.box(w/2-1.05,y,0,w/2+1.05,y+2.65,.36,'z'); for (const s of [-1,1]) { k.set(ST); k.lathe(w/2+s*.78,.42,[[.2,y],[.12,y+.3],[.17,y+1.2],[.12,y+1.35],[.12,y+2.2],[.2,y+2.5]],8); } k.set(0x4b3322); const p = [[w/2-.52,y],[w/2+.52,y],...k.archPts(w/2,y,1.04,2.7,1,8).slice().reverse()]; k.shape(p,.36,.44); k.set(ST); k.box(w/2-.35,4.6,0,w/2+.35,5.7,.24,'z'); k.set(0xc99a48, T.MOSAIC); k.quad([w/2-.2,4.75,.25],[w/2+.2,4.75,.25],[w/2+.2,5.5,.25],[w/2-.2,5.5,.25]); }
    k.set(SD); k.box(0,6.2,0,w,6.4,.16,'z'); k.set(0xffffff, T.MAJOLICA); k.quad([0,6.4,.03],[w,6.4,.03],[w,6.85,.03],[0,6.85,.03]); k.set(SD); k.box(0,6.85,0,w,7.1,.3,'z'); });
  k.set(DA, T.SEAM); k.flat(offsetPoly(Q,.3),7.1); const GS = rect(1.95,5.25,5.2,8.25); st(); k.walls(GS, w => { const b = w*.42; for (const u of [w*.13,w*.87]) { zi(); k.box(u-w*.13,7.1,-.4,u+w*.13,9.0,0); k.set(SD); k.box(u-w*.15,8.7,-.4,u+w*.15,9.05,.18,'z'); k.set(ST); if (hi) k.lathe(u,.1,[[.2,7.1],[.12,7.4],[.12,8.5],[.2,8.75]],8); }
    const bog = [[0,9.0],[w*.27,9.0],...k.archPts(w/2,8.1,w*.46,1.55,1,10),[w*.73,9.0],[w,9.0],[w,10.2],[0,10.2]]; k.set(ZI, T.BRICK); k.shape(bog,-.4,0); k.set(SD); kiel(w/2,8.75,w*.42,-.05,.0,1); k.box(0,10.0,0,w,10.35,.3,'z'); if (hi) for (let u = .12; u < w; u += .3) k.box(u-.06,9.82,0,u+.06,10.02,.22,'z'); k.set(ST); for (const u of [.25,.75]) kiel(w*u,10.35,w*.25,-.5,.12,1); k.set(DA, T.SEAM); for (const u of [.25,.75]) kiel(w*u,10.42,w*.25,-.9,-.5,1); });
  k.set(0x2a2521); k.box(2.4,7.1,5.7,4.8,7.15,7.8); k.set(0x6b5a34, T.BRONZE); k.lathe(3.58,6.8,[[.55,7.9],[.42,8.15],[.33,8.6],[.2,8.8],[0,8.85]],16);
  { const Z = (r, y0, y1, r1) => { k.set(ST, T.ASHLAR, 7, 4); k.push().move(3.58,0,6.8); k.loft(circle(0,0,r,8,PI/8),y0,circle(0,0,r1,8,PI/8),y1); k.walls(circle(0,0,r*1.02,8,PI/8), w => { k.set(SD); kiel(w/2,y0+(y1-y0)*.45,w/2,-.2,.14,1.1); }); k.pop(); }; Z(1.62,10.2,11.3,1.35); Z(1.25,11.2,12.0,.95); }
  turm(3.58,6.8,11.9,0,0,.7,1.6,1.0,2.2,2.0); k.pop();
  // Vorhalle im Westen: steiles Satteldach, Mosaikgiebel, gedrehte Säulen
  const V = rect(-10.6,-3.0,-5.4,2.8), yt = 5.2, yf = 9.75; sockel(rect(-10.6,-3.0,-5.4,-2.3),1.9); sockel(rect(-10.6,2.1,-5.4,2.8),1.9); st(0x8d8375); for (const z of [-2.3,2.1]) k.box(-11.45,-.3,z-.8,-9.9,1.62,z+.8); k.box(-10.9,-.3,-1.95,-8.6,.95,1.75);
  k.walls(V, (w, i, a, b) => { const west = a[0] < -10 && b[0] < -10; if (a[0] > -6 && b[0] > -6) return; st(0x9c9385);
    if (!west) { k.quad([0,1.8,0],[w,1.8,0],[w,4.9,0],[0,4.9,0]); zi(); for (const u of [w*.3,w*.76]) k.quad([u-.35,2.1,.02],[u+.35,2.1,.02],[u+.35,3.9,.02],[u-.35,3.9,.02]); fenster(w*.53,2.35,.75,1.45); k.set(SD); kiel(w*.53,4.45,.62,0,.3,.9); k.box(0,3.95,0,w,4.2,.16,'z'); k.set(0x3fa596, T.MAJOLICA); k.quad([0,4.85,.04],[w,4.85,.04],[w,5.25,.04],[0,5.25,.04]); spitze(w,5.12,.6);
      // Gaube
      k.push().move(w*.55,0,-.35); st(); k.box(-.45,6.6,-1.2,.45,7.7,.1); k.set(0x24262a); const p = [[-.22,6.8],[.22,6.8],...k.archPts(0,6.8,.44,.75,1,6).slice().reverse()]; k.shape(p,.1,.13); k.set(DA, T.SLATE); k.face([[-.65,7.6,.25],[0,8.6,.25],[0,8.6,-1.6],[-.65,7.6,-1.6]]); k.face([[0,8.6,.25],[.65,7.6,.25],[.65,7.6,-1.6],[0,8.6,-1.6]]); st(SD); k.shape([[-.55,7.65],[.55,7.65],[0,8.45]],.0,.16); k.pop(); }
    else { const m = w/2; k.set(0xa1988a); // Portalwand mit großem Bogen
      const bo = k.archPts(m,1.3,3.5,4.0,1,14); k.shape([[0,.9],[m-1.75,.9],...bo,[m+1.75,.9],[w,.9],[w,5.45],[m,yf-.25],[0,5.45]],-.35,0); k.set(SD); if (hi) for (let j = 0; j < bo.length-1; j++) { const [x0, y0] = bo[j], [x1, y1] = bo[j+1]; k.rod([x0,y0,.06],[x1,y1,.06],.13,6); }
      // Vorhalle innen nach Fotos: Rückwand mit rundem Portal, braune Tür mit Feldern, davor drei Hängebögen mit Mosaikfries
      k.set(0xa39b8d); k.box(m-1.95,.9,-1.75,m+1.95,5.5,-1.65); k.box(m-1.95,5.05,-1.7,m+1.95,5.15,-.1,''); for (const e of [-1,1]) k.box(min(m+e*1.85,m+e*1.95),.9,-1.7,max(m+e*1.85,m+e*1.95),5.1,-.3,'x');
      const tb = (w, h) => [[m-w/2,.9],[m+w/2,.9],...k.archPts(m,.9,w,h,1,hi ? 12 : 6).slice().reverse()]; k.set(0xb3aa9b); k.shape(tb(2.5,3.15),-1.65,-1.55); k.set(SD); k.shape(tb(2.1,2.9),-1.55,-1.52); k.set(0x5b3f2b); k.shape(tb(1.8,2.72),-1.52,-1.5); k.set(0x1f2422); k.shape(k.archPts(m,1.8,1.6,1.74,1,8),-1.5,-1.48);
      if (hi) { k.set(0x3a271b); k.box(m-.03,.9,-1.5,m+.03,2.72,-1.45,'z'); k.box(m-.9,2.66,-1.5,m+.9,2.78,-1.44,'z'); if (!k.lite) for (const e of [-1,1]) for (let j = 0; j < 4; j++) for (const f of [.24,.62]) { k.push().move(m+e*f,1.14+j*.42,-1.47); k.ball(0,0,0,.07,5); k.pop(); } }
      { const un = [], rs = .53; for (const e of [-1,0,1]) for (let j = 0; j <= (hi ? 8 : 4); j++) { const w = PI-PI*j/(hi ? 8 : 4); un.push([m+e*1.15+cos(w)*rs,3.72+sin(w)*rs*1.05]); } k.set(0xb3aa9b); k.shape([[m-1.72,3.4],...un,[m+1.72,3.4],...k.archPts(m,1.3,3.48,3.98,1,14).slice().reverse()],-.42,-.24);
        for (const e of [-1,1]) { k.set(ST); k.lathe(m+e*.575,-.33,[[.03,3.18],[.12,3.36],[.14,3.52],[.2,3.62],[.2,3.74]],hi ? 8 : 5); }
        if (hi) { for (const [u, w, h, c] of [[0,.42,.5,0xb58a3c],[-.62,.62,.28,0x7e6a4c],[.62,.62,.28,0x7e6a4c]]) { k.set(0x8b8377); k.box(m+u-w/2-.05,4.5,-.24,m+u+w/2+.05,4.56+h,-.2,'z'); k.set(c, T.MOSAIC); k.quad([m+u-w/2,4.53,-.19],[m+u+w/2,4.53,-.19],[m+u+w/2,4.52+h,-.19],[m+u-w/2,4.52+h,-.19]); } k.set(0x4a5560, T.MOSAIC); k.shape(circle(m,4.76,.13,8),-.19,-.18); } }
      for (const s of [-1,1]) { k.set(ST); for (const z of [.15,-1.5]) { const X = m+s*2.2; if (!hi) { k.lathe(X,z,[[.62,.9],[.62,1.5],[.45,1.65],[.5,2.4],[.4,3.6],[.55,3.75],[.6,4.2]],8); continue; } k.lathe(X,z,[[.62,.9],[.62,1.5],[.5,1.62],[.42,1.66]],20); k.lathe(X,z,[[.38,3.58],[.55,3.75],[.6,4.2]],20); /* gedrehter Schaft, 7 Wülste */ const N = k.lite ? 14 : 28, J = k.lite ? 5 : 12, ring = j => { const t = j/J, r = .47-.08*t; return Array.from({length:N}, (_, i) => { const a = i*2*PI/N, q = a+s*t*1.5; return [X+Math.cos(q)*r*(1+.13*Math.cos(a*7)), z+Math.sin(q)*r*(1+.13*Math.cos(a*7))]; }); }; for (let j = 0; j < J; j++) k.loft(ring(j),1.64+j*1.98/J,ring(j+1),1.64+(j+1)*1.98/J); } k.set(SD); k.box(m+s*2.2-.62,4.15,-.5,m+s*2.2+.62,4.6,.55); }
      // Mosaik im Giebel: Maria Magdalena in türkisem Gewand vor Abendhimmel, Bäumen und Fluss
      const mo = (c, P, z) => { k.set(c, T.MOSAIC); k.shape(P.map(o => [m+o[0],o[1]]), z-.02, z); }; k.set(0xa1988a); k.shape([[m-1.98,5.6],[m+1.98,5.6],[m+1.72,6.85],[m,9.2],[m-1.72,6.85]],0,.05);
      mo(0x7f97a3, [[-1.75,5.75],[1.75,5.75],[1.5,6.9],[0,8.95],[-1.5,6.9]], .07); mo(0xb58f86, [[-1.7,5.8],[1.7,5.8],[1.5,6.85],[1.02,7.45],[-1.02,7.45],[-1.5,6.85]], .08); mo(0xc9a07c, [[-1.68,5.8],[1.68,5.8],[1.54,6.65],[-1.54,6.65]], .09); mo(0x36443c, [[-1.66,5.8],[1.66,5.8],[1.58,6.42],[1.2,6.55],[.8,6.36],[.4,6.42],[-.5,6.34],[-.9,6.4],[-1.3,6.5],[-1.58,6.36]], .1); mo(0x8d8f92, [[-1.72,5.77],[1.72,5.77],[1.67,6],[-1.67,6]], .11);
      mo(0x1f6a70, [[-.32,5.95],[.34,5.95],[.36,6.8],[.42,7.35],[.24,7.8],[-.18,7.8],[-.38,7.35],[-.28,6.7]], .13); mo(0x2f8b8e, [[-.05,6],[.16,6],[.14,7.1],[-.02,7.1]], .14); k.set(0xe0b548, T.GOLD); k.shape(circle(m+.03,8.0,.28,16),.11,.13); k.set(0x5a3a2c); k.shape(circle(m+.03,8.0,.19,12),.13,.14); k.set(0xd9aa84); k.shape(circle(m+.03,7.98,.12,12),.14,.15); k.shape(circle(m+.03,7.45,.09,8),.14,.15);
      // Ortgang mit Goldspitze
      const l = hypot(m+.7,yf-yt+.95), an = Math.atan2(yf-yt+.95,m+.7); for (const s of [-1,1]) { k.push().move(m,yf+.42,.72).scale(s,1,1).rotZ(-an); k.set(GO, T.GILD); k.box(0,-.62,-.06,l,0,0); k.set(GO, T.GOLD); k.box(0,-.05,-.1,l,.05,.05); if (hi) for (let u = .1; u < l-.3; u += .34) k.face([[u,-.62,0],[u+.17,-.82,0],[u+.34,-.62,0]]); k.pop(); } } });
  { const m = -.1, e = 3.55, y0 = 5.25, y1 = yf+.42; for (const s of [-1,1]) { k.set(DA, T.SLATE); const a = [-11.3,y0,m+s*e], b = [-5.3,y0,m+s*e], c = [-5.3,y1,m], d = [-11.3,y1,m]; s > 0 ? k.quad(a,b,c,d) : k.quad(b,a,d,c); } kreuz(-11.2,y1,m,1.5); }
  st(0x8d8375); for (let i = 0; i < 6; i++) k.box(-12.7+i*.32,-.2,-1.9,-10.4,(i+1)*.16,1.7,'y');
}};

export const SOLIDS_G = [...BRUNNEN.map(b => [b[0], b[1], 6.3])];
