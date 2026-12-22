/* Tipe özgü kırıklar: ayak bileği ve ayak. Ölçüler sağ taraf, milimetre (bkz. js/tip-kirik.js). */
'use strict';
(()=>{
  const {X,Y,Z,S,D3,RP,PM,UW,AO,NC,web,ME,kay}=TIPY, T=TIPLER;
  const AYK=['talus','kalkaneus','orta-ayak','metatars','ayak-falanks'], UZAK=['femur-basi','femur-boynu','intertrokanterik','subtrokanterik','femur-saft','distal-femur','patella','pelvis','asetabulum','sakrum','lomber','torakal','_gogus','_disk'], ALTTAN=[...AYK,...UZAK];
  /* ---------- posterior malleol: plafond alttan, arkadan bakış; ayak kaldırılır ---------- */
  const pm=(f,x)=>({odak:[-76,76,58],yon:[-.28,-.95,-.75],cap:74,gizle:ALTTAN,...x,kur:o=>f(o.kemik('tibia'),o)});
  const PL=[-88,70,43], Pp={dalga:.5,ince:1.2,kor:1};                                   // posterolateral köşe (Volkmann)
  const kPL=D3([-94,68,53],[-71,68,41],[-86,96,44.5],PL), tPL={t:[-1.5,3,-3.5],eks:Y,aci:-5,mer:[-92,75,44]};
  const kMED=D3([-94,68,53],[-56,66,60],[-78,99,46.5],PL), kAYR=D3([-73,68,40],[-73,68,60],[-71,98,48],[-60,70,48]);
  const kabuk=(K,l,m,z)=>K.blok('ana','kb',[D3([l,68,z],[m,68,z+3],[(l+m)/2,81,z-3],[(l+m)/2,68,z-6]),[[l,70,42],[1,.1,0]],[[m,70,44],[-1,.1,0]]],{dalga:.35,ince:1.1,kor:.7});
  const iki=(K)=>K.kes('ana',...kMED,'p','ana',Pp).kes('p',...kAYR,'pm','pl',Pp).oynat('pl',tPL).oynat('pm',{t:[2,2,-3],eks:Y,aci:6,mer:[-60,70,52]});
  T['Haraguchi']={tip:{
    I:pm((K,o)=>{ K.kes('ana',...kPL,'pl','ana',Pp).oynat('pl',tPL); o.etiket('Posterolateral oblik parça',[-88,68,43],'tibia','pl'); }),
    II:{alt:[{ad:'Tek parça',...pm((K,o)=>{ K.kes('ana',...kMED,'p','ana',Pp).oynat('p',{t:[-.5,3,-3.5],eks:X,aci:-3,mer:[-75,75,46]}); o.etiket('Mediale uzanan parça',[-76,67,47],'tibia','p'); })},
      {ad:'Ayrı posteromedial parça',...pm((K,o)=>{ iki(K); o.etiket('Posterolateral parça',[-88,68,43],'tibia','pl'); o.etiket('Posteromedial parça',[-60,64,50],'tibia','pm'); })}]},
    III:pm((K,o)=>{ kabuk(K,-90,-67,44); K.kes('kb',[-79,70,42],[1,.15,.1],'k1','k2',Pp).oynat('k1',{t:[.6,.8,-2.4],eks:X,aci:-8,mer:[-73,72,44]}).oynat('k2',{t:[-.8,.4,-2.2],eks:Y,aci:-6,mer:[-85,72,41]}); o.etiket('Posterior kenarda kabuk parçalar',[-79,68,41],'tibia','k2'); })}};
  T['Bartoníček–Rammelt posterior malleol kırıkları']={tip:{
    '1':pm((K,o)=>{ kabuk(K,-90.5,-68,45.5); K.oynat('kb',{t:[0,1.5,-3],eks:X,aci:-6,mer:[-79,72,43]}); o.etiket('İnsizura dışında parça',[-79,68,42],'tibia','kb'); o.etiket('Fibular insizura sağlam',[-95,74,54],'tibia','ana'); }),
    '2':pm((K,o)=>{ K.kes('ana',...kPL,'pl','ana',Pp).oynat('pl',tPL); o.etiket('İnsizuraya uzanan posterolateral parça',[-90,68,43],'tibia','pl'); }),
    '3':pm((K,o)=>{ iki(K); o.etiket('Posterolateral parça',[-88,68,43],'tibia','pl'); o.etiket('Medial malleolü içeren posteromedial parça',[-59,63,50],'tibia','pm'); }),
    '4':pm((K,o)=>{ K.kes('ana',...D3([-95.5,68,60],[-61,68,47],[-82,108,49.5],PL),'pl','ana',Pp).oynat('pl',{t:[-2,4,-4],eks:Y,aci:-4,mer:[-92,75,46]}); o.etiket('Büyük üçgen posterolateral parça',[-86,68,46],'tibia','pl'); }),
    '5':pm((K,o)=>{ K.kes('ana',...D3([-95,68,57],[-60,67,56],[-79,99,47],PL),'p','ana',Pp).parcala('p','q',[[[-84,72,46],[1,.2,.25]],[[-72,72,48],[.9,-.3,.4]],[[-78,79,46],[.25,1,.2]]],{mer:[-76,78,58],it:3,don:9,t:[0,1,-1.5]},Pp); o.etiket('Düzensiz, çok parçalı arka kenar',[-80,68,44],'tibia',K.parcalar[0]); })}};
  T['Mason–Molloy posterior malleol kırıkları']={tip:{
    'Tip 1':pm((K,o)=>{ K.blok('ana','av',[D3([-94.5,76,47],[-85,76,41],[-90,87,42.5],[-93,76,41]),[[-92,71.2,42],[.1,1,.1]],[[-92,87,43],[0,-1,-.2]]],{dalga:.35,ince:1,kor:.7}).oynat('av',{t:[-1.8,1.2,-2.6],eks:Y,aci:-10,mer:[-92,78,43]}); o.etiket('Küçük eklem dışı avülsiyon (PITFL)',[-92,79,41],'tibia','av'); },{yon:[-.75,-.3,-1]}),
    'Tip 2A':pm((K,o)=>{ K.kes('ana',...kPL,'pl','ana',Pp).oynat('pl',tPL); o.etiket('Posterolateral üçgen (Volkmann)',[-88,68,43],'tibia','pl'); }),
    'Tip 2B':pm((K,o)=>{ K.kes('ana',...kPL,'pl','ana',Pp).kes('ana',...D3([-81,68,46.5],[-56,65,58],[-66,92,47.5],[-64,68,46]),'pm','ana',Pp).oynat('pl',tPL).oynat('pm',{t:[2,2,-3.2],eks:Y,aci:7,mer:[-60,70,52]}); o.etiket('Posterolateral üçgen (Volkmann)',[-88,68,43],'tibia','pl'); o.etiket('Posteromedial ikinci parça',[-62,64,49],'tibia','pm'); }),
    'Tip 3':pm((K,o)=>{ K.kes('ana',...D3([-95,68,58],[-55,66,60],[-77,108,49.5],PL),'p','ana',Pp).oynat('p',{t:[0,5,-4],eks:X,aci:-4,mer:[-76,80,48]}); o.etiket('Posterior plafondun tamamı',[-77,67,48],'tibia','p'); })}};

  /* ---------- AO/OTA 44: fibula hattı sindesmoza göre, medial ve posterior parçalar ---------- */
  const mm=(K,dik)=>dik?K.kes('ana',...D3([-63.5,69,48],[-63.5,69,72],[-56,94,60],[-52,74,60]),'mm','ana',Pp).oynat('mm',{t:[3,3,0],eks:Z,aci:-5,mer:[-57,80,62]}):K.kes('ana',[-57,69.5,61],[.22,-1,.05],'mm','ana',Pp).oynat('mm',{t:[2,-3.5,.5],eks:Z,aci:6,mer:[-55,66,62]});
  const a44=(f,x)=>({odak:[-84,80,58],yon:[-.35,.02,1],cap:96,...x,kur:o=>f(o.kemik('fibula'),o.kemik('tibia'),o)});
  const fA=(F,o)=>{ F.kes('ana',[-103,59,53],[.12,1,0],'saft','uc').oynat('uc',{t:[-1,-3,0]}); o.etiket('Sindesmozun altında',[-110,60,55],'fibula','saft'); }, fB=(F,o)=>{ F.kes('ana',[-104,78,51],[-.1,.5,.86],'saft','uc').oynat('uc',{t:[-2.5,2,-2.5],eks:Y,aci:-6,mer:[-103,70,52]}); o.etiket('Sindesmoz düzeyinde oblik',[-110,79,52],'fibula','saft'); };
  const ARKA={yon:[-.5,.02,-1]}, pl44=(B,o)=>{ B.kes('ana',...kPL,'pl','ana',Pp).oynat('pl',tPL); o.etiket('Posterolateral tibia (Volkmann)',[-85,80,41],'tibia','pl'); };
  T['AO/OTA malleol kırıkları (44) – 2018']={tip:{
    '44A':{alt:[{ad:'A1 izole lateral',...a44((F,B,o)=>fA(F,o))},{ad:'A2 + medial malleol',...a44((F,B,o)=>{ fA(F,o); mm(B,1); o.etiket('Medial malleol',[-52,72,66],'tibia','mm'); })},
      {ad:'A3 + posteromedial',...a44((F,B,o)=>{ fA(F,o); B.kes('ana',...D3([-66,69,46],[-59,64,63],[-57,96,54],[-54,72,50]),'pm','ana',Pp).oynat('pm',{t:[3,3,-2.5],eks:Z,aci:-5,mer:[-56,78,54]}); o.etiket('Posteromedial parça',[-53,72,48],'tibia','pm'); },{yon:[.6,.02,-1]})}]},
    '44B':{alt:[{ad:'B1 izole fibula',...a44((F,B,o)=>fB(F,o))},{ad:'B2 + medial malleol',...a44((F,B,o)=>{ fB(F,o); mm(B); o.etiket('Medial malleol',[-53,64,66],'tibia','mm'); })},
      {ad:'B3 + medial ve posterolateral tibia',...a44((F,B,o)=>{ fB(F,o); mm(B); pl44(B,o); o.etiket('Medial malleol',[-53,64,56],'tibia','mm'); },ARKA)}]},
    '44C':{alt:[{ad:'C1 basit diyafiz',...a44((F,B,o)=>{ F.kes('ana',[-104,128,50],[.35,.8,.45],'saft','uc',{kor:2.4,kanal:1}).oynat('uc',{t:[-4,2,-1.5]}); o.etiket('Sindesmozun üstünde, basit',[-109,128,52],'fibula','saft'); },{odak:[-84,98,56],cap:130})},
      {ad:'C2 çok parçalı diyafiz',...a44((F,B,o)=>{ const s={kor:2.4,kanal:1,ince:1.2}; F.kes('ana',[-103,144,50],[.5,1,.3],'saft','alt',s).kes('alt',[-104,113,50],[-.4,1,-.2],'ara','uc',s).parcala('ara','q',[[[-103,129,50],[1,.45,.2]],[[-103,127,50],[-.5,.8,1]]],{mer:[-99,128,50],it:4.4,don:11},s).oynat('uc',{t:[-4,2,-1.5]}); o.etiket('Çok parçalı diyafiz',[-108,128,52],'fibula',K0(F)); },{odak:[-84,98,56],cap:130})},
      {ad:'C3 proksimal fibula (Maisonneuve)',...a44((F,B,o)=>{ F.kes('ana',[-100,352,48],[.45,.65,.6],'saft','uc',{kor:2.4,kanal:1}).oynat('uc',{t:[-6,-2.5,-2]}); o.etiket('Proksimal fibula',[-106,352,50],'fibula','saft'); },{odak:[-84,215,56],yon:[-.6,.02,1],cap:372})}]}}};
  const K0=K=>K.parcalar[0];

  /* ---------- pilon: gövde, medial, anterolateral (Chaput), posterolateral (Volkmann) ---------- */
  const pil=(f,x)=>({odak:[-78,86,62],yon:[-.25,-.55,1],cap:84,gizle:ALTTAN,...x,kur:o=>f(o.kemik('tibia'),o)});
  const sM={dalga:.8,kor:2,ince:1.6}, uz=[[-77,108,64],[-75,320,60]];
  const met=(K,y,s)=>K.kes('ana',[-77,y||108,64],[.12,1,.2],'saft','dis',s||sM);
  /* santral çöken (die-punch) parça yukarı gömülür */
  const gomuk=(K,h,ad,c,r,d)=>{ const l=[[[c[0],c[1]+9,c[2]],[0,-1,0]]]; for(let i=0;i<6;i++){ const a=i*Math.PI/3+.4; l.push([[c[0]+r*1.15*Math.cos(a),c[1],c[2]+r*Math.sin(a)],[-Math.cos(a),0,-Math.sin(a)]]); } K.blok(h,ad,l,{dalga:.4,ince:1.2}).oynat(ad,{t:[0,d,0],eks:X,aci:7,mer:[c[0],c[1]+4,c[2]]}); };
  const dMed=D3([-66,69,44],[-69,69,80],[-62,112,64],[-54,72,62]), dKor=D3([-97,68,60],[-60,68,60],[-80,112,61],[-85,72,74]);
  const uc3=(K,h)=>K.kes(h,...dMed,'med','yan',Pp).kes('yan',...dKor,'al','pl',Pp);
  T['Rüedi–Allgöwer pilon kırıkları']={tip:{
    I:pil((K,o)=>{ K.kes('ana',...dMed,'med','ana',Pp).kes('ana',...D3([-98,68,59],[-66,68,61],[-82,106,80],[-85,72,77]),'al','ana',Pp).oynat('med',{t:[.7,-.1,.1]}).oynat('al',{t:[-.2,0,.7]}); o.etiket('Yarık hatlar, eklem yüzü kaymamış',[-84,78,80],'tibia','al'); }),
    II:pil((K,o)=>{ uc3(met(K),'dis'); K.oynat('saft',{t:[1,-5,2],uc:uz}).oynat('med',{t:[5,-3,1],eks:Z,aci:-5,mer:[-58,85,62]}).oynat('al',{t:[-4.5,3,5],eks:X,aci:8,mer:[-88,90,74]}).oynat('pl',{t:[-3,1,-4]}); o.etiket('Anterolateral parça',[-95,76,74],'tibia','al'); o.etiket('Medial parça',[-52,70,66],'tibia','med'); o.etiket('Eklem yüzünde kayma',[-72,69,80],'tibia','al'); }),
    III:pil((K,o)=>{ K.kes('ana',[-77,117,64],[.32,1,.25],'saft','dis',sM).kes('dis',[-77,97,64],[-.28,1,-.12],'ara','dis',sM); uc3(K,'dis'); ['med','al','pl'].forEach(h=>gomuk(K,h,'dp',[-78,69,61],8,8)); K.parcala('ara','q',[[[-78,107,64],[1,.55,.3]],[[-76,107,66],[-.45,.6,1]],[[-80,106,62],[.6,-.8,.7]]],{mer:[-77,107,62],it:5,don:10},sM);
      K.oynat('saft',{t:[1,-6,2],uc:uz}).oynat('med',{t:[6,-3,1],eks:Z,aci:-7,mer:[-58,85,62]}).oynat('al',{t:[-5.5,2,6],eks:X,aci:10,mer:[-88,88,74]}).oynat('pl',{t:[-4,0,-5]}); o.etiket('Eklem yüzünde impaksiyon',[-78,72,61],'tibia','dp'); o.etiket('Metafizde kominüsyon',[-78,104,80],'tibia',K0(K)); },{odak:[-78,90,62],cap:92})}};
  T['Topliss pilon kırık parçaları (BT)']={tip:{
    'Koronal aile':pil((K,o)=>{ met(K).kes('dis',...D3([-97,68,61],[-52,66,63],[-77,112,62],[-77,72,76]),'on','arka',Pp).oynat('on',{t:[0,1,6]}).oynat('arka',{t:[0,1,-4]}).oynat('saft',{t:[0,-1.5,1],uc:uz}); o.etiket('Anterior parça',[-80,70,80],'tibia','on'); o.etiket('Posterior parça',[-78,67,47],'tibia','arka'); },{yon:[-.3,-1,.35]}),
    'Sagittal aile':pil((K,o)=>{ met(K).kes('dis',...D3([-76,68,42],[-78,68,80],[-76,112,62],[-60,70,62]),'med','lat',Pp).oynat('med',{t:[5,1,0]}).oynat('lat',{t:[-5,1,0]}).oynat('saft',{t:[0,-1.5,1],uc:uz}); o.etiket('Medial parça',[-58,66,66],'tibia','med'); o.etiket('Lateral parça',[-92,68,66],'tibia','lat'); },{yon:[-.2,-1,.45]}),
    'Altı parça':pil((K,o)=>{ met(K); gomuk(K,'dis','dp',[-79,69,61],7.5,7); K.kes('dis',...dMed,'med','yan',Pp).kes('yan',...dKor,'on','arka',Pp).kes('on',...D3([-85,68,82],[-85,68,60],[-84,112,70],[-95,72,72]),'al','an',Pp).kes('arka',...D3([-80,68,40],[-80,68,60],[-79,112,50],[-90,72,46]),'pl','po',Pp);
      K.oynat('saft',{t:[0,-2,1],uc:uz}).oynat('med',{t:[7,-1,0]}).oynat('al',{t:[-6,0,5]}).oynat('an',{t:[1,1,7]}).oynat('pl',{t:[-5,0,-5]}).oynat('po',{t:[1.5,0,-6]});
      o.etiket('Anterior',[-74,70,81],'tibia','an'); o.etiket('Anterolateral (Chaput)',[-97,71,70],'tibia','al'); o.etiket('Posterolateral (Volkmann)',[-89,67,43],'tibia','pl'); o.etiket('Posterior',[-73,68,43],'tibia','po'); o.etiket('Medial',[-54,64,64],'tibia','med'); o.etiket('Santral die-punch',[-79,70,61],'tibia','dp'); },{yon:[-.2,-1,.3],cap:92})}};
  const mBasit=K=>{ K.kes('ana',[-77,114,64],[.55,1,.35],'saft','dis',sM).oynat('dis',{t:[-4,-1.5,3],eks:Z,aci:4,mer:[-77,90,64]}); };
  const mCok=K=>{ K.kes('ana',[-77,128,64],[.35,1,.28],'saft','dis',sM).kes('dis',[-77,103,64],[-.28,1,-.12],'ara','dis',sM).parcala('ara','q',[[[-78,116,64],[1,.6,.3]],[[-76,115,66],[-.45,.6,1]],[[-79,115,62],[.6,-.9,.7]]],{mer:[-77,115,62],it:5,don:10},sM); };
  const uzM=[[-77,124,64],[-75,320,60]], P43=(f,x)=>pil(f,{odak:[-78,92,62],cap:100,yon:[-.25,-.2,1],...x}), ALT43={yon:[-.25,-.7,1]};
  T['AO/OTA distal tibia 43: ana tipler ve morfolojik gruplar']={tip:{
    '43A':{alt:[{ad:'A1 basit',...P43((K,o)=>{ mBasit(K); o.etiket('Eklem dışı, basit hat',[-77,110,80],'tibia','dis'); })},{ad:'A2 kama',...P43((K,o)=>{ K.kes('ana',[-77,108,64],[-.35,1,.1],'saft','dis',sM).blok('saft','kama',[[[-82,113,64],[-.85,-.52,.05]]],sM).oynat('kama',{t:[-7,-1,2],eks:Z,aci:-9,mer:[-90,112,64]}).oynat('dis',{t:[-1.5,1,1.5],eks:Z,aci:-3,mer:[-77,90,64]}); o.etiket('Kama parçası',[-91,112,72],'tibia','kama'); })},
      {ad:'A3 çok parçalı',...P43((K,o)=>{ mCok(K); K.oynat('dis',{t:[-1.5,3,1.5]}).oynat('saft',{t:[1,-2,0],uc:uzM}); o.etiket('Çok parçalı metafiz',[-78,112,80],'tibia',K0(K)); })}]},
    '43B':{alt:[{ad:'B1 ayrılma',...P43((K,o)=>{ K.kes('ana',...D3([-97,68,66],[-60,68,68],[-80,108,79],[-80,74,78]),'on','ana',Pp).oynat('on',{t:[-.5,4,5],eks:X,aci:6,mer:[-80,95,78]}); o.etiket('Ayrılan anterior parça',[-80,78,81],'tibia','on'); },ALT43)},
      {ad:'B2 ayrılma ve çökme',...P43((K,o)=>{ K.kes('ana',...D3([-97,68,66],[-60,68,68],[-80,108,79],[-80,74,78]),'on','ana',Pp); gomuk(K,'ana','dp',[-79,69,60],7.5,7); gomuk(K,'on','dp',[-79,69,60],7.5,7); K.oynat('on',{t:[-.5,4,5],eks:X,aci:6,mer:[-80,95,78]}); o.etiket('Ayrılan anterior parça',[-80,78,81],'tibia','on'); o.etiket('Çöken eklem yüzü',[-79,70,60],'tibia','dp'); },ALT43)},
      {ad:'B3 çökme',...P43((K,o)=>{ gomuk(K,'ana','dp',[-79,69,64],8,7); o.etiket('Çöken eklem yüzü',[-79,70,64],'tibia','dp'); },{yon:[-.15,-1,.55],odak:[-78,78,62],cap:78})}]},
    '43C':P43((K,o)=>{ met(K); K.kes('dis',...D3([-76,68,42],[-78,68,80],[-76,112,62],[-60,70,62]),'med','lat',Pp).oynat('med',{t:[4,2,0]}).oynat('lat',{t:[-4,2,1]}).oynat('saft',{t:[0,-3,-1],uc:uz}); o.etiket('Eklem bloğunun şaftla devamlılığı yok',[-77,108,80],'tibia','saft'); },ALT43),
    '43C1':P43((K,o)=>{ met(K); K.kes('dis',...D3([-76,68,42],[-78,68,80],[-76,112,62],[-60,70,62]),'med','lat',Pp).oynat('med',{t:[4,2,0]}).oynat('lat',{t:[-4,2,1]}).oynat('saft',{t:[0,-3,-1],uc:uz}); o.etiket('Eklem yüzü basit',[-78,69,80],'tibia','lat'); o.etiket('Metafiz basit',[-77,108,80],'tibia','saft'); },ALT43),
    '43C2':P43((K,o)=>{ mCok(K); K.kes('dis',...D3([-76,68,42],[-78,68,80],[-76,112,62],[-60,70,62]),'med','lat',Pp).oynat('med',{t:[4,2,0]}).oynat('lat',{t:[-4,2,1]}).oynat('saft',{t:[1,-2,0],uc:uzM}); o.etiket('Eklem yüzü basit',[-78,69,80],'tibia','lat'); o.etiket('Metafiz çok parçalı',[-78,112,80],'tibia',K0(K)); },ALT43),
    '43C3':P43((K,o)=>{ mCok(K); gomuk(K,'dis','dp',[-79,69,61],7.5,7); K.kes('dis',...dMed,'med','yan',Pp).kes('yan',...dKor,'on','pl',Pp).kes('on',...D3([-85,68,82],[-85,68,60],[-84,112,70],[-95,72,72]),'al','an',Pp).oynat('med',{t:[5,1,0]}).oynat('al',{t:[-5,2,4]}).oynat('an',{t:[1,2,6]}).oynat('pl',{t:[-3,1,-5]}).oynat('saft',{t:[1,-2,0],uc:uzM}); o.etiket('Eklem yüzü çok parçalı',[-78,69,80],'tibia','an'); o.etiket('Metafiz çok parçalı',[-78,112,80],'tibia',K0(K)); },ALT43)}};

  /* ---------- talus ---------- */
  const BN=[[-75,52,74],[.09,-.05,1]], AYAKON=['kalkaneus','orta-ayak','metatars','ayak-falanks'], sT={dalga:.6,ince:1.2,kor:.9};
  const tal=(f,x)=>({odak:[-77,52,62],yon:[1,.25,.25],cap:84,soluk:['tibia-saft','distal-tibia','malleol','fibula'],...x,kur:o=>f(o.kemik('talus'),o)});
  T['Hawkins–Canale talus boyun kırıkları']={tip:{
    I:tal((K,o)=>{ K.kes('ana',...BN,'bas','govde',sT).oynat('bas',{t:[0,.1,.7]}); o.etiket('Kaymamış boyun kırığı',[-64,58,74],'talus','bas'); }),
    II:tal((K,o)=>{ const t=[7,3,6]; K.kes('ana',...BN,'bas','govde',sT).oynat('bas',{t}).oynat('govde',{eks:X,aci:9,mer:[-77,52,56]}); o.tasi(AYAKON,t); o.etiket('Boyun kırığı',[-64,58,74],'talus','bas'); o.etiket('Subtalar eklem uyumsuz, tibiotalar eklem uyumlu',[-62,46,50],'talus','govde'); }),
    III:tal((K,o)=>{ K.kes('ana',...BN,'bas','govde',sT).oynat('govde',{t:[20,2,-30],eks:[.2,1,.1],aci:28,mer:[-77,54,54]}); o.etiket('Posteromediale çıkmış gövde',[-60,60,50],'talus','govde'); },{odak:[-72,52,52],cap:112,yon:[1,.3,-.35]}),
    'IV (eklenen tip)':tal((K,o)=>{ K.kes('ana',...BN,'bas','govde',sT).oynat('govde',{t:[20,2,-30],eks:[.2,1,.1],aci:28,mer:[-77,54,54]}).oynat('bas',{t:[7,13,2],eks:X,aci:-14,mer:[-73,50,82]}); o.etiket('Posteromediale çıkmış gövde',[-60,60,50],'talus','govde'); o.etiket('Talonaviküler çıkık',[-70,58,86],'talus','bas'); },{odak:[-72,54,54],cap:116,yon:[1,.3,-.1]})}};
  const gov=(f,x)=>tal(f,{odak:[-77,54,60],cap:66,gizle:['tibia-saft','distal-tibia','malleol','fibula'],soluk:['kalkaneus','orta-ayak','metatars'],yon:[-1,.8,.6],...x});
  T['Sneppen talus gövde kırıkları']={tip:{
    A:gov((K,o)=>{ K.blok('ana','ok',[[[-65,64.5,58],[0,1,0]],D3([-67.5,70,50],[-67.5,70,64],[-66,64,57],[-60,68,57]),[[-64,66,50.5],[0,0,1]],[[-64,66,64],[0,0,-1]]],{dalga:.3,ince:.9,kor:.6}).oynat('ok',{t:[2.6,3.4,1],eks:Z,aci:-14,mer:[-64,67,57]}); o.etiket('Osteokondral parça',[-63,69,57],'talus','ok'); },{yon:[-.35,1,.5]}),
    B:gov((K,o)=>{ K.kes('ana',[-77,54,56],[.05,.1,1],'on','arka',sT).oynat('on',{t:[0,1.5,3]}).oynat('arka',{t:[0,-.5,-2.5]}); o.etiket('Koronal düzlem',[-78,69,57],'talus','on'); }),
    C:gov((K,o)=>{ K.kes('ana',[-78,54,56],[1,.05,.12],'med','lat',sT).oynat('med',{t:[2.5,.8,0]}).oynat('lat',{t:[-2.5,0,0]}); o.etiket('Sagittal düzlem',[-78,69,60],'talus','lat'); },{yon:[-.45,1,.75]}),
    D:gov((K,o)=>{ K.kes('ana',[-76,48,43],[.05,-.25,-1],'pc','ana',sT).oynat('pc',{t:[1,.8,-4]}); o.etiket('Posterior çıkıntı',[-75,48,37],'talus','pc'); },{yon:[-.7,.7,-1]}),
    E:gov((K,o)=>{ K.kes('ana',...D3([-88,43,62],[-88.5,43,47],[-95,56,54],[-96,42,54]),'lc','ana',sT).oynat('lc',{t:[-3.2,-1.5,.3]}); o.etiket('Lateral çıkıntı',[-95,44,54],'talus','lc'); },{yon:[-1,.35,.35]}),
    F:gov((K,o)=>{ K.kes('ana',[-75,52,71],[.09,-.05,1],'bas','g',sT).parcala('g','q',[[[-79,55,54],[1,.1,.15]],[[-77,55,55],[.1,.15,1]],[[-70,56,55],[1,-.35,.3]],[[-88,52,54],[-1,-.3,.2]]],{mer:[-78,48,55],it:4,don:9},sT).oynat('bas',{t:[0,0,2]}); o.etiket('Ezilmiş gövde',[-78,69,57],'talus',K0(K)); })}};
  const lat=(f,x)=>tal(f,{odak:[-90,47,56],cap:44,gizle:['tibia-saft','distal-tibia','malleol','fibula'],soluk:['kalkaneus','orta-ayak','metatars'],yon:[-1,.2,.5],...x}), kLP=D3([-87.5,42,62],[-88,42,46],[-95.5,57,54],[-96,42,54]);
  T['Hawkins talus lateral çıkıntı kırıkları (“snowboarder kırığı”)']={tip:{
    'Tip I':lat((K,o)=>{ K.kes('ana',...kLP,'lc','ana',sT).oynat('lc',{t:[-2.6,-1.6,.4]}); o.etiket('Büyük tek parça',[-96,45,54],'talus','lc'); }),
    'Tip II':lat((K,o)=>{ K.kes('ana',...kLP,'lc','ana',sT).parcala('lc','q',[[[-94,44,54.5],[.1,.3,1]],[[-94,46,54],[.2,1,-.3]]],{mer:[-86,47,54],it:3.2,don:10,t:[0,-.6,0]},{...sT,ince:.9}); o.etiket('Parçalı lateral çıkıntı',[-96,45,54],'talus',K0(K)); }),
    'Tip III':lat((K,o)=>{ K.blok('ana','cp',[D3([-93,39.5,62],[-97,43,52],[-89,37,54],[-95,37,58]),[[-93,40,55.5],[0,0,1]]],{dalga:.3,ince:.9,kor:.6}).oynat('cp',{t:[-2,-2.2,1.2],eks:Z,aci:8,mer:[-94,39,58]}); o.etiket('Anterior–inferior küçük parça',[-95,39,58],'talus','cp'); })}};
  const OD=[-64.5,68.5,56], oB=[[[-65,63.5,56],[-.15,1,0]],D3([-69,70,50],[-69,70,63],[-66.5,63,56],[-60,68,56]),[[-64,66,50],[0,0,1]],[[-64,66,62.5],[0,0,-1]]], oS={dalga:.3,ince:.9,kor:.6}, okp=K=>K.blok('ana','ok',oB,oS);
  const olt=(f)=>gov(f,{odak:[-68,64,57],cap:42,yon:[.45,1,.4]});
  T['Berndt–Harty talus osteokondral lezyonları']={tip:{
    '1':olt((K,o)=>{ okp(K).oynat('ok',{t:[-.2,-.9,0]}); o.etiket('Küçük subkondral kompresyon',OD,'talus','ok'); }),
    '2':olt((K,o)=>{ okp(K).oynat('ok',{eks:X,aci:-13,mer:[-64,66,50]}); o.etiket('Bir kenarı bağlı parça',OD,'talus','ok'); }),
    '3':olt((K,o)=>{ K.yerinde('ana','ok',oB,.45,oS); o.etiket('Tam ayrılmış, yerinde parça',OD,'talus','ok'); }),
    '4':olt((K,o)=>{ okp(K).oynat('ok',{t:[5,6,5],eks:[.4,.3,1],aci:38,mer:[-64,67,57]}); o.etiket('Yerinden çıkmış serbest parça',OD,'talus','ok'); })}};

  /* ---------- kalkaneus: posterior faset x −95…−66, z 36…57 ---------- */
  const UST=['talus','tibia-saft','distal-tibia','malleol','fibula'], sK={dalga:.6,ince:1.4,kor:.9};
  const kal=(f,x)=>({odak:[-80,24,46],yon:[-1,.25,.1],cap:92,gizle:UST,soluk:['orta-ayak','metatars'],...x,kur:o=>f(o.kemik('kalkaneus'),o)});
  /* Sanders: hatlar talusun en geniş yerinden geçen semikoronal kesitte A lateral, B santral, C medial; faset altındaki yatay hat parçaları gövdeden ayırır */
  const hat={A:[-86.5,42,46],B:[-79.5,42,46],C:[-71.5,42,46]}, hN=[1,.28,-.32];
  const san=(l,et)=>kal((K,o)=>{ const s={dalga:.4,ince:1.1,kor:.8}; K.blok('ana','f',[D3([-96,33.5,54],[-96,37,32],[-64,33,45],[-80,48,42]),[[-80,38,33.5],[0,-.55,1]],[[-80,36,59],[0,.35,-1]],[[-65.5,40,46],[-1,.1,0]]],s);
      const p=['A','B','C'].filter(h=>l.includes(h)); let kalan='f'; const ad=[]; p.forEach((h,i)=>{ const y='e'+i; K.kes(kalan,hat[h],hN,'f',y,s); ad.push(y); }); 
      const n=ad.length; ad.forEach((a,i)=>{ const u=n-i; K.oynat(a,{t:[-1.4*u,-3.4*u,-.8*u],eks:Z,aci:5*u,mer:[-88+7*i,38,46]}); }); et(o,ad); },{odak:[-80,36,46],cap:52,yon:[-.55,1,-.95],soluk:['orta-ayak','metatars']});
  const e2=h=>(o,a)=>{ o.etiket('Hat '+h,[hat[h][0]-1.5,45,42],'kalkaneus',a[0]); }, e3=(h,g)=>(o,a)=>{ o.etiket('Hat '+h,[hat[h][0]-1.5,45,42],'kalkaneus',a[0]); o.etiket('Hat '+g,[hat[g][0]-1.5,45,42],'kalkaneus',a[1]); };
  T['Sanders kalkaneus kırıkları']={tip:{
    I:kal((K,o)=>{ const s={dalga:.4,ince:1.1,kor:.8}; K.kes('ana',hat.B,hN,'m','l',s).oynat('l',{t:[-.7,-.2,0]}); o.etiket('Hat var, posterior faset kaymamış',[-80,46,42],'kalkaneus','l'); },{odak:[-80,36,46],cap:52,yon:[-.55,1,-.95]}),
    II:{alt:[{ad:'IIA lateral hat',...san('A',e2('A'))},{ad:'IIB santral hat',...san('B',e2('B'))},{ad:'IIC medial hat',...san('C',e2('C'))}]},
    III:{alt:[{ad:'IIIAB',...san('AB',e3('A','B'))},{ad:'IIIAC',...san('AC',e3('A','C'))},{ad:'IIIBC',...san('BC',e3('B','C'))}]},
    IV:san('ABC',(o,a)=>{ o.etiket('Dört eklem parçası',[-84,45,42],'kalkaneus',a[1]); })}};
  const GIS=[-88,34.5,58];
  T['Essex–Lopresti kalkaneus kırıkları']={tip:{
    'Eklem depresyon tipi (joint depression)':kal((K,o)=>{ K.kes('ana',GIS,[0,.28,1],'on','arka',sK).blok('arka','dep',[D3([-92,24,58],[-70,29,58],[-80,40,29.5],[-80,48,42]),[[-72,40,46],[-1,.2,0]]],sK).oynat('dep',{t:[-3.2,-5,.5],eks:X,aci:17,mer:[-84,38,46]}).oynat('arka',{t:[0,1.5,-1.5]}).oynat('on',{t:[0,0,1.5]}); o.etiket('Çöken posterior faset parçası',[-95,41,44],'kalkaneus','dep'); o.etiket('Posterior tüberozite ayrı',[-84,30,16],'kalkaneus','arka'); }),
    'Dil tipi (tongue type)':kal((K,o)=>{ K.kes('ana',GIS,[0,.28,1],'on','arka',sK).blok('arka','dil',[D3([-90,30,58],[-70,30,58],[-78,22,9],[-80,45,35]),[[-72,40,46],[-1,.2,-.1]]],sK).oynat('dil',{t:[0,-1,0],eks:X,aci:15,mer:[-84,36,36]}).oynat('arka',{t:[0,-1,0]}).oynat('on',{t:[0,0,1.5]}); o.etiket('Dil biçimli parça',[-88,33,20],'kalkaneus','dil'); o.etiket('Posterior faset dil parçasında',[-95,42,44],'kalkaneus','dil'); })}};
  const tub=(f,x)=>kal(f,{odak:[-78,22,30],cap:74,yon:[-1,.2,-.35],...x});
  const kGG=D3([-90,39.6,27.5],[-65,39.6,27.5],[-77,14.5,7.5],[-78,33,14]);
  T['Beavis–Lee kalkaneal tüber avülsiyon kırıkları']={tip:{
    I:tub((K,o)=>{ K.blok('ana','kl',[D3([-88,35,13.5],[-60,35,13.5],[-76,12,13],[-76,24,8]),[[-76,12,12],[0,1,.1]]],{dalga:.4,ince:1.1,kor:.8}).oynat('kl',{t:[0,7,-3],eks:X,aci:-8,mer:[-76,26,11]}); o.etiket('İnce kortikal kılıf avülsiyonu',[-80,26,9],'kalkaneus','kl'); }),
    II:tub((K,o)=>{ K.kes('ana',...kGG,'gg','ana',sK).oynat('gg',{t:[0,5,-1.5],eks:X,aci:-16,mer:[-78,38,24]}); o.etiket('Gaga parçası',[-82,34,16],'kalkaneus','gg'); }),
    III:tub((K,o)=>{ K.blok('ana','ib',[D3([-88,26,14],[-60,26,14],[-76,12,12.5],[-76,19,8]),[[-76,27,12],[0,-1,.15]],[[-76,12.5,12],[0,1,.1]]],{dalga:.4,ince:1.1,kor:.8}).oynat('ib',{t:[0,6,-4],eks:X,aci:-6,mer:[-76,19,11]}); o.etiket('İnfrabursal avülsiyon',[-80,20,9],'kalkaneus','ib'); }),
    'IV (Lee)':tub((K,o)=>{ K.kes('ana',...kGG,'gg','ana',sK).kes('gg',...D3([-90,38,19.5],[-65,38,19.5],[-77,27.5,8],[-78,36,11]),'uc','gg',{dalga:.4,ince:1.1,kor:.8}).oynat('gg',{t:[0,3.5,-1],eks:X,aci:-10,mer:[-78,38,24]}).oynat('uc',{t:[0,8,-3],eks:X,aci:-18,mer:[-78,36,13]}); o.etiket('Gaga parçası',[-84,31,20],'kalkaneus','gg'); o.etiket('Üst kenardan küçük üçgen parça',[-80,35,12],'kalkaneus','uc'); })}};
  const ant=(f,x)=>kal(f,{odak:[-90,36,70],cap:48,yon:[-.85,.65,.35],soluk:['orta-ayak','metatars'],...x});
  const AS=[[-78.5,40,66],[-.5,0,.87]], sD={dalga:.35,ince:1,kor:.7};   // anterior çıkıntıyı sustentakulumdan ayıran sınır
  T['Degan kalkaneus anterior çıkıntı kırıkları']={tip:{
    I:ant((K,o)=>{ K.blok('ana','uc',[D3([-99,42.5,74],[-80,39.5,74],[-88,39,82],[-88,46,79]),AS],sD).oynat('uc',{t:[0,.6,.2]}); o.etiket('Kaymamış uç kırığı',[-87,43,79],'kalkaneus','uc'); }),
    II:ant((K,o)=>{ K.blok('ana','uc',[D3([-99,41,71],[-80,37.5,71],[-88,38.6,82],[-88,46,79]),AS],sD).oynat('uc',{t:[2,4,1.5],eks:X,aci:-10,mer:[-88,41,76]}); o.etiket('Kaymış uç parçası',[-87,43,79],'kalkaneus','uc'); o.etiket('Kalkaneokuboid yüz korunmuş',[-97,30,77],'kalkaneus','ana'); }),
    III:ant((K,o)=>{ K.blok('ana','uc',[D3([-100,43,65],[-80,39,65],[-94,27,78],[-90,40,78]),AS],{dalga:.45,ince:1.1,kor:.8}).oynat('uc',{t:[.5,4.5,3],eks:X,aci:-9,mer:[-92,40,72]}); o.etiket('Kalkaneokuboid eklemi içeren büyük parça',[-93,40,79],'kalkaneus','uc'); })}};

  /* ---------- orta ayak: ışınlar metatars ve parmaklarıyla birlikte kayar ---------- */
  const ISIN=i=>AYAKISIN(i), ort=(f,x)=>({odak:[-92,30,118],yon:[0,1,.35],cap:150,...x,kur:o=>f(o)});
  const kaydir=(o,l,t,don)=>o.tasi(l.flatMap(ISIN),t,don), LD=[-9,2.5,-1], MD=[9,1.5,0];
  T['Myerson Lisfranc (TMT) kırıklı çıkıkları (Quénu–Küss / Hardcastle temelli)']={tip:{
    'A – Tam (total) inkongrüans':ort(o=>{ kaydir(o,[1,2,3,4,5],LD); o.etiket('Bütün metatarslar laterale',[-95,38,140],'metatars2'); }),
    'B1 – Kısmi, medial':ort(o=>{ kaydir(o,[1],MD); o.etiket('Birinci metatars mediale',[-73,40,140],'metatars1'); }),
    'B2 – Kısmi, lateral':ort(o=>{ kaydir(o,[2,3,4,5],LD); o.etiket('2–5. metatarslar laterale',[-105,34,140],'metatars3'); o.etiket('Birinci TMT sağlam',[-73,40,140],'metatars1'); }),
    'C1 – Divergent, kısmi':ort(o=>{ kaydir(o,[1],MD); kaydir(o,[2],[-6.5,2.5,-1]); kaydir(o,[3],[-4,3,-1]); o.etiket('Birinci metatars mediale',[-73,40,140],'metatars1'); o.etiket('Lateral ışınların bir kısmı laterale',[-95,36,142],'metatars2'); }),
    'C2 – Divergent, tam':ort(o=>{ kaydir(o,[1],MD); kaydir(o,[2,3,4,5],LD); o.etiket('Birinci metatars mediale',[-73,40,140],'metatars1'); o.etiket('2–5. metatarslar laterale',[-105,34,140],'metatars3'); })}};
  const ON=['orta-ayak/1','orta-ayak/2','orta-ayak/3','metatars','ayak-falanks'], nav=(f,x)=>({odak:[-78,46,98],yon:[.25,.75,.9],cap:78,...x,kur:o=>f(o.kemik('navikuler'),o)}), sN={dalga:.45,ince:1.1,kor:.8};
  T['Sangeorzan naviküler gövde kırıkları']={tip:{
    'Tip 1':nav((K,o)=>{ K.kes('ana',[-78,50.5,95],[.12,1,.12],'dor','pla',sN).oynat('dor',{t:[0,4,1.5],eks:X,aci:-6,mer:[-78,54,95]}); o.etiket('Dorsal parça',[-80,59,95],'navikuler','dor'); }),
    'Tip 2':nav((K,o)=>{ K.kes('ana',...D3([-85,58,95],[-85,58,103],[-66,36,95],[-66,54,96]),'dm','pl',sN).oynat('dm',{t:[5,3,1]}).oynat('pl',{t:[-.5,-.5,0]}); o.tasi(ON,[4,0,0]); o.etiket('Dorsomedial büyük parça',[-68,54,96],'navikuler','dm'); o.etiket('Plantar–lateral parça',[-88,44,93],'navikuler','pl'); }),
    'Tip 3':nav((K,o)=>{ K.parcala('ana','q',[[[-81,48,95],[1,.1,.1]],[[-72,47,95],[1,-.25,.15]],[[-80,49,96],[.15,1,-.2]]],{mer:[-78,44,95],it:3,don:8},sN); o.tasi(ON,[-4,0,-1]); o.etiket('Sagittal düzlemde parçalı',[-78,57,96],'navikuler',K0(K)); })}};
  T['Main–Jowett midtarsal (Chopart) yaralanmaları']={tip:{
    'Medial':nav((K,o)=>{ const t=[9,0,-1]; K.blok('ana','dt',[[[-80,56,90],[0,1,-.35]]],sN).oynat('ana',{t}).oynat('dt',{t:[3,4,-1]}); o.tasi(['orta-ayak','metatars','ayak-falanks'],t); o.etiket('Ön ayak mediale',[-66,48,97],'navikuler','ana'); o.etiket('Naviküler dorsal avülsiyon',[-80,59,90],'navikuler','dt'); },{odak:[-82,40,92],cap:110,yon:[.1,1,.35]}),
    'Longitudinal':nav((K,o)=>{ K.kes('ana',[-76,48,95],[1,.12,.05],'m','l',sN).kes('m',[-66,46,95],[1,-.1,.1],'mm','m',sN).oynat('mm',{t:[4,.5,0]}).oynat('m',{t:[1.2,2,1]}).oynat('l',{t:[-2.5,0,0]}); o.etiket('Aksiyel yükle ayrılmış naviküler',[-77,57,97],'navikuler','m'); }),
    'Lateral':nav((K,o)=>{ const Q=o.kemik('kuboid'), A=o.kemik('kalkaneus'); K.kes('ana',...D3([-61,50,90],[-61,50,100],[-62.5,37,95],[-56,43,93]),'tb','ana',sN).oynat('tb',{t:[.5,-1,-2.5]}).oynat('ana',{t:[-4,0,0]}); Q.kes('ana',[-98,30,88],[.1,.05,1],'on','ez',sK).parcala('ez','q',[[[-99,31,84],[1,.2,.2]],[[-98,30,84],[.2,1,.1]]],{mer:[-96,30,88],it:2.6,don:9,t:[-2,0,1.5]},sN).oynat('on',{t:[-4.5,0,-3.5]}); o.tasi(['orta-ayak/1','orta-ayak/2','orta-ayak/3','metatars','ayak-falanks'],[-4.5,0,-2]); o.etiket('Ezilmiş kuboid (nutcracker)',[-108,38,86],'kuboid',K0(Q)); o.etiket('Naviküler tüberozite avülsiyonu',[-56,44,93],'navikuler','tb'); },{odak:[-84,34,92],cap:112,yon:[-.55,1,.3]}),
    'Plantar':nav((K,o)=>{ const t=[0,-8,1]; K.blok('ana','dt',[[[-80,55,90],[0,1,-.35]]],sN).oynat('ana',{t}).oynat('dt',{t:[0,2,0]}); o.tasi(['orta-ayak','metatars','ayak-falanks'],t); o.etiket('Dorsal kenar avülsiyonu',[-80,59,90],'navikuler','dt'); o.etiket('Ön ayak plantara',[-66,48,97],'navikuler','ana'); },{odak:[-80,38,88],cap:120,yon:[1,.25,.25]}),
    'Ezilme (crush)':nav((K,o)=>{ const Q=o.kemik('kuboid'); K.parcala('ana','q',[[[-81,48,95],[1,.1,.1]],[[-72,47,95],[1,-.25,.3]],[[-80,49,96],[.15,1,-.2]]],{mer:[-78,44,95],it:3.4,don:10},sN); Q.parcala('ana','r',[[[-98,30,91],[.3,.1,1]],[[-98,31,91],[1,.4,-.2]]],{mer:[-94,30,92],it:3,don:9},sK); o.etiket('Parçalı naviküler',[-78,57,96],'navikuler',K0(K)); o.etiket('Parçalı kuboid',[-104,40,90],'kuboid',K0(Q)); },{odak:[-84,40,94],cap:100,yon:[-.05,1,.45]})}};
  /* ---------- Torg: aynı hatta kronikliğe göre genişleme ve skleroz ---------- */
  const TP=[-116,13,117], torg=(f)=>({odak:[-115,14,112],yon:[-.8,.85,.1],cap:50,kur:o=>f(o.kemik('metatars5'),o)}), sG={dalga:.35,ince:.9,kor:2,kanal:1};
  T['Torg beşinci metatars proksimal diyafiz (stres) kırıkları']={tip:{
    'Tip I – Akut':torg((K,o)=>{ K.kes('ana',TP,ME,'on','tab',sG).oynat('on',{t:[-.2,-.1,.5]}); o.etiket('Dar hat, kanal açık',[-118,19,117],'metatars5','tab'); }),
    'Tip II – Gecikmiş kaynama':torg((K,o)=>{ K.kallus(TP,ME,7,1.1).kes('ana',TP,ME,'on','tab',{...sG,kor:3.2}).oynat('on',{t:[-.5,-.3,1.4]}); o.etiket('Genişlemiş hat, periost yeni kemik',[-118,19,117],'metatars5','tab'); }),
    'Tip III – Kaynamama':torg((K,o)=>{ K.kallus(TP,ME,8,1.6).kes('ana',TP,ME,'on','tab',{...sG,skleroz:1}).oynat('on',{t:[-.9,-.5,2.6]}); o.etiket('Geniş hat, kanal sklerozla kapalı',[-118,19,117],'metatars5','tab'); })}};

  const RG='https://pubs.rsna.org/doi/10.1148/rg.2015140156';
  kay({
    'Haraguchi':[['Posterior malleol BT sınıflamaları, derleme',PM+'PMC9532295'],['Haraguchi sınıflaması','https://en.wikipedia.org/wiki/Haraguchi_classification']],
    'Bartoníček–Rammelt posterior malleol kırıkları':[['Posterior malleol BT sınıflamaları, derleme',PM+'PMC10293398'],['Posterior malleol kırıkları, 2022','https://link.springer.com/article/10.1007/s00402-022-04620-0']],
    'Mason–Molloy posterior malleol kırıkları':[['Mason–Molloy sınıflaması ve tedavi algoritması',PM+'PMC6613847'],['Posterior malleol BT sınıflamaları, derleme',PM+'PMC10293398']],
    'AO/OTA malleol kırıkları (44) – 2018':[['Radiopaedia: Weber sınıflaması',RP+'weber-classification']],
    'Rüedi–Allgöwer pilon kırıkları':[['Pilon kırıkları, derleme',PM+'PMC5367607']],
    'Topliss pilon kırık parçaları (BT)':[['Topliss, Jackson ve Atkins 2005, özet','https://boneandjoint.org.uk/article/10.1302/0301-620X.87B5.15982'],['Pilon kırıkları, derleme',PM+'PMC5367607']],
    'AO/OTA distal tibia 43: ana tipler ve morfolojik gruplar':[['AO/OTA 43C kırık hatlarının üç boyutlu haritası','https://dovepress.com/three-dimensional-heat-map-the-otaao-type-43c-pilon-fracture-lines-dis-peer-reviewed-fulltext-article-IJGM']],
    'Hawkins–Canale talus boyun kırıkları':[['Talus kırıkları, RadioGraphics 2015',RG],['Radiopaedia: talus boyun kırığı',RP+'talar-neck-fracture?lang=gb'],['Radiopaedia: tip III, gövdenin posteromediale çıkması','https://radiopaedia.org/cases/talar-neck-fracture-7?lang=gb']],
    'Sneppen talus gövde kırıkları':[['Talus gövde kırıkları, derleme',PM+'PMC9528034'],['Talus kırıkları, RadioGraphics 2015',RG]],
    'Hawkins talus lateral çıkıntı kırıkları (“snowboarder kırığı”)':[['Lateral çıkıntı kırıkları, derleme',PM+'PMC5890124'],['Radiopaedia: lateral talar çıkıntı kırığı',RP+'lateral-talar-process-fracture']],
    'Berndt–Harty talus osteokondral lezyonları':[['Talus kırıkları, RadioGraphics 2015',RG]],
    'Sanders kalkaneus kırıkları':[['Radiopaedia: Sanders BT sınıflaması',RP+'sanders-ct-classification-of-calcaneal-fracture-2'],['Kalkaneus kırıkları, derleme',PM+'PMC6370083']],
    'Essex–Lopresti kalkaneus kırıkları':[['Kalkaneus kırıkları, derleme',PM+'PMC6370083'],['Dil tipi kırığın üç boyutlu BT anatomisi','https://pubmed.ncbi.nlm.nih.gov/29401091/'],['AO Surgery Reference: kaymış gövde kırıkları',AO+'calcaneous/displaced-body-fractures/definition']],
    'Beavis–Lee kalkaneal tüber avülsiyon kırıkları':[['Lee ve ark. 2012: tüber avülsiyon sınıflaması',PM+'PMC3360186'],['Radiopaedia: kalkaneal tüber avülsiyonu',RP+'1042']],
    'Degan kalkaneus anterior çıkıntı kırıkları':[['Degan sınıflaması ve modifikasyonu, 2022',PM+'PMC9615330']],
    'Myerson Lisfranc (TMT) kırıklı çıkıkları (Quénu–Küss / Hardcastle temelli)':[['Lisfranc yaralanmaları, derleme',PM+'PMC2551727'],['Lisfranc yaralanmaları, RadioGraphics 2014','https://pubs.rsna.org/radiographics/doi/full/10.1148/rg.342125215']],
    'Sangeorzan naviküler gövde kırıkları':[['StatPearls: naviküler kırıklar','https://ncbi.nlm.nih.gov/books/NBK542221'],['Radiopaedia: naviküler kırık',RP+'navicular-fracture-1?lang=us']],
    'Main–Jowett midtarsal (Chopart) yaralanmaları':[['Chopart yaralanmaları, derleme 2023',PM+'PMC10774188']],
    'Torg beşinci metatars proksimal diyafiz (stres) kırıkları':[['Radiopaedia: Torg sınıflaması',RP+'torgs-classification-for-proximal-5th-metatarsal-fractures'],['StatPearls: beşinci metatars kırıkları',NC+'NBK544369/']]
  });
})();
