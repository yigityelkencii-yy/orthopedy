/* Tipe özgü kırıklar: klavikula, akromiyoklaviküler eklem, skapula ve proksimal humerus. Ölçütler sitedeki kayıtlardan, hat ve kayma yönü 'kay' içindeki yayınlardandır.
   Korakoklaviküler ve akromiyoklaviküler bağlar js/anatomi.js'teki tutunma noktalarıyla çizilir. */
(()=>{
  const {X,Y,Z,D3,cerceve,neer,NC,PM,RP,kay}=TIPY, T=TIPLER;
  const KOL=['proksimal-humerus','humerus-saft','distal-humerus',...ONKOL], UST=['skapula',...KOL], MAVI=[.42,.66,.86];
  /* mer çevresinde katı dönme: p noktası D kadar (mm) yer değiştirir, eklem yerinde kalır */
  const sal=(mer,p,D)=>{ const r=p.map((v,i)=>v-mer[i]), w=[r[1]*D[2]-r[2]*D[1],r[2]*D[0]-r[0]*D[2],r[0]*D[1]-r[1]*D[0]].map(v=>v/(r[0]*r[0]+r[1]*r[1]+r[2]*r[2])), h=Math.hypot(...w); return {eks:w.map(v=>v/h),aci:h*180/Math.PI,mer}; };

  /* ---------- klavikula ---------- */
  const SC=[-14,1344,132], AC=[-150,1359,64];      // sternoklaviküler ve akromiyoklaviküler eklem
  const OR=[[-12,1341,128],[-15,1344,132],[-27,1347,136],[-39,1350,135],[-51,1350,131],[-63,1349,125],[-75,1350,115],[-87,1354,99],[-99,1359,80],[-111,1358,69],[-123,1360,62],[-135,1360,61],[-147,1359,63]];
  /* kemiğin x düzeyindeki merkezi ve mediale bakan ekseni; yuk, on: düzlemin eğimi */
  const mrk=(x,yuk,on)=>{ let i=1; while(i<OR.length-2&&OR[i+1][0]>x) i++; const f=(OR[i][0]-x)/(OR[i][0]-OR[i+1][0]), p=OR[i].map((v,j)=>v+(OR[i+1][j]-v)*f), a=OR[i-1], b=OR[Math.min(OR.length-1,i+2)], n=a.map((v,j)=>v-b[j]), l=Math.hypot(...n); return [p,[n[0]/l,n[1]/l+(yuk||0),n[2]/l+(on||0)]]; };
  const KS={kor:1.5,ince:1.2}, iz=(id,ad)=>byRegion[id].find(m=>m.userData.side==='R'&&(!ad||m.userData.segName===ad)).userData.izgara;
  /* bağlar: ck konoidin, ct trapezoidin klavikula ucunun bağlı olduğu parça; kc, tc kopma yeri */
  const cc=(o,ck,ct,kc,tc,x)=>{ [['konoid',ck,kc],['trapezoid',ct,tc]].forEach(([ad,p,k])=>o.bag(x&&x.kisa&&ad==='trapezoid'?izgaraTasi(iz('omz-kk-bag',ad),new THREE.Matrix4(),new THREE.Matrix4().makeTranslation(0,-x.kisa/1000,0)):iz('omz-kk-bag',ad),['skapula',(x&&x.sk)||'ana'],['klavikula',p],{kopuk:k||null,bos:3,ger:x&&x.ger})); }, acb=(o,p,k,x)=>o.bag(iz('omz-ak-bag'),['klavikula',p],['skapula',(x&&x.sk)||'ana'],{kopuk:k||null,bos:3,...x});
  const G_KK=['omz-kk-bag','omz-ak-bag'];
  const DK={odak:[-124,1354,68],yon:[-.12,.12,1],cap:74,gizle:G_KK}, et=(o,ad,p,k,parca)=>o.etiket(ad,p,k,parca);
  const ACL=[[-134,1368,62],[-149.5,1355,63]];      // akromiyoklaviküler eklem yüzüne uzanan hat
  const intra=(o,h)=>{ const n=[ACL[0][1]-ACL[1][1],ACL[1][0]-ACL[0][0],0]; return [[-142,1361.5,62.5],n[0]>0?n:n.map(v=>-v)]; };

  /* Akgün: korakoklaviküler tutunmanın lateralinde, düzeyinde, medialinde */
  const zonlar=K=>[[-101],[-133]].forEach(([x])=>{ const [p,n]=mrk(x); K.fiz(p,n,.45,null,MAVI); });
  const zon=(x,ad,dep,x2)=>({...DK,...x2,kur:o=>{ const K=o.kemik('klavikula'); zonlar(K); K.kes('ana',...mrk(x,.12,0),'med','lat',KS); if(dep) K.oynat('med',sal(SC,mrk(x)[0],[0,11,-5])); else K.oynat('med',{t:[.6,.2,.1]}); cc(o,x<-114?'med':'lat',x<-125?'med':'lat'); et(o,ad,[mrk(x)[0][0],mrk(x)[0][1]+6,mrk(x)[0][2]+4],'klavikula',dep?'med':'lat'); et(o,'Korakoklaviküler bağ',[-122,1351,76],'skapula'); }});
  T['Yeni distal klavikula önerisi']={not:'Mavi çizgiler bağ tutunmasının medial ve lateral sınırını gösterir; sayısal sınır ve deplasman eşiği özette yoktur, çizim şematiktir.',tip:{'Zon 1':zon(-139,'Bağların lateralinde'),'Zon 2':zon(-114.5,'Bağ düzeyinde'),'Zon 3':zon(-94,'Bağların medialinde',0,{odak:[-116,1354,74],cap:86}),
    'a / b':{alt:[{ad:'a: deplase değil',...zon(-94,'Yer değiştirme yok',0,{odak:[-116,1354,74],cap:86})},{ad:'b: deplase',...zon(-94,'Medial parça yukarıda',1,{odak:[-114,1358,74],cap:96})}]}}};

  /* Robinson: medial beşte bir, orta üçte beş, lateral beşte bir; kemik boyu eğri üzerinde 171 mm ölçüldü */
  const rob=(g,kur)=>({...g,kur:o=>{ const K=o.kemik('klavikula'); [-44,-116].forEach(x=>{ const [p,n]=mrk(x); K.fiz(p,n,.5,null,MAVI); }); kur(K,o); }});
  const R1={odak:[-40,1349,132],yon:[.12,.25,1],cap:78}, R2={odak:[-80,1353,104],yon:[-.05,.3,1],cap:150}, R3={odak:[-126,1357,64],yon:[-.12,.3,1],cap:70};
  const MI=[[-24,1349.5,133.5],[-.625,-.78,.05]];      // üst korteksten sternal eklem yüzüne
  const P1=mrk(-34,.15,.1), P2=mrk(-82,.25,0), P3=mrk(-127,.2,0), iki=(K,p,m,l)=>K.oynat('med',sal(SC,p,m)).oynat('lat',sal(AC,p,l)), kolla=(o,t)=>o.tasi(UST,t);
  T['Robinson klavikula kırıkları']={on:'Tip',not:'Mavi çizgiler medial ve lateral beşte birin sınırıdır; kemiğin eğri boyu 171 mm ölçülüp beşe bölündü.',tip:{
    '1A1':rob(R1,(K,o)=>{ K.kes('ana',...P1,'med','lat',KS).oynat('med',{t:[.6,.2,0]}); et(o,'Eklem dışı, kaymamış',[-34,1357,138],'klavikula','lat'); }),
    '1A2':rob(R1,(K,o)=>{ K.kes('ana',...MI,'lat','med',KS).oynat('med',{t:[.5,.6,0]}); et(o,'Hat sternal eklem yüzüne iner',[-19,1346,140],'klavikula','med'); }),
    '1B1':rob(R1,(K,o)=>{ K.kes('ana',...P1,'med','lat',KS); K.oynat('med',sal(SC,P1[0],[0,4,-2])).oynat('lat',sal(AC,P1[0],[0,-7,3])); et(o,'Eklem dışı, kaymış',[-37,1353,142],'klavikula','lat'); }),
    '1B2':rob(R1,(K,o)=>{ K.kes('ana',...MI,'lat','med',KS); K.oynat('med',{t:[2,6,1],eks:Z,aci:-8,mer:[-18,1346,132]}).oynat('lat',sal(AC,[-20,1345,132],[0,-4,2])); et(o,'Eklem yüzü ayrılmış',[-22,1350,140],'klavikula','med'); }),
    '2A1':rob(R2,(K,o)=>{ K.kes('ana',...P2,'med','lat',KS).oynat('lat',{t:[-.5,-.2,-.5]}); et(o,'Korteks hizası korunmuş',[-80,1360,112],'klavikula','med'); }),
    '2A2':rob(R2,(K,o)=>{ K.kes('ana',...mrk(-82),'med','lat',KS); iki(K,[-82,1352,107],[0,13,0],[0,13,0]); et(o,'Temas var, açılanma var',[-80,1360,112],'klavikula','med'); }),
    '2B1':{alt:[{ad:'Basit',...rob(R2,(K,o)=>{ K.kes('ana',...P2,'med','lat',KS).oynat('med',sal(SC,P2[0],[0,13,-7])).oynat('lat',{t:[9,-8,3]}); kolla(o,[9,-8,3]); et(o,'Medial parça yukarı ve arkaya',[-72,1358,120],'klavikula','med'); et(o,'Lateral parça aşağı ve mediale',[-104,1364,80],'klavikula','lat'); })},
      {ad:'Kama',...rob(R2,(K,o)=>{ K.kes('ana',...mrk(-80,.35,0),'med','lat',KS).kes('lat',[-92,1350,94],[-.35,.75,-.35],'lat','kama',KS).oynat('med',sal(SC,P2[0],[0,13,-7])).oynat('lat',{t:[7,-7,3]}).oynat('kama',{t:[6,-15,9],eks:Z,aci:-16,mer:[-88,1349,99]}); kolla(o,[7,-7,3]); et(o,'Kama parça',[-86,1348,103],'klavikula','kama'); })}]},
    '2B2':{alt:[{ad:'Segmental',...rob(R2,(K,o)=>{ K.kes('ana',...mrk(-66,.15,0),'med','a',KS).kes('a',...mrk(-98,.1,0),'seg','lat',KS); K.oynat('med',sal(SC,mrk(-66)[0],[0,11,-5])).oynat('lat',{t:[7,-7,3]}).oynat('seg',{eks:[.7,0,-.7],aci:-24,mer:mrk(-82)[0],t:[2,1,3]}); kolla(o,[7,-7,3]); et(o,'Ara segment',[-82,1358,112],'klavikula','seg'); })},
      {ad:'Segment parçalı',...rob(R2,(K,o)=>{ K.kes('ana',...mrk(-66,.15,0),'med','a',KS).kes('a',...mrk(-98,.1,0),'seg','lat',KS).parcala('seg','g',[[mrk(-77)[0],[.7,.55,.4]],[mrk(-88)[0],[.5,-.75,.5]],[mrk(-82)[0],[.35,.5,-.8]]],{mer:mrk(-82)[0],it:3.2,don:9},KS); K.oynat('med',sal(SC,mrk(-66)[0],[0,10,-5])).oynat('lat',{t:[7,-7,3]}); kolla(o,[7,-7,3]); et(o,'Ara segment parçalı',[-82,1358,112],'klavikula',K.parcalar[0]); })}]},
    '3A1':rob(R3,(K,o)=>{ K.kes('ana',...mrk(-136,.15,0),'med','lat',KS).oynat('lat',{t:[-.6,-.1,0]}); et(o,'Eklem dışı, kaymamış',[-136,1367,66],'klavikula','med'); }),
    '3A2':rob(R3,(K,o)=>{ K.kes('ana',...intra(o),'med','lat',KS).oynat('lat',{t:[-.4,.6,0]}); et(o,'Hat akromiyoklaviküler ekleme uzanır',[-145,1365,68],'klavikula','lat'); }),
    '3B1':rob({...R3,odak:[-126,1360,64],cap:84},(K,o)=>{ K.kes('ana',...P3,'med','lat',KS).oynat('med',sal(SC,P3[0],[0,13,-4])); et(o,'Medial parça yukarıda',[-122,1367,68],'klavikula','med'); et(o,'Lateral parça eklem dışı',[-138,1366,68],'klavikula','lat'); }),
    '3B2':rob({...R3,odak:[-126,1360,64],cap:84},(K,o)=>{ K.kes('ana',...P3,'med','lat',KS).kes('lat',[-141,1360,62],[.1,.98,.12],'us','al',KS).oynat('med',sal(SC,P3[0],[0,13,-4])).oynat('us',{t:[-1,3.5,0],eks:Z,aci:6,mer:[-149,1360,62]}); et(o,'Medial parça yukarıda',[-122,1367,68],'klavikula','med'); et(o,'Eklem yüzü bölünmüş',[-144,1366,66],'klavikula','us'); })}};

  /* Neer–Craig. Tip II: medial parçayı trapez ve sternokleidomastoid yukarı çeker, distal parça bağlarla korakoidde kalır */
  const ncr=(kur,x)=>({...DK,...x,kur:o=>kur(o.kemik('klavikula'),o)}), NB={odak:[-116,1359,72],cap:92};
  /* metafizin arkasında kalan periost kılıfı: kemiğin alt yarısını saran oluk, ışınla kemik yüzeyinden ölçülür */
  let kilifG=null; const kilif=()=>{ if(kilifG) return kilifG; const t=new TKemik('klavikula','R').ham, nt=30, ns=21, U=new Float32Array(nt*ns*3), A=new Float32Array(nt*ns*3), ray=new THREE.Ray(), a=new THREE.Vector3(), b=new THREE.Vector3(), e=new THREE.Vector3(), q=new THREE.Vector3(), M=[], Yn=[], eg=new THREE.CatmullRomCurve3(OR.map(p=>new THREE.Vector3(p[0]/1000,p[1]/1000,p[2]/1000)),false,'centripetal'); let R=[];
    for(let i=0;i<nt;i++){ const p=[-100-42*i/(nt-1)]; let u0=0, u1=1; for(let k=0;k<24;k++){ const m=(u0+u1)/2; if(eg.getPoint(m).x*1000>p[0]) u0=m; else u1=m; } const ek=eg.getTangent(u0), yan=new THREE.Vector3().crossVectors(ek,new THREE.Vector3(0,1,0)).normalize(), alt=new THREE.Vector3().crossVectors(ek,yan).normalize(), c=eg.getPoint(u0); if(alt.y>0) alt.negate(); M.push(c); R.push([]); Yn.push([]);
      const yk=[]; for(let k=0;k<t.length;k+=3) if(Math.min(t[k][0],t[k+1][0],t[k+2][0])<c.x+.02&&Math.max(t[k][0],t[k+1][0],t[k+2][0])>c.x-.02) yk.push(k);
      for(let j=0;j<ns;j++){ const w=(-105+210*j/(ns-1))*Math.PI/180, d=alt.clone().multiplyScalar(Math.cos(w)).addScaledVector(yan,Math.sin(w)); ray.set(c,d); let r=0; for(const k of yk){ a.fromArray(t[k]); b.fromArray(t[k+1]); e.fromArray(t[k+2]); if(ray.intersectTriangle(a,b,e,false,q)) r=Math.max(r,q.distanceTo(c)); } R[i].push(r||.007); Yn[i].push(d); } }
    for(let s=0;s<4;s++) R=R.map((l,i)=>l.map((r,j)=>{ let T=2*r, N=2; [[-1,0],[1,0],[0,-1],[0,1]].forEach(([x,y])=>{ const v=R[i+x]&&R[i+x][j+y]; if(v){ T+=v; N++; } }); return T/N; }));
    R.forEach((l,i)=>l.forEach((r,j)=>{ const o=(i*ns+j)*3; [[U,.0016],[A,.0005]].forEach(([G,k])=>{ for(let m=0;m<3;m++) G[o+m]=M[i].getComponent(m)+Yn[i][j].getComponent(m)*(r+k); }); }));
    return kilifG={nt,ns,U,A,L:44,W:28,tm:null}; };
  T['Modifiye Neer Craig distal klavikula kırıkları']={not:'Korakoklaviküler bağlar tutunma yerleriyle birlikte çizilmiştir; medial parçanın yükselme miktarı şematiktir.',tip:{
    I:ncr((K,o)=>{ K.kes('ana',...mrk(-139,.12,0),'med','lat',KS).oynat('lat',{t:[-.8,-.5,0]}); cc(o,'med','med'); et(o,'Bağların lateralinde, eklem dışı',[-139,1367,67],'klavikula','lat'); et(o,'Konoid ve trapezoid sağlam',[-118,1351,72],'skapula'); }),
    IIA:ncr((K,o)=>{ const x=-97; K.kes('ana',...mrk(x,.12,0),'med','lat',KS).oynat('med',sal(SC,mrk(x)[0],[0,14,-6])); cc(o,'lat','lat'); et(o,'Medial parça yukarıda',[-92,1363,94],'klavikula','med'); et(o,'İki bağ da distal parçada',[-118,1351,72],'skapula'); },NB),
    IIB:ncr((K,o)=>{ const x=-114.5; K.kes('ana',...mrk(x,0,0),'med','lat',KS).oynat('med',sal(SC,mrk(x)[0],[0,14,-6])); cc(o,'med','lat',.5); et(o,'Konoid kopuk',[-109,1354,62],'klavikula','med'); et(o,'Trapezoid distal parçada',[-124,1351,74],'skapula'); },NB),
    III:ncr((K,o)=>{ K.kes('ana',...intra(o),'med','lat',KS).oynat('lat',{t:[-.4,.8,0]}); cc(o,'med','med'); et(o,'Hat akromiyoklaviküler ekleme uzanır',[-145,1365,68],'klavikula','lat'); et(o,'Bağlar sağlam',[-118,1351,72],'skapula'); }),
    IV:ncr((K,o)=>{ const x=-141; K.kes('ana',...mrk(x,0,0),'med','lat',KS).oynat('med',sal(SC,mrk(x)[0],[0,19,-6])); cc(o,'lat','lat',0,0,{kisa:2.2}); o.bag(kilif(),['klavikula','lat'],['klavikula','lat'],{renk:0xc9b48a}); et(o,'Metafiz kılıftan yukarı çıkmış',[-128,1367,67],'klavikula','med'); et(o,'Periost kılıfı ve bağlar yerinde',[-112,1352,74],'klavikula','lat'); },{odak:[-120,1362,70],cap:94}),
    V:ncr((K,o)=>{ const a=mrk(-101,.1,0), b=mrk(-135,-.1,0); K.blok('ana','alt',[[a[0],a[1].map(v=>-v)],[b[0],b[1]],[[-118,1356.5,66],[0,-1,0]]],KS).kes('ana',...mrk(-119,.15,0),'med','lat',KS).oynat('med',sal(SC,mrk(-119)[0],[0,14,-6])).oynat('alt',{t:[0,-1,.5]}); cc(o,'alt','alt'); et(o,'Alt parça bağlara bağlı kalır',[-118,1351,72],'klavikula','alt'); et(o,'Medial parça yukarıda',[-104,1366,80],'klavikula','med'); },NB)}};

  /* ---------- akromiyoklaviküler eklem çıkıkları ---------- */
  const RW={odak:[-134,1354,68],yon:[-.25,.18,1],cap:88,gizle:G_KK}, rw=(D,kur,x)=>({...RW,...x,kur:o=>{ const K=o.kemik('klavikula'); if(D) K.oynat('ana',sal(SC,AC,D)); kur(o,K); }});
  T['Rockwood']={not:'Klavikula sternoklaviküler eklem çevresinde döndürülmüştür; bağ kopuğunun yeri şematiktir. Modelde sağlam korakoklaviküler aralık bağ boyunca yaklaşık 12–14 mm’dir.',tip:{
    I:rw(0,o=>{ acb(o,'ana',0,{ger:1}); cc(o,'ana','ana'); et(o,'Akromiyoklaviküler bağda gerilme',[-146,1366,66],'klavikula','ana'); et(o,'Korakoklaviküler bağlar sağlam',[-120,1351,74],'skapula'); }),
    II:rw([0,4,0],o=>{ acb(o,'ana',.55); cc(o,'ana','ana',0,0,{ger:1}); et(o,'Akromiyoklaviküler bağ kopuk',[-146,1367,66],'klavikula','ana'); et(o,'Korakoklaviküler bağlarda gerilme',[-120,1351,74],'skapula'); }),
    III:rw([0,12,0],o=>{ acb(o,'ana',.55); cc(o,'ana','ana',.5,.5); et(o,'Distal klavikula yukarıda',[-146,1367,66],'klavikula','ana'); et(o,'İki bağ grubu da kopuk',[-120,1351,74],'skapula'); }),
    IV:rw([0,3,-25],o=>{ acb(o,'ana',.55); cc(o,'ana','ana',.5,.5); et(o,'Distal klavikula arkada, trapez yönünde',[-146,1366,60],'klavikula','ana'); et(o,'Akromion',[-158,1358,66],'skapula'); },{odak:[-128,1354,52],yon:[-.25,1,.12],cap:104}),
    V:rw([0,30,0],o=>{ acb(o,'ana',.55); cc(o,'ana','ana',.5,.5); et(o,'Klavikula belirgin yükselmiş',[-144,1367,66],'klavikula','ana'); et(o,'Korakoklaviküler aralık',[-120,1351,74],'skapula'); },{odak:[-130,1362,70],cap:104}),
    VI:rw([0,-30,22],o=>{ const t=[-24,9,-9]; o.tasi(UST,t); acb(o,'ana',.55); cc(o,'ana','ana',.5,.5); et(o,'Distal klavikula korakoidin altında',[-140,1356,70],'klavikula','ana'); et(o,'Korakoid',[-131,1340,94],'skapula'); },{odak:[-142,1342,78],yon:[-.1,.05,1],cap:104})}};

  /* ---------- skapula ---------- */
  const SU={kor:1.2,ince:1.2,dalga:.8}, OMZ=[[-141,1345.5,60],[.6,-.8,0]], SPN=[[-139,1335,41],[.59,0,.81]];      // akromionu ve spinayı glenoid–korakoid parçasından ayıran yüzler
  const GF=cerceve([-142.6,1322.4,62.7],[.0885,.99,-.0476],[.47,0,.88]);      // glenoid: u öne, v kemiğin içine, w yukarı
  const KRK=[[-119,1338,62],[.35,.75,.55]], KRU=[[-128,1341,88],[-.35,-.4,.85]], AKR=[[-155,1352,50],[.12,.2,.97]], KEN=[[-119,1338,52],[0,0,1]];
  const kor1=K=>K.blok('ana','kor',[KRK,KEN,OMZ],SU), kor2=K=>K.blok('ana','kor',[KRU,[[-130,1327,88],[0,1,0]]],SU), akr=K=>K.blok('ana','akr',[AKR,[[-139,1350,50],[-.8,.6,0]]],SU);
  const KRG={odak:[-124,1343,76],yon:[-.55,.3,1],cap:66,gizle:[...G_KK,'_gogus']};
  T['Ogawa korakoid kırıkları']={tip:{
    I:{...KRG,yon:[.45,.35,1],kur:o=>{ const K=kor1(o.kemik('skapula')); K.oynat('kor',{t:[1.5,3,2.5],eks:X,aci:-5,mer:[-119,1338,62]}); o.kemik('klavikula').oynat('ana',sal(SC,AC,[0,4,0])); cc(o,'ana','ana',0,0,{sk:'kor'}); et(o,'Kırık bağ tutunmasının arkasında',[-113,1337,62],'skapula','kor'); et(o,'Bağlar korakoid parçasında',[-119,1350,70],'skapula','kor'); }},
    II:{...KRG,kur:o=>{ const K=kor2(o.kemik('skapula')); K.oynat('kor',{t:[1.5,-5,2.5],eks:X,aci:10,mer:[-130,1340,90]}); o.kemik('klavikula'); cc(o,'ana','ana'); et(o,'Uç parçası bağların önünde',[-133,1337,96],'skapula','kor'); et(o,'Bağlar ana kemikte',[-120,1351,74],'skapula','ana'); }}}};
  const KH={odak:[-156,1347,56],yon:[-1,.35,.5],cap:80,gizle:['_gogus']}, kuh=(kur,x)=>({...KH,...x,kur:o=>kur(o.kemik('skapula'),o)});
  /* skapula boynu: hat suprascapular çentikten glenoidin altındaki lateral kenara iner; parça glenoid ve korakoidi taşır */
  const BOY=[[-116,1330,49],[-.763,.44,.476]], boyun=(K,h)=>K.blok('ana','gle',[BOY,OMZ,SPN],SU).oynat('gle',h);
  T['Kuhn akromion kırıkları']={tip:{
    IA:kuh((K,o)=>{ K.blok('ana','akr',[[[-162.5,1352,64],[-.93,.1,.36]],[[-164,1352,60],[.25,0,1]]],{...SU,dalga:.5}).oynat('akr',{t:[-2,-1.2,.8]}); et(o,'Küçük avülsiyon parçası',[-165,1354,69],'skapula','akr'); }),
    IB:kuh((K,o)=>{ akr(K).oynat('akr',{t:[-.4,.2,.9]}); et(o,'Belirgin kayma yok',[-160,1358,52],'skapula','ana'); }),
    II:kuh((K,o)=>{ akr(K).oynat('akr',{t:[-5,4,5]}); et(o,'Dışa, yukarı ve öne kaymış',[-162,1359,62],'skapula','akr'); et(o,'Subakromiyal aralık korunmuş',[-163,1347,72],'humerus','ana'); }),
    III:{alt:[{ad:'Akromion aşağıda',...kuh((K,o)=>{ akr(K).oynat('akr',{t:[-1,-3,2],eks:X,aci:15,mer:[-155,1353,51]}); et(o,'Akromion aşağı eğilmiş',[-162,1358,64],'skapula','akr'); et(o,'Subakromiyal aralık daralmış',[-163,1346,76],'humerus','ana'); })},
      {ad:'Glenoid boynu yukarıda',...kuh((K,o)=>{ const t=[-1,6,0]; akr(boyun(K,{t})).oynat('akr',{t:[-1,-1,2],eks:X,aci:6,mer:[-155,1353,51]}); o.kemik('humerus').oynat('ana',{t}); o.tasi(ONKOL,t); et(o,'Glenoid boynu yukarı kaymış',[-150,1312,60],'skapula','gle'); et(o,'Subakromiyal aralık daralmış',[-160,1346,76],'humerus','ana'); },{odak:[-150,1335,58],yon:[-.75,.1,-1],cap:108})}]}}};
  const SG={odak:[-118,1335,74],yon:[-.2,.12,1],cap:150,gizle:[...G_KK,'_gogus']}, halka=(o,p,akr)=>{ cc(o,p,p,0,0,{sk:'gle'}); acb(o,p,0,{sk:akr}); };
  /* ikili kopmada akromiyoklaviküler eklem sağlamdır: lateral klavikula parçası bu eklem çevresinde, bağların çektiği yöne döner. Üçlüde akromion parçası da onunla gider */
  const YZ2={t:[5,-7,3],eks:[.53,0,.85],aci:8,mer:[-126,1310,55]}, YZ3={t:[9,-11,4],eks:[.53,0,.85],aci:12,mer:[-126,1310,55]}, kolY=(o,h)=>{ o.kemik('humerus').oynat('ana',h); o.tasi(ONKOL,h.t,{eks:h.eks,aci:h.aci,mer:h.mer}); };
  const eBoy=o=>et(o,'Glenoid boynu',[-134,1306,62],'skapula','gle'), eKlv=o=>et(o,'Klavikula',[-74,1356,119],'klavikula','med');
  T['Goss süperior omuz süspansuar kompleksi (SSSC) – çift yaralanma / yüzen omuz']={not:'Halkanın kemik ve bağ parçaları birlikte çizilmiştir. Kopma yerleri örnektir; tanım kırığın yerini değil, halkadaki kopma sayısını sayar.',tip:{
    'Tek kırılma':{...SG,kur:o=>{ boyun(o.kemik('skapula'),{t:[-.9,.4,.6]}); o.kemik('klavikula'); halka(o,'ana'); et(o,'Glenoid boynu, tek yerde kopma',[-134,1306,62],'skapula','gle'); et(o,'Klavikula ve bağlar sağlam',[-90,1358,100],'klavikula','ana'); }},
    'Çift kırılma (double disruption)':{...SG,kur:o=>{ boyun(o.kemik('skapula'),YZ2); o.kemik('klavikula').kes('ana',...P2,'med','lat',KS).oynat('med',sal(SC,P2[0],[0,5,-4])).oynat('lat',sal(AC,[-115,1353,65],[0,-6.5,3])); kolY(o,YZ2); halka(o,'lat'); eBoy(o); eKlv(o); }},
    'Üçlü ve üzeri':{...SG,kur:o=>{ const U=[3,-11,6]; akr(boyun(o.kemik('skapula'),YZ3)).oynat('akr',{t:U}); o.kemik('klavikula').kes('ana',...P2,'med','lat',KS).oynat('med',sal(SC,P2[0],[0,7,-5])).oynat('lat',{t:U}); kolY(o,YZ3); halka(o,'lat','akr'); eBoy(o); eKlv(o); et(o,'Akromion',[-160,1358,64],'skapula','akr'); }}}};

  /* glenoid hatları. II lateral kenardan, III korakoidin medialinden, IV medial kenardan çıkar */
  const GP=GF.p, GY=GF.y, GN=[KOL,G_KK,['_gogus']].flat(), GL={odak:[-128,1320,62],yon:[-.62,.08,1],cap:92,gizle:GN,soluk:['klavikula']}, GV={odak:[-110,1296,40],yon:[-.42,.04,1],cap:168,gizle:GN,soluk:['klavikula']};
  const ON=[GP(4,0,-3),GY(.75,-.5,-.43)], AR=[GP(-4,0,0),GY(-.82,-.5,-.1)];
  const H2=D3(GP(-12,-1,1),GP(12,-1,-3),[-131,1285,47],[-150,1300,62]), H3=D3(GP(-12,-1,4),GP(12,-1,2),[-116,1330,49],[-125,1345,70]), H4=[[-143,1319,62],[.138,.987,-.086]];
  const g2=(K,h)=>K.blok(h||'ana','alt',[H2,[[-120,1300,45],[-.8,-.3,.45]],[GP(0,0,5),GY(0,0,-1)]],SU), g1a=K=>K.blok('ana','on',[ON,[GP(0,0,11),GY(0,0,-1)],[GP(0,14,0),GY(0,-1,0)],[GP(15,0,0),GY(-1,0,0)]],SU), g1b=K=>K.blok('ana','ar',[AR,[GP(0,0,13),GY(0,0,-1)],[GP(0,11,0),GY(.25,-1,0)],[GP(0,0,-18),GY(0,-.35,1)],[GP(-15,0,0),GY(1,0,0)]],SU), g3=(K,h)=>K.blok(h||'ana','ust',[H3,OMZ,SPN],SU), g4=K=>K.kes('ana',...H4,'yuk','gov',SU);
  const M2={t:[-1,-6,1],eks:[.53,0,.85],aci:7,mer:[-140,1300,58]}, M3={t:[1,5,-1],eks:[.53,0,.85],aci:-5,mer:[-130,1340,65]}, M4={t:[2,-5,2]};
  const gl=(g,kur)=>({...g,kur:o=>kur(o.kemik('skapula'),o)});
  T['Ideberg–Goss glenoid kırıkları']={not:'Humerus ve kaburgalar gizlenmiştir. Çıkış yerleri tablodaki tanıma göredir; parçanın kayma miktarı şematiktir.',tip:{
    Ia:gl(GL,(K,o)=>{ g1a(K).oynat('on',{t:GY(4,2.5,-3)}); et(o,'Ön kenar parçası',GP(9,-1,-8),'skapula','on'); }),
    Ib:gl({...GL,yon:[-1,.08,-.35]},(K,o)=>{ g1b(K).oynat('ar',{t:GY(-4,2.5,-2)}); et(o,'Arka kenar parçası',GP(-9,-1,-4),'skapula','ar'); }),
    II:gl(GL,(K,o)=>{ g2(K).oynat('alt',M2); et(o,'Hat lateral kenardan çıkar',[-134,1292,54],'skapula','ana'); et(o,'Alt glenoid parçası',GP(0,-1,-12),'skapula','alt'); }),
    III:gl(GL,(K,o)=>{ g3(K).oynat('ust',M3); et(o,'Üst glenoid ve korakoid',[-122,1347,74],'skapula','ust'); et(o,'Hat üst kenardan çıkar',[-114,1328,50],'skapula','ana'); }),
    IV:gl(GV,(K,o)=>{ g4(K).oynat('gov',M4); et(o,'Hat medial kenardan çıkar',[-62,1306,6],'skapula','yuk'); et(o,'Glenoid iki parça',GP(0,-1,8),'skapula','yuk'); }),
    Va:gl(GV,(K,o)=>{ g2(g4(K),'gov').oynat('gov',{t:[3,-3.5,2]}).oynat('alt',{t:[-1,-9,2],eks:[.53,0,.85],aci:7,mer:[-140,1300,58]}); et(o,'Alt glenoid ayrı parça (II)',GP(0,-1,-12),'skapula','alt'); et(o,'Medial kenara uzanan hat (IV)',[-62,1306,6],'skapula','yuk'); }),
    Vb:gl(GV,(K,o)=>{ g3(g4(K),'yuk').oynat('gov',{t:[2,-4,2]}).oynat('ust',M3); et(o,'Üst glenoid ayrı parça (III)',[-122,1347,74],'skapula','ust'); et(o,'Medial kenara uzanan hat (IV)',[-62,1306,6],'skapula','yuk'); }),
    Vc:gl(GV,(K,o)=>{ g2(g3(g4(K),'yuk'),'gov').oynat('gov',{t:[3,-3.5,2]}).oynat('ust',M3).oynat('alt',{t:[-1,-9,2],eks:[.53,0,.85],aci:7,mer:[-140,1300,58]}); et(o,'Üst glenoid parçası (III)',[-122,1347,74],'skapula','ust'); et(o,'Alt glenoid parçası (II)',GP(0,-1,-12),'skapula','alt'); et(o,'Medial kenara uzanan hat (IV)',[-62,1306,6],'skapula','yuk'); }),
    VI:gl(GL,(K,o)=>{ K.blok('ana','gl',[[GP(0,13,-2),GY(0,-1,0)],OMZ,SPN,[GP(0,0,-26),GY(0,0,1)],[GP(0,0,14),GY(0,-.3,-1)],[GP(15,0,0),GY(-1,0,0)]],SU).parcala('gl','g',[[GP(0,0,3),GY(.2,0,.98)],[GP(1,0,0),GY(.95,.1,-.3)],[GP(0,5,-6),GY(-.45,.5,.75)]],{mer:GP(0,6,-2),it:3.4,don:8},SU); et(o,'Glenoid ileri parçalı',GP(2,-1,0),'skapula',K.parcalar[0]); })}};

  /* AO/OTA 14 */
  const GVD={odak:[-104,1284,24],yon:[-.12,.05,-1],cap:188,gizle:[...KOL,...G_KK,'_gogus'],soluk:['klavikula']}, B1=[[-96,1288,26],[-.242,.96,.15]];
  T['AO/OTA skapula kırıkları (14)']={tip:{
    '14A – Proses':{alt:[{ad:'A1 korakoid',...KRG,gizle:['_gogus'],kur:o=>{ kor2(o.kemik('skapula')).oynat('kor',{t:[1.5,-5,2.5],eks:X,aci:10,mer:[-130,1340,90]}); et(o,'Korakoid',[-133,1337,96],'skapula','kor'); }},{ad:'A2 akromion',...KH,kur:o=>{ akr(o.kemik('skapula')).oynat('akr',{t:[-3,2,5]}); et(o,'Akromion',[-162,1359,62],'skapula','akr'); }}]},
    '14B – Gövde':{alt:[{ad:'B1 basit',...GVD,kur:o=>{ const K=o.kemik('skapula').kes('ana',...B1,'ust','alt',SU); K.oynat('alt',{t:[-8,-2.5,4],eks:[.53,0,.85],aci:-5,mer:[-92,1250,10]}); et(o,'Lateral kenardan çıkış',[-128,1282,40],'skapula','ust'); et(o,'Medial kenardan çıkış',[-61,1296,2],'skapula','ust'); }},
      {ad:'B2 parçalı',...GVD,kur:o=>{ const K=o.kemik('skapula').kes('ana',...B1,'ust','alt',SU).kes('alt',[-97,1266,16],[-.84,-.3,-.45],'lat','med',SU).kes('ust',[-88,1312,22],[-.83,.2,.5],'yan','ic',SU); K.oynat('lat',{t:[-8,3,4],eks:[.53,0,.85],aci:-5,mer:[-105,1260,16]}).oynat('med',{t:[4,-6,-3],eks:[.53,0,.85],aci:7,mer:[-80,1262,4]}).oynat('ic',{t:[5,2,-4]}); et(o,'Üç ve daha çok çıkış noktası',[-96,1286,24],'skapula','lat'); }}]},
    '14F – Glenoid fossa':{alt:[{ad:'F1 ön kenar',...gl(GL,(K,o)=>{ g1a(K).oynat('on',{t:GY(4,2.5,-3)}); et(o,'Ön kenar parçası',GP(9,-1,-8),'skapula','on'); })},
      {ad:'F1 arka kenar',...gl({...GL,yon:[-1,.08,-.35]},(K,o)=>{ g1b(K).oynat('ar',{t:GY(-4,2.5,-2)}); et(o,'Arka kenar parçası',GP(-9,-1,-4),'skapula','ar'); })},
      {ad:'F1 transvers',...gl(GL,(K,o)=>{ g2(K).oynat('alt',M2); et(o,'Transvers hat, iki eklem parçası',GP(0,-1,-12),'skapula','alt'); })},
      {ad:'F2 çok parçalı',...gl(GL,(K,o)=>{ g2(K).kes('alt',GP(0,0,0),GY(1,.1,.1),'altO','altA',SU); K.oynat('altO',{t:GY(5,2,-5)}).oynat('altA',{t:GY(-4,2,-4)}); et(o,'Üç eklem parçası',GP(6,-1,-10),'skapula','altO'); })}]}}};

  /* ---------- proksimal humerus ---------- */
  const eBT=['Büyük tüberkül',[-189,1325,72],'humerus','bt'], eKT=['Küçük tüberkül',[-172,1322,96],'humerus','kt'], eS=['Şaft',[-180,1285,78],'humerus','saft'], eB=['Baş',[-150,1335,90],'humerus','bas'];
  const NU2=[[-168,1306,73],[-178,1120,66]], hBT={t:[4,13,-9]}, hKT={t:[13,1,4]}, hS={t:[12,4,5],uc:NU2}, hB={eks:Z,aci:-22,mer:[-160,1328,73],t:[7,1,-3]};
  /* kırıklı çıkık: bütün kol taşınır */
  const cik=(kes_,t,d,x)=>({cap:132,...x,kur:o=>{ const K=o.kemik('humerus'); kes_(K); const h={t,...d}; K.oynat('ana',h); o.tasi(ONKOL,t,d); x.et(o,K,h); }});
  const TB=[[-171,1326,73],[.86,.42,-.28]], TA=[[-174,1318,84],[-.72,0,-.69]], TS=[[-172,1304,73],[.08,1,0]];
  const btk=K=>K.blok('ana','bt',[[TB[0],TB[1].map(v=>-v)],TA,TS],{kor:1.6}), ktk=K=>K.blok('ana','kt',[[TB[0],TB[1].map(v=>-v)],[TA[0],TA[1].map(v=>-v)],TS],{kor:1.6});
  const ONC=[[40,-18,17],{eks:Z,aci:9,mer:[-168,1328,75]}], ARC=[[-6,-3,-33],{eks:Y,aci:34,mer:[-168,1328,75]}];
  const HB='Habermeyer proksimal humerus kırıkları';
  T[HB]={tip:{'0':neer(0,0,0,0,[['Kaymamış hatlar',[-172,1306,90],'humerus','saft']]),A1:neer(hBT,0,0,0,[eBT]),A2:neer(0,hKT,0,0,[eKT]),B1:neer(0,0,hS,0,[['Cerrahi boyun',[-172,1300,88],'humerus','saft']]),
    B2:{alt:[{ad:'Büyük tüberkül',...neer(hBT,0,hS,0,[eBT,['Cerrahi boyun',[-172,1300,88],'humerus','saft']])},{ad:'Küçük tüberkül',...neer(0,hKT,hS,0,[eKT,['Cerrahi boyun',[-172,1300,88],'humerus','saft']])}]},B3:neer(hBT,hKT,hS,0,[eBT,eKT,['Cerrahi boyun',[-176,1296,86],'humerus','saft']]),
    C1:neer(0,0,0,hB,[['Anatomik boyun',[-150,1335,90],'humerus','bas']]),C2:{alt:[{ad:'Büyük tüberkül',...neer(hBT,0,0,hB,[eBT,['Anatomik boyun',[-150,1335,90],'humerus','bas']])},{ad:'Küçük tüberkül',...neer(0,hKT,0,hB,[eKT,['Anatomik boyun',[-150,1335,90],'humerus','bas']])}]},C3:neer(hBT,hKT,0,hB,[eBT,eKT,['Anatomik boyun',[-150,1335,90],'humerus','bas']]),
    X:{alt:[{ad:'Ön kırıklı çıkık',...cik(K=>btk(K).oynat('bt',{t:[14,4,-6],eks:Z,aci:-10,mer:[-184,1325,72]}),...ONC,{odak:[-146,1312,80],yon:[-.35,.05,1],gizle:['_gogus'],et:o=>{ et(o,'Baş glenoidin önünde',[-160,1330,98],'humerus','ana'); et(o,'Büyük tüberkül',[-189,1325,72],'humerus','bt'); }})},
      {ad:'Arka kırıklı çıkık',...cik(K=>ktk(K).oynat('kt',{t:[8,-2,-8],eks:Y,aci:18,mer:[-168,1322,90]}),...ARC,{odak:[-150,1316,60],yon:[-.55,.42,1],gizle:['_gogus'],soluk:['klavikula'],et:o=>{ et(o,'Baş glenoidin arkasında',[-168,1346,72],'humerus','ana'); et(o,'Küçük tüberkül',[-166,1322,95],'humerus','kt'); }})}]}}};
  /* Hertel: parça, öteki iki yüzün arakesiti boyunca kayar; yalnız sorulan yüz açılır */
  const HL=(ad,kim,t,x)=>({odak:[-170,1320,74],yon:[-.55,.12,1],cap:88,soluk:['skapula'],...x,kur:o=>{ const K=o.kemik('humerus').kes('ana',...TS,'ust','saft',{kor:2.2}).kes('ust',...TB,'bas','tub').kes('tub',...TA,'bt','kt'); kim.forEach((a,i)=>K.oynat(a,{t:t[i]})); et(o,ad,...{bt:[[-187,1328,82],'humerus','bt'],kt:[[-168,1324,96],'humerus','kt']}[kim[0]]); }});
  const YN=(k,l)=>l.map(v=>v*k), OA=[-.69,.055,.72], OY=[-.32,.88,.335], OG=[.32,-.026,.947];
  T['Hertel binary veya Lego kırık tanımlaması']={on:'Düzlem',not:'Dört parçanın bütün sınırları kesilmiştir; yalnız sorulan bağlantı aralanır. Parça, öteki iki düzlem boyunca kaydırıldığı için onlar kapalı kalır. Aralık şematiktir.',tip:{
    1:HL('Büyük tüberkül ile baş ayrı',['bt'],[YN(6,OA)],{yon:[-.75,.75,.35]}),2:HL('Büyük tüberkül ile şaft ayrı',['bt'],[YN(6,OY)],{yon:[-1,.05,.45]}),3:HL('Küçük tüberkül ile baş ayrı',['kt'],[YN(6,OA)],{yon:[.35,.5,1]}),4:HL('Küçük tüberkül ile şaft ayrı',['kt'],[YN(6,OY)],{yon:[-.1,-.1,1]}),5:HL('Büyük ve küçük tüberkül ayrı',['bt','kt'],[YN(-3.5,OG),YN(2.5,OG)],{yon:[-.75,.3,.75]})}};
  /* Boileau sekelleri: geç dönem. Çökme ve yanlış kaynama yüzeyi kesmeden biçimlendirir */
  const BO={odak:[-166,1318,74],yon:[-.12,.1,1],cap:98,soluk:['skapula']}, HM=[-160,1328,73], yum=(a,b,v)=>{ const q=Math.max(0,Math.min(1,(v-a)/(b-a))); return q*q*(3-2*q); }, uz=(P,n,x,y,z)=>{ const l=Math.hypot(...n); return ((x-P[0])*n[0]+(y-P[1])*n[1]+(z-P[2])*n[2])/l; };
  const CK=[.42,.8,.43], cok=(x,y,z)=>{ if(Math.hypot(x-HM[0],y-HM[1],z-HM[2])>28) return null; const h=uz(HM,CK,x,y,z), k=yum(10.5,12.6,h); if(!k) return null; const D=k*(2.4+Math.max(0,h-12)*.66+.45*Math.sin(x*.31+z*.17+1)*Math.cos(z*.27-x*.12)+.25*Math.sin(x*.13-z*.41)); return CK.map(c=>-c*D); };
  const BT4=(x,y,z)=>{ const w=yum(-1,11,-uz(TB[0],TB[1],x,y,z))*yum(-7,7,uz(TA[0],TA[1],x,y,z))*yum(1296,1316,y); return w?[1*w,8.5*w,-9*w]:null; };
  /* kilitli arka çıkık: humerus dışa taşınıp içe döner; glenoidin arka kenarı başın ön iç yüzünde kendi biçiminde oyuk açar */
  const KL={t:[2.5,-3,-26],eks:Y,aci:34,mer:[-168,1328,75]}, KO={t:[13,-12,24],eks:Y,aci:-24,mer:[-168,1328,75]}, geri=(h,p,yon)=>{ const c=Math.cos(-h.aci*Math.PI/180), s=Math.sin(-h.aci*Math.PI/180), q=yon?p:p.map((v,i)=>v-h.t[i]-h.mer[i]), r=[q[0]*c+q[2]*s,q[1],-q[0]*s+q[2]*c]; return yon?r:r.map((v,i)=>v+h.mer[i]); };
  T['Boileau proksimal humerus kırık sekelleri']={not:'Sekel geç dönem görünümüdür: çökme ve yanlış kaynama açık kırık yüzü olmadan, kaynamama uçları sert kemikle kapalı çizilmiştir. Kaymanın miktarı şematiktir.',tip:{
    1:{...BO,yon:[.25,.62,1],soluk:['skapula','klavikula'],kur:o=>{ o.kemik('humerus').bicim(cok,(x,y,z)=>Math.hypot(x-HM[0],y-HM[1],z-HM[2])<30&&uz(HM,CK,x,y,z)>7); et(o,'Çökmüş baş',[-151,1343,82],'humerus','ana'); et(o,'Tüberküller yerinde',[-188,1328,76],'humerus','ana'); }},
    2:{alt:[{ad:'Arka',odak:[-154,1322,58],yon:[-.5,.55,1],cap:112,gizle:['_gogus'],soluk:['klavikula'],kur:o=>{ const K=o.kemik('humerus').blok('ana','oyuk',[[geri(KL,GP(0,-1.4,0)),geri(KL,GY(0,1,0),1)],[geri(KL,GP(-13,0,0)),geri(KL,GY(1,0,0),1)]],{dalga:.5,skleroz:1}).sil('oyuk'); K.oynat('ana',KL); o.tasi(ONKOL,KL.t,{eks:KL.eks,aci:KL.aci,mer:KL.mer}); et(o,'Baş glenoidin arkasında kilitli',[-172,1346,72],'humerus','ana'); et(o,'Boş glenoid',GP(6,-1,2),'skapula'); }},
      {ad:'Ön',odak:[-146,1316,84],yon:[-.55,.3,1],cap:112,gizle:['_gogus'],soluk:['klavikula'],kur:o=>{ const K=o.kemik('humerus').blok('ana','oyuk',[[geri(KO,GP(0,-1.4,0)),geri(KO,GY(0,1,0),1)],[geri(KO,GP(12,0,0)),geri(KO,GY(-1,0,0),1)]],{dalga:.5,skleroz:1}).sil('oyuk'); K.oynat('ana',KO); o.tasi(ONKOL,KO.t,{eks:KO.eks,aci:KO.aci,mer:KO.mer}); et(o,'Baş glenoidin önünde kilitli',[-160,1346,82],'humerus','ana'); et(o,'Boş glenoid',GP(-6,-1,2),'skapula'); }}]},
    3:{...BO,kur:o=>{ const K=o.kemik('humerus').kes('ana',[-171,1301,73],[.12,1,.05],'ust','saft',{dalga:.5,kor:3,skleroz:1}); K.oynat('ust',{eks:Z,aci:-14,mer:[-160,1328,73],t:[-1,2,0]}).oynat('saft',{t:[8,-2,4],uc:NU2}); et(o,'Cerrahi boyunda kaynamama',[-174,1303,88],'humerus','ust'); }},
    4:{...BO,yon:[-.5,.25,1],kur:o=>{ o.kemik('humerus').bicim(BT4,(x,y,z)=>y>1294&&x<-160); et(o,'Büyük tüberkül yukarı ve arkada kaynamış',[-187,1332,68],'humerus','ana'); }}}};

  kay({
    'Yeni distal klavikula önerisi':[['Akgün ve ark.: lateral klavikula kırıkları için yeni sınıflama','https://avesis.acibadem.edu.tr/yayin/d7201a21-b25b-42ed-8b6c-4143538a8fcd/differentiating-and-treating-lateral-clavicle-fractures-a-new-simple-classification-system']],
    'Robinson klavikula kırıkları':[['Radiopaedia: Robinson sınıflaması',RP+'97431'],['Klavikula kırığı sınıflamaları, tablo',PM+'PMC4085358/table/tbl1'],['AAFP 2008: klavikula kırıkları (parçaları kaydıran kuvvetler)','https://www.aafp.org/pubs/afp/issues/2008/0101/p65.pdf']],
    'Modifiye Neer Craig distal klavikula kırıkları':[['Distal klavikula kırıkları, derleme (modifiye Neer)',PM+'PMC7899602'],['Distal klavikula sınıflamaları, 2025',PM+'PMC12101621/'],['Radiopaedia: Neer klavikula sınıflaması','https://images.radiopaedia.org/articles/neer-classification-of-clavicle-fractures?lang=us']],
    'Rockwood':[['Radiopaedia: Rockwood sınıflaması',RP+'rockwood-classification-of-acromioclavicular-joint-injury'],['StatPearls: akromiyoklaviküler eklem yaralanması','https://www.ncbi.nlm.nih.gov/books/NBK493188/'],['Tip VI: subkorakoid ve subakromiyal yerleşim, olgu ve derleme',PM+'PMC4100230']],
    'Ogawa korakoid kırıkları':[['RadioGraphics 2016: korakoid (Ogawa tipleri)','https://pubs.rsna.org/doi/10.1148/rg.2016160039'],['Korakoid kırıkları, sistematik derleme','https://pubmed.ncbi.nlm.nih.gov/37588963/']],
    'Kuhn akromion kırıkları':[['Radiopaedia: akromion kırığı (Kuhn)',RP+'72429'],['Akromion kırıkları, derleme',PM+'PMC11075102']],
    'Goss süperior omuz süspansuar kompleksi (SSSC) – çift yaralanma / yüzen omuz':[['Goss 1993: çift yaralanma','https://pubmed.ncbi.nlm.nih.gov/8459301/'],['Yüzen omuz, derleme',PM+'PMC6742863'],['Skapula boynu kırıkları, anatomik boyun','https://pubmed.ncbi.nlm.nih.gov/23712711/']],
    'AO/OTA skapula kırıkları (14)':[['AO/OTA 14, tablo','https://bmcmusculoskeletdisord.biomedcentral.com/articles/10.1186/s12891-022-05146-7/tables/2'],['Jaeger ve ark.: AO skapula sınıflaması','https://pubmed.ncbi.nlm.nih.gov/23021902/']],
    'Ideberg–Goss glenoid kırıkları':[['Radiopaedia: Ideberg sınıflaması',RP+'ideberg-classification-of-glenoid-fossa-fractures'],['Gilbert ve ark. 2018, Tablo 1','https://bmcmusculoskeletdisord.biomedcentral.com/articles/10.1186/s12891-018-2016-8/tables/1'],['StatPearls: glenoid kırıkları','https://www.ncbi.nlm.nih.gov/books/NBK544326/']],
    'Boileau proksimal humerus kırık sekelleri':[['Boileau sınıflaması güncel mi? 2023','https://link.springer.com/10.1007/s00590-023-03721-9'],['Sekellerde patolojiye göre düzenlenmiş Boileau','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10858156/']],
    'Hertel binary veya Lego kırık tanımlaması':[['Hertel ikili tanım sistemi, şekil',PM+'PMC2887776/figure/F1'],['Hertel LEGO sistemi, şekil',PM+'PMC4071502/figure/Fig1']],
    [HB]:[['ShoulderDoc: proksimal humerus sınıflamaları','https://shoulderdoc.co.uk/article/1457']]});
})();
