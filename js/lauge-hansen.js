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
  const en=a(argmax(tav,a)), bas=cen(tav.filter(v=>a(v)>en-.014));   // talus başının merkezi
  return {K,a,m,tib,fib,lm,mmM,ta,P,shM,shL,fq,bas};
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
    // SAD: eklem düzeyinin altında transvers; ön sindesmozun ve distal fasikülün fibular tutunması üst parçada kalır
    fib_sad:{f:(a,m,y)=>y-4.8+(a+20)*.06,n:[.06,0,1]},
    // PAB: lateral kortekste kelebek parça
    pab_lat:{f:(a,m,y)=>Math.abs(y-38.5)-1.25*(g2-1-m),n:[0,1,0]},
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
const KIR_KABUK={fib_ser:'fib',fib_per:'fib',fib_sad:'fib',fib_pab:'fib',pab_lat:'fib',wag:'fib',mm_trans:'tib',mm_vert:'tib',pm:'tib',chaput:'tib',imp:'tib'};
const TAG_OF={fib_ser:'fibD',fib_per:'fibD',fib_sad:'fibD',fib_pab:'fibD',pab_lat:'pab_lat',mm_trans:'mm',mm_vert:'mm',pm:'pm',wag:'wag',chaput:'chaput',imp:'imp'};
const ORDER=['chaput','wag','pm','imp','pab_lat','fib_ser','fib_per','fib_sad','fib_pab','mm_trans','mm_vert'];
const KIND={wag:'avulsiyon',chaput:'avulsiyon'};
function lhPlan(){ // seçilen alternatiflerden: kırık kodu -> evre, bağ yırtığı -> evre
  const D=A.lh[LH.type], fr={}, rup={};
  D.evreler.forEach(ev=>{ const al=ev.alt.find(x=>x.id===LH.alts[ev.no])||ev.alt[0];
    al.hedef.split('+').forEach(h=>{ if(KIR_KABUK[h]) fr[h]=ev.no; else if(LIGSET[h]) LIGSET[h].forEach(id=>rup[id]=ev.no); }); });
  if(fr.fib_pab) fr.pab_lat=fr.fib_pab;            // “lateral parçalı”
  if(LH.type==='PER') rup['ayb-iol']=2;            // “Ön sindesmoz (± IOL)”: yüksek fibula kırığında distal parça ancak IOL de ayrılırsa yer değiştirir
  return {fr,rup};
}
function lhBuild(){
  lhClearGroup(); const L=LH.L, K=L.K, kst=lhKesit(L), plan=lhPlan(); LH.plan=plan;
  const Ax=K.A, Mx=K.M, C=K.C, yer=(x,y,z)=>{ const p=x-C.x,q=y-C.y,r=z-C.z; return [(p*Ax.x+q*Ax.y+r*Ax.z)*1000,(p*Mx.x+q*Mx.y+r*Mx.z)*1000,q*1000]; };
  const F=c=>(x,y,z)=>{ const [a,m,w]=yer(x,y,z); return kst[c].f(a,m,w)*.001+(Math.sin(a*1.3+m*.8)*.35+Math.sin(m*1.9-w*1.4+2)*.3)*.0008; };
  // tibia + medial malleol/plafond ağı ve fibula + lateral malleol ağı kesmeden önce tek kabukta birleşir
  const kabuklar={tib:[{par:{t:[...corba(L.tib.geometry),...corba(L.mmM.geometry)],s:[]},tag:'tib',lines:[]}],fib:[{par:{t:[...corba(L.fib.geometry),...corba(L.lm.geometry)],s:[]},tag:'fib',lines:[]}]};
  ORDER.filter(c=>plan.fr[c]).forEach(c=>{ const kb=KIR_KABUK[c], k=kst[c], f=F(c), n=V3(0,0,0).addScaledVector(Ax,k.n[0]).addScaledVector(Mx,k.n[1]).addScaledVector(UP,k.n[2]).normalize(), [u,w]=dik(n);
    kabuklar[kb]=kabuklar[kb].flatMap(p=>{ if(p.code) return [p]; const r=kes({t:sikla(p.par.t,(x,y,z)=>Math.abs(f(x,y,z))<.0022,.0011),s:p.par.s},f,n); if(!r.B.t.length) return [p]; if(!r.A.t.length) return [{...p,tag:TAG_OF[c],code:c}];
      kapak(r.A.t,r.yA,[-n.x,-n.y,-n.z],u,w,k.kor||.0009,k.tur); kapak(r.B.t,r.yB,[n.x,n.y,n.z],u,w,k.kor||.0009,k.tur); r.A.s=[]; r.B.s=[];
      return [{par:r.A,tag:p.tag,code:p.code,lines:[...p.lines,{c,s:r.yA}]},{par:r.B,tag:TAG_OF[c],code:c,lines:[...p.lines,{c,s:r.yB}]}]; }); });
  LH.frags=[];
  Object.values(kabuklar).flat().forEach(f=>{
    const mesh=new THREE.Mesh(geo(f.par.t),lhMat(BONE)); mesh.castShadow=mesh.receiveShadow=true; mesh.matrixAutoUpdate=false; mesh.userData={lhTag:f.tag,code:f.code}; LH.group.add(mesh);
    const lines=f.lines.map(({c,s})=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(s.flatMap(e=>[e.a[0],e.a[1],e.a[2],e.b[0],e.b[1],e.b[2]]),3));
      const ls=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:hx(0xe0301c)})); ls.renderOrder=7; ls.matrixAutoUpdate=false; ls.userData={code:c}; LH.group.add(ls); return ls; });
    LH.frags.push({mesh,tag:f.tag,code:f.code,lines}); mesh.geometry.computeBoundingBox(); (LH.mrk=LH.mrk||{})[f.tag]=mesh.geometry.boundingBox.getCenter(V3(0,0,0));
  });
  // bağın her ucu, tutunduğu noktanın bulunduğu parçayla hareket eder
  const kemikKb=b=>{ b=[].concat(b)[0]; return b===L.tib||b===L.mmM?'tib':b===L.fib||b===L.lm?'fib':null; };
  const tagAt=e=>{ const kb=kemikKb(e.bone); if(!kb) return [].concat(e.bone)[0]===L.ta?'tal':'foot'; let t=kb; ORDER.filter(c=>plan.fr[c]&&KIR_KABUK[c]===kb).forEach(c=>{ if(F(c)(e.p.x,e.p.y,e.p.z)<0) t=TAG_OF[c]; }); return t; };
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
/* Hareket modeli. Supinasyon ve pronasyon talusun altında, subtalar eksen çevresinde olur (eksen yatayla 42°, ayak eksenine göre 16–23° medial:
   Manter 1941; Isman ve Inman 1969); talus mortiste yalnız plantar fleksiyon yapar. Kuvvet uygulanınca talus döner ya da yatar, distal fibula
   sağlam lateral bağlarla onu izler. LH_KAYMA: kemikler birbirine girmesin diye talusun evreye göre kayması [ön, medial, yukarı] mm. */
const LH_KAYMA={SER:[[0,0,0],[0,0,-.8],[-.3,-.6,-.8],[-1.2,-1.6,-1],[-3,-3.4,-1.4]],PER:[[0,0,0],[0,-.3,0],[.4,-.8,-.4],[-.6,-1.8,-1],[-2.4,-3.2,-1.6]],SAD:[[0,0,0],[0,0,0],[0,1.4,.5]],PAB:[[0,0,0],[0,-.5,0],[0,-1,-.2],[0,-3,-.4]]};
const LH_PARCA=['foot','tal','tib','fib','fibD','mm','pm','wag','chaput','pab_lat','imp'];
function lhState(n,normal){
  const D=A.lh[LH.type], {K,P,fq}=LH.L, A_=K.A, M=K.M, lat=M.clone().negate(), down=UP.clone().negate(), S={}, I=()=>new THREE.Matrix4(); LH_PARCA.forEach(k=>S[k]=I()); if(normal) return S;
  const vek=(a,m,y)=>V3(0,0,0).addScaledVector(A_,a/1000).addScaledVector(M,m/1000).addScaledVector(UP,y/1000), nok=(a,m,y)=>vek(a,m,y).add(K.C), kay=(a,m,y)=>new THREE.Matrix4().makeTranslation(...vek(a,m,y).toArray()), don=(eks,u,w,d,piv)=>rotAbout(eks,sgnAbout(eks,u,w)*deg(d),piv);
  // T'yi yarım izleyen parça: merkezi kd, dönmesi kr oranında
  const izle=(T,c,kd,kr)=>{ const {q}=decomp(T), d=c.clone().applyMatrix4(T).sub(c).multiplyScalar(kd), r=new THREE.Quaternion().slerp(q,kr); return I().makeTranslation(c.x+d.x,c.y+d.y,c.z+d.z).multiply(I().makeRotationFromQuaternion(r)).multiply(I().makeTranslation(-c.x,-c.y,-c.z)); };
  const pz=D.poz, h=D.hareket, al=x=>x?x[n]:0, er=al(h.er)*.62, tilt=al(h.tilt)*.8, plan=LH.plan, var_=c=>plan.fr[c]&&n>=plan.fr[c], fr=['fib_ser','fib_per','fib_sad','fib_pab'].find(var_);
  // talus
  let T=I(); if(er) T=don(UP,A_,lat,er,P); if(tilt) T=don(A_,down,M,tilt,tilt>0?nok(-8,12.5,9):nok(-12,-22,-2)); T.premultiply(kay(...LH_KAYMA[LH.type][n]));
  S.tal=T.clone().multiply(don(M,A_,down,pz.pf*.55,nok(-9.5,0,2)));   // troklea yayının merkezi
  // ayağın geri kalanı: subtalar eksen, talus başının merkezinden geçer
  const eks=vek(Math.cos(deg(42))*Math.cos(deg(20)),Math.cos(deg(42))*Math.sin(deg(20)),Math.sin(deg(42))).normalize(); S.foot=S.tal.clone().multiply(don(eks,down,M,pz.inv,LH.L.bas));
  // distal fibula parçası: alt ucu talusu izler, üst ucu kırık yerinde r oranında kayar
  const uzun=(ust,alt,r,ek,acilma)=>{ const a1=alt.clone().applyMatrix4(T), u1=ust.clone().lerp(ust.clone().applyMatrix4(T),r).add(ek), v0=ust.clone().sub(alt).normalize(), v1=u1.sub(a1).normalize(), q=new THREE.Quaternion().setFromUnitVectors(v0,v1).multiply(new THREE.Quaternion().setFromAxisAngle(v0,sgnAbout(v0,A_,lat)*deg(acilma)));
    return I().makeTranslation(a1.x,a1.y,a1.z).multiply(I().makeRotationFromQuaternion(q)).multiply(I().makeTranslation(-alt.x,-alt.y,-alt.z)); };
  const LMc=nok(-20,-29,0);
  if(fr==='fib_ser') S.fibD=uzun(nok(-28,-31,34),LMc,.5,vek(-.6,-.8,.6),er);
  else if(fr==='fib_per'){ const [f1,g1]=fq(86); S.fibD=uzun(nok(f1,g1,84),LMc,.1,vek(-2.4,-2.4,-.8),er); }
  else if(fr==='fib_pab') S.fibD=uzun(nok(-20,-22,30),LMc,0,vek(0,-1.2,.4),0);
  else if(fr==='fib_sad') S.fibD=T.clone();
  const mrk=t=>LH.mrk[t]||K.C;
  if(var_('mm_trans')) S.mm=izle(T,mrk('mm'),.8,.6).premultiply(kay(0,.6,-1.2));                                   // deltoid parçaya bağlı
  if(var_('mm_vert')) S.mm=don(A_,down,M,8,nok(-4,16,37)).premultiply(kay(0,1.2,1.6));                             // talus medial malleolü mediale ve yukarı iter
  if(var_('pm')) S.pm=izle(S.fibD,mrk('pm'),.45,.2).premultiply(kay(-2.4,-.8,1));                                  // PITFL parçaya bağlı
  if(var_('wag')) S.wag=I().makeTranslation(...K.CH.clone().sub(K.FAi).normalize().multiplyScalar(.0025).toArray()); // AITFL ile tibiada kalır
  if(var_('chaput')) S.chaput=izle(S.fibD,mrk('chaput'),.55,.3).premultiply(kay(1.2,-2,-.4));                       // AITFL ile fibulayı izler
  if(var_('pab_lat')) S.pab_lat=izle(S.fibD,mrk('pab_lat'),.5,.5).premultiply(kay(0,-2.6,0));
  if(var_('imp')) S.imp=kay(0,0,2.2);
  return S;
}
function decomp(M4){ const t=V3(0,0,0), q=new THREE.Quaternion(), s=V3(1,1,1); M4.decompose(t,q,s); return {t,q}; }
function lhGo(n,instant){
  const D=A.lh[LH.type]; LH.stage=Math.max(0,Math.min(D.evreler.length,n));
  const tgt=lhState(LH.stage,LH.normal), from={};
  Object.keys(tgt).forEach(k=>{ from[k]=decomp(LH.cur[k]||new THREE.Matrix4()); });
  LH.tw={t0:saat,ms:instant||reduce?0:900,from,to:Object.fromEntries(Object.entries(tgt).map(([k,v])=>[k,decomp(v)]))};
  lhVisibility(); if(LH.ciz) LH.ciz(); if(!LH.kur) LH.odak();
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
  LH.foot.forEach(m=>koy(m,m.userData.k==='talus'?mats.tal:mats.foot));
  LH.frags.forEach(f=>{ const M4=mats[f.tag]||mats.tib; koy(f.mesh,M4); f.lines.forEach(l=>koy(l,M4)); f.mesh.material.emissive.setHex(0).lerp(hx(0x7a5a00),f.mesh.userData.yeni?nabiz:0); });
  LH.ligs.forEach(o=>{
    const Mo=mats[o.ot]||mats.tib, Mi=mats[o.it]||mats.tib, Lg=o.Lg; o.m2.visible=o.broken;
    if(o.broken){ // kopuk uçlar: her biri kendi kemiğine bağlı
      if(!o.kopuk) o.kopuk=kopukUclar(Lg.G,.5,Math.max(2.5,Math.min(5,Lg.G.L*.13)),rastgele(o.tohum));
      if(o.ciz!=='k'){ if(o.m1.geometry!==o.kopuk[0]) o.m1.geometry.dispose(); o.m1.geometry=o.kopuk[0]; o.m2.geometry=o.kopuk[1]; o.ciz='k'; }
      koy(o.m1,Mo); koy(o.m2,Mi); const c=LH_KOPUK.clone().lerp(hx(0xffd34d),o.yeni?nabiz*.8:0); o.m1.material.color.copy(c); o.m2.material.color.copy(c);
    } else { const an=Mo.elements.concat(Mi.elements).map(x=>x.toFixed(5)).join(); if(o.ciz===an) return; o.ciz=an;
      if(!o.kopuk||o.m1.geometry!==o.kopuk[0]) o.m1.geometry.dispose(); o.m1.geometry=izgaraGeom(izgaraTasi(Lg.G,Mo,Mi)); koy(o.m1,LH_BIR); o.m1.material.color.copy(hx(COL_TIP.bag)); }
  });
}
const LH_BIR=new THREE.Matrix4();
/* sahne yalnız hareket ya da vurgu sürerken yeniden çizilir */
function lhTik(){ if(!LH.active||!LH.tw) return false;
  const w=LH.tw, gec=saat-w.t0, x=w.ms?Math.min(1,gec/w.ms):1, e=x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2, S={}, son=w.ms+2400, nabiz=reduce||gec>=son?0:.5-.5*Math.cos(gec/190);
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

/* model hep sağ ayak bileğidir: açıkken seçili taraf sağ olur (yoksa bakış adları ters düşer, sağ bacak “öteki bacak” diye çekilir), çıkınca öncekine döner */
LH.tarafKoy=on=>{ if(on){ LH.taraf=LH.taraf||D.taraf; D.taraf='R'; } else if(LH.taraf){ D.taraf=LH.taraf; LH.taraf=null; } };
LH.open=function(type){
  const L=lhLandmarks(); if(!L){ note('Lauge–Hansen modeli için gerekli ayak bileği ağları bulunamadı.'); return false; }
  if(LH.active) LH.close(true);
  healNow(); clearEffects(); LH.type=type||LH.type; LH.L=L; LH.stage=0; LH.normal=false; LH.play=false; if(!LH.altsFor||LH.altsFor!==LH.type){ LH.alts={}; LH.altsFor=LH.type; }
  LH.active=true; LHH.active=true; LH.cur={};
  ['tib','fib','lm','mmM'].forEach(b=>{ L[b].userData.lhHide=true; L[b].visible=false; LH.hidden.push(L[b]); });
  LH.foot=['talus','kalkaneus','orta-ayak','metatars','ayak-falanks'].flatMap(k=>(byRegion[k]||[]).filter(m=>m.userData.side==='R'&&!m.userData.soft));
  LH.foot.forEach(m=>{ m.matrixAutoUpdate=false; m.userData.lhAyak=true; }); LAY.kesit='yok';   // tiplerdeki gibi kesit kapanır; parçalar kesilmez
  lhBuild(); applyLayers(); LH.kur=true; lhGo(0,true); LH.kur=false; return true;
};
/* her evreye yaralanan yapının göründüğü yönden bak: [ön, medial, yukarı] m; 4. sayı odağın yukarı kayması */
const LH_BAKIS={aitfl:[.29,-.15,.06],chaput:[.29,-.15,.06],wag:[.29,-.15,.06],fib_ser:[.15,-.29,.05],fib_per:[.2,-.36,.07,.036],fib_sad:[.2,-.27,.03],fib_pab:[.27,-.19,.05],pitfl:[-.27,-.18,.08],pm:[-.25,-.2,.07],dl:[.16,.29,.04],mm_trans:[.21,.25,.06],mm_vert:[.29,.15,.04],lcl:[.17,-.29,.03]};
const lhHedef=no=>{ const e=A.lh[LH.type].evreler.find(x=>x.no===no); if(!e) return null; const al=e.alt.find(x=>x.id===LH.alts[no])||e.alt[0]; return {e,al,h:al.hedef.split('+')}; };
LH.odak=function(){ const {K,P}=LH.L, x=LH.normal?null:lhHedef(LH.stage), b=x&&LH_BAKIS[x.h[0]]||[.25,-.2,.085], c=root.localToWorld(P.clone().addScaledVector(UP,b[3]||0)), v=V3(0,b[2],0).addScaledVector(K.A,b[0]).addScaledVector(K.M,b[1]); v.setLength(Math.max(v.length(),uzaklik(.13,.135))); flyTo(c,c.clone().add(v)); };
/* evre etiketinin sahnedeki ucu: yırtılan bağın ortası ya da kırık hattının bakan tarafı */
const LH_BAG={aitfl:'ayb-aitfl',pitfl:'ayb-pitfl',dl:'ayb-dl-tc',lcl:'ayb-atfl'};
LH.capa=function(no){ const x=lhHedef(no), h=x&&x.h[0]; if(!h||!LH.cur.tib) return null;
  if(LH_BAG[h]){ const o=LH.ligs.find(l=>l.Lg===LIG.R[LH_BAG[h]]); if(!o) return null; const p=o.Lg.pts, q=p[Math.round(p.length*.28)].clone().applyMatrix4(LH.cur[o.ot]||LH.cur.tib); return root.localToWorld(q); }
  const f=LH.frags.find(f=>f.code===h); if(!f||!f.lines.length) return null; if(!f.capa){ const g=f.lines[f.lines.length-1].geometry.attributes.position, P=[]; for(let i=0;i<g.count;i+=2) P.push(V3(g.getX(i),g.getY(i),g.getZ(i))); f.capa=P; }
  const yon=root.worldToLocal(camera.position.clone()).sub(LH.L.P).normalize(); return root.localToWorld(argmax(f.capa,v=>v.dot(yon)).clone().applyMatrix4(LH.cur[f.tag]||LH.cur.tib)); };
LH.close=function(){
  if(!LH.active) return;
  LH.play=false; clearTimeout(LH.playT); LH.playT=0;
  LH.foot.forEach(m=>{ delete m.userData.lhAyak; m.matrix.identity(); m.matrixAutoUpdate=true; m.position.set(0,0,0); m.quaternion.identity(); m.updateMatrix(); });
  LH.hidden.forEach(m=>delete m.userData.lhHide); LH.hidden=[];
  lhClearGroup(); root.remove(LH.group); LH.group=null; LH.active=false; LHH.active=false; LH.tw=null; applyLayers();
};
