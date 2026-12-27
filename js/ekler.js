/* İlk açılışta gerekmeyen dosyalar. Ana sayfa açılıyorsa iskelet göründükten sonra, başka bir adres açılıyorsa sayfayla birlikte yüklenir.
   Sıra önemlidir: ortak kapsamı paylaşırlar ve bazıları öncekinin işlevini sarar. Yeni özelliğin dosyası buraya eklenir, index.html'e değil; yollar tam yazılır (sw.js onları buradan bulur).
   once: js/arayuz.js'ten önce de çalışabilenler, son: ondan sonra gelmesi gerekenler. */
'use strict';
const EKLER={once:['js/tip-tanim.js','js/tip-ayak.js','js/tip-el.js','js/tip-kol.js','js/tip-pediatri.js','js/tip-pelvis.js','js/tip-uyluk.js','js/tip-omuz.js','js/tip-omurga.js','js/tip-protez.js','js/sinav-havuz.js','js/sinav.js','js/karsilastir.js','js/gorsel.js','js/grafi.js'],
  son:['js/manset.js','js/cocuk-tip.js','veri/eklem-eksen.js','js/hareket.js','js/hareket-tanim.js','js/hareket-arayuz.js','js/calis-nokta.js','js/calis-havuz.js','js/calis.js','js/kaynaklar.js','js/gezinti.js','veri/akim-yol.js','js/akim.js']};
const evMi=()=>/^#?\/?$/.test(location.hash), ekYaz=l=>document.write(l.map(u=>`<script src="${u}"><\/script>`).join(''));
let ekHazir=!evMi(), ekIs=null; if(ekHazir) ekYaz(EKLER.once);
/* ana sayfada: hepsini yükle (bir kez). index.html'deki dosyalar bitmeden başlamaz: bazıları onların üstüne kurulur */
const sayfaBitti=()=>document.readyState==='loading'?new Promise(r=>addEventListener('DOMContentLoaded',r,{once:true})):Promise.resolve();
function ekIste(){
  if(ekHazir) return Promise.resolve(); return ekIs||(ekIs=sayfaBitti().then(()=>Promise.all([...EKLER.once,...EKLER.son].map(u=>new Promise((ok,hata)=>{ const s=document.createElement('script'); s.async=false; s.src=u; s.onload=ok; s.onerror=()=>hata(new Error(u+' okunamadı')); document.head.append(s); })))).then(()=>{ ekHazir=true; }).catch(e=>{ console.error(e); note('Sitenin bir bölümü yüklenemedi. İnternet bağlantınızı denetleyip sayfayı yenileyin.'); throw e; })); }
/* yükleme bitmeden dokunulan düğme ya da yazılan arama bekletilir, sonra kaldığı yerden sürer */
{ const BEKLER='#harBtn,#harO,#katBtn,[data-akim],[data-s]';
  addEventListener('click',e=>{ if(ekHazir) return; const b=e.target.closest&&e.target.closest(BEKLER); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); ekIste().then(()=>b.click(),()=>{}); },true);
  addEventListener('focusin',e=>{ if(!ekHazir&&e.target.id==='q') ekIste().catch(()=>{}); });
  addEventListener('input',e=>{ if(ekHazir||e.target.id!=='q') return; e.stopImmediatePropagation(); ekIste().then(()=>e.target.dispatchEvent(new Event('input',{bubbles:true})),()=>{}); },true); }
