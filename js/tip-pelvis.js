/* Tipe özgü kırıklar: pelvis halkası, sakrum, asetabulum, kalça çıkığı ve femur başı. Ölçütler sitedeki kayıtlardan, hat ve kayma yönü 'kay' içindeki yayınlardandır. */
(()=>{
  const {X,Y,Z,D3,FB,NC,PM,RP,kay}=TIPY, T=TIPLER, iki=l=>l.map(k=>'*'+k);
  const AO='https://surgeryreference.aofoundation.org/orthopedic-trauma/adult-trauma/', GZ=[...iki([...ALTEKS,...ONKOL,'distal-humerus']),'_gogus'], GS=[...GZ,'_simfiz'];
  /* dönmeleri sırayla uygula, tek eksen ve açıya indir */
  const qc=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
  const don=(l,mer)=>{ const q=l.reduce((s,[e,d])=>{ const r=d*Math.PI/360, k=Math.sin(r); return qc([e[0]*k,e[1]*k,e[2]*k,Math.cos(r)],s); },[0,0,0,1]), h=Math.hypot(q[0],q[1],q[2]); return {eks:h?[q[0]/h,q[1]/h,q[2]/h]:X,aci:2*Math.atan2(h,q[3])*180/Math.PI,mer}; };
  TIPY.don=don;

  /* ---------- ortak hatlar ---------- */
  const SP=[-45,898,42], SA=[-60,892,77];                       // sakroiliak eklemin arka bağları ve ön kenarı
  const PUB=[[-36,818,128],[.84,0,.54]], PUL=[[-38,818,126],[.6,.1,.79]];   // iki ramusu birlikte geçen hat: dikey; lateral kompresyonda koronal eğimli
  const ALA=[[-35,888,50],[-.99,-.1,0]], FOR=[[-24,889,48],[-.97,-.16,-.05]], ORT=[[-1,880,45],[1,.03,0]], KOK=[[0,829,20],[0,1,0]];   // KOK: sakrum–koksiks sınırı; dikey hatlar koksikse uzamaz
  const ILI=[[[-58,868,64],[.745,.319,-.585]],[[-58,867.5,60],[0,1,0]]], CRE=[[[-52,885,58],[.745,.319,-.585]],[[-58,867.5,60],[0,1,0]]];
  const K0={dalga:.6,ince:1.5}, ayna=([p,n])=>[[-p[0],p[1],p[2]],[-n[0],n[1],n[2]]];

  /* ---------- pelvis halkası ---------- */
  const halka=(f,x)=>({odak:[0,866,90],yon:[0,.42,1],cap:262,gizle:GZ,...x,kur:f});
  const ramus=(o,h,t,k)=>{ const K=o.kemik('pelvis',k).kes('ana',...h,'pub','ana',K0); if(t) K.oynat('pub',t); return K; };
  const simfiz=(o,ad)=>o.etiket(ad,[0,812,151]);
  const eRam=(o,ad)=>o.etiket(ad||'Pubik ramus kırıkları',[-40,822,130],'pelvis','ana');
  const kitap=(a,t)=>o=>{ o.kemik('pelvis').oynat('ana',{t,eks:Y,aci:a,mer:SP}); };
  const apc1=halka(o=>{ [0,1].forEach(k=>o.kemik('pelvis',k).oynat('ana',{eks:Y,aci:-2.3,mer:SP})); simfiz(o,'Simfiz hafif açık, sakroiliak eklemler sağlam'); },{gizle:GS});
  const apc2=halka(o=>{ kitap(-11,[0,0,0])(o); simfiz(o,'Simfiz ayrılmış'); o.etiket('Ön sakroiliak aralık açık, arka bağlar menteşe',[-57,900,78]); },{gizle:GS,yon:[0,.75,1]});
  const apc3=halka(o=>{ kitap(-13,[-11,-2,-5])(o); simfiz(o,'Simfiz ayrılmış'); o.etiket('Sakroiliak eklem önden arkaya ayrık',[-57,900,74]); },{gizle:GS,yon:[0,.75,1]});
  const LK={eks:Y,aci:5.5,mer:SP,t:[.5,0,-4]};
  const lc1=halka(o=>{ ramus(o,PUL).oynat('ana',LK); o.kemik('sakrum').kes('ana',...ALA,'ala','ana',K0).oynat('ala',LK); eRam(o); o.etiket('Aynı tarafta sakral ala kompresyonu',[-40,905,75],'sakrum','ala'); },{yon:[-.22,.34,1]});
  const lc2=halka(o=>{ const K=ramus(o,PUL); K.blok('ana','hil',CRE,K0).oynat('ana',{eks:Y,aci:10,mer:SA,t:[0,0,-2]}); eRam(o); o.etiket('Sakruma bağlı kalan hilal parça',[-48,935,35],'pelvis','hil'); },{yon:[-.25,.95,.75]});
  const lc3=halka(o=>{ const d={eks:Y,aci:11,mer:[45,898,42]}; ramus(o,PUL).oynat('ana',LK).oynat('pub',d); o.kemik('sakrum').kes('ana',...ALA,'ala','ana',K0).oynat('ala',LK); o.kemik('pelvis',1).oynat('ana',{eks:Y,aci:-11,mer:SP}); o.tasi(['_simfiz'],[0,0,0],d);
    o.etiket('Bu taraf iç rotasyonda',[-105,930,115],'pelvis','ana'); o.etiket('Karşı taraf dış rotasyonda',[-105,930,115],'pelvis*','ana'); },{yon:[0,.8,1]});
  const VT=[-3,17,-9];
  const vsS=halka(o=>{ o.kemik('pelvis').oynat('ana',{t:VT}); simfiz(o,'Simfiz ayrılmış'); o.etiket('Hemipelvis yukarı ve arkaya kaymış',[-105,930,115],'pelvis','ana'); },{gizle:GS,yon:[0,.2,1]});
  const vsK=halka(o=>{ ramus(o,PUB).oynat('ana',{t:VT}); o.kemik('sakrum').blok('ana','ala',[FOR,KOK],K0).oynat('ala',{t:VT}); eRam(o,'Pubik ramuslar'); o.etiket('Sakrumdan geçen dikey hat',[-34,900,76],'sakrum','ala'); },{yon:[0,.2,1]});
  const vsI=halka(o=>{ ramus(o,PUB).blok('ana','hil',ILI,K0).oynat('ana',{t:VT}); eRam(o,'Pubik ramuslar'); o.etiket('İliumdan geçen hat',[-88,950,80],'pelvis','ana'); },{yon:[-.1,.3,1]});
  T['Young Burgess pelvis halkası yaralanmaları']={tip:{'APC I':apc1,'APC II':apc2,'APC III':apc3,'LC I':lc1,'LC II':lc2,'LC III':lc3,VS:{alt:[{ad:'Sakroiliak eklemden',...vsS},{ad:'Sakrumdan',...vsK}]},
    CM:halka(o=>{ const h={eks:Y,aci:6,mer:SP,t:[1,11,-7]}; ramus(o,PUL).oynat('ana',h); o.kemik('sakrum').blok('ana','ala',[ALA,KOK],K0).oynat('ala',h); eRam(o); o.etiket('Sakral ala kırığı, yukarı kaymış',[-40,905,75],'sakrum','ala'); o.etiket('Örnek: lateral kompresyon ve vertikal makaslama',[-105,930,115],'pelvis','ana'); },{yon:[0,.45,1]})}};
  const on0=(iki_)=>halka(o=>{ (iki_?[0,1]:[0]).forEach(k=>ramus(o,PUB,{t:[.7,0,.5]},k)); eRam(o); },{yon:[0,.1,1]});
  T['Bucholz pelvis halkası yaralanmaları']={tip:{I:halka(o=>{ ramus(o,PUB,{t:[.9,0,.6]}); eRam(o); o.etiket('Posterior halka yerinde',[-52,900,78]); },{yon:[0,.2,1]}),II:apc2,III:{alt:[{ad:'Sakroiliak eklemden',...vsS},{ad:'Sakrumdan',...vsK}]}}};
  const kanat=halka(o=>{ o.kemik('pelvis').kes('ana',...D3([-84,962,58],[-106,884,128],[-88,935,108],[-125,935,125]),'kan','ana',K0).oynat('kan',{t:[-6,1,3],eks:Z,aci:4,mer:[-100,900,110]}); o.etiket('İliak kanat parçası',[-122,935,120],'pelvis','kan'); },{odak:[-72,872,85],cap:225,yon:[-.35,.15,1]});
  const avul=halka(o=>{ o.kemik('pelvis').blok('ana','sias',[[[-117,903,141],[0,-.3,.95]],[[-92,900,140],[-1,0,0]],[[-117,918,145],[0,-1,.2]],[[-117,884,140],[0,1,0]]],{dalga:.4,ince:1.1}).oynat('sias',{t:[2,-8,3]}); o.etiket('Spina iliaka anterior superior parçası',[-121,902,148],'pelvis','sias'); },{odak:[-90,880,95],cap:190,yon:[-.55,.05,1]});
  T['Tile pelvis halkası stabilite sınıflaması']={not:'A, B ve C için seçilen yerleşimler örnektir; alt grup numarası verilmemiştir, çünkü sayfadaki sürüm notunda belirtildiği gibi alt numaralar yayınlar arasında değişir.',tip:{
    A:{alt:[{ad:'İliak kanat',...kanat},{ad:'Avulsiyon',...avul},{ad:'Kaymamış ramus',...on0()}]},B:{alt:[{ad:'Dış rotasyon',...apc2},{ad:'İç rotasyon',...lc1}]},C:{alt:[{ad:'Sakroiliak eklem',...vsS},{ad:'Sakrum',...vsK},{ad:'İlium',...vsI}]}}};

  /* ---------- sakrum ---------- */
  const OS=iki(['pelvis','asetabulum']), sak=(f,x)=>({odak:[0,872,50],yon:[0,.32,1],cap:150,gizle:GS,soluk:OS,...x,kur:o=>f(o.kemik('sakrum'),o)});
  const boy=(h,t,ad,p)=>sak((K,o)=>{ K.blok('ana','lat',[h,KOK],K0).oynat('lat',{t}); o.etiket(ad,p,'sakrum','lat'); });
  const ALAt=[-3,1.2,0];
  T['Denis']={tip:{'Zon I':boy(ALA,ALAt,'Foraminaların lateralinde, ala',[-42,900,76]),'Zon II':boy(FOR,ALAt,'Foraminalardan geçiyor',[-31,892,72]),
    'Zon III':sak((K,o)=>{ K.blok('ana','sol',[ORT,KOK],K0).oynat('sol',{t:[3.2,0,0]}); o.etiket('Santral kanala uzanıyor',[0,896,74],'sakrum','ana'); })}};
  /* L5–S1 faseti: S1 üst eklem çıkıntısı x −31…−17, üst ucu y 936 */
  const isl=(h,ad,p,t)=>sak((K,o)=>{ K.blok('ana','lat',[h,KOK],K0).oynat('lat',{t:t||[-3,1.2,0]}); o.etiket(ad,p,'sakrum','lat'); },{yon:[-.1,.75,-1],odak:[0,890,45],cap:128,soluk:[...OS],gizle:[...GS]});
  T['Isler sakral kırıklar ve lumbosakral eklem bütünlüğü']={tip:{I:isl([[-24.5,889,48],[-.965,-.19,-.05]],'Fasetin lateralinden',[-37,922,58]),II:isl([[-23,889,48],[-.998,.03,-.08]],'Faset ekleminin içinden',[-28,930,58]),III:isl([[-22,889,48],[-.96,.27,-.08]],'Fasetin medialinden',[-22,930,58])}};
  /* U biçimi: iki foraminal hat ile S1–S2 düzeyinde transvers hat; 'ust' S1 gövdesi, 'ana' alalar ve alt sakrum */
  const TRS=[[0,880,47],[0,.8,.6]], U=(K,ek)=>K.blok('ana','ust',[[FOR[0],FOR[1].map(v=>-v)],[ayna(FOR)[0],ayna(FOR)[1].map(v=>-v)],[TRS[0],TRS[1]]],{...K0,...ek});
  const BD=(o,h)=>o.tasi(BEL,h.t||[0,0,0],h.eks?h:null);
  const uK=(h,ad,x)=>sak((K,o)=>{ U(K).oynat('ust',h); BD(o,h); o.etiket(ad,[0,900,92],'sakrum','ust'); },x);
  const kok=(y,h,ad,x)=>sak((K,o)=>{ K.kes('ana',[0,y,24],[0,-.98,-.2],'alt','ana',K0).oynat('alt',h); o.etiket(ad,[0,y-8,30],'sakrum','alt'); },x);
  const YAN={yon:[-1,.12,.42],odak:[0,862,45],cap:140,gizle:[...GS,'*pelvis','*asetabulum']};
  T['AOSpine sakral yaralanma sınıflaması']={tip:{
    A1:{alt:[{ad:'Koksiks',...kok(818,{t:[0,-1,4],eks:X,aci:-16,mer:[0,818,22]},'Koksiks kırığı',YAN)},{ad:'Bağ avulsiyonu',...sak((K,o)=>{ K.blok('ana','av',[[[-29,846,24],[-.75,-.65,0]],[[-30,834,24],[0,1,0]]],{dalga:.4,ince:1.1}).oynat('av',{t:[-5,-5,1]}); o.etiket('Sakrumun alt dış kenarından parça',[-33,843,26],'sakrum','av'); },{yon:[-.2,-.05,1],odak:[0,858,40],cap:130})}]},
    A2:kok(854,{t:[0,-.9,-.2]},'Kaymamış transvers hat',{yon:[-.25,.1,1]}),A3:kok(854,{t:[0,-2,7],eks:X,aci:-14,mer:[0,854,26]},'Alt parça öne kaymış',YAN),
    B1:T.Denis.tip['Zon III'],B2:T.Denis.tip['Zon I'],B3:T.Denis.tip['Zon II'],
    C0:sak((K,o)=>{ U(K).oynat('ust',{t:[0,.9,.7]}); o.etiket('U biçimli hat, kayma yok',[0,884,66],'sakrum','ust'); },{yon:[0,.1,1]}),
    C1:sak((K,o)=>{ K.blok('ana','lat',[[[-23,889,48],[-.998,.03,-.08]],KOK],K0).oynat('lat',{t:[-4,3,0]}); o.etiket('Tek taraflı dikey hat, aynı taraf L5–S1 fasetinden geçiyor',[-28,930,58],'sakrum','lat'); },{yon:[-.1,.75,-1],odak:[0,890,45],cap:128}),
    C2:sak((K,o)=>{ const a=ayna(FOR); K.blok('ana','lat',[FOR,KOK],K0).blok('ana','lat2',[a,KOK],K0).oynat('lat',{t:[-3.5,2,0]}).oynat('lat2',{t:[3.5,2,0]}); o.etiket('İki taraflı dikey hat, transvers bileşen yok',[0,896,74],'sakrum','ana'); }),
    C3:uK({t:[0,-5,4],eks:X,aci:17,mer:[0,884,55]},'Deplase U: üst orta parça omurgayla birlikte',{yon:[-.5,-.08,1]})}};
  /* orta hattan sagital kesit, yandan bakış: kırılan kısım orta hattan bölünür, yakındaki yarı yarı saydam çizilir */
  const sagit=K=>{ const l=[...new Set(K.par.map(p=>p.ad))]; K.kes(l,[1,880,45],[-1,0,0],q=>q+'S',q=>q,{dalga:.05}); l.forEach(n=>{ if(K.hareket[n]) K.hareket[n+'S']=K.hareket[n]; K.saydam(n+'S'); }); };
  const RC=(f,x,son)=>sak((K,o)=>{ U(K); if(son) sagit(K); f(K,o); if(!son) sagit(K); o.etiket('Alt sakrum',[1,862,31],'sakrum','ana'); },{...YAN,yon:[-1,.05,.12],odak:[0,888,52],cap:128,...x});
  const rc=(h,ad)=>RC((K,o)=>{ K.oynat('ust',h); BD(o,h); o.etiket(ad,[1,900,80],'sakrum','ust'); });
  T['Roy-Camille transvers üst sakrum kırıkları (Strange-Vognsen modifikasyonu)']={not:'Orta hattan sagital kesit çizilmiştir; yakındaki yarı saydamdır. Tip 2 ve 3’te kayma yönü kaynaklar arasında farklı yazılır; burada tablodaki yön (tip 2 arkaya, tip 3 öne) kullanılmıştır.',tip:{
    'Tip 1':rc({eks:X,aci:20,mer:[0,884,58]},'Fleksiyonda, kayma yok'),'Tip 2':rc({t:[0,3,-12],eks:X,aci:24,mer:[0,884,52]},'Fleksiyonda ve arkaya kaymış'),'Tip 3':rc({t:[0,-13,23],eks:X,aci:-14,mer:[0,890,50]},'Ekstansiyonda, alt parçanın önünde'),
    'Tip 4 (Strange-Vognsen & Lebech)':RC((K,o)=>{ K.parcala('ust','g',[[[0,900,66],[0,.35,.94]],[[0,903,74],[0,.95,-.3]],[[0,897,60],[0,.55,-.83]],[[6,900,70],[.9,.2,.3]]],{mer:[0,896,64],it:3.8,don:10,t:[0,-1.5,0]}); o.tasi(BEL,[0,-2,0]); o.etiket('S1 gövdesi parçalı',[1,902,80],'sakrum',K.parcalar[0]); },{},1)}};

  /* ---------- pelvis frajilite kırıkları ---------- */
  const hiz={eks:Y,aci:3,mer:SP,t:[-3,7,-3]};
  const F2=(f,x)=>halka(f,{yon:[0,.35,1],...x});
  const cift=(o,f)=>[0,1].forEach(k=>f(k));
  T['Rommens–Hofmann FFP (pelvis frajilite kırıkları)']={tip:{
    'FFP I':{alt:[{ad:'Ia, tek taraflı',...on0()},{ad:'Ib, iki taraflı',...on0(1)}]},
    'FFP II':{alt:[{ad:'IIa, yalnız posterior',...F2(o=>{ o.kemik('sakrum').kes('ana',...ALA,'ala','ana',K0).oynat('ala',{t:[-.8,0,0]}); o.etiket('Kaymamış sakral ala hattı',[-37,896,76],'sakrum','ala'); })},
      {ad:'IIb, sakral ala çökmesi',...F2(o=>{ ramus(o,PUB,{t:[.7,0,.5]}); o.kemik('sakrum').kes('ana',...ALA,'ala','ana',K0).oynat('ala',{t:[2,0,1.6]}); eRam(o); o.etiket('Sakral ala önde çökmüş',[-40,900,76],'sakrum','ala'); })},
      {ad:'IIc, kaymamış tam hat',...F2(o=>{ ramus(o,PUB,{t:[.7,0,.5]}); o.kemik('sakrum').blok('ana','ala',[FOR,KOK],K0).oynat('ala',{t:[-.8,0,0]}); eRam(o); o.etiket('Kaymamış tam posterior hat',[-32,896,74],'sakrum','ala'); })}]},
    'FFP III':{alt:[{ad:'IIIa, ilium',...F2(o=>{ ramus(o,PUB).blok('ana','hil',ILI,K0).oynat('ana',hiz); eRam(o); o.etiket('Deplase ilium kırığı',[-86,945,82],'pelvis','ana'); },{yon:[-.1,.6,1]})},
      {ad:'IIIb, sakroiliak eklem',...F2(o=>{ ramus(o,PUB).oynat('ana',{eks:Y,aci:-5,mer:SP,t:[-6,6,-2]}); eRam(o); o.etiket('Deplase sakroiliak eklem',[-60,900,78],'pelvis','ana'); },{yon:[0,.6,1]})},
      {ad:'IIIc, sakrum',...F2(o=>{ const h={eks:Y,aci:-2,mer:SP,t:[-5,6,-2]}; ramus(o,PUB).oynat('ana',h); o.kemik('sakrum').blok('ana','ala',[FOR,KOK],K0).oynat('ala',h); eRam(o); o.etiket('Deplase sakrum kırığı',[-33,896,74],'sakrum','ala'); })}]},
    'FFP IV':{alt:[{ad:'IVa, iki taraflı ilium',...F2(o=>{ cift(o,k=>ramus(o,PUB,0,k).blok('ana','hil',ILI,K0).oynat('ana',hiz)); o.etiket('Deplase ilium kırığı',[-86,945,82],'pelvis','ana'); o.etiket('Deplase ilium kırığı',[-86,945,82],'pelvis*','ana'); },{yon:[0,.6,1]})},
      {ad:'IVb, spinopelvik ayrışma',...F2(o=>{ const K=o.kemik('sakrum'), h={t:[0,-7,5],eks:X,aci:15,mer:[0,884,55]}; U(K).oynat('ust',h); BD(o,h); ramus(o,PUB,{t:[.7,0,.5]}); o.etiket('Omurgayla birlikte ayrılan S1',[0,902,92],'sakrum','ust'); eRam(o); },{yon:[-.2,.6,1]})},
      {ad:'IVc, karma',...F2(o=>{ const h={eks:Y,aci:-2,mer:SP,t:[-5,6,-2]}; ramus(o,PUB).blok('ana','hil',ILI,K0).oynat('ana',hiz); ramus(o,PUB,0,1).oynat('ana',h); o.kemik('sakrum').blok('ana','ala',[ayna(FOR),KOK],K0).oynat('ala',{eks:Y,aci:2,mer:[45,898,42],t:[5,6,-2]}); o.etiket('Bu tarafta ilium',[-86,945,82],'pelvis','ana'); o.etiket('Karşı tarafta sakrum',[34,896,74],'sakrum','ala'); },{yon:[0,.6,1]})}]}}};

  /* ---------- asetabulum ---------- */
  const DD=[[[-74,825,77],[-.954,0,-.3]],[[-85,843,78],[0,-.8,-.6]],[[-75,806,64],[.1,.95,.3]]];                                  // posterior duvar
  const AD=[[[-60,828,105],[0,0,1]],[[-80,845,115],[.1,-.92,.38]],[[-44,822,121],[-.82,.25,-.52]],[[-60,808,112],[0,.95,.3]]];       // anterior duvar
  const PK=[[[-57,866,64],[0,-.426,-.905]],[[-57,867,60],[0,-1,0]]], AK=[[-56,815,88],[-.373,-.168,.913]], TV=[[-65,837,90],[-.08,-.99,.05]], SF=[-3,800,145];
  const ase=(f,x)=>({odak:[-78,826,88],yon:[-1,.02,.3],cap:138,gizle:GZ,...x,kur:o=>f(o.kemik('pelvis'),o)});
  const ARK={yon:[-.5,.06,-1]}, YUK={odak:[-78,868,85],cap:218}, KD={ince:1.4,dalga:.6};
  const hAlt={eks:Y,aci:-6.5,mer:SF}, hArk={t:[6,-1,-6],eks:Y,aci:7,mer:[-60,775,62]}, hOn={t:[4,-2,8],eks:Y,aci:-4,mer:[-20,810,140]}, hDuv={t:[-10,6,-6],eks:Y,aci:6,mer:[-80,826,68]};
  T['Judet Letournel asetabulum kırıkları']={hucre:true,not:'Hattın asetabulumda görünmesi için femur gizlenmiştir. Anterior kolon kırığının yüksek, iliak kreste ulaşan biçimi çizilmiştir; daha alçak biçimleri de vardır.',tip:{
    'Posterior duvar':ase((K,o)=>{ K.blok('ana','duv',DD,KD).oynat('duv',hDuv); o.etiket('Posterior duvar parçası',[-85,828,66],'pelvis','duv'); },ARK),
    'Posterior kolon':ase((K,o)=>{ K.blok('ana','ark',PK,KD).oynat('ark',hArk); o.etiket('Posterior kolon: siyatik çentikten obturator foramene',[-70,812,58],'pelvis','ark'); }),
    'Anterior duvar':ase((K,o)=>{ K.blok('ana','duv',AD,KD).oynat('duv',{t:[3,-3,10],eks:X,aci:8,mer:[-62,826,112]}); o.etiket('Anterior duvar parçası',[-72,828,121],'pelvis','duv'); },{yon:[-.8,.05,.9]}),
    'Anterior kolon':ase((K,o)=>{ K.kes('ana',...AK,'on','ana',KD).oynat('on',hOn); o.etiket('Anterior kolon: iliak krestten iskiopubik ramusa',[-108,900,132],'pelvis','on'); },{...YUK,yon:[-1,.02,.5]}),
    'Transvers':ase((K,o)=>{ K.kes('ana',...TV,'alt','ana',KD).oynat('alt',hAlt); o.etiket('Üst parça: ilium ve tavan',[-92,858,95],'pelvis','ana'); o.etiket('Alt parça: iskiopubik segment',[-72,806,66],'pelvis','alt'); }),
    'Posterior kolon + posterior duvar':ase((K,o)=>{ K.blok('ana','duv',DD,KD).blok('ana','ark',PK,KD).oynat('duv',hDuv).oynat('ark',{t:[2,0,-3]}); o.etiket('Posterior duvar parçası',[-85,828,66],'pelvis','duv'); o.etiket('Posterior kolon',[-62,790,56],'pelvis','ark'); },ARK),
    'Transvers + posterior duvar':ase((K,o)=>{ K.blok('ana','duv',DD,KD).kes('ana',...TV,'alt','ana',KD).oynat('alt',{...hAlt,aci:-4}).oynat('duv',hDuv); o.etiket('Posterior duvar parçası',[-85,828,66],'pelvis','duv'); o.etiket('İskiopubik segment',[-66,800,60],'pelvis','alt'); },ARK),
    'T biçimli':ase((K,o)=>{ K.kes('ana',...TV,'alt','ana',KD).kes('alt',[-57,820,86],[0,-.426,-.905],'ark','on',KD).oynat('on',{eks:Y,aci:-3,mer:SF,t:[0,-1,1]}).oynat('ark',hArk); o.etiket('Transvers hat',[-96,842,96],'pelvis','ana'); o.etiket('Dikey kol obturator foramene iner',[-72,806,66],'pelvis','ark'); }),
    'Anterior kolon + posterior hemitransvers':ase((K,o)=>{ K.kes('ana',...AK,'on','ana',KD).kes('ana',...TV,'ark','ana',KD).oynat('on',hOn).oynat('ark',{t:[2.5,-1,-1.5]}); o.etiket('Anterior kolon',[-108,900,132],'pelvis','on'); o.etiket('Posterior yarıda transvers hat',[-72,806,64],'pelvis','ark'); },{...YUK,yon:[-1,.02,.4]}),
    'Her iki kolon kırığı':ase((K,o)=>{ K.kes('ana',...AK,'on','ana',KD).kes('ana',[-70,861,75],[0,-1,.08],'ark','ana',KD).oynat('on',{t:[8,-3,4],eks:Y,aci:-5,mer:[-20,810,140]}).oynat('ark',{t:[10,-4,-2],eks:Y,aci:6,mer:[-60,775,62]}); o.etiket('Aksiyel iskelete bağlı sağlam ilium',[-72,925,50],'pelvis','ana'); o.etiket('Anterior kolon',[-108,895,134],'pelvis','on'); o.etiket('Posterior kolon',[-72,806,62],'pelvis','ark'); },{...YUK,yon:[-1,.02,.15]})}};

  /* ---------- kalça çıkığı ve femur başı ---------- */
  const CK=don([[Y,36],[Z,9],[X,-20]],FB), CT=[-9,21,-51], cik=o=>{ o.kemik('femur').oynat('ana',{t:CT,...CK}); o.tasi(ALTEKS,CT,CK); }, KOLZ=iki([...ONKOL,'distal-humerus']);
  const kal=(f,x)=>({odak:[-88,826,70],yon:[-.85,.12,-.8],cap:160,gizle:KOLZ,...x,kur:o=>{ cik(o); f(o.kemik('pelvis'),o); }});
  const eBas=o=>o.etiket('Baş asetabulumun arkasında',[-81,836,78],'femur','ana');
  /* fovea: modelin kendi çukuru, merkezden (0,955 0,242 −0,168) yönünde. Hatlar çukurun altından ve üstünden geçer, BS baş–boyun sınırıdır */
  const HB=[-81.9,820,93.1], BS=[[-91.5,811,91.5],[.72,.68,.12]], F1=[[-75,810,96.2],[.549,-.798,.249]], F2_=[[-75.1,815.3,95.1],[.8,-.55,.24]], FV=[-61.5,825.5,89];
  const bas=(h,ad,f,x)=>({odak:[-84,814,92],yon:[.95,-.12,.75],cap:80,soluk:['asetabulum','pelvis'],yalniz:['asetabulum','pelvis'],...x,kur:o=>{ const K=o.kemik('femur').blok('ana','par',[h,BS],{dalga:.4,ince:1.1}); f(K,o); o.etiket(ad,[-68,806,100],'femur','par'); o.etiket('Fovea',FV,'femur',h===F1?'ana':'par'); }});
  const DC={t:[-16,41,-47],eks:X,aci:25,mer:[-82,825,70]};                                                                          // duvar parçası başın önünde itilir: başın arkasında ve üstünde kalır
  const PAR={t:[-1,-3,1],eks:Z,aci:-12,mer:[-70,808,97]};                                                                          // çıkıkta asetabulumda kalan baş parçası
  const p4=x=>kal((P,o)=>{ P.blok('ana','duv',DD,KD).oynat('duv',DC); o.kemik('femur').blok('ana','par',[F1,BS],{dalga:.4,ince:1.1}).oynat('par',PAR); o.etiket('Posterior duvar parçası',[-85,828,66],'pelvis','duv'); o.etiket('Femur başı parçası asetabulumda',[-70,806,100],'femur','par'); },x);
  const p1={t:[2,-6,2],eks:[.25,.1,-1],aci:9,mer:[-70,808,97]}, p2={t:[5,-5,2],eks:[.25,.1,-1],aci:10,mer:[-66,812,95]};
  T['Pipkin femur başı kırıkları']={tip:{
    I:bas(F1,'Parça foveanın altında',K=>K.oynat('par',p1)),II:bas(F2_,'Parça foveayı içeriyor',K=>K.oynat('par',p2)),
    III:bas(F2_,'Femur başı parçası',(K,o)=>{ K.oynat('par',p2).kes('ana',[-97,804,88],[.72,.68,.12],'bas','ana',{dalga:.6}).oynat('ana',{t:[-3,6,1],eks:Y,aci:-8,mer:[-103,798,88],uc:TIPY.fUc(780)}); o.etiket('Femur boynu kırığı',[-103,803,100],'femur','ana'); },{yon:[.55,-.05,1],odak:[-92,808,90],cap:98}),
    IV:{alt:[{ad:'Arkadan',...p4({})},{ad:'Önden',...p4({yon:[-1,-.18,.42],odak:[-88,822,84],cap:150})}]}}};
  T['Thompson–Epstein posterior kalça çıkığı']={not:'Çıkığın yönü posterior ve superior, uyluk iç rotasyon ve adduksiyonda çizilmiştir; kayma miktarı şematiktir.',tip:{
    I:kal((K,o)=>eBas(o)),
    II:kal((K,o)=>{ K.blok('ana','duv',DD,KD).oynat('duv',DC); eBas(o); o.etiket('Tek büyük posterior kenar parçası',[-85,822,66],'pelvis','duv'); }),
    III:kal((K,o)=>{ K.blok('ana','duv',DD,KD).parcala('duv','d',[[[-84,828,70],[.1,1,.1]],[[-82,820,70],[-.3,1,-.2]],[[-80,828,70],[-.8,.2,.6]]],{mer:[-76,826,76],it:6.5,don:16,t:[-15,40,-48]}); eBas(o); o.etiket('Parçalı kenar',[-86,822,67],'pelvis',K.parcalar[0]); }),
    IV:kal((K,o)=>{ K.blok('ana','tab',[[[-66,822,90],[1,0,0]],[[-55,840,90],[0,-1,0]],[[-55,808,90],[0,1,0]],[[-55,822,74],[0,0,1]],[[-55,822,107],[0,0,-1]]],{dalga:.5,ince:1.1}).kes('tab',[-55,823,90],[0,.5,.86],'tab','tab2',{dalga:.4,ince:1.1}).oynat('tab',{t:[7,2,1],eks:Z,aci:9,mer:[-55,832,96]}).oynat('tab2',{t:[8,-2,-1],eks:Y,aci:-9,mer:[-55,816,84]}); eBas(o); o.etiket('Asetabulum tabanı kırığı',[-56,826,96],'pelvis','tab'); },{yon:[-1,-.18,.42],odak:[-88,822,84],cap:150}),
    V:kal((K,o)=>{ o.kemik('femur').blok('ana','par',[F1,BS],{dalga:.4,ince:1.1}).oynat('par',PAR); o.etiket('Femur başı parçası',[-70,806,100],'femur','par'); eBas(o); },{yon:[-1,-.18,.42],odak:[-88,822,84],cap:150})}};

  const PV='pelvic-ring/', AS='acetabulum/';
  kay({
    'Young Burgess pelvis halkası yaralanmaları':[['Radiopaedia: Young–Burgess sınıflaması',RP+'young-and-burgess-classification-of-pelvic-ring-fractures?lang=us'],['RadioGraphics 2014: pelvis halkası yaralanmaları','https://pubs.rsna.org/doi/full/10.1148/rg.345135113'],['AO Surgery Reference: açık kitap yaralanması',AO+PV+'incomplete-disruption-posterior-arch-open-book-injury/definition'],['AO Surgery Reference: lateral kompresyon',AO+PV+'incomplete-disruption-posterior-arch-lateral-compression-fracture/definition'],['Hilal kırığı, parçanın sakruma bağlı kalması','https://boneandjoint.org.uk/article/10.1302/0301-620X.89B5.18129']],
    'Bucholz pelvis halkası yaralanmaları':[['Pelvis halkası sınıflamaları, derleme',PM+'PMC11576778'],['RadioGraphics 2014: pelvis halkası yaralanmaları','https://pubs.rsna.org/doi/full/10.1148/rg.345135113'],['AO Surgery Reference: açık kitap yaralanması',AO+PV+'incomplete-disruption-posterior-arch-open-book-injury/definition']],
    'Tile pelvis halkası stabilite sınıflaması':[['Radiopaedia: Tile sınıflaması',RP+'tile-classification-of-pelvic-fractures?lang=us'],['Pelvis halkası sınıflamaları, derleme',PM+'PMC11576778'],['AO Surgery Reference: pelvis halkası',AO+'pelvic-ring']],
    'Judet Letournel asetabulum kırıkları':[['RadioGraphics 2015: asetabulum kırıkları','https://pubs.rsna.org/doi/full/10.1148/rg.352140098'],['AO Surgery Reference: basit kırıkların özellikleri',AO+AS+'further-reading/characteristics-of-elemental-fracture-types'],['AO Surgery Reference: bileşik kırıkların özellikleri',AO+AS+'further-reading/characteristics-of-associated-fracture-types'],['AO Surgery Reference: posterior kolon',AO+AS+'posterior-column/definition'],['AO Surgery Reference: her iki kolon',AO+AS+'both-columns/definition'],['Mahmuz (spur) işareti','https://pubs.rsna.org/doi/pdf/10.1148/radiol.2353030052?download=true']],
    'Denis':[['Radiopaedia: sakrum kırıkları sınıflaması',RP+'23212'],['Denis sınıflaması, Washington Üniversitesi',TIPY.UW+'10-pelvis-hip/denis-classification-of-sacral-fractures']],
    'Isler sakral kırıklar ve lumbosakral eklem bütünlüğü':[['Sakrum kırıkları, derleme (Isler tipleri)',PM+'PMC7508295'],['RadioGraphics: sakrum kırıkları, şekil','https://pubs.rsna.org/doi/figure/10.1148/rg.220075']],
    'AOSpine sakral yaralanma sınıflaması':[['AO Surgery Reference: AO Spine sakral sınıflama','https://surgeryreference.aofoundation.org/spine/trauma/sacrum/further-reading/aospine-classification'],['AO Spine sakral sınıflama posteri','https://int.aofoundation.org/spine/-/media/project/aocd/aospine/documents/aos_injury_classification_systems_poster-sacral.pdf'],['Radiopaedia: AO Spine sakral sınıflama',RP+'59574']],
    'Roy-Camille transvers üst sakrum kırıkları (Strange-Vognsen modifikasyonu)':[['Sakrum kırıkları, derleme (tip 2 arkaya, tip 3 öne kayma)',PM+'PMC8788941'],['Roy-Camille ve Strange-Vognsen, şekil',PM+'PMC3459109/figure/Fig1'],['U biçimli sakrum kırıkları, sistematik derleme',PM+'PMC3337898'],['Washington Üniversitesi: tip 2 ve 3’ü ters yönde yazar',TIPY.UW+'10-pelvis-hip/classification-of-sacral-fractures']],
    'Rommens–Hofmann FFP (pelvis frajilite kırıkları)':[['Rommens ve ark. 2015','https://link.springer.com/content/pdf/10.1007/s00776-014-0653-9.pdf'],['FFP tipleri, tablo',PM+'PMC6394185/table/T1'],['FFP, derleme 2022',PM+'PMC9204239']],
    'Pipkin femur başı kırıkları':[['Pipkin sınıflaması, derleme',PM+'PMC5916590'],['Pipkin sınıflaması, Washington Üniversitesi',TIPY.UW+'10-pelvis-hip/pipkin-classification-of-femoral-head-fractures'],['RadioGraphics 2017: kalça çıkığı ve femur başı kırığı','https://pubs.rsna.org/doi/full/10.1148/rg.2017170012']],
    'Thompson–Epstein posterior kalça çıkığı':[['Vikipedi (İngilizce): Thompson–Epstein','https://en.wikipedia.org/wiki/Thompson_and_Epstein_classification'],['StatPearls: posterior kalça çıkığı',NC+'NBK459319/'],['OTA: kalça çıkıkları ve femur başı kırıkları','https://ota.org/sites/files/2021-06/LE%20Hip1%20Hip%20Dislocations%20and%20Femoral%20Head%20Fx.pdf']]
  });
})();
