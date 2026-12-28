/* İçerik katmanı: kitapçık eşitleme, bölge–kayıt eşlemesi, arama dizini. Tıbbi metin veri/ klasöründedir. */
'use strict';
const CLS=window.SINIFLAMALAR;
const REGIONS = [
 ['Üst ekstremite', [
  ['klavikula','Klavikula','Clavicula'],
  ['skapula','Skapula ve glenoid','Scapula'],
  ['proksimal-humerus','Proksimal humerus','Caput et collum humeri'],
  ['humerus-saft','Humerus şaftı','Corpus humeri'],
  ['distal-humerus','Distal humerus','Condylus humeri'],
  ['radius-basi','Radius başı ve boynu','Caput et collum radii'],
  ['olekranon','Proksimal ulna','Olecranon, processus coronoideus'],
  ['radius-saft','Radius şaftı','Corpus radii'],
  ['ulna-saft','Ulna şaftı','Corpus ulnae'],
  ['distal-radius','Distal radius','Extremitas distalis radii'],
  ['distal-ulna','Distal ulna','Caput ulnae'],
  ['skafoid','Skafoid','Os scaphoideum'],
  ['karpal','Diğer karpal kemikler','Ossa carpi'],
  ['metakarp','Metakarplar','Ossa metacarpi'],
  ['el-falanks','El falanksları','Phalanges manus']]],
 ['Pelvis ve kalça', [
  ['pelvis','Pelvik halka','Os coxae'],
  ['sakrum','Sakrum','Os sacrum'],
  ['asetabulum','Asetabulum','Acetabulum'],
  ['femur-basi','Femur başı','Caput femoris'],
  ['femur-boynu','Femur boynu','Collum femoris'],
  ['intertrokanterik','İntertrokanterik bölge','Regio intertrochanterica'],
  ['subtrokanterik','Subtrokanterik bölge','Regio subtrochanterica']]],
 ['Alt ekstremite', [
  ['femur-saft','Femur şaftı','Corpus femoris'],
  ['distal-femur','Distal femur','Condyli femoris'],
  ['patella','Patella','Patella'],
  ['tibia-plato','Tibia plato','Condyli tibiae'],
  ['tibia-saft','Tibia şaftı','Corpus tibiae'],
  ['distal-tibia','Distal tibia (pilon)','Extremitas distalis tibiae'],
  ['fibula','Fibula','Fibula'],
  ['malleol','Ayak bileği (malleoller)','Malleolus medialis et lateralis'],
  ['talus','Talus','Talus'],
  ['kalkaneus','Kalkaneus','Calcaneus'],
  ['orta-ayak','Orta ayak','Os naviculare, cuboideum, ossa cuneiformia'],
  ['metatars','Metatarslar','Ossa metatarsi'],
  ['ayak-falanks','Ayak falanksları','Phalanges pedis']]],
 ['Omurga', [
  ['ust-servikal','Üst servikal (C1–C2)','Atlas, axis'],
  ['subaksiyel-servikal','Subaksiyel servikal (C3–C7)','Vertebrae cervicales III–VII'],
  ['torakal','Torakal omurga (T1–T12)','Vertebrae thoracicae'],
  ['lomber','Lomber omurga (L1–L5)','Vertebrae lumbales']]],
 ['Genel', [
  ['genel','Bölgeye özgü olmayanlar','Genel travma, skorlar, kaynaklar']]]
];
const RINFO = {}; REGIONS.forEach(g=>g[1].forEach(r=>RINFO[r[0]]={name:r[1],lat:r[2]}));
const SIDE = {R:'Sağ',L:'Sol',M:'Orta hat'};
const $ = id=>document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- storage (IndexedDB, falls back to memory) ---------- */
const store = (()=>{
  let db=null, mem=new Map();
  const open = new Promise(res=>{
    try{
      const rq=indexedDB.open('kirik-siniflandirma',1);
      rq.onupgradeneeded=()=>rq.result.createObjectStore('s',{keyPath:'id'});
      rq.onsuccess=()=>{db=rq.result;res()}; rq.onerror=()=>res(); rq.onblocked=()=>res();
    }catch(e){res()}
  });
  /* {ok, sonuc}: ok yalnız işlem bitince true olur (kota aşılırsa istek değil, işlem düşer) */
  const tx=(mode,fn)=>new Promise(res=>{
    if(!db) return res({ok:false});
    try{const t=db.transaction('s',mode), r=fn(t.objectStore('s')); t.oncomplete=()=>res({ok:true,sonuc:r&&r.result}); t.onerror=t.onabort=()=>res({ok:false});}catch(e){res({ok:false})}
  });
  /* yazmanın sonucu: 'kalici' tarayıcıya yazıldı; 'bellek' tarayıcı saklamaya izin vermiyor, yalnız sayfa açıkken durur; 'hata' depo var ama yazılamadı (ör. dolu), depodaki eski hâl olduğu gibi durur */
  const yazildi=async is=>{await open; return db?(await tx('readwrite',is)).ok?'kalici':'hata':'bellek'};
  return {
    async all(){await open; return db?(await tx('readonly',s=>s.getAll())).sonuc||[]:[...mem.values()]},
    async put(o){const r=await yazildi(s=>s.put(o)); if(r==='bellek') mem.set(o.id,o); return r},
    async del(id){mem.delete(id); return yazildi(s=>s.delete(id))},
    persistent(){return !!db}
  };
})();
let depoHazir=false, ITEMS=[];   // user entries {id, region, title, body, img, t}

const A=window.ATLAS;
const norm=s=>String(s||'').toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]/g,'');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SID=Object.fromEntries(A.yapilar.map(s=>[s.id,s]));
const REC=A.kayitlar;

/* ---------------- 1. kitapçık eşitleme ve durum etiketleri ---------------- */
const STAT={kitapGuncel:0,kitapYeni:0,gizli:0};
const _tx=document.createElement('div'); const txtOf=h=>{ _tx.innerHTML=h||''; return _tx.textContent.replace(/\s+/g,' ').trim(); };
CLS.e.forEach(e=>{ if(e.sec!=='Liste'&&!e.n) e.kit=1; });
const idxByTitle={}; CLS.e.forEach((e,i)=>{ (idxByTitle[norm(e.t)]=idxByTitle[norm(e.t)]||[]).push(i); });
A.kitap.forEach(k=>{
  const hits=(idxByTitle[norm(k.t)]||[]).filter(i=>CLS.e[i].kit);
  if(hits.length){ hits.forEach(i=>{ if(txtOf(CLS.e[i].html)!==txtOf(k.html)){ CLS.e[i].html=k.html; CLS.e[i].guncel=A.surum; STAT.kitapGuncel++; } }); }
  else if(k.regions){
    const i=CLS.e.length; CLS.e.push({t:k.t,sec:k.h1.replace(/^\d+\s*/,''),html:k.html,kit:1,yeni:A.surum});
    (idxByTitle[norm(k.t)]=idxByTitle[norm(k.t)]||[]).push(i);
    k.regions.forEach(r=>{ (CLS.m[r]=CLS.m[r]||[]).push(i); }); STAT.kitapYeni++;
  }
});
Object.keys(A.yerine).forEach(t=>{
  (idxByTitle[norm(t)]||[]).filter(i=>CLS.e[i].n).forEach(i=>{
    CLS.e[i].gizli=A.yerine[t];
    Object.keys(CLS.m).forEach(r=>{ const a=CLS.m[r], j=a.indexOf(i); if(j>=0){ a.splice(j,1); } });
    STAT.gizli++;
  });
});
function durumOf(e){
  if(e.kit) return e.yeni?['kitapçık · yeni bölüm','ok']:['kitapçık','ok'];
  if(e.d) return ['kaynağı doğrulandı','ok']; // n + d: künye ve tip tanımları kaynakta teyit edildi (d = tarih)
  if(e.n) return ['taslak · kaynak doğrulaması bekliyor','warn'];
  if(e.sec==='Liste'){ if(e.lezyon) return ['lezyon adı · sınıflama değil','info']; const L=String(e.html||'').replace(/<[^>]+>/g,'').trim().length; return L>160?['liste · kısa özet','warn']:['yalnız ad · içerik bekliyor','bad']; }
  return ['',''];
}

/* ---------------- 2. bölgeler: diz yumuşak doku ---------------- */
{ const gr=[]; A.yapilar.forEach(s=>{ let g=gr.find(x=>x[0]===s.grup); if(!g){ g=[s.grup,[]]; gr.push(g); } g[1].push([s.id,s.name_tr,s.name_original]); });
  gr.forEach(g=>REGIONS.splice(REGIONS.length-1,0,g)); }
A.yapilar.forEach(s=>RINFO[s.id]={name:s.name_tr,lat:s.name_original+' · şematik geometri'});
Object.entries(A.kitap_bag).forEach(([sid,titles])=>titles.forEach(t=>{
  const hit=(idxByTitle[norm(t)]||[]).filter(i=>!CLS.e[i].gizli)[0];
  if(hit!=null){ const a=(CLS.m[sid]=CLS.m[sid]||[]); if(!a.includes(hit)) a.push(hit); }
}));
const STATUS_CLS=s=>/tamamlandı/.test(s)?'ok':/kısmi|bekliyor|şematik/.test(s)?'warn':'info';
const recsFor=k=>REC.filter(r=>r.structure_ids.includes(k)||(r.related_regions||[]).includes(k));
/* Liste kayıtlarını hedef kayıtlara bağla (mükerrerlik), lezyon adlarını etiketle */
const LMAP={unresolved:[],done:0};
CLS.e.forEach((e,i)=>{
  if(e.sec!=='Liste') return;
  if(A.lezyon[e.t]){ e.lezyon=A.lezyon[e.t]; return; }
  const tg=A.liste_map[e.t]; if(!tg) return;
  const regs=Object.keys(CLS.m).filter(r=>CLS.m[r].includes(i));
  if(tg.startsWith('R-')){
    const r=REC.find(x=>x.id===tg); if(!r){ LMAP.unresolved.push(e.t+' → '+tg); return; }
    r.related_regions=r.related_regions||[]; if(!r.bolge_kilit) regs.forEach(g=>{ if(!r.structure_ids.includes(g)&&!r.related_regions.includes(g)) r.related_regions.push(g); });
    (r.liste_adlari=r.liste_adlari||[]).push(e.t);
  } else {
    const j=(idxByTitle[norm(tg)]||[]).filter(x=>!CLS.e[x].gizli&&CLS.e[x].sec!=='Liste')[0];
    if(j==null){ LMAP.unresolved.push(e.t+' → '+tg); return; }
    regs.forEach(g=>{ if(!CLS.m[g].includes(j)) CLS.m[g].push(j); });
    (CLS.e[j].esad=CLS.e[j].esad||[]).push(e.t);
  }
  regs.forEach(g=>{ const a=CLS.m[g], x=a.indexOf(i); if(x>=0) a.splice(x,1); });
  e.eslendi=tg; if(A.duzeltme[e.t]) e.duzeltme=A.duzeltme[e.t]; LMAP.done++;
});

/* ---- siteden kaldırılan kayıtlar (kullanıcı isteği, 25 Aralık 2026): AO adını taşıyan sınıflamalar ----
   Metinleri veri/ içinde durur, çünkü kayıt adresleri ve bölge eşlemesi sıra numarasına bağlıdır. Buradaki başlık sayfalarda, aramada,
   sınavda ve karşılaştırmada çıkmaz; satırı silmek kaydı geri getirir. Liste eşlemesinden sonra çalışmalıdır. */
const KALDIRILAN=new Set([
  'AO/OTA skapula kırıkları (14)',
  'AO/OTA diyafiz kırıkları – ortak kodlama (12, 22, 32, 42)',
  'AO/OTA eklem ucu kırıkları – ortak mantık (13, 33, 41, 43)',
  'AO/OTA 13B3: distal humerus koronal kısmi eklem içi kırıklar',
  'Distal radius AO/OTA: sürüm ayrımı ve modifiye AO kaydı',
  'AO sürümleri: karşılaştırma ve kullanım sınırları',
  'AO/OTA: güvenilirlik kanıtı ve sürüme aktarım sınırı',
  'AO/OTA proksimal femur (31A trokanterik, 31B boyun) – 2018',
  'AO/OTA patella kırıkları (34)',
  'AO/OTA distal tibia 43: ana tipler ve morfolojik gruplar',
  'AO/OTA malleol kırıkları (44) – 2018',
  'OTA açık kırık sınıflaması (OTA-OFC, 2010)',
  'AOSpine sakral yaralanma sınıflaması',
  'AO Spine subaksiyel servikal sınıflama (faset ve modifikatörlerle)',
  'AO Spine–DGOU osteoporotik kırık (OF) sınıflaması',
  'AO Spine torakolomber yaralanma sınıflaması (2013) ve TL AOSIS',
  'AO Magerl torakolomber sınıflaması (1994, tarihsel)',
  /* kullanıcının listeden seçtikleri, 26 Aralık 2026 (49 kayıt). Kaynak listeleri dizinden kalkar; künyeleri js/kaynaklar.js okur */
  'Goss süperior omuz süspansuar kompleksi (SSSC) – çift yaralanma / yüzen omuz',
  'Miller',
  'Modifiye Neer Craig distal klavikula kırıkları',
  'Patte modifikasyonları ve yeni kanıtlar',
  'Robinson güvenilirlik notu',
  'Yeni distal klavikula önerisi',
  'Boileau proksimal humerus kırık sekelleri',
  'UCS – Birleşik periprostetik kırık sınıflaması',
  'Neer–Horwitz pediatrik proksimal humerus fizis kırıkları',
  'Koronoid için güncel yayın izleme notu',
  'O’Driscoll: güvenilirlik ve klinik kanıt',
  'Biyani distal ulna kırıkları (distal radius kırığına eşlik eden)',
  'Frykman: güvenilirlik ve kaynak sınırı',
  'Geissler artroskopik interkarpal bağ derecelendirmesi',
  'Hauck ulnar stiloid kaynamaması',
  'IDEAL distal radius sınıflaması',
  'Watson SLAC ve SNAC el bileği',
  'Ranawat nörolojik sınıflaması (romatoid servikal omurga)',
  'ARCO 2019 revize femur başı osteonekrozu evrelemesi',
  'ARCO 2021 erken evre osteonekroz sınıflaması',
  'JIC 2001 revizyonu: femur başı osteonekrozunda yerleşim tipleri',
  'Aitken proksimal femoral fokal eksiklik sınıflaması',
  'Billing: güvenilirlik ve sürüm kontrolü',
  'Calcar femorale: güvenilirlik ve kanıt sınırı',
  'Catterall güvenilirlik ve tamamlanma sınırı',
  'Herring güvenilirliği ve modifikasyon kontrolü',
  'Loder: tanısal doğruluk ve mekanik stabilite sınırı',
  'Mose: prognostik kanıt ve kayıt standardı',
  'Salter Thompson güvenilirlik ve kaynak sınırları',
  'Salter Thompson Perthes sınıflaması',
  'Southwick: eşik sürümleri ve güvenilirlik',
  'Stulberg güvenilirlik ve güncel izlem',
  'Waldenström klinik kullanım ve güvenilirlik',
  'Waldenström ve Joseph modifiye Perthes evrelemesi',
  'MESS – Mangled Extremity Severity Score',
  'Letts–Vincent pediatrik yüzen diz sınıflaması',
  'DiGioia Rubash ve Chen distal femur kırıkları',
  'Neer distal femur için tarihsel sınıflama',
  'Ottawa diz kuralı',
  'Kfuri–Schatzker revize tibia plato sınıflaması (2018)',
  'Saupe bipartit patella sınıflaması',
  'Thaunat ramp lezyonu sınıflaması',
  'AITFL avulsiyon kırığı tipleri (Park; modifiye Wagstaffe)',
  'Lauge Hansen',
  'Berndt–Harty talus osteokondral lezyonları',
  'Essex–Lopresti kalkaneus kırıkları',
  'Eklenen sınıflamalar: kaynaklar (E numaraları)',
  'Kaynaklar (K numaraları)',
  'Sık karıştırılan isimler'
].map(norm));
Object.keys(CLS.m).forEach(k=>{ CLS.m[k]=CLS.m[k].filter(i=>!KALDIRILAN.has(norm(CLS.e[i].t))); });
for(let i=REC.length;i--;) if(KALDIRILAN.has(norm(REC[i].name_tr))) REC.splice(i,1);

/* ---- ilişki türleri ---- */
const anc=k=>{ const a=[]; let s=SID[k]; while(s&&s.ust){ a.push(s.ust); s=SID[s.ust]; } return a; };
const desc=k=>A.yapilar.filter(s=>anc(s.id).includes(k)).map(s=>s.id);
const REL={dogrudan:'Doğrudan bu yapıyı sınıflandıran sistemler',eklem:'İlgili eklem veya bölgeye ait sistemler',komsu:'Komşu yumuşak doku sistemleri'};
function relRec(r,k){ if(r.iliski&&r.iliski[k]) return r.iliski[k]; if(r.structure_ids.includes(k)) return 'dogrudan';
  if(!SID[k]&&r.structure_ids.length&&r.structure_ids.every(x=>SID[x])) return 'komsu'; return 'dogrudan'; }
function relEnt(e,k){ const o=(A.iliski_e||{})[e.title]; return o&&o[k]||'dogrudan'; }
const unitOf=id=>{ const a=anc(id); const top=a.find(x=>SID[x]&&SID[x].katman==='kompleks'); if(!top) return id; const chain=[id,...a]; const i=chain.indexOf(top); return chain[Math.max(0,i-1)]; };
function softRecs(k){ const fam=new Set([k,...anc(k),...desc(k)]); return REC.filter(r=>r.structure_ids.some(x=>fam.has(x))); }
function recsFor2(k){ return SID[k]?softRecs(k):REC.filter(r=>r.structure_ids.includes(k)||(r.related_regions||[]).includes(k)); }

/* ---- otomatik kontrol ---- */
/* modele bağlı eşlemeler yalnız model tam hazırken sınanır; değilse sonuçta issues.model='dogrulanamadi' yazar, öbür denetimler sürer */
function validate(){
  const issues=[], model=modelHal==='hazir'&&!yumusakSuren; issues.model=model?'dogrulandi':'dogrulanamadi';
  REC.forEach(r=>{
    ['id','name_tr','name_original','record_type','anatomical_region','population','original_version','summary','sources','last_verified','content_status','visualization_status'].forEach(f=>{ if(!r[f]||(Array.isArray(r[f])&&!r[f].length)) issues.push(r.id+': boş alan '+f); });
    if(!r.types||!r.types.length) issues.push(r.id+': tip tablosu boş');
    if(!r.structure_ids.length&&!(r.related_regions||[]).length) issues.push(r.id+': yapı veya bölge bağlantısı yok');
    r.structure_ids.forEach(s=>{ if(!SID[s]) issues.push(r.id+': tanımsız yapı '+s); else if(model&&!(byRegion[s]||[]).length) issues.push(r.id+': 3B nesnesi yok '+s); });
    (r.related_regions||[]).forEach(g=>{ if(!RINFO[g]) issues.push(r.id+': tanımsız bölge '+g); });
    r.sources.forEach(s=>{ if(!A.kaynaklar[s]) issues.push(r.id+': tanımsız kaynak '+s); });
    (r.types||[]).forEach(t=>{ if(!t.criteria) issues.push(r.id+'/'+t.code+': ölçüt boş'); if(!t.source_ids||!t.source_ids.length) issues.push(r.id+'/'+t.code+': kaynak bağlantısı yok');
      (t.source_ids||[]).forEach(s=>{ if(!A.kaynaklar[s]) issues.push(r.id+'/'+t.code+': tanımsız kaynak '+s); });
      if(t.scene&&t.scene.structure&&!SID[t.scene.structure]) issues.push(r.id+'/'+t.code+': sahne yapısı tanımsız'); });
  });
  Object.entries(A.kaynaklar).forEach(([id,S])=>{ if(!S.url&&!S.doi&&!S.pmid&&S.isbn===undefined) issues.push(id+': bağlantı/DOI/PMID yok'); if(!S.erisim) issues.push(id+': erişim düzeyi yok'); });
  Object.entries(CLS.m).forEach(([k,a])=>{ if(!RINFO[k]) issues.push('Bölge eşlemesi tanımsız: '+k); a.forEach(i=>{ if(!CLS.e[i]) issues.push(k+': geçersiz kayıt indeksi '+i); }); });
  Object.entries(A.kitap_bag).forEach(([k,ts])=>ts.forEach(t=>{ if(!(idxByTitle[norm(t)]||[]).length) issues.push('Kitapçık bağlantısı bulunamadı: '+t); }));
  LMAP.unresolved.forEach(x=>issues.push('Liste eşlemesi çözülemedi: '+x));
  return issues;
}

/* ---------- bölge haritası: hekimin aradığı eklem/segment sırası (adlar kullanıcı kararı; “kol” sözcüğü kullanılmaz) ---------- */
const BOLGELER=[
 {id:'omuz',ad:'Omuz',k:['klavikula','skapula'],yum:'omuz',ekYum:['ks-biseps-uzun','ks-biseps-kisa','ks-triseps-uzun'],kol:'sol',capa:'klavikula'},
 {id:'proksimal-humerus',ad:'Proksimal humerus',k:['proksimal-humerus'],kol:'sol',capa:'proksimal-humerus'},
 {id:'humerus-saft',ad:'Humerus şaftı',k:['humerus-saft'],yum:'humerus',ekYum:['ks-korakobrakialis','omz-deltoid','sn-radial','sn-muskulokutanoz','sn-medianus','sn-ulnaris','sn-brakiyal-medial','sn-antebrakiyal-medial'],kol:'sol',capa:'humerus-saft'},
 {id:'distal-humerus',ad:'Distal humerus',k:['distal-humerus'],kol:'sol',capa:'distal-humerus'},
 {id:'dirsek',ad:'Dirsek',k:['radius-basi','olekranon'],mod:['onkol','humerus'],ekYum:['ks-brakialis','ks-biseps-uzun','ks-biseps-kisa','ks-triseps-uzun','ks-triseps-lateral','ks-triseps-medial','ks-ankoneus','ks-supinator','ks-pronator-teres','ks-brakioradialis','ks-ekrl','ks-ekrb','ks-edk','ks-eku','ks-fkr','ks-palmaris-longus','ks-fku','ks-fds','sn-medianus','sn-ulnaris','sn-radial','sn-ain','sn-pin','sn-muskulokutanoz','sn-antebrakiyal-medial'],kol:'sol',capa:'radius-basi'},
 {id:'onkol',ad:'Önkol',k:['radius-saft','ulna-saft'],yum:'onkol',ekYum:['sn-medianus','sn-ulnaris','sn-radial','sn-muskulokutanoz','sn-antebrakiyal-medial'],kol:'sol',capa:'radius-saft'},
 {id:'el-bilegi',ad:'El bileği',k:['distal-radius','distal-ulna','skafoid','karpal'],mod:['onkol','el'],ekYum:['el-tkl','ks-fkr','ks-palmaris-longus','ks-fku','ks-fds','ks-fdp','ks-fpl','ks-pronator-kuadratus','ks-brakioradialis','ks-ekrl','ks-ekrb','ks-eku','ks-edk','ks-edm','ks-apl','ks-epb','ks-epl','ks-ei','sn-medianus','sn-ulnaris','sn-radial','sn-ain','sn-pin','sn-rekurren','sn-ulnar-derin','sn-dijital-dorsal'],kol:'sol',capa:'distal-radius'},
 {id:'metakarp',ad:'Metakarplar',k:['metakarp'],yum:'el',mod:['el','onkol'],ekYum:['ks-fds','ks-fdp','ks-fpl','ks-edk','ks-ei','ks-edm','ks-apl','ks-epb','ks-epl','sn-medianus','sn-ulnaris','sn-radial'],kol:'sol',capa:'metakarp'},
 {id:'el-falanks',ad:'El falanksları',k:['el-falanks'],mod:['el','onkol'],ekYum:['sn-dijital-palmar','sn-dijital-dorsal','ks-lumbrikal-el','ks-interosseoz-dorsal-el','ks-interosseoz-palmar','ks-apb','ks-fpb','ks-adduktor-pollisis','ks-adm','ks-fdmb','ks-fds','ks-fdp','ks-fpl','ks-edk','ks-ei','ks-edm','ks-apl','ks-epb','ks-epl'],kol:'sol',capa:'el-falanks'},
 {id:'omurga',ad:'Omurga',k:['ust-servikal','subaksiyel-servikal','torakal','lomber'],yum:['omurga','govde'],mod:['omurga','govde'],ekYum:['ks-trapezius','ks-latissimus-dorsi','ks-levator-skapula','ks-romboid-minor','ks-romboid-major','ks-psoas-major','sn-pleksus','sn-lumbosakral','sn-aksesorius'],kol:'sag',capa:'torakal'},
 {id:'pelvis',ad:'Pelvis ve asetabulum',k:['pelvis','sakrum','asetabulum'],yum:'kalca',kol:'sag',capa:'pelvis'},
 {id:'proksimal-femur',ad:'Proksimal femur',k:['femur-basi','femur-boynu','intertrokanterik','subtrokanterik'],mod:['kalca'],ekYum:['ks-gluteus-maksimus','ks-gluteus-medius','ks-gluteus-minimus','ks-tfl','ks-piriformis','ks-gemellus-superior','ks-obturator-internus','ks-gemellus-inferior','ks-kuadratus-femoris','ks-obturator-eksternus','ks-psoas-major','ks-iliakus','ks-rektus-femoris','ks-sartorius','ks-vastus-lateralis','ks-vastus-medialis','ks-vastus-intermedius','ks-pektineus','ks-adduktor-longus','ks-adduktor-brevis','ks-adduktor-magnus','sn-siyatik','sn-femoral','sn-obturator','sn-lfks','sn-gluteal-superior','sn-gluteal-inferior','sn-femoral-kutanoz-arka'],kol:'sag',capa:'intertrokanterik'},
 {id:'femur-saft',ad:'Femur şaftı',k:['femur-saft'],yum:'uyluk',ekYum:['ks-tfl','ks-gluteus-maksimus','sn-femoral','sn-safen','sn-obturator','sn-siyatik','sn-lfks','sn-femoral-kutanoz-arka'],kol:'sag',capa:'femur-saft'},
 {id:'distal-femur',ad:'Distal femur',k:['distal-femur'],kol:'sag',capa:'distal-femur'},
 {id:'diz',ad:'Diz',k:['patella','tibia-plato'],yum:'diz',mod:['uyluk','bacak'],ekYum:['ks-sartorius','ks-rektus-femoris','ks-vastus-lateralis','ks-vastus-intermedius','ks-vastus-medialis','ks-adduktor-magnus','ks-grasilis','ks-semitendinosus','ks-semimembranosus','ks-biseps-femoris-uzun','ks-biseps-femoris-kisa','ks-tfl','ks-gastroknemius','ks-plantaris','ks-popliteus','ks-soleus','ks-tibialis-anterior','ks-edl','ks-peroneus-longus','sn-siyatik','sn-tibial','sn-peroneal-ortak','sn-peroneal-derin','sn-peroneal-yuzeyel','sn-safen','sn-sural'],kol:'sag',capa:'tibia-plato'},
 {id:'kruris',ad:'Kruris',k:['tibia-saft','fibula'],yum:'bacak',ekYum:['ks-biseps-femoris-uzun','ks-biseps-femoris-kisa','ks-semitendinosus','ks-grasilis','ks-sartorius'],kol:'sag',capa:'tibia-saft'},
 {id:'ayak-bilegi',ad:'Ayak bileği',k:['distal-tibia','malleol'],yum:'ayak',mod:['bacak','ayakkas'],ekYum:['ks-tibialis-anterior','ks-ehl','ks-edl','ks-peroneus-tertius','ks-peroneus-longus','ks-peroneus-brevis','ks-gastroknemius','ks-soleus','ks-plantaris','ks-tibialis-posterior','ks-fdl','ks-fhl','sn-tibial','sn-peroneal-derin','sn-peroneal-yuzeyel','sn-sural','sn-safen','sn-plantar-medial','sn-plantar-lateral'],kol:'sag',capa:'malleol'},
 {id:'tarsal',ad:'Tarsal kemikler',k:['talus','kalkaneus','orta-ayak'],yum:'ayakkas',mod:['ayakkas','bacak'],ekYum:['ks-tibialis-anterior','ks-tibialis-posterior','ks-peroneus-longus','ks-peroneus-brevis','ks-peroneus-tertius','ks-gastroknemius','ks-ehl','ks-edl','ks-fhl','ks-fdl','sn-plantar-medial','sn-plantar-lateral','sn-tibial','sn-peroneal-derin','sn-peroneal-yuzeyel','sn-sural','sn-safen'],kol:'sag',capa:'orta-ayak'},
 {id:'metatars',ad:'Metatarslar',k:['metatars'],kol:'sag',capa:'metatars'},
 {id:'ayak-falanks',ad:'Ayak falanksları',k:['ayak-falanks'],kol:'sag',capa:'ayak-falanks'},
 {id:'genel',ad:'Genel',k:['genel'],aciklama:'Bölgeye özgü olmayan travma sınıflamaları, skorlar ve kaynak listeleri'}
];
/* eski bölge adresleri açılmaya devam eder */
const ESKI_BOLGE={'kol-dirsek':'dirsek',el:'el-bilegi','pelvis-kalca':'pelvis','uyluk-diz':'diz',bacak:'kruris',ayak:'ayak-bilegi'};
/* 3B sahne komşuluğu: hangi kemiklerin çekileceği ve komşu etiketleri buradan gelir; ekranda yazmaz, bölge adlarından bağımsızdır */
const SAHNE_B={omuz:['klavikula','skapula','proksimal-humerus'],humerus:['humerus-saft','distal-humerus','radius-basi','olekranon'],onkol:['radius-saft','ulna-saft'],el:['distal-radius','distal-ulna','skafoid','karpal','metakarp','el-falanks'],omurga:['ust-servikal','subaksiyel-servikal','torakal','lomber'],pelvis:['pelvis','sakrum','asetabulum','femur-basi','femur-boynu','intertrokanterik','subtrokanterik'],diz:['femur-saft','distal-femur','patella','tibia-plato'],kruris:['tibia-saft','fibula'],ayak:['distal-tibia','malleol','talus','kalkaneus','orta-ayak','metatars','ayak-falanks'],genel:['genel']};
const GK={'Omuz kasları':'omuz','Brakiyal pleksus ve dalları':'omuz','Humerus çevresi kasları':'humerus','Önkol kasları':'onkol','Önkol sinirleri':'onkol','El kasları':'el','El sinirleri':'el','El bağları':'el','Kalça kasları':'kalca','Lumbosakral pleksus ve dalları':'kalca','Uyluk kasları':'uyluk','Bacak kasları':'bacak','Bacak ve ayak sinirleri':'bacak','Ayak kasları':'ayakkas','Diz yumuşak doku (şematik)':'diz','Omuz yumuşak doku (şematik)':'omuz','Ayak bileği bağları (şematik)':'ayak','Boyun kasları':'omurga','Sırt kasları':'omurga','Omurga ve gövde sinirleri':'omurga','Gövde duvarı kasları':'govde','Omuz ve humerus damarları':'omuz','Önkol damarları':'onkol','El damarları':'el','Kalça ve uyluk damarları':'kalca','Diz damarları':'diz','Bacak damarları':'bacak','Ayak damarları':'ayakkas'}, SAHNE_K={kalca:'pelvis',uyluk:'diz',bacak:'kruris',ayakkas:'ayak',govde:'omurga'};   // SAHNE_K: katman → sahne, adı farklı olanlar
/* kas ve sinir modelinden gelen yapılar (js/anatomi-model.js) */
const MODEL_G=new Set(['Omuz kasları','Humerus çevresi kasları','Brakiyal pleksus ve dalları','Önkol kasları','Önkol sinirleri','El kasları','El sinirleri','El bağları','Kalça kasları','Uyluk kasları','Bacak kasları','Ayak kasları','Lumbosakral pleksus ve dalları','Bacak ve ayak sinirleri','Boyun kasları','Sırt kasları','Gövde duvarı kasları','Omurga ve gövde sinirleri','Omuz ve humerus damarları','Önkol damarları','El damarları','Kalça ve uyluk damarları','Diz damarları','Bacak damarları','Ayak damarları']), damarMi=k=>!!SID[k]&&(SID[k].katman==='arter'||SID[k].katman==='ven'), modelYapi=k=>!!SID[k]&&MODEL_G.has(SID[k].grup);
const BOLGE={}, BOLGE_OF={};
Object.entries(A.damar_bolge||{}).forEach(([id,l])=>{ const b=BOLGELER.find(x=>x.id===id); b.ekYum=(b.ekYum||[]).concat(l); });   // veri/damar-kayit.js
BOLGELER.forEach(b=>{ BOLGE[b.id]=b; b.yumusak=b.yum?A.yapilar.filter(s=>[].concat(b.yum).includes(GK[s.grup])).map(s=>s.id):[]; b.ekYum=(b.ekYum||[]).filter(k=>SID[k]&&!b.yumusak.includes(k)); b.tek=b.k.length===1&&!b.yumusak.length; [...b.k,...b.yumusak].forEach(k=>BOLGE_OF[k]=b.id); });
const SAHNE_OF={}; Object.entries(SAHNE_B).forEach(([s,l])=>l.forEach(k=>SAHNE_OF[k]=s)); A.yapilar.forEach(y=>{ const g=GK[y.grup]; if(g) SAHNE_OF[y.id]=SAHNE_K[g]||g; });

/* ---------- birleşik kayıt listesi ---------- */
/* Kaynak bilgisi sayfalarda gösterilmez (kullanıcı kararı, 27 Aralık 2026); künyeler #/kaynaklar sayfasındadır (js/kaynaklar.js). veri/ değişmez, yalnız gösterilen metinden çıkar.
   Geri getirmek: KAYNAKSIZ=false (numaralar, atıflar ve “Kaynak …” paragrafları metinde yeniden görünür). */
const KAYNAKSIZ=true, KITAP='(?:Tachdjian|Miller|Netter|Hoppenfeld|McRae|AO Principles)';
const KY_NO=/\s*\[[KE]\d+(?:\s*[–\-,;]\s*[KE]?\d+)*(?:;[^\]]*)?\]/g, KY_TABLO=/(?:Tablo(?: kaynağı)?:? K\d+(?:, Tablo \d+| özetidir)\.\s*)/g,
  KY_AYRAC=new RegExp('\\s*\\((?:'+KITAP+'[^():]*\\bs\\. ?\\d[^():]*|Miller \\d+(?: yaş)?|(?:20\\d\\d, )?s\\. ?\\d[^():]*|PMC\\d+[^():]*|PMID \\d+|(?:Orthobullets|Radiopaedia|iospress)(?: özeti| notu)?|StatPearls(?: NBK\\d+)?|İkincil kaynak: [^()]*)\\)','g'),
  KY_SON=new RegExp('(?:([;.]) tablo: |\\s*(?:Tablo: )?)Tachdjian 2022, (?:s\\.|Tablo) [\\s\\S]*$','i'),   // “… Tachdjian 2022, s. 640–642, Şekil 18.19.”
  /* yalnız hangi kaynağın okunduğunu anlatan paragraflar; içinde tıbbi bilgi olan “Kaynak sınırı” ve “Kitap dayanağı” paragrafları kalır */
  KY_PARAGRAF=/<p[^>]*>\s*(?:Kaynak (?:farkı|durumu|erişimi)|Kaynak sınırı: (?:1989 özet|Klasik alt gruplar|Açık erişilen|Greif 2020)|Kitap dayanağı: (?:tip I için 7|tip I–V|dereceler Miller 2016 \(s\. 617\)))[\s\S]*?<\/p>\s*/g;
const kaynaksiz=x=>!KAYNAKSIZ||!x?x:x.replace(KY_PARAGRAF,'').replace(KY_TABLO,'').replace(KY_NO,'').replace(KY_AYRAC,'');
/* yapılandırılmış kaydın gösterilen eşi: aynı alanlar, atıfsız metin */
const recSade=r=>{ const t=x=>typeof x==='string'?kaynaksiz(x):Array.isArray(x)?x.map(t):x, y={...r}; ['summary','population','diagnostic_criteria','imaging','clinical_relevance','surgical_relevance','limitations','reliability_evidence','modifications','confused_with'].forEach(f=>y[f]=t(r[f])); if(KAYNAKSIZ) y.original_version=kaynaksiz(r.original_version).replace(KY_SON,(_,n)=>n?'.':'').replace(/; DOI 10\.\S+?(?=\.?$)/,''); y.types=r.types.map(q=>({...q,name:t(q.name),criteria:t(q.criteria)})); return y; };
const sade=s=>String(s||'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const KAYIT=[], KAYIT_ID={}, KAYIT_REC={}, KAYIT_CLS={};
{
  const ek=(o)=>{ let b=sade(o.ad).replace(/ /g,'-').slice(0,70)||'kayit', id=b, n=2; while(KAYIT_ID[id]) id=b+'-'+n++; o.id=id; KAYIT_ID[id]=o; KAYIT.push(o); };
  REC.map(recSade).forEach(r=>{
    const o={tur:'rec',ad:r.name_tr,rec:r,yapilar:[...new Set([...r.structure_ids,...(r.related_regions||[])])].filter(k=>RINFO[k]),
      cins:r.record_type,ozet:r.summary,kod:r.types.map(t=>t.code),esad:[...new Set([...r.aliases,...(r.liste_adlari||[]),r.name_original])],
      durum:[r.content_status,STATUS_CLS(r.content_status)]};
    o.govde=[r.summary,r.population,...r.types.flatMap(t=>[t.code,t.name,t.criteria])].join(' ');
    ek(o); KAYIT_REC[r.id]=o;
  });
  const yer={}; Object.entries(CLS.m).forEach(([k,a])=>a.forEach(i=>(yer[i]=yer[i]||[]).push(k)));
  const kap=document.createElement('div');
  CLS.e.forEach((e,i)=>{
    if(!yer[i]) return;
    const html=kaynaksiz(e.html||''); kap.innerHTML=html;
    const kod=[...kap.querySelectorAll('table')].slice(0,1).flatMap(t=>[...t.querySelectorAll('tbody tr')].map(tr=>tr.firstElementChild&&tr.firstElementChild.textContent.replace(/\s+/g,' ').trim())).filter(Boolean);
    const o={tur:'cls',ad:e.t,cls:e,html,i,yapilar:yer[i],cins:e.sec==='Liste'?'Liste kaydı':e.sec,kod:kod.every(x=>x.length<34)?kod:[],esad:e.esad||[],durum:durumOf(e),
      govde:[...kap.children].map(x=>x.textContent).join(' ').replace(/\s+/g,' ')};
    const p=kap.querySelector('p'); o.ozet=(p?p.textContent:'').replace(/\s+/g,' ').trim();
    ek(o); KAYIT_CLS[i]=o;
  });
  const ESKI_AD=new Set(['Omuz kuşağı','Skapulohumeral bölge','Kol ve dirsek','Önkol','El bileği ve el','Pelvis ve kalça','Uyluk ve diz','Ayak bileği ve ayak']);   // kitapçığın bölüm adı yerine sitenin bölge adı yazılır
  KAYIT.forEach(o=>{ o.bolgeler=[...new Set(o.yapilar.map(k=>BOLGE_OF[k]).filter(Boolean))]; if(ESKI_AD.has(o.cins)) o.cins=o.bolgeler.map(b=>BOLGE[b].ad).join(', ');
    o.a1=sade(o.ad); o.a2=o.esad.map(sade); o.a3=sade([o.kod.join(' '),o.yapilar.map(k=>RINFO[k].name).join(' '),o.bolgeler.map(b=>BOLGE[b].ad).join(' ')].join(' ')); o.a4=sade(o.govde); });
}
/* yalnız adı bulunan ve sınıflama olmayan kayıtlar listelerde işaretlenir. Kaynak doğrulaması bekleyenler (durumOf: taslak) kullanıcı kararıyla ekranda işaretlenmez; listesi .claude/taslaklar.md */
const taslakMi=o=>/^taslak/.test(o.durum[0]||'');
const uyari=o=>{ const [t,c]=o.durum; if(!t||c==='ok') return null; if(/^yalnız ad/.test(t)) return 'Yalnız ad'; if(/^liste/.test(t)) return 'Kısa özet'; if(/^lezyon/.test(t)) return 'Lezyon adı'; return null; };

/* bir yapının kayıtları: [{baslik, liste:[{o|not, }]}] — ilişki türüne göre, özgün sırayla */
/* suz: yalnız açık iskelete (erişkin ya da çocuk) uyan kayıtlar */
function yapiKayitlari(k,suz){ const l=yapiKayitlari_(k); return suz?l.map(g=>({...g,l:g.l.filter(yasUygun)})).filter(g=>g.l.length||g.bos):l; }
function yapiKayitlari_(k){
  const S=SID[k], cl=(CLS.m[k]||[]).map(i=>KAYIT_CLS[i]).filter(Boolean), rc=a=>a.map(r=>KAYIT_REC[r.id]);
  if(S){
    const recs=softRecs(k), fam=new Set([k,...desc(k)]);
    const own=recs.filter(r=>{ const u=new Set(r.structure_ids.filter(x=>SID[x]&&SID[x].katman!=='kompleks').map(unitOf)); return r.structure_ids.some(x=>fam.has(x))&&u.size<=1; });
    const lab=S.katman==='kas'||S.grup==='Omuz yumuşak doku (şematik)'?['Bu tendona / kasa özgü sistemler','Tüm manşeti veya kompleksi değerlendiren sistemler']:['Bu yapıya özgü sistemler','Kompleksin bütününü değerlendiren sistemler'];
    return [{ad:lab[0],l:rc(own),bos:/şematik/.test(S.grup)?'Bu yapıya özgü kaynaklı kayıt yok.':null},{ad:lab[1],l:rc(recs.filter(r=>!own.includes(r)))},{ad:'Kitapçık kayıtları',l:cl}].filter(g=>g.l.length||g.bos);
  }
  const by={dogrudan:[],eklem:[],komsu:[]};
  recsFor2(k).forEach(r=>by[relRec(r,k)].push(KAYIT_REC[r.id])); cl.forEach(o=>by[relEnt({title:o.ad},k)].push(o));
  return ['dogrudan','eklem','komsu'].map(t=>({t,ad:REL[t],l:by[t],bos:t==='dogrudan'?'Bu bölge için henüz doğrudan sınıflandırma eklenmedi.':null})).filter(g=>g.l.length||g.bos);
}
const yapiSayisi=k=>yapiKayitlari(k,true).filter(g=>g.t!=='komsu').reduce((n,g)=>n+g.l.length,0);
function komsuYapilar(k){ if(SID[k]) return []; const s=new Set(); recsFor2(k).filter(r=>relRec(r,k)==='komsu').forEach(r=>r.structure_ids.forEach(x=>{ if(SID[x]&&SID[x].katman!=='kompleks') s.add(x); }));
  A.yapilar.forEach(x=>{ if(x.anatomi&&x.anatomi.kemikler.includes(k)) s.add(x.id); }); return [...s]; }
/* çocuk bölümü: yalnız çocukta duran ve iki bölümde de duran kayıtlar. YAS: hangi iskelet açık */
let YAS='eriskin'; const COCUK_ID={yalniz:new Set([...KAYIT.filter(o=>o.cls&&o.cls.sec==='Pediatri').map(o=>o.id),...A.cocuk.yalniz,...A.cocuk.yalniz_rec.filter(r=>KAYIT_REC[r]).map(r=>KAYIT_REC[r].id)]),iki:new Set(A.cocuk.iki)};
const yasUygun=o=>YAS==='cocuk'?COCUK_ID.yalniz.has(o.id)||COCUK_ID.iki.has(o.id):!COCUK_ID.yalniz.has(o.id);
BOLGELER.forEach(b=>Object.defineProperty(b,'sayi',{get:()=>KAYIT.filter(o=>o.bolgeler.includes(b.id)&&yasUygun(o)).length}));

/* ---------- arama ---------- */
/* aramayı daraltmayan sözcükler; yalnız bunlar yazıldıysa yine aranır */
const ARA_BOS=new Set('kirik kirigi kiriklar kiriklari kemik kemigi kemikler kemikleri siniflama siniflamasi siniflamalari siniflandirma siniflandirmasi siniflandirmalari fracture fractures classification bone the ve ile'.split(' '));
/* günlük ve İngilizce adlar → sitedeki yazılış. Yalnız aramada kullanılır, ekranda metin olarak görünmez */
const ARA_ES={bimalleolar:['malleol'],trimalleolar:['malleol'],boksor:['metakarp'],boxer:['metakarp'],kopruck:['klavikula'],koprucuk:['klavikula'],kurek:['skapula'],kapagi:['patella'],uyluk:['femur'],kaval:['tibia'],topuk:['kalkaneus'],asik:['talus'],legen:['pelvis'],boyun:['boynu','servikal'],sirt:['torakal'],bel:['lomber'],parmak:['falanks'],tarak:['metakarp','metatars'],
 clavicle:['klavikula'],collarbone:['klavikula'],scapula:['skapula'],shoulder:['omuz','proksimal humerus'],omuz:['proksimal humerus'],kol:['humerus','onkol'],dirsek:['distal humerus'],el:['metakarp'],kalca:['proksimal femur','asetabulum'],diz:['distal femur'],bacak:['kruris','tibia'],cruris:['kruris'],ayak:['tarsal','metatars'],humeral:['humerus'],elbow:['dirsek','distal humerus'],forearm:['onkol'],wrist:['el bilegi'],hand:['el','metakarp'],scaphoid:['skafoid'],carpal:['karpal'],metacarpal:['metakarp'],phalanx:['falanks'],phalangeal:['falanks'],finger:['falanks'],radial:['radius'],ulnar:['ulna'],hip:['kalca','proksimal femur','asetabulum'],pelvic:['pelvis'],sacral:['sakrum'],sacrum:['sakrum'],acetabular:['asetabulum'],acetabulum:['asetabulum'],femoral:['femur'],intertrochanteric:['intertrokanterik'],subtrochanteric:['subtrokanterik'],
 knee:['diz','distal femur'],plateau:['plato'],tibial:['tibia'],fibular:['fibula'],patellar:['patella'],ankle:['ayak bilegi'],foot:['ayak','tarsal','metatars'],calcaneus:['kalkaneus'],calcaneal:['kalkaneus'],heel:['kalkaneus'],talar:['talus'],metatarsal:['metatars'],midfoot:['orta ayak'],leg:['kruris','tibia'],toe:['ayak falanks'],spine:['omurga'],spinal:['omurga'],cervical:['servikal'],thoracic:['torakal'],lumbar:['lomber'],
 neck:['boynu'],head:['basi'],shaft:['saft','diyafiz'],diaphyseal:['diyafiz','saft'],proximal:['proksimal'],open:['acik'],pediatric:['pediatrik','cocuk'],periprosthetic:['periprostetik'],dislocation:['cikik']};
/* eski AO/OTA yazımı: 23-C3 → 2R3C3 */
const araYaz=s=>sade(s).replace(/\b23 ?([abc]) ?(\d?)\b/g,'2r3$1$2');
const araSozcuk=s=>{ const t=s.split(' ').filter(Boolean), k=t.filter(w=>!ARA_BOS.has(w)); return k.length?k:t; };
/* önce yazıldığı gibi, sonra dolgu sözcükler atılarak aranır; hiç sonuç yoksa en yakın yazılış denenir */
function araHepsi(v){
  const dene=s=>{ const t=araSozcuk(s), k=t.join(' '), tl=tipAra(s); return {s:k,t,tl:tl.length||k===s?tl:tipAra(k),r:ara(s,30)}; }, var_=d=>d.tl.length||d.r.yapi.length||d.r.kayit.length||d.r.notlar&&d.r.notlar.length;
  const s=araYaz(v), a=dene(s); if(var_(a)) return a; const y=araYakin(a.t); if(y){ const b=dene(y); if(var_(b)) return {...b,yeni:true}; } return a;
}
/* yazım yanlışı: bulunamayan sözcüğün yerine başlıklarda ve eş adlarda geçen en yakın sözcük (“schazker” → “schatzker”) */
let ARA_SOZLUK=null;
function araYakin(t){
  if(!ARA_SOZLUK){ const s=new Map(); KAYIT.forEach(o=>[o.a1,...o.a2,o.a3].join(' ').split(' ').forEach(w=>{ if(w.length>3&&!/\d/.test(w)&&!ARA_BOS.has(w)) s.set(w,(s.get(w)||0)+1); })); ARA_SOZLUK=[...s]; }
  const uzak=(a,b,en)=>{ if(Math.abs(a.length-b.length)>en) return 9; let p=[], c=[...Array(b.length+1).keys()], pp; for(let i=1;i<=a.length;i++){ pp=p; p=c; c=[i]; for(let j=1;j<=b.length;j++){ c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) c[j]=Math.min(c[j],pp[j-2]+1); } } return c[b.length]; };
  const bul=w=>{ if(w.length<4||/\d/.test(w)) return null; const en=w.length>7?2:1; let y=null, e=[9,0]; ARA_SOZLUK.forEach(([x,n])=>{ const u=w.startsWith(x)&&w.length-x.length<6?.5:uzak(w,x,en); if(u<=en&&(u<e[0]||u===e[0]&&(u===.5?x.length>y.length:n>e[1]))){ e=[u,n]; y=x; } }); return y; };
  const bilinen=w=>ARA_SOZLUK.some(([x])=>x.startsWith(w))||ARA_ES[w], bir=t.length>1&&bul(t.join('')); if(bir) return bir;
  let d=false; const y=t.map(w=>{ if(w.length<4||bilinen(w)) return w; const x=bul(w); if(x) d=true; return x||w; }); return d?y.join(' '):null;
}
function ara(q,n=40){
  const t0=araYaz(q).split(' ').filter(Boolean), t=araSozcuk(t0.join(' ')); if(!t.length) return {kayit:[],yapi:[]};
  /* “3” yazınca “III”, “iii” yazınca “3” geçen kayıtlar da bulunur */
  const es=t.map(w=>{ const k=kodSade(w), m=k.match(/^(\d{1,2})([a-e]?)$/); return [...new Set([w,k,m&&ROMA_[m[1]]?ROMA_[m[1]]+m[2]:w])]; });
  /* eş anlamlılar ve yumuşayan ünsüz: “bilek” → “bileği” */
  const es2=t.map(w=>[...(Object.hasOwn(ARA_ES,w)?ARA_ES[w]:[]),...(w.length>3&&w.endsWith('k')?[w.slice(0,-1)+'g']:[])]);
  const puan=(o)=>{ let p=0; for(let j=0;j<es.length;j++){ let s=0; es[j].forEach((w,i)=>s=Math.max(s,puan1(o,w,i>0))); es2[j].forEach(w=>s=Math.max(s,puan1(o,w,false)*.95)); if(!s) return 0; p+=s; }
    if(o.a1===t0.join(' ')) p+=60; return p/t.length+(o.durum[1]==='bad'?-12:0)+(o.tur==='rec'?2:0)+(t.every(w=>(' '+o.a3).includes(' '+w))?4:0)-(/^taslak/.test(o.durum[0]||'')?2:0); };
  /* tam: eşdeğer yazım yalnız tam sözcükte aranır, yoksa “5” → “v” bütün v'li sözcükleri bulurdu */
  const puan1=(o,w,tam)=>{ const W=' '+w+(tam?' ':''), var_=x=>(' '+x+' ').includes(W); let s=0;
      if(var_(o.a1)) s=60+(o.a1.startsWith(w)?25:0); else if(o.a2.some(var_)) s=50; else if(!tam&&o.a1.includes(w)) s=38; else if(var_(o.a3)) s=24; else if(var_(o.a4)) s=8;
      return s; };
  const kayit=KAYIT.map(o=>[puan(o),o]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]||a[1].ad.localeCompare(b[1].ad,'tr')).slice(0,n).map(x=>x[1]);
  const yapi=Object.keys(BOLGE_OF).filter(k=>{ const h=' '+sade(RINFO[k].name+' '+RINFO[k].lat+' '+BOLGE[BOLGE_OF[k]].ad); return t.every((w,j)=>[w,...es2[j]].some(x=>h.includes(' '+x))); })
    .sort((a,b)=>!!SID[a]-!!SID[b]).slice(0,8);
  const notlar=ITEMS.filter(e=>{ const h=' '+sade(e.title+' '+e.body); return t0.every(w=>h.includes(' '+w)); });
  return {kayit,yapi,notlar};
}
