/* Açılış: arayüz hemen, iskelet arkadan; bağ ve kaslar ana sayfada iskelet göründükten sonra kurulur. */
'use strict';
/* ---------- başlat: arayüz hemen, iskelet arkadan ---------- */
store.all().then(a=>{ depoHazir=true; ITEMS=a.filter(o=>o&&RINFO[o.region]); if(ITEMS.length||!store.persistent()) ciz_(); });
note(''); uygula();
/* sayfa doğrudan açıldıysa ilk yönlendirme, sonra gelen dosyalar okunmadan yapılır. Hepsi gelince adres yeniden çözülür (#/calis, #/manset gibi sayfaları onlar tanıtır; tanınmayan adresin uyarısı da burada çıkar), "Kasılınca" ve "çalış" bölümleri çizilir */
if(ekHazir) addEventListener('DOMContentLoaded',()=>{ if(adresYok||D.sayfa==='cocuk') uygula(); else if(D.sayfa==='yapi'||D.sayfa==='bolge') ciz_(); });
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
(webgl?iskeletAl():Promise.reject(new Error('tarayıcı WebGL desteklemiyor'))).then(async({D:isk,ao})=>{ ACILIS.getir();
  decode(isk,ao); await nefes(); await kurAdim([['Omurga',splitSpine]]);
  const yumusak=buildKnee().map(f=>['Yumuşak doku',f]); yumusakSuren=D.sayfa==='ev'; if(!yumusakSuren){ await kaslarAl().catch(e=>console.error(e)); await kurAdim(yumusak); }
  await kurAdim([['Kıkırdak',kikirdakKur],['Dişler',disleriKur],['Kondiller',kondilleriKur],['Bone',buildCap]]);
  hazirMi=!yumusakSuren||D.sayfa==='ev'; resize(true); const t=new THREE.Vector3(); controls.target.copy(t); camera.position.set(-.35,.12,1).normalize().multiplyScalar(uzaklik(dar()?.62:1.02,1.8)*1.34); $('yukle').remove();
  sahneEsle(); const eks=EK.sayfa[D.sayfa]; if(eks&&eks.ac) eks.ac(); tipAc(); adresNot(); if(D.sayfa==='ev'&&!reduce){ if(!ACILIS.atlasHazir(kurulus)) kurulus(); } else document.body.classList.add('hazir'); requestAnimationFrame(loop); if(yumusakSuren) yumusakKur(yumusak);
}).catch(e=>{ ACILIS.birak(); $('yukle').classList.add('hata'); $('yukle').lastElementChild.textContent='3B model yüklenemedi ('+e.message+'). Sınıflamalara arama ve dizinden ulaşabilirsiniz.'; if(Object.hasOwn(EK.sayfa,D.sayfa)) ciz_(); ekIste().catch(()=>{}); });
window.ATLAS_CHECK=validate;
