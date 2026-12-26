/* Kas ve sinir modeli: omuz, humerus çevresi ve önkol. Ağlar veri/omuz-anatomi.js ve veri/onkol-anatomi.js'te durur, ilk gerektiğinde yüklenir.
   Üretici: araclar/anatomi/. Kaslar Z-Anatomy (CC BY-SA 4.0), sinirler kitaplardaki seyre göre çizilmiş yaklaşık yollardır. */
'use strict';
COL.sinir=0xf0c020;
function modelAc(p){
  const h=atob(p.b), b=new Uint8Array(h.length); for(let i=0;i<h.length;i++) b[i]=h.charCodeAt(i); let o=0;
  const al=()=>{ let x=0,k=0,c; do{ c=b[o++]; x|=(c&127)<<k; k+=7; }while(c&128); return x&1?-((x+1)>>1):x>>1; };
  const I=new Uint16Array(p.nf*3), D=new Int32Array(p.nv*3), Q=new Int32Array(p.nv*3), P=new Float32Array(p.nv*3); let g=-1;
  for(let i=0;i<I.length;i++){ const c=al(); I[i]=c?g+1-c:++g; } for(let i=0;i<D.length;i++) D[i]=al(); g=-1;
  for(let t=0;t<I.length;t+=3) for(let j=0;j<3;j++){ const i=I[t+j]; if(i<=g) continue; const l=[I[t],I[t+1],I[t+2]].filter(x=>x<=g);
    for(let e=0;e<3;e++) Q[i*3+e]=D[e*p.nv+i]+(l.length?Math.floor(l.reduce((s,x)=>s+Q[x*3+e],0)/l.length+.5):g>=0?Q[g*3+e]:0); g=i; }
  for(let i=0;i<P.length;i++) P[i]=Q[i]*p.ad+p.mn[i%3];
  const bit=k=>b[o+(k>>3)]>>(7-(k&7))&1, kas=i=>bit(i), ten=i=>bit(p.nv+i); return {I,P,kas,ten,nv:p.nv,b,o}; }
/* lif yönü: lifler yapışma yerinin gerisindeki bir noktadan (uc) yelpaze gibi açılır; x enine, y boyuna, z kas–tendon sınırına uzaklık (mm) */
function modelLif(p,m){
  const {P,nv}=m, F=new Float32Array(nv*3), V=(a,i)=>[a[i],a[i+1],a[i+2]], T=[],K=[]; let c=[0,0,0];
  for(let i=0;i<nv;i++){ if(m.ten(i)) T.push(i); if(m.kas(i)) K.push(i); for(let e=0;e<3;e++) c[e]+=P[i*3+e]/nv; }
  const n=p.n, u=[0,1,2].map(e=>c[e]-p.uc[e]), un=u[0]*n[0]+u[1]*n[1]+u[2]*n[2]; for(let e=0;e<3;e++) u[e]-=un*n[e]; const R=Math.hypot(...u); for(let e=0;e<3;e++) u[e]/=R; const w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
  const uz=(i,L)=>{ let d=1e9; for(const j of L){ const q=(P[i*3]-P[j*3])**2+(P[i*3+1]-P[j*3+1])**2+(P[i*3+2]-P[j*3+2])**2; if(q<d) d=q; } return Math.sqrt(d); };
  for(let i=0;i<nv;i++){ const r=[0,1,2].map(e=>P[i*3+e]-p.uc[e]), a=r[0]*u[0]+r[1]*u[1]+r[2]*u[2], b=r[0]*w[0]+r[1]*w[1]+r[2]*w[2]; F[i*3]=Math.atan2(b,a)*R; F[i*3+1]=Math.hypot(a,b); F[i*3+2]=!T.length?99:!K.length?-99:m.ten(i)&&m.kas(i)?0:m.ten(i)?-uz(i,K):uz(i,T); }
  return F; }
function modelKas(p){
  const m=modelAc(p), g=new THREE.BufferGeometry(); g.setAttribute('lif',new THREE.BufferAttribute(modelLif(p,m),3)); g.setAttribute('position',new THREE.BufferAttribute(m.P.map(x=>x*.001),3)); g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(m.nv*3).fill(1),3)); g.setIndex(new THREE.BufferAttribute(m.I,1)); g.computeVertexNormals(); g.computeBoundingSphere();
  { const N=g.attributes.normal, Y=new Float32Array(m.nv*2), n=p.n; for(let i=0;i<m.nv;i++){ let h=0,c=0; for(let e=0;e<3;e++) h+=(m.P[i*3+e]-p.uc[e])*n[e]; c=N.getX(i)*n[0]+N.getY(i)*n[1]+N.getZ(i)*n[2]; Y[i*2]=h; Y[i*2+1]=1-Math.abs(c); } g.setAttribute('lifYan',new THREE.BufferAttribute(Y,2)); }   // kasın yan yüzü: yelpaze düzlemine dik uzaklık (mm) ve yüzün düzlemden sapması
  return addSoft(new THREE.Mesh(g,dokuMat('kas')),p.id,p.s,{segName:p.bo||'',dusuk:!!SID[p.id].yuzeyel,model:true}); }
function modelSinir(p){
  const q=[], s=[0,0,0]; for(let i=0;i<p.p.length;i+=3){ for(let e=0;e<3;e++) s[e]+=p.p[i+e]; q.push(V3(s[0]*1e-4,s[1]*1e-4,s[2]*1e-4)); }
  const c=new THREE.CatmullRomCurve3(q,false,'centripetal'), n=Math.max(6,q.length*2), g=new THREE.TubeGeometry(c,n,p.r*.001,8,false), k=g.attributes.position.count, L=c.getLength()*1000, F=new Float32Array(k*3);
  for(let i=0;i<k;i++){ F[i*3]=(i%9)/8*p.r*6.283; F[i*3+1]=((i/9)|0)/n*L; F[i*3+2]=-99; } { const P=g.attributes.position; [[0,0],[n,1]].forEach(([r,t])=>{ const o=c.getPointAt(t); for(let j=0;j<9;j++) P.setXYZ(r*9+j,o.x,o.y,o.z); }); }   /* uçlar kapalı */
  g.setAttribute('lif',new THREE.BufferAttribute(F,3)); g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(k*3).fill(1),3)); g.computeBoundingSphere();
  const ad=SID[p.id].name_tr, m=addSoft(new THREE.Mesh(g,dokuMat('sinir')),p.id,p.s,{model:true,bolumAd:p.ad,orta:c.getPoint(.5)}); m.userData.label=p.ad||ad; return m; }
/* dosyalar ilk istekte yüklenir; sayfa dosyadan açıldığında da çalışsın diye script olarak. Önkol, dirseği geçen sinirler ve kaslar için omuz dosyasını da ister */
const PAKET={omuz:{yol:'veri/omuz-anatomi.js',ad:'OMUZ_ANATOMI'},onkol:{yol:'veri/onkol-anatomi.js',ad:'ONKOL_ANATOMI'}}, DIRSEK_GECEN=new Set(['sn-medianus','sn-radial','sn-ulnaris','sn-muskulokutanoz','sn-antebrakiyal-medial']);
function paketYukle(b){ const q=PAKET[b]; return q.is||(q.is=yukleJS(q.yol).then(async()=>{ const M=window[q.ad]; window[q.ad]=null; let i=0; for(const p of M.kas){ modelKas(p); if(!(++i%6)) await nefes(); }
  M.sinir.forEach(p=>modelSinir(p).userData.bg=b==='onkol'?['onkol']:['omuz','humerus',...(DIRSEK_GECEN.has(p.id)?['onkol']:[])]); q.var=true; Object.keys(capaOn).forEach(k=>delete capaOn[k]); }).catch(e=>{ q.is=null; throw e; })); }
const modelGerek=()=>{ const y=D.yapi&&modelYapi(D.yapi)?D.yapi:null, g=y&&GK[SID[y].grup], a=LAY.kas||LAY.sinir, l=[]; if(g==='omuz'||g==='humerus'||a&&(LAY.bolge.omuz||LAY.bolge.humerus||LAY.bolge.onkol)) l.push('omuz'); if(g==='onkol'||y&&DIRSEK_GECEN.has(y)||a&&LAY.bolge.onkol) l.push('onkol'); return l; };
/* sayfa ya da katman istediğinde çağrılır; yüklenince sahne o anki sayfaya göre yeniden eşlenir */
function modelIste(){ if(!webgl||!hazirMi) return; const l=modelGerek().filter(b=>!PAKET[b].is); if(!l.length) return; note('Kas ve sinir modeli yükleniyor.');
  Promise.all(l.map(paketYukle)).then(()=>{ note(''); if(!hazirMi||EK.sayfa[D.sayfa]||TK.acik) return applyLayers(); if(D.yapi&&modelYapi(D.yapi)) sahneSon=''; sahneEsle(); etiketKur(); }).catch(()=>note('Kas ve sinir modeli yüklenemedi. İnternet bağlantınızı denetleyip sayfayı yenileyin.')); }
Object.assign(YON,{'ks-trapezius':[.1,.15,-1],'ks-latissimus-dorsi':[-.35,0,-1],'ks-levator-skapula':[-.3,.1,-1],'ks-romboid-minor':[0,.05,-1],'ks-romboid-major':[0,.05,-1],'ks-teres-major':[-.3,0,-1],'ks-pektoralis-major':[-.15,0,1],'ks-pektoralis-minor':[-.2,.1,1],'ks-serratus-anterior':[-1,0,.45],'ks-subklavius':[-.1,-.35,1],'ks-korakobrakialis':[.1,0,1],'ks-biseps-kisa':[-.1,0,1],'ks-biseps-uzun':[-.2,0,1],'ks-brakialis':[-.2,0,1],'ks-triseps-uzun':[-.2,0,-1],'ks-triseps-lateral':[-.6,0,-1],'ks-triseps-medial':[.1,0,-1],
 'ks-pronator-teres':[.2,0,1],'ks-fkr':[.25,0,1],'ks-palmaris-longus':[.3,0,1],'ks-fku':[1,0,.35],'ks-fds':[.25,0,1],'ks-fdp':[.6,0,1],'ks-fpl':[-.1,0,1],'ks-pronator-kuadratus':[.05,0,1],'ks-brakioradialis':[-.8,0,1],'ks-ekrl':[-1,0,.1],'ks-ekrb':[-1,0,-.35],'ks-edk':[-.4,0,-1],'ks-edm':[-.1,0,-1],'ks-eku':[.2,0,-1],'ks-ankoneus':[-.3,0,-1],'ks-supinator':[-1,0,.1],'ks-apl':[-.35,0,-1],'ks-epb':[-.3,0,-1],'ks-epl':[-.1,0,-1],'ks-ei':[0,0,-1],'sn-ain':[.1,0,1],'sn-pin':[-.6,0,-1],
 'sn-pleksus':[-.2,.25,1],'sn-aksiller':[-.6,.05,-1],'sn-supraskapular':[-.15,.4,-1],'sn-muskulokutanoz':[.05,0,1],'sn-radial':[-.6,0,-1],'sn-medianus':[.25,0,1],'sn-ulnaris':[.6,0,.6],'sn-pektoral-lateral':[-.1,.05,1],'sn-pektoral-medial':[-.1,.05,1],'sn-subskapular-ust':[.2,.1,1],'sn-subskapular-alt':[.2,.1,1],'sn-torakodorsal':[.3,0,1],'sn-torasikus-longus':[-1,.05,.4],'sn-dorsal-skapular':[0,.1,-1],'sn-subklavius':[-.1,.2,1],'sn-aksesorius':[-.2,.1,-1],'sn-brakiyal-medial':[.5,0,1],'sn-antebrakiyal-medial':[.5,0,1]});
A.yapilar.forEach(y=>{ if(y.katman==='sinir'||/^ks-(subklavius|korako|triseps-medial|brakialis)/.test(y.id)) IC.add(y.id); });
