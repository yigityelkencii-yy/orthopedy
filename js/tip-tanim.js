/* Tipe özgü kırık tanımları. Tip ölçütleri sitedeki kayıtlardan; hattın yönü ve parçaların kaydığı yön 'kay' içindeki yayınlardan alınmıştır.
   Yer değiştirme miktarları tipin okunabilmesi için seçilmiştir, hasta ölçümü değildir. */
'use strict';
/* bölge dosyalarının (js/tip-*.js) ortak yardımcıları */
const TIPY={};
/* üç noktadan geçen düzlem, normali 'ic' noktasına bakar: [nokta, normal] */
TIPY.D3=(a,b,c,ic)=>{ const u=b.map((v,i)=>v-a[i]), w=c.map((v,i)=>v-a[i]), n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]], l=Math.hypot(...n), s=(n[0]*(ic[0]-a[0])+n[1]*(ic[1]-a[1])+n[2]*(ic[2]-a[2]))<0?-1:1; return [a,n.map(v=>v*s/l)]; };
/* yerel eksen: a uzun eksen, T enine; N=a×T. p(u,v,w) nokta, y(u,v,w) yön; u T, v N, w a boyunca milimetre */
TIPY.cerceve=(O,a,T)=>{ const b=v=>{ const l=Math.hypot(...v); return v.map(q=>q/l); }; a=b(a); const d=T.reduce((s,v,i)=>s+v*a[i],0); T=b(T.map((v,i)=>v-d*a[i])); const N=[a[1]*T[2]-a[2]*T[1],a[2]*T[0]-a[0]*T[2],a[0]*T[1]-a[1]*T[0]], y=(u,v,w)=>T.map((t,i)=>t*u+N[i]*v+a[i]*w); return {a,T,N,y,p:(u,v,w)=>y(u,v,w).map((q,i)=>q+O[i])}; };
/* yandan bakışta el ve önkolun arkasında kalan gövde: başındaki * iki tarafı da gizler */
TIPY.BEDEN=['pelvis','asetabulum','sakrum','lomber','femur-basi','femur-boynu','intertrokanterik','subtrokanterik','femur-saft','distal-femur','patella'].map(k=>'*'+k).concat('_disk','_gogus','_simfiz');
/* eklem yüzünden kemiğe gömülen çok kenarlı parça: c merkez, r yarıçap, d gömülme; x: {h yükseklik, yon +1 yukarı / -1 aşağı, en x yönünde oran} */
TIPY.gomuk=(K,hedef,ad,c,r,d,x)=>{ x=x||{}; const g=x.yon||1, l=[[[c[0],c[1]+g*(x.h||9),c[2]],[0,-g,0]]]; for(let i=0;i<6;i++){ const a=i*Math.PI/3+.4; l.push([[c[0]+r*(x.en||1.15)*Math.cos(a),c[1],c[2]+r*Math.sin(a)],[-Math.cos(a),0,-Math.sin(a)]]); } return K.blok(hedef,ad,l,{dalga:.4,ince:1.1}).oynat(ad,{t:[0,g*d,0],eks:[1,0,0],aci:x.aci==null?6:x.aci,mer:[c[0],c[1]+g*4,c[2]]}); };
/* yatayla ya da uzun eksenle açı verilen düzlem normali */
TIPY.aci=d=>d*Math.PI/180;
const TIPLER=(()=>{
  const X=[1,0,0], Y=[0,1,0], Z=[0,0,1], T={};
  /* ---------- femur ---------- */
  const FB=[-81.5,819.5,93], FE=[.69,.69,.22], fUc=(y,u)=>[[-105,y,88],[-90,u||470,85]];
  const SUBK=[-93,808,89];
  const garden=(f)=>({odak:[-100,800,85],yon:[-.12,.02,1],cap:92,soluk:['asetabulum','pelvis','sakrum'],kur:o=>{ const K=o.kemik('femur').kes('ana',SUBK,FE,'bas','saft'); f(K,o); }});
  T['Garden']={tip:{
    I:garden((K,o)=>{ K.oynat('bas',{eks:Z,aci:9,mer:[-84,790,90],t:[-1,0,0]}); o.etiket('Valgusa gömülmüş baş',[-82,838,100],'femur','bas'); }),
    II:garden((K,o)=>{ K.oynat('bas',{t:[.7,.7,.2]}); o.etiket('Tam kırık, kayma yok',[-93,812,104],'femur','bas'); }),
    III:garden((K,o)=>{ K.oynat('bas',{eks:Z,aci:-20,mer:FB,t:[0,0,0]}).oynat('saft',{t:[-3,6,2],eks:Y,aci:-10,mer:[-108,790,88],uc:fUc(780)}); o.etiket('Varusa dönmüş baş',[-82,838,100],'femur','bas'); }),
    IV:garden((K,o)=>{ K.oynat('bas',{t:[1,0,0]}).oynat('saft',{t:[-9,17,5],eks:Y,aci:-24,mer:[-108,790,88],uc:fUc(780)}); o.etiket('Baş asetabulumda nötral',[-82,838,100],'femur','bas'); o.etiket('Yukarı ve dış rotasyona kaymış femur',[-138,800,85],'femur','saft'); })}};
  const pauwels=(a,p,t,ad)=>({odak:[-100,800,85],yon:[0,0,1],cap:92,soluk:['asetabulum','pelvis','sakrum'],kur:o=>{ const r=a*Math.PI/180; o.kemik('femur').kes('ana',p,[Math.sin(r),Math.cos(r),0],'bas','saft').oynat('bas',{t}); o.etiket(ad,[p[0],p[1]+2,104],'femur','bas'); }});
  T['Pauwels femur boynu kırıkları']={tip:{'Tip I':pauwels(25,[-90,810,88],[.4,.8,0],'Yatayla 25°'),'Tip II':pauwels(40,[-94,806,88],[1.4,-.2,0],'Yatayla 40°'),'Tip III':pauwels(65,[-99,801,88],[3,-4,0],'Yatayla 65°')}};
  const ej=(gt,lt,dep,et)=>({odak:[-105,778,82],yon:lt?[.45,0,-1]:gt?[-.9,.15,-.5]:[-.35,.02,1],cap:118,soluk:['asetabulum','pelvis','sakrum','skafoid','karpal','metakarp','el-falanks'],kur:o=>{ const K=o.kemik('femur').kes('ana',[-112,796,82],[.785,.62,0],'bas','saft',{dalga:1.1});
    if(gt) K.blok('saft','bt',[[[-140,790,72],[-.45,.89,0]],[[-128,800,84],[-.3,0,-1]]]); if(lt) K.blok('saft','kt',[[[-98,738,74],[.3,1,-.3]],[[-98,774,74],[-.35,-1,.1]],[[-99,752,75],[.72,0,-.69]]]);
    const v=dep?-11:0; K.oynat('bas',{eks:Z,aci:v,mer:FB,t:dep?[0,0,0]:[.6,.4,0]}); if(dep) K.oynat('saft',{t:[-6,7,0],eks:Y,aci:-8,mer:[-110,770,85],uc:fUc(770)});
    if(gt) K.oynat('bt',{t:[-7,14,-8]}); if(lt) K.oynat('kt',{t:[7,12,-2]}); et.forEach(e=>o.etiket(...e)); }});
  T['Evans Jensen trokanterik kırıklar']={tip:{I:ej(0,0,0,[['Kaymamış tek hat',[-117,790,103],'femur','bas']]),II:ej(0,0,1,[['Varusa kaymış iki parça',[-117,790,103],'femur','bas']]),
    III:ej(1,0,1,[['Büyük trokanter',[-140,805,75],'femur','bt']]),IV:ej(0,1,1,[['Küçük trokanter',[-88,762,68],'femur','kt']]),V:ej(1,1,1,[['Büyük trokanter',[-140,805,75],'femur','bt'],['Küçük trokanter',[-88,762,68],'femur','kt']])}};

  /* ---------- tibia platosu ---------- */
  const PL={soluk:['femur-basi','femur-boynu','intertrokanterik','subtrokanterik','femur-saft','distal-femur','patella']};
  const latYar=[[-86,404,72],[-.86,.5,.1]], medYar=[[-68,404,70],[.86,.5,.05]];
  const cokuk=(K,h,ad,c,r,d,parca)=>{ const l=[[[c[0],c[1]-9,c[2]],[0,1,0]]]; for(let i=0;i<6;i++){ const a=i*Math.PI/3+.3; l.push([[c[0]+r*Math.cos(a),c[1],c[2]+r*Math.sin(a)*1.15],[-Math.cos(a),0,-Math.sin(a)]]); } K.blok(h,ad,l,{dalga:.45,ince:1.3});
    if(parca){ K.kes(ad,c,[.5,0,.86],ad+'1',ad+'2',{dalga:.4,ince:1.3}); K.oynat(ad+'1',{t:[0,-d,0],eks:X,aci:-7,mer:c}).oynat(ad+'2',{t:[0,-d*.75,0],eks:X,aci:9,mer:c}); } else K.oynat(ad,{t:[0,-d,0]}); };
  const plato=(f,x)=>({odak:[-77,378,72],yon:[-.25,.55,1],cap:98,...PL,...x,kur:o=>f(o.kemik('tibia'),o)});
  const LC=[-96,398,73], bikon=(K)=>{ K.kes('ana',...latYar,'lat','orta').kes('orta',...medYar,'med','orta'); K.oynat('lat',{t:[-5,-2,1]}).oynat('med',{t:[5,-3,0]}); };
  T['Schatzker']={tip:{
    I:plato((K,o)=>{ K.kes('ana',...latYar,'lat','orta').oynat('lat',{t:[-4.5,-1.5,1]}); o.etiket('Lateral yarık parçası',[-106,388,85],'tibia','lat'); }),
    II:plato((K,o)=>{ K.kes('ana',...latYar,'lat','orta'); cokuk(K,'orta','cok',[-83,398,70],8,7,1); cokuk(K,'lat','cok',[-94,398,70],8,7,1); K.oynat('lat',{t:[-5,-1.5,1]}); o.etiket('Lateral yarık parçası',[-108,386,85],'tibia','lat'); o.etiket('Çökmüş eklem yüzü',[-90,400,70],'tibia','cok1'); },{yon:[-.3,1,.9]}),
    III:plato((K,o)=>{ cokuk(K,'ana','cok',LC,8.5,7,1); o.etiket('Çökmüş eklem yüzü',LC,'tibia','cok1'); },{yon:[-.3,1,.9]}),
    IV:plato((K,o)=>{ K.kes('ana',[-74,404,70],[.84,.54,.05],'med','orta').oynat('med',{t:[5,-6,0],eks:Z,aci:-3,mer:[-60,385,70]}); o.etiket('Medial plato parçası',[-48,388,85],'tibia','med'); },{yon:[.3,.5,1]}),
    V:plato((K,o)=>{ bikon(K); o.etiket('Lateral kondil',[-108,386,85],'tibia','lat'); o.etiket('Medial kondil',[-48,386,85],'tibia','med'); o.etiket('Metafiz şaftla devamlı',[-77,352,98],'tibia','orta'); },{yon:[0,.4,1]}),
    VI:plato((K,o)=>{ K.kes('ana',[-77,342,78],[.18,1,.1],'ana','saft',{kor:3.4,kanal:1}); bikon(K); K.kes('saft',[-77,333,78],[-.5,1,0],'ara','saft',{kor:3.4,kanal:1}); K.oynat('ara',{t:[3,-2,3]}).oynat('saft',{t:[-5,-5,-3],uc:[[-77,335,78],[-75,70,60]]}); o.etiket('Eklem bloğu',[-77,375,103],'tibia','orta'); o.etiket('Metafiz–diafiz ayrışması',[-77,340,100],'tibia','saft'); },{odak:[-77,362,72],cap:128,yon:[0,.3,1]})}};
  /* ---------- fibula ---------- */
  const web=(f,x)=>({odak:[-92,78,55],yon:[-.75,.05,.75],cap:90,...x,kur:o=>f(o.kemik('fibula'),o)});
  T['Danis Weber ayak bileği kırıkları']={tip:{
    A:web((K,o)=>{ K.kes('ana',[-103,59,53],[.12,1,0],'saft','uc').oynat('uc',{t:[-1,-3,0]}); o.etiket('Sindesmozun altında',[-110,60,55],'fibula','saft'); }),
    B:web((K,o)=>{ K.kes('ana',[-104,78,51],[-.1,.5,.86],'saft','uc').oynat('uc',{t:[-2.5,2,-2.5],eks:Y,aci:-6,mer:[-103,70,52]}); o.etiket('Sindesmoz düzeyinde oblik',[-110,79,52],'fibula','saft'); }),
    C:web((K,o)=>{ K.kes('ana',[-104,128,50],[.35,.8,.45],'saft','uc',{kor:2.4,kanal:1}).oynat('uc',{t:[-4,2,-1.5]}); o.etiket('Sindesmozun üstünde',[-109,128,52],'fibula','saft'); },{odak:[-92,96,55],cap:128})}};

  /* ---------- proksimal humerus: baş, büyük tüberkül, küçük tüberkül, şaft ---------- */
  const NU=[[-168,1306,73],[-178,1120,66]];
  const neer=(b,k,s,h,et)=>({odak:[-168,1318,73],yon:[-.3,.08,1],cap:98,soluk:['skapula'],kur:o=>{ const K=o.kemik('humerus');
    K.kes('ana',[-172,1303,73],[.08,1,0],'ust','saft',{kor:2.2}).kes('ust',[-171,1326,73],[.86,.42,-.28],'bas','tub').kes('tub',[-174,1318,84],[-.72,0,-.69],'bt','kt');
    const B=(ad,h)=>h?K.oynat(ad,h):0; B('bas',h||(!b&&!k&&!s?{t:[.5,.2,.1]}:0)); B('bt',b||(!h&&!k&&!s?{t:[-.6,.2,0]}:0)); B('kt',k||(!h&&!b&&!s?{t:[.1,-.2,.7]}:0)); B('saft',s||(!b&&!k&&!h?{t:[0,-.6,0]}:0)); et.forEach(e=>o.etiket(...e)); }});
  const eBT=['Büyük tüberkül',[-189,1325,72],'humerus','bt'], eKT=['Küçük tüberkül',[-172,1322,96],'humerus','kt'], eS=['Şaft',[-180,1285,78],'humerus','saft'], eB=['Baş',[-150,1335,90],'humerus','bas'];
  const hBT={t:[4,13,-9]}, hKT={t:[13,1,4]}, hS={t:[12,4,5],uc:NU}, hB={eks:Z,aci:-22,mer:[-160,1328,73],t:[7,1,-3]};
  T['Neer']={tip:{'1 parça':neer(0,0,0,0,[['Hatlar var, eşik aşılmamış',[-172,1306,90],'humerus','saft']]),
    '2 parça':{alt:[{ad:'Cerrahi boyun',...neer(0,0,hS,0,[eS])},{ad:'Büyük tüberkül',...neer(hBT,0,0,0,[eBT])},{ad:'Küçük tüberkül',...neer(0,hKT,0,0,[eKT])},{ad:'Anatomik boyun',...neer(0,0,0,hB,[eB])}]},
    '3 parça':{alt:[{ad:'Büyük tüberkül ve şaft',...neer(hBT,0,hS,0,[eBT,eS])},{ad:'Küçük tüberkül ve şaft',...neer(0,hKT,hS,0,[eKT,eS])}]},
    '4 parça':neer(hBT,hKT,hS,hB,[eBT,eKT,eS,eB])}};
  /* ---------- radius başı ---------- */
  const RB=[-231.5,1041,68], mason=(f,x)=>({odak:[-231,1034,69],yon:[-.75,.45,.9],cap:46,soluk:['humerus-saft','distal-humerus'],...x,kur:o=>f(o.kemik('radius'),o)});
  const mBol=K=>{ K.kes('ana',[-231.5,1031,68],[0,1,.1],'bas','ana',{dalga:.5,ince:1.1,kor:.8}).kes('bas',RB,[-.8,0,.6],'b1','b0',{dalga:.35,ince:1.1,kor:.8}).kes('b1',RB,[.6,0,.8],'b1','b2',{dalga:.35,ince:1.1,kor:.8}).kes('b0',RB,[.95,0,-.3],'b3','b4',{dalga:.35,ince:1.1,kor:.8});
    K.oynat('b1',{t:[-1.5,-1,3.5],eks:X,aci:14,mer:RB}).oynat('b2',{t:[-3.5,-1.5,-1],eks:Z,aci:16,mer:RB}).oynat('b3',{t:[3,-.5,1],eks:Z,aci:-10,mer:RB}).oynat('b4',{t:[0,-1,-3],eks:X,aci:-12,mer:RB}); };
  const mKen=(K,t,h)=>K.blok('ana','ken',[[[-234,1041,71],[-.62,0,.78]],[[-234,1034,72],[.35,.9,-.45]]],{dalga:.35,ince:1.1,kor:.8}).oynat('ken',{t,...h});
  T['Mason (Johnston, Morrey ve Hotchkiss modifikasyonları) radius başı kırıkları']={tip:{
    I:mason((K,o)=>{ mKen(K,[-.5,-.4,.6]); o.etiket('Kayma 2 mm’nin altında',[-238,1040,76],'radius','ken'); }),
    II:mason((K,o)=>{ mKen(K,[-1.6,-3,2.2],{eks:[.78,0,.62],aci:12,mer:[-235,1037,73]}); o.etiket('Kenar parçası, kayma 2 mm’nin üstünde',[-238,1040,76],'radius','ken'); }),
    III:mason((K,o)=>{ mBol(K); o.etiket('Parçalı baş',[-233,1044,76],'radius','b1'); }),
    'IV (Johnston)':mason((K,o)=>{ mKen(K,[-3,16,-24],{}); K.oynat('ana',{t:[0,20,-28]}); o.tasi(ONKOL,[0,20,-28]); o.etiket('Radius başı kırığı',[-238,1040,76],'radius','ana'); o.etiket('Posterior dirsek çıkığı',[-212,1055,46],'radius','ana'); },{odak:[-215,1050,55],yon:[-1,.1,.25],cap:112,karsi:true,soluk:['_gogus','torakal','lomber','pelvis','asetabulum','sakrum']})}};
  /* ---------- olekranon ve koronoid ---------- */
  const TC=[-210,1054.5,66], isin=d=>{ const r=d*Math.PI/180; return [0,Math.cos(r),-Math.sin(r)]; };   // troklea merkezinden geçen düzlem: çentikten arka kortekse iner, koronoidi kesmez
  const ole=(f,x)=>({odak:[-212,1036,58],yon:[-1,.1,.12],cap:76,soluk:['humerus-saft','distal-humerus','radius-basi','radius-saft','_gogus','torakal','lomber','pelvis','asetabulum','sakrum'],karsi:true,...x,kur:o=>f(o.kemik('ulna'),o)});
  const cekme={t:[0,6,-2],eks:X,aci:8,mer:[-210,1042,42]};
  const F_O={odak:[-215,1040,60],cap:116,yon:[-1,.08,.2],karsi:true,soluk:['_gogus','torakal','lomber','pelvis','asetabulum','sakrum']};
  T['Schatzker olekranon kırıkları']={tip:{
    A:ole((K,o)=>{ K.kes('ana',TC,isin(28),'ole','ana').oynat('ole',cekme); o.etiket('Basit transvers',[-214,1053,42],'ulna','ole'); }),
    B:ole((K,o)=>{ K.kes('ana',TC,isin(28),'ole','ana').blok('ana','imp',[[TC,isin(62)],[[-210,1042.6,54.1],[0,.71,.71]]],{dalga:.4,ince:1.2}).oynat('ole',cekme).oynat('imp',{t:[0,-2.8,-2.4],eks:X,aci:-8,mer:[-210,1045,56]}); o.etiket('Çökmüş santral eklem yüzü',[-216,1045,56],'ulna','imp'); },{yon:[-.7,.75,.6]}),
    C:ole((K,o)=>{ K.kes('ana',[-210,1043,55],[0,.55,-.84],'ole','ana').oynat('ole',{t:[0,5,-4],eks:X,aci:5,mer:[-210,1035,42]}); o.etiket('Çentik ortasından distale oblik',[-214,1040,44],'ulna','ole'); }),
    D:ole((K,o)=>{ K.kes('ana',TC,isin(12),'ole','ana').kes('ana',TC,isin(66),'ara','ana').kes('ara',[-210,1041,50.5],[0,.6,.8],'a1','ara',{dalga:.5}).kes('ara',[-210,1038,45],[1,.3,0],'a2','a3'); K.oynat('ole',{t:[0,8,-3],eks:X,aci:9,mer:[-210,1050,42]}).oynat('a1',{t:[0,2.5,1.5],eks:X,aci:-8,mer:[-210,1041,52]}).oynat('a2',{t:[3,1,-3],eks:Z,aci:-10,mer:[-207,1038,44]}).oynat('a3',{t:[-3,0,-3.5],eks:Z,aci:9,mer:[-214,1038,44]}); o.etiket('Çok parçalı',[-216,1038,42],'ulna','a3'); }),
    E:ole((K,o)=>{ K.kes('ana',[-210,1037,58],[0,.36,-.93],'ole','ana').oynat('ole',{t:[0,3,-4.5],eks:X,aci:3,mer:[-210,1020,45]}); o.etiket('Distale uzanan oblik',[-214,1018,48],'ulna','ole'); },{odak:[-212,1030,58],cap:92}),
    F:ole((K,o)=>{ K.kes('ana',TC,isin(40),'ole','ana').oynat('ole',{t:[0,3,-2]}).oynat('ana',{t:[0,6,16]}); o.kemik('radius').blok('ana','ken',[[[-234,1041,71],[-.62,0,.78]],[[-234,1034,72],[.35,.9,-.45]]],{dalga:.35,ince:1.1,kor:.8}).oynat('ana',{t:[0,6,16]}).oynat('ken',{t:[-3,6,21]}); o.tasi(ONKOL,[0,6,16]); o.etiket('Olekranon kırığı',[-214,1053,42],'ulna','ole'); o.etiket('Önkol öne çıkık',[-235,1015,70],'radius','ana'); },F_O)}};
  const KA=[0,.64,.77], kor=(d,t,ad)=>ole((K,o)=>{ K.blok('ana','kor',[[[-209,1041,60],Z],[[-209,1047-d*.64,76.5-d*.77],KA]],{dalga:.4,ince:1.1,kor:.7}).oynat('kor',{t}); o.etiket(ad,[-208,1043,75],'ulna','kor'); },{yon:[-.85,.2,.6],cap:60,odak:[-211,1038,62]});
  T['Regan Morrey koronoid kırıkları']={tip:{I:kor(4,[0,1.6,2],'Uç avulsiyonu'),II:kor(8.5,[0,2,2.6],'Yüksekliğin yarısından azı'),III:kor(14.5,[0,2.4,3.2],'Yüksekliğin yarısından fazlası')}};
  /* ---------- distal femur ---------- */
  const DU=[[-80,486,86],[-105,740,85]], DM=[-74,428,72], df=(f,x)=>({odak:[-74,452,76],yon:[-.2,.05,1],cap:128,soluk:['patella'],...x,kur:o=>f(o.kemik('femur'),o)});

  const dSaft=(K,y)=>K.kes('ana',[-80,y,86],[.12,1,.18],'saft','dis',{kor:2.6}), dEks={eks:X,aci:-9,mer:DM}, dS={t:[-2,-4,4],uc:DU};
  const dPar=K=>{ K.kes('ana',[-80,488,86],[.15,1,.1],'saft','ara',{kor:3,kanal:1}).kes('ara',[-80,462,84],[-.12,1,.1],'ara','dis',{kor:2}).kes('ara',[-80,475,86],[.9,.35,.2],'k1','k2',{kor:2}).kes('k2',[-88,475,84],[.1,-.3,.95],'k2','k3',{kor:2});
    K.oynat('saft',{t:[-1,-2,3],uc:DU}).oynat('k1',{t:[4,-1,2],eks:Z,aci:-10,mer:[-68,475,86]}).oynat('k2',{t:[-1,0,6],eks:X,aci:10,mer:[-88,475,94]}).oynat('k3',{t:[-6,0,-4],eks:Z,aci:9,mer:[-94,475,80]}); };
  const inter=[[-75,430,70],[1,0,.05]];
  T['Müller distal femur kırık sınıflaması']={tip:{
    A1:df((K,o)=>{ dSaft(K,474).oynat('saft',dS).oynat('dis',dEks); o.etiket('Basit ekstraartiküler',[-80,474,104],'femur','saft'); }),
    A2:df((K,o)=>{ dSaft(K,470).blok('saft','kama',[[[-72,470,86],[.86,-.5,0]]],{kor:2.6}).oynat('saft',dS).oynat('dis',{...dEks,aci:-6}).oynat('kama',{t:[7,-3,2],eks:Z,aci:-8,mer:[-62,478,86]}); o.etiket('Metafizer kama',[-62,482,92],'femur','kama'); }),
    A3:df((K,o)=>{ dPar(K); K.oynat('dis',{...dEks,aci:-5}); o.etiket('Çok parçalı metafiz',[-80,476,104],'femur','k2'); }),
    B1:df((K,o)=>{ K.kes('ana',[-77,415,70],[-.9,-.42,0],'lat','ana').oynat('lat',{t:[-4,4,0]}); o.etiket('Lateral kondil',[-100,430,98],'femur','lat'); }),
    B2:df((K,o)=>{ K.kes('ana',[-73,415,70],[.9,-.42,0],'med','ana').oynat('med',{t:[4,4,0]}); o.etiket('Medial kondil',[-48,430,96],'femur','med'); },{yon:[.2,.05,1]}),
    B3:df((K,o)=>{ K.blok('ana','hoffa',[[[-79,425,60],[-1,0,0]],[[-95,430,64],[0,-.12,-1]]]).oynat('hoffa',{t:[-1,5,-5],eks:X,aci:-6,mer:[-95,430,52]}); o.etiket('Koronal (Hoffa) parça',[-108,428,50],'femur','hoffa'); },{yon:[-1,.05,-.12],odak:[-85,440,72],cap:112}),
    C1:df((K,o)=>{ dSaft(K,470).kes('dis',...inter,'med','lat').oynat('saft',dS).oynat('med',{t:[3.5,0,0],eks:X,aci:-6,mer:DM}).oynat('lat',{t:[-3.5,1,0],eks:X,aci:-6,mer:DM}); o.etiket('Medial kondil',[-48,430,96],'femur','med'); o.etiket('Lateral kondil',[-102,430,96],'femur','lat'); }),
    C2:df((K,o)=>{ dPar(K); K.kes('dis',...inter,'med','lat').oynat('med',{t:[3.5,0,0],eks:X,aci:-4,mer:DM}).oynat('lat',{t:[-3.5,1,0],eks:X,aci:-4,mer:DM}); o.etiket('Basit eklem hattı',[-75,425,92],'femur','med'); o.etiket('Çok parçalı metafiz',[-80,476,104],'femur','k2'); }),
    C3:df((K,o)=>{ dPar(K); K.kes('dis',[-66,430,70],[1,.1,.1],'med','e').kes('e',[-86,430,70],[-1,.15,.05],'lat','e').kes('e',[-76,430,80],[0,.3,1],'e1','e2').kes('lat',[-100,430,62],[0,-.1,-1],'lp','lat');
      K.oynat('med',{t:[5,0,0],eks:X,aci:-4,mer:DM}).oynat('lat',{t:[-5,1,1],eks:X,aci:-4,mer:DM}).oynat('lp',{t:[-6,4,-5]}).oynat('e1',{t:[1,-3,6],eks:X,aci:8,mer:[-76,432,92]}).oynat('e2',{t:[0,2,-2]}); o.etiket('Çok parçalı eklem yüzü',[-76,434,98],'femur','e1'); },{yon:[-.2,-.15,1]})}};
  /* ---------- klavikula ---------- */
  const klv=(p,n,l,m,ad)=>({odak:[-80,1350,100],yon:[-.05,.25,1],cap:165,kur:o=>{ const K=o.kemik('klavikula').kes('ana',p,n,'med','lat',{kor:1.6}); K.oynat('med',{t:m,uc:[p,[-12,1345,140]]}).oynat('lat',{t:l,uc:[p,[-150,1355,60]]}); o.etiket(ad,[p[0],p[1]+6,p[2]],'klavikula','med'); }});
  T['Allman klavikula kırıkları']={tip:{I:klv([-80,1350,110],[.9,.2,.35],[5,-6,0],[0,7,-3],'Orta üçte bir'),II:klv([-133,1353,62],[.8,.1,.6],[2,-4,0],[0,5,-1],'Korakoklaviküler bağın distali'),III:klv([-36,1348,130],[.95,.1,.2],[2,-4,0],[0,3,-1],'Medial üçte bir')}};
  /* ---------- patella ---------- */
  const PC=[-84,417,105], pat=(f,x)=>({odak:PC,yon:[-.12,.05,1],cap:62,...x,kur:o=>f(o.kemik('patella'),o)}), S={dalga:.5,ince:1.1,kor:.9};
  const pTr=(K,y)=>K.kes('ana',[-84,y,105],[.05,1,0],'ust','alt',S), pU={t:[0,5,0],eks:X,aci:5,mer:[-84,425,112]}, pA={t:[0,-2,0],eks:X,aci:-3,mer:[-84,408,112]};
  T['AO/OTA patella kırıkları (34)']={tip:{
    '34A':{alt:[{ad:'A1 distal kutup',...pat((K,o)=>{ pTr(K,404).oynat('alt',{t:[0,-6,-1]}); o.etiket('Distal kutup avülsiyonu',[-84,400,108],'patella','alt'); })},{ad:'A1 proksimal kutup',...pat((K,o)=>{ K.kes('ana',[-84,431,105],[0,.9,.45],'ust','alt',S).oynat('ust',{t:[0,5,1]}); o.etiket('Proksimal kutup avülsiyonu',[-84,434,112],'patella','ust'); })}]},
    '34B':{alt:[{ad:'B1 lateral vertikal',...pat((K,o)=>{ K.kes('ana',[-94,417,105],[-1,.12,0],'lat','ana',S).oynat('lat',{t:[-3.5,0,0]}); o.etiket('Lateral vertikal',[-99,418,108],'patella','lat'); })},{ad:'B2 medial vertikal',...pat((K,o)=>{ K.kes('ana',[-74,417,105],[1,.12,0],'med','ana',S).oynat('med',{t:[3.5,0,0]}); o.etiket('Medial vertikal',[-69,418,108],'patella','med'); })}]},
    '34C':{alt:[{ad:'C1 transvers',...pat((K,o)=>{ pTr(K,417).oynat('ust',pU).oynat('alt',pA); o.etiket('Transvers, orta üçte bir',[-84,419,115],'patella','ust'); })},{ad:'C2 transvers ve ikinci parça',...pat((K,o)=>{ pTr(K,419).kes('alt',[-78,410,105],[.75,-.6,0],'ik','alt',S).oynat('ust',pU).oynat('alt',pA).oynat('ik',{t:[4,-3,0]}); o.etiket('İkinci parça',[-72,406,110],'patella','ik'); })},
      {ad:'C3 çok parçalı',...pat((K,o)=>{ pTr(K,420).kes('ust',[-86,426,105],[1,.15,0],'u1','u2',S).kes('alt',[-80,410,105],[.8,-.4,0],'a1','alt',S).kes('alt',[-90,412,105],[-.8,.5,0],'a2','a3',S); K.oynat('u1',{t:[2,5,0]}).oynat('u2',{t:[-2.5,4,.5],eks:Z,aci:6,mer:[-95,425,105]}).oynat('a1',{t:[4,-1,0]}).oynat('a2',{t:[-4,0,0],eks:Z,aci:-6,mer:[-95,412,105]}).oynat('a3',{t:[0,-4,1]}); o.etiket('Çok parçalı',[-84,425,114],'patella','u1'); })}]}}};
  /* ---------- 5. metatars ---------- */
  const ME=[-.33,-.17,.93], mt=(f)=>({odak:[-114,14,108],yon:[-.6,.9,.1],cap:62,kur:o=>f(o.kemik('metatars5'),o)});
  T['Lawrence–Botte beşinci metatars proksimal kırıkları']={tip:{
    'Zon 1':mt((K,o)=>{ K.kes('ana',[-113,13,95],[-.55,0,-.84],'tub','ana',S).oynat('tub',{t:[-1.5,0,-2.6]}); o.etiket('Tüberozite',[-116,16,90],'metatars5','tub'); }),
    'Zon 2':mt((K,o)=>{ K.kes('ana',[-113,15,108],ME,'ana','tab',S).oynat('ana',{t:[-.4,-.2,1.2]}); o.etiket('4–5. intermetatarsal eklem düzeyi',[-114,22,108],'metatars5','tab'); }),
    'Zon 3':mt((K,o)=>{ K.kes('ana',[-117,13,120],ME,'ana','tab',{...S,kor:2,kanal:1}).oynat('ana',{t:[-.4,-.2,1.2]}); o.etiket('Proksimal diyafiz',[-117,18,120],'metatars5','tab'); })}};
  /* hattın yönü, parçaların kaydığı yön ve sınırlar için dayanaklar */
  const RP='https://radiopaedia.org/articles/', NC='https://www.ncbi.nlm.nih.gov/books/', PM='https://pmc.ncbi.nlm.nih.gov/articles/', UW='https://faculty.washington.edu/jeff8rob/trauma-radiology-reference-resource/', AO='https://surgeryreference.aofoundation.org/orthopedic-trauma/adult-trauma/';
  Object.entries({
    'Garden':[['Radiopaedia: Garden sınıflaması (III varus, IV nötral baş)',RP+'garden-classification']],
    'Pauwels femur boynu kırıkları':[['Shen ve ark. 2016: Pauwels sınıflaması üzerine güncelleme',PM+'PMC5154085']],
    'Evans Jensen trokanterik kırıklar':[['StatPearls: intertrokanterik femur kırıkları',NC+'NBK493161'],['Evans–Jensen tip tablosu',PM+'PMC8671918/table/T2']],
    'Schatzker':[['Markhardt ve ark. 2009, RadioGraphics',"https://pubs.rsna.org/doi/10.1148/rg.292085078"],['Radiopaedia: Schatzker sınıflaması',RP+'schatzker-classification-of-tibial-plateau-fractures-1']],
    'Danis Weber ayak bileği kırıkları':[['Radiopaedia: Weber sınıflaması',RP+'weber-classification'],['Washington Üniversitesi: SER evre 2’de önde alçak, arkada yüksek hat',UW+'11-lower-extremity/lauge-hansen-classification-of-ankle-fractures/']],
    'Neer':[['StatPearls: proksimal humerus kırıkları',NC+'NBK470346'],['Washington Üniversitesi: Neer sınıflaması',UW+'9-upper-extremity/neer-classification-of-humeral-head-fractures/']],
    'Mason (Johnston, Morrey ve Hotchkiss modifikasyonları) radius başı kırıkları':[['Radiopaedia: Mason sınıflaması',RP+'10215'],['Radius başı kırıkları, derleme',PM+'PMC3348319']],
    'Schatzker olekranon kırıkları':[['Olekranon kırıkları, derleme',PM+'PMC3492613/'],['Olekranon sınıflamaları',PM+'PMC6437371']],
    'Regan Morrey koronoid kırıkları':[['Koronoid kırıkları, derleme',PM+'PMC6437590'],['Washington Üniversitesi: koronoid sınıflamaları',UW+'9-upper-extremity/classifications-of-coronoid-process-fractures']],
    'Müller distal femur kırık sınıflaması':[['Radiopaedia: AO/OTA distal femur',RP+'ao-classification-of-distal-femur-fractures'],['StatPearls: distal femur kırıkları (gastroknemius, distal parçanın ekstansiyonu)',NC+'NBK551675/']],
    'Allman klavikula kırıkları':[['AAFP 2008: klavikula kırıkları (parçaları kaydıran kuvvetler)','https://www.aafp.org/pubs/afp/issues/2008/0101/p65.pdf']],
    'AO/OTA patella kırıkları (34)':[['AO Surgery Reference: transvers kırık',AO+'patella/complete-articular-frontal-coronal-simple-fracture-of-the-middle-and-proximal-third/definition'],['AO Surgery Reference: medial vertikal kırık',AO+'patella/partial-articular-medial-sagittal-simple-fracture/definition']],
    'Lawrence–Botte beşinci metatars proksimal kırıkları':[['Radiopaedia: Dameron–Lawrence–Botte',RP+'dameron-lawrence-botte-classification-of-proximal-5th-metatarsal-fractures'],['StatPearls: beşinci metatars kırıkları',NC+'NBK544369/']]
  }).forEach(([k,v])=>T[k].kay=v);
  Object.assign(TIPY,{X,Y,Z,S,RP,NC,PM,UW,AO,garden,pauwels,ej,plato,cokuk,LC,latYar,medYar,web,neer,mason,mBol,mKen,ole,TC,isin,cekme,F_O,kor,KA,df,dSaft,dPar,dEks,dS,DU,DM,inter,klv,pat,pTr,PC,mt,ME,SUBK,FE,FB,fUc,NU,RB,
    kay:o=>Object.entries(o).forEach(([k,v])=>{ if(!T[k]) throw new Error('tip kaydı yok: '+k); T[k].kay=v; })});
  return T;
})();
