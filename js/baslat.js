/* Açılış: arayüz hemen, iskelet arkadan; bağ ve kaslar ana sayfada iskelet göründükten sonra kurulur. */
'use strict';
/* ---------- başlat: arayüz hemen, iskelet arkadan ---------- */
store.all().then(a=>{ depoHazir=true; ITEMS=a.filter(o=>o&&RINFO[o.region]); if(ITEMS.length||!store.persistent()) ciz_(); });
note(''); uygula();
/* sayfa doğrudan açıldıysa 3B sahne o sayfa çizilene dek kurulmaya başlamaz: ana sayfanın açılışı araya girmesin */
const ilkSayfa=(ekBekle(adresT())||Promise.resolve()).catch(()=>{});
const yukleJS=u=>new Promise((ok,hata)=>{ const s=document.createElement('script'); s.src=u; s.onload=ok; s.onerror=()=>hata(new Error(u+' okunamadı')); document.head.append(s); });
/* kurulum adımları arasında tarayıcıya sıra verilir: yüklenirken arama ve sayfalar takılmaz */
const nefes=()=>new Promise(r=>setTimeout(r,0));
/* sıkıştırılmış iskelet; açılamazsa (ör. sayfa dosyadan açıldı) kaynağı. Kaynağın yolu bilerek parçalı: sw.js onu da önbelleğe almasın */
const iskeletAl=()=>(location.protocol==='file:'?Promise.reject():fetch('veri/iskelet.json')).then(r=>{ if(!r.ok) throw new Error('iskelet '+r.status); return r.arrayBuffer(); }).then(iskeletAc).catch(()=>{ const k='veri/'+'iskelet'; return Promise.all([yukleJS(k+'.js'),yukleJS(k+'-golge.js').catch(()=>{})]).then(()=>{ const r={D:window.ISKELET,ao:window.ISKELET_GOLGE}; window.ISKELET=window.ISKELET_GOLGE=null; return r; }); });
/* kurulum adımları: her adımdan sonra tarayıcıya sıra verilir. Adım üreteçse (function*) her yield bir duraktır; duraklar 24 ms'lik iş biriktirir */
const kurAdim=async(l,ara)=>{ const dur=()=>ara?ara():nefes(); let t=performance.now(); for(const [a,f] of l){ try{ const g=f(); if(g&&g.next) while(!g.next().done) if(performance.now()-t>24){ await dur(); t=performance.now(); } }catch(e){ console.error(a+' kurulamadı',e); } await dur(); t=performance.now(); } };
/* bağ ve kaslar ana sayfada görünmez: iskelet belirdikten sonra kurulur. Bu sırada başka sayfa açılırsa ara verilmeden bitirilir, sahne sonra eşlenir */
async function yumusakKur(l){
  const ara=()=>new Promise(r=>setTimeout(r,hazirMi?60:0)); while(hazirMi&&!document.body.classList.contains('hazir')) await ara();
  await ekIste().catch(()=>{}); await kaslarAl().catch(e=>console.error(e)); await kurAdim(l,ara); yumusakSuren=false; if(hazirMi) return applyLayers();
  hazirMi=true; sahneEsle(bekTik); const eks=EK.sayfa[D.sayfa]; if(eks&&eks.ac) eks.ac(); tipAc(); adresNot(); }
/* model kurulur; yalnız indirme başarısızsa “Yeniden dene” aynı işi baştan yapar (kurulum başladıysa ağlar iki kez eklenirdi: sayfa yenilenir) */
function modelKur(){ (webgl?iskeletAl():Promise.reject(new Error('WebGL yok'))).then(async({D:isk,ao})=>{ ACILIS.getir(); await ilkSayfa;
  decode(isk,ao); await nefes(); await kurAdim([['Omurga',splitSpine]]);
  const yumusak=buildKnee().map(f=>['Yumuşak doku',f]); yumusakSuren=D.sayfa==='ev'; if(!yumusakSuren){ await kaslarAl().catch(e=>console.error(e)); await kurAdim(yumusak); }
  await kurAdim([['Kıkırdak',kikirdakKur],['Dişler',disleriKur],['Kondiller',kondilleriKur],['Bone',buildCap]]);
  hazirMi=!yumusakSuren||D.sayfa==='ev'; resize(true); const t=new THREE.Vector3(); controls.target.copy(t); camera.position.set(-.35,.12,1).normalize().multiplyScalar(uzaklik(dar()?.62:1.02,1.8)*1.34); $('yukle').remove(); modelHalKoy('hazir'); aracEsle();
  sahneEsle(); const eks=EK.sayfa[D.sayfa]; if(eks&&eks.ac) eks.ac(); tipAc(); adresNot(); if(D.sayfa==='ev'&&!reduce){ if(!ACILIS.atlasHazir(kurulus)) kurulus(); } else document.body.classList.add('hazir'); requestAnimationFrame(loop); if(yumusakSuren) yumusakKur(yumusak);
}).catch(e=>{ console.error(e); if(!$('yukle')) return; ACILIS.birak(); modelHalKoy(webgl?'hata':'yok'); modelYok(); boyKoy(); if(!govde.querySelector('form.form')&&D.sayfa!=='ev') ciz_(); aracEsle(); resize(true); ekIste().catch(()=>{}); }); }
/* model açılamayınca sahnenin yerinde: neden, varsa yeniden deneme; ana sayfada bölgeler ve dizin */
function modelYok(){ const k=$('yukle'), l=el('nav','cips'), r=el('div','satir'); k.classList.add('hata'); k.textContent=''; l.setAttribute('aria-label','Bölgeler'); BOLGELER.forEach(b=>{ const a=bag(BLG(b.id),'cip',b.ad); a.append(el('i','',b.sayi)); l.append(a); });
  k.append(el('span','',webgl?'3B model yüklenemedi. İnternet bağlantınızı denetleyin; sınıflamalar 3B olmadan da okunur.':'Bu tarayıcı 3B modeli açamıyor (WebGL kapalı ya da desteklenmiyor). Sınıflamalar 3B olmadan da okunur.'),r,l);
  if(webgl) r.append(dg('Yeniden dene',modelDene,'ana')); r.append(bag('#/dizin','dg','Dizini aç')); }
function modelDene(){ if(modelHal!=='hata') return; if(parts.length) return location.reload(); const k=$('yukle'); k.classList.remove('hata'); k.textContent=''; k.append(el('i'),el('span','','İskelet yükleniyor')); modelHalKoy('yukleniyor'); aracEsle(); boyKoy(); if(D.sayfa==='calis'||D.sayfa==='sinav') ciz_(); modelKur(); }
/* modele dayanan sayfanın (çalışma, sınav) yerine geçen açıklama: neden ve varsa yeniden deneme. Model varsa ya da beklenirken null */
function modelNeden(ad){ if(modelHal!=='yok'&&modelHal!=='hata') return null; const d=el('div'); d.append(el('p','',ad+' 3B modelle çalışır; '+(webgl?'3B model yüklenemedi. İnternet bağlantınızı denetleyip yeniden deneyin.':'bu tarayıcıda 3B model açılamadı. WebGL’i destekleyen güncel bir tarayıcıyla yeniden deneyin.')+' Sınıflamaları dizinden okuyabilirsiniz.')); const p=el('p','satir'); if(webgl) p.append(dg('Yeniden dene',modelDene,'ana')); p.append(bag('#/dizin','dg','Dizini aç')); d.append(p); return d; }
addEventListener('online',()=>{ if(!parts.length) modelDene(); });
modelKur();
window.ATLAS_CHECK=validate;
