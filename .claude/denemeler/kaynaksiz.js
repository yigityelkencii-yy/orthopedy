// Sayfalarda kaynak numarası, kaynak listesi, "Kaynak farkı/durumu" ya da kitap sayfası kalmadı mı; künyeler #/kaynaklar sayfasında mı; grafi ve model lisansı yerinde mi.
// node kaynaksiz.js [port]   (hata varsa 1 ile biter)
const {chromium}=require('playwright'), port=process.argv[2]||8766;
(async()=>{ const b=await chromium.launch(), c=await b.newContext({viewport:{width:1400,height:900},reducedMotion:'reduce',serviceWorkers:'block'}), p=await c.newPage(), hata=[]; p.on('pageerror',e=>hata.push(String(e.stack).slice(0,260)));
  await p.goto(`http://127.0.0.1:${port}/#/dizin`); await p.waitForFunction(()=>typeof ekHazir!=='undefined'&&ekHazir&&hazirMi&&!yumusakSuren,null,{timeout:120000});
  const r=await p.evaluate(()=>{ const y=[], g=document.getElementById('sayfaGovde'), YASAK=/\[[KE]\d+|\b(?:KT|EB|LH|W)-[A-Z]{2}|Kaynak (?:fark|durumu|erişimi)|Kitap sayfaları|Anatomi kaynakları|\((?:s\. ?\d|PMC\d|PMID)|(?:Netter|Hoppenfeld|McRae|Miller|Tachdjian) s\. ?\d|StatPearls NBK/; sahneEsle=()=>{};
    const metin=()=>{ const k=g.cloneNode(true); k.querySelectorAll('p,li,dd,dt,td,h1,h2,small').forEach(x=>x.append(' ')); return k.textContent; }, ac=h=>{ history.replaceState(null,'',h); uygula(); };
    const L=[...KAYIT.map(o=>'#/kayit/'+o.id),...Object.keys(RINFO).map(YAPI),...BOLGELER.map(q=>'#/bolge/'+q.id),...Object.keys(A.lh).map(k=>'#/lauge-hansen/'+k),'#/cocuk','#/cocuk/6','#/calis','#/sinav','#/manset','#/dizin'];
    L.forEach(h=>{ ac(h); const m=metin().match(YASAK); if(m) y.push(h+': '+metin().slice(Math.max(0,m.index-40),m.index+60)); });
    KAYIT.forEach(o=>{ const m=(o.govde+o.ozet).match(/\[[KE]\d+/); if(m) y.push('arama metni: '+o.id); });
    [...CALIS_HAVUZ_KALEM()].forEach(([ad,t])=>{ const m=t.match(YASAK); if(m) y.push('çalışma: '+ad+': '+t.slice(0,140)); });
    function CALIS_HAVUZ_KALEM(){ try{ return [...CALIS_HAVUZ.eriskin(),...CALIS_HAVUZ.cocuk()].map(o=>[CALIS_HAVUZ.adi(o),JSON.stringify([CALIS_HAVUZ.ozet(o),o.bic.includes('kart')?CALIS_HAVUZ.kur(o,'kart'):''].map(x=>x&&x.yanit||x))]); }catch(e){ y.push('çalışma havuzu okunamadı: '+e.message); return []; } }
    ac('#/kaynaklar'); const say=[...g.querySelectorAll('.kyn summary')].map(s=>s.textContent); if(say.length!==5) y.push('kaynaklar sayfası: '+say); const f=g.querySelector('.suz'); f.value='schatzker'; f.oninput(); if(g.querySelectorAll('.kyn .kaynak li li').length<4) y.push('kaynaklar sayfasında süzme çalışmıyor');
    ac('#/kayit/schatzker'); if((metin().match(/Lisans: CC/g)||[]).length<6) y.push('grafi lisansı eksik'); if(!/BodyParts3D[\s\S]*Z-Anatomy/.test(document.getElementById('menu').textContent)) y.push('model lisansı eksik'); return {n:L.length,say,y}; });
  await b.close(); [...r.y,...hata].slice(0,40).forEach(x=>console.log('HATA  '+x)); console.log(r.n+' sayfa; '+r.say.join(', ')); process.exit(r.y.length||hata.length?1:0); })();
