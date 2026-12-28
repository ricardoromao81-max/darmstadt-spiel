// Wahrzeichen Teil A: die grossen zehn. Lokale Koordinaten: Drehung ang um Mittelpunkt c, Boden y=0.
import { T, Kit, offsetPoly, circle, rect } from './landmarks_kit.js';
const { sin, cos, PI, max, min, abs, floor, hypot } = Math;
const RED = 0xa06a56, REDL = 0xb07d68, SLATE = 0x474b52, COPPER = 0x6f9f8c, GOLD = 0xe0a53a;

export const A = {};

// Weltkoordinaten der beiden Brunnen auf dem Luisenplatz (OSM)
export const BRUNNEN = [[7.9,38.7],[-9.8,-42.5]];
A.ludwigsmonument = { ids:['fcff8516-2e10-4908-aa0f-fc0eb3e0aa89'], c:[-1.1,-3.8], ang:.2099, door:[-6.6,0], foot:rect(-6,-6,6,6), build(k) {
  const S=0xbb8462,L=0xc49272,PAT=0x7db09a,hi=k.hi; const prof=(r,y,P)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];k.loft(rect(-r-a[0],-r-a[0],r+a[0],r+a[0]),y+a[1],rect(-r-b[0],-r-b[0],r+b[0],r+b[0]),y+b[1]);}};
  k.set(0x9a7a6c,T.ASHLAR,14,3); for(let i=0;i<4;i++)k.box(-6+i*.5,i*.22,-6+i*.5,6-i*.5,(i+1)*.22,6-i*.5,'y');
  // Sockel mit Profilen, Inschriftfeldern und Tür
  k.set(S,T.ASHLAR,15,6); k.box(-3.75,.88,-3.75,3.75,1.75,3.75,'y'); k.set(L); prof(3.1,1.75,[[.65,0],[.6,.12],[.42,.2],[.36,.34],[.2,.42],[.12,.6],[0,.68]]);
  const P=rect(-3.1,-3.1,3.1,3.1);
  k.walls(P,(w,i)=>{const door=i===1;k.set(S,T.ASHLAR,15,6);k.facade(w,2.4,7.1,door?[{y:2.45,h:2.9,w:1.45,us:[w/2],fill:[0x3f3428],d:.35,fr:{c:L,w:.26,t:.12},sill:0}]:[]);k.set(L);if(!door){for(const q of[[.6,2.9,w-.6,3.02],[.6,6.25,w-.6,6.37],[.6,3.02,.72,6.25],[w-.72,3.02,w-.6,6.25]])k.box(q[0],q[1],0,q[2],q[3],.08,'z');}});
  if(hi)for(const [a,q] of[[-PI/2,'LUDEWIG I.'],[PI/2,'LUDEWIG I.']]){k.push().rotY(a);k.sign(q,0,5.0,3.13,.62,{color:'#c9a066'});k.pop();}
  k.set(L); prof(3.1,7.0,[[0,0],[.12,.05],[.16,.2],[.4,.36],[.46,.42],[.62,.46],[.62,.68],[.72,.8],[.72,.88],[.1,.98]]); k.flat(rect(-3.2,-3.2,3.2,3.2),7.98); k.box(-2.95,7.9,-2.95,2.95,8.35,2.95,'y');
  // Säulenbasis (attisch), 20 Kanneluren, Echinus mit Eierstab
  const tor=(r,y,h,b)=>Array.from({length:7},(_,i)=>{const a=-PI/2+PI*i/6;return [r+cos(a)*b,y+h/2+sin(a)*h/2];}); const sg=hi?56:22;
  k.lathe(0,0,[[2.55,8.35],...tor(2.6,8.35,.42,.3),[2.55,8.8],[2.42,8.95],[2.45,9.05],...tor(2.42,9.05,.28,.18),[2.36,9.42]],sg);
  k.set(S); k.lathe(0,0,[[2.36,9.42],[2.33,15],[2.24,21],[2.08,27.7]],hi?200:160,{rib:a=>1-.05*Math.pow(abs(cos(a*10)),.8),rillen:1}); // einfache Fassung: der Kit halbiert, also vier Ecken je Riefe
  k.set(L); k.lathe(0,0,[[2.08,27.7],[2.24,27.78],[2.24,27.95],[2.1,28.02],[2.1,28.4],[2.2,28.45],[2.26,28.6]],sg);
  k.lathe(0,0,[[2.2,28.6],[2.45,28.8],[2.68,29.1],[2.74,29.35],[2.66,29.5]],hi?192:sg,{rib:hi?a=>1+.035*Math.pow(abs(sin(a*12)),.6):undefined});
  k.box(-2.75,29.5,-2.75,2.75,29.7,2.75,'');k.box(-2.95,29.7,-2.95,2.95,30.05,2.95,'');
  // Gitter mit Rautenfüllung und Strahlern an den Ecken
  k.set(0x2e2a28); const R=2.75; for(const y of hi?[30.2,31.0,31.12]:[31.1])for(const [a,b] of Kit.edges(rect(-R,-R,R,R)))k.rod([a[0],y,a[1]],[b[0],y,b[1]],.03,5);
  if(hi)for(const [a,b] of Kit.edges(rect(-R,-R,R,R))){const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];for(let i=0;i<6;i++){const q=p(i/6),r=p((i+1)/6),m=p((i+.5)/6);k.rod([q[0],30.05,q[1]],[q[0],31.3,q[1]],i?.025:.045,5);k.rod([q[0],30.2,q[1]],[r[0],31,r[1]],.014,4);k.rod([q[0],31,q[1]],[r[0],30.2,r[1]],.014,4);k.push().move(m[0],30.6,m[1]);k.ball(0,0,0,.06,6);k.pop();}
    const d=Math.sign(a[0]),e=Math.sign(a[1]);for(const y of[31.0,29.9]){k.rod([a[0],y,a[1]],[a[0]+d*.75,y+.35,a[1]+e*.75],.035,5);k.push().move(a[0]+d*.8,y+.42,a[1]+e*.8).rotY(Math.atan2(-d,-e)).rotX(.6);k.box(-.17,-.12,-.1,.17,.12,.13);k.pop();}}
  k.set(S,T.ASHLAR,13,6); k.lathe(0,0,[[1.5,30.05],[1.5,33.0]],sg); k.set(L); k.lathe(0,0,[[1.5,33],[1.6,33.06],[1.66,33.2]],sg);
  // Kuppelsockel und Standbild, grün patiniert: Uniform, Mantel über der linken Schulter, Schriftrolle in der rechten Hand
  k.set(PAT,T.BRONZE,1); k.lathe(0,0,[[1.72,33.2],[1.78,33.3],[1.7,33.42],[1.5,33.5],[1.38,33.75],[1.18,34.1],[1.12,34.25],[1.0,34.32],[0,34.32]],sg);
  if (k.bronze) {
    k.bronze(k.push().move(0,34.31,0).rotY(-PI/2).scale(.91,.91,.91)); k.pop();
  } else {
    k.figure(0,34.3,0,5.3,-PI/2,{ludwig:1,hair:1,armR:[[-.27,1.15,-.03],[-.25,.92,.07]],armL:[[.31,1.17,-.02],[.17,1.08,.17]]});
    k.push().rotY(-PI/2);k.rod([-.74,36.55,.1],[-.72,36.98,.62],.1,10);k.pop();
  }
  // Die beiden Brunnen (Nord und Süd): achteckig wirkendes Steinbecken, flache dunkle Schale, Fontäne
  for(const [wx,wz] of BRUNNEN){const dx=wx+1.1,dz=wz+3.8,c=cos(.2099),q=sin(.2099);k.push().move(dx*c-dz*q,0,dx*q+dz*c);const g=hi?56:18,ST=0x96796a;
    k.set(ST,T.ASHLAR,12,4);k.lathe(0,0,[[6.5,-.9],[6.5,.12],[6.0,.14],[6.0,.36],[5.92,.42]],g);k.set(0xa58878);k.lathe(0,0,[[5.92,.42],[5.98,.5],[6.06,.56],[6.06,.68],[5.98,.74],[5.42,.76],[5.36,.7],[5.36,.3]],g);
    k.set(0x38504e,T.CURTAIN,250,250);k.lathe(0,0,[[5.4,.56],[0,.56]],g);
    k.set(ST);k.lathe(0,0,[[2.45,.3],[2.45,.66],[2.3,.74],[1.75,.8],[1.45,.95],[1.32,1.2],[1.28,1.5],[1.36,1.72],[1.5,1.82]],hi?40:14);
    k.set(0x4c4a46,T.BRONZE);k.lathe(0,0,[[1.35,1.75],[1.9,1.86],[2.6,2.08],[3.15,2.36],[3.42,2.6],[3.5,2.72],[3.46,2.78],[3.36,2.74],[3.2,2.62]],g);k.set(0x5a7672,T.CURTAIN,250,250);k.lathe(0,0,[[3.3,2.68],[0,2.68]],g);
    k.set(0xe4edf0);if(hi){for(let i=0;i<9;i++){const a=i*2.4,r=.05+.045*i,h=1.9-.13*i;let p=[cos(a)*.03,2.7,sin(a)*.03];for(let j=1;j<=7;j++){const t=j/7,n=[cos(a)*(.03+r*t),2.7+h*4*t*(1-t*.98)*(1)*.98,sin(a)*(.03+r*t)];k.rod(p,n,.05*(1.15-t*.4),5);p=n;}}for(let i=0;i<96;i++){const a=i/96*2*PI+((i*37)%11-5)*.004,d=.05+((i*53)%7)*.018,e=((i*29)%5)*.22;let p=[cos(a)*3.49,2.74,sin(a)*3.49];for(const [t,y] of [[.45,2.3],[.78,1.45],[1,.56+e]]){const n=[cos(a)*(3.49+d*t),y,sin(a)*(3.49+d*t)];if(n[1]<p[1])k.rod(p,n,.005+.003*(i%3),3);p=n;}}}else{ for(let i=0;i<6;i++){const a=i*2.4,r=.1+.06*i,h=1.9-.16*i;let p=[cos(a)*.03,2.7,sin(a)*.03];for(let j=1;j<=4;j++){const t=j/4,n=[cos(a)*(.03+r*t),2.7+h*3.92*t*(1-t*.98),sin(a)*(.03+r*t)];k.rod(p,n,.09*(1.15-t*.4),4);p=n;}}
      for(let i=0;i<30;i++){const a=i/30*2*PI+((i*7)%5-2)*.03,d=.07+((i*5)%4)*.03;k.rod([cos(a)*3.49,2.74,sin(a)*3.49],[cos(a)*(3.49+d*.6),1.9,sin(a)*(3.49+d*.6)],.055,3);k.rod([cos(a)*(3.49+d*.6),1.9,sin(a)*(3.49+d*.6)],[cos(a)*(3.49+d),.56+((i*3)%4)*.12,sin(a)*(3.49+d)],.055,3);} }
    k.pop();}
}};

A.hochzeitsturm = { ids:['5c9d775d-8f1c-4a38-a3c8-5979caab800a'], c:[1157.20,-475.89], ang:.2447, door:[-6.4,0], foot:rect(-4,-7.45,4.3,6.3), build(k) { k.push().move(0,k.base?178.04-k.base:0,0);
  // Grundriss nach LoD2 (rund 6 mal 12,4 m), Höhen nach DOM1 und Stadtmodell, Aussehen nach Fotos: heller Sockel, Ziegelschaft, zwei um die Südwestecke laufende Fensterbänder, fünf dunkel glasierte Bögen mit Kupfertonnen
  const X=2.97,Z=6.2,BR=0x5b4237,DK=0x33292c,TAN=0xa39373,CU=0x79bfa3,SO=8,F0=33.1,hi=k.hi;
  const wW=[[-X,-Z],[-X,Z]],wS=[[-X,Z],[X,Z]],wE=[[X,Z],[X,-Z]],wN=[[X,-Z],[-X,-Z]];
  const win=(u,y,w,h,z,c=3,r=4)=>{k.set(0xece8dc,T.WIN,c,r,floor(k.rnd()*255));k.quad([u-w/2,y,z],[u+w/2,y,z],[u+w/2,y+h,z],[u-w/2,y+h,z],[[0,0],[1,0],[1,1],[0,1]]);};
  const small=(u,y,n=1,b=.5,h=.8)=>{for(let i=0;i<n;i++){const q=u+(i-(n-1)/2)*(b+.35);k.set(0xbcae8f);k.box(q-b/2-.07,y-.1,0,q+b/2+.07,y,.1,'z');win(q,y,b,h,.03,2,3);}};
  const base=[[-X-1,-Z-1.25],[-X-1,Z+.12],[X+1.3,Z+.12],[X+1.3,-Z-1.25]]; k.set(0xe2dccd);
  k.walls(base,(w,i,a,b)=>{const west=a[0]<-X&&b[0]<-X,sued=a[1]>Z&&b[1]>Z,nord=a[1]<-Z&&b[1]<-Z;k.set(0xe2dccd);k.facade(w,-1.2,SO-.55,[]);k.set(0xd3ccbb);k.box(-.06,SO-.75,0,w+.06,SO-.55,.08,'z');if(sued)small(2.6,5.75,2,.45,.7);if(nord)small(3.6,5.5,1,.9,1.2);
    if(west){const u=w/2-.05,B=(a,y0,b,y1,z0,z1,f='yz')=>k.box(u+a,y0,z0,u+b,y1,z1,f),P=0xdedacf; // Eingang nach Fotos: vortretendes Mittelfeld, goldfarben gerahmtes Portal in zwei Stufen, gestaffelte Wangen, acht Stufen (Tiefe und Höhe nach DGM1)
      k.set(P);B(-4.25,-1.2,-2.65,SO-.62,0,.3);B(2.65,-1.2,4.25,SO-.62,0,.3);B(-2.65,5.5,2.65,SO-.62,0,.3);B(-3.95,6.72,3.95,6.84,.3,.4);for(const s of[-1,1])B(min(s*3.95,s*3.83),2,max(s*3.95,s*3.83),6.72,.3,.4,'z');
      for(const s of[-1,1]){const q=(a,b,...r)=>B(min(s*a,s*b),-1.2,max(s*a,s*b),...r,'y');q(4.25,7.75,4.2,-.3,.75);q(5.1,8.3,2.05,-.2,1.35);q(3.2,5.1,1.45,0,2.25);}
      const G=0x9c8350;for(const s of[-1,1])for(const [a,b,z]of[[1.95,2.65,.26],[1.3,1.95,.1]]){k.set(G,T.KACHEL,10,0,22);B(min(s*a,s*b),1.3,max(s*a,s*b),a>1.5?5.5:5,-.6,z,'z');k.set(0x6d5a36);B(s*a-.03,1.3,s*a+.03,a>1.5?5.5:5,-.1,z+.02,'z');}k.set(G,T.KACHEL,10,0,22);B(-2.65,5,2.65,5.5,-.6,.26,'yz');B(-1.95,4.55,1.95,5,-.6,.1,'yz');
      // Tür aus dunklem Metall mit Nietenraster
      k.set(0x232c33);k.quad([u-1.3,1.4,.03],[u+1.3,1.4,.03],[u+1.3,4.55,.03],[u-1.3,4.55,.03]);k.set(0x4d5a62);for(const x of[-1.26,-.62,0,.62,1.26])B(x-.04,1.4,x+.04,4.55,.03,.08,'z');for(const y of[1.45,2.2,3,3.8,4.47])B(-1.3,y-.035,1.3,y+.035,.03,.08,'z');if(hi&&!k.lite){k.set(0xb3924e,T.GOLD);for(let i=0;i<5;i++)for(const y of[1.8,2.6,3.4,4.15])k.quad([u-1.05+i*.525-.05,y-.05,.085],[u-1.05+i*.525+.05,y-.05,.085],[u-1.05+i*.525+.05,y+.05,.085],[u-1.05+i*.525-.05,y+.05,.085]);}
      k.set(0x7d7a74);for(let j=0;j<8;j++)k.box(u-3.2,j?-.12+j*.19:-1,0,u+3.2,-.12+(j+1)*.19,2.15-j*.27,'yz');}}); k.set(0xddd6c6);k.flat(base,SO-.55); k.set(CU);k.loft(offsetPoly(rect(-X,-Z,X,Z),.45),SO-.5,offsetPoly(rect(-X,-Z,X,Z),.16),SO+.04);
  // Schaft: unten etwas breiter, Absatz mit Kupferabdeckung
  k.set(BR,T.BRICK);const low=offsetPoly(rect(-X,-Z,X,Z),.16);k.prism(low,SO,18.75,false);k.set(CU);k.loft(offsetPoly(low,.08),18.7,rect(-X,-Z,X,Z),19.05);k.set(BR,T.BRICK);k.prism(rect(-X,-Z,X,Z),18.75,F0,false);
  // Relief von Heinrich Jobst: vier Tugenden über den Wappen
  k.wall(...wW,w=>{const u=5.65,H=3.35,y0=SO+.1,z=.3;k.set(TAN,T.ASHLAR,24,10);k.box(u-H,y0,0,u+H,SO+4.9,z,'z');k.set(CU);k.box(u-H-.15,SO+4.9,0,u+H+.15,SO+5.04,.62,'z');k.set(0xa08f6c);k.box(u-H,SO+4.5,0,u+H,SO+4.9,.5,'z');for(const s of[-1,1])k.box(u+s*(H-.2)-.2,y0,0,u+s*(H-.2)+.2,SO+4.5,.44,'z');k.box(u-H,y0+1.75,0,u+H,y0+1.95,.52,'z');
    for(let j=0;j<4;j++){const q=u-2.35+j*1.567;k.set(0x92805b);k.box(q-.55,y0+1.95,.3,q+.55,SO+4.4,.36,'z');k.set(0xa8946b);k.figure(q,y0+1.95,.42,2.35,0,{robe:1});}
    for(const s of[-1,1]){k.set(0x92805b);k.shape([[-.62,1.45],[.62,1.45],[.62,.55],[.4,.2],[0,0],[-.4,.2],[-.62,.55]].map(q=>[u+s*1.5+q[0],y0+.12+q[1]]).reverse(),.3,.42);k.set(0xa8946b,T.LEAF);k.box(u+s*1.5-1.1,y0+.05,.3,u+s*1.5+1.1,y0+.22,.4,'z');}});
  // Fensterbänder
  const band=(y,lw,ls)=>{const h=1.75;const seg=(w,a,b,us)=>{k.set(TAN,T.ASHLAR,18,20);k.box(a,y,0,b,y+h,.16,'z');k.set(0xbcae8f);k.box(a-.1,y-.22,0,b+.05,y,.34,'z');k.box(a-.1,y+h,0,b+.05,y+h+.2,.36,'z');k.box(a-.2,y+h+.2,0,b+.1,y+h+.34,.52,'z');k.set(CU);k.box(a-.25,y+h+.34,0,b+.14,y+h+.42,.58,'z');for(const u of us){if(hi){k.set(0xe9e4d6);k.box(u-.56,y+.2,.1,u+.56,y+1.55,.2,'z');}win(u,y+.27,.94,1.2,hi?.21:.18);k.set(0xa08f6c);if(hi)for(const s of[-1,1])k.box(u+s*.8-.1,y,.16,u+s*.8+.1,y+h,.24,'z');}};
    k.wall(...wW,w=>seg(w,w-lw,w+.16,[0,1,2,3].map(i=>w-1.55-i*1.6)));k.wall(...wS,w=>seg(w,-.16,ls,[2.2])); k.wall(...wE,w=>seg(w,4.6,w+.1,[5.9,7.5,9.1,10.7])); }; band(19.35,8.7,4.25);band(26.75,8.7,4.3);
  // Südseite: Sonnenuhr und kleine Fenster
  k.wall(...wS,w=>{const u=2.25,z=.24;k.set(0xffffff,T.DIAL);k.quad([u-1.6,16.2,z],[u+1.6,16.2,z],[u+1.6,19.2,z],[u-1.6,19.2,z],[[0,0],[1,0],[1,1],[0,1]]);k.set(0x5a4a3a);k.box(u-1.66,14.7,0,u+1.66,19.2,.22,'z');k.set(TAN);k.rod([u,18.2,z],[u,17.6,.95],.025,5);win(u,14.85,.95,1.25,.24,3,4);k.set(CU);k.box(u-1.75,14.55,0,u+1.75,14.68,.34,'z');k.set(0xbcae8f);k.box(4.2,21.2,0,w+.1,21.4,.34,'z');k.set(CU);k.box(4.2,21.4,0,w+.14,21.48,.44,'z');k.push().move(0,0,.17);small(4.45,13.65,2);small(4.45,11.35,2);small(2.1,9.75,2);small(4.45,8.5,2);k.pop();small(2.2,24.4,1,.7,1.1);});
  k.wall(...wE,w=>{for(let i=0;i<5;i++)small(3.6,20.9+i*2.4,2,.42,1);k.push().move(0,0,.17);for(let i=0;i<4;i++)small(3.4,10.4+i*2.2,2,.42,.9);k.pop();}); k.wall(...wN,w=>{for(const x of[1.6,3.1,4.6])small(x,27.85,1,1,1.15);k.set(0xd8cfba);k.box(.8,20.6,0,3.6,21.7,.1,'z');k.push().move(0,0,.1);small(2.1,20.7,2,.7,.9);k.pop();k.push().move(0,0,.17);small(2.2,16.1,3,.5,.8);k.set(0xbcae8f);k.box(1.3,14.2,0,3.1,15.4,.08,'z');small(2.2,11.5,1,1.45,2.6);k.pop();});
  // fünf Finger
  const e=[-Z,-.6*Z,-.2*Z,.2*Z,.6*Z,Z],H=[40.6,44.4,48.25,44.4,40.6],N=hi?16:7;
  const arc=(zm,r,top,y0)=>{const p=[[zm-r,y0]];for(let i=0;i<=N;i++){const a=PI-PI*i/N;p.push([zm+cos(a)*r,top-r+sin(a)*r]);}p.push([zm+r,y0]);return p;};
  for(let i=0;i<5;i++){ const z0=e[i],z1=e[i+1],zm=(z0+z1)/2,r=(z1-z0)/2,top=H[i];
    const barrel=(xa,xb,rr,y0,c)=>{const P=arc(zm,rr,top+rr-r,y0);k.set(...c);const ids=[];for(let j=0;j<P.length;j++){const a=j===0?PI:j===P.length-1?0:PI-PI*(j-1)/N;const nn=k.tn([0,sin(a),cos(a)]);for(const x of[xa,xb])ids.push(k.vtx(k.tp([x,P[j][1],P[j][0]]),nn,x+9,P[j][1]+cos(a)));}for(let j=0;j<P.length-1;j++){const a=j*2;k.ix.push(a+ids[0],a+ids[0]+3,a+ids[0]+1,a+ids[0],a+ids[0]+2,a+ids[0]+3);}};
    for(const s of[-1,1]){const a=s*(X-.62),b=s*(X+.06);barrel(min(a,b),max(a,b),r,F0,[DK,T.BRICKG]);} barrel(-X+.6,X-.6,r+.05,36.2,[CU,T.SEAM]);
    if(hi)for(let j=0;j<4;j++){const x=-X+.75+j*1.49;k.set(0x86c9ae,T.SEAM);const P=arc(zm,r+.09,top+.09,top-r-.4);for(let q=0;q<P.length-1;q++){const A2=P[q],B2=P[q+1];k.quad([x-.05,A2[1],A2[0]],[x-.05,B2[1],B2[0]],[x+.05,B2[1],B2[0]],[x+.05,A2[1],A2[0]]);}}
    for(const [a,b] of[wW,wE])k.wall(a,b,w=>{const u=b===wW[1]?zm+Z:Z-zm;const R=[r,r*.86,r*.72,r*.58],D=[.06,-.02,-.12,-.24];const Y1=F0+3.6;
      const O=R.map((q,j)=>arc(u,q,top-(r-q)*1.05,j?Y1:F0));
      for(let j=0;j<3;j++){k.set(j%2?0x4a3d3e:DK,T.BRICKG);const p=arc(u,R[j],top-(r-R[j])*1.05,F0),q=arc(u,R[j+1],top-(r-R[j+1])*1.05,F0);for(let m=0;m<p.length-1;m++){k.quad([p[m][0],p[m][1],D[j]],[q[m][0],q[m][1],D[j]],[q[m+1][0],q[m+1][1],D[j]],[p[m+1][0],p[m+1][1],D[j]]);if(hi)k.quad([q[m][0],q[m][1],D[j]],[q[m][0],q[m][1],D[j+1]],[q[m+1][0],q[m+1][1],D[j+1]],[q[m+1][0],q[m+1][1],D[j]]);}}
      const q=arc(u,R[3],top-(r-R[3])*1.05,Y1),g=hi?-.85:-.26;k.set(TAN);k.face(q.map(v=>[v[0],v[1],g]).reverse());if(hi){k.set(0xa58452);for(let m=0;m<q.length-1;m++)k.quad([q[m][0],q[m][1],D[3]],[q[m][0],q[m][1],g],[q[m+1][0],q[m+1][1],g],[q[m+1][0],q[m+1][1],D[3]]);k.set(0x6e522f);k.box(u-.32,Y1+.3,g,u+.32,top-r-.1,g+.04,'z');k.ball(u,top-r*1.05,g,.34,10);}
      const rw=R[3];k.set(CU);k.box(u-rw,Y1-.1,-.85,u+rw,Y1+.05,.02,'z');k.set(0xa07a42,T.GILD);k.quad([u-rw,F0+2.85,-.2],[u+rw,F0+2.85,-.2],[u+rw,Y1-.1,-.2],[u-rw,Y1-.1,-.2]);if(hi){k.set(0x8a6233);for(const t of[-.45,0,.45])k.box(u+t-.1,F0+2.9,-.2,u+t+.1,Y1-.15,-.08,'z');}
      k.set(0x2e2a2c);k.quad([u-rw,F0,-.24],[u+rw,F0,-.24],[u+rw,F0+2.85,-.24],[u-rw,F0+2.85,-.24]);win(u,F0+.75,rw*1.72,2.05,-.2,3,4);
      k.set(0x5b4a34);k.box(u-r*.8,F0+.28,0,u+r*.8,F0+.45,.75,'z');k.set(0xe5e0d2);if(hi){for(let m=0;m<=9;m++)k.rod([u-r*.76+m*r*.169,F0+.45,.7],[u-r*.76+m*r*.169,F0+1.3,.7],.02,4);k.box(u-r*.8,F0+1.27,.66,u+r*.8,F0+1.34,.74,'');for(const s of[-1,1])k.box(u+s*r*.8-.03,F0+1.27,0,u+s*r*.8+.03,F0+1.33,.7,'');k.set(0x5b4a34);k.ball(u,F0+.12,.12,.36,10);}});
  }
  for(const q of[wW,wE])k.wall(...q,w=>{k.set(TAN,T.ASHLAR,12,8);for(const v of e){const u=min(w-.3,max(.3,v+Z));k.box(u-.3,F0-1.15,0,u+.3,F0+.1,.1,'z');}});
  for(const q of[wS,wN])k.wall(...q,w=>{k.set(DK,T.BRICKG);k.box(0,F0,0,w,34.1,.07,'z');for(const s of[0,1])k.box(s?w-.85:0,34.1,0,s?w:.85,37.4,.08,'z');k.set(TAN);k.box(.85,34.1,0,w-.85,36.3,.05,'z');k.set(CU);k.box(.8,34.05,0,w-.8,34.17,.2,'z');k.box(.7,36.15,0,w-.7,36.3,.28,'z');for(let i=0;i<3;i++)win(w/2+(i-1)*1.4,34.4,1.0,1.45,.08);});
  // Uhr an der Nordseite (1914): goldenes Feld mit Ziffern und Zeigern
  k.wall(...wN,w=>{const u=3.3,y=32.05,r=1.85;k.set(0x5a4a3a);k.box(u-r-.1,y-r-.1,0,u+r+.1,y+r+.1,.1,'z');k.set(0xc8963a,T.GILD);k.box(u-r,y-r,.1,u+r,y+r,.16,'z');k.set(0x3a2f26);for(let i=0;i<12;i++){const a=i*PI/6,x=u+sin(a)*1.45,z=y+cos(a)*1.45;k.box(x-.09,z-.16,.16,x+.09,z+.16,.2,'z');}for(const[a,l]of[[-.62,1],[.35,1.35]])k.rod([u,y,.24],[u+sin(a)*l,y+cos(a)*l,.24],.05,4);});
  k.pop();
}};

// Buchstaben als Striche auf einem Raster von 0 bis 4, für die Inschrift am Portal
const ABC={A:'002440 1232',B:'0004 04344333 02324130 0300',C:'44041000 0040',D:'0004 04244220 2000',E:'44040040 0232',G:'44041000304222',H:'0004 4044 0242',I:'2024',J:'444110 1001',K:'0004 4402 0240',L:'040040',M:'0004224440',N:'00044044',O:'1030414334140301 0110',R:'0004 04344232 0232 2240',S:'44143003 0341 413010 1000',T:'0444 2420',U:'0401103041 4144',Ü:'0301103041 4143 1415 3435',W:'0410223044',Z:'04440040'};
A.ernst_ludwig_haus = { ids:['bef9344c-843e-4581-a4db-bb3a67fa5b97'], c:[1221.4,-405.2], ang:-.0026, sockel:[0xe9e5da, 0], door:[-.5,9], foot:[[-23.4,7],[23.5,7],[23.5,-5.9],[6.4,-5.9],[6.4,-9.6],[-6.1,-9.6],[-6.1,-5.9],[-23.4,-5.9]], build(k) {
  const DA=0x5d7069, W=0xe9e5da, X0=-23.4,X1=23.5,ZF=7,ZB=-5.9,H=7.6, u0=.15; const C=0-X0;
  k.set(W,T.PLAIN); 
  // Suedfront mit Fensterreihe, Mitte bleibt fuer das Portal offen
  // Fenster nach Fotos: oben zehn Spalten mit zwei stärkeren Pfosten, unten zwei Flügel; dazwischen Gesims und dunkles Wellenband, unten waagrechte Rillen
  const half=(a,b)=>k.wall([a,ZF],[b,ZF],w=>{ k.set(W); const n=5,m=.5,U=Array.from({length:n},(_,i)=>m+(w-2*m)*(i+.5)/n),fein=k.hi&&!k.lite;
    k.facade(w,0,5.3,[{y:3.1,h:1.35,w:2.5,us:U,cols:138,rows:4,wc:0xe4e2da,d:.3},{y:.55,h:.95,w:1.3,us:U,cols:132,rows:3,wc:0xe4e2da,d:.36}]);
    if(k.hi)for(const u of U){k.set(0xe9e7df);for(const e of fein?[-.72,.72]:[])k.box(u+e-.035,3.1,-.3,u+e+.035,4.45,-.25,'z');k.box(u-.04,.55,-.36,u+.04,1.5,-.31,'z');k.set(0x3f3a38);k.box(u-1.32,3.04,-.02,u+1.32,3.1,.07,'z');}
    k.set(W);k.box(0,5.05,0,w,5.27,.3,'z');k.set(0x33373a);k.box(-.02,5.27,0,w+.02,5.41,.5,'z');k.set(W);k.box(0,2.45,0,w,2.62,.1,'z');k.set(0x4a3c3a);k.box(0,2.17,0,w,2.24,.07,'z');
    if(fein){for(let x=0;x<w-.2;x+=.42)k.quad([x,2.17,.071],[x+.21,2.11,.071],[x+.42,2.17,.071],[x+.21,2.2,.071]);k.set(0xbdb7aa);const G=[0,...U.flatMap(u=>[u-.65,u+.65]),w];for(const y of[.64,.76,.88])for(let i=0;i<G.length;i+=2)k.quad([G[i],y,.012],[G[i+1],y,.012],[G[i+1],y+.035,.012],[G[i],y+.035,.012]);
      k.set(W); // flache Wandpfeiler mit rundem Abschluss zwischen den Fenstern
      for(let i=0;i<n-1;i++){const u=(U[i]+U[i+1])/2,H=[[u-.42,2.62],[u+.42,2.62]];for(let j=0;j<=8;j++){const t=PI*j/8;H.push([u+cos(t)*.42,4.35+sin(t)*.42]);}k.shape(H,0,.05);} } });
  half(X0,-4.6); half(4.9,X1);
  // Querschnitt quer zum Haus nach DOM1 (Mittel über die ganze Länge), Teilung und Ecken nach Luftbild 2025. Höhen über 177,37 m NHN
  const VO=4.4,VE=3.75,TR=5.25,GO=-1.3,GU=-3.4,E0=-17.6,E1=17.4, prof=[[7,5.4],[VE,7.25],[VE,10.55],[GO,9.45],[GU,6.72],[ZB,6.25],[ZB,5.4]], GI=[[VE,5.4],[VE,10.88],[1.4,10.88],[.3,10.7],[-.8,10.25],[-1.9,9.45],[-3.1,8.35],[-4.4,7.1],[ZB,5.75],[ZB,5.4]]; // Giebelscheibe über dem Dach: vorn gerade, nach Norden geschwungen (Foto von Westen)
  k.wall([X1,ZF],[X1,ZB],w=>{k.set(W);k.facade(w,0,5.4,[{y:2.6,h:2,w:1.4,us:[w*.35,w*.65],cols:2,rows:3,d:.25}]);k.shape(GI.map(q=>[ZF-q[0],q[1]]).reverse(),-.35,0);k.set(0x33373a);for(let i=1;i<8;i++){const a=GI[i],b=GI[i+1];k.rod([ZF-a[0],a[1],-.17],[ZF-b[0],b[1],-.17],.13,4);}});
  k.wall([X0,ZB],[X0,ZF],w=>{k.set(W);k.facade(w,0,5.4,[{y:2.6,h:2,w:1.4,us:[w*.35,w*.65],cols:2,rows:3,d:.25}]);k.shape(GI.map(q=>[q[0]-ZB,q[1]]),-.35,0);k.set(0x33373a);for(let i=1;i<8;i++){const a=GI[i],b=GI[i+1];k.rod([a[0]-ZB,a[1],-.17],[b[0]-ZB,b[1],-.17],.13,4);}});
  k.wall([X1,ZB],[X0,ZB],w=>{k.set(W);k.facade(w,0,6.3,[{y:3.35,h:1.75,w:1.35,step:4,cols:3,rows:4,d:.42}]);if(k.hi&&!k.lite){k.set(0xc9c4b8);for(const y of[2.75,2.95,3.15])k.quad([0,y,.012],[w,y,.012],[w,y+.05,.012],[0,y+.05,.012]);}});
  k.walls(rect(-4.8,-9.6,4.6,3),(w,i,a,b)=>{const west=a[0]<-4&&b[0]<-4;k.set(W);k.facade(w,0,9.45,west?[{y:6.6,h:2.3,w:2.7,us:[3],cols:4,rows:2,wc:0xb9b6a8,d:.14}]:[{y:6.6,h:2.3,w:1.5,us:a[1]<-9&&b[1]<-9?[w*.22,w*.5,w*.78]:[2.2],cols:2,rows:2,wc:0xb9b6a8,d:.14}]);if(west&&k.hi)for(const u of[1,5]){k.set(0xdedace,T.RELIEF,3);k.quad([u-.62,8.35,.03],[u+.62,8.35,.03],[u+.62,9.2,.03],[u-.62,9.2,.03]);k.quad([u-.62,7.75,.03],[u+.62,7.75,.03],[u+.62,8.2,.03],[u-.62,8.2,.03]);}});k.wall([-6.1,-9.6],[-6.1,-5.9],w=>{k.set(0xe4e2da);k.box(.95,4.45,0,2.95,5.2,.05,'z');for(const u of[1.45,2.45]){k.set(0xe4e2da,T.WIN,4,3,7);k.quad([u-.43,4.52,.055],[u+.43,4.52,.055],[u+.43,5.13,.055],[u-.43,5.13,.055],[[0,0],[1,0],[1,1],[0,1]]);}}); k.set(W);k.box(4.6,-1,-9.6,6.4,6.05,-5.9,'yY');k.box(-6.1,-1,-9.6,-4.8,6.05,-5.9,'yY');k.set(DA,T.SEAM);k.box(4.6,6.05,-9.75,6.55,6.2,-5.9);k.box(-6.25,6.05,-9.75,-4.8,6.2,-5.9); k.roof(-4.8,-9.7,4.6,4.2,9.48,1.27,{ov:.12,hip:1});
  for(const s of[X0,X1])k.box(s<0?s-.35:s-.02,5.27,GU,s<0?s+.02:s+.35,5.41,7.5,'zy');
  if(k.hi){k.set(0xb9b3a6);for(const y of[9.75,9.95,10.15])k.quad([X0,y,VE+.012],[E0,y,VE+.012],[E0,y+.05,VE+.012],[X0,y+.05,VE+.012]);
    // Tafel mit dem Namen des Hauses an der Atelierwand (Foto)
    k.set(0x8a7560);k.box(-20.6,7.75,VE,-18,8.3,VE+.05,'z');if(!k.lite){k.set(0x4a3b2e);[...'ERNST LUDWIG HAUS'].forEach((c,i)=>{const G=ABC[c],x0=-20.48+i*.142;if(G)for(const L of G.split(' '))for(let j=0;j+3<L.length;j+=2){const x=x0+L[j]*.026,y=7.86+L[j+1]*.082,X=x0+L[j+2]*.026,Y=7.86+L[j+3]*.082,l=hypot(X-x,Y-y)||1,u=(Y-y)/l*.012,v=(X-x)/l*.012,z=VE+.056;k.quad([x+u,y-v,z],[X+u,Y-v,z],[X-u,Y+v,z],[x-u,y+v,z]);}});}}
  // niedriger Vorbau, darüber die fensterlose Atelierwand mit weitem Gesims, Glasband nach Norden, an beiden Enden zurückgesetzte Ecken
  k.set(DA,T.SEAM); const pl=(a,b,v0,y0,v1,y1)=>k.quad([a,y0,v0],[b,y0,v0],[b,y1,v1],[a,y1,v1]);
  pl(X0,-4.6,7.45,5.43,VO,7.0);pl(4.9,X1,7.45,5.43,VO,7.0);pl(X0,E0,VO,7.0,VE,7.3);pl(E1,X1,VO,7.0,VE,7.3);
  k.set(W); k.quad([E0,5.4,VO],[E1,5.4,VO],[E1,10.75,VO],[E0,10.75,VO]); k.quad([X0,5.4,VE],[E0,5.4,VE],[E0,10.6,VE],[X0,10.6,VE]); k.quad([E1,5.4,VE],[X1,5.4,VE],[X1,10.6,VE],[E1,10.6,VE]); k.quad([E0,5.4,VE],[E0,5.4,VO],[E0,10.75,VO],[E0,10.75,VE]); k.quad([E1,5.4,VO],[E1,5.4,VE],[E1,10.75,VE],[E1,10.75,VO]);
  k.box(X0,10.4,VE-.35,E0,10.72,VE+.08,'y');k.box(E1,10.4,VE-.35,X1,10.72,VE+.08,'y');
  k.set(DA,T.SEAM); pl(E0,E1,TR,10.83,VE,10.55);pl(X0,X1,VE,10.55,GO,9.45); pl(X0-.5,X1+.4,GU,6.7,ZB-.45,6.25); k.set(0x4c5356); k.box(X0-.5,6.1,ZB-.5,X1+.4,6.24,ZB-.35,'z');
  k.set(0x7f9296,T.CURTAIN,5,60); for(const[a,b]of[[X0+.2,-4.9],[4.7,X1-.2]])pl(a,b,GO,9.42,GU,6.75); k.set(0x4c5356); if(!k.lite)for(const a of[-23.3,-17.7,-13.1,-8.7,-5,4.8,8.6,13.1,17.7,23.4]){k.quad([a-.1,9.5,GO],[a+.1,9.5,GO],[a+.1,6.83,GU],[a-.1,6.83,GU]);}
  k.set(0xdcd6c8); k.box(E0,10.42,VO,E1,10.54,TR-.1,'z'); k.set(0x4c5356); k.box(E0-.05,10.54,VO,E1+.05,10.8,TR+.04,'z'); if(k.hi){k.set(0xe0dccf);for(let i=0;i<(k.lite?20:34);i++){const x=E0+.5+i*(E1-E0-1)/(k.lite?19:33);k.box(x-.07,10.18,VO,x+.07,10.42,TR-.25,'z');}}
  // Portal: weiße Rundbogennische mit Inschriftenring, Goldornament auf hellem Putz, Tür im Goldgitter
  const hi=k.hi,FL=1.35,R=3.1,CY=3.05,D=2.4,PW=4.75,N=hi?32:12; /*ELH13*/k.push().move(u0,.2,ZF); const arc=(r,y0)=>{const q=[[-r,y0]];for(let i=0;i<=N;i++){const a=PI-PI*i/N;q.push([cos(a)*r,CY+sin(a)*r]);}q.push([r,y0]);return q;};
  const A0=arc(R,FL),A1=arc(R-.25,FL); k.set(W); for(const s of[-1,1]){const h=A0.filter(q=>q[0]*s>=-.001).map(q=>[q[0],q[1]]);const L=s<0?h:h.slice().reverse();const O=arc(R+.95,FL).filter(q=>q[0]*s>=-.001&&q[1]>4.95),M=s<0?O.reverse():O; k.shape([[s*PW,FL],...L,...M,[s*PW,4.95]],0,0);} k.box(-PW,-2.2,-.1,PW,FL,0,'yz'); k.set(0x5d6362,T.SEAM);{const O=arc(R+.95,4.9);for(let i=0;i<O.length-1;i++){const p=O[i],q=O[i+1];if(p[1]<4.9&&q[1]<4.9)continue;k.quad([p[0],p[1],0],[q[0],q[1],0],[q[0],q[1],-4.1],[p[0],p[1],-4.1]);}}
  k.set(0xf3f0e6);{const id=[];for(let i=0;i<A0.length;i++){const p=A0[i],q=A1[i];const a=Math.atan2(max(0,p[1]-CY),p[0]);const nn=k.tn([-cos(a),-sin(a),.1]);id.push(k.vtx(k.tp([p[0],p[1],0]),nn,i,0),k.vtx(k.tp([q[0],q[1],-D]),nn,i,1));}for(let i=0;i<A0.length-1;i++){const a=id[i*2],b=a+1,c=a+2,d=a+3;k.ix.push(a,b,c,b,d,c);}}
  k.set(0xc9bfae);k.quad([-R,FL,0],[R,FL,0],[R,FL,-D],[-R,FL,-D]); k.set(0xf1ecdd);k.shape(A1,-D,-D);
  { const q=(r,a,z)=>[cos(a)*r,CY+sin(a)*r,z]; for(let i=0;i<N;i++){const a=PI*i/N,b=PI*(i+1)/N;k.set(0xf3f0e8);k.quad(q(R,b,.1),q(R,a,.1),q(R+.8,a,.1),q(R+.8,b,.1));k.set(W);k.quad(q(R+.8,b,.16),q(R+.8,a,.16),q(R+.95,a,.16),q(R+.95,b,.16));k.quad(q(R+.95,b,.16),q(R+.95,a,.16),q(R+.95,a,0),q(R+.95,b,0));k.quad(q(R,a,.1),q(R,b,.1),q(R,b,0),q(R,a,0));}
    if(hi){for(let i=0;i<=60;i++){const a=PI*i/60;k.push().move(cos(a)*(R+.87),CY+sin(a)*(R+.87),.17);k.ball(0,0,0,.055,5);k.pop();} const ln=(t,r,h)=>{const m=t.length,K=k.lite?.022:.018;k.set(0xaaa290);for(let i=0;i<m;i++){const G=ABC[t[i]];if(!G)continue;const a=PI*.9-PI*.8*(i+.5)/m,w=h*.62;k.push().move(cos(a)*r,CY+sin(a)*r,.106).rotZ(a-PI/2);for(const L of G.split(' '))for(let j=0;j+3<L.length;j+=2){const x=(L[j]/4-.5)*w,y=L[j+1]/4*h,X=(L[j+2]/4-.5)*w,Y=L[j+3]/4*h,l=hypot(X-x,Y-y)||1,u=(Y-y)/l*K,v=(X-x)/l*K;k.quad([x+u,y-v,0],[X+u,Y-v,0],[X-u,Y+v,0],[x-u,y+v,0]);}k.pop();}};ln('SEINE WELT ZEIGE DER KÜNSTLER',R+.45,.24);ln('DIE NIEMALS WAR NOCH JEMALS SEIN WIRD',R+.12,.22);} }
  // Goldornament: drei Wolkenfelder und verstreute Scheiben
  const zg=-D+.03,GC=[0xc9912f,T.GILD]; const cloud=(L)=>{for(const [x,y,r] of L){k.set(0xb87a26,T.GILD,1);k.push().move(0,0,zg);k.face(circle(x,y,r,hi?18:8).map(q=>[q[0],q[1],0]));k.pop();}};
  for(const s of[-1,1])cloud([[s*1.75,2.0,.55],[s*2.2,2.35,.42],[s*1.65,2.75,.55],[s*2.15,3.05,.5],[s*1.65,3.4,.45],[s*2.25,1.75,.35],[s*1.5,3.75,.3]]); cloud([[-.45,4.75,.42],[.1,4.8,.46],[.5,4.72,.38],[0,4.5,.36]]);
  if(hi){k.set(0xc08a2c,T.GOLD);for(const [n,r] of[[19,2.66],[14,2.33]])for(let i=0;i<n;i++){const a=PI*(.02+.96*i/(n-1));k.push().move(cos(a)*r,CY+sin(a)*r-.12,zg+.02);k.ball(0,0,0,.115,k.lite?4:6);k.pop();}
    // helle Blüten in den Goldfeldern
    if(!k.lite)for(const [x,y] of[[1.5,1.95],[2.15,1.72],[1.72,2.45],[2.3,2.42],[1.42,2.9],[1.95,2.95],[1.7,3.5],[2.2,3.2],[-.35,4.62],[.12,4.58],[.45,4.8]])for(const s of y>4.5?[1]:[-1,1])for(let j=0;j<5;j++){const t=j*PI*.4+x*3,cx=s*x+cos(t)*.085,cy=y+sin(t)*.085;k.set(0xf1ecdd);k.push().move(0,0,zg+.012);k.face(circle(cx,cy,.082,8).map(q=>[q[0],q[1],0]));k.set(0xb87a26,T.GOLD);k.face(circle(cx,cy,.05,6).map(q=>[q[0],q[1],.006]));k.pop();}}
  k.set(W);k.box(-1.15,FL+2.55,-D,1.15,FL+2.75,-D+.35,'z');
  k.set(0xd9a63c,T.GOLD);k.box(-.85,FL,-D,-.7,FL+2.35,-D+.14,'z');k.box(.7,FL,-D,.85,FL+2.35,-D+.14,'z');k.box(-.85,FL+2.2,-D,.85,FL+2.38,-D+.14,'z');k.box(-.05,FL,-D,.05,FL+2.2,-D+.12,'z');
  for(const s of[-1,1]){k.set(0xe0b04a,T.WIN,134,13,20);k.quad([s*.375-.33,FL,-D+.08],[s*.375+.33,FL,-D+.08],[s*.375+.33,FL+2.2,-D+.08],[s*.375-.33,FL+2.2,-D+.08],[[0,0],[1,0],[1,1],[0,1]]);}
  // Viktorien (Habich) auf schlanken Stäben mit goldenem Kranz
  for(const s of[-1,1]){k.push().move(s*1.12,0,-D+.35);k.set(0x4c565c);k.lathe(0,0,[[.16,FL],[.12,FL+.12],[.045,FL+.2],[.045,3.7],[.13,3.78],[.13,3.86]],10);k.set(0x1b201f,T.STEIN,1);k.figure(0,3.84,0,1.25,0,{robe:2,armR:[[-.27,1.55,.02],[-.16,1.85,.05]],armL:[[.27,1.55,.02],[.16,1.85,.05]]});for(const e of[-1,1]){const F=[[e*.02,3.72],[e*.1,3.8],[e*.21,4.2],[e*.25,4.62],[e*.19,4.94],[e*.04,4.8]];k.shape(e>0?F:F.reverse(),-.17,-.1);}k.set(0xd8a23a,T.GOLD);if(hi){let p0=null;for(let i=0;i<=16;i++){const a=i/16*2*PI,p=[cos(a)*.24,5.32+sin(a)*.24,.05];if(p0)k.rod(p0,p,.03,5);p0=p;}}k.pop();}
  // Kolossalfiguren Mann und Weib (Habich) aus Sandstein
  for(const s of[-1,1]){const x=s*4.3;k.set(0xc9c5bb,T.STEIN,1);k.box(x-.95,-2.2,.05,x+.95,1.75,1.95);k.box(x-.86,1.75,.12,x+.86,2.2,1.86);k.set(0x75644f,T.STEIN,1);k.box(x-.8,2.2,.2,x+.8,2.42,1.8);k.set(0x8a7660,T.STEIN,1);k.figure(x,2.42,1.05,5,-s*.18,s<0?{hair:1,armR:[[-.31,1.16,.05],[.06,1.2,.2]],armL:[[.31,1.16,.05],[-.06,1.14,.21]]}:{hair:2,robe:2,armR:[[-.29,1.17,.05],[-.03,1.36,.17]],armL:[[.29,1.15,.0],[.24,.9,.08]]});
    // roh belassener Fels im Rücken der Figuren bis zur Brust, mit Absatz am inneren Arm
    k.set(0x75644f,T.STEIN,1);k.push().move(x-s*.12,0,.62);const F=hi?[[.66,2.42],[.7,3.1],[.6,3.7],[.66,4.5],[.56,5.2],[.5,5.75],[.2,5.9],[0,5.9]]:[[.66,2.42],[.6,4.5],[.5,5.8],[0,5.9]];k.scale(1,1,.62).lathe(0,0,F,hi?9:6);k.pop();}
  // Treppe: oben orange Klinker mit blauen Kanten, unten dunkle Klinkerstufen, Wangen und Laternen
  // Orangene Stufen vom Vorplatz zum Portal, unterste breiter; die dunkle Freitreppe liegt nach Laserscan und Luftbild 6 m davor am Rand des Vorplatzes
  for(let i=0;i<10;i++){const b=[3.3,2.9,2.4,2.02][i]??1.7,u=-.4+.175*i,o=u+.175,z=3.3-i*.31;k.set(0xa95f3c,T.BRICK);k.box(-b,i?u:-1,-.1,b,o,z,'yz');if(!hi)continue;k.set(0x2f3a78);
    if(i<2&&!k.lite)for(let x=-b+.02;x<b-.1;x+=.27)k.box(x,u,z-.28,x+.13,o+.006,z+.008,'yz');else for(const s of[-1,1])for(const e of k.lite?[1.45]:[1.36+(i%2)*.05,1.58+(i%2)*.05])k.box(s*e-(k.lite?.14:.06),u,z-.28,s*e+(k.lite?.14:.06),o+.006,z+.008,'yz');}
  // Dunkle Freitreppe davor: neun Stufen zu 16 cm zwischen den Wangen (DGM1, Luftbild 2025, Fotos), oben das Podest aus Kleinpflaster
  k.set(0x7d7a73,T.PAVE,1);k.box(-3,-1.6,8.1,2.5,-.91,9.62,'y');for(let i=0;i<9;i+=hi?1:3){k.set(i&1?0x43352f:0x3d302c,T.BRICK);k.box(-3,-3.4,9.6+.36*i,2.5,-1.07-.16*i,9.6+.36*(i+(hi?1:3)),'yxX');if(hi&&!k.lite){k.set(0x2c2220);k.box(-2.75,-1.11-.16*i,9.96+.36*i,2.25,-1.065-.16*i,9.985+.36*i,'yxX');}}
  for(const s of[-1,1]){k.set(0xf0ece2);{const V=[[-.05,-2.2],[-.05,FL],[1.05,FL],[1.45,FL-.1],[1.75,FL-.36],[1.95,FL-.62],[2.25,FL-.72],[2.42,FL-.84],[2.42,-2.2]];if(s>0)k.wall([3.35,0],[3.35,-1],()=>k.shape(V.map(q=>[-q[0],q[1]]).reverse(),0,-1.65));else k.wall([-1.7,0],[-1.7,-1],()=>k.shape(V.map(q=>[-q[0],q[1]]).reverse(),0,-1.65));}k.set(0xe8e6de);if(hi){const x0=s*1.95,x1=s*3.3,z=1.0,S=(a,b,c,d)=>k.rod([x0+(x1-x0)*a,FL+b,z],[x0+(x1-x0)*c,FL+d,z],.022,4);for(const e of[.02,1])S(0,e,1,e);for(let i=0;i<3;i++){const a=i/3;S(a+.02,0,a+.02,1.05);S(a+.31,0,a+.31,1.05);if(k.lite){S(a+.165,0,a+.165,1);continue;}S(a+.02,.88,a+.31,.88);S(a+.1,.12,a+.1,.88);S(a+.23,.12,a+.23,.72);S(a+.1,.12,a+.31,.12);S(a+.165,.3,a+.165,.88);S(a+.02,.5,a+.165,.5);}}
    k.set(0x6a463c,T.BRICK);k.push().move(-.25+s*2.8,0,0);k.box(-.32,-3.4,9.1,.32,-.6,9.75,'yZ');for(const e of[-1,1]){const q=[[e*.32,-3.4,9.75],[e*.32,-3.4,13.1],[e*.32,-2.05,13.1],[e*.32,-.6,9.75]];k.face(e<0?q:q.reverse());}k.quad([-.32,-.6,9.75],[-.32,-2.05,13.1],[.32,-2.05,13.1],[.32,-.6,9.75]);k.quad([-.32,-3.4,13.1],[.32,-3.4,13.1],[.32,-2.05,13.1],[-.32,-2.05,13.1]);k.pop();
    k.push().move(-.25+s*2.8,-.6,9.42);k.set(0x25282a);for(const [a,b] of[[-.16,-.16],[.16,-.16],[.16,.16],[-.16,.16]])k.rod([a,0,b],[a,2.5,b],.025,4);if(hi)k.lathe(0,0,[[.03,.3],[.14,1.2],[.03,2.1]],8);k.box(-.26,2.45,-.26,.26,2.52,.26);k.pyramid(rect(-.32,-.32,.32,.32),3.05,0,0,.2);k.set(0xf3e6c4,T.LAMP);k.box(-.17,2.52,-.17,.17,3.05,.17);k.pop();}
  k.pop();
}};

const baroque=(wall,stone)=>({
  rows:(w,step,m=0)=>[{y:1.3,h:3.1,w:1.35,step,m,arch:3,cols:2,rows:4,fr:{c:stone,w:.22,t:.1},d:.3},{y:6.9,h:3.3,w:1.35,step,m,cols:2,rows:5,ped:1,pedH:.5,fr:{c:stone,w:.2,t:.12},d:.3},{y:12.3,h:2.7,w:1.35,step,m,cols:2,rows:4,fr:{c:stone,w:.2,t:.1},d:.3}]});

A.schloss = { ids:['8ac9e79f-ce3a-49b9-9151-006c54cc3838'], c:[268.6,-46.2], ang:.2234, door:[14.5,21], foot:[[-43,-49.4],[-43.2,19.4],[72.1,19.3],[71.9,2.7],[35.8,2.6],[35.8,-3.5],[-2,-3.5],[-2.1,1.6],[-25.5,1.6],[-25.4,-49.3]], 
  // Glockenbau: im Grundrisssatz nicht enthalten, Lage nach Ortskenntnis (lokal)
  GB:{x0:26,x1:70,z0:-33,z1:-21.5}, build(k) {
  const W=0xe3d3ae,S=0xb27a5f,S2=0xa86f56; const P=this.foot; const B=baroque(W,S); const EA=17.2;
  const wing=(a,b,front)=>k.wall(a,b,w=>{ if(w<1.2){k.set(W);k.quad([0,0,0],[w,0,0],[w,EA,0],[0,EA,0]);return;}
    k.set(front?0xc9a183:W,front?T.ASHLAR:T.PLAIN,14,5); k.facade(w,0,5.6,[{...B.rows(w,front?3.55:3.7,front?.9:.4)[0]}]); k.set(S); k.box(0,5.5,0,w,5.95,.22,'z'); k.set(S,T.ASHLAR,10,5); k.box(0,0,0,w,.85,.14,'z');
    k.set(W); const r=B.rows(w,front?3.55:3.7,front?.9:.4); k.facade(w,5.6,EA,[r[1],r[2]]); k.set(S); k.box(0,11.1,0,w,11.35,.13,'z'); });
  const cor=[7.4,21.6]; // Mittelrisalit
  wing([-43.2,19.4],[cor[0],19.45],1); wing([cor[1],19.45],[72.1,19.3],1); wing([-43,-49.4],[-43.2,19.4],1); wing([72.1,19.3],[71.9,2.7],0); wing([71.9,2.7],[35.8,2.6],0); wing([35.8,2.6],[35.8,-3.5],0); wing([35.8,-3.5],[-2,-3.5],0); wing([-2,-3.5],[-2.1,1.6],0); wing([-2.1,1.6],[-25.5,1.6],0); wing([-25.5,1.6],[-25.4,-49.3],0); wing([-25.4,-49.3],[-43,-49.4],0);
  // Kolossalpilaster an den Schaufronten
  const pil=(a,b,us)=>k.wall(a,b,w=>{k.set(S2);for(const u of us(w)){k.box(u-.38,5.95,0,u+.38,15.9,.16,'z');k.box(u-.5,15.9,0,u+.5,16.4,.26,'z');k.box(u-.5,5.95,0,u+.5,6.4,.24,'z');}});
  pil([-43.2,19.4],[7.4,19.45],w=>[.5,.9+(w-1.8)*3/14,.9+(w-1.8)*7/14,.9+(w-1.8)*11/14,w-.5]); pil([21.6,19.45],[72.1,19.3],w=>[.5,.9+(w-1.8)*3/14,.9+(w-1.8)*7/14,.9+(w-1.8)*11/14,w-.5]); pil([-43,-49.4],[-43.2,19.4],w=>[.5,w*.26,w*.5,w*.74,w-.5]);
  k.set(S); k.band(P,EA-.55,EA-.25,.15); k.band(P,EA-.25,EA+.15,.35,.3);
  // Mittelrisalit mit Portal zum Marktplatz
  k.wall([cor[0],20.3],[cor[1],20.3],w=>{ k.set(0xc08a6d,T.ASHLAR,14,5); k.facade(w,0,5.6,[{y:0,h:5.1,w:3.4,us:[w/2],arch:1,fill:[0x2a241f,T.PLAIN],d:1.4,fr:{c:S,w:.4,t:.2},sill:0},]); k.set(S);k.box(0,5.5,0,w,6,.4,'z'); k.set(W); const r=B.rows(w,3,0); k.facade(w,5.6,EA,[{...r[1],n:0,us:[2.6,w/2,w-2.6],w:1.6,ped:2,arch:0},{...r[2],n:0,us:[2.6,w/2,w-2.6],w:1.6}]);
    k.set(S2); for(const u of[.6,4.6,w-4.6,w-.6]){ k.push().move(u,0,.35);k.column(0,0,0,5.5,.42);k.pop(); k.box(u-.42,6,0,u+.42,15.9,.32,'z');k.box(u-.56,15.9,0,u+.56,16.45,.42,'z'); }
    k.set(S); k.box(-.3,16.6,-1,w+.3,17.35,.6,'z'); k.shape([[-.4,17.35],[w+.4,17.35],[w/2,20.6]],-1.2,.25); k.set(W); k.shape([[1.6,17.7],[w-1.6,17.7],[w/2,20.0]],.27,.27); k.set(S); k.shape(circle(w/2,18.6,.75,14),.27,.5); for(const s of[-1,1]){k.push().move(w/2+s*1.5,18.2,.4).scale(1.3,1,.4);k.ball(0,0,0,.45,8);k.pop();}
    k.quad([0,0,0],[0,EA,0],[0,EA,-.9],[0,0,-.9]);k.quad([w,0,0],[w,EA,0],[w,EA,-.9],[w,0,-.9]); k.box(w/2-2.4,6,0,w/2+2.4,6.25,1.1,'z'); k.set(0x2c2c2c); if(k.hi)for(let i=0;i<=16;i++)k.rod([w/2-2.3+i*.29,6.25,1.0],[w/2-2.3+i*.29,7.15,1.0],.022,4); k.box(w/2-2.35,7.12,.96,w/2+2.35,7.2,1.04); });
  // Durchfahrtstor auf der Hofseite
  // Mansarddaecher
  k.set(SLATE,T.SLATE); const mans=(R,ax)=>{const q=offsetPoly(R,-.1),q1=offsetPoly(R,-2.6),q2=offsetPoly(R,-6.4);k.loft(q,EA+.15,q1,EA+4.2);k.loft(q1,EA+4.2,q2,EA+6.2);k.flat(q2,EA+6.2);};
  mans(rect(-43.2,-49.4,-25.5,19.4)); mans(rect(-43.2,2.2,72.1,19.4)); mans(rect(-2,-3.5,35.8,12));
  const dor=(a,b,n)=>k.wall(a,b,w=>{for(let i=0;i<n;i++)k.dormer((i+.5)*w/n,EA+.9,1.15,1.6,-.45,1.9,{wall:0xc9a183,round:i%2,rh:.4});}); dor([-43.2,19.4],[7.4,19.45],7);dor([21.6,19.45],[72.1,19.3],7);dor([-43,-49.4],[-43.2,19.4],9);
  k.set(0xa06a52,T.BRICK); for(const q of[[-34,-30],[-34,-8],[-20,11],[0,11],[32,11],[52,11],[64,11]])k.box(q[0]-.6,EA+4,q[1]-.5,q[0]+.6,EA+8.3,q[1]+.5,'y');
  // Glockenbau (1663 bis 1671)
  const g=this.GB,GW=0xe9e0cc,GE=12.2; const xm=(g.x0+g.x1)/2,zm=(g.z0+g.z1)/2; const R=rect(g.x0,g.z0,g.x1,g.z1);
  k.walls(R,w=>{ const long=w>20; k.set(GW); const f={c:S,w:.22,t:.1}; const n=long?11:3; k.facade(w,0,GE,[{y:1.4,h:2.2,w:1.35,n,m:.4,cols:2,rows:3,fr:f},{y:5.3,h:2.5,w:1.35,n,m:.4,cols:2,rows:4,fr:f},{y:9.0,h:2.2,w:1.35,n,m:.4,cols:2,rows:3,fr:f}]); k.set(S,T.ASHLAR,8,4); for(let y=0;y<GE-.4;y+=.8)for(const s of[0,1]){const l=(y/.8)%2<1?.75:.5;k.box(s?w-l:0,y,0,s?w:l,y+.4,.06,'z');k.box(s?w-.6:0,y+.4,0,s?w:.6,y+.8,.05,'z');}
    if(!long){ // Schweifgiebel
      const H0=[[0,GE],[0,GE+1.2],[.9,GE+1.3],[1.3,GE+3.2],[2.4,GE+3.5],[2.6,GE+5.4],[3.7,GE+5.8],[4.0,GE+7.4],[5.0,GE+8.2],[w/2,GE+9.6]]; const p=[...H0,...H0.slice(0,-1).reverse().map(q=>[w-q[0],q[1]])]; k.set(GW); k.shape(p,-.5,0); k.set(S); for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);k.push().move(a[0],a[1],0).rotZ(Math.atan2(b[1]-a[1],b[0]-a[0])).box(-.05,-.1,-.6,L+.05,.16,.18);k.pop();} for(const y of[GE,GE+3.3,GE+5.6])k.box(y===GE?0:1.3+(y-GE-3)*.5,y-.1,0,w-(y===GE?0:1.3+(y-GE-3)*.5),y+.1,.14,'z'); for(const q of[[.4,GE+1.3],[w-.4,GE+1.3],[2.4,GE+3.6],[w-2.4,GE+3.6],[w/2,GE+9.6]]){k.lathe(q[0],-.2,[[.2,q[1]],[.08,q[1]+.3],[.24,q[1]+.6],[.03,q[1]+1.3]],8);} 
      for(const [u,y] of[[w/2-1.4,GE+1.1],[w/2+1.4,GE+1.1],[w/2,GE+4.0]]){k.set(0xe8e4da,T.WIN,2,3,floor(k.rnd()*255));k.quad([u-.55,y,.05],[u+.55,y,.05],[u+.55,y+1.6,.05],[u-.55,y+1.6,.05],[[0,0],[1,0],[1,1],[0,1]]);k.set(S);for(const s of[-1,1])k.box(u+s*.65-.1,y-.1,0,u+s*.65+.1,y+1.7,.1);k.box(u-.75,y+1.6,0,u+.75,y+1.75,.14);} } });
  k.set(S); k.band(R,GE-.35,GE,.12,.2); k.set(SLATE,T.SLATE); k.roof(g.x0+.4,g.z0,g.x1-.4,g.z1,GE,9.0,{ax:'x',hip0:0,hip1:0,ov:.35}); for(const s of[0,1])k.wall(s?[g.x1,g.z0]:[g.x0,g.z1],s?[g.x0,g.z0]:[g.x1,g.z1],w=>{for(let i=0;i<8;i++){if(!s&&abs((i+.5)*w/8-w/2)<4)continue;k.dormer((i+.5)*w/8,GE+1,1.2,1.5,-1.0,1.6,{wall:GW});}});
  // Turm mit Glockenspiel
  const tw=3.6,tz=g.z1+1.6-3.6; k.push().move(xm,0,tz); const TR=rect(-tw,-tw,tw,tw); const TE=27;
  k.walls(TR,(w,i)=>{k.set(GW); const f={c:S,w:.22,t:.1}; const south=i===3||i===0; k.facade(w,0,TE,[{y:.2,h:3.4,w:1.9,us:[w/2],arch:1,fill:[0x3a2c22],fr:f,sill:0},{y:5.3,h:2.4,w:1.2,us:[w/2],cols:2,rows:4,fr:f},{y:9,h:2.2,w:1.2,us:[w/2],cols:2,rows:4,fr:f},{y:13.5,h:2,w:1.1,us:[w/2],cols:2,rows:3,fr:f},{y:22.2,h:3.1,w:1.5,us:[w/2-1.5,w/2+1.5],arch:1,fill:[0x5b5146,T.TILE],fr:f}]);
    k.set(S,T.ASHLAR,8,4); for(let y=0;y<TE-.4;y+=.8)for(const s of[0,1]){const l=(y/.8)%2<1?.8:.5;k.box(s?w-l:0,y,0,s?w:l,y+.8,.07,'z');} k.set(S);k.box(0,16.6,0,w,16.9,.15,'z');k.box(0,21.2,0,w,21.5,.18,'z');
    k.set(0xe9e2cf,T.CLOCK); const C=circle(w/2,19.1,1.3,28);k.face(C.map(q=>[q[0],q[1],.08]),C.map(q=>[(q[0]-w/2)/1.3,(q[1]-19.1)/1.3])); });
  k.set(S);k.band(TR,TE,TE+.45,.3,.15); k.flat(offsetPoly(TR,.45),TE+.45); k.balustrade(offsetPoly(TR,.2),TE+.45,.95,.45);
  const oc=(r)=>circle(0,0,r,8,PI/8); k.walls(oc(2.75),w=>{k.set(GW);k.facade(w,TE+.4,TE+5.4,[{y:TE+1.2,h:3.2,w:1.15,us:[w/2],arch:1,fill:[0x453d34,T.TILE],fr:{c:S,w:.16,t:.08}}]);}); k.set(S);k.band(oc(2.75),TE+5.4,TE+5.8,.25,.15);
  k.set(SLATE,T.SLATE); const y=TE+5.8; k.lathe(0,0,[[3.25,y],[3.2,y+.4],[3.0,y+1.3],[2.4,y+2.2],[1.6,y+2.8],[1.15,y+3.3],[1.1,y+3.7]],8,{facet:1,a0:PI/8,a1:PI*2+PI/8}); k.set(GW); k.walls(oc(1.0),w=>{k.set(0xd9cbb0);k.facade(w,y+3.6,y+6.2,[{y:y+3.9,h:1.8,w:.45,us:[w/2],arch:1,fill:[0x29251f],d:.08}]);}); k.set(SLATE,T.SLATE);k.lathe(0,0,[[1.35,y+6.2],[1.4,y+6.9],[1.0,y+7.7],[.4,y+8.4],[.16,y+9.4],[.05,y+11]],8,{facet:1,a0:PI/8,a1:PI*2+PI/8}); k.set(GOLD,T.GOLD);k.ball(0,y+11.1,0,.28,10);k.rod([0,y+11,0],[0,y+13,0],.04,5);k.box(-.02,y+12.2,0,.02,y+12.8,.9); k.pop();
}};

// ---------- Waldspirale ----------
const cr=(P,n)=>{const out=[];const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T0=L[L.length-1];for(let j=0;j<=n;j++){const s=T0*j/n;let i=1;while(i<P.length-1&&L[i]<s)i++;const t=(s-L[i-1])/(L[i]-L[i-1]);const g=q=>P[max(0,min(P.length-1,q))];const [a,b,c,d]=[g(i-2),g(i-1),g(i),g(i+1)];const f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);out.push([f(0),f(1)]);}return out;};
A.waldspirale = { ids:['da3300fc-361d-478a-a336-9696afe8044d'], c:[344,-1410.8], ang:-.242, door:[-28,30], heavy:1,
  O:[[-26.4,35],[-26,25],[-25.7,7.5],[-25.1,-11],[-24.3,-27],[-22.5,-35.5],[-18.2,-42],[-12,-46.6],[-5.5,-49],[-.5,-49.4],[6,-47.8],[12,-44.6],[16.5,-39.6],[20.3,-31],[21,-20],[21.2,-5],[21.3,28]],
  I:[[-14.2,34.8],[-14.4,20],[-15.4,8],[-15.2,-10],[-14.4,-22],[-12.6,-29.5],[-9,-34.4],[-4.6,-36.8],[0,-37],[4,-35.4],[8,-30.6],[9.6,-22],[9.8,-10],[9.8,1],[9.6,28]],
  get foot(){return [...this.O,[22.4,37],[20,43.4],[7,43.4],[4.3,39],[4.6,27],...this.I.slice().reverse()];}, build(k) {
  const N=k.hi?120:44; const O=cr(this.O,N),I=cr(this.I,N); const h=t=>5.2+19.6*Math.pow(t,1.05)+.35*sin(t*46)+.25*sin(t*19+1);
  const FL=3.05; 
  const strip=(P,sgn,ytop,ybot=0,u0=0)=>{ let u=u0; const ids=[]; const n=P.length-1; k.set(0xffffff,T.WALD); const K=1; for(let i=0;i<=n;i++){const a=P[max(0,i-1)],b=P[min(n,i+1)]; const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1; const nx=sgn*-dz/l,nz=sgn*dx/l; if(i)u+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); const y1=typeof ytop==='function'?ytop(i/n):ytop; const y0=typeof ybot==='function'?ybot(i/n):ybot; const bulge=0; ids.push(k.vtx(k.tp([P[i][0],y0,P[i][1]]),k.tn([nx,0,nz]),u,y0),k.vtx(k.tp([P[i][0],y1,P[i][1]]),k.tn([nx,0,nz]),u,y1)); }
    for(let i=0;i<n;i++){const a=ids[i*2],b=a+1,c=a+2,d=a+3; sgn<0?k.ix.push(a,b,c,b,d,c):k.ix.push(a,c,b,b,c,d);} return u; };
  // Aussenseite: Laufrichtung West nach Ost ueber Norden; aussen = links
  const PAR=1.0; const top=t=>h(t)+PAR; 
  strip(O,1,top); strip(I,-1,top,0,37);
  // Orientierung pruefen: Normale aussen zeigt weg von der Mitte
  const cap=(a,b,H)=>{k.set(0xffffff,T.WALD);k.face([[a[0],0,a[1]],[b[0],0,b[1]],[b[0],H,b[1]],[a[0],H,a[1]]]);};
  cap(I[0],O[0],top(0));
  // Bruestung oben und Gruendach
  const off=(P,Q,d)=>P.map((p,i)=>{const q=Q[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [p[0]+(q[0]-p[0])/l*d,p[1]+(q[1]-p[1])/l*d];}); const O1=off(O,I,.45),I1=off(I,O,.45);
  for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N,a=top(t0),b=top(t1); k.set(0xb98a5a,T.PLAIN); k.quad([O[i][0],a,O[i][1]],[O[i+1][0],b,O[i+1][1]],[O1[i+1][0],b,O1[i+1][1]],[O1[i][0],a,O1[i][1]]); k.quad([I[i][0],a,I[i][1]],[I[i+1][0],b,I[i+1][1]],[I1[i+1][0],b,I1[i+1][1]],[I1[i][0],a,I1[i][1]]);
    k.quad([O1[i][0],a,O1[i][1]],[O1[i+1][0],b,O1[i+1][1]],[O1[i+1][0],b-PAR,O1[i+1][1]],[O1[i][0],a-PAR,O1[i][1]]); k.quad([I1[i][0],a,I1[i][1]],[I1[i+1][0],b,I1[i+1][1]],[I1[i+1][0],b-PAR,I1[i+1][1]],[I1[i][0],a-PAR,I1[i][1]]);
    k.set(0x4c5f38,T.GREEN,1); const M0=[(O[i][0]+I[i][0])/2,(O[i][1]+I[i][1])/2],M1=[(O[i+1][0]+I[i+1][0])/2,(O[i+1][1]+I[i+1][1])/2]; const g=.7+.3*sin(i*.7),g1=.7+.3*sin((i+1)*.7); k.quad([O1[i][0],a-.45,O1[i][1]],[O1[i+1][0],b-.45,O1[i+1][1]],[M1[0],b-.6+g1,M1[1]],[M0[0],a-.6+g,M0[1]]); k.quad([M0[0],a-.6+g,M0[1]],[M1[0],b-.6+g1,M1[1]],[I1[i+1][0],b-.45,I1[i+1][1]],[I1[i][0],a-.45,I1[i][1]]); }
  // Dachbaeume
  for(let i=0;i<34;i++){const t=.03+.94*i/34,j=floor(t*N),s=.22+.56*k.rnd(); const x=O[j][0]+(I[j][0]-O[j][0])*s,z=O[j][1]+(I[j][1]-O[j][1])*s; k.rnd();} // die Bäume stehen im Kachelfeld dt
  for(const [x,z,c,r] of [[-15.7,-36.5,15129798,1.3],[-3.9,-43.0,15328472,1.2],[9.3,-39.6,14998212,1.3],[-22.3,-15.3,14258044,1.6],[-21.7,-17.7,15260080,1.3]]){let j=0,b=1e9;for(let i=0;i<=N;i++){const d=Math.hypot((O[i][0]+I[i][0])/2-x,(O[i][1]+I[i][1])/2-z);if(d<b){b=d;j=i;}}const y=h(j/N)+.3;k.set(0x8d8a84,T.METAL||T.PLAIN);k.cyl(x,z,.03,y,y+2.4,6,false);k.set(c,T.PLAIN);k.lathe(x,z,[[r,y+2.05],[r*.98,y+2.12],[0,y+2.6]],8);} // Sonnenschirme nach Luftbild 2025
  // Fenster, jedes anders
  const FC=[0x46647f,0x9c4a38,0xc9a24a,0x4c7560,0xe8e2d2,0x7a5068,0x55504a,0xb5713f,0x6d929c,0xd9cdb4,0x8a6a4c];
  const wWin=(p,q,ny,yb,side)=>{ const l=Math.hypot(q[0]-p[0],q[1]-p[1]); if(l<.5)return; const wW=.95+.85*k.rnd(),hh=1.15+.95*k.rnd(),r=k.rnd(); const y=yb+.55+.5*(k.rnd()-.5)*1.4; const typ=r<.55?0:r<.85?1:3; const u=l/2+(k.rnd()-.5)*.6; const rot=(k.rnd()-.5)*.05;
    k.wall(p,q,()=>{ k.push().move(u,y+hh/2,.05).rotZ(rot); const hw=wW/2,b=.10+.10*k.rnd(); const A2=k.archPts(0,-hh/2,wW,hh,typ,8); const inn=[[-hw,-hh/2],[hw,-hh/2],...A2.slice().reverse()]; const out=inn.map(c=>[c[0]*(1+b*2/wW),c[1]*(1+b*2/hh)]);
      const col=FC[floor(k.rnd()*FC.length)]; if(k.hi||r<.7){k.set(col,k.rnd()<.3?T.MOSAIC:T.PLAIN); k.hi?k.shape(out,-.12,.05):k.face(out.map(c=>[c[0],c[1],.03]));} k.set(k.rnd()<.7?0xe9e4d6:FC[floor(k.rnd()*FC.length)],T.WIN,typ===1||wW<1.2?1:2,1+floor(k.rnd()*2),floor(k.rnd()*255)); k.face(inn.map(c=>[c[0],c[1],.08]),inn.map(c=>[(c[0]+hw)/wW,(c[1]+hh/2)/hh])); 
      k.pop(); if(k.hi&&k.rnd()<.035)k.tree(u,y,.15,1.9,.65); }); };
  const along=(P,flip,topf,step)=>{ let L=[0]; for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])); const Tt=L[L.length-1]; const at=s=>{let i=1;while(i<P.length-1&&L[i]<s)i++;const t=(s-L[i-1])/(L[i]-L[i-1]);return [P[i-1][0]+(P[i][0]-P[i-1][0])*t,P[i-1][1]+(P[i][1]-P[i-1][1])*t,(i-1+t)/(P.length-1)];}; const n=floor(Tt/step);
    for(let f=0;f<12;f++)for(let i=0;i<n;i++){const s0=(i+.12+.25*(k.rnd()-.5))*step; const a=at(max(0,s0)),b=at(min(Tt,s0+step*.8)); const y=.35+f*FL+.45*sin(s0*.13+f*1.7); if(y+2.5>topf((a[2]+b[2])/2))continue; if(k.rnd()<.08)continue; flip?wWin(b,a,0,y):wWin(a,b,0,y);} };
  along(O,true,t=>h(t)+.2,2.75); along(I,false,t=>h(t)+.2,2.75);
  // Hochpunkt im Suedosten: Turmblock mit zwoelf Geschossen
  const TB=[[9.6,24.6],[6,26.2],[4.4,30],[4.5,38.6],[7,42.4],[13,43.7],[18.6,43.2],[21.6,40.4],[22.2,35],[21.4,28],[21.2,24.6]]; const Tq=cr(TB,k.hi?44:20); const TH=t=>36.6+.6*sin(t*9)+.35*sin(t*23); strip(Tq,-1,TH); const c=[[16.5,20.5]]; k.set(0x4c5f38,T.GREEN,1); k.flat(Tq,35.6); k.set(0xffffff,T.WALD); const e0=Tq[0],e1=Tq[Tq.length-1]; k.quad([e0[0],22,e0[1]],[e1[0],22,e1[1]],[e1[0],36.5,e1[1]],[e0[0],36.5,e0[1]]);
  k.set(0xb98a5a); const Tq1=offsetPoly(Tq,-.45); for(let i=0;i<Tq.length-1;i++){const n=Tq.length-1;const a=TH(i/n),b=TH((i+1)/n);k.quad([Tq[i][0],a,Tq[i][1]],[Tq[i+1][0],b,Tq[i+1][1]],[Tq1[i+1][0],b,Tq1[i+1][1]],[Tq1[i][0],a,Tq1[i][1]]);k.quad([Tq1[i][0],a,Tq1[i][1]],[Tq1[i+1][0],b,Tq1[i+1][1]],[Tq1[i+1][0],35.4,Tq1[i+1][1]],[Tq1[i][0],35.4,Tq1[i][1]]);}
  along(Tq,false,()=>36.2,2.8);
  for(let i=0;i<8;i++){const a=i/8*6.28;k.rnd(); /* Büsche im Kachelfeld dt */}
  // vergoldete Zwiebeltuerme
  const tower=(x,z,r,y0,y1,R,H)=>{ const P=circle(x,z,r,k.hi?24:12); P.push(P[0]); strip(P.slice().reverse(),1,y1,y0); k.set(0x3c6f8c,T.MOSAIC); k.lathe(x,z,[[r+.05,y1-1.0],[r+.12,y1-.9],[r+.12,y1-.55],[r+.05,y1-.45]],24); k.set(0xc8973a); k.lathe(x,z,[[r,y1],[r+.3,y1+.1],[r+.3,y1+.3],[r*.8,y1+.5]],24); k.set(GOLD,T.GOLD); let t;if(y1>38){k.ball(x,y1+R*.78+.3,z,R*.8,26);t=y1+R*1.58+.2;}else t=k.onion(x,z,y1+.35,R,H*.9,32,.8,{rib:k.hi?a=>1+.03*abs(sin(a*7)):undefined}); k.ball(x,t+.15,z,.24,8); k.rod([x,t,z],[x,t+1.7,z],.05,5); k.ball(x,t+1.0,z,.15,8);
    const n=max(4,floor(r*2)); for(let i=0;i<n;i++){const a=i/n*2*PI+.3; const b=a+.7/r; wWin([x+cos(b)*r,z+sin(b)*r],[x+cos(a)*r,z+sin(a)*r],0,y1-3.6);} };
  tower(13.2,34.4,2.7,35,39,2.9,4.6); tower(20.6,-4,2.6,0,26.5,2.8,4.6); tower(-27.2,17.8,3.2,0,10.5,3,4.6);
  // bunte Keramiksaeulen an den Zugaengen
  const col=(x,z,h)=>{ const cs=[0xb23a2a,0x2d5a8a,0xe0b030,0x2f7d5a,0x8a3f6a,0xe8e2d2]; let y=0,i=floor(k.rnd()*6); while(y<h-.05){const d=min(.55+.4*k.rnd(),h-y); k.set(cs[i++%6],T.MOSAIC); const r=.30+.10*k.rnd(); k.lathe(x,z,[[.2,y],[r,y+d*.3],[r,y+d*.7],[.2,y+d]],14); y+=d;} };
  for(let i=0;i<6;i++)col(-15.2-i*2.1,37,3.2); k.set(0xb0683f); k.box(-27,3.2,34.8,-14.2,3.75,37.7); k.set(0x4c5f38,T.GREEN,1); k.flat(rect(-27,34.8,-14.2,37.7),3.8);
  for(let i=0;i<5;i++)col(6.5+i*3.3,46,3.4); k.set(0xb0683f); k.box(5.4,3.4,43,20.9,3.95,46.7); k.set(0x4c5f38,T.GREEN,1); k.flat(rect(5.4,43,20.9,46.7),4.0);
  // Teich im Hof
  k.set(0x3a5a58,T.CURTAIN,250,250); k.flat(circle(-1,2,4.2,18).map(q=>[q[0]*1.0,q[1]*1.5]),.12);
}};

A.landesmuseum = { ids:['67a52f06-3a80-4160-a908-7533c1913f97'], c:[149.3,-239.4], ang:.2074, door:[13.5,33.5], heavy:1, foot:[[-26.6,30],[50.7,30],[50.7,23.3],[64.1,23.3],[64.1,10.8],[61.2,10.8],[62.2,-35.4],[52.5,-39.6],[-28.6,-39.4],[-26.6,-18]], build(k) {
  const W=0xd9c29b,S=0xc7a878,RF=[0x55524f,T.SLATE]; const fr={c:S,w:.22,t:.12};
  const blk=(x0,z0,x1,z1,H,o={})=>{ const R=rect(x0,z0,x1,z1); k.walls(R,(w,i)=>{ k.set(0xc4aa80,T.ASHLAR,12,5); k.quad([0,0,.05],[w,0,.05],[w,1.1,.05],[0,1.1,.05]); k.set(W,T.ASHLAR,11,5); const st=o.step??3.9; const rows=[{y:1.9,h:o.h1??2.9,w:1.7,step:st,m:.5,arch:o.arch??0,cols:2,rows:3,fr,d:.3},{y:o.y2??7.0,h:o.h2??3.4,w:1.7,step:st,m:.5,cols:2,rows:4,fr,ped:o.ped??0,d:.3}]; if(H>15)rows.push({y:12.6,h:2.2,w:1.7,step:st,m:.5,cols:2,rows:2,fr,d:.3}); k.facade(w,0,H,w>3?rows:[]); k.set(S); k.box(0,5.9,0,w,6.2,.16,'z'); }); k.set(S); k.band(R,H-.5,H-.1,.15,.25); k.band(R,H-.1,H+.15,.45);
    const q1=offsetPoly(R,-2.3),y=H+.15; k.set(...RF); if(o.hip){k.roof(x0,z0,x1,z1,y,o.rh??4.5,{ov:.3,hip:1});} else {k.loft(offsetPoly(R,.2),y,q1,y+3.2);k.push();k.roof(x0+2.3,z0+2.3,x1-2.3,z1-2.3,y+3.2,o.rh??2.4,{ov:.05,hip:1});k.pop();} };
  blk(-26.6,15.6,8,29.2,12); blk(19.4,15.6,50.7,29.2,12); blk(-26.6,-19,-15,16,12); blk(41.4,-22,61.1,16,12.8); blk(-28.6,-39.4,62,-19.5,17.2,{y2:6.9}); blk(3.4,-20,20.7,16,14.5,{hip:1,rh:5});
  // Mitteltrakt mit Portikus
  blk(6.8,14,20.6,30.6,14.4,{hip:1,rh:5.5,step:4.3}); 
  k.push().move(13.6,0,30.7); k.set(S,T.ASHLAR,13,6); k.box(-6.6,0,0,6.6,1.2,2.6,'z'); for(let i=0;i<7;i++)k.box(-3.3,0,2.6,3.3,1.2-i*.17,2.7+i*.35+.3,'z'); k.set(0xd2b88c); for(const x of[-5.2,-2.0,2.0,5.2])k.column(x,1.7,1.2,10.4,.55); k.set(W,T.ASHLAR,11,5); k.box(-6.4,10.4,0,6.4,11.9,2.5,'z'); k.set(S); k.box(-6.7,11.9,0,6.7,12.3,2.85,'z'); k.shape([[-6.8,12.3],[6.8,12.3],[0,15.6]],-1,2.7); k.set(0xb79764); k.shape([[-5.2,12.6],[5.2,12.6],[0,15.0]],2.74,2.74); k.set(0xcdb283); for(const [x,h] of[[-2.6,1.2],[-1.2,1.7],[0,2.1],[1.2,1.7],[2.6,1.2]])k.figure(x,12.55,2.85,h,0,{robe:1}); 
  k.set(0x33291f); k.shape([[-1.4,1.2],[1.4,1.2],...circle(0,4.4,1.4,20).filter(q=>q[1]>=4.4)],.05,.12); k.pop();
  // Loewen am Aufgang
  k.set(0x59604a,T.BRONZE); for(const s of[-1,1]){k.push().move(13.6+s*5.0,1.2,33.0); k.box(-.5,0,-1.1,.5,.15,1.1);k.push().move(0,.75,-.1).scale(.8,.8,1.6);k.ball(0,0,0,.55,10);k.pop();k.ball(0,1.35,.75,.42,10);k.box(-.35,.1,.5,-.12,.7,1.0);k.box(.12,.1,.5,.35,.7,1.0);k.pop();}
  // Turm im Suedosten (nach de la Fosses Schlossentwurf)
  const cx=57.4,cz=17.05,r=6.35; k.push().move(cx,0,cz); const Q=rect(-r,-r,r,r); const E1=24;
  k.walls(Q,w=>{ k.set(0xc4aa80,T.ASHLAR,14,6); k.facade(w,0,6.2,[{y:1.8,h:3,w:1.9,us:[w*.28,w*.72],arch:1,cols:2,rows:3,fr,d:.4}]); k.set(W,T.ASHLAR,11,5); k.facade(w,6.2,E1,[{y:7.6,h:3.8,w:1.9,us:[w*.28,w*.72],ped:1,cols:2,rows:4,fr,d:.35},{y:13.6,h:2.8,w:1.9,us:[w*.28,w*.72],cols:2,rows:3,fr,d:.35},{y:18.3,h:4.2,w:2.3,us:[w/2],arch:1,cols:3,rows:5,fr,d:.5}]); k.set(S); for(const u of[.55,w/2,w-.55])if(u!==w/2){k.box(u-.5,6.4,0,u+.5,E1-1,.2,'z');k.box(u-.62,E1-1.4,0,u+.62,E1-.7,.3,'z');} k.box(0,6,0,w,6.4,.25,'z');k.box(0,17.1,0,w,17.5,.25,'z'); });
  k.set(S); k.band(Q,E1-.6,E1,.3,.4); k.flat(offsetPoly(Q,.7),E1); k.balustrade(offsetPoly(Q,.3),E1,1.1,.5); 
  const o8=q=>circle(0,0,q,8,PI/8); k.walls(o8(5.1),w=>{k.set(W,T.ASHLAR,11,5);k.facade(w,E1,E1+7,[{y:E1+1.3,h:4.4,w:1.7,us:[w/2],arch:1,cols:2,rows:5,fr,d:.4}]);k.set(S);k.box(-.25,E1,0,.25,E1+7,.22);}); k.set(S);k.band(o8(5.1),E1+7,E1+7.6,.3,.35); const y=E1+7.6; k.set(COPPER,T.SEAM); k.lathe(0,0,[[5.8,y],[5.7,y+1],[5.1,y+2.7],[4.0,y+4.2],[2.7,y+5.1],[1.9,y+5.5]],8,{facet:1,a0:PI/8,a1:2*PI+PI/8}); k.set(W); k.walls(o8(1.7),w=>{k.set(0xcfb78e);k.facade(w,y+5.4,y+8.6,[{y:y+5.8,h:2.2,w:.7,us:[w/2],arch:1,fill:[0x2d2922],d:.12}]);}); k.set(COPPER,T.SEAM);k.lathe(0,0,[[2.2,y+8.6],[2.1,y+9.3],[1.4,y+10.3],[.5,y+11],[.2,y+12.4],[.06,y+14]],8,{facet:1,a0:PI/8,a1:2*PI+PI/8}); k.set(GOLD,T.GOLD);k.ball(0,y+14.1,0,.3,8); k.pop();
  // Erweiterungsbau von Reinhold Kargel (1984)
  const K=[[-26.6,-.3],[-35.5,-.4],[-41.4,-8.2],[-43.3,-8.2],[-43.3,0],[-51.4,8],[-51.5,21.4],[-57.4,21.3],[-65,28.9],[-65,34.5],[-59.2,40.4],[-49.1,40.4],[-35.4,27],[-35.6,9.3],[-26.6,9.3]]; const K2=[[-54.9,-5.2],[-62.9,-13.4],[-73.5,-13.5],[-82.6,-4.6],[-83,30.2],[-76.6,24],[-74.6,21.2],[-64,10.8],[-63.9,3.6]];
  for(const [q,H] of[[K,10.5],[K2,9]]){k.walls(q,w=>{k.set(0xcdbd9f,T.ASHLAR,12,8);k.facade(w,0,H,w>4?[{y:1.2,h:2.6,w:2.4,step:4.2,m:.4,cols:3,rows:1,wc:0x4a4c4e,d:.4}]:[]);});k.set(0x4d5358,T.SEAM);k.band(q,H-.8,H+.25,.18);k.flat(q,H);}
  k.set(0x52606a,T.CURTAIN,12,12); for(const q of[[-46,24,7],[-72,4,6]]){const R=rect(q[0]-q[2],q[1]-q[2],q[0]+q[2],q[1]+q[2]);k.pyramid(R,q[0]<-60?9:10.5,q[0],q[1],4);}
}};


A.staatstheater = { ids:['7b8396f4-11d0-430c-8100-8721ba8c9eef'], c:[-168.7,495.2], ang:.2059, door:[14,-49], foot:[[-100,-35.5],[-62.9,-38.5],[-55.5,-43.9],[-8,-44],[6.2,-46.1],[35,-46.2],[83.4,-41.8],[83.9,0],[83.6,41.2],[9.7,46.4],[-25.7,46.4],[-63.1,39.3],[-100,36.8]], build(k) {
  const W=0xe6e4dd,D=0x4a4b4c; const bl=(P,H,rows=[],y0=0)=>{ k.walls(P,w=>{k.set(W,T.ASHLAR,18,12);k.facade(w,y0,H,w>6?rows:[]);}); k.set(0xd8d6cf);k.band(P,H-.35,H+.1,.12); k.set(0x8a8a86,T.PLAIN);k.flat(P,H); };
  const rib=(y,h=2.0)=>({y,h,w:3.0,step:3.15,m:1.2,cols:3,rows:1,wc:D,d:.35});
  bl([[-100.2,-35.5],[-100,36.8],[-63.1,36.7],[-63.1,8.7],[-86.2,8.8],[-86.4,-26.1],[-62.5,-26.3],[-55.4,-38.5]],9.5,[rib(1.4),rib(5.4)]);
  bl([[-62.5,-38.5],[-55.5,-43.9],[-8.1,-44.1],[35,-41.6],[83.4,-41.8],[83.9,41.2],[9.7,40.7],[9.7,46.4],[-25.7,46.4],[-25.7,39.3],[-63.1,39.3]],8.8,[rib(4.9,2.3)]);
  bl([[-50,-34],[78,-34],[78,34],[-50,34]],13.2,[rib(10.0,1.7)],8.7);
  // zwei wuerfelfoermige weisse Buehnentuerme
  for(const [x0,z0,x1,z1,H] of[[-32,-14,4,20,29.5],[40,-10,66,16,23.5]]){ const P=rect(x0,z0,x1,z1); k.walls(P,w=>{k.set(0xecebe5,T.ASHLAR,24,24);k.facade(w,13,H);k.set(0xd4d2ca);const n=floor(w/6);for(let i=1;i<n;i++)k.box(i*w/n-.12,13.3,0,i*w/n+.12,H-.6,.14,'z');}); k.set(0xdcdad2);k.band(P,H-.5,H+.15,.18);k.set(0x85857f);k.flat(P,H-.1); k.set(0x9a9b98);k.box(x0+5,H-.1,z0+5,x0+11,H+1.8,z0+9,'y'); }
  // geschwungener Portalbau aus weissem Sichtbeton (2006)
  k.push().move(20.6,0,-46.2).rotY(PI); // z zeigt jetzt nach Norden zum Platz
  const C=0xefeee9; const cur=(w,d,n=14)=>Array.from({length:n+1},(_,i)=>{const t=-1+2*i/n;return [t*w,d*(1-t*t*.55)-(abs(t)>.9?(abs(t)-.9)*8:0)];}); const lo=cur(14.4,4.2),hi=cur(16.2,8.2); const top=14.2;
  const lev=(P,y0,y1,c=C)=>{k.set(c);const Q=[...P.map(q=>[q[0],q[1]]),[P[P.length-1][0],-4],[P[0][0],-4]];k.prism(Q,y0,y1,true,true);};
  lev(hi,5.0,5.9); lev(hi,top-1.5,top); 
  k.set(0x44565e,T.CURTAIN,22,45); const gl=cur(13.2,2.6); for(let i=0;i<gl.length-1;i++){const a=gl[i],b=gl[i+1];k.quad([a[0],0,a[1]],[b[0],0,b[1]],[b[0],5,b[1]],[a[0],5,a[1]]);} const g2=cur(12.5,1.6); for(let i=0;i<g2.length-1;i++){const a=g2[i],b=g2[i+1];k.quad([a[0],5.9,a[1]],[b[0],5.9,b[1]],[b[0],top-1.5,b[1]],[a[0],top-1.5,a[1]]);}
  // trichterfoermige Loggia: schraege Wangen
  k.set(C); for(const s of[-1,1]){k.box(min(s*12.5,s*16),0,-4,max(s*12.5,s*16),top,.6);k.face([[s*12.5,5.9,1.4],[s*15.9,5.9,3.8],[s*15.9,top-1.5,3.8],[s*12.5,top-1.5,1.4]]);k.box(min(s*13.6,s*14.6),0,1,max(s*13.6,s*14.6),5,3.2);} for(const x of[-7.5,-2.5,2.5,7.5])k.cyl(x,4.6,.28,0,5,12); k.set(0x7f8a8e); if(k.hi)for(let i=0;i<hi.length-1;i++){const a=hi[i],b=hi[i+1];k.rod([a[0]*.97,6.9,a[1]-.25],[b[0]*.97,6.9,b[1]-.25],.035,5);}
  // Glasbausteinzunge zum Untergeschoss
  k.set(0x8fa6a4,T.CURTAIN,3,3); k.box(-5,0,9,5,1.15,15,'y'); k.set(0xc9c7c0); k.box(-5.1,1.15,8.9,5.1,1.3,15.1);
  k.sign('STAATSTHEATER',0,12.98,8.3,1.0,{color:'#3a3a3a',glow:1}); k.pop();
}};

A.stadtkirche = { ids:['ecb80595-b719-4ba7-a962-7c1d8d5d5941'], c:[369,156.6], ang:.141, door:[-21.5,0], foot:[[-20.7,-4.9],[-20.6,4.4],[-18,4.5],[-18,9.4],[-12.4,9.4],[-12.4,15.3],[7.6,15.3],[7.6,8.4],[11.5,6.7],[20.8,5.2],[23.8,1],[22,-4],[16.7,-9.5],[7.3,-9.5],[7.3,-15.6],[-11.5,-15.7],[-11.6,-7.2]], build(k) {
  const W=0xbb8883,S=0xaa7670,TW=0xbb877e,TS=0xad7970,SR=0x5c6062,CU=0x78ab98,CD=0x33483f; const fr={c:REDL,w:.24,t:.1};
  // Turm: Schaft, Achteck, welsche Haube, 63 m
  const cx=-16.0,r=4.7; k.push().move(cx,0,-.2); const Q=rect(-r,-r,r,r),E=40.5; const quoins=(w,y0,y1)=>{return;k.set(S,T.ASHLAR,9,4);for(let y=y0;y<y1-.3;y+=.9){const l=(floor(y/.9)%2)?1.0:.65;k.box(0,y,0,l,min(y+.9,y1),.08,'z');k.box(w-l,y,0,w,min(y+.9,y1),.08,'z');}};
  k.walls(Q,(w,i,a,b)=>{ const west=a[0]<0&&b[0]<0; k.set(TW); k.facade(w,0,E,[...(west?[{y:.3,h:4.6,w:2.6,us:[w/2],arch:2,fill:[0x4a3022],d:.7,fr:{c:S,w:.5,t:.25},sill:0}]:[]),{y:8,h:4.6,w:1.7,us:[w/2],arch:2,cols:2,rows:6,fr,d:.4},{y:17,h:2.2,w:1,us:[w/2],arch:1,cols:1,rows:3,fr},{y:26,h:3,w:1.2,us:[w/2],arch:1,cols:2,rows:4,fr},{y:32,h:3.2,w:1.3,us:[w/2],arch:1,fill:[0x4f453a,T.TILE],fr,d:.4}]); k.set(TS);for(const u of[.45,w-.45])k.box(u-.45,0,0,u+.45,E-3.4,.16,'z');for(let j=0;j<9;j++)k.box((j+.25)*w/9,E-3.9,0,(j+.75)*w/9,E-3.4,.2,'z');k.box(0,E-3.4,0,w,E-3.1,.26,'z');for(let j=0;j<4;j++){const u=w/2+(j-1.5)*1.35;k.set(0xe8e4da,T.WIN,2,3,40+j);k.quad([u-.4,E-2.5,.05],[u+.4,E-2.5,.05],[u+.4,E-1.1,.05],[u-.4,E-1.1,.05],[[0,0],[1,0],[1,1],[0,1]]);}k.set(TS);k.box(0,6.4,0,w,6.7,.18,'z');k.box(0,14.2,0,w,14.5,.18,'z');k.box(0,23.6,0,w,23.95,.2,'z');
    k.set(TW);});
  // offene Laterne aus Kupfer mit Glockenspiel, grüne Haube und Kreuz
  k.set(TS);k.band(Q,E-.4,E+.1,.25,.3);k.flat(offsetPoly(Q,.55),E+.1);k.set(CD);for(const[a,b]of[[[-5.1,-5.1],[5.1,-5.1]],[[5.1,-5.1],[5.1,5.1]],[[5.1,5.1],[-5.1,5.1]],[[-5.1,5.1],[-5.1,-5.1]]]){k.rod([a[0],E+1.2,a[1]],[b[0],E+1.2,b[1]],.05,4);k.rod([a[0],E+.1,a[1]],[a[0],E+2,a[1]],.09,5);if(k.hi)for(let j=1;j<14;j++){const t=j/14;k.rod([a[0]+(b[0]-a[0])*t,E+.1,a[1]+(b[1]-a[1])*t],[a[0]+(b[0]-a[0])*t,E+1.2,a[1]+(b[1]-a[1])*t],.025,4);}}
  const o8=q=>circle(0,0,q,8,PI/8),oc={facet:1,a0:PI/8,a1:2*PI+PI/8};k.set(CD,T.SEAM);k.lathe(0,0,[[3.7,E+.1],[3.7,E+1.6],[3.5,E+1.8],[0,E+1.8]],8,oc);
  for(const q of o8(3.3)){k.box(q[0]-.26,E+1.8,q[1]-.26,q[0]+.26,E+12,q[1]+.26);}for(const q of o8(2.2))k.rod([q[0],E+1.8,q[1]],[q[0],E+12,q[1]],.09,5);for(const y of[5.2,8.6])k.lathe(0,0,[[2.35,E+y],[2.35,E+y+.25],[2.1,E+y+.25],[2.1,E+y]],8,oc);
  k.set(0x3f4a40,T.BRONZE);for(const y of[3.2,6.4,9.6])for(let i=0;i<(k.hi?6:3);i++){const a=i*PI/3+y,r=.62-y*.03;k.lathe(cos(a)*1.25,sin(a)*1.25,[[r,E+y],[r*.72,E+y+r*.7],[r*.5,E+y+r*1.4],[.06,E+y+r*1.6]],9);}
  k.set(CD,T.SEAM);k.lathe(0,0,[[3.2,E+11.2],[3.7,E+11.6],[3.7,E+12.3],[4.2,E+12.6],[4.2,E+12.9]],8,oc);const y=E+12.9;k.set(CU,T.SEAM);k.lathe(0,0,[[4.2,y],[3.9,y+.9],[3.2,y+2],[2.1,y+2.9],[1,y+3.5],[.6,y+4.2],[.5,y+5.2],[.2,y+7.4],[.06,y+9.6]],8,oc);k.set(GOLD,T.GOLD);k.ball(0,y+9.8,0,.4,10);k.rod([0,y+10,0],[0,y+13.2,0],.06,5);k.box(-.75,y+11.7,-.06,.75,y+11.85,.06);k.pop();
  // Langhaus und Chor, Raster R002: First des Langhauses quer zum Chor, Höhen DOM1 auf 0,3 m, Fenster und Augen im Dach nach Commons Foto 2018 und Luftaufnahme 2024
  const NY=13.2,NH=12.5,AU=0x8c3f33; const win=(u,b=1.65)=>({y:2.8,h:8.6,w:b,us:[u],arch:2,cols:3,rows:10,fr,d:.45,wc:0x6b6660}); const L=rect(-12.2,-15.6,7.6,15.3);
  k.walls(L,(w,i,a,b)=>{k.set(W);const lang=w>25,ost=a[0]>0,us=lang?(ost?[11.6,-10.6]:[11.4,-10.8]).map(z=>Math.abs(z-a[1])):[.16,.4,.63,.85].map(t=>t*w);k.facade(w,0,13,[{...win(0),us:us.sort((p,q)=>p-q)}]);k.set(S,T.ASHLAR,8,4);k.box(0,0,0,w,1,.12,'z');}); k.set(S);k.band(L,12.75,13.1,.2,.2);
  k.set(SR,T.SLATE); k.roof(-12.2,-15.6,7.6,15.3,NY,NH,{ax:'z',hip0:.62,hip1:.49,ov:.35});
  // kleine rote Dachaugen: u Lage, d Abstand von der Traufe, m Steigung
  const auge=(u,d,y,m,t)=>k.dormer(u,y+(d+.35)*m,.72,.22,-d,t,{wall:AU,wc:0x54524e,roof:[SR,T.SLATE],rh:.42});
  for(const o of[1,0])k.wall(o?[7.6,15.3]:[-12.2,-15.6],o?[7.6,-15.6]:[-12.2,15.3],w=>{for(const[d,U]of[[1.6,o?[4,9.6,22.5,27.4]:[4,9,22,27]],[4.2,o?[6,24.5]:[7,24]],[6.8,[9.4,15.2,21]]])for(const u of U)auge(u,d,NY,NH/10.25,.62);});
  for(const o of[1,0])k.wall(o?[-12.2,15.3]:[7.6,-15.6],o?[7.6,15.3]:[-12.2,-15.6],w=>{const m=NH/(o?5.02:6.35);for(const[d,U]of[[.7,[4,8,12,16]],[1.9,[6.4,9.9,13.4]],[3.1,[8.4,11.6]]])for(const u of U)auge(u,d,NY,m,.32);});
  k.set(S); k.wall([-18,9.4],[-12.4,9.4],w=>{k.set(W);k.facade(w,0,7,[{y:2,h:2.6,w:1.1,us:[w/2],arch:2,cols:2,rows:4,fr}]);}); k.set(W);k.prism(rect(-18,4.5,-12.2,9.3),0,7,false);k.set(SR,T.SLATE);k.quad([-18.3,6.9,9.7],[-12,6.9,9.7],[-12,10.2,4.5],[-18.3,10.2,4.5]);
  // Chor, polygonal mit Strebepfeilern, First tiefer als am Langhaus
  const Ch=[[7.6,5.2],[16.9,5.3],[21.2,4.6],[23.7,1.8],[23.7,-1.2],[21.4,-4.1],[16.9,-4.7],[7.6,-4.7]]; k.walls(Ch,(w)=>{k.set(W);k.facade(w,0,13.4,w>2?[{y:3,h:8.6,w:min(1.5,w*.45),step:w>6?4.6:9,arch:2,cols:2,rows:10,fr,d:.4,wc:0x6b6660}]:[]);}); for(const q of Ch.slice(1,7)){const a=Math.atan2(q[1]-.2,q[0]-15);k.push().move(q[0],0,q[1]).rotY(-a);k.set(W);k.box(-.2,0,-.45,1.5,6,.45);k.box(-.2,6,-.45,.95,10.8,.45);k.quad([1.55,6,.5],[1.55,6,-.5],[.9,7,-.5],[.9,7,.5]);k.quad([1,10.8,.5],[1,10.8,-.5],[-.2,12,-.5],[-.2,12,.5]);k.pop();}
  k.set(S);k.band(Ch,13.1,13.45,.2,.15); k.set(SR,T.SLATE); { const O=offsetPoly(Ch,.4),Y=13.45,YT=20.4,rg=[-.5,.2],ap=[19.8,.2]; k.quad([O[0][0],Y,O[0][1]],[O[1][0],Y,O[1][1]],[ap[0],YT,ap[1]],[rg[0],YT,rg[1]]);k.quad([O[6][0],Y,O[6][1]],[O[7][0],Y,O[7][1]],[rg[0],YT,rg[1]],[ap[0],YT,ap[1]]);for(const[q,g]of[[O[0],0],[O[7],1]]){const p=[q[0]-8,Y,q[1]];g?k.face([[q[0],Y,q[1]],p,[rg[0],YT,rg[1]]]):k.face([p,[q[0],Y,q[1]],[rg[0],YT,rg[1]]]);}for(let i=1;i<6;i++)k.face([[O[i][0],Y,O[i][1]],[O[i+1][0],Y,O[i+1][1]],[ap[0],YT,ap[1]]]);
    k.wall([7.6,5.25],[16.9,5.25],w=>{for(const[d,U]of[[1,[2.4,5.6,8.8]],[2.7,[.8,4,7.2,10.4]]])for(const u of U)auge(u,d,Y,1.25,.6);});k.wall([16.9,-4.7],[7.6,-4.7],w=>{for(const[d,U]of[[1,[.6,3.8,7]],[2.7,[2.2,5.4,8.6]]])for(const u of U)auge(u,d,Y,1.35,.55);});
    k.set(GOLD,T.GOLD);k.ball(ap[0],YT+.9,ap[1],.28,10);k.rod([ap[0],YT,ap[1]],[ap[0],YT+3.4,ap[1]],.05,5);k.box(ap[0]-.05,YT+2.4,ap[1]-.6,ap[0]+.05,YT+2.52,ap[1]+.6); }
  // Treppenhaus im Winkel zwischen Langhaus und Chor
  { const P=[[7.6,8.4],[9.8,8.3],[12.6,6.6],[12.6,5.2]]; for(let i=0;i<3;i++)k.wall(P[i],P[i+1],w=>{k.set(W);k.facade(w,0,7.4,w>1.6?[{y:i==1?.15:1.6,h:i==1?2.3:1.5,w:i==1?1.1:.7,us:[w/2],arch:i==1?0:2,...(i==1?{fill:[0x2e2622]}:{cols:1,rows:3}),fr,sill:0},{y:4.4,h:1.6,w:.7,us:[w/2],arch:2,cols:1,rows:3,fr}]:[]);}); k.set(SR,T.SLATE);const O=[[7.6,8.75],[9.95,8.65],[12.95,6.8],[12.95,5.2]];for(let i=0;i<3;i++)k.face([[O[i][0],7.3,O[i][1]],[O[i+1][0],7.3,O[i+1][1]],[7.6,12.3,5.2]]); }
  // Anbau an der Nordseite des Chors
  k.wall([16.8,-9.5],[7.6,-9.5],w=>{k.set(W);k.facade(w,0,7,[{y:2,h:2.4,w:1.1,n:3,m:.9,arch:2,cols:2,rows:4,fr}]);}); k.wall([16.8,-4.6],[16.8,-9.5],w=>{k.set(W);k.quad([0,0,0],[w,0,0],[w,7,0],[0,7,0]);k.face([[0,7,0],[w,7,0],[0,11,0]]);}); k.set(SR,T.SLATE);k.quad([17.1,6.85,-9.8],[7.4,6.85,-9.8],[7.4,11,-4.6],[17.1,11,-4.6]);
}};
/* Paket dachtoene */
// Paket wahrzeichen2 eingebaut
