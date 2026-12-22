// Wahrzeichen Teil D: Grundrisse und Dachhöhen aus dem amtlichen Gebäudemodell (LoD2), Trauf und Firsthöhen gegen das Oberflächenmodell geprüft.
import { T, Kit, offsetPoly, circle, rect } from './landmarks_kit.js';
const { sin, cos, PI, max, min, abs, floor, sqrt } = Math;
const SLATE = 0x474b52, COPPER = 0x6f9f8c, GOLD = 0xe0a53a;
const o8 = q => circle(0,0,q,8,PI/8), F8 = { facet:1, a0:PI/8, a1:2*PI+PI/8 };
export const D = {};

// Residenzschloss: Neubau von de la Fosse (zwei Flügel mit vier Eckbauten), dahinter das Altschloss mit Kirchenhof und Glockenbau
const ALT = [[-8.2,-62.6],[-12.2,-4.2],[1.7,-4],[2.4,-10],[3.5,-26],[43.6,-27.2],[43.4,-38.6],[42.8,-38.5],[42.1,-67.7],[42.6,-74.8],[30.1,-74.9],[30.5,-38.6],[8,-37.9],[4.1,-38.4],[4.6,-60.7],[6.6,-60.6],[23.9,-73.5],[15.8,-80.2],[13.9,-80.8],[10.2,-78],[5.9,-83.7],[-2,-77.5],[2.2,-71.9],[-8.9,-63.4]];
const ALTDACH = [[[1.737,-0.019,-39.02],[[36.8,-26.9],[36.3,-74.8],[30.2,-74.9]]],[[-1.737,0.039,91.54],[[43.6,-27.2],[42.1,-67.7],[42.7,-67.7],[42.6,-74.8],[36.4,-74.8]]],[[-1.588,0.017,84.48],[[36.4,-74.8],[36.9,-26.9],[43.6,-27.2]]],[[1.591,0.002,-33.1],[[30.2,-74.9],[30.1,-26.7],[36.8,-26.9]]],[[0.84,1.113,92.83],[[-8.9,-63.3],[-2.1,-61.2],[19.1,-77.2],[19.0,-77.3]]],[[0.834,1.102,92.09],[[19.0,-77.3],[16.5,-79.8],[13.9,-80.8],[-8.9,-63.4]]],[[-0.834,-1.106,-46.59],[[23.9,-73.5],[19.1,-77.2],[-2.1,-61.2]]],[[-0.841,-1.121,-47.52],[[4.6,-59.6],[4.6,-60.7],[6.6,-60.6],[23.9,-73.5],[-2.1,-61.2]]],[[0.836,1.106,92.39],[[2.2,-71.9],[10.2,-78.0],[10.0,-70.3]]],[[-1.299,0.984,104.65],[[5.9,-83.7],[2.2,-80.8],[10.2,-78.0]]],[[1.245,-0.942,-55.79],[[-1.8,-77.6],[2.2,-71.9],[10.0,-70.3]]],[[-1.317,1.033,108.65],[[10.2,-78.0],[1.9,-80.6],[10.0,-70.3]]],[[1.286,-1.008,-60.82],[[1.9,-80.6],[-1.8,-77.6],[10.0,-70.3]]],[[-0.046,-1.286,-17.54],[[3.5,-26.0],[6.6,-25.9],[36.5,-32.8],[-4.0,-31.3],[3.4,-25.2]]],[[0.042,1.201,60.66],[[26.4,-38.5],[8.0,-37.9],[8.0,-38.5],[4.1,-38.4],[-4.0,-31.3]]],[[1.271,0.002,-23.47],[[30.1,-26.7],[30.5,-38.9],[36.5,-32.8]]],[[0.043,1.205,60.79],[[30.5,-38.9],[26.4,-38.5],[-4.0,-31.3],[36.5,-32.8]]],[[-1.069,-0.058,16.85],[[4.1,-38.4],[3.4,-25.2],[-4.0,-31.3]]],[[-0.045,-1.278,-17.36],[[6.6,-25.9],[30.6,-26.7],[36.5,-32.8]]],[[1.047,0.069,29.03],[[-8.9,-53.5],[-12.2,-4.2],[-5.6,-4.1]]],[[-1.046,-0.063,16.79],[[1.7,-4.0],[2.0,-7.6],[-2.1,-61.2],[-5.6,-4.1]]],[[1.094,0.066,29.28],[[-8.4,-62.8],[-8.9,-53.5],[-5.6,-4.1],[-2.1,-61.2]]],[[-1.099,-0.059,16.92],[[2.0,-7.6],[4.2,-40.4],[4.6,-59.6],[-2.1,-61.2]]]];
D.schloss = { ids:['8ac9e79f-ce3a-49b9-9151-006c54cc3838'], c:[268.6,-46.2], ang:.2234, door:[14.1,21],
  foot:[[-44.2,-48.5],[-44.2,17.6],[5.9,18.2],[5.9,19],[22.2,19],[22.2,18.6],[72.2,19.3],[72.2,2.6],[32.4,2.2],[32.4,-4],[1.7,-4],[2.4,-10],[3.5,-26],[43.6,-27.2],[55.4,-27.6],[55.4,-9.9],[60.7,-9.9],[60.9,-4.8],[73,-5.1],[72.4,-33.7],[60.6,-33.6],[60.5,-39.4],[43.4,-38.6],[42.6,-74.8],[23,-75.6],[15.8,-80.2],[11.3,-87.5],[7.4,-91.4],[3.6,-87.4],[5.9,-83.7],[-13.2,-68.7],[-8.2,-62.6],[-12.2,1.4],[-27.1,1.4],[-27.1,-48.5]],
  GB:{x0:55,x1:73,z0:-33.7,z1:-6.4}, build(k) {
  const W=0xeee6d6,S=0xcf8f7e,S2=0xc58070,PK=0xd08f7c,WH=0xe9e2d2; const E=23.5,EP=27.6; const fr={c:S,w:.3,t:.09};
  // Neubau nach Foto vom Marktplatz: Bogenfenster, kleines Mezzanin, zwei hohe Geschosse; p: Eckbau mit rosa Rustika, Lisenen und Obergeschoss
  const neu=(a,b,f,p,y0=0,uz=0)=>k.wall(a,b,w=>{ const H=p?EP:E; if(w<2){k.set(W);k.quad([0,y0,0],[w,y0,0],[w,H,0],[0,H,0]);return;} const n=max(1,Math.round(w/(p?5.2:4.75))),g={n,m:p?.9:.5};
    if(!y0){k.set(p&&f?S:W,p&&f?T.ASHLAR:T.PLAIN,14,5);k.facade(w,0,9.6,[{y:1.9,h:3.7,w:1.75,...g,arch:3,cols:3,rows:5,fr:{...fr,c:p&&f?S2:S},d:.35},{y:7.1,h:1.3,w:1.3,...g,cols:2,rows:2,fr:{...fr,w:.22,c:p&&f?S2:S},d:.2}]);k.set(S2,T.ASHLAR,14,5);k.box(0,0,0,w,1,.14,'z');k.set(S);k.box(0,9.45,0,w,9.85,.2,'z');}
    k.set(W);const r=[{y:10.8,h:3.7,w:1.6,...g,cols:3,rows:6,fr,d:.3},{y:18.2,h:3.5,w:1.6,...g,cols:3,rows:6,fr,d:.3}].filter(q=>q.y>y0);if(p)r.push({y:24.7,h:2,w:1.6,...g,cols:3,rows:3,fr,d:.3});k.facade(w,max(9.6,y0),H,r);
    k.set(S);if(y0<16)k.box(0,16.7,0,w,17,.14,'z');if(f&&!p)for(let i=0;i<n;i++){const u=.5+(w-1)*(i+.5)/n;k.box(u-1.1,17,0,u+1.1,18.05,.07,'z');k.box(u-1.1,9.85,0,u+1.1,10.65,.07,'z');}
    if(p&&y0<22){k.box(0,23.1,0,w,23.6,.35,'z');}if(p&&f){k.set(S,T.ASHLAR,14,5);for(const u of[.65,w-.65])k.box(u-.65,9.8,0,u+.65,EP-.6,.16,'z');k.set(S);if(r.length>1)for(let i=0;i<n;i++){const u=.9+(w-1.8)*(i+.5)/n;k.box(u-1.25,15.2,0,u+1.25,15.5,.35,'z');}}
  });
  const Q={SW:[-44.2,1.4,-27.6,17.6],NW:[-43.8,-48.5,-27.1,-31.2],M:[5.9,2.1,22.2,19],O:[55.7,2.6,72.2,19.3]};
  const quad=(q,fs,ys)=>{const[a,b,c,d]=q;const R=[[[a,d],[c,d]],[[c,d],[c,b]],[[c,b],[a,b]],[[a,b],[a,d]]];R.forEach((e,i)=>{if(q!==Q.M||i!==0)neu(e[0],e[1],fs[i],1,ys[i]);});};
  quad(Q.SW,[1,0,0,1],[0,22.9,22.9,0]);quad(Q.NW,[0,0,1,1],[22.9,0,0,0]);quad(Q.M,[1,0,0,0],[0,22.9,22.9,22.9]);quad(Q.O,[1,1,0,0],[0,0,0,22.9]);
  neu([-27.6,17.3],[5.9,17.8],1,0);neu([22.2,18.3],[55.7,18.9],1,0);neu([-43.6,-31.2],[-43.6,1.4],1,0);neu([-27.3,1.4],[-27.3,-31.2],0,0);
  neu([-4.6,1.8],[-27.6,1.6],0,0);neu([55.7,2.5],[32.4,2.3],0,0);neu([32.4,2.3],[32.4,-3.9],0,0);neu([-4.6,-4],[-4.6,1.8],0,0);
  // Durchfahrt: hoher Bogen, vier Meter breit
  const tor=(w,uc)=>[[uc-2,0],[uc-2,5.3],...Array.from({length:11},(_,i)=>{const a=PI-PI*i/10;return[uc+cos(a)*2,5.3+sin(a)*2];}).slice(1,-1),[uc+2,5.3],[uc+2,0]];
  const mitTor=(a,b,uc,f)=>k.wall(a,b,w=>{k.set(f?S:W,f?T.ASHLAR:T.PLAIN,14,5);const B=tor(w,uc);k.shape([[0,0],...B,[w,0],[w,9.6],[0,9.6]],0,0);
    k.set(S2);const O=B.map((p,i)=>i===0||i===B.length-1?[p[0]+(p[0]<uc?-.45:.45),0]:[uc+(p[0]-uc)*1.225,5.3+(p[1]-5.3)*1.225]);for(let i=0;i<B.length-1;i++)k.quad([O[i][0],O[i][1],.2],[B[i][0],B[i][1],.2],[B[i+1][0],B[i+1][1],.2],[O[i+1][0],O[i+1][1],.2]),k.quad([B[i][0],B[i][1],.2],[O[i][0],O[i][1],.2],[O[i+1][0],O[i+1][1],.2],[B[i+1][0],B[i+1][1],.2]);
    k.set(S);k.box(0,9.45,0,w,9.85,.3,'z');});
  mitTor([32.4,-4],[-4.6,-4.05],32.4-14.05,0);k.wall([32.4,-4],[-4.6,-4.05],w=>{k.set(W);k.facade(w,9.6,E,[{y:10.8,h:3.7,w:1.6,n:8,m:.5,cols:3,rows:6,fr,d:.3},{y:18.2,h:3.5,w:1.6,n:8,m:.5,cols:3,rows:6,fr,d:.3}]);k.set(S);k.box(0,16.7,0,w,17,.14,'z');});
  {const z0=-4,z1=19.8,x=14.05,p=tor(0,x);k.set(0xcdbfa4);for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];k.quad([a[0],a[1],z0],[a[0],a[1],z1],[b[0],b[1],z1],[b[0],b[1],z0]);k.quad([a[0],a[1],z1],[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1]);}
    k.set(0x2a2624);if(k.hi)for(let i=0;i<=12;i++){const u=x-1.9+i*.317,h=sqrt(max(0,4-(u-x)**2));k.rod([u,5.3,z1-.5],[u,5.3+h,z1-.5],.025,4);}k.box(x-2,5.22,z1-.55,x+2,5.36,z1-.45);}
  // Mittelbau: ganz aus rosa Sandstein, Riesenpilaster, drei Bogenfenster, vergoldetes Wappen, Attika mit Inschrift und Figuren
  {const a=[5.9,19.8],b=[22.2,19.8];mitTor(a,b,8.15,1);k.wall(a,b,w=>{const m=w/2,us=[m-5.2,m,m+5.2];k.set(S);k.facade(w,9.6,24,[{y:10.9,h:6.6,w:2.6,us:[m],arch:1,cols:4,rows:8,fr:{c:S2,w:.3,t:.16},d:.5},{y:11,h:5.4,w:1.9,us:[us[0],us[2]],arch:1,cols:3,rows:7,fr:{c:S2,w:.3,t:.12},d:.45}].slice(0,1));
    for(const u of[us[0],us[2]]){k.set(S2);k.box(u-1.25,10.8,0,u+1.25,16.9,.06,'z');k.set(0xe8e4da,T.WIN,3,7,floor(k.rnd()*255));k.quad([u-.95,11,.08],[u+.95,11,.08],[u+.95,16.2,.08],[u-.95,16.2,.08],[[0,0],[1,0],[1,1],[0,1]]);k.set(S2);k.box(u-1.3,16.2,0,u+1.3,16.6,.3,'z');k.shape(circle(u,19.6,1,14),.02,.16);k.set(0x33291f);k.quad([u-.8,1,.05],[u+.8,1,.05],[u+.8,4.6,.05],[u-.8,4.6,.05]);k.set(0xd8cfc0,T.WIN,2,2,40);k.quad([u-.75,6.6,.05],[u+.75,6.6,.05],[u+.75,8.1,.05],[u-.75,8.1,.05],[[0,0],[1,0],[1,1],[0,1]]);}
    k.set(S2);for(const u of[.75,m-2.6,m+2.6,w-.75]){k.box(u-.62,0,0,u+.62,9.4,.5,'z');k.box(u-.5,9.85,0,u+.5,21.3,.36,'z');k.box(u-.7,20.9,0,u+.7,21.9,.52,'z');}
    k.set(GOLD,T.GOLD);k.shape(circle(m,19.6,1,16),.1,.4);for(const q of[-1,1]){k.push().move(m+q*1.45,19.3,.3).scale(.75,1.15,.4);k.ball(0,0,0,.75,9);k.pop();}k.push().move(m,20.9,.3).scale(1,.7,.5);k.ball(0,0,0,.6,9);k.pop();
    k.set(S);k.box(-.4,22.2,-.8,w+.4,23,.7,'z');for(let i=0;i<22;i++)k.box((i+.3)*w/22,21.95,0,(i+.7)*w/22,22.2,.6,'z');k.set(S);k.facade(w,23,EP+.6,[{y:24.1,h:2.3,w:1.7,us:[us[0]+.4,us[2]-.4],cols:3,rows:3,fr:{c:S2,w:.25,t:.12},d:.3}]);k.set(0xcfc3ae);k.box(m-2.1,24,0,m+2.1,26.4,.12,'z');
    k.set(S2);for(const u of[.9,m-3,m+3,w-.9])k.figure(u,23.1,.55,3,0,{robe:1});
    k.set(S);for(const[x,q]of[[0,-1],[w,1]])for(const o of[[[x,0,0],[x,EP+.6,0],[x,EP+.6,-1],[x,0,-1]]])q<0?k.quad(o[3],o[0],o[1],o[2]):k.quad(o[0],o[3],o[2],o[1]);
    k.set(S);k.box(-.3,EP+.2,-.6,w+.3,EP+.65,.4);k.box(m-3,9.85,0,m+3,10.1,1.3,'z');k.set(0x2c2c2c);if(k.hi)for(let i=0;i<=20;i++)k.rod([m-2.9+i*.29,10.1,1.2],[m-2.9+i*.29,11,1.2],.022,4);k.box(m-2.95,10.97,1.16,m+2.95,11.05,1.24);});
    k.set(S);k.balustrade([[22.2,19.6],[5.9,19.6]],EP+.65,.95,.45,false);k.set(0x6f9a8c,T.BRONZE);for(const x of[6.2,11,17,21.9])k.lathe(x,19.6,[[.3,EP+1.6],[.18,EP+1.9],[.42,EP+2.4],[.36,EP+2.9],[.1,EP+3.2]],10);}
  // Kuppelwalmdächer der Eckbauten mit runden Gauben, flachere Dächer hinter der Attika
  const kuppel=(q,y)=>{const[x0,z0,x1,z1]=q,R=rect(x0,z0,x1,z1);k.set(S);k.band(R,y-.6,y-.25,.16);k.band(R,y-.25,y+.12,.45,.25);k.set(SLATE,T.SLATE);const P=[[.35,0],[0,.6],[-.35,1.9],[-1,3.3],[-1.9,4.5],[-3,5.4]];for(let i=0;i<P.length-1;i++)k.loft(offsetPoly(R,P[i][0]),y+.12+P[i][1],offsetPoly(R,P[i+1][0]),y+.12+P[i+1][1]);k.set(0x3d4147);k.band(offsetPoly(R,-3),y+5.4,y+5.65,.12);k.set(SLATE,T.SLATE);k.pyramid(offsetPoly(R,-3),y+5.6,(x0+x1)/2,(z0+z1)/2,1.7);
    k.walls(R,w=>{for(const u of[w*.24,w*.5,w*.76]){k.set(S);k.shape(circle(u,y+2.3,.95,16),-1.4,.15);k.set(0xe8e4da,T.WIN,3,3,floor(k.rnd()*200));const c=circle(u,y+2.3,.66,16);k.face(c.map(p=>[p[0],p[1],.18]),c.map(p=>[(p[0]-u)/1.32+.5,(p[1]-y-2.3)/1.32+.5]));}});};
  for(const q of[Q.SW,Q.NW,Q.O])kuppel(q,EP);kuppel([5.9,2.1,22.2,19.2],EP+1);
  const dach=(x0,z0,x1,z1,h)=>{const R=rect(x0,z0,x1,z1);k.set(S);k.band(R,E-.7,E-.35,.2);k.band(R,E-.35,E+.05,.45,.2);k.walls(offsetPoly(R,-.15),w=>{k.set(S);k.quad([0,E,0],[w,E,0],[w,E+1.5,0],[0,E+1.5,0]);k.set(S2);k.box(0,E+1.4,-.3,w,E+1.6,.1,'');if(w>20&&k.hi){const n=7;for(let i=0;i<n;i++){const u=(i+.5)*w/n;for(let j=0;j<8;j++)k.box(u-1.2+j*.33,E+.25,0,u-1.06+j*.33,E+1.3,.1,'z');}}});k.set(SLATE,T.SLATE);k.roof(x0,z0,x1,z1,E+1.35,h,{ov:-.4,hip:1});};
  dach(-27.6,1.5,5.9,18,4.6);dach(22.2,2.3,55.7,18.8,4.6);dach(-43.6,-31.2,-27.3,1.4,4.6);
  k.set(SLATE,T.SLATE);k.quad([32.6,E+.1,-4.3],[-4.8,E+.1,-4.3],[-3,E+2.8,-1.4],[31,E+2.8,-1.4]);k.flat([[-3,-1.4],[31,-1.4],[31,4],[-3,4]],E+2.8);k.face([[-4.8,E+.1,-4.3],[-4.8,E+.1,4],[-3,E+2.8,4],[-3,E+2.8,-1.4]]);k.face([[32.6,E+.1,4],[32.6,E+.1,-4.3],[31,E+2.8,-1.4],[31,E+2.8,4]]);
  k.set(SLATE,T.SLATE);const dor=(a,b,n)=>k.wall(a,b,w=>{for(let i=0;i<n;i++)k.dormer((i+.5)*w/n,E+2.2,1,.45,-2.4,2,{wall:0x7ba294,round:1,rh:.4,roof:[0x7ba294,T.SEAM]});});
  dor([-27.6,17.3],[5.9,17.8],3);dor([22.2,18.3],[55.7,18.9],3);dor([-43.6,-31.2],[-43.6,1.4],3);
  // Altschloss: verputzte Flügel um den Kirchenhof, Sandsteinfenster, steile Schieferdächer mit Gauben
  const ae=a=>a<-8?15.95:14.8;
  k.walls(ALT,(w,i,a,b)=>{const H=ae((a[0]+b[0])/2);k.set(WH);const f={c:S,w:.18,t:.09},r=w>3?[{y:1.5,h:2.1,w:1.45,step:3.7,m:.6,cols:2,rows:3,fr:f},{y:5.9,h:2.3,w:1.45,step:3.7,m:.6,cols:2,rows:4,fr:f},{y:10.6,h:2.1,w:1.45,step:3.7,m:.6,cols:2,rows:3,fr:f}]:[];k.facade(w,0,H,r);
    k.set(S,T.ASHLAR,9,4);k.box(0,0,0,w,.7,.1,'z');k.set(S);k.box(0,H-.4,0,w,H,.22,'z');for(const y of[4.8,9.7])k.box(0,y,0,w,y+.18,.08,'z');
    if(w>9){const n=Math.round(w/4.2);for(let j=0;j<n;j++)k.dormer((j+.5)*w/n,H+.7,1.15,1.5,-.7,1.7,{wall:WH,rh:.7});}});
  k.set(SLATE,T.SLATE);for(const[p,q]of ALTDACH)k.flat(q,(x,z)=>p[0]*x+p[1]*z+p[2]);
  const flach=(P,H,c,r)=>{k.walls(P,w=>{k.set(c);k.facade(w,0,H,w>3.5?r:[]);k.set(S);k.box(0,H-.5,0,w,H+.35,.18,'z');});k.set(0x7c9a8c,T.SEAM);k.flat(P,H);};
  const kf={c:S,w:.18,t:.09},kr=[{y:3.2,h:7.6,w:1.7,step:3.9,m:.5,arch:2,cols:3,rows:8,fr:kf,d:.35}];
  flach([[-2,-77.5],[-13.2,-68.7],[-8.9,-63.4],[2.2,-71.9]],14.6,WH,kr);flach([[19.6,-70.2],[30.1,-70.5],[30.1,-74.9],[22.6,-75.7],[21.4,-75.8],[23.9,-73.5]],14.6,WH,[{y:0,h:3.8,w:2.6,n:1,arch:1,fill:[0x2c241d,T.PLAIN],d:.5,fr:kf,sill:0},{y:6,h:2.2,w:1.4,step:3.4,m:.5,cols:2,rows:3,fr:kf},{y:10.6,h:2,w:1.4,step:3.4,m:.5,cols:2,rows:3,fr:kf}]);
  flach([[5.9,-83.7],[10.2,-78],[13.9,-80.8],[9.9,-85.7],[11.3,-87.5],[8.5,-91.2],[7,-91.2],[4.1,-88.8],[3.6,-87.4]],14.6,WH,kr);
  flach([[43.5,-38.6],[60.6,-39.4],[60,-24.1],[55.4,-24],[55.4,-27.6],[43.6,-27.2]],9.4,PK,[{y:1.4,h:2.6,w:1.5,step:4,m:.6,cols:2,rows:3,fr:kf},{y:5.6,h:2.2,w:1.4,step:4,m:.6,cols:2,rows:3,fr:kf}]);
  flach([[49.4,-74.8],[42.6,-74.8],[42.7,-67.7],[49.4,-67.8]],5.8,WH,[{y:1.4,h:2.4,w:1.4,step:3.6,m:.6,cols:2,rows:3,fr:kf}]);
  // Glockenbau (1663 bis 1671), rosa verputzt mit roten Sandsteinquadern, Schweifgiebel nach Norden und Süden
  const x0=60.1,x1=72.7,z0=-33.6,z1=-5,GE=16.4,xm=(x0+x1)/2;
  k.walls(rect(x0,z0,x1,z1),w=>{const long=w>20;k.set(PK);const n=long?8:3;k.facade(w,0,GE,[{y:1.6,h:2.3,w:1.7,n,m:.5,cols:2,rows:3,fr:kf},{y:6,h:2.5,w:1.7,n,m:.5,cols:2,rows:4,fr:kf},{y:10.9,h:2.3,w:1.7,n,m:.5,cols:2,rows:3,fr:kf}]);
    k.set(S,T.ASHLAR,8,4);for(let y=0;y<GE-.4;y+=.8)for(const s of[0,1]){const l=(y/.8)%2<1?.95:.6;k.box(s?w-l:0,y,0,s?w:l,y+.8,.07,'z');}
    if(!long){const m=w/2,H0=[[0,GE],[0,GE+1],[1,GE+1.2],[1.5,GE+2.9],[2.6,GE+3.2],[2.9,GE+5],[4.1,GE+5.4],[4.5,GE+6.9],[m,GE+8.2]],p=[...H0,...H0.slice(0,-1).reverse().map(q=>[w-q[0],q[1]])];k.set(PK);k.shape(p,-.5,0);k.set(S);
      for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);k.push().move(a[0],a[1],0).rotZ(Math.atan2(b[1]-a[1],b[0]-a[0])).box(-.05,-.1,-.6,L+.05,.16,.18);k.pop();}
      for(const q of[[.5,GE+1],[w-.5,GE+1],[2.6,GE+3.2],[w-2.6,GE+3.2],[m,GE+8.2]])k.lathe(q[0],-.2,[[.22,q[1]],[.08,q[1]+.35],[.26,q[1]+.7],[.03,q[1]+1.4]],8);
      for(const[u,y]of[[m-1.6,GE+1],[m+1.6,GE+1],[m,GE+4]]){k.set(0xe8e4da,T.WIN,2,3,floor(k.rnd()*255));k.quad([u-.6,y,.05],[u+.6,y,.05],[u+.6,y+1.6,.05],[u-.6,y+1.6,.05],[[0,0],[1,0],[1,1],[0,1]]);k.set(S);for(const s of[-1,1])k.box(u+s*.7-.1,y-.1,0,u+s*.7+.1,y+1.7,.1);k.box(u-.8,y+1.6,0,u+.8,y+1.75,.14);}}});
  k.set(S);k.band(rect(x0,z0,x1,z1),GE-.35,GE,.12,.2);k.set(SLATE,T.SLATE);k.roof(x0,z0+.4,x1,z1-.4,GE,7,{ax:'z',hip0:0,hip1:0,ov:.35});
  for(const[a,b]of[[[x1,z1],[x1,z0]],[[x0,z0],[x0,z1]]])k.wall(a,b,w=>{for(let i=0;i<6;i++){const u=(i+.5)*w/6;if(a[0]===x0&&u>8&&u<20)continue;k.dormer(u,GE+.8,1.2,1.5,-.8,1.6,{wall:PK});}});
  // Balkon mit Balustrade beiderseits des Turms, Portal mit Wappen
  k.set(PK);k.box(56,0,-24,x0,5,-9.9,'y');k.set(S);k.box(55.7,4.8,-24.1,x0,5.1,-9.8);k.balustrade([[x0,-9.9],[55.9,-9.9],[55.9,-24]],5.1,1.05,.42,false);
  // Glockenturm mit Glockenspiel
  const tw=3.7,TE=22.5;k.push().move(58.1,0,-19.2);const TR=rect(-tw,-tw,tw,tw);
  k.walls(TR,(w,i,a,b)=>{const hof=a[0]<0&&b[0]<0,f={c:S,w:.24,t:.1};k.set(PK);k.facade(w,0,TE,[...(hof?[{y:.1,h:3.9,w:2.7,us:[w/2],arch:1,fill:[0x35231b],fr:{c:S,w:.6,t:.2},d:.5,sill:0}]:[]),{y:7.4,h:2.4,w:1.7,us:[w/2],cols:2,rows:4,fr:f},{y:12,h:2.2,w:1.5,us:[w/2],cols:2,rows:3,fr:f}]);
    if(hof){k.set(S);k.box(w/2-2.1,4.75,0,w/2+2.1,5.1,.3,'z');k.shape(circle(w/2,6.15,.95,16),.1,.35);k.set(GOLD,T.GOLD);k.box(w/2-.5,7.05,.1,w/2+.5,7.3,.4,'z');}
    k.set(S,T.ASHLAR,8,4);for(let y=0;y<TE-.4;y+=.8)for(const s of[0,1]){const l=(y/.8)%2<1?.95:.6;k.box(s?w-l:0,y,0,s?w:l,y+.8,.07,'z');}k.set(S);k.box(0,16.2,0,w,16.5,.15,'z');k.box(0,20.9,0,w,21.2,.18,'z');
    k.set(0xe9e2cf,T.CLOCK);const c=circle(w/2,18.7,1.35,28);k.face(c.map(q=>[q[0],q[1],.08]),c.map(q=>[(q[0]-w/2)/1.35,(q[1]-18.7)/1.35]));});
  k.set(S);k.band(TR,TE,TE+.45,.3,.15);k.flat(offsetPoly(TR,.45),TE+.45);k.balustrade(offsetPoly(TR,.2),TE+.45,.95,.45);
  k.walls(o8(2.7),w=>{k.set(PK);k.facade(w,TE+.4,TE+4.6,[{y:TE+1.1,h:2.7,w:1.1,us:[w/2],arch:1,fill:[0x453d34,T.TILE],fr:{c:S,w:.16,t:.08}}]);});k.set(S);k.band(o8(2.7),TE+4.6,TE+5,.25,.15);
  const y=TE+5;k.set(SLATE,T.SLATE);k.lathe(0,0,[[3.2,y],[3.15,y+.4],[2.95,y+1.2],[2.35,y+2.1],[1.55,y+2.7],[1.15,y+3.1],[1.1,y+3.5]],8,F8);k.walls(o8(1),w=>{k.set(0xd9cbb0);k.facade(w,y+3.4,y+5.6,[{y:y+3.7,h:1.6,w:.45,us:[w/2],arch:1,fill:[0x29251f],d:.08}]);});k.set(SLATE,T.SLATE);k.lathe(0,0,[[1.35,y+5.6],[1.35,y+6.2],[.95,y+6.9],[.35,y+7.6],[.14,y+8.4],[.05,y+9.8]],8,F8);k.set(GOLD,T.GOLD);k.ball(0,y+9.9,0,.26,10);k.rod([0,y+9.8,0],[0,y+11.4,0],.04,5);k.box(-.02,y+10.7,0,.02,y+11.2,.8);k.pop();
}};

// Hessisches Landesmuseum (Alfred Messel, 1906)
D.landesmuseum = { ids:['67a52f06-3a80-4160-a908-7533c1913f97'], c:[149.3,-239.4], ang:.2074, door:[10.3,34.5], heavy:1, foot:[[-27.5,29],[1,29],[1,32],[19.7,32],[19.7,29],[49.2,29],[49.2,26],[61,26],[61,14.3],[59,14.3],[59,-15],[60.4,-31.8],[50.6,-35.6],[-28.1,-35.6],[-28.1,-16]], build(k) {
  const W=0xd3bd90,S=0xc4aa78,RF=[0x5b4c43,T.SEAM],RF2=[0x5f5650,T.SEAM],fr={c:S,w:.24,t:.14};
  // Haustein mit hohen Fenstern, ovalen Oberlichtern und Pilastern, braunes Kupfermansarddach
  const blk=(x0,z0,x1,z1,H,h,o={})=>{const R=rect(x0,z0,x1,z1);k.walls(R,(w,i)=>{k.set(0xbda47a,T.ASHLAR,12,5);k.quad([0,0,.05],[w,0,.05],[w,1.1,.05],[0,1.1,.05]);k.set(W,T.ASHLAR,11,5);const st=o.step??4.6,n=max(1,Math.round((w-1)/st)),g={n,m:.5};
      const r=[{y:.9,h:1.9,w:1.7,...g,arch:3,cols:4,rows:3,fr,d:.3},{y:4.2,h:4.3,w:1.9,...g,cols:3,rows:6,fr,d:.35}];if(H<20)r.push({y:9.2,h:1.3,w:1.5,...g,arch:1,cols:2,rows:2,fr:{...fr,w:.2},d:.25,sill:0});else{r.push({y:10.6,h:3.6,w:1.9,...g,cols:3,rows:5,fr,d:.35},{y:16.8,h:3.8,w:1.9,...g,arch:1,cols:3,rows:5,fr,d:.35});}
      k.facade(w,0,H,w>3?r:[]);k.set(S);k.box(0,3.2,0,w,3.5,.18,'z');if(w>3)for(let j=0;j<=n;j++){const u=min(w-.45,max(.45,.5+(w-1)*j/n));k.box(u-.38,3.5,0,u+.38,H-1.5,.22,'z');k.box(u-.52,H-1.9,0,u+.52,H-1.3,.32,'z');}if(H>20)k.box(0,15.4,0,w,15.8,.26,'z');});
    k.set(S);k.band(R,H-1.2,H-.75,.2,.1);k.band(R,H-.45,H+.1,.45,.3);if(!h){k.set(...RF);k.flat(R,H+.1);return;}
    const a=min(2,(min(x1-x0,z1-z0))/5),b=h*.48,A=offsetPoly(R,.55),B=offsetPoly(R,.55-a*.35),C=offsetPoly(R,.55-a);k.set(...RF);k.loft(A,H+.1,B,H+.1+b*.62);k.loft(B,H+.1+b*.62,C,H+.1+b);k.set(0x453b35);k.band(C,H+b-.05,H+b+.25,.12);k.set(...RF2);k.roof(x0-.55+a,z0-.55+a,x1+.55-a,z1+.55-a,H+.2+b,h-b,{ov:0,hip:1,ax:o.ax});};
  blk(-18,-33,39,-16,23.4,4);blk(-28.1,-35.6,-17.6,-16,23.8,4.7);blk(38.7,-35.6,50.6,-16,23.8,4.7);blk(50.6,-31.8,60.4,-15.5,19.6,4);
  blk(-27.1,-16.5,-18.8,29,12.4,5.2);blk(39.7,-16.5,49.3,29,12.4,5.2);blk(49.3,-16.5,59,15,12.6,4);blk(-19,17.2,1,28.6,12.2,4.6);blk(19,17.2,40,28.6,12.2,4.6);
  blk(3,-17,18.8,18,15,9);blk(-18.8,-6,-12,16,9.6,2);blk(-13,-3,3,6,7.5,2);k.set(0x6c8088,T.CURTAIN,12,12);k.box(18.8,0,2,39.7,7.6,17.2);
  k.set(0x52606a,T.CURTAIN,9,9);k.box(-12,24.6,-29,33,25.9,-19);
  for(const x of[-23,44.5]){k.set(0x453b35);k.lathe(x,25,[[.3,17.2],[.12,17.9],[.36,18.4],[.3,18.9],[.05,19.8]],10);}
  // Eingangsbau: Bogenportal zwischen Pilastern, Giebel mit Wappen, geschweifte Haube mit Spitze
  {const x0=1,z0=15.8,x1=19.7,z1=31,H=14.8,R=rect(x0,z0,x1,z1),m=(x0+x1)/2;k.walls(R,(w,i,a,b)=>{const front=a[1]>30&&b[1]>30;k.set(W,T.ASHLAR,11,5);if(!front){k.facade(w,0,H,[{y:4.2,h:4.3,w:1.9,n:2,m:1,cols:3,rows:6,fr,d:.35}]);return;}
      const u=w/2;k.facade(w,0,H,[{y:1.4,h:9,w:4.6,us:[u],arch:1,fill:[0x4a4038,T.CURTAIN,8,8],d:1,fr:{c:S,w:.55,t:.3},sill:0},{y:4.4,h:3.4,w:1.3,us:[u-5.6,u+5.6],cols:2,rows:5,fr,d:.3}].slice(0,1));k.set(0x33291f);k.quad([u-1.1,1.4,-.9],[u+1.1,1.4,-.9],[u+1.1,5,-.9],[u-1.1,5,-.9]);k.set(S);k.box(u-2.3,5.1,-1,u+2.3,5.6,-.5);
      for(const q of[u-5.7,u+5.7]){k.set(0xe8e4da,T.WIN,2,5,floor(k.rnd()*255));k.quad([q-.6,4.4,.04],[q+.6,4.4,.04],[q+.6,7.8,.04],[q-.6,7.8,.04],[[0,0],[1,0],[1,1],[0,1]]);k.set(S);k.box(q-.9,7.8,0,q+.9,8.1,.2,'z');k.box(q-.9,4,0,q+.9,4.4,.2,'z');}
      k.set(S,T.ASHLAR,11,5);for(const q of[1,2.4,u-3.6,u+3.6,w-2.4,w-1]){k.box(q-.55,1.2,0,q+.55,H-2.6,.45,'z');k.box(q-.7,H-2.7,0,q+.7,H-1.9,.62,'z');}
      k.set(S);k.box(-.3,H-1.7,0,w+.3,H-.2,.75,'z');k.shape([[1.2,H-.2],[w-1.2,H-.2],[u,H+4.3]],-.5,.9);k.set(0xb79f70);k.shape([[2.9,H+.15],[w-2.9,H+.15],[u,H+3.7]],.92,.92);k.set(0xd9c79d);k.shape(circle(u,H+1.75,.9,14),.9,1.25);for(const s of[-1,1])k.figure(u+s*1.75,H+.2,1.15,2,s*.5,{robe:1});k.ball(u,H+2.95,1.05,.42,9);});
    k.set(S);k.band(R,H-.3,H+.15,.5,.25);k.set(...RF);const P=[[.6,0],[.3,1.6],[-.5,3.4],[-1.8,5],[-3.4,6.1]];for(let i=0;i<4;i++)k.loft(offsetPoly(R,P[i][0]),H+.15+P[i][1],offsetPoly(R,P[i+1][0]),H+.15+P[i+1][1]);k.set(...RF2);k.pyramid(offsetPoly(R,-3.3),H+6.25,m,(z0+z1)/2,3.6);k.set(0x453b35);k.lathe(m,(z0+z1)/2,[[.45,H+9.6],[.3,H+10.4],[.14,H+11.4],[.03,H+14]],8);}
  k.push().move(10.3,0,31.1);k.set(S,T.ASHLAR,13,6);for(let i=0;i<8;i++)k.box(-3.6,0,0,3.6,1.4-i*.17,1.2+i*.35+.3,'z');k.pop();
  k.set(0x3a3a30,T.BRONZE);for(const s of[-1,1]){k.push().move(10.3+s*4.9,1.4,32.4);k.set(S,T.ASHLAR,13,6);k.box(-.8,-1.5,-1.4,.8,0,1.6);k.set(0x3a3a30,T.BRONZE);k.box(-.5,0,-1.1,.5,.15,1.1);k.push().move(0,.95,-.1).scale(.72,.72,1.7);k.ball(0,0,0,.6,10);k.pop();k.ball(0,1.55,.85,.46,10);for(const[x,z]of[[-.28,.7],[.28,.7],[-.28,-.8],[.28,-.8]])k.box(x-.12,.1,z-.14,x+.12,.9,z+.14);k.pop();}
  // rote Fahnenmasten vor dem Haus
  for(const x of[-13,33]){k.set(0xb3261f);k.rod([x,0,34],[x,17,34],.13,8,.06);k.set(0x2f2b28);k.lathe(x,34,[[.45,0],[.35,.5],[.18,1.2]],10);k.set(GOLD,T.GOLD);k.ball(x,17.2,34,.22,8);}
  // Turm mit grüner Kupferhaube
  const r=5.9,E1=22.5,TC=0x86c2ab;k.push().move(55.1,0,20.1);const Q=rect(-r,-r,r,r),TW=0xb99657,TS=0xa88850;
  k.walls(Q,w=>{k.set(TW,T.ASHLAR,14,6);k.facade(w,0,6.2,[{y:1.8,h:3,w:1.9,us:[w*.5],arch:1,cols:2,rows:3,fr,d:.4}]);k.facade(w,6.2,E1,[{y:8,h:2.6,w:1.5,us:[w/2],cols:2,rows:4,fr:{...fr,c:TS},d:.35},{y:13,h:3.6,w:1.8,us:[w/2],arch:1,cols:3,rows:5,fr:{...fr,c:TS},d:.35},{y:18.7,h:1.7,w:1.5,us:[w/2],cols:2,rows:3,fr:{...fr,c:TS},d:.35}]);k.set(TS,T.ASHLAR,14,6);for(const u of[1.3,3.4,w-3.4,w-1.3]){k.box(u-.6,6.4,0,u+.6,E1-1,.35,'z');k.box(u-.75,E1-1.6,0,u+.75,E1-.7,.5,'z');}k.box(0,6,0,w,6.4,.35,'z');});
  k.set(TS);k.band(Q,E1-.6,E1,.4,.5);k.flat(offsetPoly(Q,.9),E1);k.balustrade(offsetPoly(Q,.6),E1,1.1,.5);
  const oct=q=>[[-q,-q*.52],[-q*.52,-q],[q*.52,-q],[q,-q*.52],[q,q*.52],[q*.52,q],[-q*.52,q],[-q,q*.52]],lof=(L,y)=>{for(let i=0;i<L.length-1;i++)k.loft(oct(L[i][0]),y+L[i][1],oct(L[i+1][0]),y+L[i+1][1]);};
  k.walls(oct(5.1),w=>{k.set(TW,T.ASHLAR,11,5);k.facade(w,E1,E1+4.6,w>4.8?[{y:E1+1.2,h:2.6,w:1.7,us:[w/2],arch:1,cols:3,rows:4,fr:{...fr,c:TS},d:.35}]:[]);});k.set(TS);k.band(oct(5.1),E1+4.5,E1+5,.3,.3);
  const y=E1+5;k.set(TC,T.SEAM);lof([[5.7,0],[5.45,.8],[5.2,2.4],[4.9,4],[4.3,5.4],[3.2,6.5],[2.3,7]],y);k.set(0x4d7d6c);k.walls(o8(1.9),w=>{k.set(TC);k.facade(w,y+6.9,y+9.4,[{y:y+7.3,h:1.6,w:.85,us:[w/2],arch:1,fill:[0x16201c],d:.12}]);});k.set(TC,T.SEAM);k.lathe(0,0,[[2.3,y+9.4],[2.3,y+9.7],[2.1,y+10.6],[1.5,y+11.4],[1.1,y+12],[1.05,y+12.9],[1.3,y+13.1],[1.1,y+13.8],[.5,y+14.5],[.36,y+16],[.05,y+20.6]],8,F8);k.set(0x3b3a30);k.ball(0,y+20.8,0,.22,8);k.pop();
  // Erweiterungsbau von Reinhold Kargel (1984)
  const K=[[-27,-.3],[-35.5,-.4],[-41.4,-8.2],[-43.3,-8.2],[-43.3,0],[-51.4,8],[-51.5,21.4],[-57.4,21.3],[-65,28.9],[-65,34.5],[-59.2,40.4],[-49.1,40.4],[-35.4,27],[-35.6,9.3],[-27,9.3]],K2=[[-54.9,-5.2],[-62.9,-13.4],[-73.5,-13.5],[-82.6,-4.6],[-83,30.2],[-76.6,24],[-74.6,21.2],[-64,10.8],[-63.9,3.6]];
  for(const[q,H]of[[K,8.6],[K2,8]]){k.walls(q,w=>{k.set(0xcdbd9f,T.ASHLAR,12,8);k.facade(w,0,H,w>4?[{y:1.2,h:2.6,w:2.4,step:4.2,m:.4,cols:3,rows:1,wc:0x4a4c4e,d:.4}]:[]);});k.set(0x8fa39c,T.SEAM);k.band(q,H-.8,H+.25,.18);k.flat(q,H);}
}};

// Ausstellungsgebäude Mathildenhöhe (Olbrich, 1908) auf dem begrünten Hügel des Wasserreservoirs
D.ausstellungsgebaeude = { ids:['fef3899b-c374-4660-b616-5c653bf83980'], c:[1182.2,-458.3], ang:.2227, door:[-9,42], foot:[[-20.5,38.5],[-20.5,-8],[-13.5,-12],[-13.5,-45],[18,-47],[31,-36],[34,10],[31,36],[8,41],[-4,42],[-13,43]], build(k) {
  const W=0xdcd7c8,L=0xe6e2d5,RZ=0xb4532f,Y=6.8; const F=this.foot;
  const TOP=[[-20.5,38.5],[-20.5,-8],[-13.2,-11],[-13.2,-39],[13.5,-40.5],[17.5,-32],[18.5,8],[18,33.5],[8,36],[-4,36.5],[-13,43]];
  for(let i=0;i<F.length;i++){const st=i===0||i===10;k.set(st?0xcfc8b6:0x5e7a35,st?T.PLAIN:T.GREEN);const j=(i+1)%F.length,a=F[i],b=F[j],c=TOP[j],d=TOP[i];k.quad([a[0],-.6,a[1]],[b[0],-.6,b[1]],[c[0],Y,c[1]],[d[0],Y,d[1]]);k.quad([b[0],-.6,b[1]],[a[0],-.6,a[1]],[d[0],Y,d[1]],[c[0],Y,c[1]]);}
  k.set(0xb8b0a0,T.PAVE);k.flat(TOP,Y);
  const halle=(x0,z0,x1,z1,H,h,o={})=>{const R=rect(x0,z0,x1,z1);k.walls(R,(w,i,a,b)=>{k.set(W);k.facade(w,o.y0??Y,H,o.win===0?[]:[{y:Y+1.5,h:2.6,w:1.4,step:3.2,m:.7,cols:3,rows:4,wc:0xf0ede2,d:.25},...(H>15?[{y:H-3.6,h:1.6,w:1.2,step:3.2,m:.7,cols:3,rows:2,wc:0xf0ede2,d:.25}]:[])]);k.set(L);const n=max(1,Math.round((w-1.4)/3.2));for(let j=0;j<=n;j++)k.box(.7+(w-1.4)*j/n-.3,Y,0,.7+(w-1.4)*j/n+.3,H-.7,.16,'z');k.box(-.3,H-.55,0,w+.3,H,.45,'z');k.box(0,H-1.3,0,w,H-1.1,.12,'z');});
    k.set(RZ,T.TILE);if(o.glas){const b=offsetPoly(R,-3.4);k.loft(offsetPoly(R,.5),H,b,H+h);k.set(0xd8e2e6,T.CURTAIN,9,9);const[p,q,r,s]=[min(...b.map(v=>v[0])),min(...b.map(v=>v[1])),max(...b.map(v=>v[0])),max(...b.map(v=>v[1]))];k.roof(p,q,r,s,H+h,1.1,{ov:0,hip:1});}else if(h)k.roof(x0,z0,x1,z1,H,h,{ov:.5,hip:1});else k.flat(R,H);};
  halle(-11.6,-25.5,12.7,-9.9,18,4,{glas:1});halle(3.1,-9.9,12.3,18.3,14,4.6);halle(-2.6,18.2,13.3,33.4,17,4,{glas:1});halle(-11.2,-9.9,3.1,18.3,11.6,0);
  halle(-12.7,-40,8.2,-25.5,10.8,2.4);halle(-16.5,-28.5,-11.6,-16,13.2,0);
  // flache Sheds, von der Attika fast verdeckt
  for(let i=0;i<9;i++){const z=-9.6+i*3.1;k.set(0x7d8286,T.SEAM);k.quad([-10.6,11.9,z+3.1],[3.1,11.9,z+3.1],[3.1,13.1,z+.5],[-10.6,13.1,z+.5]);k.set(0xb9cad0,T.CURTAIN,12,20);k.quad([3.1,11.9,z],[-10.6,11.9,z],[-10.6,13.1,z+.5],[3.1,13.1,z+.5]);k.set(W);k.face([[-10.6,11.9,z],[-10.6,11.9,z+3.1],[-10.6,13.1,z+.5]]);}
  // Westflügel: glatte Putzwand mit hohen Schlitzfenstern
  k.wall([-11.85,-9.9],[-11.85,17.7],w=>{k.set(W);k.facade(w,Y,12.5,[{y:Y+.9,h:3.3,w:.85,n:15,m:1.2,fill:[0x4c5553,T.CURTAIN,6,12],d:.5}]);k.set(L);k.box(-.1,12.2,-.5,w+.1,12.5,.3,'z');k.box(0,11.5,0,w,11.62,.1,'z');});
  // Haupteingang nach Westen: gestufter Pavillon mit steilem Ziegeldach, Rahmenportal und ovalem Goldrelief
  halle(-12.4,18.5,-2.6,33.4,17.4,0,{win:0}); k.set(RZ,T.TILE); k.roof(-12.4,18.5,-2.6,33.4,17.4,7.2,{ax:'z',ov:.75,hip:1});
  for(const [z0,z1]of[[17.6,21.6],[30.3,34.3]]){const R=rect(-13.7,z0,-7,z1);k.walls(R,w=>{k.set(W);k.quad([0,Y,0],[w,Y,0],[w,14.2,0],[0,14.2,0]);k.set(L);k.box(-.2,13.7,0,w+.2,13.85,.18,'z');k.box(-.3,14.2,0,w+.3,14.5,.4,'z');k.box(.5,12.9,0,w-.5,13,.06,'z');});k.set(0x7d8286);k.flat(offsetPoly(R,.4),14.5);}
  k.wall([-12.4,18.5],[-12.4,33.4],w=>{const u=w/2;k.set(0x3f5a55,T.CURTAIN,5,5);k.quad([u-1.6,Y+.4,.12],[u+1.6,Y+.4,.12],[u+1.6,Y+5.6,.12],[u-1.6,Y+5.6,.12]);[[1.6,.45,.62],[2.05,.4,.46],[2.45,.4,.3]].forEach(([q,t,d],i)=>{k.set(i%2?W:0xf3f1ea);for(const s of[-1,1])k.box(min(u+s*q,u+s*(q+t)),Y,0,max(u+s*q,u+s*(q+t)),Y+5.6+i*.4+t,d,'z');k.box(u-q-t,Y+5.6+i*.4,0,u+q+t,Y+5.6+i*.4+t,d,'z');});
    k.set(0xb08a45,T.GILD);k.face(circle(0,0,1,k.hi?28:12).map(q=>[u+q[0]*.78,Y+8.7+q[1]*1.15,.16]).reverse());k.face(circle(0,0,1,k.hi?28:12).map(q=>[u+q[0]*.78,Y+8.7+q[1]*1.15,.16]));k.set(0x9a7c46);k.figure(u,Y+7.85,.2,1.6,0,{robe:1});});
  // Loggia auf dem Eckbau: Rundbögen auf dunklen Säulen, Zeltdach aus Kupfer
  {const x0=-20.4,x1=-12.9,z0=31.2,z1=38.6,E=Y+6.4,V=rect(x0,z0,x1,z1);k.walls(V,w=>{const r=w/2-1.05,N=k.hi?24:10,q=[[0,Y+2.2],[1.05,Y+2.2]];for(let i=0;i<=N;i++){const a=PI-PI*i/N;q.push([w/2+cos(a)*r,Y+2.35+sin(a)*r*.98]);}q.push([w-1.05,Y+2.2],[w,Y+2.2],[w,E],[0,E]);k.set(W);k.shape(q,-.8,0);k.set(L);k.box(-.15,E-.35,0,w+.15,E,.2,'z');});
    for(const [x,z]of[[x0+.52,z0+.52],[x1-.52,z0+.52],[x1-.52,z1-.52],[x0+.52,z1-.52]]){k.set(0x3f4140);k.lathe(x,z,[[.62,Y],[.62,Y+.18],[.46,Y+.3],[.42,Y+1.8],[.5,Y+1.95],[.62,Y+2.05],[.62,Y+2.2]],k.hi?18:8);}
    k.set(0xb0885a);k.flat(offsetPoly(V,-.1),E-.1);k.set(0x4a4238);k.box(x0-.75,E,z0-.75,x1+.75,E+.14,z1+.75,'');k.set(0x7fbda4,T.SEAM);k.pyramid(V,E+.14,(x0+x1)/2,(z0+z1)/2,4.3,.85);}
  // Terrassenmauer mit Balustrade, Nischenbrunnen, Aufgang an der Mauer
  k.set(0xd2ccbb);k.balustrade([[-20.3,-8],[-20.3,31.2]],Y,1.0,.42,false);k.balustrade([[-20.3,38.4],[-13,42.8]],Y,1.0,.42,false);
  k.wall([-20.5,-8],[-20.5,38.5],w=>{k.set(0xb9b2a2);k.box(0,Y-.35,0,w,Y-.1,.16,'z');k.box(0,-.6,0,w,.5,.14,'z');k.set(0x3a4442);for(const u of[13,24])k.box(u-.12,3.2,0,u+.12,4.4,.18,'z');
    k.push().move(9,0,0);k.set(0x4a5450);k.quad([-.9,.4,.03],[.9,.4,.03],[.9,2.6,.03],[-.9,2.6,.03]);k.set(0x7fbda4,T.SEAM);k.lathe(0,0,[[1.25,2.6],[1.2,3],[.95,3.4],[.5,3.75],[0,3.9]],k.hi?18:8,{a0:0,a1:PI});k.pop();
    const n=k.hi?26:8,a=25.5,b=38.4,D=2;for(let i=0;i<n;i++){k.set(0xc3bcaa);k.box(a+(b-a)*i/n,-.6,0,a+(b-a)*(i+1)/n,Y*(i+1)/n-.02,D,'zy');}k.set(0xcfc8b6);k.shape([[a-.8,-.6],[b,-.6],[b,Y+.95],[a-.2,1.1],[a-.8,1.1]],D,D+.28);k.set(0x9d9686);{const L=Math.hypot(b-a+.2,Y-.15);k.push().move(a-.2,1.1,D-.06).rotZ(Math.atan2(Y-.15,b-a+.2));k.box(0,0,0,L,.16,.42,'');k.pop();}k.set(0xb9b2a2);k.lathe(a-.5,D+.14,[[.12,1.1],[.3,1.25],[.34,1.4],[.62,1.75],[.66,1.9],[0,1.9]],k.hi?18:8);});
  // Freitreppe im Süden
  k.set(0xb4aea2,T.ASHLAR,14,3);for(let i=0;i<22;i++)k.box(-12,-.4,36.4+i*.32,-5,Y-i*.31,36.4+(i+1)*.32,'');for(const x of[-12.5,-4.5])k.box(x-.4,-.4,36,x+.4,Y+.9,43.6);
  // Pergola auf der Terrasse im Osten, berankt
  k.set(0xc4c0b6);for(let i=0;i<13;i++){const z=-30+i*4.6;k.box(17,Y-3,z-.22,17.45,Y+2.7,z+.22);}k.box(17,Y+2.7,-31,17.45,Y+3,26.5);k.set(0x55702f,T.LEAF);for(let i=0;i<(k.hi?44:14);i++){k.push().move(18+k.rnd()*13,0,-34+k.rnd()*66);const t=(k.m.elements[12]-18)/15;k.move(0,Y*(1-t)*.97,0).scale(1.3,.75,1.3);k.ball(0,0,0,.9,7);k.pop();}
}};
