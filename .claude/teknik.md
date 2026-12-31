# Teknik notlar (gerektiğinde oku)

## Çizim ve canlandırma
- Sahne yalnız gerektiğinde çizilir: değişiklikten sonra `ciz()`, gölge de değişecekse `ciz(true)`.
- Canlandırmalarda `performance.now()` değil `saat` kullan (uzun iş araya girince hareket sıçramaz). Kare başına yaklaşma için `yum(k)` (her ekran hızında aynı süre).
- `reduce`: hareket azaltma açık. `kaba`: dokunmatik. `dar()`: telefon düzeni.
- Uyarlanır kalite (`SEVIYE`, `sev`, `kal`): yavaş cihazda yalnız hareket sürerken çözünürlük düşer, durunca tam kalite. Görüntü alınacaksa önce `kaliteKoy(0)`. Kareler yeniden yetişince bir üst seviye denenir (`sevDene`); bekleme (`sevBekle`) her denemede ikiye katlanır, kalite gidip gelmesin diye.
- Sahneye yeni ışık ekleme: bütün gölgelendiriciler yeniden derlenir ve takılır. Kısa aydınlanma için var olan `dolgu` ışığı güçlendirilir (`efkIsik`).
- Saydam tuvalde ışık saçan efektte renk önceden alfa ile çarpılır ve hiçbir kanal alfayı aşmaz; aşarsa kemiğin dışında görünmez.
- Açılış işi `await nefes()` ile parçalara bölünür; kemik ağları açılıştan sonra kare kare inceltilir (`incelTik`).

## Tip açıkken görünüş
- `tkPerde(konum)` (`js/tip-kirik.js`): tipin kendi yönü dışında bakılınca kırığın önüne giren kemikleri silikleştirir (`TK.perde`, `applyLayers` uygular). `flyTo` ve sürükleme sonu çağırır. Kendi yönündeki görünüş ve yer değiştiren kemikler değişmez.
- Telefonda `.tk` kutusuzdur (`display:contents`); yapışan bölüm `.tk-bas`, altındaki `.tk-tan` tablodaki satırın aynısıdır (`tipOlcut`, `js/tip-adres.js`, karşılaştırmayla ortak).
- `araHepsi` (`js/veri.js`): dolgu sözcükler atılır, `ARA_ES` eş anlamlıları eklenir, sonuç yoksa en yakın yazılış denenir.

- İskelet `veri/iskelet.json`dan gelir (kayıpsız sıkıştırılmış, `js/iskelet-ac.js` açar). Kaynağı `veri/iskelet.js` ve `iskelet-golge.js`dir; değişirlerse `node araclar/iskelet_sikistir.js` çalıştır (bire bir aynı değilse yazmaz). Sayfa dosyadan açılınca kaynak okunur.
- Ana sayfada bağ ve kaslar iskelet göründükten sonra kurulur (`yumusakKur`, `js/baslat.js`); bitene kadar `yumusakSuren` true. Kemik inceltme o sırada bekler, yoksa bağlar inceltilmiş kemiğe oturur ve şekil değişir. Denemede `hazir` sınıfı yetmez, `!yumusakSuren` da beklenir.

- Lauge–Hansen modeli hep sağ ayak bileğidir (`LH.tarafKoy`); ayağının kemikleri `userData.lhAyak` taşır, katman düğmeleri onları gizleyemez.

## Kemik kırma
- `startStrike` kırığı önceden hesaplar (`kirikKur`), `strikeTick` vuruş anında `fracture` ile gösterir. Yarıda kesmek için hep `vurusBirak()`.
- Yeni alet: `ALET` tablosuna `{vur,son,sars,sarsSure,kur,ciz,gizle}`; isteğe bağlı `patlat`, `ses`, `hazirla`, `tur`, `sav`, `kirinti`. Adı `ALET_AD`a, düğmesi `index.html` içindeki `#kir` grubuna. `gizle` her şeyi (ışık, ses, kemik parıltısı) eski hâline döndürmeli.
- Parlama tek seferlik olmalı (ışığa duyarlılık); `reduce` açıkken hiç oynamaz.

## İskelet gezintisi ve açılış
- Sahne kendi tuvalinde çizer; atlasın kemik ağlarına, köşe sırasına ve sahnesine dokunmaz. İskelet atlastan inceltilmiş ayrı bir ağdır (89 bin üçgen), kemik biçimi değişirse `uret.mjs iskelet` yeniden çalıştırılır.
- Açılış yalnız ana adreste ve cihazda ilk kez oynar (`localStorage` `acilis-animasyonu`: 1 bir kez yetişmedi, 2 görüldü ya da atlandı). Doğrudan bağlantı, hareketi azaltan ayar, veri tasarrufu, 4g'den yavaş bağlantı, 4 çekirdekten ya da 4 GB'tan küçük cihazda oynamaz. Dosyaları atlasın iskeleti indikten sonra ister; atlas hazır olduktan 1,5 sn sonra yetişmezse ya da cihaz çizmeye yetişmezse perde kalkar.
- Son karede sahnedeki iskelet `DUR.atlas` duruşundadır (bütün dönüşümler birim) ve kamera atlasın kamerasıdır: iki iskelet üst üste gelir. Ana sayfanın başlangıç kamerası değişirse kendiliğinden uyar.
- `gezinti/` yolları kodda bilerek parçalı yazılır: `sw.js` bu dosyaları herkes için önceden indirmesin. Bu yüzden sahneler internetsiz açılmaz; sayfa bunu söyler ve bağlantı gelince yeniden dener. Çerçeve ve uyarının biçimi `css/atlas.css` sonundadır, `gezinti/gezinti.css` inmese de görünür.
- Spor sahneleri `#/gezinti/kos|yuru|bisiklet|snowboard|kaykay|basket`: kaslar, sıra, kamera ve kaynaklar `gezinti/spor.js` içindeki `GEZINTI.SPOR`; kodu, kasları (`dosya`: `kas-bacak`, `kas-kalca`, `kas-sirt`, `kas-kol`) ve fonu yalnız o sahne açılınca iner (`ac`, `js/gezinti.js`). Yeni yerin resimleri `GEZINTI.YER` ve `GEZINTI.resimler`e (`gezinti/sahne.js`) yazılır; açılışta sahne dosyası inerse `olcut.mjs` sınırı aşar (`sahneKB` 0). Sahnede yalnız kas adı yazar, görev ve cümle yazılmaz (kullanıcı kararı); kaynak ve lisans "Bilgi" düğmesindedir. Sahne duraklara (`durak`) bölünür: her durak bir bakış ve orada aynı anda adı yazan 1–4 kastır; etiketler figürün iki yanında sütun olur, yalnız çizginin ucu kasla gider. Çalışan kas kızarır; bakış ±0,95 radyanın (ya da durağın kendi açısının) ötesine çevrilmez, boyalı manzaranın ucu görünür.
- Yaralanma sahneleri `#/gezinti/yara/<ad>` (27 sahne): oynatıcı ve arayüz `gezinti/yara.js` (`GEZINTI.yaraSahne`, `GEZINTI.yara`), biçim `spor.css` + `yara.css`, araçlar `yara-cisim.js`. Seçicideki liste `js/gezinti.js` içindeki `YARA` tablosudur (dosya, kısa ad, yer, spor); yer ve spor sahnedeki `tan.yer` ve `tan.spor` ile aynı olmalı, deneme uyuşmazlığı yakalar. Kaynaklar sahne dosyasında `tan.kaynak:[{ad,url?}]`, yalnız "Bilgi"de görünür.
- Yeni yaralanma sahnesi: `araclar/gezinti/yara/<ad>.mjs` (`sahne`, `poz`, varsa `kirik`) + tabloya bir satır. Sıra: `yara-ham.mjs` (yalnız `kirik` ya da atlas ağı değişince), `yara-poz.mjs <ad>`, `yara-ag.mjs <ad>`. Hedef gzip 100 KB altı, en çok 120. Sahne sayısı 28'i geçerse `gezinti.mjs` içindeki `YBOL` artırılır. Sahneler birbirinden değil, yalnız ortak dosyalardan içe aktarır (`yara/ortak*.mjs`; bu adla başlayan dosya sahne sayılmaz): `ortak.mjs` temel hesap ve ızgara, `ortak-ag.mjs` kemik ve kas ağları (`tekAg`, `tekYuz`, `butun`, `bol`, `modelYaz`), `ortak-hareket.mjs` ayak, el ve gövde çözümleri (`yerde`, `ortala`, `burk`, `avucYere`, `yon`, `suz`, `yol3`), `ortak-boks.mjs` iki boks sahnesinin vuruşu, `ortak-pas.mjs` mallet ve kuğu boynu sahnelerinin parmağa çarpan topu.
- Sahneye bağlı soru: `gezinti/soru/<ad>.json` (biçimi `soru.js` başında) ve `YARA` tablosunda satırın sonuna 1. Sahne dosyası değişmez. Panel (`soru.js`, `soru.css`) ve soru yalnız “Soru” düğmesine basılınca iner; düğme sahne bitince, azaltılmış harekette hemen görünür. Sorunun kaynakları sahnenin `tan.kaynak` listesindedir, panelde yazmaz. Metni kullanıcı onaylar; kaynak bankadan soru ya da şık alınmaz. Deneme `gezinti.mjs yarasoru` (`SORUEN=390|900|667|320` tek ekran).
- `oynat` bir kemiği kaydırınca `yara-poz.mjs` duruşu ona göre çözer (basan ayak yerde kalır, bacak döner). Tanım ağsız kurulamıyorsa (`tekYuz` kullanan sahne) çözücü `oynat`'ı göremez ve uyarır: listeyi `export const oynat` ile ayrıca dışa ver (maisonneuve). Uyarı bugün biseps, hamstring, manset, omuz ve pektoralde de çıkar, onlara bakılmadı.
- Zaman çubuğu oynatma süresiyledir (ağır çekim geniş yer tutar), sahne saati `T` ondan bulunur; her şey `T`'nin işlevidir. Etiket `od` kemiğe (`['talL',[x,y,z]]`) ya da kopan dokuya (`['bag:ocb',.3]`, a ucundan pay) tutunabilir. Kırık kemik kırılana dek tek parça çizilir (`#tam`, `gor`): hat önceden görünmez.
- Zamanla gelişen deformite (kuğu boynu): dokunun kaymış biçimi `G2` ile verilir, `ek.mor:[[T,pay]…]` ilkinden ona geçirir; `kop.iyi:[T0,T1]` kopuk uçların kızarıklığını ve saçağını söndürür; `tan.gun:[T0,T1,n]` ışığı ve fonu (`uFon`) n kez karartıp açar. Etiketin `t:[[T0,T1]…]` alanı adı yalnız o aralıklarda gösterir; `tan.anAd` "Yaralanma anı" düğmesinin adı, `tan.not` "Bilgi"deki ek cümledir (tıbbi metin: kullanıcı onayı ister).
- Kaslarda `ust:{b,y:[alt,üst]}`: iki eklem aşan kasın üst ucu kendi kemiğine bağlı kalır (gastroknemius: `femR`). `tekAg` (`yara/ortak-ag.mjs`): birkaç kabuktan oluşan kemiği yalnız paketlenirken tek ağa toplar, yoksa inceltme küçük kabukları bozar; döndürdüğü işlev ham listeyi geri koyar ve sahnenin `kas` alanından çağrılır.
- Yaralanmada ek olanaklar: `GN:()=>[biçim…]` bağın ikiden çok biçimi (`mor` payı 0–biçim sayısı arasında gider; patella). `patx…patd` patellayı oluktan kaydırır, `mt<n><taraf>` metatarsı parmağıyla birlikte kaydırır (`durus.js`; `oynat` ile). `tan.kok` derinlik gölgesinin başladığı yer, zamana bağlı olabilir `[[t,bölüt|0,nokta]…]`: yakın planda kararan yapıya alınır. Bağlar `kam.h` 1,6 m'yi geçince çizilmez, anahtar tam 1,6 olursa titrer. Görünürlük değişimi ağır çekimde birkaç kare sürmesin diye iki anahtar arası 1e-6 yazılır. Kamera sınırı (oynatma hızıyla): kayma 2 ekran boyu/sn, dönüş 126°/sn, yakınlaşma 3,2 ln/sn. Parmak ekstansör dokuları `yara/ortak-parmak.mjs`.
- `yara-ag.mjs` kemik üçgenlerini komşuluk sırasına koyar (`sirala`): aynı ağ, gzip yaklaşık beşte bir küçük. Kasta uygulanmaz. Üretmek için `DENEME` klasöründe `meshoptimizer` de kurulu olmalı.
- Salon ve sahalar `gezinti/yer.js`: yalnız `GEZINTI.YER`de `ic` olan yer açılınca iner. Salon dört duvarlı oda, saha uzak bir çemberdir; duvar tek resim (`fon/`, çizeni `araclar/gezinti/yer.js`), çizgiler gölgelendiricide, ölçü metre. Eşya z<−3'te durur. Işık (`isik`) yerden gelir. Açık hava yerlerinin toprağı ve karı (`karaKur`, `sahne.js`) figürün arkasında da ufka uzanır: kamera çevrede dönebilir.
- Yaralanma denemeleri: `gezinti.mjs yara1` … `yara6` (dörder sahne; sonuncusu seçici, klasör ve denenen sahneleri karşılaştırır), `yara` yedisini birden, `YARA=talus,ocb` yalnız seçilenleri çalıştırır; `yaradg` düğmeler, `yaraek` ekran boyları ve azaltılmış hareket.
- Cihaza uyum: `GEZ.oran` (Hafif görünüm ya da 4 GB altı bellek: 1,5, değilse 2) başlangıç çözünürlüğüdür; `oranOlc` kare 24 ms'yi aşınca düşürür, işe yaramazsa geri çıkar. 120 Hz ekranda iki karede bir çizilir. Sahne açıkken atlasın döngüsü durur (`uyku`, `js/sahne.js`); çıkınca `GEZ.birak` indirmeyi keser ve belleği bırakır.
- `iskelet.json` normal taşımaz (sıfır yazılır), `GEZINTI.normal` açılırken hesaplar.
- Basketbolda önce topun yolu çizilir, kollar her karede topa oturtulur (`poz.mjs`); yalnız ara duruşlarda oturtulunca top elden kopuyordu. Bırakıştaki hız potaya giden yayın hızıdır. `durus.js` `ba` ve `bk`: başparmak açma ve bükme.
- Snowboard bağlaması ayağın ekseninde kurulur: ayak aralığı 255 mm, öne arkaya kayma -58 mm, dışa açı 14° hem `poz.mjs`te hem `cisim.js`tedir, birlikte değişir. Bağlamada dik sırtlık bilerek yoktur, topukta alçak kasnak vardır (kullanıcı, 27 ve 29 Aralık: ayağın arkasında çıkıntı istemiyor). Karda gövdenin kısa gölgesi kapalıdır (`uGolY`): tahtadan kopuk siyah leke gibi görünüyordu. Araçlarda kırmızı kullanmayın: kırmızı çalışan kastır.
- `kas-*.json` ve `pozlar.js` üretilmiştir; yeni kas `kas.mjs` içindeki `DOSYA` tablosuna yazılır, etiketin tutunacağı dört nokta (dış, iç, ön, arka) orada hesaplanır; bölüt öbekleri `GEZINTI.KASBAG` ile aynı sırada kalmalı: `araclar/gezinti/kas.mjs`, `poz.mjs`. Yeni yerlerin fonu `araclar/gezinti/turkiye.js`, `uret.mjs fon <ad>`.
- `gezinti/` dosyaları atlasla aynı kapsamda yüklenir: en dışta `const` tanımlanırsa `js/` içindeki adlarla çakışabilir (`BACAK` çakışmıştı) ve `ad-cakismasi.sh` bunu görmez. Yeni adları `GEZINTI.*` altına koyun.
- Tuvalin boyu değişince içi silinir; sahne duruyorsa ardından `dondur()` çağrılmalıdır.
- `gok`, `sehir`, `kizkulesi`, `vapur`, `tas`, `esya` resimleri kod çizimlerinden Higgsfield ile yeniden boyandı (konum ve ölçü aynı, iskelet hiç gönderilmedi). `uret.mjs fon` bunların üstüne yazmaz (`ELLE`). Resim değişirse `uret.mjs afis` yeniden çalıştırılır.
- Açılışın sonunda `uGec` fonu atlasın zemin rengine, iskeleti kemik rengine çevirir; renkler `css/atlas.css` `#sahne::before` ile aynı olmalı. `lamba` seçeneği (`gecis.js`) feneri başlığın ve yüzün önünden çeker.
- Şehir şeridi (`fon/sehir.webp`) 205°–341° yönlerini tutar, yapıların yeri gerçek koordinatlardan (`araclar/gezinti/istanbul.js`); yükseklikler büyütülmüştür.

## Ekran düzeni
- Telefon: `(max-width:559px),(max-width:859px) and (min-height:521px)`; `dar()` ile aynı kalmalı.
- Yatay telefon: `(min-width:560px) and (max-width:959px) and (max-height:520px)`.
- Telefonda alt panelin boyu yükseklikle değil kaydırmayla değişir (`panelGec`, `js/etkilesim.js`); yay parmağın hızını devralır, bırakınca `cekBirak` tam, yarım ya da kapalı durağı seçer. Dokunmatikte düğmeler en az 40 px.

- Düğmeler tek çubukta, ekranın altında (`#arac`, `css/arac.css`). Çubuk sahnenin üstüne binmez: `--cubuk` boyudur, `#alan` o kadar kısalır; sahne hesabı çubuğu bilmez. Dar ekranda `#bakis` (bakış yönleri ve `.kum` ekran kumandası) Bakış düğmesiyle açılır. Kumanda ve artı/eksi: `kameraAdim(x,y,k)`, basılı tutunca sürer, kaydırma `SINIR_` ile sınırlı.
- `aracEsle` sayfa değişince hemen, katman değişince `aracSonra` ile bir sonraki karede çalışır; `applyLayers` içinden doğrudan çağırma.

## İnternetsiz kullanım
`sw.js`, `index.html`den ulaşılan dosyaları kendisi bulur. Sonradan yüklenen dosya js içinde tam yolla yazılmalı. `js/cevrimdisi.js`, `js/baslat.js`ten sonra kalmalı. Yayından sonra ilk açılışta eski sürüm görünebilir; kullanıcıya bir iki kez yenilemesini söyle.

## Denemeler (`.claude/denemeler/`)
Playwright ve Chromium hazır kurulu. Önce depo kökünde: `python3 -I -m http.server 8766 --bind 127.0.0.1`. Birbirinden bağımsız olanları aynı anda çalıştır. `K` ekran görüntüsü klasörüdür, içinde `alet/` olmalı.

| Ne zaman | Komut |
|---|---|
| Her js değişikliğinde | `sh ad-cakismasi.sh` |
| Yüzey inceltme ve uyarlanır kalite | `node kalite.js 8766` |
| Gezinti, spor ve yaralanma sahneleri | `node gezinti.mjs [ad …] --adres=http://127.0.0.1:8766/`; adlar: `sayfa spor1 spor2 spor3 kas1 … kas6 (kas adları, üç ekran boyunda; `KASEN=390|1100|667` yalnız birini koşar) sporek inen yara1 … yara7 (ya da yara) yaradg yaraek ilkinen atlakes az kayit film atla atlasyok kopuk` |
| Genel etkileşim | `node etk.js gezinme`, ayrıca `sahne`, `notlar`, `lh`, `webglsiz`, `hareketsiz` |
| Bütün tipler açılıyor mu | `node ac.js`, `node tkson.js`, `node tkek.js` |
| Arama, sınav, karşılaştırma, resim, internetsiz | `node tipara.js`, `aramabak.js` (kısaltmalar, evre adresleri, önizleme etiketleri), `sinavbak.js`, `krsbak.js`, `gorbak.js`, `cev.js` |
| Kemik kırma, yarıda kesme | `node kotu.js 8766 masa K`, `tel`, `azalt`; gerçek tıklama ve ses: `node tik.js 8766` |
| Kırma karelerini görmek | `node kare.js 8766 patlama femur-saft 390 844 K 500 860 1000` (son sayılar ms) |
| Tip açıkken kırığın önü açık mı; telefonda ölçüt görünüyor mu | `node gorunus.js 8766 0` … `3` (sonuna `L` sol taraf); `node tip-tel.js 8766 0` … `2` |
| Ekran boyutları (28 boyut, dört parça) | `node yer.js 8766 0 K` … `3` |
| Telefon alt paneli | `node panel.js 8766` ve `node panel-birak.js 8766 0` … `4` (beş parça; türlü anlarda bırakma) |
| Panelin hissi (savurma, tutma, çekip kapatma) | `node panel-his.js 8766` |
| Sayfa adresi, açılış sırası ya da `js/ekler.js` değişince | `node adres.js 8766 normal`, `webglsiz`, `yavas` (sonuna `0` ya da `1` ile iki parça) |
| Notlar, yükleyici, adres, oynatıcı arayüzü, menü ve pencereler, 3B yokluğu | `DENEME=<playwright-core klasörü> node gerileme.mjs [ad …]`; adlar dosyanın başında. Aynı anda başka ağır deneme çalıştırma: `karsi` ve `acilis` yük altında zaman aşımına düşebilir |
| Görünürlük, kamera ya da bölge geçişi değişince | `node bolge.js 8766 masa`, `tel` |
| Lauge–Hansen, katman ya da taraf işi değişince | `node lh-ayak.js 8766 masa 0` … `5`, ayrıca `tel` |
| Hız sınırları (yayından önce zorunlu) | `node olcut.mjs yavas`, `orta`, `masa`; ayrıntı `.claude/hiz.md` |
| 3B şekiller aynı kaldı mı | değişiklikten önce ve sonra `node iz.js 8766 0 4 K/iz-once-0.json` … (dört parça; sonrakiler `iz-sonra-0.json`), sonra `python3 -I kiyas.py K` |

3B hâli `modelHal` (`yukleniyor`, `hazir`, `hata`, `yok`; js/sahne.js): model isteyen yeni düğme `.uc3` sınıfını alır, model yoksa gizlenir. Modelsiz çalışmayan sayfa `modelNeden(ad)` yazısını gösterir (js/baslat.js). Spor oynatıcısının sırası sahnenin saatiyle (`s.adim`) ilerler, boyama `s.poza` içinde çizimden önce yapılır; ayrı zamanlayıcı ekleme.

Beklenen durumlar, hata değildir: `etk.js sahne` içinde "önceki konum" zaman aşımı (düğme dar ekranda bilerek gizli); `ac.js` içinde "Terrible triad 0/1"; `yer.js` içinde 28 px `#tut` (dokunma alanı daha geniş).

Buradaki tarayıcı grafik kartı olmadan çizer: ölçülen süreler yalnız önce/sonra karşılaştırması içindir. Canlı site bu ortamın ağından açılmayabilir; yayını `gh api repos/yigityelkencii-yy/orthopedy/actions/runs` ile doğrula.
