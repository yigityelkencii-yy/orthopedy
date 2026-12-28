/* Kişisel notlar ve içerik durumu penceresi (bakım görünümü). */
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
for(const p of [$('bak'),$('durum')]) p.addEventListener('close',()=>$('menuBtn').focus());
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
document.querySelector('[data-is=durum]').onclick=()=>{ menuKapat(); const d=$('durum'); d.innerHTML=durumHTML(); d.querySelectorAll('.kapat,#durumClose').forEach(b=>b.onclick=()=>d.close()); d.showModal(); d.scrollTop=0; };

/* İçerik durumu penceresi (bakım görünümü) */
function durumHTML(){
  const iss=validate(), rows=[]; const tot={k:0,y:0,t:0,l:0,b:0};
  REGIONS.forEach(([g,items])=>items.forEach(([k,name])=>{
    const L=(CLS.m[k]||[]).map(i=>CLS.e[i]), rc=recsFor(k);
    const c={k:L.filter(e=>e.kit).length,t:L.filter(e=>e.n&&!e.d).length,l:L.filter(e=>e.sec==='Liste').length,y:rc.length};
    c.b=L.filter(e=>e.sec==='Liste'&&durumOf(e)[0]==='yalnız ad').length;
    const meshes=(byRegion[k]||[]), soft=meshes.some(m=>m.userData.soft);
    const kaynak=c.t+(rc.filter(r=>/bekliyor|okunmadı|belirsiz/.test(r.source_status)).length);
    const vis=meshes.length?(soft?'şematik ağ':'kemik ağı'):iss.model==='dogrulandi'?'yok':'doğrulanamadı';
    const eksik=[]; if(!meshes.length&&iss.model==='dogrulandi') eksik.push('3B nesne yok'); if(soft) eksik.push('gerçek doku ağı yok');
    rows.push(`<tr><td>${esc(g)}</td><td>${esc(name)}</td><td>${vis}</td><td class="n">${c.k}</td><td class="n">${c.y}</td><td class="n">${c.t}</td><td class="n">${c.l} <small>(${c.b} yalnız ad)</small></td><td class="n">${kaynak}</td><td>${esc(eksik.join(', ')||'—')}</td></tr>`);
    tot.k+=c.k; tot.y+=c.y; tot.t+=c.t; tot.l+=c.l; tot.b+=c.b;
  }));
  const uniq=a=>[...new Set(a)];
  const allK=uniq(Object.values(CLS.m).flat()).map(i=>CLS.e[i]);
  const kalan=allK.filter(e=>e.sec==='Liste'&&!e.lezyon).map(e=>e.t);
  return `<div class="durum-b"><h2>Atlas durumu (${esc(A.surum)})</h2><button type="button" class="kapat" aria-label="Kapat"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg></button></div>
  <p class="acik">Sayılar bölge eşlemesine göredir; bir kayıt birden çok bölgede sayılabilir. Tekil: kitapçık ${allK.filter(e=>e.kit).length}, kaynağı doğrulanan ${allK.filter(e=>e.d).length}, kaynak doğrulaması bekleyen ${allK.filter(e=>e.n&&!e.d).length}, liste ${allK.filter(e=>e.sec==='Liste').length}, yapılandırılmış kayıt ${REC.length}. Bu oturumda kitapçık eşitlemesi: ${STAT.kitapYeni} yeni bölüm, ${STAT.kitapGuncel} güncellenen bölüm; ${STAT.gizli} mükerrer kayıt gizlendi.</p>
  <div class="tw"><table><thead><tr><th>Grup</th><th>Bölge / yapı</th><th>3B karşılığı</th><th>Kitapçık</th><th>Yapılandırılmış (kaynaklı)</th><th>Kaynak bekleyen</th><th>Liste</th><th>Kaynak sorunu</th><th>3B eksikleri</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>
  <details open><summary>Otomatik kontrol: ${iss.length?iss.length+' sorun':'sorun bulunmadı'}${iss.model==='dogrulandi'?'':'; 3B eşlemesi doğrulanamadı (model '+(modelHal==='yukleniyor'?'henüz yükleniyor':modelHal==='hazir'?'kurulurken bakıldı':'açılamadı')+')'}</summary><ul>${iss.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul></details>
  <details open><summary>İçerik bekleyen yalnız-ad kayıtları (${kalan.length})</summary><p class="acik">${esc(kalan.join(' · '))}</p></details>
  <details><summary>Liste eşlemesi ve düzeltmeler (${LMAP.done} eşlendi)</summary><ul>${CLS.e.filter(e=>e.duzeltme).map(e=>'<li><b>'+esc(e.t)+'</b>: '+esc(e.duzeltme)+'</li>').join('')}</ul></details>
  <details open><summary>Geliştirme kuyruğu</summary><div class="tw"><table><thead><tr><th>No</th><th>Öncelik grubu</th><th>İş</th><th>Durum</th></tr></thead><tbody>${A.kuyruk.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')}</tbody></table></div></details>
  <details><summary>Atlas değişiklik kaydı</summary><ul>${A.degisiklik.map(([d,t])=>'<li><b>'+esc(d)+'</b> — '+esc(t)+'</li>').join('')}</ul></details>
  ${Object.entries(A.ozel).map(([t,h])=>`<details><summary>Kitapçık: ${esc(t)}</summary><div class="zengin">${kaynaksiz(h)}</div></details>`).join('')}
  <div class="satir"><button class="dg" type="button" id="durumClose">Kapat</button></div>`;
}
