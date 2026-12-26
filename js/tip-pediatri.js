/* Tipe özgü kırıklar: çocuk kırıkları. Kırık erişkin koordinatında tanımlanır, js/cocuk-tip.js epifiz ve plak renklerini koyup çocuk oranlarına aktarır. Ölçüler sağ taraf, milimetre (bkz. js/tip-kirik.js). */
'use strict';
(()=>{
  const {X,Y,Z,RP,NC,PM,BEDEN,FE,FB,fUc,kay}=TIPY, T=TIPLER, ONCE=new Set(Object.keys(T));
  /* kırığın çizildiği yaş: humerus alt uç kırıkları 6, ötekiler 12–13 yaş oranında (js/cocuk-tip.js) */
  const NOT_=y=>'Kemik '+(y===6?'6':'12–13')+' yaş oranında ve şematiktir: turuncu epifiz ve apofizler, mavi büyüme plağı ve kıkırdaktır. Plakların kalınlığı ölçüm için kullanılmaz.', NOT=NOT_(12), NOT6=NOT_(6);
  const yasli=(yas,g)=>{ Object.values(g.tip).forEach(t=>{ t.yas=yas; (t.alt||[]).forEach(a=>a.yas=yas); }); return g; };
  const AYK=['talus','kalkaneus','orta-ayak','metatars','ayak-falanks'], ONK=['olekranon','radius-basi','ulna-saft','radius-saft'], GOVDE=[...BEDEN,'*torakal'];
  const M={dalga:.6,kor:1.4,ince:1.3}, E={dalga:.4,kor:.9,ince:1.1};

  /* ---------- Salter–Harris: distal tibia örneği ---------- */
  const FT=[-77,80.5,60], FTU=[-77,81.6,60], sh=(f,x)=>({odak:[-77,84,62],yon:[-.12,.12,1],cap:62,gizle:[...AYK,'fibula','malleol/1'],...x,kur:o=>f(o.kemik('tibia').fiz(FT,Y,1.2),o)});
  const eFiz=(o,p)=>o.etiket('Büyüme plağı',p||[-55,80.5,72],'tibia','epi');
  T['Salter Harris']={not:'Örnek kemik distal tibiadır; aynı beş örüntü bütün uzun kemik fizlerinde kullanılır. '+NOT,tip:{
    I:sh((K,o)=>{ K.kes('ana',FTU,Y,'meta','epi',E).oynat('epi',{t:[2.6,-3,0]}); o.etiket('Yalnız fiz boyunca',[-90,79,78],'tibia','epi'); }),
    II:sh((K,o)=>{ K.kes('ana',FTU,Y,'meta','epi',E).kes('meta',[-87,81.6,60],[-.89,-.456,0],'th','meta',E); const h={t:[-4.4,-1.2,0],eks:Z,aci:-3,mer:[-98,81,60]}; K.oynat('epi',h).oynat('th',h); o.etiket('Thurston–Holland parçası',[-94,90,74],'tibia','th'); o.etiket('Fiz',[-58,79,74],'tibia','epi'); }),
    III:sh((K,o)=>{ K.kes('ana',FTU,Y,'meta','epi',E).kes('epi',[-80,72,60],[-1,0,.1],'epL','epi',E).oynat('epL',{t:[-4.6,-1.2,.8]}); o.etiket('Epifiz parçası, hat ekleme iner',[-91,74,79],'tibia','epL'); }),
    IV:sh((K,o)=>{ K.kes('ana',[-81,68,60],[-.915,-.404,0],'pr','ana',E).oynat('pr',{t:[-3.6,3.4,.6]}); o.etiket('Metafiz, fiz ve epifiz tek parçada',[-95,86,76],'tibia','pr'); }),
    V:{...sh(0),kur:o=>{ o.kemik('tibia').fiz(FT,Y,1.2,x=>x<-76).fiz(FT,Y,1.9,x=>x>=-76,[.6,.17,.13]); o.etiket('Ezilen fiz bölümü',[-55,80.5,72],'tibia','ana'); }}}};

  /* ---------- proksimal humerus fizi ---------- */
  const HF=[-168,1317,73], HN=[.25,.968,0], nh=(d,ad,x)=>({odak:[-172,1308,76],yon:[-1,.08,.42],cap:104,gizle:GOVDE,soluk:['skapula','klavikula'],karsi:2,...x,kur:o=>{ const K=o.kemik('humerus').fiz(HF,HN,1.2); K.kes('ana',[-168,1315.8,73],HN,'epi','saft',E).kes('saft',[-160,1313,60],[.35,.62,-.7],'th','saft',E); K.oynat('saft',{t:d,uc:[[-168,1306,73],[-178,1120,66]]}); o.etiket(ad,[-178,1296,82],'humerus','saft'); }});
  T['Neer–Horwitz pediatrik proksimal humerus fizis kırıkları']={not:'Şaft öne kaymış çizilmiştir; kayma yönü bu sınıflamanın ölçütü değildir. '+NOT,tip:{
    I:nh([0,-.4,3],'Kayma 5 mm’nin altında'),II:nh([0,-.6,7],'Şaft genişliğinin üçte birine kadar'),III:nh([0,1.5,12.5],'Üçte bir ile üçte iki arası'),IV:nh([1.5,11,24],'Üçte ikiden fazla')}};

  /* ---------- suprakondiler humerus: hat önde alçak, arkada yüksek ---------- */
  const SK=[[-211,1078,58],[0,-1,-.42]], MEN=[-211,1083,47.5];
  const gar=(h,ad,x,p)=>({odak:[-212,1068,58],yon:[-1,.06,.18],cap:104,gizle:GOVDE,karsi:1,...x,kur:o=>{ o.kemik('humerus').kes('ana',...SK,'dis','ana',M).oynat('dis',h); o.tasi(ONKOL,h.t,h); o.etiket(ad,p||[-236,1066,58],'humerus','dis'); }});
  const bukum=a=>({t:[0,0,0],eks:X,aci:a,mer:MEN});
  T['Gartland']={not:NOT6,tip:{
    I:gar({t:[0,-.5,-.3],eks:X,aci:1.2,mer:MEN},'Kayma yok ya da en az'),
    II:gar(bukum(20),'Arka korteks menteşe gibi temasta',{},[-211,1083,47.5]),
    IIA:gar(bukum(18),'Yalnız açılanma',{},[-211,1083,47.5]),
    IIB:gar({t:[3,-.4,-3],eks:[.75,.66,0],aci:24,mer:MEN},'Açılanmaya dönme ve kayma eklenir',{yon:[-1,.12,.75]}),
    III:{alt:[{ad:'Posteromedial kayma',...gar({t:[9,15,-23],eks:X,aci:16,mer:[-211,1070,58]},'Korteks teması yok',{yon:[-1,.1,.7]})},{ad:'Posterolateral kayma',...gar({t:[-9,15,-23],eks:X,aci:16,mer:[-211,1070,58]},'Korteks teması yok',{yon:[-1,.1,.7]})}]},
    IV:{alt:[{ad:'Ekstansiyonda',...gar({t:[0,8,-19],eks:X,aci:24,mer:[-211,1070,58]},'Distal parça arkaya kayar')},{ad:'Fleksiyonda',...gar({t:[0,8,19],eks:X,aci:-26,mer:[-211,1070,58]},'Aynı kırıkta distal parça öne kayar')}]}}};

  /* ---------- lateral kondil: metafiz parçası arkada daha yüksek ---------- */
  const LP=[-214,1048,64], LN=[-.85,-.48,-.2], YU=[-.49,.87,0];
  const lk=(f,x)=>({odak:[-216,1066,62],yon:[-.35,.05,1],cap:70,soluk:ONK,...x,kur:o=>f(o.kemik('humerus'),o)});
  const catlak=(p,ac,ad,e)=>lk((K,o)=>{ K.yarik('ana',p,LN,YU,ac,E); o.etiket(ad,e||[-231,1079,62],'humerus','ana'); });
  const tamK=(h,ad,x)=>lk((K,o)=>{ K.kes('ana',LP,LN,'kn','ana',E).oynat('kn',h); o.etiket(ad,[-233,1058,72],'humerus','kn'); },x);
  const DON={t:[-10,-3,3],eks:[.1,.25,1],aci:68,mer:[-228,1058,64]}, KAY={t:[-4.4,-2,-1.4]};
  T['Pediatrik lateral kondil: Jakob, Weiss ve Song']={not:NOT6,tip:{
    'Jakob I':catlak([-217.5,1053,64],3,'Eklem yüzü sağlam, menteşe korunmuş'),
    'Jakob II':tamK(KAY,'Hat eklem yüzünü geçer, dönme yok'),
    'Jakob III':tamK(DON,'Tam ayrılmış ve dönmüş',{cap:78}),
    'Weiss I':catlak([-217.5,1053,64],3,'Açıklık 2 mm’nin altında'),
    'Weiss II':catlak([-217.5,1053,64],8,'Açıklık 2 mm ve üstü, eklem kıkırdağı sağlam'),
    'Weiss III':tamK({t:[-4.6,-2.6,-1.4]},'Eklem kıkırdağı da ayrılmış'),
    'Song 1–2':{alt:[{ad:'Song 1',...catlak([-225.5,1067.5,61],5,'Hat lateral metafizde sınırlı')},{ad:'Song 2',...catlak([-217,1052,64],3,'Lateral açıklık, hat eklem kıkırdağına uzanır')}]},
    'Song 3':tamK({t:[-1.4,-.8,-.3]},'Lateral ve medial aralık'),
    'Song 4–5':{alt:[{ad:'Song 4',...tamK(KAY,'2 mm’den fazla, dönme yok')},{ad:'Song 5',...tamK(DON,'Dönmüş parça',{cap:78})}]}}};

  /* ---------- radius boynu: baş laterale devrilir ---------- */
  const rb=(a,t,ad)=>({odak:[-234,1034,69],yon:[-.12,.12,1],cap:48,soluk:['distal-humerus','humerus-saft','olekranon','ulna-saft'],kur:o=>{ const K=o.kemik('radius').fiz([-233,1035.6,68],[0,1,-.12],.7); K.kes('ana',[-233,1030,69],[0,1,.05],'bas','ana',{...E,kor:1.2}).oynat('bas',{t,eks:Z,aci:a,mer:[-239.5,1030,69]}); o.etiket(ad,[-231.5,1041,79],'radius','bas'); }});
  T['Pediatrik radius boynu kırıkları: Judet ve O’Brien']={not:'Baş, valgus zorlanmasına uygun olarak laterale devrilmiş çizilmiştir; devrilme yönü bu sınıflamaların ölçütü değildir. '+NOT,tip:{
    'Judet I':rb(0,[0,.4,0],'Deplasman yok'),'Judet II':rb(20,[-3,0,0],'Açılanma 20°, kayma yarıdan az'),'Judet III':rb(45,[-3,-1,0],'Açılanma 45°'),'Judet IVa':rb(70,[-4,-2,0],'Açılanma 70°'),'Judet IVb':rb(88,[-6,-4,0],'Açılanma 88°'),
    'O’Brien I':rb(20,[-1.5,0,0],'Açılanma 20°'),'O’Brien II':rb(45,[-3,-1,0],'Açılanma 45°'),'O’Brien III':rb(75,[-4.5,-2.5,0],'Açılanma 75°')}};

  /* ---------- interkondiler eminensiya ---------- */
  const EH=[-76,403,55], EB=[[EH,[0,.966,.256]],[[-85,400,70],[1,.1,0]],[[-65.5,400,70],[-1,.1,0]],[[-76,400,88],[0,.1,-1]],[[-83,400,84],[.7,.1,-.7]],[[-68,400,84],[-.7,.1,-.7]]];
  const em=(f,x)=>({odak:[-76,398,70],yon:[-.42,.55,1],cap:70,gizle:['distal-femur','femur-saft','patella'],...x,kur:o=>{ const K=o.kemik('tibia').blok('ana','em',EB,E); f(K,o); }}), eEm=(o,ad)=>o.etiket(ad,[-76,403,84],'tibia','em');
  T['Meyers–McKeever tibial eminentia (spina) kırıkları']={not:NOT,tip:{
    I:em((K,o)=>{ K.oynat('em',{eks:X,aci:-4,mer:EH}); eEm(o,'Ön kenar hafif kalkık'); }),
    II:em((K,o)=>{ K.oynat('em',{eks:X,aci:-20,mer:EH}); eEm(o,'Ön bölüm kalkık, arka menteşe sağlam'); }),
    III:{alt:[{ad:'IIIA',...em((K,o)=>{ K.oynat('em',{t:[0,10,1],eks:X,aci:-7,mer:EH}); eEm(o,'Tümüyle ayrılmış'); })},{ad:'IIIB',...em((K,o)=>{ K.oynat('em',{t:[0,13,-2],eks:[1,.15,.3],aci:-78,mer:[-76,400,72]}); eEm(o,'Ayrılmış ve dönmüş'); })}]},
    'IV (Zaricznyj)':em((K,o)=>{ K.parcala('em','e',[[[-76,401,70],[1,0,.15]],[[-76,401,73],[.2,0,1]],[[-70,401,64],[.7,0,-.7]]],{mer:[-76,392,70],it:4,don:11,t:[0,6,0],yon:[1,.6,1]},E); o.etiket('Parçalı',[-80,403,80],'tibia',K.parcalar[0]); })}};

  /* ---------- tibia tüberkülü ---------- */
  const PF=[-77,388,70], TA=[-90,362,102.6], TB=[-90,388,90], TN=[0,.433,.901], TJ=[0,.48,.877];
  const tt=(f,x)=>({odak:[-82,386,82],yon:[-1,.16,.5],cap:92,soluk:['distal-femur','femur-saft','fibula'],...x,kur:o=>{ const K=o.kemik('tibia').fiz(PF,Y,1.1).fiz(TB,TN,1.1,(x,y,z)=>y<388&&y>363&&z>90); f(K,o); }}), PAT=(o,t)=>o.tasi(['patella'],t);
  const eT=(o,ad,p,q)=>o.etiket(ad,p||[-90,373,102],'tibia',q||'tu');
  T['Ogden tibial tüberkül avülsiyonu (modifikasyonlarla)']={not:NOT,tip:{
    I:tt((K,o)=>{ K.blok('ana','tu',[[TA,TN],[[-90,379,98],[0,-1,.12]]],E); const h={t:[0,5,3.4],eks:X,aci:-10,mer:[-90,379,97]}; K.oynat('tu',h); PAT(o,[0,5,1]); eT(o,'Tüberkülün distal ucu'); }),
    II:tt((K,o)=>{ K.blok('ana','tu',[[TA,TN],[PF,[0,-1,0]]],E); K.oynat('tu',{t:[0,5.5,3.4],eks:X,aci:-12,mer:[-90,388,94]}); PAT(o,[0,6,1]); eT(o,'Hat fiz düzeyinde öne çıkar'); }),
    III:tt((K,o)=>{ K.kes('ana',TA,TJ,'tu','ana',E).oynat('tu',{t:[0,6,5],eks:X,aci:-9,mer:[-85,398,86]}); PAT(o,[0,6,2]); eT(o,'Hat epifizden geçip ekleme girer'); }),
    'IV (Ryu–Debenham)':tt((K,o)=>{ K.blok('ana','saft',[[PF,[0,-1,0]],[TA,TN.map(v=>-v)]],E).oynat('ana',{t:[0,1,1.5],eks:X,aci:-13,mer:[-77,388,46]}); eT(o,'Fiz arkaya kadar ayrılmış',[-104,394,78],'ana'); },{gizle:['distal-femur','femur-saft','patella']}),
    'V (McKoy–Stanitski)':tt((K,o)=>{ K.blok('ana','saft',[[PF,[0,-1,0]],[TA,TN.map(v=>-v)]],E).kes('ana',TA,TJ,'tu','ep',E).oynat('tu',{t:[0,7,9],eks:X,aci:-10,mer:[-85,398,86]}).oynat('ep',{t:[0,3.4,-2],eks:X,aci:-5,mer:[-77,388,46]}); eT(o,'Eklem içi ön parça'); eT(o,'Fizden ayrılan arka epifiz',[-104,394,66],'ep'); },{gizle:['distal-femur','femur-saft','patella']})}};

  /* ---------- geçiş dönemi: Tillaux ve triplan ---------- */
  const ge=(f,x)=>({odak:[-78,82,62],yon:[-.5,.12,1],cap:64,gizle:AYK,soluk:['fibula','malleol/1'],...x,kur:o=>f(o.kemik('tibia').fiz(FT,Y,1.1),o)});
  const SG=[-.8,0,-.6], PS=[[-77,81.6,63],[0,-.514,-.858]], ER={t:[-2.6,.8,-1.2],eks:Y,aci:-9,mer:[-68,80,60]};
  const iki=K=>{ K.kes('ana',FTU,Y,'meta','epi',E).kes('epi',[-79,74,78],SG,'epL','epi',E).kes('meta',...PS,'mP','meta',E).oynat('epL',ER).oynat('mP',ER); };
  const uc=K=>{ K.kes('ana',FTU,Y,'meta','epi',E).kes('epi',[-77,74,57],[0,0,-1],'epP','epi',E).kes('epi',[-80,74,68],[-1,0,0],'epL','epi',E).kes('meta',...PS,'mP','meta',E); const A={t:[-.8,1.6,-4.4]}; K.oynat('epP',A).oynat('mP',A).oynat('epL',{t:[-4.4,-.4,2.4],eks:Y,aci:-8,mer:[-90,74,68]}); };
  const eP=o=>o.etiket('Arka metafiz parçası',[-82,94,46],'tibia','mP'), eA=o=>o.etiket('Anterolateral epifiz',[-93,74,76],'tibia','epL');
  T['Juvenil Tillaux ve triplan kırıkları']={not:NOT,tip:{
    'Juvenil Tillaux':ge((K,o)=>{ K.blok('ana','ti',[[FTU,[0,-1,0]],[[-84,72,76],[-.8,0,.6]]],E).oynat('ti',{t:[-4.2,-1.2,4],eks:Y,aci:-8,mer:[-92,74,70]}); o.etiket('Anterolateral epifiz parçası',[-96,74,76],'tibia','ti'); }),
    Triplan:{alt:[
      {ad:'İki parçalı, önden',...ge((K,o)=>{ iki(K); o.etiket('Önden: epifizde sagital hat',[-79,73,80],'tibia','epL'); },{yon:[-.15,.1,1],gizle:[...AYK,'fibula','malleol/1']})},
      {ad:'İki parçalı, yandan',...ge((K,o)=>{ iki(K); eP(o); },{yon:[-1,.12,-.2],gizle:[...AYK,'fibula','malleol/1'],odak:[-78,86,60],cap:70})},
      {ad:'Üç parçalı, önden',...ge((K,o)=>{ uc(K); eA(o); eP(o); },{yon:[-.7,.12,1],gizle:[...AYK,'fibula','malleol/1'],odak:[-78,86,60],cap:70})},
      {ad:'Üç parçalı, alttan',...ge((K,o)=>{ uc(K); o.etiket('Eklem yüzünde üç kollu hat',[-80,68,57],'tibia','epP'); },{yon:[-.1,-1,.25],yalniz:[]})}]}}};

  /* ---------- proksimal femur ---------- */
  const KS=['asetabulum','pelvis','sakrum'], KF=[-89.5,811.5,90.5], dl=(f,x)=>({odak:[-100,800,85],yon:[-.12,.02,1],cap:92,soluk:KS,...x,kur:o=>f(o.kemik('femur'),o)});
  const boyun=(P,n,ad,p)=>dl((K,o)=>{ K.kes('ana',P,n,'bas','saft',E).oynat('bas',{eks:Z,aci:-13,mer:FB}).oynat('saft',{t:[-4,7,2],eks:Y,aci:-10,mer:[-108,780,86],uc:fUc(770)}); o.etiket(ad,p,'femur','bas'); });
  const epi=(h,s,ad,x)=>dl((K,o)=>{ K.fiz(KF,FE,1.2).kes('ana',KF.map((v,i)=>v-FE[i]*1.2),FE,'bas','saft',E).oynat('bas',h); if(s) K.oynat('saft',s); o.etiket(ad,[-80,838,100],'femur','bas'); },x);
  T['Delbet Colonna çocuk proksimal femur kırıkları']={not:NOT,tip:{
    I:{alt:[{ad:'Baş yuvada',...epi({t:[0,0,0]},{t:[-4,7,4],eks:Y,aci:-14,mer:[-108,790,88],uc:fUc(780)},'Hat fiz boyunca')},{ad:'Baş çıkığı ile',...epi({t:[-16,11,-30],eks:[.3,1,.2],aci:38,mer:FB},{t:[-2,4,2],uc:fUc(780)},'Baş asetabulumun dışında',{yon:[-.8,.35,1],cap:104})}]},
    II:boyun([-99,802.5,87],[.72,.68,.12],'Boynun ortasından',[-96,806,106]),
    III:boyun([-103,794,85],[.806,.592,.1],'Boyun tabanı',[-101,797,104]),
    IV:boyun([-112,796,82],[.785,.62,0],'Trokanterler arası',[-113,795,102])}};

  Object.entries(TIPLER).forEach(([ad,g])=>{ if(!ONCE.has(ad)) yasli(/^(Gartland|Pediatrik lateral)/.test(ad)?6:12,g); });

  const PED='https://surgeryreference.aofoundation.org/orthopedic-trauma/pediatric-trauma/';
  kay({
    'Salter Harris':[['Radiopaedia: Salter–Harris sınıflaması',RP+'2017'],['StatPearls: fiz kırıkları',NC+'NBK560546/'],['Radiopaedia: Salter–Harris tip II',RP+'50706']],
    'Neer–Horwitz pediatrik proksimal humerus fizis kırıkları':[['Neer–Horwitz dereceleri, tablo',PM+'PMC6974310/table/tbl1'],['Çocuk proksimal humerus kırıkları, derleme (parçaları kaydıran kuvvetler)',PM+'PMC8733110'],['AO Surgery Reference: epifizyoliz, metafiz kamalı ve kamasız',PED+'proximal-humerus/epiphysiolysis-with-without-metaphyseal-wedge/definition']],
    'Gartland':[['Radiopaedia: suprakondiler kırık sınıflaması',RP+'supracondylar-fracture-classification-1'],['Suprakondiler humerus kırıkları, derleme',PM+'PMC6335593'],['Ekstansiyon tipinde distal parçanın yönü, 2021','https://link.springer.com/article/10.1007/s00590-021-02932-2']],
    'Pediatrik lateral kondil: Jakob, Weiss ve Song':[['Song evreleri, tablo','https://bmcmusculoskeletdisord.biomedcentral.com/articles/10.1186/s12891-020-03738-9/tables/1'],['Milch, Jakob ve Weiss, tablo',PM+'PMC7556363/table/T1'],['AO Surgery Reference: lateral kondil, metafiz parçası posterolateralde',PED+'distal-humerus/13-e-41l/definition']],
    'Pediatrik radius boynu kırıkları: Judet ve O’Brien':[['Çocuk radius boynu kırıkları: Judet ve O’Brien',PM+'PMC4222803'],['Judet dereceleri ve tedavi',PM+'PMC9897312'],['Radius başı ve boynu kırıkları, çocuk ve ergen','https://pubmed.ncbi.nlm.nih.gov/36741096/']],
    'Meyers–McKeever tibial eminentia (spina) kırıkları':[['POSNA: tibial spina kırıkları','https://posna.org/Physician-Education/Study-Guide/Tibial-Spine-Fractures'],['Meyers–McKeever ve Zaricznyj karşılaştırması, tablo',PM+'PMC5960482/table/Tab2'],['Tip I–IV, şekil',PM+'PMC7586735/figure/fig1']],
    'Ogden tibial tüberkül avülsiyonu (modifikasyonlarla)':[['Radiopaedia: tibial tüberkül avülsiyonu','https://www.radiopaedia.org/articles/tibial-tubercle-avulsion?lang=us'],['Tibial tüberkül kırıkları, tip I–V',PM+'PMC10427568'],['Tibial tüberkül kırıkları, derleme',PM+'PMC2656872']],
    'Juvenil Tillaux ve triplan kırıkları':[['Radiopaedia: Tillaux kırığı',RP+'2185'],['Radiopaedia: triplan kırığı',RP+'triplane-fracture'],['AO Surgery Reference: triplan, iki ve üç parçalı',PED+'distal-tibia-fibula/distal-tibia-epi-metaphyseal-triplane/definition'],['Orthobullets: triplan parçaları','https://www.orthobullets.com/pediatrics/4029/triplane-fractures?expandLeftMenu=true']],
    'Delbet Colonna çocuk proksimal femur kırıkları':[['Çocuk femur boynu kırıkları, derleme (Delbet şekli)',PM+'PMC5909031'],['POSNA: femur boynu kırıkları','https://www.posna.org/physician-education/study-guide/femoral-neck-fractures']]
  });
})();
