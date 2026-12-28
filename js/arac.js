/* Ekranın altındaki tek çubuk (#arac): dokular, bakış ve ilerleme, hareket ve ayrıntı panelleri (#har, #kat), ana sayfada kırma aletleri ve girişler.
   Çubuk sahnenin üstüne binmez, #alan onun kadar kısalır. Dar ekranda bakış ve ilerleme Bakış düğmesiyle açılır.
   İşaretleme index.html'de, görünüş css/arac.css'te. js/arayuz.js'ten önce yüklenir. */
'use strict';
/* ---------- görünüm çubuğu ---------- */
function note(t){ const n=$('fxnote'); n.textContent=t; n.hidden=!t; }
/* yeniden deneme düğmesi olan not */
function noteDene(t,f){ note(t); $('fxnote').append(dg('Yeniden dene',f)); }
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{ if(D.sayfa==='ev'||!TK.acik&&(!D.bolge||D.bolge==='genel')) setView(b.dataset.view); else if(TK.acik&&D.sayfa==='kayit') tkOdak(TK.acik,SELX.side,new THREE.Vector3(...VIEWS[b.dataset.view])); else { const d=camera.position.distanceTo(controls.target); flyTo(controls.target.clone(),controls.target.clone().addScaledVector(new THREE.Vector3(...VIEWS[b.dataset.view]),d)); } });
/* kol ve bacakta “Sağ/Sol” hem taraf hem bakış yönü anlamına gelirdi: seçili tarafa göre dış yan (lateral) ve iç yan (medial) yazılır */
function bakisKur(){
  const y=D.sayfa==='bolge'?D.bolge:BOLGE_OF[D.yapi], uzuv=['bolge','yapi','kayit'].includes(D.sayfa)&&y&&!['omurga','genel'].includes(y)&&!(D.yapi==='pelvis'||D.yapi==='sakrum'||D.sayfa==='bolge'&&y==='pelvis');
  [['sag','Sağ','R'],['sol','Sol','L']].forEach(([v,ad,t])=>{ const b=document.querySelector('[data-view='+v+']'), y_=b.querySelector('span'), dis=(D.taraf==='L'?'L':'R')===t; y_.textContent=uzuv?dis?'Dış':'İç':ad; if(uzuv) y_.append(el('i','yan',' yan')); b.title=uzuv?dis?'Dış yandan (lateral) bak':'İç yandan (medial) bak':''; });
  document.body.classList.toggle('tipli',D.sayfa==='kayit'&&!!TK.acik); $('normalBtn').title=D.sayfa==='kayit'&&TK.acik?'Görünüşü başa alır; kırık açık kalır':'';
}
$('geriBtn').onclick=()=>{ const h=camHist.pop(); if(h) flyTo(h.t,h.p,0,true); };
$('normalBtn').onclick=()=>{ const T=D.sayfa==='kayit'&&TK.acik; if(!T){ heal(); clearEffects(); } Object.assign(LAY,{kemik:true,kas:false,bag:false,menisk:false,tendon:false,sinir:false,arter:false,ven:false,deltoid:false,opacity:1,kesit:'yok',aksesuar:true,tutunma:true,govde:true}); Object.keys(LAY.bolge).forEach(b=>LAY.bolge[b]=false); SELX.mode='yok'; $('layOp').value=1; if(T){ applyLayers(); tkOdak(T,SELX.side); return; } sahneSon=''; D.etiket=null; if(LH.active){ LH.odak(); applyLayers(); } else { sahneEsle(); if(ekSayfa().ac) ekSayfa().ac(); } };

/* oklar görüntüyü ekran düzleminde ilerletir, artı ve eksi yakınlaştırır; basılı tutunca sürer. Süren kamera hareketinin varacağı yerden devam eder */
const ILERI=.16, SINIR_=[.75,1.05,.6];
function kameraAdim(x,y,k){
  if(!hazirMi) return; ipucuGizle(); const t=(camTween?camTween.toT:controls.target).clone(), of=camTween?new THREE.Vector3().setFromSpherical(camTween.e):camera.position.clone().sub(controls.target);
  if(k) of.setLength(Math.max(controls.minDistance,Math.min(controls.maxDistance,of.length()*k)));
  else { const u=of.length()*2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*bos.h/H*ILERI, F=of.clone().normalize(), X=new THREE.Vector3(0,1,0).cross(F).normalize(), Y=F.clone().cross(X); t.addScaledVector(X,x*u).addScaledVector(Y,y*u); ['x','y','z'].forEach((e,i)=>t[e]=Math.max(-SINIR_[i],Math.min(SINIR_[i],t[e]))); }
  flyTo(t,t.clone().add(of),200,true); }
document.querySelectorAll('[data-git],[data-yak]').forEach(b=>{ const [x,y]=(b.dataset.git||'0,0').split(',').map(Number), adim=()=>kameraAdim(x,y,+b.dataset.yak||0); let sur=0, basti=false; const birak=()=>{ clearInterval(sur); sur=0; };
  b.addEventListener('pointerdown',e=>{ if(e.button) return; basti=true; adim(); birak(); sur=setInterval(adim,170); }); ['pointerup','pointerleave','pointercancel'].forEach(o=>b.addEventListener(o,birak)); addEventListener('blur',birak);
  b.addEventListener('contextmenu',e=>e.preventDefault()); b.onclick=()=>{ if(basti) basti=false; else adim(); }; });   // klavyeyle basınca yalnız click gelir

/* ---------- ayrıntı paneli: tek tek katmanlar ---------- */
const kat=$('kat');
const DOKU={omuz:['kas','tendon','bag','sinir','arter','ven'],humerus:['kas','sinir','arter','ven'],onkol:['kas','sinir','arter','ven'],el:['kas','sinir','bag','arter','ven'],kalca:['kas','sinir','arter','ven'],uyluk:['kas','sinir','arter','ven'],diz:['bag','menisk','tendon'],bacak:['kas','sinir','arter','ven'],ayak:['bag'],ayakkas:['kas','sinir','arter','ven'],omurga:['kas','sinir'],govde:['kas','sinir']}, SAHNE_KAT={omuz:['omuz'],humerus:['humerus'],onkol:['onkol'],el:['el','onkol'],pelvis:['kalca'],diz:['diz','uyluk','bacak'],kruris:['bacak'],ayak:['ayak','ayakkas','bacak'],omurga:['omurga']};   // sahnede bir doku türü açılınca hangi katmanlar açılır
kat.querySelectorAll('[data-b]').forEach(c=>c.onchange=()=>{ const b=c.dataset.b; LAY.bolge[b]=c.checked; if(c.checked){ DOKU[b].forEach(x=>{ if(x!=='arter'&&x!=='ven') LAY[x]=true; }); if(DOKU[b].includes('sinir')) sahneBolge=SAHNE_K[b]||b; } applyLayers(); });
kat.querySelectorAll('[data-l]').forEach(c=>c.onchange=()=>{ const t=c.dataset.l; LAY[t]=c.checked; if(c.checked&&!Object.keys(DOKU).some(b=>LAY.bolge[b]&&DOKU[b].includes(t))){ const hep=Object.keys(DOKU).filter(x=>DOKU[x].includes(t)), b=hep.filter(x=>(SAHNE_KAT[sahneBolge]||[]).includes(x)); (b.length?b:hep).forEach(x=>LAY.bolge[x]=true); } if(c.dataset.l==='deltoid'&&c.checked){ LAY.kas=true; if(!Object.keys(DOKU).some(x=>LAY.bolge[x]&&DOKU[x].includes('kas'))) (SAHNE_KAT[sahneBolge]||['omuz']).filter(x=>DOKU[x].includes('kas')).forEach(x=>LAY.bolge[x]=true); } applyLayers(); });
kat.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ LAY.kesit=b.dataset.k; applyLayers(); });
$('layOp').oninput=e=>{ LAY.opacity=+e.target.value; applyLayers(); };
const katL=[...kat.querySelectorAll('[data-l]')], katB=[...kat.querySelectorAll('[data-b]')], katK=[...kat.querySelectorAll('[data-k]')];
/* applyLayers her çağrıldığında gelir: panel kapalıyken yazılmaz, düğmeler bir sonraki karede bir kez güncellenir */
function katYaz(){ if(kat.hidden) return; katL.forEach(c=>c.checked=!!LAY[c.dataset.l]); katB.forEach(c=>c.checked=!!LAY.bolge[c.dataset.b]); katK.forEach(b=>b.setAttribute('aria-pressed',LAY.kesit===b.dataset.k)); katK[0].closest('.kay').hidden=LH.active; }   // Lauge–Hansen parçaları kesilmez
let aracBek=0; const aracSonra=()=>{ aracBek=aracBek||requestAnimationFrame(()=>{ aracBek=0; aracEsle(); }); };
window.katmanEsle=()=>{ katYaz(); aracSonra(); };

/* ---------- dokular: tek dokunuşla açılır, kapanır ---------- */
const SISTEM={kemik:['kemik'],kas:['kas','tendon'],bag:['bag','menisk'],sinir:['sinir'],damar:['arter','ven']}, SIS_AD={kas:'kas',bag:'bağ',sinir:'sinir',damar:'damar'}, YUMUSAK=['kas','tendon','bag','menisk','sinir','arter','ven','deltoid'];
const SIS_SAYFA=new Set(['ev','bolge','yapi','kayit','cocuk','manset']);
/* dokunun açılacağı katman bölgeleri: bölge sayfasında o bölge, ana sayfada bütün iskelet */
function sisHedef(s){
  const hep=Object.keys(DOKU).filter(x=>SISTEM[s].some(t=>DOKU[x].includes(t))), b=D.bolge&&D.bolge!=='genel'&&BOLGE[D.bolge]; if(!b) return hep;
  const kendi=[b.mod,b.yum].flat().filter(Boolean); return hep.filter(x=>(kendi.length?kendi:SAHNE_KAT[SAHNE_OF[D.yapi||b.k[0]]]||[]).includes(x)); }
/* ana sayfada yalnız bütün iskelette açıksa basılı görünür: bölgeden kalan tek parça, dokununca tamamlanır */
const sisAcik=s=>{ if(s==='kemik') return LAY.kemik; const h=sisHedef(s), f=x=>LAY.bolge[x]&&SISTEM[s].some(t=>LAY[t]&&DOKU[x].includes(t)); return h.length>0&&(D.sayfa==='ev'?h.every(f):h.some(f)); };
function sisKoy(s,ac){
  if(s==='kemik') LAY.kemik=ac; else if(!ac){ SISTEM[s].forEach(t=>LAY[t]=false); if(s==='kas') LAY.deltoid=false; }
  else { const h=sisHedef(s); if(!h.length) return note('Bu bölgenin modelinde '+SIS_AD[s]+' yok.');
    if(!h.some(x=>LAY.bolge[x])){ YUMUSAK.forEach(t=>LAY[t]=false); Object.keys(LAY.bolge).forEach(x=>LAY.bolge[x]=false); }   // başka bölgeden kalan katmanlar
    h.forEach(x=>LAY.bolge[x]=true); SISTEM[s].forEach(t=>LAY[t]=true); if(s==='kas') LAY.deltoid=true; }   // yüzeyel kaslar yarı saydamdır, derin kaslar altından görünür
  applyLayers(); }
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>sisKoy(b.dataset.s,!sisAcik(b.dataset.s)));

/* ---------- hareket paneli: kan akımı, sinir iletisi, kas kasılması ---------- */
const akimAcik=t=>typeof AKIM!=='undefined'&&AKIM.acik&&AKIM.tur[t]&&sisAcik(t), oynarKas=k=>!!(HRK.kas[k]&&HRK.kas[k].ey&&HRK.kas[k].ey.length);
document.querySelectorAll('[data-akim]').forEach(b=>b.onclick=()=>{ const t=b.dataset.akim; if(akimAcik(t)) return AKIM.turKoy(t,false); if(!sisHedef(t).length) return note('Bu bölgenin modelinde '+SIS_AD[t]+' yok.'); if(!sisAcik(t)) sisKoy(t,true); AKIM.turKoy(t,true); if(dar()) katKapat(); });
function harDoldur(){
  const B=$('harB'), K=$('harK'), l=b=>[...new Set([...b.yumusak,...b.ekYum])].filter(oynarKas), ekle=(s,d,ad)=>{ const o=el('option','',ad); o.value=d; s.append(o); };
  if(!B.options.length) BOLGELER.forEach(b=>{ if(l(b).length) ekle(B,b.id,b.ad); }); if([...B.options].some(o=>o.value===D.bolge)) B.value=D.bolge;
  (B.onchange=()=>{ K.textContent=''; l(BOLGE[B.value]).sort((a,b)=>RINFO[a].name.localeCompare(RINFO[b].name,'tr')).forEach(k=>ekle(K,k,RINFO[k].name)); if(D.yapi&&oynarKas(D.yapi)) K.value=D.yapi; if(!K.value) K.selectedIndex=0; })(); }
/* kasın sayfasını açar; model yüklenince "Kasılınca" bölümünü oynatır */
$('harO').onclick=()=>{ const k=$('harK').value; if(YAS==='cocuk') yasKoy('eriskin'); git(YAPI(k)); let n=0; const b=setInterval(()=>{ if(++n>80||D.yapi!==k||HRKA.ey) return clearInterval(b); if(hazirMi&&HRKA.kutu) HRKA.kutu._o.click(); },250); };

/* ---------- kırma aletleri (js/alet.js). Seçim saklanmaz: sayfa yeniden açılınca çekiçle başlar ---------- */
$('kirikAc').onchange=e=>{ kirikAcik=e.target.checked; if(!kirikAcik) heal(); aracEsle(); }; $('sesAc').onchange=e=>sound=e.target.checked;
document.querySelectorAll('[data-alet]').forEach(b=>b.onclick=()=>{ const ad=ALET_AD[b.dataset.alet]; vurusBirak(); let m;
  if(kirikAcik&&alet===b.dataset.alet){ $('kirikAc').click(); m='Kırma kapalı. Kemiğe dokununca yalnız sayfası açılır.'; }
  else { alet=b.dataset.alet; if(!kirikAcik) $('kirikAc').click(); const A=ALET[alet]; if(A.hazirla&&webgl&&!reduce) A.hazirla(); aracEsle(); m=ad+' seçildi. '+(reduce?'Cihazınızda hareket azaltma açık olduğu için canlandırma oynamaz.':'Bir kemiğe dokunun.'); }
  b.classList.remove('oyna'); void b.offsetWidth; b.classList.add('oyna');
  note(m); setTimeout(()=>{ if($('fxnote').textContent===m) note(''); },4500); });

/* ---------- açılan paneller ---------- */
const PANEL=[['menuBtn','menu'],['harBtn','har'],['katBtn','kat'],['bakisBtn','bakis']], panelAcik=p=>p==='bakis'?$(p).classList.contains('ac'):!$(p).hidden, acKapa=([b,p],on)=>{ if(p==='bakis') $(p).classList.toggle('ac',on); else $(p).hidden=!on; $(b).setAttribute('aria-expanded',on); };
const menuKapat=()=>acKapa(PANEL[0],false), katKapat=()=>PANEL.slice(1).forEach(x=>acKapa(x,false));
/* açık paneli kapatır, odağı düğmesine verir */
function acikKapat(){ const b=document.querySelector('.sp-bilgi:not([hidden])'); if(b){ document.querySelector('.sp-dg [data-bil]').click(); return true; }   // oynatıcının Bilgi'si; odak nerede olursa olsun
  const x=PANEL.find(([,p])=>panelAcik(p)); if(!x) return false; acKapa(x,false); $(x[0]).focus(); return true; }
/* geniş ekranda panel kendi düğmesinin üstünde açılır, bilgi sayfasının altına girmez */
function panelYer(b,p){ if(dar()){ p.style.left=''; return; } const r=b.getBoundingClientRect(), en=p.offsetWidth, son=(document.body.dataset.sayfa==='acik'?innerWidth-$('olcu').offsetWidth:innerWidth)-en-10; p.style.left=Math.max(10,Math.min(son,r.left+r.width/2-en/2))+'px'; }
PANEL.forEach(x=>{ const [b,p]=x; $(b).onclick=()=>{ const on=!panelAcik(p); PANEL.forEach(y=>acKapa(y,y===x&&on)); if(on&&p==='har'){ harDoldur(); aracEsle(); } if(on&&p==='kat') katYaz(); if(on&&(p==='kat'||p==='har')) panelYer($(b),$(p)); }; const k=$(p).querySelector('.kapat'); if(k) k.onclick=acikKapat; });
addEventListener('pointerdown',e=>{ if(!e.target.closest('#ustNav')) menuKapat(); });

/* düğmelerin basılı ve görünür hâli; sayfa değişince hemen, katman değişince aracSonra ile. Yalnız değişen yazılır */
const DUGME=k=>[...document.querySelectorAll('[data-'+k+']')], D_S=DUGME('s'), D_AKIM=DUGME('akim'), D_ALET=DUGME('alet'), basili=(b,on)=>{ on=String(!!on); if(b.getAttribute('aria-pressed')!==on) b.setAttribute('aria-pressed',on); };
function aracEsle(){
  const sis=modelVar()&&SIS_SAYFA.has(D.sayfa); $('sistem').hidden=$('harBtn').hidden=!sis; $('giris').hidden=D.sayfa!=='ev'; $('kir').hidden=D.sayfa!=='ev'||!modelVar(); $('bakis').hidden=$('gorev').hidden=!modelVar();
  if(sis) D_S.forEach(b=>basili(b,sisAcik(b.dataset.s))); if(!$('har').hidden) D_AKIM.forEach(b=>basili(b,akimAcik(b.dataset.akim)));
  D_ALET.forEach(b=>basili(b,kirikAcik&&alet===b.dataset.alet)); }
