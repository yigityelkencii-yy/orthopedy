/* Kas ve sinir modeli: omuzdan ele, kalçadan ayağa, boyun, sırt ve gövde duvarı. Ağlar PAKET'teki dosyalarda durur, ilk gerektiğinde yüklenir.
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
  return addSoft(new THREE.Mesh(g,ortakMat('kas',1)),p.id,p.s,{segName:p.bo||'',dusuk:!!SID[p.id].yuzeyel,model:true}); }
/* boru ağlarının (sinir, damar) iki üçgen listesi vardır, köşeler ortaktır. seyrek: düz giden yerde ara halkalar atlanır, biçim yarıçapın %6'sından az oynar.
   sik: bütün halkalar; akım, ileti ve kas hareketi köşeleri oynattığı için onlar açıkken kullanılır. w: halkadaki köşe, a–b: halka aralığı */
function boruSeyrek(P,w,a,b,r){
  const C=[], I=[], tut=[a], pay=r*.06, V=(i,j)=>[C[j][0]-C[i][0],C[j][1]-C[i][1],C[j][2]-C[i][2]], cos=(x,y)=>(x[0]*y[0]+x[1]*y[1]+x[2]*y[2])/(Math.hypot(...x)*Math.hypot(...y)||1);
  for(let i=a;i<=b;i++){ const c=[0,0,0]; for(let j=0;j<w-1;j++) for(let e=0;e<3;e++) c[e]+=P[(i*w+j)*3+e]/(w-1); C[i]=c; }
  const duz=(i,j)=>{ const d=V(i,j), L=Math.hypot(...d); if(L<1e-7) return false; for(let k=i+1;k<j;k++){ const q=V(i,k), t=(q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/L/L; if(Math.hypot(q[0]-d[0]*t,q[1]-d[1]*t,q[2]-d[2]*t)>pay) return false; } return cos(V(i,i+1),V(j-1,j))>.985; };
  /* uçtaki kapak halkaları hep kalır */
  for(let i=a;i<b;){ let j=i+1; if(i>a+3) while(j<b-3&&j-i<24&&duz(i,j+1)) j++; tut.push(j); i=j; }
  for(let k=1;k<tut.length;k++) for(let j=1;j<w;j++){ const x=tut[k-1]*w+j-1, y=tut[k]*w+j-1; I.push(x,y,x+1,y,y+1,x+1); } return I; }
const boruSira=(l,n)=>new THREE.BufferAttribute(n>65535?new Uint32Array(l):new Uint16Array(l),1);
/* sik (dizi ya da öznitelik) ve seyrek listeyi ağa koy */
let boruSikMi=false;
function boruKoy(g,sik,seyrek){ const n=g.attributes.position.count; g.userData={sik:sik.isBufferAttribute?sik:boruSira(sik,n),seyrek:boruSira(seyrek,n)}; g.setIndex(boruSikMi?g.userData.sik:g.userData.seyrek); }
function boruSik(){ const s=typeof AKIM!=='undefined'&&AKIM.acik||typeof HRK!=='undefined'&&!!HRK.acik; if(s===boruSikMi) return; boruSikMi=s; SOFT.forEach(m=>{ const g=m.geometry; if(g.userData.sik) g.setIndex(s?g.userData.sik:g.userData.seyrek); }); }
/* pc: tek kayıtta birden çok çizgi (kökler); tek ağda birleşir */
function modelSinir(p){
  if(p.pc){ const l=p.pc.map(x=>modelBoru(Object.assign({},p,{p:x}))), n=l.reduce((s,a)=>s+a.g.attributes.position.count,0), g=new THREE.BufferGeometry(), I=[], S=[]; let o=0;
    ['position','normal','lif','color'].forEach(k=>{ const F=new Float32Array(n*3); let j=0; l.forEach(a=>{ F.set(a.g.attributes[k].array,j); j+=a.g.attributes[k].array.length; }); g.setAttribute(k,new THREE.BufferAttribute(F,3)); });
    l.forEach(a=>{ const i=a.g.index.array; for(let k=0;k<i.length;k++) I.push(i[k]+o); a.seyrek.forEach(x=>S.push(x+o)); o+=a.g.attributes.position.count; a.g.dispose(); }); boruKoy(g,I,S); g.computeBoundingSphere(); return modelSinirEk(p,g,l[l.length>>1].orta); }
  const a=modelBoru(p); boruKoy(a.g,a.g.index,a.seyrek); return modelSinirEk(p,a.g,a.orta); }
function modelBoru(p){
  const q=[], s=[0,0,0]; for(let i=0;i<p.p.length;i+=3){ for(let e=0;e<3;e++) s[e]+=p.p[i+e]; q.push(V3(s[0]*1e-4,s[1]*1e-4,s[2]*1e-4)); }
  const c=new THREE.CatmullRomCurve3(q,false,'centripetal'), n=Math.max(6,q.length*2), g=new THREE.TubeGeometry(c,n,p.r*.001,8,false), k=g.attributes.position.count, L=c.getLength()*1000, F=new Float32Array(k*3);
  for(let i=0;i<k;i++){ F[i*3]=(i%9)/8*p.r*6.283; F[i*3+1]=((i/9)|0)/n*L; F[i*3+2]=-99; } { const P=g.attributes.position; [[0,0],[n,1]].forEach(([r,t])=>{ const o=c.getPointAt(t); for(let j=0;j<9;j++) P.setXYZ(r*9+j,o.x,o.y,o.z); }); }   /* uçlar kapalı */
  g.setAttribute('lif',new THREE.BufferAttribute(F,3)); g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(k*3).fill(1),3)); g.computeBoundingSphere();
  return {g,orta:c.getPoint(.5),seyrek:boruSeyrek(g.attributes.position.array,9,0,n,p.r*.001)}; }
function modelSinirEk(p,g,orta){
  const ad=SID[p.id].name_tr, m=addSoft(new THREE.Mesh(g,ortakMat('sinir',1)),p.id,p.s,{model:true,bolumAd:p.ad,orta}); m.userData.label=p.ad||ad; return m; }
/* dosyalar ilk istekte yüklenir; sayfa dosyadan açıldığında da çalışsın diye script olarak. Önkol, dirseği geçen sinirler ve kaslar için omuz dosyasını da ister */
const PAKET={omuz:{yol:'veri/omuz-anatomi.js',ad:'OMUZ_ANATOMI'},onkol:{yol:'veri/onkol-anatomi.js',ad:'ONKOL_ANATOMI'},el:{yol:'veri/el-anatomi.js',ad:'EL_ANATOMI'},kalca:{yol:'veri/kalca-anatomi.js',ad:'KALCA_ANATOMI'},bacak:{yol:'veri/bacak-anatomi.js',ad:'BACAK_ANATOMI'},omurga:{yol:'veri/omurga-anatomi.js',ad:'OMURGA_ANATOMI'},govde:{yol:'veri/govde-anatomi.js',ad:'GOVDE_ANATOMI'}}, DIRSEK_GECEN=new Set(['sn-medianus','sn-radial','sn-ulnaris','sn-muskulokutanoz','sn-antebrakiyal-medial']);
function paketYukle(b){ const q=PAKET[b]; return q.is||(q.is=yukleJS(q.yol).then(async()=>{ const M=window[q.ad]; window[q.ad]=null; let i=0; if(M.damar) return damarKur(M,q); for(const p of M.kas){ modelKas(p); if(!(++i%6)) await nefes(); }
  M.sinir.forEach(p=>modelSinir(p).userData.bg=p.bg?p.bg:b==='onkol'?['onkol']:['omuz','humerus',...(DIRSEK_GECEN.has(p.id)?['onkol']:[])]); q.var=true; Object.keys(capaOn).forEach(k=>delete capaOn[k]); }).catch(e=>{ q.is=null; throw e; })); }
const modelGerek=()=>{ const y=D.yapi&&modelYapi(D.yapi)&&!damarMi(D.yapi)?D.yapi:null, g=y&&GK[SID[y].grup], a=LAY.kas||LAY.sinir, l=[]; if(g==='omuz'||g==='humerus'||a&&(LAY.bolge.omuz||LAY.bolge.humerus||LAY.bolge.onkol)) l.push('omuz'); if(g==='onkol'||y&&DIRSEK_GECEN.has(y)||a&&LAY.bolge.onkol) l.push('onkol');
  if(g==='el'||(a||LAY.bag)&&LAY.bolge.el) l.push('el'); if(g==='kalca'||g==='uyluk'||a&&(LAY.bolge.kalca||LAY.bolge.uyluk)) l.push('kalca'); if(g==='bacak'||g==='ayakkas'||a&&(LAY.bolge.bacak||LAY.bolge.ayakkas)||LAY.sinir&&LAY.bolge.uyluk) l.push('bacak'); if(g==='omurga'||a&&LAY.bolge.omurga||LAY.sinir&&LAY.bolge.govde) l.push('omurga'); if(g==='govde'||a&&LAY.bolge.govde) l.push('govde'); return l.concat(damarGerek()); };
/* sayfa ya da katman istediğinde çağrılır; yüklenince sahne o anki sayfaya göre yeniden eşlenir */
function modelIste(){ if(!webgl||!hazirMi) return; const l=modelGerek().filter(b=>!PAKET[b].is); if(!l.length) return; const nm=l.every(b=>/damar$/.test(b))?'Damar modeli':'Kas ve sinir modeli'; note(nm+' yükleniyor.');
  Promise.all(l.map(paketYukle)).then(()=>{ note(''); if(!hazirMi||EK.sayfa[D.sayfa]||TK.acik) return applyLayers(); if(D.yapi&&modelYapi(D.yapi)) sahneSon=''; sahneEsle(); etiketKur(); }).catch(()=>note(nm+' yüklenemedi. İnternet bağlantınızı denetleyip sayfayı yenileyin.')); }
Object.assign(YON,{'ks-trapezius':[.1,.15,-1],'ks-latissimus-dorsi':[-.35,0,-1],'ks-levator-skapula':[-.3,.1,-1],'ks-romboid-minor':[0,.05,-1],'ks-romboid-major':[0,.05,-1],'ks-teres-major':[-.3,0,-1],'ks-pektoralis-major':[-.15,0,1],'ks-pektoralis-minor':[-.2,.1,1],'ks-serratus-anterior':[-1,0,.45],'ks-subklavius':[-.1,-.35,1],'ks-korakobrakialis':[.1,0,1],'ks-biseps-kisa':[-.1,0,1],'ks-biseps-uzun':[-.2,0,1],'ks-brakialis':[-.2,0,1],'ks-triseps-uzun':[-.2,0,-1],'ks-triseps-lateral':[-.6,0,-1],'ks-triseps-medial':[.1,0,-1],
 'ks-pronator-teres':[.2,0,1],'ks-fkr':[.25,0,1],'ks-palmaris-longus':[.3,0,1],'ks-fku':[1,0,.35],'ks-fds':[.25,0,1],'ks-fdp':[.6,0,1],'ks-fpl':[-.1,0,1],'ks-pronator-kuadratus':[.05,0,1],'ks-brakioradialis':[-.8,0,1],'ks-ekrl':[-1,0,.1],'ks-ekrb':[-1,0,-.35],'ks-edk':[-.4,0,-1],'ks-edm':[-.1,0,-1],'ks-eku':[.2,0,-1],'ks-ankoneus':[-.3,0,-1],'ks-supinator':[-1,0,.1],'ks-apl':[-.35,0,-1],'ks-epb':[-.3,0,-1],'ks-epl':[-.1,0,-1],'ks-ei':[0,0,-1],'sn-ain':[.1,0,1],'sn-pin':[-.6,0,-1],
 'ks-apb':[-.3,-.1,1],'ks-fpb':[-.2,-.1,1],'ks-opponens-pollisis':[.1,-.1,1],'ks-adduktor-pollisis':[.1,-.15,1],'ks-palmaris-brevis':[.35,0,1],'ks-adm':[.6,0,1],'ks-fdmb':[.35,0,1],'ks-odm':[.5,0,1],'ks-lumbrikal-el':[0,-.1,1],'ks-interosseoz-dorsal-el':[-.1,.2,-1],'ks-interosseoz-palmar':[0,-.1,1],'el-tkl':[0,-.1,1],'sn-rekurren':[0,-.1,1],'sn-ulnar-derin':[.1,-.1,1],'sn-dijital-palmar':[0,-.1,1],'sn-dijital-dorsal':[-.1,.25,-1],
 'sn-pleksus':[-.2,.25,1],'sn-aksiller':[-.6,.05,-1],'sn-supraskapular':[-.15,.4,-1],'sn-muskulokutanoz':[.05,0,1],'sn-radial':[-.6,0,-1],'sn-medianus':[.25,0,1],'sn-ulnaris':[.6,0,.6],'sn-pektoral-lateral':[-.1,.05,1],'sn-pektoral-medial':[-.1,.05,1],'sn-subskapular-ust':[.2,.1,1],'sn-subskapular-alt':[.2,.1,1],'sn-torakodorsal':[.3,0,1],'sn-torasikus-longus':[-1,.05,.4],'sn-dorsal-skapular':[0,.1,-1],'sn-subklavius':[-.1,.2,1],'sn-aksesorius':[-.2,.1,-1],'sn-brakiyal-medial':[.5,0,1],'sn-antebrakiyal-medial':[.5,0,1],
 'ks-psoas-major':[-.2,.05,1],'ks-iliakus':[.15,.2,1],'ks-tfl':[-1,0,.35],'ks-gluteus-maksimus':[-.45,0,-1],'ks-gluteus-medius':[-1,.1,-.45],'ks-gluteus-minimus':[-1,.1,-.2],'ks-piriformis':[-.25,.1,-1],'ks-gemellus-superior':[-.3,.05,-1],'ks-obturator-internus':[.75,.15,-.8],'ks-gemellus-inferior':[-.3,-.05,-1],'ks-kuadratus-femoris':[-.3,0,-1],'ks-obturator-eksternus':[.1,-.35,1],
 'ks-sartorius':[.15,0,1],'ks-rektus-femoris':[-.2,0,1],'ks-vastus-lateralis':[-1,0,.6],'ks-vastus-intermedius':[-.35,0,1],'ks-vastus-medialis':[.55,0,1],'ks-pektineus':[.05,0,1],'ks-adduktor-longus':[.1,0,1],'ks-adduktor-brevis':[.1,0,1],'ks-adduktor-magnus':[.25,0,-1],'ks-grasilis':[1,0,.5],'ks-semitendinosus':[.15,0,-1],'ks-semimembranosus':[.3,0,-1],'ks-biseps-femoris-uzun':[-.35,0,-1],'ks-biseps-femoris-kisa':[-.6,0,-1],
 'ks-tibialis-anterior':[-.35,0,1],'ks-ehl':[-.35,0,1],'ks-edl':[-.6,.1,1],'ks-peroneus-tertius':[-.6,.1,1],'ks-peroneus-longus':[-1,0,-.05],'ks-peroneus-brevis':[-1,0,-.05],'ks-gastroknemius':[-.1,0,-1],'ks-soleus':[-.25,0,-1],'ks-plantaris':[0,0,-1],'ks-popliteus':[-.25,0,-1],'ks-fhl':[.1,0,-1],'ks-fdl':[.35,0,-1],'ks-tibialis-posterior':[.25,0,-1],
 'ks-abduktor-hallusis':[1,-.6,.2],'ks-fdb':[.1,-1,.3],'ks-abduktor-digiti-minimi-ayak':[-1,-.55,.2],'ks-kuadratus-plantae':[.1,-1,.3],'ks-lumbrikal-ayak':[.1,-1,.3],'ks-fhb':[.2,-1,.3],'ks-adduktor-hallusis':[.1,-1,.3],'ks-fdmb-ayak':[-.1,-1,.3],'ks-interosseoz-plantar':[.05,-1,.3],'ks-interosseoz-dorsal':[-.15,1,.55],'ks-ehb':[-.4,1,.6],'ks-edb':[-.4,1,.6],
 'sn-lumbosakral':[-.35,.05,1],'sn-iliohipogastrik':[-.4,.05,1],'sn-ilioinguinal':[-.35,.05,1],'sn-genitofemoral':[-.1,.05,1],'sn-lfks':[-.45,0,1],'sn-femoral':[-.1,0,1],'sn-obturator':[.2,0,1],'sn-gluteal-superior':[-.7,.1,-1],'sn-gluteal-inferior':[-.3,0,-1],'sn-femoral-kutanoz-arka':[-.1,0,-1],'sn-pudendal':[.1,.05,-1],'sn-siyatik':[-.3,0,-1],
 'sn-tibial':[.2,0,-1],'sn-peroneal-ortak':[-1,0,-.6],'sn-peroneal-derin':[-.4,.05,1],'sn-peroneal-yuzeyel':[-.9,.05,.7],'sn-sural':[-.35,0,-1],'sn-safen':[1,0,.7],'sn-plantar-medial':[.35,-1,.3],'sn-plantar-lateral':[.1,-1,.3],
 'ks-skm':[-.6,.1,1],'ks-skalen-anterior':[-.6,.05,1],'ks-skalen-medius':[-.9,.05,.8],'ks-skalen-posterior':[-1,.05,.3],'ks-longus-kolli':[-.2,0,1],'ks-longus-kapitis':[-.25,0,1],'ks-rkp-major':[-.25,-.1,-1],'ks-rkp-minor':[-.1,-.15,-1],'ks-oblikus-kapitis-superior':[-.5,-.1,-1],'ks-oblikus-kapitis-inferior':[-.35,-.1,-1],'ks-splenius-kapitis':[-.5,.05,-1],'ks-splenius-servisis':[-.35,.05,-1],
 'ks-iliokostalis':[-.35,.05,-1],'ks-longissimus':[-.3,.05,-1],'ks-spinalis':[-.2,.05,-1],'ks-semispinalis':[-.25,.05,-1],'ks-multifidus':[-.25,.05,-1],'ks-rotatorlar':[-.3,.05,-1],'ks-serratus-posterior-superior':[-.3,.1,-1],'ks-serratus-posterior-inferior':[-.35,.05,-1],'ks-kuadratus-lumborum':[-.35,.05,-1],'ks-rektus-abdominis':[-.2,.05,1],'ks-eksternal-oblik':[-.8,.05,.75],'ks-internal-oblik':[-.8,.05,.75],'ks-transversus-abdominis':[-.7,.05,.8],'ks-interkostal-eksterna':[-.9,.05,.5],'ks-interkostal-interna':[-.6,.05,.85],'ks-diyafram':[-.35,-.25,1],
 'sn-medulla':[-.5,.05,-1],'sn-spinal':[-.6,.05,-1],'sn-interkostal':[-.75,.05,.7],'sn-oksipital':[-.25,.1,-1],'sn-frenik':[-.35,.05,1],'sn-rekurren-laringeal':[-.3,.05,1],'sn-sempatik':[-.45,.05,1]});
A.yapilar.forEach(y=>{ if(y.katman==='sinir'||/^ks-(subklavius|korako|triseps-medial|brakialis|gluteus-minimus|gemellus|obturator|kuadratus|vastus-inter|adduktor-brevis|popliteus|tibialis-post|fhb|adduktor-hal|interos|opponens|adduktor-pol|odm|fdmb|longus-k|rkp|oblikus-kap|semispinalis|multifidus|rotator|diyafram|transversus|interkostal-interna)/.test(y.id)) IC.add(y.id); });
