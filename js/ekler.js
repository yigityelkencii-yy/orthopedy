/* İlk görüntüye gerekmeyen dosyalar. Ana sayfa açılıyorsa iskelet göründükten sonra, başka bir adres açılıyorsa hemen istenir.
   İkisi de aynı yoldan yüklenir: hepsi birlikte iner, sırayla çalışır; ortak kapsamı paylaşırlar ve bazıları öncekinin işlevini sarar. Bir dosya inmezse öbeğinin kalanı
   çalıştırılmaz, sonraki denemede yalnız eksikler istenir: çalışmış dosya bir daha çalışmaz, sıra bozulmaz. İnmeyen dosya hemen bir kez daha istenir:
   tarayıcı önceden istenip inmeyen dosyanın hatasını saklar, ilk isteğe ağa çıkmadan onu verir.
   temel: metin sayfalarının (TEMEL_SAYFA) kendisinde görünenler. ek: birbirinden bağımsız öbekler; biri inmezse öbürleri ve metin sayfaları yine çalışır.
   Yeni özelliğin dosyası buraya eklenir, index.html'e değil; yollar tam yazılır (sw.js onları buradan bulur). */
'use strict';
const EKLER={temel:['js/tip-tanim.js','js/tip-ayak.js','js/tip-el.js','js/tip-kol.js','js/tip-pediatri.js','js/tip-pelvis.js','js/tip-uyluk.js','js/tip-omuz.js','js/tip-omurga.js','js/tip-protez.js','js/karsilastir.js','js/gorsel.js','js/grafi.js','js/cocuk-tip.js'],
  ek:[['js/manset.js'],['veri/eklem-eksen.js','js/hareket.js','js/hareket-tanim.js','js/hareket-arayuz.js'],['js/sinav-havuz.js','js/sinav.js','js/calis-nokta.js','js/calis-havuz.js','js/calis.js'],['js/kaynaklar.js'],['js/gezinti.js'],['veri/akim-yol.js','js/akim.js']]};
const TEMEL_SAYFA=new Set(['bolge','yapi','kayit','dizin','lauge-hansen','cocuk','karsilastir']), evMi=()=>/^#?\/?$/.test(location.hash);
let temelHazir=false, ekHazir=false, temelIs=null, ekIs=null;
const ekAlinan={}, ekOnIste=()=>{ [...EKLER.temel,...EKLER.ek.flat()].forEach(u=>{ if(ekAlinan[u]) return; const l=document.createElement('link'); l.rel='preload'; l.as='script'; l.href=u; l.onload=l.onerror=()=>l.remove(); document.head.append(l); }); };
const ekBetik=u=>new Promise((ok,hata)=>{ const s=document.createElement('script'); s.src=u; s.onload=ok; s.onerror=()=>{ s.remove(); hata(new Error(u+' okunamadı')); }; document.head.append(s); });
const ekTane=u=>ekAlinan[u]||(ekAlinan[u]=ekBetik(u).catch(()=>ekBetik(u)).catch(e=>{ delete ekAlinan[u]; throw e; }));
const ekSira=async l=>{ for(const u of l) await ekTane(u); };
/* index.html'deki dosyalar bitmeden çalışmaz: bazıları onların üstüne kurulur */
const sayfaBitti=()=>document.readyState==='loading'?new Promise(r=>addEventListener('DOMContentLoaded',r,{once:true})):Promise.resolve();
/* süren istek ortaktır; başarısız olan unutulur, sonraki çağrı eksikleri yeniden ister */
function temelIste(){ if(temelHazir) return Promise.resolve(); return temelIs||(temelIs=sayfaBitti().then(()=>ekSira(EKLER.temel)).then(()=>{ temelHazir=true; }).finally(()=>{ temelIs=null; })); }
function ekIste(){ if(ekHazir) return Promise.resolve(); if(ekIs) return ekIs; ekOnIste();
  return ekIs=temelIste().then(async()=>{ let h=null; for(const l of EKLER.ek) await ekSira(l).catch(e=>{ h=h||e; }); if(h) throw h; ekHazir=true; ekBitti(); }).catch(e=>{ console.error(e); if(evMi()) noteDene('Sitenin bir bölümü yüklenemedi. İnternet bağlantınızı denetleyin.',ekYeniden); throw e; }).finally(()=>{ ekIs=null; }); }
const ekYeniden=()=>{ note('Yükleniyor.'); ekIste().then(()=>note(''),()=>{}); };
/* adresin beklediği dosyalar; beklenecek bir şey yoksa null (js/arayuz.js uygula). Metin sayfası ekleri beklemez ama eksik kaldılarsa yeniden ister */
function ekBekle(t){ if(!t||ekHazir) return null; const e=ekIste(); if(!TEMEL_SAYFA.has(t)) return e; e.catch(()=>{}); return temelHazir?null:temelIste(); }
/* sonradan gelen dosyalar bölge ve yapı sayfasına “Kasılınca” ve “çalış” bölümlerini, çocuk sayfasına çalışma düğmesini ekler. Yazılmakta olan not ya da süzgeç silinmez */
const yaziliyor=()=>!!govde.querySelector('form.form')||[...govde.querySelectorAll('input.suz')].some(x=>x.value);
function ekBitti(){ if(!['yapi','bolge','cocuk'].includes(D.sayfa)||yaziliyor()) return; const y=govde.scrollTop, ad=d=>d.querySelector('summary')?.firstChild?.textContent, acik=[...govde.querySelectorAll('details[open]')].map(ad); ciz_(); govde.querySelectorAll('details').forEach(d=>{ if(acik.includes(ad(d))) d.open=true; }); govde.scrollTop=y; }
/* bağlantı gelince eksikler kendiliğinden istenir */
addEventListener('online',()=>{ if(!ekHazir&&(D.sayfa!=='ev'||hazirMi)) ekIste().then(()=>{ if(D.sayfa==='ev') note(''); },()=>{}); });
/* yükleme bitmeden dokunulan düğme ya da yazılan arama bekletilir, sonra kaldığı yerden sürer. Bir bölüm inmediyse ona gerek duymayan düğmeler yine çalışır */
{ const BEKLER='#harBtn,#harO,#katBtn,[data-akim],[data-s]', gelmis=b=>b.matches('[data-akim]')?typeof AKIM!=='undefined':b.matches('#harBtn,#harO')?typeof HRKA!=='undefined':true; let gecir=null;
  addEventListener('click',e=>{ if(ekHazir) return; const b=e.target.closest&&e.target.closest(BEKLER); if(!b||b===gecir) return; e.preventDefault(); e.stopImmediatePropagation();
    const bas=()=>{ gecir=b; b.click(); gecir=null; }; ekIste().then(bas,()=>{ if(gelmis(b)) bas(); else noteDene('Bu bölüm yüklenemedi. İnternet bağlantınızı denetleyin.',()=>b.click()); }); },true);
  addEventListener('focusin',e=>{ if(!ekHazir&&e.target.id==='q') ekIste().catch(()=>{}); });
  addEventListener('input',e=>{ if(temelHazir||e.target.id!=='q') return; e.stopImmediatePropagation(); const q=e.target; temelIste().then(()=>q.dispatchEvent(new Event('input',{bubbles:true})),()=>noteDene('Arama yüklenemedi. İnternet bağlantınızı denetleyin.',()=>{ note(''); q.dispatchEvent(new Event('input',{bubbles:true})); })); },true); }
if(!evMi()) ekOnIste();
