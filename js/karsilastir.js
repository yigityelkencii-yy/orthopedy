/* Karşılaştırma: bir sınıflamanın iki tipi aynı ekranda, aynı kameradan. Adres: #/karsilastir/<kayıt>/<tip>[~yerleşim no]/<tip>[~yerleşim no]
   Sahne ve çizici tektir. İki tip sırayla tkGoster ile kurulur; kırığın grubu, taşınan kemiklerin yeri ve kemiklerin görünürlüğü saklanır, sonra sahne kırıksız hâle döner.
   Her çizimde (js/sahne.js loop, window.ikiliCizim) iki kayıt sırayla uygulanıp sahne iki yarıya çizilir ve kırıksız hâl geri konur.
   Döngünün geri kalanı, katmanlar ve çıkış yalnız kırıksız sahneyi görür. */
'use strict';
(()=>{
const AYRIK=40;   // tiplerin en öğretici bakışları bundan (derece) çok ayrılıyorsa ortalaması ikisini de göstermez, kullanıcı seçer
let P=null, E=null, acik=false, Y=[null,null], yer=[], sira=0, golge2=null, imza='', oran=0, sonGorus='', dinle=false;

/* ---------- adres ve tipler ---------- */
/* bir sınıflamanın 3B gösterimleri; yerleşim seçeneği olan tip birden çok gösterimdir */
const adi=kod=>/^\S+ – /.test(kod)?kod:tipAdi(kod);   // “A – Basit” kendi başına okunur
const liste=K=>Object.entries(K.tip).flatMap(([kod,t])=>(t.alt||[t]).map((T,i)=>({kod,i,T,alt:t.alt?T.ad:'',ad:adi(kod)+(t.alt?', '+T.ad:'')})));
const adr=g=>tipSlug(g.kod)+(g.i?'~'+(g.i+1):''), adres=(o,a,b)=>'#/karsilastir/'+o.id+'/'+adr(a)+'/'+adr(b);
/* yanına konacak tip: tablodaki sonraki, yoksa önceki; aynı tablodan olması yeğlenir (Lewis–Rorabeck III ile Su I eşleşmesin) */
function es(o,K,L,g){
  const S=satirlar(o,K), t=x=>S[x.kod]&&S[x.kod].t, k=L.findIndex(x=>x.kod===g.kod), ilk=L.filter(x=>x.i===0), s=[...ilk.filter(x=>L.indexOf(x)>k),...ilk.filter(x=>L.indexOf(x)<k).reverse()];
  return s.find(x=>t(x)===t(g))||s[0]||L.find(x=>x!==g);
}
function coz([id,a,b]){
  const o=KAYIT_ID[id], K=o&&o.cls&&TIPLER[o.cls.t]; if(!o) return {hata:id?'Bu adreste bir sınıflama kaydı bulunamadı. Dizinden sınıflamayı açın, bir tip seçin ve “Karşılaştır” düğmesine basın.':'Dizinden bir sınıflama açın, bir tip seçin ve “Karşılaştır” düğmesine basın.'};
  const L=K?liste(K):[]; if(L.length<2) return {o,hata:o.ad+' kaydında karşılaştırılacak iki 3B gösterim yok. Ölçütleri kayıt sayfasında okuyabilirsiniz.'};
  const bul=s=>{ const [slug,n]=s.split('~'), l=L.filter(g=>tipSlug(g.kod)===slug); return l[(parseInt(n,10)||1)-1]||l[0]; }, A=a?bul(a):L[0], B=b?bul(b):A&&es(o,K,L,A), yok=!A?a:!B?b:null;
  if(yok) return {o,hata:'Adresteki “'+yok.replace(/~.*/,'')+'” tipi '+o.ad+' kaydında yok. Kayıt sayfasından bir tip seçip yeniden karşılaştırın.'};
  return {o,K,L,a:A,b:B===A?es(o,K,L,A):B,bakis:0};
}
const yonler=()=>[P.a,P.b].map(g=>new THREE.Vector3(...g.T.yon).normalize()), ayrik=()=>{ const [a,b]=yonler(); return a.angleTo(b)*180/Math.PI>AYRIK; };

/* ---------- ölçütler: kayıttaki tablonun satırları, birebir ---------- */
/* satır eşleme js/arayuz.js tipSerit().tablo ile aynıdır (K.bolum: aynı tabloda birden çok sistem, K.hucre: tip adı ilk sütunda değil) */
function satirlar(o,K){
  if(o.satir_) return o.satir_; const z=new DOMParser().parseFromString(o.cls.html||'','text/html'), kodlar=Object.keys(K.tip), s={}; let bol='';
  z.querySelectorAll(K.bolum?'tr':'tbody tr').forEach(sr=>[...sr.cells].slice(0,K.hucre?9:1).forEach(h=>{ const x0=metin(h); if(K.bolum&&K.bolum.includes(x0)){ bol=x0; return; }
    const x=bol?bol+' '+x0.replace(/^Tip /,''):x0, c=kodlar.filter(k=>x===k||x===k.replace(/^(Tip|Zon|Evre) /,'')||x.startsWith(k+' ')).sort((a,b)=>b.length-a.length)[0]; if(c&&!s[c]) s[c]={h,sr,t:sr.closest('table')}; }));
  return o.satir_=s;
}
const metin=h=>h.textContent.trim().replace(/\s+/g,' ');
const olcut=g=>tipOlcut(satirlar(P.o,P.K),g.kod);
function tabloCiz(){
  const t=E.tablo, S=satirlar(P.o,P.K), [a,b]=[P.a,P.b].map(olcut), ayni=S[P.a.kod]&&S[P.a.kod]===S[P.b.kod], g=t.tBodies[0]; g.textContent='';
  const hucre=(tr,x,n)=>{ const d=el('td'); if(n) d.colSpan=n; if(x){ if(x[0]) d.append(el('small','',x[0])); d.append(...[...x[1].childNodes].map(y=>document.importNode(y,true))); } tr.append(d); return d; };
  for(let i=0;i<Math.max(a.length,b.length);i++){ const tr=el('tr'); if(ayni) hucre(tr,a[i],2); else { hucre(tr,a[i]); hucre(tr,b[i]); } g.append(tr); }
  if(ayni){ const tr=el('tr'); hucre(tr,null,2).append(el('span','acik','İki yerleşim tabloda aynı satırdadır.')); g.append(tr); }
  if(webgl){ const tr=el('tr'); E.model=[0,1].map(()=>{ const d=hucre(tr,null), s=el('span'); d.append(el('small','','3B modelde'),s); return s; }); g.append(tr); modelYaz(); }
}
const modelYaz=()=>E&&E.model&&E.model.forEach((s,i)=>s.textContent=Y[i]&&Y[i].ad===anahtar(i)?Y[i].tk.etiket.map(e=>e.ad).join('. ')+'.':$('yukle')&&$('yukle').classList.contains('hata')?'Model açılamadı':'Hazırlanıyor');

/* ---------- sayfa ---------- */
const kayitAdr=()=>tipAdres(P.o,P.a.kod,P.a.i);
function ciz_k(){
  if(E&&E.ekran) E.ekran.remove(); E=null; P=coz(D.ek); const {o}=P;
  if(P.hata){ sayfaBasi([['İskelet','#/'],...(o?[[o.ad,'#/kayit/'+o.id]]:[]),['Karşılaştırma']]); govde.append(el('h1','','Karşılaştırma açılamadı'),el('p','bos',P.hata)); const r=el('div','satir'); r.append(o?bag('#/kayit/'+o.id,'dg ana','Kayıt sayfasını aç'):bag('#/dizin','dg ana','Dizini aç')); govde.append(r); return; }
  const y=o.yapilar[0], blg=BOLGE[BOLGE_OF[y]]; sonEkle(o.id); E={donus:[]};
  sayfaBasi([['İskelet','#/'],y==='genel'?['Genel',YAPI('genel')]:[blg.ad,BLG(blg.id)],[o.ad,kayitAdr()],['Karşılaştırma']]); E.donus.push(ustB.querySelectorAll('.yol a')[2]);
  const bas=el('div','bas krs-b'), ic=el('div'); ic.append(el('h1','',o.ad),el('p','lat','İki tip yan yana, aynı bakış açısından')); bas.append(ic);
  if(webgl){ const g=el('div','sec'); g.setAttribute('role','group'); g.setAttribute('aria-label','Taraf'); [['R','Sağ'],['L','Sol']].forEach(([t,x])=>{ const b=el('button','',x); b.type='button'; b.dataset.t=t; b.onclick=()=>{ if((D.taraf==='L'?'L':'R')===t) return; D.taraf=t; D.etiket=null; guncelle(); }; g.append(b); }); E.taraf=g; bas.append(g); }
  const t=el('table','krs-t'), tr=el('tr'); E.bas=[0,1].map(()=>{ const h=el('th'); h.scope='col'; const s=el('span'); h.append(s); tr.append(h); return {h,s}; }); t.createTHead().append(tr); t.createTBody(); E.tablo=t;
  E.sec=[0,1].map(i=>{ const s=el('select','krs-s'); s.setAttribute('aria-label',i?'İkinci tip':'Birinci tip'); P.L.forEach(g=>s.append(el('option','',g.ad))); s.onchange=()=>tipSec(i,s.selectedIndex); return s; });
  const bk=el('div','krs-bk'), bs=el('div','sec'); bk.append(el('span','','Ortak bakış'),bs); bs.setAttribute('role','group'); bs.setAttribute('aria-label','Ortak bakış hangi tipe göre'); E.bakis=[0,1].map(i=>{ const b=el('button'); b.type='button'; b.onclick=()=>{ P.bakis=i; yazilar(); uc(); }; bs.append(b); return b; }); E.bk=bk;
  const r=el('div','satir'), k=tipBag({kayit:o,kod:P.a.kod}), don=bag(kayitAdr(),'dg','Kayıt sayfasına dön'); k.className='dg'; k.title='Bu karşılaştırmanın adresini kopyalar'; E.donus.push(don); r.append(dg('Yerlerini değiştir',()=>{ [P.a,P.b]=[P.b,P.a]; P.bakis=1-P.bakis; sonGorus=gorus().ad; guncelle(); }),k,don);
  govde.append(bas,t,bk,r,el('p','acik','Ölçütler bu kaydın tablosundan birebir alınmıştır.'+(webgl?' 3B gösterim şematiktir, ölçüm değildir; dayanağı kayıt sayfasındadır.':' Bu tarayıcı 3B sahneyi açamıyor; tipler yalnız ölçütleriyle karşılaştırılıyor.')));
  if(webgl){ const e=E.ekran=el('div','krs'); e.hidden=!acik; E.not=el('p','krs-not','Şematik gösterim'); E.not.setAttribute('role','status'); e.append(E.not); E.yari=[0,1].map(()=>{ const y=el('div','krs-y'), a=el('p','krs-ad'), s=el('div','krs-sy'); y.append(a,s); e.append(y); return {a,s}; }); $('arac').before(e); }
  yazilar(); if(acik) yerles();
}
/* seçilen tiplere bağlı bütün yazılar ve adres */
function yazilar(){
  const {o}=P, ik=[P.a,P.b], h=adres(o,P.a,P.b); if(location.hash!==h) history.replaceState(null,'',h); D.ek=h.split('/').slice(2);
  document.title=o.ad+': '+P.a.ad+' ve '+P.b.ad+' | Kırık Sınıflandırma İskeleti'; E.donus.forEach(a=>a.href=kayitAdr());
  ik.forEach((g,i)=>{ E.sec[i].selectedIndex=P.L.indexOf(g); E.bas[i].s.textContent=g.ad; E.bakis[i].textContent=g.ad; E.bakis[i].setAttribute('aria-pressed',P.bakis===i); if(E.yari){ const a=E.yari[i].a; a.textContent=''; a.append(el('b','',adi(g.kod))); if(g.alt) a.append(el('span','',g.alt)); } });
  E.bk.hidden=!webgl||!ayrik(); if(E.taraf) [...E.taraf.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===(D.taraf==='L'?'L':'R'))); tabloCiz(); yerles();
}
function guncelle(){ yazilar(); if(acik){ sahneKur(); kur(); } }
/* öbür yarıdaki tip seçilirse ikisi yer değiştirir */
function tipSec(i,n){ const k=i?'b':'a', q=i?'a':'b', g=P.L[n]; if(g===P[q]) P[q]=P[k]; P[k]=g; P.bakis=0; guncelle(); }

/* ---------- iki kırık ---------- */
const anahtar=i=>{ const g=i?P.b:P.a; return [P.o.id,g.kod,g.i,D.taraf==='L'?'L':'R'].join('|'); };
const nesneler=()=>[...parts,...ctxMeshes,...COCUK.m];
/* kayıt sayfasındaki sahne ayarı (js/arayuz.js sahneEsle) */
function sahneKur(){ const y=P.o.yapilar[0]; sahneBolge=SAHNE_OF[y]; SELX.k=SID[y]?y:null; SELX.side=D.taraf==='L'?'L':'R'; SELX.ek=null; SELX.mode=SELX.k&&IC.has(y)?'saydam':'yok'; if(LAY.kesit!=='yok') LAY.kesit='yok'; applyLayers(); }
function birini(i){
  const g=i?P.b:P.a; tkGoster(g.T,SELX.side); fx.p=1; poseFx(1);
  const y={ad:anahtar(i),fx,tk:{acik:TK.acik,etiket:TK.etiket,soluk:TK.soluk,gizle:TK.gizle,yalniz:TK.yalniz},tm:yerler()};
  Y[i]=y; yerine(y); durumAl(y);
}
const yerler=()=>fx.tm.map(({m})=>({m,p:m.position.clone(),q:m.quaternion.clone()}));
const yerine=y=>{ y.fx.kok.visible=false; y.tm.forEach(({m})=>{ m.position.set(0,0,0); m.quaternion.set(0,0,0,1); }); };
/* katmanlar bu tip için nasıl görünürdü: hedef opaklıklar beklemeden okunur, malzemelere dokunulmaz */
function durumAl(y){
  fx=y.fx; Object.assign(TK,y.tk); if(COCUK.tipYas(TK.acik)&&COCUK.tmEkle(fx.tm)){ poseFx(1); y.tm=yerler(); yerine(y); } applyLayers();   // çocuk iskeleti sonradan yüklendiyse taşınan parçaları eklenir
  y.l=nesneler().map(m=>{ const u=m.userData, mt=m.material; if(u.model) return oku(m); if(u.soft||u.cocuk) return {v:m.visible,o:mt.opacity,t:mt.transparent,d:mt.depthWrite,c:m.castShadow,r:m.renderOrder,s:mt.userData.uSec&&mt.userData.uSec.value};
    const o=u.hop==null?1:u.hop, t=o<.999; return {v:o>.01&&!u.lhHide&&!fx.meshes.has(m),o,t,d:o>.6,c:o>.6,r:u.ctx?t?2:0:m.renderOrder}; });
  y.bone=ACC.group.visible; y.cocuk=!!COCUK.g&&COCUK.g.visible; fx=null; tkBitti();
}
const oku=m=>{ const t=m.material; if(m.userData.model) return {v:m.visible,c:m.castShadow,r:m.renderOrder,mt:t}; return {v:m.visible,o:t.opacity,t:t.transparent,d:t.depthWrite,c:m.castShadow,r:m.renderOrder,s:t.userData.uSec&&t.userData.uSec.value}; };
const yaz=(N,l)=>N.forEach((m,i)=>{ const x=l[i], t=m.material; m.visible=x.v; m.castShadow=x.c; m.renderOrder=x.r; if(x.mt){ m.material=x.mt; return; } t.opacity=x.o; t.transparent=x.t; t.depthWrite=x.d; if(x.s!=null) t.userData.uSec.value=x.s; });
const sok=y=>{ if(!y) return; fx=y.fx; healNow(); };
const imzaAl=()=>JSON.stringify([LAY,SELX.k,SELX.side,SELX.mode,sahneBolge,COCUK.m.length,!!COCUK.hazir]);
/* eldeki kırıklar yeniden kullanılır (yer değiştirme, tek yarının değişmesi); eksikler sırayla kurulur, arada ekran tazelenir */
function kur(){
  const is=++sira, eski=Y; Y=[0,1].map(i=>eski.find(y=>y&&y.ad===anahtar(i))||null); eski.forEach(y=>{ if(!Y.includes(y)) sok(y); });
  const bitti=()=>{ E.not.textContent='Şematik gösterim'; modelYaz(); if(sonGorus!==gorus().ad) uc(); ciz(true); };
  if(Y[0]&&Y[1]) return bitti(); E.not.textContent='3B modeller hazırlanıyor'; modelYaz(); ciz(true);
  const adim=()=>{ if(is!==sira||!acik) return; const i=Y.findIndex(y=>!y); if(i<0) return bitti(); birini(i); ciz(true); requestAnimationFrame(()=>setTimeout(adim,0)); }; requestAnimationFrame(()=>setTimeout(adim,0));
}

/* ---------- ortak kamera ---------- */
/* iki tipin görüş alanını birlikte içine alan en küçük daire ve ortak yön */
function gorus(){
  const s=D.taraf==='L'?-1:1, [a,b]=[P.a,P.b].map(g=>{ const z=tkGoz(g.T); return {c:new THREE.Vector3(...z.o).multiplyScalar(.001),r:z.cap/2000}; }), [ya,yb]=yonler(), d=a.c.distanceTo(b.c), yon=ayrik()?(P.bakis?yb:ya).clone():ya.clone().add(yb).normalize();
  let c,r; if(d+b.r<=a.r) ({c,r}=a); else if(d+a.r<=b.r) ({c,r}=b); else { r=(a.r+b.r+d)/2; c=a.c.clone().lerp(b.c,(r-a.r)/(d||1)); } c=c.clone(); c.x*=s; yon.x*=s;
  return {c:c.add(rootBase),yon,r,ad:[c,yon].map(v=>v.toArray().map(x=>x.toFixed(4))).join()+r.toFixed(4)};
}
/* 1 m'lik daireyi bir yarıya sığdıran uzaklık */
const birim=()=>H/Math.min(yer[0].fw,yer[1].fw,yer[0].fh)/2/Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
function uc(){ if(!acik||!yer.length) return; const g=gorus(), c=2*g.r; sonGorus=g.ad; flyTo(g.c,g.c.clone().addScaledVector(g.yon,Math.max(.12,c*(birim()+.3)))); }

/* ---------- iki yarının yeri ---------- */
function yerles(){
  if(!E) return; const d=dar()||!E.ekran; E.sec.forEach((s,i)=>{ const k=d?E.bas[i].h:E.yari[i].s; if(s.parentNode!==k){ const od=document.activeElement===s; k.append(s); if(od) s.focus(); } }); if(!acik) return;
  const b=bosAlan(), e=E.ekran, x=Math.round(b.w/2), kutular=E.yari.flatMap(y=>[y.a,y.s]).filter(q=>q.offsetHeight), ust=q=>q.offsetTop<b.h/2; e.style.width=b.w+'px'; e.style.height=b.h+'px';
  const u=Math.max(...kutular.filter(ust).map(q=>q.offsetTop+q.offsetHeight),E.not.offsetTop+E.not.offsetHeight), a=Math.min(b.h,...kutular.filter(q=>!ust(q)).map(q=>q.offsetTop));
  /* panelin yuvarlak köşesinin arkası da çizilir */
  yer=[0,1].map(i=>({x:i?x:0,w:i?Math.min(W,Math.ceil(b.w)+16)-x:x,h:Math.min(H,Math.ceil(b.h)+16),cx:(i?b.w-x:x)/2,cy:(u+a)/2,fw:i?b.w-x:x,fh:Math.max(60,a-u)}));
}
const boyutla=o=>{ if(!acik) return; yerles(); if(camTween) uc(); else if(o) camera.position.sub(controls.target).setLength(o*birim()).add(controls.target); ciz(true); };
addEventListener('resize',()=>boyutla(oran));

/* ---------- çizim ---------- */
function cizim(){
  const s=imzaAl(); if(s!==imza){ imza=s; Y.forEach(y=>y&&durumAl(y)); }
  const N=nesneler(), once=N.map(oku), bone=ACC.group.visible, cg=!!COCUK.g&&COCUK.g.visible, g=renderer.shadowMap.needsUpdate||!golge2, L=anaIsik.shadow, asil=L.map; let ilk=asil;
  oran=camera.position.distanceTo(controls.target)/birim(); renderer.setScissorTest(true);
  yer.forEach((r,i)=>{ const y=Y[i]; renderer.setViewport(r.x,H-r.h,r.w,r.h); renderer.setScissor(r.x,H-r.h,r.w,r.h); if(!y){ renderer.clear(); return; }
    y.fx.kok.visible=true; y.tm.forEach(({m,p,q})=>{ m.position.copy(p); m.quaternion.copy(q); }); yaz(N,y.l); ACC.group.visible=y.bone; if(COCUK.g) COCUK.g.visible=y.cocuk;
    /* her yarının gölge haritası ayrıdır: dokunmatikte gölge her karede yenilenmez */
    L.map=i?golge2:ilk; renderer.shadowMap.needsUpdate=g; camera.setViewOffset(W,H,W/2-r.cx,H/2-r.cy,r.w,r.h); renderer.render(scene,camera); if(i) golge2=L.map; else ilk=L.map;
    yerine(y); });
  L.map=ilk; yaz(N,once); ACC.group.visible=bone; if(COCUK.g) COCUK.g.visible=cg; renderer.shadowMap.needsUpdate=false; renderer.setScissorTest(false); renderer.setViewport(0,0,W,H); renderer.setScissor(0,0,W,H); uygulaKay();
}

/* ---------- açılış ve kapanış ---------- */
function ac(){
  if(!P||P.hata) return; yazilar(); if(!webgl||!hazirMi) return; if(!dinle) dinleyiciler(); if(!acik){ sonGorus=''; oran=0; }
  acik=true; COCUK.zorla=COCUK.tipYas(P.a.T); window.ikiliCizim=cizim; E.ekran.hidden=false; canvas.style.cursor=''; setHover(null,null); $('tip').hidden=true; yerles(); sahneKur(); kur();
}
function kapat(t){
  if(t==='karsilastir'&&acik) { const p=coz(decodeURIComponent(location.hash).split('/').slice(2)); if(!p.hata) return; }
  if(E&&E.ekran) E.ekran.remove(); E=null; P=null; if(!acik) return; acik=false; COCUK.zorla=0; sira++; window.ikiliCizim=null; Y.forEach(sok); Y=[null,null]; if(golge2){ golge2.dispose(); golge2=null; } imza=''; camTween=null; ciz(true);
}
function dinleyiciler(){
  dinle=true; const cubuk=$('arac');
  /* ölçüler resize olayından sonra da değişebilir: azaltılmış harekette css/atlas.css her özelliğe kısa bir geçiş verir */
  const g=new ResizeObserver(()=>{ if(acik){ resize(true); boyutla(oran); } }); g.observe(sahneEl); g.observe($('olcu'));
  /* kemiğe tıklama ve üzerine gelme kapalı: işaretçi iki yarıda farklı yere denk gelir. Döndürme ve yakınlaştırma OrbitControls'ta sürer */
  sahneEl.addEventListener('pointerup',()=>{ if(acik) bas=null; },true); sahneEl.addEventListener('pointermove',()=>{ if(acik) fare=null; });
  cubuk.addEventListener('click',e=>{ const b=acik&&e.target.closest('[data-view]'); if(!b) return; e.stopPropagation(); const t=controls.target.clone(); flyTo(t,t.clone().addScaledVector(new THREE.Vector3(...VIEWS[b.dataset.view]),camera.position.distanceTo(t))); },true);
  cubuk.addEventListener('click',e=>{ if(acik&&e.target.closest('#normalBtn')){ sonGorus=''; sahneKur(); kur(); } });
  addEventListener('keydown',e=>{ if(!acik||e.key!=='Escape'||document.querySelector('dialog[open]')||!$('menu').hidden||!kat.hidden) return; const t=e.target; if(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&!/checkbox|radio|range/.test(t.type)&&!E.sec.includes(t)) return; e.stopPropagation(); git(kayitAdr()); },true);
}
EK.sayfa.karsilastir={baslik:'Karşılaştırma',duzen:'acik',ciz:ciz_k,ac,kapat};
EK.serit.push(({kayit:o,K,kod,alt})=>{ const L=liste(K); if(L.length<2) return null; const g=L.find(x=>x.kod===kod&&x.i===(alt||0)), b=es(o,K,L,g), a=bag(adres(o,g,b),'dg k','Karşılaştır'); a.title=g.ad+' ile '+b.ad+' yan yana açılır'; return a; });
})();
