/* Sınıflama tipi → 3B gösterim: gerilme, kısmi yırtık, kopma, avulsiyon, menisküs desenleri (şematik) */
'use strict';
const EFX={meshes:[],hidden:new Set(),recolored:[],label:''};
const RED=0xe8573f, ORANGE=0xf29a3b, YELLOW=0xf2d14b;
function clearEffects(){
  EFX.meshes.forEach(m=>{ root.remove(m); m.geometry.dispose(); if(m.material.dispose) m.material.dispose(); });
  EFX.meshes=[]; EFX.hidden.clear();
  EFX.recolored.forEach(([m,c])=>m.material.color.setHex(c)); EFX.recolored=[];
  Object.values(MENI).forEach(o=>Object.values(o.segs).forEach(m=>{ const c=m.geometry.attributes.color; for(let i=0;i<c.count;i++) c.setXYZ(i,1,1,1); c.needsUpdate=true; }));
  note(''); applyLayers();
}
function recolor(m,hex){ EFX.recolored.push([m,m.material.color.getHex()]); m.material.color.copy(hx(hex)); }
function addFx(mesh,side){ mesh.userData.side=side; root.add(mesh); EFX.meshes.push(mesh); return mesh; }
function subTube(curve,t0,t1,r,color){
  const pts=[]; for(let i=0;i<=20;i++) pts.push(curve.getPoint(t0+(t1-t0)*i/20));
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),32,r,12,false),new THREE.MeshStandardMaterial({color:hx(color),roughness:.6}));
}
function subPiece(u,t0,t1,color,shift){
  if(u.rib){ // yassı bant: aynı kesitle alt parça
    const N=u.rib.pts.length-1, i0=Math.max(0,Math.round(t0*N)), i1=Math.min(N,Math.max(i0+1,Math.round(t1*N)));
    const pts=u.rib.pts.slice(i0,i1+1).map(p=>shift?p.clone().add(shift):p), w=u.rib.w.slice(i0,i1+1), nr=u.rib.nrm.slice(i0,i1+1);
    return new THREE.Mesh(ribbonGeom(pts,w,u.rib.th,nr),new THREE.MeshStandardMaterial({color:hx(color!=null?color:(u.katman==='tendon'?0xe6dcc4:COL.bag)),roughness:.6}));
  }
  if(u.band){ const mat=softMat('kas'); if(u.band.solid) mat.color.copy(hx(COL[u.katman])); if(u.band.saydam){ mat.transparent=true; mat.opacity=u.band.saydam; mat.depthWrite=false; } if(color!=null) mat.color.copy(hx(color)); return new THREE.Mesh(bandGeom(u.curve,t0,t1,u.band,shift),mat); }
  const m=subTube(u.curve,t0,t1,u.r,color); if(shift) m.position.add(shift); return m;
}
function tubeEffect(mesh,sc){
  if(!mesh.userData.curve) return;            // kas gövdesinde değil tendon ağında gösterilir
  const u=mesh.userData, c=u.curve, r=u.r, side=u.side, t=sc.t==null?.5:sc.t, base=u.band?null:mesh.material.color.clone().convertLinearToSRGB().getHex();
  if(sc.effect==='kopma'&&sc.part&&sc.part<1){ recolor(mesh,0xf6c08a);
    const P=c.getPoint(t), Tg=c.getTangent(t), w=(u.band?u.band.w1:r*2)*1.4;
    const box=new THREE.Mesh(new THREE.BoxGeometry(.0012,w*sc.part,Math.max(.004,(u.band?u.band.th1:r*2)*1.6)),new THREE.MeshStandardMaterial({color:hx(RED)}));
    box.position.copy(P).addScaledVector(UP,w*(1-sc.part)/2); box.lookAt(P.clone().add(Tg)); addFx(box,side); return; }
  if(sc.effect==='gerilme'){ recolor(mesh,YELLOW); }
  else if(sc.effect==='kismi'){ recolor(mesh,ORANGE); const p=c.getPoint(t);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(u.band?u.band.w1*.7:r*1.25,u.band?.0015:r*.35,8,20),new THREE.MeshStandardMaterial({color:hx(RED)}));
    ring.position.copy(p); ring.lookAt(p.clone().add(c.getTangent(t))); addFx(ring,side); }
  else if(sc.effect==='kopma'||sc.effect==='avulsiyon'){
    EFX.hidden.add(mesh); const g=sc.effect==='avulsiyon'?.06:.13;
    if(sc.effect==='avulsiyon'){
      addFx(subPiece(u,0,Math.max(.05,t-g),base),side);
      const chip=new THREE.Mesh(new THREE.DodecahedronGeometry(r*1.5,0),new THREE.MeshStandardMaterial({color:hx(0xe9dfc8),roughness:.7}));
      chip.position.copy(c.getPoint(Math.max(.02,t-g+.02))); addFx(chip,side);
      const sc2=new THREE.Mesh(new THREE.SphereGeometry(r*1.1,12,8),new THREE.MeshStandardMaterial({color:hx(RED)})); sc2.position.copy(c.getPoint(1)); addFx(sc2,side);
    } else {
      const a=Math.max(0,t-g/2), b=Math.min(1,t+g/2);
      const ret=sc.retract?c.getTangent(a).multiplyScalar(-sc.retract/1000):null;
      if(a>.01) addFx(subPiece(u,0,a,base,ret),side);
      if(b<.99) addFx(subPiece(u,b,1,base),side);
      if(ret){ const sp=new THREE.Mesh(new THREE.SphereGeometry(r*.92,12,8),new THREE.MeshStandardMaterial({color:hx(RED)})); sp.position.copy(c.getPoint(a)).add(ret); addFx(sp,side); }
      [sc.retract?null:a,b].forEach(x=>{ if(x!=null&&x>.01&&x<.99){ const s=new THREE.Mesh(new THREE.SphereGeometry(r*.92,12,8),new THREE.MeshStandardMaterial({color:hx(RED)})); s.position.copy(c.getPoint(x)); addFx(s,side);} });
    }
  }
}
function sAtMmFromEnd(path,mm){ const tot=path.cum[path.N], target=tot-mm/1000; for(let i=0;i<=path.N;i++) if(path.cum[i]>=target) return i/path.N; return 1; }
function meniscusEffect(o,sc){
  const side=o.segs['govde'].userData.side, path=o.path;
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
  const base=COL.menisk, g=.012;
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
  } else { (byRegion[sid]||[]).filter(m=>m.userData.side===side&&m.userData.soft).forEach(m=>tubeEffect(m,sc)); }
  (sc.multi||[]).forEach(x=>(byRegion[x.structure]||[]).filter(m=>m.userData.side===side&&m.userData.soft).forEach(m=>tubeEffect(m,x)));
  (sc.also||[]).forEach(x=>(byRegion[x]||[]).filter(m=>m.userData.side===side).forEach(m=>recolor(m,ORANGE)));
  applyLayers();
  note('Şematik eğitim gösterimi — '+ty.code+(sc.label&&sc.label.indexOf(ty.code)<0?': '+sc.label:'')+'. Gerçek doku mekaniği hesaplanmaz; yerleşim yaklaşıktır.');
}
