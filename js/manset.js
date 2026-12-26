/* Rotator manşet rüptürü sayfası (#/manset): omuz kayıtları arasına dağılmış manşet sınıflamalarını tek girişte toplar.
   Kayıtlar ve metinler değişmez; siteden kaldırılan kayıt KAYIT_ID'de olmadığı için kendiliğinden düşer. */
'use strict';
(()=>{
const YAPI_='omz-rotator-manset', GRUP=[
  ['Yırtığın tipi ve boyutu',['ellman-parsiyel-rotator-manset-yirtiklari','snyder-scoi-artroskopik-rotator-manset-siniflamasi','cofield-deorio-cofield-tam-kat-rotator-manset-yirtik-boyutu','davidson-burkhart-geometrik-rotator-manset-yirtik-siniflamasi','gerber-masif-rotator-manset-yirtigi-tanimi','lafosse-subskapularis-yirtik-siniflamasi']],
  ['Tendon retraksiyonu ve kas kalitesi',['patte-tendon-retraksiyonu','goutallier']],
  ['Manşet artropatisi',['hamada-masif-rotator-manset-yirtigi-artropatisi','hamada-guncel-kanit-ve-surum-ayrimi','seebauer-rotator-manset-yirtik-artropatisi-siniflamasi','favard-glenoid-erozyon-siniflamasi-rotator-manset-artropatisi']]];
function goster(){ if(!hazirMi) return; SELX.k=YAPI_; SELX.side=D.taraf==='L'?'L':'R'; SELX.ek=null; SELX.mode='yok'; sel={k:null,side:null}; applyLayers(); focusRegion(YAPI_,SELX.side); }
EK.sayfa.manset={baslik:'Rotator manşet rüptürü',duzen:'acik',ac:goster,ciz(){
  D.bolge='omuz'; D.yapi=YAPI_; sayfaBasi([['İskelet','#/'],['Omuz',BLG('omuz')],['Rotator manşet']]);
  const bas=el('div','bas'), t=tarafSec(); t.addEventListener('click',goster); bas.append(el('h1','','Rotator manşet rüptürü'),t); govde.append(bas);
  GRUP.forEach(([ad,l])=>{ const k=l.map(i=>KAYIT_ID[i]).filter(Boolean); if(!k.length) return; const L=el('div','kl'); k.forEach(o=>L.append(satir(o,YAPI_))); govde.append(bolum(ad,k.length),L); });
  govde.append(bolum('Manşetin yapıları'),yapiListe(A.yapilar.filter(y=>y.ust===YAPI_).map(y=>y.id))); }};
if(location.hash.startsWith('#/manset')) uygula();
})();
