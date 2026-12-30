// Bildnachbearbeitung: Strahlenverfolgung im Bild (Verdeckung, indirektes Licht, Spiegelungen, feine Schatten), Überstrahlen, Filmkurve
import * as THREE from 'three';
const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
// Schatten in zwei Stufen: nah scharf (Licht 0), fern grob (Licht 1, liefert selbst kein Licht)
// Weicher Sonnenschatten: Probe mit Tiefenabstand sagt, wie weit der Schattenwerfer entfernt ist.
// Ganz helle und ganz dunkle Stellen sind nach fünf Proben fertig, nur der Rand rechnet weiter.
const SONNE = n => `
#if defined( USE_SHADOWMAP ) && defined( SHADOWMAP_TYPE_PCF ) && NUM_DIR_LIGHT_SHADOWS > 0
float sonneProbe( sampler2DShadow m, vec2 p, float z ) { return textureLod( m, vec3( p, z ), 0. ); }
float sonnenSchatten( sampler2DShadow m, vec2 ms, float staerke, float bias, float rad, vec4 c, float cs ) {
	c.xyz /= c.w; c.z += bias; if ( c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1. ) return 1.;
	vec2 R = rad / ms; float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2, me = 1. / 519., nei = min( sqrt( max( 0., 1. - cs * cs ) ) / max( cs, .12 ), 5. ) * .05 * me;
	float s = sonneProbe( m, c.xy, c.z ), z1 = c.z - max( 4. * nei, 1.2 * me ), z2 = c.z - 7. * me, f1 = 0., f2 = 0.;
	vec2 a = vec2( cos( phi ), sin( phi ) ) * R * 3.6, b = vec2( -a.y, a.x );
	f1 = sonneProbe( m, c.xy + a, z1 ) + sonneProbe( m, c.xy - a, z1 ) + sonneProbe( m, c.xy + b, z1 ) + sonneProbe( m, c.xy - b, z1 );
	if ( f1 < .01 && s < .01 ) return 1. - staerke;
	float w = 1.;
	if ( f1 < 3.99 ) { f2 = sonneProbe( m, c.xy + a, z2 ) + sonneProbe( m, c.xy - a, z2 ) + sonneProbe( m, c.xy + b, z2 ) + sonneProbe( m, c.xy - b, z2 ); w = mix( 1.8, 4., clamp( ( 4. - f2 ) / ( 4. - f1 ), 0., 1. ) ); }
	s = 0.; for ( int i = 0; i < ${n}; i ++ ) s += sonneProbe( m, c.xy + vogelDiskSample( i, ${n}, phi ) * R * w, c.z - ( w - 1. ) * nei );
	return mix( 1., s / ${n}., staerke );
}
#endif
`;
export function patchShadows(weich = 0) {
  { const k = 'lights_fragment_maps', z = 'vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );', c = THREE.ShaderChunk[k]; if (c.includes(z)) THREE.ShaderChunk[k] = c.replace(z, `
	#ifdef KLEIN
	vec3 iblRadiance = iblIrradiance * .3183;
	#else
	${z}
	#endif`); else console.warn('handybild: Spiegelprobe nicht gefunden'); }
  if (weich) THREE.ShaderChunk.shadowmap_pars_fragment += SONNE(weich > 1 ? 14 : 8);
  ferneChunks();
  // Glätte wandert in den Alphakanal, damit die Spiegelstrahlen glatte Flächen finden
  THREE.ShaderChunk.opaque_fragment = THREE.ShaderChunk.opaque_fragment.replace('diffuseColor.a = 1.0;', `diffuseColor.a = 1.0;
	#ifdef STANDARD
	diffuseColor.a = 1. - .92 * smoothstep( .34, .06, roughnessFactor );
	#endif`);
  THREE.ShaderChunk.opaque_fragment = '{ float cs = dot( outgoingLight, vec3( 1. ) ); if ( ! ( cs >= 0. && cs < 400. ) ) outgoingLight = vec3( cs > 0. ? 60. : 0. ); }\n' + THREE.ShaderChunk.opaque_fragment; // keine ungültigen Werte in die Strahlen lassen
  THREE.ShaderChunk.lights_pars_begin += `
#if NUM_DIR_LIGHTS > 1
float wsH( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float wsN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( wsH( i ), wsH( i + vec2( 1, 0 ) ), f.x ), mix( wsH( i + vec2( 0, 1 ) ), wsH( i + vec2( 1, 1 ) ), f.x ), f.y ); }
float wolkenSchatten( vec3 g, vec3 l ) { vec3 w = directionalLights[ 1 ].color; if ( w.z < .01 ) return 1.; mat3 V = mat3( viewMatrix ); vec3 p = g * V + cameraPosition, d = l * V; vec2 q = ( p.xz - d.xz / max( d.y, .2 ) * ( p.y - 150. ) + w.xy ) / 210.; float n = wsN( q ) * .72 + wsN( q * 2.7 + 9.3 ) * .28; return 1. - w.z * smoothstep( .54, .74, n ); }
#endif
`;
  THREE.ShaderChunk.lights_fragment_maps += `
#if defined( USE_ENVMAP ) && defined( STANDARD )
	#if NUM_DIR_LIGHTS > 1
	iblIrradiance = mix( vec3( dot( iblIrradiance, vec3( .3, .5, .2 ) ) ), iblIrradiance, mix( .55, .28, clamp( directionalLights[ 1 ].color.z * 1.39, 0., 1. ) ) );
	#else
	iblIrradiance = mix( vec3( dot( iblIrradiance, vec3( .3, .5, .2 ) ) ), iblIrradiance, .28 );
	#endif
#endif
`; // Himmelslicht im Schatten neutral wie nach dem Weißabgleich einer Kamera, Spiegelungen bleiben blau
  const k = 'lights_fragment_begin', s = THREE.ShaderChunk[k], a = s.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), b = s.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )'); if (a < 0 || b < 0) return;
  // Der Fernschatten läuft zum Rand seiner Karte weich aus, gemessen ab der gleitenden Mitte (halbe Reichweite vor der Kamera), nicht ab der Karte, die in Sprüngen nachrückt. shadowIntensity von Licht 1 trägt dafür die Reichweite in Metern (sky.js)
  const sh = i => `getShadow( directionalShadowMap[ ${i} ], directionalLightShadows[ ${i} ].shadowMapSize, directionalLightShadows[ ${i} ].shadowIntensity, directionalLightShadows[ ${i} ].shadowBias, directionalLightShadows[ ${i} ].shadowRadius, vDirectionalShadowCoord[ ${i} ] )`;
  THREE.ShaderChunk[k] = s.slice(0, a) + `#if ( NUM_DIR_LIGHTS > 1 ) && defined( RE_Direct ) && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
	getDirectionalLightInfo( directionalLights[ 0 ], directLight );
	if ( directLight.visible && receiveShadow ) { vec2 sq = abs( vDirectionalShadowCoord[ 0 ].xy * 2. - 1. ); float sf = smoothstep( .82, .97, max( sq.x, sq.y ) ), s0 = 1., s1 = 1.; if ( sf < 1. ) s0 = ${weich ? sh(0).replace('getShadow', 'sonnenSchatten').replace(/ \)$/, ', abs( dot( nonPerturbedNormal, directLight.direction ) ) )') : sh(0)}; if ( sf > 0. ) s1 = ${sh(1).replace('directionalLightShadows[ 1 ].shadowIntensity', '1.')}; if ( sf > 0. ) { vec2 fw = normalize( - vec2( viewMatrix[ 0 ][ 2 ], viewMatrix[ 2 ][ 2 ] ) + 1e-5 ), fq = ( geometryPosition * mat3( viewMatrix ) ).xz; float fr = directionalLightShadows[ 1 ].shadowIntensity; s1 = mix( s1, 1., smoothstep( .6, .84, length( fq - fw * .5 * fr ) / fr ) ); } directLight.color *= mix( s0, s1, sf ) * wolkenSchatten( geometryPosition, directLight.direction ); }
	#ifdef SUN_MOD
	directLight.color *= sunMod;
	#endif
	RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#else
` + s.slice(a, b) + '\n#endif\n' + s.slice(b);
}
export class Post {
  constructor(renderer, scene, camera, q) {
    this.r = renderer; this.scene = scene; this.cam = camera; this.q = q; this.w = this.h = 0;
    this.fs = new THREE.Mesh(new THREE.BufferGeometry(), null); const g = this.fs.geometry; g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); this.fs.frustumCulled = false; this.oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.os = new THREE.Scene(); this.os.add(this.fs);
    this.teil = 1; this.uS = { value: new THREE.Vector2(1, 1) }; const TEX = `uniform vec2 uS; vec2 uq(vec2 p,ivec2 g){ return min(p*uS,uS-.5/vec2(g)); }\n#define T2(t,p) textureLod(t,uq(p,textureSize(t,0)),0.)\n`; // Bilder t, a, b, y, m, vo, tD, tM sind Zielbilder ohne Verkleinerungsstufen
    const M = (u, f) => new THREE.ShaderMaterial({ uniforms: Object.assign(u, { uS: this.uS }), vertexShader: VS, fragmentShader: 'varying vec2 v;\n' + TEX + f.replace(/textureLod\((t|a|b|y|m|vo|tD|tM),((?:[^()]|\([^()]*\))*),0\.\)/g, 'T2($1,$2)').replace(/texture2D\((t|a|b|y|m|vo|tD|tM),/g, 'T2($1,'), depthTest: false, depthWrite: false, toneMapped: false });
    // Spiegelbilder auf Wasser folgen den Wellen: Das fertige Bild der Wasserfläche ist auf Wellenflanken heller oder dunkler, daraus der Versatz
    const WELLE = 'vec2 welle(sampler2D t,vec2 p,vec2 d){ const vec3 k=vec3(.3,.6,.1); float a=dot(textureLod(t,p+vec2(d.x*2.,0.),0.).rgb,k),b=dot(textureLod(t,p-vec2(d.x*2.,0.),0.).rgb,k),c=dot(textureLod(t,p+vec2(0.,d.y*2.),0.).rgb,k),e=dot(textureLod(t,p-vec2(0.,d.y*2.),0.).rgb,k); return clamp(vec2(a-b,c-e)/(a+b+.02),-.35,.35)*vec2(.035,.09); }\n';
    const Z = 'uniform sampler2D tD; uniform vec2 nf; float vz(vec2 p){ float d=textureLod(tD,p,0.).r; return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }\n';
    this.M = M; this.nach = this.drauf = null; // Wärmebild (hitze.js) und darüber das Gitter beim Bauen (planraster.js) hängen sich hier an und kosten sonst nichts
    this.nf = { value: new THREE.Vector2() }; this.pr = { value: new THREE.Vector2() }; this.tD = { value: null };
    const GI = [0, 8, 8][q], AO = [6, 8, 8][q];
    this.mAO = M({ up: { value: new THREE.Vector3(0, 1, 0) }, tD: this.tD, tM: { value: null }, nf: this.nf, pr: this.pr, px: { value: new THREE.Vector2() } }, Z + WELLE + `uniform vec3 up; uniform sampler2D tM; uniform vec2 pr,px;
      vec3 P(vec2 p){ float z=vz(p); return vec3((p*2.-1.)*pr*z,-z); } float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
      
      vec2 v0; void rast(){ v0=(floor(v/px+.25)+.5)*px; }
#define v v0
      void main(){ rast(); vec3 c=P(v); float z=-c.z; if(z>240.){ gl_FragColor=vec4(0.,0.,0.,1.); return; }
        vec3 r1=P(v+vec2(px.x,0.))-c,r2=c-P(v-vec2(px.x,0.)),u1=P(v+vec2(0.,px.y))-c,u2=c-P(v-vec2(0.,px.y)); vec3 n=normalize(cross(abs(r1.z)<abs(r2.z)?r1:r2,abs(u1.z)<abs(u2.z)?u1:u2));
        ${GI ? '' : `{ float gl=1.-texture2D(tM,v).a; if(gl>.3&&dot(n,up)>.93){ vec3 e=normalize(c),w=normalize(up+vec3(0.,0.,(ign(gl_FragCoord.xy+7.)-.5)*.05)),r=reflect(e,w); float F=.06+.94*pow(1.-clamp(-dot(e,up),0.,1.),4.),st=(.12+z*.012)*(.7+.6*ign(gl_FragCoord.xy)),t=0.; vec2 q=v; gl_FragColor=vec4(0.,0.,0.,1.);
          for(int i=0;i<16;i++){ t+=st; vec3 h=c+up*(.02+z*.002)+r*t; if(h.z>-.15) return; q=h.xy/-h.z/pr*.5+.5; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return; float df=-h.z-vz(q); if(df>0.&&df<st*1.3+.35){ float lo=t-st,hi=t; for(int k=0;k<4;k++){ float m=(lo+hi)*.5; h=c+up*(.02+z*.002)+r*m; q=h.xy/-h.z/pr*.5+.5; if(-h.z-vz(q)>0.) hi=m; else lo=m; }
            vec2 b=smoothstep(vec2(0.),vec2(.09),q)*smoothstep(vec2(0.),vec2(.09),1.-q); float k=b.x*b.y*F*min(1.,gl*1.15)*smoothstep(240.,170.,z); if(gl>.8) q=clamp(q+welle(tM,v,px),0.,1.); gl_FragColor=vec4(min(textureLod(tM,q,0.).rgb,vec3(6.))*k,1.+k); return; } st*=1.4; } return; } }`}
        float a=ign(gl_FragCoord.xy)*6.2832,o=0.,rad=mix(.55,2.6,smoothstep(4.,60.,z)); vec2 sc=min(rad/z/pr*.5,vec2(.16)); vec3 g=vec3(0.);
        for(int i=0;i<${AO};i++){ float f=(float(i)+.5)/${AO}.,t=a+float(i)*2.39996; vec3 d=P(v+vec2(cos(t),sin(t))*sqrt(f)*sc)-c; float l2=dot(d,d); o+=max(0.,dot(d,n)-.012*z*.12-.01)/(l2+.02)*sqrt(l2)*smoothstep(rad*rad*2.2,rad*rad*.3,l2); }
        o=clamp(1.-o*2.1/${AO}.,0.,1.);
        ${GI ? `if(z<110.){ float R2=5.+z*.06; vec2 s2=min(R2/z/pr*.5,vec2(.3)); for(int i=0;i<${GI};i++){ float f=(float(i)+.5)/${GI}.,t=a*1.7+float(i)*2.39996; vec2 q=v+vec2(cos(t),sin(t))*mix(.08,1.,f)*s2; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) continue; vec3 d=P(q)-c; float l2=dot(d,d); vec3 dn=d/sqrt(l2+1e-4); float w=max(0.,dot(dn,n)-.06)*smoothstep(R2*R2,R2*R2*.12,l2); g+=min(textureLod(tM,q,0.).rgb,vec3(3.))*w; } g*=2.6/${GI}.*smoothstep(110.,70.,z); }` : ''}
        gl_FragColor=vec4(g,mix(o,1.,smoothstep(120.,240.,z))); }`);
    this.mBl = M({ t: { value: null }, tD: this.tD, nf: this.nf, d: { value: new THREE.Vector2() } }, Z + `uniform sampler2D t; uniform vec2 d; void main(){ float z=vz(v); vec4 s=texture2D(t,v); float w=1.; for(int i=-${q ? 4 : 3};i<=${q ? 4 : 3};i++){ if(i==0) continue; vec2 p=v+d*float(i); float k=exp(-float(i*i)*.1)*max(0.,1.-abs(vz(p)-z)/(z*.05+.25)); s+=texture2D(t,p)*k; w+=k; } gl_FragColor=s/w; }`);
    // Spiegelstrahlen: von glatten Flächen aus durch das Tiefenbild wandern, Treffer halbierend verfeinern
    this.mSR = M({ up: this.mAO.uniforms.up, tD: this.tD, tM: { value: null }, nf: this.nf, pr: this.pr, px: { value: new THREE.Vector2() } }, Z + WELLE + `uniform vec3 up; uniform sampler2D tM; uniform vec2 pr,px;
      vec3 P(vec2 p){ float z=vz(p); return vec3((p*2.-1.)*pr*z,-z); } float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); } vec2 U(vec3 p){ return p.xy/-p.z/pr*.5+.5; }
      
      vec2 v0; void rast(){ v0=(floor(v/px+.25)+.5)*px; }
#define v v0
      void main(){ rast(); gl_FragColor=vec4(0.); float gl=1.-texture2D(tM,v).a; if(gl<.06) return; vec3 c=P(v); float z=-c.z; if(z>420.) return;
        vec3 r1=P(v+vec2(px.x,0.))-c,r2=c-P(v-vec2(px.x,0.)),u1=P(v+vec2(0.,px.y))-c,u2=c-P(v-vec2(0.,px.y)); vec3 n=normalize(cross(abs(r1.z)<abs(r2.z)?r1:r2,abs(u1.z)<abs(u2.z)?u1:u2)),e=normalize(c),r=reflect(e,n); float F=.1+.9*pow(1.-clamp(-dot(e,n),0.,1.),4.);
        float t=.12+z*.012,st=t*(.7+.6*ign(gl_FragCoord.xy)); vec3 p=c+n*(.02+z*.002); float a=0.; t=0.; vec2 q=v;
        for(int i=0;i<${[0, 20, 30][q] || 1};i++){ t+=st; vec3 h=p+r*t; if(h.z>-.15) break; q=U(h); if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) break; float df=-h.z-vz(q); if(df>0.&&df<st*1.3+.35){ float lo=t-st,hi=t; for(int k=0;k<5;k++){ float m=(lo+hi)*.5; h=p+r*m; q=U(h); if(-h.z-vz(q)>0.) hi=m; else lo=m; } a=1.; break; } st*=${q > 1 ? '1.24' : '1.34'}; }
        if(a<.5) return; vec2 b=smoothstep(vec2(0.),vec2(.09),q)*smoothstep(vec2(0.),vec2(.09),1.-q); float w=b.x*b.y*F*min(1.,gl*1.15)*smoothstep(420.,300.,z); if(gl>.8&&dot(n,up)>.97) q=clamp(q+welle(tM,v,px),0.,1.); gl_FragColor=vec4(min(textureLod(tM,q,0.).rgb,vec3(6.))*w,w); }`);
    this.mDn = M({ t: { value: null }, px: { value: new THREE.Vector2() }, f: { value: 0 } }, `uniform sampler2D t; uniform vec2 px; uniform float f; vec3 S(vec2 o){ vec3 c=min(texture2D(t,v+o*px).rgb,vec3(30.)); if(f>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.9,2.4,l)/(1.+l*.12); } return c; } float G(vec2 o){ vec4 c=texture2D(t,v+o*px); return f>.5?log2(clamp(dot(c.rgb,vec3(.25,.65,.1)),.004,4.)):c.a; } void main(){ gl_FragColor=vec4((S(vec2(0.))*4.+S(vec2(1.,1.))+S(vec2(-1.,1.))+S(vec2(1.,-1.))+S(vec2(-1.,-1.)))/8.,(G(vec2(0.))*4.+G(vec2(1.,1.))+G(vec2(-1.,1.))+G(vec2(1.,-1.))+G(vec2(-1.,-1.)))/8.); }`);
    this.mUp = M({ t: { value: null }, px: { value: new THREE.Vector2() } }, `uniform sampler2D t; uniform vec2 px; void main(){ vec4 c=vec4(0.); for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) c+=texture2D(t,v+vec2(i,j)*px)*(i==0?2.:1.)*(j==0?2.:1.); gl_FragColor=c/16.; }`); this.mUp.blending = THREE.CustomBlending; this.mUp.blendSrc = THREE.OneFactor; this.mUp.blendDst = THREE.OneFactor;
    this.mRay = M({ tD: this.tD, nf: this.nf, sp: { value: new THREE.Vector3() }, as: { value: 1 } }, Z + `uniform vec3 sp; uniform float as; float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); } void main(){ vec2 d=(sp.xy-v)/20.,p=v+d*ign(gl_FragCoord.xy); float s=0.; for(int i=0;i<20;i++){ vec2 q=clamp(p,0.,1.); s+=step(.99999,textureLod(tD,q,0.).r)*(1.-float(i)/26.); p+=d; } float r=length((sp.xy-v)*vec2(as,1.)); gl_FragColor=vec4(vec3(s/20.*exp(-r*2.4)),1.); }`);
    this.mF = M({ t: { value: null }, a: { value: null }, b: { value: null }, y: { value: null }, m: { value: null }, sd: { value: new THREE.Vector3() }, so: { value: 0 }, pr: this.pr, tD: this.tD, nf: this.nf, ex: { value: 1 }, nt: { value: 0 }, sc: { value: new THREE.Color() }, sr: { value: 0 }, vo: { value: null }, vk: { value: 0 }, px: { value: new THREE.Vector2() }, tm: { value: 0 }, cw: { value: new THREE.Matrix4() }, ld: { value: new THREE.Vector3(0, 1, 0) }, hz: { value: 0 }, y0: { value: 0 }, eL: { value: null }, eM: { value: 1.7 } }, Z + `uniform float eM; uniform sampler2D t,a,b,y,m,vo,eL; uniform mat4 cw; uniform vec3 ld; uniform float hz,y0; uniform float vk; uniform float ex,nt,sr,tm,so; uniform vec3 sc,sd; uniform vec2 px,pr; float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
      vec3 aces(vec3 c){ const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); c=A*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); return clamp(B*c,0.,1.); }
      ${q ? '' : `float lu(vec2 p){ vec3 c=textureLod(t,p,0.).rgb; float l=dot(c,vec3(.25,.65,.1)); return sqrt(l/(l+.55)); }
      // Kantenglättung auf dem fertigen Bild: Kante suchen, ihr in beide Richtungen folgen und um den passenden Bruchteil versetzt lesen
      vec3 aa(vec2 p){ float M=lu(p),N=lu(p+vec2(0.,px.y)),S=lu(p-vec2(0.,px.y)),E=lu(p+vec2(px.x,0.)),W=lu(p-vec2(px.x,0.)); float hi=max(M,max(max(N,S),max(E,W))),lo=min(M,min(min(N,S),min(E,W))),r=hi-lo; if(r<max(.028,hi*.09)) return texture2D(t,p).rgb;
        float NE=lu(p+px),NW=lu(p+px*vec2(-1.,1.)),SE=lu(p+px*vec2(1.,-1.)),SW=lu(p-px); float eh=abs(NW+SW-2.*W)+2.*abs(N+S-2.*M)+abs(NE+SE-2.*E),ev=abs(NW+NE-2.*N)+2.*abs(W+E-2.*M)+abs(SW+SE-2.*S); bool H=eh>=ev; float a1=H?S:W,b1=H?N:E,ga=abs(a1-M),gb=abs(b1-M); float sg=ga>=gb?-1.:1.,gm=.25*max(ga,gb),la=.5*((ga>=gb?a1:b1)+M); vec2 n=H?vec2(0.,px.y):vec2(px.x,0.),e=H?vec2(px.x,0.):vec2(0.,px.y); vec2 q0=p+n*sg*.5,A=q0-e,B=q0+e; float dA=lu(A)-la,dB=lu(B)-la; bool fA=abs(dA)>=gm,fB=abs(dB)>=gm; float st=1.;
        for(int i=0;i<6&&!(fA&&fB);i++){ st=i<2?1.5:i<4?2.:4.; if(!fA){ A-=e*st; dA=lu(A)-la; fA=abs(dA)>=gm; } if(!fB){ B+=e*st; dB=lu(B)-la; fB=abs(dB)>=gm; } }
        float tA=H?p.x-A.x:p.y-A.y,tB=H?B.x-p.x:B.y-p.y; bool na=tA<tB; float o=.5-min(tA,tB)/(tA+tB); if(((na?dA:dB)<0.)==(M-la<0.)) o=0.; float sb=clamp(abs((2.*(N+S+E+W)+NE+NW+SE+SW)/12.-M)/r,0.,1.); sb=sb*sb*(3.-2.*sb); o=max(o,sb*sb*.6); return texture2D(t,p+n*sg*o).rgb; }`}
      void main(){ vec3 c=${q ? 'texture2D(t,v).rgb' : 'aa(v)'}; vec3 n4=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*.25; float mx=max(max(n4.r,n4.g),n4.b); if(mx<4.) c=max(c+(c-n4)*${q ? '.2' : '.1'},0.);
        vec4 A=texture2D(a,v); float ao=A.a,l=dot(c,vec3(.3,.6,.1));
        ${q ? `if(so>.01){ float z=vz(v); if(z<70.){ vec3 p0=vec3((v*2.-1.)*pr*z,-z); float L=.3+z*.02,k=0.,j=ign(gl_FragCoord.xy); for(int i=0;i<${q > 1 ? 14 : 9};i++){ float f=(float(i)+.35+j*.65)/${q > 1 ? 14 : 9}.; vec3 h=p0+sd*L*f; vec2 u=h.xy/-h.z/pr*.5+.5; float df=-h.z-vz(u); if(df>.012+z*.0022&&df<.12+z*.02){ k=1.-f*.6; break; } } c*=1.-k*.5*so*smoothstep(.22,.7,l)*smoothstep(70.,40.,z); } }
        vec4 S=texture2D(m,v); c=c*(1.-S.a)+S.rgb; c+=A.rgb*c/(l+.45)*(1.-.5*ao*ao);` : 'if(ao>1.){ c=c*(2.-min(ao,2.))+A.rgb; ao=1.; }'} ao=mix(.2+.8*ao*ao*(.55+.45*ao),1.,smoothstep(.25,1.6,l)*.5); c*=mix(vec3(ao),vec3(1.),vec3(.0,.02,.05)*(1.-ao)); vec4 bB=texture2D(b,v); c+=bB.rgb*mix(.05,.13,nt); { float um=bB.a/6.,mi=texture2D(eL,vec2(.5)).r; c*=mix(exp2(clamp((mi-um+.1)*.5,-.12,.7)),1.,nt); } /* dunkle Bildteile als Ganzes heben, grelle etwas halten */ c+=sc*(texture2D(y,v).r*sr+texture2D(vo,v).r*vk*.65);
        ${q ? '' : `{ float z=min(vz(v),200.); vec3 d=(cw*vec4((v*2.-1.)*pr,-1.,0.)).xyz; float L=length(d),mu=dot(d/L,ld),hh=max(0.,cw[3].y-y0),q=d.y*z*.03; float w=z*L*exp(-hh*.03)*(abs(q)<.01?1.:(1.-exp(-max(q,-1.)))/max(q,-1.)); c+=sc*max(w,0.)*.0022*hz*.36*(.2+.36*pow(1.25-mu,-1.5)); }`}
        c*=mix(vec3(.98,1.,1.05),vec3(1.),clamp(nt+hz*.8,0.,1.)); c*=mix(clamp(exp2((-2.5-texture2D(eL,vec2(.5)).r)*.48),.8,eM),1.,nt); c=aces(c*ex/.6); c=pow(c,vec3(1./2.2)); { float k=dot(c,vec3(.3,.59,.11)); c*=1.+.3*exp(-k*k*22.)*(1.-.7*nt); c+=.004*(1.-k); } float g=dot(c,vec3(.3,.59,.11)); { float bl=clamp((c.b-max(c.r,c.g))*9.,0.,1.)*(1.-smoothstep(.2,.55,g))*(1.-nt); c=mix(vec3(g),c,(mix(1.0,.98,nt)-.2*exp(-g*g*16.))*(1.-.6*bl)); } c=mix(c,c*c*(3.-2.*c),mix(.2,.32,nt)); c+=(1.-g)*vec3(.0,.0,.002)+g*vec3(.008,.003,-.006); vec2 q=v-.5; c*=1.-dot(q,q)*.3; c+=(fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.9898,78.233)))*43758.5453)-.5)/200.; gl_FragColor=vec4(c,1.); }`);
    // Sonnenstrahlen im Dunst: entlang des Blicks durch beide Schattenkarten wandern, nur beleuchtete Luft streut Licht
    this.mVo = M({ tD: this.tD, nf: this.nf, pr: this.pr, s0: { value: null }, s1: { value: null }, m0: { value: new THREE.Matrix4() }, m1: { value: new THREE.Matrix4() }, cw: { value: new THREE.Matrix4() }, sd: { value: new THREE.Vector3() }, y0: { value: 0 } }, Z + `uniform highp sampler2DShadow s0,s1; uniform mat4 m0,m1,cw; uniform vec3 sd; uniform vec2 pr; uniform float y0; float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
      float lit(vec3 p){ vec3 q=(m0*vec4(p,1.)).xyz; vec2 e=abs(q.xy*2.-1.); if(max(e.x,e.y)<.97) return texture(s0,vec3(q.xy,q.z-.0006)); q=(m1*vec4(p,1.)).xyz; e=abs(q.xy*2.-1.); return max(e.x,e.y)<1.?texture(s1,vec3(q.xy,q.z-.001)):.6; }
      void main(){ float z=min(vz(v),200.); vec3 d=(cw*vec4((v*2.-1.)*pr,-1.,0.)).xyz,o=cw[3].xyz; float L=length(d); vec3 n=d/L; float mu=dot(n,sd),ph=.2+.36*pow(1.25-mu,-1.5),s=0.,a=0.,j=ign(gl_FragCoord.xy);
        for(int i=0;i<${q > 1 ? 26 : 15};i++){ float f=(float(i)+j)/${q > 1 ? 26 : 15}.,f1=(float(i)+1.+j)/${q > 1 ? 26 : 15}.; f*=f; f1*=f1; vec3 p=o+d*z*f; float w=(f1-f)*z*L*exp(-max(0.,p.y-y0)*.03); s+=lit(p)*w; a+=w; }
        gl_FragColor=vec4(s*.0022*ph,0.,0.,1.); }`);
    this.sv = new THREE.Vector3();
    this.mEx = M({ t: { value: null }, o: { value: null }, tD: this.tD, nf: this.nf, k: { value: 1 } }, Z + `uniform sampler2D t,o; uniform float k; void main(){ float s=0.,w=0.; for(int y=0;y<7;y++) for(int x=0;x<9;x++){ vec2 p=(vec2(x,y)+.5)/vec2(9.,7.); float g=step(textureLod(tD,p,0.).r,.99999)*(1.-.6*abs(p.x-.5)*2.)*(p.y<.45?1.:.35); s+=g*log2(clamp(dot(textureLod(t,p,0.).rgb,vec3(.25,.65,.1)),.004,4.)); w+=g; } float e=w>2.?s/w:-2.4,a=texture2D(o,vec2(.5)).r; gl_FragColor=vec4(mix(a,e,k),0.,0.,1.); }`);
    this.ex = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }));
  }
  // Zielbilder w mal h anlegen, davon this.teil nutzen. this.w und this.h sind die genutzte Größe
  size(w, h) {
    this.anlegen(w, h); const s = this.uS.value, x = Math.max(1, Math.round(w * this.teil)), y = Math.max(1, Math.round(h * this.teil)); if (x == this.w && y == this.h) return; this.w = x; this.h = y; s.set(x / w, y / h);
    for (const t of [this.main, this.ao, this.ao2, this.ray, this.sr, this.vo, this.vo2, ...this.bl]) t.viewport.set(0, 0, Math.max(1, Math.round(t.width * s.x)), Math.max(1, Math.round(t.height * s.y)));
  }
  anlegen(w, h) { if (w == this.aw && h == this.ah) return; this.aw = w; this.ah = h; this.w = this.h = 0; for (const k of ['main', 'ao', 'ao2', 'ray', 'sr', 'vo', 'vo2']) this[k]?.dispose(); this.bl?.forEach(t => t.dispose());
    const T = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { depthBuffer: false, type: THREE.HalfFloatType, ...o });
    this.main = T(w, h, { depthBuffer: true, samples: this.q ? this.r.getPixelRatio() >= 1.3 ? 2 : 4 : 0 }); this.main.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); this.ao = T(w / 2, h / 2); this.ao2 = T(w / 2, h / 2); this.ray = T(w / 4, h / 4); this.sr = T(this.q ? w / 2 : 1, this.q ? h / 2 : 1); const vs = this.q > 1 ? 2 : 3; this.vo = T(this.q ? w / vs : 1, this.q ? h / vs : 1); this.vo2 = this.vo.clone(); this.bl = [2, 4, 8, 16, 32, 64].map(k => T(w / k, h / k)); }
  // Übersetzt alle Grafikprogramme der Szene und der Nachbearbeitung im Hintergrund, sonst stünde das erste Bild dafür still. Ziel wie in render(), sonst entstehen andere Programme
  async vorbereiten(nach) {
    await nach; const r = this.r, s = r.getDrawingBufferSize(this.sz ??= new THREE.Vector2()), sc = this.sc || 1, alt = r.getRenderTarget(), W = []; this.size(Math.round(s.x * sc), Math.round(s.y * sc));
    try { const S = this.scene, alle = S.traverse; if (this.sky?.ctx?.spar) S.traverse = f => alle.call(S, o => { if (o.visible || !(/^flora_(blade|card|flat)$/.test(o.material?.name) || o.name === 'pool')) f(o); }); try { r.setRenderTarget(this.main); W.push(r.compileAsync(S, this.cam)); } finally { delete S.traverse; } if (!nach) for (const m of [this.mAO, this.mBl, this.mDn, this.mUp, this.mRay]) { this.fs.material = m; r.setRenderTarget(this.ao); W.push(r.compileAsync(this.os, this.oc)); } if (!nach) { this.fs.material = this.mF; r.setRenderTarget(null); W.push(r.compileAsync(this.os, this.oc)); } } finally { r.setRenderTarget(alt); }
    await Promise.all(W).catch(e => console.warn('Vorbereiten', e.message));
  }
  pass(m, to) { this.fs.material = m; this.r.setRenderTarget(to); this.r.render(this.os, this.oc); }
  render(sun, night, sunCol) {
    const r = this.r, c = this.cam, s = r.getDrawingBufferSize(this.sz ??= new THREE.Vector2()); const sc = this.sc || 1; this.size(Math.round(s.x * sc), Math.round(s.y * sc)); const au = r.shadowMap.autoUpdate; this.nf.value.set(c.near, c.far); const ty = Math.tan(c.fov * Math.PI / 360) / c.zoom; this.pr.value.set(ty * c.aspect, ty);
    r.setRenderTarget(this.main); r.clear(); r.render(this.scene, c); r.shadowMap.autoUpdate = false; const ac = r.autoClear; r.autoClear = false; this.tD.value = this.main.depthTexture;
    this.mAO.uniforms.tM.value = this.mSR.uniforms.tM.value = this.main.texture; this.mAO.uniforms.px.value.set(1 / this.w, 1 / this.h); this.mAO.uniforms.up.value.set(0, 1, 0).transformDirection(c.matrixWorldInverse); this.pass(this.mAO, this.ao);
    if (this.q && this.rays !== false) { this.mSR.uniforms.px.value.set(1 / this.w, 1 / this.h); this.pass(this.mSR, this.sr); this.cl = 1; } else if (this.cl !== 0) { r.setRenderTarget(this.sr); r.setClearColor(0, 0); r.clear(); this.cl = 0; } const b = this.mBl.uniforms; b.t.value = this.ao.texture; b.d.value.set(1 / this.ao.viewport.z, 0); this.pass(this.mBl, this.ao2); b.t.value = this.ao2.texture; b.d.value.set(0, 1 / this.ao.viewport.w); this.pass(this.mBl, this.ao);
    let src = this.main; const d = this.mDn.uniforms; this.bl.forEach((t, i) => { d.t.value = src.texture; d.px.value.set(1 / src.viewport.z, 1 / src.viewport.w); d.f.value = i ? 0 : 1; this.pass(this.mDn, t); src = t; }); for (let i = this.bl.length - 1; i > 0; i--) { this.mUp.uniforms.t.value = this.bl[i].texture; this.mUp.uniforms.px.value.set(1 / this.bl[i].viewport.z, 1 / this.bl[i].viewport.w); this.pass(this.mUp, this.bl[i - 1]); }
    { const n = performance.now(), dt = (n - (this.et ?? -1e9)) / 1000, e = this.mEx.uniforms; this.et = n; e.t.value = this.main.texture; e.o.value = this.ex[0].texture; e.k.value = dt > 2 ? 1 : 1 - Math.exp(-dt * 1.4); this.pass(this.mEx, this.ex[1]); this.ex.reverse(); this.mF.uniforms.eL.value = this.ex[0].texture; this.mF.uniforms.eM.value = 1.7; }
    const p = this.sv.copy(sun).multiplyScalar(1000).add(c.position).project(c), f = this.mF.uniforms, front = p.z < 1 ? Math.max(0, 1 - Math.max(0, Math.max(Math.abs(p.x), Math.abs(p.y)) - 1) * 1.4) : 0; f.sr.value = front * (1 - night) * .5; if (f.sr.value > .001) { this.mRay.uniforms.sp.value.set(p.x * .5 + .5, p.y * .5 + .5, 0); this.mRay.uniforms.as.value = c.aspect; this.pass(this.mRay, this.ray); }
    const S0 = this.sky?.sun.shadow, S1 = this.sky?.far.shadow; f.vk.value = 0; if (this.q && this.rays !== false && S0?.map?.depthTexture && S1?.map?.depthTexture) { const V = this.mVo.uniforms; V.s0.value = S0.map.depthTexture; V.s1.value = S1.map.depthTexture; V.m0.value.copy(S0.matrix); V.m1.value.copy(S1.matrix); V.cw.value.copy(c.matrixWorld); V.sd.value.copy(this.sky.ldir); V.y0.value = this.sky.sun.target.position.y; this.pass(this.mVo, this.vo);
      b.t.value = this.vo.texture; b.d.value.set(1 / this.vo.viewport.z, 0); this.pass(this.mBl, this.vo2); b.t.value = this.vo2.texture; b.d.value.set(0, 1 / this.vo.viewport.w); this.pass(this.mBl, this.vo); f.vo.value = this.vo.texture; f.vk.value = this.sky.haze; f.sr.value *= .55; }
    f.cw.value.copy(c.matrixWorld); if (this.sky) { f.ld.value.copy(this.sky.ldir); f.y0.value = this.sky.sun.target.position.y; f.hz.value = this.sky.haze; } f.t.value = this.main.texture; f.a.value = this.ao.texture; f.b.value = this.bl[0].texture; f.y.value = this.ray.texture; f.m.value = this.sr.texture; f.sd.value.copy(this.ld ?? sun).transformDirection(c.matrixWorldInverse); f.so.value = this.rays === false ? 0 : (1 - night) * Math.min(1, Math.max(0, sun.y * 8)); f.nt.value = night; f.sc.value.copy(sunCol); f.ex.value = r.toneMappingExposure; f.px.value.set(1 / this.w, 1 / this.h); f.tm.value = (f.tm.value + 1.37) % 61; this.pass(this.mF, null); if (this.nach) this.nach(this); if (this.drauf) this.drauf(this); r.autoClear = ac; r.shadowMap.autoUpdate = au; r.setRenderTarget(null);
  }
}
// Ferne und Himmelslicht je Ort: Werte liegen in geteilten Feldern, weil three.js Uniforms je Material kopiert, Float32Array aber nur verweist
export const BOGEN = .16; // halbe Höhe des Horizontstreifens im Bogenmaß
export const FERNE = { ho: new Float32Array(1), hr: null, an: new Float32Array([1, 0, 0]) /* zuletzt: Ende der Sicht mit der weiten Stadt, siehe Weite in ferne.js */, sun: new Float32Array(3), hor: new Float32Array(3), warm: new Float32Array(3), glow: new Float32Array(3), p: new Float32Array(4), sv: new Float32Array([0, 0, 1e-9]), rt: null };
function ferneChunks() {
  const N = FERNE; N.rt = new THREE.WebGLRenderTarget(512, 512, { depthBuffer: false, type: THREE.HalfFloatType }); // Speicher erst beim ersten Zeichnen
  N.hr = new THREE.WebGLRenderTarget(1024, 48, { depthBuffer: false, type: THREE.HalfFloatType, wrapS: THREE.RepeatWrapping }); for (const t of [N.rt.texture, N.hr.texture]) { t.isRenderTargetTexture = false; t.clone = function () { return this; }; }
  for (const k in THREE.ShaderLib) { const u = THREE.ShaderLib[k].uniforms; if (u.fogColor) Object.assign(u, { fHo: { value: N.ho }, tHo: { value: N.hr.texture }, fAn: { value: N.an }, fSun: { value: N.sun }, fHor: { value: N.hor }, fWarm: { value: N.warm }, fGlow: { value: N.glow }, fP: { value: N.p }, fSv: { value: N.sv }, tSv: { value: N.rt.texture }, fLa: { value: LAMPEN.u }, tLa: { value: LAMPEN.tex() } }); }
  const C = THREE.ShaderChunk;
  C.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogW;\n#endif';
  C.fog_vertex = '#ifdef USE_FOG\n vFogDepth=-mvPosition.z; vFogW=mvPosition.xyz*mat3(viewMatrix);\n#endif';
  C.fog_pars_fragment = `#ifndef DUNSTWEIT
 #define DUNSTWEIT max(fogFar,fAn.z)
#endif
#ifdef USE_FOG
    uniform vec3 fogColor,fSun,fHor,fWarm,fGlow,fSv; uniform vec3 fAn; uniform vec4 fP; uniform sampler2D tSv,tHo; uniform float fHo[1]; uniform float fogNear,fogFar; varying float vFogDepth; varying vec3 vFogW;
    uniform sampler2D tLa; uniform vec4 fLa[2]; float himmelssicht(vec3 w,vec3 n){ vec3 q=w+n*1.4; vec2 u=(q.xz-fSv.xy)*fSv.z+.5,e=abs(u-.5); float k=smoothstep(.5,.44,max(e.x,e.y)); if(k<=0.) return 1.; vec4 t=texture2D(tSv,u); float h=max(0.,q.y-t.a); float s=h<8.?mix(t.r,t.g,h/8.):h<16.?mix(t.g,t.b,h/8.-1.):mix(t.b,1.,min(1.,(h-16.)/14.)); return mix(1.,s,k); }
  #endif`;
  // Dunst hat genau die Farbe des Himmels in Blickrichtung (gleiche Formel wie in sky.js), Blau streut zuerst, unten dichter als oben
  C.fog_fragment = `#ifdef USE_FOG
    if(fAn.x>.5){ float L=length(vFogW); vec3 d=vFogW/L; float az=dot(normalize(d.xz+1e-5),normalize(fSun.xz+1e-5))*.5+.5; vec3 H=mix(fHor,fWarm,fP.x*(.12+.88*az*az*az))+fGlow*pow(max(dot(d,fSun),0.),6.)*.32;
      float a=d.y*fP.z*L,q=abs(a)<.01?1.:(1.-exp(-clamp(a,-6.,30.)))/a; vec3 ext=exp(-L*fP.y*fP.w*q*vec3(.8,1.,1.3)); float zu=smoothstep(.62,1.,L/DUNSTWEIT); zu*=zu; vec3 Z=H; if(zu>0.&&fHo[0]>.5){ float h=atan(d.y,length(d.xz)); vec4 t=texture2D(tHo,vec2(atan(d.z,d.x)*.15915494,sign(h)*sqrt(abs(h)*${(1 / BOGEN).toFixed(3)})*.5+.5)); Z=t.rgb+H*(1.-t.a); } gl_FragColor.rgb=mix(gl_FragColor.rgb*ext+H*(1.-ext),Z,zu); }
    else gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,vFogDepth));
  #endif`;
  // Himmelslicht nur, soweit der Himmel von hier zu sehen ist, der Rest kommt warm von Boden und Wänden zurück
  C.lights_fragment_maps += `
  #if defined( USE_FOG ) && defined( RE_IndirectDiffuse )
    if(fAn.y>.5){ float hs=himmelssicht(vFogW+cameraPosition,(vec4(geometryNormal,0.)*viewMatrix).xyz); vec3 g=vec3(hs)+(1.-hs)*vec3(.27,.245,.215); irradiance*=g; iblIrradiance*=g;
    #if defined( RE_IndirectSpecular )
      radiance*=mix(1.,g.g,.6);
    #endif
    }
    if(fLa[0].w>0.){ vec3 lw=vFogW+cameraPosition; vec2 lu=(lw.xz-fLa[0].xy)*fLa[0].z+.5,le=abs(lu-.5); float lk=smoothstep(.5,.4,max(le.x,le.y));
      if(lk>0.){ vec4 lt=texture2D(tLa,lu); vec3 ln=(vec4(geometryNormal,0.)*viewMatrix).xyz; irradiance+=vec3(1.,.80,.54)*fLa[0].w*lk*(max(ln.y,0.)*lt.b+max(dot(ln.xz,lt.rg),0.)+.1*lt.b)*(1.-.88*smoothstep(3.5,9.5,lw.y-fLa[1].x-lt.a)); } }
    // Nachts ziehen helle Beläge, Bänke und Blätter im Bild nicht mehr gleich: Je heller und bunter die Fläche, desto weniger Licht gibt sie zurück, Dunkles bleibt lesbar
    if(fLa[1].y>0.){ vec3 nc=max(material.diffuseColor,vec3(.004)); float nl=dot(nc,vec3(.25,.65,.1)); vec3 nk=mix(vec3(1.),mix(vec3(1.),nl/nc,.42)/(1.+2.4*max(0.,nl-.08)),fLa[1].y); irradiance*=nk; reflectedLight.directDiffuse*=nk; }
  #endif`;
}
// Lampenlicht: Alle Straßenlampen und Schaufenster der Umgebung stehen als Lichtkarte von oben in einer kleinen Textur.
// Rot und Grün: waagerechte Richtung zum Licht, Blau: Licht von oben, Alpha: Bodenhöhe. Jedes Material mit Dunst liest sie, eigene Lichtquellen kostet das nicht.
export const LAMPEN = { u: new Float32Array(8), M: new Map(), neu: true, x: 1e9, z: 1e9, t: null,
  tex() { if (!this.t) { this.t = new THREE.DataTexture(new Uint16Array(4), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); this.t.needsUpdate = true; this.t.clone = function () { return this; }; } return this.t; },
  setze(key, a) { this.M.set(key, a); this.neu = true; }, weg(key) { if (this.M.delete(key)) this.neu = true; },
  folge(ctx, p, nacht) {
    const an = nacht > .12; this.u[3] = an ? (nacht - .12) / .88 * 3.7 : 0; this.u[5] = an ? (nacht - .12) / .88 : 0; if (this.P) this.P.visible = an; if (!an) return; if (this.P) { this.P.material.uniforms.k.value = nacht; this.P.material.uniforms.h.value = ctx.renderer.domElement.height; }
    const jetzt = performance.now(), weit = Math.hypot(p.x - this.x, p.z - this.z); if (!(this.neu && jetzt - (this.zt ?? -1e9) > 500) && weit < 24) return; this.zt = jetzt;
    const N = ctx.quality ? 256 : 160, m = ctx.quality ? 1.5 : 2.4, W = N * m, x0 = Math.round(p.x / m) * m - W / 2, z0 = Math.round(p.z / m) * m - W / 2; if (this.neu) this._punkte(ctx); this.neu = false; this.x = p.x; this.z = p.z;
    if (this.t.image.width !== N) { this.t.dispose(); this.t.image = { data: new Uint16Array(N * N * 4), width: N, height: N }; this.t.minFilter = this.t.magFilter = THREE.LinearFilter; this.F = new Float32Array(N * N * 4); }
    const F = this.F.fill(0), D = this.t.image.data, y0 = p.y;
    for (const a of this.M.values()) for (let i = 0; i < a.length; i += 8) { // x, Boden, z, Höhe, Stärke, Richtung x z, Breite (nur Schaufenster)
      const lx = a[i] - x0, lz = a[i + 2] - z0, H = a[i + 3], s = a[i + 4], nx = a[i + 5], nz = a[i + 6], b = a[i + 7] / 2, q = Math.max(H, 6) * 1.55, R = H ? Math.max(H, 6) * 5 : b + 9; if (lx < -R || lz < -R || lx > W + R || lz > W + R) continue;
      for (let j = Math.max(0, Math.floor((lz - R) / m)), je = Math.min(N - 1, Math.ceil((lz + R) / m)); j <= je; j++) for (let k = Math.max(0, Math.floor((lx - R) / m)), ke = Math.min(N - 1, Math.ceil((lx + R) / m)); k <= ke; k++) {
        let dx = (k + .5) * m - lx, dz = (j + .5) * m - lz, e; const o = (j * N + k) * 4; if (H) { const d = Math.hypot(dx, dz); if (d > R) continue; const r = 1 - d / R; e = s * Math.pow(1 + d * d / (q * q), -1.5) * Math.min(1, r * 3); const g = e * d / (H * 1.1) / (d + .01); F[o] -= dx * g; F[o + 1] -= dz * g; }
        else { const v = dx * nx + dz * nz, u = Math.max(0, Math.abs(dx * nz - dz * nx) - b); if (v < -m) continue; e = s * Math.exp(-(v * v / 14 + u * u / 4)); F[o] -= nx * e * .7; F[o + 1] -= nz * e * .7; }
        F[o + 2] += e; F[o + 3] += e * (a[i + 1] - y0); } }
    const h = THREE.DataUtils.toHalfFloat; for (let o = 0; o < F.length; o += 4) { const e = F[o + 2]; if (!e) { D[o] = D[o + 1] = D[o + 2] = D[o + 3] = 0; continue; } const z = 1 / (1 + .3 * e); /* viele Lampen zusammen: weich begrenzt */ D[o] = h(F[o] * z); D[o + 1] = h(F[o + 1] * z); D[o + 2] = h(e * z); D[o + 3] = h(F[o + 3] / e); }
    this.t.needsUpdate = true; const u = this.u; u[0] = x0 + W / 2; u[1] = z0 + W / 2; u[2] = 1 / W; u[4] = y0;
  },
  // Leuchtpunkte der Lampen in der Ferne, dort sind die Masten selbst nicht mehr gezeichnet
  _punkte(ctx) {
    const v = []; for (const a of this.M.values()) for (let i = 0; i < a.length; i += 8) if (a[i + 3]) v.push(a[i], a[i + 1] + a[i + 3], a[i + 2]);
    if (!this.P) { this.P = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, h: { value: 700 } }, vertexShader: 'uniform float h,k; varying float a; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); float d=-p.z,s=h*.42/d; a=k*smoothstep(45.,140.,d)*exp(-d*.0011)*min(1.,s/2.2+.25); gl_PointSize=max(s,2.2); p.xyz*=1.-.5/max(d,1.); gl_Position=projectionMatrix*p; }', fragmentShader: 'varying float a; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(1.,.80,.55)*a*3.*pow(max(0.,1.-r),1.5),0.); }' })); this.P.frustumCulled = false; this.P.name = 'lampenferne'; ctx.scene.add(this.P); }
    this.P.geometry.dispose(); this.P.geometry = new THREE.BufferGeometry(); this.P.geometry.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  } };
// Himmelssicht: Höhen von oben zeichnen, daraus je Punkt den Himmelsanteil in 1, 9 und 17 m Höhe rechnen (Alpha: Bodenhöhe)
export class Himmelssicht {
  constructor(r, scene, city, mods) {
    Object.assign(this, { r, scene, city, mods }); const W = this.W = 320, T = () => new THREE.WebGLRenderTarget(512, 512, { format: THREE.RedFormat, type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.h = T(); this.b = T(); this.c = new THREE.OrthographicCamera(-W / 2, W / 2, W / 2, -W / 2, 1, 900); this.c.up.set(0, 0, -1); this.leer = new THREE.Camera(); this.alt = new THREE.Color();
    this.m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying float y; void main(){ vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p; y=p.y; gl_Position=projectionMatrix*viewMatrix*p; }', fragmentShader: 'varying float y; void main(){ gl_FragColor=vec4(y,0.,0.,1.); }' });
    const q = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: this.h.texture }, b: { value: this.b.texture }, W: { value: W } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 v; uniform sampler2D t,b; uniform float W; void main(){ vec2 w=vec2(v.x,1.-v.y); float y0=texture2D(b,w).r; vec3 H=y0+vec3(1.,9.,17.),s=vec3(0.); for(int i=0;i<16;i++){ float a=(float(i)+.5)*.392699; vec2 d=vec2(cos(a),sin(a)); vec3 m=vec3(0.); float l=1.2; for(int k=0;k<11;k++){ m=max(m,(texture2D(t,w+d*l/W).r-H)/l); l*=1.42; } s+=1./(1.+m*m); } gl_FragColor=vec4(s/16.,y0); }` });
    this.s = new THREE.Scene(); const f = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), q); f.frustumCulled = false; this.s.add(f); this.n = -1;
  }
  // neu rechnen nach 40 m Fahrt oder wenn Kacheln dazukamen
  folge(p, y) {
    const n = this.city.live.size, S = FERNE.sv; if (n === this.n && Math.hypot(p.x - S[0], p.z - S[1]) < 40) return; const jetzt = performance.now(); if (jetzt - (this.zt ?? -1e9) < 1500 && Math.hypot(p.x - S[0], p.z - S[1]) < 90) return; this.zt = jetzt; this.n = n; const e = this.W / 512, x = Math.round(p.x / e) * e, z = Math.round(p.z / e) * e, r = this.r, c = this.c, M = this.city, sc = this.scene; c.position.set(x, y + 400, z); c.lookAt(x, y, z); c.updateMatrixWorld();
    const land = new Set(); this.mods.land?.group?.traverse?.(o => land.add(o)); M.sicht.stelle(null); const all = []; sc.traverseVisible(o => { if (o.isMesh || o.isPoints || o.isLine) all.push(o, o.layers.mask); });
    const o = r.getRenderTarget(), au = r.shadowMap.autoUpdate, ba = r.getClearAlpha(); r.getClearColor(this.alt); r.shadowMap.autoUpdate = false; sc.overrideMaterial = this.m; r.setClearColor(0, 1);
    for (const [t, nur] of [[this.b, true], [this.h, false]]) { for (let i = 0; i < all.length; i += 2) { const q = all[i]; if (!(q.material === M.mGround || !nur && (q.material === M.mBuild || q.material.wieBau || land.has(q)))) q.layers.mask = 0; } r.setRenderTarget(t); r.clear(); r.render(sc, c); for (let i = 0; i < all.length; i += 2) all[i].layers.mask = all[i + 1]; }
    sc.overrideMaterial = null; r.setRenderTarget(FERNE.rt); r.render(this.s, this.leer); r.setRenderTarget(o); r.setClearColor(this.alt, ba); r.shadowMap.autoUpdate = au; S[0] = x; S[1] = z; S[2] = 1 / this.W;
  }
}
/* Paket taglicht */
/* Paket alterung */
/* Paket laternenlicht */
// paket glanz
/* Paket lichtstimmung */
