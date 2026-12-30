/* Kafatası ekleri: dişler ve bone. Kemik ağına dokunulmaz.
   Diş yerleri kemik ağındaki yuvalardan (alveoller) ölçüldü: üst çenede yarım çene başına 7 yuva seçiliyor, 20 yaş dişi yok.
   Kron boyları ve genişlikleri erişkin ortalamalarına yakındır; bu ağdaki yuva aralığına göre üstte ~%5, altta ~%10 küçültüldü. Biçim şematiktir. */
'use strict';
/* tür, x, z (yuva merkezi), y (alveol kenarı), mm · 1–7: orta kesici, yan kesici, kanin, 1. ve 2. küçük azı, 1. ve 2. büyük azı */
const YUVA={
  ust:{R:[[-4.4,181.6,1476.2],[-11.2,179.8,1476.3],[-17.2,176,1476.6],[-20,170,1476.8],[-22.8,164.2,1477.3],[-24,156,1478.6],[-24.2,147.3,1480]],
       L:[[3.4,181.8,1476.1],[10,179.8,1476.3],[16.5,176.5,1476.5],[18.8,170,1476.7],[21.4,164.3,1477.3],[23,156,1478.5],[22.8,147.3,1479.9]]},
  alt:{R:[[-2.8,175.6,1459.9],[-7.4,174.6,1459.7],[-12.3,171.8,1460.3],[-16.5,167.2,1460.8],[-19.5,161.6,1462.2],[-21.9,153.9,1464.4],[-23.8,144.4,1466.9]],
       L:[[1.6,175.6,1459.9],[6.2,174.6,1459.7],[11.1,171.8,1460.3],[15.3,167.2,1460.8],[18.3,161.6,1462.2],[20.7,153.9,1464.4],[22.6,144.4,1467]]}};
/* [mesiodistal, bukkolingual, kron boyu, bukkale eğim°, tepeler] · tepe: [mesial(+), bukkal(+), boy, yayılım] yarı genişliğe oranla */
const DIS={
  ust:[[7.9,6.8,10.9,12],[6.4,5.8,9.4,13],[7.2,7.6,10.8,7,.2],
    [6.7,8.6,8.6,4,[[0,.56,1,.5],[0,-.56,.82,.5]]],[6.6,8.6,8.4,3,[[0,.55,1,.5],[0,-.55,.95,.5]]],
    [9.4,10.6,7.8,5,[[.46,.55,1,.42],[-.44,.55,.92,.4],[.3,-.5,1,.52],[-.56,-.56,.72,.34]],.16],[8.5,10.2,7.4,6,[[.44,.54,1,.42],[-.46,.54,.86,.38],[.22,-.48,.95,.52],[-.56,-.54,.5,.3]],.2]],
  alt:[[4.6,5.6,9,22],[5,5.8,8.9,20],[6.3,7,9.8,13,.18],
    [6.3,7,8.6,2,[[0,.42,1,.55],[0,-.62,.5,.34]]],[6.4,7.4,8.2,-3,[[0,.46,1,.5],[.34,-.55,.8,.36],[-.4,-.55,.66,.32]]],
    [9.9,9.6,7.8,-9,[[.58,.5,.95,.36],[-.04,.56,.9,.34],[-.62,.4,.76,.28],[.46,-.54,1,.4],[-.44,-.54,.97,.4]]],[9.4,9.4,7.3,-12,[[.48,.52,.95,.4],[-.46,.52,.92,.4],[.46,-.54,1,.4],[-.46,-.54,.96,.4]]]]};
const araDeg=(T,x)=>{ for(let i=1;i<T.length;i++) if(x<=T[i][0]){ const [a,p]=T[i-1],[b,q]=T[i], s=(x-a)/(b-a), e=s*s*(3-2*s); return p+(q-p)*(s*.45+e*.55); } return T[T.length-1][1]; };
const KRON_ON={md:[[0,.72],[.35,.86],[.75,1],[1,.95]],lab:[[0,.86],[.22,1],[.55,.8],[.85,.42],[1,.14]],lin:[[0,.86],[.2,1],[.42,.6],[.65,.34],[.85,.24],[1,.12]]};
const KRON_AZ={md:[[0,.78],[.5,1],[.8,.97],[1,.8]],lab:[[0,.84],[.3,1],[.7,.9],[1,.66]],lin:[[0,.84],[.5,1],[.8,.93],[1,.7]]};
function disKur(cene,no,c,mes,buk,P,C,I){
  const [md,bl,h,egim,ek,carpik]=DIS[cene][no], on=no<3, K=on?KRON_ON:KRON_AZ, tepe=on?null:ek, W=md/2,B=bl/2, NA=on?22:28, o0=V3(0,cene==='ust'?-1:1,0), a=egim*Math.PI/180;
  const o=o0.clone().multiplyScalar(Math.cos(a)).addScaledVector(buk,Math.sin(a)), b=buk.clone().multiplyScalar(Math.cos(a)).addScaledVector(o0,-Math.sin(a)), kok=c.clone().addScaledVector(o0,cene==='ust'?-.5:-.9), ilk=P.length/3;
  const boy=(x,y)=>{ // çiğneme yüzü: tepelerin en yükseği; kesiştikleri yerde oluk kalır
    if(on) return h-(ek||.03)*h*Math.pow(Math.abs(x+(ek?-.08*W:0))/W,ek?1.15:3)*(x<0?1.25:1);
    let m=0; for(const [tx,ty,tb,ty2] of tepe){ const dx=x/W-tx,dy=y/B-ty; m=Math.max(m,tb*Math.exp(-(dx*dx+dy*dy)/(2*ty2*ty2))); } return h-(no>4?2.3:2.6)*(1-m); };
  const ekle=(x,y,z,r,g,bb)=>{ if(carpik) x+=carpik*y; const p=kok.clone().addScaledVector(mes,x).addScaledVector(b,y).addScaledVector(o,z); P.push(p.x/1000,p.y/1000,p.z/1000); C.push(r,g,bb); };
  const HA=[-5.5,-2.5,-.4,0,.07,.16,.28,.42,.56,.7,.82,.92,1], us=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
  const mine=hx(0xf0e6cf), boyun=hx(0xe3d0a6), kokR=hx(0xdcc79c);
  HA.forEach((t,j)=>{ const t0=Math.max(0,t), e=on?.86-.24*t0:.76, kd=t<0?1+t*.05:1;
    for(let i=0;i<NA;i++){ const f=2*Math.PI*i/NA, cs=us(Math.cos(f),e), sn=us(Math.sin(f),e), x=W*araDeg(K.md,t0)*cs*kd, y=B*araDeg(sn>0?K.lab:K.lin,t0)*sn*kd;
      const mk=t0<.5?(on?.9:.45)*Math.cos(2*f)*(1-t0*2):0, z=t<0?t:t0*boy(x,y)+mk*(on?1:.6), ar=1-.5*Math.pow(Math.abs(cs),3)*(t0<.85?1:.5), dip=.42+.58*Math.min(1,Math.max(0,(t+.06)/.34)), g=t<0?.6:ar*Math.max(.6,dip), r=t<=0?kokR:boyun.clone().lerp(mine,Math.min(1,t0/.4)); ekle(x,y,z,r.r*g,r.g*g,r.b*g); } });
  const s=HA.length; for(let j=0;j<s-1;j++) for(let i=0;i<NA;i++){ const p=ilk+j*NA+i,q=ilk+j*NA+(i+1)%NA; I.push(p,q,p+NA,q,q+NA,p+NA); }
  const KR=on?[.5]:[.86,.7,.54,.38,.2]; let son=ilk+(s-1)*NA;   // kesici kenar ya da çiğneme yüzü
  KR.forEach(k=>{ const bu=P.length/3; for(let i=0;i<NA;i++){ const f=2*Math.PI*i/NA,e=on?.62:.76, x=W*araDeg(K.md,1)*us(Math.cos(f),e)*k, y=B*araDeg(Math.sin(f)>0?K.lab:K.lin,1)*us(Math.sin(f),e)*k, z=boy(x,y), g=on?1:.45+.55*Math.min(1,Math.max(0,1-(h-z)/2.4)); ekle(x,y,z+(on?.12:0),mine.r*g,mine.g*g,mine.b*g); }
    for(let i=0;i<NA;i++){ const p=son+i,q=son+(i+1)%NA,p2=bu+i,q2=bu+(i+1)%NA; I.push(p,q,p2,q,q2,p2); } son=bu; });
  const m=P.length/3, z=boy(0,0), g=on?1:.5; ekle(0,0,z+(on?.12:0),mine.r*g,mine.g*g,mine.b*g); for(let i=0;i<NA;i++) I.push(son+i,son+(i+1)%NA,m);
  return o.dot(mes.clone().cross(b))>0;
}
function disleriKur(){
  const K=ctxMeshes.find(m=>m.userData.k==='_kafa'); if(!K) return; const P=[],C=[],I=[], n=t=>V3(t[0],t[2],t[1]);
  for(const cene in YUVA) for(const s in YUVA[cene]){ const S=YUVA[cene][s], kar=YUVA[cene][s==='R'?'L':'R'];
    S.forEach((t,i)=>{ const c=n(t), once=n(i?S[i-1]:kar[0]), sonra=n(S[i+1]||t), mes=once.sub(sonra); mes.y=0; mes.normalize(); const buk=V3(-mes.z,0,mes.x); if(buk.dot(c.clone().sub(V3(0,c.y,150)))<0) buk.negate();
      const i0=I.length; if(!disKur(cene,i,c,mes,buk,P,C,I)) for(let k=i0;k<I.length;k+=3){ const x=I[k+1]; I[k+1]=I[k+2]; I[k+2]=x; } }); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:0})); m.castShadow=m.receiveShadow=true; m.userData={k:'_kafa',side:'M',label:K.userData.label,ctx:true,ana:K}; root.add(m); ctxMeshes.push(m);
}

/* ---- oksipital kondiller ve oksiput tabanı (mm) ----
   Taranmış kafatasında kondil çıkıntısı yoktur. Kondilin alt yüzü, atlasın üst eklem yüzüne en küçük karelerle oturtulan ikinci derece yüzeydir (arada 1,3 mm kıkırdak payı); uzunluğu 23, genişliği 12 mm.
   Taban parçası foramen magnum çevresidir: sınırı, alt yüzü ve kalınlığı kafatası ağından açıya göre okunmuş, iki yan ortalanmıştır. */
const OKS={ th:[0,10,15,20,25,30,35,40,50,60,70,80,90,105,120,135,150,165,180], r0:[17.9,17.8,17.5,17.3,17.3,17.3,17.3,17.4,17.5,17.6,17.7,17.6,16.9,16.3,16.4,16.9,17.4,18.2,18.6], d:[27,27,26,20,14,11.5,11.5,11.5,12,12.5,14,16,17,17.5,19,21,22,22.5,22.5],
  alt:[[188,206,242,283,323,343],[185,203,242,285,328,348],[175,193,233,279,323,340],[155,168,201,238,273,285],[134,137,151,169,188,198],[124,120,124,136,148,155],[118,113,113,126,141,148],[113,107,108,120,137,146],[107,103,103,114,130,143],[100,100,103,112,128,141],[98,100,107,118,133,144],[106,109,120,133,146,154],[117,122,136,151,160,163],[121,126,141,152,157,159],[117,119,130,141,148,154],[117,117,127,138,149,160],[122,125,133,145,160,174],[128,133,142,155,176,194],[132,138,147,162,186,206]],
  kal:[[71,104,116,109,120,128],[71,103,117,113,121,125],[73,105,120,116,117,114],[77,108,120,115,108,105],[83,110,121,115,111,111],[94,117,126,120,116,120],[101,120,128,121,114,121],[103,120,126,117,107,116],[101,118,123,111,101,109],[98,118,124,113,100,102],[98,116,119,103,85,80],[94,109,108,90,71,63],[80,90,84,69,55,50],[62,68,61,50,44,42],[51,56,52,45,41,40],[47,51,49,44,42,41],[46,47,46,43,42,42],[51,47,46,43,43,44],[52,47,45,43,43,45]],
  y:[[1485.96,-.0141,-.5052,.0195,-.0598,-.0046],[1485.15,.0315,-.262,.0226,-.0815,-.0321]] };
const OKS_A=32*Math.PI/180;
/* x,z noktasında en yakın kondil: [merkezden ölçülen eliptik uzaklık, eklem yüzü yüksekliği]; a öne ve içe, b içe bakan eksen */
function kondilY(x,z){ const s=x<0?-1:1, c=OKS.y[s<0?0:1], X=x-s*16.6, Z=z-85.4, a=-s*Math.sin(OKS_A)*X+Math.cos(OKS_A)*Z, b=-s*Math.cos(OKS_A)*X-Math.sin(OKS_A)*Z, e=Math.hypot(a/11.6,b/6), k=Math.min(1,.85/(e||1)), p=a*k, q=b*k; return [e,c[0]+c[1]*p+c[2]*q+c[3]*p*p+c[4]*p*q+c[5]*q*q+1.3]; }
const oksGecis=(a,b,v)=>{ const q=Math.max(0,Math.min(1,(v-a)/(b-a))); return q*q*(3-2*q); };
function oksAg(P,I,u){
  const g=new THREE.BufferGeometry(), C=new Float32Array(P.length).fill(1); g.setAttribute('position',new THREE.Float32BufferAttribute(P.map(v=>v/1000),3)); g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setIndex(I);
  let H=0; for(let i=0;i<I.length;i+=3){ const [a,b,c]=[I[i],I[i+1],I[i+2]].map(k=>V3(P[k*3],P[k*3+1]-1490,P[k*3+2]-80)); H+=a.dot(b.cross(c)); } if(H<0) for(let i=0;i<I.length;i+=3){ const q=I[i+1]; I[i+1]=I[i+2]; I[i+2]=q; } g.setIndex(I);
  g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere(); const m=new THREE.Mesh(g,kemikMat()); m.castShadow=m.receiveShadow=true; m.userData=u; return m;
}
function kondilleriKur(){
  const K=ctxMeshes.find(m=>m.userData.k==='_kafa'); if(!K) return; const P=[], I=[], NF=40, NR=16;
  [-1,1].forEach(s=>{ const o=P.length/3, X=(a,b)=>[s*16.6-s*Math.sin(OKS_A)*a-s*Math.cos(OKS_A)*b,85.4+Math.cos(OKS_A)*a-Math.sin(OKS_A)*b], koy=(q,f,ust)=>{ const [x,z]=X(11.6*q*Math.cos(f),6*q*Math.sin(f)), y=kondilY(x,z)[1], w=oksGecis(.75,1.14,q); P.push(x,ust?1497-2.5*(q/1.14)**2:y+(1494.5-y)*w,z); };
    koy(0,0,0); for(let r=1;r<=NR;r++) for(let i=0;i<NF;i++) koy(1.14*r/NR,2*Math.PI*i/NF,0); for(let r=NR-1;r>0;r-=3) for(let i=0;i<NF;i++) koy(1.14*r/NR,2*Math.PI*i/NF,1); koy(0,0,1);
    const son=P.length/3-1, h=(son-o-1)/NF, i0=I.length; for(let i=0;i<NF;i++){ const j=(i+1)%NF; I.push(o,o+1+i,o+1+j); for(let r=0;r<h-1;r++){ const a=o+1+r*NF; I.push(a+i,a+NF+i,a+j,a+j,a+NF+i,a+NF+j); } const a=o+1+(h-1)*NF; I.push(a+i,son,a+j); }
    if(s<0) for(let k=i0;k<I.length;k+=3){ const q=I[k+1]; I[k+1]=I[k+2]; I[k+2]=q; } });
  const m=oksAg(P,I,{k:'_kafa',side:'M',label:K.userData.label,ctx:true,ana:K}); root.add(m); ctxMeshes.push(m);
}
let oksM=null; function oksiputAg(){
  if(oksM) return oksM; const NT=200, N1=40, N2=16, P=[], I=[], cr=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
  const oku=(A,g,s)=>{ const n=OKS.th.length; let i=1; while(i<n-1&&OKS.th[i]<g) i++; const t=(g-OKS.th[i-1])/(OKS.th[i]-OKS.th[i-1]), al=k=>{ const v=A[k<0?-k:k>=n?2*n-2-k:k]; if(s==null) return v; const x=s*5, j=Math.min(4,Math.floor(x)); return cr(v[Math.max(0,j-1)],v[j],v[j+1],v[Math.min(5,j+2)],x-j); }; return cr(al(i-2),al(i-1),al(i),al(i+1),t); };
  const nokta=(q,s,ust)=>{ const f=2*Math.PI*q/NT, g=Math.abs(q>NT/2?360-360*q/NT:360*q/NT), r=oku(OKS.r0,g)+s*oku(OKS.d,g), x=Math.sin(f)*r, z=71+Math.cos(f)*r, [e,k]=kondilY(x,z), taban=1480+oku(OKS.alt,g,s)/10, w=oksGecis(.74,1.26,e), T=oku(OKS.kal,g,s)/10, alt=k+(taban-k)*w, u=taban+T, kn=Math.sqrt(1-(1-Math.min(1,s/.09))**2)*Math.sqrt(1-(1-Math.min(1,(1-s)/.09))**2), ort=(taban+u)/2; P.push(x,ust?ort+(u-ort)*kn:ort+(alt-ort)*kn,z); };
  const S=[]; for(let j=0;j<=N1;j++) S.push([.5-.5*Math.cos(Math.PI*(.08+.84*j/N1))/Math.cos(Math.PI*.08),0]); for(let j=N2-1;j>0;j--) S.push([.5-.5*Math.cos(Math.PI*(.08+.84*j/N2))/Math.cos(Math.PI*.08),1]);
  S.forEach(([s,u])=>{ for(let q=0;q<NT;q++) nokta(q,Math.max(0,Math.min(1,s)),u); }); const M=S.length; for(let j=0;j<M;j++) for(let q=0;q<NT;q++){ const a=j*NT+q, b=j*NT+(q+1)%NT, c=(j+1)%M*NT+q, d=(j+1)%M*NT+(q+1)%NT; I.push(a,c,b,b,c,d); }
  return oksM=oksAg(P,I,{k:'_oksiput',side:'M',label:'Oksiput',ctx:true});
}

/* ---- bone (aksesuar; anatomik nesne değil, seçilemez) ---- */
const ACC={group:new THREE.Group(),ok:false};
const BONE_SHADER=`
 float ds(float d,float w){ float a=max(fwidth(d),.00004); return 1.-smoothstep(w-a,w+a,abs(d)); }
`;
function buildCap(){
  const K=ctxMeshes.find(m=>m.userData.k==='_kafa'); if(!K) return;
  const hv=vertsOf(K), yT=Math.max(...hv.map(v=>v.y)), yB=Math.min(...hv.map(v=>v.y)), Hh=yT-yB, X=V3(1,0,0), Z=V3(0,0,1);
  const c=cen(hv.filter(v=>v.y>yT-Hh*.55)); c.y=yT-Hh*.42; c.x=-.0006;
  // kafatasının dış yüzü: yaklaşık 5°'lik gözlerde en uzak nokta
  const goz=new Map(); hv.forEach(v=>{ const d=v.clone().sub(c), r=d.length(); if(r<.03||d.y<-r*.5) return; d.multiplyScalar(1/r); const el=Math.round(Math.asin(d.y)/.09), n=Math.max(1,Math.round(Math.cos(el*.09)*2*Math.PI/.09)), key=el+','+Math.round((Math.atan2(d.x,d.z)/(2*Math.PI)+.5)*n)%n, e=goz.get(key); if(!e||r>e[3]) goz.set(key,[d.x,d.y,d.z,r]); });
  const N=[...goz.values()], yon=(az,el)=>V3(Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az));
  const dis=d=>{ let s=0,w=0,m=0; for(const q of N){ const t=d.x*q[0]+d.y*q[1]+d.z*q[2]; if(t<.95) continue; const a=Math.exp((t-1)*150); s+=a*q[3]; w+=a; if(t>.993&&q[3]>m) m=q[3]; } const o=w?s/w:.08; return Math.max(o+.0012,m); };
  const kenarEl=az=>{ const f=(Math.cos(az)+1)/2; return THREE.MathUtils.degToRad(-13+37*Math.pow(f,.9)); }, SERIT=THREE.MathUtils.degToRad(16);
  const NA=120, NU=26, pos=[], uv=[], bd=[], idx=[], Y=NA+1;
  const halka=[]; for(let j=0;j<=NU;j++) halka.push(j/NU);
  const G=[]; halka.forEach((t,j)=>{ const s=[]; for(let i=0;i<=NA;i++){ const az=-Math.PI+2*Math.PI*i/NA, e0=kenarEl(az); s.push(i===NA?0:dis(yon(az,e0+(Math.PI/2-e0)*t))); } s[NA]=s[0]; G.push(s); });
  { const o=G[NU].reduce((a,b)=>a+b)/Y; G[NU].fill(o); }
  for(let k=0;k<6;k++){ const q=G.map(s=>s.slice()); for(let j=0;j<NU;j++) for(let i=0;i<NA;i++){ const a=(i+NA-1)%NA,b=(i+1)%NA; G[j][i]=Math.max(q[j][i]-.0004,(q[j][i]*2+q[j][a]+q[j][b]+q[Math.max(0,j-1)][i]+q[j+1][i])/6); G[j][NA]=G[j][0]; } }
  const taban=(i,t)=>{ const x=Math.max(0,Math.min(NU,t*NU)), j=Math.min(NU-1,Math.floor(x)); return G[j][i]+(G[j+1][i]-G[j][i])*(x-j); };
  const kon=(i,el,ek)=>{ const az=-Math.PI+2*Math.PI*i/NA, e0=kenarEl(az), t=Math.max(0,(el-e0)/(Math.PI/2-e0)), ust=Math.max(0,el-e0-SERIT), tp=THREE.MathUtils.smoothstep(t,.4,1), ar=Math.pow((1-Math.cos(az))/2,3)*(1-tp)+.125*tp;   // tepede kabarıklık her yönde aynı: basamak kalmaz
   
    const bol=.0055*Math.sin(Math.min(1,ust/.9)*Math.PI*.62)*(.45+.55*ar)*Math.cos(Math.max(0,t-.6)*1.6), buz=.0011*ar*Math.sin(az*34)*Math.exp(-ust*5)*Math.min(1,ust*14);
    return [c.clone().addScaledVector(yon(az,el),taban(i,t)+ek+bol+buz),az,el-e0]; };
  const kes=[[0,.0002],[-.012,.0016],[-.006,.0032],[.02,.0038],[SERIT*.5,.004],[SERIT-.02,.0038],[SERIT,.0032],[SERIT+.012,.0021],[SERIT+.05,.0022]]; const NK=22, son=kes[kes.length-1][0];
  for(let j=0;j<kes.length+NK;j++) for(let i=0;i<=NA;i++){ const az=-Math.PI+2*Math.PI*i/NA, e0=kenarEl(az), [p,,e]=j<kes.length?kon(i,e0+kes[j][0],kes[j][1]):kon(i,e0+son+(Math.PI/2-e0-son)*(j-kes.length+1)/NK,.0022); pos.push(p.x,p.y,p.z); uv.push(az*.085,e*.09); bd.push(...bdUv(az,e0+e)); }
  const M=kes.length+NK; for(let j=0;j<M-1;j++) for(let i=0;i<NA;i++){ const a=j*Y+i; idx.push(a,a+1,a+Y,a+1,a+Y+1,a+Y); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('bd',new THREE.Float32BufferAttribute(bd,2)); g.setIndex(idx); g.computeVertexNormals();
  { const n=g.attributes.normal, a=V3(); for(let j=0;j<M;j++){ const p=j*Y,q=p+NA; a.set(n.getX(p)+n.getX(q),n.getY(p)+n.getY(q),n.getZ(p)+n.getZ(q)).normalize(); n.setXYZ(p,a.x,a.y,a.z); n.setXYZ(q,a.x,a.y,a.z); } for(let i=0;i<Y;i++) n.setXYZ((M-1)*Y+i,0,1,0); }
  // alet deseni: yalnız tepe bölümünde; şerit düz kalır, yazı okunur
  const yuz=(az,el)=>{ const q=((az+Math.PI)/(2*Math.PI)*NA%NA+NA)%NA, i=Math.floor(q); return kon(i,el,.0022)[0].lerp(kon((i+1)%NA,el,.0022)[0],q-i).sub(c); };
  const desen=new THREE.CanvasTexture(boneDeseni(yuz,kaba?1024:2048)); desen.anisotropy=8; ACC.yuz=yuz; ACC.kenar=az=>kenarEl(az)+SERIT;
  const kumas=dikis=>{ const m=new THREE.MeshStandardMaterial({color:hx(BD_RENK.kumas),roughness:.86,metalness:0,side:THREE.DoubleSide});
    m.onBeforeCompile=sh=>{ if(dikis) sh.uniforms.uDesen={value:desen}; sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vB;varying vec2 vS;'+(dikis?'attribute vec2 bd;varying vec2 vD;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vS=uv;'+(dikis?'vD=bd;':''));
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB;varying vec2 vS;'+(dikis?'varying vec2 vD;uniform sampler2D uDesen;':'')+GURULTU+BONE_SHADER).replace('#include <color_fragment>',`#include <color_fragment>
        ${dikis?`vec3 ds_=sRGBToLinear(vec4(texture2D(uDesen,vD).rgb,1.)).rgb; if(vS.y>${(SERIT*.09).toFixed(5)}&&gl_FrontFacing) diffuseColor.rgb=ds_;`:''}
        diffuseColor.rgb*=.95+.07*kN(vB*900.)+.03*kN(vB*140.);
        ${dikis?`float bh=${(SERIT*.09).toFixed(5)}; float ust=step(bh+.001,vS.y);
        float iz=max(ds(vS.y-.0026,.00028),ds(vS.y-bh+.0030,.00028))*step(.35,fract(vS.x*330.));
        float ek=ds(abs(vB.x+.0006)-.033,.0004)*ust;
        diffuseColor.rgb*=1.-.35*ds(vS.y-bh-.0008,.0007); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.48,.43),max(.6*iz,.045*ek)); if(!gl_FrontFacing) diffuseColor.rgb*=.45;`:''}`); };
    m.customProgramCacheKey=()=>'bone'+dikis; return m; };
  const cap=new THREE.Mesh(g,kumas(true)); cap.castShadow=cap.receiveShadow=true;
  // arkadan bağ: düğüm, iki ilmek, iki uç
  const [dg]=kon(0,kenarEl(Math.PI)+SERIT*.45,.0052), bag=[], bi=[], buv=[];
  const serit=(yol,en,w)=>{ const e=ornekle(yol,18), b0=bag.length/3; e.forEach((p,i)=>{ const t=(e[Math.min(17,i+1)]).clone().sub(e[Math.max(0,i-1)]).normalize(), y=w.clone().addScaledVector(t,-w.dot(t)).normalize(), dar=Math.min(1,.45+i*.14); [-1,0,1].forEach(k=>{ const q=p.clone().addScaledVector(y,k*en*dar/2).addScaledVector(Z,k?0:-.0008); bag.push(q.x,q.y,q.z); buv.push(0,0); }); if(i) for(let k=0;k<2;k++){ const a=b0+(i-1)*3+k; bi.push(a,a+3,a+1,a+1,a+3,a+4); } }); };
  const D_=(x,y,z)=>dg.clone().add(V3(x,y,z)); [1,-1].forEach(s=>{ serit([D_(0,0,-.001),D_(s*.012,.004,-.006),D_(s*.027,-.002,-.005),D_(s*.029,-.011,-.004),D_(s*.014,-.008,-.0045),D_(0,-.001,-.002)],.009,V3(0,.6,-1));
    const L=s>0?.058:.07; serit([D_(0,0,-.001),D_(s*.005,-.012,-.007),D_(s*.013,-L*.55,-.008),D_(s*(s>0?.019:.015),-L,-.004)],.0095,X); });
  const bg=new THREE.BufferGeometry(); bg.setAttribute('position',new THREE.Float32BufferAttribute(bag,3)); bg.setAttribute('uv',new THREE.Float32BufferAttribute(buv,2)); bg.setIndex(bi); bg.computeVertexNormals();
  const uclar=new THREE.Mesh(bg,kumas(false)), dugum=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),uclar.material); dugum.scale.set(.0068,.0058,.0048); dugum.position.copy(dg).add(V3(0,0,-.002)); uclar.castShadow=dugum.castShadow=true; uclar.receiveShadow=true;
  // yazı: alın şeridinde, işlenmiş gibi; ortadan 18° iskeletin soluna (karşıdan bakanın sağına) kayık
  const cv=document.createElement('canvas'); cv.width=1024; cv.height=160; const x=cv.getContext('2d'), tex=new THREE.CanvasTexture(cv); tex.anisotropy=8;
  const yaz=()=>{ x.clearRect(0,0,1024,160); x.fillStyle='#f4efe2'; x.font='600 112px "Iskelet Sans", system-ui, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('dryemreyelkenci',512,78,1000); tex.needsUpdate=true; ciz(); }; yaz(); if(document.fonts&&document.fonts.load) document.fonts.load('600 112px "Iskelet Sans"').then(yaz,()=>{});
  const lp=[],lu=[],li=[], na=32, ne=4, or=NA/2+6, yay=9.2; for(let j=0;j<=ne;j++) for(let i=0;i<=na;i++){ const q=or+(i/na-.5)*2*yay, i0=Math.floor(q), f=q-i0, el=kenarEl(-Math.PI+2*Math.PI*q/NA)+SERIT*(.17+.66*j/ne), A=kon(i0,el,.0045)[0], E_=kon(i0+1,el,.0045)[0]; const p=A.lerp(E_,f); lp.push(p.x,p.y,p.z); lu.push(i/na,j/ne); }
  for(let j=0;j<ne;j++) for(let i=0;i<na;i++){ const a=j*(na+1)+i,b=a+1,d=a+na+1; li.push(a,b,d,b,d+1,d); }
  const lg=new THREE.BufferGeometry(); lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3)); lg.setAttribute('uv',new THREE.Float32BufferAttribute(lu,2)); lg.setIndex(li); lg.computeVertexNormals();
  const label=new THREE.Mesh(lg,new THREE.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})); label.receiveShadow=true; label.renderOrder=6;
  ACC.group.add(cap,uclar,dugum,label); ACC.group.userData={aksesuar:true}; root.add(ACC.group); ACC.ok=true;
}
/* bone, kafatasının saydamlığını ve kesit düzlemini izler */
function boneAyar(op,on){ ACC.group.traverse(m=>{ if(!m.isMesh) return; const t=m.material; if(!t.map) t.transparent=op<.999; t.opacity=op; t.depthWrite=!t.map&&op>.6; if(!!t.clippingPlanes!==on){ t.clippingPlanes=on?[clipPlane]:null; t.needsUpdate=true; } }); }
