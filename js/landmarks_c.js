// Wahrzeichen Teil C: nach Fotos und amtlichem Höhenmodell neu gebaut, ersetzt die Fassungen aus Teil A und B.
import { T, Kit, offsetPoly, circle, rect } from './landmarks_kit.js';
const { sin, cos, PI, max, min, abs, floor, sqrt } = Math;
const GOLD = 0xe0a53a, oc8 = { facet:1, a0:PI/8, a1:2*PI+PI/8 }, o8 = q => circle(0,0,q,8,PI/8);
export const C = {};

/* ---------- Luisencenter innen: Gänge im Erdgeschoss (Paket ladennah) ---------- */
// Verlauf nach OpenStreetMap (highway=corridor), Reihenfolge der Läden nach dem Centerplan 2026, Breite, Höhe und Ausbau geschätzt. Nur in der nahen Fassung
const LC = { x0: 10, x1: 15, h: 3.5, z0: -55, z1: 49.9, zs: 55.32, o0: -34, o1: -29 }; // Gang Nord nach Süd, südliche Querung bis zs, Ausgang Ost von o0 bis o1
const LC_TUER = [[12.5, -56], [12.5, -2], [12.5, 51.5], [25.6, -31.5]];
// Öffnung in der Wand von a nach b: [Anfang, Ende] in Metern ab a oder null
const lcTuer = (k, a, b) => { if (!k.hi) return null; const w = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / w, uz = (b[1] - a[1]) / w; for (const [x, z] of LC_TUER) { const u = (x - a[0]) * ux + (z - a[1]) * uz; if (abs((x - a[0]) * uz - (z - a[1]) * ux) < .1 && u > 0 && u < w) return [u - 2.5, u + 2.5]; } return null; };
const lcGlas = (k, a, b, w, y1, o) => { const t = lcTuer(k, a, b); for (const [u, v] of t ? [[0, t[0]], [t[1], w]] : [[0, w]]) k.quad([u, 0, o], [v, 0, o], [v, y1, o], [u, y1, o]); };
function lcGang(k) {
  const { x0, x1, h, z0, z1, zs, o0, o1 } = LC, H = (x, z) => max(k.H(x, z), -.05) + .05, IN = T.INNEN, wh = 0xe7e4db;
  const boden = (a, c, b, d) => { const n = Math.ceil((b - a) / 5), m = Math.ceil((d - c) / 5); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const X = a + (b - a) * i / n, Y = a + (b - a) * (i + 1) / n, Z = c + (d - c) * j / m, W = c + (d - c) * (j + 1) / m; k.set(0xb9b2a4, IN, 2); k.face([[X, H(X, W), W], [Y, H(Y, W), W], [Y, H(Y, Z), Z], [X, H(X, Z), Z]], [[X, W], [Y, W], [Y, Z], [X, Z]]); k.set(0xe9e7e0, IN); k.quad([X, h, Z], [Y, h, Z], [Y, h, W], [X, h, W]); } };
  boden(x0, z0, x1, z1); boden(x1, o0, 24.9, o1); boden(-24.9, z1, 25.3, zs);
  // Lichtbänder in der Decke
  k.set(0xfff6e4, IN, 1); for (let z = z0 + 2; z < z1 - 1; z += 4) for (const x of [x0 + .7, x1 - .82]) k.box(x, h - .03, z, x + .12, h - .005, z + 2.6, 'Y'); for (let x = -23; x < 24; x += 4) k.box(x, h - .03, 52.4, x + 2.6, h - .005, 52.55, 'Y'); for (let x = x1 + 1; x < 24; x += 4) k.box(x, h - .03, -31.6, x + 2.6, h - .005, -31.45, 'Y');
  const wand = (a, b, farbe = wh) => k.wall(a, b, w => { k.set(farbe, IN, 3); k.quad([0, -.2, 0], [w, -.2, 0], [w, h, 0], [0, h, 0]); k.set(0x4b4d50, IN); k.box(0, 0, 0, w, .14, .02, 'z'); });
  wand([x0, z1], [x0, z0]); wand([x1, z0], [x1, o0]); wand([x1, o1], [x1, z1]); wand([x1, o0], [24.9, o0]); wand([24.9, o1], [x1, o1]); wand([25.3, zs], [-6.7, zs]); wand([-13.5, zs], [-24.9, zs]); // dazwischen liegt eine Ladenfront (MOBILETECH)
  // Südwand ohne Läden: helle Tafeln ohne Aufschrift, dazwischen Bänke
  for (let i = 0; i < 8; i++) { const x = -21 + i * 6; if (x > -16 && x < -5) continue; k.set([0x3f7fb0, 0xc9a26a, 0xb83a5c, 0x4f93a8][i % 4], IN, 1); k.box(x - .9, 1, zs - .06, x + .9, 2.5, zs - .01, 'Z'); if (i % 2) { k.set(0x8a6a48, IN); k.box(x + 2.1, .42, zs - .55, x + 3.9, .48, zs - .1); k.set(0x4a4c4e, IN); for (const e of [2.2, 3.7]) k.box(x + e, .05, zs - .5, x + e + .1, .42, zs - .15); } }
  // Rahmen und offene Glastüren an den vier Eingängen
  const tor = (x, z, ry, b = 5) => { k.push().move(x, 0, z).rotY(ry); k.set(0x3a3f42); k.box(-b / 2, h - .55, -.12, b / 2, h + .62, .12); for (const s of [-1, 1]) k.box(s * b / 2 - .1, 0, -.12, s * b / 2 + .1, h, .12); k.set(0x9fb4b4, T.CURTAIN, 24, 30); for (const s of [-1, 1]) { const e = s * (b / 2 - .7); k.quad([e - .55, .06, .05], [e + .55, .06, .05], [e + .55, h - .6, .05], [e - .55, h - .6, .05]); } k.pop(); };
  tor(12.5, -55, PI); tor(24.6, -31.5, PI / 2); tor(-24.75, 53.1, -PI / 2, 3.7); tor(25.2, 53.1, PI / 2, 3.7);
  // Farbige Tafeln über den Eingängen im Süden, Maße nach dem Augenschein im Stadtmodell der Stadt
  const tafeln = (x, ry, y, g, F) => { k.push().move(x, 0, 53.35).rotY(ry); const m = F[0].length; F.forEach((R, j) => R.forEach((c, i) => { k.set(c); k.box((i - m / 2) * g + .03, y + (F.length - 1 - j) * g + .03, .02, (i - m / 2 + 1) * g - .03, y + (F.length - j) * g - .03, .16, 'z'); })); const s = g > 2 ? 1.05 : .62; k.sign('LUISEN', 0, y + g * (F.length - .52), .18, s, { color: '#ffffff', glow: 1 }); k.sign('CENTER', 0, y + g * (F.length - .52) - s * 1.12, .18, s, { color: '#ffffff', glow: 1 }); k.pop(); };
  tafeln(-24.9, -PI / 2, 4.15, 1.3, [[0x4a6fb0, 0xb5432f, 0x8a9a86], [0x8a9a86, 0x4a6fb0, 0xb5432f]]); tafeln(25.36, PI / 2, 4.15, 1.3, [[0x8a9a86, 0xcdbf9f, 0x4a6fb0], [0x4a6fb0, 0x7e2b2b, 0x8a9a86]]);
}
/* Ende Luisencenter innen */
C.luisencenter = { ids:['c6cc5c7a-8e63-4e85-bcb9-d0020731e505'], c:[26.5,111.9], ang:.2095, door:[0,-58], foot:rect(-25,-56,25.6,51.5), build(k) {
  const W=0xe3e1da,G=0xb9b6ad,B=0xd2c7b2,GL=0x33434a,PO=0xeceae4; if(k.hi)lcGang(k);
  // Kopfbau am Luisenplatz: zwei Glasgeschosse, weiße Plattenbänder, hohes Fensterband mit Stützen
  const N=rect(-25,-56,25.6,-2);
  k.walls(N,(w,i,a,b)=>{ const south=a[1]>-10&&b[1]>-10, n=Math.round(w/4.2), s=w/n;
    k.set(0x55504a);k.quad([0,4.1,-1],[w,4.1,-1],[w,4.1,.0],[0,4.1,.0]);
    k.set(GL,T.CURTAIN,42,41);lcGlas(k,a,b,w,4.1,-1);const lt=lcTuer(k,a,b);
    k.set(0xc9c7c0);k.box(0,4.1,-1,w,4.55,.12,'z');
    k.set(GL,T.CURTAIN,21,31);k.quad([0,4.55,-.12],[w,4.55,-.12],[w,7.65,-.12],[0,7.65,-.12]);
    k.set(W,T.ASHLAR,42,10);k.quad([0,7.65,.3],[w,7.65,.3],[w,9.7,.3],[0,9.7,.3]);k.set(0x8b887f);k.quad([0,7.65,-.12],[w,7.65,-.12],[w,7.65,.3],[0,7.65,.3]);k.set(W);k.quad([0,9.7,.3],[w,9.7,.3],[w,9.7,-.35],[0,9.7,-.35]);
    if(south){k.set(W,T.ASHLAR,42,12);k.quad([0,9.7,0],[w,9.7,0],[w,17.2,0],[0,17.2,0]);} else {
      for(let j=0;j<n;j++){k.set([0x39464c,0x445157,0x323d42][j%3],T.CURTAIN,Math.round(s*5),24);k.quad([j*s,9.7,-.35],[(j+1)*s,9.7,-.35],[(j+1)*s,14.5,-.35],[j*s,14.5,-.35]);}
      k.set(PO);for(let j=0;j<=n;j++){const u=min(max(j*s,.14),w-.14);k.box(u-.14,9.6,-.35,u+.14,14.6,.42,'z');if(j%2==0&&!(lt&&u>lt[0]-.3&&u<lt[1]+.3))k.box(u-.22,0,-1,u+.22,7.65,-.05,'z');}
      k.set(W,T.ASHLAR,42,12);k.quad([0,14.5,.3],[w,14.5,.3],[w,17.2,.3],[0,17.2,.3]);k.set(0x8b887f);k.quad([0,14.5,-.35],[w,14.5,-.35],[w,14.5,.3],[0,14.5,.3]);k.set(PO);k.box(0,14.45,.25,w,14.7,.4,'z');k.box(0,16.95,.2,w,17.25,.42,'z');k.box(0,15.75,.28,w,15.85,.36,'z'); }
  });
  // zurückgestaffelte Dachgeschosse mit Lamellen, Innenhof in der Mitte
  const ho=rect(-11.5,-40.5,10.8,-18.2), t1=offsetPoly(N,-2.6), t2=offsetPoly(N,-5.4); k.set(0x8d8a82);k.flat(offsetPoly(N,.3),17.2,[t1]);
  const tier=(P,y0,y1,c)=>{k.walls(P,w=>{k.set(c,T.ASHLAR,60,9);k.quad([0,y0,0],[w,y0,0],[w,y1,0],[0,y1,0]);k.set(0x8a877e);if(k.hi)for(let y=y0+.7;y<y1-.5;y+=1.15)k.box(0,y,0,w,y+.12,.14,'z');k.set(G);k.box(-.15,y1-.3,-.2,w+.15,y1+.1,.22,'z');});};
  tier(t1,17.2,20.9,0xc4c1b8);k.set(0x8d8a82);k.flat(t1,20.9,[t2]);tier(t2,20.9,25.6,0xbdbab1);k.set(0x85827a);k.flat(t2,25.6,[ho]);
  k.set(0xc4c1b8,T.ASHLAR,40,12);for(const [a,b] of Kit.edges(ho))k.quad([a[0],17,a[1]],[b[0],17,b[1]],[b[0],25.6,b[1]],[a[0],25.6,a[1]]);k.set(0xa3a5a4);k.flat(ho,17.2);
  k.set(0xb4b2ab);k.box(-19,25.6,-50,-13,27.4,-44,'y');k.box(13,25.6,-38,19,27.8,-26,'y');k.set(0xc7ccd0,T.SEAM);k.cyl(-16,-20,1.3,25.6,28,12);k.set(0x777777);for(const [x,z,h] of[[-14,-47,33],[-10,-46,31.5],[16,-30,32]])k.rod([x,25.6,z],[x,h,z],.05,5);
  // runder gläserner Treppenturm und bunte Tafelwand daneben
  k.push().move(4.95,0,-57.4);k.set(0x6d8a86,T.CURTAIN,14,27);k.lathe(0,0,[[2.75,0],[2.75,15.6]],24);k.set(0xa9b3b0);k.lathe(0,0,[[2.9,15.5],[2.95,16.1],[0,16.2]],24);if(k.hi)for(const y of[3.9,7.8,11.7])k.lathe(0,0,[[2.75,y],[2.86,y],[2.86,y+.22],[2.75,y+.22]],24);k.pop();
  k.push().move(10.9,0,-56).rotY(PI); { const F=[[0x5b86b8,0xc9a26a],[0xb9c79a,0x4f93a8],[0x3f7fb0,0xd0563f],[0xe3c25a,0xc8d4d8],[0xd98f8a,0xb83a5c]]; const pw=1.72,ph=2.1; for(let r=0;r<5;r++)for(let c=0;c<2;c++){k.set(F[r][c],T.LAMP);const x=-pw+c*pw,y=4.4+(4-r)*ph;k.box(x+.04,y+.04,.3,x+pw-.04,y+ph-.04,.62,'z');} k.set(0x3a3f42);k.box(-pw-.12,4.3,.2,pw+.12,4.4+5*ph+.08,.34,'z');
    k.sign('LUISEN',0,8.95,.72,.8,{color:'#ffffff',glow:1});k.sign('CENTER',0,7.75,.72,.8,{color:'#ffffff',glow:1}); } k.pop();
  // Zwischenbau und Kaufhausteil an der Wilhelminenstraße
  const low=(P,H,win)=>{k.walls(P,(w,i,a,b)=>{ if(w<20&&!win||abs(a[1]-b[1])<1&&a[1]<20){k.set(B,T.ASHLAR,48,20);k.quad([0,H-5,0],[w,H-5,0],[w,H,0],[0,H,0]);return;}
    k.set(0x5a554c);k.quad([0,3.9,-1.6],[w,3.9,-1.6],[w,3.9,0],[0,3.9,0]);k.set(GL,T.CURTAIN,26,39);lcGlas(k,a,b,w,3.9,-1.6);k.set(0xb0a68f);const n=max(1,Math.round(w/8));for(let j=0;j<=n;j++){const u=min(max(j*w/n,.3),w-.3);k.box(u-.3,0,-1.5,u+.3,3.9,-.1);}
    k.set(B,T.ASHLAR,48,27);const ht=win?9.4:H;k.quad([0,3.9,0],[w,3.9,0],[w,ht,0],[0,ht,0]);k.set(0xc4b9a3);k.box(0,ht-.3,0,w,ht,.12,'z');
    if(win){k.set(0x9b927f);k.quad([0,ht,0],[w,ht,0],[w,ht,-1.8],[0,ht,-1.8]);k.set(0x24483f,T.CURTAIN,15,13);k.quad([0,ht,-1.8],[w,ht,-1.8],[w,H,-1.8],[0,H,-1.8]);const m=max(1,Math.round(w/1.5));for(let j=0;j<m;j++){k.set(0x4a5a55,T.WIN,1,1,floor(k.rnd()*255));k.quad([j*w/m+.08,ht+1.1,-1.76],[(j+1)*w/m-.08,ht+1.1,-1.76],[(j+1)*w/m-.08,ht+2.6,-1.76],[j*w/m+.08,ht+2.6,-1.76],[[0,0],[1,0],[1,1],[0,1]]);}k.set(0x35524b);k.box(-.05,H-.2,-2.2,w+.05,H+.12,-1.7,'z');}});};
  const L1=rect(-24.4,-2,25,12),L2=rect(-25,12,25.6,51.5);low(L1,9.2,false);k.set(0x8f9396);k.flat(L1,9.1);low(L2,13.3,true);k.set(0x9b927f);k.flat(L2,9.4,[offsetPoly(L2,-1.8)]);k.set(0x82807a);k.flat(offsetPoly(L2,-1.8),13.2);k.set(0x9a958a);k.box(-8,13.2,24,4,14.9,40,'y');k.box(8,13.2,30,13,14.6,44,'y');
  // Eingang mit Vordach und dreifarbiger Leuchttafel, daneben die weiße Treppenbrüstung
  k.push().move(-25,0,41.5).rotY(-PI/2); k.set(0xb5ab97);k.box(-8,3.9,0,9.4,4.5,3.2,'z'); [[-7.6,-3,0x4a6fb0],[-3,2,0xb5432f],[2,9,0xcfd9a8]].forEach(([a,b,c])=>{k.set(c,T.LAMP);k.box(a,4.5,2.6,b,8.9,3.15);}); k.sign('LUISEN',.2,6.8,3.24,1.95,{color:'#ffffff',glow:1});k.sign('CENTER',.2,4.75,3.24,1.95,{color:'#ffffff',glow:1});
    k.set(0xf1ede4);k.shape([[-17,0],[-15.6,0],[-9.6,4.6],[-9.6,6.4],[-10.4,6.4],[-17,1.2]],2.1,2.4);k.shape([[-17,0],[-15.6,0],[-9.6,4.6],[-9.6,6.4],[-10.4,6.4],[-17,1.2]],0,.3);k.set(0x8f8a80);if(k.hi)for(let i=0;i<14;i++)k.box(-15.8+i*.44,i*.33,.3,-15.3+i*.44,(i+1)*.33,2.1,'zZ'); k.pop();
}};

// feste Teile des Portalbaus am Theater im Bauplan: x, z, Radius
export const PORTAL = [...[-12.9,-10.5,-8,-5.5,-3,-.5,1.8,4.1].map(z=>[92.35,z,3.2]), ...[[3.4,44.2],[-41.6,-12]].flatMap(([a,b])=>Array.from({length:Math.round((b-a)/6.6)},(_,i,m=Math.round((b-a)/6.6))=>[98.45,a+(i+.5)*(b-a)/m,.3]))];
C.staatstheater = { ids:['7b8396f4-11d0-430c-8100-8721ba8c9eef'], c:[-168.7,495.2], ang:.2059, door:[93,-6], frei:1, foot:[[-64,-39.3],[-56,-39.3],[-56,-43.5],[-8,-43.5],[-8,-39.3],[5,-39.3],[5,-44],[33,-44],[33,-39.3],[84,-39.3],[84,40],[11,40],[11,47],[-25,47],[-25,40],[-64,40]], build(k) {
  const W=0xefede6,D=0x2c2e31,RF=0x65686a;
  const slot=(w,y0,y1,dens)=>{ if(!k.hi)return; const n=floor(w/dens); for(let i=0;i<n;i++){const u=(i+.2+.6*k.rnd())*w/n,h=.5+k.rnd()*1.3,b=.6+k.rnd()*1.5,y=y0+k.rnd()*(y1-y0-h),q=y>8?i%5:0;if(q===1)k.set(0xcfae5e);else if(q===3)k.set(0xfaf9f4);else k.set(D,T.CURTAIN,30,30);k.quad([u-b/2,y,.02],[u+b/2,y,.02],[u+b/2,y+h,.02],[u-b/2,y+h,.02]);} };
  // Hauptbau, Raster R071: Höhen DOM1 auf 0,2 m, Aufbauten auf dem Dach nach DOM1 und Luftbild 06.2025, Marktseite wie bisher nach Foto
  const HW=8.1,HO=11.35,KI=0x928d83,RO=0x5f6264; const x0=-64,xt=-5,x1=63.5,z0=-39.3,z1=40;
  const wand=(P,y0,H,o={})=>k.walls(P,(w,i,a,b)=>{ if(o.aus&&o.aus.includes(i))return; k.set(o.c||W,o.t||T.ASHLAR,30,16);k.quad([0,y0,0],[w,y0,0],[w,H,0],[0,H,0]);if(o.s!==undefined)slot(w,o.s,H-1.1,6);k.set(o.k||0xc9c6bd);k.box(0,H-.3,0,w,H+.2,.12,'z');});
  wand([[xt,z0],[x1,z0],[x1,z1],[xt,z1]],0,HO,{s:1.6,aus:[3]}); wand([[xt,z1],[x0,z1],[x0,z0],[xt,z0]],0,HW,{s:1.6,aus:[1,3]}); k.wall([x0,z1],[x0,z0],w=>{k.set(W,T.ASHLAR,30,16);k.quad([0,-10,0],[w,-10,0],[w,HW,0],[0,HW,0]);slot(w,-2.5,HW-1.1,6);k.set(0xc9c6bd);k.box(0,HW-.3,0,w,HW+.2,.12,'z');});
  k.wall([xt,z1],[xt,z0],w=>{k.set(W,T.ASHLAR,30,16);k.quad([0,HW,0],[w,HW,0],[w,HO+.2,0],[0,HO+.2,0]);});
  k.set(KI);k.flat(rect(x0,z0,xt,z1),HW);k.set(RO);k.flat(rect(xt,z0,x1,z1),HO); k.set(KI);for(const[a,b,c,d]of[[xt,z0,x1,z0+1.5],[xt,z1-1.5,x1,z1],[x1-1.5,z0+1.5,x1,z1-1.5]])k.quad([a,HO+.03,d],[c,HO+.03,d],[c,HO+.03,b],[a,HO+.03,b]);
  wand(rect(5,-44,33,z0),0,8,{s:1.4,aus:[2]});k.set(RO);k.flat(rect(5,-44,33,z0),8); wand(rect(-56,-43.5,-8,z0),0,1.5,{aus:[2]});k.set(0x8d8f8e);k.flat(rect(-56,-43.5,-8,z0),1.5); wand(rect(-25,z1,11,47),-.2,8.1,{s:1.4,aus:[0]});k.set(KI);k.flat(rect(-25,z1,11,47),8.1);
  // tiefer liegender Betriebshof im Westen mit umlaufendem flachem Bau
  for(const P of[rect(-100,-36,x0,-24),rect(-100,-24,-88,8),rect(-100,8,x0,37)]){wand(P,-10,-3.9,{c:0xcfcbc1,t:T.PLAIN});k.set(KI);k.flat(P,-3.9);}
  // Bühnentürme, dunkel verkleidet
  const tow=(x0,z0,x1,z1,y,H)=>{const P=rect(x0,z0,x1,z1);k.walls(P,w=>{k.set(0x767a7d,T.SEAM);k.quad([0,y,0],[w,y,0],[w,H+.6,0],[0,H+.6,0]);k.set(0x3a3d40);k.box(0,H+.3,-.3,w,H+.7,.12,'');});k.set(0x8b877d);k.flat(P,H);};
  tow(5,-32,24,-12.6,HO,23.5); tow(-27,5.4,3,31.6,HW,29.2); const kl=(a,b,c,d,y,H,f)=>{k.set(f);k.box(a,y,b,c,H,d,'y');}; kl(12.4,-27,15.6,-17.4,23.5,24.7,0x6f7375);kl(-14.6,11,-10,26,29.2,30.1,0x6f7375);
  // helle Zeltdächer der beiden Häuser: Spitze über der Mitte, senkrechter Rand
  const sail=(P,s,H)=>{const n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];k.set(0xf0eee8);k.face([[b[0],b[2],b[1]],[a[0],a[2],a[1]],[s[0],H,s[1]]]);k.set(0xd9d7d0);k.face([[a[0],HO,a[1]],[a[0],a[2],a[1]],[b[0],b[2],b[1]],[b[0],HO,b[1]]]);}};
  sail([[24,-32,12.5],[30,-34.8,12.4],[43.6,-34,12.5],[43.6,-9.4,12.5],[35,-10,12.6],[24,-14.6,12.6]],[33.8,-22.5],14.7); sail([[3,5,13.3],[17,3.4,13.5],[30.6,7.4,12.7],[30.4,28.2,12.4],[16.8,32.2,13.3],[3,29.4,13.3]],[16.3,17.6],15.8);
  // Aufbauten: Kühlung, Technikhäuser, Lüftungsrohre, Oberlichter
  const MG=0xa7a9a7,HG=0xc9cac6; kl(-56,-17,-46.4,3.6,HW,10.6,MG);kl(-42.4,-14.4,-28,-10,HW,12.6,0xe4e3de);kl(-41.4,-19.4,-38.6,-14.4,HW,13.9,MG);kl(-16.6,-35,-9.6,-23.6,HW,13.8,MG);kl(-4.6,-10.8,1.6,-3.6,HW,14.2,HG);kl(-42,9,-27,26.6,HW,9,KI);kl(-42,28,-31,31,HW,11.2,HG);
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){const u=-40.2+i*3.9,v=-5.4+j*2.6;kl(u-1.4,v-1.05,u+1.4,v+1.05,HW+.5,9.9,0xdcdcd7);if(k.hi){k.set(0x3b3f42);k.quad([u-1,9.93,v+.75],[u+1,9.93,v+.75],[u+1,9.93,v-.75],[u-1,9.93,v-.75]);}}
  const rohr=(L,y,r,c)=>{for(let i=1;i<L.length;i++){const[a,b]=L[i-1],[d,e]=L[i];kl(min(a,d)-r,min(b,e)-r,max(a,d)+r,max(b,e)+r,y,y+2*r,c);}}; rohr([[-45,10],[-45,36],[-19.4,36],[-19.4,45]],HW+.2,.6,0xaebfca);rohr([[-26.8,-11.5],[-6,-11.5]],HW+.2,.45,HG);rohr([[-52,-22.5],[-42,-22.5],[-42,-15]],HW+.2,.9,HG);
  if(k.hi)for(const[u,v]of[[-60,-30],[-50,-34],[-41,-35],[-24.6,-34],[-20.6,-7],[-21,-24],[-17.4,-17.7],[-30,-24],[-60,14],[-54,28],[-22,-2],[-12,-3],[-12,-16]])kl(u-.6,v-.6,u+.6,v+.6,HW,HW+.55,HG);
  for(const[u,v,b,h,c]of[[57.2,-5.5,1.7,1,MG],[50.8,-25.9,.6,.8,MG],[56.4,-26,.6,.8,MG],[50.2,-18.1,.6,.8,MG],[56.5,-18,.6,.8,MG],[38,8,.7,.7,MG],[45,5,1,.6,MG],[54,8,.7,.7,MG],[38,21,.7,.7,MG],[54,21,.7,.7,MG]])kl(u-b,v-b,u+b,v+b,HO,HO+h,c);
  k.set(HG);k.box(5.2,HO,-4,26,HO+.35,-.6,'y');k.set(0x56613a);k.quad([5.7,HO+.37,-1.1],[25.5,HO+.37,-1.1],[25.5,HO+.37,-3.5],[5.7,HO+.37,-3.5]);
  // Terrasse über dem verglasten Umgang, weiße Kegelleuchten, Bänke des Theatercafés
  const T0=rect(x1,-39,84,40);k.set(0x77787a,T.PAVE);k.flat(T0,4.15); if(k.hi)for(let i=0;i<11;i++){const v=14.4+i*2.1;for(const u of[70.6,73.4]){k.set(0xc08a4c);k.box(u-.9,4.8,v-.32,u+.9,4.88,v+.32,'');for(const s of[-.6,.6])k.box(u-.9,4.55,v+s-.12,u+.9,4.61,v+s+.12,'');k.set(0x55585a);for(const s of[-.7,.7])k.box(u+s-.04,4.15,v-.5,u+s+.04,4.8,v+.5,'yY');}}
  k.set(0x4d5052);k.quad([x1,6.9,27.6],[67.4,6.2,27.6],[67.4,6.2,13.4],[x1,6.9,13.4]);k.quad([x1,6.85,13.4],[67.4,6.15,13.4],[67.4,6.15,27.6],[x1,6.85,27.6]);
  k.set(0xb4b0a6,T.PLAIN);k.skirt(offsetPoly(this.foot,.05),10.6);k.set(0x8f8c84);for(const y of[-2.6,-5.2,-7.8])k.loft(offsetPoly(this.foot,.065),y,offsetPoly(this.foot,.065),y+.05); // Sockel zur Hügelstraße: Sichtbeton, geschätzt
  k.walls(T0,(w,i,a,b)=>{const e=a[0]>83&&b[0]>83;if(!e){k.set(W,T.ASHLAR,30,16);k.quad([0,0,0],[w,0,0],[w,4.6,0],[0,4.6,0]);return;}
    k.set(0xdfe6d8,T.LAMP);k.quad([0,.2,-3.4],[w,.2,-3.4],[w,3.6,-3.4],[0,3.6,-3.4]);k.set(0x5d6b6a,T.CURTAIN,30,34);k.quad([0,.2,-3.3],[w,.2,-3.3],[w,3.6,-3.3],[0,3.6,-3.3]);k.set(0xf2f0ea);k.quad([0,3.7,-3.4],[w,3.7,-3.4],[w,3.7,.1],[0,3.7,.1]);for(const[u,v]of[[0,40-.05],[48.95,w]]){k.set(0x696c6e);k.box(u,3.05,-.15,v,4.25,.1,'');k.set(0xdedcd4);k.box(u,4.25,-.2,v,4.33,.14,'');}k.set(0x696c6e);k.box(39.95,3.05,-.15,48.95,3.75,.1,'');
    k.set(0xb5b2aa);k.box(0,0,-3.4,w,.2,1.2,'z');});
  for(const z of[-35,-31.6,-28.2,-24.8,-21.4,8.5,12,15.5,19,22.5,26,29.5]){k.set(0xf6f4ee,T.LAMP);k.lathe(78.5,z,[[.42,4.7],[.62,6.4],[0,6.4]],12);k.set(0xd9d7d0);k.lathe(78.5,z,[[1.0,4.6],[1.0,4.8],[0,4.8]],12);}
  // Portalbau von 2006, frei vor der Terrasse. Grundriss, Lage und Höhen gemessen (DOM1 und Luftbild 06.2025), Aussehen nach Fotos, Türen, Geländer und Innenwände der Loggia geschätzt
  { const S=0xe9e5da,cx=92.35,r=3.15,zN=-12.9,zS=4.1,H=11.35,n=k.hi?14:6,F0=4.15,F1=8.3,bogen=(R,z,a)=>Array.from({length:n+1},(_,i)=>a+PI*i/n).map(t=>[cx+cos(t)*R,z+sin(t)*R]),stadion=R=>[...bogen(R,zS,0),...bogen(R,zN,PI)];
    // runde Enden mit weichem Schatten
    const rund=(z,a)=>{for(let i=0;i<n;i++){const id=[];for(const t of[a+PI*(i+1)/n,a+PI*i/n])for(const y of[-1,H])id.push(k.vtx(k.tp([cx+cos(t)*r,y,z+sin(t)*r]),k.tn([cos(t),0,sin(t)]),-t*r,y));k.ix.push(id[0],id[2],id[1],id[1],id[2],id[3]);}};
    k.set(S,T.ASHLAR,40,26);rund(zS,0);rund(zN,PI);
    const P=(u,v,y,h)=>k.quad([u,y,0],[v,y,0],[v,h,0],[u,h,0]);
    k.wall([cx+r,zS],[cx+r,zN],w=>{P(0,3.4,-1,H);P(3.4,4.1,-1,F0);P(4.1,13.4,3.85,F0);P(13.4,13.7,-1,F0);P(3.4,13.7,F1,H);P(13.7,w,-1,H);});
    k.wall([cx-r,zN],[cx-r,zS],w=>{P(0,4.3,-1,H);P(4.3,12.7,-1,F0);P(4.3,12.7,F1,H);P(12.7,w,-1,H);});
    // Attika, Dachflächen in zwei Höhen, Oberlicht
    const O=stadion(r),I=stadion(r-.3);k.set(0xd9d5ca);k.loft(O,H,I,H+.02);k.loft(I,H,I,9);k.set(KI);k.flat(I,9);k.set(0x8f8c84);k.box(cx-r+.3,9,-8.6,cx+r-.3,11.1,-5.2,'y');k.box(cx-r+.3,9,-.4,cx+r-.3,11.1,zS,'y');
    const L=[...bogen(1.45,-10.2,0),...bogen(1.45,-13.4,PI)];k.set(0xdfe2de);k.loft(L,9,L,9.5);k.set(0x4d6a66,T.CURTAIN,14,14);k.flat(L,9.5);
    // Loggia: geschwungene Platten unten und oben, dünne Wangen, rote Tafeln, Durchgang zur Terrasse
    const W0=[[95.5,.9],[97.4,1.5],[98.6,2.2],[99.7,2.75]],W1=[[99.6,-11.5],[98.2,-11.2],[96.8,-10.5],[95.5,-9.8]],PL=[...W0,[100.15,1.9],[100.35,.6],[100.2,-1],[99.75,-3],[99.5,-4.4],[99.75,-5.8],[100.2,-7.6],[100.4,-9.2],[100.1,-10.6],...W1];
    k.set(S,T.ASHLAR,40,26);k.prism(PL,F1,8.85,true,false);k.prism(PL,3.85,F0+.05,true,true);
    for(const[Q,d]of[[W0,-.22],[W1,.22]]){const B=[...Q,...Q.map(p=>[p[0]-.05,p[1]+d]).reverse()];k.loft(B,F0,B,F1);}
    k.set(0xfff1d8,T.LAMP);k.flat(PL,F1-.02);k.flat([[cx-r,0],[cx+r+.02,.7],[cx+r+.02,-9.6],[cx-r,-8.7]],F1-.02);
    k.set(W);k.box(cx-r,F0,-.05,95.2,F1,.15,'yY');k.box(cx-r,F0,-8.85,95.2,F1,-8.65,'yY');
    k.set(0xc93a22,T.LAMP);k.quad([98.3,F0,1.75],[98.3,F1,1.75],[95.2,F1,-1.3],[95.2,F0,-1.3]);k.quad([98.3,F0,-10.75],[95.2,F0,-7.6],[95.2,F1,-7.6],[98.3,F1,-10.75]);
    k.set(0x26282a);for(const z of[-2.4,-7.6])k.box(94.7,F0,z,94.85,F1-.05,z+1.1,'yY');for(const z of[-1.3,-7.62])k.box(94.7,F0,z,95.2,F1,z+.06,'yY');
    k.set(0x55585a);{const G=PL.slice(3,14).map(p=>[p[0]-.2,p[1]]);for(let i=1;i<G.length;i++){for(const y of k.hi?[4.5,4.85,5.2]:[5.2])k.rod([G[i-1][0],y,G[i-1][1]],[G[i][0],y,G[i][1]],.03,4);if(k.hi)k.rod([G[i][0],F0,G[i][1]],[G[i][0],5.2,G[i][1]],.025,4);}}
    // Steg zur Terrasse mit niedrigen Brüstungen
    k.set(0x77787a,T.PAVE);k.box(83.9,3.75,-8.8,95.55,F0+.02,.1,'xX');k.set(S);for(const z of[-8.95,.05])k.box(79,4.1,z,cx-r,4.7,z+.2,'yX');
    // Eingang unter der Loggia: zurückgesetzte Türen, Schaukasten daneben
    k.set(S,T.ASHLAR,40,26);k.quad([95.5,-.2,0],[93.6,-.2,0],[93.6,3.85,0],[95.5,3.85,0]);k.quad([93.6,-.2,-9.3],[95.5,-.2,-9.3],[95.5,3.85,-9.3],[93.6,3.85,-9.3]);k.quad([93.6,3.84,0],[93.6,3.84,-9.3],[95.5,3.84,-9.3],[95.5,3.84,0]);
    k.wall([93.6,0],[93.6,-9.3],w=>{k.set(0x7f8f90,T.CURTAIN,22,40);k.quad([0,-.2,0],[w,-.2,0],[w,3.85,0],[0,3.85,0]);k.set(0x7a4a2c);for(const u of[1.1,3.9,6.7])k.box(u,-.2,0,u+1.5,3.4,.1,'zy');});
    k.wall([cx+r,zS],[cx+r,zN],()=>{k.set(0x2a2220);k.box(.9,1.1,0,3.1,2.9,.1,'z');k.set(0xa33426);k.quad([1,1.2,.11],[3,1.2,.11],[3,1.7,.11],[1,1.7,.11]);});
    // freistehendes flaches Vordach auf schlanken Trichterstützen
    for(const[a,b]of[[3.4,44.2],[-41.6,-12]]){k.set(0xf1efe9);k.box(97,2.7,a,99.9,3,b);k.set(0xf4f2ec);for(let i=0,m=Math.round((b-a)/6.6);i<m;i++)k.lathe(98.45,a+(i+.5)*(b-a)/m,[[.16,-.6],[.16,1.6],[.28,2.2],[.6,2.72]],10);}
  }
  // Betonpilze auf dem Platz
  for(const [x,z,r,h] of[[104,-27,5.2,5.4],[113,-34,6.6,8.6]]){k.set(0xefede7);k.lathe(x,z,[[1.0,-1.5],[.95,h*.45],[1.3,h*.65],[2.6,h*.84],[r*.8,h*.95],[r,h],[r,h+.25],[0,h+.1]],28);k.lathe(x,z,[[2.6,-1.5],[2.6,.9],[0,.9]],24);}
}};

C.pauluskirche = { ids:['ad019898-d9aa-4a64-b291-c39398328b49'], c:[712.2,1109.1], ang:.002, door:[7.5,22], foot:[[-9.4,-12.3],[-9.4,9.1],[-14.8,9.1],[-15.9,31.2],[-7.1,31.2],[-7,15.8],[4.8,15.9],[4.8,20.6],[10.2,20.5],[10.3,3.9],[15.8,3.9],[15.8,-19.1],[3.1,-23.9],[-2.5,-24],[-13.4,-17.9]], build(k) {
  const W=0x8a7a6c,ST=0xa39a8b,R=[0x93604c,T.TILE],S=0xb9ae9c; const fr={c:S,w:.22,t:.1},G={arch:1,cols:3,rows:7,fr,d:.45,wc:0xa8a090},sm=(y,s=3.2)=>({y,h:1.25,w:1.0,step:s,m:.5,cols:2,rows:2,fr,d:.2});
  const wall=(P,H,rows,y0=0)=>k.walls(P,w=>{if(!y0){k.set(ST,T.ASHLAR,14,7);k.box(0,0,0,w,1.5,.1,'z');}k.set(W);k.facade(w,y0,H,rows(w));k.set(S);k.box(0,H-.25,0,w,H+.05,.22,'z');});
  // Langhaus mit steilem rotem Ziegeldach, Querbau nach Osten
  wall(rect(-8.2,-16,8.6,15),12,w=>[{y:4,h:5.6,w:2.4,step:6,m:.8,...G}]);k.set(...R);k.roof(-8.2,-16,8.6,15,12,13.4,{ax:'z',hip0:0,hip1:.12,ov:.6,gable:[[0x8a,0x7a,0x6c],[0,0,0,0]]});
  wall(rect(5,-8,15.6,3.9),13.6,w=>[{y:4,h:5.6,w:2.2,step:5,m:.8,...G}]);k.set(...R);k.roof(-1,-8,15.6,3.9,13.6,7.4,{ax:'x',hip0:0,hip1:0,ov:.5,gable:[[0x8a,0x7a,0x6c],[0,0,0,0]]});
  wall(rect(-10.4,-12,-8,9),5.6,w=>w>5?[sm(2.6)]:[]);k.set(...R);k.quad([-10.8,5.5,-12.3],[-10.8,5.5,9.3],[-8,8.6,9.3],[-8,8.6,-12.3]);
  // runder Chor im Norden mit Putzrippen und Kegeldach, davor der niedrige Umgang
  k.push().move(.2,0,-15.6);k.set(W);k.lathe(0,0,[[7.7,0],[7.7,11.4]],k.hi?144:28,k.hi?{rib:a=>1-.012*Math.pow(abs(cos(a*22)),3)}:{});k.set(S);k.lathe(0,0,[[7.7,11],[8.15,11.35],[8.15,11.65],[7.7,11.65]],40);k.set(...R);k.lathe(0,0,[[8.5,11.45],[5.4,15.2],[.2,20.4]],36);
    k.set(W);k.lathe(0,0,[[10.4,0],[10.4,3.3]],20,{facet:1});k.set(ST,T.ASHLAR,14,7);k.lathe(0,0,[[10.52,0],[10.52,1.3],[10.4,1.3]],20,{facet:1});k.set(...R);k.lathe(0,0,[[10.9,3.2],[7.6,5.6]],20,{facet:1});
    if(k.hi)for(let i=0;i<8;i++){const a=-PI*(.08+i*.12);k.push().rotY(PI/2-a);k.set(0xe8e4da,T.WIN,3,2,i*29);k.quad([-.8,1.6,10.34],[.8,1.6,10.34],[.8,2.7,10.34],[-.8,2.7,10.34],[[0,0],[1,0],[1,1],[0,1]]);k.set(S);k.box(-1,1.45,10.2,1,1.6,10.5);k.box(-1,2.7,10.2,1,2.86,10.46);k.pop();} k.pop();
  k.push().move(-10,0,-16.4);k.walls(o8(3.7),w=>{k.set(ST,T.ASHLAR,14,7);k.box(0,0,0,w,1.3,.08,'z');k.set(W);k.facade(w,0,3.9,[{y:1.7,h:1.2,w:1.7,us:[w/2],cols:3,rows:2,fr,d:.2}]);});k.set(...R);k.lathe(0,0,[[4.3,3.8],[.05,9.4]],8,oc8);k.push().rotY(PI*1.25);k.dormer(0,5,1.3,1.1,2.6,1.6,{wall:0x6a4a3c,roof:R});k.pop();k.pop();
  // Turm: Uhr mit goldenen Ziffern, Umgang, schmaleres Glockengeschoss, rotes Zeltdach, 51 m
  k.push().move(10.9,0,-15.3); const Q=rect(-4.4,-4.4,4.4,4.4),E=33; k.walls(Q,w=>{k.set(ST,T.ASHLAR,14,7);k.box(0,0,0,w,1.8,.12,'z');k.set(W);k.facade(w,0,E,[{y:4,h:2.2,w:.8,us:[w/2-1.6,w/2+1.6],...G,cols:1,rows:3},{y:11,h:2.2,w:.7,us:[w/2],...G,cols:1,rows:3},{y:18,h:2.2,w:.7,us:[w/2],...G,cols:1,rows:3}]);
      k.set(0x7d6e61);for(const u of[.45,w-.45])k.box(u-.45,0,0,u+.45,E,.12,'z'); if(k.hi)for(let i=0;i<7;i++){const u=1.5+i*(w-3)/6;k.box(u-.2,30.9,0,u+.2,32.2,.1,'z');}
      const cy=28,r=2.15,n=k.hi?36:14,C0=circle(w/2,cy,r,n);k.set(0x3b332c);k.face(C0.map(o=>[o[0],o[1],.14]));k.set(GOLD,T.GOLD);const ring=(a,b)=>{for(let i=0;i<n;i++){const p=2*PI*i/n,q=2*PI*(i+1)/n;k.quad([w/2+cos(p)*a,cy+sin(p)*a,.17],[w/2+cos(p)*b,cy+sin(p)*b,.17],[w/2+cos(q)*b,cy+sin(q)*b,.17],[w/2+cos(q)*a,cy+sin(q)*a,.17]);}};ring(r-.1,r);ring(r-.62,r-.56);
      for(let i=0;i<12;i++){k.push().move(w/2,cy,.18).rotZ(i*PI/6);k.quad([-.12,r-.52,0],[.12,r-.52,0],[.12,r-.16,0],[-.12,r-.16,0]);k.pop();} for(const [a,l,b] of[[-2.2,1.9,.07],[-1.05,1.25,.1]]){k.push().move(w/2,cy,.21).rotZ(a);k.quad([-b,-.3,0],[b,-.3,0],[b*.5,l,0],[-b*.5,l,0]);k.pop();} });
    k.set(S);k.band(Q,E-.5,E,.45,.15);k.flat(offsetPoly(Q,.6),E);k.set(0x4a4a48);const Ra=offsetPoly(Q,.5);for(const [a,b] of Kit.edges(Ra)){for(const y of[E+.55,E+1.1])k.rod([a[0],y,a[1]],[b[0],y,b[1]],.035,5);if(k.hi)for(let i=0;i<12;i++){const t=i/12;k.rod([a[0]+(b[0]-a[0])*t,E,a[1]+(b[1]-a[1])*t],[a[0]+(b[0]-a[0])*t,E+1.1,a[1]+(b[1]-a[1])*t],.02,4);}}
    const c=1.1,h=3.9,Oc=[[-h+c,-h],[h-c,-h],[h,-h+c],[h,h-c],[h-c,h],[-h+c,h],[-h,h-c],[-h,-h+c]];k.walls(Oc,w=>{k.set(W);k.facade(w,E,45.6,w>3?[{y:E+1.2,h:6.8,w:2.1,us:[w/2],arch:1,fill:[0x1f1c19],fr,d:.6},{y:42.4,h:1.6,w:.7,us:[w/2-.55,w/2+.55],fill:[0x1f1c19],d:.4}]:[]);if(w>3){k.set(S);k.box(w/2-.09,E+1.2,-.4,w/2+.09,E+7.6,-.2);k.box(w/2-1,E+4.6,-.4,w/2+1,E+4.75,-.2);k.set(...R);k.quad([w/2-1.7,41.2,.75],[w/2+1.7,41.2,.75],[w/2+1.7,41.9,0],[w/2-1.7,41.9,0]);}else{k.set(...R);k.face([[-.1,41,.5],[w+.1,41,.5],[w/2,42.4,0]]);}});
    k.set(S);k.band(Oc,45.3,45.7,.35);k.set(...R);k.pyramid(offsetPoly(Oc,.75),45.6,0,0,5.6);k.set(GOLD,T.GOLD);k.ball(0,51.4,0,.28,8);k.rod([0,51.2,0],[0,53.6,0],.05,5);k.box(-.05,52.9,-.6,.05,53.4,.5); k.pop();
  // Treppentürmchen, Vorhalle und Verbindungsbau
  k.push().move(-6.4,0,14.8);k.set(W);k.lathe(0,0,[[2.1,0],[2.1,19]],18);k.set(S);k.lathe(0,0,[[2.1,18.6],[2.35,18.8],[2.35,19.1],[2.1,19.1]],18);k.set(...R);k.lathe(0,0,[[2.5,19],[.05,23.4]],18);k.pop();
  wall(rect(4.8,14.6,10.2,20.5),4.8,w=>w>5.2?[{y:1.4,h:2.6,w:2.2,us:[w/2],arch:1,fill:[0x33271d],d:.7,fr:{c:S,w:.3,t:.15},sill:0}]:[]);k.set(...R);k.roof(4.8,14,10.2,20.5,4.8,3.0,{ax:'z',hip0:0,hip1:0,ov:.4,gable:[[0x8a,0x7a,0x6c],[0,0,0,0]]});k.set(0xaaa294,T.ASHLAR,14,3);for(let i=0;i<12;i++)k.box(-4,i*.18,15.8,4.7,(i+1)*.18,21.6-i*.38,'yz');
  wall(rect(-15.5,9.1,-8.4,31.2),4.6,w=>[sm(1.9)]);k.set(...R);k.roof(-15.5,9.1,-8.4,31.2,4.6,3.2,{ax:'z',hip0:0,hip1:.4,ov:.5,gable:[[0x8a,0x7a,0x6c],[0,0,0,0]]});
}};

const zifferblatt=(k,u,v,r,z)=>{k.set(0xf6f5f0);k.face(Array.from({length:26},(_,i)=>[u+Math.cos(i*Math.PI/13)*r,v+Math.sin(i*Math.PI/13)*r,z]));k.set(0x1c1c1c);const s=(a,p,q,b)=>{const c=Math.sin(a),d=Math.cos(a),e=(t,o)=>[u+c*t*r+d*o*r,v+d*t*r-c*o*r,z+.015];k.quad(e(p,b),e(p,-b),e(q,-b),e(q,b));k.quad(e(q,b),e(q,-b),e(p,-b),e(p,b));};for(let i=0;i<12;i++)s(i*Math.PI/6,.78,.95,i%3?.025:.05);s(5.2,-.12,.5,.05);s(.9,-.15,.74,.035);};
C.hauptbahnhof = { ids:['b6fa8260-098b-4d48-b7fa-3afae5eb655d'], c:[-1467.3,23.9], ang:.0775, door:[25,2], heavy:1, foot:[[-40.2,-5.1],[-40.2,6.2],[-31.9,6.3],[-31.8,19.1],[-14.5,22.1],[-14.5,38.1],[23.2,38.2],[23.3,-35],[20.2,-46.1],[-7.5,-44.3],[-7.1,-10.1],[-28.6,-14]], build(k) {
  const W=0xb5aa97,S=0xa39783,V=0xdcd3c0,R=[0x574d46,T.TILE],R2=[0x3d3835,T.TILE],fr={c:S,w:.2,t:.12},gb=[[0xb5,0xaa,0x97],[T.ASHLAR,12,6,0]];
  const st=()=>k.set(W,T.ASHLAR,12,6);
  // Langhaus quer zu den Gleisen: Giebel im Norden und Süden, Rücken im Mittelbau
  const XA=-2.4,XB=19.6,xm=8.6,hw=11,ZA=-32.2,ZB=35,EV=11.4,RH=8.6;
  const gable=(a,b)=>k.wall(a,b,w=>{const u=w/2;st();k.shape([[0,0],[w,0],[w,EV],[u,EV+RH],[0,EV]],-.5,0);
    // Fünf schlanke Fenster, zur Mitte ansteigend, Uhr im Giebel
    for(let i=-2;i<=2;i++){const x=u+i*2.35,t=[14.6,13.4,11.3][abs(i)],wv=.86;k.set(0xd2cfc2,T.WIN,2,12,i*31+99);k.quad([x-wv,4.9,.04],[x+wv,4.9,.04],[x+wv,t,.04],[x-wv,t,.04],[[0,0],[1,0],[1,1],[0,1]]);k.set(S);for(const s of[-1,1])k.box(x+s*1.12-.2,4.6,0,x+s*1.12+.2,t+.5,.4,'z');k.box(x-1.3,t,0,x+1.3,t+.55,.45,'z');k.box(x-1.3,4.5,0,x+1.3,4.9,.5,'z');k.box(x-wv,8.9,0,x+wv,9.1,.12,'z');}
    k.set(S);for(let i=-3;i<=3;i++){const x=u+i*1.15,t=EV+RH-abs(x-u)*RH/hw-1.0;if(abs(i)>1)k.box(x-.13,15.2-abs(i)*.5,0,x+.13,t,.18,'z');}
    k.set(S);k.lathe(0,0,[[0,0]],3);const c=circle(u,16.9,1.05,26);k.set(0x2e2a26);const c2=circle(u,16.9,1.25,26);k.face(c2.map(q=>[q[0],q[1],.2]));zifferblatt(k,u,16.9,1.05,.26);
    for(const s of[-1,1]){const x=u+s*(hw-1.3);st();k.box(x-1.15,0,0,x+1.15,EV-1.6,.7,'z');k.set(S);k.box(x-1.3,EV-1.6,0,x+1.3,EV-1.2,.9,'z');k.box(x-.55,EV-1.2,.0,x+.55,EV+.4,.6);k.ball(x,EV+.75,.3,.42,10);}
    // heller Ortgang
    k.set(V);for(const s of[-1,1]){const p=[u,EV+RH+.35],q=[u+s*(hw+1),EV-.55];k.quad([p[0],p[1]-.55,1.02],[q[0],q[1]-.55,1.02],[q[0],q[1],1.02],[p[0],p[1],1.02]);k.quad([p[0],p[1]-.55,0],[q[0],q[1]-.55,0],[q[0],q[1]-.55,1.02],[p[0],p[1]-.55,1.02]);}
    k.push().move(u-4.7,8.6,.5);k.set(0xf4f4f4);k.box(-.75,-.52,0,.75,.52,.1,'z');k.pop();k.sign('DB',u-4.7,8.22,.64,.75,{color:'#d8001d',glow:1});});
  gable([XA,ZB],[XB,ZB]);gable([XB,ZA],[XA,ZA]);
  const long=(a,b)=>k.wall(a,b,w=>{st();k.facade(w,0,EV,w>6?[{y:5.6,h:4.6,w:.82,us:Array.from({length:floor(w/6.4)*3},(_,i)=>{const n=floor(w/6.4),g=floor(i/3);return (g+.5)*w/n+(i%3-1)*1.35;}),cols:1,rows:6,fr,d:.35,wc:0xdedccf}]:[]);k.set(S);const n=max(1,floor(w/6.4));for(let i=0;i<=n;i++){const u=min(max(i*w/n,.45),w-.45);st();k.box(u-.45,0,0,u+.45,EV-.9,.55,'z');}k.set(S);k.box(0,EV-.55,0,w,EV,.5,'z');k.set(0x5e6a66);k.box(0,EV-.05,.4,w,EV+.12,.85,'z');});
  long([XB,ZB],[XB,10.4]);long([XB,-6.8],[XB,ZA]);long([XA,ZA],[XA,-6.8]);long([XA,10.4],[XA,ZB]);
  k.set(...R);k.roof(XA,ZA,XB,ZB,EV,RH+.75,{ax:'z',hip0:0,hip1:0,ov:.95});
  // Mittelbau: hohes, gebrochenes Walmdach
  const M=rect(-3.6,-6.9,21,10.4);k.walls(M,(w,i,a,b)=>{const east=a[0]>20&&b[0]>20,u=w/2;st();k.facade(w,0,14.6,[]);k.set(S);k.box(0,14.1,0,w,14.6,.55,'z');for(const x of[.8,w-.8]){st();k.box(x-.8,0,0,x+.8,13,.6,'z');k.set(S);k.box(x-.95,13,0,x+.95,13.4,.8,'z');}
    if(east){ // großes Segmentbogenfenster mit sieben Bahnen, darüber Riefenfries, gerundete Eckpylone
      const hw=5.15,y0=5.05,yt=7.05,cr=12.6,sp=10.7,rr=(hw*hw+(cr-sp)**2)/(2*(cr-sp)),cy=cr-rr,ay=x=>cy+Math.sqrt(rr*rr-x*x),n=7,bw=2*hw/n,K=k.hi?4:1;
      for(let j=0;j<n;j++){const x0=-hw+j*bw+.13,x1=-hw+(j+1)*bw-.13;k.set(0xe4e2d8,T.WIN,3,3,j*37+60);k.quad([u+x0,y0+.15,.06],[u+x1,y0+.15,.06],[u+x1,yt-.35,.06],[u+x0,yt-.35,.06],[[0,0],[1,0],[1,1],[0,1]]);
        k.set(0xe4e2d8,T.WIN,4,10,j*29+90);const top=[];for(let q=0;q<=K;q++){const x=x1+(x0-x1)*q/K;top.push([u+x,ay(x)-.12,.06]);}const P=[[u+x0,yt+.1,.06],[u+x1,yt+.1,.06],...top];k.face(P,P.map(q=>[(q[0]-u-x0)/(x1-x0),(q[1]-yt-.1)/(cr-yt)]));}
      k.set(S);for(let j=0;j<=n;j++){const x=-hw+j*bw;k.box(u+x-.13,y0,0,u+x+.13,ay(Math.min(hw,abs(x))*Math.sign(x))+.05,.38,'z');}k.box(u-hw,yt-.35,0,u+hw,yt+.1,.42,'z');k.box(u-hw-.4,y0-.3,0,u+hw+.4,y0+.1,.5,'z');
      const N=k.hi?28:10;for(let q=0;q<N;q++){const xa=-hw-.05+(2*hw+.1)*q/N,xb=-hw-.05+(2*hw+.1)*(q+1)/N,f=x=>ay(max(-hw,min(hw,x)));k.quad([u+xa,f(xa),.45],[u+xb,f(xb),.45],[u+xb,f(xb)+.45,.45],[u+xa,f(xa)+.45,.45]);k.quad([u+xa,f(xa)+.45,.45],[u+xb,f(xb)+.45,.45],[u+xb,f(xb)+.45,0],[u+xa,f(xa)+.45,0]);k.quad([u+xb,f(xb),.45],[u+xa,f(xa),.45],[u+xa,f(xa),0],[u+xb,f(xb),0]);}
      if(k.hi)for(let q=0;q<26;q++){const x=-hw+.2+q*(2*hw-.4)/25,yb=max(ay(x)+.7,11.6);k.box(u+x-.08,yb,0,u+x+.08,14,.2,'z');}
      for(const s of[-1,1]){st();k.lathe(u+s*6.95,-.35,[[1.75,0],[1.75,13.9]],k.hi?28:12,{a0:0,a1:PI,abs:1});k.set(S);k.lathe(u+s*6.95,-.35,[[1.75,13.4],[1.95,13.6],[1.95,14.1],[1.75,14.15]],k.hi?28:12,{a0:0,a1:PI});k.box(u+s*6.95-.8,10.2,1.2,u+s*6.95+.8,13,1.48,'z');}
      const c=circle(u,9.75,.6,28);k.set(0x2e2a26);k.face(circle(u,9.75,.7,28).map(q=>[q[0],q[1],.5]));zifferblatt(k,u,9.75,.6,.56);k.set(0xf6f6f4);k.box(u-.72,8.0,.3,u+.72,8.95,.52,'z');k.sign('DB',u,8.05,.54,.72,{color:'#d8001d',glow:1});}});
  k.set(...R2);k.loft(offsetPoly(M,.9),14.5,offsetPoly(M,-1.6),21.6);k.set(0x6a5d50);k.band(offsetPoly(M,-1.6),21.5,21.8,.2);k.set(...R2);k.roof(-2,-5.3,19.4,8.8,21.7,5.8,{ax:'x',ov:.25,hip:1});k.set(0x5f5a52);k.rod([8,27.3,1.8],[8,31,1.8],.06,5);
  // niedriger Sockelbau ringsum mit Fensterreihen und Steinbrüstung
  const an=(P,H)=>{k.walls(P,w=>{k.set(0xa9a08f,T.ASHLAR,12,5);k.facade(w,0,H+.7,w>4?[{y:1.5,h:1.7,w:.75,us:Array.from({length:floor(w/4.4)*3},(_,i)=>(floor(i/3)+.5)*w/floor(w/4.4)+(i%3-1)*1.0),cols:1,rows:3,fr:{c:S,w:.1,t:.06},d:.25,wc:0xe6e1d4}]:[]);k.set(S);k.box(0,0,0,w,.7,.14,'z');k.box(0,H-.35,0,w,H-.05,.3,'z');k.box(0,H+.5,-.1,w,H+.75,.16,'z');});k.set(0x86837b);k.flat(P,H);};
  an([[XB,-36],[23.6,-36],[23.6,-3.6],[XB,-3.6]],4.1);an([[XB,7.4],[23.6,7.4],[23.6,38.4],[-6,38.4],[-6,ZB],[XB,ZB]],4.1);an([[-7.4,-44.2],[20,-46],[20,-36],[20,ZA],[-7.4,ZA]],5);an([[-7.6,ZA],[XA,ZA],[XA,-6.9],[-7.6,-6.9]],8.8);an([[-24,10.4],[XA,10.4],[XA,ZB],[-14.5,ZB],[-14.5,22],[-24,20.6]],6);
  // Eingang am Vorplatz
  k.wall([22.2,7.4],[22.2,-3.6],w=>{k.set(0x3c4a4c,T.CURTAIN,14,38);k.quad([0,0,0],[w,0,0],[w,3.8,0],[0,3.8,0]);k.set(0x6d7672,T.SEAM);k.box(-1,3.9,-1.2,w+1,4.25,3.4);k.set(0x4d5552);for(const x of[.3,w/2,w-.3])k.rod([x,0,3],[x,3.9,3],.08,8);}); k.sign('HAUPTBAHNHOF',25.75,4.32,1.9,.75,{color:'#efe9d8',ry:PI/2,glow:1});
  // Übergang zu den Gleisen
  k.walls(rect(-40.2,-6,-3.6,6.4),w=>{st();k.facade(w,0,9.8,w>4?[{y:5,h:3,w:1.9,step:3.6,m:.5,cols:3,rows:3,fr,d:.3}]:[]);k.set(S);k.box(0,9.4,0,w,9.85,.3,'z');});k.set(...R);k.roof(-40.2,-6,-3,6.4,9.8,4,{ax:'x',hip0:0,hip1:0,ov:.4,gable:gb});an([[-31.9,6.4],[-24,6.4],[-24,20.6],[-31.8,19.1]],9);an([[-28.6,-13.8],[-7.6,-10.4],[-7.6,-6],[-28.6,-6]],8.6);
}};
// Paket wahrzeichen2 eingebaut
