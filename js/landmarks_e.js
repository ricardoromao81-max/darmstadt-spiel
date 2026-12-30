// Wahrzeichen Teil E: nach Fotos neu gebaut (Altes Rathaus, Orangerie, Jagdschloss Kranichstein), Maße aus LoD2 und Oberflächenmodell
import { T, offsetPoly, circle, rect } from './landmarks_kit.js';
const { cos, sin, PI, max, min, floor } = Math;
const SLATE = 0x474b52, GOLD = 0xe0a53a, O8 = { facet:1, a0:PI/8, a1:2*PI+PI/8 };
export const E = {};

const scheibe = (k, u, y, w, h, c=2, r=3, z=.05, f=0xe8e4da) => { k.set(f,T.WIN,c,r,floor(k.rnd()*255)); k.quad([u-w/2,y,z],[u+w/2,y,z],[u+w/2,y+h,z],[u-w/2,y+h,z],[[0,0],[1,0],[1,1],[0,1]]); };
const rahmen = (k, u, y, w, h, S, b=.18) => { k.set(S); k.box(u-w/2-b,y,0,u-w/2,y+h,.12,'z'); k.box(u+w/2,y,0,u+w/2+b,y+h,.12,'z'); k.box(u-w/2-b,y+h,0,u+w/2+b,y+h+b,.14,'z'); k.box(u-w/2-b*1.3,y-.15,0,u+w/2+b*1.3,y,.2,'z'); };
// Blumenkasten mit Geranien
const kasten = (k, u, y, w) => { k.set(0x4d6b2e,T.LEAF); k.box(u-w/2,y-.36,.12,u+w/2,y-.06,.46); k.set(0xb0424c,T.LEAF); k.box(u-w/2+.04,y-.2,.16,u+w/2-.04,y+.1,.56); if (k.hi) for (let i=0;i<9;i++) { k.set([0xc2384a,0xd9707e,0xb52a34][i%3]); k.ball(u-w/2+.1+i*(w-.2)/8,y-.02-k.rnd()*.22,.46,.09,5); } };
// Geschweifter Renaissancegiebel: Geschoss mit Voluten, Gesims mit Obelisken, runder Aufsatz
const giebel = (k, w, y, H, W, S, o={}) => { const t=o.t??.45;
  const L=[[0,0],[0,.03],[.045,.10],[.075,.20],[.10,.33],[.12,.42],[.12,.46],[.17,.50],[.24,.55],[.285,.63],[.29,.71],[.33,.80],[.40,.87],[.5,.90]],p=[...L,...L.slice(0,-1).reverse().map(q=>[1-q[0],q[1]])].map(q=>[q[0]*w,y+q[1]*H]);
  k.set(W); k.shape(p,-t,0); k.set(S); for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);k.push().move(a[0],a[1],0).rotZ(Math.atan2(b[1]-a[1],b[0]-a[0])).box(-.05,-.08,-t-.1,l+.05,.18,.2);k.pop();}
  k.box(-.1,y-.15,0,w+.1,y+.12,.22,'z'); k.box(w*.05,y+H*.44,0,w*.95,y+H*.44+.28,.26,'z'); k.box(w*.27,y+H*.70,0,w*.73,y+H*.70+.22,.22,'z');
  for(const s of[.12,.88])k.box(w*s-.14,y,0,w*s+.14,y+H*.44,.16,'z');
  const f=.045*H; for(const s of[.075,.925]){k.lathe(w*s,-.1,[[.2,y+H*.46],[.09,y+H*.46+f*.6],[.24,y+H*.46+f],[.2,y+H*.46+f*1.5],[.03,y+H*.46+f*3.4]],8);k.lathe(w*(s<.5?.03:.97),.0,[[.34,y+.1],[.12,y+.8],[.05,y+1.4]],8);} k.shape([[w*.41,y+H*.88],[w*.59,y+H*.88],[w*.5,y+H*.965]],-t,.24); k.lathe(w*.5,-.1,[[.16,y+H*.95],[.08,y+H*.97],[.22,y+H],[.03,y+H*1.09]],8);
  k.shape(circle(w*.5,y+H*.80,w*.045+.12,12),.02,.16); k.set(0x2a211c); k.shape(circle(w*.5,y+H*.80,w*.045,12),.17,.17);
  for(const u of o.us??[.33,.67]){scheibe(k,w*u,y+H*.10,o.w??1.7,H*.25);rahmen(k,w*u,y+H*.10,o.w??1.7,H*.25,S);if(o.bl)kasten(k,w*u,y+H*.10,(o.w??1.7)+.5);} };

// Altes Rathaus: Schweifgiebel nach Foto. Geschoss mit Pilastern und Voluten, Gesims mit Obelisken, geschweifter Aufsatz, Halbrund mit Rundloch, Bekrönung mit Spitze
const zug = (k, p, b, z0, z1) => { for (let i=0;i<p.length-1;i++) { const a=p[i],c=p[i+1],l=Math.hypot(c[0]-a[0],c[1]-a[1]); k.push().move(a[0],a[1],0).rotZ(Math.atan2(c[1]-a[1],c[0]-a[0])).box(-.03,-b/2,z0,l+.03,b/2,z1); k.pop(); } };
const obelisk = (k, u, y, h) => { k.box(u-.17,y,-.2,u+.17,y+.28,.14); k.lathe(u,-.03,[[.2,y+.28],[.13,y+.34],[.09,y+h*.62],[.03,y+h]],4,{facet:1,a0:PI/4,a1:2*PI+PI/4}); };
const spiegel = (c, L) => [...L.map(q=>[c-q[0],q[1]]),...L.slice().reverse().map(q=>[c+q[0],q[1]])];
const schweif = (k, c, y, W, S, stufen, o={}) => { const t=.4; let Y=y,letzte=0;
  for (const [hb,h,pv,us,mitte] of stufen) { k.set(W); k.shape([[c-hb,Y],[c+hb,Y],[c+hb,Y+h],[c-hb,Y+h]],-t,0); k.set(S);
    for (const s of [-1,1]) { k.box(c+s*(hb-.17)-.17,Y,0,c+s*(hb-.17)+.17,Y+h,.09,'z'); const V=[[pv,.12],[pv*.72,h*.22],[pv*.4,h*.52],[pv*.2,h*.78]].map(q=>[c+s*(hb+q[0]),Y+q[1]]);
      const F=[[c+s*hb,Y],...V,[c+s*hb,Y+h*.86]]; k.set(W); k.shape(s>0?F:F.slice().reverse(),-t,-.06); k.set(S); zug(k,V,.2,-t-.02,.06); k.shape(circle(c+s*(hb+pv-.16),Y+.3,.3,10),-t-.04,.1); k.shape(circle(c+s*(hb+.12),Y+h*.84,.22,10),-t-.04,.1); }
    if (mitte) k.box(c-.15,Y,0,c+.15,Y+h,.08,'z');
    for (const u of us) { scheibe(k,c+u,Y+.75,1.5,h-1.25,4,4,.05,0x57392f); rahmen(k,c+u,Y+.75,1.5,h-1.25,S,.14); k.set(S); k.box(c+u-.07,Y+.75,0,c+u+.07,Y+h-.5,.1,'z'); if (o.bl) kasten(k,c+u,Y+.78,2); }
    k.set(S); k.box(c-hb-.45,Y+h-.14,-t-.05,c+hb+.45,Y+h,.16); k.box(c-hb-.55,Y+h,-t-.1,c+hb+.55,Y+h+.12,.28); for (const s of [-1,1]) obelisk(k,c+s*(hb+.05),Y+h+.12,1.75); Y+=h+.12; letzte=hb; }
  // geschweifter Aufsatz
  const g=letzte-.45,q=letzte*.56,h2=1.75,L=[[g,0],[g*.86,.22],[q+.42,h2*.42],[q+.12,h2*.62],[q+.22,h2*.8],[q,h2]].map(v=>[v[0],Y+v[1]]); k.set(W); k.shape(spiegel(c,L).slice().reverse(),-t,0); k.set(S); for (const s of [-1,1]) { zug(k,L.map(v=>[c+s*v[0],v[1]]),.17,-t-.02,.07); k.shape(circle(c+s*(q+.16),Y+h2*.72,.18,8),-t-.04,.1); }
  if (o.klein) { scheibe(k,c,Y+.35,1.3,.75,2,2,.05,0x57392f); rahmen(k,c,Y+.35,1.3,.75,S,.12); }
  Y+=h2; k.set(S); k.box(c-q-.2,Y,-t-.08,c+q+.2,Y+.16,.2); Y+=.16;
  // Halbrund mit Rundloch, Sockel, Dreiecksgiebel und Spitze
  const r=q-.12,h3=r*.78,B=Array.from({length:13},(_,j)=>{const a=PI*j/12;return[c+cos(a)*r,Y+sin(a)*h3];}); k.set(W); k.shape(B,-t,0); k.set(S); zug(k,B,.19,-t-.02,.08); k.shape(circle(c,Y+h3*.5,.3,12),0,.08); k.set(0x2a211c); k.shape(circle(c,Y+h3*.5,.18,12),.05,.09);
  Y+=h3-.05; k.set(S); k.box(c-.6,Y,-t,c+.6,Y+.42,.06); k.set(W); k.box(c-.3,Y,.06,c+.3,Y+.34,.08,'z'); k.set(S); k.box(c-.8,Y+.42,-t-.08,c+.8,Y+.54,.18); k.shape([[c-.85,Y+.54],[c+.85,Y+.54],[c,Y+1.15]],-t-.05,.14); k.lathe(c,-.12,[[.16,Y+.8],[.2,Y+1.2],[.1,Y+1.35],[.12,Y+1.6],[.03,Y+2.5]],8); };

E.altes_rathaus = { ids:['ead578e9-f859-42c3-81e1-468d1783b7ea'], c:[337.1,74.7], ang:-.7097, door:[-9.5,3], foot:[[-5.7,-14.7],[5.6,-14.7],[5.8,15.6],[-5.8,15.7],[-5.7,-4.5],[-8.5,-4.5],[-8.5,-8.9],[-5.7,-8.9]], build(k) {
  const W=0xf1ece2,S=0xa87363,fr={c:S,w:.15,t:.1},H=11.6,P=rect(-5.75,-14.7,5.75,15.6),dach=[SLATE,T.SLATE],sprossen=0x57392f;
  const steg=(us,y,h)=>{k.set(S);for(const u of us)k.box(u-.07,y,-.2,u+.07,y+h,.03,'zxX');};
  k.walls(P,(w,i,a,b)=>{const west=a[0]<0&&b[0]<0,long=w>20; k.set(W); const f=(y,h,us)=>({y,h,w:1.6,us,cols:4,rows:4,fr,d:.22,wc:sprossen});
    const us=west?[3.2,11.1,14.9,18.7,22.6,26.6]:long?[3,7,11,15,19,23,27]:[2.3,w/2,w-2.3],R=west?[[1.1,2.1,[8.9]],[4.7,2.2,[3.8,11.1,14.9,22.6,26.6]],[8.3,2.1,us]]:[[1.1,2.1,us],[4.7,2.2,us],[8.3,2.1,us]];
    k.facade(w,0,H,R.map(q=>f(...q)));for(const[y,h,u]of R)steg(u,y,h);
    k.set(0xb4a99a);k.box(0,0,0,w,.35,.06,'z');k.set(S);k.box(-.1,H-.22,0,w+.1,H-.06,.16,'z');k.box(-.15,H-.06,0,w+.15,H+.04,.28);
    if(!long)schweif(k,w/2,H,W,S,[[4.45,3,1.25,[-2.5,0,2.5]],[2.75,2.2,.9,[0]]]);
    if(west){for(const u of[11.1,14.9,22.6,26.6])kasten(k,u,4.7,2.3);for(const u of us.slice(1))kasten(k,u,8.3,2.3);
      // Prunkportal mit Fenster darüber
      const u=18.7,R=0x9a5548;k.set(R,T.ASHLAR,8,4);k.box(u-2.05,0,0,u+2.05,3.9,.4,'zxX');k.set(0x2e2019);const B=[[u-1.05,0],[u+1.05,0],...circle(u,2.3,1.05,16).filter(q=>q[1]>=2.3)];k.shape(B,.41,.42);k.set(R);zug(k,B.slice(1),.16,.3,.48);for(const s of[-1,1]){for(const y of[.5,1.5,2.5])k.box(u+s*1.6-.3,y,.4,u+s*1.6+.3,y+.45,.62,'zyYxX');k.box(u+s*1.6-.22,0,.4,u+s*1.6+.22,3.6,.55,'zxX');}
      k.box(u-2.3,3.6,0,u+2.3,3.8,.65);k.box(u-2.15,3.8,0,u+2.15,4.1,.5);k.box(u-2.5,4.1,0,u+2.5,4.28,.8);k.box(u-1.25,4.28,0,u+1.25,7.05,.26,'zxX');for(const s of[-1,1]){k.push().move(0,0,.35);obelisk(k,u+s*2.15,4.28,1.5);k.pop();k.box(u+s*1.05-.17,4.28,.26,u+s*1.05+.17,7.05,.4,'zxX');const V=[[1.95,4.5],[1.6,5.1],[1.45,5.8],[1.3,6.5]].map(q=>[u+s*q[0],q[1]]);zug(k,V,.2,0,.3);k.shape(circle(u+s*1.85,4.62,.26,10),0,.34);}
      k.box(u-1.45,7.05,0,u+1.45,7.25,.5);k.shape([[u-1.5,7.25],[u+1.5,7.25],[u,8.05]],0,.42);k.set(0x7b4238);k.shape([[u-1,7.34],[u+1,7.34],[u,7.86]],.42,.43);k.set(R);k.lathe(u,.2,[[.12,7.9],[.16,8.1],[.05,8.25],[.02,8.6]],8);scheibe(k,u,4.65,1.55,2.2,4,4,.29,sprossen);k.box(u-.07,4.65,.27,u+.07,6.85,.34,'zxX');
      // Bogen zum Ratskeller, kleine Fenster daneben
      {const q=26.9,r=1.5;k.set(0x2b2521);k.shape([[q-r,.05],[q+r,.05],...circle(q,1.9,r,20).filter(p=>p[1]>1.9)],.02,.03);k.set(0x4a3b30);k.box(q-.5,.05,.03,q+.5,2.2,.06,'z');k.set(0xd8c08a);k.box(q-.42,1.1,.06,q+.42,2.05,.07,'z');
        for(const[t,s]of[['Ratskeller',-1],['Hausbrauerei',1]]){k.push().move(q+s*1.08,3.42,0).rotZ(-s*.62);k.sign(t,0,-.16,.06,.34,{color:'#6d5648'});k.pop();}}
      for(const u of[14.9,11.4,23.3]){scheibe(k,u,1.1,1.5,1.9,4,4,.05,sprossen);rahmen(k,u,1.1,1.5,1.9,S,.14);k.set(S);k.box(u-.07,1.1,0,u+.07,3,.1,'z');}
      // Zwerchhäuser zum Marktplatz
      for(const[c,links]of[[24.3,0],[4.9,1]]){k.push().move(0,0,.03);schweif(k,c,H,W,S,[[3.55,2.9,1,links?[-1.75,1.75]:[-1.95,1.95],1]],{bl:!links,klein:links});const l=c-3.45,m=c,e=c+3.45,yb=H+3,yt=H+5.4;k.set(W);k.box(l,H,-3.4,e,yb,-.35,'xX');k.set(...dach);
        k.quad([l-.2,yb-.05,-.4],[m,yt,-.4],[m,yt,-4.4],[l-.2,yb-.05,-2.7]);k.quad([m,yt,-.4],[e+.2,yb-.05,-.4],[e+.2,yb-.05,-2.7],[m,yt,-4.4]);k.pop();}
      for(const u of[11.7,14.7,17.8])k.dormer(u,H+1,.95,1.1,-.9,1.4,{wall:0x55585c,roof:dach,rh:.5});}
    else if(long)for(let j=0;j<6;j++)k.dormer((j+.5)*w/6,H+1,1,1.1,-.9,1.4,{wall:0x55585c,roof:dach,rh:.6});});
  k.set(...dach);k.roof(-5.75,-14.4,5.75,15.3,H,7.9,{ax:'z',hip0:0,hip1:0,ov:.25});
  // Treppenturm mit Uhr, Portal und einem Schweifgiebel zum Platz
  k.push().move(-7.1,0,-6.7);const TP=rect(-1.7,-2.4,2.2,2.4),TE=14.6;
  k.walls(TP,(w,i,a,b)=>{const front=a[0]<0&&b[0]<0,ys=[3.75,7.6,12.1];k.set(W);k.facade(w,0,TE,front?ys.map(y=>({y,h:1.75,w:1.6,us:[w/2],cols:4,rows:4,fr,d:.22,wc:sprossen})):[]);if(front)for(const y of ys)steg([w/2],y,1.75);
    k.set(S);k.box(-.1,H-.22,0,w+.1,H+.04,.18);k.box(-.15,TE-.2,0,w+.15,TE,.16);k.box(-.2,TE,0,w+.2,TE+.12,.28);
    if(front){const c=w/2,y=TE+.12,L=[[2.35,0],[2.1,.12],[1.75,.5],[1.58,.95],[1.55,2.3]].map(q=>[q[0],q[1]+y]);k.set(W);k.shape(spiegel(c,L).slice().reverse(),-.4,0);k.set(S);for(const s of[-1,1])zug(k,L.map(q=>[c+s*q[0],q[1]]),.2,-.42,.07);
      k.box(c-1.75,y+2.3,-.45,c+1.75,y+2.45,.16);k.box(c-1.85,y+2.45,-.5,c+1.85,y+2.55,.24);for(const s of[-1,1])obelisk(k,c+s*1.65,y+2.55,.95);
      const M=[[1.35,0],[1.05,.2],[.85,.6],[.8,.95]].map(q=>[q[0],q[1]+y+2.55]);k.set(W);k.shape(spiegel(c,M).slice().reverse(),-.4,0);k.set(S);for(const s of[-1,1])zug(k,M.map(q=>[c+s*q[0],q[1]]),.15,-.42,.07);k.box(c-1,y+3.5,-.5,c+1,y+3.64,.2);k.shape(Array.from({length:9},(_,j)=>[c+cos(PI*j/8)*.55,y+3.64+sin(PI*j/8)*.55]),-.35,.08);k.lathe(c,-.12,[[.14,y+4.1],[.16,y+4.3],[.03,y+5.2]],8);
      k.set(W,T.CLOCK);const z=circle(c,y+1.4,.72,24);k.face(z.map(q=>[q[0],q[1],.05]),z.map(q=>[(q[0]-c)/.72,(q[1]-y-1.4)/.72]));
      const G=0x94694a;k.set(G);for(const s of[-1,1]){k.box(c+s*1.15-.2,0,0,c+s*1.15+.2,2.75,.3,'zxX');k.column(c+s*1.15,.42,.3,2.6,.12);}k.box(c-1.5,2.75,0,c+1.5,3.05,.5);k.box(c-1.65,3.05,0,c+1.65,3.18,.62);k.shape([[c-.7,3.18],[c+.7,3.18],[c+.45,3.5],[c,3.68],[c-.45,3.5]],.1,.3);k.set(0x4a3628);k.box(c-.95,0,0,c+.95,2.75,.05,'z');k.set(0x6b4d36);for(const s of[-1,1])for(const e of[.3,1.5])k.box(c+s*.47-.33,e,.05,c+s*.47+.33,e+.95,.09,'z');}});
  k.set(...dach);k.roof(-1.6,-2.4,6,2.4,TE,3,{ax:'x',hip0:0,hip1:0,ov:0});k.pop();
  // Dachreiter
  k.push().move(0,0,1.1);k.set(SLATE,T.SLATE);k.lathe(0,0,[[1.35,18.2],[1.2,19.6]],8,O8);k.set(0x4a4f55);for(let i=0;i<8;i++){const a=i*PI/4+PI/8;k.rod([cos(a)*.95,19.6,sin(a)*.95],[cos(a)*.95,21.6,sin(a)*.95],.09,5);}k.set(0x3c3a30,T.BRONZE);k.lathe(0,0,[[.45,20.2],[.32,20.6],[.24,21.1],[.05,21.3]],10);k.set(SLATE,T.SLATE);k.lathe(0,0,[[1.35,21.6],[1.35,21.8],[1.2,22.6],[.7,23.4],[.25,24],[.12,24.6],[.04,26.4]],8,O8);k.set(GOLD,T.GOLD);k.ball(0,26.5,0,.14,8);k.pop();
  k.set(0x5d7680,T.CURTAIN,14,26);k.walls(rect(8.2,-10.8,10.6,-8.3),w=>k.quad([0,0,0],[w,0,0],[w,9.4,0],[0,9.4,0]));k.walls(rect(5.6,-10.3,8.3,-8.9),w=>k.quad([0,5.4,0],[w,5.4,0],[w,8.4,0],[0,8.4,0]));k.set(0x7d8488);k.box(8,9.4,-11,10.8,9.6,-8.1);k.box(5.6,8.4,-10.4,8.3,8.55,-8.8);k.box(5.6,5.2,-10.4,8.3,5.4,-8.8);
}};

E.orangerie = { ids:['de2cdd8e-7635-4d2b-85ff-096987d0cd9c'], c:[127.5,1635.1], ang:.0262, door:[0,11], foot:[[-25.7,-7.9],[-25.5,9.9],[25.7,9.8],[25.8,-7.7],[9.9,-7.8],[9.9,-12],[-9.6,-12],[-9.6,-7.8]], build(k) {
  const W=0xefdba6,S=0xb5665a,H=9.4,fr={c:S,w:.3,t:.12};const x0=-25.6,x1=25.7,z0=-7.8,z1=9.8,R=rect(x0,z0,x1,z1);
  k.walls(R,(w,i,a,b)=>{const south=a[1]>5&&b[1]>5;k.set(W);const m=w/2;
    if(south){const us=[-15.6,-12.2,-8.8,-5.4,5.4,8.8,12.2,15.6].map(q=>m+q);k.facade(w,0,H,[{y:.3,h:5.9,w:2.3,us:[...us],arch:1,cols:4,rows:8,fr,d:.4,sill:0}]);
      k.set(S);for(const q of[-17.4,-13.9,-10.5,-7.1,7.1,10.5,13.9,17.4])k.box(m+q-.42,.3,0,m+q+.42,H-1.5,.22,'z');k.box(0,H-1.6,0,w,H-.7,.26,'z');
      // Eckrisalite mit Dreiecksgiebel
      for(const s of[-1,1]){const u=m+s*21.7;k.set(W);k.box(u-3.8,0,0,u+3.8,H-.6,.5,'z');k.set(S);for(const q of[-3.35,-1.55,1.55,3.35])k.box(u+q-.4,.3,.5,u+q+.4,H-1.6,.68,'z');k.box(u-3.95,H-1.7,0,u+3.95,H-.6,.75,'z');k.shape([[u-4.1,H-.6],[u+4.1,H-.6],[u,H+1.5]],-1,.85);k.set(W);k.shape([[u-3,H-.35],[u+3,H-.35],[u,H+1.05]],.87,.87);for(const[y,h]of[[.9,2.9],[5,2.2]]){k.push().move(0,0,.5);scheibe(k,u,y,1.6,h,2,4);rahmen(k,u,y,1.6,h,S,.22);k.pop();}k.set(0x3a3a3a);k.box(u-1.1,4.6,.5,u+1.1,4.7,1.1);if(k.hi)for(let j=0;j<=8;j++)k.rod([u-1+j*.25,4.7,1.05],[u-1+j*.25,5.5,1.05],.02,4);k.box(u-1.1,5.48,1.02,u+1.1,5.55,1.08);}
      // Mittelrisalit mit Segmentgiebel
      k.push().move(m-3.6,0,.55);k.set(S,T.ASHLAR,12,5);k.facade(7.2,0,H,[{y:.3,h:7,w:3.3,us:[3.6],arch:1,cols:5,rows:9,fr:{c:S,w:.35,t:.2},d:.4,sill:0}]);for(const[u,v]of[[0,-1],[7.2,1]])v<0?k.quad([u,0,-.55],[u,0,0],[u,H,0],[u,H,-.55]):k.quad([u,0,0],[u,0,-.55],[u,H,-.55],[u,H,0]);k.set(S);for(const u of[.5,6.7])k.box(u-.45,.3,0,u+.45,H-1.5,.25,'z');k.box(-.2,H-1.5,0,7.4,H-.5,.35,'z');const A=Array.from({length:13},(_,j)=>{const t=PI-PI*j/12;return[3.6+cos(t)*3.7,H-.5+sin(t)*1.9];});k.shape([[7.3,H-.5],...A.slice().reverse()],-1.5,.45);k.set(W);k.shape([[6.5,H-.3],...A.slice(1,-1).reverse().map(q=>[3.6+(q[0]-3.6)*.8,H-.3+(q[1]-H+.5)*.78])],.47,.47);k.pop();
      // Kübelpflanzen vor der Front
      if(k.hi)for(const q of[-14,-10.5,-7,7,10.5,14]){k.set(0xe9e6de);k.box(m+q-.5,-.6,1.7,m+q+.5,.8,2.7);k.tree(m+q,.8,2.2,2.6,.95);}}
    else{const n=Math.round(w/4.2);k.facade(w,0,H,[{y:1.2,h:4.6,w:1.7,n,m:.5,arch:3,cols:3,rows:6,fr,d:.3}]);k.set(S);for(let j=0;j<=n;j++){const u=min(w-.4,max(.4,.5+(w-1)*j/n));k.box(u-.38,.3,0,u+.38,H-1.4,.18,'z');}k.box(0,H-1.6,0,w,H-.7,.26,'z');}
    k.set(S);k.box(-.3,H-.4,0,w+.3,H,.5,'z');k.set(0x8d5a4c,T.ASHLAR,12,4);k.box(0,0,0,w,.4,.2,'z');});
  k.walls(rect(-9.6,-12.1,9.9,-7),w=>{k.set(W);k.facade(w,0,H,[{y:1.2,h:4.6,w:1.7,step:4,m:.6,arch:3,cols:3,rows:6,fr,d:.3}]);k.set(S);k.box(0,H-1.6,0,w,H-.7,.26,'z');k.box(-.3,H-.4,0,w+.3,H,.45,'z');});
  // Mansarddach: steiler unterer Teil, rotes Gesims, Walm; zwei Reihen Gauben
  const G=[0x5a626b,T.SLATE],D=G;k.set(...G);k.loft(offsetPoly(R,.35),H,offsetPoly(R,-1.1),H+4);k.set(S);k.band(offsetPoly(R,-1.1),H+3.95,H+4.25,.2);k.set(...G);k.roof(x0+1,z0+1,x1-1,z1-1,H+4.2,4.6,{ov:.15,hip:1});{const N=rect(-9.6,-12.1,9.9,2);k.loft(offsetPoly(N,.35),H,offsetPoly(N,-1.3),H+4);k.set(S);k.band(offsetPoly(N,-1.3),H+3.95,H+4.2,.15);k.set(...G);k.roof(-8.2,-10.7,8.5,4,H+4.15,4.4,{ax:'z',ov:.15,hip:1});} // Runde 16
  const rund=(a,b,n,y,z)=>k.wall(a,b,w=>{for(const q of n){const u=w/2+q;k.set(...D);k.box(u-.75,y,z-1.4,u+.75,y+1.15,z,'zyY');const gi=[[u-.95,y+1.1],[u+.95,y+1.1],[u+.6,y+1.55],[u,y+1.75],[u-.6,y+1.55]];k.shape(gi,z-1.6,z+.1);k.set(S);k.shape(gi,z+.1,z+.15);k.set(0xe8e4da,T.WIN,2,2,floor(k.rnd()*255));const c=circle(u,y+.62,.44,14);k.face(c.map(p=>[p[0],p[1],z+.03]),c.map(p=>[(p[0]-u)/.88+.5,(p[1]-y-.62)/.88+.5]));}});
  rund([x0,z1],[x1,z1],[-17.7,-10.8,-3.9,4.1,11,17.8],H+1.1,.12);rund([x0,z1],[x1,z1],[-10.5,-3.4,4.5,11.4],H+5,-2);rund([x1,z0],[x0,z0],[-18.3,-11.3,9.5,18],H+5,-2);
}};

E.jagdschloss_kranichstein = { ids:['7aaddf31-b7b0-4914-a9e9-2991748bcabf'], c:[3332.7,-3058.4], ang:-.4931, door:[4,-4], foot:[[-28.1,-26.4],[-28.1,55.3],[-16.9,55.3],[-16.8,-10.9],[24.5,-11.3],[24.5,22.1],[36.2,22.1],[40,-27.4],[33.3,-29]], build(k) {
  const W=0xe9b07c,S=0xb9b0a4,R=[0xb0523a,T.TILE],LA=0xc3c6cf,H=8.8;
  // Fenster mit hellgrauen Klappläden
  const fenster=(w,H1,st=4.2)=>{const n=max(1,Math.round((w-1)/st));k.set(W);k.facade(w,0,H1,[]);for(let i=0;i<n;i++){const u=.5+(w-1)*(i+.5)/n;for(const[y,h,bw]of[[1.7,1,1.1],[4.7,1.9,1.35]]){if(y+h>H1-.4)continue;scheibe(k,u,y,bw,h,2,3);rahmen(k,u,y,bw,h,0xe6ddcf,.1);if(h>1.5||k.rnd()<.4){k.set(LA);for(const s of[-1,1]){const a=u+s*(bw/2+.1),b=a+s*bw*.5;k.box(min(a,b),y,0,max(a,b),y+h,.08,'z');}}}}k.set(0x9a8a7c,T.ASHLAR,9,4);k.box(0,0,0,w,.5,.08,'z');k.set(S);k.box(0,H1-.25,0,w,H1,.2,'z');};
  const fl=(x0,z0,x1,z1,ax,h,rh,g0,g1)=>{k.walls(rect(x0,z0,x1,z1),(w,i,a,b)=>{fenster(w,h);const at0=ax==='x'?a[0]===x0&&b[0]===x0:a[1]===z0&&b[1]===z0,at1=ax==='x'?a[0]===x1&&b[0]===x1:a[1]===z1&&b[1]===z1;if((at0&&g0)||(at1&&g1))giebel(k,w,h,rh*1.2,W,S,{us:[.3,.5,.7],w:1.1});});k.set(...R);const e=ax==='z'?1:0;k.roof(x0,z0+(g0?.7*e:0),x1,z1-(g1?.7*e:0),h,rh,{ax,hip0:g0?0:1,hip1:g1?0:1,ov:.35});};
  fl(-28.1,-26.4,-16.6,1.8,'z',H,6.7,1,0);fl(-28.4,1,-17,55.3,'z',6.6,6.6,0,1);fl(24.5,-26.4,36.2,22.1,'z',H,6.7,1,1);k.walls(rect(-22,-26,30,-14.3),(w,i,a,b)=>{if(w>20)fenster(w,H);});k.set(...R);k.roof(-22.3,-26,30.3,-14.3,H,6.7,{ax:'x',hip:0,ov:.35});
  for(const[a,b,n,h]of[[[-28.4,2],[-28.4,54],7,6.6],[[-17,54],[-17,3],7,6.6],[[24.5,-8],[24.5,18],3,H],[[36.2,18],[36.2,-15],4,H],[[-12,-14.3],[-2,-14.3],1,H],[[10,-14.3],[20,-14.3],1,H],[[28,-26],[-20,-26],7,H]])k.wall(a,b,w=>{for(let i=0;i<n;i++)k.dormer((i+.5)*w/n,h+1.2,1.3,1.6,-1.1,1.7,{wall:W,roof:R,rh:.8});});
  // Mittelbau mit Schweifgiebel, Uhr, Sonnenuhr und Altan auf Arkaden
  k.walls(rect(-1.4,-15,10,-9.2),w=>{const front=w>9;k.set(W);k.facade(w,0,12.6,[]);k.set(S);k.box(-.1,8.4,0,w+.1,8.7,.22,'z');if(front){for(const u of[2,w/2,w-2]){scheibe(k,u,5.3,1.5,1.9,2,3);rahmen(k,u,5.3,1.5,1.9,0xe6ddcf,.12);}for(const u of[2.6,w/2,w-2.6]){scheibe(k,u,9.4,1.5,1.6,3,2);rahmen(k,u,9.4,1.5,1.6,0xe6ddcf,.12);k.set(LA);for(const s of[-1,1])k.box(u+s*1.3-.38,9.4,0,u+s*1.3+.38,11,.08,'z');}
      k.set(W);const L=[[0,0],[.05,.35],[.9,.7],[1.5,1.3],[1.7,2.2],[2.4,2.9],[2.9,3.1],[3.1,4.4],[3.9,4.9],[3.9,5.6],[4.4,6.6],[w/2,7]],p=[...L,...L.slice(0,-1).reverse().map(q=>[w-q[0],q[1]])].map(q=>[q[0],q[1]+12.6]);k.shape(p,-.5,0);k.set(0xe4dccd);for(let j=0;j<p.length-1;j++){const A=p[j],B=p[j+1],l=Math.hypot(B[0]-A[0],B[1]-A[1]);k.push().move(A[0],A[1],0).rotZ(Math.atan2(B[1]-A[1],B[0]-A[0])).box(-.05,-.08,-.6,l+.05,.2,.24);k.pop();}for(const s of[.55,w-.55])k.shape(circle(s,13.4,.55,14),.05,.3);k.box(-.1,12.45,0,w+.1,12.75,.25,'z');k.box(2.8,15.6,0,w-2.8,15.85,.25,'z');k.box(3.7,17.4,0,w-3.7,17.65,.25,'z');k.shape(circle(w/2,18.3,.75,16),.02,.2);k.lathe(w/2,-.1,[[.3,19.5],[.12,19.9],[.28,20.3],[.2,20.9],[.05,21.8]],10);
      k.set(0xf3efe6);const D=[[w/2-1.3,14.2],...Array.from({length:11},(_,j)=>{const t=PI+PI*j/10;return[w/2+cos(t)*1.3,14.2+sin(t)*1.3];}).slice(1,-1),[w/2+1.3,14.2]];k.shape(D,.02,.07);k.set(0x1f2430,T.CLOCK,1);const c=circle(w/2,15.05,.62,20);k.face(c.map(q=>[q[0],q[1],.27]),c.map(q=>[(q[0]-w/2)/.62,(q[1]-15.05)/.62]));}});
  k.set(...R);k.roof(-1.4,-20,10,-9.4,12.6,5.4,{ax:'z',hip0:0,hip1:0,ov:.15});
  k.set(0x8a7358);for(const x of[.9,3.3,5.4,7.8])k.column(x,-5.6,0,3.2,.32);k.box(.4,3.2,-9.3,8.2,4.1,-5.2);k.set(0x3a2a20);k.box(1.2,0,-9.2,7.4,3.1,-9.05);k.set(0x8a7358);k.balustrade([[.5,-9.2],[.5,-5.4],[8.1,-5.4],[8.1,-9.2]].reverse(),4.1,1,.42,false);
  // kleine Treppenhäuser mit Giebelchen in den Hofecken
  for(const x of[-15.4,21.2]){k.push().move(x,0,-12.4);k.walls(rect(-1.9,-2.4,1.9,2.2),w=>{k.set(W);k.facade(w,0,11,[]);if(w<4){for(const y of[2,5.4,9]){scheibe(k,w/2,y,1,1.4);rahmen(k,w/2,y,1,1.4,0xe6ddcf,.1);}giebel(k,w,11,3.4,W,S,{us:[],t:.35});}});k.set(...R);k.roof(-1.9,-5,1.9,2,11,2.2,{ax:'z',hip0:0,hip1:0,ov:.1});k.pop();}
  // runder Eckturm
  k.push().move(36.6,0,-26);k.set(W);k.lathe(0,0,[[3.45,0],[3.45,10.6]],28);k.set(S);k.lathe(0,0,[[3.45,10.2],[3.75,10.45],[3.75,10.7],[3.3,10.7]],28);for(let i=0;i<8;i++)for(const y of[2,5.4]){const a=i*PI/4+y;k.push().move(cos(a)*3.45,y,sin(a)*3.45).rotY(PI/2-a);scheibe(k,0,0,.95,1.5,2,3,.08);k.pop();}k.set(SLATE,T.SLATE);k.lathe(0,0,[[3.9,10.7],[3.6,11.6],[2.4,13.4],[1.2,15],[.4,16.4],[.05,18.2]],24);k.set(GOLD,T.GOLD);k.ball(0,18.2,0,.2,8);k.pop();
  k.set(0xcfc6b8);for(const q of[[-22.4,-10,H],[-22.7,15,6.6],[-22.7,38,6.6],[-9,-20.2,H],[15,-20.2,H],[30.3,-6,H],[30.3,10,H]])k.box(q[0]-.5,q[2]+5,q[1]-.5,q[0]+.5,q[2]+8.2,q[1]+.5,'y');
}};

// Marktbrunnen mit Obelisk, große weiße Schirme der Gastronomie und Marktstände vor dem Alten Rathaus
E.marktplatz = { ids:[], c:[306.1,56.3], ang:-.7097, door:[0,3], foot:circle(0,0,3.2,12), build(k) {
  // rundes Becken mit Girlanden und Rosetten auf flacher Stufe, Obelisk mit Kugel (Foto Residenzschloss 539)
  const S=0xa89a84,S2=0x978671,hi=k.hi,g=hi?64:18;k.set(0x746a62,T.ASHLAR,14,5);k.lathe(0,0,[[5.6,-.9],[5.6,.1],[5.5,.16],[3.9,.18]],g);
  k.set(S,T.ASHLAR,22,14);k.lathe(0,0,[[4.0,.16],[4.0,.34],[3.92,.4],[3.8,.46],[3.8,1.2]],g);k.set(0x86695a);k.lathe(0,0,[[3.8,1.2],[3.86,1.24],[4.0,1.3],[4.04,1.38],[4.04,1.5],[3.98,1.55],[3.5,1.56],[3.46,1.5],[3.46,.6]],g);k.set(0x3f5a5c,T.CURTAIN,250,250);k.lathe(0,0,[[3.5,1.28],[0,1.28]],g);
  if(hi)for(let i=0;i<14;i++){k.push().rotY(i*2*PI/14);k.set(0xa59581);k.push().move(3.8,.86,0).scale(.35,1,1);k.ball(0,0,0,.2,10);k.ball(.18,0,0,.09,8);k.pop();for(let j=0;j<6;j++){const a=.09+j*.045,y=.98-.2*sin((j+.5)/6*PI);k.push().move(cos(a)*3.81,y,sin(a)*3.81);k.ball(0,0,0,.055+.03*sin((j+.5)/6*PI),6);k.pop();}k.pop();}
  k.push().scale(.82,.85,.82);
  k.set(S2,T.ASHLAR,10,5);k.box(-.95,.3,-.95,.95,2.2,.95);k.set(S);k.box(-1.08,2.2,-1.08,1.08,2.32,1.08);k.box(-1.15,2.32,-1.15,1.15,2.48,1.15);k.box(-.78,2.48,-.78,.78,3.4,.78);k.box(-.9,3.4,-.9,.9,3.5,.9);k.box(-.98,3.5,-.98,.98,3.64,.98);k.set(S2);k.loft(rect(-.6,-.6,.6,.6),3.64,rect(-.55,-.55,.55,.55),4.1);k.loft(rect(-.5,-.5,.5,.5),4.1,rect(-.27,-.27,.27,.27),10.1);k.set(S);k.box(-.34,10.1,-.34,.34,10.25,.34);k.ball(0,10.52,0,.29,16);
  if(hi){for(let i=0;i<4;i++){k.push().rotY(i*PI/2);for(let j=0;j<3;j++){k.set(0x84665a);k.box(-.2+j*.02,4.7+j*1.5,.3,.2-j*.02,5.5+j*1.5,.485-j*.055,'z');}k.pop();}for(let s=0;s<4;s++){k.push().rotY(s*PI/2);k.set(0x7d4a3c);k.box(-1.2,1.3,1.0,1.2,1.62,1.36);for(let i=0;i<13;i++){const u=-1.1+i*.183,q=(i*7+s*5)%11;k.set([0x4f7038,0x5d7f40][i%2],T.LEAF);k.push().move(u,1.66+q*.006,1.2+(q%3-1)*.06).scale(1,.8,1.1);k.ball(0,0,0,.15,6);k.pop();if(q%4<3){k.set([0xb23a36,0xc65a78,0xb23a36,0xd8b23c][(q+s)%4]);for(const[a,b]of[[-.05,.1],[.06,.04]])k.ball(u+a,1.78+q*.006,1.22+b,.045,5);}}k.pop();}}
  k.pop();
  k.set(0x5a5148,T.BRONZE);for(let i=0;i<4;i++){k.push().rotY(i*PI/2);k.rod([.75,1.8,0],[1.9,2.0,0],.045,8);k.pop();}k.set(0xcfe0e4);for(let i=0;i<4;i++){k.push().rotY(i*PI/2);let p=[1.9,2.0,0];for(let j=1;j<6;j++){const q=[1.9+j*.13,2.0-.028*j*j,0];k.rod(p,q,.022,5);p=q;}k.pop();}
  const schirm=(x,z,r,y,c)=>{k.push().move(x,0,z);k.set(0xb9bcbd);k.rod([0,-1,0],[0,y+.75,0],.05,8);k.set(c);const P=circle(0,0,r,8,PI/8);k.pyramid(P,y,0,0,.75);for(const[a,b]of P.map((p,i)=>[p,P[(i+1)%8]])){k.quad([a[0],y-.22,a[1]],[b[0],y-.22,b[1]],[b[0],y,b[1]],[a[0],y,a[1]]);k.quad([b[0],y-.22,b[1]],[a[0],y-.22,a[1]],[a[0],y,a[1]],[b[0],y,b[1]]);k.face([[a[0],y,a[1]],[0,y+.72,0],[b[0],y,b[1]]]);k.face([[b[0],y,b[1]],[0,y+.72,0],[a[0],y,a[1]]]);}k.set(0x8a8d8f);k.box(-.45,-.5,-.45,.45,.09,.45);k.pop();};
  for(const[x,z]of[[21,13],[15,16]])schirm(x,z,2.5,2.75,0xf2efe8);
  // Marktstände mit gelben Markisen
  for(const[x,z,a]of[[-3,-14,.2],[5,-19,.2],[-6,15,-.15]]){k.push().move(x,0,z).rotY(a);k.set(0x7d6a55);for(const p of[[-2.4,-1.2],[2.4,-1.2],[-2.4,1.2],[2.4,1.2]])k.rod([p[0],-.8,p[1]],[p[0],2.3,p[1]],.04,5);k.set(0xe2b32c);const y=2.3;for(const s of[1,-1]){const q=[[-2.8,y,s*1.7],[2.8,y,s*1.7],[2.8,y+.55,0],[-2.8,y+.55,0]];k.face(q);k.face(q.slice().reverse());const v=[[-2.8,y-.25,s*1.7],[2.8,y-.25,s*1.7],[2.8,y,s*1.7],[-2.8,y,s*1.7]];k.face(v);k.face(v.slice().reverse());}k.set(0x4f7d54);k.box(-2.3,-.6,-.9,2.3,.75,.9);k.set(0x8a6a49);for(let i=0;i<8;i++)for(const s of[-.45,.45]){k.set([0xb98a4e,0x9c7440][i%2]);k.box(-2.2+i*.55,.75,s-.38,-1.7+i*.55,.95,s+.38);if(k.hi){const c=[0xc8372c,0xe59a2a,0x5f8f3a,0xe3c63a,0x8c3a6d,0xd9707e,0xf0ead8,0x7aa648][(i*3+(s>0?1:5))%8];k.set(c);for(let j=0;j<7;j++)k.ball(-2.1+i*.55+(j%3)*.16,1,s-.22+floor(j/3)*.2,.095,5);}}k.pop();}
}};
// Paket wahrzeichen2 eingebaut
