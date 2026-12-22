/* Lauge–Hansen etkileşimli mekanizma modeli (eğitsel, şematik): kırık düzlemleri, bağlar, evre hareketi.
   Evre içeriği veri/atlas.js içindeki ATLAS.lh kaydındadır. Arayüzü arayuz.js çizer (LH.ciz). */
'use strict';
const LH={active:false,type:'SER',stage:0,alts:{},normal:false,play:false,group:null,frags:[],ligs:{},cur:{},tgt:{},tw:null,foot:[],hidden:[],intro:{}};
const LIGSET={aitfl:['ayb-aitfl','ayb-dfas'],pitfl:['ayb-pitfl','ayb-tl'],dl:['ayb-dl-tn','ayb-dl-ts','ayb-dl-tc','ayb-dl-spt','ayb-dl-dat','ayb-dl-dpt'],lcl:['ayb-atfl','ayb-cfl']};
const LH_LIGS=['ayb-aitfl','ayb-dfas','ayb-pitfl','ayb-tl','ayb-iol','ayb-dl-tn','ayb-dl-ts','ayb-dl-tc','ayb-dl-spt','ayb-dl-dat','ayb-dl-dpt','ayb-spring','ayb-atfl','ayb-cfl','ayb-ptfl'];
const deg=THREE.MathUtils.degToRad;
/* ağ bölme: üçgen ağırlık merkezine göre */
function splitGeo(g,pred){
  const p=g.attributes.position, ix=g.index?g.index.array:null, nT=ix?ix.length/3:p.count/3, A_=[],B_=[];
  const v=j=>V3(p.getX(j),p.getY(j),p.getZ(j));
  for(let t=0;t<nT;t++){ const a=ix?ix[t*3]:t*3,b=ix?ix[t*3+1]:t*3+1,c=ix?ix[t*3+2]:t*3+2; const ce=v(a).add(v(b)).add(v(c)).multiplyScalar(1/3); (pred(ce)?B_:A_).push(a,b,c); }
  const mk=tris=>{ if(!tris.length) return null; const map=new Map(), P=[], I=[], C=[], clr=g.attributes.color; tris.forEach(j=>{ if(!map.has(j)){ map.set(j,P.length/3); P.push(p.getX(j),p.getY(j),p.getZ(j)); C.push(clr?clr.getX(j):1,clr?clr.getY(j):1,clr?clr.getZ(j):1); } I.push(map.get(j)); });
    const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); G.setIndex(I); G.computeVertexNormals(); G.computeBoundingSphere(); return {G,tris}; };
  // sınır kenarları (kırık hattı)
  const ek=(a,b)=>a<b?a+'_'+b:b+'_'+a, cnt=new Map(); for(let i=0;i<B_.length;i+=3) [[0,1],[1,2],[2,0]].forEach(([x,y])=>{ const k=ek(B_[i+x],B_[i+y]); cnt.set(k,(cnt.get(k)||0)+1); });
  const inA=new Set(); for(let i=0;i<A_.length;i+=3) [[0,1],[1,2],[2,0]].forEach(([x,y])=>inA.add(ek(A_[i+x],A_[i+y])));
  const L=[]; cnt.forEach((c,k)=>{ if(c===1&&inA.has(k)){ const [a,b]=k.split('_').map(Number); const q=v(a), r=v(b); L.push(q.x,q.y,q.z,r.x,r.y,r.z); } });
  return {rest:mk(A_),piece:mk(B_),line:L};
}
function lhMat(color){ return kemikMat({renk:color,ao:true}); }
function lhLandmarks(){
  const s='R', K=ANKLE[s]; if(!K) return null;
  const tib=meshOf('distal-tibia',s), fib=meshOf('fibula',s), lm=labMesh('malleol',s,'Lateral malleol'), mmM=labMesh('malleol',s,'Medial malleol'), ta=meshOf('talus',s);
  if(!tib||!fib||!lm||!mmM||!ta) return null;
  const a=v=>v.dot(K.A), m=v=>v.dot(K.M);
  const tav=vertsOf(ta), top=tav.filter(v=>v.y>K.taTop-.004);
  const shM=argmax(top,v=>m(v)), shL=argmax(top,v=>-m(v));
  const P=cen(top); P.y=K.taTop-.008;
  const tibv=vertsOf(tib), IMP=argmax(tibv.filter(v=>v.y<K.Ty+.004),v=>m(v)-.3*v.y);
  const fbv=[...vertsOf(lm),...vertsOf(fib)], fq=y=>cen(fbv.filter(v=>Math.abs(v.y-y)<.003));
  return {K,a,m,tib,fib,lm,mmM,ta,P,shM,shL,IMP,fq};
}
function lhPreds(L){
  const {K,a,m}=L, A_=K.A, M=K.M, lat=M.clone().negate();
  const plane=(Q,d,ax)=>{ const n=d.clone().cross(ax).normalize(); if(n.y<0) n.negate(); return p=>p.clone().sub(Q).dot(n)<0; };
  const aC=a(K.tC), mC=m(K.tC);
  return {
    fib_ser:plane(L.fq(K.Ty-.002),UP.clone().sub(A_).normalize(),M),
    fib_per:plane(L.fq(K.Ty+.065),UP.clone().add(A_).normalize(),M),
    fib_sad:p=>p.y<K.Ty-.007,
    fib_pab:plane(L.fq(K.Ty+.01),UP.clone().add(lat).normalize(),A_),
    mm_trans:p=>p.y<K.Ty+.001,
    mm_vert:p=>p.y<K.Ty+.03&&m(p)-(p.y-K.Ty)*.25>m(L.shM)-.0015,
    pm:p=>{ const aP=aC-.004; return a(p)<aP&&p.y-K.Ty<(aP-a(p))*1.4+.002&&m(p)<mC+.006; },
    wag:p=>Math.abs(p.y-K.FAi.y)<.009&&a(p)>a(K.FAi)-.0045&&m(p)>m(K.FAi)-.006,
    chaput:p=>Math.abs(p.y-K.CH.y)<.007&&a(p)>a(K.CH)-.005&&m(p)<m(K.CH)+.007,
    imp:p=>p.distanceTo(L.IMP)<.0055,
  };
}
const SPLIT_ON={fib_ser:['fib','lm'],fib_per:['fib','lm'],fib_sad:['fib','lm'],fib_pab:['fib','lm'],mm_trans:['mmM'],mm_vert:['tib','mmM'],pm:['tib'],wag:['fib','lm'],chaput:['tib'],imp:['tib']};
const TAG_OF={fib_ser:'fibD',fib_per:'fibD',fib_sad:'fibD',fib_pab:'fibD',mm_trans:'mm',mm_vert:'mm',pm:'pm',wag:'wag',chaput:'chaput',imp:'imp'};
const ORDER=['chaput','wag','pm','imp','fib_ser','fib_per','fib_sad','fib_pab','mm_trans','mm_vert'];
const KIND={wag:'avulsiyon',chaput:'avulsiyon'};
function lhPlan(){ // seçilen alternatiflerden: kırık kodu -> evre, bağ yırtığı -> evre
  const D=A.lh[LH.type], fr={}, rup={};
  D.evreler.forEach(ev=>{ const al=ev.alt.find(x=>x.id===LH.alts[ev.no])||ev.alt[0];
    al.hedef.split('+').forEach(h=>{ if(SPLIT_ON[h]) fr[h]=ev.no; else if(LIGSET[h]) LIGSET[h].forEach(id=>rup[id]=ev.no); }); });
  return {fr,rup};
}
function lhBuild(){
  lhClearGroup(); const L=LH.L, pr=LH.pred, plan=lhPlan(); LH.plan=plan;
  const base={tib:'tib',fib:'fib',lm:'fib',mmM:'tib'}; LH.base=base;
  let frags={}; Object.keys(base).forEach(b=>frags[b]=[{G:L[b].geometry,tag:base[b],lines:[]}]);
  ORDER.filter(c=>plan.fr[c]).forEach(c=>SPLIT_ON[c].forEach(b=>{
    const out=[]; frags[b].forEach(f=>{ const r=splitGeo(f.G,pr[c]); if(!r.piece){ out.push(f); return; }
      if(r.rest) out.push({G:r.rest.G,tag:f.tag,lines:f.lines.concat(r.line.length?[{c,L:r.line}]:[])});
      out.push({G:r.piece.G,tag:TAG_OF[c],code:c,lines:r.line.length?[{c,L:r.line}]:[]}); });
    frags[b]=out; }));
  LH.frags=[];
  Object.entries(frags).forEach(([b,arr])=>arr.forEach(f=>{
    const mesh=new THREE.Mesh(f.G,lhMat(KIND[f.code]?0xf0c08a:BONE)); mesh.matrixAutoUpdate=false; mesh.userData={lhTag:f.tag,code:f.code};
    LH.group.add(mesh);
    const lines=f.lines.map(({c,L:arr})=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));
      const ls=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:hx(0xe0301c),depthTest:true})); ls.renderOrder=7; ls.matrixAutoUpdate=false; ls.userData={lhTag:f.tag,code:c}; LH.group.add(ls); return ls; });
    LH.frags.push({mesh,tag:f.tag,code:f.code,lines});
  }));
  // bağ dayanak etiketleri: noktanın hangi parçada kaldığı
  const boneKey=mesh=>mesh===L.tib?'tib':mesh===L.fib?'fib':mesh===L.lm?'lm':mesh===L.mmM?'mmM':null;
  const tagAt=(bone,p,fallback)=>{ const b=boneKey(bone); if(!b) return fallback==='foot'?'foot':fallback; let t=base[b]; ORDER.filter(c=>plan.fr[c]&&SPLIT_ON[c].includes(b)).forEach(c=>{ if(pr[c](p)) t=TAG_OF[c]; }); return t; };
  LH.ligs={};
  LH_LIGS.forEach(id=>{ const Lg=(LIG.R||{})[id]; if(!Lg) return;
    const ot=tagAt(Lg.o.bone,Lg.o.p,Lg.o.tag==='foot'?'foot':Lg.o.tag), it=tagAt(Lg.i.bone,Lg.i.p,Lg.i.tag==='foot'?'foot':Lg.i.tag);
    const mat=new THREE.MeshStandardMaterial({color:hx(COL.bag),roughness:.6,emissive:0x000000});
    const m1=new THREE.Mesh(new THREE.BufferGeometry(),mat), m2=new THREE.Mesh(new THREE.BufferGeometry(),mat.clone());
    LH.group.add(m1,m2); LH.ligs[id]={Lg,ot,it,m1,m2,rup:plan.rup[id]};
  });
  lhArrows();
}
function lhClearGroup(){ if(LH.group){ LH.group.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); root.remove(LH.group); } LH.group=new THREE.Group(); root.add(LH.group); }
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
  S.imp=reached('imp')?new THREE.Matrix4().makeTranslation(0,.0016,0):I.clone();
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
  Object.values(LH.ligs).forEach(o=>{ o.broken=!!(o.rup&&n>=o.rup); o.yeni=!!(o.rup&&o.rup===n); });
  if(LH.arrows) LH.arrows.visible=!LH.normal;
}
function lhApply(S){
  const mats={}; Object.entries(S).forEach(([k,v])=>{ mats[k]=new THREE.Matrix4().compose(v.t,v.q,V3(1,1,1)); });
  LH.cur=mats;
  LH.foot.forEach(m=>{ m.matrix.copy(mats.foot); m.matrixWorldNeedsUpdate=true; });
  LH.frags.forEach(f=>{ const M4=mats[f.tag]||mats.tib; f.mesh.matrix.copy(M4); f.lines.forEach(l=>l.matrix.copy(M4)); });
  const pulse=.5+.5*Math.sin(performance.now()/180);
  LH.frags.forEach(f=>f.mesh.material.emissive.setHex(f.mesh.userData.yeni?0x000000:0x000000).lerp(hx(0x7a5a00),f.mesh.userData.yeni?pulse:0));
  Object.values(LH.ligs).forEach(o=>{
    const Mo=mats[o.ot]||mats.tib, Mi=mats[o.it]||mats.tib, pts=o.Lg.pts, N=pts.length-1;
    const map=(k)=>{ const t=k/N; return pts[k].clone().applyMatrix4(Mo).lerp(pts[k].clone().applyMatrix4(Mi),t); };
    const nrm=o.Lg.nrm;
    const seg=(a,b)=>{ const P_=[],W=[],Nn=[]; for(let k=a;k<=b;k++){ P_.push(map(k)); W.push(o.Lg.w[k]); Nn.push(nrm[k]); } return ribbonGeom(P_,W,o.Lg.th,Nn); };
    o.m1.geometry.dispose(); o.m2.geometry.dispose();
    if(o.broken){ const g=Math.round(N*.16), c=Math.round(N*.5);
      // kopuk uçlar: dayanağa doğru geri çekilmiş, kırmızı
      const P1=[],W1=[],N1=[]; for(let k=0;k<=c-g;k++){ P1.push(pts[k].clone().applyMatrix4(Mo)); W1.push(o.Lg.w[k]); N1.push(nrm[k]); }
      const P2=[],W2=[],N2=[]; for(let k=c+g;k<=N;k++){ P2.push(pts[k].clone().applyMatrix4(Mi)); W2.push(o.Lg.w[k]); N2.push(nrm[k]); }
      o.m1.geometry=P1.length>1?ribbonGeom(P1,W1,o.Lg.th,N1):new THREE.BufferGeometry(); o.m2.geometry=P2.length>1?ribbonGeom(P2,W2,o.Lg.th,N2):new THREE.BufferGeometry();
      const col=o.yeni?hx(0xe8573f).lerp(hx(0xffd34d),pulse):hx(0xe8573f); o.m1.material.color.copy(col); o.m2.material.color.copy(col);
    } else { o.m1.geometry=seg(0,N); o.m2.geometry=new THREE.BufferGeometry(); o.m1.material.color.copy(hx(COL.bag)); }
  });
  if(LH.arrows){ LH.arrows.matrixAutoUpdate=false; }
}
function lhTik(){ if(!LH.active||!LH.tw) return;
  const w=LH.tw, x=w.ms?Math.min(1,(performance.now()-w.t0)/w.ms):1, e=x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2, S={};
  Object.keys(w.to).forEach(k=>{ const a=w.from[k]||decomp(new THREE.Matrix4()), b=w.to[k]; S[k]={t:a.t.clone().lerp(b.t,e),q:a.q.clone().slerp(b.q,e)}; });
  lhApply(S);
  if(LH.play&&x>=1&&!LH.playT){ LH.playT=setTimeout(()=>{ LH.playT=0; if(!LH.play) return; const D=A.lh[LH.type]; if(LH.stage<D.evreler.length) lhGo(LH.stage+1); else { LH.play=false; if(LH.ciz) LH.ciz(); } },1900); }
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
  healNow(); clearEffects(); LH.type=type||LH.type; LH.L=L; LH.pred=lhPreds(L); LH.stage=0; LH.normal=false; LH.play=false; if(!LH.altsFor||LH.altsFor!==LH.type){ LH.alts={}; LH.altsFor=LH.type; }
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
