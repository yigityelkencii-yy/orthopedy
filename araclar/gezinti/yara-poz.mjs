/* Yaralanma sahnelerinin hareketleri: node araclar/gezinti/yara-poz.mjs [sahne …] → GECICI/<sahne>.json (sonra yara-ag.mjs).
   Canlandırmadır, ölçülmüş eklem açısı değildir. Mekanizma sahnelerin kaynaklarına göredir (araclar/gezinti/yara/<sahne>.mjs). */
import fs from 'fs'; import path from 'path';
import {E,SM,yaz,yerDenetle,ekOf} from './yara/ortak.mjs'; import {SAHNE,POZ,OYNAT,GECICI} from './yara-sahne.mjs';
const sec=process.argv.slice(2);
for(const ad in POZ){ if(sec.length&&!sec.includes(ad)) continue; console.time(ad); const S=SAHNE[ad], tan=(()=>{ try{ return S({H:{o:[],iz:[]},E,SM,f64:()=>[],KASLAR:[],modelAc:()=>({nv:0,P:[],ten:()=>0})}).tan; }catch(e){ return null; } })(), oy=OYNAT[ad]||tan&&tan.oynat; if(!tan&&!oy) console.log('UYARI',ad+': tanım ağsız kurulamadı, duruş oynat olmadan çözülüyor'); const r=POZ[ad](ekOf(oy),tan); const c={a:yaz(r.a)}; yerDenetle(ad,r.a,ekOf(oy)); if(r.b){ r.b.kare.forEach(k=>k.ya=r.ya||k.ya||0); c.b=yaz(r.b); yerDenetle(ad+' b',r.b); } if(r.n) c.n=yaz(r.n); fs.writeFileSync(path.join(GECICI,ad+'.json'),JSON.stringify(c)); console.timeEnd(ad); }
