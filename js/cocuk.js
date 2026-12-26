/* Çocuk bölümü: "Erişkin | Çocuk" seçimi, 12–13 yaş şematik iskelet (veri/cocuk-iskelet.js) ve Risser kaydırıcısı.
   Çocuk iskeleti erişkin kemiklerin büyüme plaklarından ayrılmış hâlidir; erişkin iskelet ve kayıt adresleri değişmez.
   Tip çizimleri (js/tip-*.js) erişkin kemikte çalışır: bir tip açıkken erişkin iskelet geri gelir. */
'use strict';
const COCUK_RENK={kemik:[1,1,1],epifiz:[1.02,.84,.64],fiz:[.36,.72,1.12],risser:[1.02,.84,.64]};
const COCUK_ANA={humerus:'humerus-saft',radius:'radius-saft',ulna:'ulna-saft',femur:'femur-saft',tibia:'tibia-saft',fibula:'fibula',pelvis:'pelvis',iskiopubis:'pelvis',kalkaneus:'kalkaneus',skapula:'skapula'};
let cocukIs=null; const RISSER={surum:'ABD',evre:0};
/* evre → kemikleşen pay (öne/dışa bakan uçtan arkaya) ve kaynaşma payı (arkadan başlar) */
const RISSER_PAY={ABD:[[0,0],[.2,0],[.45,0],[.7,0],[1,0],[1,1]],'Fransız':[[0,0],[.28,0],[.6,0],[1,0],[1,.45],[1,1]]};
const RISSER_AD={ABD:['Kemikleşme yok','Krestin %25’inden azı','%25–50','%50–75','%75’ten fazlası','Kaynaşma'],'Fransız':['Kemikleşme yok','Krestin üçte birinden azı','Üçte bir ile üçte iki arası','Üçte ikiden fazlası','Kaynaşma başlamış','Tam kaynaşma']};
COCUK.acik=()=>YAS==='cocuk'&&!!COCUK.g&&!TK.acik&&!LH.active&&['ev','bolge','yapi','kayit','cocuk'].includes(D.sayfa);
function cocukAg(p){
  const m=modelAc(p), g=new THREE.BufferGeometry(), C=new Float32Array(p.nv*3), r=COCUK_RENK[p.t], ao=new Float32Array(p.nv); let sp=null;
  for(let i=0;i<p.nv;i++){ const x=m.b[m.o+(i>>1)], a=(i&1?x&15:x>>4)/15, t=Math.pow(Math.min(1,a*1.12),1.25); ao[i]=.5+.5*t; }
  if(p.t==='risser'||p.kod==='iliak-krest') sp=m.b.slice(m.o+((p.nv+1)>>1),m.o+((p.nv+1)>>1)+p.nv);
  for(let i=0;i<p.nv;i++) for(let e=0;e<3;e++) C[i*3+e]=ao[i]*r[e];
  g.setAttribute('position',new THREE.BufferAttribute(m.P.map(x=>x*.001),3)); g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setIndex(new THREE.BufferAttribute(m.I,1)); g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
  const kap=A.cocuk.kapanis[p.kod], q=new THREE.Mesh(g,kemikMat()); q.castShadow=q.receiveShadow=true;
  q.userData={k:p.k||COCUK_ANA[p.kem],r:p.r,side:p.s,label:p.isim+(p.t==='fiz'&&kap?', kapanış '+(kap.includes(' / ')?'erkekte '+kap.replace(' / ',', kızda '):kap)+' yaş':''),ad:p.isim,cocuk:true,tur:p.t,kod:p.kod,ao,sp,axis:V3(0,1,0)}; COCUK.g.add(q); COCUK.m.push(q); p.r.forEach(k=>COCUK.k.add(k)); }
function cocukYukle(){ return cocukIs||(cocukIs=yukleJS('veri/cocuk-iskelet.js').then(async()=>{ const L=window.COCUK_ISKELET; window.COCUK_ISKELET=null; const g=COCUK.g=new THREE.Group(); g.visible=false; let i=0; for(const p of L){ cocukAg(p); if(!(++i%24)) await nefes(); } root.add(g); COCUK.esas=new Set(COCUK.m.map(m=>m.userData.k)); risserKoy(); COCUK.hazir=true; }).catch(e=>{ cocukIs=null; COCUK.g=null; throw e; })); }
/* kemikleşmemiş bölüm mavi, kemikleşen bölüm kemik merkezi renginde; Risser 1'den önce triradiat kıkırdak kapanır */
function risserKoy(){
  const [pay,kay_]=RISSER_PAY[RISSER.surum][RISSER.evre], K=COCUK_RENK;
  COCUK.m.forEach(m=>{ const u=m.userData, c=m.geometry.attributes.color; if(u.kod!=='iliak-krest'&&u.kod!=='triradiat') return;
    for(let i=0;i<u.ao.length;i++){ let r; if(u.kod==='triradiat') r=RISSER.evre>0?K.kemik:K.fiz; else { const s=u.sp[i]/255, kaynak=kay_>0&&s>=1-kay_; r=kaynak?K.kemik:u.tur==='risser'&&s<=pay&&pay>0?K.risser:K.fiz; } c.setXYZ(i,u.ao[i]*r[0],u.ao[i]*r[1],u.ao[i]*r[2]); }
    c.needsUpdate=true; if(u.kod==='triradiat') u.label=u.ad+(RISSER.evre>0?', kapalı':', açık'); }); ciz(true); }
/* applyLayers sonunda çağrılır */
COCUK.esle=()=>{ const on=COCUK.acik(); if(COCUK.g){ COCUK.g.visible=on&&LAY.kemik; if(on) COCUK.m.forEach(m=>{ const op=Math.min(LAY.opacity,SELX.mode==='saydam'&&SELX.k?.3:1); matAyar(m,op); }); }
  document.body.classList.toggle('cocuk',YAS==='cocuk'); if(YAS==='cocuk'&&webgl&&!COCUK.hazir&&!cocukIs&&hazirMi){ note('Çocuk iskeleti yükleniyor.'); cocukYukle().then(()=>{ note(''); applyLayers(); }).catch(()=>note('Çocuk iskeleti yüklenemedi. İnternet bağlantınızı denetleyip sayfayı yenileyin.')); } };
COCUK.tik=y=>{ if(!COCUK.g||!COCUK.g.visible) return false; let devam=false; const bl=hover.k&&hover.k[0]==='@'?BOLGE[hover.k.slice(1)]:null, var_=(u,k)=>u.k===k||!COCUK.esas.has(k)&&u.r.includes(k);
  COCUK.m.forEach(m=>{ const u=m.userData, v=m.material.userData.uV, h=bl?bl.k.includes(u.k):hover.k&&var_(u,hover.k)&&(!hover.side||hover.side===u.side), s=sel.k&&var_(u,sel.k)&&(!sel.side||sel.side===u.side), t=u.tur==='fiz'?0:h?.55:s?.4:0, d=t-v.value; if(Math.abs(d)>.004){ v.value+=d*y; devam=true; } else v.value=t; }); return devam; };

/* ---------- seçim düğmesi ve sayfa ---------- */
const yasSec=el('div','sec'); yasSec.id='yasSec'; yasSec.setAttribute('role','group'); yasSec.setAttribute('aria-label','İskelet'); [['eriskin','Erişkin'],['cocuk','Çocuk']].forEach(([y,ad])=>{ const b=el('button','',ad); b.type='button'; b.dataset.yas=y; b.onclick=()=>yasKoy(y); yasSec.append(b); }); sahneEl.append(yasSec);
function yasDurum(){ [...yasSec.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.yas===YAS)); document.body.classList.toggle('cocuk',YAS==='cocuk'); }
function yasKoy(y){ if(y==='cocuk'){ if(D.sayfa==='ev'||D.sayfa==='cocuk') return git('#/cocuk'); YAS=y; } else { YAS='eriskin'; if(D.sayfa==='cocuk') return git('#/'); } yasDurum(); ciz_(); applyLayers(); }
function risserSec(){
  const w=el('section','risser'), ust=el('div','bas'), ic=el('div'); ic.append(el('h2','bl','Risser')); const sv=el('div','sec'); sv.setAttribute('role','group'); sv.setAttribute('aria-label','Sürüm'); Object.keys(RISSER_PAY).forEach(x=>{ const b=el('button','',x); b.type='button'; b.onclick=()=>{ RISSER.surum=x; koy(); }; sv.append(b); }); ust.append(ic,sv);
  const r=el('input'); r.type='range'; r.min=0; r.max=5; r.step=1; r.value=RISSER.evre; r.setAttribute('aria-label','Risser evresi'); const no=el('div','rno'); for(let i=0;i<6;i++) no.append(el('span','',i)); const p=el('p','','');
  const koy=()=>{ RISSER.evre=+r.value; [...sv.children].forEach(b=>b.setAttribute('aria-pressed',b.textContent===RISSER.surum)); const e=RISSER.evre; r.setAttribute('aria-valuetext',RISSER.surum+' '+e); p.textContent=RISSER.surum+' '+e+': '+RISSER_AD[RISSER.surum][e]+'. '+(e?'Triradiat kıkırdak bu evreden önce kapanır.':'Triradiat kıkırdak bu evrede açık ya da kapalı olabilir; modelde açık çizildi.'); if(COCUK.hazir) risserKoy(); };
  r.oninput=koy; koy(); w.append(ust,r,no,p); const a=bag('#/kayit/risser-evrelemesi-abd-ve-fransiz-surumleri','','Risser kaydını aç'), q=el('p','acik','Kemikleşme krestin dış ucundan içe ilerler. '); q.append(a); w.append(q,dg('Pelvise yaklaş',()=>pelvisOdak())); return w; }
function pelvisOdak(){ odakla(byRegion.pelvis,[-.25,.35,1],null,1.15); }
function cocukCiz(){
  sayfaBasi([['İskelet','#/'],['Çocuk']]); const bas=el('div','bas'), ic=el('div'); ic.append(el('h1','','Çocuk iskeleti'),el('p','lat','12–13 yaş, şematik')); bas.append(ic); govde.append(bas);
  const g=el('ul','lej'); [['#e8dcc0','Kemik'],['#ecc697','Epifiz ve apofiz (ikincil kemikleşme merkezi)'],['#7cb8dc','Büyüme plağı ve kıkırdak']].forEach(([r,x])=>{ const li=el('li'), i=el('i'); i.style.background=r; li.append(i,x); g.append(li); });
  govde.append(g,el('p','acik','Erişkin iskeletten uyarlandı: boy, oran ve açılar erişkininkidir, gerçek çocuk ölçüsü değildir. Büyüme plaklarının yeri ve kalınlığı şematiktir. Omurga, patella, karpal ve tarsal kemikler erişkin hâliyle durur.'),risserSec());
  const l=KAYIT.filter(o=>COCUK_ID.yalniz.has(o.id)||COCUK_ID.iki.has(o.id)), y=new Set(); govde.append(bolum('Çocuk sınıflamaları',l.length));
  [{id:'genel',ad:'Bütün kemikler'},...BOLGELER.filter(b=>b.id!=='genel')].forEach(b=>{ const q=l.filter(o=>!y.has(o)&&o.bolgeler.includes(b.id)); if(!q.length) return; q.forEach(o=>y.add(o)); govde.append(el('h3','cb',b.ad)); const L=el('div','kl'); q.sort((a,c)=>a.ad.localeCompare(c.ad,'tr')).forEach(o=>L.append(satir(o))); govde.append(L); });
  govde.append(bolum('Kemikleşme merkezleri: belirme ve kapanma')); A.cocuk.yas.forEach(([ad,r])=>{ const d=el('details','yum'), s=el('summary','bl'); s.append(ad,el('i','',r.length)); const w=el('div','tw zengin'), t=el('table'), h=el('tr'); ['Merkez','Belirme','Kapanma'].forEach(x=>h.append(el('th','',x))); const th=el('thead'); th.append(h); const tb=el('tbody'); r.forEach(q=>{ const tr=el('tr'); q.forEach(x=>tr.append(el('td','',x))); tb.append(tr); }); t.append(th,tb); w.append(t); d.append(s,w); govde.append(d); });
  govde.append(el('p','acik',A.cocuk.yas_kaynak)); }
EK.sayfa.cocuk={baslik:'Çocuk bölümü',duzen:'acik',ciz:cocukCiz,ac(){ if(D.ek[0]==='risser') pelvisOdak(); else setView('on'); },kapat(){}};
window.yasDurumu=yasDurum; if(location.hash.startsWith('#/cocuk')) uygula(); else yasDurum();
