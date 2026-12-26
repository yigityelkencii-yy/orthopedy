/* Yumuşak doku yüzeyleri. Her bağ, tendon ve kas; lif yönünde (t: başlangıç → sonlanma) ve enine (s) örneklenmiş
   iki yüzlü bir ızgaradır. Sağlam görünüm, kısmi yırtık, kopma ve retraksiyon aynı ızgaradan çizilir. */
'use strict';
const COL={bag:0xddd0b4,menisk:0xd3cdb9,tendon:0xe4d9c2,kas:0xe6dcc6};
/* yaralanma tiplerinde bağ ve menisküs açık mavi kalır: krem renk kemik üstünde seçilmiyor */
const COL_TIP={bag:0x9cc3d8,menisk:0x9fd3cb};
/* lif sıklığı ve kabartısı */
const LIF_AYAR={bag:[.062,.55],menisk:[.04,.28],tendon:[.05,.5],kas:[.034,.75],sinir:[.09,.22]};

/* ---------- malzeme: lif demetleri (js/yuzey.js dokusu; x enine, y boyuna mm) + kas–tendon geçişi + lif boyunca parlama + seçimde kenar ışığı ---------- */
function dokuShader(sh){
  const a=LIF_AYAR[this.userData.tur]||LIF_AYAR.bag;
  sh.uniforms.uVR={value:VURGU}; sh.uniforms.uSec=this.userData.uSec; sh.uniforms.uLif=YUZEY.lif; sh.uniforms.uIsik=YUZEY.isik; sh.uniforms.uLa={value:new THREE.Vector2(...a)};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 lif;attribute vec2 lifYan;varying vec3 vLif;varying vec2 vYan;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLif=lif;vYan=lifYan;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLif;varying vec2 vYan;uniform vec3 uVR,uIsik;uniform float uSec;uniform vec2 uLa;uniform sampler2D uLif;')
   .replace('#include <color_fragment>',`
    vec2 lu=vec2(vLif.x,vLif.y*.16)*uLa.x; vec4 lx=texture2D(uLif,lu), ly=${HAFIF?'lx':'texture2D(uLif,lu*vec2(.31,.4)+.23)'}; vec3 lT_=vec3(0.);
    /* yan yüzde enine ölçü yüzeyde ilerlemez, demetler ağaç halkası gibi açılır: orada demet yelpaze düzlemine dik ölçüden okunur */
    float yan=smoothstep(.13,.45,vYan.y), ex=(lx.x-.5)*1.5+(ly.x-.5)*.8, ey=0.; if(yan>0.){ vec2 lv=vec2(vYan.x,vLif.y*.16)*uLa.x+.41; vec4 lz=texture2D(uLif,lv), lw=${HAFIF?'lz':'texture2D(uLif,lv*vec2(.31,.4)+.23)'}; ey=(lz.x-.5)*1.5+(lw.x-.5)*.8; lx=mix(lx,lz,yan); ly=mix(ly,lw,yan); }
    float lkm=smoothstep(-3.,3.,vLif.z+(lx.z-.5)*22.+(ly.y-.5)*14.);
    vec3 kc=diffuseColor.rgb*(.78+.27*lx.y+.13*ly.y); kc=mix(kc,diffuseColor.rgb*vec3(.50,.36,.27),lx.w*.5); float pz=.40+.1*lx.y;
    if(lkm>.001){ vec3 et=mix(vec3(.062,.0045,.0035),vec3(.205,.019,.014),.5*lx.y+.5*ly.z); et=mix(et,vec3(.30,.10,.075),lx.w*.40+smoothstep(.72,.98,lx.y)*.14); et*=.84+.3*ly.y; kc=mix(kc,et,lkm); pz=mix(pz,.44+.12*lx.y,lkm); }
    diffuseColor.rgb=kc*vColor;
    float egm=uLa.y*(1.-smoothstep(.9,3.2,fwidth(mix(vLif.x,vYan.x,step(.5,yan)))*uLa.x*26.));`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=pz;')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    { vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition); bool ya=yan>.5; vec2 s0=dFdx(vLif.xy),s1=dFdy(vLif.xy),h2=vec2(dFdx(vYan.x),dFdy(vYan.x)); vec2 x2=vec2(s0.x,s1.x); if(ya){ s0.x=h2.x; s1.x=h2.y; } vec3 dS=q0*s1.y-q1*s0.y, dT=q1*s0.x-q0*s1.x; float yn=sign(s0.x*s1.y-s1.x*s0.y); dS*=yn; dT*=yn; dS-=dot(dS,normal)*normal; dT-=dot(dT,normal)*normal; float dl=length(dS); lT_=normalize(dT+1e-9); if(dl>1e-9){ vec3 k1=dS/dl; float e1=ya?ey*yan:ex*(1.-yan), e2=ya?ex*(1.-yan):ey*yan; vec2 o2=ya?x2:h2; vec3 yo=q0*o2.x+q1*o2.y; e1+=e2*(dot(k1,yo)<0.?-1.:1.); normal=normalize(normal-k1*e1*egm); } }`)
   .replace('#include <aomap_fragment>','{ float so=opacity*opacity*mix(1.,.45,lkm); reflectedLight.indirectSpecular*=so; reflectedLight.directSpecular*=mix(so,1.,.4*opacity); }')   // et ve saydam yüzey kas: yansıma alttaki dokuyu soldurmaz
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    ${HAFIF?'':`{ vec3 V=normalize(vViewPosition),Y=normalize(uIsik+V); float th=dot(lT_,Y), sn=sqrt(max(0.,1.-th*th)), yz=clamp(dot(normal,uIsik)*1.4+.1,0.,1.); totalEmissiveRadiance+=mix(vec3(.20,.19,.165),vec3(.075,.034,.03),lkm)*vColor*(pow(sn,46.)*yz*.8+pow(sn,9.)*yz*.14)*(.55+.9*lx.y)*opacity*opacity; }`}
    totalEmissiveRadiance+=uVR*uSec*(.05+.95*pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.2));`);
}
function dokuMat(katman,renk){
  const m=new THREE.MeshStandardMaterial({color:hx(renk!=null?renk:COL[katman]),roughness:.46,metalness:0,vertexColors:true,side:THREE.DoubleSide});
  m.userData.uSec={value:0}; m.userData.tur=katman; m.onBeforeCompile=dokuShader; m.customProgramCacheKey=()=>'doku'+kipAd(); m.extensions={derivatives:true}; return m;
}

/* kas, sinir ve damar modeli: yüzlerce ağ aynı görünür. Aynı katman, saydamlık ve seçim durumundakiler tek malzemeyi paylaşır, böylece her çizimde ayarlar yeniden gönderilmez.
   Bu ağların malzemesi değiştirilmez, başkasıyla değiştirilir */
const ORTAK=new Map();
function ortakMat(katman,op,sec){ const k=katman+'|'+op+'|'+!!sec; let m=ORTAK.get(k); if(!m){ ORTAK.set(k,m=dokuMat(katman)); saydamlik(m,op); m.userData.uSec.value=sec?.4:0; } return m; }

/* ---------- ızgara: {nt,ns,U,A (üst ve alt yüz, m), L (lif boyu, mm), W (en, mm), tm (kas–tendon bileşkesi, s başına t)} ---------- */
function serit(pts,nrm,w,th,o){
  o=o||{}; const nt=pts.length, ns=o.ns||9, us=o.us||2.6, U=new Float32Array(nt*ns*3), A=new Float32Array(nt*ns*3), t=V3(0,0,0), n=V3(0,0,0), b=V3(0,0,0), q=V3(0,0,0); let L=0;
  for(let i=0;i<nt;i++){
    if(i) L+=pts[i].distanceTo(pts[i-1]); t.copy(pts[Math.min(nt-1,i+1)]).sub(pts[Math.max(0,i-1)]).normalize(); n.copy(nrm[i]).addScaledVector(t,-nrm[i].dot(t)); if(n.lengthSq()<1e-8) n.set(0,1,0).addScaledVector(t,-t.y); n.normalize(); b.crossVectors(t,n).normalize();
    const uz=Math.min(i,nt-1-i)/(nt-1)/.045, yv=uz<1?.72+.28*Math.sqrt(1-(1-uz)*(1-uz)):1;       // uçlar yuvarlanır
    for(let j=0;j<ns;j++){ const c=-Math.cos(Math.PI*j/(ns-1)), h=th[i]/2*Math.pow(Math.max(0,1-Math.pow(Math.abs(c),us)),1/us)*(uz<1?yv*yv:1), k=(i*ns+j)*3; q.copy(pts[i]).addScaledVector(b,c*w[i]/2*yv);
      U[k]=q.x+n.x*h; U[k+1]=q.y+n.y*h; U[k+2]=q.z+n.z*h; A[k]=q.x-n.x*h; A[k+1]=q.y-n.y*h; A[k+2]=q.z-n.z*h; }
  }
  return {nt,ns,U,A,L:L*1000,W:Math.max(...w)*1000,tm:null};
}
function izgaraNokta(G,t,s,o){ // o[0..2] üst, o[3..5] alt
  const x=Math.max(0,Math.min(G.nt-1.0001,t*(G.nt-1))), y=Math.max(0,Math.min(G.ns-1.0001,s*(G.ns-1))), i=x|0, j=y|0, a=x-i, b=y-j, k=(i*G.ns+j)*3, k1=k+3, k2=k+G.ns*3, k3=k2+3, p=(1-a)*(1-b), q=(1-a)*b, r=a*(1-b), v=a*b;
  for(let e=0;e<3;e++){ o[e]=G.U[k+e]*p+G.U[k1+e]*q+G.U[k2+e]*r+G.U[k3+e]*v; o[e+3]=G.A[k+e]*p+G.A[k1+e]*q+G.A[k2+e]*r+G.A[k3+e]*v; } return o;
}
const bileske=(G,s)=>{ if(!G.tm) return -9; const y=Math.max(0,Math.min(G.tm.length-1.0001,s*(G.tm.length-1))), j=y|0; return G.tm[j]+(G.tm[j+1]-G.tm[j])*(y-j); };
/* o: t0,t1 (lif boyunca aralık), nt,ns (çözünürlük), sil(t,s) (yırtık hücre), derin(t,s) (kısmi kat, 0–1), boya(t,s) → [r,g,b] çarpanı, kay (bileşkenin mediale kayması, mm) */
function izgaraGeom(G,o){
  o=o||{}; const t0=o.t0||0, t1=o.t1==null?1:o.t1, nt=o.nt||Math.max(2,Math.ceil((t1-t0)*(G.nt-1))+1), ns=o.ns||G.ns, K=2*ns-2, P=[],C=[],F=[],I=[], b=[0,0,0,0,0,0], ak=[1,1,1];
  const ts=i=>t0+(t1-t0)*i/(nt-1), ss=j=>j/(ns-1), ek=(x,y,z,t,s,c)=>{ P.push(x,y,z); F.push(s*G.W,t*G.L,(bileske(G,s)-t)*G.L-(o.kay||0)); C.push(c[0],c[1],c[2]); return P.length/3-1; };
  const nokta=(t,s)=>{ izgaraNokta(G,t,s,b); const d=o.derin?o.derin(t,s):0; if(d) for(let e=0;e<3;e++) b[e]+=(b[e+3]-b[e])*d; };
  for(let i=0;i<nt;i++){ const t=ts(i);
    for(let j=0;j<ns;j++){ const s=ss(j); nokta(t,s); const c=o.boya?o.boya(t,s):ak; if(j===0||j===ns-1) ek((b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2,t,s,c); else ek(b[0],b[1],b[2],t,s,c); }
    for(let j=ns-2;j>0;j--){ const s=ss(j); nokta(t,s); ek(b[3],b[4],b[5],t,s,o.boya?o.boya(t,s):ak); } }
  const bos=(i,j)=>o.sil&&i>=0&&j>=0&&i<nt-1&&j<ns-1&&o.sil((ts(i)+ts(i+1))/2,(ss(j)+ss(j+1))/2), ust=(i,j)=>i*K+j, alt=(i,j)=>j===0||j===ns-1?i*K+j:i*K+K-j;
  const dort=(a,c,d,e)=>I.push(a,c,d,d,c,e);
  for(let i=0;i<nt-1;i++) for(let j=0;j<ns-1;j++){
    if(!bos(i,j)){ dort(ust(i,j),ust(i,j+1),ust(i+1,j),ust(i+1,j+1)); dort(alt(i,j),alt(i+1,j),alt(i,j+1),alt(i+1,j+1)); continue; }
    [[i-1,j,i,j,i,j+1],[i+1,j,i+1,j,i+1,j+1],[i,j-1,i,j,i+1,j],[i,j+1,i,j+1,i+1,j+1]].forEach(([ki,kj,a,c,d,e])=>{ if(ki<0||kj<0||ki>=nt-1||kj>=ns-1||bos(ki,kj)) return; // kesik kenar duvarı
      const kan=[.62,.16,.13], v=[ust(a,c),ust(d,e),alt(a,c),alt(d,e)].map(x=>ek(P[x*3],P[x*3+1],P[x*3+2],ts(a),ss(c),kan)); dort(v[0],v[1],v[2],v[3]); });
  }
  [0,nt-1].forEach((i,son)=>{ const v=[]; for(let j=0;j<ns;j++) v.push([ust(i,j),alt(i,j)].map(x=>ek(P[x*3],P[x*3+1],P[x*3+2],ts(i),ss(j),[C[x*3],C[x*3+1],C[x*3+2]]))); for(let j=0;j<ns-1;j++) if(!bos(son?nt-2:0,j)){ if(son) dort(v[j][0],v[j+1][0],v[j][1],v[j+1][1]); else dort(v[j][0],v[j][1],v[j+1][0],v[j+1][1]); } });
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setAttribute('lif',new THREE.Float32BufferAttribute(F,3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
/* kemik yüzeyinde en yakın nokta ve normali (köşe, kenar ortası ve üçgen merkezlerinden, 3 mm'lik hücrelerle) */
function yuzeyArama(ms){
  const P=[],N=[],Q=[], h=.003, kt=[1e9,1e9,1e9,-1e9,-1e9,-1e9], ek=(x,y,z,a,b,c)=>{ const l=Math.hypot(a,b,c)||1, q=[Math.floor(x/h),Math.floor(y/h),Math.floor(z/h)]; P.push(x,y,z); N.push(a/l,b/l,c/l); Q.push(q[0],q[1],q[2]); for(let e=0;e<3;e++){ if(q[e]<kt[e]) kt[e]=q[e]; if(q[e]>kt[e+3]) kt[e+3]=q[e]; } };
  ms.filter(Boolean).forEach(m=>{ const g=m.userData.kabaG||m.geometry, p=g.attributes.position, n=g.attributes.normal, I=g.index.array, v=i=>{ const x=n.getX(i),y=n.getY(i),z=n.getZ(i),l=Math.hypot(x,y,z)||1; return [p.getX(i),p.getY(i),p.getZ(i),x/l,y/l,z/l]; }, K=[]; for(let i=0;i<p.count;i++){ const k=v(i); K.push(k); ek(k[0],k[1],k[2],k[3],k[4],k[5]); }
    const ort=(a,b,c)=>c?ek((a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3,(a[3]+b[3]+c[3])/3,(a[4]+b[4]+c[4])/3,(a[5]+b[5]+c[5])/3):ek((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,(a[3]+b[3])/2,(a[4]+b[4])/2,(a[5]+b[5])/2); for(let i=0;i<I.length;i+=3){ const a=K[I[i]],b=K[I[i+1]],c=K[I[i+2]]; ort(a,b,c); if(I[i]<I[i+1]) ort(a,b); if(I[i+1]<I[i+2]) ort(b,c); if(I[i+2]<I[i]) ort(c,a); } });
  /* hücre h'nin noktaları L[bas[h]] … L[bas[h+1]-1], ekleniş sırasıyla */
  const [X0,Y0,Z0]=kt, nx=Math.max(0,kt[3]-X0+1), ny=Math.max(0,kt[4]-Y0+1), nz=Math.max(0,kt[5]-Z0+1), n=P.length/3, bas=new Int32Array(nx*ny*nz+2), L=new Int32Array(n), hc=i=>((Q[i*3]-X0)*ny+Q[i*3+1]-Y0)*nz+Q[i*3+2]-Z0, p=Float64Array.from(P);
  for(let i=0;i<n;i++) bas[hc(i)+2]++; for(let i=2;i<bas.length;i++) bas[i]+=bas[i-1]; for(let i=0;i<n;i++) L[bas[hc(i)+1]++]=i;
  return (x,y,z)=>{ const a=Math.floor(x/h)-X0,b=Math.floor(y/h)-Y0,c=Math.floor(z/h)-Z0; let en=-1,d=1e9;
    for(let r=0;r<7;r++){
      for(let i=-r;i<=r;i++){ const hx=a+i; if(hx<0||hx>=nx) continue; for(let j=-r;j<=r;j++){ const hy=b+j; if(hy<0||hy>=ny) continue; const t=(hx*ny+hy)*nz;
        for(let k=-r, ad=i===r||i===-r||j===r||j===-r?1:2*r;k<=r;k+=ad){ const hz=c+k; if(hz<0||hz>=nz) continue; for(let q=bas[t+hz],s=bas[t+hz+1];q<s;q++){ const e=L[q], u=p[e*3]-x,v=p[e*3+1]-y,w=p[e*3+2]-z, m=u*u+v*v+w*w; if(m<d){ d=m; en=e; } } } } }
      if(en>=0&&Math.sqrt(d)<=r*h) break; }
    if(en<0) return null; const e=en*3; return {p:[P[e],P[e+1],P[e+2]],n:[N[e],N[e+1],N[e+2]],d:(x-P[e])*N[e]+(y-P[e+1])*N[e+1]+(z-P[e+2])*N[e+2],u:Math.sqrt(d)}; };
}
/* bandı yatağına oturt: tutunma yerinde (uc payı) kemiğe yapışır, arada kemiğin dışında gergin kalır */
function yatagaOtur(G,ara,uc,tur){
  const {nt,ns,U,A}=G, n3=nt*ns*3, M=new Float32Array(n3), Y=new Float32Array(nt*ns); for(let k=0;k<n3;k++) M[k]=(U[k]+A[k])/2; for(let i=0;i<nt*ns;i++) Y[i]=Math.hypot(U[i*3]-A[i*3],U[i*3+1]-A[i*3+1],U[i*3+2]-A[i*3+2])/2;
  for(let t=0;t<(tur||4);t++){
    for(let i=0;i<nt;i++){ const x=i/(nt-1), e=Math.max(0,1-Math.min(x,1-x)/uc), w=e*e*(3-2*e), hO=Y[i*ns+(ns>>1)];
      for(let j=0;j<ns;j++){ const k=(i*ns+j)*3, q=ara(M[k],M[k+1],M[k+2]); if(!q) continue; const dis=Math.max(0,hO+.0002-q.d), it=Math.max(-.004,Math.min(.004,dis*(1-w)+(hO*.6-q.d)*w*(q.u<.009?1:0))); for(let c=0;c<3;c++) M[k+c]+=q.n[c]*it; } }
    const S=M.slice(); for(let i=0;i<nt;i++) for(let j=0;j<ns;j++){ const k=(i*ns+j)*3, a=i&&i<nt-1, b=j&&j<ns-1; for(let c=0;c<3;c++){ let v=S[k+c]*2,g=2; if(a){ v+=S[k-ns*3+c]+S[k+ns*3+c]; g+=2; } if(b){ v+=S[k-3+c]+S[k+3+c]; g+=2; } M[k+c]=v/g; } }
  }
  for(let i=0;i<nt;i++) for(let j=0;j<ns;j++){ const k=i*ns+j, a1=(Math.min(nt-1,i+1)*ns+j)*3, a0=(Math.max(0,i-1)*ns+j)*3, b1=(i*ns+Math.min(ns-1,j+1))*3, b0=(i*ns+Math.max(0,j-1))*3, ax=M[a1]-M[a0],ay=M[a1+1]-M[a0+1],az=M[a1+2]-M[a0+2], bx=M[b1]-M[b0],by=M[b1+1]-M[b0+1],bz=M[b1+2]-M[b0+2], nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
    const l=Math.hypot(nx,ny,nz)||1, y=nx*(U[k*3]-A[k*3])+ny*(U[k*3+1]-A[k*3+1])+nz*(U[k*3+2]-A[k*3+2])<0?-1:1;
    for(let c=0;c<3;c++){ const h=(c===0?nx:c===1?ny:nz)/l*y*Y[k]; U[k*3+c]=M[k*3+c]+h; A[k*3+c]=M[k*3+c]-h; } }
  return G;
}
/* iki kemik kenarı arasında levha (interosseöz bağ gibi): lifler O[j] → I[j] */
function levha(O,I,th,yon){ const ns=O.length, nt=9, U=new Float32Array(nt*ns*3), A=new Float32Array(nt*ns*3); let L=0,W=0; O.forEach((o,j)=>{ L+=o.distanceTo(I[j])*1000/ns; if(j) W+=o.distanceTo(O[j-1])*1000; });
  for(let i=0;i<nt;i++) for(let j=0;j<ns;j++){ const p=O[j].clone().lerp(I[j],i/(nt-1)), h=j&&j<ns-1?th/2:0, k=(i*ns+j)*3; U[k]=p.x+yon.x*h; U[k+1]=p.y+yon.y*h; U[k+2]=p.z+yon.z*h; A[k]=p.x-yon.x*h; A[k+1]=p.y-yon.y*h; A[k+2]=p.z-yon.z*h; } return {nt,ns,U,A,L,W,tm:null}; }
/* iki ucu ayrı kemikle hareket eden bağ: her enine kesit iki kemiğin konumu ve dönmesi arasında katı kalarak taşınır */
function izgaraTasi(G,Mo,Mi){
  const {nt,ns,U,A}=G, V=THREE.Vector3, Q=THREE.Quaternion, p0=new V(),q0=new Q(),p1=new V(),q1=new Q(),s=new V(),c=new V(),a=new V(),b=new V(),v=new V(),q=new Q(), YU=new Float32Array(U.length), YA=new Float32Array(A.length); Mo.decompose(p0,q0,s); Mi.decompose(p1,q1,s);
  for(let i=0;i<nt;i++){ const x=i/(nt-1), w=x*x*(3-2*x), o=(i*ns+(ns>>1))*3; c.set((U[o]+A[o])/2,(U[o+1]+A[o+1])/2,(U[o+2]+A[o+2])/2); a.copy(c).applyMatrix4(Mo); b.copy(c).applyMatrix4(Mi); a.lerp(b,w); q.copy(q0).slerp(q1,w);
    for(let j=0;j<ns;j++){ const k=(i*ns+j)*3; [[U,YU],[A,YA]].forEach(([X,Y])=>{ v.set(X[k],X[k+1],X[k+2]).sub(c).applyQuaternion(q).add(a); Y[k]=v.x; Y[k+1]=v.y; Y[k+2]=v.z; }); } }
  return {...G,U:YU,A:YA};
}
const rastgele=s=>()=>(s=(s*16807)%2147483647)/2147483647;
/* kopuk uçtaki serbest lifler. uc: {t,s,yon (+1: sonlanmaya doğru uzanır)} */
function sacakGeom(G,uclar,rnd,boy){
  const P=[],C=[],F=[],I=[], a=[0,0,0,0,0,0], b=[0,0,0,0,0,0], H=5, R=5, d=V3(0,0,0), e1=V3(0,0,0), e2=V3(0,0,0), p=V3(0,0,0), sp=V3(0,0,0);
  uclar.forEach(u=>{ const dt=2.2/G.L, h=.15+.7*rnd(); izgaraNokta(G,u.t-u.yon*dt,u.s,a); izgaraNokta(G,u.t,u.s,b); const x=e=>a[e]+(a[e+3]-a[e])*h, y=e=>b[e]+(b[e+3]-b[e])*h; p.set(x(0),x(1),x(2)); d.set(y(0),y(1),y(2)).sub(p); if(d.lengthSq()<1e-12) return; d.normalize();
    e1.set(b[0]-b[3],b[1]-b[4],b[2]-b[5]); if(e1.lengthSq()<1e-12) e1.set(0,1,0); e1.addScaledVector(d,-e1.dot(d)).normalize(); e2.crossVectors(d,e1); const l=(boy||.0036)*(.4+.95*rnd())+.0022, r=.0004+.0004*rnd(); sp.set(0,0,0).addScaledVector(e1,(rnd()-.42)*.75).addScaledVector(e2,(rnd()-.5)*.75);
    const bas=P.length/3; for(let i=0;i<=H;i++){ const f=i/H, rr=r*(1-.9*f*f), qx=p.clone().addScaledVector(d,l*f).addScaledVector(sp,l*f*f*.75), kan=Math.max(0,f-.35)*1.3;
      for(let k=0;k<R;k++){ const w=k/R*Math.PI*2, n=e1.clone().multiplyScalar(Math.cos(w)).addScaledVector(e2,Math.sin(w)); P.push(qx.x+n.x*rr,qx.y+n.y*rr,qx.z+n.z*rr); C.push(1-.28*kan,1-.72*kan,1-.76*kan); F.push(u.s*G.W+k*.3,u.t*G.L+l*1000*f,-99); } }
    for(let i=0;i<H;i++) for(let k=0;k<R;k++){ const q=bas+i*R+k, w=bas+i*R+(k+1)%R; I.push(q,w,q+R,q+R,w,w+R); } });
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setAttribute('lif',new THREE.Float32BufferAttribute(F,3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}

/* iki geometriyi tek ağda topla (aynı öznitelikler) */
function birlestir(a,b){ const g=new THREE.BufferGeometry(), n=a.attributes.position.count; ['position','normal','color','lif'].forEach(k=>{ const x=a.attributes[k].array, y=b.attributes[k].array, z=new Float32Array(x.length+y.length); z.set(x); z.set(y,x.length); g.setAttribute(k,new THREE.BufferAttribute(z,3)); });
  g.setIndex([...a.index.array,...Array.from(b.index.array,i=>i+n)]); g.computeBoundingSphere(); a.dispose(); b.dispose(); return g; }
/* kopuk bağın iki ucu ayrı ağlar: her uç kendi kemiğiyle hareket eder. t: kopma yeri, bos: açıklık (mm) */
function kopukUclar(G,t,bos,rnd){
  const nt=Math.max(30,Math.round(G.L*1.2)), ns=Math.max(11,Math.round(G.W/.8)|1), K=[[],[]], kan=[.72,.16,.13]; let y=rnd();
  for(let j=0;j<ns;j++){ y=.55*y+.45*rnd(); const q=(rnd()*.6+y*.4)*2.4; K[0].push(t-(bos*.5+q*.6)/G.L); K[1].push(t+(bos*.5+(rnd()*.6+y*.4)*2.4*.6)/G.L); }
  return K.map((U,i)=>{ const su=s=>Math.min(ns-2,Math.max(0,Math.floor(s*(ns-1)))), yon=i?-1:1, u=[]; for(let j=0;j<ns-1;j++) u.push({t:U[j],s:(j+.5)/(ns-1),yon});
    return birlestir(izgaraGeom(G,{nt,ns,sil:(a,s)=>i?a<U[su(s)]:a>U[su(s)],boya:(a,s)=>{ const k=Math.exp(-Math.abs(a-U[su(s)])*G.L/2.4)*.85; return [1+(kan[0]-1)*k,1+(kan[1]-1)*k,1+(kan[2]-1)*k]; }}),sacakGeom(G,u,rnd,.0032)); });
}

/* ---------- pişmiş kas–tendon ızgaraları (veri/kaslar.js, mm); bağ ve kaslar kurulmadan önce yüklenir ---------- */
let KASLAR=[]; const kaslarAl=()=>KASLAR.length?Promise.resolve():yukleJS('veri/kaslar.js').then(()=>{ KASLAR=window.KASLAR.map(kasIzgara); window.KASLAR=null; });
const kasIzgara=k=>{ const h=atob(k.b64), n=k.nt*k.ns*3, dv=new Uint8Array(h.length); for(let i=0;i<h.length;i++) dv[i]=h.charCodeAt(i); const q=new Uint16Array(dv.buffer), oku=o=>{ const f=new Float32Array(n); for(let i=0;i<n;i++) f[i]=(q[o+i]/65535*k.ext+k.min[i%3])*.001; return f; };
  const G={id:k.id,s:k.s,bolum:k.bolum,nt:k.nt,ns:k.ns,U:oku(0),A:oku(n),tm:k.tm}; let L=0; const j=G.ns>>1; for(let i=1;i<G.nt;i++) L+=Math.hypot(...[0,1,2].map(e=>G.U[(i*G.ns+j)*3+e]-G.U[((i-1)*G.ns+j)*3+e])); G.L=L*1000;
  let W=0; for(let i=0;i<G.nt;i++){ let w=0; for(let c=1;c<G.ns;c++) w+=Math.hypot(...[0,1,2].map(e=>G.U[(i*G.ns+c)*3+e]-G.U[(i*G.ns+c-1)*3+e])); W=Math.max(W,w); } G.W=Math.min(46,W*1000); return G; };
