/* Sınav modunun soru havuzu: burada adı geçen tipler soru olmaz, seçeneklerde de yer almaz; hepsi:true olan sınıflama hiç sorulmaz.
   Sorulma koşulu: tip 3B modelde öbürlerinden ayrılabilmeli, tanımı kaynaklar arasında çelişmemeli, ölçütü görülebilir olmalı.
   Kodlar TIPLER[kayıt].tip anahtarlarıyla birebir aynıdır. */
'use strict';
const SINAV_DIS={
  /* omuz, kol, dirsek */
  'Kuhn akromion kırıkları':{tip:['IB'],neden:'IA ile IB ayrımı travmanın doğrudan olmasına dayanır; ikisi de minimal deplasedir.'},
  'Holstein–Lewis kırığı':{hepsi:true,neden:'Tek tipli kayıt.'},
  'Milch kondil kırıkları (erişkin ve pediatrik)':{hepsi:true,neden:'Tablodaki hat tanımı lateral kondil içindir; medial kondil örneklerinde olukların anlamı tersine döner.'},
  'Schatzker olekranon kırıkları':{tip:['F'],neden:'F bir kaynakta kırıklı çıkık, öbüründe radius başı kırığı eşliği olarak tanımlanır.'},
  'O’Driscoll koronoid kırıkları: morfoloji ve alt tipler':{tip:['1.1','3.2'],neden:'1.1 ile 1.2 arasındaki 2 mm sınırı modelde okunmaz; 3.2 kaynak çalışmada koronoid kırığı sayılmayıp dışlanmıştır.'},
  'Dubberley kapitellum–troklea kırıkları':{tip:['A','B'],neden:'Harfler sayıya eklenen ikinci eksendir; aynı kırık hem sayı hem harf alır.'},
  'Edwards–Jupiter Essex–Lopresti yaralanmaları':{hepsi:true,neden:'El bileği görünümü üç tipte de aynıdır; tip III süreye dayanır.'},
  'Terrible triad':{hepsi:true,neden:'Tek tipli kayıt.'},
  'Rettig–Raskin Galeazzi kırıklı çıkıkları':{hepsi:true,neden:'İki tip yalnız 7,5 cm eşiğiyle ayrılır; modelde ölçek yoktur.'},
  /* el bileği, el */
  'Fernández distal radius kırıkları':{tip:['V'],neden:'V yüksek enerjili karma mekanizmadır; görüntüsü III ile örtüşür.'},
  'Melone distal radius eklem içi kırıkları':{hepsi:true,neden:'Ölçütler stabilite ve redükte edilebilirliktir; I ile II aynı hatlara sahiptir.'},
  'Herbert (Herbert–Fisher) skafoid kırıkları':{tip:['C','D1','D2'],neden:'Gecikmiş kaynama ve kaynamama süreye ve iyileşmeye dayanır.'},
  'Torg beşinci metatars proksimal diyafiz (stres) kırıkları':{hepsi:true,neden:'Tipler skleroz, periost tepkisi ve iyileşme süresiyle ayrılır; 3B modelde okunmaz.'},
  'PIF dorsal kırıklı çıkıkları (Kiefhaber–Stern / Hastings)':{hepsi:true,neden:'Ölçüt eklem yüzü yüzdesi ve redüksiyonun korunduğu fleksiyon açısıdır; durağan modelde okunmaz.'},
  'Doyle mallet parmak sınıflaması':{tip:['IVC'],neden:'IVB’den farkı %50 sınırı ve yaralanma mekanizmasıdır.'},
  'Mayfield progresif perilunar instabilite':{tip:['III'],neden:'II ile III arasındaki fark lunotrikuetral bağ hasarıdır; modelde ayırt edilmez.'},
  'Stener lezyonu (başparmak MKF ulnar kollateral bağ)':{hepsi:true,neden:'Tek tipli kayıt.'},
  'Wehbé–Schneider kemik mallet kırıkları':{tip:['Alt tip A','Alt tip B','Alt tip C'],neden:'Alt tip harfi tip numarasından bağımsız ikinci eksendir; aynı kırık ikisini de alır.'},
  /* omurga */
  'Anderson–D’Alonzo odontoid kırıkları (Grauer tip II alt grupları)':{tip:['IIA (Grauer)','IIB (Grauer)','IIC (Grauer)'],neden:'Grauer alt grupları Tip II’nin içindedir; ikisi birden doğru olur.'},
  'Levine–Edwards C2 travmatik spondilolistezisi (hangman kırığı)':{tip:['Tip IIA'],neden:'Tip II’den ayrımı ve gösterimi tartışmalıdır; uzman görüşü bekliyor.'},
  'Gehweiler atlas (C1) kırıkları ve transvers ligament':{tip:['Tip IV','TAL (Dickman)'],neden:'Tip IV’ün tanımı uzman görüşü bekliyor; Dickman ayrı bir bağ sınıflamasıdır.'},
  'Anderson–Montesano oksipital kondil ve Traynelis atlanto-oksipital dissosiyasyon':{tip:['AM Tip I','AM Tip II','AM Tip III'],neden:'Kayıtta iki ayrı sistem var; yalnız kayma yönü açıkça görülen Traynelis bırakıldı.'},
  'SLIC – Subaksiyel servikal yaralanma sınıflaması ve skoru':{hepsi:true,neden:'Tek satırlı kayıt; skorun öbür bileşenleri görünmez.'},
  'Young Burgess pelvis halkası yaralanmaları':{tip:['APC III','CM'],neden:'APC III’ün II’den farkı posterior bağlardır ve görünümleri çok yakındır; CM’nin belirli bir morfolojisi yoktur.'},
  'Roy-Camille transvers üst sakrum kırıkları (Strange-Vognsen modifikasyonu)':{tip:['Tip 2','Tip 3'],neden:'Kayma yönü kaynaklar arasında farklı yazılır.'},
  'Boyd Griffin trokanterik kırıklar':{tip:['III','IV'],neden:'III ve IV’ün tanımı uzman görüşü bekliyor.'},
  'Seinsheimer subtrokanterik femur kırıkları':{tip:['I'],neden:'2 mm deplasman sınırı okunmaz; görüntüsü IIB ile karışır.'},
  'Fielding subtrokanterik kırıklar':{hepsi:true,neden:'Tip II ve III’ün mesafeleri kaynaklarda farklıdır.'},
  'Winquist–Hansen femur şaft kominüsyonu':{tip:['III'],neden:'II ile III arasındaki %50 korteks teması sınırı gözle güvenle ayrılmaz.'},
  /* diz, tibia, ayak */
  'Bartoníček–Rammelt posterior malleol kırıkları':{tip:['4'],neden:'2 ile 4 arasında yalnız büyüklük farkı vardır ve eşik verilmemiştir.'},
  'Main–Jowett midtarsal (Chopart) yaralanmaları':{tip:['Ezilme (crush)'],neden:'Tabloda değişken patern olarak geçer; belirli bir morfolojisi yoktur.'},
  /* çocuk */
  'Salter Harris':{tip:['V'],neden:'Fizin ezilmesidir; ayrılma ya da kırık hattı görülmez.'},
  'Gartland':{tip:['IIA','IIB','IV'],neden:'IIA ve IIB, II’nin içindedir; IV ameliyatta saptanan çok yönlü instabilitedir.'},
  'Pediatrik lateral kondil: Jakob, Weiss ve Song':{tip:['Weiss I','Weiss II','Weiss III','Song 1–2','Song 3','Song 4–5'],neden:'Kayıtta üç ayrı sistem var; yalnız Jakob bırakıldı.'},
  'Pediatrik radius boynu kırıkları: Judet ve O’Brien':{tip:['Judet I','Judet II','Judet III','Judet IVa','Judet IVb'],neden:'Kayıtta iki ayrı sistem var; Judet IVa/IVb’nin 80° sınırı güç okunduğundan O’Brien bırakıldı.'},
  'Ogden tibial tüberkül avülsiyonu (modifikasyonlarla)':{tip:['V (McKoy–Stanitski)'],neden:'Tip V’in tanımı uzman görüşü bekliyor.'},
  /* protez çevresi */
  'Vancouver periprostetik femur kırıkları (kalça artroplastisi)':{tip:['B2','B3'],neden:'B1’den farkı stemin gevşekliği ve kemik stokudur; modelde güvenle ayrılmaz.'},
  'Lewis Rorabeck ve Su distal femur kırıkları':{tip:['Su I','Su II','Su III'],neden:'Kayıtta iki ayrı sistem var; Su III de tartışmalı olduğundan Lewis–Rorabeck bırakıldı.'},
  'Felix tibial periprostetik kırıklar':{tip:['A','B','C'],neden:'Harfler yer numarasına eklenen ikinci eksendir; C oluşum zamanını bildirir.'},
  'Ortiguera–Berry periprostetik patella kırıkları':{tip:['Tip IIIa','Tip IIIb'],neden:'Kemik stoku ayrımı ve gösterimi uzman görüşü bekliyor.'}
};
