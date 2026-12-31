/* Yaralanma sahneleri: her sahne yara/<ad>.mjs içinde kendi dosyasında durur, burası yalnız toplar (ortak*.mjs yardımcılardır, sahne değil).
   Sahne dosyası üç şey verir:
     sahne(k) → {kemik, kirik, bag, kas, tan}
       kemik: yakın planda görünen bölütler ve üçgen payı (1: atlastaki ayrıntı). kirik: kırık hattının işlenişi. bag: atlasın bağ ızgarası ya da burada kurulan (G).
       tan: ad (yaralanma), etiket, yer, ya (figürün yönü: 90 sağa bakar), hiz (oynatma hızı), kam (kamera), gor (görünürlük), oynat (kırık ve çıkık hareketi); gun, anAd, not ve etiketin t aralığı: .claude/teknik.md. bag içinde G2: dokunun yerinden kaymış biçimi (ek.mor).
     poz(ek, tan) → {a, b?, ya?, n?}: figürün, varsa ikinci figürün ve araçların hareketi (yara-poz.mjs çözer)
     oynat (varsa): tan.oynat ağsız kurulamayan sahnede ayrıca dışa verilir; yoksa duruş çözücü kemiğin kırıkla kaydığını bilmez (yara-poz.mjs uyarır)
     kirik (varsa): {kemik, taraf, kod}. kod atlasın kırık motorunda (js/tip-kirik.js, TKemik) çalışır; sağ taraf içindir, sol kemik kendiliğinden aynalanır; n yönündeki parça ilk adı alır.
   Ölçü: atlasın dinlenme koordinatı, mm. Ara dosyalar GECICI klasöründe, her çalışma kopyasının kendi klasöründe. */
import fs from 'fs'; import os from 'os'; import path from 'path'; import {fileURLToPath,pathToFileURL} from 'url';
const buR=path.dirname(fileURLToPath(import.meta.url)), Y=path.join(buR,'yara');
export const KOK=path.join(buR,'../..'), GECICI=path.join(os.tmpdir(),'gezinti-yara-'+path.basename(path.resolve(KOK))), SAHNE={}, POZ={}, KIRIK={}, OYNAT={};
fs.mkdirSync(GECICI,{recursive:true});
for(const f of fs.readdirSync(Y).sort()) if(f.endsWith('.mjs')&&!f.startsWith('ortak')){ const ad=f.slice(0,-4), m=await import(pathToFileURL(path.join(Y,f)).href); SAHNE[ad]=m.sahne; POZ[ad]=m.poz; if(m.kirik) KIRIK[ad]=m.kirik; if(m.oynat) OYNAT[ad]=m.oynat; }
