/* Yumuşak doku yerleşimi: diz, omuz, ayak bileği (şematik) ve omurların ayrılması.
   Tutunma noktaları kemik ağındaki işaret noktalarından türetilir; bunlar tıbbi içeriktir, görünüm için değiştirmeyin.
   Bant ölçüleri ölçüm çalışmalarına göredir (tek tek satır başında yazar). Yüzeyleri js/doku.js çizer. */
'use strict';
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const UP=V3(0,1,0);
const SOFT=[];                       // tüm yumuşak doku ağları
const KNEE={};                       // side -> landmarks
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
const ornekle=(pts,n)=>{ const c=new THREE.CatmullRomCurve3(pts), o=[]; for(let i=0;i<n;i++) o.push(c.getPoint(i/(n-1))); return o; };
/* kordon: oval kesitli bağ; tutunma yerlerine doğru yelpaze gibi genişler. yon: yassı yüzün baktığı yön */
function tube(L,id,pts,r,extra){
  const x=Object.assign({yay:.38,yon:()=>L.A||V3(0,0,1)},extra), P=ornekle(pts,40), son=P.length-1, uc=i=>{ const t=i/son; return 1+x.yay*(1-Math.min(1,Math.min(t,1-t)/.2))**2; };
  const G=serit(P,P.map((p,i)=>x.yon(p,i/son)),P.map((_,i)=>r*2.3*uc(i)),P.map((_,i)=>r*1.74*(1+(uc(i)-1)*.3)),{us:2.1,ns:9}); delete x.yay; delete x.yon;
  return addSoft(new THREE.Mesh(izgaraGeom(G),dokuMat(SID[id].katman)),id,L.s,Object.assign({izgara:G,axis:pts[pts.length-1].clone().sub(pts[0]).normalize()},x));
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
  const lif=[]; for(let j=0;j<sec.length;j++){ const i=i0+j; for(let k=0;k<per;k++) lif.push(rad[j*per+k]*width[i]*1000+(k>R?14:0),path.cum[i]*1000,-99); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setAttribute('lif',new THREE.Float32BufferAttribute(lif,3));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere(); g.userData.rad=rad; return g;
}
const MENI={};   // side+which -> {path, segs:{segId:mesh}}
/* yassı bant: en ve kalınlık lif boyunca değişebilir. spec: en(t), kal(t) (m), hint(p,t): yüzün baktığı yön */
function band(s,id,pts,spec,extra){
  const P=ornekle(pts,48), son=P.length-1, T=P.map((_,i)=>i/son), G=serit(P,P.map((p,i)=>spec.hint(p,T[i])),T.map(spec.en),T.map(spec.kal),{ns:15,us:spec.us||3.2}); if(spec.bitir) spec.bitir(G);
  return addSoft(new THREE.Mesh(izgaraGeom(G),dokuMat(SID[id].katman)),id,s,Object.assign({izgara:G,axis:pts[pts.length-1].clone().sub(pts[0]).normalize()},extra||{}));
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
  SHOULDER[s]={HC,GL,LAT,ANT};
  // biseps uzun başı
  const SGT=P(GL,.002,0,.014);
  tube({s},'omz-biseps-uzun',[SGT,P(HC,0,.006,.026),P(BG,.0,.004,.004),P(BG,.0,.004,-.03),P(BG,-.002,.006,-.07)],.0028,{yay:.15,yon:p=>{ const d=p.clone().sub(HC); d.y=Math.max(0,d.y); return d; }});
  // bağlar
  tube({s},'omz-kk-bag',[P(CCb,0,0,.002),P(CCb.clone().lerp(CN,.5),0,0,0),P(CN,0,0,-.002)],.0035,{segName:'konoid'});
  tube({s},'omz-kk-bag',[P(CCb,.004,0,.002),P(CCb.clone().lerp(TZ,.5),0,0,0),P(TZ,0,0,-.002)],.0035,{segName:'trapezoid'});
  tube({s},'omz-ak-bag',[P(CLe,-.004,0,.004),P(CLe.clone().lerp(ACm,.5),0,0,.006),P(ACm,.004,0,.004)],.0028,{yon:()=>UP});
  // korakoakromiyal bağ üçgendir: geniş tabanı korakoidin lateral kenarında, tepesi akromionda (Gray's Anatomy)
  band(s,'omz-ka-bag',[P(CO,0,0,.003),P(CO.clone().lerp(ACt,.5),0,0,.008),P(ACt,0,0,.002)],{en:t=>.017-.008*t,kal:()=>.003,hint:()=>UP});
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
    // sMCL: femoral tutunma 11,8 mm, orta bölüm uçlardan 1,6 kat geniş (Liu ve ark. 2010, J Orthop Surg Res 5:69)
    const mcl0=pt(L,L.ME,-.004,.002,0), mcl1=pt(L,L.MCLt,0,.002,0), mclJ=pt(L,mcl0.clone().lerp(mcl1,.45),0,.006,0);
    band(s,'diz-mkb',[mcl0,mclJ,mcl1],{en:t=>.0118*(1+.6*Math.sin(Math.PI*t)),kal:()=>.003,hint:()=>L.M});
    // FCL
    const lcl0=pt(L,L.LE,-.003,-.002,0), lcl1=pt(L,L.FH,0,-.002,.004);
    tube(L,'diz-lkb',[lcl0,pt(L,lcl0.clone().lerp(lcl1,.5),0,-.004,0),lcl1],.0026);
    // patellar tendon: en 30 → 24 mm, kalınlık 3,4 → 5,1 mm (MR ölçüm çalışmaları)
    const pt0=pt(L,L.PI,-.002,0,.004), pt1=pt(L,L.TT,.002,0,0);
    band(s,'diz-patellar-tendon',[pt0,pt(L,pt0.clone().lerp(pt1,.5),.004,0,0),pt1],{en:t=>.030-.006*t,kal:t=>.0034+.0017*t,hint:()=>L.A});
    // kuadriseps tendonu: patellada geniş, proksimale doğru daralır (kadavra ölçümleri: 44,8 mm → 60 mm yukarıda 18,4 mm)
    const q1=pt(L,L.PS,.0,0,-.004), quad=L.Q.distanceTo(q1);
    band(s,'diz-kuadriseps',[L.Q,pt(L,L.Q.clone().lerp(q1,.5),.003,0,0),q1],{en:t=>{ const d=(1-t)*quad, y=Math.min(5.999,d/.01), i=y|0, E=[42,40,35,29.2,25.4,21.6,18.4]; return (E[i]+(E[i+1]-E[i])*(y-i))/1000; },kal:()=>.0075,hint:()=>L.A});
    // menisküsler
    [['med','diz-med-menisk'],['lat','diz-lat-menisk']].forEach(([w,id])=>{
      const path=meniscusPath(L,w), segs={};
      A.segmentler.forEach(([sg,nm])=>{ const [s0,s1]=SEG_RANGE[sg];
        const mesh=new THREE.Mesh(wedgeGeom(path,s0,s1),dokuMat('menisk'));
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
const EMBED={toplam:0,icerde:0,ayrinti:[]};
function normalsOf(mesh){ const n=mesh.geometry.attributes.normal, out=[]; for(let i=0;i<n.count;i++) out.push(V3(n.getX(i),n.getY(i),n.getZ(i)).normalize()); return out; }
/* örneklenmiş kemik nokta bulutu: en yakın yüzey noktası + normal */
function cloud(meshes,step){ const P=[],N=[]; meshes.filter(Boolean).forEach(m=>{ const p=m.geometry.attributes.position, n=m.geometry.attributes.normal;
    for(let i=0;i<p.count;i+=step||1){ P.push(V3(p.getX(i),p.getY(i),p.getZ(i))); N.push(V3(n.getX(i),n.getY(i),n.getZ(i)).normalize()); } }); return {P,N}; }
function nearest(C,q){ let b=-1,d=1e9; for(let i=0;i<C.P.length;i++){ const x=C.P[i].x-q.x,y=C.P[i].y-q.y,z=C.P[i].z-q.z, e=x*x+y*y+z*z; if(e<d){d=e;b=i;} } return {p:C.P[b],n:C.N[b],d:Math.sqrt(d)}; }
/* ayak bileği bağları: tutunma yerinde hafif yelpazelenen, kemiğe doğru incelen yassı bant */
function bagSerit(pts,nrm,w,th){ const P=[],K=[],W=[],T=[], son=pts.length-1, c=new THREE.CatmullRomCurve3(pts), n=30;
  for(let i=0;i<n;i++){ const t=i/(n-1), x=t*son, k=Math.min(son-1,x|0), f=x-k, u=Math.max(0,1-Math.min(t,1-t)/.16); P.push(c.getPoint(t)); K.push(nrm[k].clone().lerp(nrm[k+1],f).normalize()); W.push((w[k]+(w[k+1]-w[k])*f)*(1+.18*u*u)); T.push(th*(1-.45*u*u)); }
  return serit(P,K,W,T,{ns:11,us:3}); }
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
  const G=spec.izgara||yatagaOtur(bagSerit(pp.pts,pp.nrm,w,spec.th||.002),C.ara,.3), m=new THREE.Mesh(izgaraGeom(G),dokuMat('bag'));
  addSoft(m,id,s,{izgara:G,axis:i.p.clone().sub(o.p).normalize()});
  // tutunma alanı: bandın uç genişliği kadar uzanan şerit
  [[o,0,spec.w0||.004],[i,N,spec.w1||spec.w0||.004]].forEach(([e,k,en])=>{ const b=pp.pts[Math.min(N,k+1)].clone().sub(pp.pts[Math.max(0,k-1)]).cross(pp.nrm[k]).normalize(), r=Math.max(.0018,Math.min(.003,en*.3)); e.iz=[[e.p.clone().addScaledVector(b,-Math.max(0,en/2-r)),e.p.clone().addScaledVector(b,Math.max(0,en/2-r)),r]]; });
  if(S.ust){ (byRegion[S.ust]=byRegion[S.ust]||[]).push(m); const U=SID[S.ust]; if(U&&U.ust) (byRegion[U.ust]=byRegion[U.ust]||[]).push(m); }
  const K=LIG[s]=LIG[s]||{}, kay={o,i,pts:pp.pts,w,th:spec.th||.002,mesh:m,nrm:pp.nrm,G}; if(K[id]) (K[id].ek=K[id].ek||[]).push(kay); else K[id]=kay;
  EMBED.toplam++; if(pp.bad){ EMBED.icerde++; EMBED.ayrinti.push(id+' ('+s+'): '+pp.bad+' örnek'); }
  return m;
}
/* tutunma alanı doğrudan kemik yüzeyine boyanır (kemikShader): 1 başlangıç, 2 sonlanma, 3 kanamalı kemik yatağı */
const FOOTCOL={'başlangıç':0x1f9d63,'sonlanma':0x2f6fe0}, boyali=new Set();
TUT_RENK.value[0].copy(hx(FOOTCOL['başlangıç'])); TUT_RENK.value[1].copy(hx(FOOTCOL['sonlanma']));
function kemikBoya(bone,iz,tip){ const u=bone.material.userData.uT; if(!u) return; if(u.a.value===TUT_BOS){ u.a.value=TUT_BOS.map(()=>new THREE.Vector4()); u.b.value=TUT_BOS.map(()=>new THREE.Vector4()); }
  iz.forEach(([a,b,r])=>{ if(u.n.value>=TUT_BOS.length) return; u.a.value[u.n.value].set(a.x,a.y,a.z,r); u.b.value[u.n.value++].set(b.x,b.y,b.z,tip); }); boyali.add(bone); }
function showFootprints(k,side,on){
  boyali.forEach(b=>b.material.userData.uT.n.value=0); boyali.clear();
  if(on&&k) [k,...desc(k)].forEach(id=>{ const L=(LIG[side]||{})[id]; if(L) [L,...(L.ek||[])].forEach(x=>[[x.o,1],[x.i,2]].forEach(([e,tip])=>{ if(e&&e.bone&&e.iz) [].concat(e.bone).forEach(b=>kemikBoya(b,e.iz,tip)); })); });
  EFX.boya.forEach(b=>kemikBoya(...b));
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
  const cT=cen(tav), sik=ms=>{ const V=vertsOf(ms), I=(ms.userData.kabaG||ms.geometry).index.array, o=V.slice(); for(let i=0;i<I.length;i+=3) [[0,1],[1,2],[2,0]].forEach(([x,y])=>I[i+x]<I[i+y]&&o.push(V[I[i+x]].clone().lerp(V[I[i+y]],.5))); return o; }, yak=(ms,p)=>argmax(sik(ms),v=>-v.distanceToSquared(p)), ote=(p,da,dm,dy)=>p.clone().addScaledVector(A_,da/1000).addScaledVector(M,dm/1000).addScaledVector(UP,dy/1000);
  /* İşaret noktaları sitenin tutunma metinlerine ve kadavra ölçümlerine göre seçilir, sonra kemiğin en yakın köşesine oturur.
     "Medial malleol" ağı bütün plafond yüzünü de içerir; malleolün kendisi ayrıca süzülür.
     Deltoid: interkolliküler oluk merkezinden tibionaviküler 16,1, tibiospring 13,1, derin arka tibiotalar 7,6 mm (Campbell 2014, JBJS Am 96:e62).
     ATFL: malleol ucundan 13,8 mm, talusta lateral çıkıntı ucunun 17,8 mm üstü; PTFL: malleol ucunun hemen üstü, fossa (Clanton 2014, JBJS Am 96:e98).
     PITFL: yataya 20–40°, merkezler arası 11,7±2,6 mm (sitenin kendi metni) */
  // tibia: Chaput (anterolateral), plafond ön kenarı (distal fasikül), Volkmann (posterolateral), plafondun arka alt kenarı (transvers bağ)
  const CH=argmax(near(tvD,Ty+.004,Ty+.012),v=>a(v)-1.2*m(v));
  const CHm=argmax(near(tvD,Ty-.001,Ty+.003),v=>a(v)-1.5*Math.abs(m(v)-m(CH)-.009));
  const VO=argmax(near(tvD,Ty+.0025,Ty+.0065),v=>-a(v)-.6*m(v));
  const TPm=argmax([...mm,...tvD].filter(v=>v.y<Ty+.001&&Math.abs(m(v)-m(cT)+.0125)<.0025),v=>-a(v)-.4*v.y);
  // fibula: ön tüberkül (Wagstaffe), onun distali, arka kenar, malleoler fossanın üstü ve fossa, ön kenarın distali
  const FAi=argmax(near(fv,Ty-.0095,Ty-.0065),v=>a(v)-.3*m(v));
  const FAd=argmax(near(fv,Ty-.0165,Ty-.0135),v=>a(v)-.2*m(v));
  const FPi=argmax(near(fv,Ty-.0045,Ty+.0005),v=>-a(v)-.35*m(v));
  const FTl=argmax(near(fv,Ty-.0085,Ty-.0045),v=>-1.2*a(v)+m(v));
  const LMf=yak(LMm,ote(LMt,.3,4.8,6)), LMa=yak(LMm,ote(LMt,12.3,4.1,4.6));
  // medial malleol: ön kolikulus tepesi, interkolliküler oluğun distal merkezi ve ona göre bant başlangıçları
  const mal=mm.filter(v=>m(v)>m(cT)+.008&&v.y<Ty-.002), MMt=argmax(mal,v=>-v.y);
  const ICG=cen(mal.filter(v=>a(v)>a(MMt)-.0105&&a(v)<a(MMt)-.0055).sort((p,q)=>p.y-q.y).slice(0,6));
  const oTN=yak(MMm,ote(ICG,14.6,4.6,5)), oTS=yak(MMm,ote(ICG,11.6,5.6,2.4)), oTC=yak(MMm,ote(ICG,6.5,6.5,-.5)), oSP=yak(MMm,ote(ICG,-7,3.6,1.4)), oDA=yak(MMm,ote(ICG,3.2,-1.8,-1.4)), oDP=yak(MMm,ote(ICG,-7.2,-2.2,.6));
  // talus / kalkaneus / naviküler
  const taTop=Math.max(...tav.map(v=>v.y));
  const TaPM=argmax(near(tav,taTop-.016,taTop-.006),v=>m(v)-.8*a(v));      // posterosuperior medial gövde, troklea yüzünün altı
  const TaMN=yak(Ta,ote(cT,7,13,-1)), TaPMi=yak(Ta,ote(cT,-21.5,14.5,-5));  // ön medial talus; posteroinferior gövde, posteromedial tüberkülün önü
  const LPT=argmax(tav,v=>-m(v)), TaLN=yak(Ta,ote(LPT,14.4,5.4,8.4));        // lateral eklem yüzünün ön kenarı – boyun
  const TaPLt=argmax(near(tav,cT.y-.0135,cT.y+.005),v=>-a(v)*1.2-m(v)*.3);
  const NT=argmax(nav,v=>m(v)-v.y*.3), NDM=argmax(nav,v=>m(v)*.6+v.y*.4);
  const caTop=cav.filter(v=>v.y>caC.y), ST=argmax(caTop,v=>m(v));
  const CFLc=argmax(near(cav,LMt.y-.035,LMt.y-.012),v=>-m(v)-Math.abs(a(v)-(a(LMt)-.008))*1.5);
  const SPm=ST.clone().lerp(NT,.5).addScaledVector(UP,.002).addScaledVector(M,.004);
  ANKLE[s]={C:cT,A:A_,M,Ty,taTop,LMt,CH,VO,FAi,FPi,ICG,MMt,TaMN,TaPM,TPm,LMf,LPT,tC};
  const C=cloud([T,LMm,Fi,MMm,Ta,Ca,Na],2); C.ara=yuzeyArama([T,LMm,Fi,MMm,Ta,Ca,Na]);
  const E=(p,bone,r,tag)=>({p:p.clone(),bone,r,tag});
  const Lg=(id,o,i,spec)=>ligament(s,C,id,o,i,spec);
  const ant=A_, post=A_.clone().negate(), med=M, lat=M.clone().negate(), MM2=[MMm,T];
  // sindesmoz
  Lg('ayb-aitfl',E(CH,T,.007,'tib'),E(FAi,LMm,.005,'fibD'),{w0:.014,w1:.009,th:.0022,out:ant,bulge:.002});
  Lg('ayb-dfas',E(CHm,[T,MMm],.004,'tib'),E(FAd,LMm,.003,'fibD'),{w0:.005,w1:.004,th:.0018,out:ant,bulge:.0015});
  Lg('ayb-pitfl',E(VO,T,.009,'tib'),E(FPi,LMm,.006,'fibD'),{w0:.018,w1:.011,th:.0025,out:post,bulge:.002});
  Lg('ayb-tl',E(TPm,[MMm,T],.005,'tib'),E(FTl,LMm,.004,'fibD'),{w0:.006,w1:.005,th:.003,out:post,bulge:.001});
  // IOL: fibular çentikten fibulanın medial yüzüne, proksimalden distale oblik kısa liflerden levha
  { const tb=[...sik(T),...(Ts?sik(Ts):[])], fb=[...sik(Fi),...sik(LMm)], O=[], I=[]; for(let j=0;j<11;j++){ const y=Ty+.008+.034*j/10, P=tb.filter(v=>Math.abs(v.y-y)<.002&&m(v)<m(cT)-.01&&a(v)<a(cT)-.009&&a(v)>a(cT)-.02), Q=fb.filter(v=>Math.abs(v.y-y+.008)<.002&&a(v)<a(cT)-.013); let b=9,k=null; P.forEach(p=>Q.forEach(q=>{ const d=p.distanceTo(q); if(d<b){ b=d; k=[p,q]; } })); if(k){ O.push(k[0]); I.push(k[1]); } }
    const dz=l=>{ for(let r=0;r<3;r++) l=l.map((p,i)=>i&&i<l.length-1?l[i-1].clone().add(l[i+1]).multiplyScalar(.25).addScaledVector(p,.5):p); return l; }, o=dz(O), i=dz(I), h=o.length>>1; Lg('ayb-iol',E(o[h],T,.003,'tib'),E(i[h],Fi,.003,'fibD'),{w0:.03,w1:.03,th:.0016,out:ant,bulge:0,izgara:levha(o,i,.0016,ant)}); }
  // deltoid — yüzeyel (ön kolikulus), derin (interkolliküler oluk / arka kolikulus)
  Lg('ayb-dl-tn',E(oTN,MM2,.004,'mm'),E(NDM,Na,.005,'foot'),{w0:.006,w1:.008,th:.0016,out:med,bulge:.003});
  Lg('ayb-dl-ts',E(oTS,MM2,.004,'mm'),E(SPm,Ca,.005,'foot'),{w0:.007,w1:.009,th:.0018,out:med,bulge:.003});
  Lg('ayb-dl-tc',E(oTC,MM2,.004,'mm'),E(ST,Ca,.005,'foot'),{w0:.007,w1:.008,th:.0018,out:med,bulge:.003});
  Lg('ayb-dl-spt',E(oSP,MM2,.004,'mm'),E(TaPMi,Ta,.004,'foot'),{w0:.006,w1:.006,th:.0016,out:med,bulge:.003});
  Lg('ayb-dl-dat',E(oDA,MM2,.003,'mm'),E(TaMN,Ta,.004,'foot'),{w0:.005,w1:.006,th:.0024,out:med,bulge:.0008});
  Lg('ayb-dl-dpt',E(oDP,MM2,.004,'mm'),E(TaPM,Ta,.006,'foot'),{w0:.009,w1:.012,th:.0035,out:med,bulge:.0008});
  Lg('ayb-spring',E(ST,Ca,.005,'foot'),E(NT,Na,.005,'foot'),{w0:.009,w1:.010,th:.0025,out:med.clone().addScaledVector(UP,-.6).normalize(),bulge:.004});
  // lateral kollateral
  Lg('ayb-atfl',E(LMa,LMm,.004,'fibD'),E(TaLN,Ta,.004,'foot'),{w0:.007,w1:.008,th:.0018,out:lat.clone().add(ant).normalize(),bulge:.002});
  Lg('ayb-cfl',E(LMt,LMm,.004,'fibD'),E(CFLc,Ca,.005,'foot'),{w0:.005,w1:.005,th:.0022,out:lat,bulge:.003});
  Lg('ayb-ptfl',E(LMf,LMm,.004,'fibD'),E(TaPLt,Ta,.004,'foot'),{w0:.006,w1:.007,th:.0022,out:post,bulge:.0015});
};

/* ---- rotator manşet ve deltoid: skapula ve humerus yatağına oturtulmuş kas–tendon birimleri (araclar/kas_pisir.py) ---- */
function buildShoulder(s){
  omuzTemel(s); const H=meshOf('proksimal-humerus',s), DEL=['ön lifler','orta lifler','arka lifler'];
  KASLAR.filter(G=>G.s===s).forEach(G=>{ const del=G.id==='omz-deltoid', manset=!del, ek=manset?{axis:V3(0,1,0)}:{segName:DEL[G.bolum],dusuk:true};
    const m=addSoft(new THREE.Mesh(izgaraGeom(G,{nt:64,ns:21}),dokuMat('kas')),G.id,s,Object.assign({izgara:G},ek)); if(del) return;
    // yalnız tendon katmanı açıkken gövdesiz tendon görünür
    const t0=Math.min(...G.tm)-.02, e=addSoft(new THREE.Mesh(izgaraGeom(G,{t0,nt:30,ns:21}),dokuMat('kas')),G.id,s,{izgara:G,katman:'tendon',segName:'tendon',es:m});
    (byRegion['omz-rotator-manset']=byRegion['omz-rotator-manset']||[]).push(m,e);
    const uc=[0,.34,.67,1].map(q=>{ const o=izgaraNokta(G,.999,q,[]); return V3((o[0]+o[3])/2,(o[1]+o[4])/2,(o[2]+o[5])/2); });
    (LIG[s]=LIG[s]||{})[G.id]={i:{p:uc[1].clone().lerp(uc[2],.5),bone:H,iz:[0,1,2].map(j=>[uc[j],uc[j+1],.0034])}}; });
}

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
