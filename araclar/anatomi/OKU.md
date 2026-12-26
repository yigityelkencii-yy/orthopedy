# Kas ve sinir modeli üreticisi
Çıktı: `veri/omuz-anatomi.js` (omuz ve humerus çevresi kasları, brakiyal pleksus).
Kaynak model: Z-Anatomy `Startup.blend` (GitHub, CC BY-SA 4.0). Gerekenler: `bpy`, `numpy`, `scipy`. Bu klasörde sırayla:
1. `python3 cek.py <Startup.blend>`: kemik, kas ve eğrileri atlas konumuna getirip `z.pkl` yazar (`don.npz`: tek benzerlik dönüşümü, ölçek 0,96851).
2. `python3 hepsi.py`: kasları sadeleştirip paketler (`kas.json`). `kas_pisir.py` ile üretilen manşet ve deltoid değişmez.
3. `python3 sinir.py`, sonra `python3 sinir.py L`: sinir yolları. Sağ yol kitaba göre elle yazılıdır; kemik ve kaslardan kaçırılır, sola aynalanıp sol kemiklere oturtulur. Ekrana yazdığı liste, kas ya da kemik içinde kalan noktalardır (sayı, en derin mm).
4. `python3 radial.py yaz` (bir kez), sonra `python3 yaz.py`: depo dosyasını yazar. Açıcı: `js/anatomi-model.js`; paket düzeni değişirse ikisi birlikte değişir.
Modelin kitaba uymayan ve yeniden çizilen yolları: aksiller, median, muskulokutanöz, lateral ve medial pektoral, uzun torasik, bölünmeler ve kordlar.
Metin (origo, insersiyo, innervasyon, seyir, risk) `veri/atlas.js` içindeki `yapilar` ve `yaklasim` bölümlerindedir.

## Önkol (`onkol/`)
Çıktı: `veri/onkol-anatomi.js`. Üst klasördeki araçları kullanır (`ortak.py`); `sinir.py` için üst klasörde `sinir_R.json` ve `sinir_L.json` hazır olmalıdır.
Sıra: `cek.py <Startup.blend>`, `hepsi.py`, `sinir.py`, `sinir.py L`, `lkutanoz.py`, `birlestir.py` (iki dosyanın ek yerini yumuşatır), `yaz.py`, sonra üst klasörde yine `yaz.py`. `kesit.py` denetim içindir: istenen yüksekliklerde kas ve sinirleri kesit olarak çizer (`matplotlib`).
Modelden farklı yapılanlar: arka interosseöz sinir (modelde radiusun içinden geçiyordu; supinator içinden, radius boynunun dışından geçirildi), ulnar ve median sinirin önkola girişi, radial sinirin yüzeyel dalı, arka antebrakiyal kutanöz sinirin çıkışı. EKU'nun ulnar başı modelde ulnanın içinden geçtiği için alınmadı.

## Alt ekstremite (`alt/`)
Çıktı: `veri/kalca-anatomi.js` (kalça ve uyluk kasları, lumbosakral pleksus ve dalları) ve `veri/bacak-anatomi.js` (bacak ve ayak kasları, bacak ve ayak sinirleri). Üst klasördeki araçları kullanır.
Sıra: `cek.py <Startup.blend>`, `sinir.py`, `sinir.py L`, `hepsi.py`, `yaz.py`. `kesit.py cikti.png [x|z] [L] a0 a1 b0 b1 düzey… [sinir_R.json]` kas ve sinirleri kesit olarak çizer; sinir yolları bu kesitlerle kitaba göre denetlendi.
Kemikler tek tek oturtulur, kaslar ve eğriler kemiklerin kaymasını izler (sağda ortanca 1,2 mm, solda 3,9 mm; model iki yanda aynı değil).
Modelden farklı yapılanlar: bütün sinir yolları yeniden yazıldı (siyatik tuber ile trokanter majör arasına, kuadratus femorisin arkasına alındı; obturatorun ön ve arka dalı kas aralarına; yüzeyel peroneal lateral malleolün 12 cm üstünde öne; femoral, obturator ve lateral femoral kutanöz ayrı köklerden; safenin infrapatellar dalı eklem çizgisinin altından öne). Popliteus başlangıcı LKB origosunun ön-distaline kaydırıldı. Modelde yalnız 1. lumbrikal var; 2.–4. ondan türetildi. Vastusların patella altındaki bölümü tendon sayıldı. Modelde olmayan: psoas minör, artikularis genus.

Sıra: `sinir.py`, `sinir.py L`, **`guyon.py`** (ulnar sinirin son bölümünü transvers karpal ligamentin volarına, pisiformun radialine koyar), `yaz.py`. Ardından el sinirleri yeniden üretilir. Denetim: `el/guyondenet.py`.

## El (`el/`)
Çıktı: `veri/el-anatomi.js` (el içi kasları, transvers karpal ligament, el sinirleri). Üst klasördeki araçları ve `onkol/sinir_R.json`, `sinir_L.json` dosyalarını kullanır (dallar önkol sinirlerinin ucundan başlar).
Sıra: `cek.py <Startup.blend>`, `hepsi.py`, `sinir.py`, `sinir.py L`, `yaz.py`. `kesit.py cikti.png düzey… [L] [sinir_R.json]` yatay kesit çizer.
Kemikler tek tek oturtulur (ortanca kayma 1,3 mm). Dijital sinirler modelin eğrileridir, kemik ve tendonlardan kaçırıldı; dorsal olanlar orta falanksta kesildi. Tenar motor dal ve ulnar derin dal kitaba göre yazıldı.
Modelde olmayan ya da farklı yapılanlar: palmaris brevis ve transvers karpal ligament şematik levhadır; 1. ve 2. palmar interosseöz 3.'den türetildi; modeldeki "fleksör pollisis brevis derin başı" FPL'nin radialinde durduğu için yüzeyel başla birleştirildi (kitapta FPL iki başın arasından geçer), gerçek derin baş çizilmedi.

## Boyun, sırt ve gövde duvarı (`omurga/`)
Çıktı: `veri/omurga-anatomi.js` (boyun ve sırt kasları, omurilik, kökler, interkostal, oksipital, frenik, rekürren laringeal sinirler, sempatik zincir) ve `veri/govde-anatomi.js` (karın duvarı, interkostal kaslar, diyafram). Üst klasördeki araçları ve `alt/sinir_R.json` dosyasını kullanır (lomber ve sakral kökler lumbosakral pleksusun başladığı yere iner).
Sıra: `cek.py <Startup.blend>`, `hepsi.py`, `sinir.py`, `sinir.py L`, `yaz.py`. `kesit.py cikti.png y|x yarı_en düzey… [L]` kesit çizer.
Omurlar, kostalar, sternum ve kafa tabanı tek tek oturtulur (ortanca kayma 0,7 mm). Kök düzeyleri foramenlere, interkostal sinirler kosta alt kenarına göre denetlendi.
Birden çok çizgisi olan sinirler (`pc`) tek ağda birleşir. Omurilik orta hattadır, iki yana da aynı yazılır.
Modelden farklı yapılanlar: modeldeki "Spinalis capitis" ağı boyu ve tutunmasıyla semispinalis kapitistir, öyle adlandırıldı. İnternal oblik ile linea arcuatanın altındaki transversus aponevrozunun rektusu örten bölümü alındı. Aponevroz sınırı rektusun dış kenarına göre işaretlendi. Büyük ve üçüncü oksipital, frenik, rekürren laringeal sinir, T12 subkostal, kauda ekuina ve lomber sempatik zincir modelde yoktu ya da eksikti, kitaba göre çizildi. Dural kese, multifidusun sakral bölümü ve en içteki interkostal kaslar çizilmedi.

## Ekstremite damarları (`damar/`)
Çıktı: `veri/ust-damar.js` ve `veri/alt-damar.js` (yollar). Metin `veri/damar-kayit.js` içinde elle yazılıdır (48 kayıt, `dm-` atardamar, `vn-` toplardamar). Çizim, katman ve bakış yönleri `js/damar.js`.
Sıra: `cek.py <Startup.blend>` (modelin damar eğrilerini alıp atlasın kemiklerine oturtur), sonra `hepsi.sh`: `ust.py` ve `alt.py` (sağ taraf), `sol.py` (sola ayna ve sol sinirlere göre kaydırma), `duz.py` (küçük kıvrımları alır, birbirinin devamı olan damarları tek eğri yapar), `yaz.py` (depo dosyaları). Çalışma klasörü `IS` değişkenidir. `kesit.py` kas, kemik, sinir ve damarları kesit olarak çizer.
Yol noktaları elle yazılıdır: modelin eğrisi başlangıçtır, komşuluk kitaba göre düzeltildi (çoğu nokta sinire göre verilir). `gir=` girilmesine izin verilen kaslardır.
Kaslar ince boşluk bırakmadığı için bazı damarlar kas ağına 2–5 mm gömülüdür (femoral ven adduktor magnus ve longusta, popliteal arter soleus başlangıcında, brakiyal arter bisepste). Kalınlıklar yaklaşıktır.
Paket: `komsu` (birbirine bağlanan kayıtlar, sayfada soluk görünür), `damar` [{id, s, ad, a: ilk noktanın akım koordinatı (mm), r:[baş, son yarıçap], p:[farkla 0,1 mm noktalar], bg:[bölge katmanları] ya da bl:[[0–1 son, katmanlar], …]}].
Noktalar akım yönündedir (atardamarda kalpten uca, toplardamarda uçtan kalbe). `a` iki türde de akım yönünde artar ve dallarda süreklidir; ağda `akis` köşe özniteliği olur.
