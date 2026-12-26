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
