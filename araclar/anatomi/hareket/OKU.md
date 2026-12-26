# Kas hareketi: eksenler, motor, yeni ağ ekleme

Kas sayfasındaki "Kasılınca" bölümü. Kullanıcı eylemi seçer; kemikler eklem ekseninde döner, kas karnı kısalıp kalınlaşır, tendon ve öbür yumuşak dokular izler, antagonistler uzar.

| Dosya | İş |
|---|---|
| `veri/eklem-eksen.js` | Eklem merkezleri ve eksenleri (mm). Elle değiştirilmez, `eksen.py` üretir |
| `js/hareket.js` | Motor: bölütler, yumuşak dokunun dağıtılması, kasın kısalması, geri yükleme |
| `js/hareket-tanim.js` | Bölüt ağacı, eklemler (`JN`), hareketler (`HRK.HAR`), kaslar (`HRK.kas`), kitap sayfaları |
| `js/hareket-arayuz.js` | Bölümün düğmeleri, kaydırma çubuğu, canlandırma saati, kamera |

## Eksenleri yeniden ölçmek
Kemik ağları değişirse: `kemik.py` tarayıcıdan alınan kemik köşelerini `/tmp/kemik.json`'a hazırlar, `eksen.py` küre, silindir ve menteşe uydurup `veri/eklem-eksen.js`'i yazar. Model dik duruyor, x eksi yönü sağ taraf, z artı yönü ön.

## Yeni bir ağın hareket etmesi için
- Yumuşak doku (kas, sinir, damar, bağ): `SOFT` listesinde olmalı, `userData.side` (`R`, `L`, `M`) ve `userData.k` taşımalı, köşeleri öteki ağlarla aynı koordinatta (metre) olmalı. Başka bir şey gerekmez: köşeler en yakın kemiklere göre dağıtılır.
- Kemik: `HRK.bolutOf` adını tanımalı (`KB` tablosu ya da `side`/`label` kuralı).
- `lif` özniteliği varsa (kaslar) tendon payı ondan okunur. `akim` ve `lif` değiştirilmez; yalnız `position` ve `normal` yazılır, dinlenme hali `attribute.asil`'de durur ve kapanınca aynen geri konur.

## Yeni kas
`kas(id, başlangıç bölütleri, sonlanma bölütleri, [[hareket, gevşek açı, kasılı açı, kaynak], …], ek)`. Ek alanlar: `ara` (üstünden geçerken yapıştığı kemik), `birlik` (tek hesaplanacak öbür ağlar), `parca` (hangi parçalar birlikte), `ayri` (küçük ayrı karınlar: interosseözler), `tekduze` (çok parçalı sırt kasları), `sinir` (başlangıç yapışma bölgesinin sınırı), `not`, `yon`, `cer`.

Kitapta yeri olmayan genlikler ekranda "temsilîdir" diye yazılır. Kemiği ayrıca hareket ettirilemeyen kaslarda (diyafram, interkostaller, palmaris brevis gibi) yalnız `not` gösterilir.

## Kısalmanın ölçülmesi
Boy değişimi iki yoldan ölçülür: bükülen yolun uzunluğu ve kaldıraç kolu × dönme. Seçilen kasta hangisi kasılma yönüyle uyuşuyorsa o alınır; ikisi de %6'nın altında kalırsa fark eklenir. Bu yüzden görünen kısalma bir ölçüm değildir ve sayfada böyle yazar.

## Deneme
`/mnt/project-files/anatomi-atlasi/betik/hareket/`: `tum.sh` bütün eylemleri açar, boy oranını yazar ve dinlenmeye tam dönüşü denetler; `galeri.sh` gevşek ve kasılı kareleri yan yana çizer.
