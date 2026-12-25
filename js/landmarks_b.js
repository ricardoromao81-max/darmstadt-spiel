// Wahrzeichen Teil B.
import { T, Kit, offsetPoly, circle, rect } from './landmarks_kit.js';
const { sin, cos, PI, max, min, abs, floor } = Math;
const RED = 0xa06a56, REDL = 0xb07d68, SLATE = 0x474b52, TILE = 0x8a4a38, COPPER = 0x6f9f8c, GOLD = 0xe0a53a;
const oc8 = { facet:1, a0:PI/8, a1:2*PI+PI/8 }, o8 = q => circle(0,0,q,8,PI/8);
const rot4 = { facet:1, a0:PI/4, a1:2*PI+PI/4 };
export const B = {};

B.ludwigskirche = { ids:['8bcfbb0f-6efd-46e2-babf-0398f26ee956'], c:[79.2,528.8], ang:.2049, door:[0,-29], foot:circle(0,.2,23.2,28).map(q=>abs(q[0])<9?[q[0],q[1]<0?-27:27.3]:q), build(k) {
  // Rosa Sandsteinputz, cremeweiße Felder zwischen 24 Lisenen, dunkle Kuppel (Fotos St. Ludwig)
  const P=0xd3978e,S=0xc48479,SD=0xba776f,CR=0xe9e3d3,DK=0x3b444c; k.push().move(0,0,.2);
  const R=22.9,H=16.4,SO=4.7,n=24,sg=k.hi?96:36;
  k.set(SD,T.ASHLAR,16,6); k.lathe(0,0,[[R+.45,-1],[R+.45,.9],[R+.25,1.05]],sg); k.set(P,T.ASHLAR,18,7); k.lathe(0,0,[[R+.25,1.05],[R+.25,SO-.45]],sg);
  k.set(S); k.lathe(0,0,[[R+.25,SO-.45],[R+.36,SO-.38],[R+.42,SO-.2],[R+.3,SO-.05],[R,SO]],sg);
  k.set(CR); k.lathe(0,0,[[R,SO],[R,H-3.2]],sg);
  k.set(P); k.lathe(0,0,[[R,H-3.2],[R+.16,H-3.15],[R+.16,H-2.75]],sg); k.set(DK); k.lathe(0,0,[[R+.16,H-2.75],[R+.22,H-2.7],[R+.22,H-2.5],[R+.12,H-2.45]],sg); k.set(P); k.lathe(0,0,[[R+.12,H-2.45],[R+.12,H-1.25]],sg);
  k.set(S); k.lathe(0,0,[[R+.12,H-1.25],[R+.3,H-1.15],[R+.36,H-.95]],sg); k.lathe(0,0,[[R+.36,H-.62],[R+.95,H-.55],[R+.98,H-.3],[R+1.12,H-.12],[R+1.12,H],[R+.9,H+.06]],sg);
  if(k.hi){ const m=144; for(let i=0;i<m;i++){const a=(i+.5)/m*2*PI; if(abs(cos(a))*R<8.2)continue; k.push().rotY(-a).move(R+.3,0,0);k.box(0,H-1,-.2,.52,H-.58,.2,'xY');k.pop();} } else k.lathe(0,0,[[R+.36,H-.95],[R+.5,H-.62]],sg);
  for(let i=0;i<n;i++){const a=i/n*2*PI; if(abs(cos(a))*R<8.4)continue; k.push().rotY(-a).move(R-.1,0,0); k.set(P);k.box(0,SO,-.62,.28,H-3.7,.62,'x');k.set(S);k.box(0,H-3.7,-.72,.36,H-3.5,.72,'x');k.box(0,H-3.5,-.82,.44,H-3.2,.82,'x');k.box(0,SO,-.72,.38,SO+.45,.72,'x');k.pop();}
  k.set(0x4a5258,T.SEAM); k.lathe(0,0,[[R+.95,H+.05],[17.7,H+.9]],sg);
  k.set(DK,T.SEAM); const y=H+.9,Rd=17.2; k.lathe(0,0,[[17.75,y-.2],[17.75,y+.25],[17.35,y+.3],[17.35,y+.55]],sg);
  const D=[],m=k.hi?22:9,A=1.29; for(let i=0;i<=m;i++){const a=A*i/m;D.push([cos(a)*Rd,y+.55+sin(a)*Rd*.985]);} k.set(0x62776d,T.SEAM); k.lathe(0,0,D,k.hi?144:48,{rib:k.hi?a=>1+.006*Math.pow(max(0,cos(a*36)),6):undefined});
  const t=D[m]; if(k.hi){k.set(0x8fa79c);for(let i=0;i<36;i++){const g=i/36*2*PI,v=.62+.2*((i*7)%5)/5;for(let j=0;j<3;j++){const a0=A-(A-v)*j/3,a1=A-(A-v)*(j+1)/3,p=(a,s,o)=>[cos(a)*(Rd+.12)*cos(g)-s*sin(g)*o,y+.55+sin(a)*(Rd+.12)*.985,cos(a)*(Rd+.12)*sin(g)+s*cos(g)*o],o0=.17*(1-j/3),o1=.17*(1-(j+1)/3);k.quad(p(a1,-1,o1),p(a0,-1,o0),p(a0,1,o0),p(a1,1,o1));k.quad(p(a1,1,o1),p(a0,1,o0),p(a0,-1,o0),p(a1,-1,o1));}}} k.set(0x2f373d);k.lathe(0,0,[[t[0]+.15,t[1]-.15],[t[0]+.4,t[1]+.1],[t[0]+.4,t[1]+.3],[t[0]-.2,t[1]+.35]],k.hi?64:24); k.set(0x5a7480,T.CURTAIN,12,12);k.lathe(0,0,[[t[0]-.2,t[1]+.32],[2.4,t[1]+1],[0,t[1]+1.25]],k.hi?48:18);
  if(k.hi){k.set(0x9aa3a8);let q0=null;for(let i=0;i<=24;i++){const a=i/24*2*PI,q=[cos(a)*(t[0]+.2),t[1]+1.15,sin(a)*(t[0]+.2)];if(q0)k.rod(q0,q,.03,4);if(i%2)k.rod([q[0],t[1]+.3,q[2]],q,.03,4);q0=q;}}
  k.set(0xc9b27a,T.GOLD);k.ball(0,t[1]+1.5,0,.3,12);k.box(-.07,t[1]+1.5,-.07,.07,t[1]+5,.07);k.box(-.95,t[1]+3.7,-.06,.95,t[1]+3.84,.06);
  // Portalvorbau im Norden: Rundbogennische mit vergoldeter Archivolte, Relief der Himmelskönigin, blaue Tür
  k.push().rotY(PI).move(0,0,22); const w=8.1,PH=H,Z=5.4;
  k.wall([-w,Z],[w,Z],W2=>{ const u=W2/2; k.set(P); k.facade(W2,0,PH,[{y:.9,h:12.3,w:6.7,us:[u],arch:1,fill:[P],d:1.15,seg:28,sill:0}]);
    k.set(SD,T.ASHLAR,16,6);for(const s of[0,1])k.box(s?u+3.35:0,0,0,s?W2:u-3.35,1.1,.2,'z');
    const yA=9.85,rA=3.35; for(const s of[-1,1]){k.set(P);k.box(u+s*3.95-.6,.9,0,u+s*3.95+.6,yA-1.15,.2,'z');k.set(GOLD,T.GILD);k.box(u+s*3.95-.65,yA-1.15,0,u+s*3.95+.65,yA-.25,.32,'z');k.set(0xd2a44c,T.GOLD);k.box(u+s*3.95-.78,yA-.25,0,u+s*3.95+.78,yA-.05,.42,'z');k.box(u+s*3.95-.7,yA-1.3,0,u+s*3.95+.7,yA-1.15,.3,'z');}
    const N=k.hi?36:12; const ring=(r0,r1,z,c)=>{k.set(...c);for(let i=0;i<N;i++){const a=PI*i/N,b=PI*(i+1)/N;const q=(r,g,zz)=>[u+cos(g)*r,yA+sin(g)*r,zz];k.quad(q(r0,a,z),q(r1,a,z),q(r1,b,z),q(r0,b,z));k.quad(q(r1,a,z),q(r1,a,0),q(r1,b,0),q(r1,b,z));k.quad(q(r0,a,0),q(r0,a,z),q(r0,b,z),q(r0,b,0));}}; ring(rA,rA+.62,.14,[P]);ring(rA+.62,rA+.95,.26,[0xc8983f,T.GILD]);ring(rA+.95,rA+1.2,.34,[DK]);
    k.set(S);k.box(u-3.35,yA-.95,-1.15,u+3.35,yA-.55,-.7,'z');k.box(u-3.35,yA-.55,-1.15,u+3.35,yA-.35,-.55,'z');
    k.push().move(u,yA-.3,-.95);k.set(0x8d4a44,T.PLAIN);k.box(-1.5,-.05,-.15,1.5,.2,.35);k.figure(0,.2,.1,2.35,0,{robe:1});for(const s of[-1,1]){k.figure(s*1.15,.1,.1,1.5,-s*.9,{robe:1,armL:[[.24,1.2,.1],[.12,1.28,.3]]});}k.pop();
    k.set(S);k.box(u-1.75,1.0,-1.15,u-1.25,5.7,-.95,'z');k.box(u+1.25,1.0,-1.15,u+1.75,5.7,-.95,'z');k.box(u-1.75,5.7,-1.15,u+1.75,6.2,-.95,'z');k.box(u-2.05,6.2,-1.15,u+2.05,6.65,-.6,'z');k.set(DK);k.box(u-2.1,6.65,-1.15,u+2.1,6.72,-.55,'z');
    k.set(0x24596b);k.box(u-1.25,1.0,-1.15,u+1.25,5.7,-1.05,'z');k.set(0x9fb6bd,T.WIN,4,2,30);k.quad([u-1.1,4.55,-1.03],[u+1.1,4.55,-1.03],[u+1.1,5.6,-1.03],[u-1.1,5.6,-1.03],[[0,0],[1,0],[1,1],[0,1]]);k.set(0x2f6d80);for(const s of[-1,1])for(const yy of[1.2,2.9])k.box(u+s*.6-.45,yy,-1.05,u+s*.6+.45,yy+1.45,-1,'z');k.set(0x173a46);k.box(u-.03,1,-1.05,u+.03,4.5,-.98,'z');
    k.set(P);k.box(-.1,PH-2.3,-1,W2+.1,PH-1.25,.12,'z');k.set(DK);k.box(-.15,PH-2.6,-1,W2+.15,PH-2.45,.18,'z');k.set(S);k.box(-.2,PH-1.25,-1,W2+.2,PH-.95,.3,'z');if(k.hi)for(let i=0;i<22;i++)k.box((i+.25)*W2/22,PH-.95,0,(i+.75)*W2/22,PH-.6,.62,'zY');k.box(-.75,PH-.6,-2,W2+.75,PH-.3,.8,'z');k.box(-.9,PH-.3,-2,W2+.9,PH,.95,'z');
    const top=PH+4; k.set(P);k.shape([[.3,PH],[W2-.3,PH],[u,top-.5]],-7,.2); k.set(S); for(const s of[-1,1]){const L=Math.hypot(u+.9,4),g=Math.atan2(4,u+.9);k.push().move(s<0?-.9:W2+.9,PH,0);if(s>0)k.rotY(PI);k.rotZ(g);k.box(0,-.05,s<0?0:-.7,L,.3,s<0?.7:0);k.box(-.05,.3,s<0?-.4:-.95,L+.1,.5,s<0?.95:.4);k.pop();} });
  for(const s of[-1,1]){k.wall(s<0?[-w,-3]:[w,Z],s<0?[-w,Z]:[w,-3],w2=>{k.set(P);k.quad([0,0,0],[w2,0,0],[w2,PH,0],[0,PH,0]);k.set(SD,T.ASHLAR,16,6);k.box(0,0,0,w2,1.1,.2,'z');k.set(DK);k.box(0,PH-2.6,0,w2,PH-2.45,.14,'z');k.set(S);k.box(0,PH-1.25,0,w2,PH-.95,.3,'z');k.box(0,PH-.6,0,w2,PH,.85,'z');});}
  k.set(0x66716a,T.SEAM);k.quad([-w-1,PH+.35,Z+.9],[0,PH+4.45,Z+.9],[0,PH+4.45,-5],[-w-1,PH+.35,-5]);k.quad([w+1,PH+.35,Z+.9],[0,PH+4.45,Z+.9],[0,PH+4.45,-5],[w+1,PH+.35,-5]);
  k.set(0xa89a8a,T.ASHLAR,14,3); for(let i=0;i<6;i++)k.box(-4.6-i*.0,i*.16,Z-1.2,4.6,(i+1)*.16,Z+2.6-i*.38,'yz'); k.pop();
  k.set(P,T.ASHLAR,18,7); k.walls(rect(-7.9,20,7.9,27.1),W2=>{k.set(P,T.ASHLAR,18,7);k.facade(W2,0,14,W2>10?[{y:4,h:6,w:1.6,us:[W2*.25,W2*.75],arch:1,cols:2,rows:6,fr:{c:S,w:.25,t:.1}}]:[]);k.set(S);k.box(0,13.4,0,W2,14.1,.5,'z');}); k.set(0x4a5258,T.SEAM);k.roof(-7.9,17,7.9,27.1,14.1,1.9,{ax:'z',hip0:0,hip1:0,ov:.4,gable:[[0xca,0x8b,0x83],[T.PLAIN,0,0,0]]}); k.pop();
}};

const schweif = (k,w,y,H,W,S,o={}) => { // geschweifter Renaissancegiebel in Wandkoordinaten
  const h=H; const L=[[0,0],[0,h*.08],[w*.07,h*.10],[w*.055,h*.18],[w*.09,h*.27],[w*.16,h*.32],[w*.16,h*.37],[w*.21,h*.385],[w*.20,h*.46],[w*.235,h*.55],[w*.30,h*.60],[w*.30,h*.66],[w*.35,h*.675],[w*.35,h*.74],[w*.40,h*.83],[w*.5,h*.90]]; const p=[...L,...L.slice(0,-1).reverse().map(q=>[w-q[0],q[1]])].map(q=>[q[0],q[1]+y]);
  k.set(W); k.shape(p,-.45,0); k.set(S); for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)continue;k.push().move(a[0],a[1],0).rotZ(Math.atan2(b[1]-a[1],b[0]-a[0])).box(-.04,-.06,-.55,l+.04,.14,.14);k.pop();}
  for(const [f,g] of[[.0,0],[.16,.37],[.30,.66]])k.box(w*f,y+h*g-.12,0,w-w*f,y+h*g+.12,.14,'z'); for(const q of[[w*.04,.09],[w*.96,.09],[w*.18,.38],[w*.82,.38],[w*.325,.67],[w*.675,.67],[w*.5,.90]])k.lathe(q[0],-.2,[[.17,y+h*q[1]],[.07,y+h*q[1]+.25],[.21,y+h*q[1]+.5],[.02,y+h*q[1]+1.25]],8);
  const wi=(u,yy,ww,hh)=>{k.set(0xe8e4da,T.WIN,2,3,floor(k.rnd()*255));k.quad([u-ww/2,yy,.04],[u+ww/2,yy,.04],[u+ww/2,yy+hh,.04],[u-ww/2,yy+hh,.04],[[0,0],[1,0],[1,1],[0,1]]);k.set(S);k.box(u-ww/2-.16,yy,0,u-ww/2,yy+hh,.1);k.box(u+ww/2,yy,0,u+ww/2+.16,yy+hh,.1);k.box(u-ww/2-.2,yy+hh,0,u+ww/2+.2,yy+hh+.17,.12);k.box(u-ww/2-.2,yy-.15,0,u+ww/2+.2,yy,.14);};
  if(w>5){for(const f of (w>9?[.27,.5,.73]:[.35,.65]))wi(w*f,y+h*.10,w>9?1.15:.85,h*.19);wi(w*(w>9?.40:.5),y+h*.42,.95,h*.17);if(w>9)wi(w*.60,y+h*.42,.95,h*.17);wi(w*.5,y+h*.695,.7,h*.11);} else {wi(w*.5,y+h*.12,.95,h*.2);wi(w*.5,y+h*.43,.6,h*.14);}
};

B.altes_rathaus = { ids:['ead578e9-f859-42c3-81e1-468d1783b7ea'], c:[337.1,74.7], ang:-.7097, door:[-9.5,-1.5], foot:[[-5.7,-14.7],[5.6,-14.7],[5.8,15.6],[-5.8,15.7],[-5.7,-4.5],[-8.5,-4.5],[-8.5,-8.9],[-5.7,-8.9]], build(k) {
  const W=0xeee6d4,S=0xa2644f; const fr={c:S,w:.2,t:.1}; const P=rect(-5.7,-14.7,5.7,15.6),E=10.6;
  k.walls(P,(w,i,a,b)=>{ const long=w>20; k.set(W); const n=long?9:3; const west=a[0]<0&&b[0]<0; const F=u=>west&&long&&abs((-14.7+0)+0)<0; k.facade(w,0,E,[{y:west?.9:1.0,h:3.1,w:1.9,n,m:.5,arch:1,cols:2,rows:3,fr,d:.35},{y:5.6,h:2.5,w:1.75,n,m:.5,cols:3,rows:3,fr,d:.25},{y:8.65,h:1.35,w:1.75,n,m:.5,cols:3,rows:1,fr,d:.2}]); k.set(S);k.box(0,4.75,0,w,5.0,.14,'z');k.set(S,T.ASHLAR,8,4);k.box(0,0,0,w,.7,.12,'z');for(let y=.7;y<E-.3;y+=.8){const l=(floor(y/.8)%2)?.8:.5;k.box(0,y,0,l,y+.8,.06,'z');k.box(w-l,y,0,w,y+.8,.06,'z');}
    if(!long)schweif(k,w,E,9.2,W,S); });
  k.set(S);k.band(P,E-.25,E+.05,.12,.2); k.set(0x7f4736,T.TILE); k.roof(-5.7,-14.4,5.7,15.3,E,8.0,{ax:'z',hip0:0,hip1:0,ov:.3});
  // Zwerchgiebel zum Marktplatz und Gauben
  k.wall([-5.75,-14.7],[-5.75,15.6],w=>{ for(const u of[17.6,25.6]){k.push().move(u-2.3,0,.0);schweif(k,4.6,E-.05,6.2,W,S);k.set(0x7f4736,T.TILE);k.quad([0,E+.3,-.3],[2.3,E+4.9,-.3],[2.3,E+4.9,-3.6],[0,E+.3,-.6]);k.quad([4.6,E+.3,-.3],[2.3,E+4.9,-.3],[2.3,E+4.9,-3.6],[4.6,E+.3,-.6]);k.pop();} k.dormer(2.8,E+1.3,1.2,1.3,-1.1,1.6,{wall:0x6b4030,roof:[0x7f4736,T.TILE]});});
  k.wall([5.75,15.6],[5.75,-14.7],w=>{for(let i=0;i<6;i++)k.dormer((i+.5)*w/6,E+1.3,1.2,1.3,-1.1,1.6,{wall:0x6b4030,roof:[0x7f4736,T.TILE]});});
  // Treppenturm mit Prunkportal
  k.push().move(-7.1,0,-6.7); const TP=rect(-1.6,-2.2,2.0,2.2),TE=14.6; k.walls(TP,(w,i,a,b)=>{ const front=a[0]<0&&b[0]<0; k.set(W);k.facade(w,0,TE,[...(front?[{y:.5,h:2.7,w:1.45,us:[w/2],arch:1,fill:[0x46311f],d:.4,fr:{c:S,w:.3,t:.2},sill:0}]:[]),...[5.7,8.4,11.3].map((y,j)=>({y,h:1.7,w:.95,us:[w/2+(j%2?.35:-.35)],cols:2,rows:3,fr,d:.22}))]); k.set(S,T.ASHLAR,8,4);for(let y=0;y<TE-.3;y+=.8){const l=(floor(y/.8)%2)?.75:.45;k.box(0,y,0,l,y+.8,.07,'z');k.box(w-l,y,0,w,y+.8,.07,'z');}
      if(front){k.set(S);for(const s of[-1,1])k.column(w/2+s*1.35,.35,.3,3.6,.19);k.box(w/2-1.8,3.6,0,w/2+1.8,4.1,.65);k.shape([[w/2-1.7,4.1],[w/2+1.7,4.1],[w/2+.8,4.9],[w/2+.55,5.4],[w/2-.55,5.4],[w/2-.8,4.9]],0,.35);k.set(0xcaa35a,T.MOSAIC);k.shape(circle(w/2,4.65,.36,12),.36,.42);k.set(0x9c8f80,T.ASHLAR,10,3);for(let j=0;j<3;j++)k.box(w/2-1.9,j*.16,0,w/2+1.9,(j+1)*.16,1.5-j*.35,'yz');} });
  k.set(S);k.band(TP,TE-.2,TE+.1,.15,.2); k.push().move(.2,0,0); k.set(SLATE,T.SLATE);k.lathe(0,0,[[3.35,TE+.1],[3.15,TE+1.2],[2.3,TE+2.2],[1.35,TE+2.9],[1.1,TE+3.4]],4,rot4);k.set(0xddd2bb);k.walls(rect(-.72,-.72,.72,.72),w=>k.facade(w,TE+3.3,TE+5.1,[{y:TE+3.6,h:1.2,w:.6,us:[w/2],arch:1,fill:[0x2a241c],d:.1}]));k.set(SLATE,T.SLATE);k.lathe(0,0,[[1.3,TE+5.1],[1.2,TE+5.8],[.5,TE+6.8],[.16,TE+7.6],[.04,TE+9.4]],4,rot4);k.set(GOLD,T.GOLD);k.ball(0,TE+9.5,0,.2,8);k.pop();
  k.wall([-1.68,-2.2],[-1.68,2.2],w=>{k.set(0xf0ead8,T.CLOCK);const C=circle(w/2,13.75,.62,20);k.face(C.map(q=>[q[0],q[1],.03]),C.map(q=>[(q[0]-w/2)/.62,(q[1]-13.75)/.62]));}); k.pop();
  // glaeserner Aufzug von 2003 an der Rueckseite
  k.set(0x5d7680,T.CURTAIN,14,26);k.walls(rect(8.2,-10.8,10.6,-8.3),w=>k.quad([0,0,0],[w,0,0],[w,9.4,0],[0,9.4,0]));k.walls(rect(5.6,-10.3,8.3,-8.9),w=>k.quad([0,5.4,0],[w,5.4,0],[w,8.4,0],[0,8.4,0]));k.set(0x7d8488);k.box(8,9.4,-11,10.8,9.6,-8.1);k.box(5.6,8.4,-10.4,8.3,8.55,-8.8);k.box(5.6,5.2,-10.4,8.3,5.4,-8.8);
}};

B.hauptbahnhof = { ids:['b6fa8260-098b-4d48-b7fa-3afae5eb655d'], c:[-1467.3,23.9], ang:.0775, door:[25,2], heavy:1, foot:[[-40.2,-5.1],[-40.2,6.2],[-31.9,6.3],[-31.8,19.1],[-14.5,22.1],[-14.5,38.1],[23.2,38.2],[23.3,-35],[20.2,-46.1],[-7.5,-44.3],[-7.1,-10.1],[-28.6,-14]], build(k) {
  const W=0xe2d2ae,S=0xc4a57c,R=[0x8a5240,T.TILE]; const fr={c:S,w:.22,t:.1};
  // Haupthalle quer, grosses gewoelbtes Dach, Giebelfront zum Vorplatz (Osten)
  const z0=-12,z1=16,zm=2,hw=14,HE=11.5,F=24.2; 
  const arc=(r,n,sag=.62)=>Array.from({length:n+1},(_,i)=>{const a=PI-PI*i/n;return [cos(a)*r,sin(a)*r*sag];});
  k.wall([F,z1],[F,z0],w=>{ const u=w/2; const n=k.hi?24:10; const A=arc(hw,n); k.set(W,T.ASHLAR,14,6); 
    k.facade(w,0,HE,[{y:0,h:3.9,w:2.3,us:[u-5.2,u-2.6,u,u+2.6,u+5.2],fill:[0x2e3a3c,T.CURTAIN,12,20],d:.8,fr:{c:S,w:.15,t:.1},sill:0},{y:1.4,h:2.5,w:1.6,us:[u-10.4,u+10.4],cols:2,rows:3,fr,d:.3}].slice(0,1)); 
    k.set(W); k.shape([...A.map(q=>[u+q[0],HE+q[1]])],-.6,0); k.set(S); for(let i=0;i<n;i++){const a=A[i],b=A[i+1];k.quad([u+a[0],HE+a[1],.35],[u+b[0],HE+b[1],.35],[u+b[0]*.955,HE+b[1]*.93,.35],[u+a[0]*.955,HE+a[1]*.93,.35]);k.quad([u+a[0]*.955,HE+a[1]*.93,.35],[u+b[0]*.955,HE+b[1]*.93,.35],[u+b[0]*.955,HE+b[1]*.93,0],[u+a[0]*.955,HE+a[1]*.93,0]);}
    // fuenf hohe Fenster unter gemeinsamem Bogen
    for(let i=-2;i<=2;i++){const x=u+i*4.1,top=HE+[5.6,4.7,2.6][abs(i)]; k.set(0x5b4a38,T.WIN,4,9,i*31+99); const wv=1.55; k.quad([x-wv,5.6,.03],[x+wv,5.6,.03],[x+wv,top,.03],[x-wv,top,.03],[[0,0],[1,0],[1,1],[0,1]]); k.set(S);for(const s of[-1,1]){k.box(x+s*(wv+.22)-.22,5.3,0,x+s*(wv+.22)+.22,top+.1,.35,'z');} k.box(x-wv-.45,top,0,x+wv+.45,top+.4,.38,'z');k.box(x-wv-.45,5.2,0,x+wv+.45,5.6,.42,'z');}
    // Reliefs von Heinrich Jobst ueber den Eingaengen
    k.set(0xb8956b,T.ASHLAR,20,20);for(let i=-2;i<=2;i++){k.box(u+i*2.6-.95,4.15,0,u+i*2.6+.95,5.0,.12,'z');}
    k.set(0xf2ecdc,T.CLOCK);const c=circle(u,HE+7.0,.95,24);k.face(c.map(q=>[q[0],q[1],.12]),c.map(q=>[(q[0]-u)/.95,(q[1]-HE-7.0)/.95]));
    for(const s of[-1,1]){k.set(S,T.ASHLAR,14,6);const x=u+s*(hw-.9);k.box(x-1.1,0,0,x+1.1,HE+2.2,.7,'z');k.set(S);k.box(x-1.35,HE+2.2,-.5,x+1.35,HE+2.7,.95);k.ball(x,HE+3.3,.2,.7,12);}
    // Vordach
    k.set(0x5c6a62,T.SEAM);k.box(u-8.2,4.0,.1,u+8.2,4.22,3.8);k.set(0x3a423e);if(k.hi)for(const x of[-7.5,-2.5,2.5,7.5])k.rod([u+x,4.2,3.6],[u+x,7.0,.1],.05,5); });
  k.sign('HAUPTBAHNHOF',28.1,4.35,zm,.75,{color:'#e8e2cf',ry:PI/2,glow:1});
  { const n=k.hi?20:8,A=arc(hw+.5,n); k.set(...R); for(let i=0;i<n;i++){const a=A[i],b=A[i+1];k.quad([F+.35,HE+a[1],zm+a[0]],[F+.35,HE+b[1],zm+b[0]],[-14.8,HE+b[1],zm+b[0]],[-14.8,HE+a[1],zm+a[0]]);} k.wall([-14.5,z0],[-14.5,z1],w=>{k.set(W);k.facade(w,0,HE,[{y:6.2,h:3.8,w:2.4,n:5,m:2,cols:3,rows:4,fr,d:.3}]);k.shape(arc(hw,n).map(q=>[w/2+q[0],HE+q[1]]),-.3,0);}); }
  for(const [a,b] of[[[-14.5,z1],[F,z1]],[[F,z0],[-14.5,z0]]])k.wall(a,b,w=>{k.set(W);k.facade(w,6,HE,[{y:7.6,h:2.6,w:1.8,step:4.2,m:1,cols:2,rows:3,fr,d:.3}]);k.set(S);k.box(0,HE-.4,0,w,HE+.1,.4,'z');});
  // Seitenfluegel
  const wing=(x0,z0,x1,z1,H,rh,o={})=>{const P=rect(x0,z0,x1,z1);k.walls(P,w=>{k.set(S,T.ASHLAR,14,6);k.box(0,0,0,w,1,.1,'z');k.set(W);k.facade(w,0,H,w>3?[{y:1.5,h:3.0,w:1.7,step:3.6,m:.4,arch:o.arch??3,cols:2,rows:4,fr,d:.3},...(H>8?[{y:6.2,h:2.1,w:1.4,step:3.6,m:.4,cols:2,rows:3,fr,d:.25}]:[])]:[]);k.set(S);k.box(0,H-.35,0,w,H+.05,.35,'z');});k.set(...R);k.roof(x0,z0,x1,z1,H,rh,{ov:.6,hip:o.hip??1});};
  wing(-7.1,-34,22.9,z0,7.6,6.2); wing(-7.4,-44.4,20.3,-34,9.2,6.8,{hip:.8,arch:1}); wing(-14.4,16,22.9,31,7.6,6.2); wing(-14.4,30.5,22.9,38.2,9.2,5.6,{hip:.8,arch:1});
  // Fuerstenbahnhof: halbrunder Vorbau am Suedende
  k.push().move(13.7,0,38.2);k.set(W);k.walls([...circle(0,0,4.6,16)],w=>{k.set(W);k.facade(w,0,5.6,[{y:1.3,h:3,w:1.0,us:[w/2],arch:1,cols:1,rows:4,fr,d:.25}]);});k.set(0x5f8b7b,T.SEAM);k.lathe(0,0,[[5.0,5.6],[4.8,6.5],[3.6,8.0],[1.6,8.9],[.3,9.3],[.05,10.4]],24);k.pop();
  // Querbahnsteig zu den Gleisen
  const Q=[[-40.2,-5.1],[-40.2,6.2],[-31.9,6.3],[-31.8,19.1],[-14.5,19.1],[-14.5,-10.3],[-24,-10.3],[-24,-13.9],[-28.6,-14],[-28.6,-5]];k.walls(Q,w=>{k.set(W);k.facade(w,0,9,w>4?[{y:4.6,h:3.0,w:2.2,step:3.6,m:.4,cols:3,rows:3,fr,d:.3}]:[]);});k.set(0x6f7672,T.SEAM);k.band(Q,8.6,9.1,.4);k.flat(Q,9.05);k.set(...R);k.roof(-38,-4.6,-14.5,5.8,9.1,4.2,{ax:'x',hip0:0,hip1:0,ov:.3,gable:[[0xe2,0xd2,0xae],[0,0,0,0]]});
  // Uhrtuermchen auf dem First
  k.push().move(5,0,zm);k.set(W);const y=HE+8.6;k.walls(o8(1.5),w=>{k.facade(w,y-.6,y+2.6,[{y:y+.5,h:1.5,w:.6,us:[w/2],arch:1,fill:[0x2b2a26],d:.1}]);});k.set(0x5f8b7b,T.SEAM);k.lathe(0,0,[[1.95,y+2.6],[1.8,y+3.3],[1.0,y+4.3],[.3,y+4.9],[.05,y+7]],8,oc8);k.pop();
}};

B.ausstellungsgebaeude = { ids:['fef3899b-c374-4660-b616-5c653bf83980'], c:[1182.2,-458.3], ang:.2227, door:[-3,41], foot:[[-13.2,40.7],[1.9,38.2],[13.8,33.4],[13.7,-27.7],[7,-40.4],[-11.9,-40.2],[-13.7,-28.5],[-13.7,-19.3],[-11.3,-10.5]], build(k) {
  const W=0xc9c6bc,L=0xd6d3c9,S=0x9b958a,C=0x6f9686; const Y=4.2; // Terrassenhoehe ueber dem Strassenniveau
  k.set(0xb9b4a8,T.RUBBLE,7); const P=this.foot; k.walls(P,w=>{k.facade(w,0,Y,[]);}); k.set(0xa8a295,T.PAVE);k.flat(P,Y);
  const hall=(x0,z0,x1,z1,H,rh,o={})=>{const R=rect(x0,z0,x1,z1);k.walls(R,w=>{k.set(W);k.facade(w,Y-.1,H,o.win===0?[]:[{y:Y+1.3,h:2.7,w:1.5,step:3.4,m:.6,cols:3,rows:4,wc:0xe6e3d8,d:.25}]);k.set(L);const n=max(1,Math.round((w-1.2)/3.4));for(let i=0;i<=n;i++)k.box(.6+(w-1.2)*i/n-.28,Y,0,.6+(w-1.2)*i/n+.28,H-.7,.12,'z');k.set(0x7f8d86,T.MOSAIC);k.quad([0,H-.95,.02],[w,H-.95,.02],[w,H-.7,.02],[0,H-.7,.02]);k.set(L);k.box(-.3,H-.5,0,w+.3,H,.45,'z');});k.set(C,T.SEAM);const a=offsetPoly(R,.3),b=offsetPoly(R,-2.2),c=offsetPoly(R,-3.2);k.loft(a,H,b,H+rh);k.set(0x5a7078,T.CURTAIN,9,9);k.loft(b,H+rh,c,H+rh+.9);k.flat(c,H+rh+.9);};
  hall(3.4,-27.7,13.7,33.4,Y+7.2,2.6); hall(-13.3,-27,-5,17.9,Y+7.2,2.6,{}); hall(-5.0,-27.7,3.4,-10.4,Y+7.2,2.4); hall(-11.2,-10.4,3.4,17.9,Y+8.6,3.0,{});
  // Eingangspavillon mit gestaffeltem Zeltdach
  hall(-11.9,-40.2,7,-27.7,Y+6.0,2.2); 
  const E=rect(-13.2,18,1.8,33.5),EH=Y+10.5; k.walls(E,(w,i,a,b)=>{const front=a[1]>30&&b[1]>30;k.set(W);k.facade(w,Y-.1,EH,front?[{y:Y,h:4.4,w:2.0,us:[w/2-2.7,w/2,w/2+2.7],fill:[0x3a4640,T.CURTAIN,10,14],d:.9,fr:{c:0xb8a98a,w:.25,t:.15},sill:0},{y:Y+6.2,h:1.9,w:1.1,n:5,m:2,cols:2,rows:3,wc:0xe6e3d8}]:[{y:Y+1.5,h:3,w:1.4,step:3.6,m:1,cols:2,rows:4,wc:0xe6e3d8},{y:Y+6.2,h:1.9,w:1.1,n:4,m:2,cols:2,rows:3,wc:0xe6e3d8}]);k.set(L);for(const u of[.7,w-.7])k.box(u-.7,Y,0,u+.7,EH-.6,.22,'z');k.set(0xb08a45,T.GILD);k.quad([1.4,EH-1.5,.03],[w-1.4,EH-1.5,.03],[w-1.4,EH-.75,.03],[1.4,EH-.75,.03]);k.set(L);k.box(-.4,EH-.6,0,w+.4,EH,.55,'z');});
  k.set(C,T.SEAM);k.loft(offsetPoly(E,.5),EH,offsetPoly(E,-1.6),EH+2.4);k.loft(offsetPoly(E,-1.6),EH+2.4,offsetPoly(E,-1.8),EH+3.4);k.loft(offsetPoly(E,-1.45),EH+3.4,offsetPoly(E,-4.2),EH+6.2);k.pyramid(offsetPoly(E,-4.2),EH+6.2,-5.7,25.75,2.6);k.set(GOLD,T.GOLD);k.ball(-5.7,EH+9.0,25.75,.35,10);
  // Freitreppe im Sueden mit Saeulenpavillon und Brunnenhaus
  k.set(0xb4aea2,T.ASHLAR,14,3);for(let i=0;i<14;i++)k.box(-9.5,Y-(i+1)*.3,33.5+i*.36+2.2,-2.2,Y-i*.3,33.5+(i+1)*.36+2.2,'yz');k.box(-9.5,0,33.4,-2.2,Y,35.7,'y');for(const x of[-10,-1.7])k.box(x-.4,0,33.4,x+.4,Y+.9,40.6);
  k.push().move(1.5,Y,36.6);k.set(0x8d8a86);for(const [x,z] of[[-1.5,-1.5],[1.5,-1.5],[1.5,1.5],[-1.5,1.5]])k.column(x,z,0,2.7,.2);k.set(L);k.box(-1.9,2.7,-1.9,1.9,3.1,1.9);k.set(C,T.SEAM);k.lathe(0,0,[[2.9,3.1],[1.5,3.9],[.1,4.8]],4,rot4);k.pop(); 
  // Pergolen aus Betonpfeilern, mit Wein bewachsen
  k.set(0xc4c0b6);for(let r=0;r<2;r++){const x=-14.6-r*3.0,y=0;k.set(0xc4c0b6);for(let i=0;i<11;i++){const z=-17+i*3.4;k.box(x-.22,y,z-.22,x+.22,2.9+(1-r)*1.2,z+.22);}k.box(x-.18,2.9+(1-r)*1.2,-17.6,x+.18,3.2+(1-r)*1.2,17.6);} for(let i=0;i<(k.hi?34:12);i++){k.set(0xc4c0b6);const z=-17+i*(34/(k.hi?33:11));k.quad([-18,3.25,z-.06],[-18,3.25,z+.06],[-13.4,4.5,z+.06],[-13.4,4.5,z-.06]);} k.set(0x55702f,T.LEAF);for(let i=0;i<(k.hi?26:9);i++){const z=-17+k.rnd()*34;k.push().move(-17.5+k.rnd()*3.6,3.4+k.rnd()*.8,z).scale(1.4,.38,1.5);k.ball(0,0,0,.8,7);k.pop();}
}};

B.orangerie = { ids:['de2cdd8e-7635-4d2b-85ff-096987d0cd9c'], c:[127.5,1635.1], ang:.0262, door:[0,11], foot:[[-25.7,-7.9],[-25.5,9.9],[25.7,9.8],[25.8,-7.7],[9.9,-7.8],[9.9,-12],[-9.6,-12],[-9.6,-7.8]], build(k) {
  const W=0xe3c18c,S=0xb98a66; const fr={c:S,w:.2,t:.1}; const E=8.3; 
  k.walls(rect(-25.6,-7.8,25.7,9.8),(w,i,a,b)=>{const south=a[1]>5&&b[1]>5;k.set(W);k.facade(w,0,E,south?[{y:.3,h:5.6,w:2.1,n:13,m:.5,arch:1,cols:3,rows:7,fr,d:.4,sill:0}]:[{y:1.4,h:3.8,w:1.4,step:4,m:.5,cols:2,rows:5,fr,d:.3}]);k.set(S);if(south){for(let j=0;j<=13;j++)if(j%2===0||j===6||j===7){const u=min(max(.5+(w-1)*j/13,.35),w-.35);k.box(u-.35,.3,0,u+.35,E-1,.16,'z');}}else for(const u of[.4,w-.4])k.box(u-.4,0,0,u+.4,E-1,.16,'z');k.set(S);k.box(0,E-1,0,w,E-.65,.22,'z');k.box(-.3,E-.3,0,w+.3,E+.1,.45,'z');k.set(0xa08a78,T.ASHLAR,12,4);k.box(0,0,0,w,.3,.2,'z');});
  const mans=(x0,z0,x1,z1,H)=>{const R=rect(x0,z0,x1,z1);k.set(SLATE,T.SLATE);const a=offsetPoly(R,.3),b=offsetPoly(R,-1.7);k.loft(a,H,b,H+3.8);k.roof(x0+1.7,z0+1.7,x1-1.7,z1-1.7,H+3.8,2.6,{ov:.15,hip:1});};
  mans(-25.6,-7.8,25.7,9.8,E+.1); 
  k.walls(rect(-9.6,-12.2,9.9,-7),w=>{k.set(W);k.facade(w,0,E,[{y:1,h:4.4,w:1.6,step:3.7,m:.8,arch:3,cols:2,rows:5,fr,d:.35}]);k.set(S);k.box(-.3,E-.3,0,w+.3,E+.1,.4,'z');});k.set(SLATE,T.SLATE);k.roof(-9.6,-12.2,9.9,-4,E+.1,3.8,{ax:'x',ov:.3,hip:1});
  // Mittelrisalit mit Giebel nach Sueden
  k.wall([-6,10.4],[6,10.4],w=>{k.set(W);k.facade(w,0,E+1,[{y:.3,h:6.2,w:2.3,us:[w/2-3.7,w/2,w/2+3.7],arch:1,cols:3,rows:7,fr:{c:S,w:.3,t:.14},d:.45,sill:0}]);k.quad([0,0,0],[0,E+1,0],[0,E+1,-.7],[0,0,-.7]);k.quad([w,0,0],[w,E+1,0],[w,E+1,-.7],[w,0,-.7]);k.set(S);for(const u of[.4,3.9-1.75+2.0-.1,w-4.05,w-.4])k.box(u-.35,.3,0,u+.35,E,.22,'z');k.box(-.2,E+.2,-.8,w+.2,E+1.1,.45);k.shape([[-.4,E+1.1],[w+.4,E+1.1],[w/2,E+4.0]],-3,.4);k.set(W);k.shape([[1.2,E+1.35],[w-1.2,E+1.35],[w/2,E+3.5]],.42,.42);k.set(S);k.push().move(w/2,E+2.1,.4).scale(1.2,1,.35);k.ball(0,0,0,.6,10);k.pop();for(const u of[0,w/2,w])k.lathe(u,.1,[[.22,E+1.1+(u===w/2?2.9:0)],[.12,E+1.5+(u===w/2?2.9:0)],[.34,E+1.9+(u===w/2?2.9:0)],[.3,E+2.3+(u===w/2?2.9:0)],[.05,E+2.6+(u===w/2?2.9:0)]],10);});
  k.wall([-25.6,9.8],[25.7,9.8],w=>{for(const u of[4,9,14,37.3,42.3,47.3])k.dormer(u,E+1.0,1.3,1.5,-.5,1.5,{wall:0xc9a878,round:1});}); k.set(0xb0a698,T.ASHLAR,14,3);for(let i=0;i<3;i++)k.box(-7,-.02,10,7,.1+i*.1,12-i*.45,'y');
}};

const spire=(k,r,y,h,mat,seg=4,o={})=>{k.set(...mat);k.lathe(0,0,[[r,y],[r*.82,y+h*.07],[.05,y+h]],seg,seg===4?rot4:oc8);};
const buttress=(k,x,z,a,H,S)=>{k.push().move(x,0,z).rotY(a);k.set(S,T.ASHLAR,8,4);k.box(-.35,0,-.2,.35,H*.55,1.3);k.box(-.35,H*.55,-.2,.35,H*.86,.75);k.set(SLATE,T.SLATE);k.quad([-.4,H*.55,1.35],[.4,H*.55,1.35],[.4,H*.55+.8,.7],[-.4,H*.55+.8,.7]);k.quad([-.4,H*.86,.8],[.4,H*.86,.8],[.4,H*.86+1,-.1],[-.4,H*.86+1,-.1]);k.pop();};

B.johanneskirche = { ids:['d78c9b77-e082-498d-afca-ce2e667faf88'], c:[-318.5,-630.1], ang:.102, door:[0,27.5], foot:[[-9.4,-19.1],[-9.2,21.6],[-4.5,21.7],[-4.5,26.1],[4.5,26.2],[4.7,21.6],[9.2,21.7],[9.4,-18.7],[6.8,-24.6],[-5.8,-24.6]], build(k) {
  const W=0x857a6c,S=0xb59c7a,RT=[0x505459,T.SLATE],GR=[0x9dbcaa,T.SEAM]; const fr={c:S,w:.25,t:.12}; const G={arch:2,cols:2,rows:8,fr,d:.4,wc:0x9a9184};
  const E=10.8; k.walls(rect(-9.3,-18.8,9.3,21.6),(w)=>{k.set(W,T.RUBBLE,6);k.facade(w,0,E,[{y:2.6,h:6.2,w:1.9,step:5.7,m:.5,...G}]);k.set(S);k.box(0,1.2,0,w,1.45,.15,'z');k.box(0,E-.3,0,w,E+.05,.25,'z');}); k.set(...RT);k.roof(-9.3,-18.8,9.3,21.6,E,11.5,{ax:'z',hip0:0,hip1:0,ov:.35,gable:[[0x85,0x7a,0x6c],[T.RUBBLE,6,0,0]]}); for(let i=0;i<=7;i++)for(const s of[-1,1])buttress(k,s*9.3,-18.4+i*5.65,s*PI/2,E,0xa08d74);
  const Ch=[[-6.6,-18.5],[-6.6,-21],[-4,-24.6],[4,-24.6],[6.8,-21],[6.8,-18.5]];k.walls(Ch,w=>{k.set(W,T.RUBBLE,6);k.facade(w,0,9.6,w>2.6&&w<10?[{y:2.6,h:5.6,w:1.4,us:[w/2],...G}]:[]);});k.set(...RT);k.pyramid(offsetPoly(Ch,.4),9.6,0,-18.2,8);
  // Turm im Sueden, 61 m, blassgruener Helm
  k.push().move(0,0,21.6);const r=4.6,TE=31,Q=rect(-r,-r,r,r);k.walls(Q,(w,i,a,b)=>{const front=a[1]>0&&b[1]>0;k.set(W,T.RUBBLE,6);k.facade(w,0,TE,[...(front?[{y:.6,h:4.4,w:2.5,us:[w/2],arch:1,fill:[0x4a3323],d:.9,fr:{c:S,w:.55,t:.25},sill:0},{y:8.4,h:6.4,w:2.6,us:[w/2],...G,cols:3}]:[{y:8.4,h:4.4,w:1.0,us:[w/2],...G}]),{y:17.2,h:2.6,w:.7,us:[w/2-1.3,w/2+1.3],...G,rows:4},{y:23.4,h:5.6,w:1.5,us:[w/2-1.5,w/2+1.5],arch:2,fill:[0x4a4238,T.TILE],fr,d:.45}]);k.set(S,T.ASHLAR,8,4);for(let y=0;y<TE-.4;y+=.8){const l=(floor(y/.8)%2)?.9:.6;k.box(0,y,0,l,y+.8,.09,'z');k.box(w-l,y,0,w,y+.8,.09,'z');}k.set(S);for(const y of[7.4,16.2,22.6])k.box(0,y,0,w,y+.3,.2,'z');if(front){k.shape([[w/2-2.7,5.4],[w/2+2.7,5.4],[w/2,8.3]],0,.5);}
      // Wimperge mit Uhr
      k.set(W,T.RUBBLE,6);k.shape([[w/2-3.2,TE],[w/2+3.2,TE],[w/2,TE+6.4]],-.5,0);k.set(S);for(const s of[-1,1]){k.push().move(w/2,TE+6.5,0).rotZ(s*1.107).box(s>0?-7.3:0,-.15,-.55,s>0?0:7.3,.15,.2);k.pop();}k.set(0xefe9da,T.CLOCK);const C=circle(w/2,TE+2.0,1.25,24);k.face(C.map(q=>[q[0],q[1],.08]),C.map(q=>[(q[0]-w/2)/1.25,(q[1]-TE-2.0)/1.25]));});
    k.set(S);k.band(Q,TE-.3,TE,.2,.1);k.flat(offsetPoly(Q,.3),TE);k.set(...GR);k.lathe(0,0,[[r*1.0,TE],[r*.93,TE+3.5],[.06,61]],8,oc8);for(const [x,z] of[[-1,-1],[1,-1],[1,1],[-1,1]]){k.push().move(x*(r-.7),0,z*(r-.7));k.set(S);k.walls(o8(.75),w=>k.quad([0,TE,0],[w,TE,0],[w,TE+2.6,0],[0,TE+2.6,0]));k.set(...GR);k.lathe(0,0,[[.95,TE+2.6],[.03,TE+6.4]],8,oc8);k.pop();}
    for(const a of[0,1,2,3]){k.push().rotY(a*PI/2);k.set(...GR);k.quad([-3.2,TE,r],[0,TE+6.3,r],[0,TE+6.3,1.0],[-3.2,TE,1.5]);k.quad([3.2,TE,r],[0,TE+6.3,r],[0,TE+6.3,1.0],[3.2,TE,1.5]);k.pop();} k.set(GOLD,T.GOLD);k.ball(0,61,0,.3,8);k.rod([0,61,0],[0,63.4,0],.05,5);k.box(-.5,62.4,-.04,.5,62.5,.04);
    // zwei runde Seitentürmchen mit offenem Obergeschoss und grünem Helm
    for(const sx of[-1,1]){k.push().move(sx*7.1,0,-.6);k.set(W,T.RUBBLE,6);k.lathe(0,0,[[2.05,0],[2.05,19.6]],24);k.set(S);for(const y of[8.2,14.4])k.lathe(0,0,[[2.05,y],[2.25,y+.15],[2.25,y+.4],[2.05,y+.5]],24);k.lathe(0,0,[[2.05,18.6],[2.4,19],[2.4,19.4],[2.05,19.6]],24);
      for(let i=0;i<5;i++){const a=PI/2+(i-2)*.62*1,y=i%2?9.6:3;k.push().move(cos(a)*2.05,0,sin(a)*2.05).rotY(PI/2-a);k.set(0x9a9184,T.WIN,1,3,60+i*30);k.face([[-.22,y,.03],[.22,y,.03],[.22,y+2,.03],[-.22,y+2,.03]],[[0,0],[1,0],[1,1],[0,1]]);k.set(S);k.box(-.36,y-.15,0,-.22,y+2.1,.1,'z');k.box(.22,y-.15,0,.36,y+2.1,.1,'z');k.pop();}
      for(let i=0;i<8;i++){const a=i/8*2*PI;k.push().move(cos(a)*2.05,0,sin(a)*2.05).rotY(PI/2-a);k.set(0x2f2b26);k.box(-.42,15.4,-.1,.42,18.1,.03,'z');k.set(S);k.box(-.56,15.2,0,-.42,18.3,.12,'z');k.box(.42,15.2,0,.56,18.3,.12,'z');k.pop();}
      k.set(...GR);k.lathe(0,0,[[2.55,19.6],[1.9,21.4],[.05,29.5]],20);k.set(GOLD,T.GOLD);k.ball(0,29.6,0,.16,8);k.rod([0,29.6,0],[0,30.8,0],.03,5);k.pop();}
    // Portalvorbau mit Giebel
    k.push().move(0,0,r);k.set(W,T.RUBBLE,6);for(const u of[-1,1])k.box(u*2.9-1,0,0,u*2.9+1,6.2,1.5,'z');k.shape([[-3.9,6.2],[-1.9,6.2],[-1.9,5.2],[-1.35,6.6],[0,7.6],[1.35,6.6],[1.9,5.2],[1.9,6.2],[3.9,6.2],[0,12.2]],0,1.5);k.set(S);for(const q of[-1,1]){k.push().move(0,12.4,.75).rotZ(q*-1.0);k.box(q>0?-.1:-7.4,-.2,-.9,q>0?7.4:.1,.18,.95);k.pop();}k.set(S);k.box(-.09,12.4,.66,.09,14,.84);k.box(-.5,13.2,.66,.5,13.4,.84);k.pop();
    k.set(0xa39a8c,T.ASHLAR,14,3);for(let i=0;i<4;i++)k.box(-2.6,i*.15,r,2.6,(i+1)*.15,r+2-i*.4,'yz');k.pop();
}};

B.pauluskirche = { ids:['ad019898-d9aa-4a64-b291-c39398328b49'], c:[712.2,1109.1], ang:.002, door:[7.5,22], foot:[[-9.4,-12.3],[-9.4,9.1],[-14.8,9.1],[-15.9,31.2],[-7.1,31.2],[-7,15.8],[4.8,15.9],[4.8,20.6],[10.2,20.5],[10.3,3.9],[15.8,3.9],[15.8,-19.1],[3.1,-23.9],[-2.5,-24],[-13.4,-17.9]], build(k) {
  const W=0xd8ccb2,ST=0xa99b84,R=[0x7f4a39,T.TILE]; const fr={c:0xb4a58c,w:.25,t:.12},G={arch:1,cols:3,rows:7,fr,d:.45,wc:0xa8a090};
  const wall=(P,H,rows)=>k.walls(P,w=>{k.set(ST,T.RUBBLE,7);k.quad([0,0,.07],[w,0,.07],[w,2.0,.07],[0,2.0,.07]);k.quad([0,2,.07],[w,2,.07],[w,2.1,0],[0,2.1,0]);k.set(W);k.facade(w,0,H,rows(w));});
  // hohes Schiff
  wall(rect(-9.4,-17,10.2,12),10.5,w=>[{y:3.6,h:5.0,w:2.6,step:6.2,m:.8,...G}]);k.set(...R);k.roof(-9.4,-17,10.2,12,10.5,12.5,{ax:'z',hip0:.35,hip1:.25,ov:.7,gable:[[0xd8,0xcc,0xb2],[0,0,0,0]]});
  wall(rect(9.8,-19,15.8,3.9),6.2,w=>[{y:2.6,h:2.4,w:1.5,step:3.8,m:.4,...G,cols:2,rows:4}]);k.set(...R);k.quad([10,10.2,-19.5],[10,10.2,4.4],[16.4,6.1,4.4],[16.4,6.1,-19.5]);k.set(W);k.face([[9.8,6.2,3.9],[15.8,6.2,3.9],[9.8,10,3.9]]);k.face([[9.8,6.2,-19],[15.8,6.2,-19],[9.8,10,-19]]);
  // Chor im Norden
  const Ch=[[-7.6,-16],[-7.6,-20.1],[-2.5,-24],[3.1,-23.9],[8,-19.6],[8,-16]];wall(Ch,8.6,w=>w>3&&w<12?[{y:3.4,h:4,w:1.5,us:[w/2],...G,cols:2}]:[]);k.set(...R);k.pyramid(offsetPoly(Ch,.6),8.6,.2,-15,9);
  // breiter burghafter Turm (55 m) neben der Freitreppe
  k.push().move(4.6,0,10.6);const a=5.6,b=5.0,TE=33,Q=rect(-a,-b,a,b);k.walls(Q,(w,i,p,q)=>{const front=p[1]>0&&q[1]>0;k.set(ST,T.RUBBLE,8);k.facade(w,0,9,front?[{y:2.2,h:4.6,w:2.8,us:[w/2-2],arch:1,fill:[0x4c3424],d:.9,fr:{c:0xb4a58c,w:.6,t:.25},sill:0}]:[]);k.set(W);k.facade(w,9,TE,[{y:12,h:3.6,w:1.1,us:[w/2-1.7,w/2,w/2+1.7],...G,cols:1},{y:19,h:2,w:.8,us:[w/2-1.7,w/2+1.7],...G,cols:1,rows:3},{y:25.6,h:4.6,w:1.25,us:[w/2-3,w/2-1,w/2+1,w/2+3],arch:1,fill:[0x4a4036,T.TILE],fr,d:.5}]);k.set(0xb4a58c);k.box(0,9,0,w,9.35,.2,'z');k.box(0,24.4,0,w,24.75,.2,'z');k.set(ST,T.ASHLAR,9,4);for(let y=9.4;y<TE-.4;y+=.9){const l=(floor(y/.9)%2)?1:.65;k.box(0,y,0,l,y+.9,.08,'z');k.box(w-l,y,0,w,y+.9,.08,'z');}
      k.set(0xe9e2d0,T.CLOCK);const C=circle(w/2,22.6,1.25,24);k.face(C.map(o=>[o[0],o[1],.08]),C.map(o=>[(o[0]-w/2)/1.25,(o[1]-22.6)/1.25]));});
    k.set(0xb4a58c);k.band(Q,TE-.2,TE+.2,.3);k.set(...R);k.loft(offsetPoly(Q,.7),TE+.2,rect(-3.9,-3.4,3.9,3.4),TE+5.0);k.loft(rect(-3.9,-3.4,3.9,3.4),TE+5,rect(-3.1,-.25,3.1,.25),52.2);k.flat(rect(-3.1,-.25,3.1,.25),52.2);k.set(GOLD,T.GOLD);for(const s of[-3,3]){k.ball(s,52.5,0,.3,8);k.rod([s,52.5,0],[s,55,0],.05,5);}k.pop();
  // Freitreppe mit Vorbau
  wall(rect(4.8,15.6,10.2,20.5),4.8,w=>w>5.2?[{y:1.4,h:2.6,w:2.2,us:[w/2],arch:1,fill:[0x33271d],d:.7,fr:{c:0xb4a58c,w:.3,t:.15},sill:0}]:[]);k.set(...R);k.roof(4.8,14,10.2,20.5,4.8,3.0,{ax:'z',hip0:0,hip1:0,ov:.4,gable:[[0xd8,0xcc,0xb2],[0,0,0,0]]});k.set(0xaaa294,T.ASHLAR,14,3);for(let i=0;i<12;i++)k.box(-7,i*.18,15.8,4.7,(i+1)*.18,21.6-i*.38,'yz');
  // Verbindungsbau und Pfarrhaus
  wall(rect(-15.5,9.1,-7,31.2),7.2,w=>[{y:1.8,h:2,w:1.2,step:3.4,m:.4,cols:2,rows:3,fr,d:.25},{y:5.0,h:1.6,w:1.2,step:3.4,m:.4,cols:2,rows:3,fr,d:.25}]);k.set(...R);k.roof(-15.5,9.1,-7,31.2,7.2,6.8,{ax:'z',hip0:0,hip1:.4,ov:.6,gable:[[0xd8,0xcc,0xb2],[0,0,0,0]]});
}};

B.jagdschloss_kranichstein = { ids:['7aaddf31-b7b0-4914-a9e9-2991748bcabf'], c:[3332.7,-3058.4], ang:-.4931, door:[4,-4], foot:[[-28.1,-26.4],[-28.1,55.3],[-16.9,55.3],[-16.8,-10.9],[24.5,-11.3],[24.5,22.1],[36.2,22.1],[40,-27.4],[33.3,-29]], build(k) {
  const W=0xefe8d8,S=RED,R=[0x8f4d3a,T.TILE]; const fr={c:S,w:.2,t:.1},E=8.6; const F=[{y:1.4,h:2.0,w:1.3,cols:2,rows:3,fr,d:.25},{y:5.2,h:2.2,w:1.3,cols:2,rows:3,fr,d:.25}];
  const wing=(x0,z0,x1,z1,ax,g0,g1)=>{const P=rect(x0,z0,x1,z1);k.walls(P,(w,i,a,b)=>{const L=ax==='x'?x1-x0:z1-z0;const end=abs(w-L)>.5;const at0=(ax==='x'?a[0]===x0&&b[0]===x0:a[1]===z0&&b[1]===z0);k.set(W);k.facade(w,0,E,F.map(f=>({...f,step:3.7,m:.7})));k.set(S,T.ASHLAR,8,4);k.box(0,0,0,w,.6,.1,'z');for(let y=.6;y<E-.3;y+=.8){const l=(floor(y/.8)%2)?.75:.45;k.box(0,y,0,l,y+.8,.06,'z');k.box(w-l,y,0,w,y+.8,.06,'z');}k.set(S);k.box(0,E-.25,0,w,E+.05,.2,'z');if(end&&(at0?g0:g1))schweif(k,w,E,8.8,W,S);});k.set(...R);k.roof(x0,z0,x1,z1,E,7.6,{ax,hip0:g0?0:1,hip1:g1?0:1,ov:.3});};
  wing(-28.1,-26.4,-16.9,55.3,'z',1,1); wing(24.5,-26.4,36.2,22.1,'z',1,1); wing(-22,-26.4,30,-14.5,'x',0,0);
  // Gauben
  for(const [a,b,n] of[[[-28.1,-20],[-28.1,50],10],[[-16.9,50],[-16.9,-5],8],[[24.5,-8],[24.5,18],4],[[36.2,18],[36.2,-15],5],[[-14,-14.5],[22,-14.5],6],[[22,-26.4],[-14,-26.4],7]])k.wall(a,b,w=>{for(let i=0;i<n;i++)k.dormer((i+.5)*w/n,E+1.1,1.2,1.3,-1.0,1.6,{wall:W,roof:R});});
  // Vorbau im Hof mit Zwerchgiebel
  k.walls(rect(-1.1,-14.6,10,-9.2),w=>{k.set(W);k.facade(w,0,E,F.map(f=>({...f,step:3.4,m:.4})));if(w>9)schweif(k,w,E,7.0,W,S);});k.set(...R);k.roof(-1.1,-20,10,-9.4,E,6.0,{ax:'z',hip0:0,hip1:0,ov:.2}); k.walls(rect(1,-9.4,8.1,-5.8),w=>{k.set(S,T.ASHLAR,10,5);k.facade(w,0,4.6,w>5?[{y:.2,h:3.5,w:2.2,us:[w/2],arch:1,fill:[0x3b2a1e],d:.8,fr:{c:REDL,w:.3,t:.15},sill:0}]:[]);k.set(S);k.box(0,4.4,0,w,4.7,.2,'z');});k.flat(rect(1,-9.4,8.1,-5.8),4.7);k.balustrade(rect(1.1,-9.4,8,-5.9),4.7,.9,.5);
  // runder Eckturm
  const tower=(x,z,r,H,h)=>{k.push().move(x,0,z);k.set(W);k.lathe(0,0,[[r,0],[r,H]],28);k.set(S);k.lathe(0,0,[[r,0],[r+.12,0],[r+.12,.7],[r,.7]],28);k.lathe(0,0,[[r,H-.4],[r+.25,H-.15],[r+.25,H+.1],[r-.1,H+.1]],28);for(let i=0;i<8;i++)for(const y of[2,5.4,8.8]){if(y+1.8>H)continue;const a=i*PI/4+y;k.push().move(cos(a)*r,y,sin(a)*r).rotY(PI/2-a);k.set(S);k.box(-.6,-.12,-.2,.6,1.75,.07);k.set(0xe8e4da,T.WIN,2,3,floor(k.rnd()*255));k.face([[-.44,0,.1],[.44,0,.1],[.44,1.6,.1],[-.44,1.6,.1]],[[0,0],[1,0],[1,1],[0,1]]);k.pop();}k.set(SLATE,T.SLATE);k.lathe(0,0,[[r+.45,H+.1],[r+.3,H+h*.12],[r*.72,H+h*.35],[r*.35,H+h*.55],[.12,H+h*.8],[.03,H+h]],24);k.set(GOLD,T.GOLD);k.ball(0,H+h,0,.2,8);k.pop();};
  tower(36.6,-26,3.45,11.5,9); tower(-16,-13.6,2.0,11.5,7.5); tower(23.6,-13.6,2.0,11.5,7.5);
  k.set(0x9a5642,T.BRICK);for(const q of[[-22.5,-10],[-22.5,15],[-22.5,38],[8,-20.4],[-8,-20.4],[20,-20.4],[30.3,-6],[30.3,10]])k.box(q[0]-.5,E+5.5,q[1]-.5,q[0]+.5,E+9.4,q[1]+.5,'y');
}};

B.ludwigsturm = { ids:['c0732f2a-8836-43bb-a2ac-bcef09387880'], c:[706.9,3297.6], ang:-.5836, door:[0,6.8], foot:circle(0,0,6.3,16), build(k) {
  const BR=0x8f6150,S=0xb59a78; k.set(BR,T.BRICK);k.lathe(0,0,[[6.25,0],[6.25,4.4]],36);k.set(0x8e8476,T.RUBBLE,7);k.lathe(0,0,[[6.4,0],[6.4,1.1],[6.25,1.15]],36);k.set(S);k.lathe(0,0,[[6.25,4.1],[6.55,4.3],[6.55,4.6],[2.4,4.6]],36);
  const cren=(r,y,n,h,bw)=>{k.set(BR,T.BRICK);k.lathe(0,0,[[r,y],[r,y+h*.55],[r-.35,y+h*.55],[r-.35,y]],36);for(let i=0;i<n;i++){const a=i/n*2*PI;k.push().rotY(-a);k.set(BR,T.BRICK);k.box(r-.36,y+h*.5,-bw/2,r+.01,y+h,bw/2);k.set(S);k.box(r-.42,y+h,-bw/2-.05,r+.06,y+h+.1,bw/2+.05);k.pop();}}; cren(6.4,4.6,22,1.25,.9);
  for(let i=0;i<10;i++){const a=PI/2+i*PI/5;k.push().move(cos(a)*6.25,0,sin(a)*6.25).rotY(PI/2-a);k.set(S);const A=k.archPts(0,i?1.3:.05,i?1.5:1.7,i?2.2:2.9,1,8);k.shape([[A[0][0]-.22,i?1.3:0],...A.map(q=>[q[0]*1.28,q[1]+.2]),[A[A.length-1][0]+.22,i?1.3:0]].reverse(),-.2,.12);if(i)k.set(0x8d8372,T.WIN,2,3,i*25);else k.set(0x43301f);const P=[[A[0][0],i?1.3:0],[-A[0][0],i?1.3:0],...A.slice().reverse()];k.face(P.map(q=>[q[0],q[1],.15]),P.map(q=>[q[0]/1.5+.5,(q[1]-1.3)/2.2]));k.pop();}
  k.set(BR,T.BRICK);k.lathe(0,0,[[2.5,4.6],[2.4,25.0]],32);k.set(S);for(const y of[5.2,11.5,17.8])k.lathe(0,0,[[2.42,y],[2.62,y+.08],[2.62,y+.3],[2.42,y+.38]],32);for(let i=0;i<9;i++){const a=PI/2+i*.9,y=6.5+i*1.95;k.push().move(cos(a)*2.45,y,sin(a)*2.45).rotY(PI/2-a);k.set(S);k.box(-.36,-.12,-.1,.36,1.4,.06);k.set(0x5a5042,T.WIN,1,2,i*28);k.face([[-.2,0,.09],[.2,0,.09],[.2,1.2,.09],[-.2,1.2,.09]],[[0,0],[1,0],[1,1],[0,1]]);k.pop();}
  k.set(S);for(let i=0;i<20;i++){const a=i/20*2*PI;k.push().rotY(-a);k.box(2.35,24.4,-.14,3.0,25.3,.14);k.box(2.35,23.9,-.14,2.7,24.4,.14);k.pop();}k.lathe(0,0,[[2.4,25.3],[3.05,25.3],[3.05,25.7],[0,25.75]],32);cren(3.0,25.7,14,1.7,.72);k.set(BR,T.BRICK);k.lathe(0,0,[[1.0,25.7],[1.0,27.4]],14);k.set(COPPER,T.SEAM);k.lathe(0,0,[[1.2,27.4],[.03,28.4]],14);
}};


B.luisencenter = { ids:['c6cc5c7a-8e63-4e85-bcb9-d0020731e505'], c:[26.5,111.9], ang:.2095, door:[0,-58], foot:rect(-25,-56,25.6,55), build(k) {
  const W=0xc6b9a2,D=0x8f8676,G=0x3c4b52,H=17.5; const P=[[-25,-56],[25.5,-56],[25.6,55.2],[-29.2,55.2],[-29.2,41.3],[-25,41.3]];
  k.walls(P,(w,i,a,b)=>{const north=a[1]<-50&&b[1]<-50;k.set(G,T.CURTAIN,30,42);k.quad([0,0,-.9],[w,0,-.9],[w,4.4,-.9],[0,4.4,-.9]);k.set(0x5b564d);k.quad([0,4.4,-.9],[w,4.4,-.9],[w,4.4,.5],[0,4.4,.5]);k.set(0x77736c);const n=max(1,Math.round(w/7.2));for(let j=0;j<=n;j++){const u=min(max(j*w/n,.35),w-.35);k.box(u-.35,0,-.6,u+.35,4.4,.05);}
    k.set(W,T.ASHLAR,24,20);k.facade(w,4.4,H,w>10?[{y:6.6,h:1.9,w:5.6,step:7.2,m:.4,cols:4,rows:1,wc:0x4a4844,d:.45},{y:10.4,h:1.9,w:5.6,step:7.2,m:.4,cols:4,rows:1,wc:0x4a4844,d:.45},{y:14.0,h:1.7,w:5.6,step:7.2,m:.4,cols:4,rows:1,wc:0x4a4844,d:.45}]:[]);k.set(D);k.box(-.3,4.3,0,w+.3,5.3,.6,'z');k.box(0,9.3,0,w,9.6,.25,'z');k.box(0,13.0,0,w,13.3,.25,'z');
    if(w>10&&k.hi){k.set(0xb3a68e);for(let j=0;j<n;j++){for(const y of[6.1,9.9,13.5]){k.quad([j*w/n+.5,y,.0],[(j+1)*w/n-.5,y,.0],[(j+1)*w/n-.5,y+.35,.5],[j*w/n+.5,y+.35,.5]);}}}});
  k.set(D);k.band(P,H-.5,H+.5,.35);k.set(0x79766f);k.flat(P,H); k.set(0x9b968c);k.box(-15,H,-35,12,H+3.4,-10,'y');k.box(-10,H,10,16,H+3.0,38,'y');k.set(0x5a7078,T.CURTAIN,14,14);k.roof(-4,-50,4,-36,H,3,{ax:'z',ov:0,hip:.4});
  // runder Treppenturm am Luisenplatz
  k.push().move(4.95,0,-57.6);k.set(G,T.CURTAIN,8,28);k.lathe(0,0,[[2.55,0],[2.55,19.5]],24);k.set(D);k.lathe(0,0,[[2.7,19.4],[2.75,20.0],[0,20.0]],24);for(const y of[4.4,9.4,13.2])k.lathe(0,0,[[2.55,y],[2.7,y],[2.7,y+.4],[2.55,y+.4]],24);k.pop();
  k.push().move(-10,0,-56.7).rotY(PI);k.sign('LUISENCENTER',0,4.42,.0,.75,{color:'#f4efe2',glow:1});k.pop();
}};

B.st_elisabeth = { ids:['c4e81d54-9ae5-43be-823e-b73ad6c1ede6'], c:[171.4,-817], ang:-.5273, door:[-22,-3], foot:[[-20.4,-12.2],[-18.3,-13.4],[1.8,-13.5],[8.4,-15.9],[14.2,-10],[21,-5],[21.9,1],[23.3,13.2],[-18.8,12.9],[-20.4,5.4]], build(k) {
  const W=0xe6dfcf,S=0x8f5a48,RT=[0x6c7886,T.SLATE],fr={c:S,w:.25,t:.12},G={arch:2,cols:3,rows:8,fr,d:.45,wc:0xa39a88};
  // Hallenlanghaus
  k.walls(rect(-18.3,-13.5,3,12.5),w=>{k.set(W,T.PLAIN,0);k.facade(w,0,12,[{y:3,h:7.2,w:2.2,step:5.2,m:.4,...G}]);k.set(S);k.box(0,1.4,0,w,1.7,.15,'z');k.box(0,11.7,0,w,12.1,.3,'z');});k.set(...RT);k.roof(-18.3,-13.5,3,12.5,12,13.5,{ax:'x',hip0:0,hip1:0,ov:.35,gable:[[0xe6,0xdf,0xcf],[T.PLAIN,0,0,0]]});for(let i=0;i<5;i++)for(const s of[-1,1])buttress(k,-18+i*5.2,s>0?12.5:-13.5,s>0?0:PI,12,S);
  // Chor
  const Ch=[[3,-7],[12.5,-7],[17.5,-5],[20.5,-.8],[20.5,3.6],[17.5,7],[12,8.4],[3,8.4]].map(q=>[q[0],q[1]-.4]);k.walls(Ch,w=>{k.set(W,T.PLAIN,0);k.facade(w,0,13,w>3?[{y:3.4,h:8,w:min(1.7,w*.4),step:w>8?4.7:9,...G,cols:2}]:[]);k.set(S);k.box(0,12.7,0,w,13.1,.3,'z');});for(const q of Ch.slice(1,7)){const a=Math.atan2(q[1]-.4,q[0]-13);buttress(k,q[0],q[1],PI/2-a,13,S);}
  {const O=offsetPoly(Ch,.4),Y=13,YT=22.5,ap=[15.5,.3],rg=[0,.3];k.set(...RT);k.quad([O[0][0],Y,O[0][1]],[O[1][0],Y,O[1][1]],[ap[0],YT,ap[1]],[rg[0],YT,rg[1]]);k.quad([O[7][0],Y,O[7][1]],[O[6][0],Y,O[6][1]],[ap[0],YT,ap[1]],[rg[0],YT,rg[1]]);for(let i=1;i<6;i++)k.face([[O[i][0],Y,O[i][1]],[O[i+1][0],Y,O[i+1][1]],[ap[0],YT,ap[1]]]);}
  // Kapelle und Sakristei
  k.push().move(8,0,-10.5);const K=o8(4.8);k.walls(K,w=>{k.set(W,T.PLAIN,0);k.facade(w,0,7.6,[{y:2.4,h:3.8,w:1.2,us:[w/2],...G,cols:2,rows:5}]);k.set(S);k.box(0,7.3,0,w,7.7,.25,'z');});k.set(...RT);k.lathe(0,0,[[5.2,7.6],[.05,14.5]],8,oc8);k.pop();
  k.walls(rect(6,7.4,23.3,13.2),w=>{k.set(W,T.PLAIN,0);k.facade(w,0,5.6,[{y:1.6,h:2.4,w:1.2,step:3.6,m:.4,cols:2,rows:4,fr,d:.3}]);});k.set(...RT);k.roof(6,7.4,23.3,13.2,5.6,4.2,{ax:'x',ov:.35,hip:1});
  // Westturm, rund 80 m
  k.push().move(-15.6,0,-3);const r=4.9,TE=41,Q=rect(-r,-r,r,r);k.walls(Q,(w,i,a,b)=>{const front=a[0]<0&&b[0]<0;k.set(W,T.PLAIN,0);k.facade(w,0,TE,[...(front?[{y:.6,h:5.4,w:2.8,us:[w/2],arch:2,fill:[0x4a3323],d:1.0,fr:{c:S,w:.6,t:.25},sill:0},{y:9,h:8.4,w:3,us:[w/2],...G,cols:4}]:[]),{y:20.6,h:3.4,w:.9,us:[w/2-1.6,w/2+1.6],...G,cols:1,rows:4},{y:30.4,h:7.4,w:1.7,us:[w/2-1.8,w/2+1.8],arch:2,fill:[0x4a4238,T.TILE],fr,d:.5}]);k.set(S,T.ASHLAR,8,4);for(let y=0;y<TE-.4;y+=.8){const l=(floor(y/.8)%2)?1:.65;k.box(0,y,0,l,y+.8,.09,'z');k.box(w-l,y,0,w,y+.8,.09,'z');}k.set(S);for(const y of[7.6,19.2,28.6])k.box(0,y,0,w,y+.35,.22,'z');k.set(0xefe9da,T.CLOCK);const C=circle(w/2,26.4,1.45,26);k.face(C.map(q=>[q[0],q[1],.08]),C.map(q=>[(q[0]-w/2)/1.45,(q[1]-26.4)/1.45]));});
  k.set(S);k.band(Q,TE-.4,TE,.3,.15);k.flat(offsetPoly(Q,.45),TE);k.balustrade(offsetPoly(Q,.2),TE,1.2,.5);k.set(W,T.PLAIN,0);k.walls(o8(4.3),w=>{k.set(W,T.PLAIN,0);k.facade(w,TE,TE+3.2,[]);k.set(S);k.shape([[.2,TE+3.2],[w-.2,TE+3.2],[w/2,TE+6.2]],-.4,.1);});k.set(...RT);k.lathe(0,0,[[4.5,TE+3.2],[3.6,TE+8],[.06,78.6]],8,oc8);for(const [x,z] of[[-1,-1],[1,-1],[1,1],[-1,1]]){k.push().move(x*(r-.5),0,z*(r-.5));k.set(S);k.walls(o8(.7),w=>k.quad([0,TE,0],[w,TE,0],[w,TE+3.4,0],[0,TE+3.4,0]));k.set(...RT);k.lathe(0,0,[[.95,TE+3.4],[.03,TE+8]],8,oc8);k.pop();}k.set(GOLD,T.GOLD);k.ball(0,78.6,0,.35,8);k.rod([0,78.6,0],[0,81.2,0],.05,5);k.box(-.04,80,-.6,.04,80.12,.6);k.pop();
  // Westgiebel neben dem Turm mit großem Maßwerkfenster und Blendgiebel
  k.wall([-19.1,1.9],[-19.1,12.9],w=>{const Y=15.5,Z=25.5,c=w/2;k.set(W);k.facade(w,0,Y,[{y:.4,h:4.4,w:2.3,us:[c],arch:2,fill:[0x3a2a20],d:.7,fr:{c:S,w:.5,t:.25},sill:0},{y:6,h:9.4,w:3.2,us:[c],arch:2,cols:4,rows:9,fr:{c:S,w:.5,t:.2},d:.6,wc:0xa39a88}]);k.shape([[0,Y],[w,Y],[c,Z]],-.6,0);k.set(S);for(const s of[-1,1]){k.push().move(c,Z+.1,-.3).rotZ(-s*Math.atan2(Z-Y,c));k.box(s>0?-.1:-11.6,-.2,-.4,s>0?11.6:.1,.2,.5);k.pop();}
    for(let y=0;y<Y;y+=.8){const l=(floor(y/.8)%2)?1:.6;k.box(0,y,0,l,y+.8,.09,'z');k.box(w-l,y,0,w,y+.8,.09,'z');}for(let i=-4;i<=4;i++){const h=Z-1.6-Y-abs(i)*1.75;if(h>.6){k.set(S);k.box(c+i*1.05-.62,Y+.2,0,c+i*1.05-.45,Y+.2+h+.4,.12,'z');}}k.set(S);k.box(0,Y-.25,0,w,Y+.1,.2,'z');});
  k.set(...RT);k.quad([-19.3,15.6,13.2],[-6,15.6,13.2],[-6,25.4,7.4],[-19.3,25.4,7.4]);k.quad([-6,15.6,1.6],[-19.3,15.6,1.6],[-19.3,25.4,7.4],[-6,25.4,7.4]);k.set(W);k.quad([-19.1,0,12.88],[-18.3,0,12.88],[-18.3,15.7,12.88],[-19.1,15.7,12.88]);k.quad([-18.4,11.5,12.7],[-6,11.5,12.7],[-6,15.7,12.7],[-18.4,15.7,12.7]);k.face([[-6,11,12.7],[-6,11,2],[-6,25.3,7.4]]);
}};

B.tu_hauptgebaeude = { ids:['420e85a1-73d2-4b8b-93d1-1f05df2979ea','cc3bd8dc-c2c1-47ae-99e2-d40e98927314'], c:[384.3,-457.9], ang:.4887, door:[0,-42.5], heavy:1, foot:[[-46,-39.6],[45.5,-39.5],[45.4,42.2],[31.7,42.2],[31.7,34.7],[-30.9,38.2],[-44.1,42.3]], build(k) {
  const W=0xd3bd94,S=0xb58d6b,RT=[0x4f5257,T.SLATE]; const fr={c:0xc3a077,w:.24,t:.13}; const H=15.8;
  const rows=(st,m)=>[{y:1.3,h:2.9,w:1.8,step:st,m,arch:3,cols:2,rows:3,fr,d:.35},{y:6.2,h:3.6,w:1.8,step:st,m,arch:0,cols:2,rows:4,fr,ped:1,pedH:.55,d:.35},{y:11.3,h:3.1,w:1.8,step:st,m,arch:1,cols:2,rows:4,fr,d:.35}];
  const blk=(x0,z0,x1,z1,Hh,rh,o={})=>{const P=rect(x0,z0,x1,z1);k.walls(P,w=>{k.set(S,T.ASHLAR,13,6);k.facade(w,0,5.2,w>3?[rows(4.1,.5)[0]]:[]);k.set(0xc3a077);k.box(0,5.15,0,w,5.5,.2,'z');k.set(o.brick?0xc8a56e:W,T.ASHLAR,11,5);k.facade(w,5.2,Hh,w>3?rows(4.1,.5).slice(1):[]);k.set(0xc3a077);k.box(0,10.55,0,w,10.8,.14,'z');k.box(0,Hh-.7,0,w,Hh-.4,.2,'z');k.box(-.4,Hh-.35,0,w+.4,Hh+.1,.55,'z');});k.set(...RT);if(o.pav){k.loft(offsetPoly(P,.3),Hh+.1,offsetPoly(P,-1.8),Hh+4.6);k.set(0xc3a077);k.band(offsetPoly(P,-1.8),Hh+4.6,Hh+4.9,.15);k.set(...RT);k.roof(x0+1.8,z0+1.8,x1-1.8,z1-1.8,Hh+4.8,rh,{ov:0,hip:1});}else k.roof(x0,z0,x1,z1,Hh+.1,rh,{ov:.4,hip:1});};
  blk(-44.8,-38.3,44.8,-25.4,H,4.6); blk(-45.3,-36,-32,40,H,4.6); blk(32.2,-36,44.6,40,H,4.6); blk(-40,18,40,34.4,H,5); blk(-10.4,-30,9.6,25,H-.2,5);
  for(const q of[[-46,-39.6,-33,-27],[33,-39.6,45.6,-27],[-44.4,29,-30.9,42.3],[31.8,29,45.4,42.2]])blk(...q,H+1.6,2.4,{pav:1});
  // Mittelrisalit an der Hochschulstrasse
  const mid=(z,s,big)=>{k.push();if(s<0)k.rotY(PI);k.move(0,0,abs(z));const w2=big?9.8:8;k.wall([-w2,0],[w2,0],w=>{const u=w/2;k.set(S,T.ASHLAR,13,6);k.facade(w,0,5.5,[{y:big?1.0:.4,h:4.1,w:2.5,us:[u-4.6,u,u+4.6],arch:1,fill:[0x43301f],d:.9,fr:{c:0xc3a077,w:.4,t:.2},sill:0}]);k.set(W,T.ASHLAR,11,5);k.facade(w,5.5,H+2,[{y:6.7,h:7.2,w:2.6,us:[u-4.6,u,u+4.6],arch:1,cols:3,rows:8,fr:{c:0xc3a077,w:.35,t:.18},d:.5}]);k.set(0xc3a077);k.box(-.1,5.4,0,w+.1,5.9,.5,'z');for(const x of[u-7,u-2.3,u+2.3,u+7]){k.box(x-.75,5.9,0,x+.75,6.7,.95,'z');k.column(x-.32,.5,6.7,14.6,.3);k.column(x+.38,.5,6.7,14.6,.3);}k.box(-.3,14.6,-1,w+.3,15.7,1.0,'z');k.set(S);k.box(-.6,15.7,-1,w+.6,16.1,1.3,'z');
      k.set(W,T.ASHLAR,11,5);k.box(0,16,-1.2,w,18.2,.5,'z');k.set(0xc3a077);k.box(-.3,18.2,-1.4,w+.3,18.6,.8,'z');k.shape([[u-6.4,18.6],[u+6.4,18.6],[u,21.8]],-1.3,.6);k.set(0xb0906a);k.shape([[u-4.8,18.9],[u+4.8,18.9],[u,21.2]],.62,.62);k.set(0xcdb58c);for(const x of[-2.4,-.8,.8,2.4])k.figure(u+x,18.85,.75,1.55-abs(x)*.22,0,{robe:1});k.figure(u,21.7,-.3,2.6,0,{robe:1});for(const s2 of[-1,1])k.figure(u+s2*7.0,18.6,-.2,2.2,0,{robe:1});for(const x of[0,w]){k.set(W,T.ASHLAR,11,5);k.quad([x,0,0],[x,18.2,0],[x,18.2,-3],[x,0,-3]);}});k.set(0xa99f90,T.ASHLAR,14,3);if(big)for(let i=0;i<6;i++)k.box(-7.6,i*.165,0,7.6,(i+1)*.165,3.6-i*.4,'yz');k.set(...RT);const P=rect(-w2,-12,w2,-.6);k.loft(P,18.4,offsetPoly(P,-2),23.4);k.roof(-w2+2,-10,w2-2,-2.6,23.4,1.6,{ov:0,hip:1});k.pop();};
  mid(-40.5,-1,1); mid(38.5,1,0);
  // Westfluegel (eigenes Gebaeude, 4 Geschosse, Mansarddach) in lokalen Koordinaten
  const cs=cos(this.ang),sn=sin(this.ang),dx=383.5-384.3,dz=-379.4+457.9,ox=dx*cs-dz*sn,oz=dx*sn+dz*cs;k.push().move(ox,0,oz);const P=rect(-9.1,-26.7,9.4,24.3);k.walls(P,w=>{k.set(S,T.ASHLAR,13,6);k.facade(w,0,4,[{y:1.2,h:2.1,w:1.5,step:3.6,m:.5,cols:2,rows:3,fr,d:.3}]);k.set(W);k.facade(w,4,14.2,[{y:5.0,h:2.3,w:1.5,step:3.6,m:.5,cols:2,rows:3,fr,d:.3},{y:8.2,h:2.2,w:1.5,step:3.6,m:.5,cols:2,rows:3,fr,d:.3},{y:11.2,h:2.1,w:1.5,step:3.6,m:.5,cols:2,rows:3,fr,d:.3}]);k.set(0xc3a077);k.box(0,3.9,0,w,4.2,.15,'z');k.box(-.3,13.8,0,w+.3,14.3,.45,'z');if(w>20)for(let i=0;i<11;i++)k.dormer((i+.5)*w/11,15.0,1.3,1.6,-.5,1.8,{wall:0xc3a077});});k.set(...RT);k.loft(offsetPoly(P,.3),14.2,offsetPoly(P,-2),18.4);k.roof(-7.1,-24.7,7.4,22.3,18.4,2.6,{ov:.1,hip:1});k.pop();
}};
