// Baukasten fuer die Wahrzeichen: ein Material mit prozeduralen Mustern, ein Mesh je Bauwerk.
import * as THREE from '../lib/three.core.js';

// Mustertypen des Shaders
export const T = { PLAIN:0, BRICK:1, ASHLAR:2, SLATE:3, SEAM:4, GOLD:5, WIN:6, CURTAIN:7, GREEN:8, RUBBLE:9,
  BRONZE:10, MAJOLICA:11, GILD:12, WALD:13, CLOCK:14, DIAL:15, STRIPE:16, TILE:17, PAVE:18, LAMP:19, INNEN:44, LEAF:20, MOSAIC:21, BRICKG:22, FELD:23, KACHEL:25, OVALE:26, STEIN:27, FLECHTE:28, RELIEF:29, KIESEL:30, GEHWEG:31, METALL:24, KLAR:45, RAUM:46, SCHLIERE:47 };

export function makeMaterial(uniforms, ctx = {}, klar = false) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9, metalness: 0, side: THREE.DoubleSide });
  m.name = klar ? 'landmarks_glas' : 'landmarks'; if (klar) { m.transparent = true; m.depthWrite = false; m.forceSinglePass = true; }
  m.onBeforeCompile = s => {
    s.fragmentShader = 'uniform float uDw;\n#define DUNSTWEIT max(fogFar,uDw)\n' + s.fragmentShader; s.uniforms.uDw = uniforms.dunst ||= { value: 4500 }; s.uniforms.uNight = uniforms.night; const hi = ctx.himmel?.u, sp = ctx.spU; s.uniforms.gHor = hi?.hor ?? { value: new THREE.Color(.34, .55, .76) }; s.uniforms.gTop = hi?.top ?? { value: new THREE.Color(.02, .12, .46) }; if (sp) Object.assign(s.uniforms, sp);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec2 aUv; attribute vec4 aCol; attribute vec4 aMat;
varying vec2 vT; varying vec3 vC; varying float vH; varying vec3 vWp; flat varying vec4 vM;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vT=aUv; vC=pow(aCol.rgb,vec3(2.2)); vC=mix(vec3(dot(vC,vec3(.3,.59,.11))),vC,.80); vM=floor(aMat+.5); vH=position.y; vWp=(modelMatrix*vec4(position,1.)).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vT; varying vec3 vC; varying float vH; varying vec3 vWp; flat varying vec4 vM; uniform float uNight; uniform vec3 gHor,gTop; ${sp ? 'uniform samplerCube tS0,tS1; uniform vec4 uS0,uS1;' : ''}
float pR,pM,pA=1.; vec3 pE;
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.3+7.)*.3+vn(p*5.1+3.)*.15;}
// Fugenlinie: d = Abstand (m), w = halbe Breite, c = Zellgroesse, fw = Pixelgroesse
float ln(float d,float w,float c,float fw){return (1.-smoothstep(w-fw*.5,w+fw,d))*clamp(1.6-fw*3./c,0.,1.);}
vec4 bond(vec2 p,vec2 c,float j,vec2 fw){ // x: Fuge, y: Zufall
  float r=floor(p.y/c.y); float x=p.x/c.x+.5*mod(r,2.); vec2 id=vec2(floor(x),r);
  vec2 f=vec2(fract(x),fract(p.y/c.y)); vec2 d=min(f,1.-f)*c;
  float k=max(ln(d.x,j,c.x,fw.x),ln(d.y,j,c.y,fw.y));
  float det=clamp(1.5-max(fw.x/c.x,fw.y/c.y)*2.5,0.,1.);
  return vec4(k,mix(.5,h1(id+.5),det),f);}
// Was eine Scheibe spiegelt: Himmel mit Wolken, davor Bäume und Häuser, unten Pflaster. Am Rechner die echte Umgebung aus city.js
float gKh=0.; float gegen(vec3 r,vec3 n){ float t=.56*max(dot(normalize(r.xz+1e-5),n.xz),.1); return t/sqrt(1.+t*t); }
vec3 umfeld(vec3 r){
  float a=atan(r.x,r.z)*7.+dot(vWp.xz,vec2(.045,-.038)),y=r.y,m=dot(gHor,vec3(.3,.5,.2));
  vec3 s=mix(gHor,gTop,pow(clamp(y*1.25,0.,1.),.6)); float w=smoothstep(.5,.72,fb(r.xz/(abs(y)+.25)*2.2+3.))*smoothstep(.02,.3,y); s=mix(s,vec3(m*1.15),w*.75);
  float hb=.05+.17*step(.42,h1(vec2(floor(a*.26),4.)))*h1(vec2(floor(a*.26),9.))+gKh*(.75+.5*h1(vec2(floor(a*.26),6.))),bm=-.02+.26*vn(vec2(a*.8,2.))*vn(vec2(a*.31,7.))+.04*vn(vec2(a*6.,y*22.));
  float ge=y/max(hb,.02),hu=fract(a*.26),hr=floor(3.5+2.*h1(vec2(floor(a*.26),12.))); vec2 hf=vec2(fract(hu*5.),fract(ge/.8*hr)); float hw=smoothstep(.2,.32,hf.x)*smoothstep(.8,.68,hf.x)*smoothstep(.2,.3,hf.y)*smoothstep(.85,.75,hf.y)*step(ge,.8)*step(.03,hb); vec3 hc=mix(mix(vec3(.19,.17,.15),vec3(.38,.36,.33),h1(vec2(floor(a*.26),1.)))*(1.-.42*hw),vec3(.17,.13,.12),smoothstep(.80,.83,ge)*.8);
  s=mix(s,hc*m*1.3,smoothstep(.012,-.012,y-hb)); s=mix(s,mix(vec3(.02,.035,.012),vec3(.075,.12,.035),fb(vec2(a*5.,y*26.)))*m*1.7,smoothstep(.02,-.02,y-bm));
  s=mix(s,vec3(.2,.19,.18)*m,smoothstep(.0,-.05,y));
${sp ? `  if(uS0.w>.5){ vec3 o=vWp-uS0.xyz; float b=dot(o,r),q=b*b-dot(o,o)+1600.,k=1.-smoothstep(30.,70.,length(o)); vec3 d=q>0.?normalize(mix(r,normalize(o+r*(sqrt(q)-b)),k)):r;
    vec3 e=textureLod(tS0,d,0.).rgb; if(uS1.w>0.) e=mix(e,textureLod(tS1,d,0.).rgb,uS1.w); s=min(e,vec3(6.)); }` : ''}
  return s; }
void pattern(inout vec3 c,vec3 wn,vec3 vdir){
  pR=.92;pM=0.;pE=vec3(0.); int t=int(vM.x); vec2 p=vT; vec2 fw=max(fwidth(p),vec2(1e-5));
  float dirt=mix(.93,1.05,fb(vWp.xz*.35+vWp.y*.27)); 
  float streak=mix(.95,1.03,vn(vec2(p.x*1.7,p.y*.12)));
  if(t==0){c*=dirt*streak*(1.+.05*(vn(p*9.)-.5));}
  else if(t==1||t==22){vec4 b=bond(p,vec2(.25,.077),.006,fw); vec3 bc=c*mix(.72,1.25,b.y); bc=mix(bc,bc*vec3(.8,.75,.85),step(.82,b.y)*clamp(1.-fw.y*12.,0.,1.));
    c=mix(bc,mix(c*.6,vec3(.36,.33,.29),.5),b.x*.8)*dirt; if(t==22){pR=.28;}}
  else if(t==2){vec2 s=vec2(vM.y>0.?vM.y*.1:.9,vM.z>0.?vM.z*.1:.45); vec4 b=bond(p,s,.012,fw);
    c*=mix(.86,1.12,b.y)*dirt*streak*(1.+.1*(fb(p*5.)-.5)); c*=1.-.42*b.x;}
  else if(t==3){vec2 s=vec2(.26,.22); vec4 b=bond(p,s,.008,fw); float e=clamp(1.4-fw.y*7.,0.,1.);
    c*=mix(.78,1.2,b.y)*mix(1.,.72+.42*b.w,e)*mix(.85,1.1,fb(p*.4)); c*=1.-.4*b.x; pR=.7;}
  else if(t==17){vec2 s=vec2(.2,.34); float r=floor(p.y/s.y); vec2 f=vec2(fract(p.x/s.x),fract(p.y/s.y)); float e=clamp(1.4-max(fw.x*8.,fw.y*5.),0.,1.);
    c*=mix(1.,(.62+.5*sin(f.x*3.1416))*(.75+.35*f.y),e)*mix(.78,1.16,mix(.5,h1(vec2(floor(p.x/s.x),r)),e))*mix(.85,1.1,fb(p*.5)); { float zm=c.r; c=max(c,zm*vec3(0.,.40,.27)); } pR=.85;}
  else if(t==4){float f=fract(p.x/.55); float d=min(f,1.-f)*.55; c*=mix(.82,1.12,fb(p*vec2(.8,.25)))*(1.-.35*ln(d,.02,.55,fw.x)); pR=.5; pM=.25;}
  else if(t==5){pM=.85;pR=.24+.12*fb(p*2.); c*=.9+.2*vn(p*3.); vec3 r=reflect(-vdir,wn); float k=smoothstep(-.35,.25,r.y); pE=c*(uNight*.18+(1.-uNight)*mix(.10,.62,k)*mix(vec3(1.),vec3(.92,.97,1.08),k));}
  else if(t==10&&vM.y>.5){pM=.12;pR=.62; float g=fb(vWp.xy*vec2(5.,1.1)+vWp.z*3.); c*=mix(.62,1.28,smoothstep(.25,.75,g)); c=mix(c,vec3(.05,.075,.06),smoothstep(.62,.85,vn(vWp.xz*4.+vWp.y*.7))*.55*clamp(1.-wn.y,0.,1.));}
  else if(t==10){pM=.55;pR=.45; float g=fb(vWp.xy*2.3+vWp.z*1.7); c=mix(c,vec3(.16,.30,.25),smoothstep(.45,.75,g)*.75);}
  else if(t==6){ // Fenster: uv 0..1, y Spalten, z Zeilen, w Zufall
    float dn=vM.y>127.5?.42:1.; vec2 n=max(vec2(mod(vM.y,128.),vM.z),1.); vec2 g=p*n; vec2 f=fract(g); vec2 e=min(f,1.-f); vec2 w2=fwidth(g); // Spalten plus 128: dünne Sprossen
    float bx=.042*sqrt(n.x)*dn, by=.036*sqrt(n.y)*dn;
    float bar=max(1.-smoothstep(bx,bx+w2.x,e.x),1.-smoothstep(by,by+w2.y,e.y)); vec2 ed=min(p,1.-p); vec2 fe=fwidth(p);
    bar=max(bar,max(1.-smoothstep(.05,.05+fe.x,ed.x),1.-smoothstep(.035,.035+fe.y,ed.y)));
    bar*=clamp(1.7-max(w2.x,w2.y)*2.2,.25,1.);
    float s=vM.w/255.; float s2=fract(s*17.31); vec3 gl=mix(vec3(.018,.024,.03),vec3(.05,.055,.055),s2);
    float cur=smoothstep(.02,.0,abs(p.x-.5)-.5+.18*step(.5,s2)) ; gl=mix(vec3(.34,.32,.28)*.6,gl,mix(1.,cur,step(.35,s)));
    vec3 r=reflect(-vdir,wn); float fr=.10+.75*pow(1.-clamp(dot(vdir,wn),0.,1.),3.);
    vec3 sky=mix(vec3(.10,.10,.09),mix(vec3(.62,.70,.78),vec3(.25,.42,.66),clamp(r.y*1.5,0.,1.)),smoothstep(-.06,.10,r.y-gegen(r,wn)+.05*sin(vWp.x*3.+vWp.y*2.+s*20.)));
    pE=sky*fr*(1.-bar)*(1.-uNight)*.8; c=mix(gl,c,bar); pR=mix(.08,.7,bar);
    float lit=step(.52,fract(s*7.77+.13)); vec3 warm=mix(vec3(1.,.50,.17),vec3(1.,.66,.34),s2);
    pE+=warm*uNight*(1.-bar)*(lit*(.38+.4*s)*(.7+.3*vn(p*3.+s*9.))+.012);}
  else if(t==7){ // Glasfassade: uv in Metern, y,z Rasterweite dm
    vec2 s=vec2(vM.y,vM.z)*.1; vec2 g=p/s; vec2 f=fract(g); vec2 d=min(f,1.-f)*s; float bar=vM.y>250.?0.:max(ln(d.x,.035,s.x,fw.x),ln(d.y,.05,s.y,fw.y));
    vec2 id=floor(g); float k=mix(.5,h1(id+3.),clamp(1.5-max(fw.x/s.x,fw.y/s.y)*2.,0.,1.));
    vec3 r=reflect(-vdir,normalize(wn+(vec3(k,h1(id.yx),h1(id+5.))-.5)*.022+(vec3(vn(p*.7),vn(p*.7+5.),vn(p*.7+9.))-.5)*.012)); float fr=.27+.7*pow(1.-clamp(dot(vdir,wn),0.,1.),3.);
    vec3 gt=c/max(max(c.r,max(c.g,c.b)),.001); gKh=gegen(r,wn); bool wa=vM.y>249.&&wn.y>.97; if(wa){ fr=.05+.6*pow(1.-clamp(dot(vdir,wn),0.,1.),4.); c=vec3(.070,.082,.050); } bool ig=vM.y>250.&&vM.z>252.&&vM.z<254.; vec3 um=ig?mix(vec3(.035,.042,.05),vec3(.11,.11,.107),smoothstep(.12,.50,r.y)):umfeld(r); pE=um*mix(mix(vec3(1.),gt,.45),vec3(1.),fr)*fr*(1.-bar);
    vec3 gl=c*mix(.8,1.05,k)*(1.-.35*smoothstep(.12,.0,abs(fract(p.y/4.1)-.5)-.38)); c=mix(gl,vec3(.075,.083,.088),bar); pR=mix(.3,.45,bar); pM=bar*.5;
    if(ig){ c*=.3; float la=h1(vec2(floor(p.x/5.),3.)); pE+=vec3(1.,.86,.68)*(.006+.026*la)*smoothstep(-.3,2.7,p.y)*(.55+.9*vn(vec2(p.x*.9+la*9.,p.y*1.1)))*(1.-bar); } float eg=floor(p.y/4.1),ef=p.y/4.1-eg; if(!wa) pE+=vec3(1.,.70,.42)*uNight*(1.-bar)*(.03+.97*smoothstep(.38,.66,vn(vec2(p.x*.11+eg*5.3,eg*1.7))))*(.09+.2*ef*ef+.05*k+.05*vn(p*vec2(1.3,.6)));}
  else if(t==8){float g=fb(p*1.6),q=fb(p*7.); c*=mix(.6,1.35,g)*mix(.7,1.3,q); c=mix(c,vM.y>.5?vec3(.115,.105,.055):vec3(.23,.21,.07),smoothstep(.6,.9,vn(p*.7+4.))*.28); float nah=1.-smoothstep(.015,.09,max(fw.x,fw.y)); if(nah>0.) c*=mix(1.,(.45+1.1*fb(vec2(p.x*46.,p.y*15.)))*(.72+.56*vn(p*23.)),nah);}
  else if(t==24){ // Metalltafeln: y,z Tafelmaß dm, matter Glanz mit weicher Spiegelung der Umgebung
    vec4 b=bond(p,vec2(vM.y,vM.z)*.1,.008,fw); c*=mix(.9,1.1,b.y)*dirt; vec3 r=reflect(-vdir,normalize(wn+(vec3(b.y,fract(b.y*7.3),fract(b.y*13.7))-.5)*.05));
    pM=.35;pR=.45; pE=mix(umfeld(r),mix(vec3(dot(gHor,vec3(.3,.5,.2))*.3),gHor,smoothstep(-.3,.6,r.y)),.6)*c*(.45+.5*pow(1.-clamp(dot(vdir,wn),0.,1.),4.))*(1.-b.x); c*=1.-.6*b.x; }
  else if(t==20){float q=vn(p*6.)*.6+vn(p*14.)*.4; c*=mix(.45,1.5,q);}
  else if(t==9){ // Bruchstein
    float cw=vM.y>0.?vM.y*.1:.5; float rr=floor(p.y/(cw*.55)); vec2 q=vec2(p.x/cw+h1(vec2(rr,3.))*5.,p.y/(cw*.55)); q.x+=.12*(vn(p*3.)-.5); q.y+=.10*(vn(p*2.7+9.)-.5);
    vec2 id=floor(q),f=fract(q); vec2 d=min(f,1.-f)*vec2(cw,cw*.55); float e=clamp(1.4-max(fw.x,fw.y)*2.5/cw,0.,1.);
    float k=mix(.5,h1(id),e); c*=mix(.62,1.32,k)*mix(vec3(1.),vec3(1.06,1.,.90),step(.5,fract(k*7.)))*(1.+.25*(fb(p*6.)-.5)); c*=1.-.35*ln(min(d.x,d.y),.018,cw*.5,max(fw.x,fw.y)); c*=dirt;}
  else if(t==23){ // Feldstein und Bruchstein der alten Stadtmauer: unregelmäßige Steine in breitem Mörtel, Parameter a: Steinbreite in dm
    float cw=vM.y>0.?vM.y*.1:.4; vec2 q=p/vec2(cw,cw*.58); q+=.5*vec2(vn(p*3.1)-.5,vn(p*3.7+7.)-.5)+.16*vec2(vn(p*13.)-.5,vn(p*14.+5.)-.5); vec2 n=floor(q),f=q-n; float f1=9.,f2=9.; vec2 id=n,rr=vec2(0.);
    for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ vec2 g=vec2(float(i),float(j)); vec2 r=g+.14+.72*vec2(h1(n+g),h1(n+g+37.))-f; float d=dot(r,r); if(d<f1){f2=f1;f1=d;id=n+g;rr=r;}else if(d<f2)f2=d; }
    float fu=max(fw.x,fw.y)/cw,e=clamp(1.5-fu*2.6,0.,1.),k=h1(id),m=h1(id+11.); float fuge=(1.-smoothstep(.05,.05+.09+fu,sqrt(f2)-sqrt(f1)+.16*(vn(p*22.)-.5)))*.85;
    vec3 st=mix(vec3(.88,.92,.98),vec3(1.16,.97,.82),m)*mix(.60,1.42,k*k*.6+k*.4); st=mix(st,vec3(1.55,1.45,1.30),step(.94,h1(id+5.))*.6); st*=(1.-.30*rr.y)*(.80+.40*fb(p*9.));
    vec3 mo=vec3(1.16,1.09,.97)*(.55+.75*fb(p*7.+3.)); c*=mix(vec3(1.02,.98,.93),mix(st,mo,fuge),e)*(.78+.44*fb(p*.45+5.)); c*=dirt;}
  else if(t==11){ // Majolikafries
    vec2 q=p/.42; vec2 f=fract(q)-.5; float r=length(f); float a=atan(f.y,f.x); float fl=smoothstep(.02,-.02,r-.30-.09*cos(a*6.)); float d=smoothstep(.02,-.02,abs(f.x)+abs(f.y)-.13);
    vec3 b=vec3(.03,.10,.26),y=vec3(.72,.50,.14),w=vec3(.75,.72,.60),g=vec3(.05,.26,.17); float e=clamp(1.5-max(fw.x,fw.y)*4.,0.,1.);
    vec3 k=mix(mod(floor(q.x)+floor(q.y),2.)<.5?b:g,w,fl); k=mix(k,y,d); k=mix(k,y*.8,step(.45,max(abs(f.x),abs(f.y)))*.7); c=mix(vec3(.17,.23,.22),k,e); pR=.25;}
  else if(t==12&&vM.y>.5){ // Goldfelder am Ernst Ludwig Haus: kleine erhabene Dreiecke auf braunem Gold
    vec2 q=p/vec2(.15,.125); q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q); float a=fwidth(q.x)+.02,o=smoothstep(.0,a,.40-.5*f.y-abs(f.x-.5))*step(.12,f.y); o=mix(.35,o,clamp(1.5-max(fw.x,fw.y)*9.,0.,1.));
    c=mix(c*dirt,vec3(.86,.60,.16),o); pM=.35+.4*o; pR=mix(.6,.34,o); pE=vec3(.5,.3,.07)*(.05+.08*o+uNight*.12);}
  else if(t==12){ // Goldornament auf Putz
    vec2 q=p/.55; vec2 id=floor(q),f=fract(q)-.5; float r=length(f); float o=smoothstep(.03,0.,abs(r-.32)-.045); o=max(o,smoothstep(.03,0.,r-.13)); o=max(o,smoothstep(.02,0.,abs(abs(f.x)-.46)-.02));
    float s=smoothstep(.03,0.,abs(f.y-.18*sin(f.x*6.28))-.03); o=max(o,s*step(.32,r)); float e=clamp(1.5-max(fw.x,fw.y)*3.,0.,1.); o=mix(.42,o,e);
    c=mix(c*dirt,vec3(.78,.50,.14),o); pM=o*.75; pR=mix(.9,.32,o); pE=vec3(.5,.3,.07)*o*(.12+uNight*.15);}
  else if(t==21){vec2 q=p/.05; float e=clamp(1.5-max(fw.x,fw.y)*24.,0.,1.); vec2 f=fract(q); c*=mix(.95,mix(.7,1.3,h1(floor(q)))*(1.-.4*step(.42,max(abs(f.x-.5),abs(f.y-.5)))),e); pR=.3;}
  else if(t==16){ // Streifenmauerwerk: heller Klinker mit dunkelroten Lagen
    float yy=mod(p.y,.62); float k=smoothstep(.40-fw.y,.40+fw.y,yy)*(1.-smoothstep(.60-fw.y,.60+fw.y,yy)); k=mix(k,.32,clamp(fw.y*2.2-.3,0.,1.));
    vec4 b=bond(p,vec2(.25,.077),.005,fw); vec3 a=c*mix(.88,1.1,b.y), d=vec3(.36,.13,.085)*mix(.75,1.25,b.y); c=mix(a,d,k)*(1.-.28*b.x)*dirt;}
  else if(t==13){ // Waldspirale: wellige Erdschichten; uv = Bogenlaenge, Hoehe
    float u=p.x; float w=.55*sin(u*.21)+.32*sin(u*.47+1.3)+.16*sin(u*1.13+4.); float y=p.y+w+u*.022; 
    float y2=y/2.35; float id=floor(y2+.18*sin(floor(y2)*4.3)); float f=fract(y2);
    float k=h1(vec2(id,2.7)); vec3 q;
    if(k<.22)q=vec3(.90,.84,.72); else if(k<.42)q=vec3(.93,.88,.78); else if(k<.56)q=vec3(.88,.73,.64); else if(k<.68)q=vec3(.89,.80,.62); else if(k<.82)q=vec3(.92,.87,.79); else if(k<.92)q=vec3(.80,.60,.50); else q=vec3(.88,.79,.68);
    float g=y2*3.+.25*sin(u*.9+id*2.); float gi=floor(g); q*=mix(.90,1.09,h1(vec2(gi,id)));
    q*=1.+.16*(fb(vec2(u*1.5,p.y*6.))-.5); 
    float fy=fwidth(y2)*2.35; float d=min(f,1.-f)*2.35; float l=ln(d,.05,2.35,fy); vec2 kt=vec2(u/.17,0.); q=mix(q,mix(vec3(.10,.09,.09),vec3(.30,.20,.10),step(.7,h1(floor(kt)+id))),l*.9);
    c=pow(q,vec3(1.35))*1.02*dirt; pR=.9;}
  else if(t==14){ // Uhr: uv -1..1, y=1 dunkles Blatt
    float r=length(p),a=atan(p.x,p.y); vec3 bg=c,fgc=vM.y>.5?vec3(.75,.55,.18):vec3(.02); float w=fwidth(r);
    float tk=abs(fract(a/6.28318*12.+.5)-.5)/12.*6.28318*r; float m=(1.-smoothstep(.035,.035+w,tk))*step(.70,r)*step(r,.92);
    m=max(m,(1.-smoothstep(.02,.02+w,abs(r-.955))));
    vec2 q=p; float a1=-.95,a2=1.05; vec2 d1=vec2(sin(a1),cos(a1)),d2=vec2(sin(a2),cos(a2));
    float s1=dot(q,d1),s2=dot(q,d2); float l1=abs(dot(q,vec2(d1.y,-d1.x))),l2=abs(dot(q,vec2(d2.y,-d2.x)));
    m=max(m,(1.-smoothstep(.055,.055+w,l1))*step(-.12,s1)*step(s1,.52)); m=max(m,(1.-smoothstep(.035,.035+w,l2))*step(-.15,s2)*step(s2,.80));
    c=mix(bg,fgc,m); pR=.45; pE=bg*uNight*.5*(1.-m); if(vM.y>.5)pM=.3*m; if(vM.z>.5){pM=.8*(1.-m);pR=.3;}}
  else if(t==15){ // Sonnenuhr: heller Grund mit goldenen Strahlen, blauer Rand mit Tierkreis in Rot und Gold
    vec2 q=(p-vec2(.5,.66))*vec2(1.,1.13); float r=length(q),a=atan(q.x,-q.y); float fr=max(abs(p.x-.5),abs(p.y-.5));
    float ray=smoothstep(.30,.36,abs(fract(a/6.28318*24.)-.5)); vec3 k=mix(vec3(.80,.77,.66),vec3(.72,.46,.09),ray*step(r,.42)*(1.-smoothstep(.2,.42,r)*.35)); k=mix(k,vec3(.78,.50,.08),step(r,.10));
    vec3 bl=mix(vec3(.04,.09,.24),vec3(.30,.07,.03),step(.78,h1(floor(p*vec2(7.,8.))))); vec2 bf=fract(p*vec2(7.,8.))-.5; bl=mix(bl,vec3(.62,.40,.10),step(length(bf+.12*sin(p.yx*90.)),.25));
    k=mix(k,bl,step(.345,fr)); k=mix(k,vec3(.55,.40,.18),step(.335,fr)*step(fr,.35)); vec2 mq=p*vec2(120.,170.); c=k*mix(1.,mix(.85,1.15,h1(floor(mq))),clamp(1.4-fwidth(mq.x)*1.2,0.,1.)); pR=.35;}
/* >>> MATHILDE */
else if(t==30){ // Kieselmosaik des Bacchusbrunnens: runde Steine in Mörtel. a 0: weiß mit braunen Wellen, 1: bunter Waschbeton mit dunklen Streifen, 2: heller Waschbeton in Farbe c
    float cw=vM.y>2.5?.015:vM.y>.5?.030:.042; vec2 w0=p; float s0=0.; if(vM.y<.5){float q=(p.x+.045*sin(p.y*8.4+p.x*.9))/.27; s0=step(.70,fract(q));} else if(vM.y<1.5)s0=step(.80,fract(p.x/.40+.4));
    vec2 q=p/cw; vec2 n=floor(q),f=q-n; float f1=9.; vec2 id=n,rr=vec2(0.); for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=vec2(float(i),float(j)); vec2 r=g+.18+.64*vec2(h1(n+g),h1(n+g+37.))-f; float d=dot(r,r); if(d<f1){f1=d;id=n+g;rr=r;}}
    float fu=max(fw.x,fw.y)/cw,e=clamp(1.7-fu*1.9,0.,1.),k=h1(id),m=h1(id+11.); float st=1.-smoothstep(.40,.52+fu*.5,sqrt(f1)); vec3 mo,a;
    if(vM.y<.5){a=mix(mix(vec3(.54,.52,.47),vec3(.80,.79,.75),k),mix(vec3(.20,.13,.075),vec3(.38,.27,.16),k),s0); mo=mix(vec3(.42,.38,.31),vec3(.26,.18,.11),s0);}
    else if(vM.y<1.5){a=mix(mix(vec3(.15,.13,.105),vec3(.36,.32,.255),k),vec3(.38,.36,.33),step(.7,m)*.7); a=mix(a,mix(vec3(.035,.04,.05),vec3(.10,.105,.12),k),s0); mo=mix(vec3(.24,.20,.15),vec3(.05),s0);}
    else {a=c*mix(.7,1.35,k); mo=c*.8;}
    vec3 g=mix(mo,a*(1.12-.9*f1)*(1.+.28*(rr.y*-1.)),st); c=mix(mix(mo,a,.72),g,e)*dirt*mix(.82,1.04,smoothstep(-.2,.7,fb(vec2(p.x*2.3,p.y*.35)))); pR=mix(.9,.55,st*e);}
  else if(t==25){ // Fliesen: a Kantenlänge in cm, b 1: Schachbrett mit heller zweiter Farbe, c Farbunterschied in %
    float s=max(vM.y,1.)*.01; vec2 q=p/s,n=floor(q),f=fract(q); vec2 d=min(f,1.-f)*s; float e=clamp(1.5-max(fw.x,fw.y)/s*2.2,0.,1.); float k=mix(.5,h1(n),e); if(vM.z>.5)c=mix(c,vec3(.47,.45,.41),mix(.5,mod(n.x+n.y,2.),e));
    c*=1.+(k-.5)*2.*vM.w*.01; c*=1.-.5*max(ln(d.x,.006,s,fw.x),ln(d.y,.006,s,fw.y)); c*=dirt; pR=vM.z>.5?.75:.28;}
  else if(t==26){ // Keramik der Schwanentempel Säulen: sechs Reihen ovaler Schilde mit Zeichen
    vec2 q=vec2(p.x/.3377,(p.y-.3)/.395); q.x+=.5*mod(floor(q.y),2.); vec2 n=floor(q),f=fract(q)-.5; float r=length(f*vec2(1.05,1.)); float e=clamp(1.5-max(fw.x,fw.y)*14.,0.,1.); float w=max(fw.x,fw.y)*3.;
    float ri=1.-smoothstep(.022,.022+w,abs(r-.40)); ri=max(ri,1.-smoothstep(.014,.014+w,abs(r-.31))); float k=h1(n); float z=1.-smoothstep(.02,.02+w,abs(abs(f.x)-.07-.07*cos(f.y*(12.+floor(k*4.)*5.)))); z=max(z,1.-smoothstep(.018,.018+w,abs(f.x))); z*=step(r,.25)*step(abs(f.y),.22);
    ri=max(ri,z*.8); float sh=smoothstep(.40,.52,r); c*=mix(1.,mix(.72,1.18,h1(n+5.))*(1.+1.35*ri-.42*sh+.25*f.y),e); pR=mix(.42,.3,ri); }
  else if(t==27&&vM.y>1.5){ // Bruchsteinmauer: unregelmäßige Steine in vorstehendem Mörtel. a 2: vieleckig, 3: lagenhaft
    bool la=vM.y>2.5; vec2 z=la?vec2(.36,.20):vec2(.29,.215),q=p/z; if(la)q.x+=h1(vec2(floor(q.y),5.))*3.; vec2 n=floor(q),f=q-n; float f1=9.,f2=9.; vec2 id=n; float w=la?.30:.74; for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=vec2(float(i),float(j)),r=g+.5+w*(vec2(h1(n+g),h1(n+g+37.))-.5)-f; if(la)r.y*=1.25; float d=la?pow(pow(abs(r.x),3.)+pow(abs(r.y),3.),.3333):length(r); if(d<f1){f2=f1;f1=d;id=n+g;}else if(d<f2)f2=d;}
    float e=clamp(1.6-max(fw.x,fw.y)*7.,0.,1.),k=h1(id),m=h1(id+11.),o=max(fw.x,fw.y)*3.,st=smoothstep(.02,.11+o,f2-f1+.03*(vn(p*23.)-.5)); vec3 a=c*mix(.70,1.24,k); a=mix(a,a*vec3(1.09,.98,.88),smoothstep(.55,.9,m)); a=mix(a,vec3(dot(a,vec3(.33)))*vec3(.96,1.,1.04),smoothstep(.45,.1,m)*.8);
    a*=.74+.52*fb(p*9.+k*30.); a*=1.+e*.3*(f2-f1-.35); vec3 mo=mix(c,vec3(.20,.18,.15),.5)*.72; c=mix(mix(c,(mo+c*2.)/3.,.4),mix(mo,a,st),e)*dirt; c*=mix(.80,1.05,smoothstep(.25,.7,fb(vec2(p.x*.9,p.y*.35+3.)))); pR=.96;}
  else if(t==27){ // alter Stein und Beton: feines Korn, Regenfahnen von oben, Flechten. a 1: stark verwittert
    float e=clamp(1.5-max(fw.x,fw.y)*30.,0.,1.),a=vM.y>.5?1.:.55; float n=fb(p*1.3),st=vn(vec2(p.x*3.1,p.y*.22))*.6+vn(vec2(p.x*9.,p.y*.5))*.4; c*=mix(1.,.62+.62*n,a*.75); c*=1.-(.42*a)*smoothstep(.52,.86,st)*clamp(1.2-abs(wn.y)*1.6,0.,1.);
    c=mix(c,c*vec3(.70,.74,.60),smoothstep(.58,.8,vn(p*2.7+vWp.y))*.45*a); c*=1.+e*.34*(vn(p*46.)-.5)+e*.2*(vn(p*17.)-.5); pR=.95;}
  else if(t==28){ // Sandsteinplatten im Freien mit hellen Flechten. a 1: schmale Steine ohne Flechten
    vec2 q=p; float r=floor(q.y/.62); q.x+=h1(vec2(r,3.))*1.3; float b=.95+.5*h1(vec2(r,9.)); vec2 id=vec2(floor(q.x/b),r),d=vec2(fract(q.x/b)*b,fract(q.y/.62)*.62); d=min(d,vec2(b,.62)-d); float e=clamp(1.5-max(fw.x,fw.y)*9.,0.,1.);
    c*=mix(1.,.80+.4*h1(id),e)*(.72+.5*fb(p*2.6)); float l=vM.y>.5?0.:smoothstep(.70,.76,vn(p*8.3)+.3*(vn(p*31.)-.5))*smoothstep(.3,.65,vn(p*.8+5.)); l=max(l,(vM.y>.5?0.:1.)*smoothstep(.76,.80,vn(p*21.+31.))*.7); c=mix(c,vec3(.33,.34,.28)*(.8+.4*vn(p*30.)),l*.85*max(e,.45)); c*=1.-.55*max(ln(d.x,.007,b,fw.x),ln(d.y,.007,.62,fw.y)); pR=.92;}
  else if(t==29){ // Reliefwand: abstrakte Formen in Sandsteinblöcken, Licht von oben gerechnet
    float e=clamp(1.5-max(fw.x,fw.y)*12.,0.,1.); vec2 g=vec2(.42,.30),q=p/g,n=floor(q),f=(q-n-.5); float k=h1(n+vM.y),w=h1(n+7.); vec2 z=f*g; float r=length(z); float o=k<.35?abs(r-.085)-.028:(k<.7?max(abs(z.x)-.05-.09*w,abs(z.y)-.04-.07*(1.-w)):min(max(abs(z.x)-.03,abs(z.y)-.14),max(abs(z.x-.06)-.1,abs(z.y-.07)-.03)));
    float in_=1.-smoothstep(-.012,.012,o),ra=smoothstep(.05,0.,abs(o)); float li=ra*sign(z.y+.0001); c*=mix(1.,(.72+.42*in_)*(1.+.42*li)*(.8+.4*h1(n+3.)),e); vec4 b=bond(p+vec2(0.,.05),vec2(.9,.46),.008,fw); c*=1.-.45*b.x*e; c*=(.68+.55*fb(p*3.))*dirt; c=mix(c,vec3(.30,.31,.24),smoothstep(.62,.8,vn(p*1.7))*.35); pR=.96;}
  else if(t==31){ // Mosaikpflaster der Gehwege: Basalt mit weißen Bändern. uv in Metern, a 0: Gehweg, x längs, y quer, b Breite in dm. a 1: Treppenfeld mit Rahmen, b Breite, c Tiefe in dm
    float W=vM.z*.1,L=vM.w*.1,s=.078,h=.038,d=9.; if(vM.y<.5){float y=p.y/W; d=min(min(abs(y-.05),abs(y-.355)),min(abs(y-.655),abs(y-.95)))*W-h; if(y>.05&&y<.95){float o=y<.355?0.:(y<.655?.95:.35); d=min(d,abs(fract((p.x+o)/1.95)-.5)*1.95-h);}}
    else {float a=min(p.x,W-p.x),b=min(p.y,L-p.y); d=min(abs(min(a-.42,b-.2))-h,abs(a-.12)-h);}
    float w=smoothstep(h*.3+max(fw.x,fw.y),-h*.1,d); vec2 q=p; float u=fract(p.x/1.1)-.5; q.y+=(1.-w)*.42*u*u*2.; q/=s; q.x+=.5*mod(floor(q.y),2.)+.35*h1(vec2(floor(q.y),3.)); vec2 n=floor(q),f=abs(fract(q)-.5); float e=clamp(1.6-max(fw.x,fw.y)/s*2.,0.,1.),k=h1(n);
    vec3 g=mix(c,vec3(.43,.41,.355),w)*mix(1.,mix(.72,1.3,k),e); float j=smoothstep(.36,.47,max(f.x,f.y)); g=mix(g,vec3(.045,.043,.038)+c*.25,j*.8*e); c=g*mix(1.,.86,(1.-e)*.6)*dirt*mix(.8,1.06,fb(p*.7)); pR=mix(.72,.86,w);}
/* <<< MATHILDE */
  else if(t==18){ float k=step(.5,vM.y),e=mix(1.,clamp(1.6-max(fw.x,fw.y)*9.,0.,1.),k); vec4 b=bond(p,mix(vec2(.6,.4),vec2(.13,.11),k),.01,fw); c*=mix(1.,mix(.85,1.12,b.y)*(1.-.35*b.x),e)*dirt; } // Platten, a 1: Kleinpflaster
  else if(t==40){ vec2 f=fract(p),d=min(f,1.-f); float k=max(ln(d.x,.05,1.,fw.x),ln(d.y,.05,1.,fw.y)); c*=mix(1.,mix(.82,1.14,h1(floor(p))),clamp(1.4-max(fw.x,fw.y)*2.,0.,1.))*(1.-.55*k); pR=.4; }
  else if(t==44){ float a=vM.y; /* künstlich beleuchteter Innenraum. a 1: Leuchte, 2: Bodenplatten, 3: Wandtafeln mit Fugen */ if(a>1.5){ vec4 b=bond(p,vec2(1.2,.6),.006,fw); c*=mix(.93,1.06,b.y)*(1.-.3*b.x); pR=.35; } else if(a>2.5) c*=1.-.35*max(ln(abs(fract(p.x/1.25)-.5)*1.25,.006,1.25,fw.x),ln(abs(p.y-2.75),.008,1.,fw.y)); pE=c*(a>.5&&a<1.5?.95:a>2.5?.32:.36); c*=.5; }
  else if(t==45){ // durchsichtiges Glas: uv in Metern, y,z Scheibenmaß in dm, w: Nummer der Wand. Spiegelt die Umgebung, dahinter ist der Raum zu sehen
    vec2 s=vec2(vM.y,vM.z)*.1,g=p/s,id=floor(g),f=g-id,d=min(f,1.-f)*s; float bar=max(ln(d.x,.04,s.x,fw.x),ln(d.y,.04,s.y,fw.y)),fl=step(.88,h1(id+vM.w))*step(.5,vM.w); bar=max(bar,fl*max(ln(abs(d.x-.10),.025,s.x,fw.x),ln(abs(d.y-.10),.025,s.y,fw.y))*step(.085,d.x)*step(.085,d.y));
    float k=mix(.5,h1(id+3.),clamp(1.5-max(fw.x/s.x,fw.y/s.y)*2.,0.,1.)); vec3 r=reflect(-vdir,normalize(wn+(vec3(k,h1(id.yx),h1(id+5.))-.5)*.02+(vec3(vn(p*.7),vn(p*.7+5.),vn(p*.7+9.))-.5)*.01));
    float fr=.20+.74*pow(1.-clamp(dot(vdir,wn),0.,1.),3.); gKh=gegen(r,wn); float a=1.-(1.-fr)*.62; pE=vec3(.010,.042,.040)*(1.-uNight)*(1.-bar)+umfeld(r)*mix(vec3(.55,.88,.90),vec3(1.),fr)*fr/a*(1.-bar); pA=mix(a,1.,bar); c=mix(vec3(.006,.022,.022),c,bar); pR=mix(.35,.5,bar); pM=bar*.3; }
  else if(t==46){ // Innenraum hinter klarem Glas, y: 0 glatt, 1 Holz, 2 Leuchte, 3 Bodenplatten, 4 Sichtbeton
    float a=vM.y; if(a>.5&&a<1.5){ float r=floor(p.x/.62); c*=mix(.84,1.1,h1(vec2(r,floor(p.y/2.45))))*(1.+.12*(vn(vec2(p.x*2.,p.y*34.))-.5))*(1.-.5*ln(abs(fract(p.x/.62)-.5)*.62-.31+.31,.006,.62,fw.x)); pR=.6; }
    else if(a>2.5&&a<3.5){ vec4 b=bond(p,vec2(1.2,.4),.006,fw); c*=mix(.86,1.1,b.y)*(1.-.35*b.x); pR=.42; } else if(a>3.5){ vec4 b=bond(p,vec2(2.6,1.3),.008,fw); c*=mix(.94,1.05,b.y)*(1.-.3*b.x)*(1.+.14*(fb(p*.9)-.5)); }
    pE=a>1.5&&a<2.5?vec3(1.,.86,.66)*mix(.6,1.25,uNight):c*mix(vec3(.13),vec3(1.,.74,.44)*.62,uNight); c*=.34; }
  else if(t==47){ // grüngrauer Naturstein mit hellen Schlieren, y,z Plattenmaß in dm
    vec4 b=bond(p,vec2(vM.y,vM.z)*.1,.009,fw); float w=(b.y-.5)*1.6+.5; vec2 q=mat2(cos(w),-sin(w),sin(w),cos(w))*p+b.y*37.; q.y+=.35*vn(q*.9); float v=fb(vec2(q.x*.55,q.y*5.5)),n=clamp(1.4-max(fw.x,fw.y)*7.,0.,1.);
    c*=mix(.90,1.08,b.y)*(1.+.30*(fb(vec2(q.x*.8,q.y*3.))-.5))*dirt; c=mix(c,c*1.75+.03,smoothstep(.60,.76,v)*.55*n); c*=1.-.5*b.x; pR=.72; }
  else if(t==19){pE=c*(.04+uNight*1.6);}
  // sanfte Anstrahlung bei Nacht
  if(t!=6&&t!=7&&t!=19&&t!=45&&t!=46) pE+=c*vec3(1.,.74,.45)*uNight*(.05+.22*exp(-max(vH,0.)/20.))*(.35+.65*clamp(1.-wn.y,0.,1.));
}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 wn=normalize(vNormal)*(gl_FrontFacing?1.:-1.); wn=normalize((vec4(wn,0.)*viewMatrix).xyz); vec3 cc=vC; pattern(cc,wn,normalize(cameraPosition-vWp)); diffuseColor.rgb=cc; diffuseColor.a=pA; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=pR;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=pM;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=pE;');
  };
  return m;
}

const V = (x, y, z) => [x, y, z];
const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };
const hx = c => [(c>>16)&255, (c>>8)&255, c&255];

// Polygon versetzen (positiv = nach aussen), Punkte [x,z]
export function offsetPoly(P, d) {
  const n = P.length; let A = 0; for (let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1];}
  const s = A > 0 ? 1 : -1, out = [];
  for (let i=0;i<n;i++){ const p=P[(i+n-1)%n],q=P[i],r=P[(i+1)%n];
    let ax=q[0]-p[0],az=q[1]-p[1],bx=r[0]-q[0],bz=r[1]-q[1]; const la=Math.hypot(ax,az)||1,lb=Math.hypot(bx,bz)||1; ax/=la;az/=la;bx/=lb;bz/=lb;
    let nx=az+bz,nz=-ax-bx; const nl=Math.hypot(nx,nz); if(nl<1e-6){nx=az;nz=-ax;}else{nx/=nl;nz/=nl;}
    const c=Math.max(.35,nx*az-nz*ax); out.push([q[0]+s*nx*d/c,q[1]+s*nz*d/c]); }
  return out;
}
export const circle = (cx, cz, r, n, ph=0) => Array.from({length:n},(_,i)=>{const a=ph+i/n*Math.PI*2;return [cx+Math.cos(a)*r,cz+Math.sin(a)*r];});
export const rect = (x0,z0,x1,z1) => [[x0,z0],[x1,z0],[x1,z1],[x0,z1]];

const figCache=new Map();
function makeFigure(o,g){
  const cap=(p,a,b,r0,r1)=>{const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],px=p[0]-a[0],py=p[1]-a[1],pz=p[2]-a[2];const t=Math.max(0,Math.min(1,(ax*px+ay*py+az*pz)/(ax*ax+ay*ay+az*az)));return Math.hypot(px-ax*t,py-ay*t,pz-az*t)-(r0+(r1-r0)*t);};
  const ell=(p,c,r)=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k=Math.hypot(x,y,z);return (k-1)*Math.min(r[0],r[1],r[2]);};
  const sm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
  const P=[]; const C=(a,b,r,q=r,k=.05)=>P.push([p=>cap(p,a,b,r,q),k]),E=(c,r,k=.06)=>P.push([p=>ell(p,c,r),k]);
  if(o.robe){ P.push([p=>{const t=Math.max(0,Math.min(1,p[1]/1.05));const r=o.robe===2?.205-.045*t:.27-.12*t;const a=Math.atan2(p[2],p[0]);const w=1+.07*Math.sin(a*11)*(1-t*.7);return Math.max((Math.hypot(p[0],p[2]*1.35)-r*w)*.8,p[1]-1.1,-p[1]);},.05]); }
  else { const s=[-1,1]; for(const i of s){ const fx=i*.13,kz=i<0?.05:.02; C([fx,.09,-.01],[i*.115,.47,kz],.043,.062);C([i*.118,.36,kz-.035],[i*.115,.43,kz-.02],.045,.05);C([i*.115,.49,kz],[i*.095,.88,0],.066,.098,.05);C([fx,.045,-.05],[fx+i*.03,.035,.13],.045,.034,.03);} E([0,.93,-.01],[.175,.13,.125],.08); }
  if(o.ludwig){ const fold=(p,f,a)=>a*Math.sin(f); // Mantel um die Huefte, diagonale Falten, Wurf ueber linke Schulter und Arm
    P.push([p=>{const t=Math.max(0,Math.min(1,p[1]/1.0));const an=Math.atan2(p[2],p[0]);const r=.262-.085*t+.03*Math.max(0,1-t*4);const w=1+(.075*Math.sin(an*7+p[1]*8)+.03*Math.sin(an*15-p[1]*5))*(1.2-t);return Math.max((Math.hypot(p[0]-.01,p[2]*1.22)-r*w)*.75,p[1]-(1.0-.16*(p[0]+.17)),.075-p[1]);},.03]);
    C([-.165,.99,.03],[.05,.99,.135],.045,.055,.03);C([.05,.99,.135],[.19,1.09,.09],.055,.06,.03);
    P.push([p=>{const d=cap(p,[.19,1.44,-.045],[.315,.62,-.05],.095,.13);return d*.85+.018*Math.sin(p[0]*75+p[1]*7);},.03]);
    P.push([p=>{const t=Math.max(0,Math.min(1,p[1]/1.45));const w=1+.05*Math.sin(p[0]*42);return Math.max(ell(p,[.03,.78,-.10],[.24*w,.76,.10]),p[2]-.02)*.8;},.05]);
    for(const i of[-1,1]){E([i*.205,1.475,0],[.085,.035,.07],.015);E([i*.25,1.44,0],[.04,.055,.065],.02);} C([0,1.485,0],[0,1.58,.012],.066,.058,.01); }
  E([0,1.10,0],[.145,.17,.10],.10);E([0,1.30,.0],[.185,.17,.125],.08);E([-.085,1.33,.075],[.09,.07,.05],.05);E([.085,1.33,.075],[.09,.07,.05],.05);
  C([-.165,1.435,-.01],[.165,1.435,-.01],.062,.062,.06);C([0,1.45,-.01],[0,1.60,.015],.052,.047,.05);E([0,1.695,.02],[.077,.108,.092],.025);E([0,1.66,.055],[.052,.07,.055],.03);E([0,1.735,-.008],[.088,.085,.098],.02);C([0,1.705,.106],[0,1.668,.124],.011,.015,.012); if(g<.05||o.hair){for(const i of[-1,1]){E([i*.034,1.712,.104],[.02,.007,.012],.012);E([i*.08,1.685,.01],[.012,.026,.018],.01);}E([0,1.636,.098],[.026,.008,.014],.012);E([0,1.612,.082],[.03,.024,.028],.02);}
  if(o.hair===1){P.push([p=>ell(p,[0,1.745,-.012],[.094,.082,.104])+.006*Math.sin(p[0]*95)*Math.sin(p[1]*80+p[2]*60),.012]);E([0,1.79,.066],[.05,.025,.03],.02);}
  if(o.hair===2){P.push([p=>ell(p,[0,1.735,-.02],[.105,.098,.112])+.006*Math.sin(p[0]*70),.012]);for(const i of[-1,1])C([i*.085,1.72,-.02],[i*.10,1.46,-.03],.036,.05,.03);C([0,1.72,-.07],[0,1.42,-.10],.075,.08,.04);}
  const arm=(i,d)=>{const e=d?.[0]??[i*.29,1.15,-.01],w=d?.[1]??[i*.28,.90,.08],sh=[i*.205,1.415,-.01];C(sh,e,.060,.045,.05);C(e,w,.047,.031,.03);const l=Math.hypot(w[0]-e[0],w[1]-e[1],w[2]-e[2]);const q=[0,1,2].map(j=>w[j]+(w[j]-e[j])/l*.09);C(w,q,.034,.026,.03);};arm(-1,o.armR);arm(1,o.armL);
  if(o.coat){P.push([p=>{const t=Math.max(0,Math.min(1,(p[1]-.56)/.66));const r=.235-.075*t;const a=Math.atan2(p[2],p[0]);const w=1+.045*Math.sin(a*9)*(1-t);return Math.max((Math.hypot(p[0],p[2]*1.3)-r*w)*.8,p[1]-1.24,.56-p[1]);},.05]);E([0,1.76,-.02],[.098,.085,.105],.02);for(const i of[-1,1]){E([i*.2,1.475,0],[.075,.03,.06],.02);C([i*.085,1.71,.04],[i*.075,1.65,.07],.022,.018,.02);}}
  if(o.cape)P.push([p=>{const t=Math.max(0,Math.min(1,p[1]/1.46));const r=.34-.14*t*t;const a=Math.atan2(p[2],p[0]);const w=1+.05*Math.sin(a*13)*(1.15-t);const d=Math.abs(Math.hypot(p[0],p[2]*1.12)-r*w)-.022;return Math.max(d*.8,p[2]-.03,p[1]-1.48,.06-p[1]);},.04]);
  const f=p=>{let d=9;for(const [q,k] of P)d=sm(d,q(p),k);return d;};
  // Surface Nets
  const x0=-.52,y0=-.04,z0=-.42,nx=Math.ceil(1.04/g),ny=Math.ceil(1.96/g),nz=Math.ceil(.86/g),X=nx+1,Y=ny+1; const V=new Float32Array(X*Y*(nz+1)); const id=(i,j,k)=>i+X*(j+Y*k); for(let k=0;k<=nz;k++)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)V[id(i,j,k)]=f([x0+i*g,y0+j*g,z0+k*g]);
  const cell=new Int32Array(X*Y*(nz+1)).fill(-1),p=[],n=[],ix=[]; const co=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],ed=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let s=[0,0,0],c=0;const v=co.map(q=>V[id(i+q[0],j+q[1],k+q[2])]);for(const [a,b] of ed)if((v[a]<0)!==(v[b]<0)){const t=v[a]/(v[a]-v[b]);for(let q=0;q<3;q++)s[q]+=co[a][q]+(co[b][q]-co[a][q])*t;c++;}if(!c)continue;const w=[x0+(i+s[0]/c)*g,y0+(j+s[1]/c)*g,z0+(k+s[2]/c)*g];cell[id(i,j,k)]=p.length;p.push(w);const e=.008;n.push(norm([f([w[0]+e,w[1],w[2]])-f([w[0]-e,w[1],w[2]]),f([w[0],w[1]+e,w[2]])-f([w[0],w[1]-e,w[2]]),f([w[0],w[1],w[2]+e])-f([w[0],w[1],w[2]-e])]));}
  const q=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c);};
  for(let k=1;k<nz;k++)for(let j=1;j<ny;j++)for(let i=1;i<nx;i++){const a=V[id(i,j,k)]<0;if(a!==(V[id(i+1,j,k)]<0))q(cell[id(i,j-1,k-1)],cell[id(i,j,k-1)],cell[id(i,j,k)],cell[id(i,j-1,k)],a);if(a!==(V[id(i,j+1,k)]<0))q(cell[id(i-1,j,k-1)],cell[id(i-1,j,k)],cell[id(i,j,k)],cell[id(i,j,k-1)],a);if(a!==(V[id(i,j,k+1)]<0))q(cell[id(i-1,j-1,k)],cell[id(i,j-1,k)],cell[id(i,j,k)],cell[id(i-1,j,k)],a);}
  return {p,n,ix};
}

let FW=new Float64Array(192); // Zwischenspeicher für die Punkte einer Fläche
export class Kit {
  constructor(hi=true,lite=false){ this.hi=hi; this.lite=lite; // lite: Handystufe, runde Teile und Figuren gröber
    this.p=[];this.n=[];this.t=[];this.c=[];this.mt=[];this.ix=[]; this.ixk=[]; this.nv=0; this.m=new THREE.Matrix4(); this.st=[]; this.set(0xffffff); this.signs=[]; this.rs=7; this.upd(); }
  upd(){ this.e=this.m.elements; }
  push(){ this.st.push(this.m.clone()); return this; }
  pop(){ this.m=this.st.pop(); this.upd(); return this; }
  move(x,y,z){ this.m.multiply(new THREE.Matrix4().makeTranslation(x,y,z)); this.upd(); return this; }
  rotY(a){ this.m.multiply(new THREE.Matrix4().makeRotationY(a)); this.upd(); return this; }
  rotX(a){ this.m.multiply(new THREE.Matrix4().makeRotationX(a)); this.upd(); return this; }
  rotZ(a){ this.m.multiply(new THREE.Matrix4().makeRotationZ(a)); this.upd(); return this; }
  scale(x,y,z){ this.m.multiply(new THREE.Matrix4().makeScale(x,y,z)); this.upd(); return this; }
  rnd(){ this.rs=(this.rs*16807)%2147483647; return (this.rs&0xffffff)/0x1000000; }
  set(color,type=0,a=0,b=0,c=0){ this.col=hx(color); this.ty=[type,a,b,c]; return this; }
  get state(){ return [this.col,this.ty]; } restore(s){ this.col=s[0]; this.ty=s[1]; }
  tp(a){ const e=this.e; return [e[0]*a[0]+e[4]*a[1]+e[8]*a[2]+e[12], e[1]*a[0]+e[5]*a[1]+e[9]*a[2]+e[13], e[2]*a[0]+e[6]*a[1]+e[10]*a[2]+e[14]]; }
  tn(a){ const e=this.e; return norm([e[0]*a[0]+e[4]*a[1]+e[8]*a[2], e[1]*a[0]+e[5]*a[1]+e[9]*a[2], e[2]*a[0]+e[6]*a[1]+e[10]*a[2]]); }
  vtx(P,N,u,v){ const c=this.col,m=this.ty; this.p.push(P[0],P[1],P[2]); this.n.push(N[0],N[1],N[2]); this.t.push(u,v); this.c.push(c[0],c[1],c[2],255); this.mt.push(m[0],m[1],m[2],m[3]); return this.nv++; }
  // ebene Flaeche aus 3..n Punkten (konvex, Faecher)
  // Punkte landen über _pt in einem festen Zwischenspeicher FW statt in vielen kleinen Listen: ein großes Bauwerk hinterließ sonst 40 MB Abfall im Speicher
  _pt(k,x,y,z){ const e=this.e; FW[k*3]=e[0]*x+e[4]*y+e[8]*z+e[12]; FW[k*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13]; FW[k*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14]; }
  _fl(n,uvs){ const W=FW,X=W[0],Y=W[1],Z=W[2]; let a=0,b=0,c=0;
    for(let i=1;i<n-1;i++){ const j=i*3,ax=W[j]-X,ay=W[j+1]-Y,az=W[j+2]-Z,bx=W[j+3]-X,by=W[j+4]-Y,bz=W[j+5]-Z; a+=ay*bz-az*by; b+=az*bx-ax*bz; c+=ax*by-ay*bx; }
    let l=Math.hypot(a,b,c); if(l<1e-7)return; a/=l; b/=l; c/=l;
    let tx=1,tz=0,bx=0,by=0,bz=1; if(Math.abs(b)<=.985){ l=Math.hypot(c,0,-a)||1; tx=c/l; tz=-a/l; bx=b*tz; by=c*tx-a*tz; bz=-b*tx; }
    const o=this.nv,C=this.col,M=this.ty; for(let i=0;i<n;i++){ const x=W[i*3],y=W[i*3+1],z=W[i*3+2]; this.p.push(x,y,z); this.n.push(a,b,c); if(uvs)this.t.push(uvs[i][0],uvs[i][1]); else this.t.push(x*tx+z*tz,x*bx+y*by+z*bz); this.c.push(C[0],C[1],C[2],255); this.mt.push(M[0],M[1],M[2],M[3]); }
    this.nv+=n; const T3=M[0]===45?this.ixk:this.ix; for(let i=1;i<n-1;i++)T3.push(o,o+i,o+i+1); }
  face(pts,uvs){ const n=pts.length; if(n*3>FW.length)FW=new Float64Array(n*3); for(let i=0;i<n;i++){const q=pts[i];this._pt(i,q[0],q[1],q[2]);} this._fl(n,uvs); }
  quad(a,b,c,d,uv){ if(this.face!==Kit.prototype.face)return void this.face([a,b,c,d],uv); this._pt(0,a[0],a[1],a[2]); this._pt(1,b[0],b[1],b[2]); this._pt(2,c[0],c[1],c[2]); this._pt(3,d[0],d[1],d[2]); this._fl(4,uv); }
  // Quader min/max; skip: Zeichenkette aus 'x','X','y','Y','z','Z' (weggelassene Seiten)
  _vier(a,b,c,d,e,f,g,h,i,j,k,l){ if(this.quad!==Kit.prototype.quad||this.face!==Kit.prototype.face)return void this.quad([a,b,c],[d,e,f],[g,h,i],[j,k,l]); this._pt(0,a,b,c); this._pt(1,d,e,f); this._pt(2,g,h,i); this._pt(3,j,k,l); this._fl(4); }
  box(x0,y0,z0,x1,y1,z1,skip=''){
    if(!skip.includes('Z'))this._vier(x0,y0,z1,x1,y0,z1,x1,y1,z1,x0,y1,z1); if(!skip.includes('z'))this._vier(x1,y0,z0,x0,y0,z0,x0,y1,z0,x1,y1,z0);
    if(!skip.includes('X'))this._vier(x1,y0,z1,x1,y0,z0,x1,y1,z0,x1,y1,z1); if(!skip.includes('x'))this._vier(x0,y0,z0,x0,y0,z1,x0,y1,z1,x0,y1,z0);
    if(!skip.includes('Y'))this._vier(x0,y1,z1,x1,y1,z1,x1,y1,z0,x0,y1,z0); if(!skip.includes('y'))this._vier(x0,y0,z0,x1,y0,z0,x1,y0,z1,x0,y0,z1); }
  // Polygon [x,z] horizontal
  flat(P,y,holes=[]){ const f=typeof y==='function'?y:()=>y; const c=P.map(q=>new THREE.Vector2(q[0],q[1])),h=holes.map(o=>o.map(q=>new THREE.Vector2(q[0],q[1]))); const F=THREE.ShapeUtils.triangulateShape(c,h); const all=P.concat(...holes);
    for(const t of F){ const q=t.map(i=>[all[i][0],f(all[i][0],all[i][1]),all[i][1]]); const a=(q[1][0]-q[0][0])*(q[2][2]-q[0][2])-(q[1][2]-q[0][2])*(q[2][0]-q[0][0]); this.face(a<0?q:[q[0],q[2],q[1]]); } }
  // Umlauf mit Aussenseite rechts passend; liefert Kanten
  static ccw(P){ let A=0; for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1];} return A<0?P.slice().reverse():P; }
  // Kanten so, dass Aussennormale = (-dz,dx) nach aussen zeigt
  static edges(P){ let A=0; for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1];} const Q=A>0?P.slice().reverse():P; return Q.map((a,i)=>[a,Q[(i+1)%Q.length]]); }
  loft(P,y0,Q,y1){ const n=P.length; let A=0; for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1];} for(let i=0;i<n;i++){const j=(i+1)%n; const a=[P[i][0],y0,P[i][1]],b=[P[j][0],y0,P[j][1]],c=[Q[j][0],y1,Q[j][1]],d=[Q[i][0],y1,Q[i][1]]; A>0?this.quad(b,a,d,c):this.quad(a,b,c,d);} }
  prism(P,y0,y1,top=true,bot=false){ this.loft(P,y0,P,y1); if(top)this.flat(P,y1); if(bot)this.flat(P,y0); }
  // Gesimsband um ein Polygon
  band(P,y0,y1,out,taper=0){ if(this.hi&&!this.lite&&P.length<=16&&y1-y0>=.3&&out+taper>=.3){const h=y1-y0,o=out+taper,Q=[[0,0],[.3,0],[.34,.18],[.42,.3],[.6,.42],[.66,.5],[.93,.54],[.95,.8],[1,.86],[1,1]];for(let i=0;i<Q.length-1;i++)this.loft(offsetPoly(P,Q[i][0]*o),y0+Q[i][1]*h,offsetPoly(P,Q[i+1][0]*o),y0+Q[i+1][1]*h);this.loft(offsetPoly(P,o),y1,P,y1+.02);return;} const O=offsetPoly(P,out),O2=taper?offsetPoly(P,out+taper):O; this.loft(O,y0,O2,y1); this.loft(P,y0-.001,O,y0); this.loft(O2,y1,P,y1+.02); }
  // Rotationskoerper: prof [[r,y],...]; glatt; facet: flach
  lathe(cx,cz,prof,seg,o={}){ seg=this.hi?(this.lite&&seg>9&&!o.facet?Math.max(9,Math.ceil(seg*.6)):seg):Math.max(6,Math.ceil(seg*.5)); const a0=o.a0??0,a1=o.a1??Math.PI*2; const N=prof.length;
    if(o.facet){ for(let i=0;i<seg;i++){const A=a0+(a1-a0)*i/seg,B=a0+(a1-a0)*(i+1)/seg; const ca=Math.cos(A),sa=Math.sin(A),cb=Math.cos(B),sb=Math.sin(B); for(let j=0;j<N-1;j++){const [r0,y0]=prof[j],[r1,y1]=prof[j+1]; const q=[[cx+cb*r0,y0,cz+sb*r0],[cx+ca*r0,y0,cz+sa*r0],[cx+ca*r1,y1,cz+sa*r1],[cx+cb*r1,y1,cz+sb*r1]]; if(r1<1e-4)this.face([q[0],q[1],q[2]]); else if(r0<1e-4)this.face([q[0],q[2],q[3]]); else this.face(q);} } return; }
    // harte Kanten: Abschnitte ueber Knickwinkel trennen
    let s=0; const nr=[]; for(let j=0;j<N-1;j++){const dr=prof[j+1][0]-prof[j][0],dy=prof[j+1][1]-prof[j][1],l=Math.hypot(dr,dy)||1;nr.push([dy/l,-dr/l]);}
    let vlen=0; const maxR=Math.max(...prof.map(q=>q[0]));
    for(let j=0;j<N-1;j++){ const [r0,y0]=prof[j],[r1,y1]=prof[j+1]; const L=Math.hypot(r1-r0,y1-y0); if(L<1e-6)continue;
      const sm=(k)=>{ if(k<0||k>=N-1)return nr[j]; const d=nr[j][0]*nr[k][0]+nr[j][1]*nr[k][1]; return d>.72?norm([nr[j][0]+nr[k][0],nr[j][1]+nr[k][1],0]):nr[j]; };
      const na=sm(j-1),nb=sm(j+1); const ids=[];
      for(let i=0;i<=seg;i++){const A=a0+(a1-a0)*i/seg,c=Math.cos(A),q=Math.sin(A); const u=(A-a0)*maxR; const rib=o.rib?o.rib(A):1; const rd=o.rib?(o.rib(A+.004)-o.rib(A-.004))/.008/rib:0; const nq=v=>{const x=c*v[0]+q*rd*v[0],z=q*v[0]-c*rd*v[0];return [x,v[1],z];};
        ids.push(this.vtx(this.tp([cx+c*r0*rib,y0,cz+q*r0*rib]),this.tn(nq(na)),u,o.abs?y0:vlen), this.vtx(this.tp([cx+c*r1*rib,y1,cz+q*r1*rib]),this.tn(nq(nb)),u,o.abs?y1:vlen+L)); }
      for(let i=0;i<seg;i++){const a=ids[i*2],b=ids[i*2+1],c=ids[i*2+2],d=ids[i*2+3]; this.ix.push(a,b,c,b,d,c);} vlen+=L; } }
  cyl(cx,cz,r,y0,y1,seg=12,cap=true,r1=r){ this.lathe(cx,cz,cap?[[r,y0],[r1,y1],[0,y1]]:[[r,y0],[r1,y1]],seg); }
  ball(x,y,z,r,seg=10,sy=1){ const n=this.hi?(seg>8?Math.max(8,seg>>1):6):4; const p=[]; for(let i=0;i<=n;i++){const a=-Math.PI/2+Math.PI*i/n;p.push([Math.cos(a)*r,y+Math.sin(a)*r*sy]);} this.lathe(x,z,p,seg); }
  // Stab zwischen zwei Punkten
  rod(a,b,r,seg=6,r1=r,zu=true){ const d=sub(b,a),L=Math.hypot(...d); if(L<1e-5)return; const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(d[0]/L,d[1]/L,d[2]/L)); this.push(); this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(...a),q,new THREE.Vector3(1,1,1))); this.upd(); this.lathe(0,0,zu?[[0,0],[r,0],[r1,L],[0,L]]:[[r,0],[r1,L]],seg); this.pop(); }
  // Zwiebelkuppel: Radius R (Bauch), Hoehe H ueber y
  onion(cx,cz,y,R,H,seg=24,neck=.72,o={}){ const pr=[]; const n=this.hi?20:9; for(let i=0;i<=n;i++){const t=i/n; let r; if(t<.32){const s=t/.32; r=neck+(1-neck)*Math.sin(s*Math.PI/2);} else {const s=(t-.32)/.68; r=Math.pow(1-s,1.35)*(1+.75*s*(1-s))*(1) ; r=Math.max(r,.018);} pr.push([r*R,y+t*H]);} this.lathe(cx,cz,pr,seg,o); return y+H; }
  // russisch orthodoxes Kreuz
  cross(cx,y,cz,h,ang=0){ this.push().move(cx,y,cz).rotY(ang); const w=h*.05; this.box(-w,0,-w*.6,w,h,w*.6); this.box(-h*.27,h*.60,-w*.6,h*.27,h*.60+2*w,w*.6); this.box(-h*.14,h*.80,-w*.6,h*.14,h*.80+2*w,w*.6); this.push().move(0,h*.30,0).rotZ(-.4).box(-h*.15,-w,-w*.6,h*.15,w,w*.6); this.pop().pop(); }

  // Wandsystem: Ursprung a, x entlang nach b, z nach aussen
  wall(a,b,fn){ const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz); this.push().move(a[0],0,a[1]).rotY(Math.atan2(-dz,dx)); fn(w,this); this.pop(); }
  walls(P,fn){ Kit.edges(P).forEach(([a,b],i)=>this.wall(a,b,(w)=>fn(w,i,a,b))); }
  // Fassade in Wandkoordinaten mit echten Oeffnungen
  // row: {y,h,w,n|us|step,arch:0|1(rund)|2(spitz)|3(flachbogen),fr:{c,t,w,o},sill,ped:0|1(Dreieck)|2(Segment),cols,rows,d,wc}
  facade(w,y0,y1,rows=[]){ const base=this.state; const hi=this.hi,E0=.012; if(!hi){ this.quad([0,y0,0],[w,y0,0],[w,y1,0],[0,y1,0]); }
    let y=y0; rows=rows.slice().sort((a,b)=>a.y-b.y);
    for(const r of rows){ let us=r.us; if(!us){ const n=r.n??Math.max(1,Math.round((w-(r.m??0)*2)/(r.step??3))); const m=r.m??0; us=[]; for(let i=0;i<n;i++)us.push(m+(w-2*m)*(i+.5)/n); }
      us=us.filter(u=>u-r.w/2>.02&&u+r.w/2<w-.02); const Y0=r.y,Y1=r.y+r.h,d=r.d??.22,hw=r.w/2;
      if(hi){ this.restore(base); if(Y0>y+1e-4)this.quad([0,y,0],[w,y,0],[w,Y0,0],[0,Y0,0]); let x=0; for(const u of us){ if(u-hw>x+1e-4)this.quad([x,Y0-E0,0],[u-hw,Y0-E0,0],[u-hw,Y1+E0,0],[x,Y1+E0,0]); x=u+hw; } if(x<w-1e-4)this.quad([x,Y0-E0,0],[w,Y0-E0,0],[w,Y1+E0,0],[x,Y1+E0,0]); y=Y1; }
      for(const u of us){ this.restore(base); this.opening(u,r.y,r.w,r.h,r); } this.restore(base); }
    if(hi&&y<y1-1e-4)this.quad([0,y,0],[w,y,0],[w,y1,0],[0,y1,0]); this.restore(base); }
  archPts(u,y,w,h,type,n){ const hw=w/2; const P=[]; if(!type)return [[u-hw,y+h],[u+hw,y+h]];
    if(type===1){const s=y+h-hw; for(let i=0;i<=n;i++){const a=Math.PI-Math.PI*i/n;P.push([u+Math.cos(a)*hw,s+Math.sin(a)*hw]);}}
    else if(type===2){const H=Math.min(h*.6,w*.87),s=y+h-H; const R=(H*H+hw*hw)/(2*hw); const c=u-hw+R; const m=Math.max(2,n>>1); const am=Math.atan2(H,u-c); for(let i=0;i<=m;i++){const a=Math.PI+(am-Math.PI)*i/m;P.push([c+Math.cos(a)*R,s+Math.sin(a)*R]);} for(let i=m-1;i>=0;i--)P.push([2*u-P[i][0],P[i][1]]);}
    else {const H=w*.16,s=y+h-H,R=(hw*hw+H*H)/(2*H),cy=y+h-R; const a0=Math.asin(hw/R); for(let i=0;i<=n;i++){const a=-a0+2*a0*i/n;P.push([u+Math.sin(a)*R,cy+Math.cos(a)*R]);}}
    return P; }
  opening(u,y,w,h,r){ const base=this.state,hi=this.hi,hw=w/2; const d=hi?(r.d??.22):-.03; const A=this.archPts(u,y,w,h,r.arch|0,hi?(this.lite?8:r.seg??12):6);
    if(hi){ // Zwickel und Laibung
      if(r.arch){ const mid=A.length>>1; for(let i=0;i<A.length-1;i++){const p=A[i],q=A[i+1]; const L=(p[0]+q[0])/2<u; const c=[L?u-hw:u+hw,y+h,0]; this.face([[p[0],p[1],0],[q[0],q[1],0],c]);} }
      const L=[[u-hw,y],...A,[u+hw,y]]; for(let i=0;i<L.length-1;i++)if(Math.hypot(L[i+1][0]-L[i][0],L[i+1][1]-L[i][1])>1e-3)this.quad([L[i][0],L[i][1],-d],[L[i+1][0],L[i+1][1],-d],[L[i+1][0],L[i+1][1],0],[L[i][0],L[i][1],0]);
      this.quad([u-hw,y,0],[u+hw,y,0],[u+hw,y,-d],[u-hw,y,-d]); }
    // Scheibe
    const pane=[[u-hw,y],[u+hw,y],...A.slice().reverse()]; const uv=q=>[(q[0]-u+hw)/w,(q[1]-y)/h];
    if(r.fill)this.set(r.fill[0],r.fill[1]|0,r.fill[2]|0,r.fill[3]|0); else this.set(r.wc??0xe8e4da,T.WIN,r.cols??2,r.rows??3,Math.floor(this.rnd()*255));
    this.face(pane.map(q=>[q[0],q[1],-d]),r.fill?undefined:pane.map(uv));
    if(hi&&r.fr){ const f=r.fr,t=f.t??.10,b=f.w??.22; this.set(f.c,f.ty??T.PLAIN); 
      if(r.arch){ const s0=[[u-hw,y],...A,[u+hw,y]]; const O=s0.map((q,i)=>{const c=[u,y+h-(r.arch===3?w*2:w*(r.arch===2?.75:.5))]; if(i===0)return [q[0]-b,q[1]]; if(i===s0.length-1)return [q[0]+b,q[1]]; if(q[1]<=c[1]+.01)return [q[0]<u?q[0]-b:q[0]+b,q[1]]; const l=Math.hypot(q[0]-c[0],q[1]-c[1])||1; return [q[0]+(q[0]-c[0])/l*b,q[1]+(q[1]-c[1])/l*b];});
        for(let i=0;i<s0.length-1;i++){const a=s0[i],c=s0[i+1],e=O[i+1],g=O[i]; if(Math.hypot(a[0]-c[0],a[1]-c[1])<1e-3)continue; this.quad([c[0],c[1],t],[e[0],e[1],t],[g[0],g[1],t],[a[0],a[1],t]); this.quad([e[0],e[1],t],[e[0],e[1],0],[g[0],g[1],0],[g[0],g[1],t]); this.quad([c[0],c[1],0],[c[0],c[1],t],[a[0],a[1],t],[a[0],a[1],0]);} }
      else { this.box(u-hw-b,y,0,u-hw,y+h,t,'zy'); this.box(u+hw,y,0,u+hw+b,y+h,t,'zy'); this.box(u-hw-b,y+h,0,u+hw+b,y+h+b,t,'z'); }
      if(r.sill!==0)this.box(u-hw-b*1.25,y-.16,0,u+hw+b*1.25,y,t+.08,'z');
      const yt=y+h+(r.arch?b*.9:b); if(r.ped){ this.box(u-hw-b*1.5,yt,0,u+hw+b*1.5,yt+.14,t+.16,'z'); const W=hw+b*1.5,H=r.pedH??w*.34; const K=r.ped===2?8:2; const top=[]; for(let i=0;i<=K;i++){const s=-1+2*i/K; top.push([u+s*W,yt+.14+(r.ped===2?Math.sqrt(Math.max(0,1-s*s*.92))-Math.sqrt(.08):1-Math.abs(s))*H]);} const z=t+.12; this.face([[u-W,yt+.14,z*.6],[u+W,yt+.14,z*.6],...top.slice().reverse().map(q=>[q[0],q[1],z*.6])]); for(let i=0;i<K;i++){const a=top[i],c=top[i+1]; this.quad([a[0],a[1],z+.04],[c[0],c[1],z+.04],[c[0],c[1],0],[a[0],a[1],0]); this.quad([a[0],a[1]-.13,z+.04],[c[0],c[1]-.13,z+.04],[c[0],c[1],z+.04],[a[0],a[1],z+.04]);} } }
    this.restore(base); }
  // Extrudierte Silhouette in Wandebene (x,y) von z0 bis z1
  shape(pts,z0,z1,holes=[]){ const c=pts.map(q=>new THREE.Vector2(q[0],q[1])); const F=THREE.ShapeUtils.triangulateShape(c,holes.map(h=>h.map(q=>new THREE.Vector2(q[0],q[1])))); const all=pts.concat(...holes); const cw=THREE.ShapeUtils.area(c)<0;
    for(const f of F){const q=f.map(i=>all[i]); const a=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0]); const r=a>0?q:[q[0],q[2],q[1]]; this.face(r.map(o=>[o[0],o[1],z1])); if(z0!==z1)this.face([r[0],r[2],r[1]].map(o=>[o[0],o[1],z0]));}
    if(z0!==z1)for(const R of [pts,...holes]){const m=R.length; for(let i=0;i<m;i++){const a=R[i],b=R[(i+1)%m]; cw!==(R!==pts)?this.quad([a[0],a[1],z1],[b[0],b[1],z1],[b[0],b[1],z0],[a[0],a[1],z0]):this.quad([b[0],b[1],z1],[a[0],a[1],z1],[a[0],a[1],z0],[b[0],b[1],z0]);}} }
  // Daecher ueber Rechteck x0..x1, z0..z1; First entlang der laengeren Achse (ax: 'x'|'z'); hip: Abwalmung je Ende (0..1)
  roof(x0,z0,x1,z1,y,h,o={}){ const ax=o.ax??((x1-x0)>(z1-z0)?'x':'z'); const ov=o.ov??.4; const X0=x0-ov,X1=x1+ov,Z0=z0-ov,Z1=z1+ov; const e=o.e??0; const y0=y-e;
    const h0=o.hip0??o.hip??1,h1=o.hip1??o.hip??1; const lift=0;
    const f=(l,c)=>ax==='x'?[l,c]:[c,l]; const L0=ax==='x'?X0:Z0,L1=ax==='x'?X1:Z1,C0=ax==='x'?Z0:X0,C1=ax==='x'?Z1:X1,cm=(C0+C1)/2,hw=(C1-C0)/2;
    const run=Math.min(hw,(L1-L0)/2-.01); const a=L0+run*h0,b=L1-run*h1; const pt=(l,c,yy)=>{const q=f(l,c);return [q[0],yy,q[1]];}; const yt=y0+h; const flip=ax!=='x'; const F=(q)=>this.face(flip?q.slice().reverse():q);
    F([pt(L0,C1,y0),pt(L1,C1,y0),pt(b,cm,yt),pt(a,cm,yt)]); F([pt(L1,C0,y0),pt(L0,C0,y0),pt(a,cm,yt),pt(b,cm,yt)]);
    if(h0>0)F([pt(L0,C0,y0),pt(L0,C1,y0),pt(a,cm,yt)]); if(h1>0)F([pt(L1,C1,y0),pt(L1,C0,y0),pt(b,cm,yt)]);
    if(o.gable){ const s=this.state; this.restore(o.gable); const i0=ax==='x'?x0:z0,i1=ax==='x'?x1:z1,c0=ax==='x'?z0:x0,c1=ax==='x'?z1:x1; const yb=y0+h*(ov/hw); if(!h0)F([pt(i0,c0,y),pt(i0,c1,y),pt(i0,cm,yt-.05)]); if(!h1)F([pt(i1,c1,y),pt(i1,c0,y),pt(i1,cm,yt-.05)]); this.restore(s); } }
  pyramid(P,y,cx,cz,h,ov=0){ const Q=ov?offsetPoly(P,ov):P; for(const [a,b] of Kit.edges(Q))this.face([[a[0],y,a[1]],[b[0],y,b[1]],[cx,y+h,cz]]); }
  // Gaube auf Wand: in Wandkoordinaten
  dormer(u,y,w,h,z0,depth,o={}){ const s=this.state; this.set(o.wall??0xe6dcc8); this.box(u-w/2,y,z0-depth,u+w/2,y+h,z0,'zyY'); this.set(o.wc??0xe8e4da,T.WIN,2,2,Math.floor(this.rnd()*255)); const m=w*.14; this.quad([u-w/2+m,y+h*.12,z0+.02],[u+w/2-m,y+h*.12,z0+.02],[u+w/2-m,y+h*.95,z0+.02],[u-w/2+m,y+h*.95,z0+.02],[[0,0],[1,0],[1,1],[0,1]]);
    this.set(...(o.roof??[0x4a4d52,T.SLATE])); const rh=o.rh??w*.4,ov=.12; if(o.round){const K=this.hi?10:5;for(let i=0;i<K;i++){const a=Math.PI*i/K,b=Math.PI*(i+1)/K;const p=t=>[u-Math.cos(t)*(w/2+ov),y+h+Math.sin(t)*rh];const A=p(a),B=p(b);this.quad([A[0],A[1],z0+ov],[B[0],B[1],z0+ov],[B[0],B[1],z0-depth],[A[0],A[1],z0-depth]);} this.face([[u-w/2-ov,y+h,z0],...Array.from({length:K+1},(_,i)=>{const a=Math.PI-Math.PI*i/K;return [u+Math.cos(a)*(w/2+ov),y+h+Math.sin(a)*rh,z0];}).reverse()]);}
    else {this.quad([u-w/2-ov,y+h,z0+ov],[u,y+h+rh,z0+ov],[u,y+h+rh,z0-depth],[u-w/2-ov,y+h,z0-depth]); this.quad([u,y+h+rh,z0+ov],[u+w/2+ov,y+h,z0+ov],[u+w/2+ov,y+h,z0-depth],[u,y+h+rh,z0-depth]); this.set(o.wall??0xe6dcc8); this.face([[u-w/2,y+h,z0],[u+w/2,y+h,z0],[u,y+h+rh*.92,z0]]);} this.restore(s); }
  column(x,z,y0,y1,r,o={}){ const h=y1-y0; const seg=o.seg??(this.hi?20:12); const st=o.plain?[[r,y0],[r*.86,y1]]:[[r*1.35,y0],[r*1.35,y0+r*.35],[r*1.15,y0+r*.45],[r*1.15,y0+r*.65],[r,y0+r*.8],[r*.86,y1-r*1.1],[r*1.0,y1-r*1.0],[r*.9,y1-r*.85],[r*1.25,y1-r*.35],[r*1.3,y1-r*.3]]; this.lathe(x,z,st,seg); if(!o.plain){const a=r*1.35;this.box(x-a,y1-r*.32,z-a,x+a,y1,z+a);} }
  balustrade(P,y,h=1,step=.5,closed=true){ const E=closed?Kit.edges(P):P.slice(0,-1).map((a,i)=>[a,P[i+1]]); for(const [a,b] of E)this.wall(a,b,w=>{this.box(0,y+h-.16,-.14,w,y+h,.14);this.box(0,y,-.12,w,y+.14,.12); if(this.hi){const n=Math.max(1,Math.round(w/step));for(let i=0;i<n;i++){const u=(i+.5)*w/n;this.box(u-.08,y+.14,-.08,u+.08,y+h-.16,.08,'yY');} const k=Math.max(1,Math.round(w/3.5));for(let i=0;i<=k;i++){const u=i*w/k;this.box(u-.2,y,-.2,u+.2,y+h+.06,.2,'y');}} else this.box(0,y,-.05,w,y+h,.05);}); }
  // Figur (Hoehe h), Blick nach +z; o: {cape, armR, armL, robe}. Weich verschmolzenes Volumen, je Form nur einmal berechnet
  figure(x,y,z,h,ang=0,o={}){ const res=this.res||(!this.hi?(h>4?.09:.13):(h>4?.028:h>1.9?.05:.08)*(this.lite?1.5:1)); const key=JSON.stringify([o,res]); const F=this.res?makeFigure(o,res):figCache.get(key)??(figCache.set(key,makeFigure(o,res)),figCache.get(key));
    this.push().move(x,y,z).rotY(ang).scale(h/1.8,h/1.8,h/1.8); const b=this.nv; for(let i=0;i<F.p.length;i++)this.vtx(this.tp(F.p[i]),this.tn(F.n[i]),F.p[i][0]*2,F.p[i][1]*2); for(const i of F.ix)this.ix.push(b+i); this.pop(); }
  // Baum auf Dach/Fenster
  tree(x,y,z,h,r){ const s=this.state; this.set(0x5b4736); this.rod([x,y,z],[x+.05*h,y+h*.55,z],.05*h**.6+.03,5); const cs=[0x3d5228,0x485e2e,0x364c24]; for(let i=0;i<(this.hi?5:2);i++){this.set(cs[i%3],T.LEAF); const a=i*2.4+x; const q=i?r*.5:0; this.ball(x+Math.cos(a)*q,y+h*(.62+.1*Math.sin(i*1.7)),z+Math.sin(a)*q,r*(i?.6:.85),7,.95);} this.restore(s); }
  // Schriftzug: Platzhalter, wird zentral gesetzt. Mitte unten, in aktuellem System
  sign(text,x,y,z,h,o={}){ this.signs.push({text,h,o,m:this.m.clone().multiply(new THREE.Matrix4().makeTranslation(x,y,z))}); }
  // Wandfüße, die über dem Gelände enden, bis 25 cm darunter ziehen. P: Umriss, an dem schon ein Steinsockel steht
  wurzeln(P){ const {p,n,t,c,mt,ix}=this,da=new Set(),nah=(x,z)=>P&&P.some((a,i)=>{const b=P[(i+1)%P.length],u=b[0]-a[0],v=b[1]-a[1],s=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1)));return Math.hypot(a[0]+u*s-x,a[1]+v*s-z)<.3;});
    for(let k=0,K=ix.length;k<K;k+=3)for(let e=0;e<3;e++){ const i=ix[k+e],j=ix[k+(e+1)%3],o=ix[k+(e+2)%3],y=p[i*3+1]; if(y>.3||y<-3||Math.abs(p[j*3+1]-y)>.02||p[o*3+1]-y<.25||Math.abs(n[i*3+1])>.2)continue;
      const ax=p[i*3],az=p[i*3+2],u=p[j*3]-ax,v=p[j*3+2]-az,L=u*u+v*v; if(L<.16)continue; let g=1e9; for(const s of [.02,.25,.5,.75,.98])g=Math.min(g,this.H(ax+u*s,az+v*s)); if(y-g<.04||y-g>3||nah(ax+u/2,az+v/2))continue;
      const w=[ax+p[j*3],az+p[j*3+2]].map(q=>Math.round(q*20)).join()+Math.round(y*20); if(da.has(w))continue; da.add(w);
      const h=y-g+.25,s=((p[o*3]-ax)*u+(p[o*3+2]-az)*v)/L,d=h/(p[o*3+1]-y),T=[0,1].map(q=>(t[o*2+q]-t[i*2+q]-(t[j*2+q]-t[i*2+q])*s)*d),glas=mt[i*4]===6||mt[i*4]===7,b=this.nv;
      for(const [q,r] of [[i,1],[j,1],[j,0],[i,0]]){ p.push(p[q*3],y-h*r,p[q*3+2]); n.push(n[q*3],n[q*3+1],n[q*3+2]); t.push(t[q*2]-T[0]*r,t[q*2+1]-T[1]*r); if(glas){c.push(156,146,133,255);mt.push(0,0,0,0);}else{for(let m=0;m<4;m++){c.push(c[q*4+m]);mt.push(mt[q*4+m]);}} this.nv++; }
      ix.push(b,b+1,b+2,b,b+2,b+3); } }
  skirt(P,down){ this.loft(P,-down,P,.02); }
  tris(){ return (this.ix.length+this.ixk.length)/3; }
  geometry(){ const g=new THREE.BufferGeometry(); if(this.ixk.length){ g.userData.klar=this.ix.length; this.ix=this.ix.concat(this.ixk); this.ixk=[]; } // klares Glas ans Ende, landmarks.js zeichnet es getrennt
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.p),3)); const nn=new Int8Array(this.nv*4); for(let i=0;i<this.nv;i++){nn[i*4]=Math.round(this.n[i*3]*127);nn[i*4+1]=Math.round(this.n[i*3+1]*127);nn[i*4+2]=Math.round(this.n[i*3+2]*127);} g.setAttribute('normal',new THREE.BufferAttribute(nn,4,true));
    g.setAttribute('aUv',new THREE.BufferAttribute(new Float32Array(this.t),2)); g.setAttribute('aCol',new THREE.BufferAttribute(new Uint8Array(this.c),4,true)); g.setAttribute('aMat',new THREE.BufferAttribute(new Uint8Array(this.mt),4)); g.setIndex(this.nv>65535?new THREE.BufferAttribute(new Uint32Array(this.ix),1):new THREE.BufferAttribute(new Uint16Array(this.ix),1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
}
/* Paket wiesewasser */
/* Paket dachtoene */
/* Paket abrunden */
/* Paket grafikstufen */
// Paket wahrzeichen2 eingebaut
