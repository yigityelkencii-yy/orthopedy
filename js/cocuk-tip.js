/* Çocuk kırıkları çocuk kemiğinde. Kırık, erişkin koordinatında kurulur (js/tip-pediatri.js); burada kemik yüzeyi epifiz ve büyüme plağı renkleriyle boyanır,
   sonra parçalar, etiketler, bakış ve taşınan komşu kemikler çocuk oranlarına (js/cocuk-oran.js) aktarılır. Kırık hattının kemiğe göre yeri değişmez.
   Hangi yaş: tanımdaki yas (6 ya da 12); 'cocukta' işaretli ortak sınıflamalar yalnız Çocuk seçiliyken. */
'use strict';
COCUK.tipYas=T=>!T?0:T.yas||(T.cocukta&&YAS==='cocuk'?COCUK_YAS:0);
/* plak yerleri araclar/anatomi/cocuk/cocuk.py ile aynıdır: f 0'ı geçince plak, t'yi geçince epifiz */
const PLAK=(()=>{
  const B=(x,y,z)=>{ const l=Math.hypot(x,y,z); return [x/l,y/l,z/l]; }, G=(r,w)=>Math.exp(-((r/w)**2)), nb=B(.56,.81,.17), C=[-81.4,820.1,93], kure=(c,r)=>(x,y,z)=>Math.hypot(x-c[0],y-c[1],z-c[2])<r, TB=[-90,388,90], TN=B(0,.433,.901);
  const p=(kod,c,n,t,h,mk)=>({kod,c,n,t,mk,f:(x,y,z)=>{ const a=x-c[0],b=y-c[1],d=z-c[2]; return a*n[0]+b*n[1]+d*n[2]-(h?h(a,b,d):0); }});
  const tp=p('tibia-prox',[-77,388,70],[0,1,0],2.2,null,(x,y)=>y>340); tp.f=(x,y,z)=>Math.max(y-388,Math.min((y-TB[1])*TN[1]+(z-TB[2])*TN[2],y-361));
  const tu=p('tuberkul',TB,TN,2.2,null,(x,y,z)=>y<388&&z>70), tf=tp.f; tu.f=(x,y,z)=>Math.min(379.5-y+.25*(z-95),tf(x,y,z));   // tüberkül ile epifiz arasındaki kıkırdak
  const me=p('med-epikondil',[-189.5,1062,56],B(.95,.1,-.28),1.4,null,(x,y)=>x>-204&&y<1085), mf=me.f; me.f=(x,y,z)=>Math.min(mf(x,y,z),y-1053.5);
  /* distal humerus plağı medial epikondile girmez */
  const hd=p('humerus-dist',[-211,1056.5,62],[0,-1,0],1.6,a=>-Math.max(0,Math.min(7,-(a+16)*.55)),(x,y)=>y<1078), hf=hd.f; hd.f=(x,y,z)=>Math.min(hf(x,y,z),-me.f(x,y,z));
  return {femur:[p('femur-bas',C.map((v,i)=>v-7*nb[i]),nb,2.2,(a,b,d)=>{ const k=a*nb[0]+b*nb[1]+d*nb[2], r=Math.hypot(a-k*nb[0],b-k*nb[1],d-k*nb[2]); return 3.2*Math.max(-1,Math.min(1,1-(r/17)**2)); },kure(C,25.5)),
      p('troch-major',[-133,802,82],B(-.68,.73,0),2,null,(x,y)=>x<-117&&y>779),p('troch-minor',[-90.5,756,72],B(.88,.05,-.47),1.3,null,kure([-88,756,72],15)),
      p('femur-dist',[-75,438,72],[0,-1,0],2.4,(a,b,d)=>-2.6*Math.cos(2*Math.PI*a/46)*G(d,34)+1.2*Math.cos(2*Math.PI*d/40),(x,y)=>y<470)],
    tibia:[tp,tu,p('tibia-dist',[-77,82,60],[0,-1,0],2,(a,b,d)=>-2.6*G(Math.hypot(a-10,d-9),9),(x,y)=>y<100)],
    fibula:[p('fibula-prox',[-113,376,59],[0,1,0],1.7,null,(x,y)=>y>360),p('fibula-dist',[-104,71,50],[0,-1,0],1.6,null,(x,y)=>y<90)],
    humerus:[p('humerus-prox',[-168,1315,73],[.25,.968,0],2.2,(a,b,d)=>4*G(Math.hypot(a-6,d+6),13)-1.5,(x,y)=>y>1292),me,hd],
    radius:[p('radius-bas',[-232,1036,68],B(0,1,-.12),1.3,null,(x,y)=>y>1022),p('radius-dist',[-264,829.5,111],[0,-1,0],1.7,a=>-Math.cos(a/7),(x,y)=>y<845)],
    ulna:[p('olekranon',[-208,1055.5,51],B(0,.96,-.28),1.3,null,(x,y)=>y>1046),p('ulna-dist',[-239,827,111],[0,-1,0],1.4,null,(x,y)=>y<840)]};
})();
const SINIF_K=ad=>/^(femur|tibia|fibula|patella|talus|kalkaneus|navikuler|kuneiform|kuboid|metatars)/.test(ad)?'bacak':/^(humerus|radius|ulna|metakarp|el(prok|orta|dist)|skafoid)/.test(ad)?'kol':'govde';
/* boyanmış köşenin boya altındaki gölgesi: boya üst üste çarpılmaz. */
const boyaAlti=v=>{ const o=v[8]/v[6]; if(o<=5&&o>=.5) return [v[6],v[7],v[8]]; const a=v[8]/(o>5?COCUK_RENK.fiz[2]:COCUK_RENK.epifiz[2]); return [a,a,a]; };
/* ağı f=k yüzeyinden böl; r: iç taraftaki yüzlerin rengi (köşe rengiyle çarpılır) */
function plakBoya(K,P,yas){
  const mk=P.mk, f=k=>(x,y,z)=>{ const X=x*1000,Y=y*1000,Z=z*1000; return (mk(X,Y,Z)?P.f(X,Y,Z)-k:-9)/1000; }, n=new THREE.Vector3(...P.n), R=COCUK_RENK, kik=yas===6&&A.cocuk.kikirdak6.includes(P.kod), kap=yas===6&&P.kod==='humerus-dist';
  const yakin=(x,y,z)=>{ const X=x*1000,Y=y*1000,Z=z*1000; return mk(X,Y,Z)&&Math.abs(P.f(X,Y,Z)-P.t/2)<P.t/2+2.2; };
  const a=kes({t:sikla(K.ham,yakin,.0016),s:[]},f(0),n), b=kes({t:a.A.t,s:[]},f(P.t),n);
  const boya=(t,renk)=>{ const g=new Map(); return t.map(v=>{ let q=g.get(v); if(!q){ q=v.slice(); const a=boyaAlti(v); for(let i=0;i<3;i++) q[6+i]=a[i]*renk[i]; g.set(v,q); } return q; }); };
  let epi=boya(b.A.t,kik?R.fiz:R.epifiz);
  if(kap){ const c=kapBol(b.A.t); epi=boya(c.A.t,R.epifiz).concat(boya(c.B.t,R.fiz)); }   // yalnız kapitellum çekirdeği kemik
  K.ham=a.B.t.concat(boya(b.B.t,R.fiz),epi); K.par=[{ad:'ana',t:K.ham,sinir:[]}];
}
/* kemik hazırlanır: tipin kendi fiz() çağrısı en yakın plağın yerini alır, kalan plaklar ilk kesimden önce boyanır */
COCUK.tkHazirla=(K,yas)=>{
  if(K.cocuk) return K; const kal=(PLAK[K.ad]||[]).slice(); K.cocuk=true;
  { const g=new Map(); K.ham=K.ham.map(v=>{ let q=g.get(v); if(!q){ const k=kikPay(v); q=v; if(k>0){ q=v.slice(); q[8]+=k; } g.set(v,q); } return q; }); if(K.par.length===1&&!K.par[0].sinir.length) K.par[0].t=K.ham; }   // çocuk kemiğinde erişkin eklem yüzü gösterilmez: epifiz turuncudur
  const bitir=()=>{ while(kal.length){ const P=kal.shift(); plakBoya(K,P,yas); } K.cocukBitti=true; };
  K.fiz=function(P,N,w,kosul,renk){ const l=Math.hypot(...N), n=N.map(v=>v/l);
    if(K.cocukBitti) return TKemik.prototype.fiz.call(this,P,N,w,kosul,renk);
    if(renk){ /* ezilen bölüm: plak ve epifiz renginin üzerine çarpılmaz, yerine geçer */
      TKemik.prototype.fiz.call(this,P,N,w,kosul,[-1,1,1]); const g=new Map(); this.ham=this.ham.map(v=>{ if(v[6]>=0) return v; let q=g.get(v); if(!q){ const o=-v[8]/v[6], a=v[8]/(o>5?COCUK_RENK.fiz[2]:o<.5?COCUK_RENK.epifiz[2]:1); q=v.slice(); for(let i=0;i<3;i++) q[6+i]=a*renk[i]; g.set(v,q); } return q; }); this.par=[{ad:'ana',t:this.ham,sinir:[]}]; return this; }
    let i=-1, en=16; kal.forEach((q,j)=>{ const d=Math.hypot(...q.c.map((v,e)=>v-P[e])), s=Math.abs(q.n[0]*n[0]+q.n[1]*n[1]+q.n[2]*n[2]); if(s>.6&&d<en){ en=d; i=j; } }); if(i<0) return this;
    const q=kal.splice(i,1)[0]; if(q.kod==='tibia-prox'||q.kod==='tuberkul'){ plakBoya(K,q,yas); return this; }   // öne inen dil düzlem değildir
    const y=q.n[0]*n[0]+q.n[1]*n[1]+q.n[2]*n[2]<0?-1:1, k=w||1.1; const duz=(x,Y,z)=>y*((x-P[0])*n[0]+(Y-P[1])*n[1]+(z-P[2])*n[2])+k;
    plakBoya(K,{...q,n:n.map(v=>v*y),t:2*k,f:duz},yas); return this; };
  ['kes','blok','bicim','kallus','_bant','oynat'].forEach(a=>{ const o=K[a]; K[a]=function(...z){ if(!K.cocukBitti) bitir(); return o.apply(this,z); }; }); K.cocukBitir=()=>K.cocukBitti||bitir(); return K; };
const V1000=v=>v.map(x=>x/1000);
/* kurulan parçaları, hareketleri ve etiketleri çocuk oranına taşı */
COCUK.tkDonustur=(kemikler,tasinan,et,yas)=>{
  const O=oranF(yas), h=.5, kay=(F,c,t)=>{ const a=F(...c), b=F(c[0]+t[0],c[1]+t[1],c[2]+t[2]); return [b[0]-a[0],b[1]-a[1],b[2]-a[2]]; };
  const hareket=(F,x,c)=>{ const y={...x}, m=x.mer||c; if(x.t) y.t=kay(F,m,x.t); if(x.mer) y.mer=F(...x.mer); if(x.uc) y.uc=x.uc.map(p=>F(...p)); return y; };
  Object.values(kemikler).forEach(K=>{ if(K.cocukBitir) K.cocukBitir(); const F0=O[SINIF_K(K.ad)], dx=K.sol?K.kay*1000:0, F=dx?(x,y,z)=>{ const r=F0(x+dx,y,z); r[0]-=dx; return r; }:F0, g=new Map(), c={};
    const f=v=>{ let q=g.get(v); if(q) return q; const x=v[0]*1000,y=v[1]*1000,z=v[2]*1000, a=F(x,y,z), X=F(x+h,y,z), Y=F(x,y+h,z), Z=F(x,y,z+h), A_=[X[0]-a[0],X[1]-a[1],X[2]-a[2]], B_=[Y[0]-a[0],Y[1]-a[1],Y[2]-a[2]], C_=[Z[0]-a[0],Z[1]-a[1],Z[2]-a[2]], [nx,ny,nz]=[v[3],v[4],v[5]];
      const u=(B_[1]*C_[2]-B_[2]*C_[1])*nx+(C_[1]*A_[2]-C_[2]*A_[1])*ny+(A_[1]*B_[2]-A_[2]*B_[1])*nz, w=(B_[2]*C_[0]-B_[0]*C_[2])*nx+(C_[2]*A_[0]-C_[0]*A_[2])*ny+(A_[2]*B_[0]-A_[0]*B_[2])*nz, s=(B_[0]*C_[1]-B_[1]*C_[0])*nx+(C_[0]*A_[1]-C_[1]*A_[0])*ny+(A_[0]*B_[1]-A_[1]*B_[0])*nz, l=Math.hypot(u,w,s)||1;
      q=v.slice(); q[0]=a[0]/1000; q[1]=a[1]/1000; q[2]=a[2]/1000; q[3]=u/l; q[4]=w/l; q[5]=s/l; g.set(v,q); return q; };
    K.par.forEach(p=>{ const m=c[p.ad]=c[p.ad]||[0,0,0,0]; p.t.forEach(v=>{ m[0]+=v[0]; m[1]+=v[1]; m[2]+=v[2]; m[3]++; }); }); K.par=K.par.map(p=>({...p,t:p.t.map(f)}));
    const H={}; Object.entries(K.hareket).forEach(([a,x])=>{ const m=c[a]||[0,0,0,1]; H[a]=hareket(F,x,m.slice(0,3).map(v=>v/m[3]*1000)); }); K.hareket=H; });
  tasinan.forEach(x=>{ const k=[].concat(...x.ks.map(a=>TKEMIK[a]||[a]))[0].split('/')[0], F=O[BACAK_C.has(k)?'bacak':KOL_C.has(k)?'kol':'govde'], c=byRegion[k]&&byRegion[k][0]?(()=>{ const m=byRegion[k].find(q=>q.userData.side==='R')||byRegion[k][0], b=new THREE.Box3().setFromBufferAttribute((m.userData.asil?m.userData.asil.g:m.geometry).attributes.position).getCenter(new THREE.Vector3()); return [b.x*1000,b.y*1000,b.z*1000]; })():[0,900,72];
    const d=x.don&&x.don.mer?x.don.mer:c; x.t=kay(F,d,x.t); if(x.don) x.don={...x.don,mer:x.don.mer&&F(...x.don.mer)}; });
  et.forEach(e=>{ const K=kemikler[e.kemik]||Object.values(kemikler)[0], q=O[K?SINIF_K(K.ad):'yumusak'](e.nokta.x*1000,e.nokta.y*1000,e.nokta.z*1000); e.nokta.set(...V1000(q)); }); };
/* bakış noktası ve görüş çapı */
COCUK.tkGoz=(T,yas)=>{ const F=oranF(yas).yumusak, o=T.odak, a=[[6,0,0],[0,6,0],[0,0,6]].map(d=>{ const p=F(o[0]+d[0],o[1]+d[1],o[2]+d[2]), q=F(o[0]-d[0],o[1]-d[1],o[2]-d[2]); return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])/12; }); return {o:F(...o),cap:T.cap*Math.max(...a)*1.04}; };
/* çocuk iskeletindeki her parçanın, görünürlüğünü izlediği erişkin ağ */
COCUK.esi=m=>{ const u=m.userData; if(u.es_!==undefined) return u.es_; const k=u.kem||'', l=(byRegion[u.k]||[]).filter(x=>!x.userData.soft&&x.userData.side===u.side); let e=null;
  if(/\/\d+$/.test(k)) e=l[+k.split('/')[1]]; else { const y=(TKEMIK[k]||[]).find(a=>a.split('/')[0]===u.k); e=y&&y.includes('/')?tkAglar(y,u.side)[0]:l[0]; } return u.es_=e||l[0]||null; };
/* taşınan erişkin kemiğin yerindeki çocuk parçaları da taşınır */
COCUK.tmEkle=tm=>{ if(!COCUK.hazir||!tm||tm.cocuk||!tm.length) return false; tm.cocuk=true; const l=[]; COCUK.m.forEach(m=>{ const e=COCUK.esi(m), y=tm.find(t=>t.m===e); if(y) l.push({...y,m}); }); tm.push(...l); return l.length>0; };
/* erişkin ve çocukta kullanılan sınıflamalar: Çocuk seçiliyken seçili yaşın kemiğinde çizilir */
['Milch kondil kırıkları (erişkin ve pediatrik)','Bado Monteggia kırıklı çıkıkları'].forEach(ad=>{ if(TIPLER[ad]) Object.values(TIPLER[ad].tip).forEach(t=>[t,...(t.alt||[])].forEach(a=>a.cocukta=true)); });
