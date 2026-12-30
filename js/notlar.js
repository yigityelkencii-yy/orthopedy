/* Kişisel notlar ve yedek penceresi. */
'use strict';
/* ---------- kişisel notlar ---------- */
function notKart(e){ const c=el('article','not'); c.append(el('h3','',e.title)); if(e.body) c.append(el('p','',e.body)); if(e.img){ const i=el('img'); i.src=e.img; i.alt=e.title+' görseli'; c.append(i); }
  const s=dg('Sil',()=>{ if(!s.dataset.sure){ s.dataset.sure=1; s.textContent='Silmeyi onayla'; return; } store.del(e.id).then(r=>{ if(r==='hata') note('Not bu cihazdan silinemedi; sayfa yenilenince geri gelebilir.'); }); ITEMS=ITEMS.filter(x=>x.id!==e.id); ciz_(); },'sil'); const r=el('div','satir'); r.append(dg('Düzenle',()=>{ duzenle=e.id; ciz_(); $('fTitle').focus(); }),s); c.append(r); return c; }
function notForm(e){
  const f=el('form','form'); let img=e?e.img||'':''; const al=(ad,x)=>{ const l=el('label','',ad); l.append(x); f.append(l); return x; };
  const t=al('Not veya sınıflama adı',el('input')); t.type='text'; t.id='fTitle'; t.required=true; t.value=e?e.title:''; t.placeholder='ör. Garden, Neer, Schatzker'; const b=al('Tipler ve açıklama',el('textarea')); b.value=e?e.body||'':''; b.placeholder='Tip I: …\nTip II: …'; const fi=al('Görsel (isteğe bağlı)',el('input')); fi.type='file'; fi.accept='image/*';
  const pv=el('img'); pv.alt='Seçilen görsel'; pv.hidden=!img; if(img) pv.src=img; const rm=dg('Görseli kaldır',()=>{ img=''; pv.hidden=rm.hidden=true; fi.value=''; }); rm.hidden=!img;
  fi.onchange=()=>{ const d=fi.files[0]; if(d) shrink(d).then(u=>{ img=u; pv.src=u; pv.hidden=rm.hidden=false; }).catch(()=>{ fi.setCustomValidity('Bu görsel açılamadı. JPEG veya PNG seçin.'); fi.reportValidity(); fi.setCustomValidity(''); }); };
  const s=dg('Kaydet',null,'ana'); s.type='submit'; const r=el('div','satir'); r.append(s,dg('Vazgeç',()=>{ duzenle=null; ciz_(); }),rm); f.append(pv,r);
  f.onsubmit=ev=>{ ev.preventDefault(); if(!t.value.trim()) return; const o=e?{...e}:{id:'u'+Date.now()+Math.random().toString(36).slice(2,7),region:D.yapi,t:Date.now()}; o.title=t.value.trim(); o.body=b.value.trim(); o.img=img; store.put(o).then(r=>{ if(r!=='kalici') note('Not bu cihaza kaydedilemedi: tarayıcının deposu '+(r==='hata'?'dolu ya da yanıt vermiyor':'kapalı')+'. Sayfa kapanınca '+(e?'kaydedilmeyen değişiklikler':'not')+' kaybolur; menüden yedeğini alın.'); }); const i=ITEMS.findIndex(x=>x.id===o.id); if(i>=0) ITEMS[i]=o; else ITEMS.push(o); duzenle=null; ciz_(); }; return f; }
function shrink(file){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onerror=rej; r.onload=()=>{ const im=new Image(); im.onerror=rej; im.onload=()=>{ const s=Math.min(1,1500/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*s); c.height=Math.round(im.height*s); const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); res(c.toDataURL('image/jpeg',.86)); }; im.src=r.result; }; r.readAsDataURL(file); }); }
/* menüden açılan pencere kapanınca odak menü düğmesine döner (açan satır menüyle birlikte gizlenmiştir) */
$('bak').addEventListener('close',()=>$('menuBtn').focus());
const bak=$('bak'), msg=t=>$('bakMsg').textContent=t;
document.querySelector('[data-is=yedek]').onclick=()=>{ menuKapat(); $('bakText').value=JSON.stringify({surum:1,kayitlar:ITEMS}); msg(ITEMS.length+' not hazır.'); bak.showModal(); };
$('bakClose').onclick=()=>bak.close();
$('bakCopy').onclick=()=>{ const t=$('bakText'); const el_=()=>{ t.select(); msg('Otomatik kopyalanamadı. Metin seçildi; Ctrl+C (Mac: ⌘C) ile kopyalayın.'); }; if(!navigator.clipboard) return el_(); navigator.clipboard.writeText(t.value).then(()=>msg('Yedek panoya kopyalandı. Bir metin dosyasına yapıştırıp saklayın.'),el_); };
/* Yedekten gelen notlar tek tek yazılır, sonuç yazma bitince sayılır. Depoya yazılamayan not listeye de girmez: aynı kimlikli eski not olduğu gibi kalır.
   Tarayıcı saklamaya izin vermiyorsa notlar yalnız sayfa açıkken durur; kullanıcıya söylenir, yedeği yine alınabilir. Okunamayan yedekte false döner */
async function importText(x){
  let l; try{ const j=JSON.parse(x); l=Array.isArray(j)?j:j.kayitlar; }catch(e){} if(!Array.isArray(l)){ msg('Bu metin geçerli bir yedek değil. “Yedeği kopyala” ile alınan metni eksiksiz yapıştırın.'); return false; }
  const n={kalici:0,bellek:0,hata:0}, t=Date.now(), gelen=new Set(); let atlanan=0, yinelenen=0;
  for(const [i,o] of l.entries()){ const ad=o&&/^(string|number)$/.test(typeof o.title)?String(o.title).trim():''; if(!ad||typeof o.region!=='string'||!Object.hasOwn(RINFO,o.region)){ atlanan++; continue; }
    const r={id:/^(string|number)$/.test(typeof o.id)&&o.id?String(o.id):'u'+t+'-'+i,region:o.region,title:ad,body:typeof o.body==='string'?o.body:'',img:/^data:image\//.test(o.img||'')?String(o.img):'',t:+o.t||t+i}, s=await store.put(r); if(gelen.has(r.id)) yinelenen++; else { if(s!=='hata') gelen.add(r.id); n[s]++; } if(s==='hata') continue;
    const k=ITEMS.findIndex(y=>y.id===r.id); if(k>=0) ITEMS[k]=r; else ITEMS.push(r); }
  const c=[]; if(n.kalici||!(n.bellek+n.hata)) c.push(n.kalici+' not içe aktarıldı.');
  if(n.bellek) c.push(n.bellek+' not yalnız bu sayfa açıkken duracak: tarayıcı kalıcı saklamaya izin vermiyor, sayfa yenilenince ya da kapanınca kaybolur. Elinizdeki yedeği saklayın.');
  if(n.hata) c.push(n.hata+' not kaydedilemedi: tarayıcının deposu dolu olabilir ya da yanıt vermiyor. Önceki notlarınız değişmedi, elinizdeki yedeği saklayın.');
  if(atlanan) c.push(atlanan+' satır not olarak okunamadı, atlandı.');
  if(yinelenen) c.push(yinelenen+' satır aynı notun yinelenen kopyasıydı; not bir kez sayıldı.');
  msg(c.join(' ')); ciz_(); return true; }
$('bakImport').onclick=()=>importText($('bakText').value); $('bakFile').onchange=e=>{ const f=e.target.files[0]; e.target.value=''; if(f) f.text().then(x=>importText(x),()=>msg('Bu dosya okunamadı.')); };   // sarılmış son hâli çağrılır (js/calis.js); aynı dosya yeniden seçilebilir
