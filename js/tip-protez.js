/* Periprostetik kırıklar ve AO/OTA ortak kodlama. Protezler şematiktir, belirli bir marka ya da modeli göstermez.
   Kalça ve tibia gösterimlerinde kemiğin ön yarısı, implantı ve hattın implanta göre yerini göstermek için kesilip kaldırılmıştır. */
'use strict';
(()=>{
  const {X,Y,Z,S,RP,PM,UW,AO,kay}=TIPY, T=TIPLER, v3=(x,y,z)=>new THREE.Vector3(x/1000,y/1000,z/1000);
  /* ---------- implant geometrisi (mm, sağ taraf) ---------- */
  /* halkalar arasında kapalı yüzey; halka: [merkez, en yönü, derinlik yönü, yarı en, yarı derinlik]; us: kesit köşeliliği */
  const loft=(H,us)=>{ const N=40, P=[], I=[], n=us||2.6; H.forEach(([c,a,b,r,q])=>{ const A=new THREE.Vector3(...a).normalize(), B=new THREE.Vector3(...b).normalize(); for(let i=0;i<N;i++){ const t=i/N*2*Math.PI, C=Math.cos(t), D=Math.sin(t), x=Math.sign(C)*Math.pow(Math.abs(C),2/n)*r, y=Math.sign(D)*Math.pow(Math.abs(D),2/n)*q; P.push((c[0]+A.x*x+B.x*y)/1000,(c[1]+A.y*x+B.y*y)/1000,(c[2]+A.z*x+B.z*y)/1000); } });
    const m=H.length; for(let i=0;i<m-1;i++) for(let j=0;j<N;j++){ const a=i*N+j, b=i*N+(j+1)%N, c=a+N, d=b+N; I.push(a,b,c,c,b,d); } [[0,1],[m-1,0]].forEach(([i,ters])=>{ const c=H[i][0], k=P.length/3; P.push(c[0]/1000,c[1]/1000,c[2]/1000); for(let j=0;j<N;j++){ const a=i*N+j, b=i*N+(j+1)%N; ters?I.push(k,b,a):I.push(k,a,b); } });
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setIndex(I); let h=0; const p=i=>new THREE.Vector3(P[i*3],P[i*3+1],P[i*3+2]); for(let i=0;i<I.length;i+=3) h+=p(I[i]).dot(p(I[i+1]).cross(p(I[i+2]))); if(h<0) for(let i=0;i<I.length;i+=3) [I[i+1],I[i+2]]=[I[i+2],I[i+1]]; g.setIndex(I); g.computeVertexNormals(); return g; };
  const cubuk=(a,b,r,q)=>{ const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(), u=new THREE.Vector3(Math.abs(d.x)<.8?1:0,Math.abs(d.x)<.8?0:1,0).cross(d).normalize(), w=u.clone().cross(d), n=24, P=t=>a.map((v,i)=>v+(b[i]-v)*t); return loft(Array.from({length:n+1},(_,i)=>{ const t=i/n, R=r+(q-r)*t; return [P(t),u.toArray(),w.toArray(),R,R]; }),2); };
  const kure=(c,r)=>{ const g=new THREE.SphereGeometry(r/1000,48,32); g.translate(c[0]/1000,c[1]/1000,c[2]/1000); return g; };
  /* dönel parça: profil [yarıçap, yükseklik] kapalı çevrim; +y ekseni 'yon'e çevrilir */
  const donel=(pr,c,yon)=>{ const L=[...pr,pr[0]], P=[]; L.forEach((a,i)=>{ P.push(new THREE.Vector2(a[0]/1000,a[1]/1000)); }); const g=new THREE.LatheGeometry(P,56), q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...yon).normalize()); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q)); g.translate(c[0]/1000,c[1]/1000,c[2]/1000); return g; };
  const yay=(r,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{ const a=(a0+(a1-a0)*i/n)*Math.PI/180; return [r*Math.cos(a),r*Math.sin(a)]; });

  /* ---------- total kalça protezi ---------- */
  const BAS=[-82.8,819.9,93.1], KN=[0,.0624,.998], zK=y=>85+(800-y)*.0625;   // koronal pencere düzlemi: stemin ekseninden geçer
  const STEM=[[[-105,640],[-94.6,640],10],[[-107.4,662],[-95.2,662],10.8],[[-109.8,690],[-95.8,690],12],[[-113.4,720],[-96.6,719],13.4],[[-117,745],[-96,742],14.6],[[-119.5,766],[-93.6,757],15.4],[[-119.8,782],[-91,767],15.6],[[-118,796],[-90.6,773],15]];
  const stemAg=(ek,dy)=>{ const H=STEM.map(([l,m,d],i)=>{ const a=[m[0]-l[0],m[1]-l[1],0], w=Math.hypot(a[0],a[1]), c=[(l[0]+m[0])/2,(l[1]+m[1])/2]; return [[c[0],c[1],zK(c[1])],a,KN,w/2+ek,dy?dy:d/2+ek]; }), u=H[0], k=[.93,.72,.35].map((s,i)=>[[u[0][0]+.35*(i+1),u[0][1]-[2,4,5.2][i]-ek,zK(u[0][1])],u[1],u[2],u[3]*s,u[4]*(dy?1:s)]).reverse(); return loft([...k,...H],2.8); };
  const CUP=[-.62,-.76,.2];
  /* pencere yüzünde metafiz süngerdir, diyafiz kanaldır: a–b (mm) arasında yumuşak geçiş */
  const sungerle=(K,a,b)=>new Set(K.par.flatMap(p=>p.t)).forEach(v=>{ if(v[9]>KES.SUNGER) v[9]=KES.SUNGER+(v[9]-KES.SUNGER)*(1-Math.max(0,Math.min(1,(v[1]*1000-a)/(b-a)))); });
  /* gev: stemin kendi hareketi (gevşek); pen: pencerenin alt sınırı; kor: korteks kalınlığı */
  const tha=(K,o,x)=>{ x=x||{}; const sn=x.alt||598; return K.hazir('tha'+(x.kor||''),()=>{
    K.blok('ana','bas',[[[-88,775,80],[.72,.69,0]],[[-119,800,80],[1,0,0]]],{kor:2.2,dalga:.15}).sil('bas');
    K.blok('ana','_p',[[[0,800,85],KN],[[0,sn,80],[0,1,0]]],{kor:x.kor||6,kanal:1,dalga:.1,ince:2}).sil('_p'); sungerle(K,730,746); }); };
  const thaParca=(o,h,parca,yarim)=>{ const g=h&&(h.t||h.aci), p=parca||'ana'; if(g) o.ekle(stemAg(2,.35),'femur',p,'bosluk'); o.ekle(stemAg(0),'femur',p,'metal',h); o.ekle(cubuk([-104,783,zK(783)],BAS,6.7,6),'femur',p,'metal',h); o.ekle(kure(BAS,yarim?23.2:16),'femur',p,'metal',h);
    if(!yarim){ const c=BAS; o.ekle(donel([[25.8,0],...yay(25.8,0,-88,18),...yay(22,-88,0,18)],c,CUP.map(v=>-v).map(v=>-v)),'femur','_cup','metal',{}); o.ekle(donel([[21.8,1.2],...yay(21.8,0,-88,18),...yay(16.4,-88,0,18),[16.6,1.2]],c,CUP),'femur','_cup','poli',{}); } };
  const LEG={soluk:['asetabulum','pelvis','sakrum'],yalniz:[...ALTEKS,'asetabulum','pelvis','sakrum']}, SK={kor:6,kanal:1,dalga:.8};
  const kal=(f,x)=>({odak:[-100,735,90],yon:[-.1,.03,1],cap:262,...LEG,...x,kur:o=>f(o.kemik('femur'),o)}), eF=(o,ad,p,parca)=>o.etiket(ad,p,'femur',parca);
  const DIS=(y,s)=>({t:[-4*s,3*s,-1*s],eks:Z,aci:-3*s,mer:[-100,y,92],uc:[[-100,y,92],[-78,440,75]]}), GEV={t:[-.8,-11,.7]};
  const V={
    AG:kal((K,o)=>{ tha(K,o); K.blok('ana','bt',[[[-121,800,80],[-.9,.42,0]]],{dalga:1}).oynat('bt',{t:[-5,9,-2],eks:Z,aci:-6,mer:[-130,790,80]}); thaParca(o); eF(o,'Büyük trokanter parçası',[-138,803,84],'bt'); eF(o,'Stem',[-103,715,97],'ana'); },{odak:[-104,768,88],cap:190}),
    AL:kal((K,o)=>{ tha(K,o); K.blok('ana','kt',[[[-93,760,78],[.8,.05,-.6]],[[-90,776,75],[0,-1,0]],[[-90,741,75],[0,1,0]]],{dalga:1}).oynat('kt',{t:[8,7,-3]}); thaParca(o); eF(o,'Küçük trokanter parçası',[-84,760,72],'kt'); eF(o,'Stem',[-103,715,97],'ana'); },{odak:[-104,768,88],cap:190}),
    B1:kal((K,o)=>{ tha(K,o); K.kes('ana',[-99,642,95],[-.55,.83,.05],'ana','dis',SK).oynat('dis',DIS(642,1)); thaParca(o); eF(o,'Hat stem ucunda',[-113,632,95],'dis'); eF(o,'Stem sağlam tespitli',[-103,715,97],'ana'); }),
    B2:kal((K,o)=>{ tha(K,o); K.kes('ana',[-104,694,92],[.93,-.36,.05],'dis','ana',SK).oynat('dis',{t:[5,4,0],uc:[[-100,690,92],[-78,440,75]]}); thaParca(o,GEV); eF(o,'Hat stem çevresinde',[-94,735,92],'dis'); eF(o,'Gevşek, aşağı çökmüş stem',[-103,715,97],'ana'); }),
    B3:kal((K,o)=>{ tha(K,o,{kor:2.4}); const s={...SK,kor:2.4}; K.kes('ana',[-102,704,92],[-.3,.95,0],'ana','ara',s).kes('ara',[-101,652,92],[.25,.97,0],'ara','dis',s).parcala('ara','k',[[[-104,680,92],[.96,-.25,.1]],[[-104,684,92],[.3,.9,.1]],[[-104,668,88],[-.5,.8,.2]]],{mer:[-102,678,82],it:6,don:12},s).oynat('dis',{t:[-2,9,0],uc:[[-100,650,92],[-78,440,75]]}); thaParca(o,{t:[-1,-15,.9],eks:Z,aci:2.5,mer:[-100,642,95]}); eF(o,'İncelmiş korteks, kemik stoku yetersiz',[-119,722,92],'ana'); eF(o,'Çok parçalı bölge',[-114,682,90],K.parcalar[0]); eF(o,'Gevşek stem',[-103,735,97],'ana'); }),
    C:kal((K,o)=>{ tha(K,o); K.kes('ana',[-89,530,92],[-.5,.86,.05],'ana','dis',SK).oynat('dis',DIS(530,1.5)); thaParca(o); eF(o,'Hat stem ucunun çok distalinde',[-101,522,94],'dis'); eF(o,'Stem etkilenmemiş',[-103,715,97],'ana'); },{odak:[-96,665,88],cap:400})
  };
  const PEN='Femurun ön yarısı, stemi göstermek için pencere biçiminde kaldırılmıştır. Gevşek stemin çevresindeki koyu hat, radyolüsen aralığın karşılığıdır.';
  T['Vancouver periprostetik femur kırıkları (kalça artroplastisi)']={not:PEN,tip:V};

  /* ---------- total diz protezi: bileşen, kemiğin kesilen parçasının kendi biçimidir (eklem yüzü hastanın yüzüyle çakışır) ---------- */
  const TIN={dalga:.05,ince:1.4,kor:1.2};
  /* femoral bileşen: ön flanş ayrı bir blok; distal, posterior ve pah kesimlerinin dışında kalan kısım metaldir */
  const FLANS=[[[-80,430,93],[0,.12,1]],[[-104,430,95],[1,.17,0]],[[-55,430,95],[-1,.3,0]],[[-80,449,95],[0,-1,0]]], TD=[[[-75,414.5,70],[.11,1,0]],[[-75,430,50.5],[0,0,1]],[[-75,420,89],[0,.7,-.72]],[[-75,419,56.5],[0,.7,.72]]];
  /* bileşen yüzeyi cilalıdır: kemiğin çukur ve damar delikleri, kesimden önce 'yer' ağırlığıyla (0–1) düzleştirilir */
  const cila=(K,yer,tur,geri)=>{ const g=new Map(), V=[], ix=K.ham.map(v=>{ const k=Math.round(v[0]*1e6)+','+Math.round(v[1]*1e6)+','+Math.round(v[2]*1e6); let i=g.get(k); if(i==null){ i=V.length; g.set(k,i); V.push({p:v.slice(0,3),w:yer(v[0]*1000,v[1]*1000,v[2]*1000),k:new Set()}); } return i; });
    for(let i=0;i<ix.length;i+=3) for(let j=0;j<3;j++){ const v=V[ix[i+j]]; if(v.w){ v.k.add(ix[i+(j+1)%3]); v.k.add(ix[i+(j+2)%3]); } }
    const L=V.filter(v=>v.w), adim=f=>{ L.forEach(v=>{ const o=[0,0,0]; v.k.forEach(q=>{ for(let e=0;e<3;e++) o[e]+=V[q].p[e]; }); v.q=o.map((a,e)=>v.p[e]+(a/v.k.size-v.p[e])*f*v.w); }); L.forEach(v=>v.p=v.q); }; for(let i=0;i<tur;i++){ adim(.62); if(!geri) adim(-.54); }
    const N=V.map(()=>[0,0,0]); for(let i=0;i<ix.length;i+=3){ const [a,b,c]=[0,1,2].map(j=>V[ix[i+j]].p), p=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], q=[c[0]-a[0],c[1]-a[1],c[2]-a[2]], n=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]; for(let j=0;j<3;j++) for(let e=0;e<3;e++) N[ix[i+j]][e]+=n[e]; }
    const m=new Map(); K.ham=K.ham.map((v,i)=>{ const u=V[ix[i]]; if(!u.w) return v; let z=m.get(v); if(!z){ const n=N[ix[i]], l=Math.hypot(...n)||1; z=v.slice(); for(let e=0;e<3;e++){ z[e]=u.p[e]; z[3+e]=v[3+e]*(1-u.w)+n[e]/l*u.w; } m.set(v,z); } return z; }); K.par=[{ad:'ana',t:K.ham,sinir:[]}]; return K; };
  const yum=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
  const femur=o=>{ const K=o.kemik('femur'); K.hazir('cila',()=>cila(cila(K,(x,y)=>yum(464,448,y),14),(x,y,z)=>yum(416,428,y)*yum(462,452,y)*yum(84,94,z)*yum(-110,-102,x)*yum(-38,-48,x),40,1)); return K; };
  const tkaF=(K,h)=>{ K.hazir('tkaF',()=>K.blok('ana','fl',FLANS,TIN).blok('ana','fk',[[[-75,446,75],[0,-1,0]]],TIN).blok('fk','alt',TD,TIN).malzeme('fk','metal').malzeme('fl','metal')).oynat('fl',{...h,t:((h||{}).t||[0,0,0]).map((v,i)=>v+[0,-.15,-.12][i])}); if(h) K.oynat('fk',h); return ['ana','alt']; };
  const TT=[[-77,389,71],[-80.5,346,80]];
  /* tibial bileşen: metal taban, polietilen insert ve merkez gövde. x.h: gevşek bileşenin hareketi; x.pen: 'on' koronal, 'yan' tüberkülden geçen eğik pencere */
  const PON=[[-77,389,71],[0,.205,.979]], PYAN=[[-77,389,71],[.94,0,.34]];
  /* insert, femoral bileşene değecek kadar yükselir (köşeler taşınır, ağ sıklaşmaz) */
  const yukselt=K=>{ const g=new Map(); K.ham=K.ham.map(v=>{ let q=g.get(v); if(!q){ const d=5*yum(393,401,v[1]*1000); q=v; if(d){ q=v.slice(); q[1]+=d/1000; } g.set(v,q); } return q; }); };
  const tkaT=(o,x)=>{ x=x||{}; const K=o.kemik('tibia'), h=x.h; K.hazir('tkaT'+(x.pen||'')+(x.alt||''),()=>{ yukselt(K); cila(K,(x,y)=>yum(391,396,y),30).kes('ana',[-75,406.3,70],[.11,1,0],'ust','ana',TIN).sil('ust').kes('ana',[-77,391.5,70],Y,'ins','ana',TIN).kes('ana',[-77,387.5,70],Y,'tab','ana',{...TIN,kor:1.6}).malzeme('ins','poli').malzeme('tab','metal');
    if(x.pen){ const p=x.pen==='on'?PON:PYAN; K.blok('ana','_p',[p,[[0,x.alt||316,80],[0,1,0]]],{kor:4,kanal:1,dalga:.1,ince:2}).sil('_p'); sungerle(K,360,370); } }); if(h) K.oynat('ins',h).oynat('tab',h);
    const G=(e,d)=>{ const n=x.pen==='yan'?PYAN[1]:PON[1], B=new THREE.Vector3(...n).normalize(), a=new THREE.Vector3(TT[1][0]-TT[0][0],TT[1][1]-TT[0][1],TT[1][2]-TT[0][2]).normalize(), A=a.clone().cross(B).normalize(), P=t=>TT[0].map((v,i)=>v+(TT[1][i]-v)*t); return loft([[P(0),A.toArray(),B.toArray(),8+e,d||8],[P(.55),A.toArray(),B.toArray(),6.6+e,d||6.6],[P(.9),A.toArray(),B.toArray(),6+e,d||6],[P(.97),A.toArray(),B.toArray(),4.6+e,d||4.6],[P(1+e*.02),A.toArray(),B.toArray(),2+e*.6,d||2]],2); };
    if(h) o.ekle(G(2,.35),'tibia','ana','bosluk'); o.ekle(G(0),'tibia','tab','metal',h); return K; };
  const DZ={yalniz:[...ALTEKS],gizle:['patella']};
  const diz=(f,x)=>({odak:[-78,446,76],yon:[-.72,.1,1],cap:168,...DZ,...x,kur:o=>{ tkaT(o); f(femur(o),o); }});
  const FS={kor:3.6,kanal:1,dalga:1}, UST=(y,t,a,e)=>({t,eks:e||Z,aci:a||0,mer:[-82,y,84],uc:[[-82,y,84],[-104,730,84]]});
  /* suprakondiler hat: distal parça bileşenle birlikte kalır, şaft taşınır */
  const saftOynat=(K,h)=>['saft','saft2'].forEach(a=>K.par.some(p=>p.ad===a)&&K.oynat(a,h));
  const sup=(K,P,n,h,x)=>{ x=x||{}; const L=tkaF(K,x.gev); K.kes(L,P,n,q=>q==='ana'?'saft':'saft2',q=>q,x.s||FS); if(h) saftOynat(K,h); return K; };
  const FKG={t:[0,-4,2.5],eks:X,aci:7,mer:[-75,414,60]}, SKO=[[-80,472,84],[.25,.97,.1]], FLE=[-88,440,99];
  const L1=(ad,x)=>diz((K,o)=>{ sup(K,...SKO,{t:[0,.7,0]}); eF(o,ad||'Nondeplase hat',[-104,466,86],'ana'); if(!ad) eF(o,'Femoral komponent stabil',[-104,416,84],'fk'); },x);
  /* çok parçalı suprakondiler bölge */
  const cok=(K,L,h)=>{ K.kes(L,[-80,492,86],[.15,1,.1],q=>q==='ana'?'saft':'saft2','ara',FS).kes('ara',[-80,463,84],[-.12,1,.1],'ara',q=>'ana',{kor:2.2}).parcala('ara','p',[[[-81,477,86],[.93,.3,.2]],[[-88,477,84],[.1,-.35,.95]]],{mer:[-81,477,85],it:3.4,don:9},{kor:3}); saftOynat(K,h); };
  T['Lewis Rorabeck ve Su distal femur kırıkları']={bolum:['Lewis–Rorabeck','Su'],not:'Diz protezi şematiktir. Lewis–Rorabeck tiplerinde hattın düzeyi örnektir; ölçüt deplasman ve femoral komponentin stabilitesidir.',tip:{
    'Lewis–Rorabeck I':L1(),
    'Lewis–Rorabeck II':diz((K,o)=>{ sup(K,...SKO,UST(472,[-9,-3,7],-7)); eF(o,'Deplase hat',[-104,466,86],'ana'); eF(o,'Femoral komponent stabil',[-104,416,84],'fk'); }),
    'Lewis–Rorabeck III':diz((K,o)=>{ sup(K,[-80,468,84],SKO[1],UST(468,[-6,-2,5],-5),{gev:FKG}); eF(o,'Gevşek femoral komponent',[-104,416,84],'fk'); eF(o,'Kırık hattı',[-104,462,86],'ana'); }),
    'Su I':diz((K,o)=>{ sup(K,[-80,488,84],[.12,.99,.05],{t:[-1,1.6,1]}); eF(o,'Hat komponentin proksimalinde',[-103,486,88],'saft'); eF(o,'Anterior flanş',FLE,'fl'); }),
    'Su II':diz((K,o)=>{ sup(K,[-80,450.5,99],[0,.8,.6],{t:[-.6,1.8,1]}); eF(o,'Flanşın üst kenarından başlar, proksimale uzanır',[-106,464,82],'saft'); eF(o,'Anterior flanş',FLE,'fl'); }),
    'Su III':diz((K,o)=>{ sup(K,[-110,431,72],[-.34,.94,0],{t:[-2.5,2.2,-1.5]}); eF(o,'Hattın bir bölümü flanşın üst kenarının distalinde',[-112,431,72],'saft'); eF(o,'Anterior flanş',FLE,'fl'); })}};
  T['DiGioia Rubash ve Chen distal femur kırıkları']={bolum:['DiGioia–Rubash','Chen'],not:'Kayma ve açılanma miktarları tipi gösterecek biçimde seçilmiştir; eşik değerin ölçülü çizimi değildir.',tip:{
    'DiGioia–Rubash I':L1('Nondeplase hat'),
    'DiGioia–Rubash II':diz((K,o)=>{ sup(K,...SKO,UST(472,[-7,-1,4],-6)); eF(o,'Deplase, korteks teması sürüyor',[-104,466,86],'ana'); }),
    'DiGioia–Rubash III':diz((K,o)=>{ const L=tkaF(K); K.kes(L,...SKO,q=>q==='ana'?'saft':'saft2','ana',FS); K.kes('ana',[-75,430,70],[1,0,.05],'med','ana',{dalga:.8}); const hU=UST(472,[-24,-14,15],-14); saftOynat(K,hU); K.oynat('med',{t:[1.8,-.4,0],eks:Z,aci:-1.5,mer:[-75,414,70]}); eF(o,'Korteks teması yok, belirgin açılanma',[-104,472,86],'saft'); eF(o,'İnterkondiler (T) uzanım',[-76,456,99],'med'); },{cap:186,odak:[-84,450,80]}),
    'Chen I':L1('Nondeplase hat'),
    'Chen II':diz((K,o)=>{ cok(K,tkaF(K),UST(490,[-7,-5,6],-6)); eF(o,'Deplase, çok parçalı hat',[-104,478,88],K.parcalar[0]); })}};

  const ner=(f,x)=>({odak:[-78,464,80],yon:[-.14,.04,1],cap:166,...DZ,...x,kur:o=>f(o.kemik('femur'),o)});
  const nII=(s,ad)=>ner((K,o)=>{ K.kes('ana',[-80,470,84],[.1,1,.1],'saft','dis',FS).oynat('saft',{t:[s*14,-7,2],uc:[[-82,470,84],[-104,740,84]]}); eF(o,ad,[-80+s*18,482,100],'saft'); eF(o,'Kondiller',[-74,430,100],'dis'); });
  const nA={ad:'IIa',...nII(-1,'Şaft kondillere göre laterale kaymış')}, nB={ad:'IIb',...nII(1,'Şaft kondillere göre mediale kaymış')};
  T['Neer distal femur için tarihsel sınıflama']={tip:{I:ner((K,o)=>{ K.kes('ana',[-80,470,84],[.1,1,.1],'saft','dis',FS).oynat('saft',{t:[-1,.8,.4]}); eF(o,'Nondeplase ya da minimal deplase hat',[-94,470,100],'saft'); }),
    II:{alt:[nA,nB]},IIa:nA,IIb:nB,
    III:ner((K,o)=>{ K.kes('ana',[-80,496,86],[.15,1,.1],'saft','ara',FS).kes('ara',[-80,458,84],[-.12,1,.1],'ara','dis',{kor:2}).parcala('ara','p',[[[-81,477,86],[.93,.3,.2]],[[-88,477,84],[.1,-.35,.95]],[[-72,474,84],[.3,.9,.2]]],{mer:[-81,477,85],it:7,don:12},{kor:3}); K.oynat('saft',{t:[-8,-8,5],uc:[[-82,496,84],[-104,740,84]]}); eF(o,'Deplase ve çok parçalı',[-88,478,104],K.parcalar[0]); })}};

  /* ---------- tibia: Felix ---------- */
  const eT=(o,ad,p,parca)=>o.etiket(ad,p,'tibia',parca), TS={kor:4.5,kanal:1,dalga:.8};
  const fel=(x,f,y)=>({odak:[-79,366,76],yon:x.pen==='yan'?[.94,.12,.42]:[-.08,.08,1],cap:128,...DZ,...y,kur:o=>{ const F=femur(o); tkaF(F); F.saydam('ana').saydam('alt').saydam('fk').saydam('fl'); f(tkaT(o,x),o); }});
  const TG={t:[2,-5,0],eks:Z,aci:5,mer:[-78,388,72]}, TD_=(y,s)=>({t:[-3*s,-2.5*s,-1*s],eks:Z,aci:2.5*s,mer:[-80,y,80],uc:[[-80,y,80],[-80,120,68]]});
  const fI=(x,ad,s)=>fel({pen:'on',...x},(K,o)=>{ K.blok('ana','pl',[[[-55,368,70],[.86,.5,0]]],{dalga:.8,kor:1.6}).oynat('pl',{t:[2.4*s,-3.4*s,0],eks:Z,aci:-3*s,mer:[-52,368,70]}); eT(o,ad,[-44,381,66],'pl'); eT(o,x.h?'Gevşek tibial komponent':'Tibial komponent',[-79,372,80],'ana'); });
  const fII=(x,ad)=>fel({pen:'on',...x},(K,o)=>{ K.kes('ana',[-80,354,78],[-.42,.9,.1],'ana','dis',TS).oynat('dis',TD_(354,x.h?1:.8)); eT(o,ad,[-97,346,80],'dis'); eT(o,x.h?'Gevşek tibial komponent':'Tibial komponent',[-79,374,80],'ana'); });
  T['Felix tibial periprostetik kırıklar']={not:'Tibianın bir bölümü, gövdeyi (stem) göstermek için pencere biçiminde kaldırılmıştır; femur yarı saydamdır. A, B ve C aynı kırık yeri üzerinde komponent durumunu ve oluşum zamanını örnekler.',tip:{
    'Tip I':fI({},'Plato düzeyinde kırık',1),'Tip II':fII({},'Hat stem komşuluğunda'),
    'Tip III':fel({pen:'on',alt:326},(K,o)=>{ K.kes('ana',[-82,292,80],[-.5,.86,.05],'ana','dis',TS).oynat('dis',TD_(292,1.2)); eT(o,'Hat stem ucunun distalinde',[-94,287,82],'dis'); eT(o,'Tibial komponent',[-79,374,80],'ana'); },{odak:[-79,338,76],cap:176}),
    'Tip IV':fel({pen:'yan'},(K,o)=>{ K.blok('ana','tb',[[[-88,384,92],[0,-1,.35]],[[-88,366,92.5],[0,.12,1]]],{dalga:.6,kor:2.4}).oynat('tb',{t:[-1.5,11,5],eks:X,aci:-10,mer:[-88,356,96]}); eT(o,'Tibial tüberkül parçası',[-86,370,101],'tb'); eT(o,'Tibial komponent',[-79,360,77],'ana'); }),
    A:fII({},'Protez iyi fikse'),B:fII({h:TG},'Protez gevşek'),C:fI({},'Ameliyat sırasında oluşan hat',.35)}};

  /* ---------- patella: Ortiguera–Berry ---------- */
  const PN=[0,.2,-.98], PP=[-84,417,102.5], eP=(o,ad,p,parca)=>o.etiket(ad,p,'patella',parca), PS={dalga:.4,ince:1,kor:1};
  const dugme=(h)=>{ const q=new THREE.Vector3(...PN).normalize(), c=PP.map((v,i)=>v+q.getComponent(i)*.05); return [donel([[0,0],[16.5,0],[16.5,2],[15,4.6],[11,6.8],[6,8.1],[0,8.5]],c,PN),donel([[0,0],[0,-6],[3.4,-6],[3.8,-5],[3.8,0]],c,PN)]; };
  const patB=(f,h,x)=>({odak:[-85,418,104],yon:[-.95,.22,-.5],cap:92,yalniz:['patella'],...x,kur:o=>{ const K=o.kemik('patella'); K.kes('ana',PP,PN,'kesik','ana',{dalga:.05,kor:1}).sil('kesik'); f(K,o); dugme().forEach(g=>o.ekle(g,'patella','ana','poli',h)); }});
  const kopru=(o,ust,alt)=>{ const n=[[0,.15,1]], S_=(p,w,t)=>serit(p.map(q=>v3(...q)),p.map(()=>v3(0,150,1000)),w.map(v=>v/1000),p.map(()=>t/1000)); o.bag(S_([[-88,466,100],[-88,452,104],[-87,440,107.5],[-87,431,109]],[34,32,28,24],7),['patella',ust],['patella',ust]); o.bag(S_([[-85,404,104.5],[-86,394,103],[-87,382,101.5],[-88,371,101]],[20,23,24,24],5),['patella',alt],['patella',alt]); };
  T['Ortiguera–Berry periprostetik patella kırıkları']={not:'Patella arkadan ve yandan gösterilmiştir; kuadriseps ve patellar tendon şematiktir. Femur ve tibia gizlenmiştir.',tip:{
    'Tip I':patB((K,o)=>{ K.kes('ana',[-98.5,418,107],[-1,.12,0],'yan','ana',PS).oynat('yan',{t:[-1.7,.2,0]}); kopru(o,'ana','ana'); eP(o,'Vertikal hat, ekstansör mekanizma sağlam',[-103,422,108],'yan'); eP(o,'Komponent stabil',[-84,418,94.5],'ana'); }),
    'Tip II':patB((K,o)=>{ K.kes('ana',[-84,403.6,104],[0,-1,.1],'alt','ana',PS); const h={t:[0,-13,-1],eks:X,aci:6,mer:[-85,400,103]}; K.oynat('alt',h); kopru(o,'ana','alt'); eP(o,'Ekstansör mekanizma kopuk',[-86,396,107],'alt'); }),
    'Tip IIIa':patB((K,o)=>{ K.kes('ana',[-98.5,418,107],[-1,.12,0],'yan','ana',PS).oynat('yan',{t:[-1.7,.2,0]}); kopru(o,'ana','ana'); eP(o,'Gevşek komponent',[-84,410,94],'ana'); eP(o,'Kemik stoku makul',[-90,428,112],'ana'); },{t:[0,-5,-6],eks:X,aci:16,mer:[-84,417,100]}),
    'Tip IIIb':patB((K,o)=>{ K.kes('ana',[-84,417,107.5],PN,'_i','ana',PS).sil('_i').parcala('ana','p',[[[-86,419,110],[.94,.3,0]],[[-86,422,110],[-.3,.95,0]],[[-90,410,110],[.6,.8,0]]],{mer:[-86,418,110],it:2.6,don:7,yon:[1,1,.3]},PS); kopru(o,K.parcalar[0],K.parcalar[K.parcalar.length-1]); eP(o,'Gevşek komponent',[-84,410,94],'ana'); eP(o,'İncelmiş, çok parçalı patella',[-98,424,111],K.parcalar[0]); },{t:[0,-6,-7],eks:X,aci:18,mer:[-84,417,100]})}};

  /* ---------- UCS ---------- */
  const iki=(f,x)=>({odak:[-92,605,86],yon:[-.12,.03,1],cap:500,...LEG,gizle:['patella'],...x,kur:o=>{ const K=femur(o); tha(K,o); tkaT(o); const L=tkaF(K); f(K,o,L); thaParca(o); }});
  T['UCS – Birleşik periprostetik kırık sınıflaması']={not:'Örnekler femur ve diz çevresindendir; sistem bütün eklemlere uygulanır. '+PEN,tip:{
    A:{alt:[{ad:'Büyük trokanter',...V.AG},{ad:'Küçük trokanter',...V.AL}]},B:{alt:[{ad:'B1',...V.B1},{ad:'B2',...V.B2},{ad:'B3',...V.B3}]},C:V.C,
    D:iki((K,o,L)=>{ K.kes(L,[-90,548,92],[-.5,.86,.05],q=>q,q=>q==='ana'?'dis':'dis2',SK); ['dis','dis2','fk','fl'].filter(q=>K.par.some(p=>p.ad===q)).forEach(q=>K.oynat(q,{t:[-4.5,2,-1]})); eF(o,'Kalça ve diz protezi arasında hat',[-103,540,94],'dis'); }),
    E:{ad:'Femur ve tibia',odak:[-80,410,78],yon:[-.4,.08,1],cap:230,...DZ,kur:o=>{ const K=femur(o); sup(K,[-80,480,84],SKO[1],UST(480,[-6,-2,4],-5)); const B=tkaT(o,{pen:'on'}); B.kes('ana',[-80,340,78],[-.42,.9,.1],'ana','dis',TS).oynat('dis',TD_(340,1.2)); eF(o,'Femur kırığı',[-104,474,86],'saft'); eT(o,'Tibia kırığı',[-97,332,80],'dis'); }},
    F:{odak:[-86,792,92],yon:[-.35,.04,1],cap:200,yalniz:[...ALTEKS],kur:o=>{ const K=o.kemik('femur'), P=o.kemik('pelvis'); tha(K,o); thaParca(o,null,null,1); P.kes('ana',[-65,833,90],[-.2,-.97,.1],'alt','ana',{ince:1.4,dalga:.6}).oynat('alt',{t:[5,-3,-2]}); o.etiket('Asetabulum kırığı',[-58,838,112],'pelvis','ana'); eF(o,'Hemiartroplasti',[-103,740,97],'ana'); }}}};

  /* ---------- AO/OTA: diyafiz (tibia örneği) ---------- */
  const dy=(f,x)=>({odak:[-81,222,75],yon:[-.35,.04,1],cap:172,soluk:['fibula','malleol/1'],gizle:['patella'],...x,kur:o=>f(o.kemik('tibia'),o)}), DU_=[[-81,232,76],[-79,385,74]], DA=[[-81,212,75],[-78,40,60]], du=(t,x)=>({t,uc:DU_,...x}), da=(t,x)=>({t,uc:DA,...x}), TK_={kor:4.6,kanal:1,dalga:.5};
  /* kama: lateral-ön yüzde iki düzlem arası; ana hat kamanın tepesinden geçer */
  const kama=(K,h)=>K.blok('ana','kama',[[[-76.5,222,78],[-1,h/30,.12]],[[-76.5,222,78],[-1,-h/30,.12]]],TK_).kes('ana',[-76.5,222,78],[-.05,1,.05],'ust','alt',TK_);
  T['AO/OTA diyafiz kırıkları – ortak kodlama (12, 22, 32, 42)']={not:'Tibia diyafizi (42) örneğinde çizilmiştir; aynı harf ve sayılar humerus, önkol ve femur diyafizinde de geçerlidir. Fibula yarı saydamdır.',tip:{
    'A – Basit':{alt:[{ad:'A1 spiral',...dy((K,o)=>{ K.burma([-81.5,222,76],.036,k=>k.kes('ana',[-81.5,222,76],[.94,.33,0],'ust','alt',TK_)).oynat('ust',du([1.1,1.1,.5])).oynat('alt',da([-1.1,-.9,-.3])); eT(o,'Spiral hat',[-90,228,84],'ust'); })},
      {ad:'A2 oblik',...dy((K,o)=>{ K.kes('ana',[-81,222,76],[-.68,.73,.05],'ust','alt',TK_).oynat('ust',du([2,2,.6])).oynat('alt',da([-2.4,0,-.6])); eT(o,'Oblik hat, ≥30°',[-90,213,82],'alt'); })},
      {ad:'A3 transvers',...dy((K,o)=>{ K.kes('ana',[-81,222,76],[-.1,1,.06],'ust','alt',TK_).oynat('ust',du([2.4,1.2,1])).oynat('alt',da([-1.4,-1.2,-.6])); eT(o,'Transvers hat, <30°',[-91,221,82],'alt'); })}]},
    'B – Kama':{alt:[{ad:'B2 sağlam kama',...dy((K,o)=>{ kama(K,24); K.oynat('ust',du([1.6,1,.6])).oynat('alt',da([1,-.8,-.4])).oynat('kama',{t:[-6,0,1.5]}); eT(o,'Sağlam kama',[-91,222,82],'kama'); eT(o,'Ana parçalar arasında temas var',[-72,222,80],'ust'); })},
      {ad:'B3 parçalı kama',...dy((K,o)=>{ kama(K,28); K.parcala('kama','k',[[[-86,226,76],[.25,1,.2]],[[-87,214,76],[-.3,.85,.35]],[[-88,232,77],[.3,.2,-.9]]],{mer:[-80,222,76],it:6,don:11},TK_).oynat('ust',du([1.6,1,.6])).oynat('alt',da([1,-.8,-.4])); eT(o,'Parçalı kama',[-91,222,82],K.parcalar[0]); eT(o,'Ana parçalar arasında temas var',[-72,222,80],'ust'); })}]},
    'C – Çok parçalı':{alt:[{ad:'C2 sağlam segmental',...dy((K,o)=>{ K.kes('ana',[-81,250,77],[.35,.93,0],'ust','seg',TK_).kes('seg',[-81,192,74],[-.3,.95,0],'seg','alt',TK_).oynat('ust',du([2,3,1])).oynat('seg',{t:[-3,0,1.5],eks:Z,aci:3,mer:[-81,221,76]}).oynat('alt',da([1.5,-3,-.5])); eT(o,'Sağlam segment',[-91,222,82],'seg'); })},
      {ad:'C3 parçalı segmental',...dy((K,o)=>{ K.kes('ana',[-81,253,77],[.3,.95,0],'ust','seg',TK_).kes('seg',[-81,190,74],[-.3,.95,0],'seg','alt',TK_).parcala('seg','k',[[[-81,222,76],[.92,.2,.3]],[[-81,226,76],[-.35,.9,.25]],[[-81,212,75],[.4,-.2,-.9]]],{mer:[-81,222,75],it:6.5,don:12},TK_).oynat('ust',du([1.5,3,.6])).oynat('alt',da([-1,-3,-.5])); eT(o,'Parçalı segment, ana parçalar arasında temas yok',[-90,222,84],K.parcalar[0]); })}]}
  }};

  /* ---------- AO/OTA: eklem ucu (distal femur örneği) ---------- */
  const M33=T['Müller distal femur kırık sınıflaması'].tip, al=(k,ad)=>({ad:k+' '+ad,...M33[k]});
  T['AO/OTA eklem ucu kırıkları – ortak mantık (13, 33, 41, 43)']={not:'Distal femur (33) örneğinde çizilmiştir; aynı A, B ve C mantığı distal humerus, proksimal tibia ve distal tibia için de geçerlidir.',tip:{
    'A – Eklem dışı':{alt:[al('A1','basit'),al('A2','metafizer kama'),al('A3','parçalı')]},'B – Kısmi eklem içi':{alt:[al('B1','lateral sagital'),al('B2','medial sagital'),al('B3','koronal')]},
    'C – Tam eklem içi':{alt:[al('C1','basit eklem ve metafiz'),al('C2','parçalı metafiz'),al('C3','parçalı eklem')]}}};

  const PF=PM, CMP=['AO/OTA 2018 kompendiyumu','https://ota.org/media/531625/rev-jotv32n1s-issue-softproof_11218.pdf'], UCS=[['Radiopaedia: birleşik sınıflama (UCS)','https://radiopaedia.org/articles/unified-classification-system-for-periprosthetic-fractures?lang=us'],['UCS ve epidemiyoloji, derleme',PF+'PMC5726208/'],['Duncan ve Haddad 2014','https://boneandjoint.org.uk/Article/10.1302/0301-620X.96B6.34040']];
  const DF=[['Diz protezi çevresi distal femur kırıkları, sınıflamaların karşılaştırması',PF+'PMC5702181'],['Diz protezi çevresi kırıklar, derleme',PF+'PMC9486061']];
  kay({
    'Vancouver periprostetik femur kırıkları (kalça artroplastisi)':[['Vancouver sınıflaması, derleme',PF+'PMC3598446'],['Vancouver tipleri, tablo',PF+'PMC3890210/table/Tab3'],['Vikipedi (İngilizce): Vancouver','https://en.wikipedia.org/wiki/Vancouver_classification']],
    'UCS – Birleşik periprostetik kırık sınıflaması':UCS,
    'Lewis Rorabeck ve Su distal femur kırıkları':[...DF,['Su sınıflaması ve tedavi',PF+'PMC6254877']],
    'DiGioia Rubash ve Chen distal femur kırıkları':DF,
    'Neer distal femur için tarihsel sınıflama':DF,
    'Felix tibial periprostetik kırıklar':[['Tibial periprostetik kırıklar, BMC 2018',PF+'PMC6131855'],['Felix sınıflaması, tablo',PF+'PMC6131855/table/Tab1']],
    'Ortiguera–Berry periprostetik patella kırıkları':[['AO Foundation: diz protezi sonrası patella kırıkları','https://www.aofoundation.org/recon/clinical-library-and-tools/scientific-articles/10_2_patellar-fractures-after-total-knee-arthroplasty-tka'],['Protez çevresi patella kırıkları, derleme',PF+'PMC8796498']],
    'AO/OTA diyafiz kırıkları – ortak kodlama (12, 22, 32, 42)':[CMP],
    'AO/OTA eklem ucu kırıkları – ortak mantık (13, 33, 41, 43)':[CMP,['Radiopaedia: AO/OTA distal femur',RP+'ao-classification-of-distal-femur-fractures']]
  });
})();
