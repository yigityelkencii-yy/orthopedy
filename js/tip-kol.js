/* Tipe özgü kırıklar: kol, dirsek ve önkol. Ölçüler sağ taraf, milimetre (bkz. js/tip-kirik.js). */
'use strict';
(()=>{
  const {X,Y,Z,RP,PM,UW,BEDEN,mBol,mKen,ole,TC,isin,cekme,F_O,KA,kay}=TIPY, T=TIPLER, SZ=T['Schatzker olekranon kırıkları'].tip;
  const GOVDE=[...BEDEN,'*torakal'], ONK=['olekranon','radius-basi','ulna-saft','radius-saft'], ELI=['skafoid','karpal','metakarp','el-falanks'], RADEL=['radius-basi','radius-saft','distal-radius',...ELI];
  const M={dalga:.6,kor:1.4,ince:1.3}, E={dalga:.35,kor:.9,ince:1}, SF={dalga:.9,kor:3,kanal:1,ince:1.5}, C={dalga:.35,ince:1.1,kor:.7};

  /* ---------- koronoid ---------- */
  const kr=(f,x)=>({odak:[-210,1039,66],yon:[.25,1,.7],cap:36,gizle:['humerus-saft','distal-humerus'],soluk:['radius-basi','radius-saft'],...x,kur:o=>f(o.kemik('ulna'),o)});
  const ON=[[-209,1041,60],Z], ucu=d=>[[-209,1047-d*.64,76.5-d*.77],KA], ud=(d,ad)=>kr((K,o)=>{ K.blok('ana','uc',[ON,ucu(d),[[-207,1043,74],[-1,0,.1]]],C).oynat('uc',{t:[-.4,1.8,2]}); o.etiket(ad,[-212,1043,76],'ulna','uc'); });
  const amf=(P,n,t,ad,p,ek)=>kr((K,o)=>{ K.blok('ana','am',[[P,n],...(ek||[])],C).oynat('am',{t}); o.etiket(ad,p,'ulna','am'); });
  const bazis=(K,o)=>{ K.blok('ana','kor',[[[-211,1036,62.5],[0,.3,.95]],[[-211,1050,66],[0,-1,0]]],{...C,dalga:.6}).oynat('kor',{t:[0,2.2,3.4]}); o.etiket('Koronoid bazis',[-211,1040,75],'ulna','kor'); };
  T['O’Driscoll koronoid kırıkları: morfoloji ve alt tipler']={tip:{
    '1.1':ud(2,'Uç, en çok 2 mm'),'1.2':ud(4.6,'Uç, 2 mm’den büyük'),
    '2.1':amf([-205,1040,70],[.76,.25,.65],[3,.8,2.6],'Anteromedial kenar',[-202,1037,70]),
    '2.2':amf([-208,1040,70.5],[.42,.28,.86],[1.6,1.2,3.4],'Anteromedial kenar ve uç',[-207,1041,75]),
    '2.3':amf([-206,1038,66],[.9,.3,.3],[3.6,.4,1.4],'Anteromedial kenar ve sublime tüberkül',[-199.5,1035,66],[[[-200,1038,57.5],Z],[[-200,1046,60],[0,-1,.2]]]),
    '3.1':kr((K,o)=>bazis(K,o),{yon:[-.8,.35,.8],cap:46,odak:[-211,1038,63],gizle:[...GOVDE,'humerus-saft','distal-humerus'],karsi:1}),
    '3.2':kr((K,o)=>{ K.kes('ana',TC,isin(28),'ole','ana',M).oynat('ole',{t:[0,4,-1.5]}); bazis(K,o); o.etiket('Olekranondan geçen hat',[-214,1053,42],'ulna','ole'); },{yon:[-1,.25,.35],cap:62,odak:[-211,1040,59],gizle:[...GOVDE,'humerus-saft','distal-humerus'],karsi:1})}};

  /* ---------- humerus distal üçte bir ---------- */
  const HL={t:[-7,8,2],eks:Z,aci:5,mer:[-210,1060,62]};
  T['Holstein–Lewis kırığı']={tip:{Patern:{odak:[-207,1118,62],yon:[-.35,.04,1],cap:150,kur:o=>{ const K=o.kemik('humerus'); K.kes('ana',[-204.5,1134,60],[-.88,-.44,.22],'dis','ana',{...SF,dalga:1.1}).oynat('dis',HL); o.tasi(ONKOL,HL.t,HL); o.etiket('Distal parça: üst ucu laterale kayar, yukarı çıkar',[-215,1140,62],'humerus','dis'); o.etiket('Radial sinir kırık düzeyinde',[-196,1126,66],'humerus','ana'); }}}};

  /* ---------- distal humerus: kolonlar ---------- */
  const hum=(f,x)=>({odak:[-210,1069,62],yon:[0,.05,1],cap:74,gizle:ONK,...x,kur:o=>f(o.kemik('humerus'),o)});
  const FO=[-211,1066.5,60], DIK=[-211.5,1056,62], tek=(P,n,t,h,ad,p,x)=>hum((K,o)=>{ K.kes('ana',P,n,'kol','ana',M).oynat('kol',{t,...h}); o.etiket(ad,p,'humerus','kol'); },x);
  const LK={eks:Z,aci:6,mer:[-226,1062,62]}, MK={eks:Z,aci:-6,mer:[-196,1062,62]};
  const T_=(y)=>(K)=>K.kes('ana',[-211,y,59],[.03,-1,.05],'dis','ana',M).kes('dis',DIK,[-1,0,.05],'lat','med',M);
  const iki=(f,ad,p,h)=>hum((K,o)=>{ f(K); K.oynat('lat',{t:[-2.6,-1.8,.8],...LK,...(h&&h.lat)}).oynat('med',{t:[2.6,-2,.6],...MK,...(h&&h.med)}); if(h&&h.ek) h.ek(K,o); o.etiket(ad,p,'humerus',(h&&h.par)||'lat'); });
  const kol=(ad,n,s)=>K=>K.blok('ana',ad,[[FO,n],[ad==='lat'?DIK:[-211.5,1056,62],[ad==='lat'?-1:1,0,0]]],M);   // çatallanma noktasından kortekse çıkan kolon parçası
  const nL=[-.618,-.786,0], nM=[.707,-.707,0];
  const kapB=(K,x,ad,z)=>K.blok('ana',ad,[[[-226,1057,z||63],[0,-.28,.96]],[[x,1055,66],[-1,0,.08]],[[-226,1070.5,66],[0,-1,.15]]],E), KP={t:[0,5.5,5],eks:X,aci:-24,mer:[-226,1057,68]};
  const trB=(K,ad)=>K.blok('ana',ad,[[[-210,1055,64],[0,-.28,.96]],[[-221.8,1055,66],[1,0,-.05]],[[-193.5,1050,66],[-1,0,0]],[[-210,1067,66],[0,-1,.15]]],E), TR={t:[1.5,4,4.5],eks:X,aci:-18,mer:[-210,1053,70]};
  const kv=(f,x)=>hum(f,{odak:[-222,1057,66],yon:[-.6,.12,1],cap:54,...x});
  const tKap=kv((K,o)=>{ kapB(K,-222.4,'kap').oynat('kap',KP); o.etiket('Kapitellum: öne ve yukarı kaymış',[-233,1056,73],'humerus','kap'); }), tTro=kv((K,o)=>{ trB(K,'tro').oynat('tro',TR); o.etiket('Troklea',[-208,1052,76],'humerus','tro'); },{yon:[-.1,.12,1],odak:[-214,1057,66]});
  const tMcK=(x,ad)=>kv((K,o)=>{ kapB(K,-222.4,'kap'); K.blok('ana','tr',[[[-210,1055,64],[0,-.28,.96]],[[-222.4,1055,66],[1,0,-.08]],[[x,1050,66],[-1,0,0]],[[-210,1067,66],[0,-1,.15]]],E); [['kap',1],['tr',1]].forEach(([a])=>K.oynat(a,{...KP,mer:[-219,1057,68]})); o.etiket(ad,[-226,1056,73],'humerus','kap'); },{yon:[-.4,.12,1],odak:[-218,1057,66]});
  const epi=(P,n,t,h,ad,p,x)=>tek(P,n,t,h,ad,p,x);
  const tk=(y,g,ad,h)=>hum((K,o)=>{ K.kes('ana',[-211,y,58],[0,-1,g],'dis','ana',M).oynat('dis',h); o.tasi(ONKOL,h.t,h); o.etiket(ad,[-236,y-6,62],'humerus','dis'); },{yon:[-1,.05,.12],cap:92,odak:[-212,1068,60],gizle:GOVDE,karsi:1});
  const EXT={t:[0,2,-6],eks:X,aci:14,mer:[-211,1078,56]}, FLX={t:[0,2,6],eks:X,aci:-14,mer:[-211,1078,62]};
  T['Jupiter–Mehne distal humerus kırıkları']={tip:{
    'İntraartiküler tek kolon':{alt:[{ad:'Lateral kolon',...tek([-224,1066,60],[-.88,-.47,0],[-3.4,-1.4,1],LK,'Lateral kolon',[-236,1062,62])},{ad:'Medial kolon',...tek([-198,1064,60],[.8,-.6,0],[3.4,-2,.8],MK,'Medial kolon',[-186,1062,62])}]},
    'İntraartiküler iki kolon':{alt:[
      {ad:'Yüksek T',...iki(T_(1080),'Enine hat fossanın üst sınırında',[-230,1076,62])},
      {ad:'Alçak T',...iki(T_(1066),'Enine hat trokleanın hemen üstünde',[-230,1062,64])},
      {ad:'Y',...iki(K=>{ kol('lat',nL)(K); kol('med',nM)(K); },'İki kolonda oblik hat',[-234,1072,60])},
      {ad:'H',...iki(K=>{ K.blok('ana','tro',[[[-222.4,1055,62],[1,0,0]],[[-196.5,1050,62],[-1,0,0]],[[-211,1064,62],[0,-1,0]]],E); K.blok('ana','lat',[[FO,nL],[[-216,1056,62],[-1,0,0]]],M).blok('ana','med',[[FO,nM],[[-205,1056,62],[1,0,0]]],M); },'Troklea serbest parça',[-209,1050,76],{par:'tro',ek:K=>K.oynat('tro',{t:[0,-3.4,2.4],eks:X,aci:-10,mer:[-210,1054,66]})})},
      {ad:'Medial lambda',...iki(K=>{ kol('lat',[.355,-.935,0])(K); kol('med',[.74,-.67,0])(K); },'En üst hat medialden çıkar',[-190,1074,60],{par:'med'})},
      {ad:'Lateral lambda',...iki(K=>{ kol('lat',[-.67,-.74,0])(K); kol('med',[-.355,-.935,0])(K); },'En üst hat lateralden çıkar',[-234,1074,60])}]},
    Kapitellum:tKap, Troklea:tTro,
    'Eklem dışı – intrakapsüler':{alt:[{ad:'Yüksek, ekstansiyon',...tk(1080,-.5,'Distal parça arkada',EXT)},{ad:'Yüksek, fleksiyon',...tk(1080,.5,'Distal parça önde',FLX)},{ad:'Alçak, ekstansiyon',...tk(1071,-.28,'Distal parça arkada',EXT)},{ad:'Alçak, fleksiyon',...tk(1069,.35,'Distal parça önde',FLX)}]},
    'Eklem dışı – ekstrakapsüler':{alt:[{ad:'Medial epikondil',...epi([-192,1060,62],[.98,-.17,0],[3,-4,1.4],{eks:Z,aci:-10,mer:[-184,1060,64]},'Medial epikondil',[-181,1058,65])},{ad:'Lateral epikondil',...epi([-237.4,1064,60],[-.96,-.28,0],[-3,-3,1],{eks:Z,aci:10,mer:[-239,1064,60]},'Lateral epikondil',[-241,1064,58])}]}}};

  /* Milch: hat troklear oluğun lateralinden ya da içinden geçer */
  const mil=(P,n,t,h,ad,p,b)=>hum((K,o)=>{ K.kes('ana',P,n,'kn','ana',M).oynat('kn',{t,...h}); if(b) o.tasi(ONKOL,b); o.etiket(ad,p,'humerus','kn'); },{gizle:[],soluk:ONK,cap:78});
  T['Milch kondil kırıkları (erişkin ve pediatrik)']={tip:{
    'Milch I':{alt:[{ad:'Lateral kondil',...mil([-225.4,1048,64],[-.934,-.357,0],[-3.2,-1.6,1],LK,'Lateral troklear sırt sağlam',[-233,1056,72])},{ad:'Medial kondil',...mil([-212.4,1047,64],[.733,-.68,0],[3,-2.4,.8],MK,'Lateral troklear sırt sağlam',[-200,1048,78])}]},
    'Milch II':{alt:[{ad:'Lateral kondil',...mil([-212.4,1047,64],[-.811,-.585,0],[-5,-2,1],LK,'Lateral troklear sırt parçada',[-219,1052,75],[-5,-2,.6])},{ad:'Medial kondil',...mil([-224.8,1048,64],[.654,-.756,0],[4.6,-3,.8],MK,'Lateral troklear sırt parçada',[-219,1052,75],[4.6,-3,.5])}]}}};

  /* Riseborough–Radin: T hattı; ayrılma, frontal dönme, parçalanma */
  const rr=(l,m,ad,p,ek)=>hum((K,o)=>{ T_(1077)(K); K.oynat('lat',l).oynat('med',m); if(ek) ek(K,o); o.etiket(ad,p,'humerus','lat'); });
  T['Riseborough–Radin interkondiler (T/Y) kırıkları']={tip:{
    I:rr({t:[-.5,-.5,0]},{t:[.4,-.5,0]},'Kayma yok',[-226,1062,70]),
    II:rr({t:[-4,-2.4,.6]},{t:[4,-2.4,.6]},'Ayrılmış, dönme yok',[-230,1062,70]),
    III:rr({t:[-5,-2.4,2],eks:Z,aci:22,mer:[-228,1064,62]},{t:[5.5,-2.8,1.6],eks:Z,aci:-22,mer:[-196,1062,62]},'Kondiller dönmüş',[-230,1062,70]),
    IV:hum((K,o)=>{ T_(1077)(K); K.parcala('lat','l',[[[-226,1059,64],[.2,.35,1]],[[-222.6,1056,64],[1,.15,.1]],[[-230,1066,62],[.25,1,.1]]],{mer:[-222,1062,62],it:3.4,don:14,t:[-6,-3,1]},M).parcala('med','m',[[[-203,1054,66],[.2,.3,1]],[[-197,1056,64],[1,-.2,0]],[[-196,1066,62],[-.2,1,.1]]],{mer:[-202,1062,62],it:3.4,don:14,t:[7,-3.4,1]},M); o.etiket('Eklem yüzü parçalı, kondiller ayrık',[-226,1056,72],'humerus','laaa'); })}};

  /* ---------- olekranon ---------- */
  const GZ={gizle:GOVDE,karsi:1,soluk:['humerus-saft','distal-humerus','radius-basi','radius-saft']}, par4=K=>K.kes('ana',TC,isin(12),'ole','ana').kes('ana',TC,isin(66),'ara','ana').kes('ara',[-210,1041,50.5],[0,.6,.8],'a1','ara',{dalga:.5}).kes('ara',[-210,1038,45],[1,.3,0],'a2','a3');
  const kaymaz=ole((K,o)=>{ K.kes('ana',TC,isin(28),'ole','ana').oynat('ole',{t:[0,.8,-.2]}); o.etiket('Kayma yok',[-214,1053,42],'ulna','ole'); },GZ), kaymazP=ole((K,o)=>{ par4(K).oynat('ole',{t:[0,1,-.3]}).oynat('a1',{t:[0,.4,.2]}).oynat('a2',{t:[.6,.3,-.7]}).oynat('a3',{t:[-.6,.2,-.8]}); o.etiket('Çok parçalı, kayma yok',[-216,1038,42],'ulna','a3'); },GZ);
  const ONE=[0,6,16], cik=pr=>ole((K,o)=>{ if(pr){ par4(K).oynat('ole',{t:[0,5,-3]}).oynat('a1',{t:[0,4,7]}).oynat('a2',{t:[3,2,2]}).oynat('a3',{t:[-3,1,1]}).oynat('ana',{t:ONE}); } else K.kes('ana',TC,isin(40),'ole','ana').oynat('ole',{t:[0,3,-2]}).oynat('ana',{t:ONE}); o.tasi(ONKOL,ONE); o.etiket(pr?'Çok parçalı olekranon':'Olekranon kırığı',[-214,1053,42],'ulna','ole'); o.etiket('Önkol öne çıkık',[-235,1015,70],'radius-basi'); },{...F_O,soluk:[],gizle:GOVDE});
  const sar=S=>({...S,...GZ});
  T['Mayo olekranon kırıkları (Morrey)']={tip:{
    'I – Deplase değil':{alt:[{ad:'A, parçalanma yok',...kaymaz},{ad:'B, çok parçalı',...kaymazP}]},
    'II – Deplase, stabil':{alt:[{ad:'A, parçalanma yok',...ole((K,o)=>{ K.kes('ana',TC,isin(28),'ole','ana').oynat('ole',cekme); o.etiket('Kayma 3 mm’nin üstünde',[-214,1053,42],'ulna','ole'); },GZ)},{ad:'B, çok parçalı',...sar(SZ.D)}]},
    'III – Deplase, instabil':{alt:[{ad:'A, parçalanma yok',...cik(0)},{ad:'B, çok parçalı',...cik(1)}]}}};
  T['Colton olekranon kırıkları']={tip:{
    'I – Deplase değil':kaymaz,
    'IIA – Avülsiyon':ole((K,o)=>{ K.kes('ana',[-210,1056.4,50],[0,.96,-.28],'ole','ana',M).oynat('ole',{t:[0,8,-2],eks:X,aci:12,mer:[-210,1057,44]}); o.etiket('Küçük proksimal parça, triseps çeker',[-212,1060,48],'ulna','ole'); },GZ),
    'IIB – Oblik/transvers':{alt:[{ad:'Oblik',...sar(SZ.C)},{ad:'Transvers',...sar(SZ.A)}]},
    'IIC – Parçalı':sar(SZ.D),'IID – Kırıklı çıkık':cik(0)}};

  /* ---------- kapitellum ve troklea, koronal ---------- */
  const uc2=(K,o)=>{ kapB(K,-222.4,'kap'); trB(K,'tro'); };
  T['Bryan–Morrey kapitellum kırıkları ve McKee modifikasyonu']={tip:{
    I:tKap,
    II:kv((K,o)=>{ K.blok('ana','kab',[[[-232,1057,69.8],[0,-.22,.97]],[[-223,1055,66],[-1,0,.08]]],{...E,kor:.6}).oynat('kab',{t:[-.5,3.2,5],eks:X,aci:-16,mer:[-232,1057,72]}); o.etiket('Kıkırdak ağırlıklı ince parça',[-232,1056,73],'humerus','kab'); },{yon:[-1,-.12,.55],gizle:[...GOVDE,...ONK],karsi:1}),
    III:kv((K,o)=>{ kapB(K,-222.4,'kap').parcala('kap','k',[[[-232,1057,68],[1,.3,.1]],[[-232,1057,68],[-.2,1,.35]]],{mer:[-232,1056,63],it:3,don:16,t:[0,2.6,3.6]},E); o.etiket('Çok parçalı kapitellum',[-236,1060,71],'humerus','kba'); }),
    'IV — McKee':tMcK(-209,'Kapitellum ve trokleanın lateral yarısı')}};
  T['Dubberley kapitellum–troklea kırıkları']={tip:{
    1:{alt:[{ad:'Yalnız kapitellum',...tKap},{ad:'Lateral troklear kenarla',...kv((K,o)=>{ kapB(K,-222.4,'kap'); K.blok('ana','tr',[[[-218,1055,64],[0,-.28,.96]],[[-222.4,1055,66],[1,0,-.08]],[[-215.6,1050,66],[-1,0,0]],[[-218,1067,66],[0,-1,.15]]],E).oynat('kap',KP).oynat('tr',KP); o.etiket('Lateral troklear kenar parçada',[-219,1054,75],'humerus','tr'); },{yon:[-.4,.12,1]})}]},
    2:tMcK(-200.5,'Kapitellum ve troklea tek parça'),
    3:kv((K,o)=>{ uc2(K); K.oynat('kap',{...KP,t:[-1.5,5.5,5]}).oynat('tro',{...TR,t:[2.4,1.6,6.5]}); o.etiket('Kapitellum',[-233,1056,73],'humerus','kap'); o.etiket('Troklea, ayrı parça',[-208,1052,76],'humerus','tro'); },{yon:[-.4,.12,1],odak:[-218,1057,66]}),
    A:kv((K,o)=>{ kapB(K,-222.4,'kap').oynat('kap',KP); o.etiket('Posterior kondil sağlam',[-236,1060,52],'humerus','ana'); },{yon:[-1,.1,-.35],odak:[-226,1059,62],gizle:[...GOVDE,...ONK],karsi:1}),
    B:kv((K,o)=>{ kapB(K,-222.4,'kap').oynat('kap',KP); K.blok('ana','ard',[[[-230,1057,60],[0,-.25,-1]],[[-223.5,1055,56],[-1,0,-.1]],[[-232,1070,54],[-.2,-1,-.1]]],E).parcala('ard','p',[[[-232,1060,54],[.2,1,.2]],[[-232,1058,54],[1,.25,.1]]],{mer:[-229,1060,61],it:3,don:14,t:[-.6,-.6,-1]},E); o.etiket('Posterior kondilde parçalanma',[-236,1060,52],'humerus','paa'); },{yon:[-1,.1,-.6],odak:[-227,1059,60],gizle:[...GOVDE,...ONK],karsi:1})}};
  T['AO/OTA 13B3: distal humerus koronal kısmi eklem içi kırıklar']={tip:{'13B3.1':tKap,'13B3.2':tTro,'13B3.3':tMcK(-200.5,'Kapitellum ve troklea')}};

  /* ---------- Monteggia ve eşdeğerleri: kırığın distali, radius ve el tek parça olarak döner ---------- */
  const on=(f,x)=>({odak:[-222,990,72],yon:[-1,.05,-.5],cap:178,gizle:GOVDE,karsi:1,...x,kur:o=>f(o.kemik('ulna'),o)});
  const mont=(P,n,h,ad,p,cad,cp,x)=>on((K,o)=>{ K.kes('ana',P,n,'ana','dis',SF).oynat('dis',h); o.tasi(RADEL,h.t,h); o.etiket(ad,p,'ulna','dis'); o.etiket(cad,cp||[-236,1041,68],'radius-basi'); },x);
  const B1={t:[0,2,1],eks:X,aci:17,mer:[-226,962,72]}, B2={t:[0,1,-1],eks:X,aci:-17,mer:[-224,968,71]}, B3={t:[-7,2,2],eks:Z,aci:16,mer:[-213,1019,59]};
  T['Bado Monteggia kırıklı çıkıkları']={tip:{
    I:mont([-226,962,72],[.1,.9,.42],B1,'Ulna diyafizi, apeks önde',[-226,952,76],'Radius başı önde'),
    II:mont([-224,968,71],[.1,.9,-.42],B2,'Ulna, apeks arkada',[-226,958,72],'Radius başı arkada'),
    III:mont([-213,1019,59],[.3,.92,.1],B3,'Proksimal ulna metafizi',[-216,1010,60],'Radius başı lateralde',null,{yon:[-.15,.05,1],cap:120,odak:[-222,1012,66],gizle:[],karsi:0}),
    IV:on((K,o)=>{ K.kes('ana',[-224,972,71],[.1,.92,.38],'ana','dis',SF).oynat('dis',B1); const R=o.kemik('radius'); R.kes('ana',[-239,984,78],[.1,.94,-.3],'bas','ana',SF).oynat('ana',B1).oynat('bas',{t:[-1,1,24],eks:X,aci:-10,mer:[-233,1030,70]}); o.tasi(ELI,B1.t,B1); o.etiket('Ulna şaftı',[-226,962,76],'ulna','dis'); o.etiket('Radius şaftı',[-240,976,80],'radius','ana'); o.etiket('Radius başı önde',[-236,1041,68],'radius','bas'); })}};
  const PJ=(h,ad,p,f)=>on((K,o)=>{ f(K,o); K.oynat('dis',h); o.tasi(RADEL,h.t,h); o.etiket(ad,p,'ulna','dis'); o.etiket('Radius başı arkada',[-236,1041,68],'radius-basi'); },{odak:[-220,1002,68],cap:140,yon:[-.8,.05,-.8]});
  T['Jupiter posterior Monteggia (Bado II alt tipleri)']={tip:{
    IIA:PJ({t:[0,3,-9],eks:X,aci:-10,mer:[-212,1030,58]},'Kırık troklear çentik düzeyinde',[-214,1018,50],(K,o)=>{ K.kes('ana',[-211,1040,57],[0,.72,-.7],'ana','dis',M); K.blok('dis','kor',[[[-211,1034,62],[0,.35,.93]]],C).oynat('kor',{t:[0,3,2]}); o.etiket('Koronoid parçası',[-211,1040,75],'ulna','kor'); }),
    IIB:PJ({t:[0,2,-3],eks:X,aci:-17,mer:[-216,1012,60]},'Metafiz–diyafiz birleşimi, koronoidin distali',[-217,1002,60],K=>K.kes('ana',[-216,1012,60],[.1,.92,-.38],'ana','dis',SF)),
    IIC:PJ(B2,'Ulna diyafizi',[-226,956,72],K=>K.kes('ana',[-224,968,71],[.1,.92,-.38],'ana','dis',SF)),
    IID:PJ({t:[0,2,-4],eks:X,aci:-15,mer:[-222,985,64]},'Proksimal üçte birden ortaya uzanan parçalı kırık',[-226,948,72],K=>K.kes('ana',[-211,1036,57],[0,.8,-.6],'ana','ara',M).kes('ara',[-224,968,71],[.1,.94,-.3],'ara','dis',SF).parcala('ara','q',[[[-218,1004,62],[.2,1,.45]],[[-214,1022,58],[.3,.25,1]],[[-221,988,64],[1,.2,.3]]],{mer:[-218,1004,62],it:3.4,don:7,t:[0,1,-3]},SF))}};

  /* ---------- radius başı, membran ve DRUE ---------- */
  const ex1=(y,f)=>({odak:[-226,1034,68],yon:[-.6,.18,1],cap:70,gizle:GOVDE,kur:o=>{ const K=o.kemik('radius'), t=[0,y,0]; f(K,o); K.oynat('ana',{t}); o.tasi(ELI,t); }}), ex2=(y,f)=>({odak:[-250,828,108],yon:[-.12,.03,1],cap:78,kur:o=>{ const K=o.kemik('radius'), t=[0,y,y*.65]; f(K,o); K.oynat('ana',{t}); o.tasi(ELI,t); o.etiket('Radius yukarı göçmüş, ulna distalde uzun',[-239,818,112],'distal-ulna'); }});
  const ex=(y,f,g)=>({alt:[{ad:'Dirsek',...ex1(y,f)},{ad:'El bileği',...ex2(y,g)}]});
  const e1=K=>mKen(K,[-3.4,3,4.4],{eks:[.78,0,.62],aci:14,mer:[-235,1037,73]}), e2=K=>mBol(K), e3=K=>K.kes('ana',[-231.5,1037.5,68],[.1,1,.12],'bas','ana',{dalga:.5,kor:.9,skleroz:1}).sil('bas');
  T['Edwards–Jupiter Essex–Lopresti yaralanmaları']={tip:{
    I:ex(4,(K,o)=>{ e1(K); o.etiket('Radius başı: büyük parça, onarılabilir',[-238,1040,76],'radius','ken'); },e1),
    II:ex(5,(K,o)=>{ e2(K); o.etiket('Radius başı: ağır parçalı',[-233,1044,76],'radius','b1'); },e2),
    III:ex(9,(K,o)=>{ e3(K); o.etiket('Radius başı yüksekliği kaybolmuş',[-233,1036,76],'radius','ana'); },e3)}};
  const gal=(P,ad,p,x)=>({odak:[-250,868,96],yon:[-.7,.05,-.9],cap:140,gizle:GOVDE,karsi:1,...x,kur:o=>{ const K=o.kemik('radius'), h={t:[1,6,6],eks:X,aci:-5,mer:P}; K.kes('ana',P,[.12,.86,.48],'ana','dis',SF).oynat('dis',h); o.tasi(ELI,h.t,h); o.etiket(ad,p,'radius','dis'); o.etiket('DRUE ayrışmış, ulna başı arkada kalır',[-239,822,102],'distal-ulna'); }});
  T['Rettig–Raskin Galeazzi kırıklı çıkıkları']={tip:{
    'Tip I':gal([-257,880,94],'Eklem yüzüne 7,5 cm içinde',[-259,872,96]),
    'Tip II':gal([-249,930,83],'Eklem yüzüne 7,5 cm’den uzak',[-251,920,85],{odak:[-248,890,92],cap:190})}};

  /* ---------- terrible triad ---------- */
  T['Terrible triad']={tip:{'Terrible triad':{odak:[-215,1050,57],yon:[-1,.12,.3],cap:112,gizle:GOVDE,karsi:1,kur:o=>{ const t=[-3,19,-27], K=o.kemik('ulna'); K.blok('ana','kor',[ON,ucu(4.5)],C).oynat('ana',{t}).oynat('kor',{t:[0,3,2]}); const R=o.kemik('radius'); mKen(R,[-4,15,-21],{eks:X,aci:20,mer:[-235,1037,73]}); R.oynat('ana',{t}); o.tasi(ONKOL,t); o.etiket('Radius başı kırığı',[-238,1040,76],'radius','ken'); o.etiket('Koronoid ucu',[-211,1044,76],'ulna','kor'); o.etiket('Posterolateral dirsek çıkığı',[-212,1058,44],'ulna','ana'); }}}};
  const UE=UW+'9-upper-extremity/', KOR='https://sites.uw.edu/eradsite/trauma-radiology-reference-resource/9-upper-extremity/classifications-of-coronoid-process-fractures', ORT='https://www.orthobullets.com/trauma/1017/distal-humerus-fractures', KT='PMC7153208';
  kay({
    'O’Driscoll koronoid kırıkları: morfoloji ve alt tipler':[['Radiopaedia: O’Driscoll sınıflaması',RP+'odriscoll-classification-of-coronoid-process-fractures?lang=gb'],['Washington Üniversitesi: koronoid sınıflamaları',KOR],['Koronoid kırıkları, derleme',PM+'PMC6437590']],
    'Holstein–Lewis kırığı':[['LITFL: Holstein–Lewis kırığı','https://litfl.com/holstein-lewis-fracture/'],['Radiopaedia: Holstein–Lewis kırığı',RP+'99967'],['Holstein ve Lewis 1963, özet','https://pubmed.ncbi.nlm.nih.gov/14069777/']],
    'Jupiter–Mehne distal humerus kırıkları':[['Orthobullets: iki kolon desenleri',ORT],['StatPearls: distal humerus kırıkları','https://www.ncbi.nlm.nih.gov/books/n/statpearls/article-23045'],['Jupiter–Mehne sınıflaması, tip listesi','https://wikidoc.org/index.php/Jupiter_and_Mehne_Classification']],
    'Milch kondil kırıkları (erişkin ve pediatrik)':[['Radiopaedia: Milch sınıflaması',RP+'milch-classification-of-lateral-humeral-condyle-fractures'],['Milch ve Weiss sınıflamalarının karşılaştırması',PM+'PMC6131284']],
    'Riseborough–Radin interkondiler (T/Y) kırıkları':[['Radiopaedia: Riseborough–Radin sınıflaması',RP+'intercondylar-fractures-of-the-humerus-riseborough-and-radin-classification'],['Distal humerus sınıflamalarının güvenilirliği','https://boneandjoint.org.uk/Article/10.1302/0301-620X.82B5.0820636']],
    'Mayo olekranon kırıkları (Morrey)':[['Olekranon sınıflamaları',PM+'PMC6437371'],['Olekranon kırıkları, derleme',PM+'PMC3492613/']],
    'Colton olekranon kırıkları':[['Olekranon sınıflamaları',PM+'PMC6437371'],['Olekranon kırıkları, derleme',PM+'PMC3492613/']],
    'Bryan–Morrey kapitellum kırıkları ve McKee modifikasyonu':[['Kapitellum kırıkları, derleme',PM+'PMC5834574'],['Radiopaedia: kapitellum kırığı','https://www.radiopaedia.org/articles/capitellum-fracture?lang=us'],['Radiopaedia: McKee çift ark bulgusu',RP+'148946']],
    'Dubberley kapitellum–troklea kırıkları':[['Kapitellum ve troklea kırıkları, derleme',PM+KT],['Koronal makaslama kırıkları, 2022','https://www.mdpi.com/article/10.3390/jfmk7010007']],
    'AO/OTA 13B3: distal humerus koronal kısmi eklem içi kırıklar':[['Washington Üniversitesi: AO/OTA distal humerus',UE+'aoota-classification-of-distal-humeral-fractures'],['Kapitellum ve troklea kırıkları, derleme',PM+KT]],
    'Bado Monteggia kırıklı çıkıkları':[['Washington Üniversitesi: Bado sınıflaması',UE+'bado-classification-of-monteggia-fractures/'],['LITFL: Bado sınıflaması','https://litfl.com/bado-classification/'],['Bado tipleri, tablo',PM+'PMC7906882/table/tbl1']],
    'Jupiter posterior Monteggia (Bado II alt tipleri)':[['Washington Üniversitesi: Jupiter alt tipleri',UE+'jupiter-classification-of-bado-ii-montaggia-fractures'],['Posterior Monteggia, 2023 serisi',PM+'PMC10353875']],
    'Edwards–Jupiter Essex–Lopresti yaralanmaları':[['Radiopaedia: Essex–Lopresti',RP+'essex-lopresti-fracture-dislocation?lang=us'],['Longitudinal önkol instabilitesi, derleme',PM+'PMC4959902']],
    'Rettig–Raskin Galeazzi kırıklı çıkıkları':[['Rettig ve Raskin 2001, özet','https://pubmed.ncbi.nlm.nih.gov/11279568/'],['Radiopaedia: Galeazzi kırıklı çıkığı',RP+'galeazzi-fracture-dislocation'],['Galeazzi: ulna başının yönü','https://en.wikipedia.com/wiki/Galeazzi_fracture']],
    'Terrible triad':[['Radiopaedia: terrible triad',RP+'terrible-triad-of-the-elbow'],['Karmaşık dirsek kırıklı çıkıkları, 2022','https://pubmed.ncbi.nlm.nih.gov/34480618/']]
  });
})();
