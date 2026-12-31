/* Anatomi çalışması: #/calis başlangıç, #/calis/soru süren çalışma, #/calis/sonuc sonuç; #/calis/bolge/<bölge> ve #/calis/cocuk seçimi hazırlayıp başlangıcı açar.
   Sorular js/calis-havuz.js'te site kayıtlarından çalışma anında üretilir; kemik noktaları js/calis-nokta.js. Görünüş js/sinav.js ile ortaktır (.sn sınıfları).
   İlerleme yalnız bu tarayıcıda durur (anatomi-calis): yanlış yapılan aynı çalışmada yeniden, doğru yapılan 1, 3, 7, 16 ve 35 gün sonra sorulur. */
'use strict';
(()=>{
  const yumMu=o=>o.tur==='kas'||o.tur==='sinir'||o.tur==='damar', boru=o=>o.tur==='sinir'||o.tur==='damar', tabaka=o=>o.tur==='damar'?SID[o.k].katman:o.tur;
  const H=CALIS_HAVUZ, DEPO='anatomi-calis', ARA=[1,1,3,7,16,35], OGRENDI=3, KONU=[['kemik','Kemikler'],['kas','Kaslar'],['sinir','Sinirler'],['damar','Damarlar']], BICIM=[['bul','Modelde bul'],['ad','İşaretleneni adlandır'],['sec','Çoktan seçmeli'],['kart','Kart']];
  const rast=n=>Math.floor(Math.random()*n), cocukMu=()=>YAS==='cocuk', gun=()=>{ const d=new Date(); return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5); };
  /* k: soru kimliği → [kutu 0–5, yeniden sorulacağı gün, doğru, yanlış, kutunun değiştiği gün] */
  const kayitMi=v=>Array.isArray(v)&&v.length===5&&v.every(Number.isFinite)&&v[0]>=0&&v[0]<ARA.length, sec_=(l,hep)=>{ const v=Array.isArray(l)?hep.map(x=>x[0]).filter(x=>l.includes(x)):[]; return v.length?v:hep.map(x=>x[0]); };
  const depo=(()=>{ let o={}; try{ o=JSON.parse(localStorage.getItem(DEPO))||{}; }catch(e){} return {b:Array.isArray(o.b)?o.b.filter(x=>BOLGE[x]):[],konu:sec_(o.konu,KONU),bic:sec_(o.bic,BICIM),n:[10,20,0].includes(o.n)?o.n:10,k:o.k&&typeof o.k==='object'?Object.fromEntries(Object.entries(o.k).filter(x=>kayitMi(x[1]))):{}}; })();
  const yaz=()=>{ try{ localStorage.setItem(DEPO,JSON.stringify(depo)); return true; }catch(e){ return false; } };
  const durum=id=>depo.k[id]||[0,0,0,0,0], goruldu=id=>!!depo.k[id], ogrenildi=id=>durum(id)[0]>=OGRENDI, vakti=id=>goruldu(id)&&durum(id)[1]<=gun();
  let soylendi=false; function isle(id,dogru){ const q=durum(id).slice(), g=gun(); if(dogru){ q[2]++; if(q[4]!==g){ q[0]=Math.min(5,q[0]+1); q[4]=g; } q[1]=Math.max(q[1],g+ARA[q[0]]); } else { q[3]++; q[0]=0; q[1]=q[4]=g; } depo.k[id]=q; if(!yaz()&&!soylendi){ soylendi=true; note('Çalışma ilerlemeniz bu cihaza kaydedilemiyor; sayfa kapanınca kaybolur. Menüden yedeğini alın.'); } }
  const donus=o=>{ const n=durum(o.id)[1]-gun(); return n<=0?(S&&S.donen.some(x=>x.o===o)?'Birkaç soru sonra yeniden sorulacak.':'Bugün yeniden sorulacak.'):n===1?'Yarın yeniden sorulacak.':n+' gün sonra yeniden sorulacak.'; };

  /* ---------- kalemler: modeli olmayan yapı modelde sorulmaz ---------- */
  const agVar=k=>modelYapi(k)||(byRegion[k]||[]).length>0;
  function kalemler(){ if(cocukMu()) return COCUK.hazir?H.cocuk():[]; return hazirMi?H.eriskin().filter(o=>!yumMu(o)||!/^(bul|ad)$/.test(o.bic[0])||agVar(o.k)):[]; }
  const bicimi=(o,l)=>o.bic.filter(b=>l.includes(b)), konuUygun=o=>cocukMu()||depo.konu.includes(o.konu);
  const uygunlar=()=>kalemler().filter(o=>konuUygun(o)&&bicimi(o,depo.bic).length), bolgede=(l,b)=>b.length?l.filter(o=>o.b.some(x=>b.includes(x))):l;
  const yapisi=o=>o.tur==='nokta'?'n/'+o.n.id:o.tur==='kemik'||o.tur==='plak'?o.k+'/'+o.etiket:o.tur==='yas'?'y/'+o.mer:o.tur==='yaklasim'?o.id:o.k;

  /* ---------- çalışma ---------- */
  let S=null, sira=0, onceki=null;
  /* vakti gelenler, sonra yeniler, sonra kalanlar; her öbekte biçimler ve konular sırayla karışır */
  function siraYap(l,bic){
    const ob=[[],[],[]]; l.forEach(o=>ob[vakti(o.id)?0:goruldu(o.id)?2:1].push(o));
    return ob.flatMap((x,i)=>{ if(i===2) return H.karis(x).sort((a,b)=>durum(a.id)[1]-durum(b.id)[1]); const g=new Map(); H.karis(x).forEach(o=>{ const a=o.konu+bicimi(o,bic)[0]; if(!g.has(a)) g.set(a,[]); g.get(a).push(o); }); const d=H.karis([...g.values()]), y=[]; while(d.some(q=>q.length)) d.forEach(q=>q.length&&y.push(q.shift())); return y; });
  }
  function basla(l,n,bic){ S={kuyruk:siraYap(l,bic),bic,n:n?Math.min(n,l.length):0,yas:YAS,b:depo.b.slice(),no:0,yanit:0,dogru:0,yanlis:[],donen:[],son:null,soru:null,bitti:false}; return siradaki(); }
  function siradaki(){
    for(let deneme=0;deneme<60;deneme++){
      const kalan=S.n?S.n-S.no:1e9, don=S.donen.findIndex(x=>x.ne<=S.yanit||!S.kuyruk.length||kalan<=0); let o, tekrar=false;
      if(don>=0){ o=S.donen.splice(don,1)[0].o; tekrar=true; }
      else { if(kalan<=0||!S.kuyruk.length) return false; const i=S.kuyruk.findIndex(x=>yapisi(x)!==S.son); o=S.kuyruk.splice(Math.max(0,i),1)[0]; }
      const f=bicimi(o,S.bic), bic=f.length>1&&(durum(o.id)[0]>2||durum(o.id)[0]>0&&Math.random()<.4)?f[1]:f[0], q=H.kur(o,bic)||f.map(x=>H.kur(o,x)).find(Boolean); if(!q) continue;
      if(!tekrar) S.no++; S.son=yapisi(o); const bb=o.b.filter(b=>S.b.includes(b)), bl=bb.length?bb:o.b; S.soru={...q,bolge:bl[rast(bl.length)]||null,tekrar,secim:null,acildi:false,hazir:false,bitti:false,gizli:new Set()}; return true; }
    return false;
  }
  const sonMu=()=>!S.donen.length&&(S.n?S.no>=S.n:!S.kuyruk.length);
  function yanitla(dogru,secim,ek){
    const s=S.soru; if(!s||s.bitti) return; Object.assign(s,{bitti:true,dogruMu:dogru,secim},ek); S.yanit++; if(!s.tekrar&&dogru) S.dogru++; if(!s.tekrar) S.ilk=(S.ilk||0)+1;
    isle(s.o.id,dogru); if(!dogru){ if(!S.yanlis.some(x=>x.o===s.o)) S.yanlis.push(s); s.kez=(S.kez||(S.kez=new Map())).get(s.o)||0; S.kez.set(s.o,s.kez+1); if(s.kez<2) S.donen.push({o:s.o,ne:S.yanit+3}); }
    if(dar()&&sayfa.dataset.boy!=='yarim') sayfa.dataset.boy='yarim'; ciz_(); resize(); yanitSahne(); if(dar()&&s.bic==='bul'&&s.hazir){ s.yon=camera.position.clone().sub(controls.target).normalize().toArray(); cerceve(s.o,{...s,bic:'ad'}); } vurgula(); const h=$('snSonuc'); if(h){ h.focus({preventScroll:true}); if(s.bic!=='bul'&&(dar()||innerHeight<560)) h.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'}); }
  }
  const basaOdak=()=>{ const h=govde.querySelector('h1'); if(h) h.focus({preventScroll:true}); }, gec=h=>{ history.replaceState(null,'',h); uygula(); };
  function ileri(){ if(!S||!S.soru||!S.soru.bitti) return; if(!siradaki()) return bitir(); if(dar()) sayfa.dataset.boy='yarim'; soruAc(); }
  function soruAc(){ ciz_(); govde.scrollTop=0; basaOdak(); resize(); sahneKur(); }
  function bitir(){ hareketDur(); sira++; if(!S.yanit) S=null; else { S.bitti=true; S.soru=null; } gec(S?'#/calis/sonuc':'#/calis'); basaOdak(); }

  /* ---------- sahne ---------- */
  const mm=p=>new THREE.Vector3(p[0]*.001,p[1]*.001,p[2]*.001), sagda=m=>m.userData.side!=='L', etk=u=>u.k+'/'+u.label;
  const RENK={sor:0x7a4be0,dogru:0x1f9d63,yanlis:0xe08a1e}; let ortu=[];
  function ortuSil(){ ortu.forEach(m=>{ root.remove(m); m.material.dispose(); if(m.userData.geo) m.geometry.dispose(); }); ortu=[]; }
  function boya(ms,renk){ ms.forEach(m=>{ const mt=new THREE.MeshStandardMaterial({color:hx(renk),roughness:.55,emissive:hx(renk),emissiveIntensity:.22,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}), y=new THREE.Mesh(m.geometry,mt); y.renderOrder=4; y.userData.asil=m; y.raycast=()=>{}; root.add(y); ortu.push(y); }); }
  function isaret(p,renk){ const uz=(camTween?camTween.r1:camera.position.distanceTo(controls.target))*(dar()?.0085:.006); [[1.45,0xffffff,THREE.BackSide],[1,renk,THREE.FrontSide]].forEach(([k,r,yuz])=>{ const g=new THREE.SphereGeometry(uz*k,20,14), y=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:hx(r),side:yuz,toneMapped:false})); y.position.copy(p); y.userData.geo=true; y.raycast=()=>{}; y.renderOrder=5; root.add(y); ortu.push(y); }); }
  /* soru yapısının ağları */
  const agi=o=>yumMu(o)?(byRegion[o.k]||[]).filter(sagda):o.tur==='plak'?COCUK.m.filter(m=>sagda(m)&&m.userData.ad===o.etiket):o.tur==='kemik'?parts.filter(m=>!m.userData.soft&&sagda(m)&&etk(m.userData)===o.k+'/'+o.etiket):[];
  /* birden çok bölgeden geçen yapı her soruda bunlardan birinde sorulur; seçilen bölge varsa yalnız orada */
  const bolgesi=o=>S&&S.soru&&S.soru.o===o?S.soru.bolge:o.b[0]||null;
  /* o bölgenin aynı türden bütün yapıları birlikte görünür */
  function gorunen(o){ if(!yumMu(o)||cocukMu()) return new Set(); const b=bolgesi(o); return new Set([o.k,...H.eriskin().filter(x=>x.tur===o.tur&&tabaka(x)===tabaka(o)&&x.bic[0]==='bul'&&x.b.includes(b)&&agVar(x.k)).map(x=>x.k)]); }
  const goster=o=>agVar(o.k)&&(o.tur==='kas'&&S.soru.o===o&&!(o.alan==='cift'&&!S.soru.bitti)||boru(o));
  let sahnede=null;   // o an sahnede duran: {goster:Set, gizli:Set}
  const uygulaLayers=applyLayers;
  applyLayers=function(){ uygulaLayers(); if(!sahnede||D.sayfa!=='calis') return; SOFT.forEach(m=>{ const u=m.userData, v=sahnede.goster.has(u.k)&&u.side!=='L'&&!sahnede.gizli.has(u.k); m.visible=v; if(v){ matAyar(m,sahnede.saydam===u.k?.3:1); m.renderOrder=1; } }); ciz(true); };
  function katman(o){
    Object.assign(LAY,{kemik:true,kas:false,tendon:false,bag:false,menisk:false,sinir:false,arter:false,ven:false,deltoid:false,opacity:1,kesit:'yok',tutunma:false,govde:true,aksesuar:false}); Object.keys(LAY.bolge).forEach(b=>LAY.bolge[b]=false); Object.assign(SELX,{k:null,ek:null,mode:'yok',side:'R'}); D.taraf='R'; sel={k:null,side:null}; hover={k:null,side:null};
    const g=o&&goster(o)?gorunen(o):new Set(); sahneBolge=o&&o.k?SAHNE_OF[o.k]:null; if(o&&o.b.length){ const b=BOLGE[bolgesi(o)]; if(b) sahneBolge=SAHNE_OF[b.k[0]]; }
    if(g.size){ LAY[tabaka(o)]=true; g.forEach(k=>{ const q=GK[SID[k].grup]; if(q) LAY.bolge[q]=true; }); } sahnede={goster:g,gizli:S&&S.soru?S.soru.gizli:new Set()}; applyLayers();
  }
  /* hedefin öne bakan noktalarından göze giden ışınların kaçı başka bir yapıya takılmıyor */
  const isin=new THREE.Raycaster();
  function acikMi(ms,yon,engel){
    const d=new THREE.Vector3(...yon).normalize(), p=new THREE.Vector3(), n=new THREE.Vector3(), say=new Map(); let on=0, acik=0;
    ms.forEach(m=>{ const P=m.geometry.attributes.position, N=m.geometry.attributes.normal, a=Math.max(1,Math.floor(P.count/(46/ms.length))); for(let i=a>>1;i<P.count;i+=a){ if(N&&n.fromBufferAttribute(N,i).normalize().dot(d)<.15) continue; on++; p.fromBufferAttribute(P,i).add(rootBase).addScaledVector(d,.0015); isin.set(p,d); isin.far=1.2; const v=isin.intersectObjects(engel,false); if(!v.length) acik++; else new Set(v.map(h=>h.object)).forEach(q=>say.set(q,(say.get(q)||0)+1)); } });
    return {pay:on?acik/on:0,say}; }
  const YONLER=[[0,0,1],[0,0,-1],[-1,0,0],[1,0,0],[-.7,0,.7],[-.7,0,-.7],[.7,0,.7],[.7,0,-.7]];
  function engeller(ms){ const c=new Set(ms); return [...SOFT.filter(m=>m.visible),...parts.filter(m=>!m.userData.soft&&m.userData.hop!==0),...ctxMeshes.filter(m=>(m.userData.hop==null?1:m.userData.hop)>.5),...(COCUK.g&&COCUK.g.visible?COCUK.m:[])].filter(m=>!c.has(m)); }
  /* en öğretici yön yeterince açıksa o, değilse en açık yön; hiçbirinden görünmüyorsa üstteki kaslar kaldırılır */
  function yonSec(o,ms,s){
    const ilk=o.tur==='nokta'?o.n.yon:o.tur==='plak'?YON[o.k]:YON[o.k]||YON_BOLGE[bolgesi(o)]||[0,0,1]; if(!ms.length||o.tur==='nokta') return ilk||[0,0,1]; let E=engeller(ms), iyi={yon:ilk||[0,0,1],...acikMi(ms,ilk||[0,0,1],E)};
    const el_=(yumMu(o))&&YON[o.k]&&new THREE.Vector3(...YON[o.k]).normalize(), aday=el_?YONLER.filter(y=>new THREE.Vector3(...y).normalize().dot(el_)>.45):YONLER;   // elle seçilmiş yön varsa ondan uzaklaşılmaz
    if(iyi.pay<.45) aday.forEach(y=>{ const q=acikMi(ms,y,E); if(q.pay>iyi.pay+.08) iyi={yon:y,...q}; });
    for(let i=0;i<6&&iyi.pay<.4;i++){ const [m]=[...iyi.say].filter(x=>x[0].userData.soft).sort((a,b)=>b[1]-a[1])[0]||[]; if(!m) break; s.gizli.add(m.userData.k); E=E.filter(x=>x.userData.k!==m.userData.k); iyi={yon:iyi.yon,...acikMi(ms,iyi.yon,E)}; }
    if(s.gizli.size) applyLayers(); return iyi.yon; }
  const bolgeAg=b=>!b||!BOLGE[b]?[]:BOLGE[b].k.flatMap(k=>cocukMu()&&COCUK.k.has(k)?COCUK.m.filter(m=>sagda(m)&&(m.userData.k===k||m.userData.tur!=='kemik'&&m.userData.r.includes(k))):taraflilar(k,'R')).filter(m=>m.geometry);
  function cerceve(o,s){ const ms=agi(o), b=bolgesi(o), kem=o.tur==='nokta'?s.bic==='bul'?bolgeAg(b):taraflilar(o.k,'R'):bolgeAg(b), yon=s.yon||(s.yon=yonSec(o,ms,s)), l=boru(o)&&s.bic==='bul'?kem:yumMu(o)?goster(o)?[...ms,...(s.bic==='bul'?kem:[])]:kem:o.tur==='plak'&&s.bic==='ad'?ms:kem.length?kem:ms;
    if(!l.length) return setView('on'); odakla(l,yon,'R',o.tur==='plak'&&s.bic==='ad'?3.2:o.tur==='nokta'&&s.bic!=='bul'?1.35:1.16); }
  function perde(on,x){ let p=$('snPerde'); if(!p&&on){ p=el('div'); p.id='snPerde'; p.setAttribute('aria-hidden','true'); p.append(el('i'),el('span')); sahneEl.append(p); } if(p){ p.hidden=!on; if(on) p.lastChild.textContent=x||'Hazırlanıyor'; } sahneEl.classList.toggle('sn-bekle',!!on); }
  function vurgula(){
    ortuSil(); const s=S&&S.soru; if(!s||!s.hazir) return; const o=s.o, ms=agi(o).filter(m=>m.userData.cocuk||!m.userData.soft||m.visible), renk=!s.bitti?RENK.sor:s.bic==='bul'?RENK.dogru:RENK.sor;
    if(s.bitti||s.bic!=='bul'&&o.alan!=='cift'){ if(o.tur==='nokta'){ const p=mm(o.n.p[0]); isaret(p,renk); } else if(!(sahnede&&sahnede.saydam===o.k||s.ys&&(s.ys.ag||s.ys.ey))) boya(ms,renk); }
    if(s.ys){ const y=s.ys; boya(yapiAg(y.dogru),RENK.dogru); boya(yapiAg(y.yanlis),RENK.yanlis); if(y.ag) boya(y.ag,RENK.dogru); }
    if(s.bitti&&s.yanlisAg) boya(s.yanlisAg,RENK.yanlis); if(s.bitti&&s.yanlisYer) isaret(s.yanlisYer,RENK.yanlis); ciz(true); }
  function hazirla(s){ s.hazir=true; vurgula(); perde(false); govde.querySelectorAll('.cl-bek').forEach(b=>{ b.disabled=false; b.classList.remove('cl-bek'); }); const d=$('snDur'); if(d) d.textContent=''; }
  function sahneKur(){
    const s=S&&S.soru, j=++sira; if(!s||!hazirMi) return; if(!onceki) onceki={LAY:{...LAY,bolge:{...LAY.bolge}},taraf:D.taraf}; s.hazir=false; s.yon=null; s.ys=undefined; hareketDur(); ortuSil(); note(''); const o=s.o, sor=/^(bul|ad)$/.test(s.bic), t0=performance.now();
    const cocukBekle=cocukMu()&&!COCUK.hazir; perde(true,cocukBekle?'Çocuk iskeleti yükleniyor':'Hazırlanıyor'); katman(o); const gerek=()=>cocukMu()?COCUK.hazir:!goster(o)||[...sahnede.goster].every(k=>!modelYapi(k)||(byRegion[k]||[]).length)||agi(o).length>0&&performance.now()-t0>4000;
    const adim=()=>{ if(j!==sira||!S||S.soru!==s||D.sayfa!=='calis') return;
      if(!gerek()){ const g=performance.now()-t0; if(g>600) perde(true,cocukMu()?'Çocuk iskeleti yükleniyor':o.tur==='damar'?'Damar modeli yükleniyor':'Kas ve sinir modeli yükleniyor'); const dustu=g>400&&(cocukMu()?!cocukIs:modelGerek().some(b=>!PAKET[b].is)); if(g<30000&&!dustu) return setTimeout(adim,120);
        note('Model yüklenemedi. İnternet bağlantınızı denetleyin.'); if(sor){ sira++; perde(false); S.soru=null; S.kirik=(S.kirik||0)+1; S.kuyruk=S.kuyruk.filter(x=>x.tur!==o.tur||!/^(bul|ad)$/.test(x.bic[0])); if(!s.tekrar) S.no--; if(siradaki()) return soruAc(); return bitir(); } }
      try{ if(cocukMu()||goster(o)) applyLayers(); cerceve(o,s); if(camTween){ camTween.ms=0; } camHist.length=0; }catch(e){ console.error(o.id+' gösterilemedi',e); }
      hazirla(s); if(s.bitti||s.acildi) yanitSahne(); if(s.gizli.size&&sor) note((s.gizli.size>1?s.gizli.size+' yüzeyel kas':'Bir yüzeyel kas')+' gizlendi.'); };
    setTimeout(adim,reduce?10:90);
  }

  /* ---------- yanıt sahnesi: yanıt verilince soru modelde de yanıtlanır ----------
     sinir: kas saydamlaşır, siniri yeşil; uyar/tutunan: doğru kas yeşil, seçilen yanlış kas turuncu; motor: sinirin uyardığı kaslar yeşil;
     başlangıç/sonlanma: kasın o ucunun modelde kemiğe değdiği yüz yeşil ve yakından; işlev: kas kasılır (js/hareket.js, eylemin ilki; peroneus longusta kayıttaki işlev o eylem olmadığından gösterilmez).
     Yalnız sitenin kendi modeli kullanılır; gösterilemeyen uç ya da yapı sessizce atlanır, açıklama yazılmaz. */
  const kasBul=x=>x&&H.KAS.find(k=>H.ad(k)===x), 
    /* modelde o ucun yeri kayıttaki yeri tam karşılamayan ya da görünmeyenler (180 görüntü tek tek bakılarak ayıklandı) */
    UCSUZ=/^(omz-deltoid|ks-(edb|ehb|epb|ehl|fhl|fdl|fpl|ekrb|peroneus-tertius|abduktor-digiti-minimi-ayak|serratus-anterior|latissimus-dorsi|trapezius|pektoralis-major|levator-skapula|romboid-minor|supinator|psoas-major))\|bas$|^ks-(peroneus-longus|fhl|fdl|iliakus|gemellus-inferior|adduktor-longus|fhb|semimembranosus)\|son$|^ks-(lumbrikal|kuadratus-plantae|palmaris)/;
  function yanitNe(s){ const o=s.o, y={dogru:[],yanlis:[],uc:null,yazi:''}; if(cocukMu()||s.bic==='bul'||s.bic==='ad') return null; const deg=s.dogru;
    if(o.alan==='sinir'&&o.tur==='kas'){ y.dogru=H.sinirKim(deg||(H.ozet(o).find(x=>x[0]==='Sinir')||[])[1]||''); y.yanlis=s.secim&&!s.dogruMu?H.sinirKim(s.secim):[]; if(y.dogru.length) y.yazi='Modelde yeşil: '+y.dogru.map(H.ad).join(', ')+(y.yanlis.length?'. Turuncu: '+y.yanlis.map(H.ad).join(', '):'')+'.'; }
    else if(o.alan==='uyar'||o.alan==='tutunan'){ const a=kasBul(s.dogru), b=!s.dogruMu&&kasBul(s.secim); if(a) y.dogru=[a]; if(b) y.yanlis=[b]; if(a) y.yazi='Modelde yeşil: '+H.ad(a)+(b?'. Turuncu: '+H.ad(b):'')+'.'; }
    else if(o.alan==='motor'){ y.dogru=H.uyarilan(o.k); if(y.dogru.length) y.yazi='Modelde yeşil: '+y.dogru.map(H.ad).join(', ')+'.'; }
    else if((o.alan==='bas'||o.alan==='son')&&!UCSUZ.test(o.k+'|'+o.alan)){ y.uc=o.alan; }
    else if(o.alan==='islev'){ const K=HRK.kas[o.k]; if(K&&K.ey&&K.ey.length&&o.k!=='ks-peroneus-longus') y.ey=K.ey[0]; }
    return y.dogru.length||y.uc||y.ey?y:null; }
  /* kasın bir ucu: kemiğe 4,5 mm'den yakın ve kasın o yarısında duran yüzler */
  function ucAg(k,uc){ const K=HRK.kas[k]; if(!K||!(K.b||[]).length||!(K.s||[]).length) return null; const ms=(byRegion[k]||[]).filter(sagda), v=new THREE.Vector3(), topla=(l,sn,es)=>{ const f=l.map(b=>HRK.arama(HRK.yan_(b,'R'))); return ms.map(m=>{ const p=m.geometry.attributes.position, o=new Float32Array(p.count); for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i); let e=1; if(!sn||sn(x*1000,y*1000,z*1000)) f.forEach(a=>{ const r=a(x,y,z); if(r&&r.u<e) e=r.u; }); o[i]=e<(es||.0045)?1:0; } return o; }); };
    const B=topla(K.b,K.sinir,K.ucB), S_=topla(K.s,K.sinirS,K.ucS), orta=T=>{ const c=new THREE.Vector3(); let n=0; ms.forEach((m,j)=>{ const p=m.geometry.attributes.position; for(let i=0;i<p.count;i++) if(T[j][i]){ c.add(v.fromBufferAttribute(p,i)); n++; } }); return n?c.divideScalar(n):null; };
    const T=uc==='bas'?B:S_, O=uc==='bas'?S_:B, a=orta(T), b=orta(O); if(!a||!b||a.distanceTo(b)<.008) return null; const L=[], yon=b.clone().sub(a), uz2=yon.lengthSq();
    ms.forEach((m,j)=>{ const g=m.geometry, p=g.attributes.position, ix=(g.userData.sik||g.index).array, y=[], t=i=>T[j][i]&&v.fromBufferAttribute(p,i).sub(a).dot(yon)<uz2*.35; for(let i=0;i<ix.length;i+=3) if(t(ix[i])+t(ix[i+1])+t(ix[i+2])>1) y.push(ix[i],ix[i+1],ix[i+2]); if(!y.length) return; const n=new THREE.BufferGeometry(); n.setAttribute('position',p); n.setAttribute('normal',g.attributes.normal); n.setIndex(y); const kutu=new THREE.Box3(); y.forEach(i=>kutu.expandByPoint(v.fromBufferAttribute(p,i))); n.boundingBox=kutu; n.computeBoundingSphere(); L.push({geometry:n,userData:{}}); }); return L.length?L:null; }
  const yaziKoy=(y,x)=>{ y.yazi=x; const p=$('cyYazi'); if(p) p.textContent=x; };
  const yapiAg=l=>l.flatMap(k=>(byRegion[k]||[]).filter(sagda));
  function yanitSahne(){ const s=S&&S.soru; if(!s||!(s.bitti||s.acildi)||!s.hazir||s.ys!==undefined) return; const o=s.o, y=s.ys=yanitNe(s); if(!y||!sahnede) return;
    const hep=[...new Set([...(yumMu(o)?[o.k]:[]),...y.dogru,...y.yanlis])]; s.gizli.clear(); sahnede.goster=new Set(hep); sahnede.saydam=o.alan==='sinir'?o.k:null; hep.forEach(k=>{ LAY[tabaka({tur:SID[k].katman==='sinir'?'sinir':'kas',k})]=true; const q=GK[SID[k].grup]; if(q) LAY.bolge[q]=true; }); applyLayers();
    const son=()=>{ if(!S||S.soru!==s||D.sayfa!=='calis') return; applyLayers(); if(y.uc) y.ag=ucAg(o.k,y.uc); vurgula(); const kas=yapiAg([o.k]), dg_=yapiAg(y.dogru); if(y.ey) return hareketBas(s,y);
      const cer=y.ag?y.ag:o.alan==='sinir'?kas:o.alan==='tutunan'?[...dg_,...yapiAg(y.yanlis)]:dg_, hedef=y.ag||dg_; if(!cer.length) return; if(y.uc&&!y.ag) return; let yon=s.yon||[0,0,1]; const E=engeller([...hedef,...kas]); let iyi=acikMi(hedef,yon,E); if(iyi.pay<.6) YONLER.forEach(q=>{ const r=acikMi(hedef,q,E); if(r.pay>iyi.pay+.06){ iyi=r; yon=q; } }); if(y.uc&&iyi.pay<.25){ y.ag=null; vurgula(); return; } odakla(cer,yon,'R',y.ag?2.6:1.2); camHist.length=0; if(y.uc) yaziKoy(y,'Modelde yeşil: kasın '+(y.uc==='bas'?'başladığı':'sonlandığı')+' uç.'); ciz(true); };
    const var_=()=>hep.every(k=>!modelYapi(k)||(byRegion[k]||[]).length), t0=performance.now(), bek=()=>var_()||performance.now()-t0>8000?son():S&&S.soru===s&&setTimeout(bek,120); bek(); }
  /* işlev kartı: kas iki kez kasılıp gevşer, sonra durur; azaltılmış harekette kasılı durur */
  let har=0; function hareketDur(){ har++; if(HRK.acik&&!HRKA.ey) HRK.kapat(); }
  function hareketBas(s,y){ const e=y.ey, h=HRK.HAR[e[0]], hiz=2300, j=++har, f=x=>x*x*(3-2*x); try{ const H_=HRK.hareket(h.e,'R'); HRK.kur(H_); const yn=h.yan||1; HRK.secKas(s.o.k,e[1]*yn,e[2]*yn); HRKA.odak(e,h,H_,s.o.k); camHist.length=0; yaziKoy(y,'Modelde: '+h.ad+'.'); let t0=0;
      const koy=a=>{ HRK.acik.t=a; HRK.koy((e[1]+(e[2]-e[1])*a)*yn); ciz(true); }; if(reduce) return koy(1); koy(0); const adim=t=>{ if(j!==har||!S||S.soru!==s||D.sayfa!=='calis'||!HRK.acik) return; t0=t0||t; const q=(t-t0)/hiz; if(q>=4) return koy(0); const u=q%2; koy(f(u<1?u:2-u)); requestAnimationFrame(adim); }; requestAnimationFrame(adim); }catch(x){ console.error(s.o.id+' hareketi gösterilemedi',x); hareketDur(); } }

  /* ---------- modele dokunma: yalnız “modelde bul” sorusunda ---------- */
  let dok=null; const isinPx=(x,y)=>{ const r=canvas.getBoundingClientRect(); ndc.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1); isin.setFromCamera(ndc,camera); isin.far=Infinity; return isin; };
  const kemikler=()=>[...parts.filter(m=>!m.userData.soft&&m.visible&&m.userData.hop!==0),...ctxMeshes.filter(m=>m.visible&&m.material.opacity>.9),...(COCUK.g&&COCUK.g.visible?COCUK.m:[])];
  function vur(x,y,l){ return isinPx(x,y).intersectObjects(l,false)[0]||null; }
  /* ince yapılar: parmağın çevresindeki en yakın isabet; kemiğin arkasında kalan sayılmaz */
  function cevreden(x,y,l,uzak){ const K=kemikler(); for(const r of [0,6,12,18,uzak].filter(r=>r<=uzak)) for(let i=0;i<(r?12:1);i++){ const a=i*Math.PI/6, X=x+Math.cos(a)*r, Y=y+Math.sin(a)*r, h=vur(X,Y,l); if(!h) continue; const k=vur(X,Y,K.filter(m=>!l.includes(m))); if(!k||k.distance>h.distance-.002) return h; } return null; }
  const de=t=>{ note(t); ipucuGizle(); };
  function dokun(x,y){
    const s=S.soru, o=s.o; if(yumMu(o)){
      const l=SOFT.filter(m=>m.visible), h=boru(o)?cevreden(x,y,l,24):vur(x,y,[...l,...kemikler()]); if(!h) return; const u=h.object.userData; if(!u.soft) return de('Kemiğe dokundunuz. '+({kas:'Kasa',sinir:'Sinire',damar:'Damara'})[o.tur]+' dokunun.');
      if(u.k===o.k) return yanitla(true,u.k); if(o.tur==='sinir'&&(H.akraba(u.k,o.k)||!H.eriskin().some(q=>q.id==='bul|'+u.k))) return de(H.ad(u.k)+': aynı sinirin başka bölümü. Soruyu yeniden okuyun.');
      return yanitla(false,H.ad(u.k),{yanlisAg:(byRegion[u.k]||[]).filter(m=>m.visible)}); }
    if(o.tur==='plak'){ const l=COCUK.m, ayni=l.filter(m=>m.userData.tur===(o.cins==='fiz'?'fiz':'epifiz')||o.cins!=='fiz'&&m.userData.tur==='risser'), h=cevreden(x,y,ayni,14)||vur(x,y,kemikler()); if(!h) return; const u=h.object.userData;
      if(u.ad===o.etiket) return yanitla(true,u.ad); if(!u.cocuk||u.tur==='kemik') return de(o.cins==='fiz'?'Büyüme plağına dokunun: mavi bölümler.':'Epifize ya da apofize dokunun: turuncu bölümler.'); if(u.kod===o.kod) return de('Komşu bölüme dokundunuz. '+(o.cins==='fiz'?'Mavi büyüme plağına':'Turuncu epifize')+' dokunun.');
      return yanitla(false,u.ad,{yanlisAg:[h.object]}); }
    const h=vur(x,y,kemikler())||cevreden(x,y,kemikler(),12); if(!h) return; const u=h.object.userData; if(u.ctx||!RINFO[u.k]) return de('Bu bölüm sorulmuyor. Aranan yapıya dokunun.');
    if(o.tur==='kemik'){ if(u.k===o.k&&u.label===o.etiket) return yanitla(true,u.label); if(H.benzer(u.k,o.k)) return de('Komşu bölüm: '+u.label+'. Sınırı modelde yaklaşıktır, bir daha deneyin.'); return yanitla(false,u.label,{yanlisAg:[h.object]}); }
    /* nokta: yüzeydeki yer, sol yan aynalanır */
    const w=root.worldToLocal(h.point.clone()), q=[-Math.abs(w.x)*1000,w.y*1000,w.z*1000], uz=n=>Math.min(...n.p.map(p=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]))), d=uz(o.n), yakin=H.nokta.filter(n=>n!==o.n&&uz(n)<n.r&&uz(n)/n.r<d/o.n.r).sort((a,b)=>uz(a)-uz(b))[0];
    if(d<=o.n.r*1.25&&!yakin) return yanitla(true,o.n.ad); if(!yakin&&d<o.n.r*2.6&&!s.yakin){ s.yakin=true; return de('Çok yakın. Bir daha deneyin.'); }
    return yanitla(false,yakin?yakin.ad:u.label,{yanlisYer:w}); }
  const bulAcik=()=>D.sayfa==='calis'&&ekran()==='soru'&&S.soru.bic==='bul'&&S.soru.hazir&&!S.soru.bitti;
  canvas.addEventListener('pointerdown',e=>{ dok=e.isPrimary?{x:e.clientX,y:e.clientY,t:e.pointerId}:null; });
  canvas.addEventListener('pointerup',e=>{ const b=dok; dok=null; if(!b||b.t!==e.pointerId||e.button!==0||Math.hypot(e.clientX-b.x,e.clientY-b.y)>8||!bulAcik()) return; dokun(e.clientX,e.clientY); });

  /* ---------- sayfalar ---------- */
  const ekran=()=>{ const e=D.ek[0]; return S&&!S.bitti&&S.soru&&S.yas===YAS&&e==='soru'?'soru':S&&S.bitti&&(e==='soru'||e==='sonuc')?'sonuc':'bas'; };
  const baslik=x=>{ const h=el('h1','',x); h.tabIndex=-1; return h; }, ayak=(...l)=>{ const d=el('div','sn-ayak'); d.append(...l.filter(Boolean)); return d; };
  const not_=o=>el('p','acik',o.konu!=='kemik'?o.konu==='damar'?'Damar modeli yaklaşıktır, kişiden kişiye değişir; yanıtlar sitedeki kitap kaynaklı kayıtlardan gelir.':'Kas ve sinir modeli yaklaşıktır; yanıtlar sitedeki kitap kaynaklı kayıtlardan gelir.':o.tur==='plak'?'Büyüme plaklarının yeri ve kalınlığı modelde şematiktir.':'');
  const sekme=a=>{ const n=el('nav','sec cl-sek'); n.setAttribute('aria-label','Çalışma türü'); [['calis','Anatomi','#/calis'],['sinav','Sınıflamalar','#/sinav']].forEach(([k,x,h])=>{ const b=bag(h,'',x); if(k===a) b.setAttribute('aria-current','page'); n.append(b); }); return n; };
  /* çoklu seçim: en az biri açık kalır */
  function coklu(ad,hep,al,koy){ const g=el('div','sec cl-cok'); g.setAttribute('role','group'); g.setAttribute('aria-label',ad); hep.forEach(([k,x])=>{ const b=el('button','',x); b.type='button'; b.setAttribute('aria-pressed',al().includes(k)); b.onclick=()=>{ const l=al(), v=l.includes(k)?l.filter(q=>q!==k):hep.map(q=>q[0]).filter(q=>q===k||l.includes(q)); if(!v.length) return; koy(v); yaz(); [...g.children].forEach((c,i)=>c.setAttribute('aria-pressed',al().includes(hep[i][0]))); }; g.append(b); }); return g; }
  function basCiz(){
    if(D.ek[0]==='cocuk'&&!cocukMu()){ YAS='cocuk'; if(window.yasDurumu) yasDurumu(); } if(D.ek[0]==='bolge'&&BOLGE[D.ek[1]]){ depo.b=[D.ek[1]]; yaz(); }
    if(D.ek.length){ history.replaceState(null,'','#/calis'); D.ek=[]; } sayfaBasi([['İskelet','#/'],['Çalış']]); const m=el('div','sn cl'); m.append(sekme('calis'),baslik('Anatomi çalış')); govde.append(m);
    { const n=modelNeden('Çalışma'); if(n) return void m.append(n); }
    sayfa.dataset.boy='tam'; const ck=cocukMu(); m.append(el('p','',ck?'Büyüme plaklarını, epifizleri ve kemikleşme yaşlarını çalışın. Yanlış yaptıklarınız yeniden sorulur.':'Kemik, kas, sinir ve damarları modelde bulun, adlandırın, tutunma ve sinirlerini çalışın. Yanlış yaptıklarınız yeniden sorulur.'));
    if(ck&&!COCUK.hazir&&hazirMi) cocukYukle().then(()=>{ if(D.sayfa==='calis'&&ekran()==='bas') { ciz_(); applyLayers(); } }).catch(()=>note('Çocuk iskeleti yüklenemedi. İnternet bağlantınızı denetleyip sayfayı yenileyin.'));
    const hazir=hazirMi&&(!ck||COCUK.hazir), hepsi=kalemler(), vak=hepsi.filter(o=>vakti(o.id));
    if(S&&!S.bitti&&S.soru&&S.yas===YAS){ const p=el('div','sn-suren'); p.append(el('span','','Süren çalışmanız var: soru '+S.no+(S.n?' / '+S.n:'')+'.'),dg('Sürdür',()=>{ git('#/calis/soru'); },'k')); m.append(p); }
    else if(vak.length){ const p=el('div','sn-suren'); p.append(el('span','','Bugün tekrarı gelen '+vak.length+' soru var.'),dg('Tekrar et',()=>{ const b=depo.b; depo.b=[]; const v=basla(vak,vak.length,BICIM.map(x=>x[0])); depo.b=b; if(v) ac_(); },'k')); m.append(p); }
    const ys=el('div','sec'); ys.setAttribute('role','group'); ys.setAttribute('aria-label','İskelet'); [['eriskin','Erişkin'],['cocuk','Çocuk']].forEach(([y,x])=>{ const b=el('button','',x); b.type='button'; b.setAttribute('aria-pressed',YAS===y); b.onclick=()=>{ if(YAS!==y) yasKoy(y); }; ys.append(b); });
    const g=el('div','sn-b cl-b'), ozet=el('p','sn-oz'); g.setAttribute('role','group'); g.setAttribute('aria-label','Bölge'); ozet.setAttribute('role','status'); let l=[];
    const basB=dg('Başla',()=>{ const q=bolgede(l,depo.b); if(basla(q,depo.n,depo.bic.slice())) ac_(); },'ana'), secB=()=>depo.b.filter(b=>l.some(o=>o.b.includes(b)));
    const esle=()=>{ [...g.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.b?depo.b.includes(b.dataset.b):!secB().length)); const n=(secB().length?bolgede(l,depo.b):l).length; basB.disabled=!hazir||!n; ozet.textContent=!hazir?'Model yüklenince başlayabilirsiniz.':!n?'Bu seçimle soru yok; başka bir konu ya da soru biçimi seçin.':n+' soru'+(depo.n&&depo.n<n?', bu kez '+depo.n+' tanesi':'')+'.'; };
    const kur=()=>{ l=uygunlar(); if(hazir&&!secB().length&&depo.b.length&&l.length&&!l.some(o=>o.b.some(b=>depo.b.includes(b)))) depo.b=[]; g.textContent=''; const dugme=(id,ad,q)=>{ if(!q.length) return; const b=el('button'), x=el('span'), og=q.filter(o=>ogrenildi(o.id)).length, go=q.filter(o=>goruldu(o.id)).length, c=el('span','cl-ilr'), i1=el('i'), i2=el('i'); b.type='button'; b.dataset.b=id; i1.style.width=go/q.length*100+'%'; i2.style.width=og/q.length*100+'%'; c.append(i1,i2); x.append(el('b','',ad),el('small','',q.length+' soru'+(go?', '+go+' çalışıldı'+(og?', '+og+' öğrenildi':''):'')),c); b.append(el('i'),x);
        b.onclick=()=>{ depo.b=!id?[]:depo.b.includes(id)?depo.b.filter(z=>z!==id):[...depo.b,id]; yaz(); esle(); }; g.append(b); }; dugme('','Tümü',l); BOLGELER.forEach(b=>dugme(b.id,b.ad,l.filter(o=>o.b.includes(b.id)))); esle(); };
    m.append(bolum('İskelet'),ys); if(!ck) m.append(bolum('Konu'),coklu('Konu',KONU,()=>depo.konu,v=>{ depo.konu=v; kur(); }));
    m.append(bolum('Soru biçimi'),coklu('Soru biçimi',ck?BICIM.filter(x=>x[0]!=='sec'):BICIM,()=>depo.bic,v=>{ depo.bic=v; kur(); }));
    const n=el('div','sec'); n.setAttribute('role','group'); n.setAttribute('aria-label','Soru sayısı'); [[10,'10'],[20,'20'],[0,'Sınırsız']].forEach(([k,x])=>{ const b=el('button','',x); b.type='button'; b.setAttribute('aria-pressed',depo.n===k); b.onclick=()=>{ depo.n=k; yaz(); [...n.children].forEach(q=>q.setAttribute('aria-pressed',q===b)); esle(); }; n.append(b); });
    kur(); m.append(bolum('Soru sayısı'),n,bolum('Bölge'),g);
    const son=el('div','cl-son'); son.append(el('p','acik','Bir soru üç ayrı günde doğru yanıtlanınca öğrenilmiş sayılır. İlerleme yalnız bu tarayıcıda saklanır; menüdeki yedeğe eklenir.')); if(Object.keys(depo.k).length){ const b=dg('İlerlemeyi sıfırla',()=>{ if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='Bütün ilerlemeyi silmeyi onayla'; return; } depo.k={}; yaz(); ciz_(); },'k sil'); son.append(b); } m.append(son,ayak(basB,ozet));
  }
  const ac_=()=>{ git('#/calis/soru'); basaOdak(); };
  const IM={d:'<path d="m4 10.5 4 4 8-9"/>',y:'<path d="m5 5 10 10M15 5 5 15"/>'}, im=d=>{ const s=el('span','sn-im'); s.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true">'+IM[d?'d':'y']+'</svg>'; return s; };
  const satirlar=l=>{ const d=el('dl','ozel'); l.forEach(([a,x])=>d.append(el('dt','',a),el('dd','',x))); return d; };
  const adresi=o=>o.tur==='yaklasim'?BLG(o.b[0]):o.tur==='plak'||o.tur==='yas'?'#/cocuk':YAPI(o.k), konumu=o=>o.konu==='kemik'?o.tur==='plak'||o.tur==='yas'?'Çocuk':'Kemik':o.konu==='kas'?'Kas':o.konu==='damar'?SID[o.k].katman==='ven'?'Toplardamar':'Atardamar':'Sinir';
  function soruCiz(){
    const s=S.soru, o=s.o, bul=s.bic==='bul', m=el('div','sn cl'+(bul&&!s.bitti?' cl-bul':'')); sayfaBasi([['İskelet','#/'],['Çalış','#/calis'],[s.tekrar?'Tekrar':'Soru '+S.no+(S.n?' / '+S.n:'')]]);
    m.append(baslik(s.bas)); const q=el('p','sn-q'), bb=BOLGE[bolgesi(o)]; q.append(el('span','',s.soru)); q.append(el('span','im',konumu(o)+(bb&&(bul||s.bic==='kart')?', '+bb.ad:''))); if(s.tekrar&&!s.bitti) q.append(el('span','im sari','Yeniden soruluyor')); const du=el('span','sn-dur',s.bitti||s.hazir||!/^(bul|ad)$/.test(s.bic)?'':'Hazırlanıyor'); du.id='snDur'; du.setAttribute('role','status'); q.append(du); m.append(q);
    if(s.ipucu) m.append(satirlar(s.ipucu)); const bit=()=>{ const b=dg('Bitir',bitir,'sn-bit'); b.setAttribute('aria-label','Çalışmayı bitir'); return b; };
    if(s.secenek){ const uz=Math.max(...s.secenek.map(x=>x.length)), g=el('div','sn-s '+(uz<=10?'kisa':uz<=24?'orta':'uzun')); g.setAttribute('role','group'); g.setAttribute('aria-label','Seçenekler');
      s.secenek.forEach((k,i)=>{ const b=el('button',!s.bitti?'':k===s.dogru?'dogru':k===s.secim?'yanlis':'oteki'), x=el('span','',k); b.type='button'; if(!s.bitti&&s.bic==='ad'&&!s.hazir){ b.disabled=true; b.classList.add('cl-bek'); } if(s.bitti) b.disabled=true; b.onclick=()=>yanitla(k===s.dogru,k); if(s.bitti&&(k===s.dogru||k===s.secim)){ b.append(im(k===s.dogru)); x.append(el('small','',k===s.dogru?(s.dogruMu?'Seçtiğiniz, doğru':'Doğru yanıt'):'Seçtiğiniz')); } else b.append(el('kbd','',i+1)); b.append(x); g.append(b); }); m.append(g); }
    if(s.bic==='kart'&&!s.bitti){ if(!s.acildi) m.append(ayak(dg('Yanıtı göster',kartAc,'ana'),bit())); else { const r=el('section','sn-r cl-kart'), h=el('h2','','Yanıt'); h.id='snSonuc'; h.tabIndex=-1; r.append(h,satirlar(s.yanit)); const p=el('p','cl-renk',s.ys?s.ys.yazi:(yanitNe(s)||{}).yazi||''); p.id='cyYazi'; r.append(p); m.append(r,ayak(dg('Bildim',()=>yanitla(true),'ana'),dg('Bilemedim',()=>yanitla(false)),bit())); } govde.append(m); return; }
    if(!s.bitti){ m.append(ayak(bul||s.secenek?dg('Bilmiyorum',()=>yanitla(false)):null,bit())); govde.append(m); return; }
    const r=el('section','sn-r'), h=el('h2',s.dogruMu?'dogru':'yanlis'); h.id='snSonuc'; h.tabIndex=-1; h.append(im(s.dogruMu),s.bic==='kart'?(s.dogruMu?'Bildiniz':'Bilemediniz'):s.dogruMu?'Doğru: '+(s.dogru||s.ad):'Doğru yanıt: '+(s.dogru||s.ad)); r.append(h);
    { const y=!bul&&(s.ys!==undefined?s.ys:yanitNe(s)); if(y){ const p=el('p','cl-renk',y.yazi); p.id='cyYazi'; r.append(p); } }
    if(bul) r.append(el('p','cl-renk',s.dogruMu?'':'Modelde yeşil: '+s.ad+(s.secim?'. Turuncu: dokunduğunuz yer, '+s.secim:'')+'.')); if(o.alan==='uyar'||o.alan==='tutunan'){ const k=H.KAS.find(x=>H.ad(x)===s.dogru); if(k&&s.dogru) r.append(el('p','cl-renk',H.ad(k)+': '+[H.yer(k,'başlangıç'),H.yer(k,'sonlanma')].filter(Boolean).join(' → '))); }
    r.append(satirlar(H.ozet(o))); r.append(el('p','acik',donus(o)),not_(o)); m.append(r); const son=sonMu();
    m.append(ayak(dg(son?'Sonucu gör':'Sonraki soru',ileri,'ana'),bag(adresi(o),'dg','Sayfasını aç'),son?null:bit())); govde.append(m);
  }
  function kartAc(){ const s=S.soru; if(!s||s.acildi) return; s.acildi=true; ciz_(); yanitSahne(); const h=$('snSonuc'); if(h) h.focus({preventScroll:true}); }
  function sonucCiz(){
    if(D.ek[0]!=='sonuc') history.replaceState(null,'','#/calis/sonuc'); sayfa.dataset.boy='tam'; sayfaBasi([['İskelet','#/'],['Çalış','#/calis'],['Sonuç']]); const m=el('div','sn cl'), y=S.yanlis; m.append(baslik((S.ilk||0)+' soruda '+S.dogru+' doğru'));
    m.append(el('p','',!y.length?'Bütün yanıtlar doğru. Her soru aralığı uzayarak yeniden sorulur.':'Yanlış yaptıklarınız yarın yeniden sorulur.'));
    if(y.length){ m.append(bolum('Yanlış yapılanlar',y.length)); const L=el('div','kl'); y.forEach(x=>{ const a=bag(adresi(x.o),'ks'), s=el('span','ks-a'); s.append(el('b','',x.ad),el('small','',(x.bic==='bul'?'Modelde bul':x.bic==='ad'?'Adlandırma':x.soru)+(x.secim?' Yanıtınız: '+x.secim:''))); a.append(s); L.append(a); }); m.append(L); }
    m.append(ayak(y.length?dg('Yanlışları yeniden sor',()=>{ const b=S.bic; if(basla(y.map(x=>x.o),0,b)){ S.n=y.length; gec('#/calis/soru'); basaOdak(); } },'ana'):null,dg('Yeni çalışma',()=>{ git('#/calis'); basaOdak(); },y.length?'':'ana'))); govde.append(m);
  }

  const govdeSinif=()=>{ const e=D.sayfa==='calis'?ekran():''; document.body.classList.toggle('calis-soru',e==='soru'); document.body.classList.toggle('calis-bul',e==='soru'&&S.soru.bic==='bul'&&!S.soru.bitti); };
  EK.sayfa.calis={baslik:'Anatomi çalış',duzen:'acik',kilit:true,etiketli:()=>false,
    ciz(){ const e=ekran(); ({bas:basCiz,soru:soruCiz,sonuc:sonucCiz})[e](); if(e==='soru') sayfa.dataset.boy=sayfa.dataset.boy==='tam'&&!dar()?'tam':'yarim'; govdeSinif(); },
    ac(){ if(!hazirMi) return; const e=ekran(); if(e==='soru'){ resize(); return sahneKur(); } sira++; perde(false); ortuSil(); sahnede=null; if(govde.querySelector('.sn-ayak .dg:disabled')) ciz_(); if(onceki) geriAl(); applyLayers(); const b=depo.b.length===1&&e==='bas'?depo.b[0]:null; if(b&&!cocukMu()) focusBolge(b,'R'); else setView('on'); },
    kapat(t){ hareketDur(); sira++; perde(false); ortuSil(); note(''); document.body.classList.remove('calis-soru','calis-bul'); sahnede=null; if(S&&S.soru) S.soru.hazir=false; if(onceki&&t!=='calis') geriAl(); }};
  function geriAl(){ Object.assign(LAY,onceki.LAY,{bolge:{...onceki.LAY.bolge}}); D.taraf=onceki.taraf; onceki=null; SELX.k=null; SELX.mode='yok'; }
  const acik0=COCUK.acik; COCUK.acik=()=>acik0()||D.sayfa==='calis'&&YAS==='cocuk'&&!!COCUK.hazir&&!TK.acik&&!LH.active;
  /* telefonda “modelde bul” sorusunda panel kısalır, model büyür */
  const bos0=bosAlan; bosAlan=function(){ const b=bos0(); if(dar()&&document.body.classList.contains('calis-bul')&&document.body.dataset.sayfa==='acik'&&sayfa.dataset.boy!=='tam') b.h=Math.max(120,sahneEl.getBoundingClientRect().height*.66); return b; };
  sayfa.addEventListener('pointerdown',e=>{ if(dar()&&document.body.classList.contains('calis-bul')&&e.target.closest('#tut,#sayfaUst')) e.stopImmediatePropagation(); },true);
  addEventListener('keydown',e=>{ if(D.sayfa!=='calis'||ekran()!=='soru'||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.defaultPrevented||document.querySelector('dialog[open]')||e.target.closest&&e.target.closest('input,textarea,select')) return; const s=S.soru, dugme=e.target.closest&&e.target.closest('a,button');
    if(/^[1-4]$/.test(e.key)&&!s.bitti){ if(s.secenek&&s.secenek[e.key-1]&&(s.hazir||s.bic!=='ad')){ e.preventDefault(); yanitla(s.secenek[e.key-1]===s.dogru,s.secenek[e.key-1]); } else if(s.bic==='kart'&&s.acildi&&e.key<3){ e.preventDefault(); yanitla(e.key==='1'); } } else if(e.key==='Enter'&&!dugme){ if(s.bitti){ e.preventDefault(); ileri(); } else if(s.bic==='kart'&&!s.acildi){ e.preventDefault(); kartAc(); } } });

  /* ---------- siteye giriş yerleri ---------- */
  const sn=EK.sayfa.sinav, snCiz=sn.ciz; sn.ciz=function(){ snCiz(); const m=govde.querySelector('.sn'); if(m&&!m.querySelector('.sn-q')&&m.querySelector('.sn-b')) m.prepend(sekme('sinav')); };
  /* bölgede soru var mı: her kemiğin “bul” sorusu olduğundan soru havuzu kurulmadan anlaşılır (havuz ilk çalışmada kurulur) */
  const bolgeVar=b=>BOLGE[b].k.some(k=>BOLGE_OF[k]===b&&(byRegion[k]||[]).length>0)||BOLGE[b].yumusak.concat(BOLGE[b].ekYum).some(k=>SID[k].anatomi);
  function calisBag(){ const b=D.bolge, k=govde.querySelector('.bas'); if(!k||!webgl||!b||b==='genel'||govde.querySelector('.cl-git')) return; if(cocukMu()||hazirMi&&!bolgeVar(b)) return; const p=el('p','satir cl-git'); p.append(bag('#/calis/bolge/'+b,'dg k',BOLGE[b].ad+' anatomisini çalış')); k.after(p); }
  const bc=bolgeCiz, yc=yapiCiz; bolgeCiz=function(){ bc(); calisBag(); }; yapiCiz=function(){ yc(); calisBag(); };
  const cc=EK.sayfa.cocuk.ciz; EK.sayfa.cocuk.ciz=function(){ cc.call(this); const k=govde.querySelector('.bas'); if(k&&webgl){ const p=el('p','satir cl-git'); p.append(bag('#/calis/cocuk','dg k','Büyüme plaklarını ve yaşları çalış')); k.after(p); } };

  /* ---------- yedek: notlarla birlikte çalışma ilerlemesi ---------- */
  const yd=document.querySelector('[data-is=yedek]'), yd0=yd.onclick; yd.onclick=e=>{ yd0.call(yd,e); const n=Object.keys(depo.k).length; if(!n) return; try{ const j=JSON.parse($('bakText').value); j.calis=depo.k; $('bakText').value=JSON.stringify(j); msg(ITEMS.length+' not ve '+n+' çalışılmış soru hazır.'); }catch(h){} };
  const it0=importText; importText=async function(x){ let n=0; try{ const j=JSON.parse(x); if(j&&j.calis&&typeof j.calis==='object') Object.entries(j.calis).forEach(([id,v])=>{ if(kayitMi(v)&&(!depo.k[id]||depo.k[id][4]<v[4])){ depo.k[id]=v.map(Number); n++; } }); }catch(e){} const kalici=n&&yaz(), ok=await it0(x); if(n) msg($('bakMsg').textContent+' '+n+' sorunun çalışma ilerlemesi '+(kalici?'eklendi.':'yalnız bu sayfa açıkken duracak.')); return ok; };
  window.CALIS={depo,isle,durum,kalemler,basla:(ids,bic)=>{ const l=kalemler().filter(o=>ids.includes(o.id)); if(!basla(l,0,bic||BICIM.map(x=>x[0]))) return false; git('#/calis/soru'); return true; },get S(){ return S; },dokun,yanitla,ileri};
})();
