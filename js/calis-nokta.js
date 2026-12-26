/* Çalışma bölümünün kemik noktaları: adların modeldeki yeri. p: sağ taraf, mm (iskelet ağıyla aynı eksen; −x dış yan, +y yukarı, +z ön), en yakın kemik köşesine oturtulur.
   ara: bu sözcüklerden biri sitenin kendi kayıtlarında geçmiyorsa nokta hiç sorulmaz. kem: noktanın kemiğini anlatan sözcük kökleri (yanlış seçenek bu kemiğe değinen kaslardan seçilmez).
   dis: kaydında yazmasa da başka kaynaklarda bu noktaya tutunduğu yazılan kaslar; yanlış seçenek olmaz.
   r: dokunuşun doğru sayıldığı uzaklık. yon: noktanın göründüğü bakış yönü.
   Yerler 26 Aralık 2026'da modelde tek tek bakılarak kondu; bağ tutunma noktaları (Chaput, Volkmann, Wagstaffe, epikondiller) js/anatomi.js'teki işaret noktalarıyla aynıdır. */
'use strict';
const NOKTA=[
 {id:'korakoid',ad:'Korakoid çıkıntı',k:'skapula',ara:['korakoid cikinti'],kem:['korak','skapula'],p:[[-131.8,1333.5,99.1]],r:14,yon:[-.1,.15,1]},
 {id:'akromion',ad:'Akromion',k:'skapula',ara:['akromion'],kem:['akrom','skapula'],p:[[-168.7,1354.1,54.1],[-160,1357,62],[-163,1353,44]],r:14,yon:[-.7,.5,.4]},
 {id:'spina-skapula',ad:'Spina skapula',k:'skapula',ara:['spina skapula'],kem:['skapula','akrom'],p:[[-108.9,1325.5,7.9],[-92,1318,2],[-123.1,1336.4,16.9]],r:13,yon:[-.1,.2,-1]},
 {id:'skapula-alt-aci',dis:['ks-latissimus-dorsi'],ad:'Skapulanın alt açısı',k:'skapula',ara:['skapula alt acisi'],kem:['skapula'],p:[[-91.6,1201.5,.1]],r:16,yon:[-.1,.1,-1]},
 {id:'buyuk-tuberkul',ad:'Büyük tüberkül',k:'proksimal-humerus',ara:['buyuk tuberkul','tuberkulum majus'],kem:['tuberkul','tuberkulum','intertuberkuler','faset'],p:[[-187.2,1335,73.6],[-182.9,1336.5,61.4]],r:13,yon:[-1,.1,.4]},
 {id:'kucuk-tuberkul',ad:'Küçük tüberkül',k:'proksimal-humerus',ara:['kucuk tuberkul','tuberkulum minus'],kem:['tuberkul','tuberkulum','intertuberkuler','faset'],p:[[-165.3,1323.9,96.7]],r:10,yon:[.1,.05,1]},
 {id:'tuberositas-deltoidea',ad:'Tuberositas deltoidea',k:'humerus-saft',ara:['tuberositas deltoidea'],kem:['deltoidea','humerus'],p:[[-207.3,1194.1,65.8]],r:20,yon:[-1,0,.3]},
 {id:'medial-epikondil',ad:'Medial epikondil',k:'distal-humerus',ara:['medial epikondil'],kem:['medial epikondil','humer'],p:[[-178.3,1058.8,64.7]],r:13,yon:[.3,0,1]},
 {id:'lateral-epikondil',ad:'Lateral epikondil',k:'distal-humerus',ara:['lateral epikondil'],kem:['lateral epikondil','suprakondiler','humer'],p:[[-241.5,1064.1,57]],r:13,yon:[-.5,0,1]},
 {id:'olekranon',ad:'Olekranon',k:'olekranon',ara:['olekranon'],kem:['olekranon','ulna'],p:[[-212.6,1060.6,47.7],[-213,1050,43]],r:13,yon:[-.2,.2,-1]},
 {id:'koronoid',ad:'Koronoid çıkıntı',k:'olekranon',ara:['koronoid'],kem:['koronoid','ulna'],p:[[-211.7,1043.6,77.3]],r:9,yon:[.7,.1,.8]},
 {id:'tuberositas-radii',ad:'Tuberositas radii',k:'radius-basi',ara:['tuberositas radii'],kem:['radius','radii'],p:[[-226,1017,76]],r:10,yon:[.7,0,.7]},
 {id:'tuberositas-ulnae',ad:'Tuberositas ulnae',k:'olekranon',ara:['tuberositas ulnae'],kem:['ulna'],p:[[-215.7,1022,68.6]],r:10,yon:[.3,0,1]},
 {id:'radial-stiloid',ad:'Radial stiloid',k:'distal-radius',ara:['radial stiloid'],kem:['radius'],p:[[-277.3,816,114.3]],r:9,yon:[-.4,0,1]},
 {id:'ulna-stiloid',ad:'Ulna stiloidi',k:'distal-ulna',ara:['ulna stiloid'],kem:['ulna'],p:[[-236.8,815.2,109.1]],r:8,yon:[.6,0,-1]},
 {id:'hamat-cengeli',ad:'Hamatum çengeli',k:'karpal',ara:['hamatum cengel'],kem:['hamat'],p:[[-246.8,801.3,130.3]],r:6,yon:[.3,0,1]},
 {id:'krista-iliaka',ad:'Krista iliaka',k:'pelvis',ara:['krista iliaka'],kem:['krista iliaka','ilium','iliak','sias','aiis'],p:[[-95.7,966.8,72.8],[-121.9,953,99.6],[-128,930,130],[-72.3,956.6,50.3]],r:20,yon:[-.6,.3,1]},
 {id:'sias',ad:'SİAS (spina iliaka anterior superior)',k:'pelvis',ara:['sias'],kem:['sias','aiis','ilium','iliak','krista iliaka'],p:[[-118,903.4,152]],r:14,yon:[-.8,.1,1]},
 {id:'aiis',ad:'AİİS (spina iliaka anterior inferior)',k:'pelvis',ara:['aiis'],kem:['sias','aiis','ilium','iliak','asetabulum'],p:[[-96,859,127]],r:12,yon:[-.8,.1,1]},
 {id:'tuber-iskiadikum',ad:'Tuber iskiadikum',k:'pelvis',ara:['tuber iskiadikum'],kem:['iski','pubi'],p:[[-48.2,766,52],[-55,778,42]],r:16,yon:[-.3,0,-1]},
 {id:'spina-iskiadika',ad:'Spina iskiadika',k:'pelvis',ara:['spina iskiadika'],kem:['iski','sakr'],p:[[-42.1,825.7,47.3]],r:10,yon:[-.5,0,-1]},
 {id:'trokanter-major',ad:'Trokanter majör',k:'intertrokanterik',ara:['trokanter major'],kem:['trokanter','intertrokanter','femur','linea aspera'],p:[[-139.1,811.2,83.1],[-142,795,80]],r:16,yon:[-1,.1,.3]},
 {id:'trokanter-minor',ad:'Trokanter minör',k:'intertrokanterik',ara:['trokanter minor'],kem:['trokanter','intertrokanter','femur','linea aspera','pektineal'],p:[[-88.1,757,69.3]],r:12,yon:[.3,0,-1]},
 {id:'linea-aspera',ad:'Linea aspera',k:'femur-saft',ara:['linea aspera'],kem:['linea aspera','femur','pektineal','trokanter'],p:[[-92.8,590.8,78.9],[-96.6,619.9,80.5],[-99.4,649.6,81.3],[-90,560,79]],r:18,yon:[-.1,0,-1]},
 {id:'tuberositas-tibia',ad:'Tuberositas tibia',k:'tibia-plato',ara:['tuberositas tibia','tibial tuberkul'],kem:['tibia','patella'],p:[[-85,372.6,102.9]],r:13,yon:[-.2,.1,1]},
 {id:'gerdy',ad:'Gerdy tüberkülü',k:'tibia-plato',ara:['gerdy'],kem:['gerdy','tibia','iliotibial','fibula'],p:[[-105,388.3,88.9]],r:11,yon:[-.7,.1,1]},
 {id:'fibula-basi',ad:'Fibula başı',k:'fibula',ara:['fibula basi'],kem:['fibula'],p:[[-122,383,54],[-125.8,376.8,55.5]],r:12,yon:[-1,0,.1]},
 {id:'fibula-boynu',ad:'Fibula boynu',k:'fibula',ara:['fibula boynu'],kem:['fibula'],p:[[-118.5,352.3,56.1]],r:9,yon:[-1,0,.1]},
 {id:'chaput',ad:'Chaput tüberkülü (anterolateral tibia)',k:'distal-tibia',ara:['chaput'],kem:['tibia'],p:[[-97.1,77,74.9]],r:9,yon:[-.5,.1,1]},
 {id:'volkmann',ad:'Volkmann tüberkülü (posterolateral tibia)',k:'distal-tibia',ara:['volkmann tub'],kem:['tibia'],p:[[-93,75.6,41.2]],r:9,yon:[-.3,.1,-1]},
 {id:'wagstaffe',ad:'Wagstaffe tüberkülü (anterior fibula)',k:'malleol',ara:['wagstaffe'],kem:['fibula'],p:[[-104.3,64.9,64]],r:9,yon:[-.6,0,1]},
 {id:'talus-lateral',ad:'Talusun lateral çıkıntısı',k:'talus',ara:['lateral cikinti'],kem:['talus'],p:[[-97.2,42.9,52.8]],r:8,kasyok:1,yon:[-1,0,.2]},
 {id:'sustentakulum',ad:'Sustentakulum tali',k:'kalkaneus',ara:['sustentakulum'],kem:['kalkane'],p:[[-59.6,40.6,58]],r:10,yon:[1,-.05,.05]},
 {id:'tuber-kalkanei',ad:'Tuber kalkanei',k:'kalkaneus',ara:['tuber kalkanei'],kem:['kalkane'],p:[[-82.1,20.7,9.2],[-80,10,12]],r:16,yon:[-.6,.2,-1]},
 {id:'navikuler-tuberozite',ad:'Naviküler tüberozite',k:'orta-ayak',ara:['navikuler tuberozite'],kem:['navik'],p:[[-55.4,41.4,89.4]],r:10,yon:[1,.2,.3]},
 {id:'metatars-5-taban',ad:'5. metatars tabanı',k:'metatars',ara:['5 metatars taban'],kem:['metatars'],p:[[-116.3,13.1,85.2]],r:10,yon:[-1,.3,.1]}
];
