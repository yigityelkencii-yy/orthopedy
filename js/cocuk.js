/* Çocuk bölümü: "Erişkin | Çocuk" seçimi, 12–13 ve 6 yaş şematik iskelet (veri/cocuk-iskelet.js) ve Risser kaydırıcısı.
   Çocuk iskeleti erişkin kemiklerin büyüme plaklarından ayrılmış hâlidir; erişkin iskelet ve kayıt adresleri değişmez.
   Erişkin tip çizimleri açıkken erişkin iskelet geri gelir; çocuk tipleri çocuk kemiğinde çizilir (js/cocuk-tip.js). */
'use strict';
/* kemik rengine çarpan: epifiz turuncu, büyüme plağı ve kıkırdak mavi */
const COCUK_RENK={kemik:[1,1.01,1.06],epifiz:[1.08,.60,.24],fiz:[.05,.36,1.35],risser:[1.08,.60,.24]};
const COCUK_ANA={humerus:'humerus-saft',radius:'radius-saft',ulna:'ulna-saft',femur:'femur-saft',tibia:'tibia-saft',fibula:'fibula',pelvis:'pelvis',iskiopubis:'pelvis',kalkaneus:'kalkaneus',skapula:'skapula'};
let cocukIs=null, COCUK_YAS=12; const RISSER={surum:'ABD',evre:0};
/* evre → kemikleşen pay (öne/dışa bakan uçtan arkaya) ve kaynaşma payı (arkadan başlar) */
const RISSER_PAY={ABD:[[0,0],[.2,0],[.45,0],[.7,0],[1,0],[1,1]],'Fransız':[[0,0],[.28,0],[.6,0],[1,0],[1,.45],[1,1]]};
const RISSER_AD={ABD:['Kemikleşme yok','Krestin %25’inden azı','%25–50','%50–75','%75’ten fazlası','Kaynaşma'],'Fransız':['Kemikleşme yok','Krestin üçte birinden azı','Üçte bir ile üçte iki arası','Üçte ikiden fazlası','Kaynaşma başlamış','Tam kaynaşma']};
COCUK.tipte=()=>TK.acik?COCUK.tipYas(TK.acik):COCUK.zorla;   // açık tip çocuk kemiğinde çizildiyse yaşı
COCUK.acik=()=>!!COCUK.tipte()&&!!COCUK.hazir||YAS==='cocuk'&&!!COCUK.hazir&&!TK.acik&&!LH.active&&!EFX.meshes.length&&['ev','bolge','yapi','kayit','cocuk'].includes(D.sayfa);
function cocukAg(p){
  const m=modelAc(p), g=new THREE.BufferGeometry(), C=new Float32Array(p.nv*3), r=COCUK_RENK[p.t]; let sp=null, ao=new Float32Array(p.nv);
  for(let i=0;i<p.nv;i++){ const x=m.b[m.o+(i>>1)], a=(i&1?x&15:x>>4)/15, t=Math.pow(Math.min(1,a*1.12),1.25); ao[i]=.5+.5*t; }
  if(p.t==='risser'||p.kod==='iliak-krest') sp=m.b.slice(m.o+((p.nv+1)>>1),m.o+((p.nv+1)>>1)+p.nv);
  for(let i=0;i<p.nv;i++) for(let e=0;e<3;e++) C[i*3+e]=ao[i]*r[e];
  g.setAttribute('position',new THREE.BufferAttribute(m.P.map(x=>x*.001),3)); g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setIndex(new THREE.BufferAttribute(m.I,1)); g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
  let kc=null; if(p.kod==='humerus-dist'){ /* 6 yaşta iki renk: sınırdaki üçgenler bölünür */
    const c=g.attributes.color; for(let i=0;i<p.nv;i++) c.setXYZ(i,ao[i],ao[i],ao[i]); const b=kapBol(corba(g)), M=new Map(), V=[], ix=[]; kc=[]; [[b.A.t,1],[b.B.t,0]].forEach(([l,k])=>l.forEach(v=>{ let e=M.get(v); if(e&&e[k]==null||!e){ e=e||[]; e[k]=V.length; V.push(v); kc.push(k); M.set(v,e); } ix.push(e[k]); }));
    const al=(o,n)=>{ const a=new Float32Array(V.length*n); V.forEach((v,i)=>{ for(let e=0;e<n;e++) a[i*n+e]=v[o+e]; }); return a; }; ao=al(6,1); const C2=new Float32Array(V.length*3); V.forEach((v,i)=>{ for(let e=0;e<3;e++) C2[i*3+e]=v[6]*r[e]; });
    g.setAttribute('position',new THREE.BufferAttribute(al(0,3),3)); g.setAttribute('normal',new THREE.BufferAttribute(al(3,3),3)); g.setAttribute('color',new THREE.BufferAttribute(C2,3)); g.setIndex(ix); }
  const kap=A.cocuk.kapanis[p.kod], q=new THREE.Mesh(g,kemikMat()); q.castShadow=q.receiveShadow=true;
  q.userData={k:p.k||COCUK_ANA[p.kem],kem:p.kem,r:p.r,side:p.s,label:p.isim+(p.t==='fiz'&&kap?', kapanış '+ikiYas(kap)+' yaş':''),ad:p.isim,cocuk:true,tur:p.t,kod:p.kod,ao,sp,kc,axis:V3(0,1,0)}; COCUK.g.add(q); COCUK.m.push(q); p.r.forEach(k=>COCUK.k.add(k)); }
function cocukYukle(){ return cocukIs||(cocukIs=yukleJS('veri/cocuk-iskelet.js').then(async()=>{ const L=window.COCUK_ISKELET; window.COCUK_ISKELET=null; const g=COCUK.g=new THREE.Group(); g.visible=false; let i=0; for(const p of L){ cocukAg(p); if(!(++i%24)) await nefes(); } root.add(g); COCUK.esas=new Set(COCUK.m.map(m=>m.userData.k)); risserKoy(); if(COCUK_YAS===6) yasBoya(); COCUK.hazir=true; }).catch(e=>{ cocukIs=null; if(COCUK.g) root.remove(COCUK.g); COCUK.g=null; COCUK.m.length=0; throw e; })); }
/* kemikleşmemiş bölüm mavi, kemikleşen bölüm kemik merkezi renginde; Risser 1'den önce triradiat kıkırdak kapanır */
function risserKoy(){
  const [pay,kay_]=RISSER_PAY[RISSER.surum][RISSER.evre], K=COCUK_RENK;
  COCUK.m.forEach(m=>{ const u=m.userData, c=m.geometry.attributes.color; if(u.kod!=='iliak-krest'&&u.kod!=='triradiat') return;
    for(let i=0;i<u.ao.length;i++){ let r; if(u.kod==='triradiat') r=RISSER.evre>0?K.kemik:K.fiz; else { const s=u.sp[i]/255, kaynak=kay_>0&&s>=1-kay_; r=kaynak?K.kemik:u.tur==='risser'&&s<=pay&&pay>0?K.risser:K.fiz; } c.setXYZ(i,u.ao[i]*r[0],u.ao[i]*r[1],u.ao[i]*r[2]); }
    c.needsUpdate=true; if(u.kod==='triradiat') u.label=u.ad+(RISSER.evre>0?', kapalı':', açık'); }); ciz(true); }
/* 6 yaş: biçim aynı kalır, yalnız hangi merkezin kemikleştiği değişir. Distal humerusta yalnız kapitellum çekirdeği boyanır */
/* kapitellum çekirdeği: merkez (|x|,y,z), kürenin yarıçapı; öne ve aşağı bakan yüzle, içte kapitellotroklear olukla sınırlı. Ağ sınırdan bölünür */
const KAPITELLUM=[230,1055,65,15], kapF=(x,y,z)=>{ const a=Math.abs(x)*1000-KAPITELLUM[0], b=y*1000-KAPITELLUM[1], c=z*1000-KAPITELLUM[2]; return Math.min(KAPITELLUM[3]-Math.hypot(a,b,c),-.68*b+.73*c-1.5,a+10.5)/1000; };
const kapBol=t=>kes({t:sikla(t,(x,y,z)=>Math.abs(kapF(x,y,z))<.0025,.0012),s:[]},kapF,new THREE.Vector3(0,-.68,.73));
const ikiYas=t=>t.includes(' / ')?'erkekte '+t.replace(' / ',', kızda '):t;
function yasBoya(yas=COCUK_YAS){ COCUK.boya=yas; const K=COCUK_RENK, a6=yas===6, kik=new Set(A.cocuk.kikirdak6), B=A.cocuk.belirme;
  COCUK.m.forEach(m=>{ const u=m.userData; if(u.tur!=='epifiz') return; const c=m.geometry.attributes.color, hum=a6&&u.kod==='humerus-dist', tum=a6&&kik.has(u.kod);
    for(let i=0;i<u.ao.length;i++){ const t=tum?1:hum?1-u.kc[i]:0; c.setXYZ(i,...[0,1,2].map(e=>u.ao[i]*(K.epifiz[e]*(1-t)+K.fiz[e]*t))); }
    c.needsUpdate=true; u.label=hum?'Distal humerus epifizi: kapitellum kemikleşmiş, troklea ve lateral epikondil kıkırdak':u.ad+(B[u.kod]?', belirme '+ikiYas(B[u.kod])+' yaş':'')+(tum?', kıkırdak':''); });
  if(a6&&!COCUK.tipte()) RISSER.evre=0; risserKoy(); }
/* applyLayers sonunda çağrılır */
COCUK.onEsle=()=>{ const y=COCUK.tipte()||(COCUK.acik()?COCUK_YAS:0); COCUK.bicimKoy(y); if(y&&COCUK.hazir&&(COCUK.boya||12)!==y) yasBoya(y); };
COCUK.esle=()=>{ const on=COCUK.acik(), ty=COCUK.tipte(); if(COCUK.g){ COCUK.g.visible=on&&LAY.kemik; if(on) COCUK.m.forEach(m=>{ if(ty){ const e=COCUK.esi(m), o=!e||fx&&fx.meshes&&fx.meshes.has(e)?0:e.userData.hopE; m.visible=o>.01; m.renderOrder=o<.999?2:0; return matAyar(m,o); } m.visible=true; m.renderOrder=0; const op=Math.min(LAY.opacity,SELX.mode==='saydam'&&SELX.k?.3:1); matAyar(m,op); }); }
  document.body.classList.toggle('cocuk',cocukYazi()); if((YAS==='cocuk'||ty)&&webgl&&!COCUK.hazir&&!cocukIs&&hazirMi){ note('Çocuk iskeleti yükleniyor.'); cocukYukle().then(()=>{ note(''); if(fx&&fx.tk) COCUK.tmEkle(fx.tm); applyLayers(); if(!TK.acik) yenidenBak(); else poseFx(fx.p); }).catch(()=>note('Çocuk iskeleti yüklenemedi. İnternet bağlantınızı denetleyip sayfayı yenileyin.')); } };
COCUK.tik=y=>{ if(!COCUK.hazir||!COCUK.g.visible) return false; let devam=false; const bl=hover.k&&hover.k[0]==='@'?BOLGE[hover.k.slice(1)]:null, var_=(u,k)=>u.k===k||!COCUK.esas.has(k)&&u.r.includes(k);
  COCUK.m.forEach(m=>{ const u=m.userData, v=m.material.userData.uV, h=bl?bl.k.includes(u.k):hover.k&&var_(u,hover.k)&&(!hover.side||hover.side===u.side), s=sel.k&&var_(u,sel.k)&&(!sel.side||sel.side===u.side), t=u.tur==='fiz'?0:h?.55:s?.4:0, d=t-v.value; if(Math.abs(d)>.004){ v.value+=d*y; devam=true; } else v.value=t; }); return devam; };

/* ---------- seçim düğmesi ve sayfa ---------- */
const cocukYazi=()=>YAS==='cocuk'&&!['lh','manset'].includes(D.sayfa);   // bu iki model yalnız erişkindir
const yasSec=el('div','sec'); yasSec.id='yasSec'; yasSec.setAttribute('role','group'); yasSec.setAttribute('aria-label','İskelet'); [['eriskin','Erişkin'],['cocuk','Çocuk']].forEach(([y,ad])=>{ const b=el('button','',ad); b.type='button'; b.dataset.yas=y; b.onclick=()=>yasKoy(y); yasSec.append(b); }); sahneEl.append(yasSec); const yasEt=el('p'); yasEt.id='yasEt'; sahneEl.append(yasEt);
function yasDurum(){ [...yasSec.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.yas===YAS)); document.body.classList.toggle('cocuk',cocukYazi()); yasEt.textContent='Çocuk iskeleti, '+(COCUK_YAS===6?'6':'12–13')+' yaş, şematik'; }
function yasKoy(y){ if(y==='cocuk'){ if(D.sayfa==='ev'||D.sayfa==='cocuk') return git('#/cocuk'); YAS=y; } else { YAS='eriskin'; if(D.sayfa==='cocuk') return git('#/'); } yasDurum(); ciz_(); applyLayers(); yenidenBak(); if(document.activeElement===document.body) yasSec.querySelector('[aria-pressed=true]').focus({preventScroll:true}); }
/* ana sayfada sahnenin köşesinde, öbür sayfalarda panel başlığında durur; çalışmanın kendi seçimi vardır, Lauge–Hansen ve manşet modeli yalnız erişkindir */
window.yasYer=()=>{ const k=ustB.querySelector('.kapat'); if(k&&!['calis','lh','manset'].includes(D.sayfa)) k.before(yasSec); else if(D.sayfa==='ev') sahneEl.append(yasSec); else yasSec.remove(); };
/* iki iskelette aynı kemik başka yerde durur: odak yeniden kurulur */
function yenidenBak(){ if(!hazirMi) return; sahneSon=''; sahneEsle(); const eks=EK.sayfa[D.sayfa]; if(eks&&eks.ac) eks.ac(); }
function risserSec(){
  const w=el('section','risser'), ust=el('div','bas'), ic=el('div'); ic.append(el('h2','bl','Risser')); const sv=el('div','sec'); sv.setAttribute('role','group'); sv.setAttribute('aria-label','Sürüm'); Object.keys(RISSER_PAY).forEach(x=>{ const b=el('button','',x); b.type='button'; b.onclick=()=>{ RISSER.surum=x; koy(); }; sv.append(b); }); ust.append(ic,sv);
  const r=el('input'); r.type='range'; r.min=0; r.max=5; r.step=1; r.value=RISSER.evre; r.setAttribute('aria-label','Risser evresi'); const no=el('div','rno'); for(let i=0;i<6;i++) no.append(el('span','',i)); const p=el('p','','');
  const koy=()=>{ RISSER.evre=+r.value; [...sv.children].forEach(b=>b.setAttribute('aria-pressed',b.textContent===RISSER.surum)); const e=RISSER.evre; r.setAttribute('aria-valuetext',RISSER.surum+' '+e); p.textContent=RISSER.surum+' '+e+': '+RISSER_AD[RISSER.surum][e]+'. '+(e?'Triradiat kıkırdak bu evreden önce kapanır.':'Triradiat kıkırdak bu evrede açık ya da kapalı olabilir; modelde açık çizildi.'); if(COCUK.hazir) risserKoy(); };
  r.oninput=koy; koy(); w.append(ust,r,no,p); const a=bag('#/kayit/risser-evrelemesi-abd-ve-fransiz-surumleri','','Risser kaydını aç'), q=el('p','acik','Kemikleşme krestin dış ucundan içe ilerler. '); q.append(a); w.append(q,dg('Pelvise yaklaş',()=>pelvisOdak())); return w; }
function pelvisOdak(){ if(byRegion.pelvis) odakla(byRegion.pelvis,[-.25,.35,1],null,1.15); }
/* yaş notunun kaynak cümleleri #/kaynaklar sayfasında */
const yasNotu=()=>KAYNAKSIZ?A.cocuk.yas_kaynak.split('. Tachdjian')[0]+'.':A.cocuk.yas_kaynak;
function cocukCiz(){
  const yeni=D.ek[0]==='6'?6:12; if(yeni!==COCUK_YAS){ COCUK_YAS=yeni; if(COCUK.hazir) yasBoya(); } yasDurum();
  sayfaBasi([['İskelet','#/'],['Çocuk']]); const bas=el('div','bas'), ic=el('div'); ic.append(el('h1','','Çocuk iskeleti'),el('p','lat',(COCUK_YAS===6?'6':'12–13')+' yaş, şematik')); const ys=el('div','sec'); ys.setAttribute('role','group'); ys.setAttribute('aria-label','Yaş'); [[6,'6 yaş','#/cocuk/6'],[12,'12–13 yaş','#/cocuk']].forEach(([y,ad,h])=>{ const b=el('button','',ad); b.type='button'; b.setAttribute('aria-pressed',COCUK_YAS===y); b.onclick=()=>git(h); ys.append(b); }); bas.append(ic,ys); govde.append(bas);
  const g=el('ul','lej'); [['#e8dcc0','Kemik'],['#eda95f','Epifiz ve apofiz (ikincil kemikleşme merkezi)'],['#3f8ee0','Büyüme plağı ve kıkırdak']].forEach(([r,x])=>{ const li=el('li'), i=el('i'); i.style.background=r; li.append(i,x); g.append(li); });
  govde.append(g,el('p','acik','Kemikler erişkin iskeletten, oranlar çocuk ölçülerinden: '+(COCUK_YAS===6?'6 yaşta boy 116 cm, femur 28,1 cm, tibia 22,1 cm':'12–13 yaşta boy ortalama 153 cm, femur 41,1 cm, tibia 32,6 cm')+' (erkek ortalaması; 18 yaşta 176, 47,2 ve 37,3 cm). Kemik genişlikleri, kafa ve yüz oranı yaklaşıktır; omurga, patella, karpal ve tarsal kemiklerin biçimi erişkindir; açılar ve plakların kalınlığı şematiktir, ölçüm için kullanılmaz.'),COCUK_YAS===6?el('p','acik',A.cocuk.not6):risserSec());
  const l=KAYIT.filter(o=>COCUK_ID.yalniz.has(o.id)||COCUK_ID.iki.has(o.id)), y=new Set(); govde.append(bolum('Çocuk sınıflamaları',l.length));
  [{id:'genel',ad:'Bütün kemikler'},...BOLGELER.filter(b=>b.id!=='genel')].forEach(b=>{ const q=l.filter(o=>!y.has(o)&&o.bolgeler.includes(b.id)); if(!q.length) return; q.forEach(o=>y.add(o)); govde.append(el('h3','cb',b.ad)); const L=el('div','kl'); q.sort((a,c)=>a.ad.localeCompare(c.ad,'tr')).forEach(o=>L.append(satir(o))); govde.append(L); });
  govde.append(bolum('Kemikleşme merkezleri: belirme ve kapanma')); A.cocuk.yas.forEach(([ad,r])=>{ const d=el('details','yum'), s=el('summary','bl'); s.append(ad,el('i','',r.length)); const w=el('div','tw zengin'), t=el('table'), h=el('tr'); ['Merkez','Belirme','Kapanma'].forEach(x=>h.append(el('th','',x))); const th=el('thead'); th.append(h); const tb=el('tbody'); r.forEach(q=>{ const tr=el('tr'); q.forEach(x=>tr.append(el('td','',kaynaksiz(x)))); tb.append(tr); }); t.append(th,tb); w.append(t); d.append(s,w); govde.append(d); });
  govde.append(el('p','acik',yasNotu())); }
EK.sayfa.cocuk={baslik:'Çocuk bölümü',duzen:'acik',ciz:cocukCiz,ac(){ ['kas','sinir','arter','ven','tendon','bag','menisk','deltoid'].forEach(x=>LAY[x]=false); applyLayers(); if(D.ek[0]==='risser') pelvisOdak(); else setView('on'); },kapat(){}};
window.yasDurumu=yasDurum; yasYer(); yasDurum();
