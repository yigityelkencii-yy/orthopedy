/* Sınıflama tipi → 3B gösterim: gerilme, kısmi yırtık, kopma, avulsiyon, menisküs desenleri (şematik) */
'use strict';
const EFX={meshes:[],hidden:new Set(),recolored:[],boya:[]};
const RED=0xe8573f, ORANGE=0xf29a3b, YELLOW=0xf2d14b;
function clearEffects(){
  EFX.meshes.forEach(m=>{ root.remove(m); m.geometry.dispose(); if(m.material.dispose) m.material.dispose(); });
  EFX.meshes=[]; EFX.hidden.clear(); EFX.boya=[];
  EFX.recolored.forEach(([m,c])=>m.material.color.setHex(c)); EFX.recolored=[];
  Object.values(MENI).forEach(o=>Object.values(o.segs).forEach(m=>{ const c=m.geometry.attributes.color; for(let i=0;i<c.count;i++) c.setXYZ(i,1,1,1); c.needsUpdate=true; }));
  note(''); eksikNot(); applyLayers();
}
function recolor(m,hex){ EFX.recolored.push([m,m.material.color.getHex()]); m.material.color.copy(hx(hex)); }
function addFx(mesh,side){ mesh.userData.side=side; root.add(mesh); EFX.meshes.push(mesh); return mesh; }
/* bir bağ, tendon ya da kas–tendon biriminde lezyon. Yer ve kapsam atlas verisinden (sc) gelir:
   t başlangıçtan sonlanmaya konum, part enine yırtık oranı, retract mm. Kopuk uçlar lif lif ayrılır. */
const KARIS=(a,b,k)=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*k), BEYAZ=[1,1,1], KAN=[.80,.24,.19], SARI=[1,.78,.24], TURUNCU=[1,.66,.34];
function dokuEtki(mesh,sc){
  const u=mesh.userData, G=u.izgara; if(!G||u.es) return; const side=u.side, L=G.L, manset=!!G.tm, et=sc.effect, rnd=rastgele(97+u.k.length*131), renk=u.katman==='kas'?'kas':u.katman;
  const ciz=(g,o)=>{ const m=addFx(new THREE.Mesh(g,dokuMat(renk)),side); m.material.color.copy(COL_TIP[renk]&&!EFX.recolored.some(r=>r[0]===mesh)?hx(COL_TIP[renk]):mesh.material.color); m.castShadow=m.receiveShadow=true; if(o) Object.assign(m.userData,o); return m; };
  EFX.hidden.add(mesh);
  // manşet verisinde t tendonun kendi boyuna göredir (≈ 65 mm); humerus tutunmasından uzaklığa çevrilir
  const t=manset?1-(1-(sc.t==null?.95:sc.t))*65/L:sc.t==null?.5:sc.t;
  let s0=0,s1=1; if(sc.part&&sc.part<1){ if(u.k==='omz-subskapularis') s1=sc.part; else { s0=.5-sc.part/2; s1=.5+sc.part/2; } } else if(et==='kismi'&&!manset) s1=.5;
  const nt=Math.max(44,Math.min(170,Math.round(L*1.3))), ns=Math.max(13,Math.min(38,Math.round(G.W/.7)|1)), tepe=(x,k)=>Math.max(0,1-Math.abs(x)/k), sutun=s=>Math.min(ns-2,Math.max(0,Math.floor(s*(ns-1))));
  if(et==='gerilme'||(et==='kismi'&&manset)){
    const ust=u.k==='omz-subskapularis'?.17:.5, en=u.k==='omz-subskapularis'?.2:.3, orta=t-2.5/L, cuk=(a,s)=>{ const q=((a-orta)*L/6.5)**2+((s-ust)/en)**2; return q<1?Math.sqrt(1-q):0; };
    if(et==='gerilme') ciz(izgaraGeom(G,{nt,ns,boya:(a,s)=>KARIS(BEYAZ,u.katman==='bag'?[1.42,.9,.3]:SARI,manset?Math.min(1,1.5*cuk(a,s)):Math.min(1,1.6*tepe(a-t,.42)))}));
    else ciz(izgaraGeom(G,{nt,ns,derin:(a,s)=>.62*Math.min(1,1.5*cuk(a,s)),boya:(a,s)=>{ const k=cuk(a,s); return k?KARIS(TURUNCU,KAN,Math.min(1,k*1.5)):BEYAZ; }}));
    return;
  }
  if(et==='avulsiyon'){ // bağ sağlam, sonlanma yerinden kemik parçasıyla kalkmış
    const ayr=6/L, uc=izgaraNokta(G,1-ayr,.5,[]), son=izgaraNokta(G,.999,.5,[]), P=V3((uc[0]+uc[3])/2,(uc[1]+uc[4])/2,(uc[2]+uc[5])/2), Q=V3((son[0]+son[3])/2,(son[1]+son[4])/2,(son[2]+son[5])/2);
    ciz(izgaraGeom(G,{t1:1-ayr,nt,ns})); const d=Q.clone().sub(P).normalize(), en=G.W*.00055; addFx(kemikPul(en,P,d,rnd),side);
    const alt=(byRegion[(SID[u.k].anatomi||{}).yatak||'tibia-plato']||[]).find(m=>m.userData.side===side); if(alt) EFX.boya.push([alt,[[Q,Q.clone().addScaledVector(V3(1,0,0),.0001),en*.95]],3]); return;
  }
  // kopma ve kısmi kopma: her lif sütunu biraz farklı yerden ayrılır
  const ar=Math.max(2.4,Math.min(7,L*.1)), ret=sc.retract||0, tam=s1-s0>.99, A0=[],B0=[]; let y=rnd();
  for(let j=0;j<ns;j++){ y=.55*y+.45*rnd(); const q=(rnd()*.6+y*.4)*Math.min(2.6,ar*.5), s=(j+.5)/(ns-1), p=tam?1:Math.max(0,1-(2*(s-s0)/(s1-s0)-1)**2);
    if(manset){ const dis=(1-t)*L; B0.push(1-Math.max(0,dis-1.6-q*.4)/L); A0.push(B0[j]-(1.5+q*.6+(3+ret)*(tam?1-.08*y:p))/L); }
    else { A0.push(t-(ar*.5+q*.5)/L); B0.push(t+(ar*.5+(rnd()*.6+y*.4)*Math.min(2.6,ar*.5)*.5)/L); } }
  const ic=s=>s>=s0&&s<=s1, sil=(a,s)=>{ const j=sutun(s); return ic(s)&&a>A0[j]&&a<B0[j]; };
  const uz=(a,s)=>{ if(s<s0-.05||s>s1+.05) return 9; const j=sutun(s); return Math.min(Math.abs(a-A0[j]),Math.abs(a-B0[j]))*L; };
  ciz(izgaraGeom(G,{nt,ns,sil,kay:0,boya:(a,s)=>{ const k=Math.exp(-uz(a,s)/2.1); return KARIS(et==='kismi'&&!ic(s)?KARIS(BEYAZ,TURUNCU,tepe(a-t,.3)):BEYAZ,KAN,k*.9); }}));
  const uclar=[]; for(let j=0;j<ns-1;j++){ const s=(j+.5)/(ns-1); if(!ic(s)) continue; if(A0[j]>.02) uclar.push({t:A0[j],s,yon:1}); if(B0[j]<.985) uclar.push({t:B0[j],s,yon:-1}); }
  if(uclar.length) ciz(sacakGeom(G,uclar,rnd,Math.min(.0036,ar*.0007)));
}
/* avulsiyon parçası: üstü korteks, kopan yüzü süngerimsi kemik */
function kemikPul(r,merkez,yon,rnd){
  const g=new THREE.IcosahedronGeometry(1,2), p=g.attributes.position, n=p.count, kes=new Float32Array(n), ren=new Float32Array(n*3).fill(1), q=new THREE.Quaternion().setFromUnitVectors(UP,yon), v=V3(0,0,0), tut={};
  for(let i=0;i<n;i++){ v.fromBufferAttribute(p,i); const k=v.toArray().map(x=>x.toFixed(2)).join(), h=tut[k]||(tut[k]=.8+.4*rnd()), alt=v.y>.12; v.multiplyScalar(h); v.y=alt?Math.min(v.y,.34+.2*h):v.y*.55; kes[i]=alt?2:0; v.multiply(V3(r,r*.75,r*.8)).applyQuaternion(q).add(merkez); p.setXYZ(i,v.x,v.y,v.z); }
  g.setAttribute('color',new THREE.BufferAttribute(ren,3)); g.setAttribute('kes',new THREE.BufferAttribute(kes,1)); g.computeVertexNormals(); g.computeBoundingSphere(); const m=new THREE.Mesh(g,kemikMat()); m.castShadow=m.receiveShadow=true; return m;
}
function sAtMmFromEnd(path,mm){ const tot=path.cum[path.N], target=tot-mm/1000; for(let i=0;i<=path.N;i++) if(path.cum[i]>=target) return i/path.N; return 1; }
function meniscusEffect(o,sc){
  const side=o.segs['govde'].userData.side, path=o.path;
  if(sc.effect==='zon') Object.values(o.segs).forEach(m=>recolor(m,COL_TIP.menisk));   // zon renkleri açık mavi üstünde seçilir
  if(sc.effect==='zon'){
    Object.values(o.segs).forEach(m=>{ const c=m.geometry.attributes.color, rad=m.geometry.userData.rad;
      for(let i=0;i<c.count;i++){ const f=rad[i], z=f<1/3?1:f<2/3?2:3; if(z===sc.zone) c.setXYZ(i,2.2,.6,.45); else c.setXYZ(i,.85,.85,.85); } c.needsUpdate=true; });
    return;
  }
  if(sc.effect==='segment'){ (sc.segments||[]).forEach((sg,j)=>recolor(o.segs[sg],[0xd98ad6,0x8ad6c0,0xd6c58a][j%3])); return; }
  const sCut=sc.mm!=null?sAtMmFromEnd(path,sc.mm):(sc.segment==='arka-kok'?.97:.5);
  const mk=(g,color)=>addFx(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:hx(color),roughness:.6})),side);
  const slab=(s,ang,partial)=>{ const i=Math.round(s*path.N), p=path.pts[i].clone(), d=path.inward[i];
    const w=path.width[i]*(partial?.5:1.25), b=new THREE.Mesh(new THREE.BoxGeometry(.0009,.0085,w),new THREE.MeshStandardMaterial({color:hx(RED)}));
    const mid=p.clone().addScaledVector(d,path.width[i]*(partial?.25:.5)); mid.y+=.0035; b.position.copy(mid);
    b.lookAt(mid.clone().add(d)); b.rotateY(ang||0); addFx(b,side); };
  if(sc.effect==='kismi'){ recolor(o.segs[sc.segment],ORANGE); slab(sCut,0,true); return; }
  Object.values(o.segs).forEach(m=>EFX.hidden.add(m));
  const base=COL_TIP.menisk, g=.012;
  if(sc.effect==='avulsiyon'){
    mk(wedgeGeom(path,0,.985),base);
    const i=path.N, chip=new THREE.Mesh(new THREE.DodecahedronGeometry(.0035,0),new THREE.MeshStandardMaterial({color:hx(0xe9dfc8)})); chip.position.copy(path.pts[i]); chip.position.y+=.004; addFx(chip,side);
    return;
  }
  if(sc.effect==='kovasapi'){
    mk(wedgeGeom(path,0,.3),base); mk(wedgeGeom(path,.3,.88,0,.5),base); mk(wedgeGeom(path,.3,.88,.55,1,.006),ORANGE);
    mk(wedgeGeom(path,.88,Math.max(.89,sCut-g)),base);
    slab(sCut,0,false); return;
  }
  // kopma
  mk(wedgeGeom(path,0,Math.max(.01,sCut-g/2)),base); if(sCut+g/2<.995) mk(wedgeGeom(path,sCut+g/2,1),base);
  slab(sCut,sc.oblique?.6:0,false);
}
function applyType(rec,ty,side,yapi){
  const sc=ty.scene||{}; if(sc.effect==='lh'){ LH.open(sc.lh); return; }
  clearEffects(); if(!sc.effect){ note(ty.code+': bu tip için 3B gösterim hazırlanıyor (metin içeriği geçerli).'); return; }
  const sid=sc.structure||rec.structure_ids.find(x=>x===yapi)||rec.structure_ids[0];
  const S=SID[sid];
  if(S&&S.katman==='menisk'){
    const w=sid==='diz-med-menisk'?'med':'lat', o=MENI[side+w]; if(!o) return; meniscusEffect(o,sc);
  } else { (byRegion[sid]||[]).filter(m=>m.userData.side===side&&m.userData.soft).forEach(m=>dokuEtki(m,sc)); }
  (sc.multi||[]).forEach(x=>(byRegion[x.structure]||[]).filter(m=>m.userData.side===side&&m.userData.soft).forEach(m=>dokuEtki(m,x)));
  (sc.also||[]).forEach(x=>(byRegion[x]||[]).filter(m=>m.userData.side===side).forEach(m=>recolor(m,ORANGE)));
  applyLayers();
  note('Şematik eğitim gösterimi — '+ty.code+(sc.label&&sc.label.indexOf(ty.code)<0?': '+sc.label:'')+'. Gerçek doku mekaniği hesaplanmaz; yerleşim yaklaşıktır.');
}
