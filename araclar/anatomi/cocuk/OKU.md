# Çocuk iskeleti üreticisi (12–13 yaş, şematik)
Çıktı: `veri/cocuk-iskelet.js`. Açan: `js/cocuk.js`. Kaynak ağ sitedeki erişkin iskelettir (BodyParts3D); yeni model indirilmez.
1. `python3 cocuk.py`: `KES` tablosundaki plak yerlerine göre kemikleri keser (`kes.py`), kesitleri kapatır, `parca.pkl` yazar.
2. `python3 yaz.py`: keskin kenarları ayırır, gölgeyi erişkin iskeletten alır, depo dosyasını yazar.
Parça alanları: `t` kemik, epifiz, fiz, risser; `kod` plak adı (`veri/atlas.js` `cocuk.kapanis` ile eşleşir); `k` sitedeki kemik kimliği; `r` yerine geçtiği erişkin parçalar. Paket sonunda köşe başına 4 bit gölge, iliak krestte ayrıca 0–255 krest konumu (0 SİAS, 255 SİPS) vardır.
Boy, oran ve açılar erişkininkidir. Plakların yeri ve kalınlığı şematiktir; ölçüm için kullanılmaz.
