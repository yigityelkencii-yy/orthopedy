/* Tipe özgü kırıklar: el bileği ve el. Ölçüler sağ taraf, milimetre (bkz. js/tip-kirik.js). */
'use strict';
(()=>{
  const {X,D3,RP,PM,UW,AO,NC,cerceve,gomuk,BEDEN,kay}=TIPY, T=TIPLER;
  const ELI=['skafoid','karpal','metakarp','el-falanks'], M={dalga:.6,kor:1.6,ince:1.3}, E={dalga:.4,kor:.9,ince:1};

  /* ---------- distal radius ---------- */
  /* yan: el bileğine radialden; uc: el gizlenir, eklem yüzü distal ve volardan görünür */
  const yan=(f,x)=>({odak:[-262,824,108],yon:[-1,.04,.1],cap:104,gizle:BEDEN,karsi:1,...x,kur:o=>f(o.kemik('radius'),o)}), uc=(f,x)=>({odak:[-257,830,110],yon:[-.12,-.62,1],cap:66,gizle:ELI,...x,kur:o=>f(o.kemik('radius'),o)});
  const el=(o,h)=>o.tasi(ELI,h.t,h), yr=(K,s)=>K.kes('ana',[-262,841,105],[.08,1,.05],'saft','dis',s||M);      // eklem yüzünün yaklaşık 2 cm proksimali
  const SAG=D3([-262,822,102],[-262,822,122],[-264,846,108],[-275,826,110]);                                       // skafoid ve lunat fossaları arası; normal radiale
  const KOR=D3([-246,822,112],[-262,821,112],[-256,846,105],[-254,823,102]);                                       // lunat fossa: dorsal ve volar yarı; normal dorsale
  const COL={t:[-2.5,2.5,-4.5],eks:X,aci:20,mer:[-262,843,98]}, SMI={t:[-1.5,2,4.5],eks:X,aci:-20,mer:[-262,839,115]}, AZ={t:[-1.2,-.6,-1.6],eks:X,aci:7,mer:[-262,843,98]};
  const vBar=D3([-247,823,112.5],[-279,819,113.5],[-264,846,110.5],[-264,828,121]), dBar=D3([-249,820,106],[-279,818,107.5],[-264,841,98.5],[-264,824,98]), VB={t:[0,4.5,5.5],eks:X,aci:-7,mer:[-264,835,113]}, DB={t:[0,4,-5.5],eks:X,aci:8,mer:[-264,832,101]};
  const STI=D3([-262.5,819.5,102],[-262.5,822,121],[-280,842,110],[-278,824,112]);
  const us=(o,t)=>{ o.kemik('ulna').kes('ana',[-237,820.8,108],[-.25,1,0],'ana','us',{dalga:.3,kor:.8,ince:.9}).oynat('us',{t:t||[-1,-2.6,-.8]}); o.etiket('Ulnar stiloid',[-236.5,817,108],'ulna','us'); };
  const barton=(v)=>yan((K,o)=>{ const h=v?VB:DB; K.kes('ana',...(v?vBar:dBar),'kn','ana',E).oynat('kn',h); el(o,h); o.etiket(v?'Volar kenar parçası, karpusla birlikte':'Dorsal kenar parçası, karpusla birlikte',v?[-268,828,120]:[-268,826,98.5],'radius','kn'); });
  const bukulme=v=>yan((K,o)=>{ const h=v?SMI:COL; yr(K).oynat('dis',h); el(o,h); o.etiket(v?'Volare açılanmış distal parça':'Dorsale açılanmış distal parça',v?[-272,826,120]:[-272,828,100],'radius','dis'); });
  const stiloid=uc((K,o)=>{ K.kes('ana',...STI,'st','ana',E).oynat('st',{t:[-3,1,-.4]}); o.etiket('Radial stiloid, eklem içi',[-276,822,113],'radius','st'); });
  /* metafizde çok parçalı ara bölge */
  const ufak=(K,it)=>K.kes('ana',[-262,849,103],[.05,1,-.12],'saft','alt',M).kes('alt',[-262,836,107],[.08,1,.2],'ara','dis',M).parcala('ara','q',[[[-263,842,105],[1,.4,.2]],[[-262,842,105],[.2,.35,1]]],{mer:[-262,842,105],it:it||3,don:10},M);
  const dort=K=>K.kes('dis',...SAG,'st','lu',E).kes('lu',...KOR,'dm','vm',E);
  const RK='Radiokarpal ekleme uzanım', DR='Sigmoid çentiğe (DRUE) uzanım';

  const fry=(k,u)=>uc((K,o)=>{
    if(k==='dr'){ K.kes('ana',...D3([-279,847,100],[-279,847,120],[-247.5,827,110],[-252,846,108]),'saft','dis',M).oynat('dis',{t:[-1.8,-1.6,-1.2]}); o.etiket(DR,[-249.5,824.5,114],'radius','dis'); }
    else { yr(K); if(!k){ K.oynat('dis',AZ); o.etiket('Eklem yüzü sağlam',[-264,822,121],'radius','dis'); } else if(k==='rk'){ K.kes('dis',...SAG,'st','lu',E).oynat('st',{t:[-2.2,-1,-.8]}).oynat('lu',{t:[0,-.6,-1.8]}); o.etiket(RK,[-262.5,823,121],'radius','st'); }
      else { dort(K).oynat('st',{t:[-2.2,-1,-.8]}).oynat('dm',{t:[.6,-.6,-3.4]}).oynat('vm',{t:[.4,-.9,1.2]}); o.etiket('Radiokarpal eklem',[-262.5,823,121],'radius','st'); o.etiket('DRUE',[-248.5,826,112],'radius','vm'); } }
    if(u) us(o); });
  T['Frykman distal radius kırıkları']={tip:{I:fry(0),II:fry(0,1),III:fry('rk'),IV:fry('rk',1),V:fry('dr'),VI:fry('dr',1),VII:fry('iki'),VIII:fry('iki',1)}};

  T['Fernández distal radius kırıkları']={tip:{
    I:{alt:[{ad:'Dorsale kayan (Colles)',...bukulme(0)},{ad:'Volare kayan (Smith)',...bukulme(1)}]},
    II:{alt:[{ad:'Volar Barton',...barton(1)},{ad:'Dorsal Barton',...barton(0)},{ad:'Radial stiloid',...stiloid}]},
    III:uc((K,o)=>{ yr(K).kes('dis',...SAG,'st','lu',E); gomuk(K,'lu','dp',[-255.5,822,110],4.4,4.6,{h:8}); gomuk(K,'st','ds',[-269,820,111],4.2,2.8,{h:8}); K.oynat('st',{t:[-1.6,.6,0]}).oynat('lu',{t:[1,.8,-.8]}); o.etiket('Eklem yüzünde impaksiyon',[-255.5,822.5,111],'radius','dp'); }),
    IV:yan((K,o)=>{ const h={t:[.6,2.5,-9.5],eks:X,aci:10,mer:[-260,815,112]}; K.kes('ana',[-276.6,820,113],[-1,-.45,0],'st','ana',E).oynat('st',h); us(o,[-1,.6,-7]); el(o,h); o.etiket('Radial stiloid avulsiyonu, karpusla birlikte',[-279,819,113],'radius','st'); }),
    V:uc((K,o)=>{ ufak(K,4.6); dort(K).oynat('st',{t:[-4.4,1.5,1],eks:[0,0,1],aci:-9,mer:[-272,830,111]}).oynat('dm',{t:[2,2.5,-5.5],eks:X,aci:12,mer:[-255,830,103]}).oynat('vm',{t:[2.4,-.5,4.4],eks:X,aci:-12,mer:[-255,830,117]}).oynat('saft',{t:[1.5,-4.5,2.5]}); us(o,[1.6,-3,-1.6]); o.etiket('Eklem yüzü ve metafiz birlikte parçalı',[-272,826,119],'radius','st'); },{cap:80,odak:[-257,834,110]})}};

  const kaymamis=uc((K,o)=>{ yr(K).oynat('dis',{t:[0,-.6,.1]}); o.etiket('Eklem dışı, kayma yok',[-266,838,113],'radius','dis'); });
  const icKaymamis=uc((K,o)=>{ yr(K).kes('dis',...SAG,'st','lu',E).oynat('st',{t:[-.45,-.6,0]}).oynat('lu',{t:[.25,-.6,0]}); o.etiket('Eklem içi hat, basamak yok',[-262.5,823,121],'radius','st'); });
  const icKaymis=uc((K,o)=>{ yr(K).kes('dis',...SAG,'st','lu',E).oynat('st',{t:[-2.8,-.4,.6]}).oynat('lu',{t:[.6,3,-3.4],eks:X,aci:8,mer:[-255,832,104]}); o.etiket('Eklem yüzünde basamak ve açıklık',[-262.5,823,121],'radius','st'); });
  T['Cooney Universal distal radius kırıkları']={tip:{I:kaymamis,II:bukulme(0),III:icKaymamis,IV:icKaymis}};
  T['Gartland–Werley distal radius kırıkları (Solgaard modifikasyonu)']={tip:{I:bukulme(0),II:icKaymamis,III:icKaymis,IV:kaymamis}};

  const mel=(f,x)=>uc((K,o)=>{ dort(yr(K)); f(K,o); },{yon:[-.1,-1,.6],...x}), MED='Medial kompleks (dorsal ve palmar medial parçalar)';
  T['Melone distal radius eklem içi kırıkları']={tip:{
    I:mel((K,o)=>{ K.oynat('st',{t:[-.6,-.6,0]}).oynat('dm',{t:[.4,-.5,-.6]}).oynat('vm',{t:[.4,-.6,.5]}); o.etiket('Dört ana parça, belirgin kayma yok',[-262.5,823,121],'radius','st'); }),
    II:mel((K,o)=>{ K.oynat('st',{t:[-1.4,-.4,-.4]}).oynat('dm',{t:[.6,3.4,-3.6]}).oynat('vm',{t:[.6,3.4,-3.1]}); o.etiket(MED,[-254,825,121],'radius','vm'); }),
    IIB:{alt:[{ad:'Dorsale kayan',...mel((K,o)=>{ const h={t:[.8,4.4,-6.6],eks:X,aci:14,mer:[-255,830,108]}; K.oynat('st',{t:[-1.6,-.4,-.6]}).oynat('dm',h).oynat('vm',h); o.etiket(MED,[-254,825,121],'radius','vm'); })},
      {ad:'Volare kayan',...mel((K,o)=>{ const h={t:[.8,4.2,6],eks:X,aci:-14,mer:[-255,830,108]}; K.oynat('st',{t:[-1.6,-.4,.6]}).oynat('dm',h).oynat('vm',h); o.etiket(MED,[-254,825,121],'radius','vm'); })}]},
    III:mel((K,o)=>{ K.blok('saft','sp',[D3([-270,842,108.4],[-250,842,108.4],[-260,864,105],[-260,848,116]),[[-252.6,848,110],[-1,-.14,0]],[[-269,848,110],[1,-.14,0]]],M).oynat('sp',{t:[-.5,-2,6.5],eks:X,aci:-24,mer:[-260,846,111]}).oynat('st',{t:[-1.6,-.4,-.4]}).oynat('dm',{t:[.6,3,-3.4]}).oynat('vm',{t:[.6,3,-2.6]}); o.etiket('Şafttan kopan volar sivri parça (spike)',[-260,850,111],'radius','sp'); },{odak:[-257,836,110],yon:[-.55,-.4,1],cap:76}),
    IV:mel((K,o)=>{ K.oynat('st',{t:[-2.6,-.4,0]}).oynat('dm',{t:[1,2.6,-7],eks:X,aci:22,mer:[-255,830,103]}).oynat('vm',{t:[1.6,1.6,6.4],eks:X,aci:-32,mer:[-255,830,117]}); o.etiket('Dorsal medial parça',[-256,822,101],'radius','dm'); o.etiket('Palmar medial parça',[-254,825,121],'radius','vm'); },{cap:74}),
    V:uc((K,o)=>{ ufak(K,4.4); dort(K); gomuk(K,'st','ds',[-270,820,111],3.8,3.6,{h:7}); K.oynat('st',{t:[-4,1,1],eks:[0,0,1],aci:-9,mer:[-272,830,111]}).oynat('dm',{t:[2,2.4,-6],eks:X,aci:16,mer:[-255,830,103]}).oynat('vm',{t:[2.4,.4,5],eks:X,aci:-18,mer:[-255,830,117]}).oynat('saft',{t:[1.5,-4.5,2.5]}); o.etiket('Eklem ve metafizde yaygın parçalanma',[-272,826,119],'radius','st'); },{cap:80,odak:[-257,834,110]})}};

  T['Distal radius AO/OTA: sürüm ayrımı ve modifiye AO kaydı']={tip:{
    '2R3A1':uc((K,o)=>{ K.kes('ana',[-277.4,820,113],[-1,-.4,0],'st','ana',E).oynat('st',{t:[-2.8,-1.6,0]}); o.etiket('Stiloid ucu, eklem dışı',[-279.6,820,113],'radius','st'); }),
    '2R3A2':bukulme(0),
    '2R3A3':yan((K,o)=>{ const h={t:[-2,4,-4],eks:X,aci:15,mer:[-262,840,100]}; ufak(K,3).oynat('dis',h); el(o,h); o.etiket('Metafizde parçalanma',[-272,842,104],'radius',K.parcalar[2]); }),
    '2R3B1':{alt:[{ad:'Radial (skafoid fossa)',...stiloid},{ad:'Ulnar (lunat fossa)',...uc((K,o)=>{ K.kes('ana',...D3([-261,820,102],[-261,822.5,121],[-249,843,108],[-252,826,110]),'lu','ana',E).oynat('lu',{t:[1.8,2.6,0]}); o.etiket('Lunat fossa parçası',[-254,825,121],'radius','lu'); })}]},
    '2R3B2':barton(0),'2R3B3':barton(1),
    '2R3C1':icKaymis,
    '2R3C2':uc((K,o)=>{ ufak(K,3.2).kes('dis',...SAG,'st','lu',E).oynat('st',{t:[-2.6,1,.6]}).oynat('lu',{t:[1,2.4,-1.4]}).oynat('saft',{t:[0,-2,1]}); o.etiket('Eklemde tek basit hat',[-262.5,823,121],'radius','st'); o.etiket('Metafizde parçalanma',[-268,842,112],'radius',K.parcalar[3]||K.parcalar[0]); },{cap:72,odak:[-257,834,110]}),
    '2R3C3':uc((K,o)=>{ ufak(K,3.4); dort(K); gomuk(K,'st','ds',[-270,820,111],3.8,3.4,{h:7}); K.oynat('st',{t:[-3,1,.8]}).oynat('dm',{t:[1.4,2.6,-3.6]}).oynat('vm',{t:[1.6,1.2,3]}).oynat('saft',{t:[0,-2.4,1]}); o.etiket('Eklem yüzü çok parçalı',[-262.5,823,121],'radius','st'); },{cap:74,odak:[-257,834,110]})}};

  T['Thomas Smith kırıkları (volar açılanmış distal radius)']={tip:{
    'Tip I':bukulme(1),'Tip II':barton(1),
    'Tip III':yan((K,o)=>{ const h={t:[0,5,5.5],eks:X,aci:-9,mer:[-264,836,110]}; K.kes('ana',...D3([-248,827,99],[-280,827,102],[-264,851,110],[-264,822,116]),'dis','ana',M).oynat('dis',h); el(o,h); o.etiket('Eklem dışı oblik hat',[-272,832,116],'radius','dis'); })}};

  /* ---------- distal ulna ---------- */
  const biy=(f,x)=>({odak:[-243,831,108],yon:[.3,-.05,-1],cap:62,...x,kur:o=>{ yr(o.kemik('radius')).oynat('dis',{t:[0,-.6,0]}); f(o.kemik('ulna'),o); }}), BY=[-236,839,107], BN=[.19,.94,-.28], bT={t:[-1.8,.6,-1.8]}, uE={dalga:.5,kor:1.2,ince:1.1};
  T['Biyani distal ulna kırıkları (distal radius kırığına eşlik eden)']={tip:{
    'Tip 1':biy((U,o)=>{ U.kes('ana',BY,BN,'saft','bas',uE).oynat('bas',bT); o.etiket('Ulna boynu, basit hat',[-234,838,111],'ulna','bas'); }),
    'Tip 2':biy((U,o)=>{ U.kes('ana',BY,BN,'saft','bas',uE).kes('bas',...D3([-241,821,100],[-241,821,118],[-229.5,836,108],[-234,822,108]),'us','bas',uE).oynat('bas',bT).oynat('us',{t:[1.2,-2,0]}); o.etiket('Stiloid ve metafiz parçası',[-233,824,110],'ulna','us'); }),
    'Tip 3':biy((U,o)=>{ U.kes('ana',BY,BN,'saft','bas',uE).kes('bas',[-237,820.8,108],[-.25,1,0],'bas','us',{dalga:.3,kor:.8,ince:.9}).oynat('bas',bT).oynat('us',{t:[-2,-2.6,-2.2]}); o.etiket('Ulna boynu',[-234,838,111],'ulna','bas'); o.etiket('Stiloid tabanı',[-236.5,817,108],'ulna','us'); }),
    'Tip 4':biy((U,o)=>{ U.kes('ana',[-234.5,846,105],BN,'saft','alt',uE).kes('alt',[-237.5,832,109],BN,'ara','bas',uE).parcala('ara','q',[[[-236,839,107],[1,.35,.3]],[[-236,839,107],[-.3,.4,1]]],{mer:[-236,839,107],it:1.9,don:10},uE).oynat('bas',{t:[-1.4,2.2,-1.4]}); o.etiket('Parçalı ulna boynu',[-233,839,111],'ulna',U.parcalar[0]); })}};
  const hau=(y,t,ad)=>({odak:[-240,825,108],yon:[.4,-.12,-1],cap:44,kur:o=>{ o.kemik('ulna').kes('ana',[-237,y,108],[-.2,1,0],'ana','us',{dalga:.15,kor:.8,ince:.8,skleroz:1}).oynat('us',{t}); o.etiket(ad,[-236.5,816.6,108],'ulna','us'); }});
  T['Hauck ulnar stiloid kaynamaması']={tip:{'Tip 1':hau(818,[-.2,-1.3,0],'Stiloid ucu, kenarları sklerotik'),'Tip 2':hau(821,[-1.6,-2.6,-1],'Stiloid tabanı, kenarları sklerotik')}};

  /* ---------- skafoid: a proksimalden distale, T konveks (radius) yüze, N dorsale ---------- */
  const SK=cerceve([-262,815,115],[-.86,-.2,.47],[.1,.9,.4]), sE={dalga:.25,kor:.7,ince:.7}, sS={...sE,skleroz:1};
  const OK2=['distal-radius','radius-saft','distal-ulna','ulna-saft'], skf=(f,x)=>({odak:[-262,814.5,115],yon:[-.2,-.05,-1],cap:38,soluk:['karpal','metakarp',...OK2],...x,kur:o=>f(o.kemik('skafoid'),o)}), VOLAR={yon:[-.55,-.3,1]};
  const bel=(K,s)=>K.kes('ana',SK.p(0,0,-.3),SK.y(-.1,.1,1),'dis','prox',s||sE);
  const tub=skf((K,o)=>{ K.kes('ana',SK.p(1,-1,8.2),SK.y(.35,-.35,1),'tb','ana',sE).oynat('tb',{t:SK.y(.7,-1.1,1.9)}); o.etiket('Skafoid tüberkülü',SK.p(1.5,-2,11.5),'skafoid','tb'); },VOLAR);
  const pk=skf((K,o)=>{ K.kes('ana',SK.p(0,0,-7),SK.y(-.05,.1,1),'ana','pk',sE).oynat('pk',{t:SK.y(0,.2,-1)}); o.etiket('Proksimal kutup',SK.p(0,-1,-11.5),'skafoid','pk'); });
  const belK=skf((K,o)=>{ bel(K).oynat('dis',{t:SK.y(-.6,-.6,1.2),eks:X,aci:-7,mer:SK.p(0,0,0)}); o.etiket('Bel, tam hat',SK.p(4,4,.6),'skafoid','dis'); });
  T['Herbert (Herbert–Fisher) skafoid kırıkları']={tip:{
    A1:tub,
    A2:skf((K,o)=>{ K.yarik('ana',SK.p(-1.6,0,-.3),SK.y(-.1,.1,1),SK.y(1,.35,0),9,{dalga:.2,kor:.7,ince:.7}); o.etiket('Bel, hat karşı kortekse ulaşmıyor',SK.p(4.5,4,-.3),'skafoid','ana'); }),
    B1:skf((K,o)=>{ K.kes('ana',SK.p(0,0,4.2),SK.y(.75,0,1),'dis','prox',sE).oynat('dis',{t:SK.y(.2,-.4,1.3)}); o.etiket('Distal oblik hat',SK.p(3.6,3.6,3),'skafoid','dis'); }),
    B2:belK,B3:pk,
    B4:skf((K,o)=>{ const h=[.4,.8,-9.8]; bel(K).oynat('dis',{t:h}); o.tasi(['karpal/0','karpal/2','karpal/3','karpal/4','karpal/5','karpal/6','metakarp','el-falanks'],h); o.etiket('Proksimal parça lunatla yerinde',SK.p(0,-2,-9),'skafoid','prox'); o.etiket('Distal parça dorsale kaymış',SK.p(2,3,6),'skafoid','dis'); },{soluk:[...OK2,'karpal/0','karpal/2','karpal/3','karpal/4','karpal/6','metakarp','el-falanks'],odak:[-258,812,111],yon:[-1,.1,.1],cap:64,gizle:BEDEN,karsi:1}),
    B5:skf((K,o)=>{ K.kes('ana',SK.p(0,0,3.6),SK.y(.15,0,1),'dis','alt',sE).kes('alt',SK.p(0,0,-3.6),SK.y(-.15,.1,1),'ara','prox',sE).parcala('ara','q',[[SK.p(0,.5,0),SK.y(1,.2,.35)],[SK.p(0,.5,0),SK.y(-.2,1,-.3)]],{mer:SK.p(0,.5,0),it:1.5,don:10},sE).oynat('dis',{t:SK.y(0,-.4,.9)}).oynat('prox',{t:SK.y(0,0,-.7)}); o.etiket('Çok parçalı bel',SK.p(4,4,0),'skafoid',K.parcalar[0]); }),
    C:skf((K,o)=>{ bel(K,{...sE,dalga:.4}).oynat('dis',{t:SK.y(0,0,1)}); o.etiket('Kaynaması gecikmiş, hat açık',SK.p(4,4,.6),'skafoid','dis'); }),
    D1:skf((K,o)=>{ bel(K,sS).oynat('dis',{t:SK.y(0,0,1)}); o.etiket('Fibröz kaynamama, dizilim korunmuş',SK.p(4,4,.6),'skafoid','dis'); }),
    D2:skf((K,o)=>{ bel(K,{...sS,dalga:.1}).oynat('dis',{t:SK.y(-.8,-1.2,2.4),eks:X,aci:-16,mer:SK.p(0,0,0)}); o.etiket('Sklerotik uçlar, psödoartroz',SK.p(4,4,.6),'skafoid','dis'); })}};
  const rus=(n,ad)=>skf((K,o)=>{ const N=SK.y(...n); K.kes('ana',SK.p(0,0,0),N,'dis','prox',sE).oynat('dis',{t:N.map(v=>v/Math.hypot(...N)*.95)}); o.etiket(ad,SK.p(n[0]?-3.2*n[0]:4,4,n[0]?3.4:.6),'skafoid','dis'); });
  T['Russe skafoid kırık hattı yönü']={tip:{'Horizontal oblik':rus([-1,0,1],'Horizontal oblik'),'Transvers':rus([0,0,1],'Uzun eksene dik'),'Vertikal oblik':rus([1,0,1],'Vertikal oblik')}};
  T['Mayo skafoid kırık lokalizasyonu']={tip:{'Tüberkül':tub,
    'Distal eklem yüzü':skf((K,o)=>{ K.kes('ana',SK.p(-3,0,8),SK.y(-.9,0,.5),'de','ana',sE).oynat('de',{t:SK.y(-1.2,0,.6)}); o.etiket('Distal eklem yüzü parçası',SK.p(-5.4,0,8.4),'skafoid','de'); }),
    'Distal üçte bir':skf((K,o)=>{ K.kes('ana',SK.p(0,0,5.4),SK.y(.1,0,1),'dis','prox',sE).oynat('dis',{t:SK.y(0,0,1)}); o.etiket('Distal üçte bir',SK.p(3,3.4,8),'skafoid','dis'); }),
    'Bel (orta üçte bir)':belK,'Proksimal kutup':pk}};

  /* ---------- perilunat: lunat dışındaki karpus, el ile birlikte ---------- */
  const DS=['karpal/0','karpal/4','karpal/5','karpal/6','metakarp','el-falanks'], UQ=['karpal/2','karpal/3'], PLT=[.4,.8,-9.8];
  const pln=(f,x)=>({odak:[-250,814,112],yon:[1,.05,.12],cap:84,soluk:['distal-ulna','ulna-saft','karpal/0','karpal/2','karpal/3','karpal/4','karpal/6','skafoid','metakarp/0','metakarp/1','metakarp/3','metakarp/4','el-falanks'],gizle:BEDEN,karsi:1,...x,kur:f}), SLA={eks:X,aci:-10,mer:[-262,815,115]};
  const lunat=(o,a,t)=>o.tasi(['karpal/1'],t,{eks:X,aci:-a,mer:[-246,813.5,116]});
  T['Mayfield progresif perilunar instabilite']={tip:{
    I:pln(o=>{ o.tasi(['skafoid'],[-4.2,0,.6],SLA); o.etiket('Skafolunat ayrışma',[-253,814,111],'karpal/1'); },{yon:[-.1,-.02,-1],cap:64,soluk:[]}),
    II:pln(o=>{ o.tasi(['skafoid',...DS],PLT); o.etiket('Kapitatum dorsale kaymış',[-254,808,107],'karpal/5'); o.etiket('Lunat radiusla hizada',[-246,814,123],'karpal/1'); }),
    III:pln(o=>{ o.tasi(['skafoid',...DS,...UQ],PLT); o.etiket('Trikuetrum da ayrılmış',[-237,810,108],'karpal/2'); o.etiket('Lunat radiusla hizada',[-246,814,123],'karpal/1'); }),
    IV:pln(o=>{ lunat(o,80,[0,1.5,14]); o.tasi(['skafoid',...DS,...UQ],[0,5,-2]); o.etiket('Volare çıkmış lunat',[-246,810,121],'karpal/1'); o.etiket('Kapitatum radiusla hizada',[-254,808,107],'karpal/5'); })}};
  T['Herzberg perilunat çıkıkları (radyolojik)']={tip:{
    'Evre I':T['Mayfield progresif perilunar instabilite'].tip.III,
    'Evre IIA':pln(o=>{ lunat(o,60,[0,0,11]); o.tasi(['skafoid',...DS,...UQ],[0,4,-2.5]); o.etiket('Lunat volarde, 90° altında dönük',[-246,810,121],'karpal/1'); }),
    'Evre IIB':pln(o=>{ lunat(o,125,[0,5,17]); o.tasi(['skafoid',...DS,...UQ],[0,5,-2]); o.etiket('Lunat volarde, 90° üstünde dönük',[-246,810,121],'karpal/1'); })}};

  /* ---------- birinci metakarp tabanı: a distale, T radiale, N dorsale ---------- */
  const MK=cerceve([-279.5,802,126.5],[-.63,-.63,.45],[.318,.318,.89]), PAR=['el-falanks/0','el-falanks/9'], mE={dalga:.4,kor:1,ince:1};
  const mk1=(f,x)=>({odak:[-284,798,129],yon:[.25,-.15,1],cap:60,...x,kur:o=>f(o.kemik('metakarp1'),o)}), mg=(K,o,ad,h)=>{ K.oynat(ad,h); o.tasi(PAR,h.t,h); };
  const ben=D3(MK.p(6,-4.5,-3),MK.p(-6,2,-3),MK.p(-1,-3.8,8),MK.p(-2,-5.5,-1)), benK=D3(MK.p(4,-6.2,-2),MK.p(-6,-2.2,-3),MK.p(-2,-5.2,4),MK.p(-3,-6,-1));
  T['Gedda Bennett kırığı ve Rolando kırığı']={tip:{
    'Gedda 1':mk1((K,o)=>{ K.kes('ana',...ben,'vu','saft',mE); mg(K,o,'saft',{t:MK.y(1,4,-2.4),eks:MK.N,aci:-9,mer:MK.p(0,0,0)}); o.etiket('Volar-ulnar parça yerinde',MK.p(-1,-6.4,-1),'metakarp1','vu'); o.etiket('Şaft dorsale ve proksimale kaymış',MK.p(2,5,6),'metakarp1','saft'); }),
    'Gedda 2':mk1((K,o)=>{ K.kes('ana',...ben,'vu','saft',mE).oynat('vu',{t:MK.y(.2,.5,2.6),eks:MK.T,aci:5,mer:MK.p(0,-3,2)}); o.etiket('Gömülmüş parça; subluksasyon yok',MK.p(-1,-6.4,-1),'metakarp1','vu'); }),
    'Gedda 3':mk1((K,o)=>{ K.kes('ana',...benK,'vu','saft',mE); mg(K,o,'saft',{t:MK.y(1.6,7.5,-4),eks:MK.N,aci:-10,mer:MK.p(0,0,0)}); o.etiket('Küçük avulsiyon parçası',MK.p(-3,-6.2,-1),'metakarp1','vu'); o.etiket('Metakarp çıkık',MK.p(2,5,6),'metakarp1','saft'); }),
    'Rolando':mk1((K,o)=>{ K.kes('ana',MK.p(0,0,6.5),MK.a,'saft','tb',mE).kes('tb',MK.p(0,-.6,0),MK.y(.1,1,0),'dr','vl',mE).oynat('dr',{t:MK.y(.6,2.4,-.4),eks:MK.T,aci:-9,mer:MK.p(0,3,3)}).oynat('vl',{t:MK.y(-.6,-2,-.2),eks:MK.T,aci:9,mer:MK.p(0,-3,3)}); mg(K,o,'saft',{t:MK.y(.4,.6,-2.8),eks:MK.T,aci:6,mer:MK.p(0,0,8)}); o.etiket('Volar parça',MK.p(-1,-6.4,0),'metakarp1','vl'); o.etiket('Dorsal parça',MK.p(1,6.6,1),'metakarp1','dr'); }),
    'Ekstraartiküler':{alt:[{ad:'Transvers',...mk1((K,o)=>{ K.kes('ana',MK.p(-1,1,8.5),MK.a,'saft','tb',mE); mg(K,o,'saft',{t:MK.y(0,.6,.2),eks:MK.T,aci:26,mer:MK.p(-1,-3,8.5)}); o.etiket('Eklem dışı transvers hat',MK.p(0,6,8),'metakarp1','tb'); })},
      {ad:'Oblik (Winterstein)',...mk1((K,o)=>{ K.kes('ana',MK.p(-1,1,9),MK.y(-.5,-.5,.72),'saft','tb',mE); mg(K,o,'saft',{t:MK.y(-.4,.2,-1),eks:MK.T,aci:20,mer:MK.p(-1,-3,6)}); o.etiket('Eklem dışı oblik hat',MK.p(0,6,10),'metakarp1','tb'); })}]}}};
  const BP=cerceve([-306,775,145],[-.32,-.87,.38],[.32,.32,.89]);
  T['Stener lezyonu (başparmak MKF ulnar kollateral bağ)']={tip:{'Kemik avülsiyon':{odak:[-305,775,143],yon:[.75,.05,-1],cap:46,soluk:['karpal','metakarp/1','metakarp/2','metakarp/3','metakarp/4',...[1,2,3,4,5,6,7,8,10,11,12,13].map(i=>'el-falanks/'+i)],gizle:BEDEN,karsi:1,kur:o=>{ o.kemik('elprok1').kes('ana',...D3(BP.p(-3.2,-6,-2),BP.p(-3.6,5,-2),BP.p(-6.6,0,6),BP.p(-6.5,-1,0)),'av','ana',{dalga:.3,kor:.7,ince:.7}).oynat('av',{t:BP.y(-2.4,-.3,-2.2),eks:BP.N,aci:14,mer:BP.p(-5.5,0,1)}); o.etiket('Proksimal falanks tabanı, ulnar avulsiyon',BP.p(-6.4,0,1),'elprok1','av'); }}}};

  /* ---------- işaret parmağı: her kemikte a distale, T radiale, N dorsale ---------- */
  const DF=cerceve([-306.5,683.5,168.5],[-.17,-.54,.82],[-.95,.31,0]), OF=cerceve([-300.5,698,151],[-.27,-.68,.68],[-.95,.31,0]), PF=cerceve([-298.5,701,149],[-.2,-.8,.56],[-.95,.28,0]);
  const DIGER=['el-falanks/2','el-falanks/3','el-falanks/4','el-falanks/6','el-falanks/7','el-falanks/8','el-falanks/11','el-falanks/12','el-falanks/13'], fE={dalga:.2,kor:.6,ince:.6};
  /* mallet: dorsal taban parçası ekstansörde kalır, falanks düşer. o: eklem yüzünün oranı */
  const DIF=DF.p(0,0,-3.6), mal=(oran,dus,sub,ad,f)=>({odak:[-306,683,169],yon:[-1,.12,.12],cap:31,soluk:DIGER,gizle:BEDEN,karsi:1,kur:o=>{ const K=o.kemik('eldist2'); if(f) f(K,o); else { const v=3.2-6*oran; K.kes('ana',...D3(DF.p(-6,v,-1.4),DF.p(6,v,-1.4),DF.p(0,2.9,1.4+5.4*oran),DF.p(0,4,-1)),'dp','ana',fE).oynat('dp',{t:DF.y(0,.7,-1.1),eks:DF.T,aci:-8,mer:DF.p(0,3,0)}); o.etiket(ad,DF.p(2,3.2,0),'eldist2','dp'); }
    K.oynat('ana',{t:DF.y(0,-sub,-sub*.25),eks:DF.T,aci:dus,mer:DIF}); if(sub) o.etiket('Volare subluksasyon',DF.p(2,-2,6),'eldist2','ana'); }});
  const fizi=mal(0,24,0,'',(K,o)=>{ K.fiz(DF.p(0,0,2.6),DF.a,.45).kes('ana',DF.p(0,0,2.9),DF.y(0,-.05,1),'ana','ep',fE); K.oynat('ep',{t:[0,0,0]}); o.etiket('Epifiz ekstansör tendonda kalır',DF.p(3,2.6,.4),'eldist2','ep'); });
  T['Wehbé–Schneider kemik mallet kırıkları']={tip:{'Tip I':mal(.3,18,0,'Dorsal taban parçası'),'Tip II':mal(.45,20,2.6,'Dorsal taban parçası'),'Tip III':fizi,'Alt tip A':mal(.24,18,0,'Eklem yüzünün 1/3’ünden az'),'Alt tip B':mal(.5,18,0,'Eklem yüzünün 1/3–2/3’ü'),'Alt tip C':mal(.76,18,0,'Eklem yüzünün 2/3’ünden çok')}};
  T['Doyle mallet parmak sınıflaması']={tip:{I:mal(.1,26,0,'Küçük dorsal avulsiyon (her olguda bulunmaz)'),IVA:fizi,IVB:mal(.35,20,0,'Eklem yüzünün %20–50’si'),IVC:mal(.62,18,2.6,'Eklem yüzünün %50’sinden çok')}};
  /* PIF dorsal kırıklı çıkık: volar taban parçası volar plakla kalır */
  const pif=(oran,h,ad)=>({odak:[-301,697,154],yon:[-1,.12,.12],cap:39,soluk:DIGER,gizle:BEDEN,karsi:1,kur:o=>{ const K=o.kemik('elorta2'), v=-4.1+7.8*oran; K.kes('ana',...D3(OF.p(-7,v,-.6),OF.p(7,v,-.6),OF.p(0,-2.9,1.5+8*oran),OF.p(0,-4.2,0)),'vl','ana',fE).oynat('vl',{t:OF.y(0,-.5,.3)}); const m={t:OF.y(0,h[0],-h[1]),eks:OF.T,aci:h[2],mer:OF.p(0,2,0)}; K.oynat('ana',m); o.tasi(['el-falanks/10'],m.t,m); o.etiket(ad,OF.p(3,-3.8,1.5),'elorta2','vl'); if(h[0]>1) o.etiket(h[0]>3?'Dorsale çıkmış orta falanks':'Dorsalde “V” açıklığı',OF.p(3,3.4,.6),'elorta2','ana'); }});
  T['PIF dorsal kırıklı çıkıkları (Kiefhaber–Stern / Hastings)']={tip:{'Stabil':pif(.22,[0,0,0],'Volar eklem yüzünün %30’undan azı'),'Tenuous (sınırda)':pif(.4,[1.7,.6,12],'Volar eklem yüzünün %30–50’si'),'Instabil':pif(.6,[5.2,3.4,6],'Volar eklem yüzünün %50’sinden çoğu')}};
  /* proksimal falanks başı, tek kondil */
  const wh=(f,h,ad,e,yon)=>({odak:[-299,703,148],yon:yon||[-.45,.35,1],cap:34,gizle:BEDEN,karsi:1,soluk:[...DIGER,'el-falanks/5','el-falanks/10'],kur:o=>{ const K=o.kemik('elprok2'); f(K); K.oynat('kd',h); o.etiket(ad,e,'elprok2','kd'); }});
  T['Weiss–Hastings proksimal falanks unikondiler kırıkları']={tip:{
    I:wh(K=>K.kes('ana',PF.p(.2,0,4),PF.y(.7,-.5,.42),'kd','ana',fE),{t:PF.y(.9,-.5,-1.3),eks:PF.N,aci:7,mer:PF.p(3,-1,0)},'Volar oblik düzlem',PF.p(4,-2,2)),
    II:wh(K=>K.kes('ana',PF.p(.2,0,4),PF.y(.96,0,.27),'kd','ana',fE),{t:PF.y(1,0,-1.5)},'Uzun sagittal düzlem',PF.p(4.6,-1,0)),
    III:wh(K=>K.blok('ana','kd',[[PF.p(0,.5,2),PF.y(0,1,.3)],[PF.p(.2,0,0),PF.y(1,0,0)]],fE),{t:PF.y(.3,1.5,-1)},'Dorsal koronal düzlem',PF.p(3,3,2),[-1,-.45,-.35]),
    IV:wh(K=>K.blok('ana','kd',[[PF.p(0,-.7,2),PF.y(0,-1,.25)],[PF.p(.2,0,0),PF.y(1,0,0)]],fE),{t:PF.y(.3,-1.5,-1)},'Volar koronal düzlem',PF.p(3,-3,2))}};
  const fdp=(f)=>({odak:[-305,686,166],yon:[-.9,.45,.45],cap:38,soluk:DIGER,gizle:BEDEN,karsi:1,kur:o=>{ const K=o.kemik('eldist2').kes('ana',...D3(DF.p(-6,.4,-1.4),DF.p(6,.4,-1.4),DF.p(0,-2.4,5),DF.p(0,-3,0)),'av','ana',fE).oynat('av',{t:DF.y(0,-3,-10),eks:DF.T,aci:-16,mer:DF.p(0,-2,1)}); if(f) f(K,o); o.etiket('Volar taban parçası, A4 düzeyinde',DF.p(2,-2.8,1),'eldist2','av'); }});
  T['Leddy–Packer FDP avülsiyonu (jersey finger)']={tip:{III:fdp(),'V (Al-Qattan)':fdp((K,o)=>{ K.kes('ana',DF.p(0,0,6.4),DF.y(.1,.2,1),'uc','ana',fE).oynat('uc',{t:DF.y(.3,-.5,1),eks:DF.T,aci:12,mer:DF.p(0,0,6)}); o.etiket('Distal falanks kırığı',DF.p(1,1.6,8),'eldist2','uc'); })}};

  const FTM=PM+'PMC2724614', AOE='https://surgeryreference.aofoundation.org/orthopedic-trauma/adult-trauma/';
  kay({
    'Frykman distal radius kırıkları':[['Washington Üniversitesi: Frykman sınıflaması','https://sites.uw.edu/eradsite/trauma-radiology-reference-resource/9-upper-extremity/frykman-classification-of-distal-radial-fractures'],['Distal radius sınıflamaları, derleme',FTM]],
    'Fernández distal radius kırıkları':[['Electronic Textbook of Hand Surgery: Fernández','https://eatonhand.com/clf/clf521.htm'],['Distal radius sınıflamaları, derleme',FTM]],
    'Cooney Universal distal radius kırıkları':[['Distal radius sınıflamaları, derleme',FTM],['StatPearls',NC+'NBK499972/']],
    'Gartland–Werley distal radius kırıkları (Solgaard modifikasyonu)':[['Gartland–Werley sınıflaması','https://en.wikipedia.org/wiki/Gartland_%26_Werley_classification'],['Solgaard, Acta Orthop Scand','https://actaorthop.org/actao/article/download/23252/27182/71785']],
    'Melone distal radius eklem içi kırıkları':[['Melone: articular fractures of the distal radius','https://scholars.mssm.edu/en/publications/articular-fractures-of-the-distal-radius-2/'],['Wheeless: Melone sınıflaması','https://www.wheelessonline.com/orthopaedics/melone-classification-for-distal-radius-fractures/'],['RadClass: Melone IIa ve IIb','https://radclass.mudr.org/content/fracture-radius-melone-classification-distal-intraarticular-radial-fractures']],
    'Distal radius AO/OTA: sürüm ayrımı ve modifiye AO kaydı':[['AO/OTA 2018 cep kitabı','https://online.ao-alliance.org/images/PDF/AO_OTA_Classification/AOOTA_Classification_2018_Info_Booklet_T12_18011901.pdf'],['AO Surgery Reference: distal önkol',AOE+'distal-forearm/complete-simple-articular-fragmented-metaphysis-radial-fracture/definition']],
    'Thomas Smith kırıkları (volar açılanmış distal radius)':[['Radiopaedia: Smith kırığı',RP+'2059'],['Physiopedia: Smith kırığı','https://www.physio-pedia.com/Smith%27s_Fracture']],
    'Biyani distal ulna kırıkları (distal radius kırığına eşlik eden)':[['Electronic Textbook of Hand Surgery: Biyani','https://eatonhand.com/clf/clf483.htm'],['Distal ulna kırıkları, derleme',PM+'PMC9016747']],
    'Hauck ulnar stiloid kaynamaması':[['Hauck 1996, özet','https://pure.psu.edu/en/publications/classification-and-treatment-of-ulnar-styloid-nonunion/'],['Ulnar stiloid kırıkları, 2023','https://bmcmusculoskeletdisord.biomedcentral.com/articles/10.1186/s12891-023-06718-x']],
    'Herbert (Herbert–Fisher) skafoid kırıkları':[['Radiopaedia: Herbert sınıflaması','https://images.radiopaedia.org/articles/herbert-classification-of-scaphoid-fractures?lang=us'],['AO Surgery Reference: karpal kemik sınıflamaları',AOE+'carpal-bones/further-reading/classifications-for-fractures-of-carpal-bones']],
    'Russe skafoid kırık hattı yönü':[['Skafoid sınıflamaları, derleme',PM+'PMC4838473'],['Skafoid kırıkları, derleme',PM+'PMC5001190']],
    'Mayo skafoid kırık lokalizasyonu':[['Skafoid sınıflamaları, derleme',PM+'PMC4838473'],['Skafoid kırıkları, 2020',PM+'PMC7047900']],
    'Mayfield progresif perilunar instabilite':[['Radiopaedia: perilunar instabilite',RP+'perilunate-instability-classification-1'],['Perilunat yaralanmalar, derleme',PM+'PMC4447658']],
    'Herzberg perilunat çıkıkları (radyolojik)':[['AO Surgery Reference: perilunat sınıflaması',AOE+'carpal-bones/further-reading/perilunate-injury-classification'],['Herzberg ve ark. 1993, özet','https://pubmed.ncbi.nlm.nih.gov/8228045/']],
    'Gedda Bennett kırığı ve Rolando kırığı':[['Bennett kırığı, derleme',PM+'PMC4294015'],['AO Surgery Reference: Bennett kırığı',AOE+'thumb/metacarpal-bennett-fracture/definition'],['Radiopaedia: Rolando kırığı',RP+'rolando-fracture?lang=gb']],
    'Stener lezyonu (başparmak MKF ulnar kollateral bağ)':[['AO Surgery Reference: ulnar kollateral bağ avülsiyonu',AOE+'thumb/proximal-phalanx-base-and-shaft-skiers-thumb/definition'],['Ulnar kollateral bağ yaralanmaları',PM+'PMC2654954']],
    'Wehbé–Schneider kemik mallet kırıkları':[['Mallet parmak: Wehbé–Schneider tablosu',PM+'PMC5344866/table/Tab1'],['Kemik mallet kırıkları, derleme',PM+'PMC4022957']],
    'Doyle mallet parmak sınıflaması':[['Mallet parmak: Doyle tablosu',PM+'PMC5344866/table/Tab1'],['Mallet parmak, 2021',PM+'PMC8689306'],['Radiopaedia: Seymour kırığı','https://images.radiopaedia.org/articles/seymour-fracture-1']],
    'PIF dorsal kırıklı çıkıkları (Kiefhaber–Stern / Hastings)':[['PIF kırıklı çıkıkları, derleme',PM+'PMC5823287'],['PIF kırıklı çıkıkları, 2020',PM+'PMC7076617']],
    'Weiss–Hastings proksimal falanks unikondiler kırıkları':[['Weiss ve Hastings 1993, özet','https://www.qxmd.com/r/8349964'],['AO Surgery Reference: distal kısmi eklem kırığı',AOE+'hand-proximal-phalanges/distal-articular-partial/definition']],
    'Leddy–Packer FDP avülsiyonu (jersey finger)':[['Radiopaedia: Leddy–Packer',RP+'leddy-and-packer-classification-of-jersey-finger-injuries?lang=gb'],['AO Surgery Reference: distal falanks palmar avülsiyonu',AOE+'hand-distal-phalanges/proximal-palmar-avulsion/definition']]
  });
})();
