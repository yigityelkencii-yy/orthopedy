/* İnternetsiz kullanım: servis çalışanını kaydeder, menüye durum ve kurulum satırı ekler, yeni sürümü haber verir.
   Önbellek düzeni ve kapatma anahtarı sw.js içindedir. Sayfa hiçbir zaman kendiliğinden yenilenmez. */
'use strict';
(()=>{
  if(!('serviceWorker' in navigator)||!(location.protocol==='https:'||location.protocol==='http:'&&/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))) return;
  const SC=navigator.serviceWorker, menu=$('menu'), ekle_=x=>menu.insertBefore(x,menu.querySelector(':scope>p'));
  const durum=ekle_(el('div','cev')); durum.setAttribute('role','status'); durum.hidden=true;
  const yaz=t=>{ durum.hidden=!t; if(durum.textContent!==t) durum.textContent=t; };

  /* ---------- yeni sürüm satırı ---------- */
  const satir_=document.body.appendChild(el('div')); satir_.id='yeniSurum'; satir_.hidden=true;
  const ileti=el('span'), yenile=dg('Yenile',()=>{ const not_=document.querySelector('#sayfaGovde form.form'); if(!yenile.dataset.sor&&(not_||window.sinavSuruyor&&sinavSuruyor())){ yenile.dataset.sor=1; ileti.textContent=not_?'Açık notunuz kaydedilmedi. Önce kaydedin.':'Yenilerseniz süren sınav silinir.'; yenile.textContent='Yine de yenile'; setTimeout(sade_,8000); return; } location.reload(); },'ana');
  ileti.setAttribute('role','status'); satir_.append(ileti,yenile,dg('Sonra',()=>{ ertelenen=surum; satir_.hidden=true; }));
  let ilk='', surum='', ertelenen='', son=0, bekle=0;
  function sade_(){ delete yenile.dataset.sor; yenile.textContent='Yenile'; ileti.textContent='Yeni sürüm hazır.'; }
  function haber(){ if(satir_.hidden){ ileti.textContent=''; satir_.hidden=false; sade_(); } }

  /* ---------- servis çalışanı ---------- */
  const iste=()=>{ son=Date.now(); clearTimeout(bekle); bekle=0; SC.ready.then(r=>r.active.postMessage('denetle')); };
  const yokla=ara=>{ if(document.visibilityState==='visible'&&navigator.onLine&&Date.now()-son>ara){ SC.getRegistration().then(r=>r&&r.update()).catch(()=>{}); iste(); } };
  SC.addEventListener('message',e=>{ const m=e.data; if(!m||m.is!=='cevrimdisi') return; if(m.kapali){ yaz(''); return; }
    surum=m.surum; ilk=m.benim||ilk||surum; // ilk: bu sekmenin açıldığı sürüm
    yaz(surum?'İnternetsiz kullanıma hazır':m.hata?'İnternetsiz kullanım hazırlanamadı. Bağlantı olunca yeniden denenecek.':'İnternetsiz kullanım hazırlanıyor');
    if(surum&&surum!==ilk&&surum!==ertelenen) haber(); else if(surum&&surum===ilk) satir_.hidden=true;
    if(m.hata&&!bekle) bekle=setTimeout(()=>{ bekle=0; yokla(0); },60000); });
  const basla=()=>SC.register('sw.js',{updateViaCache:'none'}).then(iste,()=>yaz('İnternetsiz kullanım bu pencerede açılamadı. Gizli penceredeyseniz normal pencerede açın.'));
  if(document.readyState==='complete') basla(); else addEventListener('load',basla); // iskelet inmeden başlamaz
  addEventListener('online',()=>yokla(0)); document.addEventListener('visibilitychange',()=>yokla(9e5)); setInterval(()=>yokla(18e5),18e5);

  /* ---------- uygulama olarak ekleme ---------- */
  if(matchMedia('(display-mode: standalone)').matches||navigator.standalone===true) return;
  if(/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1){
    ekle_(el('div','cev','Uygulama olarak eklemek için Paylaş, sonra Ana Ekrana Ekle. Notlarınız uygulamaya taşınmaz; önce yedeği kopyalayın.')); return; }
  let istem=null; const kur=ekle_(el('button','','Uygulama olarak ekle')); kur.type='button'; kur.id='kurBtn'; kur.hidden=true;
  addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); istem=e; kur.hidden=false; });
  addEventListener('appinstalled',()=>{ istem=null; kur.hidden=true; });
  kur.onclick=()=>{ const i=istem; istem=null; kur.hidden=true; menuKapat(); if(i) i.prompt(); }; // istem bir kez kullanılır; tarayıcı uygun görürse yenisini gönderir
})();
