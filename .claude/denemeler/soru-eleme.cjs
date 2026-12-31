/* Anatomi çalışması sorularının elemesi: node .claude/denemeler/soru-eleme.cjs  (site http://localhost:8123 adresinde açık olmalı: python3 -m http.server 8123)
   Her çoktan seçmeli soru 6 kez kurulur; seçenek sayısı, yinelenen seçenek, yanıtın soru kökünde yazması, başka uzuvdan seçenek, sinir–kas eşleşmesi denetlenir.
   Sonra her alandan birkaç soru yanıtlanır: yanıt sahnesi kurulmalı, sayfadan çıkınca model eski durumuna dönmeli. */
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}), p=await b.newPage({viewport:{width:900,height:560}}), hata=[]; p.on('pageerror',e=>hata.push('sayfa: '+e.message)); p.on('console',m=>m.type()==='error'&&hata.push('konsol: '+m.text()));
  await p.goto((process.env.ADRES||'http://localhost:8123')+'/#/calis',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>typeof CALIS!=='undefined'&&hazirMi,null,{timeout:120000});
  const r=await p.evaluate(()=>{ const H=CALIS_HAVUZ, L=H.eriskin(), h=[], say={}, UST=new Set(['omuz','humerus','onkol','el']), uz=k=>UST.has(SAHNE_OF[k])?'ust':SAHNE_OF[k]==='omurga'?'govde':'alt', kas=x=>H.KAS.find(k=>H.ad(k)===x);
    L.filter(o=>o.bic.includes('sec')).forEach(o=>{ say[o.alan]=(say[o.alan]||0)+1; for(let i=0;i<6;i++){ const q=H.kur(o,'sec'); if(!q){ h.push(o.id+': kurulamadı'); break; } const s=q.secenek; if(s.length!==4||new Set(s.map(sade)).size!==4||s.filter(x=>x===q.dogru).length!==1) h.push(o.id+': seçenekler '+s.join(' / '));
        if(q.bas!=='Hangi kas?'&&sade(q.bas)===sade(q.dogru)) h.push(o.id+': yanıt kökte');
        if(o.alan==='uyar'){ const k=kas(q.dogru); if(!H.uyarilan(o.k).includes(k)) h.push(o.id+': '+q.dogru+' bu sinirin kası değil'); s.filter(x=>x!==q.dogru).forEach(x=>{ if(H.uyarilan(o.k).includes(kas(x))) h.push(o.id+': yanlış seçenek de doğru: '+x); }); }
        if(o.alan==='uyar'||o.alan==='cift'||o.alan==='tutunan') s.forEach(x=>{ if(o.k!=='sn-aksesorius'&&uz(kas(x))!==uz(kas(q.dogru))&&uz(kas(x))!=='govde'&&uz(kas(q.dogru))!=='govde') h.push(o.id+': başka uzuv '+x); }); } });
    const kotu=[['sn-peroneal-derin','ks-biseps-femoris-kisa'],['sn-peroneal-yuzeyel','ks-biseps-femoris-kisa'],['sn-ulnar-derin','ks-fku'],['sn-rekurren','ks-fds']]; kotu.forEach(([s,k])=>{ if(H.uyarilan(s).includes(k)) h.push('eski hata döndü: '+s+' '+k); });
    const kimlik=new Set(L.map(o=>o.id)); if(kimlik.size!==L.length) h.push('yinelenen kimlik'); return {h:[...new Set(h)],say,hep:L.length}; });
  console.log(r.hep+' soru, çoktan seçmeli',r.say); hata.push(...r.h);
  for(const [id,bic,ne] of [['bilgi|omz-deltoid|sinir','sec','dogru'],['bilgi|sn-pin|uyar','sec','dogru'],['bilgi|ks-sartorius|bas','sec','ag'],['bilgi|sn-femoral|motor','sec','dogru'],['bilgi|ks-brakialis|islev','kart','ey']]){
    await p.evaluate(([id,bic])=>CALIS.basla([id],[bic]),[id,bic]); await p.waitForFunction(()=>CALIS.S&&CALIS.S.soru&&CALIS.S.soru.hazir,null,{timeout:60000});
    await p.evaluate(b=>{ if(b==='kart') [...document.querySelectorAll('button')].find(x=>x.textContent==='Yanıtı göster').click(); else CALIS.yanitla(true,CALIS.S.soru.dogru); },bic); await p.waitForTimeout(900);
    const y=await p.evaluate(ne=>{ const y=CALIS.S.soru.ys, v=y&&y[ne]; return !!(v&&(v.length||ne==='ey'))&&(document.getElementById('cyYazi')||{}).textContent; },ne); if(!y) hata.push(id+': yanıt sahnesi yok'); 
    if(ne==='ey'){ const a=await p.evaluate(()=>HRK.acik&&HRK.acik.aci); await p.waitForTimeout(700); const c=await p.evaluate(()=>HRK.acik&&HRK.acik.aci); if(a==null||a===c) hata.push('hareket oynamıyor'); if(process.env.KARE) await p.screenshot({path:process.env.KARE}); }
    await p.evaluate(()=>{ location.hash='#/'; }); await p.waitForTimeout(400); if(await p.evaluate(()=>!!HRK.acik)) hata.push(id+': çıkınca hareket açık kaldı'); }
  await b.close(); console.log(hata.length?'HATA\n'+hata.join('\n'):'tamam'); process.exit(hata.length?1:0); })();
