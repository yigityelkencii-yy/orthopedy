# Geliştirme planı (2026-12-24)

Kullanıcının isteğiyle araştırıldı: benzer kaynaklar, sitenin telefon ve masaüstünde denenmesi, hız ölçümü. Kullanıcı hangi işi isterse o yapılır, yayın izni ayrıca sorulur. Biten işi buradan sil.
Yön: 3B modeller sitenin farkı, ama araştırmalarda 3B'nin tek başına yararı karışık; asıl kazanç alıştırma, geri bildirim ve aralıklı tekrardan geliyor. Yeni efekt yerine bunlara ağırlık ver.

## 0. Impeccable denetimi bulguları (2026-12-24, düzeltilmedi; uzman gerekmez)
Puan 13/20: erişilebilirlik 2, hız 2, renk düzeni 3, ekran uyumu 3, bütünlük 3 (her biri 4 üzerinden). Becerinin kendi tarayıcısı çalışmadı (izin yok); ölçümler axe-core ve Playwright ile. Yeni olanlar:
- Bilgisayarda ana sayfadaki kayıt sayıları soluk: karşıtlık 3,06-4,23, gereken 4,5 (`.et i`, `--ortu-soluk`). axe bunu görmez, zemin geçişli olduğu için "belirsiz" der.
- Klavye odak halkası (`#a98bf0`, `:focus-visible`) beyazda 2,75, sahnede 1,8-2,5; gereken 3. Açık ve koyu zemine ayrı renk.
- Bozuk `#/kayit/…` adresi uyarısız ana sayfayı açıyor (`uygula`, `js/arayuz.js`).
- Yazılar iki kat büyütülünce telefonda site adı kesiliyor, "Sıfırla" ve "Sol" ekran dışına taşıyor.
- Yüksek karşıtlık modunda seçili tip ve Sağ/Sol ayırt edilmiyor (`[aria-pressed=true]`, `forced-colors` kuralı yok).
- Lauge–Hansen sayfasının sekme başlığı yok; ana sayfada `h1` yok; yol bağlantıları 22 px (telefonda en az 24).
Önceden bilinip yeniden görülenler: tip düğmeleri, odak kaybı ve 3B'nin klavyeyle dönmemesi (1. işte düzeltildi), açılış süresi (2. maddede).

### Apple tasarım denetimi (2026-12-24, düzeltilmedi; uzman gerekmez)
Yeni bulgular; benzetilmiş dokunuşla ölçüldü, `claude/brave-thompson-43m2v5` dalında da duruyor. Yerleri: `panelGec`, `cekBirak`, `pointermove` (`js/arayuz.js`).
- Panel hızı dikkate almıyor: 24 px'i geçmeyen hızlı savurma geri dönüyor, uzun ama yavaş 30 px sürükleme boy değiştiriyor.
- Panel hareket ederken tutulunca durmuyor; 8 px oynatınca 19 px sıçrıyor (hedef konumdan başlıyor, görünen yerden değil).
- Yarım panel 300 px aşağı çekilse de kapanmıyor, geri dönüyor; sınırlarda direnç yok, sert duruyor.
- Hiçbir düğmede basılı görünüm yok (`:active` kuralı sıfır).
- Hareket azaltma açıkken panel yumuşak solma yerine birden beliriyor.
Uygulanmaması önerilen: yarı saydam çubuklar (karşıtlığı düşürür), sistem yazı tipi (kimliği bozar).

## 1. Telefonda okuma, temiz 3B görünüş, arama: YAPILDI (2026-12-24), yayın izni bekliyor
`claude/brave-thompson-43m2v5` dalında. Yayına alınınca bu bölümü sil. Uzmana gösterilecek tek şey: arama eş anlamlıları (`ARA_ES`, `js/veri.js`; yalnız aramada kullanılır, ekranda yazmaz).

## 2. Hızlı açılış ve sağlamlık (uzman gerekmez)
- Yavaş telefon benzetiminde model 6,8 → 3,1 sn (denendi). İki parça: iskelet dosyasını sırayı bozmadan sıkıştırmak (gzip 2570 → 1392 KB) ve ana sayfada gizli olan bağ/kas/kıkırdağı (`buildKnee`, yaklaşık 2,5 sn) sonra kurmak. Örnek: `ornekler/iskelet-sikistir.js`, `ornekler/hizli-acilis.patch` (ölçüm satırları `__m` atılacak; yollar deneme klasörüne göre). Şekiller bire bir aynı çıktı (306 ağ, 2299 parça).
- Tuzak: köşe sırasını değiştiren sıkıştırma (meshopt reorder) bağları 3 mm'ye kadar kaydırır, kırıkları değiştirir; kullanma. Dosya adı `.json` olmalı (`sw.js` bulsun). `araclar/*.py` `iskelet.js` okur, kaynağı sakla. Doğrudan Lauge–Hansen adreslerini dene.
- Not sessizce kaybolabiliyor: yazma başarısız olsa da kaydedilmiş görünür (`store.put`, `js/veri.js`). Uyarı ver, `navigator.storage.persist()` iste, yedeği dosya olarak indir.
- Protez tiplerinde bellek 635 MB'ye çıkıyor (`TKemik.onbellek`, `js/tip-kirik.js`); son 1-2 kaydı tut.
- iPhone: ses `interrupted` durumundan dönmüyor (`audioReady`); not alanı 15 px, yedek kutusu 13 px (Safari 16 px altında yakınlaşır).
- Yayından önce otomatik deneme (GitHub Actions). Önce: denemeler hata bulunca sıfırdan farklı kodla çıkmalı. `iz.js` ağ inceltmesi bitmeden ölçüyor olabilir (`sonHareket=-1e9` gerekli), 3B işlerinden önce düzelt.

## 3. Çalışma düzeni (uzman gerekmez; yalnız var olan metin kullanılır)
- Şu an yalnız bölge başına son 50 doğru/yanlış saklanıyor; sayfa yenilenince süren sınav ve yanlış listesi gidiyor (`js/sinav.js`).
- Tip başına kayıt, kalıcı "Yanlışlarım", yarım sınavı sürdürme, "Bugün tekrar et" (aralıklı tekrar; yalnız zorları sorma), bölge ilerlemesi; hepsi yedeğe girsin.
- Kemik, bölge ya da kayıttan sınav başlatma; metinden tipe ve tipten metne sorular; a-e seçmeli ve UEGS gibi doğru/yanlış/bilmiyorum biçimi.
- Hata: çok bölgeli AO/OTA kayıtları yalnız femurda çizilip bütün bölgelerin puanını etkiliyor.

## 4. Röntgen görünümü (uzman görünüşe bakmalı)
Var olan modellerden ön-arka ve yan röntgen benzeri görüntü; çalıştığı denendi (`ornekler/rontgen.js`: Garden III, Gartland–Werley II, Schatzker II). Yan görünüşte yalnız ilgili kemikler, Schatzker II'deki küçük izler, gerçek telefonda deneme. "Temsilî, gerçek röntgen değildir" yazmalı.

## 5. Eksik 3B: göğüs-bel omurgası (uzman şekilleri onaylamalı)
Torakal ve lomber kırıklarda yalnız TLICS'in dört morfolojisi 3B; AO Spine torakolomber, Denis, Magerl ve OF'de yok. Sonra Ada–Miller, Allen–Ferguson, akromiyoklaviküler çıkık (Allman/Rockwood kaydını önce kontrol et).

## 6. Bulunabilirlik ve öğretmen araçları
Google bütün siteyi tek sayfa görüyor; yayın sırasında her kayda düz sayfa ve site haritası üretilebilir (metin aynen; 97 taslak ve 148 yalnız liste kaydı kullanıcı onaylamadan dizine girmesin; Search Console kullanıcının hesabını ister). Karşılaştırmayı resim olarak indirme, tam ekran sunum, her kayıtta paylaşma düğmesi. Menüdeki "İçerik durumu ve iş kuyruğu" herkese görünüyor.

## Uzmanla birlikte (içerik gerekir, kendiliğinden yapma)
- "Hangi tip?" soru soru yönlendirme: asetabulum ve omurga için küçük çalışmalarda isabeti artırdı (PMID 30229234, 32875857). 3-5 sınıflamayla başla.
- Gerçek röntgenle alıştırma: en güçlü kanıt burada (PMID 41484022, 21512374). Kullanılabilir küme: GRAZPEDWRI-DX, çocuk el bileği, CC BY 4.0 (PMC9122976); etiketleri uzman denetlemeli. MURA ve Radiopaedia görsellerini alma.
- Sınıflamanın güvenilirliği notu; her kayıtta inceleyen uzman, tarih, hata bildir.
- AO çizimleri ve Orthobullets metni izinsiz kullanılamaz; kendi modelimiz ve kendi sözümüz.
- Benzeri: Fracture 3D (İngilizce/Almanca uygulama, son güncellemesi 2018 görünüyor). "Dünyada tek" deme.

## Gereksiz bulunanlar
three.js sürüm yükseltme (büyük, riskli, kazancı az), ek gölge efekti.
