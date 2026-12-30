# Kırık Sınıflandırma İskeleti: proje hafızası

**Nihai site (paylaşılan): https://dryemreyelkenci.github.io/** (depo `dryemreyelkenci/dryemreyelkenci.github.io`)
Beta sitesi (yalnız deneme): https://yigityelkencii-yy.github.io/orthopedy/ (bu depo)
Ortopedi kırık sınıflamalarının Türkçe, 3B iskelet üzerinden gezilen atlası. Kullanıcı her yeni iş için ayrı sohbet açar; süreklilik bu dosyayla sağlanır. Eski sohbetleri göremezsin, burada yazmayan bir şeyi hatırlıyormuş gibi yapma.

## Kullanıcıyla çalışma
- Yazılımcı değil. Kısa, sade Türkçe yaz; dal, commit, dosya adı gibi terimleri gerekmedikçe kullanma.
- Tasarım, animasyon, hız ve ekran uyumunda karar sende: danışmadan yap, dene, sonucu göster.
- Tıbbi içerikte karar sende değil (aşağıya bak).
- Yayına almak (`main`e göndermek) her defasında ayrıca sorulur. Bir işe verilen izin sonrakini kapsamaz.
- Token tasarrufu önemli: yalnız işle ilgili dosyayı aç, bütün depoyu baştan okuma. Satırlar çok uzun; `grep -n … | cut -c1-300` ile bak.

## Değişmez kurallar
1. **Tıbbi metne dokunma.** "Emin olmadığın hiçbir şeye dokunma." Bilgileri bir uzman kitaplardan derledi; internette bulunmaması yanlış olduğunu göstermez. Uzman metinleri tek tek inceliyor, notlarını kullanıcı getirecek. Metin ancak kullanıcı o maddeyi onaylarsa değişir.
2. Kaynak, sayı, yazar ya da alıntı uydurma. Son karar ortopedi uzmanınındır.
   Kaynak numarası, kaynak listesi, kitap sayfası ve “Kaynak farkı” notu sayfalarda gösterilmez (kullanıcı kararı, 27 Aralık 2026). Yeni kayıtta kaynak yine `veri/` içine yazılır, ekranda yalnız `#/kaynaklar` sayfasında çıkar. Grafi künyeleri ve model lisansları lisans gereği yerinde kalır.
3. Doğru anatomi çok önemli. Başarım ya da görünüm işi, 3B kırık şekillerini değiştirmemeli.
4. Telefonda ana sayfadaki bölge şeridinin biçimi için kullanıcı "Böyle kalsın" dedi; değiştirme. Bölge adı olarak "Kol" sözcüğü kullanılmaz (kullanıcı isteği); bölgeler `BOLGELER`de (`js/veri.js`) kemik ve segment adlarıyla durur.
5. `sw.js` dosyasını silme (internetsiz kullanım). Bozulursa `KAPALI=true` yapılıp yayımlanır.
6. Depo herkese açık: gizli bilgi, e-posta, anahtar yazma.

## Beta ve nihai yayın (kullanıcı kuralı, 26 Aralık 2026)
Kullanıcı: beta denemeleri `yigityelkencii-yy` tarafında yapılır, nihai sonuç her zaman `dryemreyelkenci` tarafında paylaşılır. Proje nerede yürütülürse yürütülsün geçerlidir.
1. Değişiklik önce bu depoya gider ve beta adresinde denenir. Kullanıcıya nihai link olarak beta adresini verme.
2. Beta sonucu onaylanınca site dosyaları nihai depoya kopyalanır. `.claude/`, `.github/` ve `.DS_Store` kopyalanmaz; oradaki `.nojekyll` kalır (yayın `main` dalından kendiliğinden olur).
3. Kopyada `index.html` içindeki `og:url` ve `og:image` adresleri `https://dryemreyelkenci.github.io/` olur. Nihai sitede "yigit" adı hiç geçmemeli: göndermeden önce `grep -rniE 'yigit|yiğit' .` boş çıkmalı.
4. Nihai depoda doğrudan değişiklik yapma; iki kopya ayrışır.

## Hız ve kod düzeni: her işte uygulanır (kullanıcı kuralı, 26 Aralık 2026)
Kullanıcının sözleri: "siteyi bastan sona analizleyip siteyi optimize etcek uzun bi plan oluştur kodları toparla ve bunu her zaman yapman gerektiğini hafızaya al" · "site karmasıklastıkca sitenin cihazlarda kasma ve gec yüklenme ihtimali artıyo bunun kalıcı çözüm planını oluşturalım" · "hem optimize calısan hem sitenin keyfini bozmayan bi yapı inşaa etmeye çalış" · "gerekmediği sürece hızdan kısma ama gerekirse de acıma bunun ince ayarını her yenilikte gözetecek şekilde git" · "böyle şeylerde sormana gerek yok ama yapmadan da ne yaptığını ve niye yaptığını belirt".

Her yenilikte sırayla:
1. **Ölç:** başlamadan `node .claude/denemeler/olcut.mjs` (sınırlar `.claude/sinirlar.json`).
2. **Yap:** yeni özellik kendi dosyasında gelir ve ilk kullanıldığında yüklenir; ilk açılışa en çok bir düğme ekler.
3. **Yeniden ölç.** Sınır aşıldıysa önce gözün görmediği kayıpsız düzeltmeler (gereksiz iş, tekrar, uzaktaki ayrıntı).
4. **Yetmezse kıs:** gerektiği kadar, fazlası değil. Sıra: gölge sıklığı → hareket sürerken çözünürlük → ince sinir ve damarın gölgesi ve köşe sayısı → yüzey dokusu ve ışık (Hafif kip) → akımın kare sayısı → aynı anda açık katman. Kırık biçimi, anatomi, tıbbi metin ve kayıt kısılmaz.
5. **Görüneni değiştiren kısmadan önce haber ver:** sormadan, ama yapmadan önce ne, hangi cihazda, hangi sayı yüzünden; itiraz gelirse geri al. Görünmeyen düzeltmeler raporda sayılır.
6. **Toparla:** kullanılmayan ve çift kodu kaldır, yorumları güncelle, her konu ayrı commit.
7. **Karşılaştır ve yaz:** önce/sonra sayıları ve kısmalar (ne, hangi cihaz, önce/sonra, nasıl geri alınır) `.claude/hiz.md` dosyasına. Yayın sorusundan önce ölçüt geçmiş olmalı.
Hız kadar keyif de ölçüttür: akan kamera, akım, ileti, kas hareketi, çekiç, bomba, şimşek ve ses korunur; yüklenirken boş ekran ya da sıçrama olmaz.

## Site nasıl kurulu
Derlemesiz HTML, CSS ve JS; three.js r128 depoda (`lib/`). `main`e gönderilen her şey kendiliğinden yayımlanır; yalnız nokta ile başlayan klasörler (bu klasör gibi) siteye çıkmaz. İlk görüntüye gerekmeyen yeni js dosyası `js/ekler.js` listesine, gereken `index.html`e eklenir; bütün js dosyaları tek ortak kapsamı paylaşır: yeni ad çakışmamalı.

| İş | Dosya |
|---|---|
| Sınıflama metinleri (dokunma) | `veri/siniflamalar.js`, eşi `ek-siniflamalar.js`; ikisi birlikte değişir. **`veri/atlas.js` içindeki `kitap` aynı başlıkta farklıysa ekranda o görünür** (`js/veri.js`): onu da değiştir, yoksa düzeltme görünmez. Birkaçı `js/tip-*.js` içinde |
| Sayfalar, tip seçici, dizin, arama | `js/arayuz.js` |
| Sahne etiketleri, tıklama, dokunma, alt panel | `js/etkilesim.js` |
| Kaynaklar sayfası (`#/kaynaklar`); sayfa metninden atıfları çıkaran süzgeç | `js/kaynaklar.js`; `js/veri.js` (`KAYNAKSIZ`, `kaynaksiz()`); deneme `.claude/denemeler/kaynaksiz.js` |
| Notlar ve yedek; açılış sırası | `js/notlar.js`; `js/baslat.js` |
| Sonradan yüklenen dosyaların listesi (yeni özellik buraya: metin sayfasında görünüyorsa `temel`, değilse `ek` içinde kendi öbeği) | `js/ekler.js` |
| Hız ölçütü, sınırlar, defter; gerçek telefonda ölçüm sayfası | `.claude/denemeler/olcut.mjs`, `.claude/sinirlar.json`, `.claude/hiz.md`; `olcum.html` |
| 3B sahne, kamera, kalite ayarı, döngü | `js/sahne.js` |
| Tıklanan kemiğin kırılması, çekiç, ses | `js/kirik.js` |
| Sahnenin düğmeleri (dokular, görünüm, hareket ve ayrıntı panelleri, ana sayfadaki aletler, menü); işaretleme `index.html`, simgeler oradaki `#i-…` | `js/arac.js`, `css/arac.css` |
| Rotator manşet rüptürü sayfası (`#/manset`) | `js/manset.js` |
| Şimşek (`yildirim`) ve el bombası (`patlama`) canlandırması | `js/alet.js` |
| Tipe özgü 3B kırıklar | `js/tip-kirik.js` (motor), `js/tip-<bölge>.js` (tanımlar) |
| İskelet geometrisi (sıkıştırılmış) | `veri/iskelet.json`, `js/iskelet-ac.js`; üretici `araclar/iskelet_sikistir.js` |
| Bağ, kas, eklem dokusu | `js/anatomi.js`, `js/doku.js`, `js/efekt.js`, `js/kikirdak.js` |
| Kas ve sinir modeli; üretici | `js/anatomi-model.js`, `veri/omuz-anatomi.js`, `veri/onkol-anatomi.js`, `veri/el-anatomi.js`, `veri/kalca-anatomi.js`, `veri/bacak-anatomi.js`, `veri/omurga-anatomi.js`, `veri/govde-anatomi.js`; `araclar/anatomi/OKU.md` |
| Ekstremite damarları; üretici | `veri/damar-kayit.js` (metin), `veri/ust-damar.js`, `veri/alt-damar.js` (yollar, elle düzenlenmez), `js/damar.js`; `araclar/anatomi/damar/` |
| Kan akımı ve sinir iletisi canlandırması (şematik); yön tablosu üretici | `js/akim.js`, `css/akim.css`, `veri/akim-yol.js` (elle düzenlenmez; damar ya da sinir yolu değişirse `node araclar/akim/uret.js`); deneme `.claude/denemeler/akim.js` |
| Kas kasılınca kemik hareketi (kısalma ve kalınlaşma şematik) | `js/hareket.js`, `js/hareket-tanim.js` (eylemler, kitap sayfaları), `js/hareket-arayuz.js`, `veri/eklem-eksen.js` (üretilir); `araclar/anatomi/hareket/OKU.md` |
| Anatomi çalışması (`#/calis`) | `js/calis.js`, `js/calis-havuz.js` (sorular kayıtlardan çalışma anında üretilir), `js/calis-nokta.js`, `css/calis.css` |
| Gerçekçi yüzey, hafif kip, eklem kıkırdağı | `js/yuzey.js`, `js/kip.js`, `veri/eklem-yuzu.js`; `araclar/eklem_yuzu/OKU.md` |
| Çocuk bölümü ve iskeleti (`#/cocuk`, `#/cocuk/6`) | `js/cocuk.js`, `js/cocuk-oran.js` (yaşa göre oranlar), `js/cocuk-tip.js` (çocuk kırık tipleri: tanım erişkin koordinatında kalır, plaklar boyanır, sonuç yaşın oranına taşınır; yaş tanımdaki `yas`, ortak sınıflamada `cocukta`), `veri/cocuk-iskelet.js`; listeler `veri/atlas.js` `cocuk`; `araclar/anatomi/cocuk/OKU.md` |
| Kafatası ve bone; bonedeki alet deseni; Lauge–Hansen modeli | `js/kafa.js`; `js/bone-desen.js` (renkler `BD_RENK`, çizimler `BD_ALET`, yerleşim `BD_YER`); `js/lauge-hansen.js` |
| Sınav; karşılaştırma; resim indirme | `js/sinav.js` ve `js/sinav-havuz.js`; `js/karsilastir.js`; `js/gorsel.js` |
| Gerçek grafi örnekleri (künye ve lisans zorunlu, tipi kullanıcı onaylar) | `js/grafi.js`, resimler `grafi/` |
| İskelet gezintisi (`#/gezinti`) ve ilk ziyaretteki açılış animasyonu (`#/acilis` yeniden oynatır); üretici | `js/gezinti.js` (sayfa kaydı), `js/acilis.js` (karar, yükleyici), `gezinti/` (sahne, duruş, yürüyüş, arayüz, hafif iskelet, resimler; elle düzenlenmez olanlar `iskelet.json`, `kas-*.json`, `pozlar.js`, `fon/`); `araclar/gezinti/uret.mjs`; deneme `.claude/denemeler/gezinti.mjs`; ayrıntı `.claude/teknik.md` |
| Spor yaralanması sahneleri (`#/gezinti/yara/<ad>`, 26 sahne) | seçicideki `YARA` tablosu `js/gezinti.js`; oynatıcı ve arayüz `gezinti/yara.js`, biçimi `gezinti/yara.css`; toplar, tahta, minder gibi araçlar `gezinti/yara-cisim.js`; salon ve sahalar `gezinti/yer.js`; sahne dosyaları `gezinti/yara/<ad>.json` (üretilir, elle düzenlenmez) |
| Yaralanma sahnelerinin üreticisi | sahne tanımları `araclar/gezinti/yara/<ad>.mjs`, ortak yardımcılar `yara/ortak*.mjs`; `araclar/gezinti/` içinde sırayla `yara-ham.mjs` (kemik, bağ, kırık parçaları), `yara-poz.mjs` (hareket; takımı `yara-poz-kit.mjs`), `yara-ag.mjs` (paket), liste ve biçim `yara-sahne.mjs`; salon resimleri `yer.js`; denemeler `gezinti.mjs yara yaradg yaraek`, kare çekimi `yara-kare.mjs`; ayrıntı `.claude/teknik.md` |
| Görünüm ve ekran boyutları | `css/atlas.css` |

3B, canlandırma, ekran düzeni ya da deneme işine başlamadan `.claude/teknik.md` dosyasını oku.

## Var olan özellikler
Bölge, kemik ve sınıflama gezinme; arama; tipe özgü 3B kırıklar ve doğrudan adresleri (`#/kayit/<kayıt>/tip/<tip>`); sınav (`#/sinav`); yan yana karşılaştırma (`#/karsilastir/…`); resim indirme; not alma ve yedekleme; Lauge–Hansen modeli (`#/lauge-hansen/SER`, evre için `/SER/2`); internetsiz kullanım. Kırma aletleri (çekiç, şimşek, el bombası), Lauge–Hansen ve rotator manşet girişleri ana sayfanın sağ kenarındadır (kullanıcı isteği, 26 Aralık 2026).

## Bekleyenler
- Nihai site geride: 26 Aralık 2026 öğleden sonraki sürümde (`js/veri.js` 879a8c3 ile aynı; 134 yapı, betada 304). Sonraki işlerin hiçbiri orada yok. Kullanıcı isterse beta oraya kopyalanır ("Beta ve nihai yayın").
- Hata (30 Aralık 2026, düzeltilmedi; kullanıcı "kodlara dokunma" dedi): telefonda bir sayfa ya da gezinti açıkken yeni sürüm bildirimi (`#yeniSurum`, `css/atlas.css`) alt çubuğun arkasında kalıyor, "Yenile" ve "Sonra"ya basılamıyor. Ana sayfada ve dizinde sorun yok.
- Eskiyen denemeler (hata sitede değil): `aramabak.js`, `tipara.js` (kaldırılan SNAC, Chen, UCS kayıtlarını arıyor), `tkek.js` ("dayanağı" başlığını arıyor). `cev.js` ise yukarıdaki gerçek hata yüzünden düşüyor.
- AO kayıtları: kullanıcı AO adını taşıyan 17 kaydın (AO/OTA, AO Spine, AO Magerl, OTA açık kırık) siteden kalkmasını istedi. Yayında. Başlıklar `KALDIRILAN` listesinde (`js/veri.js`); satırı silmek kaydı geri getirir. Metinler `veri/` içinde kalır, çünkü adresler ve bölge eşlemesi sıra numarasına bağlı. Yeni AO kaydı ekleme önerme.
- Kaldırılan 49 kayıt (26 Aralık 2026) aynı `KALDIRILAN` listesindedir; kullanıcı istemeden geri getirme, yeniden önerme.
- Geliştirme planı `.claude/plan.md` içinde (işler ve uzmanla yapılacaklar). Kullanıcı bir işi seçince oradan başla; seçmediğini kendiliğinden yapma.
- Uzmana gösterilecek: arama eş anlamlıları (`ARA_ES`, `js/veri.js`; yalnız aramada kullanılır, ekranda yazmaz).
- Uzmanın metin notları: kullanıcı getirecek. Önceki 302 maddelik karşılaştırmanın ayrıntısı `claude/blissful-goodall-tnw5em` dalında, `devir/` içinde (`DEVAM.md`den başla). 12'si uygulandı: 01-13, 02-17, 07-5, 08-7, 08-15, 09-3, 10-15, 10-17, 11-6, 12-25, 13-4, 13-14. Kalanları kendiliğinden uygulama. `devir/` klasörünü `main`e alma.
- Kitapçık kararları (2026-12-25): kullanıcı 9 maddeyi onayladı: 12-20, 12-23, 12-24, 07-15, 07-16, 07-4, 02-14, 15-1 ve Melone IIA; ayrıca Chauffeur, Die-punch ve Torus kayıtlarını istedi (`veri/atlas.js` `kayitlar`, kimlikleri `R-ELB-…`, kaynakları `EB-…`; 3B şekilleri yok). Yayında. "Kalsın" dedikleri: 14-15 Beavis–Lee IV, 15-6 Sangeorzan 2, Kuwada 3 cm sınırı, Seinsheimer IIIB "spiral"; yeniden önerme. Seçmediği yeni sınıflamaları ekleme.
- Güncel Word kitapçığı (sitedeki `kitap` bunun eski sürümüdür) depoda değildir ve konmamalı: depo herkese açık, içinde Orthobullets notları var. Yeni işte kullanıcıdan istenir. İçindeki "model testi", "kişisel çalışma", "PDF s." gibi iç notlar siteye alınmaz.
- iPhone: kullanıcı "her şey normal" dedi (madde, model ve iOS sürümü belirtmedi; PR 2, 3, 4 yayından önceki sürüm). Kodda görülen, telefonda doğrulanmamış iki şüphe: arama ya da kilitten sonra ses susabilir (`audioReady`, `js/kirik.js`, yalnız `suspended` durumuna bakıyor); not alanı 15 px olduğu için Safari yakınlaşabilir (`.form`, `css/atlas.css`).
- Anatomi atlası: omuz–el, kalça–ayak, boyun, sırt ve gövde duvarı bitti (kullanıcı 2026-12-26: alt ekstremite eksik, düzeltelim; sonra "her şey için uygulamaya başla"). Anatomi kitaplardan (kaynak kimlikleri `KT-…`) gelir, PubMed'de tek tek doğrulama gerekmiyor (kullanıcı sözü). Kitap sayfası ya da resmi depoya konmaz.
- Kaynak doğrulaması (2026-12-26, kullanıcı "88 kaynağı doğrula" dedi): 58 kayıt doğrulandı (`"d"` alanı, `durumOf`), 30'u bekliyor; nedenleri `.claude/taslaklar.md` içinde. Kullanıcı "ekle ve dene" dedi: Topliss, Ahlbäck ve Kfuri–Schatzker tip III metinleri düzeltildi. Biyani tip 2–3 önerisi bekliyor (tek ikincil kaynak; önce Biyani 1995 tam metni). "Taslak" yazısı ekranda gösterilmez. Sınavdan çıkarma önerisine "Şimdilik kalsın" dedi.

## Yapılan işler (yeni olan üstte, her iş tek satır)
- 2026-12-30: Beş yeni yaralanma sahnesi: düğme iliği (voleybol), distal biseps (deadlift), lateral patella çıkığı (basketbol), kalkaneus kırığı (merdivenden düşme), Lisfranc (ragbi). Mekanizmalar kullanıcının kitaplarından, açılar ve süreler canlandırma. Bütün sahne dosyaları kayıpsız yaklaşık beşte bir küçüldü. İki tur bağımsız denetim. Tıbbi metin ve `veri/` değişmedi. Ekrandaki adları ve “Bilgi” cümlelerini kullanıcı onayladı. Betada yayında (kullanıcı: "Betada yayımla", 30 Aralık); nihai site değişmedi, gerçek telefonda ve Safari’de denenmedi.
- 2026-12-30: Site incelendi (553 adres telefon ve bilgisayarda, bütün kırık tipleri, hız ölçütü, erişilebilirlik); hız sınırların içinde, bulgular "Bekleyenler"de. Site dosyası değişmedi.
- 2026-12-30: Yaralanmalara yirmi birinci sahne: kuğu boynu deformitesi (`#/gezinti/yara/kugu`), tedavi edilmemiş mallet finger'ın devamı (kullanıcı: "swan neck deformitesini de eklemediysek ekleyelim"). Kaynak Netter ve Miller ile beş açık yayın, sahne dosyasının başında. Ekrandaki adları ve "Bilgi"deki cümleyi kullanıcı onayladı. Yaralanma sahnelerinin düğmeleri bilgisayarda yeniden tek sıra (spor.css'teki ızgara sızıyordu). `veri/` değişmedi. Betada yayında (kullanıcı: "dene,düzelt yayınla"); nihai site değişmedi, WebKit’te, gerçek telefonda ve Safari’de denenmedi.
- 2026-12-29: Snowboard bağlamasının ayak arkasındaki plakaları ve kardaki kopuk gölge kalktı (kullanıcı: "snowboard tahtası arkasında hala çıkıntı var"); altı spor sahnesinde kas sayısı arttı (koşu 15, yürüyüş 16, bisiklet 10, snowboard 7, kaykay 6, basketbol 10), adlar ikişer yanda aynı anda yazar, seçim ve anlar EMG yayınlarından, kaynakları "Bilgi"de. Denemeler `gezinti.mjs kas1`–`kas6`. Tıbbi metin ve `veri/` değişmedi. Betada yayında (kullanıcı: "betaya koy"); nihai site değişmedi, gerçek telefonda ve Safari’de denenmedi.
- 2026-12-28: Kullanıcının hata listesinden seçilenler düzeldi: not yazılamayınca kayıp ve yanlış “aktarıldı” yok, inmeyen dosya gezinmeyi kilitlemez, bozuk adres “bulunamadı” der, 3B açılmayınca bölge listesi çıkar, oynatıcı düğmeleri ve etiketleri dar ekrana sığar, menü çubuğun altına girmez. Deneme `gerileme.mjs` (20 grup). Tıbbi metin ve `veri/` değişmedi. Betada yayında (kullanıcı: "yayinla", 28 Aralık); nihai site değişmedi, WebKit'te (Linux) açıldı, gerçek telefonda denenmedi.
- 2026-12-28: İskelet gezintisine yirmi spor yaralanması sahnesi eklendi (`#/gezinti/yara/<ad>`, “Yaralanmalar”); zeminler spora göre (kullanıcı: "arka plan hep istanbul yapmayalım"), snowboard mekanizması kullanıcı kararıyla inversiyon ve dorsifleksiyon. Sahne yalnız açılınca iner. Ekrandaki adları kullanıcı onayladı; atlasın tıbbi metni değişmedi. Denemeler `gezinti.mjs yara1…yara5, yaradg, yaraek`. Betada yayında (kullanıcı: "Betada yayımla"); nihai site değişmedi, gerçek telefonda ve Safari’de denenmedi.
- 2026-12-27: Gezinti ve spor sahneleri yalnız açılınca, her sahne yalnız kendi dosyalarıyla iner; ilerleme çubuğu, "Yeniden dene", internetsizken açıklama; Hafif görünümde daha düşük çözünürlük; sahne açıkken atlas durur, çıkınca bellek boşalır. İlk ziyaretin açılış animasyonu ~115 KB hafifledi, "Atla"da indirme kesilir. Kullanıcı: "siteye her giren kişide hemen indirilmesin(tıklayıp açmaya çalışılınca indirilsin) insanların cihazlarına göre optimize et". Betada yayında (kullanıcı: "Betada yayımla", 27 Aralık); nihai site değişmedi, gerçek telefonda ve Safari'de denenmedi.
- 2026-12-27: Açılış ve gezinti fonu Higgsfield ile yeniden boyandı (gökyüzü, şehir, Kız Kulesi, vapur, taş, rıhtım eşyası; konumlar aynı, iskelet gönderilmedi). Fener açılışta başlığın önünden çekildi, martılar iskeletin arkasından geçer, gün batımı sonda atlasın yeşiline döner, ana sayfaya hafif sıcak ışık. Kemik biçimi ve tıbbi metin değişmedi. Betada yayında (kullanıcı: "Evet, betada yayımla"); nihai site değişmedi, gerçek telefonda ve Safari’de denenmedi.
- 2026-12-27: İskelet gezintisi (`#/gezinti`, menüde) ve ilk ziyarette atlasa bağlanan, atlanabilen açılış animasyonu: iskelet Salacak kıyısında, İstanbul fonu önünde yürür (kullanıcı: "arkada kapadokya değilde istanbu manzarası olsun"). Denemeler `gezinti.mjs`, `olcut.mjs --ilk`. Tıbbi metin değişmedi. Betada yayında (kullanıcı: "Betaya ekle"); nihai site değişmedi, gerçek telefonda ve Safari’de denenmedi.
- 2026-12-27: Gezinti sayfasına altı spor sahnesi eklendi: koşu (Boğaz), yürüyüş (Salacak), bisiklet (Kapadokya), snowboard (Uludağ), kaykay (İzmir Kordon), basketbol (Moda). Kullanıcı: "sadece kas isimleri kalsın görevleri vs yazılmasın", "Betaya ekle". İlk ziyaretteki açılış değişmedi. Basketbol atışı aynı gün düzeltildi (kullanıcı: "basketboldaki topu fırlatışta uyumsuzluk var düzelt", "Betaya koy"). Denemeler `gezinti.mjs spor1 spor2 spor3 sporek`. Bisiklet, snowboard, kaykay ve basketbol hareketi canlandırmadır. Betada; nihai site ayrıca sorulacak, gerçek telefonda ve Safari’de denenmedi.
- 2026-12-27: Lauge–Hansen’de kaybolan ayak düzeldi (kullanıcı bildirdi): sol taraf seçiliyken model sağ ayağı “öteki bacak” sayıp gizliyordu. Model açıkken taraf sağdır, çıkınca öncekine döner; kesit ve Erişkin/Çocuk seçimi modelde yok. Bölge sayfasında Sağ/Sol artık kamerayı da götürür. Deneme `lh-ayak.js`. Tıbbi metin değişmedi. Betada yayında (kullanıcı: "Betada yayımla"); gerçek telefonda denenmedi.
- 2026-12-27: Kaynak listeleri, numaraları, kitap sayfaları, “Kaynak durumu” ve “Kaynak farkı” notları sayfalardan kalktı; künyeler `#/kaynaklar` sayfasında, menüden açılır (kullanıcı: "kaynaklar kısımlarını uygulamadan çıkaralım", "Kaynak farkı da kalksın"). `veri/` değişmedi. Betada yayında (kullanıcı: "notsuz betada yayıml"); nihai site değişmedi, gerçek telefonda denenmedi. İki klinik notu (muskulokutanöz giriş 2 cm, Schatzker olekranon F) geri açma önerisini kullanıcı istemedi; yeniden önerme.
- 2026-12-27: Düğmeler küçüldü ve tek çubukta ekranın altına indi, yan sütunlar kalktı (kullanıcı: "iskelet ekranını işgal etmeyecek şekilde"); ekran kumandası (dört yön) ile artı ve eksi eklendi. Tıbbi metin değişmedi. Betada yayında (kullanıcı: "Betada yayımla"); gerçek telefonda denenmedi.
- 2026-12-26: Bacağa dokununca öteki bacak ve kollar artık kaybolmuyor; doğrudan açılan sayfalarda yanlış "bağlantı bulunamadı" notu düzeldi; denemeler `bolge.js`, `adres.js`. Betada yayında (27 Aralık).
- 2026-12-26: Bütün site hız ve kod düzeni: ilk bölge sayfasındaki donma, açılış, katmanlar, akım, kas hareketi hızlandı; ölçüt ve sınırlar kuruldu; arayüz dosyası bölündü (`.claude/hiz.md`). Yeni düğmelerle birlikte betada yayında; nihai site değişmedi.
- 2026-12-26: Düğmeler yenilendi: simge ve sözcük, solda Kemik/Kas/Bağ/Sinir/Damar, altta bakış, Hareket, Ayrıntı, Sıfırla; ana sayfada çekiç, şimşek, el bombası, Lauge–Hansen ve rotator manşet (`#/manset`). Telefonda Katmanlar ile Sıfırla’nın Erişkin/Çocuk seçiminin altında kalması düzeldi. Tıbbi metin değişmedi. Betada yayında; gerçek telefonda denenmedi.
- 2026-12-26: Bone siyah ortopedist bonesi oldu (kullanıcı: "siyah bone olsun"): 13 özgün ortopedik alet çizimi, "dryemreyelkenci" yazısı 18° iskeletin soluna kaydı. Tek renk çizgi desen (kullanıcı seçti). Betada yayında (kullanıcı: "Tek renkliyi yayımla", 26 Aralık); son sitede değil. Renkli sürüm istenirse `BD_RENK`: metal #69747c, sap #ad6230, kemik #a3977a. Benzetimde hafif kip, çocuk, saydamlık, kesit ve internetsiz açılışta hatasız; gerçek telefonda denenmedi.
- 2026-12-26: Grafi örnekleri: Garden, Schatzker, Danis Weber, Neer, Gartland, Salter Harris sayfalarında tipi kullanıcının onayladığı 21 açık lisanslı grafi, "Grafi örnekleri" bölümü ve "Grafiyi göster" düğmesi. Boş: Garden II–IV, Neer 1 parça, Gartland II ve IV, Salter Harris V. Benzetimde hatasız, çevrimdışı açılıyor; gerçek telefonda denenmedi. Betada yayında (kullanıcı onayı); son sitede değil.
- 2026-12-26: Damarlar, akım ve kas hareketi `claude/tum-surum` dalında birleşti. 48 ekstremite damarı (kaynak kitaplar), damarda dalga ve şişme, sinirde motor ve duyu iletisi, 132 kasta "Kasılınca" bölümü (199 eylem). Trapeziusun üst ve alt lif adları düzeltildi (kullanıcı onayı). Birleşmede derin venler ters akıyordu, yön tablosu yeniden üretildi. Benzetimde hatasız; gerçek telefonda denenmedi. Betada yayında (kullanıcı: "betada yayınla", 26 Aralık); nihai siteye beta onayından sonra.
- 2026-12-26: `claude/alt-ekstremite`, `claude/gercekci-gorunum` ve `claude/anatomi-calisma` tek sürümde (`claude/tum-surum`). Gerçekçi görünüm: kemik ve kas yüzeyi, eklem kıkırdağı, ışık, Otomatik/Ayrıntılı/Hafif kip. Çalışma sistemi: `#/calis` (kemik, nokta, kas, sinir, plak soruları). Benzetimde bütün sayfalar, kayıtlar ve tipler hatasız; gerçek tarayıcı ve telefonda 3B denenmedi. Betada yayında.
- 2026-12-26: Boyun, sırt ve gövde duvarı: 28 kas, 7 sinir kaydı (omurilik, kökler, interkostal, oksipital, frenik, rekürren laringeal, sempatik), 10 omurga yaklaşımı. Kitaplarda tablosu olmayan kaslarda kaynak StatPearls. Betada yayında.
- 2026-12-26: El: 11 el içi kası, transvers karpal ligament, 4 sinir kaydı (dijital, tenar motor, ulnar derin), 5 cerrahi yaklaşım. Betada yayında.
- 2026-12-26: Çocuk kırık tipleri çocuk kemiğinde (Salter–Harris, Gartland, lateral kondil, radius boynu, Meyers–McKeever, Ogden, Tillaux–triplan, Delbet; Çocuk seçiliyken Bado ve Milch). Kırık tanımları değişmedi. Betada, gerçek tarayıcıda denenmedi.
- 2026-12-26: Alt ekstremite: 51 kas, lumbosakral pleksus ve 19 dal kaydı, 21 cerrahi yaklaşım; çocuk iskeleti çocuk oranlarında ve renklerinde. `claude/alt-ekstremite` dalında, betada yayında. Gerçek tarayıcı ve telefonda denenmedi.
- 2026-12-26: Site `dryemreyelkenci.github.io` adresinde de yayımlandı (nihai adres); bu depo beta oldu. Ana sayfa ve Schatzker tip II canlı adreste gerçek tarayıcıda açıldı; internetsiz kullanım yeni adreste doğrulanmadı.
- 2026-12-26: Kullanıcının listeden seçtiği 49 kayıt `KALDIRILAN` ile siteden kalktı (269 → 220 kayıt, metinler `veri/` içinde); seçtiği 51'den Gartland ve Gustilo–Anderson'ı geri istedi. Kaynak listesi sayfaları da kalktı, künyeler kayıt sayfalarında duruyor. Yayında. jsdom ile denendi, gerçek telefonda denenmedi.
- 2026-12-26: Kitaplarla karşılaştırmanın 26 maddesi (kullanıcı: "Hepsini uygula") `claude/anatomi-atlasi` dalında uygulandı: 19 metin düzeltmesi, 6 yeni çocuk sınıflaması, omuz–el bileği arası 37 kas ve pleksustan bileğe sinirler, cerrahi yaklaşımlar, Çocuk bölümü (12–13 ve 6 yaş şematik iskelet, Risser). Yayında (kullanıcı: "Siteye yayımla"). Gerçek tarayıcı ve telefonda denenmedi; jsdom ile 269 kayıt, 582 tip ve 134 yapı sayfası açıldı.
- 2026-12-26: Topliss, Ahlbäck (yeni künye E130) ve Kfuri–Schatzker tip III metni düzeltildi; Kfuri tip III 3B örnekleri A, P ve A+P oldu. Gerçek tarayıcıda denenmedi (ortamda yok); jsdom ile 263 kayıt sayfası, arama ve 3B hesap hatasız. Yayında.
- 2026-12-26: 88 kaydın kaynağı denetlendi; 104 künyeye PubMed bağlantısı ve 58 kayda "Kaynağı doğrulandı" işareti eklendi. Yayında.
- 2026-12-25: Bölgeler 10'dan 21'e ayrıldı ("Kol", "Bacak", "Uyluk" kalktı; Pelvis ve asetabulum ile Proksimal femur ayrı; eski adresler yönlenir), "Taslak" yazıları kaldırıldı. Yayında. 3B komşuluğu bölge adlarından ayrıldı (`SAHNE_B`, `js/veri.js`).
- 2026-12-25: Kitapçık kararları uygulandı: 9 metin düzeltmesi, 3 yeni kayıt (Chauffeur, Die-punch, Torus; 260 → 263), kaynaklarda "null" yazısı düzeltildi. Yayında.
- 2026-12-25: AO adını taşıyan 17 kayıt siteden kaldırıldı (277 → 260 kayıt; sınav 117 → 106 sınıflama). Yayında.
- 2026-12-25: Güncel Word kitapçığı siteyle karşılaştırıldı, karar sayfası hazırlandı. Site dosyası değişmedi.
- 2026-12-25: Kullanıcının ikinci ChatGPT sohbeti (el bileği 3B denemesi) okundu. Kaynağı sitedekiyle aynı (BodyParts3D); üçgen sayısı radius ve ulnada sitede biraz fazla, skafoid ve lunatumda az. Sitede skafoidin birkaç köşesi lunatumun içinde (sağda 7, solda 2; 352'de); düzeltilmedi. Site dosyası değişmedi.
- 2026-12-25: Site incelendi (son sürüm yayında, açılan sayfalarda hata yok). Kullanıcının ChatGPT'de yürüttüğü sınıflama denetiminin paylaşılan özeti okundu (Pauwels'ten AO/OTA 32'ye); ayrıntı özetinde değil, oradaki Word ve JSON dosyalarında. Site dosyası değişmedi.
- 2026-12-24: Denetim düzeltmeleri: savrulan, tutulan ve aşağı çekilince kapanan telefon paneli, basılı düğme görünümü, okunur sayılar ve odak çerçevesi, bozuk bağlantı uyarısı, hızlı açılış (benzetimde yaklaşık 10 → 6 sn). Yayında (PR #5). Gerçek telefonda denenmedi.
- 2026-12-24: Site "apple-design" becerisiyle denetlendi; bulgular PR #5 ile düzeltildi. Site dosyası değişmedi.
- 2026-12-24: Telefonda tek sıra tip düğmeleri ve altında ölçüt, kırığın önünü kapatan kemiklerin silikleşmesi, dış/iç yan düğmeleri, kırığı kapatmayan Sıfırla, eş anlamlı ve yazım yanlışına dayanıklı arama, klavyeyle 3B. Yayında. Gerçek telefonda denenmedi.
- 2026-12-24: Site "impeccable" becerisiyle denetlendi (13/20); bulgular PR #5 ile düzeltildi. Site dosyası değişmedi.
- 2026-12-24: Geliştirme araştırması yapıldı, plan yazıldı (`.claude/plan.md`). Site dosyası değişmedi.
- 2026-12-23: iPhone için 10 maddelik deneme listesi verildi; kullanıcı sorun bildirmedi. Site dosyası değişmedi.
- 2026-12-23: Fare dışarıda bırakılınca kaba kalan kemikler ve kısa yavaşlamadan sonra yükselmeyen çözünürlük düzeltildi. Yayında (PR #4).
- 2026-12-23: Kısaltılmış ve bitişik aramalar, Lauge–Hansen evre adresleri, bağlantı önizlemesi. Yayında. Önizleme gerçek bir mesajlaşma uygulamasında henüz denenmedi.
- 2026-12-23: Telefonda başlığa basılıyken takılan alt panel düzeltildi (`js/arayuz.js`, yeni deneme `panel-birak.js`). Yayında.
- 2026-12-23: Site incelendi, site dosyası değişmedi; canlı sürüm depoyla aynı, denemelerde hata yok (kırma aletleri, resim indirme, Lauge–Hansen denenmedi).
- 2026-12-23: Proje hafızası kuruldu (`.claude/`). Yayında.
- 2026-12-23: Gizli alet çantası: yıldırım ve patlama (`js/alet.js`). Yayında.
- 2026-12-23: Hız, akıcılık ve ekran uyumu: kırık hesabı önceden yapılır, uyarlanır kalite, kaydırılan telefon paneli, dar ekran ve dokunmatik düzeltmeleri. Yayında.
- 2026-12-23: 302 maddenin değerlendirmesi, 12 kesin metin düzeltmesi. Yayında.
- Daha önce: baştan tasarım, yeni kafatası, tipe özgü 3B kırıklar (117 sınıflama, 487 tip), sınav, karşılaştırma, resim indirme, internetsiz kullanım.

## Hafıza: her işin sonunda, kullanıcı söylemeden
Kullanıcı "hafızaya yaz" demek istemiyor; bunu sen yaparsın. Hafıza yalnız `main`deyse yeni sohbet onu görür.
1. Başlarken `git fetch origin main` yap ve en yeni `main` üzerinden çalış; başka bir sohbet arada değişiklik yayımlamış olabilir.
2. İş bitince denemeleri çalıştır, `git diff --stat` ile `veri/` klasörünün istemeden değişmediğini doğrula.
3. "Yapılan işler"in başına bir satır ekle: tarih, ne yapıldı, yayında mı yoksa hangi dalda bekliyor mu. "Bekleyenler", özellik ve dosya listesi değiştiyse onları da düzelt. Yeni kalıcı istek ya da kural "Değişmez kurallar"a girer.
4. Kullanıcı yayına izin verdiyse hafıza işle birlikte gider. İzin beklenirken yalnız `.claude/` değişikliğini `main`e ayrıca gönder; bunun için sorma, kullanıcı baştan istedi. Site dosyaları için izin yine her defasında sorulur.
5. Liste 25 satırı geçince eskileri `.claude/gecmis.md`ye taşı (yalnız gerekince okunur).
