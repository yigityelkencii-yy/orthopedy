/* Tipe özgü kırıklar: proksimal femur, femur şaftı, Hoffa, tibia platosu ve patella varyantları. Ölçütler sitedeki kayıtlardan, hat ve kayma yönü 'kay' içindeki yayınlardandır. */
(()=>{
  const {X,Y,Z,D3,don,FB,FE,fUc,ej,gomuk,plato,cokuk,latYar,medYar,LC,df,pat,kay,NC,PM,RP,UW}=TIPY, T=TIPLER;
  const AO='https://surgeryreference.aofoundation.org/orthopedic-trauma/adult-trauma/';
  const LEG={soluk:['asetabulum','pelvis','sakrum'],gizle:[...ONKOL]};
  const SK={kor:5,kanal:1,dalga:1}, YUM={dalga:1.1};
  const eti=(o,ad,p,k)=>o.etiket(ad,p,'femur',k);
  /* küçük trokanter bloğu (y 742–772) ve distale sivrilen biçimi */
  const KT=[[[-98,738,74],[.3,1,-.3]],[[-98,774,74],[-.35,-1,.1]],[[-99,752,75],[.72,0,-.69]]], KTU=[[[-98,774,74],[-.35,-1,.1]],[[-101,745,77],[.8,.16,-.58]]];
  const BT=[[[-140,790,72],[-.45,.89,0]],[[-128,800,84],[-.3,0,-1]]];

  /* ---------- trokanterik bölge ---------- */
  const tro=(f,x)=>({odak:[-106,778,82],yon:[-.35,.02,1],cap:120,...LEG,...x,kur:o=>f(o.kemik('femur'),o)});
  const VAR=a=>({eks:Z,aci:-(a||9),mer:FB}), KIS=(t,a)=>({t:t||[-5,5,0],eks:Y,aci:a==null?-6:a,mer:[-110,770,85],uc:fUc(760)});
  const INT=[[-112,796,82],[.785,.62,0]], INA=[[-128,782,80],[.785,.62,0]];   // ikinci hat, lateral kortekste vastus kabartısının altından çıkar: lateral duvar ≈19 mm
  /* proksimal parça fleksiyon, abdüksiyon ve dış rotasyona; distal parça mediale ve yukarı kayar */
  const PRO=k=>don([[X,-7*k],[Z,-5*k],[Y,-4*k]],FB), DIS=(y,k)=>({t:[3*k,3*k,-2*k],uc:[[-107,y,88],[-90,470,85]]});

  T['Boyd Griffin trokanterik kırıklar']={tip:{
    I:tro((K,o)=>{ K.kes('ana',...INT,'bas','saft',YUM).oynat('bas',{t:[.9,.6,.1]}); eti(o,'İntertrokanterik hat, basit',[-117,790,103],'bas'); }),
    II:tro((K,o)=>{ K.kes('ana',...INT,'bas','saft',YUM).blok('saft','bt',BT).blok('saft','kt',KT); K.oynat('bas',VAR(11)).oynat('saft',KIS([-6,7,0],-8)).oynat('bt',{t:[-7,12,-5]}).oynat('kt',{t:[8,11,-2]}); eti(o,'Ana hat intertrokanterik',[-117,790,103],'bas'); eti(o,'Büyük trokanter parçası',[-141,803,76],'bt'); eti(o,'Küçük trokanter parçası',[-87,759,70],'kt'); }),
    III:tro((K,o)=>{ K.kes('ana',[-108,741,84],[-.2,1,.1],'ust','saft',SK).oynat('ust',PRO(.8)).oynat('saft',DIS(740,.9)); eti(o,'Küçük trokanterin hemen distalinde',[-108,742,102],'saft'); },{odak:[-106,765,84],cap:138}),
    IV:tro((K,o)=>{ K.kes('ana',...INT,'bas','saft',YUM).kes('saft',[-109,726,88],[-.1,.62,.78],'ara','saft',SK); K.oynat('bas',VAR(8)).oynat('ara',{t:[-3,2,5],eks:X,aci:-4,mer:[-110,750,85]}).oynat('saft',{t:[2,5,-3],uc:[[-108,730,88],[-90,470,85]]}); eti(o,'Trokanterik hat',[-117,790,103],'bas'); eti(o,'Şafta inen ikinci düzlem',[-116,722,101],'ara'); },{odak:[-107,758,84],cap:150,yon:[-1,.05,.55]})}};

  /* ---------- AO/OTA 31 ---------- */
  const A2=(K,iki)=>{ K.kes('ana',...INA,'bas','saft',YUM).blok('bas','kt',KTU); if(iki) K.blok('bas','bt',[[[-119,806,80],[-.88,.3,-.36]]]); K.oynat('bas',VAR(11)).oynat('saft',KIS([-5,6,0])).oynat('kt',{t:[8,9,-3]}); if(iki) K.oynat('bt',{t:[-7,9,-6]}); };
  const boy=(p,n,f,x)=>({odak:[-100,800,85],yon:[-.12,.02,1],cap:92,...LEG,...x,kur:o=>{ const K=o.kemik('femur').kes('ana',p,n,'bas','saft'); f(K,o); }}), TSV=[-99,802.5,87], BZ=[-105,793,84];
  const GA=T['Garden'].tip;
  T['AO/OTA proksimal femur (31A trokanterik, 31B boyun) – 2018']={not:'Lateral duvar, modelde innominate tüberkülün 3 cm distalinden kırık hattına 135° ile ölçülmüştür: 31A1 hattında yaklaşık 40 mm, 31A2 hattında yaklaşık 19 mm.',tip:{
    '31A1':{alt:[
      {ad:'A1.1 büyük trokanter',...tro((K,o)=>{ K.blok('ana','bt',[[[-129,803,80],[-.7,.71,-.1]]]).oynat('bt',{t:[-3,6,-3]}); eti(o,'İzole büyük trokanter kırığı',[-137,810,80],'bt'); },{cap:100,odak:[-108,790,84]})},
      {ad:'A1.1 küçük trokanter',...tro((K,o)=>{ K.blok('ana','kt',KT).oynat('kt',{t:[7,10,-2]}); eti(o,'İzole küçük trokanter kırığı',[-87,759,70],'kt'); },{cap:100,odak:[-104,780,82],yon:[.35,.02,1]})},
      {ad:'A1.2 iki parçalı',...tro((K,o)=>{ K.kes('ana',...INT,'bas','saft',YUM).oynat('bas',VAR(8)).oynat('saft',KIS([-4,4,0],-5)); eti(o,'İki parça',[-117,790,103],'bas'); })},
      {ad:'A1.3 lateral duvar sağlam',...tro((K,o)=>{ K.kes('ana',...INT,'bas','saft',YUM).blok('saft','kt',KT).oynat('bas',VAR(9)).oynat('saft',KIS([-4,5,0],-5)).oynat('kt',{t:[8,10,-2]}); eti(o,'Kalın lateral duvar',[-133,772,92],'saft'); eti(o,'Küçük trokanter parçası',[-87,759,70],'kt'); })}]},
    '31A2':{alt:[
      {ad:'A2.2 bir ara parça',...tro((K,o)=>{ A2(K); eti(o,'İnce lateral duvar',[-134,776,90],'saft'); eti(o,'Ara parça',[-88,758,70],'kt'); })},
      {ad:'A2.3 iki ara parça',...tro((K,o)=>{ A2(K,1); eti(o,'İnce lateral duvar',[-134,772,90],'saft'); eti(o,'Ara parça',[-88,758,70],'kt'); eti(o,'Ara parça',[-136,808,78],'bt'); })}]},
    '31A3':{alt:[
      {ad:'A3.1 ters oblik',...tro((K,o)=>{ K.kes('ana',[-110,753,82],[-.66,.75,0],'ust','saft',YUM).oynat('ust',PRO(.6)).oynat('saft',{t:[9,6,-1],uc:[[-108,740,88],[-90,470,85]]}); eti(o,'Medialden laterale aşağı inen hat',[-112,752,101],'ust'); },{odak:[-106,768,84],cap:138})},
      {ad:'A3.2 transvers',...tro((K,o)=>{ K.kes('ana',[-112,770,82],[-.06,1,0],'ust','saft',YUM).oynat('ust',PRO(.6)).oynat('saft',{t:[7,4,-1],uc:[[-110,762,86],[-90,470,85]]}); eti(o,'Transvers hat',[-114,771,101],'ust'); },{odak:[-106,772,84],cap:134})},
      {ad:'A3.3 kama',...tro((K,o)=>{ K.kes('ana',[-110,757,82],[-.6,.8,0],'ust','saft',YUM).blok('saft','kama',[[[-101,748,82],[.93,.36,0]]]).oynat('ust',PRO(.6)).oynat('saft',{t:[7,6,-1],uc:[[-108,740,88],[-90,470,85]]}).oynat('kama',{t:[16,3,3],eks:Z,aci:-10,mer:[-92,752,82]}); eti(o,'Ters oblik hat',[-114,754,101],'ust'); eti(o,'Kama',[-91,754,86],'kama'); },{odak:[-104,768,84],cap:140})}]},
    '31B1':{alt:[{ad:'B1.1 valgus impakte',...GA.I},{ad:'B1.2 kaymamış',...GA.II},{ad:'B1.3 kaymış',...GA.IV}]},
    '31B2':{alt:[
      {ad:'B2.1 basit',...boy(TSV,[.72,.68,.12],(K,o)=>{ K.oynat('bas',{eks:Z,aci:-9,mer:FB}).oynat('saft',{t:[-2,3,1],eks:Y,aci:-7,mer:[-108,790,88],uc:fUc(780)}); eti(o,'Boyun ortasından geçen hat',[-98,808,104],'bas'); })},
      {ad:'B2.2 parçalı',...boy(TSV,[.72,.68,.12],(K,o)=>{ K.kes('saft',[-106,795.9,85.8],[.72,.68,.12],'ara','saft').parcala('ara','p',[[[-102.5,799,87.5],[0,-.17,.98]],[[-102.5,799,87.5],[.68,-.73,.05]]],{mer:[-102.5,799,87.5],it:4.2,don:12},{dalga:.4,ince:1.2}); K.oynat('bas',{eks:Z,aci:-12,mer:FB,t:[1,1,0]}).oynat('saft',{t:[-3,3,1],eks:Y,aci:-7,mer:[-108,790,88],uc:fUc(780)}); eti(o,'Çok parçalı orta boyun',[-102,800,103],K.parcalar[0]); })},
      {ad:'B2.3 makaslama',...T['Pauwels femur boynu kırıkları'].tip['Tip III']}]},
    '31B3':tro((K,o)=>{ K.blok('ana','bas',[[BZ,[.806,.592,.1]],[[-115,815,80],[1,0,0]]]).oynat('bas',{eks:Z,aci:-9,mer:FB}).oynat('ana',{t:[-3,4,1],eks:Y,aci:-6,mer:[-108,790,88],uc:fUc(770)}); eti(o,'Boyun tabanı',[-104,800,103],'bas'); },{odak:[-100,800,85],yon:[-.12,.02,1],cap:92}),
    '31C':{alt:[{ad:'C1 split',...T['Pipkin femur başı kırıkları'].tip.II},{ad:'C2 depresyon',odak:[-84,826,93],yon:[-.35,.9,.95],cap:74,yalniz:[],kur:o=>{ const K=o.kemik('femur'); gomuk(K,'ana','cok',[-84,842.5,98],7.5,5,{h:8,yon:-1,aci:8}); eti(o,'Gömülmüş eklem yüzü',[-84,842,98],'cok'); }}]}}};

  /* ---------- subtrokanterik ---------- */
  const sub=(f,x)=>({odak:[-108,742,86],yon:[-.3,.03,1],cap:152,...LEG,...x,kur:o=>f(o.kemik('femur'),o)});
  const PF=[[-117,813,82],[-1,-.08,.05]];                       // piriformis fossasından subtrokanterik düzeye inen hat
  const rt=(f,k,ad)=>sub((K,o)=>{ K.kes('ana',[-108,721,88],[.12,1,.1],'ust','saft',SK); if(f) K.kes('ust',...PF,'lat','ust',{dalga:.8}); if(k) K.blok('ust','kt',KTU);
    const p=PRO(.8); K.oynat('ust',p).oynat('saft',DIS(720,.9)); if(f) K.oynat('lat',{...p,t:[-6,2,1]}); if(k) K.oynat('kt',{t:[11,3,0],eks:Z,aci:-6,mer:[-92,750,74]}); ad.forEach(e=>eti(o,...e)); },{odak:[-105,768,85],cap:150,...(k?{yon:[.12,.03,1]}:0)});
  const eF=['Piriformis fossasına uzanım',[-117,811,90],'lat'], eK=['Küçük trokanter ayrılmış',[-88,752,72],'kt'], eKs=['Küçük trokanter sağlam',[-87,757,72],'ust'], eFs=['Piriformis fossası sağlam',[-117,812,88],'ust'];
  T['Russell Taylor subtrokanterik kırıklar']={tip:{IA:rt(0,0,[eFs,eKs]),IB:rt(0,1,[eFs,eK]),IIA:rt(1,0,[eF,eKs]),IIB:rt(1,1,[eF,eK])}};
  const IIB=[[-111,736,87],[.76,.6,.25]], IIC=[[-109,743,86],[.8,-.52,-.25]];
  T['Seinsheimer subtrokanterik femur kırıkları']={tip:{
    I:sub((K,o)=>{ K.kes('ana',...IIB,'ust','saft',SK).oynat('ust',{t:[.8,.6,.3]}); eti(o,'Kayma 2 mm’nin altında',[-112,738,101],'ust'); }),
    IIA:sub((K,o)=>{ K.kes('ana',[-108,724,88],[.03,1,0],'ust','saft',SK).oynat('ust',PRO(.9)).oynat('saft',DIS(722,1)); eti(o,'Transvers hat',[-108,725,103],'ust'); }),
    IIB:sub((K,o)=>{ K.kes('ana',...IIB,'ust','saft',SK).oynat('ust',PRO(.8)).oynat('saft',{t:[2,-5,-2.5],uc:[[-107,712,89],[-90,470,85]]}); eti(o,'Küçük trokanter proksimal parçada',[-87,757,72],'ust'); }),
    IIC:sub((K,o)=>{ K.blok('ana','saft',[IIC,[[-100,779,80],[0,-1,0]]],SK).oynat('ana',PRO(.8)).oynat('saft',{t:[9,5,-1],uc:[[-107,722,88],[-90,470,85]]}); eti(o,'Küçük trokanter distal parçada',[-87,757,72],'saft'); }),
    IIIA:sub((K,o)=>{ K.blok('ana','kt',[[[-98,774,74],[-.35,-1,.1]],[[-97.5,735,82],[.955,.16,-.25]]],{dalga:.6}).kes('ana',...IIB,'ust','saft',SK); K.oynat('ust',PRO(.8)).oynat('saft',{t:[1,-5,-2.5],uc:[[-107,712,89],[-90,470,85]]}).oynat('kt',{t:[13,0,-1],eks:Z,aci:-5,mer:[-92,745,75]}); eti(o,'Küçük trokanter ve distal sivri uç',[-88,745,74],'kt'); },{yon:[.1,.03,1]}),
    IIIB:sub((K,o)=>{ K.kes('ana',[-108,728,88],[.6,.8,.1],'ust','saft',SK).blok('saft','kel',[[[-104,712,89],[.72,.69,.05]]],SK); K.oynat('ust',PRO(.8)).oynat('saft',DIS(700,1)).oynat('kel',{t:[13,-1,2],eks:Z,aci:-9,mer:[-95,715,89]}); eti(o,'Kelebek parça',[-94,716,96],'kel'); }),
    IV:sub((K,o)=>{ K.kes('ana',[-108,745,84],[.3,1,.1],'ust','ara',SK).kes('ara',[-108,700,91],[-.25,1,.1],'ara','saft',SK).parcala('ara','p',[[[-109,722,88],[.95,.1,.3]],[[-108,722,88],[.25,.9,-.35]],[[-108,722,88],[.35,-.2,.9]]],{mer:[-108,722,88],it:6,don:12,t:[0,0,1]},SK); K.oynat('ust',PRO(.7)).oynat('saft',{t:[3,4,-2],uc:[[-107,698,91],[-90,470,85]]}); eti(o,'Dört ya da daha çok parça',[-108,722,104],K.parcalar[0]); }),
    V:sub((K,o)=>{ K.kes('ana',[-108,722,88],[.35,1,.1],'ust','saft',SK).kes('ust',[-126,800,80],[-.9,-.12,.15],'bt','ust',{dalga:.9}); K.oynat('ust',PRO(.8)).oynat('saft',DIS(720,1)).oynat('bt',{...PRO(.8),t:[-7,5,-1]}); eti(o,'Büyük trokantere uzanım',[-139,800,84],'bt'); eti(o,'Subtrokanterik hat',[-108,724,103],'ust'); })}};
  /* Fielding: düzeyler küçük trokanterin tepesinden (y 757) ölçülür, bantlar 2,5 / 5 / 7,5 cm */
  const fld=(y,ad,i)=>sub((K,o)=>{ [757,732,707,682].forEach(q=>K.fiz([-108,q,88],Y,.45,null,[.35,.6,.95])); K.kes('ana',[-108,y,88],[.12,1,.08],'ust','saft',SK).oynat('ust',{t:[-.5,2,1]}).oynat('saft',{t:[1,-1.5,-1],uc:[[-107,y,88],[-90,470,85]]}); eti(o,ad,[-108,y+1,102],'ust'); o.etiket(i<1?'2,5 cm':i<2?'5 cm':'7,5 cm',[-93,[732,707,682][i],91],'femur','saft'); },{odak:[-106,732,88],cap:158});
  T['Fielding subtrokanterik kırıklar']={not:'Mavi çizgiler küçük trokanterin tepesinden başlayarak 0, 2,5, 5 ve 7,5 cm’yi gösterir. Tip II ve III mesafeleri kaynaklarda farklı verilir; burada tablodaki değerler (2,5–5 ve 5–7,5 cm) kullanılmıştır.',tip:{'Tip I':fld(757,'Küçük trokanter düzeyi',0),'Tip II':fld(720,'2,5–5 cm distalde',1),'Tip III':fld(695,'5–7,5 cm distalde',2)}};

  /* ---------- femur şaftı ---------- */
  const WS={kor:5.5,kanal:1,dalga:.9}, WU=[[-97,615,95],[-105,760,86]], WA=[[-95,600,95],[-88,450,82]];
  const win=(p,n,t,ad,b)=>({odak:[-96,606,95],yon:[-.2,.04,1],cap:128,gizle:[...ONKOL],kur:o=>{ const K=o.kemik('femur').kes('ana',[-96,611,95],[.12,1,.05],'ust','alt',WS); if(p) K.blok('alt','kel',[[p,n]],WS).oynat('kel',{t,eks:Z,aci:b||8,mer:[-107,600,95]}); K.oynat('ust',{t:[-.6,1.6,.4],uc:WU}).oynat('alt',{t:[.8,-1.2,-.6],uc:WA}); eti(o,ad,p?[-108,602,97]:[-96,612,110],p?'kel':'ust'); }});
  T['Winquist–Hansen femur şaft kominüsyonu']={tip:{
    0:win(0,0,0,'Kominüsyon yok'),I:win([-108.5,605.5,95],[-.75,.66,0],[-5,-1,1],'Küçük kelebek parça'),II:win([-103,600,95],[-.87,.5,0],[-7,-2,1],'Korteks temasının en az yarısı korunur'),III:win([-99,592,95],[-.87,.49,0],[-9,-2,1],'Korteks temasının yarısından azı kalır',9),
    IV:{odak:[-96,606,95],yon:[-.2,.04,1],cap:140,gizle:[...ONKOL],kur:o=>{ const K=o.kemik('femur').kes('ana',[-98,631,96],[.2,1,.1],'ust','ara',WS).kes('ara',[-94,581,95],[-.2,1,-.1],'ara','alt',WS).parcala('ara','p',[[[-96,606,95],[.9,.12,.4]],[[-96,606,95],[-.3,.9,.3]],[[-96,606,95],[.4,-.15,-.9]]],{mer:[-96,606,95],it:6.5,don:12},WS); K.oynat('ust',{t:[-1,3,1],uc:[[-98,633,96],[-105,760,86]]}).oynat('alt',{t:[1,-2,-1],uc:[[-94,579,95],[-88,450,82]]}); eti(o,'Ana parçalar arasında temas yok',[-96,606,110],K.parcalar[0]); }}}};

  /* ---------- Hoffa: lateral kondil, yandan bakış. Tip I düzlemi posterior korteksin uzantısıdır; II’de parça kondilin arka bölümünün %75, %50 ve %25’idir ---------- */
  const HN=[0,.155,-1], hof=(d,h,ad,k)=>df((K,o)=>{ K.blok('ana','hoffa',[[[-79,425,60],[-1,0,0]],h||[[-95,455,66-d],HN]],{dalga:.5,ince:1.3}).oynat('hoffa',{t:[-1,k||4,-5],eks:X,aci:-5,mer:[-95,430,52]}); o.etiket(ad,[-110,h?424:430,h?52:(46-d*.12)],'femur','hoffa'); },{yon:[-1,.05,-.12],odak:[-85,440,72],cap:108});
  T['Letenneur Hoffa kırıkları']={not:'Lateral kondil üzerinde çizilmiştir. Tip II alt gruplarının düzeyi, arka kondil derinliğinin yaklaşık %75, %50 ve %25’i alınarak yerleştirilmiştir.',tip:{'Tip I':hof(0,0,'Posterior korteks çizgisinde, bütün posterior kondil'),
    'Tip II':{alt:[{ad:'IIa',...hof(4.8,0,'Posterior korteks çizgisine yakın')},{ad:'IIb',...hof(9.7,0,'Posterior kondilin ortasından')},{ad:'IIc',...hof(14.5,0,'En posteriorda, küçük parça')}]},'Tip III':hof(0,[[-95,450,64],[0,-.39,-.92]],'Oblik hat',1)}};

  /* ---------- tibia platosu ---------- */
  const US={yon:[-.06,1,.4],odak:[-78,392,70],cap:92,soluk:[],yalniz:['fibula','talus','kalkaneus','orta-ayak','metatars','ayak-falanks']};   // üstten: gövde ve femur gizli; ayak, önün nerede olduğunu gösterir
  const tE=(o,ad,p,k)=>o.etiket(ad,p,'tibia',k), IP={dalga:.6,ince:1.5};
  const PMK=[[[-55,399,60],[.12,.62,-.77]],[[-72,398,55],[1,0,0]]];     // posteromedial koronal parça
  const rim=(K,l,h)=>K.blok('ana','ken',l,{dalga:.4,ince:1.2}).oynat('ken',h);
  T['Hohl Moore tibia plato kırıklı çıkıkları']={tip:{
    I:plato((K,o)=>{ K.blok('ana','pm',PMK,IP).oynat('pm',{t:[1,-6,-5],eks:X,aci:-6,mer:[-55,395,50]}); tE(o,'Posteromedial koronal parça',[-52,390,42],'pm'); },{yon:[1,.45,-.55],odak:[-66,380,66]}),
    II:{alt:[{ad:'Medial kondil',...plato((K,o)=>{ K.kes('ana',[-86,403,70],[.8,.6,.05],'med','ana',IP).oynat('med',{t:[5,-5,0],eks:Z,aci:-3,mer:[-60,385,70]}); tE(o,'Medial kondil ve eminensler',[-55,392,90],'med'); },{yon:[.2,.55,1]})},{ad:'Lateral kondil',...plato((K,o)=>{ K.kes('ana',[-60,403,70],[-.68,.73,.05],'lat','ana',IP).oynat('lat',{t:[-5,-4,0],eks:Z,aci:3,mer:[-92,385,70]}); tE(o,'Lateral kondil ve eminensler',[-104,392,88],'lat'); },{yon:[-.25,.6,1]})}]},
    III:plato((K,o)=>{ rim(K,[[[-109.5,396,74],[-.98,.18,0]],[[-112,390,74],[0,1,0]],[[-112,396,64],[0,0,1]],[[-112,396,83],[0,0,-1]]],{t:[-4,5,0],eks:Z,aci:-10,mer:[-111,394,74]}); tE(o,'Lateral kenar avulsiyonu',[-114,395,76],'ken'); },{yon:[-1,.5,.75],odak:[-88,385,72]}),
    IV:plato((K,o)=>{ rim(K,[[[-104,394,76],[-.93,0,.36]],[[-108,387,76],[0,1,0]],[[-108,396,64],[0,0,1]]],{t:[-1.5,-6,1],eks:Z,aci:12,mer:[-106,392,78]}); tE(o,'Çökmüş plato kenarı',[-110,394,80],'ken'); },{yon:[-1,.75,.8],odak:[-88,385,72]}),
    V:plato((K,o)=>{ K.kes('ana',...latYar,'lat','orta',IP).kes('orta',...medYar,'med','orta',IP).blok('orta','emi',[[[-77,393,70],[0,1,0]]],IP); K.oynat('lat',{t:[-7,-3,1]}).oynat('med',{t:[7,-4,0]}).oynat('emi',{t:[0,6,0]}); tE(o,'Lateral kondil',[-108,386,85],'lat'); tE(o,'Medial kondil',[-48,386,85],'med'); tE(o,'İnterkondiler eminens',[-74,404,68],'emi'); tE(o,'Şaft',[-78,350,100],'orta'); },{yon:[0,.45,1]})}};
  /* Kfuri–Schatzker: ekvator, fibula başındaki dış yan bağ tutunmasından medialde yüzeyel iç yan bağın arka kenarına uzanır */
  const EKV=[[-78,395,57],[.09,0,1]], ORTA=[[-73,395,62],[1,0,0]], yuz=(x,y)=>y>378, MAV=[.35,.6,.95];
  const AL=[[[-96,404,78],[-.74,.42,.52]]], PL=[[[-98,402,59],[-.42,.42,-.8]],[[-75,398,50],[-1,0,0]]], AM=[[[-58,404,80],[.5,.5,.71]]], PMQ=[[[-56,402,54],[.3,.52,-.8]],[[-72,398,50],[1,0,0]]];
  const kad=(l,x)=>plato((K,o)=>{ K.fiz(...EKV,.4,yuz,MAV).fiz(...ORTA,.4,yuz,MAV); l.forEach(([b,ad,t,e,p])=>{ K.blok('ana',ad,b,IP).oynat(ad,{t}); tE(o,e,p,ad); }); if(x&&x.cok) x.cok.forEach(([c,r,ad])=>{ cokuk(K,'ana','c'+ad,c,r,6,0); tE(o,'Çökme',c,'c'+ad); }); },{...US,...x});
  const oAL=[AL,'al',[-5,-1,4],'Anterolateral (a)',[-107,398,84]], oPL=[PL,'pl',[-3,-1,-6],'Posterolateral (p)',[-104,398,53]], oPM=[PMQ,'pm',[3,-2,-6],'Posteromedial (p)',[-54,396,44]], oAM=[AM,'am',[4,-1,5],'Anteromedial (a)',[-48,398,84]];
  const SC=T['Schatzker'].tip, DIK=[-.06,1,.1];   // DIK: arka kenardaki çökme önden eğik bakışta görünmez
  T['Kfuri–Schatzker revize tibia plato sınıflaması (2018)']={not:'Üstten bakışta mavi çizgiler sanal ekvatoru ve iki kolonun sınırını gösterir. Tip III ekleri de ekvatora göredir: A anterior, P posterior.',tip:{
    'Tip I':{alt:[{ad:'Anterolateral',...kad([oAL])},{ad:'Posterolateral',...kad([oPL])}]},
    'Tip II':{alt:[{ad:'Anterolateral',...kad([oAL],{cok:[[[-90,398,74],6,'1']]})},{ad:'Posterolateral',...kad([oPL],{cok:[[[-93,398,65],5.5,'1']]})},{ad:'Her ikisi',...kad([oAL,oPL],{cok:[[[-90,398,68],6,'1']]})}]},
    'Tip III':{alt:[{ad:'III A, anterior',...kad([],{cok:[[[-95,398,74],6,'1']],yon:DIK})},{ad:'III P, posterior',...kad([],{cok:[[[-96,398,53.3],4,'1']],yon:DIK})},{ad:'III A+P, her ikisi',...kad([],{cok:[[[-95,398,74],6,'1'],[[-96,398,53.3],4,'2']],yon:DIK})}]},
    'Tip IV':{alt:[{ad:'Posteromedial',...kad([oPM])},{ad:'Anteromedial',...kad([oAM])},{ad:'Tüm medial',...SC.IV}]},
    'Tip V':{alt:[{ad:'İki kondil',...SC.V},{ad:'Örnek: AL ve PM',...kad([oAL,oPM])}]},'Tip VI':SC.VI,
    'Kadran etiketi':kad([[PMQ,'pm',[3,-2,-6],'PM: posteromedial kırık',[-54,396,44]]],{ek:1})}};
  T['Kfuri–Schatzker revize tibia plato sınıflaması (2018)'].tip['Kadran etiketi'].kur=(k=>o=>{ k(o); [['AL',[-98,400,82]],['PL',[-98,398,52]],['AM',[-54,400,78]]].forEach(([a,p])=>tE(o,a,p,'ana')); })(T['Kfuri–Schatzker revize tibia plato sınıflaması (2018)'].tip['Kadran etiketi'].kur);
  /* Luo: O tibial çıkıntıların orta noktası; A tüberositas, C fibula başının ön ucu, D posteromedial köşe */
  const O=[-72.5,62], hat=([x,z])=>{ const d=[x-O[0],z-O[1]], l=Math.hypot(...d); return [[O[0],395,O[1]],[d[1]/l,0,-d[0]/l],.4,(a,b,c)=>b>376&&(a-O[0])*d[0]+(c-O[1])*d[1]>0,MAV]; };
  const oA=[-85,103], oC=[-116,72], oD=[-47,43], onC=[[-72.5,395,62],[.224,0,.975]], onD=[[-72.5,395,62],[.597,0,.802]];
  const luo=(l,cok)=>plato((K,o)=>{ [oA,oC,oD].forEach(p=>K.fiz(...hat(p))); l.forEach(([b,ad,t,e,p])=>{ K.blok('ana',ad,b,IP).oynat(ad,{t}); tE(o,e,p,ad); }); (cok||[]).forEach((c,i)=>{ cokuk(K,'ana','c'+i,c,6.5,6,0); tE(o,'Çökme',c,'c'+i); }); tE(o,'A',[-85,380,102],'ana'); tE(o,'C',[-112,392,71],'ana'); tE(o,'D',[-48,393,43],'ana'); },US);
  const kL=[[[[-90,404,72],[-.86,.5,.1]],onC],'lat',[-6,-1,2],'Lateral kolon',[-106,397,80]], kM=[[[[-60,404,70],[.86,.5,.05]],onD],'med',[6,-2,1],'Medial kolon',[-46,396,72]];
  const kP=[[[[-60,401,53],[.1,.5,-.86]],[[-73,398,50],[1,0,0]]],'pm',[1,-2,-7],'Posterior kolon, posteromedial',[-58,395,42]], kPl=[[[[-97,401,58],[-.1,.5,-.86]],[[-73,398,50],[-1,0,0]]],'pl',[-1,-1,-6],'Posterior kolon, posterolateral',[-96,397,51]];
  T['Luo üç kolon (BT) tibia plato sınıflaması']={not:'Üstten bakış; mavi çizgiler OA, OC ve OD’dir. OD, özgün yayındaki gibi proksimal tibianın posteromedial köşesine çizilmiştir; posterior sulkus posterior kolonu medial ve lateral bölüme ayırır.',tip:{
    'Sıfır kolon':luo([],[[-97,398,72]]),'Tek kolon':{alt:[{ad:'Lateral kolon',...luo([kL])},{ad:'Medial kolon',...luo([kM])},{ad:'Posterior kolon',...luo([kP])}]},
    'İki kolon':{alt:[{ad:'Lateral ve posterior',...luo([kL,kPl],[[-90,398,69]])},{ad:'Medial ve posterior',...luo([kM,kP])}]},'Üç kolon':luo([kL,kM,kP])}};

  /* ---------- patella: ossifikasyon varyantları. Kenarlar düzgün ve sklerotiktir; kayıttaki 'varyant' işareti kırık dilini ve sesini kapatır ---------- */
  const PS={dalga:.18,ince:1,kor:.9,skleroz:1}, var_=(l,x)=>({...pat((K,o)=>{ l.forEach(([b,ad,t,e,p],i)=>{ K.blok('ana',ad,b,PS).oynat(ad,{t}); o.etiket(e,p,'patella',ad); }); o.etiket('Ana patella',[-78,416,115],'patella','ana'); },x)});
  const YOK='Gelişimsel bir varyanttır, kırık değildir. Parçanın kenarları bu nedenle düzgün ve sklerotik çizilmiştir.';
  const pSL=[[[[-94.5,427,105],[-.74,.67,0]]],'sl',[-1.6,1.4,0],'Superolateral parça',[-100,431,107]], pLa=[[[[-97.5,415,105],[-1,.02,0]]],'la',[-1.8,0,0],'Lateral parça',[-101,415,108]], pLk=[[[[-97.5,413,105],[-1,.02,0]],[[-99,420,105],[0,-1,0]]],'la',[-1.8,-.6,0],'Lateral parça',[-101,411,108]];
  T['Saupe bipartit patella sınıflaması']={varyant:1,not:YOK,tip:{I:var_([[[[[-84,404.5,105],[0,-1,0]]],'alt',[0,-1.8,0],'İnferior kutup',[-84,400,108]]]),II:var_([pLa]),III:var_([pSL])}};
  T['Oohashi bipartit ve tripartit patella sınıflaması']={varyant:1,not:YOK,tip:{'Superolateral bipartit':var_([pSL]),'Lateral bipartit':var_([pLa]),'Superolateral ve lateral tripartit':var_([pSL,pLk]),
    'Superolateral tripartit':var_([[[[[-93,428,105],[-.74,.67,0]],[[-96,430,105],[.67,.74,0]]],'s1',[-1,2,0],'Superolateral parça',[-94,434,106]],[[[[-94,427,105],[-.74,.67,0]]],'s2',[-2,.9,0],'Superolateral parça',[-102,425,107]]])}};

  const AP=AO+'proximal-femur/', PK='https://pubmed.ncbi.nlm.nih.gov/';
  kay({
    'Boyd Griffin trokanterik kırıklar':[['Trokanterik ve subtrokanterik sınıflamalar, derleme',PM+'PMC6345285'],['Radiopaedia: trokanterik kırık (Boyd–Griffin)','https://images.radiopaedia.org/articles/trochanteric-fracture?lang=gb']],
    'AO/OTA proksimal femur (31A trokanterik, 31B boyun) – 2018':[['Radiopaedia: AO/OTA proksimal femur',RP+'94090'],['AO Surgery Reference: intertrokanterik (31A3) kırık',AP+'trochanteric-fracture-intertrochanteric/definition'],['AO Surgery Reference: posteromedial tutulumlu pertrokanterik kırık',AP+'trochanteric-fracture-simple-pertrochanteric-with-posteromedial-involvement/definition']],
    'Russell Taylor subtrokanterik kırıklar':[['Trokanterik ve subtrokanterik sınıflamalar, derleme',PM+'PMC6345285']],
    'Seinsheimer subtrokanterik femur kırıkları':[['Vikipedi (İngilizce): Seinsheimer','https://en.wikipedia.org/wiki/Seinsheimer_classification'],['Wheeless: Seinsheimer sınıflaması','https://www.wheelessonline.com/bones/femur/seinsheimers-classification-of-subtrochanteric-frxs/'],['Seinsheimer 1978, PubMed',PK+'649632/']],
    'Fielding subtrokanterik kırıklar':[['Trokanterik ve subtrokanterik sınıflamalar, derleme (2,5–5 ve 5–7,5 cm)',PM+'PMC6345285'],['Radiopaedia: Fielding, çizim','https://radiopaedia.org/cases/40179']],
    'Winquist–Hansen femur şaft kominüsyonu':[['Radiopaedia: Winquist sınıflaması',RP+'winquist-classification-of-femoral-shaft-fractures-1'],['Washington Üniversitesi: Winquist–Hansen',UW+'11-lower-extremity/winquist-and-hansen-classification-of-femoral-fractures']],
    'Letenneur Hoffa kırıkları':[['Letenneur tipleri, şekil',PM+'PMC6408088/figure/F1'],['Hoffa kırıkları, derleme',PM+'PMC5990301'],['Tip II alt gruplarının oranları','https://www.scielo.org.mx/pdf/amga/v22n2/1870-7203-amga-22-02-121.pdf']],
    'Hohl Moore tibia plato kırıklı çıkıkları':[['Moore sınıflaması, derleme',PM+'PMC7273752'],['WikiDoc: tibia plato sınıflamaları','https://wikidoc.org/index.php/Tibial_plateau_fracture_classification']],
    'Kfuri–Schatzker revize tibia plato sınıflaması (2018)':[['Kfuri ve Schatzker 2018, PubMed','https://www.pubmed.gov/30526924/'],['Radiopaedia: Kfuri–Schatzker','https://www.radiopaedia.org/articles/kfuri-and-schatzker-classification-of-tibial-plateau-fractures-1?lang=us']],
    'Luo üç kolon (BT) tibia plato sınıflaması':[['Üç kolon sınıflaması ve köşe noktaları',PM+'PMC3848575'],['Üç kolon kavramı, derleme',PM+'PMC11745588']],
    'Saupe bipartit patella sınıflaması':[['Radiopaedia: bipartit ve multipartit patella','https://Radiopaedia.org/articles/multipartite-patella?lang=us'],['Bipartit patella, derleme',PM+'PMC8366165']],
    'Oohashi bipartit ve tripartit patella sınıflaması':[['Oohashi ve ark. 2010','https://dx.doi.org/10.1007/s00167-010-1047-y'],['Radiopaedia: bipartit ve multipartit patella','https://Radiopaedia.org/articles/multipartite-patella?lang=us']]
  });
})();
