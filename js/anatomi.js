/* Yumuşak doku geometrisi: diz, omuz, ayak bileği (şematik) ve omurların ayrılması.
   Tutunma noktaları kemik ağındaki işaret noktalarından türetilir. Koordinat ve ölçüler tıbbi içeriğe
   dayanır; görünüm için değiştirmeyin. */
'use strict';
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const UP=V3(0,1,0);
const SOFT=[];                       // tüm yumuşak doku ağları
const KNEE={};                       // side -> landmarks
const COL={bag:0x6fa8d6,menisk:0xb99ad6,tendon:0xd9a66b,kas:0xffffff};
const MUS=hx(0xa8483f), TEN=hx(0xe6dcc4);
const softMat=k=>new THREE.MeshStandardMaterial({color:hx(COL[k]),roughness:.5,metalness:0,emissive:0x000000,vertexColors:k==='menisk'||k==='kas'});
function vertsOf(mesh){ const p=(mesh.userData.kabaG||mesh.geometry).attributes.position, out=[]; for(let i=0;i<p.count;i++) out.push(V3(p.getX(i),p.getY(i),p.getZ(i))); return out; }
const cen=a=>a.reduce((s,v)=>s.add(v),V3(0,0,0)).multiplyScalar(1/Math.max(1,a.length));
const argmax=(a,f)=>a.reduce((b,v)=>f(v)>f(b)?v:b,a[0]);
function meshOf(k,s){ return (byRegion[k]||[]).find(m=>m.userData.side===s); }
function landmarks(s,mx){
  const F=meshOf('distal-femur',s), FS=meshOf('femur-saft',s), T=meshOf('tibia-plato',s), Fi=meshOf('fibula',s), P=meshOf('patella',s);
  if(!F||!T||!Fi||!P) return null;
  const fv=vertsOf(F), tv=vertsOf(T), fiv=vertsOf(Fi), pv=vertsOf(P), fsv=FS?vertsOf(FS):[];
  const fC=cen(fv), pC=cen(pv);
  const M=V3(Math.sign(mx-fC.x)||1,0,0);
  const Av=pC.clone().sub(fC); Av.y=0; Av.addScaledVector(M,-Av.dot(M)); const A=Av.normalize();
  const a=v=>v.dot(A), m=v=>v.dot(M);
  const yF=Math.min(...fv.map(v=>v.y));
  const low=fv.filter(v=>v.y<yF+.02), lc=cen(low);
  const MC=cen(low.filter(v=>m(v)>m(lc))), LC=cen(low.filter(v=>m(v)<=m(lc)));
  const band=fv.filter(v=>v.y>yF+.022&&v.y<yF+.045);
  const ME=argmax(band,v=>m(v)), LE=argmax(band,v=>-m(v));
  const yT=Math.max(...tv.map(v=>v.y));
  const plat=tv.filter(v=>v.y>yT-.014), pc=cen(plat);
  const half=(sel)=>{ const vs=plat.filter(sel); const c=cen(vs);
    const as=vs.map(a), ms=vs.map(m); return {c,ra:(Math.max(...as)-Math.min(...as))/2, rm:(Math.max(...ms)-Math.min(...ms))/2,
      ca:(Math.max(...as)+Math.min(...as))/2, cm:(Math.max(...ms)+Math.min(...ms))/2, y:vs.reduce((s,v)=>s+v.y,0)/vs.length}; };
  const PM=half(v=>m(v)>m(pc)+.004), PL=half(v=>m(v)<m(pc)-.004);
  const top=tv.filter(v=>v.y>yT-.005), E=cen(top);
  const TT=argmax(tv.filter(v=>v.y<yT-.025&&v.y>yT-.06),v=>a(v));
  const MCLt=argmax(tv.filter(v=>v.y<yT-.05&&v.y>yT-.07),v=>m(v));
  const yFi=Math.max(...fiv.map(v=>v.y)), FH=argmax(fiv.filter(v=>v.y>yFi-.015),v=>-m(v));
  const PI=argmax(pv,v=>-v.y), PS=argmax(pv,v=>v.y);
  const qband=[...fv,...fsv].filter(v=>v.y>PS.y+.05&&v.y<PS.y+.075);
  const Q=qband.length?argmax(qband,v=>a(v)).clone().addScaledVector(A,.006):PS.clone().addScaledVector(UP,.06);
  return {s,A,M,a,m,MC,LC,ME,LE,yT,PM,PL,E,TT,MCLt,FH,PI,PS,Q,F,T,Fi,P};
}
function pt(L,base,da,dm,dy){ return base.clone().addScaledVector(L.A,da||0).addScaledVector(L.M,dm||0).addScaledVector(UP,dy||0); }
function onPlane(L,P,da,dm){ // plato düzleminde nokta
  const v=V3(0,0,0).addScaledVector(L.A,P.ca+da).addScaledVector(L.M,P.cm+dm); v.y=P.y; return v; }
function addSoft(mesh,id,s,extra){
  const S=SID[id]; mesh.userData=Object.assign({k:id,side:s,label:S.name_tr+(extra&&extra.segName?' · '+extra.segName:''),axis:V3(0,1,0),soft:true,katman:S.katman},extra||{});
  root.add(mesh); parts.push(mesh); SOFT.push(mesh); (byRegion[id]=byRegion[id]||[]).push(mesh); return mesh;
}
function tube(L,id,pts,r,extra){
  const curve=new THREE.CatmullRomCurve3(pts);
  const g=new THREE.TubeGeometry(curve,64,r,12,false); g.computeBoundingSphere();
  const m=new THREE.Mesh(g,softMat(SID[id].katman));
  const ax=pts[pts.length-1].clone().sub(pts[0]).normalize();
  return addSoft(m,id,L.s,Object.assign({curve,r,axis:ax},extra||{}));
}
/* menisküs: üçgen kesitli kama; s ekseni ön kökten arka köke */
const SEG_RANGE={'on-kok':[0,.08],'on-boynuz':[.08,.3],'govde':[.3,.62],'arka-boynuz':[.62,.9],'arka-kok':[.9,1]};
function meniscusPath(L,which){
  const P=which==='med'?L.PM:L.PL, out=which==='med'?1:-1;
  const ph0=which==='med'?-12:-48, ph1=which==='med'?198:228;
  const rootA=which==='med'?pt(L,L.E,.024,.008*1,0):pt(L,L.E,.011,-.006,0);
  const rootP=which==='med'?pt(L,L.E,-.018,.006,0):pt(L,L.E,-.011,-.006,0);
  rootA.y=P.y; rootP.y=P.y;
  const arc=ph=>{ const r=ph*Math.PI/180; return onPlane(L,P,P.ra*.93*Math.cos(r),out*P.rm*.93*Math.sin(r)); };
  const center=onPlane(L,P,0,0);
  const N=200, pts=[], inward=[], width=[];
  for(let i=0;i<=N;i++){
    const s=i/N; let p;
    if(s<.08){ p=rootA.clone().lerp(arc(ph0),s/.08); }
    else if(s>.9){ p=arc(ph1).lerp(rootP,(s-.9)/.1); }
    else { p=arc(ph0+(ph1-ph0)*(s-.08)/.82); }
    pts.push(p);
  }
  for(let i=0;i<=N;i++){
    const s=i/N, p=pts[i], q=pts[Math.min(N,i+1)], o=pts[Math.max(0,i-1)];
    const tng=q.clone().sub(o); tng.y=0; tng.normalize();
    let d=V3(0,1,0).cross(tng).normalize(); if(d.dot(center.clone().sub(p))<0) d.negate();
    inward.push(d);
    let w; if(s<.08||s>.9) w=.0045; else if(which==='med'){ const u=(s-.08)/.82; w=u<.5?.0075+.004*u*2:.0095+.0045*(u-.5)*2; } else w=.0095;
    width.push(w);
  }
  // yay uzunluğu
  const cum=[0]; for(let i=1;i<=N;i++) cum.push(cum[i-1]+pts[i].distanceTo(pts[i-1]));
  return {pts,inward,width,cum,N,which,P,center};
}
function wedgeGeom(path,s0,s1,r0=0,r1=1,shift=0,lift=0){
  const {pts,inward,width,N}=path, i0=Math.round(s0*N), i1=Math.max(i0+1,Math.round(s1*N));
  const R=6, H=.0065, pos=[], col=[], rad=[], idx=[];
  const sec=[];
  for(let i=i0;i<=i1;i++){
    const s=i/N, root=(s<.08||s>.9), h=root?.0025:H;
    const O=pts[i].clone().addScaledVector(inward[i],shift); O.y+=.0006+lift;
    const ring=[];
    for(let k=0;k<=R;k++){ const f=r0+(r1-r0)*k/R; const P=O.clone().addScaledVector(inward[i],width[i]*f); const top=P.clone(); top.y+=h*(1-f)+.0004;
      ring.push(pos.length/3); pos.push(top.x,top.y,top.z); rad.push(f); }
    for(let k=0;k<=R;k++){ const f=r0+(r1-r0)*k/R; const P=O.clone().addScaledVector(inward[i],width[i]*f);
      pos.push(P.x,P.y,P.z); rad.push(f); }
    sec.push(ring[0]);
  }
  const per=(R+1)*2;
  for(let j=0;j<sec.length-1;j++){ const a=sec[j], b=sec[j+1];
    for(let k=0;k<R;k++){ idx.push(a+k,b+k,a+k+1, a+k+1,b+k,b+k+1); const A_=a+R+1+k,B_=b+R+1+k; idx.push(A_,A_+1,B_, A_+1,B_+1,B_); }
    idx.push(a,a+R+1,b, b,a+R+1,b+R+1);                // dış duvar
    idx.push(a+R,b+R,a+2*R+1, b+R,b+2*R+1,a+2*R+1);    // iç kenar
  }
  const capA=sec[0], capB=sec[sec.length-1];
  for(let k=0;k<R;k++){ idx.push(capA+k,capA+k+1,capA+R+1+k, capA+k+1,capA+R+2+k,capA+R+1+k); idx.push(capB+k,capB+R+1+k,capB+k+1, capB+k+1,capB+R+1+k,capB+R+2+k); }
  for(let i=0;i<pos.length/3;i++) col.push(1,1,1);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere(); g.userData.rad=rad; return g;
}
const MENI={};   // side+which -> {path, segs:{segId:mesh}}
/* kas–tendon bandı: eliptik kesit, uçta tendon rengi */
function bandGeom(curve,t0,t1,spec,shift){
  const N=48, R=14, pos=[], col=[], idx=[];
  const lerp=(a,b,x)=>a+(b-a)*Math.max(0,Math.min(1,x));
  for(let i=0;i<=N;i++){
    const t=t0+(t1-t0)*i/N, P=curve.getPoint(t), Tg=curve.getTangent(t);
    let h=spec.hint(P,t).clone(); h.addScaledVector(Tg,-h.dot(Tg)); if(h.lengthSq()<1e-8) h=V3(0,1,0); h.normalize();
    const B=Tg.clone().cross(h).normalize(), Nn=h;
    const f=(t-spec.bel)/Math.max(.01,spec.tend-spec.bel);
    const w=t<spec.bel?lerp(spec.w0*.7,spec.w0,t/Math.max(.01,spec.bel)):lerp(spec.w0,spec.w1,f), th=t<spec.bel?spec.th0:lerp(spec.th0,spec.th1,f);
    const c=t>=spec.tend?TEN:MUS;
    if(shift) P.add(shift);
    for(let k=0;k<R;k++){ const a=k/R*Math.PI*2; const q=P.clone().addScaledVector(B,Math.cos(a)*w/2).addScaledVector(Nn,Math.sin(a)*th/2);
      pos.push(q.x,q.y,q.z); col.push(spec.solid?1:c.r,spec.solid?1:c.g,spec.solid?1:c.b); }
  }
  for(let i=0;i<N;i++) for(let k=0;k<R;k++){ const a=i*R+k, b=i*R+(k+1)%R, c=(i+1)*R+k, d=(i+1)*R+(k+1)%R; idx.push(a,c,b, b,c,d); }
  [0,N].forEach((i,j)=>{ const ci=pos.length/3; const P=curve.getPoint(j?t1:t0); if(shift) P.add(shift); pos.push(P.x,P.y,P.z); const c=(j?t1:t0)>=spec.tend?TEN:MUS; col.push(spec.solid?1:c.r,spec.solid?1:c.g,spec.solid?1:c.b);
    for(let k=0;k<R;k++){ const a=i*R+k, b=i*R+(k+1)%R; if(j) idx.push(ci,a,b); else idx.push(ci,b,a); } });
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
function band(s,id,pts,spec,extra){
  const curve=new THREE.CatmullRomCurve3(pts), S=SID[id];
  const mat=softMat(S.katman==='kas'||spec.kasRenk?'kas':S.katman);
  if(spec.saydam){ mat.transparent=true; mat.opacity=spec.saydam; mat.depthWrite=false; }
  const m=new THREE.Mesh(bandGeom(curve,0,1,spec),mat); if(spec.saydam) m.renderOrder=3;
  return addSoft(m,id,s,Object.assign({curve,band:spec,r:Math.max(spec.w1,spec.th1)/2,axis:pts[pts.length-1].clone().sub(pts[0]).normalize(),dusuk:!!spec.saydam},extra||{}));
}
function labMesh(k,s,lab){ return (byRegion[k]||[]).find(m=>m.userData.side===s&&m.userData.label===lab); }
function bodyAxes(s){
  const L=KNEE.R||KNEE.L; const ANT=L?L.A.clone():V3(0,0,1);
  const gog=ctxMeshes.find(m=>m.userData.k==='_gogus'), TC=gog?cen(vertsOf(gog)):V3(0,1.3,0);
  return {ANT,TC};
}
const SHOULDER={}, ANKLE={};
function omuzTemel(s){
  const S=meshOf('skapula',s), H=meshOf('proksimal-humerus',s), HS=meshOf('humerus-saft',s), C=meshOf('klavikula',s); if(!S||!H||!C) return;
  const {ANT}=bodyAxes(s); const sv=vertsOf(S), hv=vertsOf(H), hsv=HS?vertsOf(HS):[], cv=vertsOf(C);
  const sC=cen(sv), hTop=Math.max(...hv.map(v=>v.y)), head=hv.filter(v=>v.y>hTop-.03), HC=cen(head);
  const LAT=HC.clone().sub(sC); LAT.y=0; LAT.addScaledVector(ANT,-LAT.dot(ANT)); LAT.normalize();
  const lat=v=>v.dot(LAT), ant=v=>v.dot(ANT);
  const band_=(arr,y0,y1)=>arr.filter(v=>v.y>hTop-y1&&v.y<hTop-y0);
  const GTs=argmax(band_(hv,.004,.02),v=>lat(v)), GTm=argmax(band_(hv,.012,.03),v=>lat(v)-ant(v)), GTi=argmax(band_(hv,.022,.042),v=>.6*lat(v)-ant(v));
  const LT=argmax(band_(hv,.02,.045),v=>ant(v)-.3*lat(v)), BG=argmax(band_(hv,.02,.04),v=>ant(v)+.55*lat(v));
  const dtb=hsv.filter(v=>v.y<hTop-.10&&v.y>hTop-.13), DT=dtb.length?argmax(dtb,v=>lat(v)):HC.clone().addScaledVector(UP,-.12).addScaledVector(LAT,.02);
  const sLatMax=Math.max(...sv.map(lat));
  const dmin=Math.min(...sv.map(v=>v.distanceTo(HC))), GL=cen(sv.filter(v=>v.distanceTo(HC)<dmin+.008));
  const acr=sv.filter(v=>lat(v)>lat(HC)-.045&&v.y>HC.y+.012);
  const ACt=argmax(acr,v=>ant(v)+.5*lat(v)), ACl=argmax(acr,v=>lat(v)), ACm=argmax(acr,v=>-lat(v)+v.y*.5), ACp=argmax(acr,v=>-ant(v));
  const coraSet=sv.filter(v=>v.y>GL.y-.005&&lat(v)<lat(HC)), CO=argmax(coraSet,v=>ant(v));
  const coraTop=coraSet.filter(v=>ant(v)>ant(CO)-.025), CCb=argmax(coraTop,v=>v.y);
  const sY1=Math.max(...sv.map(v=>v.y)), post=v=>ant(v)<ant(sC);
  const SF=cen(sv.filter(v=>post(v)&&v.y>sC.y+(sY1-sC.y)*.45&&lat(v)<lat(GL)-.045));
  const IF=cen(sv.filter(v=>post(v)&&v.y<sC.y+.005&&v.y>sC.y-.06&&lat(v)<lat(GL)-.04));
  const SS=cen(sv.filter(v=>!post(v)&&v.y<sC.y+.03&&v.y>sC.y-.06&&lat(v)<lat(GL)-.035));
  const TMo=cen(sv.filter(v=>post(v)&&lat(v)>lat(GL)-.05&&lat(v)<lat(GL)-.015&&v.y<GL.y-.035&&v.y>GL.y-.075));
  const cLat=Math.max(...cv.map(lat)), CLe=argmax(cv,v=>lat(v));
  const CN=argmax(cv.filter(v=>lat(v)<cLat-.03&&lat(v)>cLat-.045),v=>-v.y), TZ=argmax(cv.filter(v=>lat(v)<cLat-.016&&lat(v)>cLat-.03),v=>-v.y);
  const CLant=cen(cv.filter(v=>lat(v)>cLat-.06&&lat(v)<cLat-.02)).addScaledVector(ANT,.008);
  { const chk={GTs,GTm,GTi,LT,BG,DT,GL,ACt,ACl,ACm,ACp,CO,CCb,SF,IF,SS,TMo,CLe,CN,TZ,CLant}; const bad=Object.keys(chk).filter(k=>!chk[k]||isNaN(chk[k].x)); if(bad.length) throw new Error('omuz işaretleri bulunamadı: '+bad.join(',')); }
  const P=(b,dl,da,dy)=>b.clone().addScaledVector(LAT,dl||0).addScaledVector(ANT,da||0).addScaledVector(UP,dy||0);
  const rad=p=>p.clone().sub(HC);                  // humerus başından dışa
  SHOULDER[s]={HC,GL,LAT,ANT};
  const off=.004;
  band(s,'omz-supraspinatus',[P(SF,0,-off,.004),P(GL,-.02,-.002,.025),P(HC,.004,-.002,.03),P(GTs,.002,0,.003)],{w0:.032,w1:.014,th0:.014,th1:.004,bel:.25,tend:.72,hint:(p,t)=>t<.5?UP:rad(p)});
  band(s,'omz-infraspinatus',[P(IF,0,-off,0),P(GL,-.03,-.02,-.01),P(HC,.005,-.03,.004),P(GTm,.003,-.002,0)],{w0:.05,w1:.016,th0:.012,th1:.004,bel:.2,tend:.75,hint:(p,t)=>t<.45?ANT.clone().negate():rad(p)});
  band(s,'omz-teres-minor',[P(TMo,0,-off,0),P(GL,-.012,-.022,-.032),P(HC,.004,-.028,-.018),P(GTi,.002,-.002,0)],{w0:.022,w1:.011,th0:.011,th1:.004,bel:.2,tend:.78,hint:(p,t)=>t<.45?ANT.clone().negate():rad(p)});
  band(s,'omz-subskapularis',[P(SS,0,off+.004,0),P(GL,-.025,.025,-.012),P(HC,0,.03,-.008),P(LT,0,.003,0)],{w0:.06,w1:.02,th0:.014,th1:.005,bel:.2,tend:.8,hint:(p,t)=>t<.5?ANT:rad(p)});
  // deltoid: üç bölüm, yarı saydam
  const dSpec={w0:.03,w1:.012,th0:.008,th1:.005,bel:.1,tend:.9,hint:p=>rad(p),saydam:.38};
  band(s,'omz-deltoid',[CLant,P(HC,.012,.032,.01),P(HC,.025,.02,-.045),DT],dSpec,{segName:'ön lifler'});
  band(s,'omz-deltoid',[P(ACl,.006,0,.002),P(HC,.034,0,.012),P(HC,.032,0,-.045),DT],Object.assign({},dSpec,{w0:.035}),{segName:'orta lifler'});
  band(s,'omz-deltoid',[P(ACp,0,-.006,0),P(HC,.012,-.034,.008),P(HC,.025,-.02,-.045),DT],dSpec,{segName:'arka lifler'});
  // biseps uzun başı
  const SGT=P(GL,.002,0,.014);
  tube({s},'omz-biseps-uzun',[SGT,P(HC,0,.006,.026),P(BG,.0,.004,.004),P(BG,.0,.004,-.03),P(BG,-.002,.006,-.07)],.0028);
  // bağlar
  tube({s},'omz-kk-bag',[P(CCb,0,0,.002),P(CCb.clone().lerp(CN,.5),0,0,0),P(CN,0,0,-.002)],.0035,{segName:'konoid'});
  tube({s},'omz-kk-bag',[P(CCb,.004,0,.002),P(CCb.clone().lerp(TZ,.5),0,0,0),P(TZ,0,0,-.002)],.0035,{segName:'trapezoid'});
  tube({s},'omz-ak-bag',[P(CLe,-.004,0,.004),P(CLe.clone().lerp(ACm,.5),0,0,.006),P(ACm,.004,0,.004)],.0028);
  band(s,'omz-ka-bag',[P(CO,0,0,.003),P(CO.clone().lerp(ACt,.5),0,0,.008),P(ACt,0,0,.002)],{w0:.012,w1:.012,th0:.003,th1:.003,bel:0,tend:2,hint:()=>UP,solid:true,kasRenk:false});
}
function buildKnee(){
  const sides=['R','L'].filter(s=>meshOf('distal-femur',s));
  if(!sides.length) return;
  const mx=sides.map(s=>cen(vertsOf(meshOf('distal-femur',s))).x).reduce((a,b)=>a+b,0)/sides.length;
  sides.forEach(s=>{
    const L=landmarks(s,mx); if(!L) return; KNEE[s]=L;
    const nC=L.MC.clone().add(L.LC).multiplyScalar(.5);
    // ÖÇB: lateral kondil iç yüzü posterosuperior → eminensin önü
    const acl0=pt(L,nC.clone().lerp(L.LC,.45),-.012,0,.012), acl1=pt(L,L.E,.011,.002,-.001);
    tube(L,'diz-ocb',[acl0,acl0.clone().lerp(acl1,.5).addScaledVector(L.A,.002),acl1],.0045);
    // AÇB: medial kondil iç yüzü anterior → posterior interkondiler sulkus (eklem çizgisinin ~1 cm altı)
    const pcl0=pt(L,nC.clone().lerp(L.MC,.45),.004,0,.014), pcl1=pt(L,L.E,-.024,0,-.011);
    tube(L,'diz-acb',[pcl0,pcl0.clone().lerp(pcl1,.5).addScaledVector(L.A,-.004),pcl1],.0052);
    // sMCL
    const mcl0=pt(L,L.ME,-.004,.002,0), mcl1=pt(L,L.MCLt,0,.002,0), mclJ=pt(L,mcl0.clone().lerp(mcl1,.45),0,.006,0);
    band(s,'diz-mkb',[mcl0,mclJ,mcl1],{w0:.013,w1:.012,th0:.003,th1:.003,bel:0,tend:2,hint:()=>L.M,solid:true});          // yassı bant
    // FCL
    const lcl0=pt(L,L.LE,-.003,-.002,0), lcl1=pt(L,L.FH,0,-.002,.004);
    tube(L,'diz-lkb',[lcl0,pt(L,lcl0.clone().lerp(lcl1,.5),0,-.004,0),lcl1],.0026);
    // patellar tendon
    const pt0=pt(L,L.PI,-.002,0,.004), pt1=pt(L,L.TT,.002,0,0);
    band(s,'diz-patellar-tendon',[pt0,pt(L,pt0.clone().lerp(pt1,.5),.004,0,0),pt1],{w0:.028,w1:.024,th0:.0048,th1:.005,bel:0,tend:2,hint:()=>L.A,solid:true});
    // kuadriseps
    const q1=pt(L,L.PS,.0,0,-.004);
    band(s,'diz-kuadriseps',[L.Q,pt(L,L.Q.clone().lerp(q1,.5),.003,0,0),q1],{w0:.034,w1:.034,th0:.007,th1:.007,bel:0,tend:2,hint:()=>L.A,solid:true});
    // menisküsler
    [['med','diz-med-menisk'],['lat','diz-lat-menisk']].forEach(([w,id])=>{
      const path=meniscusPath(L,w), segs={};
      A.segmentler.forEach(([sg,nm])=>{ const [s0,s1]=SEG_RANGE[sg];
        const mesh=new THREE.Mesh(wedgeGeom(path,s0,s1),softMat('menisk'));
        segs[sg]=addSoft(mesh,id,s,{seg:sg,segName:nm,axis:L.A.clone()}); });
      MENI[s+w]={path,segs,id};
    });
  });
  ['R','L'].forEach(s=>{ try{ buildShoulder(s); }catch(e){ console.error('omuz',s,e); } try{ buildAnkle(s,mx); }catch(e){ console.error('ayak bileği',s,e); } });
}

/* ---- omurga: birleşik ağı omurlara ayır ---- */
const VERT={n:0,kaynak:''};
function splitSpine(){
  const keys=['ust-servikal','subaksiyel-servikal','torakal','lomber'];
  let src=[]; keys.forEach(k=>(byRegion[k]||[]).forEach(m=>src.push(m)));
  const ctxSp=ctxMeshes.find(m=>m.userData.k==='_omurga');
  const fromCtx=!src.length; if(fromCtx){ if(!ctxSp) return; src=[ctxSp]; }
  const comps=[];
  src.forEach(m=>{
    const g=m.geometry, pos=g.attributes.position, nor=g.attributes.normal, clr=g.attributes.color, idx=g.index.array, n=pos.count;
    const par=new Int32Array(n); for(let i=0;i<n;i++) par[i]=i;
    const f=x=>{ while(par[x]!==x){ par[x]=par[par[x]]; x=par[x]; } return x; };
    const uni=(a,b)=>{ a=f(a); b=f(b); if(a!==b) par[b]=a; };
    for(let i=0;i<idx.length;i+=3){ uni(idx[i],idx[i+1]); uni(idx[i],idx[i+2]); }
    const groups=new Map();
    for(let i=0;i<n;i++){ const r=f(i); let G=groups.get(r); if(!G){ G={v:[],t:[]}; groups.set(r,G); } G.v.push(i); }
    for(let i=0;i<idx.length;i+=3) groups.get(f(idx[i])).t.push(idx[i],idx[i+1],idx[i+2]);
    groups.forEach(G=>{
      if(G.t.length<60) return;
      const map=new Map(), P=new Float32Array(G.v.length*3), N=new Float32Array(G.v.length*3), K=new Float32Array(G.v.length*3); let cy=0;
      G.v.forEach((vi,j)=>{ map.set(vi,j); P[j*3]=pos.getX(vi); P[j*3+1]=pos.getY(vi); P[j*3+2]=pos.getZ(vi); if(nor){ N[j*3]=nor.getX(vi); N[j*3+1]=nor.getY(vi); N[j*3+2]=nor.getZ(vi); } if(clr){ K[j*3]=clr.getX(vi); K[j*3+1]=clr.getY(vi); K[j*3+2]=clr.getZ(vi); } cy+=P[j*3+1]; });
      const I=G.v.length>65535?new Uint32Array(G.t.length):new Uint16Array(G.t.length); G.t.forEach((vi,j)=>I[j]=map.get(vi));
      const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(P,3));
      if(nor) geo.setAttribute('normal',new THREE.BufferAttribute(N,3)); else geo.computeVertexNormals();
      if(clr) geo.setAttribute('color',new THREE.BufferAttribute(K,3)); geo.setIndex(new THREE.BufferAttribute(I,1)); geo.computeBoundingSphere(); geo.computeBoundingBox();
      comps.push({geo,cy:cy/G.v.length,region:fromCtx?null:m.userData.k});
    });
  });
  if(comps.length<2) return;
  comps.sort((a,b)=>b.cy-a.cy);
  const STD=[...['C1','C2'].map(x=>[x,'ust-servikal']),...[3,4,5,6,7].map(i=>['C'+i,'subaksiyel-servikal']),...Array.from({length:12},(_,i)=>['T'+(i+1),'torakal']),...[1,2,3,4,5].map(i=>['L'+i,'lomber'])];
  let labels;
  if(comps.length===24) labels=STD;
  else if(!fromCtx){ const off={'ust-servikal':['C',1],'subaksiyel-servikal':['C',3],'torakal':['T',1],'lomber':['L',1]}, cnt={};
    labels=comps.map(c=>{ const k=c.region, j=cnt[k]=(cnt[k]||0)+1; return [off[k][0]+(off[k][1]+j-1),k]; }); }
  else labels=comps.map((c,i)=>['Omur '+(i+1), i<2?'ust-servikal':i<7?'subaksiyel-servikal':i<19?'torakal':'lomber']);
  const NM={C1:'Atlas (C1)',C2:'Aksis (C2)'};
  // eski ağları kaldır
  src.forEach(m=>{ m.visible=false; const pi=parts.indexOf(m); if(pi>=0) parts.splice(pi,1); keys.forEach(k=>{ const a=byRegion[k]; if(a){ const j=a.indexOf(m); if(j>=0) a.splice(j,1); } }); });
  if(ctxSp){ ctxSp.visible=false; const ci=ctxMeshes.indexOf(ctxSp); if(ci>=0) ctxMeshes.splice(ci,1); }
  comps.forEach((c,i)=>{
    const [lab,reg]=labels[i];
    const m=new THREE.Mesh(c.geo,kemikMat());
    const sid='V'+lab; SIDE[sid]=lab;
    m.userData={k:reg,side:sid,label:NM[lab]||(lab+' omuru'),axis:V3(0,-1,0),vert:true};
    root.add(m); parts.push(m); (byRegion[reg]=byRegion[reg]||[]).push(m);
  });
  VERT.n=comps.length; VERT.kaynak=fromCtx?'bağlam ağı':'bölge ağları';
}

/* ---- anatomik bağlar, rotator manşet, tutunma alanları ---- */
const LIG={};                    // side -> id -> {o:{p,bone,tag},i:{...},pts,w0,w1,th,mesh}
const FOOT={};                   // tutunma alanı ağları (önbellek)
const EMBED={toplam:0,icerde:0,ayrinti:[]};
function normalsOf(mesh){ const n=mesh.geometry.attributes.normal, out=[]; for(let i=0;i<n.count;i++) out.push(V3(n.getX(i),n.getY(i),n.getZ(i)).normalize()); return out; }
/* örneklenmiş kemik nokta bulutu: en yakın yüzey noktası + normal */
function cloud(meshes,step){ const P=[],N=[]; meshes.filter(Boolean).forEach(m=>{ const p=m.geometry.attributes.position, n=m.geometry.attributes.normal;
    for(let i=0;i<p.count;i+=step||1){ P.push(V3(p.getX(i),p.getY(i),p.getZ(i))); N.push(V3(n.getX(i),n.getY(i),n.getZ(i)).normalize()); } }); return {P,N}; }
function nearest(C,q){ let b=-1,d=1e9; for(let i=0;i<C.P.length;i++){ const x=C.P[i].x-q.x,y=C.P[i].y-q.y,z=C.P[i].z-q.z, e=x*x+y*y+z*z; if(e<d){d=e;b=i;} } return {p:C.P[b],n:C.N[b],d:Math.sqrt(d)}; }
/* yassı bant (dikdörtgen kesit) geometrisi */
function ribbonGeom(pts,widths,thick,nrm){
  const N=pts.length-1, pos=[], idx=[];
  for(let i=0;i<=N;i++){
    const t=pts[Math.min(N,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize();
    let n=nrm[i].clone(); n.addScaledVector(t,-n.dot(t)); if(n.lengthSq()<1e-8) n=V3(0,1,0); n.normalize();
    const b=t.clone().cross(n).normalize(), w=widths[i]/2, h=thick/2;
    [[-w,-h],[w,-h],[w,h],[-w,h]].forEach(([x,y])=>{ const q=pts[i].clone().addScaledVector(b,x).addScaledVector(n,y); pos.push(q.x,q.y,q.z); });
  }
  for(let i=0;i<N;i++) for(let k=0;k<4;k++){ const a=i*4+k, c=i*4+(k+1)%4, d=a+4, e=c+4; idx.push(a,d,c, c,d,e); }
  idx.push(0,2,1, 0,3,2); const L=N*4; idx.push(L,L+1,L+2, L,L+2,L+3);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
/* başlangıç–sonlanma arası eğri; kemik bulutuna gömülmeyecek şekilde dışarı itilir */
function ligPath(C,o,i,bulge,out,n,th){
  n=n||24; const pts=[];
  for(let k=0;k<=n;k++){ const t=k/n; const p=o.clone().lerp(i,t).addScaledVector(out,bulge*Math.sin(Math.PI*t)); pts.push(p); }
  const clear=th/2+.0006;
  for(let it=0;it<8;it++){
    for(let k=1;k<n;k++){ const q=nearest(C,pts[k]); const s=pts[k].clone().sub(q.p).dot(q.n); if(s<clear) pts[k].addScaledVector(q.n,Math.min(.004,clear-s)); }
    for(let r=0;r<2;r++) for(let k=1;k<n;k++) pts[k]=pts[k-1].clone().add(pts[k+1]).multiplyScalar(.25).addScaledVector(pts[k],.5);
  }
  // tek, düzgün bant normali: dış yön + uç normallerinin ortalaması (bükülme olmasın)
  const n0=out.clone().multiplyScalar(.6).add(nearest(C,o).n.clone().add(nearest(C,i).n).multiplyScalar(.2)).normalize();
  const nrm=pts.map(()=>n0.clone()); let bad=0;
  for(let k=2;k<n-1;k++){ const q=nearest(C,pts[k]); if(pts[k].clone().sub(q.p).dot(q.n)<0) bad++; }
  return {pts,nrm,bad};
}
function ligament(s,C,id,o,i,spec){
  const S=SID[id]; if(!S) return null;
  const pp=ligPath(C,o.p,i.p,spec.bulge||.002,spec.out,18,spec.th||.002);
  const N=pp.pts.length-1, w=pp.pts.map((_,k)=>(spec.w0||.004)+((spec.w1||spec.w0||.004)-(spec.w0||.004))*k/N);
  const m=new THREE.Mesh(ribbonGeom(pp.pts,w,spec.th||.002,pp.nrm),softMat('bag'));
  const curve=new THREE.CatmullRomCurve3(pp.pts);
  addSoft(m,id,s,{curve,r:Math.max(...w)/2,axis:i.p.clone().sub(o.p).normalize(),rib:{w,th:spec.th||.002,nrm:pp.nrm,pts:pp.pts}});
  if(S.ust){ (byRegion[S.ust]=byRegion[S.ust]||[]).push(m); const U=SID[S.ust]; if(U&&U.ust) (byRegion[U.ust]=byRegion[U.ust]||[]).push(m); }
  (LIG[s]=LIG[s]||{})[id]={o,i,pts:pp.pts,w,th:spec.th||.002,mesh:m,nrm:pp.nrm};
  EMBED.toplam++; if(pp.bad){ EMBED.icerde++; EMBED.ayrinti.push(id+' ('+s+'): '+pp.bad+' örnek'); }
  return m;
}
/* kemik üzerindeki tutunma alanı yaması */
function patch(bone,c,r,color){
  const g=bone.geometry, p=g.attributes.position, nn=g.attributes.normal, ix=g.index.array, pos=[];
  const v=j=>V3(p.getX(j),p.getY(j),p.getZ(j));
  for(let t=0;t<ix.length;t+=3){ const a=v(ix[t]),b=v(ix[t+1]),d=v(ix[t+2]); const ce=a.clone().add(b).add(d).multiplyScalar(1/3); if(ce.distanceTo(c)>r) continue;
    [ix[t],ix[t+1],ix[t+2]].forEach(j=>{ const q=v(j).addScaledVector(V3(nn.getX(j),nn.getY(j),nn.getZ(j)).normalize(),.0005); pos.push(q.x,q.y,q.z); }); }
  if(!pos.length) return null;
  const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); G.computeVertexNormals();
  const m=new THREE.Mesh(G,new THREE.MeshStandardMaterial({color:hx(color),roughness:.5,emissive:hx(color),emissiveIntensity:.25,polygonOffset:true,polygonOffsetFactor:-2}));
  m.renderOrder=4; return m;
}
const FOOTCOL={'başlangıç':0x2fb36b,'sonlanma':0xc04ad6};
function showFootprints(k,side,on){
  Object.values(FOOT).forEach(a=>a.forEach(m=>m.visible=false));
  if(!on||!k) return;
  const key=k+side; if(!FOOT[key]){ FOOT[key]=[];
    const ids=[k,...A.yapilar.filter(s=>s.ust===k).map(s=>s.id)];
    ids.forEach(id=>{ const L=(LIG[side]||{})[id]; if(!L) return;
      [['başlangıç',L.o],['sonlanma',L.i]].forEach(([rol,e])=>{ if(!e.bone) return; const m=patch(e.bone,e.p,e.r||.004,FOOTCOL[rol]); if(m){ m.userData={footprint:true,side}; root.add(m); FOOT[key].push(m); } }); }); }
  FOOT[key].forEach(m=>m.visible=true);
}

/* ---- ayak bileği: tutunma alanlarına göre yeniden ---- */
function buildAnkle(s,mx){
  const T=meshOf('distal-tibia',s), Ts=meshOf('tibia-saft',s), Fi=meshOf('fibula',s), Ta=meshOf('talus',s), Ca=meshOf('kalkaneus',s);
  const MMm=labMesh('malleol',s,'Medial malleol'), LMm=labMesh('malleol',s,'Lateral malleol'), Na=labMesh('orta-ayak',s,'Naviküler');
  if(!T||!Ta||!Ca||!MMm||!LMm||!Na) return;
  const tvD=vertsOf(T), tv=[...tvD,...(Ts?vertsOf(Ts):[])], lmv=vertsOf(LMm), fv=[...lmv,...(Fi?vertsOf(Fi):[])], mm=vertsOf(MMm), tav=vertsOf(Ta), cav=vertsOf(Ca), nav=vertsOf(Na);
  const caC=cen(cav), naC=cen(nav), Av=naC.clone().sub(caC); Av.y=0; const A_=Av.normalize();
  const tC=cen(tvD), M=V3(Math.sign(mx-tC.x)||1,0,0);
  const a=v=>v.dot(A_), m=v=>v.dot(M);
  const Ty=Math.min(...tvD.map(v=>v.y));                    // plafond en alt nokta
  const near=(arr,y0,y1)=>arr.filter(v=>v.y>y0&&v.y<y1);
  const LMt=argmax(fv,v=>-v.y);
  // tibia: Chaput (anterolateral), Volkmann (posterolateral), incisura, posterior kenar
  const CH=argmax(near(tvD,Ty+.004,Ty+.012),v=>a(v)-1.2*m(v));
  const CHm=argmax(near(tvD,Ty+.001,Ty+.006),v=>a(v)-.25*m(v));   // plafond ön kenarı, daha medial (distal fasikül)
  const VO=argmax(near(tvD,Ty+.006,Ty+.016),v=>-a(v)-1.2*m(v));
  const TPm=argmax(near(tvD,Ty-.001,Ty+.005),v=>-a(v)-.5*m(v));   // fibular çentiğin posteroinferior köşesi / arka kenar
  // fibula: ön tüberkül (Wagstaffe), arka kenar, malleoler fossa, medial yüz
  const FAi=argmax(near(fv,LMt.y+.013,LMt.y+.026),v=>a(v)+.6*m(v));
  const FAd=argmax(near(fv,LMt.y+.008,LMt.y+.014),v=>a(v)+.4*m(v));
  const FPi=argmax(near(fv,LMt.y+.014,LMt.y+.028),v=>-a(v)+.4*m(v));
  const LMf=argmax(near(fv,LMt.y+.006,LMt.y+.018),v=>-a(v)*.7+m(v));
  const LMa=argmax(near(fv,LMt.y+.002,LMt.y+.014),v=>a(v));
  // medial malleol
  const MMt=argmax(mm,v=>-v.y), AC=argmax(near(mm,MMt.y,MMt.y+.012),v=>a(v)+.3*m(v)), PC=argmax(near(mm,MMt.y,MMt.y+.012),v=>-a(v)+.3*m(v));
  const ICG=argmax(near(mm,MMt.y+.003,MMt.y+.012),v=>-m(v)-Math.abs(a(v)-(a(AC)+a(PC))/2)*2);
  // talus / kalkaneus / naviküler
  const taTop=Math.max(...tav.map(v=>v.y));
  const TaMN=argmax(near(tav,taTop-.022,taTop-.008),v=>m(v)+.5*a(v));
  const TaPM=argmax(near(tav,taTop-.016,taTop-.006),v=>m(v)-.8*a(v));
  const TaPMi=argmax(near(tav,taTop-.026,taTop-.014),v=>m(v)*.6-a(v));
  const TaLN=argmax(tav,v=>a(v)-m(v)*.8-v.y*.3), TaPLt=argmax(near(tav,LMf.y-.016,LMf.y+.002),v=>-a(v)*1.2-m(v)*.3);
  const NT=argmax(nav,v=>m(v)-v.y*.3), NDM=argmax(nav,v=>m(v)*.6+v.y*.4);
  const caTop=cav.filter(v=>v.y>caC.y), ST=argmax(caTop,v=>m(v));
  const CFLc=argmax(near(cav,LMt.y-.035,LMt.y-.012),v=>-m(v)-Math.abs(a(v)-(a(LMt)-.008))*1.5);
  const SPm=ST.clone().lerp(NT,.5).addScaledVector(UP,.002).addScaledVector(M,.004);
  ANKLE[s]={C:cen(tav),A:A_,M,Ty,taTop,LMt,CH,VO,FAi,FPi,ICG,AC,PC,TaMN,TaPM,TPm,LMf,tC};
  const fibMesh=Fi, bon={tib:T,lm:LMm,fib:Fi,mm:MMm,ta:Ta,ca:Ca,na:Na};
  const C=cloud([T,LMm,Fi,MMm,Ta,Ca,Na],2);
  const E=(p,bone,r,tag)=>({p:p.clone(),bone,r,tag});
  const Lg=(id,o,i,spec)=>ligament(s,C,id,o,i,spec);
  const ant=A_, post=A_.clone().negate(), med=M, lat=M.clone().negate();
  // sindesmoz
  Lg('ayb-aitfl',E(CH,T,.007,'tib'),E(FAi,LMm,.005,'fibD'),{w0:.014,w1:.009,th:.0022,out:ant,bulge:.002});
  Lg('ayb-dfas',E(CHm,T,.004,'tib'),E(FAd,LMm,.003,'fibD'),{w0:.005,w1:.004,th:.0018,out:ant,bulge:.0015});
  Lg('ayb-pitfl',E(VO,T,.009,'tib'),E(FPi,LMm,.006,'fibD'),{w0:.018,w1:.011,th:.0025,out:post,bulge:.002});
  Lg('ayb-tl',E(TPm,T,.005,'tib'),E(LMf.clone().addScaledVector(UP,.004),LMm,.004,'fibD'),{w0:.006,w1:.005,th:.003,out:post,bulge:.001});
  // IOL: incisura içinde birkaç kısa lif (tibiada proksimal → fibulada distal)
  for(let j=0;j<4;j++){ const y=Ty+.012+j*.007;
    const tp=argmax(near(tvD.concat(Ts?vertsOf(Ts):[]),y-.002,y+.002),v=>-m(v)), fp=argmax(near(fv,y-.008,y-.004),v=>m(v)-Math.abs(a(v)-a(tp))*2);
    if(tp&&fp) Lg('ayb-iol',E(tp,T,.003,'tib'),E(fp,Fi||LMm,.003,'fibD'),{w0:.006,w1:.006,th:.0015,out:ant,bulge:0}); }
  // deltoid — yüzeyel (ön kolikulus), derin (interkolliküler oluk / arka kolikulus)
  Lg('ayb-dl-tn',E(AC,MMm,.004,'mm'),E(NDM,Na,.005,'foot'),{w0:.006,w1:.008,th:.0016,out:med,bulge:.003});
  Lg('ayb-dl-ts',E(AC.clone().addScaledVector(post,.003),MMm,.004,'mm'),E(SPm,Ca,.005,'foot'),{w0:.007,w1:.009,th:.0018,out:med,bulge:.003});
  Lg('ayb-dl-tc',E(AC.clone().addScaledVector(post,.006),MMm,.004,'mm'),E(ST,Ca,.005,'foot'),{w0:.007,w1:.008,th:.0018,out:med,bulge:.003});
  Lg('ayb-dl-spt',E(PC,MMm,.004,'mm'),E(TaPMi,Ta,.004,'foot'),{w0:.006,w1:.006,th:.0016,out:med,bulge:.003});
  Lg('ayb-dl-dat',E(ICG.clone().addScaledVector(ant,.003),MMm,.003,'mm'),E(TaMN,Ta,.004,'foot'),{w0:.005,w1:.006,th:.0024,out:med,bulge:.0008});
  Lg('ayb-dl-dpt',E(ICG.clone().addScaledVector(post,.002),MMm,.004,'mm'),E(TaPM,Ta,.006,'foot'),{w0:.009,w1:.012,th:.0035,out:med,bulge:.0008});
  Lg('ayb-spring',E(ST,Ca,.005,'foot'),E(NT,Na,.005,'foot'),{w0:.009,w1:.010,th:.0025,out:med.clone().addScaledVector(UP,-.6).normalize(),bulge:.004});
  // lateral kollateral
  Lg('ayb-atfl',E(LMa,LMm,.004,'fibD'),E(TaLN,Ta,.004,'foot'),{w0:.007,w1:.008,th:.0018,out:lat.clone().add(ant).normalize(),bulge:.002});
  Lg('ayb-cfl',E(LMt,LMm,.004,'fibD'),E(CFLc,Ca,.005,'foot'),{w0:.005,w1:.005,th:.0022,out:lat,bulge:.003});
  Lg('ayb-ptfl',E(LMf,LMm,.004,'fibD'),E(TaPLt,Ta,.004,'foot'),{w0:.006,w1:.007,th:.0022,out:post,bulge:.0015});
};

/* ---- rotator manşet: kas gövdesi fossa yüzeyine oturan katman, tendon ayrı ağ ---- */
function loft(rows,colorK,mat){ // rows: [[{p,n,th}]]  (her satır eşit sayıda nokta) → kapalı kabuk
  const R=rows.length, K=rows[0].length, pos=[], idx=[];
  rows.forEach(r=>r.forEach(q=>{ const t=q.p.clone().addScaledVector(q.n,q.th); pos.push(t.x,t.y,t.z); }));
  rows.forEach(r=>r.forEach(q=>{ const b=q.p.clone().addScaledVector(q.n,.0006); pos.push(b.x,b.y,b.z); }));
  const B=R*K, id=(i,k,bot)=>(bot?B:0)+i*K+k;
  for(let i=0;i<R-1;i++) for(let k=0;k<K-1;k++){ idx.push(id(i,k),id(i+1,k),id(i,k+1), id(i,k+1),id(i+1,k),id(i+1,k+1)); idx.push(id(i,k,1),id(i,k+1,1),id(i+1,k,1), id(i,k+1,1),id(i+1,k+1,1),id(i+1,k,1)); }
  for(let i=0;i<R-1;i++){ [0,K-1].forEach((k,j)=>{ const a=id(i,k),b=id(i+1,k),c=id(i,k,1),d=id(i+1,k,1); if(j) idx.push(a,b,c, c,b,d); else idx.push(a,c,b, c,d,b); }); }
  for(let k=0;k<K-1;k++){ [0,R-1].forEach((i,j)=>{ const a=id(i,k),b=id(i,k+1),c=id(i,k,1),d=id(i,k+1,1); if(j) idx.push(a,c,b, b,c,d); else idx.push(a,b,c, b,d,c); }); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
const cuffMat=()=>new THREE.MeshStandardMaterial({color:hx(0xa8483f),roughness:.7,metalness:0});
const tendMat=()=>new THREE.MeshStandardMaterial({color:hx(0xe0d2b2),roughness:.55,metalness:0});
function buildShoulder(s){
  omuzTemel(s);                                       // deltoid, biseps, bağlar ve işaret noktaları
  const keep=['omz-supraspinatus','omz-infraspinatus','omz-teres-minor','omz-subskapularis'];
  // eski manşet bantlarını kaldır
  SOFT.filter(m=>m.userData.side===s&&keep.includes(m.userData.k)).forEach(m=>{ root.remove(m); [SOFT,parts,byRegion[m.userData.k]].forEach(a=>{ const j=a.indexOf(m); if(j>=0) a.splice(j,1); }); });
  const Sk=meshOf('skapula',s), H=meshOf('proksimal-humerus',s), SH=SHOULDER[s]; if(!Sk||!H||!SH) return;
  let {HC,GL,LAT,ANT}=SH; const lat=v=>v.dot(LAT), ant=v=>v.dot(ANT);
  const sv=vertsOf(Sk), sn=normalsOf(Sk), hv=vertsOf(H);
  const hTop=Math.max(...hv.map(v=>v.y)), head=hv.filter(v=>v.y>hTop-.03);
  const _ds=head.map(v=>v.distanceTo(HC)).sort((a,b)=>a-b); const Rh=_ds[Math.floor(_ds.length*.6)];
  const P=[],N=[]; sv.forEach((v,i)=>{ P.push(v); N.push(sn[i]); });
  // skapula düzlemine göre çerçeve (PCA): e1 dikey kenar boyu, e2 lateral, e3 düzlem normali (arkaya)
  const sc=cen(sv), cov=[[0,0,0],[0,0,0],[0,0,0]]; sv.forEach(v=>{ const d=[v.x-sc.x,v.y-sc.y,v.z-sc.z]; for(let i=0;i<3;i++) for(let j=0;j<3;j++) cov[i][j]+=d[i]*d[j]; });
  const mul=v=>V3(cov[0][0]*v.x+cov[0][1]*v.y+cov[0][2]*v.z,cov[1][0]*v.x+cov[1][1]*v.y+cov[1][2]*v.z,cov[2][0]*v.x+cov[2][1]*v.y+cov[2][2]*v.z);
  const eig=(v0,orth)=>{ let v=v0.clone(); for(let k=0;k<60;k++){ v=mul(v); orth.forEach(o=>v.addScaledVector(o,-v.dot(o))); v.normalize(); } return v; };
  const e1=eig(V3(0,1,0),[]); const e2=eig(LAT.clone(),[e1]); const e3=e1.clone().cross(e2).normalize(); if(e3.dot(ANT)>0) e3.negate(); if(e2.dot(LAT)<0) e2.negate(); if(e1.y<0) e1.negate();
  const LAT0=LAT, ANT0=ANT;
  LAT=e2; ANT=e3.clone().negate();   // bu bölümde lat/ant skapula düzlemine göre
  const vv=v=>v.dot(e1);
  const latMin=Math.min(...sv.map(lat)), latG=lat(GL);
  const POST=[], ANTV=[]; P.forEach((v,i)=>{ const d=N[i].dot(ANT); if(d<-.3) POST.push(i); else if(d>.3) ANTV.push(i); });
  // spina hattı: her lateral dilimde en arkadaki arka yüz noktasının y’si
  const NB=24, bw=(latG-.02-latMin)/NB, spineY=[];
  for(let b=0;b<NB;b++){ const l0=latMin+b*bw, l1=l0+bw, ids=POST.filter(i=>lat(P[i])>=l0&&lat(P[i])<l1); spineY.push(ids.length?vv(P[argmax(ids,i=>-ant(P[i]))]):null); }
  for(let b=0;b<NB;b++) if(spineY[b]==null) spineY[b]=spineY[b-1]!=null?spineY[b-1]:spineY.find(x=>x!=null);
  const ySp=l=>{ const b=Math.max(0,Math.min(NB-1,Math.floor((l-latMin)/bw))); return spineY[b]; };
  // yan kenar (lateral border) u(v)
  const vMin=Math.min(...sv.map(vv)), vG=vv(GL);
  const lbBins={}; sv.forEach(v=>{ const b=Math.round(vv(v)/.004); lbBins[b]=Math.max(lbBins[b]==null?-9:lbBins[b],lat(v)); });
  const lb=v=>{ const b=Math.round(v/.004); return lbBins[b]!=null?lbBins[b]:latG; };
  const triRegion=(pred,thick,dirN)=>{ // kemik üçgenlerinden yüzeye oturan kas katmanı
    const g=Sk.geometry, pa=g.attributes.position, na=g.attributes.normal, ix=g.index.array, pos=[], used=[];
    const V=j=>V3(pa.getX(j),pa.getY(j),pa.getZ(j)), Nn=j=>V3(na.getX(j),na.getY(j),na.getZ(j)).normalize();
    const sel=[]; for(let t=0;t<ix.length;t+=3){ const a=V(ix[t]),b=V(ix[t+1]),c=V(ix[t+2]); const ce=a.clone().add(b).add(c).multiplyScalar(1/3);
      const fn=b.clone().sub(a).cross(c.clone().sub(a)).normalize(); if(!pred(ce,fn)) continue; used.push(ce); sel.push(t); }
    if(!used.length) return null;
    const us=used.map(lat), u0=Math.min(...us), u1=Math.max(...us), vb={};
    used.forEach(c=>{ const k=Math.round(lat(c)/.005), y=vv(c); const o=vb[k]||(vb[k]=[9,-9]); o[0]=Math.min(o[0],y); o[1]=Math.max(o[1],y); });
    const edge=q=>{ const u=lat(q), y=vv(q), o=vb[Math.round(u/.005)]||[y,y]; return sm(Math.min(u-u0,u1-u,y-o[0],o[1]-y)/.008); };
    sel.forEach(t=>[ix[t],ix[t+1],ix[t+2]].forEach(j=>{ const q=V(j); const th=.0018+thick(q)*edge(q); q.addScaledVector(Nn(j).multiplyScalar(.25).addScaledVector(dirN,.75).normalize(),th); pos.push(q.x,q.y,q.z); }));
    if(pos.length<90) return null;
    const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); G.computeVertexNormals(); G.computeBoundingSphere();
    const m=new THREE.Mesh(G,cuffMat()); m.material.side=THREE.DoubleSide; return {m,used}; };
  const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const belly=(id,pred,thick,dirN)=>{ const r=triRegion(pred,thick,dirN||e3); if(!r) return null; addSoft(r.m,id,s,{katman:'kas',segName:'kas gövdesi'}); (byRegion['omz-rotator-manset']=byRegion['omz-rotator-manset']||[]).push(r.m);
    const o=cen(r.used); (LIG[s]=LIG[s]||{})[id]=(LIG[s][id]||{}); LIG[s][id].o={p:o,bone:Sk,r:.01}; return r; };
  const lat0=v=>v.dot(LAT0), ant0=v=>v.dot(ANT0);
  const band_=(y0,y1)=>hv.filter(v=>v.y>hTop-y1&&v.y<hTop-y0);
  const GTsup=argmax(band_(.003,.012),v=>lat0(v)+.8*ant0(v)), GTmid=argmax(band_(.008,.022),v=>lat0(v)-.9*ant0(v)), GTinf=argmax(band_(.020,.036),v=>.35*lat0(v)-ant0(v));
  const LTt=argmax(band_(.014,.030),v=>ant0(v)-.2*lat0(v));
  SHOULDER[s].FP={GTsup,GTmid,GTinf,LTt,Rh};
  const tendon=(id,J,via,F,w0,w1)=>{ // J: kas–tendon bileşkesi; via: humerus başının üstünden geçiş yönü; F: footprint
    const dJ=J.clone().sub(HC).normalize(), dF=F.clone().sub(HC).normalize(), R0=J.distanceTo(HC), R1=Rh+.0035, pts=[], n=26;
    for(let k=0;k<=n;k++){ const t=k/n; let d; if(t<.5){ d=dJ.clone().lerp(via,t*2).normalize(); } else { d=via.clone().lerp(dF,(t-.5)*2).normalize(); }
      const r=R0+(R1-R0)*sm(Math.min(1,t*2.2)); pts.push(HC.clone().addScaledVector(d,k===n?F.distanceTo(HC)+.0015:Math.max(r,R1))); }
    pts[0]=J.clone();
    for(let r=0;r<3;r++) for(let k=1;k<n;k++) pts[k]=pts[k-1].clone().add(pts[k+1]).multiplyScalar(.25).addScaledVector(pts[k],.5);
    const nrm=pts.map(p=>p.clone().sub(HC).normalize()), w=pts.map((_,k)=>w0+(w1-w0)*k/n);
    const m=new THREE.Mesh(ribbonGeom(pts,w,.0025,nrm),tendMat());
    addSoft(m,id,s,{katman:'tendon',segName:'tendon',curve:new THREE.CatmullRomCurve3(pts),r:Math.max(w0,w1)/2,axis:dF,rib:{w,th:.0025,nrm,pts}});
    (byRegion['omz-rotator-manset']=byRegion['omz-rotator-manset']||[]).push(m);
    (LIG[s]=LIG[s]||{})[id]=(LIG[s][id]||{}); LIG[s][id].i={p:F.clone(),bone:H,r:.006}; return m; };
  const junction=(used,uMax,lift)=>{ const lat_=used.filter(c=>lat(c)>uMax-.012); return cen(lat_.length?lat_:used).addScaledVector(lift,.006); };
  // ince skapula plağı: her (u,v) hücresinde orta yüzeyin e3 koordinatı; arka/ön yüz buna göre ayrılır
  const midB={}; sv.forEach(v=>{ const k=Math.round(lat(v)/.008)+'_'+Math.round(vv(v)/.008); const o=midB[k]||(midB[k]=[0,0,9,-9]); const w=v.dot(e3); o[0]+=w; o[1]++; o[2]=Math.min(o[2],w); o[3]=Math.max(o[3],w); });
  const side=(c,fn)=>{ const o=midB[Math.round(lat(c)/.008)+'_'+Math.round(vv(c)/.008)]; if(o&&o[3]-o[2]>.003) return c.dot(e3)>(o[2]+o[3])/2?1:-1; const d=fn.dot(e3); return d>.3?1:d<-.3?-1:0; };
  const post=(c,fn)=>side(c,fn)>0&&fn.dot(e3)>-.2, antF=(c,fn)=>side(c,fn)<0&&fn.dot(e3)<.2;
  const uEnd=latG-.028;
  try{ const r=belly('omz-supraspinatus',(c,fn)=>post(c,fn)&&vv(c)>ySp(lat(c))+.003&&lat(c)<uEnd&&lat(c)>latMin+.004,q=>.003+.009*sm((lat(q)-latMin)/(.04)));
    if(r) tendon('omz-supraspinatus',junction(r.used,uEnd,e1),UP.clone().addScaledVector(LAT0,.3).normalize(),GTsup,.013,.010); }catch(e){ console.warn('supraspinatus',e); }
  try{ const r=belly('omz-infraspinatus',(c,fn)=>post(c,fn)&&vv(c)<ySp(lat(c))-.004&&lat(c)<uEnd&&lat(c)>latMin+.004&&vv(c)>vMin+.03&&!(lat(c)>lb(vv(c))-.016&&vv(c)<vG-.025),q=>.003+.008*sm((lat(q)-latMin)/.05));
    if(r) tendon('omz-infraspinatus',junction(r.used,uEnd,e3),ANT0.clone().negate().addScaledVector(UP,.25).normalize(),GTmid,.016,.013); }catch(e){ console.warn('infraspinatus',e); }
  try{ const r=belly('omz-teres-minor',(c,fn)=>post(c,fn)&&lat(c)>lb(vv(c))-.016&&vv(c)<vG-.025&&vv(c)>vG-.09,q=>.007);
    if(r) tendon('omz-teres-minor',junction(r.used,Math.max(...r.used.map(lat)),e3),ANT0.clone().negate().addScaledVector(UP,-.25).normalize(),GTinf,.010,.009); }catch(e){ console.warn('teres minör',e); }
  try{ const r=belly('omz-subskapularis',(c,fn)=>antF(c,fn)&&lat(c)<uEnd&&lat(c)>latMin+.004,q=>.003+.009*sm((lat(q)-latMin)/.05),e3.clone().negate());
    if(r) tendon('omz-subskapularis',junction(r.used,uEnd,e3.clone().negate()),ANT0.clone(),LTt,.016,.013); }catch(e){ console.warn('subskapularis',e); }
};

/* ---- bone (aksesuar; anatomik nesne değil, seçilemez) ---- */
const ACC={group:new THREE.Group(),ok:false};
function buildCap(){
  const K=ctxMeshes.find(m=>m.userData.k==='_kafa'); if(!K) return;
  const hv=vertsOf(K), yT=Math.max(...hv.map(v=>v.y)), yB=Math.min(...hv.map(v=>v.y)), Hh=yT-yB;
  const ANTb=(KNEE.R||KNEE.L||{A:V3(0,0,1)}).A.clone().normalize();
  const top=hv.filter(v=>v.y>yT-Hh*.55), c=cen(top); c.y=yT-Hh*.42;
  const RGT=UP.clone().cross(ANTb).normalize();
  const NA=56, NE=14, rad=[];
  const bin=new Map(); hv.forEach(v=>{ const d=v.clone().sub(c), r=d.length(); if(r<1e-6) return; d.normalize();
    const el=Math.asin(Math.max(-1,Math.min(1,d.y))), az=Math.atan2(d.dot(RGT),d.dot(ANTb));
    const ia=Math.round((az+Math.PI)/(2*Math.PI)*NA)%NA, ie=Math.round(el/(Math.PI/2)*NE*1.6); const key=ia+','+ie; bin.set(key,Math.max(bin.get(key)||0,r)); });
  const brim=az=>{ const f=(Math.cos(az)+1)/2; return THREE.MathUtils.degToRad(8+20*f); };   // önde daha yüksek kenar
  const pos=[], uv=[], idx=[];
  const R=(ia,el)=>{ let best=0; for(let da=-1;da<=1;da++) for(let de=-1;de<=1;de++){ const v=bin.get(((ia+da+NA)%NA)+','+(Math.round(el/(Math.PI/2)*NE*1.6)+de)); if(v) best=Math.max(best,v); } return best; };
  for(let j=0;j<=NE;j++) for(let i=0;i<=NA;i++){ const az=-Math.PI+2*Math.PI*i/NA, el0=brim(az), el=el0+(Math.PI/2-el0)*j/NE;
    let r=R(i%NA,el)||Hh*.42; r+=.004; const d=ANTb.clone().multiplyScalar(Math.cos(el)*Math.cos(az)).addScaledVector(RGT,Math.cos(el)*Math.sin(az)).addScaledVector(UP,Math.sin(el));
    const p=c.clone().addScaledVector(d,r); pos.push(p.x,p.y,p.z); uv.push(i/NA,j/NE); }
  // pürüzsüzleştir (yarıçap gürültüsü)
  for(let pass=0;pass<2;pass++){ const W=NA+1, cp=pos.slice(); for(let j=1;j<NE;j++) for(let i=1;i<NA;i++){ const q=(j*W+i)*3; for(let a=0;a<3;a++) pos[q+a]=(cp[q+a]*4+cp[q-3+a]+cp[q+3+a]+cp[q-W*3+a]+cp[q+W*3+a])/8; } }
  for(let j=0;j<NE;j++) for(let i=0;i<NA;i++){ const a=j*(NA+1)+i, b=a+1, d=a+NA+1, e=d+1; idx.push(a,b,d, b,e,d); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
  const cap=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:hx(0x1b1d20),roughness:.9,metalness:0,side:THREE.DoubleSide}));
  // yazı: ön yüzde küçük açık renkli
  const cv=document.createElement('canvas'); cv.width=1024; cv.height=128; const x=cv.getContext('2d');
  x.clearRect(0,0,1024,128); x.fillStyle='#f2efe6'; x.font='600 64px system-ui, -apple-system, Segoe UI, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('dryemreyelkenci',512,66);
  const tex=new THREE.CanvasTexture(cv); tex.anisotropy=4;
  const lp=[], lu=[], li=[]; const A0=-.42, A1=.42, E0=brim(0)+.10, E1=brim(0)+.30, na=24, ne=4;
  for(let j=0;j<=ne;j++) for(let i=0;i<=na;i++){ const az=A0+(A1-A0)*i/na, el=E0+(E1-E0)*j/ne;
    const ia=Math.round((az+Math.PI)/(2*Math.PI)*NA)%NA; let r=(R(ia,el)||Hh*.42)+.0052;
    const d=ANTb.clone().multiplyScalar(Math.cos(el)*Math.cos(az)).addScaledVector(RGT,Math.cos(el)*Math.sin(az)).addScaledVector(UP,Math.sin(el));
    const p=c.clone().addScaledVector(d,r); lp.push(p.x,p.y,p.z); lu.push(i/na,j/ne); }
  for(let j=0;j<ne;j++) for(let i=0;i<na;i++){ const a=j*(na+1)+i,b=a+1,d=a+na+1,e=d+1; li.push(a,d,b, b,d,e); }
  const lg=new THREE.BufferGeometry(); lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3)); lg.setAttribute('uv',new THREE.Float32BufferAttribute(lu,2)); lg.setIndex(li); lg.computeVertexNormals();
  const label=new THREE.Mesh(lg,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
  label.renderOrder=6;
  ACC.group.add(cap,label); ACC.cap=cap; ACC.label=label; ACC.group.userData={aksesuar:true}; root.add(ACC.group); ACC.ok=true;
}
