/* Lauge–Hansen etkileşimli mekanizma modeli (eğitsel, şematik): kırık düzlemleri, bağlar, evre hareketi.
   Evre içeriği veri/atlas.js içindeki ATLAS.lh kaydındadır. Arayüzü arayuz.js çizer (LH.ciz). */
'use strict';
const LH={active:false,type:'SER',stage:0,alts:{},normal:false,play:false,group:null,frags:[],ligs:[],cur:{},tgt:{},tw:null,foot:[],hidden:[],intro:{}};
const LIGSET={aitfl:['ayb-aitfl','ayb-dfas'],pitfl:['ayb-pitfl','ayb-tl'],dl:['ayb-dl-tn','ayb-dl-ts','ayb-dl-tc','ayb-dl-spt','ayb-dl-dat','ayb-dl-dpt'],lcl:['ayb-atfl','ayb-cfl']};
const LH_LIGS=['ayb-aitfl','ayb-dfas','ayb-pitfl','ayb-tl','ayb-iol','ayb-dl-tn','ayb-dl-ts','ayb-dl-tc','ayb-dl-spt','ayb-dl-dat','ayb-dl-dpt','ayb-spring','ayb-atfl','ayb-cfl','ayb-ptfl'];
const deg=THREE.MathUtils.degToRad;
function lhMat(color){ return kemikMat({renk:color,ao:true}); }
function lhLandmarks(){
  const s='R', K=ANKLE[s]; if(!K) return null;
  const tib=meshOf('distal-tibia',s), fib=meshOf('fibula',s), lm=labMesh('malleol',s,'Lateral malleol'), mmM=labMesh('malleol',s,'Medial malleol'), ta=meshOf('talus',s);
  if(!tib||!fib||!lm||!mmM||!ta) return null;
  const a=v=>v.dot(K.A), m=v=>v.dot(K.M);
  const tav=vertsOf(ta), top=tav.filter(v=>v.y>K.taTop-.004);
  const shM=argmax(top,v=>m(v)), shL=argmax(top,v=>-m(v));
  const P=cen(top); P.y=K.taTop-.008;
  // fibula ekseninin (ön, medial) yeri, talus merkezine göre mm
  const fbv=[...vertsOf(lm),...vertsOf(fib)], fq=y=>{ const c=cen(fbv.filter(v=>Math.abs((v.y-K.C.y)*1000-y)<4)).sub(K.C).multiplyScalar(1000); return [c.dot(K.A),c.dot(K.M)]; };
  return {K,a,m,tib,fib,lm,mmM,ta,P,shM,shL,fq};
}
/* kırık yüzeyleri. f(ön, medial, yukarı) < 0 olan taraf ayrılan parçadır; koordinatlar talus merkezine göre mm.
   Eklem çizgisi (plafond) ≈ +19, medial köşe (plafond – malleol yüzü birleşimi) ≈ medial +10,5 / yukarı +18,5 */
function lhKesit(L){
  const [f1,g1]=L.fq(86), g2=L.fq(31)[1], mk=10.5, yk=18.5, dik=(m,y)=>mk+.3*(y-yk)-m;
  return {
    // SER: önde eklem düzeyi, arkada yukarı (anteroinferior → posterosuperior)
    fib_ser:{f:(a,m,y)=>y-15.5-(-9-a)*1.25-(m+28)*.18,n:[1.25,-.18,1]},
    // PER: sindesmoz üstünde; önde yukarı, arkada aşağı
    fib_per:{f:(a,m,y)=>y-86-(a-f1)*1.2-(m-g1)*.2,n:[-1.2,-.2,1],kor:.0021,tur:3},
    // SAD: eklem düzeyinin altında transvers
    fib_sad:{f:(a,m,y)=>y-9.5+(a+20)*.06,n:[.06,0,1]},
    // PAB: medialde aşağı, lateralde yukarı kısa oblik
    fib_pab:{f:(a,m,y)=>y-31-(g2-m)*.9,n:[0,.9,1]},
    // eklem düzeyinde transvers medial malleol
    mm_trans:{f:(a,m,y)=>Math.max(y-17.6-(m-mk)*.1,mk-.2-m),n:[0,-.1,1]},
    // talusun medial köşesinden yukarı, medial kortekse
    mm_vert:{f:(a,m,y)=>dik(m,y),n:[0,-1,.3]},
    // posterolateral (Volkmann) parça: lateralde derin, medialde arka dudakta biter
    pm:{f:(a,m,y)=>a+12+(m+25)*.53+(y-19)/2.2,n:[1,.53,.4545]},
    // Wagstaffe: ön fibular tüberkülden dikey parça
    wag:{f:(a,m,y)=>-12.6-a+((y-13)/10)**2*4,n:[-1,0,0]},
    // Tillaux–Chaput: anterolateral tibial tüberkül
    chaput:{f:(a,m,y)=>15+.4*(y-19)-.6*a+.8*m,n:[-.6,.8,.4]},
    // medial plafond köşesinde çökme
    imp:{f:(a,m,y)=>Math.max(Math.hypot((a+4)/1.35,m-6.5,y-19.5)-5.6,.4-dik(m,y)),n:[0,0,1]},
  };
}
const KIR_KABUK={fib_ser:'fib',fib_per:'fib',fib_sad:'fib',fib_pab:'fib',wag:'fib',mm_trans:'tib',mm_vert:'tib',pm:'tib',chaput:'tib',imp:'tib'};
const TAG_OF={fib_ser:'fibD',fib_per:'fibD',fib_sad:'fibD',fib_pab:'fibD',mm_trans:'mm',mm_vert:'mm',pm:'pm',wag:'wag',chaput:'chaput',imp:'imp'};
const ORDER=['chaput','wag','pm','imp','fib_ser','fib_per','fib_sad','fib_pab','mm_trans','mm_vert'];
const KIND={wag:'avulsiyon',chaput:'avulsiyon'};
function lhPlan(){ // seçilen alternatiflerden: kırık kodu -> evre, bağ yırtığı -> evre
  const D=A.lh[LH.type], fr={}, rup={};
  D.evreler.forEach(ev=>{ const al=ev.alt.find(x=>x.id===LH.alts[ev.no])||ev.alt[0];
    al.hedef.split('+').forEach(h=>{ if(KIR_KABUK[h]) fr[h]=ev.no; else if(LIGSET[h]) LIGSET[h].forEach(id=>rup[id]=ev.no); }); });
  return {fr,rup};
}
function lhBuild(){
  lhClearGroup(); const L=LH.L, K=L.K, kst=lhKesit(L), plan=lhPlan(); LH.plan=plan;
  const Ax=K.A, Mx=K.M, C=K.C, yer=(x,y,z)=>{ const p=x-C.x,q=y-C.y,r=z-C.z; return [(p*Ax.x+q*Ax.y+r*Ax.z)*1000,(p*Mx.x+q*Mx.y+r*Mx.z)*1000,q*1000]; };
  const F=c=>(x,y,z)=>{ const [a,m,w]=yer(x,y,z); return kst[c].f(a,m,w)*.001+(Math.sin(a*1.3+m*.8)*.35+Math.sin(m*1.9-w*1.4+2)*.3)*.0008; };
  // tibia + medial malleol/plafond ağı ve fibula + lateral malleol ağı kesmeden önce tek kabukta birleşir
  const kabuklar={tib:[{par:{t:[...corba(L.tib.geometry),...corba(L.mmM.geometry)],s:[]},tag:'tib',lines:[]}],fib:[{par:{t:[...corba(L.fib.geometry),...corba(L.lm.geometry)],s:[]},tag:'fib',lines:[]}]};
  ORDER.filter(c=>plan.fr[c]).forEach(c=>{ const kb=KIR_KABUK[c], k=kst[c], f=F(c), n=V3(0,0,0).addScaledVector(Ax,k.n[0]).addScaledVector(Mx,k.n[1]).addScaledVector(UP,k.n[2]).normalize(), [u,w]=dik(n);
    kabuklar[kb]=kabuklar[kb].flatMap(p=>{ const r=kes({t:sikla(p.par.t,(x,y,z)=>Math.abs(f(x,y,z))<.0022,.0011),s:p.par.s},f,n); if(!r.B.t.length) return [p]; if(!r.A.t.length) return [{...p,tag:TAG_OF[c],code:c}];
      kapak(r.A.t,r.yA,[-n.x,-n.y,-n.z],u,w,k.kor||.0009,k.tur); kapak(r.B.t,r.yB,[n.x,n.y,n.z],u,w,k.kor||.0009,k.tur); r.A.s=[]; r.B.s=[];
      return [{par:r.A,tag:p.tag,code:p.code,lines:[...p.lines,{c,s:r.yA}]},{par:r.B,tag:TAG_OF[c],code:c,lines:[...p.lines,{c,s:r.yB}]}]; }); });
  LH.frags=[];
  Object.values(kabuklar).flat().forEach(f=>{
    const mesh=new THREE.Mesh(geo(f.par.t),lhMat(BONE)); mesh.castShadow=mesh.receiveShadow=true; mesh.matrixAutoUpdate=false; mesh.userData={lhTag:f.tag,code:f.code}; LH.group.add(mesh);
    const lines=f.lines.map(({c,s})=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(s.flatMap(e=>[e.a[0],e.a[1],e.a[2],e.b[0],e.b[1],e.b[2]]),3));
      const ls=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:hx(0xe0301c)})); ls.renderOrder=7; ls.matrixAutoUpdate=false; ls.userData={code:c}; LH.group.add(ls); return ls; });
    LH.frags.push({mesh,tag:f.tag,code:f.code,lines});
  });
  // bağın her ucu, tutunduğu noktanın bulunduğu parçayla hareket eder
  const kemikKb=b=>{ b=[].concat(b)[0]; return b===L.tib||b===L.mmM?'tib':b===L.fib||b===L.lm?'fib':null; };
  const tagAt=e=>{ const kb=kemikKb(e.bone); if(!kb) return 'foot'; let t=kb; ORDER.filter(c=>plan.fr[c]&&KIR_KABUK[c]===kb).forEach(c=>{ if(F(c)(e.p.x,e.p.y,e.p.z)<0) t=TAG_OF[c]; }); return t; };
  LH.ligs=[];
  LH_LIGS.forEach(id=>{ const L0=(LIG.R||{})[id]; if(L0) [L0,...(L0.ek||[])].forEach((Lg,j)=>{
    const m1=new THREE.Mesh(new THREE.BufferGeometry(),dokuMat('bag')), m2=new THREE.Mesh(new THREE.BufferGeometry(),dokuMat('bag')); [m1,m2].forEach(m=>{ m.matrixAutoUpdate=false; m.castShadow=m.receiveShadow=true; m.frustumCulled=false; LH.group.add(m); });
    LH.ligs.push({Lg,ot:tagAt(Lg.o),it:tagAt(Lg.i),m1,m2,rup:plan.rup[id],tohum:7+id.length*31+j*17}); }); });
  lhArrows();
}
function lhClearGroup(){ if(LH.group){ LH.group.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose(); }); root.remove(LH.group); } LH.group=new THREE.Group(); root.add(LH.group); }
/* durum → parça dönüşümleri */
function rotAbout(axis,ang,piv){ const q=new THREE.Quaternion().setFromAxisAngle(axis,ang); return new THREE.Matrix4().makeTranslation(piv.x,piv.y,piv.z).multiply(new THREE.Matrix4().makeRotationFromQuaternion(q)).multiply(new THREE.Matrix4().makeTranslation(-piv.x,-piv.y,-piv.z)); }
function sgnAbout(axis,u,w){ return Math.sign(axis.clone().cross(u).dot(w))||1; }
function lhState(n,normal){
  const D=A.lh[LH.type], {K,P,shM,shL}=LH.L, A_=K.A, M=K.M, lat=M.clone().negate(), down=UP.clone().negate();
  const I=new THREE.Matrix4(); if(normal) return {foot:I.clone(),tib:I.clone(),fib:I.clone(),fibD:I.clone(),mm:I.clone(),pm:I.clone(),wag:I.clone(),chaput:I.clone(),imp:I.clone(),n:0,normal:true};
  const pz=D.poz, h=D.hareket;
  const Rpose=rotAbout(A_,sgnAbout(A_,down,M)*deg(pz.inv),P).multiply(rotAbout(UP,sgnAbout(UP,A_,M)*deg(pz.add),P)).multiply(rotAbout(M,sgnAbout(M,A_,down)*deg(pz.pf),P));
  let F=Rpose.clone(), fibD=I.clone();
  const er=h.er?h.er[n]:0, post=h.post?h.post[n]:0, tilt=h.tilt?h.tilt[n]:0;
  if(er){ const R=rotAbout(UP,sgnAbout(UP,A_,lat)*deg(er),P); F=R.clone().multiply(Rpose); }
  if(post){ const T=new THREE.Matrix4().makeTranslation(...A_.clone().multiplyScalar(-post/1000).toArray()); F=T.multiply(F); }
  if(tilt){ const piv=tilt>0?shM:shL, R=rotAbout(A_,sgnAbout(A_,down,M)*deg(Math.abs(tilt))*(tilt>0?1:-1),piv); F=R.multiply(F); }
  const plan=LH.plan, reached=c=>plan.fr[c]&&n>=plan.fr[c];
  const fibFr=['fib_ser','fib_per','fib_sad','fib_pab'].find(c=>reached(c));
  if(fibFr){ if(fibFr==='fib_ser'||fibFr==='fib_per'){ const R=rotAbout(UP,sgnAbout(UP,A_,lat)*deg(er*.8),P); fibD=R; if(post) fibD=new THREE.Matrix4().makeTranslation(...A_.clone().multiplyScalar(-post*.8/1000).toArray()).multiply(fibD); }
             else fibD=F.clone(); }
  const S={foot:F,tib:I.clone(),fib:I.clone(),fibD,n};
  S.mm=(reached('mm_trans')||reached('mm_vert'))?F.clone():I.clone();
  S.pm=reached('pm')?(fibFr?fibD.clone():new THREE.Matrix4().makeTranslation(...A_.clone().multiplyScalar(-.002).toArray())):I.clone();
  const off=(from,to,d)=>new THREE.Matrix4().makeTranslation(...to.clone().sub(from).normalize().multiplyScalar(d).toArray());
  S.wag=reached('wag')?off(K.FAi,K.CH,.0025):I.clone();
  S.chaput=reached('chaput')?off(K.CH,K.FAi,.0025).premultiply(fibD.clone()):I.clone();
  S.imp=reached('imp')?new THREE.Matrix4().makeTranslation(0,.0022,0):I.clone();
  return S;
}
function decomp(M4){ const t=V3(0,0,0), q=new THREE.Quaternion(), s=V3(1,1,1); M4.decompose(t,q,s); return {t,q}; }
function lhGo(n,instant){
  const D=A.lh[LH.type]; LH.stage=Math.max(0,Math.min(D.evreler.length,n));
  const tgt=lhState(LH.stage,LH.normal), from={};
  Object.keys(tgt).forEach(k=>{ if(tgt[k] instanceof THREE.Matrix4){ from[k]=LH.cur[k]?decomp(LH.cur[k]):decomp(new THREE.Matrix4()); } });
  LH.tw={t0:performance.now(),ms:instant||reduce?0:900,from,to:Object.fromEntries(Object.entries(tgt).filter(([k,v])=>v instanceof THREE.Matrix4).map(([k,v])=>[k,decomp(v)]))};
  if(LH.ciz) LH.ciz(); lhVisibility();
}
function lhVisibility(){
  const n=LH.normal?0:LH.stage, plan=LH.plan;
  LH.frags.forEach(f=>{ const shown=f.code&&plan.fr[f.code]&&n>=plan.fr[f.code];
    f.lines.forEach(l=>{ const lc=l.userData.code; l.visible=!!(plan.fr[lc]&&n>=plan.fr[lc]); });
    f.mesh.material.color.copy(hx(f.code&&KIND[f.code]&&shown?0xf0a050:BONE));
    f.mesh.userData.yeni=!!(shown&&plan.fr[f.code]===n); });
  LH.ligs.forEach(o=>{ o.broken=!!(o.rup&&n>=o.rup); o.yeni=!!(o.rup&&o.rup===n); o.ciz=''; });
  if(LH.arrows) LH.arrows.visible=!LH.normal;
}
const LH_KOPUK=hx(0xf0705c);
function lhApply(S,nabiz){
  const mats={}; Object.entries(S).forEach(([k,v])=>{ mats[k]=new THREE.Matrix4().compose(v.t,v.q,V3(1,1,1)); });
  LH.cur=mats; const koy=(m,M4)=>{ m.matrix.copy(M4); m.matrixWorldNeedsUpdate=true; };
  LH.foot.forEach(m=>koy(m,mats.foot));
  LH.frags.forEach(f=>{ const M4=mats[f.tag]||mats.tib; koy(f.mesh,M4); f.lines.forEach(l=>koy(l,M4)); f.mesh.material.emissive.setHex(0).lerp(hx(0x7a5a00),f.mesh.userData.yeni?nabiz:0); });
  LH.ligs.forEach(o=>{
    const Mo=mats[o.ot]||mats.tib, Mi=mats[o.it]||mats.tib, Lg=o.Lg; o.m2.visible=o.broken;
    if(o.broken){ // kopuk uçlar: her biri kendi kemiğine bağlı
      if(!o.kopuk) o.kopuk=kopukUclar(Lg.G,.5,Math.max(2.5,Math.min(5,Lg.G.L*.13)),rastgele(o.tohum));
      if(o.ciz!=='k'){ if(o.m1.geometry!==o.kopuk[0]) o.m1.geometry.dispose(); o.m1.geometry=o.kopuk[0]; o.m2.geometry=o.kopuk[1]; o.ciz='k'; }
      koy(o.m1,Mo); koy(o.m2,Mi); const c=LH_KOPUK.clone().lerp(hx(0xffd34d),o.yeni?nabiz*.8:0); o.m1.material.color.copy(c); o.m2.material.color.copy(c);
    } else { const an=Mo.elements.concat(Mi.elements).map(x=>x.toFixed(5)).join(); if(o.ciz===an) return; o.ciz=an;
      if(!o.kopuk||o.m1.geometry!==o.kopuk[0]) o.m1.geometry.dispose(); o.m1.geometry=izgaraGeom(izgaraTasi(Lg.G,Mo,Mi)); koy(o.m1,LH_BIR); o.m1.material.color.copy(hx(COL.bag)); }
  });
}
const LH_BIR=new THREE.Matrix4();
/* sahne yalnız hareket ya da vurgu sürerken yeniden çizilir */
function lhTik(){ if(!LH.active||!LH.tw) return false;
  const w=LH.tw, gec=performance.now()-w.t0, x=w.ms?Math.min(1,gec/w.ms):1, e=x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2, S={}, son=w.ms+2400, nabiz=reduce||gec>=son?0:.5-.5*Math.cos(gec/190);
  if(w.bitti) return false; if(gec>=son||reduce&&x>=1) w.bitti=true;
  Object.keys(w.to).forEach(k=>{ const a=w.from[k]||decomp(new THREE.Matrix4()), b=w.to[k]; S[k]={t:a.t.clone().lerp(b.t,e),q:a.q.clone().slerp(b.q,e)}; });
  lhApply(S,nabiz);
  if(LH.play&&x>=1&&!LH.playT){ LH.playT=setTimeout(()=>{ LH.playT=0; if(!LH.play) return; const D=A.lh[LH.type]; if(LH.stage<D.evreler.length) lhGo(LH.stage+1); else { LH.play=false; if(LH.ciz) LH.ciz(); } },1900); }
  return true;
}
/* kuvvet ve pozisyon okları */
function arcArrow(center,axis,from,r,a0,a1,color){
  const pts=[]; for(let i=0;i<=24;i++){ const t=a0+(a1-a0)*i/24; pts.push(center.clone().add(from.clone().applyAxisAngle(axis,t).multiplyScalar(r))); }
  const mat=new THREE.MeshStandardMaterial({color:hx(color),roughness:.5,emissive:hx(color),emissiveIntensity:.25});
  const tube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.0016,8,false),mat);
  const end=pts[pts.length-1], dir=end.clone().sub(pts[pts.length-2]).normalize();
  const cone=new THREE.Mesh(new THREE.ConeGeometry(.0045,.011,14),mat); cone.position.copy(end); cone.quaternion.setFromUnitVectors(UP,dir);
  const g=new THREE.Group(); g.add(tube,cone); return g;
}
function lineArrow(start,dir,len,color){ const mat=new THREE.MeshStandardMaterial({color:hx(color),roughness:.5,emissive:hx(color),emissiveIntensity:.25});
  const end=start.clone().addScaledVector(dir,len), mid=start.clone().lerp(end,.5);
  const cyl=new THREE.Mesh(new THREE.CylinderGeometry(.0018,.0018,len,10),mat); cyl.position.copy(mid); cyl.quaternion.setFromUnitVectors(UP,dir);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(.0048,.012,14),mat); cone.position.copy(end); cone.quaternion.setFromUnitVectors(UP,dir);
  const g=new THREE.Group(); g.add(cyl,cone); return g; }
function lhArrows(){
  const {K,P}=LH.L, D=A.lh[LH.type], A_=K.A, M=K.M, lat=M.clone().negate(), down=UP.clone().negate(), g=new THREE.Group();
  const FORCE=0xff8a1f, POSE=0x58b7ff;
  if(D.kuvvet==='eksternal rotasyon'){ const c=P.clone().addScaledVector(UP,-.03), s=sgnAbout(UP,A_,lat); g.add(arcArrow(c,UP,A_,.06,-s*.35,s*.75,FORCE)); }
  else { const side=D.kuvvet==='adduksiyon'?lat:M, c=P.clone().addScaledVector(UP,-.035).addScaledVector(side,.05); g.add(lineArrow(c,side.clone().negate(),.032,FORCE)); }
  const ps=D.ayak==='supinasyon'?1:-1, heel=P.clone().addScaledVector(A_,-.055).addScaledVector(UP,-.035), s2=sgnAbout(A_,down,M)*ps;
  g.add(arcArrow(heel,A_,down,.022,-s2*.3,s2*.9,POSE));
  LH.arrows=g; LH.group.add(g);
}

LH.open=function(type){
  const L=lhLandmarks(); if(!L){ note('Lauge–Hansen modeli için gerekli ayak bileği ağları bulunamadı.'); return false; }
  if(LH.active) LH.close(true);
  healNow(); clearEffects(); LH.type=type||LH.type; LH.L=L; LH.stage=0; LH.normal=false; LH.play=false; if(!LH.altsFor||LH.altsFor!==LH.type){ LH.alts={}; LH.altsFor=LH.type; }
  LH.active=true; LHH.active=true; LH.cur={};
  ['tib','fib','lm','mmM'].forEach(b=>{ L[b].userData.lhHide=true; L[b].visible=false; LH.hidden.push(L[b]); });
  LH.foot=['talus','kalkaneus','orta-ayak','metatars','ayak-falanks'].flatMap(k=>(byRegion[k]||[]).filter(m=>m.userData.side==='R'&&!m.userData.soft));
  LH.foot.forEach(m=>{ m.matrixAutoUpdate=false; });
  lhBuild(); applyLayers(); lhGo(0,true); return true;
};
LH.odak=function(){ const {K,P}=LH.L, c=root.localToWorld(P.clone()); flyTo(c,c.clone().add(K.M.clone().multiplyScalar(-.2).addScaledVector(K.A,.25).add(V3(0,.085,0)))); };
LH.close=function(){
  if(!LH.active) return;
  LH.play=false; clearTimeout(LH.playT); LH.playT=0;
  LH.foot.forEach(m=>{ m.matrix.identity(); m.matrixAutoUpdate=true; m.position.set(0,0,0); m.quaternion.identity(); m.updateMatrix(); });
  LH.hidden.forEach(m=>delete m.userData.lhHide); LH.hidden=[];
  lhClearGroup(); root.remove(LH.group); LH.group=null; LH.active=false; LHH.active=false; LH.tw=null; applyLayers();
};
