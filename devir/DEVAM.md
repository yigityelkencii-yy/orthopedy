# Devir raporu: Kırık Sınıflandırma İskeleti

Tarih: 23 Aralık 2026. Canlı site: https://yigityelkencii-yy.github.io/orthopedy/

Bu klasör yalnız `claude/blissful-goodall-tnw5em` dalındadır. Site dosyası değildir; canlıya (`main`) alınmaz.

## Durum
- Bütün yeni özellikler canlıda: `main` = `54451c4`.
- Sınıflama metinleri değişmedi. 302 maddelik öneri listesi kullanıcının kararını bekliyor.
- Onay sayfası (yalnız sahibi görür): https://claude.ai/artifact/DBgoMMj4pzypZUsC1ecr2E . Yedeği `onay-sayfasi/`.

## Kullanıcının koyduğu sınırlar
- "sitenin icindeki ortopedi bilgilerini bozmadan": tıbbi metin ancak kullanıcı o maddeyi onaylarsa değişir.
- Telefonda ana sayfadaki etiketler için "Böyle kalsın" dedi; değiştirmeyin.
- Yanıtlar Türkçe, ayrıntılı, geçerli bilimsel kaynaktan doğrulanmış olmalı. Doğru anatomi çok önemli.
- Canlıya alma her defasında ayrıca sorulur. Son izin yalnız `54451c4` içindi.

## Yapılanlar
1. Arayüz, iskelet ve animasyonlar baştan tasarlandı; kafatası yenilendi.
2. Tipe özgü 3B kırıklar: 117 sınıflama, 487 tip.
3. Her tipe doğrudan adres (`#/kayit/<kayıt>/tip/<tip>`) ve tip araması.
4. Sınav: `#/sinav`.
5. Yan yana karşılaştırma: `#/karsilastir/<kayıt>/<tip>/<tip>`.
6. Resim indirme: PNG; 16:9, 4:3, kare; yeşil, beyaz, saydam zemin.
7. İnternetsiz kullanım ve telefona ekleme.
8. K kaynaklarının 214 künyesi sayfalarda görünüyor.
9. Kod incelemesinde çıkan 7 hata düzeltildi.
10. 96 taslak kayıt iki turda yayınlarla karşılaştırıldı: 699 madde uyumlu, 302 maddede fark, eksik ya da doğrulanamayan bilgi var.

## Kalan işler
1. **Metin kararları (asıl iş).** Kullanıcı onay sayfasında seçip kararlarını sohbete yapıştıracak. 302 madde: 37 yüksek, 137 orta, 128 düşük önemli. 33 maddede seçenek var, 17 maddede ne öneri ne seçenek var (bilgi için).
2. Onaylanan metinleri uygulamak (aşağıdaki yol), denetlemek, canlıya almak için sormak.
3. Metni değişen tiplerin 3B modelini gözden geçirmek. Tanım değişirse model de yanlış kalabilir; özellikle Biyani 2–3, Letenneur II, 43A, 34A2, 34C2, Topliss, Luo, Kfuri III, Myerson B1, Mason–Molloy 2B, triplan.
4. Onaylanan kayıtlarda "Taslak" durumunun kaldırılıp kaldırılmayacağını kullanıcıya sormak.
5. Gerçek telefonda, özellikle iPhone'da deneme: yapılmadı. Ekran okuyucuyla da denenmedi.
6. Bilinen küçük eksik: aramada "lauge per 1" sonuç vermiyor; "lauge per" doğru sonucu buluyor.

## Onaylanan bir maddeyi uygulama
Kararlar `05-8 (Watson SLAC…, Klinik not…): Uygula` biçiminde gelir. İlk iki hane `kanit/gNN.json` dosyası, ikincisi o dosyadaki uyumlu olmayan maddelerin sırasıdır. `E-1` kaynakça maddesi E68'dir.
- "Uygula" = öneri metni. "1. seçenek" = seçenekler listesindeki sıra. "Kalsın" = dokunma.
- Yerini bulmak için:

```bash
python3 -I devir/araclar/bul.py 05-8 11-18
```

- Sitenin okuduğu dosya `veri/siniflamalar.js`. `ek-siniflamalar.js` aynı metinlerin sayfaya yüklenmeyen kaynak kopyasıdır; ikisini birlikte değiştirin. Birkaç metin `veri/atlas.js` ve `js/tip-*.js` içindedir.
- `bul.py` şu maddelerin yerini kendiliğinden bulamıyor, elle bakın: 05-1, 05-4, 06-7, 07-5, 08-12, 11-4, 11-22, 15-11. Dört maddenin sitede karşılığı yok; bunlar ekleme önerisi.
- `oneri` bazen cümlenin yalnız bir parçasıdır. Yapıştırmadan önce bütün cümleyi okuyun ve dil akışını düzeltin.
- Önerinin dayandığı kaynak kayıtta künye olarak yoksa kullanıcıya sorup ekleyin.
- Metin değişince sınav ve karşılaştırma da aynı tablodan okuduğu için onları da açıp bakın.

## Doğrulamanın sınırı
302 maddenin 151'i tam metinden, 53'ü özetten, 81'i ikincil kaynaktan teyitli, 17'si teyit edilemedi. Birçok özgün makalenin tam metni açılmadı; her maddenin `teyit` ve `kaynaklar` alanına bakın. Yayın okumak için `araclar/oku.py` (Europe PMC, PubMed, Crossref).

## Teknik notlar
- Derlemesiz HTML, CSS ve JS. Klasik `<script>` dosyaları tek genel kapsamı paylaşır; yeni ad eklemeden önce çakışma arayın. three.js r128 depoda.
- `main`e gönderilen her şey GitHub Pages'e kendiliğinden çıkar (`.github/workflows/static.yml`, bütün depo yayımlanır). Bu yüzden `devir/` klasörünü `main`e almayın.
- `sw.js`: internetsiz kullanım bozulursa `KAPALI=true` yapıp yayımlayın, dosyayı silmeyin. `js/cevrimdisi.js`, `arayuz.js`ten sonra kalmalı. Sonradan yüklenen dosyalar js içinde tam yolla yazılmalı.
- Telefon koşulu: `(max-width:559px),(max-width:859px) and (min-height:521px)`.

## Denemeler (`devir/araclar/`)
Playwright ve Chromium gerekir. `etk.js`, `tkson.js`, `tkek.js`, `ac.js` için depo kökünde önce sunucu açın:

```bash
python3 -I -m http.server 8766 --bind 127.0.0.1
```

- `etk.js <gezinme|sahne|notlar|lh|webglsiz|hareketsiz>`: etkileşimler. Dar ekranda "önceki konum" zaman aşımı beklenir, düğme orada bilerek gizli.
- `ac.js`: bütün tipler açılıyor mu. "Terrible triad 0/1" bilinen durumdur.
- `tipara.js` arama, `sinavbak.js` sınav, `krsbak.js` karşılaştırma, `gorbak.js` resim, `cev.js` internetsiz kullanım, `canli.js` canlı site, `birlik.sh` ad çakışması.

## Klasör
- `onay-sayfasi/veri.json`: numaralı 302 madde.
- `kanit/g01–g16.json`: uyumlu olanlar dahil bütün maddeler, alıntı ve kaynaklarıyla.
- `araclar/`: yer bulma, yayın okuma, liste kurma ve deneme betikleri.
