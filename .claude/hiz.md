# Hız defteri

Ölçüt: `DENEME=<playwright-core ve @sparticuz/chromium kurulu klasör> node .claude/denemeler/olcut.mjs [yavas|orta|masa]`. Sınırlar `.claude/sinirlar.json`. Yayın sorulmadan önce üç düzey de geçmeli.
Sayılar benzetimdir: işlemci 4 kat yavaşlatılır, ekran kartının süresi ölçülmez. Gerçek telefon için `olcum.html` (siteden bağlantısı yok, veri göndermez): kullanıcı açar, "Sonucu kopyala" ile getirir.

## 26 Aralık 2026: yavaş telefon benzetimi
| Ölçü | Betadaki 9bb5e20 | claude/hiz |
|---|---|---|
| Bölge sayfası ilk açılınca en uzun donma | 19 100 ms | 70 ms |
| Açılışta en uzun donma | 900 ms | 310 ms |
| İlk görüntü | 4 260 ms | 3 600 ms |
| İlk görüntüye kadar inen | 2 501 KB | 2 213 KB |
| Ana sayfada çizilen üçgen | 1 012 bin | 485 bin |
| Bütün katmanlar açık, kare | 55 ms | 31 ms |
| Akım ve ileti, kare | 56 ms | 31 ms |
| Kas hareketi başlarken donma | 1 535 ms | 593 ms |
| Bütün kırık tipleri açıldıktan sonra bellek | 603 MB | en çok 195 MB |

## Gerçek cihazlar (`olcum.html`)
| Tarih | Cihaz | İskelet görünür | Ana sayfa | Bütün katmanlar | Akım ve ileti | Kas hareketi | Düzey |
|---|---|---|---|---|---|---|---|
| 26 Aralık 2026 | Windows dizüstü, Intel Iris Xe, Chrome, 1536×790 ×1,25 | 1,0 sn | 60 kare/sn | 60 | 60 | 60 | Otomatik → Ayrıntılı |

60 büyük olasılıkla ekranın üst sınırıdır; pay göstermez. Sonraki ölçümlerde "bir çizim … ms" de yazılır. Telefon sonucu bekleniyor.

## Neler yapıldı (görüneni değiştirmez)
- Çalışma soruları ancak gerekince ve 13 kat hızlı kurulur (`js/calis-havuz.js`); 1893 soru aynı.
- Uzaktan bakınca ve gölgede özgün ağ çizilir (`kabaCiz`, `KABA_MM`, `js/sahne.js`). Geri almak: `KABA_MM=0`.
- Kas, sinir, damar aynı görünümde tek malzemeyi paylaşır (`ortakMat`, `js/doku.js`): ortak malzemenin rengini ya da saydamlığını doğrudan değiştirme.
- Sinir ve damar borularının düz yerlerinde ara halka çizilmez (`boruSeyrek`); akım ya da hareket açılınca tam ağa geçer (`boruSik`).
- Kas hareketi hazırlığı üç kat hızlı (`js/hareket.js`); köşeler bit bit aynı.
- 26 dosya ve omuz kas verisi iskelet göründükten sonra yüklenir (`js/ekler.js`, `kaslarAl`).
- Bağ kurulumu yapı yapı duraklar (`function*` + `yield`, `kurAdim`).
- Protez tiplerinin önbelleği sınırlı (`TK_ONBELLEK`).

## Kısmalar (görüneni değiştiren)
Yok. Telefonda metin kutularının yazısı 16 px oldu (iPhone dokununca sayfayı büyütmesin): `css/arac.css` son satırı.

## Bacakta kaybolan kemikler (26 Aralık 2026, kullanıcı bildirdi)
Bozuk çizim bulunmadı: dokunma, bölge ve doku gezintilerinde ağlar, saydamlık ve kamera doğruydu; sorun hız işinden önceki sürümde de var. Bacakta bir yere dokununca öteki bacak ile iki kol bilerek gizleniyordu (183 kemikten 72'si kalıyordu) ve uzaklaşınca da dönmüyordu; öteki bacağa dokunulamıyordu.
Artık yalnız yakından yandan bakarken çekilirler (`CEK`, `cekBak`, `js/sahne.js`). Geri almak: `cekBak` içinde `hep=true`.
Resim kıyası bunu neden yakalamadı: iki sürüm yalnız birbirine benziyor mu diye bakıldı, gizleme ikisinde de vardı; uzaklaşınca ya da öteki tarafa geçince ne göründüğü hiç denenmedi. Deneme: `node bolge.js 8766 masa` ve `tel` (yayındaki sürümde yüzlerce hata verir).

## Kalanlar, sırayla
1. Kas hareketi düğmesine ilk basışta yavaş telefonda ~0,6 sn hazırlık (`HRK.secKas`): bölünebilir.
2. Bütün katmanlar açıkken 1866 çizim: aynı malzemeli borular birleştirilebilir; seçme ve soldurma ağ ağ çalıştığı için dikkat ister.
3. `Hafif/Ayrıntılı` değişince bütün gölgelendiriciler yeniden derlenir.
4. `.claude/shots` 9,8 MB eski ekran görüntüsü; siteye çıkmaz, silinebilir (kullanıcıya sorulmadı).
Yapı yetmez olursa: ilk açılış 3 MB'ı ya da bütün katmanlar 3000 çizimi geçerse derleme adımı ve bölge bölge model yükleme konuşulur.

26 Aralık, `claude/dugmeler-alt`: eski ve yeni sürüm ikişer kez ölçüldü; ilk görüntüdeki 90–200 ms fark, art arda sekiz açılışta yinelenmedi (ortanca 607 / 600 ms). Akım karesi 41 ve 30 ms, eskisi 37 ms: ölçüm oynaklığı.

27 Aralık, `claude/kaynaklar`: üç düzey de sınırların içinde. Yavaş telefonda açılışta en uzun duraklama 449 ms, aynı gün aynı bilgisayarda eski sürüm 394 ms (sınır 450–530): ölçüm oynaklığı; atıf süzgecinin kendisi bu bilgisayarda 3,5 ms. İnen veri 2521 KB (eski 2518). Kısma yok.

27 Aralık, `claude/spor-sahneleri`: üç düzey de sınırların içinde; tekrar gelen ziyaretçide açılışta inen 2526 KB (eski 2525). Spor sahnesi yalnız açılınca iner: ilki telefonda ~670 KB, sonrakiler ~50–70 KB (sıkıştırmasız; `kas.json` 490 KB, gzip ile 194 KB). Bilgisayar düzeyi bir ölçümde üç süre sınırını %4–8 aştı (kıyas 21 ms, sınırlar ×0,87'ye inmişti); betadaki sürümle dönüşümlü üçer ölçümde ikisi de sınırların içinde: ilk görüntü 2001–2136 ms (beta 2040–2175), açılışta en uzun duraklama 203–280 ms (beta 232–243). Sahnenin gerçek ekran kartındaki kare hızı ölçülmedi.

27 Aralık, basketbol düzeltmesi: açılış dosyaları değişmedi, inen veri aynı (2526 KB). O sıra kıyas 17–18 ms olduğundan sınırlar ×0,69–0,73'e indi; telefon düzeylerinde ilk görüntü sınırı hem betadaki sürümde hem yenisinde birkaç kez %0–6 aşıldı. Dönüşümlü ölçüm, yavaş: yeni 3045 ve 3050, beta 3134 ve 3036 ms; orta: yeni 1921, beta 1922 ve 1903 ms. Fark yok; ağ süresi bilgisayar hızıyla küçülmediği için ölçek yanıltıyor.

27 Aralık, `claude/gezinti` (gezinti sayfası ve açılış): üç düzey de sınırların içinde. Tekrar gelen ziyaretçide açılışta inen 2525 KB (eski 2521), bellek ve çizim aynı; yavaş telefonda ilk görüntü ikişer ölçümde 3384 ve 3463 ms (eski sürüm 3292 ve 3736): ölçüm oynaklığı. Sınırlar animasyonu görmüş ziyaretçi içindir (`olcut.mjs` bayrağı kendisi koyar).
İlk ziyaret bir kez fazladan indirir: telefonda ~650 KB (toplam 3176), bilgisayarda ~1180 KB (toplam 3701). `olcut.mjs --ilk`, ms:
| Düzey | Bekleme resmi | Atlas hazır | Film başlar | Film biter |
|---|---|---|---|---|
| Yavaş telefon | 250 | 3347 | 4639 | 11003 |
| Orta telefon | 185 | 2133 | 3001 | 9302 |
| Bilgisayar | 150 | 1621 | 2556 | 8913 |
"Atla" atlası hazır olduğu anda açar. Ekran kartının süresi burada ölçülmez.

Aynı gün 67f536a üzerine birleştirildi. Bilgisayarda ilk görüntü 12'şer dönüşümlü açılışta ortanca 1531 ms, eski sürüm 1501 ms. Tam ölçümde bilgisayar düzeyi yedi koşunun üçünde ilk görüntü sınırını 1–6 % aştı, son üç koşu üst üste geçti: sınır bu bilgisayarın o andaki hızına göre oynuyor ve pay az. Orta ve yavaş geçti. `bolge.js tel` 7, `lh-ayak.js masa 3` 1 hata verir; ikisi de 67f536a'da aynıdır.

27 Aralık, `claude/project-thread-t3ytyh` (açılış resimleri): üç düzey de sınırların içinde; animasyonu görmüş ziyaretçide açılışta inen 2525 KB (değişmedi). Yalnız ilk ziyarette inen fon resimleri bilgisayarda 158 KB, telefonda 64 KB büyüdü. Kısma yok.

27 Aralık, `claude/sahne-yukleme`: spor sahneleri açılışta zaten inmiyordu; erken inen, ilk ziyaretteki açılış animasyonuydu. Aynı yöntemle önce → sonra (KB, sıkıştırılmış, benzetim):
| Ne | Telefon | Bilgisayar |
|---|---|---|
| İlk ziyarette animasyonun eklediği | 733 → 615 | 1279 → 1163 |
| Tekrar gelen ziyaretçide sahne dosyası | 0 → 0 | 0 → 0 |
| Gezinti | 714 → 632 | 1283 → 1200 |
| Koşu | 906 → 760 | 1447 → 1285 |
| Yürüyüş | 929 → 780 | 1498 → 1328 |
| Bisiklet | 960 → 661 | 1604 → 1076 |
| Snowboard | 940 → 641 | 1564 → 1037 |
| Kaykay | 930 → 756 | 1530 → 1298 |
| Basketbol | 873 → 530 | 1360 → 849 |
Kayıpsız: iskeletin normalleri dosyadan çıktı (345 → 262 KB), kaslar bacak ve kol diye ayrıldı, her yer yalnız kendi resimlerini ister, gece resimleri yalnız gezintide iner. Altı sahne ve gezintinin 900×560 karesi eskisiyle karşılaştırıldı: piksellerin en çok %0,04'ü belirgin farklı.
Kısma: Hafif görünümde ve 4 GB altı bellekte sahne çözünürlüğü 2 yerine 1,5'ten başlar (geri almak: `oran`, `js/acilis.js`); 120 Hz ekranda 60 kare (`dongu`, `gezinti/sahne.js`). Kare süresi ekran kartıyla ölçülmedi, çözünürlük kuralı yalnız sayılarla denendi.
Üç düzey sınırların içinde; bilgisayar düzeyi üç koşunun birinde en uzun duraklamayı 335 ms ile aştı (sınır 321), aynı anda eski sürüm de üç koşunun ikisinde sınır aştı (duraklama 271, 367, 309; yeni 335, 333, 314 ms). Yeni sınır: `sahneKB` 0, ilk ziyaret için `ilkSahneKB`.
Adres denemesi: iki tarayıcı aynı anda çalışırken yenilemede panel ara sıra boş ölçülüyordu (`#/kayit/schatzker`, `#/sinav`). Betadaki c0dc759'da da görüldü. Neden, ölçümün panelin açılma geçişi bitmeden yapılmasıydı; metin yaklaşık yarım saniye sonra görünüyordu. `adres.js` artık geçişin bitmesini bekler, site değişmedi.

27 Aralık 2026, `claude/yaralanma-sahneleri`: 20 yaralanma sahnesi. Yalnız açılan sahnenin dosyaları iner; ana sayfada inen sahne dosyası 0 KB. Aynı oturumda ikinci sahnede ortak dosyalar (~307 KB: iskelet 253, kod ve biçim 54) yeniden inmez.
KB, sıkıştırılmış, ilk açılan sahne için: ortak dosyalar + sahne dosyası + yerin kodu ve resimleri. Dosya boylarından hesaplandı; `olcut.mjs orta masa --sahne` ile ölçülen pektoral, spiral ve talus aynı çıktı.
| Sahne | Sahne dosyası | Telefon | Bilgisayar | İşlemci, ms/kare (ortalama / %95) |
|---|---|---|---|---|
| Boksör kırığı | 61 | 427 | 517 | 0,22 / 0,30 |
| Boksör eklemi | 47 | 412 | 502 | 1,13 / 4,40 |
| Mallet finger | 26 | 394 | 492 | 0,63 / 2,90 |
| Jersey finger | 50 | 449 | 611 | 2,06 / 5,30 |
| A2 makara | 44 | 410 | 499 | 1,74 / 4,90 |
| Kayakçı başparmağı | 49 | 555 | 951 | 1,15 / 4,60 |
| Distal radius | 65 | 687 | 1228 | 0,27 / 0,20 |
| Dirsek çıkığı | 60 | 426 | 515 | 1,49 / 5,20 |
| Humerus spiral | 82 | 704 | 1246 | 0,46 / 2,10 |
| Anterior omuz çıkığı | 55 | 424 | 525 | 0,71 / 3,50 |
| Akromiyoklaviküler çıkık | 55 | 421 | 510 | 1,25 / 7,00 |
| Klavikula orta 1/3 | 49 | 575 | 990 | 0,29 / 0,40 |
| Rotator manşet | 70 | 438 | 537 | 2,29 / 5,90 |
| Pektoralis majör tendonu | 82 | 445 | 552 | 5,60 / 15,70 |
| Biseps femoris uzun başı | 65 | 462 | 628 | 1,77 / 5,80 |
| Ön çapraz bağ | 64 | 433 | 534 | 1,70 / 4,40 |
| Aşil tendonu | 77 | 475 | 646 | 1,83 / 4,30 |
| Ön talofibular bağ | 69 | 431 | 521 | 1,84 / 5,10 |
| Ön talofibular ve kalkaneofibular bağ | 80 | 448 | 546 | 2,55 / 9,60 |
| Talus lateral çıkıntı | 107 | 613 | 1009 | 0,22 / 0,40 |
İşlemci süreleri yük altında, başka işler de çalışırken, yavaşlatmasız alındı: yalnız sahneleri birbiriyle kıyaslamaya yarar, sınır değildir. Ekran kartının süresi ölçülmedi, gerçek telefonda denenmedi. En ağırı pektoral, en büyük dosya talus.
Açık havada fon resimleri büyüktür (Kordon, Uludağ, Kapadokya); salonlar telefonda 394–475 KB. Kısma yok.

27 Aralık, `claude/yaralanma` (20 yaralanma sahnesi, on yeni yer): üç düzey de sınırların içinde. Açılışta inen 2530 KB, sahne dosyası 0 KB; ilk görüntü yavaş 3281, orta 2148, masa 1734 ms. Benzetimdir, gerçek telefonda denenmedi.

28 Aralık, `claude/duzeltme` (hata listesi): üç düzey de sınırların içinde. Açılışta inen 2536 KB; ilk görüntü yavaş 3016, orta 1839 ms. Bilgisayarda bir ölçüm sınırı aştı (1728 ms); eski sürümle nöbetleşe dörder ölçümde yeni 1166–1190, eski 1140–1172 ms, yani aşma tek seferlikti. Doğrudan açılan Garden sayfasının yazısı (4 kat yavaş işlemci, 10 Mbit) ortanca 3,59 sn, eski 3,62 sn. Benzetimdir, gerçek telefonda denenmedi.

29 Aralık, `claude/spor-kaslar` (sporlarda daha çok kas): üç düzey de sınırların içinde, açılışta sahne dosyası 0 KB. Bilgisayarda sahne açılınca inen (KB, önce → sonra): koşu 1289 → 1344, yürüyüş 1332 → 1422, basketbol 852 → 999; bisiklet, snowboard, kaykay aynı.
Kısma: kas köşeleri 0,2 mm adımla yazılır (gözle ayrılmaz; geri almak: `ad`, `araclar/gezinti/kas.mjs`), bir sahnede gösterilmeyen kas çözülmez, kaslar dört dosyaya bölündü. Koşu karesi yazılım çiziminde 290–340 → 330–384 ms, üçgen 319 → 344 bin; ekran kartıyla ölçülmedi.

30 Aralık, `claude/kugu-boynu` (kuğu boynu deformitesi sahnesi): üç düzey de sınırların içinde, açılışta sahne dosyası 0 KB; ilk görüntü yayından önce yavaş 3329, orta 2069, masa 1638 ms. Sahne dosyası sıkıştırılmış 36 KB, mallet ile aynı yeri kullanır. Doku biçim değiştirirken `ayar` 0,69 ms/kare (mallet 0,21, pektoral 1,82; aynı bilgisayarda). Bütün fonlara bir çarpan eklendi (`uFon`, 1 iken görüntü bire bir aynı). Kısma yok. Ekran kartıyla ve gerçek telefonda ölçülmedi.

30 Aralık, `claude/yeni-yaralar` (beş yeni yaralanma sahnesi): üç düzey de sınırların içinde, açılışta sahne dosyası 0 KB; ilk görüntü yavaş 3387, orta 2220, masa 1648 ms, açılışta inen 2536 KB (değişmedi). Yeni sahneler sıkıştırılmış: dugme 38, biseps 66, patella 80, kalkaneus 78, lisfranc 53 KB. Kayıpsız: kemik ağları komşuluk sırasıyla yazılır (`sirala`, `yara-ag.mjs`), eski 21 sahne de küçüldü (talus 109 → 82 KB); 21 sahnenin ikişer karesi eskisiyle karşılaştırıldı, fark yarı saydam yüzeylerde birkaç yüz pikseli geçmiyor. Biçimi değişen dokuda her karede yeni nesne ayrılmaz. Kısma yok. Ekran kartıyla ve gerçek telefonda ölçülmedi.

30 Aralık, `claude/telif-temizligi`: orta ve masa sınırların içinde. Açılışta inen 2536 → 2380 KB (`veri/atlas.js` 211 → 119 KB, `veri/siniflamalar.js` 116 → 70 KB sıkıştırılmış), sonradan inen tip dosyaları 306 → 249 KB (ham). Yavaş düzeyde açılıştaki en uzun duraklama bir ölçümde sınırı aştı (436 ms, sınır 426); eski sürümle nöbetleşe üçer ölçümde yeni 304–445, eski 285–443 ms: aynı dalgalanma. Beş yeni sahneyle birleşince (31 Aralık) yeniden ölçüldü: üç düzey de sınırların içinde, inen 2380 KB. Kısma yok. Benzetimdir, gerçek telefonda denenmedi.

## 31 Aralık 2026: Maisonneuve sahnesi ve sahneye bağlı soru (claude/maisonneuve)
Açılışta inen değişmedi (2 380 KB; ilk görüntüye kadar 2 087 KB), açılışta sahne dosyası 0 KB. Üç düzeyde bütün sınırlar içinde. Sahne dosyası 87 KB (gzip), yalnız açılınca iner. Soru (panel, biçim, metin) yaklaşık 4 KB, yalnız “Soru”ya basılınca iner. Kısma yapılmadı.
Birleşmeden sonraki yinelemede “İlk görüntü” iki düzeyde sınırı biraz aştı (bilgisayar 1 796/1 540 ms, orta telefon 2 168/1 950 ms); aynı anda ölçülen betadaki 2d41e85 da aşıyor (1 839/1 628 ms). Neden dal değil, düzeltme katsayısı: hesap hızlı çıkınca (×0,73) sınır da küçülüyor, ilk görüntü ise çoğunlukla indirme süresidir. İlk ölçümde (×0,99) hepsi sınırın içindeydi.
Yayından önce (beta 2d41e85 ile nöbetleşe ikişer ölçüm, orta ve bilgisayar): inen veri aynı (2 381 KB, sahne dosyası 0 KB). “İlk görüntü” iki sürümde de sınırın çevresinde (orta: beta 2 034 ve 1 966, bu sürüm 1 963 ve 1 923 ms; bilgisayar: beta 1 098 ve 1 652, bu sürüm 1 717 ve 1 053 ms). Bir ölçümde aşan döndürme karesi (22 ms) yinelemede 8 ms. Dalın getirdiği yavaşlama yok.

## 31 Aralık 2026: soru elemesi ve yanıt sahnesi
İlk açılışa dosya eklenmedi; yanıt sahnesi yalnız soru yanıtlanınca çalışır. Ölçüt üç düzeyde sınırların içinde (yavaş telefon: ilk görüntü 3254 ms, açılışta en uzun duraklama 296 ms). Yanıt sahnesinin kendi süresi ölçülmedi. Kısma yok.
