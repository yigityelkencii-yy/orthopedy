# Eklem yüzeyi (kıkırdak) sınırları
Çıktı: `veri/eklem-yuzu.js` (iskeletin köşe sırasıyla 0–15 kıkırdak payı). `decode` (`js/sahne.js`) payı köşe renginin mavi kanalından düşer; kemik gölgelendiricisi geri okur (`GOLGE_OKU`, `js/yuzey.js`). Böylece yüzey inceltmede ve kırık parçalarında kendiliğinden taşınır. `veri/iskelet.json` değişirse yeniden üretilmelidir.
Sıra (bu klasörde): `python3 cik.py <Startup.blend>` (Z-Anatomy, CC BY-SA 4.0; `bpy`), `node ham.js`, `python3 esle.py` (kemik kemik hizalama, ~1,5 dk), `python3 duzelt.py`, `python3 yaz.py`. Gerekenler: `numpy`, `scipy`.
`duzelt.py` modelin anatomiye uymayan sınırlarını düzeltir:
- Tibiofibular sindesmoz: inkisura ve fibulada plafondun üstündeki kıkırdak kaldırıldı; lateral malleol yüzü talusa temastan yeniden çizildi (malleoler fossa çıplak).
- Patella: alt uç eklem dışı (Tachdjian: distal kutup eklem dışıdır).
- Distal radioulnar eklem: sigmoid çentik ve ulna başında kıkırdak yüksekliği yaklaşık 8 mm ile sınırlandı.
- Karpal: volar ve dorsal kutuplar çıplak, lunatumun skafoid yüzü eklendi (Netter: skafoidin %80'i kıkırdaklı, bel değil).
- Medial platonun ön bölümü yüzey biçiminden tamamlandı.
Sınırlar yaklaşıktır, ölçü için kullanılmaz. Kaburga uçları alınmadı.
