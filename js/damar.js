/* Ekstremite damarları: çizim ve katman. Kayıtlar veri/damar-kayit.js, yollar veri/ust-damar.js ve veri/alt-damar.js (ilk istekte yüklenir, js/anatomi-model.js paketYukle).
   Atardamar kırmızı, toplardamar mavi; ışık ve yüzey sinirlerle aynı malzemedendir (dokuMat). Üretici: araclar/anatomi/damar/ */
'use strict';
COL.arter=0xe0281f; COL.ven=0x3f6fd6; LIF_AYAR.arter=LIF_AYAR.ven=[.03,.06];
Object.assign(PAKET,{ust_damar:{yol:'veri/ust-damar.js',ad:'UST_DAMAR'},alt_damar:{yol:'veri/alt-damar.js',ad:'ALT_DAMAR'}});
const DAMAR_KOMSU={}, DAMAR_UST=new Set(['omuz','humerus','onkol','el']), DAMAR_ALT=new Set(['kalca','uyluk','diz','bacak','ayakkas']);
function damarGerek(){ const g=D.yapi&&damarMi(D.yapi)?GK[SID[D.yapi].grup]:null, a=LAY.arter||LAY.ven, l=[], var_=s=>s.has(g)||a&&[...s].some(b=>LAY.bolge[b]); if(var_(DAMAR_UST)) l.push('ust_damar'); if(var_(DAMAR_ALT)) l.push('alt_damar'); return l; }
/* damar sayfası açıkken ona bağlanan damarlar soluk görünür: dalın nereden çıktığı okunsun */
const damarKomsu=u=>D.sayfa==='yapi'&&SELX.k===D.yapi&&SELX.mode!=='izole'&&u.side===SELX.side&&!!DAMAR_KOMSU[SELX.k]&&DAMAR_KOMSU[SELX.k].has(u.k);
/* akis: köşenin akım yönünde artan uzunluk koordinatı (mm). Atardamarda kalpten uca, toplardamarda uçtan kalbe artar; dal, ana damardaki yerinin değeriyle başlar.
   Noktalar da akım yönündedir. Mesh: userData.akis={tur:'arter'|'ven', bas, son, r:[başta, sonda yarıçap mm]} */
/* değişen yarıçaplı boru; p.bl varsa aynı köşeleri paylaşan parçalara bölünür, her parça kendi bölgelerinde görünür */
function damarBoru(p){
  const q=[], s=[0,0,0]; for(let i=0;i<p.p.length;i+=3){ for(let e=0;e<3;e++) s[e]+=p.p[i+e]; q.push(V3(s[0]*1e-4,s[1]*1e-4,s[2]*1e-4)); }
  const c=new THREE.CatmullRomCurve3(q,false,'centripetal'), L=c.getLength()*1000, rm=Math.max(...p.r), ks=HAFIF?rm>1.5?8:5:rm>2.4?14:rm>1.2?10:rm>.7?8:6; c.arcLengthDivisions=Math.max(200,q.length*12); c.updateArcLengths();
  const n=Math.max(5,Math.ceil(L/Math.max(HAFIF?2.4:1.7,rm*1.1))), nk=rm>1?HAFIF?2:3:1, h=[]; // nk: yuvarlak uçta halka sayısı
  for(let i=nk;i>0;i--) h.push([0,-Math.sin(i/nk*1.5708),Math.cos(i/nk*1.5708)]); for(let i=0;i<=n;i++) h.push([i/n,0,1]); for(let i=1;i<=nk;i++) h.push([1,Math.sin(i/nk*1.5708),Math.cos(i/nk*1.5708)]);
  const f=c.computeFrenetFrames(n,false), w=ks+1, nv=h.length*w, P=new Float32Array(nv*3), N=new Float32Array(nv*3), F=new Float32Array(nv*3), K=new Float32Array(nv), ix=[], y=V3(0,0,0);
  h.forEach(([t,o,k],i)=>{ const e=Math.round(t*n), q=c.getPointAt(t), r=p.r[0]+(p.r[1]-p.r[0])*t, T=f.tangents[e], A1=f.normals[e], B1=f.binormals[e]; q.addScaledVector(T,o*r*.001);
    for(let j=0;j<w;j++){ const v=i*w+j, a=j/ks*6.28319; y.set(0,0,0).addScaledVector(A1,-Math.cos(a)).addScaledVector(B1,Math.sin(a)); for(let x=0;x<3;x++) P[v*3+x]=q.getComponent(x)+y.getComponent(x)*r*Math.max(k,.02)*.001; y.multiplyScalar(k).addScaledVector(T,o).normalize(); y.toArray(N,v*3); F[v*3]=j/ks*r*6.283; F[v*3+1]=t*L+o*r; F[v*3+2]=-99; K[v]=p.a+F[v*3+1]; }
    if(i) for(let j=1;j<w;j++){ const a=w*(i-1)+j-1, b=w*i+j-1; ix.push(a,b,a+1,b,b+1,a+1); } });
  const g=new THREE.BufferGeometry(); g.setIndex(nv>65535?new THREE.BufferAttribute(new Uint32Array(ix),1):new THREE.BufferAttribute(new Uint16Array(ix),1)); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3));
  g.setAttribute('akis',new THREE.BufferAttribute(K,1)); g.setAttribute('lif',new THREE.BufferAttribute(F,3)); g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nv*3).fill(1),3)); g.computeBoundingSphere();
  if(!p.bl) return [{g,L,bg:p.bg,orta:c.getPoint(.5)}];
  const I=g.index.array, m=h.length-1; let a=0; return p.bl.map(([t,bg])=>{ const b=t>=1?m:Math.min(m-1,Math.max(a+1,nk+Math.round(t*n))), x=new THREE.BufferGeometry(); Object.keys(g.attributes).forEach(k=>x.setAttribute(k,g.attributes[k])); x.setIndex(new THREE.BufferAttribute(I.slice(a*ks*6,b*ks*6),1)); x.boundingSphere=g.boundingSphere.clone(); const o={g:x,L,bg,orta:c.getPointAt((a+b)/2/m)}; a=b; return o; });
}
async function damarKur(M,q){
  Object.entries(M.komsu).forEach(([k,l])=>DAMAR_KOMSU[k]=new Set(l)); let i=0;
  for(const p of M.damar){ const kt=SID[p.id].katman; damarBoru(p).forEach(b=>{ b.akis={tur:kt,bas:p.a,son:p.a+b.L,r:p.r}; const m=addSoft(new THREE.Mesh(b.g,ortakMat(kt,1)),p.id,p.s,{model:true,bolumAd:p.ad,orta:b.orta,bg:b.bg,akis:b.akis}); m.userData.label=p.ad; }); if(!(++i%24)) await nefes(); }
  q.var=true; Object.keys(capaOn).forEach(k=>delete capaOn[k]); }
/* bakış yönleri sağ taraf içindir */
Object.assign(YON,{'dm-subklavia':[-.1,.35,1],'dm-supraskapularis':[-.15,.5,-1],'dm-aksillaris':[-.05,.05,1],'dm-torakoakromiyal':[-.2,.1,1],'dm-subskapularis':[.1,-.05,1],'dm-sirkumfleks-humeral':[-.55,.1,1],'dm-brakiyal':[.45,0,1],'dm-profunda-brakii':[-.5,0,-1],
 'dm-radial':[-.4,0,1],'dm-ulnar':[.35,0,1],'dm-interosseoz':[-.15,0,1],'dm-ark-yuzeyel':[0,-.1,1],'dm-ark-derin':[0,-.1,1],'dm-dijital-el':[0,-.1,1],
 'vn-aksillaris':[0,.1,1],'vn-sefalik':[-.5,0,1],'vn-bazilik':[.7,0,.8],'vn-mediana-kubiti':[.1,0,1],'vn-ust-derin':[.2,0,1],'vn-el-sirti':[-.1,.25,-1],
 'dm-iliaka-komunis':[-.1,.05,1],'dm-iliaka-eksterna':[-.1,.1,1],'dm-iliaka-interna':[.75,.15,.6],'dm-gluteal-superior':[-.45,.1,-1],'dm-gluteal-inferior':[-.2,0,-1],'dm-obturator':[.35,.05,1],'dm-femoral':[.1,0,1],'dm-profunda-femoris':[.15,0,1],'dm-msfa':[-.15,-.05,-1],'dm-lsfa':[-.45,0,1],'dm-femur-basi':[-.35,.1,-1],
 'dm-popliteal':[.05,0,-1],'dm-genikuler':[-.3,.05,1],'vn-popliteal':[.05,0,-1],'dm-tibialis-anterior':[-.4,0,1],'dm-tibialis-posterior':[.4,0,-1],'dm-peroneal':[-.25,0,-1],
 'dm-dorsalis-pedis':[-.15,1,.75],'dm-talus':[.8,.1,.3],'dm-plantar-medial':[.35,-1,.3],'dm-plantar-lateral':[.05,-1,.25],'dm-dijital-ayak':[.1,-1,.3],
 'vn-iliaka':[-.1,.05,1],'vn-femoral':[.15,0,1],'vn-bacak-derin':[.1,0,-1],'vn-safena-magna':[1,0,.35],'vn-safena-parva':[-.25,0,-1],'vn-ayak-sirti':[-.15,1,.7]});
A.yapilar.forEach(y=>{ if(damarMi(y.id)) IC.add(y.id); });
Object.entries({arteria:['arter'],vena:['ven'],atardamar:['arter'],toplardamar:['ven'],damar:['arter'],safena:['saphena','safen'],volar:['palmar'],brakialis:['brachialis'],aksillaris:['axillaris'],poplitea:['popliteal']}).forEach(([k,l])=>{ if(!Object.hasOwn(ARA_ES,k)) ARA_ES[k]=l; });
