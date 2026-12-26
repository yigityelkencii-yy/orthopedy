/* Kırma aletleri: çekicin yanında şimşek (yildirim) ve el bombası (patlama). Seçim ana sayfadaki #hizli düğmelerinde (js/arac.js).
   Yalnız vuruşun görünüşü değişir; kırık türleri, metinler ve tip gösterimleri aynıdır. Kurulum ilk seçimde yapılır, kullanmayana yük olmaz.
   Parlama tek seferdir ve yalnız vuruş çevresindedir (ışığa duyarlılık); hareket azaltma açıksa hiç oynamaz. */
'use strict';
const ALET_AD={cekic:'Çekiç',yildirim:'Şimşek',patlama:'El bombası'};
let efk=null;
/* parçacıklar: tek çizimde ateş, duman, kıvılcım, halka ve parlama. Birim: kamera uzaklığı; zaman: saniye.
   Renk önceden alfa ile çarpılmıştır; hiçbir kanal alfayı aşmaz, saydam tuvalin arkasındaki sayfayla her tarayıcıda aynı karışır */
const EFK_V=`
attribute vec3 o,v; attribute vec4 s,z; uniform float T; varying vec2 vU; varying vec4 vZ; varying float vY;
void main(){ float t=T-s.z, y=t/s.w; vU=position.xy; vZ=z; vY=y;
  if(y<0.||y>=1.){ gl_Position=vec4(2.,2.,2.,1.); return; }
  float sur=z.x<.5?3.2:4.6; vec3 p=o+v*(1.-exp(-sur*t))/sur; p.y+=z.x<.5?-.32*t*t:z.x<1.5?.05*t*t:0.;
  vec4 m=modelViewMatrix*vec4(p,1.); float b=length(modelViewMatrix[0].xyz), r=mix(s.x,s.y,1.-pow(1.-y,3.))*b; vec2 q;
  if(z.x<.5){ vec3 h=(modelViewMatrix*vec4(v*exp(-sur*t)-vec3(0.,.64*t,0.),0.)).xyz; vec2 e=normalize(h.xy+vec2(1e-6,0.)); float u=length(h.xy)/b; q=e*position.x*r*(1.+u*16.)+vec2(-e.y,e.x)*position.y*r; }
  else { float a=z.y+z.w*y, c=cos(a), d=sin(a); q=mat2(c,d,-d,c)*position.xy*r; }
  m.xy+=q; gl_Position=projectionMatrix*m; }`;
const EFK_F=`
precision highp float; varying vec2 vU; varying vec4 vZ; varying float vY; uniform vec3 R;
float h2(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float f2(vec2 p){ return .55*n2(p)+.3*n2(p*2.1+7.)+.15*n2(p*4.3+3.); }
void main(){ float d=length(vU), y=vY; if(d>=1.) discard; vec4 c;
  if(vZ.x<.5){ float k=(1.-d)*(1.-d)*(1.-y); c=vec4(mix(R,vec3(1.),k)*k*2.2,0.); }
  else if(vZ.x<2.5){ bool ates=vZ.x<1.5; float n=f2(vU*2.1+vZ.z*37.), g=smoothstep(1.,.25,d+(n-.5)*1.1), er=smoothstep(y*1.15-.32,y*1.15+.05,n), a=g*er;
    float isi=ates?clamp(1.25-y*2.3-d*.55+(n-.5)*.9,0.,1.):0.; vec3 at=mix(vec3(.62,.09,.02),vec3(1.,.47,.08),smoothstep(.05,.45,isi)); at=mix(at,vec3(1.,.93,.66),smoothstep(.45,.95,isi));
    vec3 du=mix(vec3(.10,.10,.11),vec3(.34,.34,.34),n)*(.75+.45*vU.y*.5); float k=smoothstep(0.,.14,isi), op=ates?a*mix(.62*(1.-y),.8,k):a*.42*(1.-y)*smoothstep(0.,.12,y); c=vec4(mix(du,at*1.15,k)*op,op*mix(1.,.45,k)); }
  else if(vZ.x<3.5){ float w=mix(.16,.03,y), k=smoothstep(w,0.,abs(d-.94+w))*(1.-y)*(1.-y); c=vec4(R*k*.8,0.); }
  else { float k=pow(1.-d,2.4)*(1.-y)*(1.-y); c=vec4(mix(R,vec3(1.),k*.8)*k*1.25,0.); }
  c.rgb=min(c.rgb,vec3(1.)); c.a=clamp(max(c.a,max(c.r,max(c.g,c.b))),0.,1.); gl_FragColor=c; }`;
/* yıldırım kolu: beyaz çekirdek, mor-mavi hale. u.x kol boyunca, u.y enine */
const KOL_V='attribute vec2 u; attribute float g; varying vec2 vU; varying float vG; void main(){ vU=u; vG=g; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const KOL_F=`precision highp float; varying vec2 vU; varying float vG; uniform float P,G;
void main(){ if(vU.x>P) discard; float d=abs(vU.y), hale=pow(1.-d,2.6), oz=smoothstep(.17,.05,d), uc=smoothstep(.10,0.,P-vU.x)*step(P,.999);
  vec3 c=vec3(.42,.50,1.)*hale*.75+vec3(.94,.97,1.)*oz+vec3(.6,.7,1.)*hale*uc; c=min(c*vG*G,vec3(1.)); gl_FragColor=vec4(c,max(c.r,max(c.g,c.b))); }`;
const KOL_N=30, KOL_UST=7, efkRnd=()=>Math.random()*2-1;
function efkKur(){
  if(efk) return efk;
  const ortak={transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,toneMapped:false};
  const N=130, pg=new THREE.InstancedBufferGeometry(); pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)); pg.setIndex([0,1,2,0,2,3]);
  [['o',3],['v',3],['s',4],['z',4]].forEach(([ad,n])=>pg.setAttribute(ad,new THREE.InstancedBufferAttribute(new Float32Array(N*n),n))); pg.instanceCount=0;
  const pm=new THREE.Mesh(pg,new THREE.ShaderMaterial({...ortak,vertexShader:EFK_V,fragmentShader:EFK_F,uniforms:{T:{value:0},R:{value:new THREE.Vector3()}}})); pm.frustumCulled=false; pm.renderOrder=9;
  const kv=KOL_UST*(KOL_N+1)*2, kg=new THREE.BufferGeometry(), ix=[]; kg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(kv*3),3)); kg.setAttribute('u',new THREE.BufferAttribute(new Float32Array(kv*2),2)); kg.setAttribute('g',new THREE.BufferAttribute(new Float32Array(kv),1));
  for(let k=0;k<KOL_UST;k++) for(let i=0;i<KOL_N;i++){ const a=(k*(KOL_N+1)+i)*2; ix.push(a,a+1,a+2,a+1,a+3,a+2); } kg.setIndex(ix);
  const km=new THREE.Mesh(kg,new THREE.ShaderMaterial({...ortak,vertexShader:KOL_V,fragmentShader:KOL_F,uniforms:{P:{value:0},G:{value:0}}})); km.frustumCulled=false; km.renderOrder=8;
  /* bomba: dökme gövde, pirinç ağız, fitil */
  const govde=new THREE.MeshStandardMaterial({color:hx(0x23292d),metalness:.25,roughness:.34}), pirinc=new THREE.MeshStandardMaterial({color:hx(0xb98a3c),metalness:.35,roughness:.4}), ip=new THREE.MeshStandardMaterial({color:hx(0xd9c8a0),roughness:.9});
  const yol=new THREE.CatmullRomCurve3([[0,1.1,0],[.04,1.4,0],[.24,1.62,.05],[.46,1.58,.02]].map(p=>new THREE.Vector3(...p))), top=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),govde), agiz=new THREE.Mesh(new THREE.CylinderGeometry(.3,.34,.24,28),pirinc), fitil=new THREE.Mesh(new THREE.TubeGeometry(yol,20,.055,8),ip);
  agiz.position.y=1.04; const bomba=new THREE.Group(); bomba.add(top,agiz,fitil); bomba.children.forEach(m=>m.castShadow=true); bomba.rotation.z=-.32;
  const g=new THREE.Group(); g.add(pm,km,bomba); g.visible=km.visible=bomba.visible=false; root.add(g); efk={g,pm,km,bomba,govde,fitil,yol,n:0,N,ses:[],isik:null};
  try{ renderer.compile(scene,camera); }catch(e){} return efk;
}
const efkSil=()=>{ efk.n=0; efk.pm.geometry.instanceCount=0; };
/* tur: 0 kıvılcım, 1 ateş, 2 duman, 3 halka, 4 parlama. r0→r1 yarıçap, t0 başlangıç, sur süre */
function efkEkle(tur,o,v,r0,r1,t0,sur,don){
  const i=efk.n; if(i>=efk.N) return; const a=efk.pm.geometry.attributes; a.o.setXYZ(i,o.x,o.y,o.z); a.v.setXYZ(i,v.x,v.y,v.z); a.s.setXYZW(i,r0,r1,t0,sur); a.z.setXYZW(i,tur,Math.random()*6.28,Math.random(),don||0);
  [a.o,a.v,a.s,a.z].forEach(x=>x.needsUpdate=true); efk.n=efk.pm.geometry.instanceCount=i+1;
}
/* bakışa dönük eksenler; grup vuruş noktasında, birim kamera uzaklığı */
function efkYer(s,bak){
  efkKur(); const F=bak.clone().normalize(), X=new THREE.Vector3(0,1,0).cross(F); if(X.lengthSq()<1e-6) X.set(1,0,0); X.normalize(); s.F=F; s.X=X; s.U=F.clone().cross(X);
  efk.g.position.copy(s.point); efk.g.scale.setScalar(s.dist); efk.g.visible=true; efkSil(); efk.pm.material.uniforms.T.value=0; efk.isik=efk.isik||{g:dolgu.intensity,c:dolgu.color.clone()};
}
/* kısa aydınlanma: yeni ışık eklenmez (bütün gölgelendiriciler yeniden derlenirdi), dolgu ışığı bir an güçlenir */
function efkIsik(renk,k){ dolgu.color.copy(efk.isik.c).lerp(renk,Math.min(1,k)); dolgu.intensity=efk.isik.g+k*1.1; }
function efkKor(renk,k){ if(fx&&!fx.tk) fx.mat.emissive.copy(renk).multiplyScalar(k); }
function efkGizle(){
  if(!efk) return; efk.g.visible=efk.km.visible=efk.bomba.visible=false; efkSil(); if(efk.isik){ dolgu.intensity=efk.isik.g; dolgu.color.copy(efk.isik.c); efk.isik=null; } if(fx&&!fx.tk) fx.mat.emissive.setRGB(0,0,0);
  efk.ses.forEach(x=>{ try{ x.stop(); }catch(e){} }); efk.ses=[];
}
/* gürültüden ses: süzgeç f0'dan f1'e iner, ses c üssüyle söner */
function efkSes(sur,tip,f0,f1,kaz,c){
  if(!sound||!actx) return null; try{ const sr=actx.sampleRate, n=Math.floor(sr*sur), b=actx.createBuffer(1,n,sr), d=b.getChannelData(0), t0=actx.currentTime; for(let i=0;i<n;i++) d[i]=efkRnd()*Math.pow(1-i/n,c)*Math.min(1,i/(sr*.004));
    const k=actx.createBufferSource(), f=actx.createBiquadFilter(), g=actx.createGain(); k.buffer=b; f.type=tip; f.frequency.setValueAtTime(f0,t0); f.frequency.exponentialRampToValueAtTime(f1,t0+sur); g.gain.value=kaz; k.connect(f); f.connect(g); g.connect(actx.destination); k.start(); return k; }catch(e){ return null; }
}
function efkTok(f0,f1,sur,kaz){ if(!sound||!actx) return; try{ const o=actx.createOscillator(), g=actx.createGain(), t0=actx.currentTime; o.frequency.setValueAtTime(f0,t0); o.frequency.exponentialRampToValueAtTime(f1,t0+sur); g.gain.setValueAtTime(kaz,t0); g.gain.exponentialRampToValueAtTime(.001,t0+sur); o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0+sur+.02); }catch(e){} }

/* kırıklı çizgi: orta nokta kaydırma; her kol bakışa dönük bir şerittir */
function kolYaz(k,a,b,sap,en,g0,g1,u0,u1,F){
  const P=[]; for(let i=0;i<=KOL_N;i++) P.push(a.clone().lerp(b,i/KOL_N)); const yon=b.clone().sub(a), Y=yon.clone().cross(F).normalize();
  let kay=new Float32Array(KOL_N+1); for(let ad=16,s=sap*yon.length();ad>=1;ad>>=1,s*=.56){ const d=[]; for(let i=0;i<=Math.ceil(KOL_N/ad)+1;i++) d.push(efkRnd()*s); for(let i=0;i<=KOL_N;i++){ const j=Math.floor(i/ad), t=i/ad-j; kay[i]+=d[j]+(d[j+1]-d[j])*t; } }
  const uc0=kay[0], uc1=kay[KOL_N]; for(let i=0;i<=KOL_N;i++) P[i].addScaledVector(Y,kay[i]-uc0-(uc1-uc0)*i/KOL_N);
  const at=efk.km.geometry.attributes, bas=k*(KOL_N+1)*2, t=new THREE.Vector3();
  for(let i=0;i<=KOL_N;i++){ t.copy(P[Math.min(KOL_N,i+1)]).sub(P[Math.max(0,i-1)]).cross(F).normalize(); const x=i/KOL_N, w=en*(g0===g1?1:1-.75*x); [-1,1].forEach((q,j)=>{ const n=bas+i*2+j; at.position.setXYZ(n,P[i].x+t.x*w*q,P[i].y+t.y*w*q,P[i].z+t.z*w*q); at.u.setXY(n,u0+(u1-u0)*x,q); at.g.setX(n,g0+(g1-g0)*x); }); }
  return P;
}
function simsekKur(s){ // ana kol yukarıdan ve öndeki boşluktan gelir; öbür kemiklerin içinden geçmez
  const {F,X,U}=s, ust=U.clone().multiplyScalar(.36).addScaledVector(X,s.yan).addScaledVector(F,.12), P=kolYaz(0,ust,new THREE.Vector3(),.10,.013,1,1,0,1,F);
  for(let k=1;k<KOL_UST;k++){ const i=Math.floor(5+Math.random()*(KOL_N-9)), a=P[i], L=.05+Math.random()*.09, yo=X.clone().multiplyScalar((k%2?1:-1)*(.5+Math.random()*.6)).addScaledVector(U,-.75).normalize(); kolYaz(k,a,a.clone().addScaledVector(yo,L),.16,.0065,.75,0,i/KOL_N,Math.min(1.2,i/KOL_N+L*2.2),F); }
  const at=efk.km.geometry.attributes; at.position.needsUpdate=at.u.needsUpdate=at.g.needsUpdate=true;
}
const SIFIR=new THREE.Vector3(), MAVI=hx(0x9db4ff), KIZIL=hx(0xff8a2a);
ALET.yildirim={vur:330,son:1250,sars:.011,sarsSure:220,hazirla:efkKur,gizle:efkGizle,
  kur(s,bak){ efkYer(s,bak); s.yan=efkRnd()*.16; efk.pm.material.uniforms.R.value.set(.50,.62,1.); simsekKur(s); efk.km.visible=true; efk.km.material.uniforms.G.value=0;
    efkEkle(4,SIFIR,SIFIR,.004,.04,0,.6); for(let i=0;i<10;i++){ const a=Math.random()*6.28, y=s.X.clone().multiplyScalar(Math.cos(a)).addScaledVector(s.U,Math.sin(a)); efkEkle(0,y.clone().multiplyScalar(.03),y.multiplyScalar(-.1),.0012,.0004,Math.random()*.16,.16); } },
  ciz(s,t){ const u=efk.km.material.uniforms; efk.pm.material.uniforms.T.value=t/1000; const v=t-this.vur;
    if(v<0){ const p=Math.max(0,(t-90)/(this.vur-90)); u.P.value=p*p; u.G.value=.34; return; }
    if(!s.yeni&&v>90){ s.yeni=1; simsekKur(s); }   // aynı parlama içinde kol yer değiştirir
    u.P.value=2; const k=Math.pow(Math.max(0,1-v/430),1.6); u.G.value=k*1.15; efk.km.visible=k>0; efkIsik(MAVI,k); efkKor(MAVI,.22*Math.pow(Math.max(0,1-v/850),2)); },
  patlat(s){ const t=this.vur/1000; efkEkle(4,SIFIR,SIFIR,.075,.10,t,.32); efkEkle(3,SIFIR,SIFIR,.01,.075,t,.34);
    for(let i=0;i<34;i++) efkEkle(0,SIFIR,s.F.clone().multiplyScalar(.5).add(new THREE.Vector3(efkRnd(),efkRnd()+.35,efkRnd())).normalize().multiplyScalar(.12+Math.random()*.4),.0019,.0007,t,.25+Math.random()*.5);
    for(let i=0;i<5;i++) efkEkle(2,new THREE.Vector3(efkRnd()*.008,efkRnd()*.008,0),new THREE.Vector3(efkRnd()*.02,.06+Math.random()*.05,efkRnd()*.02),.010,.036,t+.16+i*.06,.6,efkRnd()); },
  ses(){ efkSes(.16,'highpass',2600,900,.42,3); efkSes(1.5,'lowpass',900,70,.62,2.4); efkTok(95,38,.5,.3); }};
ALET.patlama={vur:820,son:2150,sars:.021,sarsSure:420,tur:'comm',sav:1.05,kirinti:80,hazirla:efkKur,gizle:efkGizle,
  kur(s,bak){ efkYer(s,bak); const b=efk.bomba, R=.021; efk.pm.material.uniforms.R.value.set(1.,.62,.24); b.position.copy(s.F).multiplyScalar(R*1.02); b.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(s.X,s.U,s.F)); b.rotateZ(-.32); b.updateMatrix(); b.scale.setScalar(1e-4); b.visible=true; s.R=R; efk.govde.emissive.setRGB(0,0,0); efk.fitil.geometry.setDrawRange(0,Infinity); },
  ciz(s,t){ efk.pm.material.uniforms.T.value=t/1000; const v=t-this.vur, b=efk.bomba;
    if(v>=0){ b.visible=false; const k=Math.pow(Math.max(0,1-v/520),1.8); efkIsik(KIZIL,k*1.2); efkKor(KIZIL,.32*Math.pow(Math.max(0,1-v/1100),2)); return; }
    if(!s.fitil){ s.fitil=1; const h=efkSes((this.vur-t)/1000,'highpass',4200,5200,.10,.05); if(h) efk.ses.push(h); }
    const g=Math.min(1,t/220), q=g-1, y=1+2.7*q*q*q+1.7*q*q, p=Math.max(0,(t-180)/(this.vur-180)), sis=Math.max(0,(t-this.vur+170)/170);   // yaylanarak gelir, son anda şişer
    b.scale.setScalar(Math.max(1e-4,s.R*y*(1+.16*sis*sis))); efk.govde.emissive.copy(KIZIL).multiplyScalar(.55*sis*sis);
    const top=efk.fitil.geometry.index.count, kalan=1-p*.92; efk.fitil.geometry.setDrawRange(0,Math.ceil(top*kalan/48)*48);
    if(t>(s.kiv||0)&&g>=1&&efk.n<40){ s.kiv=t+42; const u=efk.yol.getPoint(kalan).multiply(b.scale).applyQuaternion(b.quaternion).add(b.position), T0=t/1000; if(!s.uc) s.uc=0; efkEkle(4,u,SIFIR,.009,.006,T0,.12); for(let i=0;i<2;i++) efkEkle(0,u,new THREE.Vector3(efkRnd(),Math.random()+.2,efkRnd()).multiplyScalar(.09),.0011,.0004,T0,.2+Math.random()*.15); } },
  patlat(s){ efkSil(); const t=this.vur/1000, yo=()=>{ const v=new THREE.Vector3(efkRnd(),efkRnd(),efkRnd()).normalize(); return v.addScaledVector(s.F,.35); };
    for(let i=0;i<9;i++){ const v=yo(); v.y+=.5; efkEkle(2,v.clone().multiplyScalar(.012),v.multiplyScalar(.13+Math.random()*.1),.022,.062,t+.10+Math.random()*.12,.8+Math.random()*.35,efkRnd()); }
    for(let i=0;i<22;i++){ const v=yo(); efkEkle(1,v.clone().multiplyScalar(.010),v.multiplyScalar(.06+Math.random()*.24),.016+Math.random()*.01,.036+Math.random()*.026,t+Math.random()*.05,.5+Math.random()*.45,efkRnd()*1.4); }
    efkEkle(4,SIFIR,SIFIR,.12,.15,t,.30); efkEkle(3,SIFIR,SIFIR,.02,.17,t,.42);
    for(let i=0;i<56;i++) efkEkle(0,SIFIR,yo().normalize().multiplyScalar(.2+Math.random()*.75),.0026,.0008,t,.35+Math.random()*.75); },
  ses(){ efkSes(.9,'lowpass',2400,60,.75,2.6); efkSes(.12,'bandpass',1500,700,.4,3); efkTok(120,28,.6,.55); }};
