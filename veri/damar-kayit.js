/* Ekstremite damarları: kayıtlar. Bilgi kitaplardandır (kaynak kimlikleri KT-…), sayfa numarası "sayfa" satırındadır; geometri veri/ust-damar.js ve veri/alt-damar.js, çizim js/damar.js.
   katman: arter | ven. "yan": komşu sinir kayıtları (iki yönlü bağlantı buradan kurulur). "model": çizimde yaklaşık ya da eksik olan. */
'use strict';
(()=>{
  const O='Omuz ve humerus damarları', N='Önkol damarları', E='El damarları', K='Kalça ve uyluk damarları', D='Diz damarları', B='Bacak damarları', Y='Ayak damarları';
  const KT={Netter:'KT-NETTER',Miller:'KT-MILLER',Hoppenfeld:'KT-HOPPENFELD',McRae:'KT-MCRAE',Tachdjian:'KT-TACHDJIAN'};
  const d=(id,grup,ad,lat,kemikler,yan,a)=>ATLAS.yapilar.push({id,grup,name_tr:ad,name_original:lat,katman:id.startsWith('vn-')?'ven':'arter',not_:'',anatomi:{kompleks:'',kemikler,tutunma:[],kok:'',yan,adlandirma:'',eksik:'',...a,kaynak:Object.keys(KT).filter(k=>a.sayfa.includes(k+' s.')).map(k=>KT[k])}});

  /* ---------- omuz ve humerus ---------- */
  d('dm-subklavia',O,'Subklavya arteri','A. subclavia',['klavikula','skapula'],['sn-pleksus','sn-dorsal-skapular'],{
    seyir:'Solda doğrudan aorttan, sağda brakiosefalik trunkustan çıkar. Ön ve orta skalen kaslar arasından brakiyal pleksusla birlikte geçer, klavikulanın hemen altından ilerler ve birinci kostanın dış kenarında aksiller arter adını alır.',
    dallar:[['Tiroservikal trunkus','supraskapular arterin çıktığı kısa gövde; öteki dalları boyna gider'],['Dorsal skapular arter','levator skapula kasının çevresinde ikiye ayrılır']],
    besler:'Üst ekstremitenin ana damarıdır; skapula arkasını dorsal skapular ve supraskapular dallarıyla besler.',
    risk:'Klavikula kırığı ameliyatı: arter, ven ve brakiyal pleksus kemiğin hemen altındadır; plak üst yüze konurken matkap alt korteksi gereksiz geçmemelidir.',
    sayfa:'Netter s. 101; Miller s. 174, 175; Hoppenfeld s. 78; McRae s. 137, 138',model:'Boyuna ve göğse giden öteki dallar çizilmedi. Damarın göğüs içindeki başlangıcı kısaltıldı.'});
  d('dm-supraskapularis',O,'Supraskapular arter','A. suprascapularis',['skapula','klavikula'],['sn-supraskapular'],{
    seyir:'Tiroservikal trunkustan çıkar, klavikulanın arkasından skapulanın üst kenarına gelir. Transvers skapular bağın üstünden supraspinöz çukura girer; infraspinatus dalı spinoglenoid çentikten supraskapular sinirle birlikte döner.',
    dallar:[['İnfraspinatus dalı','spinoglenoid çentikten infraspinöz çukura']],besler:'Supraspinatus ve infraspinatus.',
    risk:'',sayfa:'Netter s. 101; Miller s. 154, 175',model:''});
  d('dm-aksillaris',O,'Aksiller arter','A. axillaris',['klavikula','skapula','proksimal-humerus'],['sn-pleksus','sn-medianus','sn-pektoral-lateral','sn-torasikus-longus'],{
    seyir:'Birinci kostanın dış kenarından teres majörün alt kenarına kadar uzanır, orada brakiyal arter olur. Pektoralis minöre göre üç parçadır: birinci parça medialinde, ikinci arkasında, üçüncü lateralinde. Brakiyal pleksusun kordları arterin çevresinde, adlarını veren yerdedir. Parça numarası dal sayısını verir.',
    dallar:[['1. parça: superior torasik arter','serratus anterior ve pektoral kaslara'],['2. parça: torakoakromiyal arter','dört dallıdır; ayrı kayıt'],['2. parça: lateral torasik arter','uzun torasik sinirle serratus anteriora iner'],['3. parça: subskapular arter','ayrı kayıt'],['3. parça: ön ve arka sirkumfleks humeral arterler','ayrı kayıt']],
    besler:'Omuz kuşağı, koltuk altı duvarları ve humerus başı.',
    risk:'Sirkumfleks arterlerin çıktığı üçüncü parça travmaya en açık bölümdür. İkinci parça korakoidin altındadır: korakoid üzerinde çalışırken kol adduksiyonda tutulmazsa zedelenebilir. Ön yaklaşımda konjoint tendonun medialine geçilmez. Skapulotorasik ayrışmaya pleksus ya da damar yaralanması çok sık eşlik eder.',
    sayfa:'Netter s. 101; Miller s. 174, 176; Hoppenfeld s. 61, 72, 78; McRae s. 146, 159, 168',model:'Pleksus kordlarının arasında damar birkaç milimetre kaydırıldı.'});
  d('dm-torakoakromiyal',O,'Torakoakromiyal arter','A. thoracoacromialis',['klavikula','skapula','proksimal-humerus'],['sn-pektoral-lateral'],{
    seyir:'Aksiller arterin ikinci parçasından çıkan kısa gövdedir; pektoralis minörün üst kenarında dört dala ayrılır.',
    dallar:[['Klavikular dal','klavikula kırığında ya da ameliyatında yaralanabilir'],['Akromiyal dal','korakoakromiyal bağla birlikte gider'],['Deltoid dal','deltopektoral olukta sefalik venle birlikte gider'],['Pektoral dal','lateral pektoral sinirle birlikte gider']],
    besler:'Deltoid, pektoral kaslar ve akromion çevresi.',
    risk:'Akromiyal dal subakromiyal dekompresyonda, deltoid dal deltopektoral yaklaşımda, klavikular dal klavikula cerrahisinde kanar.',
    sayfa:'Netter s. 101; Miller s. 176',model:''});
  d('dm-subskapularis',O,'Subskapular arter','A. subscapularis',['skapula'],['sn-torakodorsal'],{
    seyir:'Aksiller arterin üçüncü parçasından çıkar ve iki ana dala ayrılır.',
    dallar:[['Sirkumfleks skapular arter','üçgen aralıktan arkaya geçer; arkadan bakınca bu aralıkta görülür'],['Torakodorsal arter','torakodorsal sinirle latissimus dorsiye iner; serbest flepte kullanılır']],
    besler:'Skapulanın dış kenarı ve arkası, latissimus dorsi.',risk:'',sayfa:'Netter s. 101; Miller s. 153, 154, 176',model:''});
  d('dm-sirkumfleks-humeral',O,'Ön ve arka sirkumfleks humeral arterler','Aa. circumflexae humeri anterior et posterior',['proksimal-humerus'],['sn-aksiller'],{
    seyir:'İkisi de aksiller arterin üçüncü parçasından çıkar ve cerrahi boynu çevreler. Ön arter korakobrakialis ve bisepsin arkasından, humerusun önünden laterale geçer. Arka arter aksiller sinirle birlikte dörtgen aralıktan çıkar, humerusun arkasını dolanıp deltoidin derin yüzünde öne döner.',
    dallar:[['Asendan dal ve arkuat arter','ön arterden çıkar, bisipital oluğun lateralinde yukarı çıkıp humerus başına girer']],
    besler:'Humerus başı, tüberküller ve deltoid.',
    risk:'Humerusa ön yaklaşımda ön damarlar pektoralis majör ile deltoid arasını çaprazlar, bağlanmaları gerekir. Omuza arka yaklaşımda teres minörün altına inilirse arka arter kanar ve denetlenmesi zordur. Anatomik boyun kırığında besleyici dalın kopması osteonekroza yol açar. Subskapularisin alt kenarını bir arter ve iki eşlik eden venden oluşan üçlü gösterir.',
    adlandirma:'Humerus başının ana kaynağı kitaplara göre değişir: Netter ve Miller ön arteri (arkuat dal) ana kaynak sayar. McRae bunun geleneksel görüş olduğunu, yakın tarihli çalışmaların arka arteri baskın gösterdiğini yazar.',
    sayfa:'Netter s. 101; Miller s. 174, 176; Hoppenfeld s. 54, 60, 93, 127, 138, 168, 173; McRae s. 159, 160, 161, 171',model:''});
  d('dm-brakiyal',O,'Brakiyal arter','A. brachialis',['humerus-saft','distal-humerus','radius-basi'],['sn-medianus','sn-ulnaris'],{
    seyir:'Teres majörün alt kenarında başlar, median sinirle birlikte iner. Yukarıda humerusun medialinde, dirsekte önündedir. Median sinir arteri önden çaprazlayıp medialine geçer. Arter brakialisin üstünde, biseps tendonunun medialinde, bisipital aponevrozun altında kübital çukura girer ve radius boynu düzeyinde radial ve ulnar artere ayrılır.',
    dallar:[['Derin brakiyal arter','ayrı kayıt'],['Superior ulnar kollateral arter','ulnar sinirle iner; arka ulnar rekürren arterle ağızlaşır'],['İnferior ulnar kollateral arter','distalde çıkar; ön ulnar rekürren arterle ağızlaşır'],['Humerusun besleyici arteri','şafttaki besleyici kanala girer'],['Kas dalları','genellikle laterale çıkar']],
    besler:'Humerusun ön kompartman kasları, humerus ve dirsek çevresi.',
    risk:'Çocukta suprakondiler humerus kırığı: anteromediale kayan üst parça arter ve median siniri zorlar. Dirsek çevresindeki zengin kollateral dolaşım yüzünden el pembe kalabilir, nabız bile geri gelebilir. Proksimal humerus çivisinin lateralden mediale vidaları ile eksternal fiksatör çivileri iç korteksi fazla geçerse arter ve median sinir risktedir.',
    sayfa:'Netter s. 133; Miller s. 174, 175; Hoppenfeld s. 105, 271, 285, 1222, 1223; McRae s. 162, 176, 179, 182, 186; Tachdjian s. 1193, 1194, 1211, 1212',model:'Besleyici dal ve kas dalları çizilmedi. İkiye ayrılma yeri radius başı düzeyine çizildi: radial arter pronator teresin üstünden, ulnar arter altından geçebilsin diye kitaptaki yerinden yaklaşık 1 cm yukarıdadır.'});
  d('dm-profunda-brakii',O,'Derin brakiyal arter','A. profunda brachii',['humerus-saft','distal-humerus'],['sn-radial'],{
    seyir:'Brakiyal arterin üst bölümünden çıkar, radial sinirle birlikte trisepsin uzun başı ile humerus arasındaki üçgen aralıktan arkaya geçer ve spiral olukta iner. Distalde iki kollateral dala ayrılır.',
    dallar:[['Radial (ön) kollateral arter','radial sinirle önkola doğru iner; radial rekürren arterle ağızlaşır'],['Orta (arka) kollateral arter','humerusun arkasında iner; interosseöz rekürren arterle ağızlaşır; lateral flebin sapıdır']],
    besler:'Triseps ve humerus şaftı.',
    risk:'Spiral olukta radial sinirle birlikte yaralanabilir. Humerusa arka yaklaşımda sinir ve arter birlikte bulunup korunur.',
    sayfa:'Netter s. 133; Miller s. 153, 154, 175; McRae s. 162, 176, 179',model:''});

  /* ---------- önkol ---------- */
  d('dm-radial',N,'Radial arter','A. radialis',['radius-basi','radius-saft','distal-radius','skafoid','karpal'],['sn-radial'],{
    seyir:'Radius boynu düzeyinde brakiyal arterden ayrılır, biseps tendonunun medialinden geçer. Supinator ve pronator teresin üstünde, brakioradialisin altında iner; distalde brakioradialis ile FKR arasındadır ve nabzı burada alınır. El bileğinde APL ve EPB tendonlarının altından enfiye çukuruna döner, 1. dorsal interosseözün iki başı arasından avuca girer ve derin palmar arkı yapar.',
    dallar:[['Radial rekürren arter (Henry demeti)','yukarı dönüp radial kollateral arterle ağızlaşır; brakioradialis ve ekstansörlere dallar verir'],['Palmar karpal dal','fleksör tendonların derininde'],['Dorsal karpal dal','ekstansör tendonların derininde'],['Yüzeyel palmar dal','yüzeyel palmar arka katılır; palmar skafoid dalını verir'],['Dorsal skafoid dalı','skafoide dorsalden ve distalden girer']],
    besler:'Skafoidin yaklaşık yüzde 75’i (proksimal bölüm) dorsal daldan, yüzde 25’i (distal) palmar daldan beslenir. Önkolun radial kasları ve başparmak.',
    risk:'Radiusa ön (Henry) yaklaşımda rekürren demet bağlanır; bağlanmazsa kanar ve radial siniri sıkıştırabilir. Turnikede arter ince görünür, onu iki yanındaki venler ele verir. FKR yaklaşımında arter yaranın radial kenarındadır. Skafoide volar yaklaşımda arter laterale çekilir, yüzeyel palmar dal kesilebilir.',
    sayfa:'Netter s. 133, 173, 212; Miller s. 174, 175, 176; Hoppenfeld s. 261, 265, 285, 301, 306, 312, 366, 371, 374, 378, 432, 434, 1225; McRae s. 218, 243',model:''});
  d('dm-ulnar',N,'Ulnar arter','A. ulnaris',['olekranon','ulna-saft','distal-ulna','karpal'],['sn-ulnaris','sn-medianus'],{
    seyir:'Brakiyal arterin iki uç dalından büyüğüdür. Pronator teresin ulnar başının derininden geçer; bu baş arteri median sinirden ayırır. FDS’nin altında, FDP’nin üstünde mediale iner. Distal önkolda FKU ile FDS tendonları arasında, ulnar sinirin lateralindedir. El bileğinde transvers karpal bağın üstünden Guyon kanalına girer, derin palmar dalı verip yüzeyel palmar ark olur.',
    dallar:[['Ön ulnar rekürren arter','inferior ulnar kollateral arterle ağızlaşır'],['Arka ulnar rekürren arter','superior ulnar kollateral arterle ağızlaşır'],['Ortak interosseöz arter','ayrı kayıt'],['Palmar ve dorsal karpal dallar','el bileği ağına katılır'],['Derin palmar dal','derin palmar arka katılır']],
    besler:'Önkolun fleksör kasları ve elin büyük bölümü.',
    risk:'Ulnaya yaklaşımda diseksiyon kemiğin fleksör yüzüne kayarsa ulnar sinirle birlikte zedelenir. Bilekte dıştan içe sıra arter, sinir, FKU tendonudur; kesilerde üçü birlikte yaralanır. Guyon kanalında arterin trombozu ya da anevrizması ulnar siniri sıkıştırabilir.',
    sayfa:'Netter s. 133, 173, 212; Miller s. 174, 175, 176; Hoppenfeld s. 285, 311, 316, 325, 402, 408, 1224',model:'Önkolun orta bölümünde damar, model kasında FDS ile FDP üst üste bindiği için FDP’nin yüzeyine gömülü görünür.'});
  d('dm-interosseoz',N,'İnterosseöz arterler','A. interossea communis, anterior, posterior et recurrens',['radius-saft','ulna-saft'],['sn-ain','sn-pin'],{
    seyir:'Ortak gövde ulnar arterin üst bölümünden çıkar ve hemen ikiye ayrılır. Ön dal, ön interosseöz sinirle birlikte membranın ön yüzünde iner. Arka dal membranın üstünden arka kompartmana geçer, supinatorun distal kenarında arka interosseöz sinire katılır ve onunla iner.',
    dallar:[['Ön interosseöz arter','delici dallarla membranı geçip distalde arka kompartmanı da besler; median sinirin üstündeki ince median arteri verir'],['Arka interosseöz arter','bileğe kadar izlenemeyecek kadar incelir'],['İnterosseöz rekürren arter','dirseğin arkasında orta kollateral arterle ağızlaşır']],
    besler:'Önkolun derin fleksörleri ve ekstansör kompartman.',
    risk:'Ekstansör kompartmanın tek büyük damarı arka interosseöz arterdir; distal ekstansör tendonların kanlanması sınırda olabilir.',
    sayfa:'Netter s. 133, 173; Miller s. 175, 176; Hoppenfeld s. 311, 314, 316, 325, 335, 338',model:'Median arter ve delici dallar çizilmedi.'});

  /* ---------- el ---------- */
  d('dm-ark-yuzeyel',E,'Yüzeyel palmar ark','Arcus palmaris superficialis',['metakarp','karpal'],['sn-dijital-palmar','sn-ulnaris'],{
    seyir:'Ulnar arterin devamıdır; radial arterin yüzeyel palmar dalıyla tamamlanır. Palmar aponevrozun hemen altında, fleksör tendonların yüzeyelinde, derin arktan daha distaldedir. Düzeyi gergin açılmış başparmağın distal kenarına uyar.',
    dallar:[['5. parmağın ulnar palmar dijital arteri','arkın ilk dalı'],['Ortak palmar dijital arterler (3)','2–4. aralıklara gider, her biri ikiye ayrılır']],
    besler:'Elin ve parmakların çoğu. Üçte iki kişide baskın arktır.',
    risk:'Karpal tünel gevşetilirken bağ kör kesilirse alet fazla distale kayınca ark yaralanır.',
    adlandirma:'Ark yaklaşık yüzde 80 tamdır (Netter). Kaplan çizgisi Netter’de yüzeyel arkın, McRae’de derin arkın düzeyi olarak verilir.',
    sayfa:'Netter s. 173, 212; Miller s. 175; Hoppenfeld s. 387, 403, 405; McRae s. 260',model:''});
  d('dm-ark-derin',E,'Derin palmar ark','Arcus palmaris profundus',['metakarp','karpal'],['sn-ulnar-derin'],{
    seyir:'Radial arterin uç dalıdır; ulnar arterin derin palmar dalıyla tamamlanır. Metakarp tabanlarının önünde, fleksör tendonların derininde, interosseöz kasların yüzeyinde, ulnar sinirin derin dalıyla birlikte avucu geçer. Yüzeyel arktan daha proksimaldedir.',
    dallar:[['Princeps pollicis arteri','başparmağın iki palmar dijital arterine ayrılır'],['Radialis indicis arteri','2. parmağın radial yanı; derin arktan da çıkabilir'],['Palmar metakarpal arterler (3)','ortak palmar dijital arterlerle ağızlaşır']],
    besler:'Başparmak ve 2. parmağın radial yanı.',
    risk:'',adlandirma:'Ark yaklaşık yüzde 98 tamdır (Netter). Allen testi arkların tam olup olmadığını gösterir, hangisinin baskın olduğunu göstermez.',
    sayfa:'Netter s. 173, 212; Miller s. 175; Hoppenfeld s. 371, 405, 406',model:''});
  d('dm-dijital-el',E,'Palmar dijital arterler','Aa. digitales palmares propriae',['el-falanks','metakarp'],['sn-dijital-palmar'],{
    seyir:'Yüzeyel arkın ortak dijital arterleri parmak aralarında ikiye ayrılır; her parmağın radial ve ulnar yanında birer arter ilerler. Avuçta arter sinirin palmarındadır, parmakta yer değiştirir ve sinirin dorsaline geçer.',
    dallar:[['Dorsal dallar','orta ve distal falanksın sırtına'],['Vinkula dalları','fleksör tendonlara, falanksların palmar yüzünden']],
    besler:'Parmaklar ve fleksör tendonlar.',
    risk:'Parmakta arter kanaması, sinirin de kesildiğini düşündürmelidir: sinir arterin palmarında, bıçağa daha yakındır. Orta yan (midlateral) yaklaşımda kesi palmara kayarsa damar sinir demeti risktedir.',
    sayfa:'Netter s. 212; Miller s. 175; Hoppenfeld s. 355, 421, 431',model:'Dorsal dallar ve vinkula dalları çizilmedi.'});

  /* ---------- üst ekstremite venleri ---------- */
  d('vn-aksillaris',O,'Aksiller ve subklavya venleri','V. axillaris et V. subclavia',['klavikula','skapula','proksimal-humerus'],['sn-pleksus'],{
    seyir:'Aksiller ven aynı adlı arterle birlikte ilerler, sefalik veni klavipektoral fasyanın altında alır ve subklavya veni olarak klavikulanın altından geçer.',
    besler:'Üst ekstremitenin ana dönüş yolu.',
    risk:'Klavikula kırığı ameliyatında damar ve pleksus kemiğin hemen altındadır.',
    sayfa:'Hoppenfeld s. 61, 70, 78; McRae s. 137, 138',model:'Ven arterin medialinde ve önünde tek damar olarak çizildi.'});
  d('vn-sefalik',O,'Sefalik ven','V. cephalica',['klavikula','proksimal-humerus','humerus-saft','radius-saft','distal-radius'],['sn-muskulokutanoz','sn-radial'],{
    seyir:'El sırtı venöz ağının radial ucundan başlar, önkolun ve dirseğin dış yanında, bisepsin dış kenarında deri altında çıkar. Deltoid ile pektoralis majör arasındaki deltopektoral oluğa girer, klavipektoral fasyayı delip aksiller vene açılır.',
    besler:'Önkol ve elin radial yanının yüzeyel dönüşü.',
    risk:'Deltopektoral yaklaşımın kılavuzudur; ameliyattan sonra ödemi azaltmak için olanak varsa korunur. Yaralanırsa bağlanır, çünkü superior vena kava ile arasında kapak yoktur ve küçük bir emboli tehlikesi vardır.',
    sayfa:'Netter s. 101, 110, 140; Miller s. 176, 178; Hoppenfeld s. 60, 69, 70',model:'Yüzeyel venlerin yolu kişiden kişiye değişir.'});
  d('vn-bazilik',O,'Bazilik ven','V. basilica',['humerus-saft','ulna-saft'],['sn-antebrakiyal-medial'],{
    seyir:'El sırtı venöz ağının ulnar ucundan başlar, önkolun iç yanında çıkar, dirseğin önünde orta kübital veni alır ve humerusun iç yanında derine geçerek aksiller vene katılır.',
    besler:'Önkol ve elin ulnar yanının yüzeyel dönüşü.',risk:'Dirseğin iç yan yaklaşımlarında medial antebrakiyal kutanöz sinirle birlikte deri altında karşılaşılır.',
    sayfa:'Netter s. 110, 130, 140, 168; Miller s. 177, 189, 190; Hoppenfeld s. 285, 289',model:'Yüzeyel venlerin yolu kişiden kişiye değişir.'});
  d('vn-mediana-kubiti',N,'Orta kübital ven ve orta önkol veni','V. mediana cubiti et V. mediana antebrachii',['distal-humerus','radius-basi','radius-saft'],['sn-antebrakiyal-medial','sn-medianus'],{
    seyir:'Orta kübital ven, dirseğin önünde sefalik ile bazilik veni birleştirir; bisipital aponevrozun yüzeyelindedir. Aponevroz onu alttaki brakiyal arter ve median sinirden ayırır. Orta önkol veni önkolun önünden gelip bu bağlantıya katılır.',
    besler:'Önkolun ön yüzünün yüzeyel dönüşü.',risk:'Dirseğe ön yaklaşımda deri altındaki bu venler bağlanır.',
    sayfa:'Netter s. 110, 140, 168; Miller s. 180, 190; Hoppenfeld s. 285, 289',model:'Dirsek önü venlerinin biçimi değişkendir; en sık kullanılan birleşme çizildi.'});
  d('vn-ust-derin',N,'Brakiyal, radial ve ulnar venler','Vv. brachiales, radiales et ulnares',['humerus-saft','radius-saft','ulna-saft'],['sn-medianus'],{
    seyir:'Her arterin iki yanında, onunla aynı kılıfta ilerleyen ikişer ince vendir (venae comitantes). Dirsekte brakiyal ven arterin medialindedir.',
    besler:'Üst ekstremitenin derin dönüşü.',risk:'Turnikeden sonra ince görünen radial arteri iki yanındaki venler ele verir; uzuv tam boşaltılmazsa daha kolay seçilirler.',
    sayfa:'Netter s. 100, 130; Miller s. 190; Hoppenfeld s. 270, 271, 301, 306, 378; McRae s. 218',model:'Venler arterlerin yanında koşut çizildi; aralarındaki bağlantılar gösterilmedi.'});
  d('vn-el-sirti',E,'El sırtı venöz ağı','Rete venosum dorsale manus',['metakarp','karpal'],['sn-dijital-dorsal'],{
    seyir:'Dorsal metakarpal venler ekstansör tendonların yüzeyelinde birleşip ağ yapar; radial ucu sefalik vene, ulnar ucu bazilik vene uzanır.',
    besler:'Parmakların ve elin dönüşü.',risk:'Metakarp ve parmağa dorsal yaklaşımda boyuna venler korunur.',
    sayfa:'Miller s. 166; Hoppenfeld s. 423',model:'Ağ sadeleştirildi: bir enine yay ve üç metakarpal ven.'});

  /* ---------- pelvis, kalça, uyluk ---------- */
  d('dm-iliaka-komunis',K,'Ortak iliak arter','A. iliaca communis',['lomber','sakrum','pelvis'],['sn-lumbosakral'],{
    seyir:'Aort L4 gövdesinin önünde iki ortak iliak artere ayrılır. Her biri aşağı ve laterale iner, yaklaşık S1 düzeyinde iç ve dış iliak artere bölünür.',
    dallar:[['Eksternal iliak arter','ayrı kayıt'],['İnternal iliak arter','ayrı kayıt; ikisinden medialde olanı']],besler:'Pelvis ve alt ekstremite.',
    risk:'L4–L5 ve L5–S1 diske ön yaklaşımda büyük damarlar yana alınır. Aort ve vena kava lomber damarlarla omurlara bağlıdır; bunlar bağlanmadan kaldırılmaz.',
    sayfa:'Netter s. 244; Miller s. 217, 220; Hoppenfeld s. 516, 517, 533, 534; McRae s. 328',model:'Aortun yalnız son bölümü çizildi; orta sakral arter gösterilmedi.'});
  d('dm-iliaka-eksterna',K,'Eksternal iliak arter','A. iliaca externa',['pelvis','asetabulum'],['sn-genitofemoral','sn-femoral'],{
    seyir:'Psoasın ön iç yüzü boyunca iner, inguinal bağın altından geçince femoral arter olur. Femoral sinir lateralinde, eksternal iliak ven medialindedir.',
    dallar:[['İnferior epigastrik arter','derin inguinal halkanın medialinden yukarı, karın ön duvarına'],['Derin sirkumfleks iliak arter','internal obliğin altında krista iliakaya doğru laterale'],['Corona mortis','obturator damarlarla retropubik bağlantı; kişiye göre değişir']],
    besler:'Karın ön duvarı; pelvise katkısı azdır.',
    risk:'İlioinguinal yaklaşım: orta pencere damarların lateralinde, iç pencere medialindedir. İnferior epigastrik arter bağlanır. Corona mortis superior pubik ramusu çaprazlar; aranıp bağlanmazsa durdurulması zor kanama yapar. Asetabulumun ön üst kadranına konan vida bu damarları tehdit eder.',
    sayfa:'Netter s. 244, 245, 273; Miller s. 217, 221, 222, 223; Hoppenfeld s. 694, 695, 700, 701, 706; McRae s. 344, 345',model:'Corona mortis, bulunduğu kişilerdeki yeriyle çizildi.'});
  d('dm-iliaka-interna',K,'İnternal iliak arter','A. iliaca interna',['pelvis','sakrum'],['sn-lumbosakral','sn-pudendal'],{
    seyir:'Üreterin altında sakruma doğru iner, ön ve arka bölüme ayrılır.',
    dallar:[['Arka bölüm: superior gluteal arter','ayrı kayıt'],['Arka bölüm: iliolomber arter','psoasın arkasından iliak çukura çıkar'],['Arka bölüm: lateral sakral arter','sakral köklerin önünde iner'],['Ön bölüm: obturator ve inferior gluteal arterler','ayrı kayıtlar'],['Ön bölüm: internal pudendal arter','piriformisin altından çıkar, spina iskiadikayı dolanıp küçük siyatik delikten pudendal sinirle pudendal kanala girer'],['Ön bölüm: organ dalları','mesane, uterus, rektum']],
    besler:'Pelvis duvarı, pelvis organları, kalça bölgesi.',
    risk:'Pelvik halka yaralanmasında arter kanaması bu damarın dallarındandır; kontrastlı BT’de görülür, anjiyografiyle durdurulabilir.',
    sayfa:'Netter s. 244; Miller s. 214, 217; McRae s. 328, 335, 345',model:'Organ dalları çizilmedi.'});
  d('dm-gluteal-superior',K,'Superior gluteal arter','A. glutea superior',['pelvis'],['sn-gluteal-superior'],{
    seyir:'İnternal iliak arterin arka bölümünden çıkar, büyük siyatik çentikte piriformisin üstünden pelvisi terk eder. Yüzeyel ve derin dala ayrılır; derin dal superior gluteal sinirle gluteus medius ile minimus arasında ilerler.',
    dallar:[['Yüzeyel dal','gluteus maksimus ile medius arasına'],['Derin dal','gluteus medius ile minimus arasına']],besler:'Gluteus medius ve minimus, gluteus maksimusun üst bölümü.',
    risk:'Büyük siyatik çentikte, arka kolon kırığında ve pelvik halka yaralanmasında yaralanır; kesilirse pelvise çekilir ve ağır kanar. Kocher–Langenbeck yaklaşımında gluteus mediusun yukarı kaldırılmasını sınırlar. Genişletilmiş iliofemoral yaklaşımda gluteal kaslar yalnız bu arterle beslenir.',
    sayfa:'Netter s. 244, 245; Miller s. 214, 217, 223, 224; Hoppenfeld s. 724; McRae s. 348',model:''});
  d('dm-gluteal-inferior',K,'İnferior gluteal arter','A. glutea inferior',['pelvis','femur-basi'],['sn-gluteal-inferior','sn-siyatik','sn-femoral-kutanoz-arka'],{
    seyir:'İnternal iliak arterin ön bölümünden çıkar, piriformisin altından, siyatik sinirin medialinden kalçaya geçer ve gluteus maksimusun derin yüzüne girer.',
    dallar:[['Gluteus maksimus dalları','kasa derin yüzünden girer'],['İnen dal','haç (krusiat) anastomoza katılır']],besler:'Gluteus maksimus ve kısa dış rotatorlar.',
    risk:'Asetabulum kırığında ya da arka yaklaşımda kesilirse pelvise çekilir ve hızlı kanar. Bası uygulanır, hasta sırtüstü çevrilip damar pelvis içinden denetlenir.',
    sayfa:'Netter s. 244, 245; Miller s. 214, 217, 221, 224; Hoppenfeld s. 680, 723',model:''});
  d('dm-obturator',K,'Obturator arter ve lig. teres arteri','A. obturatoria; r. acetabularis',['pelvis','asetabulum','femur-basi'],['sn-obturator'],{
    seyir:'İnternal iliak arterin ön bölümünden çıkar, pelvis yan duvarında obturator sinirin altında ilerler ve obturator kanaldan uyluğa geçer. Ön ve arka dala ayrılır.',
    dallar:[['Ön dal','obturator eksternusun önünde adduktorlere'],['Arka dal','transvers asetabular bağa ve asetabuluma'],['Lig. teres (fovea) arteri','arka daldan çıkar, bağın içinde femur başına girer']],
    besler:'Adduktorlerin üst bölümü, asetabulum; femur başına yaşa göre değişen küçük katkı.',
    risk:'Asetabulumun ön alt kadranına konan vida ve ekartörler obturator damarları tehdit eder. Corona mortis bağlantısı superior pubik ramus üzerindedir.',
    adlandirma:'Lig. teres arterinin payı farklı verilir: Netter ve Miller 4 yaşına kadar önemli, erişkinde çok az sayar. Tachdjian erişkinde de sürdüğünü ve yaklaşık yüzde 20 katkı yaptığını, beşte bir kişide medial sirkumfleks arterden çıktığını yazar.',
    sayfa:'Netter s. 244, 273, 274; Miller s. 195, 217; Hoppenfeld s. 695; Tachdjian s. 1304, 1305',model:''});
  d('dm-femoral',K,'Femoral arter','A. femoralis',['asetabulum','femur-basi','femur-saft','distal-femur'],['sn-femoral','sn-safen'],{
    seyir:'İnguinal bağın orta noktasında, femur başının tam önünde uyluğa girer. Femoral üçgende dıştan içe sinir, arter, ven sırası vardır. Sartoriusun altında, vastus medialis ile adduktor longus arasındaki adduktor kanalda iner, adduktor hiatustan arkaya geçip popliteal arter olur. Femura göre yukarıda önde, ortada medialde, aşağıda arkadadır.',
    dallar:[['Profunda femoris','üçgende dış yandan ayrılır; ayrı kayıt'],['Yüzeyel dallar','yüzeyel sirkumfleks iliak, yüzeyel epigastrik, yüzeyel ve derin eksternal pudendal arterler'],['İnen genikuler arter','adduktor kanalın ucunda ayrılır; eklem ve safen dalları vardır']],
    besler:'Bacağın ve ayağın geçiş damarıdır; profundadan sonra uylukta büyük dal vermez.',
    risk:'Kalça protezinde iliopsoası delen ön ekartör damarı yaralayabilir; ekartör ucu doğrudan kemiğe oturtulur. Femur şaft kırığında kısalık damarı büker, dizilim düzelince akım çoğu kez döner; dönmezse yırtık ya da intima yaralanması düşünülür. Eksternal fiksatör çivisi orta uylukta iç korteksi fazla geçmemelidir.',
    sayfa:'Netter s. 245, 273, 322; Miller s. 216, 219, 221; Hoppenfeld s. 706, 744, 776, 777, 887, 888, 1236, 1237; McRae s. 385, 387, 409; Tachdjian s. 1096, 1332',model:''});
  d('dm-profunda-femoris',K,'Profunda femoris ve perforan arterler','A. profunda femoris; Aa. perforantes',['intertrokanterik','subtrokanterik','femur-saft'],[],{
    seyir:'Femoral üçgende femoral arterin dış yanından çıkar, hemen arkasına geçer. Adduktor longusun arkasında, femur şaftına yakın iner; femoral arter aynı kasın önünden gider, kas iki damarın arasında kalır. Perforan dallar femuru arkadan dolanır, lateral intermusküler septumu delip vastus lateralise girer.',
    dallar:[['Medial ve lateral sirkumfleks femoral arterler','ayrı kayıtlar'],['Perforan arterler','ilk dalın çıkan kolu haç (krusiat) anastomoza ve kapsül dışı halkaya katılabilir'],['Femurun besleyici arteri','profunda sisteminden şafta girer']],
    besler:'Uyluk kaslarının ve femur şaftının ana kaynağı.',
    risk:'Femura lateral ve posterolateral yaklaşımda perforan damarlar tek tek bulunup bağlanır; septuma bitişik koparlarsa arkasına çekilip kanamaya devam ederler. Eksternal fiksatör ya da vida proksimal üçte birde iç korteksi fazla geçerse profunda yaralanır. Damar bazen inguinal bağın hemen altından çıkar ve asetabulumun ön kenarına çok yakındır.',
    adlandirma:'Perforan arter sayısı farklı yazılır: Hoppenfeld dört dal sayar; Miller’deki çizimde üç perforan ve damarın uç dalı vardır.',
    sayfa:'Netter s. 245, 251, 273, 274; Miller s. 220, 221, 223; Hoppenfeld s. 777, 840, 846, 885, 887, 888, 893, 1237; McRae s. 381, 385; Tachdjian s. 1097',model:'Dört perforan çizildi; dördüncüsü damarın uç dalıdır. Besleyici arterin giriş yeri yaklaşıktır.'});
  d('dm-msfa',K,'Medial sirkumfleks femoral arter','A. circumflexa femoris medialis',['femur-basi','femur-boynu','intertrokanterik'],[],{
    seyir:'Genellikle profunda femoristen çıkar. Pektineus ile iliopsoas arasından arkaya geçer, psoas tendonunun iç yanını dolanır, kuadratus femoris ile adduktor magnus arasına gelir. Çıkan (derin) dalı kuadratus femorisin üst kenarı boyunca, obturator eksternus tendonunun arkasından trokanterik çukura uzanır ve üst arka retinaküler arterleri verir.',
    dallar:[['Çıkan (derin) dal','femur başını besleyen ana yol'],['Yatay dal','haç (krusiat) anastomozun bir kolu'],['Yüzeyel dal','adduktorlere']],
    besler:'Erişkinde femur başının ana kaynağı; 4 yaşından sonra çocukta da öyledir.',
    risk:'Kalçaya arka yaklaşımda kuadratus femoris tam kesilmez, kısa dış rotatorlar kemikten 1–2 cm uzakta ayrılır. Medial (Ludloff) yaklaşımda ve psoas tenotomisinde, en çok çocukta risktedir. Çocukta büyük trokanter ucunun medialinden sokulan çivi bu damarı bozabilir.',
    adlandirma:'Tachdjian’ın bir paragrafında (s. 1304) medial arterin önden, lateral arterin arkadan geçtiği yazılıdır; aynı kitabın şekli ve öteki kitaplar tersini gösterir. Burada medial arter arkada, lateral arter öndedir.',
    sayfa:'Netter s. 245, 273, 274; Miller s. 193, 195, 214, 221, 223, 224; Hoppenfeld s. 804, 820, 826, 828, 888; McRae s. 347, 352; Tachdjian s. 531, 611, 1304, 1329',model:''});
  d('dm-lsfa',K,'Lateral sirkumfleks femoral arter','A. circumflexa femoris lateralis',['femur-boynu','intertrokanterik','subtrokanterik','femur-saft'],['sn-femoral'],{
    seyir:'Profunda femoristen çıkar, femoral sinirin dalları arasından sartorius ve rektus femorisin derininde laterale gider ve üç dala ayrılır.',
    dallar:[['Çıkan dal','sartorius ile tensor fasya lata arasında SİAS’a doğru; kapsül dışı halkaya katılır'],['Transvers dal','vastus lateralisi geçip büyük trokantere ve haç (krusiat) anastomoza'],['İnen dal','rektus femorisin altında, vastus lateralis ile intermedius arasında']],
    besler:'Vastus lateralis, büyük trokanterin bir bölümü; erişkin femur başına katkısı azdır.',
    risk:'Kalçaya ön (Smith-Petersen) yaklaşımda çıkan dal iki kasın arasını çaprazlar ve bağlanır; küçük kesili ön yaklaşımda rektus kılıfının arkasındadır. Lateral yaklaşımda vastus lateralis kaldırılırken transvers dal kesilir. İnen dal anterolateral yaklaşımda ve rektusun aşağı fazla çekilmesinde risktedir.',
    sayfa:'Netter s. 245, 273, 274; Miller s. 219, 221, 223, 224, 228, 229; Hoppenfeld s. 741, 744, 755, 763, 788, 796, 888, 889',model:''});
  d('dm-femur-basi',K,'Femur başı ve boynunun damar halkası','Anulus arteriosus extracapsularis; aa. retinaculares',['femur-basi','femur-boynu','intertrokanterik'],[],{
    seyir:'Boynun tabanında, arkada medial ve önde lateral sirkumfleks arterin dalları kapsül dışı halkayı yapar. Bu halkadan çıkan servikal dallar kapsülü geçince retinaküler arter adını alır, sinovyanın altında boyun boyunca başa çıkar ve baş tabanında ikinci, eklem içi halkayı yapar.',
    dallar:[['Üst (arka üst) retinaküler arterler','lateral epifizyal arterleri verir; yük taşıyan bölümün çoğunu besler'],['Alt retinaküler arterler','boynun alt arka kenarı boyunca'],['Lig. teres arteri','obturator arter kaydında']],
    besler:'Femur başı ve boynu.',
    risk:'Boyun kırığı eklem içidir; kayma retinaküler damarları koparır ve baş avasküler kalır. Antegrad çivide giriş yeri fazla öne ya da mediale kayarsa üst arka retinaküler damarlar tehlikeye girer. Çocukta damarlar çoğunlukla fizisi geçmez; kaymış epifiz zorla yerine oturtulursa kısalmış arka damarlar gerilir.',
    sayfa:'Netter s. 251, 274; Miller s. 193, 195; McRae s. 352; Tachdjian s. 531, 611, 1304',model:'Halka ve retinaküler dallar birer damarla şematik gösterildi; servikal ve epifizyal dallar çizilmedi.'});

  /* ---------- diz ---------- */
  d('dm-popliteal',D,'Popliteal arter','A. poplitea',['distal-femur','tibia-plato'],['sn-tibial','sn-siyatik'],{
    seyir:'Adduktor hiatusta femoral arterin devamı olarak başlar. Femurun iç yanından eğik girer, arka kapsülün ve arka çapraz bağın hemen arkasında, demetin en derininde iner. Tibial sinir yüzeyeldedir: yukarıda lateralinde, ortada çaprazlayıp aşağıda medialindedir. Popliteus kasının alt kenarında ön ve arka tibial artere ayrılır.',
    dallar:[['Beş genikuler arter','iki üst, iki alt, bir orta; ayrı kayıt'],['Ön ve arka tibial arterler','uç dallar; ayrı kayıtlar']],
    besler:'Diz eklemi ve bacağın tümü.',
    risk:'Orta genikuler arter damarı arka kapsüle, interosseöz membranın üstünden öne geçen ön tibial arter de bacağa bağlı tutar. Bu yüzden diz çıkığında, distal femur ve proksimal tibia kırığında kolay yaralanır; kollateral dolaşım yetersizdir, seri nabız muayenesi ve seçilmiş hastada anjiyografi gerekir. Arka kapsülde çalışırken diz bükülür, damar kemikten uzaklaşır.',
    sayfa:'Netter s. 322; Miller s. 219, 221; Hoppenfeld s. 945, 962, 987, 992, 995, 996, 998, 1005; McRae s. 419, 420, 425, 429; Tachdjian s. 1332, 1342, 1343',model:'Gastroknemiusun iç başı ile tibial sinir arasındaki yer modelde dar olduğu için damar kasın kenarına gömülü görünür.'});
  d('dm-genikuler',D,'Genikuler arterler ve patella ağı','Aa. genus; rete patellare',['distal-femur','patella','tibia-plato'],[],{
    seyir:'Popliteal arterden beş dal çıkar. Üst iki dal femur kondillerinin üstünden, alt iki dal tibianın üst ucundan ve yan bağların derininden dizi dolanıp önde patella çevresinde birleşir. Orta dal arka kapsülü delip ekleme girer.',
    dallar:[['Superior lateral','vastus lateralisin altında femurun dış yüzünden geçer'],['Superior medial','femurun alt ucunu içten dolanır; gastroknemiusun iç başı femurdan ayrılırsa bağlanır'],['Orta','çapraz bağları ve sinovyayı besler'],['İnferior lateral','eklem çizgisinde, lateral menisküse bitişik, dış yan bağ ile kapsül arasında'],['İnferior medial','tibianın üst ucunu iç yan bağın derininde dolanır'],['Ağa katılanlar','inen genikuler arter ve ön tibial rekürren arter']],
    besler:'Diz kapsülü, menisküsler, çapraz bağlar, patella.',
    risk:'Superior lateral: lateral gevşetmede ve distal femura lateral yaklaşımda. İnferior lateral: lateral menisküs dıştan ayrılırken ve posterolateral köşede en sık yaralanan daldır. İnferior medial: gastroknemiusun iç başı kapsülden kaldırılırken. Kanama turnike açılınca belli olur; kapatmadan önce bakılır. Çapraz bağ yırtığındaki hızlı hemartrozun nedeni orta daldır.',
    sayfa:'Netter s. 322; Miller s. 219, 221, 223; Hoppenfeld s. 846, 944, 967, 972, 974, 978, 980, 987, 996, 1003, 1005; McRae s. 420; Tachdjian s. 1332, 1344, 1345',model:'Patella çevresindeki ağ tek halka olarak şematik çizildi.'});
  d('vn-popliteal',D,'Popliteal ven','V. poplitea',['distal-femur','tibia-plato'],['sn-tibial'],{
    seyir:'Ön ve arka tibial venlerin birleşmesiyle başlar. Popliteal çukurda arterin arkasında, arter ile tibial sinir arasındadır; küçük safen veni burada alır ve adduktor hiatusta femoral ven olur.',
    besler:'Bacağın derin dönüşü.',risk:'Dize arka yaklaşımda sinirden sonra karşılaşılan ilk damardır.',
    adlandirma:'Hoppenfeld’de çelişki vardır: metin (s. 987) venin çukura alttan arterin medialinde girdiğini, şekil altyazısı (s. 991) lateralinde girdiğini yazar. Modelde metne uyuldu: altta medial, ortada arkada, üstte lateral.',
    sayfa:'Netter s. 322; Miller s. 221; Hoppenfeld s. 985, 987, 991, 998',model:'Tek ven olarak çizildi.'});

  /* ---------- bacak ---------- */
  d('dm-tibialis-anterior',B,'Ön tibial arter','A. tibialis anterior',['tibia-plato','tibia-saft','fibula','distal-tibia'],['sn-peroneal-derin'],{
    seyir:'Popliteal arterden ayrılır, tibialis posteriorun iki başı arasından ve interosseöz membranın üst kenarından ön kompartmana geçer; bu geçiş dizin yaklaşık 5 cm altındadır. Membranın ön yüzünde derin peroneal sinirle, tibialis anterior ile uzun ekstansörler arasında iner. Ayak bileğinde ekstansör hallusis longus tendonu damarı dıştan içe çaprazlar; damar eklemi geçince dorsalis pedis olur.',
    dallar:[['Ön tibial rekürren arter','tibialis anterior içinden dize çıkar'],['Ön medial malleolar arter','tibialis anterior ve EHL tendonlarının altından'],['Ön lateral malleolar arter','EDL tendonlarının altından; peroneal arterin perforan dalıyla birleşir'],['Dorsalis pedis arteri','uç dal']],
    besler:'Bacağın ön kompartmanı.',
    risk:'Proksimal tibiaya posteromedial yaklaşımın distal sınırını bu geçiş belirler; tibia ile fibula arasına ekartör konmaz. 10 delikten uzun lateral tibia plağında 11–13. deliklerde sinir ve arter kesi alanını çaprazlar, distal vidalar küçük delikten körlemesine konmaz. Tüberositas tibia kırığında rekürren dalın kanaması ön kompartman sendromuna yol açabilir. Ayak bileğine ön yaklaşımda demet EHL ile EDL arasında bulunup korunur.',
    sayfa:'Netter s. 322, 372; Miller s. 221, 222; Hoppenfeld s. 992, 1042, 1043, 1044, 1048, 1075, 1098, 1101, 1169; McRae s. 420, 444; Tachdjian s. 648, 1344, 1349',model:''});
  d('dm-tibialis-posterior',B,'Arka tibial arter','A. tibialis posterior',['tibia-plato','tibia-saft','distal-tibia','malleol','kalkaneus'],['sn-tibial'],{
    seyir:'Popliteal arterin uç dallarından biridir; soleus arkının altından derin arka kompartmana girer. Tibialis posteriorun arkasında, tibial sinirle iner. Medial malleolün arkasında, önden arkaya tibialis posterior, FDL, arter ve ven, sinir, FHL sırası vardır; nabzı burada alınır. Fleksör retinakulumun altında medial ve lateral plantar artere ayrılır.',
    dallar:[['Peroneal arter','ayrı kayıt'],['Sirkumfleks fibular dal','fibula boynunu dolanır'],['Tibianın besleyici arteri','arka yüzden kemiğe girer'],['Arka medial malleolar dal','tibialis posterior ve FDL tendonlarının altından'],['Medial kalkaneal dallar','topuğa, tibial sinirin kalkaneal dalıyla'],['Medial ve lateral plantar arterler','uç dallar']],
    besler:'Yüzeyel ve derin arka kompartman. Tibia şaftında besleyici dal iç üçte ikiyi, periost damarları dış üçte biri besler.',
    risk:'Tibiaya posterolateral yaklaşımda düzlem membranın üstünde kalırsa arter ve sinir FHL ile tibialis posteriorun arkasında güvendedir. Medial malleolün arkasındaki kesilerde ve arka medial gevşetmede demet bulunup korunur.',
    adlandirma:'Sirkumfleks fibular dal Netter’de ön tibial arterin, Miller’de arka tibial arterin dalı olarak gösterilir. Modelde tibioperoneal kökten çizildi.',
    sayfa:'Netter s. 322, 372; Miller s. 216, 220, 221, 222; Hoppenfeld s. 1064, 1065, 1077, 1112, 1124, 1169, 1172, 1239; McRae s. 420, 444; Tachdjian s. 1361',model:'Besleyici arterin giriş yeri yaklaşıktır.'});
  d('dm-peroneal',B,'Peroneal (fibular) arter','A. peronea (fibularis)',['fibula','tibia-saft','malleol','kalkaneus'],[],{
    seyir:'Arka tibial arterden, popliteal çukurun yaklaşık 2,5 cm distalinde ayrılır. Derin arka kompartmanda, tibialis posterior ile FHL arasında, fibulaya yakın iner ve lateral malleolün arkasında kalkaneal dallarla sonlanır.',
    dallar:[['Perforan dal','bileğin üstünde interosseöz membranı delip öne geçer; ön lateral malleolar arterle birleşir, tarsal sinüs arterine katkı verir'],['Birleştirici dal','arka tibial arterle bağlantı'],['Arka lateral malleolar dal','peroneal tendonların altından'],['Lateral kalkaneal dal','topuğun dış yanına']],
    besler:'Lateral kompartman kasları (dallarıyla), fibula, talusun arka çıkıntısı, topuğun dış yanı.',
    risk:'Uç dallar lateral malleolün iç yüzüne bitişiktir; fibulada diseksiyon periost altında tutulur. Tibiaya posterolateral yaklaşımda gastroknemius ile peroneus brevis arasını geçen dallar bağlanır. Kanama turnike açılınca belli olur.',
    adlandirma:'Kompartmanı farklı yazılır. McRae arterin lateral kompartmandan geçtiğini yazar; Miller derin arka kompartmanda gösterir, Hoppenfeld lateral kompartmanda arter bulunmadığını, kasların peroneal arterin dallarıyla beslendiğini yazar. Modelde derin arka kompartmandadır.',
    sayfa:'Netter s. 322, 372; Miller s. 221, 222; Hoppenfeld s. 1062, 1065, 1072, 1076, 1138, 1139; McRae s. 420, 444',model:''});

  /* ---------- ayak ---------- */
  d('dm-dorsalis-pedis',Y,'Dorsalis pedis arteri ve dalları','A. dorsalis pedis',['talus','orta-ayak','metatars'],['sn-peroneal-derin'],{
    seyir:'Ön tibial arterin ayak bileğinden sonraki devamıdır. Ayak sırtında derin peroneal sinirle, EHL tendonunun dış yanında ilerler; EHB tendonunun altından geçip 1. intermetatarsal aralığa gelir ve orada tabana dalar.',
    dallar:[['Talusa doğrudan dallar','baş ve boyun'],['Medial tarsal arter','EHL tendonunun altından içe'],['Lateral tarsal arter','EDB’nin altından dışa'],['Arkuat arter','metatars tabanları üzerinde laterale; 2–4. dorsal metatarsal arterleri verir'],['1. dorsal metatarsal arter','1. parmak aralığı ve halluksun iç yanı'],['Derin plantar arter','en büyük dal; 1. ve 2. metatars arasından derin plantar arka katılır']],
    besler:'Ayak sırtı, talus başı ve boynu, 1. parmak aralığı.',
    risk:'Tarsometatarsal (Lisfranc) çıkık ve metatars tabanı kırığı, 1. aralıktaki bağlantıyı koparıp ayağın iç ön bölümünü kansız bırakabilir. Sinüs tarsiye yaklaşımda lateral tarsal arterin dalları koterize edilir. Dorsalis pedis eksikliği çarpık ayakta daha sık bildirilmiştir.',
    sayfa:'Netter s. 322, 372, 373, 374; Miller s. 205, 221, 222; Hoppenfeld s. 1142, 1169, 1216; McRae s. 420; Tachdjian s. 712',model:'Talusa giden doğrudan dallar çizilmedi.'});
  d('dm-talus',Y,'Talusun damarları','A. canalis tarsi; a. sinus tarsi; r. deltoideus',['talus','kalkaneus'],[],{
    seyir:'Tarsal kanal arteri arka tibial arterden çıkar, talus boynunun altında tarsal kanala girer. Tarsal sinüs arteri dorsalis pedis ve peroneal arterin perforan dalından gelir. İkisi boynun altında birleşir.',
    dallar:[['Tarsal kanal arteri','talus gövdesinin ana kaynağı'],['Deltoid dalı','tarsal kanal arterinden ya da arka tibial arterden; deltoid bağı delip gövdenin iç yanına'],['Tarsal sinüs arteri','boyun ve gövdenin dış yanı'],['Doğrudan üst medial dallar','dorsalis pedisten baş ve boyuna'],['Arka dallar','peroneal arterden arka çıkıntıya']],
    besler:'Talus.',
    risk:'Talus boynu kırığında kayma arttıkça gövdenin damarları kopar ve avasküler nekroz sıklaşır (Hawkins II ve III). Kemik içi bağlantılar hafif yaralanmada gövdeyi koruyabilir.',
    sayfa:'Netter s. 372, 373; Miller s. 205',model:'Üst medial ve arka dallar çizilmedi. Kanal içindeki damar, kemiklerin arasındaki dar aralığa sığacak biçimde yerleştirildi.'});
  d('dm-plantar-medial',Y,'Medial plantar arter','A. plantaris medialis',['kalkaneus','orta-ayak','metatars'],['sn-plantar-medial'],{
    seyir:'Arka tibial arterin iki uç dalından küçüğüdür. Abduktor hallusisin altından çıkar, onunla fleksör digitorum brevis arasında medial plantar sinirle öne gider.',
    dallar:[['Yüzeyel dal','ayağın iç kenarı ve halluksun iç yanı'],['Derin dal','orta ayağın tabanı; 1. plantar metatarsal arterle birleşir']],
    besler:'Ayak tabanının iç yanı.',risk:'Plantar fasya kalın olduğu için seyrek yaralanır.',
    sayfa:'Netter s. 372, 374; Miller s. 221, 222; Hoppenfeld s. 1169, 1217',model:''});
  d('dm-plantar-lateral',Y,'Lateral plantar arter ve derin plantar ark','A. plantaris lateralis; arcus plantaris profundus',['kalkaneus','orta-ayak','metatars'],['sn-plantar-lateral'],{
    seyir:'Arka tibial arterin büyük uç dalıdır. Lateral plantar sinirle, kuadratus plantae ile fleksör digitorum brevis arasında 5. metatars tabanına uzanır. Oradan derine ve mediale döner, dördüncü katta interosseöz kasların üstünde metatars tabanlarını geçer ve dorsalis pedisin derin plantar dalıyla birleşip arkı tamamlar.',
    dallar:[['Plantar metatarsal arterler (4)','ortak plantar dijital arterlere uzanır'],['Arka delici dallar (3)','dorsal metatarsal arterlere'],['5. parmağın lateral dijital arteri','ark başlamadan ayrılır']],
    besler:'Ayak tabanının çoğu ve parmaklar.',risk:'1. aralıktaki bağlantı Lisfranc yaralanmasında kopabilir.',
    sayfa:'Netter s. 372, 374; Miller s. 222; Hoppenfeld s. 1169, 1217',model:'Delici dallar çizilmedi.'});
  d('dm-dijital-ayak',Y,'Ayak parmak arterleri','Aa. digitales plantares et dorsales pedis',['ayak-falanks','metatars'],[],{
    seyir:'Her parmakta iki plantar ve iki dorsal arter vardır. Plantar olanlar plantar metatarsal arterlerin devamıdır ve parmak ucuna ulaşır. Dorsal olanlar dorsal metatarsal arterlerden gelir, uca ulaşmaz.',
    dallar:[['Plantar dijital arterler (10)','parmak ucunu besler'],['Dorsal dijital arterler (10)','parmak sırtı']],
    besler:'Ayak parmakları.',
    risk:'Morton nöromasında bir parmağın tek arteri kesilirse beslenme sürer; komşu aralıkta ikinci arter de kesilirse parmak kansız kalabilir. Lateral sesamoid bağı kesilirken 1. aralığın arteri ve siniri hemen altındadır.',
    sayfa:'Netter s. 374; Hoppenfeld s. 1204, 1208, 1213',model:'Parmak arterleri yaklaşık yollarla çizildi.'});

  /* ---------- alt ekstremite venleri ---------- */
  d('vn-iliaka',K,'İliak venler','Vv. iliacae communis, externa et interna',['lomber','pelvis','sakrum'],['sn-lumbosakral'],{
    seyir:'Eksternal iliak ven inguinal bağın altında femoral venin devamıdır, arterin medialinde çıkar. İnternal iliak venle birleşip ortak iliak veni yapar; sağ ve sol ortak iliak venler vena kava inferioru oluşturur. Sol ortak iliak ven aynı adlı arterin derininden geçerek sağa ulaşır.',
    besler:'Alt ekstremite ve pelvisin dönüşü.',
    risk:'L5–S1 ve L4–L5 diske ön yaklaşımda en kolay yırtılan yapı sol ortak iliak vendir. Çıkan iliolomber ven bağlanmadan ven çekilmez. Pelvik halka yaralanmasında kanamanın çoğu arka duvardaki düşük basınçlı venöz ağdandır.',
    sayfa:'Hoppenfeld s. 516, 521, 525, 534; McRae s. 328, 335, 345',model:'Vena kavanın yalnız başlangıcı çizildi; presakral venöz ağ gösterilmedi.'});
  d('vn-femoral',K,'Femoral ven ve profunda femoris veni','V. femoralis; V. profunda femoris',['femur-basi','femur-saft','distal-femur'],['sn-safen'],{
    seyir:'Adduktor hiatusta popliteal venin devamı olarak başlar, adduktor kanalda femoral arterin arkasında çıkar ve femoral üçgende arterin medialine geçer. Profunda femoris veni ile büyük safen veni burada alır. Femoral kılıfta medialinde femoral kanal vardır.',
    besler:'Alt ekstremitenin ana derin dönüşü.',
    risk:'İlioinguinal yaklaşımda arter ve ven kılıfla birlikte askıya alınır; ven ayrı soyulursa tromboz tehlikesi artar. Kalça protezinde ön ekartörle yaralanabilir.',
    sayfa:'Netter s. 245; Miller s. 216; Hoppenfeld s. 699, 700, 706, 776, 788; Tachdjian s. 1096',model:'Uylukta venin artere göre konumu yaklaşıktır.'});
  d('vn-bacak-derin',B,'Ön tibial, arka tibial ve peroneal venler','Vv. tibiales anteriores, posteriores et peroneae',['tibia-saft','fibula'],['sn-tibial','sn-peroneal-derin'],{
    seyir:'Üç arterin her birine eşlik eden ikişer vendir; popliteal çukurun alt ucunda birleşip popliteal veni yaparlar.',
    besler:'Bacak kaslarının derin dönüşü.',risk:'',sayfa:'Miller s. 221; Hoppenfeld s. 1112; Tachdjian s. 1151',model:'Venler arterlerin yanında koşut çizildi; aralarındaki bağlantılar ve baldır içi venler gösterilmedi.'});
  d('vn-safena-magna',B,'Büyük safen ven','V. saphena magna',['malleol','tibia-saft','distal-femur','femur-saft'],['sn-safen'],{
    seyir:'Ayak sırtı venöz arkının iç ucundan başlar, medial malleolün önünden geçer, bacağın iç yanında safen sinirle birlikte deri altında çıkar. Dizde kondilin arkasına kayar, uylukta öne doğru dönerek femoral vene açılır.',
    besler:'Bacağın ve uyluğun iç yanının yüzeyel dönüşü.',
    risk:'Medial malleole ve distal tibiaya medial yaklaşımda, tibiaya ön yaklaşımın iç flebinde ve dize medial yaklaşımda karşılaşılır; sinirle birlikte tek parça korunur, çünkü sinir yaralanırsa ağrılı nöroma olur. Damar grefti için saklanır.',
    sayfa:'Hoppenfeld s. 889, 944, 1042, 1051, 1053, 1057, 1059, 1105, 1106, 1112, 1115, 1116; McRae s. 420',model:'Yan dallar ve delici venler çizilmedi.'});
  d('vn-safena-parva',B,'Küçük safen ven','V. saphena parva',['malleol','fibula','tibia-plato'],['sn-sural'],{
    seyir:'Ayak sırtı venöz arkının dış ucundan başlar, sural sinirle birlikte lateral malleolün arkasından geçer, baldırın arka orta çizgisinde çıkar ve popliteal fasyayı delip popliteal vene açılır. Baldırda sinir venin hemen lateralindedir.',
    besler:'Bacağın arka dış yanının yüzeyel dönüşü.',
    risk:'Ayak bileğine posterolateral ve lateral malleole yaklaşımda sinirle birlikte korunur. Popliteal çukura yaklaşımda ven siniri bulmaya kılavuzdur; derin fasya venin medialinden açılırsa sinir korunur. Gerekirse sakıncasız bağlanabilir.',
    sayfa:'Hoppenfeld s. 985, 986, 990, 991, 995, 998, 1062, 1065, 1072, 1130, 1133, 1137',model:'Yan dallar çizilmedi.'});
  d('vn-ayak-sirti',Y,'Ayak sırtı venöz arkı','Arcus venosus dorsalis pedis',['metatars','orta-ayak'],['sn-peroneal-yuzeyel'],{
    seyir:'Metatarsların üstünde enine uzanır, dorsal metatarsal venleri alır. İç ucu büyük safen vene, dış ucu küçük safen vene uzanır.',
    besler:'Ayak sırtı ve parmakların dönüşü.',risk:'',sayfa:'Hoppenfeld s. 889',model:'Ağ sadeleştirildi: bir yay ve dört metatarsal ven.'});

  /* bölge sayfalarında ayrıca gösterilecekler (kendi grubu dışındaki komşular) */
  ATLAS.damar_bolge={
    'humerus-saft':['dm-brakiyal','dm-profunda-brakii','dm-sirkumfleks-humeral','vn-bazilik','vn-sefalik','vn-ust-derin'],
    dirsek:['dm-brakiyal','dm-profunda-brakii','dm-radial','dm-ulnar','dm-interosseoz','vn-mediana-kubiti','vn-bazilik','vn-sefalik','vn-ust-derin'],
    onkol:['vn-bazilik','vn-sefalik'],
    'el-bilegi':['dm-radial','dm-ulnar','dm-interosseoz','dm-ark-derin','dm-ark-yuzeyel','vn-sefalik','vn-bazilik','vn-el-sirti'],
    metakarp:['dm-radial','dm-ulnar'],
    'el-falanks':['dm-dijital-el','dm-ark-yuzeyel','dm-ark-derin','vn-el-sirti'],
    'proksimal-femur':['dm-msfa','dm-lsfa','dm-femur-basi','dm-profunda-femoris','dm-femoral','dm-obturator','dm-gluteal-superior','dm-gluteal-inferior','vn-femoral'],
    'femur-saft':['dm-femoral','dm-profunda-femoris','dm-lsfa','vn-femoral','vn-safena-magna'],
    diz:['dm-femoral','dm-tibialis-anterior','dm-tibialis-posterior','vn-safena-magna','vn-safena-parva'],
    kruris:['dm-popliteal'],
    'ayak-bilegi':['dm-tibialis-anterior','dm-tibialis-posterior','dm-peroneal','dm-dorsalis-pedis','dm-talus','vn-safena-magna','vn-safena-parva'],
    tarsal:['dm-tibialis-posterior','dm-peroneal','vn-safena-magna','vn-safena-parva']};
})();
